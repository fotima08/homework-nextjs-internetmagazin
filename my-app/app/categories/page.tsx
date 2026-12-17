"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import AdminSidebar from "@/components/admin-sidebar";
import AdminHeader from "@/components/admin-header";
import api from "@/lib/api";

type Category = { id: string; name: string };

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [editId, setEditId] = useState("");

  const { data: categories, isLoading, isError } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    },
  });

  function reset() {
    setName("");
    setEditId("");
    queryClient.invalidateQueries();
  }

  const save = useMutation({
    mutationFn: () =>
      editId
        ? api.put(`/categories/${editId}`, { name })
        : api.post("/categories", { name }),
    onSuccess: reset,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/categories/${id}`),
    onSuccess: reset,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate();
  }

  function handleEdit(category: Category) {
    setEditId(category.id);
    setName(category.name);
  }

  function handleDelete(category: Category) {
    if (confirm(`Delete ${category.name}?`)) remove.mutate(category.id);
  }

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AdminSidebar />

      <main className="ml-64">
        <AdminHeader />

        <div className="px-10 py-10">
          <p className="mb-2 text-xs tracking-[3px] text-stone-400">
            COLLECTIONS
          </p>
          <h1 className="font-serif text-4xl text-stone-900">Categories</h1>

          <form
            onSubmit={handleSubmit}
            className="mt-10 flex gap-4 border border-stone-200 bg-white p-6"
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name"
              required
              className="flex-1 border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none focus:border-stone-500"
            />
            <button className="bg-stone-900 px-8 py-3 text-sm text-white hover:bg-stone-700">
              {editId ? "Update" : "Add"}
            </button>
          </form>

          {save.isError && (
            <p className="mt-4 text-sm text-red-600">
              Not saved. Maybe this name already exists.
            </p>
          )}
          {remove.isError && (
            <p className="mt-4 text-sm text-red-600">Not deleted.</p>
          )}
          {isError && (
            <p className="mt-4 text-sm text-red-600">Backend is not connected</p>
          )}
          {isLoading && <p className="mt-6 text-stone-400">Loading...</p>}
          {categories?.length === 0 && (
            <p className="mt-6 text-stone-400">No categories yet</p>
          )}

          <div className="mt-6 border-t border-stone-300">
            {categories?.map((category, index) => (
              <div
                key={category.id}
                className="flex items-center gap-8 border-b border-stone-200 py-6"
              >
                <span className="w-8 text-xs text-stone-400">{index + 1}</span>
                <h2 className="flex-1 font-serif text-2xl text-stone-900">
                  {category.name}
                </h2>
                <button
                  aria-label="Edit"
                  onClick={() => handleEdit(category)}
                  className="text-stone-400 hover:text-black"
                >
                  <Pencil size={18} />
                </button>
                <button
                  aria-label="Delete"
                  onClick={() => handleDelete(category)}
                  className="text-stone-400 hover:text-red-600"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
