import { PrismaClient } from "@prisma/client"
import { registerAccount } from "../lib/stackblitz-registration"

const prisma = new PrismaClient()

const TARGET_CONFIRMED = 3
const TARGET_UNCONFIRMED = 3
const MAX_CONSECUTIVE_FAILURES = 3
const CHECK_INTERVAL = 30000

let consecutiveFailures = 0
let isGenerating = false
let isStopped = false

const logger = {
  groupStart: (msg: string) => console.log(`\n🔵 ${msg}`),
  step: (msg: string) => console.log(`   ${msg}`),
  success: (msg: string) => console.log(`✅ ${msg}`),
  error: (msg: string) => console.error(`❌ ${msg}`),
  groupEnd: () => console.log(""),
}

async function getAccountCounts() {
  const confirmed = await prisma.account.count({
    where: {
      isPreGenerated: true,
      isUsed: false,
      isConfirmed: true,
    },
  })

  const unconfirmed = await prisma.account.count({
    where: {
      isPreGenerated: true,
      isUsed: false,
      isConfirmed: false,
    },
  })

  return { confirmed, unconfirmed }
}

async function generateAccount(autoConfirm: boolean) {
  try {
    console.log(`\n🔄 Generating ${autoConfirm ? "confirmed" : "unconfirmed"} account...`)
    
    const result = await registerAccount(logger, autoConfirm)

    if (result.error) {
      throw new Error(result.error)
    }
    await prisma.account.create({
      data: {
        username: result.username,
        email: result.email,
        password: result.password,
        fingerprint: result.fingerprint,
        csrfToken: result.csrfToken,
        cookies: result.cookies ? JSON.stringify(result.cookies) : null,
        confirmationUrl: result.confirmationUrl,
        isConfirmed: autoConfirm,
        isPreGenerated: true,
        isUsed: false,
      },
    })

    consecutiveFailures = 0
    console.log(`✅ Account saved to pool: ${result.username}`)
    return true
  } catch (error: any) {
    consecutiveFailures++
    console.error(`❌ Generation failed (${consecutiveFailures}/${MAX_CONSECUTIVE_FAILURES}): ${error.message}`)
    
    if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
      console.error(`\n🛑 STOPPED: ${MAX_CONSECUTIVE_FAILURES} consecutive failures detected`)
      console.error(`   Manual intervention required. Restart the service after fixing the issue.`)
      isStopped = true
    }
    
    return false
  }
}

async function maintainAccountPool() {
  if (isGenerating || isStopped) {
    return
  }

  isGenerating = true

  try {
    const counts = await getAccountCounts()
    console.log(`\n📊 Current pool: ${counts.confirmed} confirmed, ${counts.unconfirmed} unconfirmed`)
    while (counts.confirmed < TARGET_CONFIRMED && !isStopped) {
      const success = await generateAccount(true)
      if (success) {
        counts.confirmed++
      } else if (isStopped) {
        break
      }
      await new Promise(resolve => setTimeout(resolve, 5000))
    }
    while (counts.unconfirmed < TARGET_UNCONFIRMED && !isStopped) {
      const success = await generateAccount(false)
      if (success) {
        counts.unconfirmed++
      } else if (isStopped) {
        break
      }
      await new Promise(resolve => setTimeout(resolve, 5000))
    }

    if (!isStopped) {
      console.log(`\n✅ Pool maintained: ${counts.confirmed} confirmed, ${counts.unconfirmed} unconfirmed`)
    }
  } catch (error: any) {
    console.error(`❌ Error in maintainAccountPool: ${error.message}`)
  } finally {
    isGenerating = false
  }
}

async function cleanupOldUsedAccounts() {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    
    const result = await prisma.account.deleteMany({
      where: {
        isUsed: true,
        usedAt: {
          lt: sevenDaysAgo,
        },
      },
    })

    if (result.count > 0) {
      console.log(`🗑️  Cleaned up ${result.count} old used accounts`)
    }
  } catch (error: any) {
    console.error(`❌ Cleanup error: ${error.message}`)
  }
}

async function start() {
  console.log("🚀 Stackblitz Account Generator started")
  console.log(`   Target: ${TARGET_CONFIRMED} confirmed + ${TARGET_UNCONFIRMED} unconfirmed accounts`)
  console.log(`   Check interval: ${CHECK_INTERVAL / 1000}s`)
  console.log(`   Max consecutive failures: ${MAX_CONSECUTIVE_FAILURES}\n`)
  await maintainAccountPool()
  setInterval(async () => {
    if (!isStopped) {
      await maintainAccountPool()
    }
  }, CHECK_INTERVAL)
  setInterval(async () => {
    await cleanupOldUsedAccounts()
  }, 24 * 60 * 60 * 1000)
}
process.on("SIGTERM", async () => {
  console.log("\n🛑 Shutting down generator...")
  isStopped = true
  await prisma.$disconnect()
  process.exit(0)
})

process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down generator...")
  isStopped = true
  await prisma.$disconnect()
  process.exit(0)
})

start().catch((error) => {
  console.error("Fatal error:", error)
  process.exit(1)
})
