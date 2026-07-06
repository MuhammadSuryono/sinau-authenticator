import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { AccountWithCode } from "../types/account";
import { AccountCard } from "./AccountCard";

interface AccountsViewProps {
  accounts: AccountWithCode[];
  loading: boolean;
  onAddAccount: () => void;
  onDelete: (id: string) => void;
  onCopied: () => void;
  onCopyFailed: (message: string) => void;
}

export function AccountsView({
  accounts,
  loading,
  onAddAccount,
  onDelete,
  onCopied,
  onCopyFailed,
}: AccountsViewProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return accounts;
    return accounts.filter(
      (a) =>
        a.issuer.toLowerCase().includes(query) ||
        a.accountName.toLowerCase().includes(query),
    );
  }, [accounts, search]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between border-b border-slate-100 bg-white px-8 py-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Authentication Codes
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Click any code to copy it to your clipboard.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddAccount}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Account
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your accounts..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-sm text-slate-500">
            Loading accounts...
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-center">
            <div className="mb-3 text-4xl">🔐</div>
            <h3 className="text-lg font-semibold text-slate-900">
              {search ? "No matching accounts" : "No accounts yet"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {search
                ? "Try a different search term."
                : "Add your first account by scanning a QR code or entering details manually."}
            </p>
            {!search && (
              <button
                type="button"
                onClick={onAddAccount}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add Account
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onDelete={onDelete}
                onCopied={onCopied}
                onCopyFailed={onCopyFailed}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
