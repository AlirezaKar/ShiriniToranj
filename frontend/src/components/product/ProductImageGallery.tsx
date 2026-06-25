"use client";

import { useCallback, useEffect, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { fa } from "@/lib/i18n/fa";

export type GalleryImage = {
  id: number;
  url: string | null;
  alt_text: string | null;
  is_main: boolean;
};

type Props = {
  images: GalleryImage[];
  fallbackUrl?: string | null;
  title: string;
};

export function ProductImageGallery({ images, fallbackUrl, title }: Props) {
  const slides =
    images.length > 0
      ? images
      : fallbackUrl
        ? [{ id: 0, url: fallbackUrl, alt_text: title, is_main: true }]
        : [];

  const [activeIndex, setActiveIndex] = useState(() => {
    const mainIdx = slides.findIndex((i) => i.is_main);
    return mainIdx >= 0 ? mainIdx : 0;
  });
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [fullscreen, setFullscreen] = useState(false);

  const active = slides[activeIndex];
  const alt = active?.alt_text ?? title;
  const hasMultiple = slides.length > 1;

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowRight") setActiveIndex((i) => (i > 0 ? i - 1 : i));
      if (e.key === "ArrowLeft") setActiveIndex((i) => (i < slides.length - 1 ? i + 1 : i));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [fullscreen, slides.length]);

  if (!active?.url) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-lg bg-muted text-muted-foreground">
        بدون تصویر
      </div>
    );
  }

  return (
    <>
      <div className="relative">
        <div
          className="relative aspect-square overflow-hidden rounded-lg bg-muted"
          onMouseEnter={() => setZooming(true)}
          onMouseLeave={() => setZooming(false)}
          onMouseMove={handleMouseMove}
        >
          <div
            className="absolute inset-0 transition-transform duration-150 ease-out"
            style={{
              transform: zooming ? "scale(2.2)" : "scale(1)",
              transformOrigin: `${origin.x}% ${origin.y}%`,
            }}
          >
            <MediaImage
              src={active.url}
              alt={alt}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) calc(100vw - 8rem), 50vw"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-foreground shadow-md transition hover:bg-white"
          aria-label={fa.product.openFullscreen}
          title={fa.product.openFullscreen}
        >
          <FullscreenIcon />
        </button>
      </div>

      {hasMultiple && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {slides.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-20 sm:w-20 ${
                index === activeIndex
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border opacity-80 hover:opacity-100"
              }`}
              aria-label={`${fa.product.selectImage} ${index + 1}`}
              aria-current={index === activeIndex}
            >
              {img.url ? (
                <MediaImage src={img.url} alt={img.alt_text ?? title} fill className="object-cover" sizes="80px" />
              ) : null}
            </button>
          ))}
        </div>
      )}

      {fullscreen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black/95"
          role="dialog"
          aria-modal
          aria-label={fa.product.imageGallery}
        >
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="truncate text-sm">{title}</span>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="touch-target rounded-lg px-3 py-1.5 text-sm hover:bg-white/10"
            >
              {fa.common.close}
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-4">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={activeIndex === 0}
              className="absolute start-2 z-10 rounded-full bg-white/15 p-2 text-white disabled:opacity-30 sm:start-4"
              aria-label={fa.product.prevImage}
            >
              <ChevronIcon dir="prev" />
            </button>

            <div className="relative h-full max-h-[70vh] w-full max-w-4xl">
              <MediaImage
                src={active.url}
                alt={alt}
                fill
                className="object-contain"
                sizes="100vw"
                priority
              />
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(slides.length - 1, i + 1))}
              disabled={activeIndex === slides.length - 1}
              className="absolute end-2 z-10 rounded-full bg-white/15 p-2 text-white disabled:opacity-30 sm:end-4"
              aria-label={fa.product.nextImage}
            >
              <ChevronIcon dir="next" />
            </button>
          </div>

          {hasMultiple && (
            <div className="flex justify-center gap-2 overflow-x-auto px-4 py-4">
              {slides.map((img, index) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 sm:h-16 sm:w-16 ${
                    index === activeIndex ? "border-white" : "border-white/30 opacity-70"
                  }`}
                >
                  {img.url ? (
                    <MediaImage src={img.url} alt="" fill className="object-cover" sizes="64px" />
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function FullscreenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

function ChevronIcon({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      {dir === "prev" ? <path d="M9 18l6-6-6-6" /> : <path d="M15 18l-6-6 6-6" />}
    </svg>
  );
}
