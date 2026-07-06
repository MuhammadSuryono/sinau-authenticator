import { KeyRound, Settings, SlidersHorizontal } from "lucide-react";
import type { NavItem } from "../types/account";

interface SidebarProps {
  active: NavItem;
  onNavigate: (item: NavItem) => void;
}

const navItems: { id: NavItem; label: string; icon: typeof KeyRound }[] = [
  { id: "accounts", label: "Accounts", icon: KeyRound },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-violet-500 to-pink-500 text-white shadow-sm">
          <KeyRound className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-bold text-slate-900">Authenticator</div>
          <div className="text-xs font-medium text-blue-600">Secure Vault</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"}`}
              />
              <span className="flex-1">{label}</span>
              {isActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
