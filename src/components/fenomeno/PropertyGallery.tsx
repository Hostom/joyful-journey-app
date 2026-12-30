import { useEffect, useRef, useState } from "react";

export function PropertyGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);

  const hasImages = images.length > 0;
  const thumbnailCount = Math.min(5, images.length);

  const scrollToIndex = (i: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const goPrev = () => {
    if (!hasImages) return;
    const next = (index - 1 + images.length) % images.length;
    setIndex(next);
    scrollToIndex(next);
  };
  const goNext = () => {
    if (!hasImages) return;
    const next = (index + 1) % images.length;
    setIndex(next);
    scrollToIndex(next);
  };

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el?.clientWidth) return;
    const slideWidth = el.clientWidth;
    const i = Math.max(0, Math.min(images.length - 1, Math.round(el.scrollLeft / slideWidth)));
    if (i !== index) setIndex(i);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget || lightboxOpen) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (hasImages) {
        setLightboxIndex(index);
        setLightboxOpen(true);
      }
    }
  };

  useEffect(() => {
    const row = thumbsRef.current;
    const thumb = row?.children[index] as HTMLElement | undefined;
    if (row && thumb && row.scrollWidth > row.clientWidth) {
      row.scrollLeft = thumb.offsetLeft - (row.clientWidth - thumb.clientWidth) / 2;
    }
  }, [index]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowRight")
        setLightboxIndex((i) => (i + 1) % images.length);
      else if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]);

  if (!hasImages) {
    return (
      <div className="relative aspect-[16/10] bg-forest-deep flex items-center justify-center text-cream-foundation/85 text-sm">
        Sem fotos disponíveis
      </div>
    );
  }

  return (
    <>
      <div
        role="region"
        aria-label={`Galeria de fotos: ${alt}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-gold-classic rounded"
      >
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar aspect-[16/10] rounded-lg bg-cream-stone"
        >
          {images.map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="snap-center shrink-0 w-full h-full"
            >
              <img
                src={src}
                alt={`${alt} — ${i + 1}`}
                onClick={() => {
                  setLightboxIndex(i);
                  setLightboxOpen(true);
                }}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                className="w-full h-full object-cover cursor-zoom-in"
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto anterior"
              className="absolute top-1/2 left-2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/70 text-cream-foundation transition"
            >
              <span className="material-symbols-outlined text-lg">chevron_left</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Próxima foto"
              className="absolute top-1/2 right-2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/70 text-cream-foundation transition"
            >
              <span className="material-symbols-outlined text-lg">chevron_right</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(index);
                setLightboxOpen(true);
              }}
              aria-label={`Ampliar foto ${index + 1} de ${images.length}`}
              className="absolute bottom-3 right-3 flex items-center gap-2 bg-forest-deep/85 rounded-md text-white px-3 py-2 text-sm tabular-nums cursor-zoom-in"
            >
              <span className="material-symbols-outlined" aria-hidden="true">fullscreen</span>
              {index + 1} / {images.length}
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div
          ref={thumbsRef}
          className="relative grid grid-flow-col gap-2 mt-2 overflow-x-auto no-scrollbar"
          style={{ gridAutoColumns: `calc((100% - ${(thumbnailCount - 1) * 0.5}rem) / ${thumbnailCount})` }}
        >
          {images.map((src, i) => (
            <button
              key={`${src}-thumb-${i}`}
              type="button"
              onClick={() => {
                setIndex(i);
                scrollToIndex(i);
              }}
              aria-current={i === index}
              className={`relative aspect-[16/9] overflow-hidden rounded-md cursor-pointer focus-visible:-outline-offset-2 ${
                i === index
                  ? "after:absolute after:inset-0 after:rounded-md after:border-2 after:border-gold-classic"
                  : "opacity-70 hover:opacity-100"
              } transition-all`}
            >
              <img
                src={src}
                alt={`${alt} — miniatura ${i + 1}`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            aria-label="Fechar"
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-cream-foundation"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i - 1 + images.length) % images.length);
                }}
                aria-label="Foto anterior"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-cream-foundation"
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i + 1) % images.length);
                }}
                aria-label="Próxima foto"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-cream-foundation"
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </>
          )}
          <img
            src={images[lightboxIndex]}
            alt={`${alt} — ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            decoding="async"
            className="max-w-full max-h-full object-contain p-6"
          />
        </div>
      )}
    </>
  );
}
