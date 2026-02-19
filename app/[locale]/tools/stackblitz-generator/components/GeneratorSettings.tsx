"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

interface GeneratorSettingsProps {
  autoConfirm: boolean
  isGenerating: boolean
  isOnCooldown: boolean
  cooldownRemaining: number
  onAutoConfirmChange: (checked: boolean) => void
  onGenerate: () => void
  t: (key: string, params?: any) => string
}

export function GeneratorSettings({
  autoConfirm,
  isGenerating,
  isOnCooldown,
  cooldownRemaining,
  onAutoConfirmChange,
  onGenerate,
  t,
}: GeneratorSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="auto-confirm">{t('autoConfirm')}</Label>
            <p className="text-sm text-muted-foreground">
              {t('autoConfirmDesc')}
            </p>
          </div>
          <Switch
            id="auto-confirm"
            checked={autoConfirm}
            onCheckedChange={onAutoConfirmChange}
            disabled={isGenerating}
          />
        </div>

        <Separator />

        <div className="flex flex-col gap-3">
          <Button
            onClick={onGenerate}
            disabled={isGenerating || isOnCooldown}
            className="w-full"
            size="lg"
          >
            {isGenerating
              ? t('generating')
              : isOnCooldown
              ? t('cooldownWait', { seconds: cooldownRemaining })
              : t('generate')}
          </Button>

          {isOnCooldown && !isGenerating && (
            <p className="text-center text-sm text-muted-foreground">
              {t('cooldownLimit')}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
