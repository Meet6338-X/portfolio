import { getAbsoluteUrl } from "@/lib/site";

export const FILM = {
  src720: "/film/intro-720.v3.mp4",
  src480: "/film/intro-480.v3.mp4",
  poster: "/film/poster.v1.png",
  captions: "/film/intro.v3.vtt",
  posterWidth: 1920,
  posterHeight: 1080,
  title: "Meet Shah, AI Engineer: Modules & Systems That Compound (30s)",
  description:
    "A 30 second film by Meet Shah. He thinks first. His agents build, review and fix. The result is modules and systems that compound.",
  uploadDate: "2026-12-19T00:00:00+05:30",
  duration: "PT30S",
} as const;

export function buildFilmJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: FILM.title,
    description: FILM.description,
    thumbnailUrl: getAbsoluteUrl(FILM.poster),
    uploadDate: FILM.uploadDate,
    duration: FILM.duration,
    contentUrl: getAbsoluteUrl(FILM.src720),
  };
}
