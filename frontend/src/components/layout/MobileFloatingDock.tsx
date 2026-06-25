"use client";

import { FloatingDock } from "@/components/ui/floating-dock";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

const iconClass = "h-full w-full";

const dockItems = [
  {
    title: fa.nav.courses,
    href: routes.courses,
    icon: <CoursesIcon className={iconClass} />,
  },
  {
    title: fa.nav.tutorials,
    href: routes.tutorials,
    icon: <TutorialsIcon className={iconClass} />,
  },
  {
    title: fa.profile.title,
    href: routes.profile,
    icon: <ProfileIcon className={iconClass} />,
  },
  {
    title: fa.nav.home,
    href: routes.home,
    icon: <HomeIcon className={iconClass} />,
  },
  {
    title: fa.nav.shop,
    href: routes.products,
    icon: <ShopIcon className={iconClass} />,
  },
  {
    title: fa.nav.blog,
    href: routes.blog,
    icon: <BlogIcon className={iconClass} />,
  },
  {
    title: fa.nav.contact,
    href: routes.contact,
    icon: <ContactIcon className={iconClass} />,
  },
] as const;

export function MobileFloatingDock() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--product-sticky-stack,0px)+max(0.5rem,env(safe-area-inset-bottom)))] z-40 flex justify-center px-3 pb-0 transition-[bottom] duration-200 lg:hidden">
      <div className="pointer-events-auto w-max max-w-[calc(100vw-1.5rem)]">
        <FloatingDock items={[...dockItems]} />
      </div>
    </div>
  );
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function ShopIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
      <path d="M6 7h15l-1.5 9h-12z" />
      <path d="M6 7 5 3H2" />
      <circle cx="9" cy="19" r="1.5" />
      <circle cx="17" cy="19" r="1.5" />
    </svg>
  );
}

function BlogIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
      <path d="M6 4h9a3 3 0 0 1 3 3v13H6z" />
      <path d="M6 12h9M6 16h6" />
      <path d="M9 4v16" />
    </svg>
  );
}

function ContactIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
      <path d="M4 6h16v12H4z" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function CoursesIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
      <path d="M4 8.5 12 4l8 4.5-8 4.5z" />
      <path d="M6 10.5V16a6 6 0 0 0 12 0v-5.5" />
    </svg>
  );
}

function TutorialsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="m10 8.5 6.5 3.5L10 15.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ProfileIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}
