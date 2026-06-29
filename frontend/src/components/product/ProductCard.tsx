import Link from "next/link";
import { MediaImage } from "@/components/ui/MediaImage";
import { routes } from "@/lib/constants/routes";
import { formatPrice } from "@/lib/utils/formatPrice";
import { isProductOnSale } from "@/lib/utils/productUnits";
import type { ProductListItem } from "@/types/api";

type Props = {
  product: ProductListItem;
  priority?: boolean;
  imageSizes?: string;
  className?: string;
};

export function ProductCard({
  product,
  priority,
  imageSizes = "(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw",
  className = "",
}: Props) {
  const href = routes.product(product.slug);
  const outOfStock = product.stock <= 0;
  const onSale = isProductOnSale(product);

  return (
    <article
      className={`group h-full min-w-0 rounded-xl border border-border bg-background p-2 transition hover:shadow-md xs:p-3 ${className}`}
    >
      <Link href={href} className="block">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
          {onSale && (
            <span className="absolute start-2 top-2 z-10 rounded bg-sale px-2 py-0.5 text-xs text-white">
              حراج
            </span>
          )}
          {product.main_image ? (
            <MediaImage
              src={product.main_image}
              alt={product.title}
              fill
              className="object-cover transition group-hover:scale-105"
              sizes={imageSizes}
              priority={priority}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              بدون تصویر
            </div>
          )}
        </div>
        <h3 className="mt-2 line-clamp-2 text-xs font-medium xs:mt-3 xs:text-sm">
          {product.title}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {onSale ? (
            <>
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
              <span className="text-sm font-semibold text-primary">
                {formatPrice(product.discounted_price!)}
              </span>
            </>
          ) : (
            <span className="text-sm font-semibold text-primary">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        {outOfStock && <p className="mt-1 text-xs text-sale">ناموجود</p>}
      </Link>
    </article>
  );
}
