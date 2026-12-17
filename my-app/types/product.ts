export type Category = { id: string; name: string };
export type Color = { id: string; name: string; hex: string };
export type Size = { id: string; name: string };

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  status: string;
  images: string[];
  categoryId: string | null;
  category: Category | null;
  colors: { colorId: string; color: Color }[];
  sizes: { sizeId: string; size: Size }[];
};
