"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import AdminSidebar from "@/components/admin-sidebar";
import AdminHeader from "@/components/admin-header";
import api, { SERVER_URL } from "@/lib/api";
import { Category, Product } from "@/types/product";

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const { data: products, isLoading, isError } = useQuery<Product[]>({
    queryKey: ["products", search, categoryId],
    queryFn: async () => {
      const res = await api.get("/products", { params: { search, categoryId } });
      return res.data;
    },
    placeholderData: (old) => old,
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/categories")).data,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  function handleDelete(product: Product) {
    if (confirm(`Delete ${product.name}?`)) remove.mutate(product.id);
  }

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AdminSidebar />

      <main className="ml-64">
        <AdminHeader />

        <div className="px-10 py-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="mb-2 text-xs tracking-[3px] text-stone-400">
                INVENTORY
              </p>
              <h1 className="font-serif text-4xl text-stone-900">Products</h1>
              <p className="mt-2 text-sm text-stone-500">
                Manage your fashion collection.
              </p>
            </div>

            <Link
              href="/products/add"
              className="flex items-center gap-2 bg-stone-900 px-5 py-3 text-sm text-white transition hover:bg-stone-700"
            >
              <Plus size={18} />
              Add Product
            </Link>
          </div>

          <div className="mt-10 flex items-center justify-between border border-stone-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <Search size={19} className="text-stone-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-72 bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="border border-stone-200 bg-white px-4 py-2 text-sm text-stone-600"
            >
              <option value="">All categories</option>
              {categories?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {remove.isError && (
            <p className="mt-4 text-sm text-red-600">Not deleted.</p>
          )}

          <div className="mt-6 border border-stone-200 bg-white text-sm text-stone-600">
            <div className="grid grid-cols-6 border-b border-stone-200 px-6 py-5 text-xs font-medium tracking-wider text-stone-400">
              <span className="col-span-2">PRODUCT</span>
              <span>CATEGORY</span>
              <span>PRICE / STOCK</span>
              <span>COLORS / SIZES</span>
              <span className="text-right">ACTIONS</span>
            </div>

            {isLoading && <p className="p-10 text-stone-400">Loading...</p>}
            {isError && (
              <p className="p-10 text-red-600">Backend is not connected</p>
            )}
            {products?.length === 0 && (
              <p className="py-20 text-center font-serif text-2xl text-stone-900">
                No products found
              </p>
            )}

            {products?.map((product) => (
              <div
                key={product.id}
                className="grid grid-cols-6 items-center border-b border-stone-100 px-6 py-5"
              >
                <div className="col-span-2 flex items-center gap-5">
                  <div className="h-24 w-20 shrink-0 bg-stone-100">
                    {product.images[0] && (
                      <img
                        src={SERVER_URL + product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <h2 className="font-serif text-xl text-stone-900">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-xs text-stone-400">
                      {product.status}
                    </p>
                  </div>
                </div>

                <span>{product.category?.name}</span>

                <div>
                  <p className="text-stone-900">{product.price.toFixed(2)}</p>
                  <p className="mt-1 text-xs text-stone-400">
                    {product.quantity} in stock
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1">
                    {product.colors.map((item) => (
                      <span
                        key={item.colorId}
                        title={item.color.name}
                        style={{ backgroundColor: item.color.hex }}
                        className="h-4 w-4 rounded-full border border-stone-300"
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-stone-400">
                    {product.sizes.map((item) => item.size.name).join(", ")}
                  </p>
                </div>

                <div className="flex justify-end gap-5">
                  <Link
                    href={`/products/edit/${product.id}`}
                    aria-label="Edit"
                    className="text-stone-400 hover:text-black"
                  >
                    <Pencil size={18} />
                  </Link>
                  <button
                    aria-label="Delete"
                    onClick={() => handleDelete(product)}
                    className="text-stone-400 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
