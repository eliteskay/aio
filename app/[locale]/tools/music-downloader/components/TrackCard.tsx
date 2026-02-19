import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download } from "lucide-react";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";

interface Track {
  id: string;
  title: string;
  artists: Array<{ id: string; name: string }>;
  available: boolean;
  albums?: Array<{ id: string; title: string }>;
  coverUri?: string;
  durationMs?: number;
}

interface TrackCardProps {
  track: Track;
  isDownloading: boolean;
  downloadProgress?: number;
  downloadComplete?: boolean;
  onDownload: (trackId: string) => void;
  formatDuration: (ms: number) => string;
  getCoverUrl: (coverUri?: string) => string | null;
  translations?: {
    available?: string;
    unavailable?: string;
    downloading?: string;
    downloaded?: string;
    download?: string;
    trackReady?: string;
    open?: string;
    buffering?: string;
  };
}

export function TrackCard({
  track,
  isDownloading,
  downloadProgress,
  downloadComplete,
  onDownload,
  formatDuration,
  getCoverUrl,
  translations = {},
}: TrackCardProps) {
  return (
    <div className="border-border flex flex-col gap-3 rounded-lg border p-3 sm:p-4">
      <div className="flex gap-3 sm:gap-4">
        {track.coverUri && (
          <img
            src={getCoverUrl(track.coverUri) || ""}
            alt={track.title}
            className="size-16 sm:size-20 shrink-0 rounded-lg object-cover"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div className="min-w-0">
            <h3 className="truncate text-sm sm:text-base font-semibold">{track.title}</h3>
            <p className="text-muted-foreground truncate text-xs sm:text-sm">
              {track.artists.map((a) => a.name).join(", ")}
            </p>
            {track.albums && track.albums.length > 0 && (
              <p className="text-muted-foreground truncate text-xs">
                {track.albums[0].title}
              </p>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {track.durationMs && (
              <Badge variant="secondary" className="text-xs">
                {formatDuration(track.durationMs)}
              </Badge>
            )}
            {track.available ? (
              <Badge variant="default" className="text-xs">
                {translations.available || "Доступен"}
              </Badge>
            ) : (
              <Badge variant="destructive" className="text-xs">
                {translations.unavailable || "Недоступен"}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-start gap-2">
          <Button
            onClick={() => onDownload(track.id)}
            disabled={!track.available || isDownloading || downloadComplete}
            size="sm"
            className="min-w-0 sm:min-w-[100px]"
          >
            {isDownloading ? (
              <>
                <Loader2 className="size-4 sm:mr-2 animate-spin" />
                <span className="hidden sm:inline">{translations.downloading || "Загрузка"}</span>
              </>
            ) : downloadComplete ? (
              <>
                <Download className="size-4 sm:mr-2" />
                <span className="hidden sm:inline">{translations.downloaded || "Готово"}</span>
              </>
            ) : (
              <>
                <Download className="size-4 sm:mr-2" />
                <span className="hidden sm:inline">{translations.download || "Скачать"}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {isDownloading && downloadProgress !== undefined && downloadProgress > 0 && (
        <div className="space-y-2">
          <Progress value={null}>
            <ProgressLabel>
              {translations.buffering || "Загрузка"}
            </ProgressLabel>
            <ProgressValue>
              {() => `${(downloadProgress / 1024 / 1024).toFixed(2)} MB`}
            </ProgressValue>
          </Progress>
        </div>
      )}

      {downloadComplete && (
        <div className="bg-primary/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 rounded-lg p-3">
          <p className="text-primary text-xs sm:text-sm font-medium">
            {translations.trackReady || "Трек готов к скачиванию"}
          </p>
        </div>
      )}
    </div>
  );
}
