import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import { Readable } from "stream";
import fs from "fs";
import { getInfoAsyncLike } from "@/app/actions/youtube";

export const maxDuration = 300;

const YTDLP_PROXY = process.env.YTDLP_PROXY || "";

function getYtDlpPath(): string {
  const ytdlpBinary = process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp";
  return path.join(process.cwd(), "bin", ytdlpBinary);
}

function getFfmpegPath(): string {
  const ffmpegBinary = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
  return path.join(process.cwd(), "bin", ffmpegBinary);
}



export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const url = searchParams.get("url");
    const formatId = searchParams.get("formatId");
    const format = searchParams.get("format");

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const ext = format === "mp3" ? "mp3" : format || "mp4";
    let filename = `video.${ext}`;

    try {
      const info = await getInfoAsyncLike(url);

      if ("title" in info && info.title) {
        const sanitized = info.title.replace(/[<>:"/\\|?*]/g, "_");
        filename = `${sanitized}.${ext}`;
      }
    } catch (err) {
      console.error("Failed to get video info:", err);
    }

    const args = [url, "-o", "-"];

    if (YTDLP_PROXY) {
      args.push("--proxy", YTDLP_PROXY);
    }
    args.push("--force-ipv4");

    const ffmpegPath = getFfmpegPath();
    args.push("--ffmpeg-location", ffmpegPath);

    let cleanFormatId = formatId;
    if (formatId && formatId.includes("-")) {
      cleanFormatId = formatId.split("-")[0];
    }

    if (format === "mp3") {
      args.push("-f", "bestaudio");
      args.push("--extract-audio");
      args.push("--audio-format", "mp3");
    } else if (cleanFormatId) {
      args.push("-f", `${cleanFormatId}+ba/b`);
      args.push("--recode-video", "mp4");
    } else {
      args.push("-f", "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]");
      args.push("--recode-video", "mp4");
    }

    if (format !== "mp3") {
      args.push("--merge-output-format", ext);
    }

    args.push("--verbose");

    args.push("--prefer-ffmpeg");

    console.log("yt-dlp args:", args);

    const ytdlpPath = getYtDlpPath();

    const ytdlpProcess = spawn(ytdlpPath, args, {
      stdio: ["ignore", "pipe", "pipe"],
    });

    request.signal.addEventListener("abort", () => {
      console.log("Client aborted → killing yt-dlp");
      ytdlpProcess.kill("SIGKILL");
    });

    let stderrOutput = "";

    ytdlpProcess.stderr.on("data", (data) => {
      const msg = data.toString();
      stderrOutput += msg;
      console.log("yt-dlp:", msg);
    });

    ytdlpProcess.on("error", (err) => {
      console.error("yt-dlp process error:", err);
    });

    ytdlpProcess.on("exit", (code) => {
      console.log("yt-dlp exited:", code);
      if (code !== 0) {
        console.error("yt-dlp failed:", stderrOutput);
      }
    });

    let contentType = "video/mp4";

    if (format === "mp3") contentType = "audio/mpeg";
    if (format === "webm") contentType = "video/webm";
    if (format === "mkv") contentType = "video/x-matroska";

    const headers = new Headers();
    headers.set("Content-Type", contentType);
    headers.set(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(filename)}"`,
    );
    headers.set("Cache-Control", "no-cache");
    headers.set("X-Filename", encodeURIComponent(filename));

    const stream = Readable.toWeb(
      ytdlpProcess.stdout,
    ) as unknown as ReadableStream;

    console.log("Streaming response started");

    return new NextResponse(stream, { headers });
  } catch (error: any) {
    console.error("Download error:", error);

    return NextResponse.json(
      { error: error.message || "Failed to download video" },
      { status: 500 },
    );
  }
}
