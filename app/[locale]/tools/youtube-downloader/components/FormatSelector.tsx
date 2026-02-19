"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Download, Loader2, Music, Video } from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

interface QualityOption {
  label: string
  height: number
  formatId: string
}

interface FormatSelectorProps {
  format: string
  selectedFormatId: string
  availableFormats: string[]
  availableQualities: QualityOption[]
  downloading: boolean
  downloadProgress: number
  downloadUrl: string | null
  onFormatChange: (format: string) => void
  onQualityChange: (formatId: string) => void
  onDownload: () => void
  t: (key: string) => string
}

export function FormatSelector({
  format,
  selectedFormatId,
  availableFormats,
  availableQualities,
  downloading,
  downloadProgress,
  downloadUrl,
  onFormatChange,
  onQualityChange,
  onDownload,
  t,
}: FormatSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('format')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>{t('format')}</Label>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onFormatChange("mp3")}
              className={`flex flex-1 min-w-[calc(50%-0.375rem)] sm:min-w-[calc(33.333%-0.5rem)] lg:min-w-[calc(25%-0.5625rem)] flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all ${
                format === "mp3"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-accent/5"
              }`}
            >
              <div
                className={`flex size-12 items-center justify-center rounded-lg ${
                  format === "mp3"
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <Music className="size-6" />
              </div>
              <div className="text-center">
                <div className="font-medium">Audio</div>
                <div className="text-muted-foreground text-xs">MP3</div>
              </div>
            </button>

            {availableFormats.map((fmt) => (
              <button
                key={fmt}
                onClick={() => onFormatChange(fmt)}
                className={`flex flex-1 min-w-[calc(50%-0.375rem)] sm:min-w-[calc(33.333%-0.5rem)] lg:min-w-[calc(25%-0.5625rem)] flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all ${
                  format === fmt
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-accent/5"
                }`}
              >
                <div
                  className={`flex size-12 items-center justify-center rounded-lg ${
                    format === fmt
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Video className="size-6" />
                </div>
                <div className="text-center">
                  <div className="font-medium">Video</div>
                  <div className="text-muted-foreground text-xs">
                    {fmt.toUpperCase()}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {format !== "mp3" && availableQualities.length > 0 && (
            <motion.div 
              key="quality-selector"
              className="space-y-3"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Label>{t('quality')}</Label>
              <div className="flex flex-wrap gap-3">
                {availableQualities.map((qualityOption) => {
                  const qualityNum = qualityOption.height
                  let label = qualityOption.label
                  if (qualityNum >= 2160) label = "4K"
                  else if (qualityNum >= 1440) label = "2K"
                  else if (qualityNum >= 1080) label = "Full HD"
                  else if (qualityNum >= 720) label = "HD"
                  else if (qualityNum >= 480) label = "SD"
                  else label = "Low"

                  return (
                    <button
                      key={qualityOption.formatId}
                      onClick={() => onQualityChange(qualityOption.formatId)}
                      className={`flex flex-1 min-w-[calc(50%-0.375rem)] sm:min-w-[calc(33.333%-0.5rem)] md:min-w-[calc(25%-0.5625rem)] lg:min-w-[calc(20%-0.6rem)] flex-col items-center gap-1 rounded-lg border-2 p-3 transition-all ${
                        selectedFormatId === qualityOption.formatId
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50 hover:bg-accent/5"
                      }`}
                    >
                      <div className="text-sm font-medium">{label}</div>
                      <div className="text-muted-foreground text-xs">
                        {qualityNum}p
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Separator />

        <Button
          onClick={onDownload}
          disabled={downloading}
          className="w-full"
          size="lg"
        >
          {downloading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              {t('downloading')}
            </>
          ) : (
            <>
              <Download className="mr-2 size-4" />
              {t('download')}
            </>
          )}
        </Button>

        {downloading && downloadProgress > 0 && (
          <div className="space-y-3">
            <Progress value={null}>
              <ProgressLabel>{t('buffering')}</ProgressLabel>
              <ProgressValue>
                {() => `${(downloadProgress / 1024 / 1024).toFixed(2)} MB`}
              </ProgressValue>
            </Progress>
          </div>
        )}

        {downloadUrl && (
          <>
            <Separator />
            <div className="bg-primary/10 space-y-2 rounded-lg p-4">
              <p className="text-primary text-sm font-medium">
                {t('downloadReady')}
              </p>
              <p className="text-muted-foreground text-xs">
                {t('checkDownloads') || 'Check your browser downloads folder'}
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
