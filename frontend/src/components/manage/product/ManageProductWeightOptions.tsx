"use client";

import { useState } from "react";
import {
  createManageProductWeightOption,
  deleteManageProductWeightOption,
  updateManageProductWeightOption,
} from "@/lib/api/manage";
import { fa } from "@/lib/i18n/fa";
import type { ProductWeightOption } from "@/types/api";

type DraftOption = {
  quantity: number | "";
  display_order: number;
  is_active: boolean;
};

type Props = {
  productSlug?: string;
  token: string;
  options: ProductWeightOption[];
  onChange: (options: ProductWeightOption[]) => void;
  onEnsureProduct?: () => Promise<string | null>;
};

function emptyDraft(displayOrder: number): DraftOption {
  return { quantity: "", display_order: displayOrder, is_active: true };
}

const numberInputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2";

export function ManageProductWeightOptions({
  productSlug,
  token,
  options,
  onChange,
  onEnsureProduct,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<DraftOption>(() => emptyDraft(options.length));

  async function resolveProductSlug(): Promise<string | null> {
    if (productSlug) return productSlug;
    if (!onEnsureProduct) return null;
    return onEnsureProduct();
  }

  async function handleAdd() {
    if (draft.quantity === "" || Number(draft.quantity) < 1) {
      setError(fa.manage.forms.weightOptionQuantityHint);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const slug = await resolveProductSlug();
      if (!slug) {
        setError(fa.manage.forms.weightOptionsEnsureProduct);
        return;
      }
      const created = await createManageProductWeightOption(token, slug, {
        quantity: Number(draft.quantity),
        display_order: draft.display_order,
        is_active: draft.is_active,
      });
      onChange([...options, created]);
      setDraft(emptyDraft(options.length + 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdate(
    option: ProductWeightOption,
    patch: Partial<{ quantity: number; display_order: number; is_active: boolean }>,
  ) {
    setBusy(true);
    setError("");
    try {
      const slug = await resolveProductSlug();
      if (!slug) {
        setError(fa.manage.forms.weightOptionsEnsureProduct);
        return;
      }
      const updated = await updateManageProductWeightOption(token, slug, option.id, patch);
      onChange(options.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(optionId: number) {
    if (!window.confirm(fa.manage.delete)) return;
    setBusy(true);
    setError("");
    try {
      const slug = await resolveProductSlug();
      if (!slug) {
        setError(fa.manage.forms.weightOptionsEnsureProduct);
        return;
      }
      await deleteManageProductWeightOption(token, slug, optionId);
      onChange(options.filter((item) => item.id !== optionId));
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {options.length > 0 ? (
        <ul className="space-y-3">
          {options.map((option) => (
            <li
              key={option.id}
              className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <label className="text-sm sm:col-span-2">
                <span className="mb-1.5 block text-muted-foreground">
                  {fa.manage.forms.weightOptionQuantity}
                </span>
                <input
                  type="number"
                  defaultValue={option.quantity}
                  min={1}
                  disabled={busy}
                  onBlur={(e) => {
                    const count = Number(e.target.value);
                    if (!Number.isNaN(count) && count >= 1 && count !== option.quantity) {
                      void handleUpdate(option, { quantity: count });
                    }
                  }}
                  className={numberInputClass}
                />
                <span className="mt-1 block text-xs text-muted-foreground">
                  {option.display_label}
                </span>
              </label>
              <label className="text-sm">
                <span className="mb-1.5 block text-muted-foreground">
                  {fa.manage.forms.displayOrder}
                </span>
                <input
                  type="number"
                  defaultValue={option.display_order}
                  min={0}
                  disabled={busy}
                  onBlur={(e) => {
                    const displayOrder = Number(e.target.value);
                    if (
                      !Number.isNaN(displayOrder) &&
                      displayOrder !== option.display_order
                    ) {
                      void handleUpdate(option, { display_order: displayOrder });
                    }
                  }}
                  className={numberInputClass}
                />
              </label>
              <div className="flex items-end justify-between gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDelete(option.id)}
                  className="text-sm text-sale hover:underline"
                >
                  {fa.manage.forms.removeWeightOption}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{fa.product.noWeightOptions}</p>
      )}

      <div className="rounded-xl border border-dashed border-border p-4">
        <p className="mb-3 text-sm font-medium">{fa.manage.forms.addWeightOption}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm">
            <span className="mb-1.5 block text-muted-foreground">
              {fa.manage.forms.weightOptionQuantity}
            </span>
            <input
              type="number"
              value={draft.quantity}
              min={1}
              disabled={busy}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  quantity: e.target.value === "" ? "" : Number(e.target.value),
                }))
              }
              placeholder={fa.manage.forms.weightOptionQuantityPlaceholder}
              className={numberInputClass}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1.5 block text-muted-foreground">
              {fa.manage.forms.displayOrder}
            </span>
            <input
              type="number"
              value={draft.display_order}
              min={0}
              disabled={busy}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, display_order: Number(e.target.value) }))
              }
              className={numberInputClass}
            />
          </label>
          <div className="flex items-end sm:col-span-2 lg:col-span-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleAdd()}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              {fa.manage.forms.addWeightOption}
            </button>
          </div>
        </div>
      </div>

      {error ? <p className="text-sm text-sale">{error}</p> : null}
    </div>
  );
}
