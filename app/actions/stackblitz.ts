"use server"

import { prisma } from "@/lib/prisma"
import { registerAccount, Logger } from "@/lib/stackblitz-registration"

interface LogEntry {
  type: string
  message: string
}

const sessions = new Map<string, {
  logs: LogEntry[]
  finished: boolean
  finalData: any
  createdAt: number
}>()

export async function startRegistration(autoConfirm: boolean) {
  try {
    const preGenerated = await prisma.account.findFirst({
      where: {
        isPreGenerated: true,
        isUsed: false,
        isConfirmed: autoConfirm,
      },
      orderBy: {
        createdAt: 'asc',
      },
    })

    if (preGenerated) {
      await prisma.account.update({
        where: { id: preGenerated.id },
        data: { isUsed: true, usedAt: new Date() },
      })

      return {
        type: 'immediate',
        data: {
          username: preGenerated.username,
          email: preGenerated.email,
          password: preGenerated.password,
          confirmationUrl: preGenerated.confirmationUrl,
        },
      }
    }
    const sessionId = crypto.randomUUID()
    sessions.set(sessionId, {
      logs: [],
      finished: false,
      finalData: null,
      createdAt: Date.now(),
    })
    generateAccount(sessionId, autoConfirm)

    return { type: 'session', sessionId }
  } catch (error: any) {
    return { type: 'error', message: error.message }
  }
}

async function generateAccount(sessionId: string, autoConfirm: boolean) {
  const session = sessions.get(sessionId)
  if (!session) return

  const logger: Logger = {
    groupStart: (msg) => {
      session.logs.push({ type: "group", message: msg })
    },
    step: (msg) => {
      session.logs.push({ type: "step", message: msg })
    },
    success: (msg) => {
      session.logs.push({ type: "success", message: msg })
    },
    error: (msg) => {
      session.logs.push({ type: "error", message: msg })
    },
    groupEnd: () => {
      session.logs.push({ type: "groupEnd", message: "" })
    },
  }

  try {
    const result = await registerAccount(logger, autoConfirm)

    if (result.error) {
      session.finished = true
      session.finalData = {
        type: "error",
        message: result.error,
      }
    } else {
      await prisma.account.create({
        data: {
          sessionId: sessionId,
          username: result.username,
          email: result.email,
          password: result.password,
          fingerprint: result.fingerprint,
          csrfToken: result.csrfToken,
          cookies: result.cookies ? JSON.stringify(result.cookies) : null,
          confirmationUrl: result.confirmationUrl,
          isConfirmed: autoConfirm,
          isPreGenerated: false,
        },
      })

      session.finished = true
      if (result.confirmationUrl) {
        session.finalData = {
          type: "confirmation",
          url: result.confirmationUrl,
          username: result.username,
          email: result.email,
          password: result.password,
        }
      } else {
        session.finalData = {
          type: "result",
          username: result.username,
          email: result.email,
          password: result.password,
        }
      }
    }
  } catch (error: any) {
    session.finished = true
    session.finalData = {
      type: "error",
      message: error.message,
    }
  }
}

export async function getSessionData(sessionId: string, lastIndex: number = 0) {
  const session = sessions.get(sessionId)
  
  if (!session) {
    const account = await prisma.account.findFirst({
      where: { sessionId: sessionId },
    })

    if (account) {
      return {
        logs: [],
        finished: true,
        finalData: account.confirmationUrl ? {
          type: "confirmation",
          url: account.confirmationUrl,
          username: account.username,
          email: account.email,
          password: account.password,
        } : {
          type: "result",
          username: account.username,
          email: account.email,
          password: account.password,
        },
      }
    }

    return {
      logs: [],
      finished: true,
      finalData: { type: 'error', message: 'Session expired or not found' },
    }
  }

  const newLogs = session.logs.slice(lastIndex)
  return {
    logs: newLogs,
    finished: session.finished,
    finalData: session.finalData,
  }
}
setInterval(() => {
  const now = Date.now()
  const fifteenMinutes = 15 * 60 * 1000
  
  for (const [sessionId, session] of sessions.entries()) {
    if (now - session.createdAt > fifteenMinutes) {
      sessions.delete(sessionId)
    }
  }
}, 5 * 60 * 1000)
