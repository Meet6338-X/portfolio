import { FilmPlayer } from "@/components/FilmPlayer";
import { FILM, buildFilmJsonLd } from "@/lib/film";

export function FilmSection() {
  return (
    <section aria-label="Film" className="pb-16 sm:pb-20">
      <div className="hairline-b mb-7 flex items-baseline justify-between gap-4 pb-2.5">
        <h2
          className="font-mono-meta m-0 text-[12px] font-medium uppercase tracking-[0.08em]"
          style={{ color: "var(--text-muted)" }}
        >
          Film
        </h2>
        <span
          className="font-mono-meta text-[12px]"
          style={{ color: "var(--text-muted)" }}
        >
          30 s, with sound
        </span>
      </div>
      <FilmPlayer />
      <p
        className="font-mono-meta mt-3 text-[12px]"
        style={{ color: "var(--text-muted)" }}
      >
        <a href={FILM.src720} className="muted-link">
          Watch the film (mp4)
        </a>
      </p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFilmJsonLd()).replace(/</g, "\\u003c"),
        }}
      />
    </section>
  );
}
