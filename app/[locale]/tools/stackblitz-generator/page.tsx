"use client"

import { useState, useEffect } from "react"
import { Code2 } from "lucide-react"
import { startRegistration, getSessionData } from "@/app/actions/stackblitz"
import { useTranslations } from 'next-intl'
import { motion } from "motion/react"
import { GeneratorSettings } from "./components/generator-settings"
import { LogsViewer } from "./components/logs-viewer"
import { CredentialsDisplay } from "./components/credentials-display"

interface LogEntry {
  type: string
  message: string
}

interface Credentials {
  username: string
  email: string
  password: string
  confirmationUrl?: string
}

export default function StackblitzGeneratorPage() {
  const t = useTranslations('stackblitzGenerator');
  
  const [autoConfirm, setAutoConfirm] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [credentials, setCredentials] = useState<Credentials | null>(null)
  const [confirmationUrl, setConfirmationUrl] = useState<string>("")
  const [copied, setCopied] = useState(false)
  const [lastGenerationTime, setLastGenerationTime] = useState<number>(0)
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0)
  useEffect(() => {
    const savedAutoConfirm = localStorage.getItem("autoConfirm")
    if (savedAutoConfirm !== null) {
      setAutoConfirm(savedAutoConfirm === "true")
    }

    const savedLastGeneration = localStorage.getItem("lastGenerationTime")
    if (savedLastGeneration) {
      setLastGenerationTime(parseInt(savedLastGeneration))
    }
  }, [])
  useEffect(() => {
    localStorage.setItem("autoConfirm", autoConfirm.toString())
  }, [autoConfirm])
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      const timeSinceLastGeneration = now - lastGenerationTime
      const cooldownTime = 60000 

      if (timeSinceLastGeneration < cooldownTime) {
        setCooldownRemaining(Math.ceil((cooldownTime - timeSinceLastGeneration) / 1000))
      } else {
        setCooldownRemaining(0)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [lastGenerationTime])

  const handleGenerate = async () => {
    const now = Date.now()
    const timeSinceLastGeneration = now - lastGenerationTime
    const cooldownTime = 60000 

    if (timeSinceLastGeneration < cooldownTime) {
      return
    }

    setIsGenerating(true)
    setLogs([])
    setCredentials(null)
    setConfirmationUrl("")
    setLastGenerationTime(now)
    localStorage.setItem("lastGenerationTime", now.toString())

    try {
      const result = await startRegistration(autoConfirm)

      if (result.type === "immediate" && result.data) {
        setLogs([
          { type: "success", message: "🚀 Retrieving pre-generated account..." },
          { type: "success", message: "✅ Account ready!" },
        ])

        setCredentials({
          username: result.data.username,
          email: result.data.email,
          password: result.data.password,
          confirmationUrl: result.data.confirmationUrl ?? undefined,
        })

        if (result.data.confirmationUrl && !autoConfirm) {
          setConfirmationUrl(result.data.confirmationUrl)
        }

        setIsGenerating(false)
        return
      }

      if (result.type === "error") {
        setLogs([{ type: "error", message: `Error: ${result.message}` }])
        setIsGenerating(false)
        return
      }

      if (result.type !== "session" || !result.sessionId) {
        setLogs([{ type: "error", message: "Failed to start session" }])
        setIsGenerating(false)
        return
      }
      const sessionId = result.sessionId
      let lastIndex = 0
      let finished = false

      while (!finished) {
        await new Promise((resolve) => setTimeout(resolve, 1000))

        try {
          const logsData = await getSessionData(sessionId, lastIndex)
          for (const logEntry of logsData.logs) {
            if (logEntry.type !== "final") {
              setLogs((prev) => [...prev, logEntry])
            }
          }

          lastIndex += logsData.logs.length
          finished = logsData.finished
          if (finished && logsData.finalData) {
            const finalData = logsData.finalData

            if (finalData.type === "confirmation") {
              setCredentials({
                username: finalData.username,
                email: finalData.email,
                password: finalData.password,
              })
              setConfirmationUrl(finalData.url)
            } else if (finalData.type === "result") {
              setCredentials({
                username: finalData.username,
                email: finalData.email,
                password: finalData.password,
              })
            } else if (finalData.type === "error") {
              setLogs((prev) => [...prev, { type: "error", message: `Error: ${finalData.message}` }])
            }
          }
        } catch (pollError: unknown) {
          console.error("Polling error:", pollError)
          const errorMessage = pollError instanceof Error ? pollError.message : String(pollError)
          setLogs((prev) => [...prev, { type: "error", message: `Connection error: ${errorMessage}` }])
          if (errorMessage.includes("Session expired")) {
            finished = true
          }
        }
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      setLogs((prev) => [...prev, { type: "error", message: `Failed to start generation: ${errorMessage}` }])
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = async () => {
    if (!credentials) return

    const credentialsText = `Username: ${credentials.username}\nEmail: ${credentials.email}\nPassword: ${credentials.password}${
      confirmationUrl ? `\nConfirmation Link: ${confirmationUrl}` : ""
    }`

    try {
      await navigator.clipboard.writeText(credentialsText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const isOnCooldown = cooldownRemaining > 0

  return (
    <div className="mx-auto max-w-6xl w-full space-y-6">
      <motion.section 
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-4">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Code2 className="size-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight relative">{t('title')}</h1>
          </div>
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <GeneratorSettings
          autoConfirm={autoConfirm}
          isGenerating={isGenerating}
          isOnCooldown={isOnCooldown}
          cooldownRemaining={cooldownRemaining}
          onAutoConfirmChange={setAutoConfirm}
          onGenerate={handleGenerate}
          t={t}
        />
      </motion.div>

      {logs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <LogsViewer logs={logs} t={t} />
        </motion.div>
      )}

      {credentials && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <CredentialsDisplay
            credentials={credentials}
            confirmationUrl={confirmationUrl}
            copied={copied}
            onCopy={handleCopy}
            t={t}
          />
        </motion.div>
      )}
    </div>
  )
}
