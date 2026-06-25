import { fa } from "@/lib/i18n/fa";

type Props = {
  className?: string;
  compact?: boolean;
};

export function ProductSidebarBoxes({ className = "", compact = false }: Props) {
  const boxClass = compact
    ? "rounded-lg border border-border bg-muted/40 p-2.5 text-xs"
    : "w-full max-w-[15rem] rounded-xl border border-border bg-muted/40 p-4 text-sm";

  return (
    <div className={`space-y-3 ${className}`}>
      <div className={boxClass}>
        <p className="font-medium">ضمانت کیفیت</p>
        <ul className={`mt-2 space-y-1.5 text-muted-foreground ${compact ? "text-[0.7rem] leading-5" : "mt-3 space-y-2"}`}>
          <li>• ۷ روز ضمانت بازگشت</li>
          <li>• ارسال سریع در تهران</li>
          <li>• پیگیری سفارش آنلاین</li>
        </ul>
      </div>

      <div
        className={`${boxClass} ${compact ? "leading-6" : "leading-7"} text-muted-foreground`}
      >
        <p className={compact ? "text-[0.7rem] leading-5" : undefined}>{fa.product.priceInquiry}</p>
        <a
          href={`tel:${fa.header.phoneHref}`}
          dir="ltr"
          className={`mt-1.5 block font-medium text-primary hover:underline ${compact ? "text-xs" : "mt-2"}`}
        >
          {fa.header.phone}
        </a>
      </div>
    </div>
  );
}
