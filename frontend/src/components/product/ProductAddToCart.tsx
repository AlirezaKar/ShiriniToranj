"use client";

import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { useProductPurchase } from "@/components/product/ProductPurchaseContext";
import { ProductQuantityPicker } from "@/components/product/ProductQuantityPicker";

type Props = {
  className?: string;
  showQuantity?: boolean;
};

export function ProductAddToCart({ className, showQuantity = true }: Props) {
  const {
    product,
    quantity,
    setQuantity,
    isWeight,
    weightOptionId,
    selectedWeightOption,
    selectWeightOption,
  } = useProductPurchase();
  const outOfStock = product.stock <= 0;
  const canAddWeight =
    !isWeight || (selectedWeightOption != null && product.weight_options.length > 0);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {showQuantity && !outOfStock && canAddWeight ? (
        <ProductQuantityPicker
          product={product}
          quantity={quantity}
          onChange={setQuantity}
          weightOption={selectedWeightOption}
          onWeightOptionChange={selectWeightOption}
          disabled={outOfStock}
        />
      ) : null}
      <AddToCartButton
        product={product}
        quantity={quantity}
        weightOptionId={weightOptionId}
        disabled={!canAddWeight}
        className={
          className ??
          "touch-target rounded-lg bg-primary px-8 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-dark disabled:opacity-50"
        }
      />
    </div>
  );
}
