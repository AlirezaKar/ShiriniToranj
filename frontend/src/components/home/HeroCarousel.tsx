"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { CarouselArrow, CarouselPagination } from "@/components/ui/CarouselPagination";
import { HOME_HERO_SLIDES } from "@/lib/constants/homeHero";
import { cn } from "@/lib/utils/cn";

const AUTO_ADVANCE_MS = 6000;

export function HeroCarousel() {
  const slides = HOME_HERO_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const pageCount = slides.length;

  const goTo = useCallback((index: number) => {
    setActiveIndex(Math.max(0, Math.min(index, pageCount - 1)));
  }, [pageCount]);

  const goBy = useCallback(
    (direction: -1 | 1) => {
      setActiveIndex((current) => {
        const next = current + direction;
        if (next < 0) return pageCount - 1;
        if (next >= pageCount) return 0;
        return next;
      });
    },
    [pageCount],
  );

  useEffect(() => {
    if (pageCount <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current >= pageCount - 1 ? 0 : current + 1));
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [pageCount]);

  function markImageFailed(id: number) {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  }

  return (
    <section className="w-full bg-muted" aria-label="اسلاید اصلی">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl shadow-md">
          <div className="relative aspect-[16/9] min-h-[220px] w-full sm:aspect-[21/9] sm:min-h-[280px] lg:min-h-[360px]">
            {slides.map((slide, index) => {
              const active = index === activeIndex;
              const showImage = Boolean(slide.image && !failedImages[slide.id] && active);

              return (
                <div
                  key={slide.id}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500 ease-in-out",
                    active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
                  )}
                  aria-hidden={!active}
                >
                  {showImage ? (
                    <Image
                      src={slide.image!}
                      alt={slide.alt}
                      fill
                      priority={index === 0}
                      className="object-cover"
                      sizes="(max-width: 1280px) 100vw, 1280px"
                      onError={() => markImageFailed(slide.id)}
                    />
                  ) : (
                    <div
                      className={cn(
                        "absolute inset-0 bg-gradient-to-l",
                        slide.gradient,
                      )}
                      aria-hidden
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/10" />

                  <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 py-10 text-center text-white sm:px-12">
                    <h1 className="max-w-2xl text-2xl font-bold drop-shadow sm:text-3xl md:text-4xl">
                      {slide.title}
                    </h1>
                    {slide.subtitle ? (
                      <p className="mt-3 max-w-xl text-sm text-white/90 drop-shadow sm:text-base">
                        {slide.subtitle}
                      </p>
                    ) : null}
                    <Link
                      href={slide.href}
                      className="mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow-lg transition hover:bg-primary-dark"
                    >
                      {slide.cta}
                    </Link>
                  </div>
                </div>
              );
            })}

            {pageCount > 1 ? (
              <>
                <div className="pointer-events-none absolute inset-y-0 start-0 z-20 flex items-center ps-2 sm:ps-4">
                  <div className="pointer-events-auto">
                    <CarouselArrow
                      direction="prev"
                      disabled={false}
                      onClick={() => goBy(-1)}
                    />
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-y-0 end-0 z-20 flex items-center pe-2 sm:pe-4">
                  <div className="pointer-events-auto">
                    <CarouselArrow
                      direction="next"
                      disabled={false}
                      onClick={() => goBy(1)}
                    />
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {pageCount > 1 ? (
          <CarouselPagination
            pageCount={pageCount}
            activePage={activeIndex}
            onPageChange={goTo}
          />
        ) : null}
      </div>
    </section>
  );
}
