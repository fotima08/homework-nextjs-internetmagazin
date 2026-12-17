"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Upload, X } from "lucide-react";
import AdminSidebar from "@/components/admin-sidebar";
import AdminHeader from "@/components/admin-header";
import api, { SERVER_URL } from "@/lib/api";
import { Category, Color, Product, Size } from "@/types/product";

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [images, setImages] = useState<File[]>([]);
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/categories")).data,
  });

  const { data: colors } = useQuery<Color[]>({
    queryKey: ["colors"],
    queryFn: async () => (await api.get("/colors")).data,
  });

  const { data: sizes } = useQuery<Size[]>({
    queryKey: ["sizes"],
    queryFn: async () => (await api.get("/sizes")).data,
  });

  const save = useMutation({
    mutationFn: (formData: FormData) =>
      product
        ? api.put(`/products/${product.id}`, formData)
        : api.post("/products", formData),
  });

  function handleImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setImages((old) => [...old, ...files]);
    e.target.value = "";
  }

  function removeImage(index: number) {
    setImages((old) => old.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    for (const image of images) {
      formData.append("images", image);
    }
    formData.set("colorIds", JSON.stringify(formData.getAll("colorIds")));
    formData.set("sizeIds", JSON.stringify(formData.getAll("sizeIds")));

    save.mutate(formData, {
      onSuccess: () => {
        form.reset();
        setImages([]);
        setCategoryId("");
        queryClient.invalidateQueries();
        router.push("/products");
      },
    });
  }

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AdminSidebar />

      <main className="ml-64">
        <AdminHeader />

        <div className="px-10 py-10">
          <Link
            href="/products"
            className="mb-8 flex items-center gap-2 text-sm text-stone-500 hover:text-black"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <p className="mb-2 text-xs tracking-[3px] text-stone-400">
            INVENTORY MANAGEMENT
          </p>
          <h1 className="mb-10 font-serif text-4xl text-stone-900">
            {product ? "Edit Product" : "Add New Product"}
          </h1>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-3 gap-6 text-stone-900"
          >
            <div className="col-span-2 space-y-6">
              <div className="border border-stone-200 bg-white p-7">
                <h2 className="mb-6 font-serif text-2xl">
                  General Information
                </h2>

                <label className="mb-5 block text-sm text-stone-600">
                  Product Name
                  <input
                    name="name"
                    defaultValue={product?.name}
                    placeholder="Enter product name"
                    required
                    className="mt-2 w-full border border-stone-200 px-4 py-3 text-stone-900 outline-none focus:border-stone-500"
                  />
                </label>

                <label className="block text-sm text-stone-600">
                  Description
                  <textarea
                    name="description"
                    defaultValue={product?.description ?? ""}
                    rows={5}
                    placeholder="Describe your product..."
                    className="mt-2 w-full resize-none border border-stone-200 px-4 py-3 text-stone-900 outline-none focus:border-stone-500"
                  />
                </label>
              </div>

              <div className="border border-stone-200 bg-white p-7">
                <h2 className="mb-6 font-serif text-2xl">Product Images</h2>

                <label className="flex cursor-pointer flex-col items-center border border-dashed border-stone-300 px-5 py-12 text-center hover:bg-stone-50">
                  <Upload size={30} className="mb-4 text-stone-400" />
                  <span className="text-sm text-stone-700">
                    Click to upload images
                  </span>
                  <span className="mt-2 text-xs text-stone-400">
                    PNG, JPG or WEBP, up to 10 images
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImages}
                    className="hidden"
                  />
                </label>

                {product && (
                  <p className="mt-4 text-xs text-stone-400">
                    New images will replace the current images.
                  </p>
                )}

                <div className="mt-5 grid grid-cols-4 gap-4">
                  {images.length === 0 &&
                    product?.images.map((image) => (
                      <img
                        key={image}
                        src={SERVER_URL + image}
                        alt={product.name}
                        className="h-32 w-full object-cover"
                      />
                    ))}

                  {images.map((image, index) => (
                    <div key={`${image.name}-${index}`} className="relative">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={image.name}
                        className="h-32 w-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label="Remove image"
                        onClick={() => removeImage(index)}
                        className="absolute right-1 top-1 bg-white p-1"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-stone-200 bg-white p-7">
                <h2 className="mb-6 font-serif text-2xl">
                  Pricing & Inventory
                </h2>

                <div className="grid grid-cols-2 gap-5">
                  <label className="text-sm text-stone-600">
                    Price
                    <input
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue={product?.price}
                      placeholder="0.00"
                      required
                      className="mt-2 w-full border border-stone-200 px-4 py-3 text-stone-900 outline-none focus:border-stone-500"
                    />
                  </label>

                  <label className="text-sm text-stone-600">
                    Quantity
                    <input
                      name="quantity"
                      type="number"
                      min="0"
                      defaultValue={product?.quantity}
                      placeholder="0"
                      required
                      className="mt-2 w-full border border-stone-200 px-4 py-3 text-stone-900 outline-none focus:border-stone-500"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="border border-stone-200 bg-white p-6">
                <h2 className="mb-6 font-serif text-xl">Organization</h2>

                <label className="mb-5 block text-sm text-stone-600">
                  Category
                  <select
                    name="categoryId"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-2 w-full border border-stone-200 bg-white px-3 py-3 text-stone-900"
                  >
                    <option value="">Select category</option>
                    {categories?.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm text-stone-600">
                  Status
                  <select
                    name="status"
                    defaultValue={product?.status}
                    className="mt-2 w-full border border-stone-200 bg-white px-3 py-3 text-stone-900"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                  </select>
                </label>
              </div>

              <div className="border border-stone-200 bg-white p-6">
                <h2 className="mb-5 font-serif text-xl">Variants</h2>

                <p className="mb-3 text-sm text-stone-600">Colors</p>
                <div className="mb-6 flex flex-wrap gap-3">
                  {colors?.map((color) => (
                    <label
                      key={color.id}
                      title={color.name}
                      style={{ backgroundColor: color.hex }}
                      className="relative h-9 w-9 cursor-pointer rounded-full border border-stone-300 ring-stone-900 ring-offset-2 has-checked:ring-2"
                    >
                      <input
                        type="checkbox"
                        name="colorIds"
                        value={color.id}
                        aria-label={color.name}
                        defaultChecked={product?.colors.some(
                          (item) => item.colorId === color.id
                        )}
                        className="sr-only"
                      />
                    </label>
                  ))}
                </div>

                <p className="mb-3 text-sm text-stone-600">Sizes</p>
                <div className="flex flex-wrap gap-3">
                  {sizes?.map((size) => (
                    <label
                      key={size.id}
                      className="relative cursor-pointer border border-stone-300 px-4 py-2 text-sm has-checked:bg-stone-900 has-checked:text-white"
                    >
                      <input
                        type="checkbox"
                        name="sizeIds"
                        value={size.id}
                        defaultChecked={product?.sizes.some(
                          (item) => item.sizeId === size.id
                        )}
                        className="sr-only"
                      />
                      {size.name}
                    </label>
                  ))}
                </div>
              </div>

              {save.isError && (
                <p className="text-sm text-red-600">Product was not saved.</p>
              )}

              <button
                disabled={save.isPending}
                className="w-full bg-stone-900 py-4 text-sm text-white hover:bg-stone-700 disabled:opacity-50"
              >
                {save.isPending ? "Saving..." : "Save Product"}
              </button>

              <Link
                href="/products"
                className="block w-full border border-stone-300 py-4 text-center text-sm text-stone-600 hover:bg-stone-100"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
