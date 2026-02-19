"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Inbox, Trash2 } from "lucide-react"

interface Message {
  id: number
  subject: string
  fromAddress: string
  createdAt: Date
}

interface MessageListProps {
  messages: Message[]
  selectedMessageId: number | null
  locale: string
  onSelectMessage: (messageId: number) => void
  onDeleteMessage: (messageId: number) => void
  t: (key: string) => string
}

export function MessageList({
  messages,
  selectedMessageId,
  locale,
  onSelectMessage,
  onDeleteMessage,
  t,
}: MessageListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('inbox')}</CardTitle>
        <CardDescription>{t('inboxDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Inbox className="size-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">{t('noMessages')}</p>
            <p className="text-xs text-muted-foreground mt-1">{t('messagesAppear')}</p>
          </div>
        ) : (
          <ScrollArea className="h-[600px]">
            <div className="space-y-2">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start justify-between gap-2 rounded-lg border p-3 cursor-pointer transition-colors hover:bg-muted/50 ${
                    selectedMessageId === message.id ? 'bg-muted' : ''
                  }`}
                  onClick={() => onSelectMessage(message.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {message.subject || t('noSubject')}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t('from')}: {message.fromAddress}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(message.createdAt).toLocaleString(locale)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteMessage(message.id)
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
