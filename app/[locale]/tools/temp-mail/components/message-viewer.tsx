"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Mail } from "lucide-react"

interface SanitizedContent {
  subject: string
  fromAddress: string
  toAddress: string
  contentHtml: string | null
  content: string
}

interface MessageViewerProps {
  sanitizedContent: SanitizedContent | null
  t: (key: string) => string
}

export function MessageViewer({ sanitizedContent, t }: MessageViewerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('messageContent')}</CardTitle>
        <CardDescription>{t('selectMessage')}</CardDescription>
      </CardHeader>
      <CardContent>
        {sanitizedContent ? (
          <ScrollArea className="h-[600px] **:select-text! **:normal-case!">
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('subject')}</p>
                <p className="text-sm">{sanitizedContent.subject || t('noSubject')}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('from')}</p>
                <p className="text-sm">{sanitizedContent.fromAddress}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('to')}</p>
                <p className="text-sm">{sanitizedContent.toAddress}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">{t('message')}</p>
                {sanitizedContent.contentHtml ? (
                  <div
                    className="prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: sanitizedContent.contentHtml }}
                  />
                ) : (
                  <pre className="text-sm whitespace-pre-wrap break-words">
                    {sanitizedContent.content}
                  </pre>
                )}
              </div>
            </div>
          </ScrollArea>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Mail className="size-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">{t('selectMessage')}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
