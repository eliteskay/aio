"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Copy, Check, ExternalLink, LogOut } from "lucide-react"

interface Credentials {
  username: string
  email: string
  password: string
  confirmationUrl?: string
}

interface CredentialsDisplayProps {
  credentials: Credentials
  confirmationUrl: string
  copied: boolean
  onCopy: () => void
  t: (key: string) => string
}

export function CredentialsDisplay({
  credentials,
  confirmationUrl,
  copied,
  onCopy,
  t,
}: CredentialsDisplayProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('credentials')}</CardTitle>
        <CardDescription>{t('saveCredentials')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 **:select-text! **:normal-case!">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">{t('username')}</span>
            <Badge variant="secondary" className="font-mono">
              {credentials.username}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">{t('email')}</span>
            <Badge variant="secondary" className="font-mono">
              {credentials.email}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">{t('password')}</span>
            <Badge variant="secondary" className="font-mono">
              {credentials.password}
            </Badge>
          </div>
        </div>

        <Separator />

        <div className="flex gap-2">
          <Button onClick={onCopy} variant="outline" className="flex-1">
            {copied ? (
              <>
                <Check className="mr-2 size-4" />
                {t('copied')}
              </>
            ) : (
              <>
                <Copy className="mr-2 size-4" />
                {t('copyAll')}
              </>
            )}
          </Button>
        </div>

        {confirmationUrl && (
          <>
            <Separator />
            <div className="flex gap-2">
              <Button
                nativeButton={false}
                render={(props) => (
                  <a {...props} href={confirmationUrl} target="_blank" rel="noopener noreferrer" />
                )}
                className="flex-1"
              >
                <ExternalLink className="mr-2 size-4" />
                {t('confirmEmail')}
              </Button>
              <Button
                nativeButton={false}
                render={(props) => (
                  <a {...props} href="https://bolt.new/logout" target="_blank" rel="noopener noreferrer" />
                )}
                variant="outline"
                className="flex-1"
              >
                <LogOut className="mr-2 size-4" />
                {t('logout')}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
