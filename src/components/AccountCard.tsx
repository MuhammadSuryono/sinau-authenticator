import type { MouseEvent } from "react";
import { Copy, KeyRound, Trash2 } from "lucide-react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import type { AccountWithCode } from "../types/account";

interface AccountCardProps {
  account: AccountWithCode;
  onDelete: (id: string) => void;
  onCopied?: () => void;
  onCopyFailed?: (message: string) => void;
}

function formatCode(code: string): string {
  const digits = code.replace(/\s/g, "");
  if (digits.length === 6) {
    return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  }
  return code;
}

export function AccountCard({
  account,
  onDelete,
  onCopied,
  onCopyFailed,
}: AccountCardProps) {
  const progress = (account.remaining / 30) * 100;
  const isUrgent = account.remaining <= 5;

  const copyCode = async (e?: MouseEvent) => {
    e?.stopPropagation();
    const digits = account.code.replace(/\s/g, "");
    try {
      await writeText(digits);
      onCopied?.();
    } catch (err) {
      onCopyFailed?.(
        err instanceof Error ? err.message : "Failed to copy to clipboard",
      );
    }
  };

  const handleDelete = (e: MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Delete account "${account.issuer}"?`)) {
      onDelete(account.id);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => copyCode()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          copyCode();
        }
      }}
      className="group flex cursor-pointer items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50">
        <KeyRound className="h-5 w-5 text-blue-600" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-slate-900">
          {account.issuer}
        </div>
        <div className="truncate text-sm text-slate-500">
          {account.accountName}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="font-mono text-2xl font-bold tracking-wider text-slate-900">
            {formatCode(account.code)}
          </div>
          <div className="mt-1.5 h-1 w-28 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                isUrgent ? "bg-slate-400" : "bg-blue-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={copyCode}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            title="Copy code"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
            title="Delete account"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
