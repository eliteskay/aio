import { Badge } from "@/components/ui/badge";
import { Disc } from "lucide-react";

interface Album {
  id: string;
  title: string;
  artists?: Array<{ id: string; name: string }>;
  coverUri?: string;
  trackCount?: number;
  year?: number;
}

interface AlbumCardProps {
  album: Album;
  onViewAlbum: (albumId: string, albumTitle: string) => void;
  getCoverUrl: (coverUri?: string) => string | null;
  translations?: {
    album?: string;
    tracksLower?: string;
  };
}

export function AlbumCard({
  album,
  onViewAlbum,
  getCoverUrl,
  translations = {},
}: AlbumCardProps) {
  return (
    <div
      className="border-border hover:bg-accent/5 hover:border-primary/50 flex cursor-pointer gap-3 sm:gap-4 rounded-lg border p-3 sm:p-4 transition-colors"
      onClick={() => onViewAlbum(album.id, album.title)}
    >
      {album.coverUri && (
        <img
          src={getCoverUrl(album.coverUri) || ""}
          alt={album.title}
          className="size-16 sm:size-20 shrink-0 rounded-lg object-cover"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <div className="flex items-center gap-2">
          <Disc className="text-muted-foreground size-4" />
          <Badge variant="secondary" className="text-xs">
            {translations.album || "Альбом"}
          </Badge>
        </div>
        <h3 className="mt-1 truncate text-sm sm:text-base font-semibold">
          {album.title}
        </h3>
        {album.artists && album.artists.length > 0 && (
          <p className="text-muted-foreground truncate text-xs sm:text-sm">
            {album.artists.map((a) => a.name).join(", ")}
          </p>
        )}
        <div className="text-muted-foreground mt-1 flex items-center gap-2 text-xs">
          {album.year && <span>{album.year}</span>}
          {album.trackCount && (
            <span>
              • {album.trackCount} {translations.tracksLower || "треков"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
