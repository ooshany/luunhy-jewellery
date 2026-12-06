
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

  // Handle text and checkbox inputs
  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? (event.target as HTMLInputElement).checked
          : value,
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

  // Upload selected images to Supabase Storage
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
      // Upload selected images
      const uploadedImageUrls = await uploadImages();

      // Keep existing image URLs and add uploaded images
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
    "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#a88b5b]";

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-10 text-[#333] sm:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs tracking-[0.3em] text-[#a88b5b]">
              LUUNHY JEWELLERY
            </p>

            <h1 className="text-3xl font-light">
              Product Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Add, edit and manage your jewellery products.
            </p>
          </div>

          <Link
            href="/admin"
            className="border border-[#a88b5b] px-5 py-2 text-sm hover:bg-[#a88b5b] hover:text-white"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Success message */}
        {message && (
          <div className="mb-5 rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-5 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Product form */}
        <section className="mb-10 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-medium">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm">
                  Product Name *
                </label>

                <input
                  className={inputClass}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">
                  Price (LKR) *
                </label>

                <input
                  className={inputClass}
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">
                  Material
                </label>

                <input
                  className={inputClass}
                  name="material"
                  value={form.material}
                  onChange={handleChange}
                  placeholder="e.g. 925 Sterling Silver"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">
                  Gemstone
                </label>

                <input
                  className={inputClass}
                  name="gemstone"
                  value={form.gemstone}
                  onChange={handleChange}
                  placeholder="e.g. Blue Sapphire"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">
                  Weight (carats/grams)
                </label>

                <input
                  className={inputClass}
                  type="number"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">
                  Stock Quantity *
                </label>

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
              </div>

              <div>
                <label className="mb-2 block text-sm">
                  Category ID (optional)
                </label>

                <input
                  className={inputClass}
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  placeholder="Paste an existing category UUID"
                />
              </div>

            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm">
                Description
              </label>

              <textarea
                className={inputClass}
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
              />
            </div>

            {/* Image upload */}
            <div>
              <label className="mb-2 block text-sm">
                Upload Product Images
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={handleImageSelection}
                className="w-full rounded border border-gray-300 bg-white p-3 text-sm"
              />

              <p className="mt-2 text-xs text-gray-500">
                Select one or more images from your computer.
                JPG, PNG, WEBP and GIF are supported.
                Maximum 5 MB per image.
              </p>

              {selectedImages.length > 0 && (
                <div className="mt-3">
                  <p className="mb-2 text-sm text-green-700">
                    {selectedImages.length} image(s) selected.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {selectedImages.map((image, index) => (
                      <div
                        key={`${image.name}-${index}`}
                        className="rounded border border-gray-200 p-2"
                      >
                        <img
                          src={URL.createObjectURL(image)}
                          alt={image.name}
                          className="h-20 w-20 rounded object-cover"
                        />

                        <p className="mt-1 max-w-20 truncate text-xs text-gray-500">
                          {image.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editingId && form.image_urls && (
                <p className="mt-3 text-xs text-gray-500">
                  Existing product images will be retained.
                  Newly selected images will be added.
                </p>
              )}
            </div>

            {/* Availability */}
            <label className="flex items-center gap-2 text-sm">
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
              />

              Product is available for purchase
            </label>

            {/* Form buttons */}
            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={saving}
                className="bg-[#a88b5b] px-7 py-3 text-sm text-white hover:bg-[#927548] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Product"
                    : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="border border-gray-300 px-7 py-3 text-sm hover:bg-gray-100"
                >
                  Cancel Editing
                </button>
              )}

            </div>
          </form>
        </section>

        {/* All products */}
        <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-medium">
              All Products
            </h2>

            <span className="text-sm text-gray-500">
              {products.length} products
            </span>
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No products found. Add your first product above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">

                <thead>
                  <tr className="border-b bg-gray-50 text-gray-600">
                    <th className="p-3">Product</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Availability</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b last:border-0"
                    >
                      <td className="p-3">
                        <div className="flex items-center gap-3">

                          {product.product_images?.[0]?.image_url && (
                            <img
                              src={product.product_images[0].image_url}
                              alt={product.name}
                              className="h-12 w-12 rounded object-cover"
                            />
                          )}

                          <div>
                            <p className="font-medium">
                              {product.name}
                            </p>

                            <p className="text-xs text-gray-500">
                              {product.material || "Jewellery"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        LKR {Number(product.price).toLocaleString("en-LK")}
                      </td>

                      <td className="p-3">
                        {product.stock_quantity}
                      </td>

                      <td className="p-3">
                        <span
                          className={
                            product.is_available
                              ? "text-green-700"
                              : "text-red-600"
                          }
                        >
                          {product.is_available
                            ? "Available"
                            : "Unavailable"}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="flex gap-3">

                          <button
                            onClick={() => startEditing(product)}
                            className="text-[#a88b5b] hover:underline"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="text-red-600 hover:underline"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
