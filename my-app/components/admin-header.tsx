
import { Bell, Search } from "lucide-react";

export default function AdminHeader() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-stone-200 bg-white px-10">
      <div>
        <p className="text-xs text-stone-400">Welcome back</p>
        <h2 className="text-lg font-medium text-stone-900">
          Admin Workspace
        </h2>
      </div>

      <div className="flex items-center gap-6">
        <button className="text-stone-500 hover:text-black">
          <Search size={20} />
        </button>

        <button className="text-stone-500 hover:text-black">
          <Bell size={20} />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-sm text-white">
          A
        </div>
      </div>
    </header>
  );
}
