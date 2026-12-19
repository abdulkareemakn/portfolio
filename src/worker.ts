interface Env {
  ASSETS: Fetcher;
  SPOTIFY_CLIENT_ID: string;
  SPOTIFY_CLIENT_SECRET: string;
  SPOTIFY_REFRESH_TOKEN: string;
}

interface SpotifyTrack {
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  external_urls: { spotify: string };
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

async function fetchSpotify(url: string, token: string) {
  return fetch(url, { headers: { authorization: `Bearer ${token}` } });
}

function formatTrack(track: SpotifyTrack, playing: boolean, playedAt?: string) {
  return {
    title: track.name,
    artist: track.artists.map(({ name }) => name).join(", "),
    album: track.album.name,
    image: track.album.images[0]?.url ?? null,
    url: track.external_urls.spotify,
    playing,
    playedAt: playedAt ?? null,
  };
}

async function recentlyPlayed(env: Env) {
  const basic = btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`);
  const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      authorization: `Basic ${basic}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: env.SPOTIFY_REFRESH_TOKEN,
    }),
  });
  if (!tokenResponse.ok) throw new Error("Spotify authorization failed");
  const { access_token: token } = (await tokenResponse.json()) as {
    access_token: string;
  };

  const current = await fetchSpotify(
    "https://api.spotify.com/v1/me/player/currently-playing",
    token,
  );
  if (current.status === 200) {
    const playback = (await current.json()) as {
      is_playing: boolean;
      item: SpotifyTrack | null;
    };
    if (playback.is_playing && playback.item) {
      return formatTrack(playback.item, true);
    }
  } else if (current.status !== 204 && !current.ok) {
    console.error(
      "Spotify playback lookup failed:",
      current.status,
      await current.text(),
    );
    if (current.status !== 403)
      throw new Error("Spotify playback lookup failed");
  }

  const recent = await fetchSpotify(
    "https://api.spotify.com/v1/me/player/recently-played?limit=1",
    token,
  );
  if (!recent.ok) {
    console.error(
      "Spotify history lookup failed:",
      recent.status,
      await recent.text(),
    );
    throw new Error("Spotify history lookup failed");
  }
  const history = (await recent.json()) as {
    items: { track: SpotifyTrack; played_at: string }[];
  };
  const last = history.items[0];
  return last ? formatTrack(last.track, false, last.played_at) : null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/spotify") {
      if (request.method !== "GET")
        return json({ error: "Method not allowed" }, 405);
      if (
        !env.SPOTIFY_CLIENT_ID ||
        !env.SPOTIFY_CLIENT_SECRET ||
        !env.SPOTIFY_REFRESH_TOKEN
      ) {
        return json({ error: "Spotify is not configured" }, 503);
      }
      try {
        return json(await recentlyPlayed(env));
      } catch (error) {
        console.error("Spotify request failed:", error);
        return json({ error: "Spotify is temporarily unavailable" }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
