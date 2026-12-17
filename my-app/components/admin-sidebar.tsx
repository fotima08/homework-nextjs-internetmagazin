
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  Tags,
  Palette,
  Ruler,
  Settings,
} from "lucide-react";

const menu = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: ShoppingBag },
  { name: "Categories", href: "/categories", icon: Tags },
  { name: "Colors", href: "/colors", icon: Palette },
  { name: "Sizes", href: "/sizes", icon: Ruler },
];

export default function AdminSidebar() {
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-stone-200 bg-white px-6 py-8">
      <div className="mb-14">
        <h1 className="text-2xl font-serif tracking-widest text-stone-900">
          ATELIER
        </h1>
        <p className="mt-1 text-[10px] tracking-[4px] text-stone-400">
          FASHION ADMIN
        </p>
      </div>

      <p className="mb-5 text-[10px] font-semibold tracking-[3px] text-stone-400">
        MENU
      </p>

      <nav className="flex flex-col gap-2">
        {menu.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className="flex items-center gap-4 rounded-lg px-4 py-3 text-sm text-stone-500 transition hover:bg-stone-100 hover:text-black"
            >
              <Icon size={19} strokeWidth={1.5} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <Link
          href="/login"
          className="flex items-center gap-4 px-4 py-3 text-sm text-stone-500 hover:text-black"
        >
          <Settings size={19} />
          Settings / Login
        </Link>
      </div>
    </aside>
  );
}
