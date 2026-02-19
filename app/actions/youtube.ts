"use server";

import { spawn } from "child_process";
import path from "path";

const YTDLP_PROXY = process.env.YTDLP_PROXY || "";

function getYtDlpPath(): string {
  const ytdlpBinary = process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp";
  return path.join(process.cwd(), "bin", ytdlpBinary);
}

export async function getInfoAsyncLike(
  url: string,
  proxy?: string
): Promise<any> {
  return new Promise((resolve, reject) => {
    const ytdlpPath = getYtDlpPath();

    const args = [
      "--dump-json",
      "--skip-download",
      "--no-warnings",
      "--no-playlist",
    ];

    if (proxy) {
      args.push("--proxy", proxy);
    }

    args.push(url);

    const proc = spawn(ytdlpPath, args);

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (d) => (stdout += d.toString()));
    proc.stderr.on("data", (d) => (stderr += d.toString()));

    proc.on("error", reject);

    proc.on("close", (code) => {
      if (code !== 0) {
        console.error("getInfoAsyncLike stderr:", stderr);
        return reject(
          new Error(`yt-dlp failed (${code}): ${stderr}`)
        );
      }

      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error("Failed to parse yt-dlp JSON"));
      }
    });
  });
}

export async function getYouTubeVideoInfo(url: string) {
  try {
    if (!url) {
      return { success: false, error: "URL is required" };
    }

    const info = await getInfoAsyncLike(url, YTDLP_PROXY)

    if ("duration" in info) {
      return {
        success: true,
        data: {
          title: info.title,
          duration: info.duration,
          thumbnail: info.thumbnail,
          formats: info.formats,
          description: info.description,
        },
      };
    } else {
      return { success: false, error: "Playlists are not supported" };
    }
  } catch (error: any) {
    console.error("Error fetching video info:", error);
    return { success: false, error: "Failed to fetch video information" };
  }
}
