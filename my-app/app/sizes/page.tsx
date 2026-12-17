"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import AdminSidebar from "@/components/admin-sidebar";
import AdminHeader from "@/components/admin-header";
import api from "@/lib/api";

type Size = { id: string; name: string };

export default function SizesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [editId, setEditId] = useState("");

  const { data: sizes, isLoading, isError } = useQuery<Size[]>({
    queryKey: ["sizes"],
    queryFn: async () => {
      const res = await api.get("/sizes");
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
        ? api.put(`/sizes/${editId}`, { name })
        : api.post("/sizes", { name }),
    onSuccess: reset,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/sizes/${id}`),
    onSuccess: reset,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate();
  }

  function handleEdit(size: Size) {
    setEditId(size.id);
    setName(size.name);
  }

  function handleDelete(size: Size) {
    if (confirm(`Delete ${size.name}?`)) remove.mutate(size.id);
  }

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AdminSidebar />

      <main className="ml-64">
        <AdminHeader />

        <div className="px-10 py-10">
          <p className="mb-2 text-xs tracking-[3px] text-stone-400">FITTING</p>
          <h1 className="font-serif text-4xl text-stone-900">Sizes</h1>

          <form
            onSubmit={handleSubmit}
            className="mt-10 flex gap-4 border border-stone-200 bg-white p-6"
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Size name"
              required
              className="flex-1 border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none focus:border-stone-500"
            />
            <button className="bg-stone-900 px-8 py-3 text-sm text-white hover:bg-stone-700">
              {editId ? "Update" : "Add"}
            </button>
          </form>

          {save.isError && (
            <p className="mt-4 text-sm text-red-600">
              Not saved. Maybe this size already exists.
            </p>
          )}
          {remove.isError && (
            <p className="mt-4 text-sm text-red-600">Not deleted.</p>
          )}
          {isError && (
            <p className="mt-4 text-sm text-red-600">Backend is not connected</p>
          )}
          {isLoading && <p className="mt-6 text-stone-400">Loading...</p>}
          {sizes?.length === 0 && (
            <p className="mt-6 text-stone-400">No sizes yet</p>
          )}

          <div className="mt-6 grid grid-cols-5 gap-5">
            {sizes?.map((size) => (
              <div
                key={size.id}
                className="border border-stone-200 bg-white p-6 text-center"
              >
                <h2 className="py-6 font-serif text-5xl text-stone-900">
                  {size.name}
                </h2>
                <div className="flex justify-center gap-5">
                  <button
                    aria-label="Edit"
                    onClick={() => handleEdit(size)}
                    className="text-stone-400 hover:text-black"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    aria-label="Delete"
                    onClick={() => handleDelete(size)}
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
