type Props = {
  rating: number;
  max?: number;
  size?: "sm" | "md";
  className?: string;
};

export function StarRating({ rating, max = 5, size = "md", className = "" }: Props) {
  const starSize = size === "sm" ? "text-sm" : "text-base";
  return (
    <span className={`inline-flex items-center gap-0.5 text-amber-500 ${className}`} aria-label={`${rating} از ${max}`}>
      {Array.from({ length: max }, (_, i) => {
        const filled = rating >= i + 1;
        const half = !filled && rating > i && rating < i + 1;
        return (
          <span key={i} className={starSize} aria-hidden>
            {filled ? "★" : half ? "⯨" : "☆"}
          </span>
        );
      })}
    </span>
  );
}
