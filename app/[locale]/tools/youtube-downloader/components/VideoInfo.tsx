"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface VideoInfoProps {
  title: string
  duration: number
  thumbnail: string
  description: string
  formatDuration: (seconds: number) => string
  t: (key: string) => string
}

export function VideoInfo({
  title,
  duration,
  thumbnail,
  description,
  formatDuration,
  t,
}: VideoInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('videoInfo')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {thumbnail && (
            <img
              src={thumbnail}
              alt={title}
              className="w-full sm:w-48 rounded-lg object-cover aspect-video"
            />
          )}
          <div className="flex-1 space-y-2">
            <h3 className="text-lg font-semibold">{title}</h3>
            <Badge variant="secondary">
              {t('duration')}: {formatDuration(duration)}
            </Badge>
            {description && (
              <p className="text-muted-foreground line-clamp-3 text-sm">
                {description}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
