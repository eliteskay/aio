"use client";

import { Download } from "lucide-react";
import { useTranslations } from 'next-intl';
import { motion } from "motion/react";
import { useYouTubeDownloader } from "@/hooks/use-youtube-downloader";
import { VideoSearch } from "./components/video-search";
import { VideoInfo } from "./components/video-info";
import { FormatSelector } from "./components/format-selector";


export default function YouTubeDownloaderPage() {
  const t = useTranslations('youtubeDownloader');
  
  const {
    url,
    setUrl,
    videoInfo,
    selectedFormatId,
    setSelectedFormatId,
    format,
    setFormat,
    loading,
    downloading,
    downloadProgress,
    downloadUrl,
    error,
    availableQualities,
    availableFormats,
    fetchVideoInfo,
    downloadVideo,
  } = useYouTubeDownloader();

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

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
            <Download className="size-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
          </div>
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <VideoSearch
          url={url}
          loading={loading}
          error={error}
          onUrlChange={setUrl}
          onSearch={fetchVideoInfo}
          t={t}
        />
      </motion.div>

      {videoInfo && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <VideoInfo
              title={videoInfo.title}
              duration={videoInfo.duration}
              thumbnail={videoInfo.thumbnail}
              description={videoInfo.description}
              formatDuration={formatDuration}
              t={t}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <FormatSelector
              format={format}
              selectedFormatId={selectedFormatId}
              availableFormats={availableFormats}
              availableQualities={availableQualities}
              downloading={downloading}
              downloadProgress={downloadProgress}
              downloadUrl={downloadUrl}
              onFormatChange={setFormat}
              onQualityChange={setSelectedFormatId}
              onDownload={downloadVideo}
              t={t}
            />
          </motion.div>
        </>
      )}
    </div>
  );
}
