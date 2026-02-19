"use server";

interface SearchResult {
  success: boolean;
  data?: {
    mixed: Array<{
      type: string;
      track?: {
        id: string;
        title: string;
        artists: Array<{ id: string; name: string }>;
        available: boolean;
        albums?: Array<{ id: string; title: string }>;
        coverUri?: string;
        durationMs?: number;
      };
      artist?: {
        id: string;
        name: string;
        coverUri?: string;
        trackCount?: number;
      };
      album?: {
        id: string;
        title: string;
        artists?: Array<{ id: string; name: string }>;
        coverUri?: string;
        trackCount?: number;
        year?: number;
      };
    }>;
    total: number;
    page: number;
  };
  error?: string;
}

interface TracksResult {
  success: boolean;
  data?: {
    mixed: Array<{
      type: string;
      track?: {
        id: string;
        title: string;
        artists: Array<{ id: string; name: string }>;
        available: boolean;
        albums?: Array<{ id: string; title: string }>;
        coverUri?: string;
        durationMs?: number;
      };
    }>;
    total: number;
    page?: number;
    perPage?: number;
    title?: string;
  };
  error?: string;
}

interface DownloadResult {
  success: boolean;
  data?: {
    url: string;
    cached: boolean;
    track: {
      id: string;
      title: string;
      artist: string;
      album?: string;
    };
  };
  error?: string;
}

interface LyricsResult {
  success: boolean;
  data?: {
    lyrics: string;
    hasLyrics: boolean;
  };
  error?: string;
}

const API_BASE_URL = process.env.YANDEX_MUSIC_API_URL || "http://localhost:3000";
const API_KEY = process.env.YANDEX_MUSIC_API_KEY;

export async function searchMusic(query: string, page: number = 0): Promise<SearchResult> {
  try {
    if (!query) {
      return { success: false, error: "Поисковый запрос обязателен" };
    }

    if (!API_KEY) {
      return { success: false, error: "API ключ не настроен" };
    }

    const response = await fetch(`${API_BASE_URL}/api/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY,
      },
      body: JSON.stringify({ query, page }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      return { success: false, error: result.error || "Ошибка поиска" };
    }

    return {
      success: true,
      data: result.data,
    };
  } catch (error: any) {
    console.error("Error searching music:", error);
    return {
      success: false,
      error: error.message || "Не удалось выполнить поиск",
    };
  }
}

export async function downloadTrack(trackId: string): Promise<DownloadResult> {
  try {
    if (!trackId) {
      return { success: false, error: "ID трека обязателен" };
    }

    if (!API_KEY) {
      return { success: false, error: "API ключ не настроен" };
    }

    const response = await fetch(`${API_BASE_URL}/api/track/${trackId}/download`, {
      method: "POST",
      headers: {
        "X-API-Key": API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      return { success: false, error: result.error || "Ошибка скачивания" };
    }

    return {
      success: true,
      data: result.data,
    };
  } catch (error: any) {
    console.error("Error downloading track:", error);
    return {
      success: false,
      error: error.message || "Не удалось скачать трек",
    };
  }
}

export async function getArtistTracks(artistId: string): Promise<TracksResult> {
  try {
    if (!artistId) {
      return { success: false, error: "ID артиста обязателен" };
    }

    if (!API_KEY) {
      return { success: false, error: "API ключ не настроен" };
    }

    const response = await fetch(`${API_BASE_URL}/api/artist/${artistId}/mixed`, {
      method: "GET",
      headers: {
        "X-API-Key": API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    console.log(result.data.mixed)

    if (!result.success) {
      return { success: false, error: result.error || "Ошибка получения треков" };
    }

    return {
      success: true,
      data: result.data,
    };
  } catch (error: any) {
    console.error("Error fetching artist tracks:", error);
    return {
      success: false,
      error: error.message || "Не удалось получить треки артиста",
    };
  }
}

export async function getAlbumTracks(albumId: string): Promise<TracksResult> {
  try {
    if (!albumId) {
      return { success: false, error: "ID альбома обязателен" };
    }

    if (!API_KEY) {
      return { success: false, error: "API ключ не настроен" };
    }

    const response = await fetch(`${API_BASE_URL}/api/album/${albumId}`, {
      method: "GET",
      headers: {
        "X-API-Key": API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      return { success: false, error: result.error || "Ошибка получения треков" };
    }

    return {
      success: true,
      data: result.data,
    };
  } catch (error: any) {
    console.error("Error fetching album tracks:", error);
    return {
      success: false,
      error: error.message || "Не удалось получить треки альбома",
    };
  }
}
