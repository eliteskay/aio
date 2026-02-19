"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Music, Loader2, Search, ArrowLeft } from "lucide-react";
import {
  searchMusic,
  getArtistTracks,
  getAlbumTracks,
} from "@/app/actions/music";
import { useTranslations } from "next-intl";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "motion/react";
import { TrackCard } from "./components/track-card";
import { ArtistCard } from "./components/artist-card";
import { AlbumCard } from "./components/album-card";

interface Track {
  id: string;
  title: string;
  artists: Array<{ id: string; name: string }>;
  available: boolean;
  albums?: Array<{ id: string; title: string }>;
  coverUri?: string;
  durationMs?: number;
}

interface Artist {
  id: string;
  name: string;
  coverUri?: string;
  trackCount?: number;
}

interface Album {
  id: string;
  title: string;
  artists?: Array<{ id: string; name: string }>;
  coverUri?: string;
  trackCount?: number;
  year?: number;
}

interface SearchResultData {
  mixed: Array<{
    type: string;
    track?: Track;
    artist?: Artist;
    album?: Album;
  }>;
  total: number;
  page: number;
}

type ViewType = "search" | "artist" | "album";

interface NavEntry {
  type: ViewType;
  title: string;
  tracks?: Track[];
  mixed?: Array<{ type: string; track?: Track; album?: Album }>;
}

