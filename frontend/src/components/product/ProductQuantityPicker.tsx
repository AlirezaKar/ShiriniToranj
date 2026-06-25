"use client";

import { useEffect, useMemo, useState } from "react";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { WeightQuantitySelector } from "@/components/ui/WeightQuantitySelector";
import { fa } from "@/lib/i18n/fa";
import {
  DEFAULT_WEIGHT_GRAMS,
  activeWeightOptions,
  clampWeightGrams,
  defaultWeightOption,
  estimatedPiecesLabel,
  isWeightProduct,
  maxPieceQuantity,
  type ProductWithUnits,
} from "@/lib/utils/productUnits";
import type { ProductWeightOption } from "@/types/api";

export function useProductPurchaseState(product: ProductWithUnits) {
  const weight = isWeightProduct(product);
  const options = useMemo(() => activeWeightOptions(product), [product.weight_options]);
  const [weightOptionId, setWeightOptionId] = useState<number | null>(
    () => defaultWeightOption(product)?.id ?? null,
  );
  const selectedOption =
    options.find((option) => option.id === weightOptionId) ?? defaultWeightOption(product);
  const [quantity, setQuantityState] = useState(() =>
    weight ? clampWeightGrams(DEFAULT_WEIGHT_GRAMS, product.stock) : 1,
  );

  useEffect(() => {
    const nextWeight = isWeightProduct(product);
    setWeightOptionId(defaultWeightOption(product)?.id ?? null);
    setQuantityState(
      nextWeight ? clampWeightGrams(DEFAULT_WEIGHT_GRAMS, product.stock) : 1,
    );
  }, [product.unit_type, product.stock, product.weight_options]);

  function setQuantity(value: number) {
    const next = isWeightProduct(product)
      ? clampWeightGrams(value, product.stock)
      : value;
    setQuantityState(next);
    return next;
  }

  function selectWeightOption(optionId: number) {
    setWeightOptionId(optionId);
  }

  return {
    quantity,
    setQuantity,
    isWeight: weight,
    weightOptions: options,
    weightOptionId: selectedOption?.id ?? null,
    selectedWeightOption: selectedOption,
    selectWeightOption,
    maxPiece: maxPieceQuantity(product.stock),
  };
}

export type ProductPurchaseState = ReturnType<typeof useProductPurchaseState>;

type Props = {
  product: ProductWithUnits;
  quantity: number;
  onChange: (quantity: number) => void;
  weightOption: ProductWeightOption | null;
  onWeightOptionChange?: (optionId: number) => void;
  weightOptionLocked?: boolean;
  compact?: boolean;
  disabled?: boolean;
};

const fieldLabelClass =
  "mb-0.5 block text-[10px] leading-tight text-muted-foreground sm:mb-1 sm:text-xs";

export function ProductQuantityPicker({
  product,
  quantity,
  onChange,
  weightOption,
  onWeightOptionChange,
  weightOptionLocked = false,
  compact = false,
  disabled,
}: Props) {
  const options = activeWeightOptions(product);

  if (isWeightProduct(product)) {
    if (!weightOption || options.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">{fa.product.noWeightOptions}</p>
      );
    }

    const piecesHint = !compact ? estimatedPiecesLabel(weightOption, quantity) : null;

    return (
      <div className={compact ? "max-w-full" : undefined}>
        <div
          className={
            compact
              ? "flex items-end gap-1.5 sm:gap-2"
              : "flex flex-wrap items-end gap-3"
          }
        >
          <label className={compact ? "min-w-0 max-w-[9rem] flex-1" : "min-w-[10rem] flex-1"}>
            <span className={fieldLabelClass}>{fa.product.weightUnit}</span>
            {weightOptionLocked ? (
              <p className="flex h-11 items-center truncate text-xs text-muted-foreground sm:text-sm">
                {weightOption.display_label}
              </p>
            ) : (
              <select
                value={weightOption.id}
                onChange={(e) => onWeightOptionChange?.(Number(e.target.value))}
                disabled={disabled}
                className="h-11 w-full rounded-lg border border-border bg-background px-2 text-xs sm:px-3 sm:text-sm"
              >
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.display_label}
                  </option>
                ))}
              </select>
            )}
          </label>

          <div className={compact ? "shrink-0" : undefined}>
            <span className={fieldLabelClass}>{fa.product.weightMultiplier}</span>
            <WeightQuantitySelector
              weightOption={weightOption}
              stockGrams={product.stock}
              valueGrams={quantity}
              onChange={onChange}
              disabled={disabled}
              compact={compact}
              showHint={false}
            />
          </div>
        </div>

        {piecesHint ? <p className="mt-1 text-xs text-primary/80">{piecesHint}</p> : null}
      </div>
    );
  }

  return (
    <div className={compact ? "max-w-full" : undefined}>
      <span className={fieldLabelClass}>{fa.product.packageQuantity}</span>
      <QuantitySelector
        value={quantity}
        onChange={onChange}
        max={maxPieceQuantity(product.stock)}
        disabled={disabled}
      />
    </div>
  );
}
