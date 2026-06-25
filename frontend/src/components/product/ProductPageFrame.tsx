import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Per-section max widths — invisible frames, each area can use a different width. */
export const PRODUCT_PAGE_FRAME = {
  hero: "max-w-7xl",
  detail: "max-w-4xl",
  related: "max-w-7xl",
  comments: "max-w-3xl",
} as const;

export type ProductPageFrameSize = keyof typeof PRODUCT_PAGE_FRAME;

type Props = {
  size: ProductPageFrameSize;
  children: ReactNode;
  className?: string;
  as?: "div" | "section";
};

export function ProductPageFrame({
  size,
  children,
  className,
  as: Tag = "section",
}: Props) {
  return (
    <Tag
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        PRODUCT_PAGE_FRAME[size],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
