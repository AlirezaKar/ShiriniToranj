import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

export type HomeHeroSlide = {
  id: number;
  /** Place files in public/hero/ — gradient shows when image is missing or fails to load */
  image?: string;
  alt: string;
  title: string;
  subtitle?: string;
  cta: string;
  href: string;
  gradient: string;
};

export const HOME_HERO_SLIDES: HomeHeroSlide[] = [
  {
    id: 1,
    image: "/hero/slide-1.png",
    alt: "شیرینی تازه، درب منزل",
    title: fa.home.heroTitle,
    subtitle: fa.header.promo,
    cta: "مشاهده فروشگاه",
    href: routes.products,
    gradient: "from-primary/95 via-primary to-primary-dark",
  },
  {
    id: 2,
    alt: "مناسبتی و هدیه",
    title: "بسته‌های ویژه مناسبتی",
    subtitle: "انتخاب هدیه برای جشن‌ها و مناسبت‌ها",
    cta: "مشاهده فروشگاه",
    href: routes.products,
    gradient: "from-header-nav/95 via-header-main to-primary-dark",
  },
  {
    id: 3,
    alt: "آموزش و بلاگ شیرینی‌پزی",
    title: "آموزش و الهام شیرینی‌پزی",
    subtitle: "دوره‌ها، آموزش‌ها و مقالات تازه",
    cta: fa.home.latestBlog,
    href: routes.blog,
    gradient: "from-accent/90 via-accent to-primary-dark",
  },
];
