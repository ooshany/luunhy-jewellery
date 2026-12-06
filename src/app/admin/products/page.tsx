
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  material: string | null;
  gemstone: string | null;
  weight: number | null;
  stock_quantity: number;
  is_available: boolean;
  category_id: string | null;
  product_images: {
    id: string;
    image_url: string;
  }[];
};

const emptyForm = {
  name: "",
  description: "",
  price: "",
  material: "",
  gemstone: "",
  weight: "",
  stock_quantity: "0",
  is_available: true,
  category_id: "",
  image_urls: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load products
  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/products", {
        cache: "no-store",
      });

      const result = await response.json();

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || "Unable to load products.");
      }

      setProducts(result.products || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  // Handle text inputs
  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Handle image selection
  function handleImageSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files || []);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (files.some((file) => !allowedTypes.includes(file.type))) {
      setError("Only JPG, PNG, WEBP and GIF images are allowed.");
      event.target.value = "";
      setSelectedImages([]);
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Each image must not exceed 5 MB.");
      event.target.value = "";
      setSelectedImages([]);
      return;
    }

    setError("");
    setSelectedImages(files);
  }

  // Start editing a product
  function startEditing(product: Product) {
    setEditingId(product.id);
    setSelectedImages([]);

    setForm({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      material: product.material || "",
      gemstone: product.gemstone || "",
      weight: product.weight == null ? "" : String(product.weight),
      stock_quantity: String(product.stock_quantity),
      is_available: product.is_available,
      category_id: product.category_id || "",
      image_urls: (product.product_images || [])
        .map((image) => image.image_url)
        .join("\n"),
    });

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Reset form
  function resetForm() {
    setForm(emptyForm);
    setSelectedImages([]);
    setEditingId(null);
    setMessage("");
    setError("");
  }

  // Upload selected images
  async function uploadImages(): Promise<string[]> {
    const uploadedImageUrls: string[] = [];

    for (const image of selectedImages) {
      const imageFormData = new FormData();
      imageFormData.append("file", image);

      const response = await fetch("/api/admin/products/upload", {
        method: "POST",
        body: imageFormData,
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = "/login";
        }

        throw new Error(result.error || "Image upload failed.");
      }

      uploadedImageUrls.push(result.image_url);
    }

    return uploadedImageUrls;
  }

  // Add or update product
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const uploadedImageUrls = await uploadImages();

      const existingImageUrls = form.image_urls
        .split(/\n|,/)
        .map((url) => url.trim())
        .filter(Boolean);

      const allImageUrls = [
        ...existingImageUrls,
        ...uploadedImageUrls,
      ];

      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        material: form.material,
        gemstone: form.gemstone,
        weight: form.weight === "" ? null : Number(form.weight),
        stock_quantity: Number(form.stock_quantity),
        is_available: form.is_available,
        category_id: form.category_id || null,
        image_urls: allImageUrls,
      };

      const response = await fetch(
        editingId
          ? `/api/admin/products/${editingId}`
          : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || "Unable to save product.");
      }

      setMessage(
        editingId
          ? "Product updated successfully."
          : "Product added successfully."
      );

      setForm(emptyForm);
      setSelectedImages([]);
      setEditingId(null);

      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete product
  async function deleteProduct(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete product.");
      }

      setMessage("Product deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete product."
      );
    }
  }

  const inputClass =
    "mt-2 w-full rounded-2xl border border-[#70404b] bg-[#260b13] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#8f6d76] focus:border-[#d47788] focus:ring-1 focus:ring-[#d47788]";

  const labelClass =
    "block text-xs font-medium tracking-wide text-[#e8dadd]";

  const formatPrice = (price: number) =>
    `LKR ${Number(price).toLocaleString("en-LK")}`;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#260b13] px-5 py-8 text-white sm:px-8 md:py-12">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Header */}
        <header className="flex flex-col justify-between gap-6 border-b border-[#70404b] pb-8 sm:flex-row sm:items-center">

          <div>
            <Link href="/" className="inline-block">
              <span className="text-3xl font-light tracking-[0.25em]">
                LUUNHY
                <span className="text-[#d47788]">.</span>
              </span>

              <span className="mt-2 block text-[8px] tracking-[0.5em] text-[#d6a0a5]">
                JEWELLERY
              </span>
            </Link>

            <p className="mt-7 text-[9px] font-semibold tracking-[0.35em] text-[#d47788]">
              INVENTORY MANAGEMENT
            </p>

            <h1 className="mt-3 text-3xl font-light tracking-wide sm:text-4xl">
              Product Management
            </h1>

            <p className="mt-3 text-sm text-[#b99da3]">
              Manage your jewellery collection, prices and stock.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="rounded-full border border-[#70404b] px-6 py-3.5 text-[9px] font-semibold tracking-[0.15em] text-[#f0cbd1] transition hover:border-[#d47788] hover:bg-[#3b1924]"
            >
              ← DASHBOARD
            </Link>

            <Link
              href="/"
              className="rounded-full border border-[#d6a0a5] px-6 py-3.5 text-[9px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#d6a0a5] hover:text-[#260b13]"
            >
              VIEW WEBSITE ↗
            </Link>
          </div>
        </header>

        {/* Summary */}
        <section className="mt-9 grid gap-4 sm:grid-cols-3">

          <div className="rounded-[22px] border border-[#70404b] bg-[#32131d] p-5">
            <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b99da3]">
              TOTAL PRODUCTS
            </p>

            <p className="mt-4 text-3xl font-light">
              {products.length}
            </p>

            <p className="mt-2 text-[10px] text-[#8f6d76]">
              Products in your collection
            </p>
          </div>

          <div className="rounded-[22px] border border-[#70404b] bg-[#32131d] p-5">
            <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b99da3]">
              AVAILABLE PRODUCTS
            </p>

            <p className="mt-4 text-3xl font-light text-green-200">
              {products.filter(
                (product) =>
                  product.is_available && product.stock_quantity > 0
              ).length}
            </p>

            <p className="mt-2 text-[10px] text-[#8f6d76]">
              Currently available for purchase
            </p>
          </div>

          <div className="rounded-[22px] border border-[#70404b] bg-[#32131d] p-5">
            <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b99da3]">
              OUT OF STOCK
            </p>

            <p className="mt-4 text-3xl font-light text-[#e8b7bd]">
              {products.filter(
                (product) => product.stock_quantity <= 0
              ).length}
            </p>

            <p className="mt-2 text-[10px] text-[#8f6d76]">
              Products requiring stock updates
            </p>
          </div>
        </section>

        {/* Messages */}
        {message && (
          <div
            role="status"
            className="mt-7 rounded-2xl border border-green-400/30 bg-green-950/30 p-4 text-sm text-green-200"
          >
            ✓ {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-7 rounded-2xl border border-red-400/30 bg-red-950/30 p-4 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        {/* Product form */}
        <section className="mt-10 rounded-[28px] border border-[#70404b] bg-[#32131d]/90 p-6 shadow-2xl shadow-black/10 sm:p-9">

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[9px] font-semibold tracking-[0.3em] text-[#d47788]">
                PRODUCT DETAILS
              </p>

              <h2 className="mt-3 text-2xl font-light sm:text-3xl">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>

              <p className="mt-2 text-xs text-[#a98c93]">
                Enter the product information below.
              </p>
            </div>

            {editingId && (
              <span className="rounded-full border border-[#d47788]/40 bg-[#a9475b]/20 px-4 py-2 text-[9px] tracking-widest text-[#f0bdc5]">
                EDITING PRODUCT
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">

            {/* Main fields */}
            <div className="grid gap-6 md:grid-cols-2">

              <label className={labelClass}>
                Product Name *
                <input
                  className={inputClass}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </label>

              <label className={labelClass}>
                Price (LKR) *
                <input
                  className={inputClass}
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Enter product price"
                  min="0"
                  step="0.01"
                  required
                />
              </label>

              <label className={labelClass}>
                Material
                <input
                  className={inputClass}
                  name="material"
                  value={form.material}
                  onChange={handleChange}
                  placeholder="e.g. 925 Sterling Silver"
                />
              </label>

              <label className={labelClass}>
                Gemstone
                <input
                  className={inputClass}
                  name="gemstone"
                  value={form.gemstone}
                  onChange={handleChange}
                  placeholder="e.g. Blue Sapphire"
                />
              </label>

              <label className={labelClass}>
                Weight (carats / grams)
                <input
                  className={inputClass}
                  type="number"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  placeholder="Enter weight"
                  min="0"
                  step="0.01"
                />
              </label>

              <label className={labelClass}>
                Stock Quantity *
                <input
                  className={inputClass}
                  type="number"
                  name="stock_quantity"
                  value={form.stock_quantity}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  required
                />
              </label>

              <label className={`${labelClass} md:col-span-2`}>
                Category ID (optional)
                <input
                  className={inputClass}
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  placeholder="Paste an existing category UUID"
                />
              </label>
            </div>

            {/* Description */}
            <label className={labelClass}>
              Product Description
              <textarea
                className={`${inputClass} resize-y`}
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Write a description of your jewellery product..."
              />
            </label>

            {/* Image upload */}
            <div className="rounded-[22px] border border-dashed border-[#8b5360] bg-[#260b13]/50 p-5 sm:p-7">

              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#e8c2c8]">
                PRODUCT PHOTOGRAPHY
              </p>

              <p className="mt-2 text-xs leading-6 text-[#a98c93]">
                Upload clear images of your jewellery. You can select multiple images.
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={handleImageSelection}
                className="mt-5 block w-full cursor-pointer rounded-2xl border border-[#70404b] bg-[#32131d] p-3 text-xs text-[#e8dadd] file:mr-4 file:rounded-full file:border-0 file:bg-[#a9475b] file:px-5 file:py-2.5 file:text-[10px] file:font-semibold file:tracking-wide file:text-white hover:file:bg-[#c16a7b]"
              />

              <p className="mt-3 text-[10px] text-[#8f6d76]">
                Supported: JPG, PNG, WEBP and GIF · Maximum 5 MB per image.
              </p>

              {selectedImages.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 text-xs text-green-200">
                    {selectedImages.length} image(s) selected.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {selectedImages.map((image, index) => (
                      <div
                        key={`${image.name}-${index}`}
                        className="w-24 overflow-hidden rounded-xl border border-[#70404b] bg-[#32131d] p-2"
                      >
                        <img
                          src={URL.createObjectURL(image)}
                          alt={image.name}
                          className="h-20 w-full rounded-lg object-cover"
                        />

                        <p className="mt-2 truncate text-[9px] text-[#b99da3]">
                          {image.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editingId && form.image_urls && (
                <p className="mt-4 text-[10px] leading-5 text-[#d6a0a5]">
                  Existing images will be retained. Newly selected images will be added to the product.
                </p>
              )}
            </div>

            {/* Availability */}
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#70404b] bg-[#260b13]/50 p-4">
              <input
                type="checkbox"
                name="is_available"
                checked={form.is_available}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    is_available: event.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#a9475b]"
              />

              <span>
                <span className="block text-xs font-medium text-white">
                  Product is available for purchase
                </span>

                <span className="mt-1 block text-[10px] text-[#a98c93]">
                  Customers can see this product as available on the website.
                </span>
              </span>
            </label>

            {/* Form actions */}
            <div className="flex flex-wrap gap-3 border-t border-[#70404b] pt-6">

              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#a9475b] px-8 py-4 text-[10px] font-semibold tracking-[0.2em] text-white transition hover:-translate-y-0.5 hover:bg-[#c16a7b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "SAVING PRODUCT..."
                  : editingId
                    ? "UPDATE PRODUCT ↗"
                    : "ADD PRODUCT ↗"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-[#70404b] px-8 py-4 text-[10px] font-semibold tracking-[0.2em] text-[#d6a0a5] transition hover:border-[#d47788] hover:bg-[#3b1924]"
                >
                  CANCEL EDITING
                </button>
              )}
            </div>
          </form>
        </section>

        {/* All products */}
        <section className="mt-12">

          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-semibold tracking-[0.3em] text-[#d47788]">
                YOUR COLLECTION
              </p>

              <h2 className="mt-3 text-3xl font-light">
                All Products
              </h2>

              <p className="mt-2 text-xs text-[#a98c93]">
                View and manage your existing jewellery products.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full border border-[#70404b] bg-[#32131d] px-5 py-2.5 text-[10px] text-[#d6a0a5]">
                {products.length} PRODUCTS
              </span>

              <button
                type="button"
                onClick={loadProducts}
                disabled={loading}
                className="rounded-full border border-[#70404b] px-5 py-2.5 text-[10px] text-[#d6a0a5] transition hover:border-[#d47788] disabled:opacity-50"
              >
                ↻ REFRESH
              </button>
            </div>
          </div>

          {loading ? (
            <div className="rounded-[24px] border border-[#70404b] bg-[#32131d] py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#70404b] border-t-[#d47788]" />

              <p className="mt-4 text-xs text-[#d6a0a5]">
                Loading products...
              </p>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-[24px] border border-[#70404b] bg-[#32131d] px-6 py-16 text-center">
              <p className="text-3xl text-[#d47788]">◇</p>

              <p className="mt-4 text-sm text-white">
                No products found.
              </p>

              <p className="mt-2 text-xs text-[#a98c93]">
                Add your first jewellery product using the form above.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[24px] border border-[#70404b] bg-[#32131d]">

              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">

                  <thead className="bg-[#3b1924] text-[9px] font-semibold tracking-[0.2em] text-[#d6a0a5]">
                    <tr>
                      <th className="px-5 py-5">PRODUCT</th>
                      <th className="px-5 py-5">PRICE</th>
                      <th className="px-5 py-5">STOCK</th>
                      <th className="px-5 py-5">AVAILABILITY</th>
                      <th className="px-5 py-5">ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => (
                      <tr
                        key={product.id}
                        className="border-t border-[#70404b]/70 transition hover:bg-[#3b1924]/60"
                      >
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-4">

                            {product.product_images?.[0]?.image_url ? (
                              <img
                                src={product.product_images[0].image_url}
                                alt={product.name}
                                className="h-16 w-16 rounded-xl border border-[#70404b] object-cover"
                              />
                            ) : (
                              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-[#70404b] bg-[#260b13] text-xl text-[#d47788]">
                                ◇
                              </div>
                            )}

                            <div>
                              <p className="font-medium text-white">
                                {product.name}
                              </p>

                              <p className="mt-1 text-xs text-[#a98c93]">
                                {product.material || "Jewellery"}
                              </p>

                              {product.gemstone && (
                                <p className="mt-1 text-[10px] text-[#d6a0a5]">
                                  {product.gemstone}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-[#e8b7bd]">
                          {formatPrice(product.price)}
                        </td>

                        <td className="px-5 py-5 text-[#e8dadd]">
                          {product.stock_quantity}
                        </td>

                        <td className="px-5 py-5">
                          <span
                            className={`inline-flex rounded-full border px-4 py-2 text-[9px] font-semibold tracking-wide ${
                              product.is_available &&
                              product.stock_quantity > 0
                                ? "border-green-400/30 bg-green-950/30 text-green-200"
                                : "border-red-400/30 bg-red-950/30 text-red-200"
                            }`}
                          >
                            {product.is_available &&
                            product.stock_quantity > 0
                              ? "AVAILABLE"
                              : "UNAVAILABLE"}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center gap-2">

                            <button
                              type="button"
                              onClick={() => startEditing(product)}
                              className="rounded-full border border-[#d47788]/50 px-4 py-2.5 text-[9px] font-semibold tracking-wide text-[#e8b7bd] transition hover:bg-[#a9475b] hover:text-white"
                            >
                              EDIT
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteProduct(product.id)}
                              className="rounded-full border border-red-400/30 px-4 py-2.5 text-[9px] font-semibold tracking-wide text-red-200 transition hover:bg-red-900/50"
                            >
                              DELETE
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-[#70404b] py-7 text-center">
          <p className="text-[9px] tracking-[0.25em] text-[#8f6d76]">
            LUUNHY JEWELLERY · INVENTORY MANAGEMENT
          </p>
        </footer>

      </div>
    </main>
  );
}
