"use client";

import { useQuery } from "@tanstack/react-query";
import AdminSidebar from "@/components/admin-sidebar";
import AdminHeader from "@/components/admin-header";
import api from "@/lib/api";

export default function Dashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await api.get("/stats");
      return res.data;
    },
  });

  const cards = [
    { title: "Total Products", value: data?.totalProducts, text: "All products" },
    { title: "Categories", value: data?.totalCategories, text: "Active collections" },
    { title: "Colors", value: data?.totalColors, text: "Available colors" },
    { title: "Sizes", value: data?.totalSizes, text: "Available sizes" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AdminSidebar />

      <main className="ml-64">
        <AdminHeader />

        <div className="px-10 py-10">
          <div className="mb-10">
            <p className="mb-2 text-xs tracking-[3px] text-stone-400">
              OVERVIEW
            </p>
            <h1 className="font-serif text-4xl text-stone-900">Dashboard</h1>
            <p className="mt-2 text-sm text-stone-500">
              Manage your fashion business in one place.
            </p>
          </div>

          {isLoading && <p className="text-stone-400">Loading...</p>}

          {isError && (
            <p className="text-red-600">Backend is not connected</p>
          )}

          {data && (
            <>
              <div className="grid grid-cols-4 gap-5">
                {cards.map((item) => (
                  <div
                    key={item.title}
                    className="border border-stone-200 bg-white p-6"
                  >
                    <p className="text-sm text-stone-500">{item.title}</p>
                    <h2 className="my-5 font-serif text-4xl text-stone-900">
                      {item.value}
                    </h2>
                    <p className="text-xs text-stone-400">{item.text}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 border border-stone-200 bg-white p-8">
                <p className="text-xs tracking-[3px] text-stone-400">
                  COLLECTION MANAGEMENT
                </p>
                <h2 className="mt-3 font-serif text-2xl text-stone-900">
                  Your fashion store
                </h2>
                <p className="mt-3 text-sm text-stone-500">
                  Total stock: {data.totalStock} items. Low stock products:{" "}
                  {data.lowStock}.
                </p>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
