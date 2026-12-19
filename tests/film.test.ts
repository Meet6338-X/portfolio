import { describe, expect, test } from "bun:test";
import { FILM, buildFilmJsonLd } from "@/lib/film";

describe("buildFilmJsonLd", () => {
  const ld = buildFilmJsonLd();

  test("is a VideoObject with required fields", () => {
    expect(ld["@type"]).toBe("VideoObject");
    expect(ld.name).toBe(FILM.title);
    expect(ld.description).toBe(FILM.description);
    expect(ld.uploadDate).toBe("2026-12-19T00:00:00+05:30");
    expect(ld.duration).toBe("PT30S");
  });

  test("uses absolute URLs and omits embedUrl", () => {
    expect(ld.thumbnailUrl).toMatch(/^https?:\/\/.+\/film\/poster\.v1\.png$/);
    expect(ld.contentUrl).toMatch(/^https?:\/\/.+\/film\/intro-720\.v3\.mp4$/);
    expect("embedUrl" in ld).toBe(false);
  });
});

test("every file named in FILM exists in public/", async () => {
  const { existsSync } = await import("node:fs");
  const { join } = await import("node:path");
  for (const p of [FILM.src720, FILM.src480, FILM.poster, FILM.captions]) {
    expect(existsSync(join(process.cwd(), "public", p))).toBe(true);
  }
});
