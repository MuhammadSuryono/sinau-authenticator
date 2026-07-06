import { Keyboard, QrCode, X } from "lucide-react";
import { useState } from "react";
import { QrScanner } from "./QrScanner";

type Tab = "manual" | "qr";

interface AddAccountModalProps {
  open: boolean;
  onClose: () => void;
  onAddManual: (
    issuer: string,
    accountName: string,
    secret: string,
  ) => Promise<void>;
  onAddFromUri: (uri: string) => Promise<void>;
}

export function AddAccountModal({
  open,
  onClose,
  onAddManual,
  onAddFromUri,
}: AddAccountModalProps) {
  const [tab, setTab] = useState<Tab>("manual");
  const [issuer, setIssuer] = useState("");
  const [accountName, setAccountName] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const reset = () => {
    setIssuer("");
    setAccountName("");
    setSecret("");
    setError(null);
    setTab("manual");
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!issuer.trim() || !accountName.trim() || !secret.trim()) {
      setError("All fields are required");
      return;
    }

    setSubmitting(true);
    try {
      await onAddManual(issuer.trim(), accountName.trim(), secret.trim());
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQrScan = async (uri: string) => {
    setError(null);
    setSubmitting(true);
    try {
      await onAddFromUri(uri);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-account-title"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="add-account-title" className="text-lg font-bold text-slate-900">
            Add Account
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-100 px-6 pt-2">
          <button
            type="button"
            onClick={() => {
              setTab("manual");
              setError(null);
            }}
            className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
              tab === "manual"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Keyboard className="h-4 w-4" />
            Manual Entry
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("qr");
              setError(null);
            }}
            className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
              tab === "qr"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <QrCode className="h-4 w-4" />
            Scan QR
          </button>
        </div>

        <div className="px-6 py-5">
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {tab === "manual" ? (
            <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Issuer
                </label>
                <input
                  type="text"
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder="e.g. Google, GitHub"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Account Name
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="e.g. user@email.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Secret Key
                </label>
                <input
                  type="text"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Base32 secret key"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 font-mono text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="mt-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Adding..." : "Add Account"}
              </button>
            </form>
          ) : (
            <QrScanner
              onScan={handleQrScan}
              onError={(msg) => setError(msg)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
