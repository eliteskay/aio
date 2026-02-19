import { SMTPServer } from "smtp-server"
import { simpleParser, AddressObject } from "mailparser"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

function extractAddress(addressObj: AddressObject | AddressObject[] | undefined): string {
  if (!addressObj) return "unknown"
  
  if (Array.isArray(addressObj)) {
    return addressObj[0]?.value?.[0]?.address || "unknown"
  }
  
  return addressObj.value?.[0]?.address || "unknown"
}

const server = new SMTPServer({
  disabledCommands: ["AUTH"],
  onData(stream, session, callback) {
    simpleParser(stream)
      .then(async (parsed) => {
        const to = extractAddress(parsed.to)
        const from = extractAddress(parsed.from)
        const subject = parsed.subject || "(без темы)"
        const content = parsed.text || ""
        const contentHtml = parsed.html || ""

        try {
          await prisma.message.create({
            data: {
              toAddress: to.toLowerCase(),
              fromAddress: from,
              subject: subject,
              content: content,
              contentHtml: contentHtml,
            },
          })
          console.log(`✉️  Email received: ${from} → ${to}`)
        } catch (error) {
          console.error("Error saving message:", error)
        }
      })
      .catch((error) => {
        console.error("Error parsing email:", error)
      })
      .finally(callback)
  },
})

const PORT = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 25

server.listen(PORT, () => {
  const domains = process.env.TEMP_MAIL_DOMAINS?.split(',') || ['eliteskay.dev']
  const domainList = domains.map(d => `@${d}`).join(', ')
  console.log(`📧 SMTP server running on port ${PORT}`)
  console.log(`Ready to receive emails for ${domainList}`)
})
process.on("SIGTERM", async () => {
  console.log("Shutting down SMTP server...")
  server.close()
  await prisma.$disconnect()
  process.exit(0)
})

process.on("SIGINT", async () => {
  console.log("Shutting down SMTP server...")
  server.close()
  await prisma.$disconnect()
  process.exit(0)
})
