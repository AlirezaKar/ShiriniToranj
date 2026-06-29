import type { SocialLink } from "@/types/api";

const PLATFORM_LABELS: Record<string, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  telegram: "Telegram",
  youtube: "YouTube",
  twitter: "X",
  website: "وب‌سایت",
};

type Props = {
  links: SocialLink[];
};

export function InstructorSocialLinks({ links }: Props) {
  const valid = links.filter((link) => link.url?.trim());
  if (valid.length === 0) return null;

  return (
    <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
      {valid.map((link) => (
        <a
          key={`${link.platform}-${link.url}`}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-xs font-bold uppercase text-muted-foreground transition hover:bg-orange-500 hover:text-white"
          title={PLATFORM_LABELS[link.platform] ?? link.platform}
        >
          {(PLATFORM_LABELS[link.platform] ?? link.platform).charAt(0)}
        </a>
      ))}
    </div>
  );
}
