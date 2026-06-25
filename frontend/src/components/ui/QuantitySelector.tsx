"use client";

import { fa } from "@/lib/i18n/fa";

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
};

export function QuantitySelector({ value, onChange, min = 1, max = 99, disabled }: Props) {
  function decrement() {
    if (value > min) onChange(value - 1);
  }

  function increment() {
    if (value < max) onChange(value + 1);
  }

  return (
    <div
      className="flex h-11 items-stretch overflow-hidden rounded-lg border border-border bg-background text-sm"
      aria-label={fa.cart.quantity}
    >
      <button
        type="button"
        onClick={increment}
        disabled={disabled || value >= max}
        className="touch-target min-w-10 px-3 hover:bg-muted disabled:opacity-40"
        aria-label={fa.cart.increaseQuantity}
      >
        +
      </button>
      <span className="flex min-w-10 items-center justify-center border-x border-border px-2 font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || value <= min}
        className="touch-target min-w-10 px-3 hover:bg-muted disabled:opacity-40"
        aria-label={fa.cart.decreaseQuantity}
      >
        −
      </button>
    </div>
  );
}
