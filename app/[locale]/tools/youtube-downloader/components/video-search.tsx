"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, Search } from "lucide-react"

interface VideoSearchProps {
  url: string
  loading: boolean
  error: string | null
  onUrlChange: (url: string) => void
  onSearch: () => void
  t: (key: string) => string
}

export function VideoSearch({
  url,
  loading,
  error,
  onUrlChange,
  onSearch,
  t,
}: VideoSearchProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder={t('urlPlaceholder')}
            className="flex-auto"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
          />
          <Button onClick={onSearch} disabled={!url || loading} className="shrink-0">
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                <Search className="size-4" />
                <span className="hidden sm:inline">{t("search")}</span>
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="bg-destructive/10 text-destructive rounded-lg p-3 text-sm">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
