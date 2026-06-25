"use client";

import { fa } from "@/lib/i18n/fa";
import {
  WEIGHT_STEP_GRAMS,
  clampWeightGrams,
  estimatedPiecesLabel,
  formatWeightGrams,
} from "@/lib/utils/productUnits";
import type { ProductWeightOption } from "@/types/api";

type Props = {
  weightOption: ProductWeightOption;
  stockGrams: number;
  valueGrams: number;
  onChange: (grams: number) => void;
  disabled?: boolean;
  compact?: boolean;
  showHint?: boolean;
};

export function WeightQuantitySelector({
  weightOption,
  stockGrams,
  valueGrams,
  onChange,
  disabled,
  compact = false,
  showHint = true,
}: Props) {
  const maxGrams = stockGrams > 0 ? stockGrams : 0;
  const piecesHint = estimatedPiecesLabel(weightOption, valueGrams);

  function decrement() {
    if (valueGrams > WEIGHT_STEP_GRAMS) {
      onChange(clampWeightGrams(valueGrams - WEIGHT_STEP_GRAMS, stockGrams));
    }
  }

  function increment() {
    if (maxGrams <= 0 || valueGrams >= maxGrams) return;
    onChange(clampWeightGrams(valueGrams + WEIGHT_STEP_GRAMS, stockGrams));
  }

  const control = (
    <div
      className="flex h-11 items-stretch overflow-hidden rounded-lg border border-border bg-background text-sm"
      aria-label={fa.product.weightMultiplier}
    >
      <button
        type="button"
        onClick={increment}
        disabled={disabled || maxGrams <= 0 || valueGrams >= maxGrams}
        className="touch-target min-w-9 px-2 hover:bg-muted disabled:opacity-40 sm:min-w-10 sm:px-3"
        aria-label={fa.cart.increaseQuantity}
      >
        +
      </button>
      <span
        className={`flex flex-1 items-center justify-center border-x border-border px-1.5 font-medium sm:px-2 ${
          compact ? "min-w-[4.25rem] text-xs" : "min-w-[5.5rem]"
        }`}
      >
        {formatWeightGrams(valueGrams)}
      </span>
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || valueGrams <= WEIGHT_STEP_GRAMS}
        className="touch-target min-w-9 px-2 hover:bg-muted disabled:opacity-40 sm:min-w-10 sm:px-3"
        aria-label={fa.cart.decreaseQuantity}
      >
        −
      </button>
    </div>
  );

  if (!showHint || compact || !piecesHint) {
    return control;
  }

  return (
    <div className="space-y-2">
      {control}
      <p className="text-xs text-primary/80">{piecesHint}</p>
    </div>
  );
}
