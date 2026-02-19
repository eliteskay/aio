import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 300;

const API_BASE_URL = process.env.YANDEX_MUSIC_API_URL || "http://localhost:3000";
const API_KEY = process.env.YANDEX_MUSIC_API_KEY;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const trackId = searchParams.get("trackId");

    console.log("Music download request:", { trackId });

    if (!trackId) {
      return NextResponse.json(
        { error: "Track ID is required" },
        { status: 400 }
      );
    }

    if (!API_KEY) {
      return NextResponse.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }
    const apiResponse = await fetch(`${API_BASE_URL}/api/track/${trackId}/download`, {
      method: "POST",
      headers: {
        "X-API-Key": API_KEY,
      },
    });

    if (!apiResponse.ok) {
      throw new Error(`API error: ${apiResponse.status}`);
    }

    const apiResult = await apiResponse.json();

    if (!apiResult.success || !apiResult.data?.url) {
      throw new Error(apiResult.error || "Failed to get download URL");
    }

    const downloadUrl = apiResult.data.url;
    const trackInfo = apiResult.data.track;

    console.log("Got download URL, starting stream");
    const audioResponse = await fetch(downloadUrl);

    if (!audioResponse.ok) {
      throw new Error(`Failed to fetch audio: ${audioResponse.status}`);
    }

    const audioStream = audioResponse.body;

    if (!audioStream) {
      throw new Error("No audio stream available");
    }

    const filename = `${trackInfo.artist} - ${trackInfo.title}.mp3`
      .replace(/[<>:"/\\|?*]/g, "_");

    const headers = new Headers();
    headers.set("Content-Type", "audio/mpeg");
    headers.set("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`);
    headers.set("X-Filename", encodeURIComponent(filename));
    headers.set("Cache-Control", "no-cache");

    const contentLength = audioResponse.headers.get("Content-Length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    console.log("Sending streaming response");

    return new NextResponse(audioStream, {
      headers,
    });
  } catch (error: any) {
    console.error("Music download error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to download track" },
      { status: 500 }
    );
  }
}
