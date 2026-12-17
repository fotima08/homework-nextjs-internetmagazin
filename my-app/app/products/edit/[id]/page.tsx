"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import ProductForm from "@/components/product-form";
import api from "@/lib/api";
import { Product } from "@/types/product";

function EditForm() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, isError } = useQuery<Product>({
    queryKey: ["product", id],
    queryFn: async () => {
      const res = await api.get(`/products/${id}`);
      return res.data;
    },
    gcTime: 0,
  });

  return (
    <>
      {isLoading && <p className="p-10 text-stone-400">Loading...</p>}
      {isError && <p className="p-10 text-red-600">Product not found</p>}
      {data && <ProductForm product={data} />}
    </>
  );
}

export default function EditProduct() {
  return (
    <Suspense>
      <EditForm />
    </Suspense>
  );
}
