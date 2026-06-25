"use client";



import { FormEvent, useCallback, useEffect, useState } from "react";

import { getStoredToken, useAuth } from "@/context/AuthContext";

import { SuperuserGuard } from "@/components/manage/SuperuserGuard";

import { ManageLayout } from "@/components/manage/ManageLayout";

import { ManageProductImages } from "@/components/manage/product/ManageProductImages";

import { ManageProductStockPreview } from "@/components/manage/product/ManageProductStockPreview";
import { ManageProductWeightOptions } from "@/components/manage/product/ManageProductWeightOptions";

import { ManageFormActions } from "@/components/manage/forms/ManageFormActions";

import {

  ManageCheckbox,

  ManageFormSection,

  ManageNumberInput,

  ManageSelect,

  ManageTextInput,

  RichTextEditor,

} from "@/components/manage/forms";

import {

  createManageProduct,

  fetchManageCategories,

  fetchManageProduct,

  updateManageProduct,

  uploadManageImage,

} from "@/lib/api/manage";

import { revalidateProductCaches } from "@/lib/api/revalidate";

import { normalizeSlugParam } from "@/lib/constants/config";

import { manageCancelRoute } from "@/lib/constants/manage";

import { fa } from "@/lib/i18n/fa";

import { routes } from "@/lib/constants/routes";

import { isRichTextEmpty } from "@/lib/utils/html";

import type { ProductUnitType, ProductWeightOption } from "@/types/api";

import type { ManageCategory } from "@/types/manage";

import type { ManageProductImage } from "@/types/manage";



type Props = {

  title: string;

  mode: "create" | "edit";

  slug?: string;

};



