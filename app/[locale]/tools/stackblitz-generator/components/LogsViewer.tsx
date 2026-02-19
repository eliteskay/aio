"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface LogEntry {
  type: string
  message: string
}

interface LogsViewerProps {
  logs: LogEntry[]
  t: (key: string) => string
}

export function LogsViewer({ logs, t }: LogsViewerProps) {
  if (logs.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('logs')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-h-64 overflow-y-auto rounded-lg border bg-muted/50 p-4 font-mono text-sm">
          {logs.map((log, index) => (
            <div
              key={index}
              className={`mb-1 ${
                log.type === "group" || log.type === "success"
                  ? "text-green-600 dark:text-green-400"
                  : log.type === "error"
                  ? "text-red-600 dark:text-red-400"
                  : "text-muted-foreground"
              }`}
            >
              {log.message}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