export default function MusicDownloaderPage() {
  const t = useTranslations("musicDownloader");

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultData | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<Map<string, number>>(new Map());
  const [downloadedTracks, setDownloadedTracks] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [navStack, setNavStack] = useState<NavEntry[]>([]);
  const [animDirection, setAnimDirection] = useState<1 | -1>(1);

  const currentView: NavEntry | null = navStack[navStack.length - 1] ?? null;
  const viewType: ViewType = currentView?.type ?? "search";

  const handleSearch = async (page: number = 0) => {
    if (!query) return;

    setLoading(true);
    setError(null);
    if (page === 0) setSearchResults(null);

    try {
      const result = await searchMusic(query, page);
      if (!result.success) throw new Error(result.error || t("error"));
      setSearchResults(result.data!);
      setCurrentPage(page);
      setAnimDirection(-1);
      setNavStack([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error"));
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (trackId: string) => {
    setDownloading(trackId);
    setError(null);
    setDownloadProgress(new Map(downloadProgress.set(trackId, 0)));

    try {
      const downloadUrl = `/api/music/download?trackId=${encodeURIComponent(trackId)}`;
      const response = await fetch(downloadUrl);

      if (!response.ok) {
        throw new Error("Failed to start download");
      }
      const contentDisposition = response.headers.get("Content-Disposition");
      const xFilename = response.headers.get("X-Filename");
      let filename = "track.mp3";
      
      if (xFilename) {
        filename = decodeURIComponent(xFilename);
      } else if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = decodeURIComponent(filenameMatch[1].replace(/['"]/g, ""));
        }
      }
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Failed to get stream reader");
      }
      const chunks: Uint8Array[] = [];
      let receivedLength = 0;

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        chunks.push(value);
        receivedLength += value.length;
        setDownloadProgress(new Map(downloadProgress.set(trackId, receivedLength)));
      }
      const blob = new Blob(chunks as BlobPart[], { type: "audio/mpeg" });
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
      setDownloadedTracks(new Set(downloadedTracks.add(trackId)));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error"));
    } finally {
      setDownloading(null);
      setTimeout(() => {
        setDownloadProgress((prev) => {
          const newMap = new Map(prev);
          newMap.delete(trackId);
          return newMap;
        });
      }, 2000);
    }
  };

  const handleViewArtist = async (artistId: string, artistName: string) => {
    setError(null);

    try {
      const result = await getArtistTracks(artistId);
      if (!result.success || !result.data?.mixed) {
        throw new Error(result.error || t("errorLoadingTracks"));
      }

      setAnimDirection(1);
      setNavStack((prev) => [
        ...prev,
        { type: "artist", title: artistName, mixed: result.data!.mixed },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorOccurred"));
    }
  };

  const handleViewAlbum = async (albumId: string, albumTitle: string) => {
    setError(null);

    try {
      const result = await getAlbumTracks(albumId);
      if (!result.success || !result.data?.mixed) {
        throw new Error(result.error || t("errorLoadingTracks"));
      }

      const tracks = result.data.mixed
        .filter((item) => item.type === "track" && item.track)
        .map((item) => item.track!);

      setAnimDirection(1);
      setNavStack((prev) => [
        ...prev,
        { type: "album", title: albumTitle, tracks },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorOccurred"));
    }
  };

  const handleBack = () => {
    setAnimDirection(-1);
    setNavStack((prev) => prev.slice(0, -1));
  };

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const getCoverUrl = (coverUri?: string) => {
    if (!coverUri) return null;
    return `https://${coverUri.replace("%%", "200x200")}`;
  };

  const prevEntry = navStack[navStack.length - 2];
  const backLabel = prevEntry
    ? `${t(prevEntry.type === "artist" ? "backToArtist" : "backToAlbum")}: ${prevEntry.title}`
    : t("backToSearchResults");

  const trackTranslations = {
    available: t("available"),
    unavailable: t("unavailable"),
    downloading: t("downloading"),
    downloaded: t("downloaded"),
    download: t("download"),
    trackReady: t("trackReady"),
    open: t("open"),
    buffering: t("buffering"),
  };
  const slideVariants = {
    enter: (dir: number) => ({ opacity: 0, y: dir * 30 }),
    center: { opacity: 1, y: 0 },
    exit: (dir: number) => ({ opacity: 0, y: -dir * 30 }),
  };

  const slideTransition = { duration: 0.3 };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <motion.section
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 text-primary flex size-16 items-center justify-center rounded-2xl">
            <Music className="size-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
          </div>
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="overflow-hidden">
          <CardHeader>
            <AnimatePresence mode="wait">
              {viewType === "search" ? (
                <motion.div
                  key="search-header"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <CardTitle>{t("title")}</CardTitle>
                  <CardDescription>{t("description")}</CardDescription>
                </motion.div>
              ) : (
                <motion.div
                  key={`header-${navStack.length}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Button variant="ghost" size="sm" onClick={handleBack}>
                    <ArrowLeft className="mr-2 size-4" />
                    {backLabel}
                  </Button>
                  <CardTitle
                    className="mt-2"
                    dangerouslySetInnerHTML={{ __html: currentView!.title }}
                  />
                  <CardDescription>
                    {viewType === "artist" ? t("artistTracks") : t("albumTracks")}
                  </CardDescription>
                </motion.div>
              )}
            </AnimatePresence>
          </CardHeader>

          <CardContent className="space-y-4 overflow-x-clip">
            <div className="flex gap-2">
              <Input
                placeholder={t("searchPlaceholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch(0)}
              />
              <Button onClick={() => handleSearch(0)} disabled={!query || loading} className="shrink-0">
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

            <AnimatePresence mode="popLayout" custom={animDirection}>
              {viewType === "search" && searchResults && searchResults.mixed.length > 0 && (
                <motion.div
                  key="search-results"
                  custom={animDirection}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={slideTransition}
                  className="space-y-4"
                >
                  <Separator />
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{t("searchResults")}</span>
                    <span>{t("tracksFound")}: {searchResults.total}</span>
                  </div>
                  <ScrollArea className="h-[60vh] sm:h-[50vh]">
                    <div className="space-y-3 pr-4">
                      {searchResults.mixed.map((item) => {
                        if (item.type === "track" && item.track) {
                          return (
                            <TrackCard
                              key={`track-${item.track.id}`}
                              track={item.track}
                              isDownloading={downloading === item.track.id}
                              downloadProgress={downloadProgress.get(item.track.id)}
                              downloadComplete={downloadedTracks.has(item.track.id)}
                              onDownload={handleDownload}
                              formatDuration={formatDuration}
                              getCoverUrl={getCoverUrl}
                              translations={trackTranslations}
                            />
                          );
                        }
                        if (item.type === "artist" && item.artist) {
                          return (
                            <ArtistCard
                              key={`artist-${item.artist.id}`}
                              artist={item.artist}
                              onViewArtist={handleViewArtist}
                              getCoverUrl={getCoverUrl}
                              translations={{
                                artist: t("artist"),
                                tracksCount: t("tracksCount"),
                              }}
                            />
                          );
                        }
                        if (item.type === "album" && item.album) {
                          return (
                            <AlbumCard
                              key={`album-${item.album.id}`}
                              album={item.album}
                              onViewAlbum={handleViewAlbum}
                              getCoverUrl={getCoverUrl}
                              translations={{
                                album: t("album"),
                                tracksLower: t("tracksLower"),
                              }}
                            />
                          );
                        }
                        return null;
                      })}
                    </div>
                  </ScrollArea>

                  {searchResults.total > 20 && (
                    <>
                      <Separator />
                      <Pagination className="overflow-x-auto">
                        <PaginationContent className="flex-nowrap">
                          <PaginationItem>
                            <PaginationPrevious
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                if (currentPage > 0) handleSearch(currentPage - 1);
                              }}
                              className={currentPage === 0 ? "pointer-events-none opacity-50" : ""}
                              text={t("back")}
                            />
                          </PaginationItem>
                          {Array.from(
                            { length: Math.min(5, Math.ceil(searchResults.total / 20)) },
                            (_, i) => {
                              const pageNum = currentPage < 3 ? i : currentPage - 2 + i;
                              if (pageNum >= Math.ceil(searchResults.total / 20)) return null;
                              return (
                                <PaginationItem key={pageNum}>
                                  <PaginationLink
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); handleSearch(pageNum); }}
                                    isActive={currentPage === pageNum}
                                  >
                                    {pageNum + 1}
                                  </PaginationLink>
                                </PaginationItem>
                              );
                            },
                          )}
                          <PaginationItem>
                            <PaginationNext
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                if (currentPage < Math.ceil(searchResults.total / 20) - 1) {
                                  handleSearch(currentPage + 1);
                                }
                              }}
                              className={
                                currentPage >= Math.ceil(searchResults.total / 20) - 1
                                  ? "pointer-events-none opacity-50"
                                  : ""
                              }
                              text={t("next")}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </>
                  )}
                </motion.div>
              )}

              {viewType !== "search" && currentView && (
                <motion.div
                  key={`view-depth-${navStack.length}`}
                  custom={animDirection}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={slideTransition}
                >
                  <Separator className="mb-4" />
                  {viewType === "artist" && currentView.mixed && currentView.mixed.length > 0 ? (
                    <ScrollArea className="h-[60vh] sm:h-[50vh]">
                      <div className="space-y-3 pr-4">
                        {currentView.mixed.map((item) => {
                          if (item.type === "track" && item.track) {
                            return (
                              <TrackCard
                                key={`track-${item.track.id}`}
                                track={item.track}
                                isDownloading={downloading === item.track.id}
                                downloadProgress={downloadProgress.get(item.track.id)}
                                downloadComplete={downloadedTracks.has(item.track.id)}
                                onDownload={handleDownload}
                                formatDuration={formatDuration}
                                getCoverUrl={getCoverUrl}
                                translations={trackTranslations}
                              />
                            );
                          }
                          if (item.type === "album" && item.album) {
                            return (
                              <AlbumCard
                                key={`album-${item.album.id}`}
                                album={item.album}
                                onViewAlbum={handleViewAlbum}
                                getCoverUrl={getCoverUrl}
                                translations={{
                                  album: t("album"),
                                  tracksLower: t("tracksLower"),
                                }}
                              />
                            );
                          }
                          return null;
                        })}
                      </div>
                    </ScrollArea>
                  ) : currentView.tracks && currentView.tracks.length > 0 ? (
                    <ScrollArea className="h-[60vh] sm:h-[50vh]">
                      <div className="space-y-3 pr-4">
                        {currentView.tracks.map((track) => (
                          <TrackCard
                            key={track.id}
                            track={track}
                            isDownloading={downloading === track.id}
                            downloadProgress={downloadProgress.get(track.id)}
                            downloadComplete={downloadedTracks.has(track.id)}
                            onDownload={handleDownload}
                            formatDuration={formatDuration}
                            getCoverUrl={getCoverUrl}
                            translations={trackTranslations}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="text-muted-foreground py-8 text-center">
                      {t("noTracksFound")}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}