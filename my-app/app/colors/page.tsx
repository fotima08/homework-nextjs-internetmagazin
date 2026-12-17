"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import AdminSidebar from "@/components/admin-sidebar";
import AdminHeader from "@/components/admin-header";
import api from "@/lib/api";

type Color = { id: string; name: string; hex: string };

export default function ColorsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#c8b6a6");
  const [editId, setEditId] = useState("");

  const { data: colors, isLoading, isError } = useQuery<Color[]>({
    queryKey: ["colors"],
    queryFn: async () => {
      const res = await api.get("/colors");
      return res.data;
    },
  });

  function reset() {
    setName("");
    setHex("#c8b6a6");
    setEditId("");
    queryClient.invalidateQueries();
  }

  const save = useMutation({
    mutationFn: () =>
      editId
        ? api.put(`/colors/${editId}`, { name, hex })
        : api.post("/colors", { name, hex }),
    onSuccess: reset,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/colors/${id}`),
    onSuccess: reset,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate();
  }

  function handleEdit(color: Color) {
    setEditId(color.id);
    setName(color.name);
    setHex(color.hex);
  }

  function handleDelete(color: Color) {
    if (confirm(`Delete ${color.name}?`)) remove.mutate(color.id);
  }

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AdminSidebar />

      <main className="ml-64">
        <AdminHeader />

        <div className="px-10 py-10">
          <p className="mb-2 text-xs tracking-[3px] text-stone-400">PALETTE</p>
          <h1 className="font-serif text-4xl text-stone-900">Colors</h1>

          <form
            onSubmit={handleSubmit}
            className="mt-10 flex gap-4 border border-stone-200 bg-white p-6"
          >
            <input
              type="color"
              aria-label="Choose color"
              value={hex}
              onChange={(e) => setHex(e.target.value)}
              className="h-12 w-16 cursor-pointer"
            />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Color name"
              required
              className="flex-1 border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none focus:border-stone-500"
            />
            <button className="bg-stone-900 px-8 py-3 text-sm text-white hover:bg-stone-700">
              {editId ? "Update" : "Add"}
            </button>
          </form>

          {save.isError && (
            <p className="mt-4 text-sm text-red-600">Not saved.</p>
          )}
          {remove.isError && (
            <p className="mt-4 text-sm text-red-600">Not deleted.</p>
          )}
          {isError && (
            <p className="mt-4 text-sm text-red-600">Backend is not connected</p>
          )}
          {isLoading && <p className="mt-6 text-stone-400">Loading...</p>}
          {colors?.length === 0 && (
            <p className="mt-6 text-stone-400">No colors yet</p>
          )}

          <div className="mt-6 grid grid-cols-4 gap-5">
            {colors?.map((color) => (
              <div key={color.id} className="border border-stone-200 bg-white">
                <div className="h-40" style={{ backgroundColor: color.hex }} />
                <div className="flex items-center gap-4 p-5">
                  <div className="flex-1">
                    <h2 className="font-serif text-xl text-stone-900">
                      {color.name}
                    </h2>
                    <p className="mt-1 text-xs text-stone-400">{color.hex}</p>
                  </div>
                  <button
                    aria-label="Edit"
                    onClick={() => handleEdit(color)}
                    className="text-stone-400 hover:text-black"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    aria-label="Delete"
                    onClick={() => handleDelete(color)}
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
