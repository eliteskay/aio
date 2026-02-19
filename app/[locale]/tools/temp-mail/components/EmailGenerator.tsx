"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Copy, Check, RefreshCw, Trash2, Inbox } from "lucide-react"

interface EmailGeneratorProps {
  username: string
  selectedDomain: string
  email: string
  domains: string[]
  messageCount: number
  loading: boolean
  copied: boolean
  onUsernameChange: (value: string) => void
  onDomainChange: (domain: string | null) => void
  onCopyEmail: () => void
  onGenerateNew: () => void
  onRefresh: () => void
  onDeleteAll: () => void
  t: (key: string) => string
}

export function EmailGenerator({
  username,
  selectedDomain,
  email,
  domains,
  messageCount,
  loading,
  copied,
  onUsernameChange,
  onDomainChange,
  onCopyEmail,
  onGenerateNew,
  onRefresh,
  onDeleteAll,
  t,
}: EmailGeneratorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('yourEmail')}</CardTitle>
        <CardDescription>{t('emailDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            placeholder={t('username')}
            className="font-mono flex-1"
          />
          <span className="flex items-center text-muted-foreground">@</span>
          <Select value={selectedDomain} onValueChange={onDomainChange}>
            <SelectTrigger className="w-[200px] font-mono">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {domains.map((domain) => (
                <SelectItem key={domain} value={domain} className="font-mono">
                  {domain}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Input value={email} readOnly className="font-mono" />
          <Button onClick={onCopyEmail} variant="outline">
            {copied ? (
              <>
                <Check className="mr-2 size-4" />
                {t('copied')}
              </>
            ) : (
              <>
                <Copy className="mr-2 size-4" />
                {t('copy')}
              </>
            )}
          </Button>
          <Button onClick={onGenerateNew} variant="outline">
            <RefreshCw className="size-4" />
          </Button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              <Inbox className="mr-1 size-3" />
              {messageCount} {t('messages')}
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button onClick={onRefresh} variant="ghost" size="sm" disabled={loading}>
              <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            {messageCount > 0 && (
              <Button onClick={onDeleteAll} variant="ghost" size="sm">
                <Trash2 className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
