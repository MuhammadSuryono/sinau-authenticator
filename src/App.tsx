import { useState } from "react";
import { AccountsView } from "./components/AccountsView";
import { AddAccountModal } from "./components/AddAccountModal";
import { Sidebar } from "./components/Sidebar";
import { useAccounts } from "./hooks/useAccounts";
import type { NavItem } from "./types/account";

function PlaceholderView({ title }: { title: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">Coming soon</p>
      </div>
    </div>
  );
}

function App() {
  const [nav, setNav] = useState<NavItem>("accounts");
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const {
    accounts,
    loading,
    error,
    addAccountManual,
    addAccountFromUri,
    deleteAccount,
  } = useAccounts();

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2000);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar active={nav} onNavigate={setNav} />

      <main className="flex-1 overflow-hidden">
        {error && (
          <div className="bg-red-50 px-8 py-2 text-sm text-red-600">{error}</div>
        )}

        {nav === "accounts" && (
          <AccountsView
            accounts={accounts}
            loading={loading}
            onAddAccount={() => setModalOpen(true)}
            onDelete={deleteAccount}
            onCopied={() => showToast("Code copied to clipboard")}
            onCopyFailed={(message) => showToast(message)}
          />
        )}
        {nav === "preferences" && <PlaceholderView title="Preferences" />}
        {nav === "settings" && <PlaceholderView title="Settings" />}
      </main>

      <AddAccountModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAddManual={addAccountManual}
        onAddFromUri={addAccountFromUri}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