export function ManageProductFormClient({ title, mode, slug: initialSlug }: Props) {

  const { token, loading: authLoading } = useAuth();

  const slugParam = initialSlug ? normalizeSlugParam(initialSlug) : "";

  const [productSlug, setProductSlug] = useState(slugParam);

  const [categories, setCategories] = useState<ManageCategory[]>([]);

  const [images, setImages] = useState<ManageProductImage[]>([]);

  const [loading, setLoading] = useState(mode === "edit");

  const [busy, setBusy] = useState(false);

  const [ensuringProduct, setEnsuringProduct] = useState(false);

  const [message, setMessage] = useState("");

  const [messageTone, setMessageTone] = useState<"success" | "error" | "info">("info");



  const [productTitle, setProductTitle] = useState("");

  const [enTitle, setEnTitle] = useState("");

  const [slug, setSlug] = useState("");

  const [category, setCategory] = useState("");

  const [description, setDescription] = useState("");

  const [detailedDescription, setDetailedDescription] = useState("");

  const [unitType, setUnitType] = useState<ProductUnitType>("piece");

  const [piecesPerPackage, setPiecesPerPackage] = useState<number | "">("");

  const [weightOptions, setWeightOptions] = useState<ProductWeightOption[]>([]);

  const [price, setPrice] = useState<number | "">("");

  const [discountedPrice, setDiscountedPrice] = useState<number | "">("");

  const [stock, setStock] = useState<number | "">("");

  const [isActive, setIsActive] = useState(true);

  const isWeight = unitType === "weight";

  function handleUnitTypeChange(next: ProductUnitType) {
    if (next === unitType) return;

    if (stock !== "") {
      const stockNumber = Number(stock);
      if (next === "weight" && unitType === "piece") {
        setStock(stockNumber);
      } else if (next === "piece" && unitType === "weight") {
        setStock(Math.max(1, Math.round(stockNumber)));
      }
    }

    if (next === "piece") {
      setWeightOptions([]);
    } else {
      setPiecesPerPackage("");
    }

    setUnitType(next);
  }

  const uploadEditorImage = useCallback(

    async (file: File) => {

      if (!token) throw new Error(fa.manage.loginRequired);

      return uploadManageImage(token, file);

    },

    [token],

  );



  function buildPayload() {

    const stockValue = stock === "" ? 0 : stock;

    return {

      title: productTitle.trim(),

      en_title: enTitle.trim() || null,

      slug: slug.trim() || undefined,

      category_id: Number(category),

      description,

      detailed_description: detailedDescription,

      unit_type: unitType,

      pieces_per_package:
        unitType === "piece" && piecesPerPackage !== "" ? Number(piecesPerPackage) : null,

      price: price === "" ? 0 : price,

      discounted_price: discountedPrice === "" ? null : discountedPrice,

      stock: unitType === "weight" ? Math.round(Number(stockValue) * 1000) : stockValue,

      is_active: isActive,

    };

  }



  const ensureProductSaved = useCallback(async (): Promise<string | null> => {

    if (productSlug) return productSlug;

    if (!token) return null;

    if (!productTitle.trim() || !category) {

      setMessage(fa.manage.forms.weightOptionsEnsureProduct);

      setMessageTone("error");

      return null;

    }

    if (isRichTextEmpty(description)) {

      setMessage(fa.manage.forms.shortDescription);

      setMessageTone("error");

      return null;

    }



    setEnsuringProduct(true);

    setMessage(fa.manage.forms.ensuringProduct);

    setMessageTone("info");

    try {

      const saved = await createManageProduct(token, buildPayload());

      setProductSlug(saved.slug);

      setSlug(saved.slug);

      setImages(saved.images ?? []);

      setWeightOptions(saved.weight_options ?? []);

      window.history.replaceState(null, "", routes.manageProductEdit(saved.slug));

      setMessage("");

      return saved.slug;

    } catch (err) {

      setMessage(err instanceof Error ? err.message : fa.manage.forms.saveError);

      setMessageTone("error");

      return null;

    } finally {

      setEnsuringProduct(false);

    }

  }, [

    productSlug,

    token,

    productTitle,

    category,

    description,

    detailedDescription,

    unitType,

    piecesPerPackage,

    price,

    discountedPrice,

    stock,

    isActive,

    slug,

  ]);



  useEffect(() => {

    if (!token) return;

    void fetchManageCategories(token)

      .then(setCategories)

      .catch(() => setCategories([]));

  }, [token]);



  useEffect(() => {

    if (authLoading || mode !== "edit" || !slugParam) {

      if (!authLoading && mode !== "create") setLoading(false);

      return;

    }



    const authToken = token ?? getStoredToken();

    if (!authToken) {

      setLoading(false);

      return;

    }



    let cancelled = false;

    setLoading(true);

    void fetchManageProduct(authToken, slugParam)

      .then((product) => {

        if (cancelled) return;

        setProductSlug(product.slug);

        setProductTitle(product.title);

        setEnTitle(product.en_title ?? "");

        setSlug(product.slug);

        setCategory(String(product.category_id));

        setDescription(product.description);

        setDetailedDescription(product.detailed_description ?? "");

        setUnitType(product.unit_type ?? "piece");

        setPiecesPerPackage(product.pieces_per_package ?? "");

        setWeightOptions(product.weight_options ?? []);

        setPrice(product.price);

        setDiscountedPrice(product.discounted_price ?? "");

        setStock(

          product.unit_type === "weight" ? product.stock / 1000 : product.stock,

        );

        setIsActive(product.is_active);

        setImages(product.images ?? []);

      })

      .catch((err) => {

        if (cancelled) return;

        setMessage(err instanceof Error ? err.message : fa.manage.forms.loadError);

        setMessageTone("error");

      })

      .finally(() => {

        if (!cancelled) setLoading(false);

      });



    return () => {

      cancelled = true;

    };

  }, [authLoading, token, mode, slugParam]);



  async function handleSubmit(event: FormEvent) {

    event.preventDefault();

    if (!token) return;

    if (!category) {

      setMessage(fa.manage.forms.categoryPlaceholder);

      setMessageTone("error");

      return;

    }

    if (isRichTextEmpty(description)) {

      setMessage(fa.manage.forms.shortDescription);

      setMessageTone("error");

      return;

    }



    setBusy(true);

    setMessage("");

    const payload = buildPayload();



    try {

      const saved = productSlug

        ? await updateManageProduct(token, productSlug, payload)

        : await createManageProduct(token, payload);

      setProductSlug(saved.slug);

      setSlug(saved.slug);

      setImages(saved.images ?? []);

      setWeightOptions(saved.weight_options ?? []);

      setUnitType(saved.unit_type ?? "piece");

      setPiecesPerPackage(saved.pieces_per_package ?? "");

      setStock(
        saved.unit_type === "weight" ? saved.stock / 1000 : saved.stock,
      );

      setDiscountedPrice(saved.discounted_price ?? "");

      if (mode === "create" && !productSlug) {

        window.history.replaceState(null, "", routes.manageProductEdit(saved.slug));

      }

      void revalidateProductCaches(token, saved.slug);

      setMessage(fa.manage.forms.saveSuccess);

      setMessageTone("success");

    } catch (err) {

      setMessage(err instanceof Error ? err.message : fa.manage.forms.saveError);

      setMessageTone("error");

    } finally {

      setBusy(false);

    }

  }



  if (loading) {

    return (

      <SuperuserGuard>

        <p className="p-8 text-center text-muted-foreground">{fa.common.loading}</p>

      </SuperuserGuard>

    );

  }



  return (

    <SuperuserGuard>

      <ManageLayout title={title} subtitle={fa.manage.newProductDesc}>

        <form onSubmit={handleSubmit} className="space-y-6">

          <ManageFormSection title={fa.manage.forms.basicInfo}>

            <ManageTextInput

              id="product-title"

              label={fa.manage.forms.title}

              value={productTitle}

              onChange={setProductTitle}

              required

            />

            <ManageTextInput

              id="product-en-title"

              label={fa.manage.forms.enTitle}

              value={enTitle}

              onChange={setEnTitle}

              dir="ltr"

            />

            <ManageTextInput

              id="product-slug"

              label={fa.manage.forms.slug}

              value={slug}

              onChange={setSlug}

              hint={fa.manage.forms.slugHint}

              dir="ltr"

            />

            <ManageSelect

              id="product-category"

              label={fa.manage.forms.category}

              value={category}

              onChange={setCategory}

              options={categories.map((item) => ({ value: String(item.id), label: item.name }))}

              placeholder={fa.manage.forms.categoryPlaceholder}

              required

            />

            <ManageCheckbox

              id="product-active"

              label={fa.manage.forms.isActive}

              checked={isActive}

              onChange={setIsActive}

            />

          </ManageFormSection>



          <ManageFormSection

            title={fa.manage.forms.shortDescription}

            description={fa.manage.forms.shortDescriptionHint}

          >

            <RichTextEditor

              id="product-description"

              label={fa.manage.forms.shortDescription}

              value={description}

              onChange={setDescription}

              onUploadImage={token ? uploadEditorImage : undefined}

              height={280}

              required

            />

          </ManageFormSection>



          <ManageFormSection

            title={fa.manage.forms.detailedDescription}

            description={fa.manage.forms.detailedDescriptionHint}

          >

            <RichTextEditor

              id="product-detailed-description"

              label={fa.manage.forms.detailedDescription}

              value={detailedDescription}

              onChange={setDetailedDescription}

              onUploadImage={token ? uploadEditorImage : undefined}

              height={420}

            />

          </ManageFormSection>



          <ManageFormSection title={fa.manage.forms.pricingStock}>

            <p className="text-sm text-muted-foreground">
              {isWeight ? fa.manage.forms.unitPreviewWeight : fa.manage.forms.unitPreviewPiece}
            </p>

            <div key={unitType} className="grid gap-5 sm:grid-cols-3">

              <ManageNumberInput

                id="product-price"

                label={isWeight ? fa.manage.forms.pricePerKg : fa.manage.forms.price}

                value={price}

                onChange={setPrice}

                min={0}

                required

              />

              <ManageNumberInput

                id="product-discounted-price"

                label={

                  isWeight ? fa.manage.forms.discountedPricePerKg : fa.manage.forms.discountedPrice

                }

                value={discountedPrice}

                onChange={setDiscountedPrice}

                min={0}

              />

              <ManageNumberInput

                id="product-stock"

                label={isWeight ? fa.manage.forms.stockKg : fa.manage.forms.stock}

                value={stock}

                onChange={setStock}

                min={0}

                step={isWeight ? 0.25 : 1}

                hint={isWeight ? fa.manage.forms.stockKgHint : undefined}

                required

              />

              <ManageProductStockPreview unitType={unitType} stock={stock} />

            </div>

          </ManageFormSection>



          <ManageFormSection

            title={fa.manage.forms.unitSales}

            description={
              isWeight ? fa.manage.forms.unitSalesHint : fa.manage.forms.unitSalesHintPiece
            }

          >

            <ManageSelect

              id="product-unit-type"

              label={fa.manage.forms.unitType}

              value={unitType}

              onChange={(value) => handleUnitTypeChange(value as ProductUnitType)}

              options={[

                { value: "piece", label: fa.manage.forms.unitTypePiece },

                { value: "weight", label: fa.manage.forms.unitTypeWeight },

              ]}

            />



            {!isWeight ? (
              <div className="border-t border-border pt-5">
                <ManageNumberInput
                  id="product-pieces-per-package"
                  label={fa.manage.forms.piecesPerPackage}
                  value={piecesPerPackage}
                  onChange={setPiecesPerPackage}
                  min={1}
                  hint={fa.manage.forms.piecesPerPackageHint}
                />
              </div>
            ) : (
              <div className="border-t border-border pt-5">
                <h3 className="text-sm font-semibold text-foreground">
                  {fa.manage.forms.weightOptions}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {fa.manage.forms.weightOptionsHint}
                </p>

                {token ? (
                  <div className="mt-4">
                    <ManageProductWeightOptions
                      productSlug={productSlug || undefined}
                      token={token}
                      options={weightOptions}
                      onChange={setWeightOptions}
                      onEnsureProduct={ensureProductSaved}
                    />
                  </div>
                ) : null}
              </div>
            )}

          </ManageFormSection>



          {productSlug && token ? (

            <ManageFormSection

              title={fa.manage.forms.images}

              description={fa.manage.forms.imagesHint}

            >

              <ManageProductImages

                productSlug={productSlug}

                token={token}

                images={images}

                onChange={setImages}

              />

            </ManageFormSection>

          ) : null}



          <ManageFormActions

            busy={busy || ensuringProduct}

            message={message}

            messageTone={messageTone}

            cancelHref={

              mode === "edit" && (productSlug || slugParam)

                ? manageCancelRoute("product", productSlug || slugParam)

                : routes.manage

            }

          />

        </form>

      </ManageLayout>

    </SuperuserGuard>

  );

}


