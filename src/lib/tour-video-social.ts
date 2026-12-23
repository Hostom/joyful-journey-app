type LinkTourSocial =
  | { plataforma: "YouTube"; url: string; videoId: string }
  | { plataforma: "Instagram"; url: string };

const HOSTS_YOUTUBE = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
const HOSTS_INSTAGRAM = new Set(["instagram.com", "www.instagram.com"]);

export function normalizarLinkTourSocial(link: string): LinkTourSocial | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;

  if (HOSTS_INSTAGRAM.has(url.hostname)) {
    const publicacao = /^\/(reel|p|tv)\/([A-Za-z0-9_-]{1,64})\/?$/.exec(url.pathname);
    return publicacao
      ? {
          plataforma: "Instagram",
          url: `https://www.instagram.com/${publicacao[1]}/${publicacao[2]}/`,
        }
      : null;
  }

  let videoId: string | null | undefined;
  if (url.hostname === "youtu.be") {
    videoId = /^\/([A-Za-z0-9_-]{11})\/?$/.exec(url.pathname)?.[1];
  } else if (HOSTS_YOUTUBE.has(url.hostname)) {
    videoId =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : /^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})\/?$/.exec(url.pathname)?.[1];
  }

  return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)
    ? { plataforma: "YouTube", url: `https://www.youtube.com/watch?v=${videoId}`, videoId }
    : null;
}
