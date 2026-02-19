import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

interface Artist {
  id: string;
  name: string;
  coverUri?: string;
  trackCount?: number;
}

interface ArtistCardProps {
  artist: Artist;
  onViewArtist: (artistId: string, artistName: string) => void;
  getCoverUrl: (coverUri?: string) => string | null;
  translations?: {
    artist?: string;
    tracksCount?: string;
  };
}

export function ArtistCard({
  artist,
  onViewArtist,
  getCoverUrl,
  translations = {},
}: ArtistCardProps) {
  return (
    <div
      className="border-border hover:bg-accent/5 hover:border-primary/50 flex cursor-pointer gap-3 sm:gap-4 rounded-lg border p-3 sm:p-4 transition-colors"
      onClick={() => onViewArtist(artist.id, artist.name)}
    >
      {artist.coverUri && (
        <img
          src={getCoverUrl(artist.coverUri) || ""}
          alt={artist.name}
          className="size-16 sm:size-20 shrink-0 rounded-full object-cover"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <div className="flex items-center gap-2">
          <User className="text-muted-foreground size-4" />
          <Badge variant="secondary" className="text-xs">
            {translations.artist || "Артист"}
          </Badge>
        </div>
        <h3 className="mt-1 truncate text-sm sm:text-base font-semibold">
          {artist.name}
        </h3>
        {artist.trackCount && (
          <p className="text-muted-foreground text-xs">
            {translations.tracksCount || "Треков"}: {artist.trackCount}
          </p>
        )}
      </div>
    </div>
  );
}
