import { useState } from "react"
import { getYouTubeVideoInfo } from "@/app/actions/youtube"

interface VideoInfo {
  title: string
  duration: number
  thumbnail: string
  description: string
  formats: any[]
}

interface QualityOption {
  label: string
  height: number
  formatId: string
}

export function useYouTubeDownloader() {
  const [url, setUrl] = useState("")
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null)
  const [selectedFormatId, setSelectedFormatId] = useState<string>("")
  const [format, setFormat] = useState("mp4")
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [availableQualities, setAvailableQualities] = useState<QualityOption[]>([])
  const [availableFormats, setAvailableFormats] = useState<string[]>([])

  const fetchVideoInfo = async () => {
    if (!url) return

    setLoading(true)
    setError(null)
    setVideoInfo(null)
    setDownloadUrl(null)

    try {
      const result = await getYouTubeVideoInfo(url)

      if (!result.success) {
        throw new Error(result.error || "Failed to fetch video info")
      }

      setVideoInfo(result.data!)
      const formats = result.data!.formats || []
      const qualityMap = new Map<number, any>()
      const formatTypes = new Set<string>()

      formats.forEach((fmt: any) => {
        if (fmt.height && fmt.vcodec && fmt.vcodec !== "none" && fmt.format_id) {
          if (!qualityMap.has(fmt.height) || (fmt.tbr && qualityMap.get(fmt.height)?.tbr && fmt.tbr > qualityMap.get(fmt.height)!.tbr!)) {
            qualityMap.set(fmt.height, fmt)
          }
        }
        if (fmt.ext && fmt.vcodec && fmt.vcodec !== "none") {
          formatTypes.add(fmt.ext)
        }
      })

      const qualityOptions: QualityOption[] = Array.from(qualityMap.entries())
        .map(([height, fmt]) => ({
          label: fmt.format_note || `${height}p`,
          height: height,
          formatId: fmt.format_id!
        }))
        .sort((a, b) => b.height - a.height)

      setAvailableQualities(qualityOptions)
      setAvailableFormats(Array.from(formatTypes))
      
      if (qualityOptions.length > 0) {
        setSelectedFormatId(qualityOptions[0].formatId)
      }
      if (formatTypes.has("mp4")) {
        setFormat("mp4")
      } else if (formatTypes.size > 0) {
        setFormat(Array.from(formatTypes)[0])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const downloadVideo = async () => {
    if (!url) return

    setDownloading(true)
    setError(null)
    setDownloadUrl(null)
    setDownloadProgress(0)

    try {
      const params = new URLSearchParams({
        url: url,
        format: format,
      })

      if (selectedFormatId) {
        params.append("formatId", selectedFormatId)
      }

      const downloadUrl = `/api/youtube/download?${params.toString()}`
      const response = await fetch(downloadUrl)

      if (!response.ok) {
        throw new Error("Failed to start download")
      }

      const contentDisposition = response.headers.get("Content-Disposition")
      const xFilename = response.headers.get("X-Filename")
      let filename = "video"
      
      if (xFilename) {
        filename = decodeURIComponent(xFilename)
      } else if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
        if (filenameMatch && filenameMatch[1]) {
          filename = decodeURIComponent(filenameMatch[1].replace(/['"]/g, ""))
        }
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("Failed to get stream reader")
      }

      const chunks: BlobPart[] = []
      let receivedLength = 0

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        chunks.push(value)
        receivedLength += value.length
        setDownloadProgress(receivedLength)
      }

      const blob = new Blob(chunks, { 
        type: format === "mp3" ? "audio/mpeg" : "video/mp4" 
      })
      const blobUrl = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = blobUrl
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(blobUrl)
      setDownloadUrl("#")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setDownloading(false)
      setDownloadProgress(0)
    }
  }

  return {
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
  }
}
