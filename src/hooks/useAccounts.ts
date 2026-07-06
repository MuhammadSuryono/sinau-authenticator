import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { AccountMeta, AccountWithCode, TotpCode } from "../types/account";

export function useAccounts() {
  const [accounts, setAccounts] = useState<AccountWithCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const accountsRef = useRef<AccountWithCode[]>([]);

  const refreshAccounts = useCallback(async () => {
    try {
      const metas = await invoke<AccountMeta[]>("list_accounts");
      const withCodes = await Promise.all(
        metas.map(async (meta) => {
          const totp = await invoke<TotpCode>("get_totp_code", {
            accountId: meta.id,
          });
          return { ...meta, code: totp.code, remaining: totp.remaining };
        }),
      );
      setAccounts(withCodes);
      accountsRef.current = withCodes;
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAccounts();
  }, [refreshAccounts]);

  useEffect(() => {
    const interval = setInterval(async () => {
      const current = accountsRef.current;
      if (current.length === 0) return;

      try {
        const updated = await Promise.all(
          current.map(async (account) => {
            const totp = await invoke<TotpCode>("get_totp_code", {
              accountId: account.id,
            });
            return { ...account, code: totp.code, remaining: totp.remaining };
          }),
        );
        setAccounts(updated);
        accountsRef.current = updated;
      } catch {
        // Silent refresh failure; next tick will retry
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const addAccountManual = async (
    issuer: string,
    accountName: string,
    secret: string,
  ) => {
    await invoke("add_account_manual", { issuer, accountName, secret });
    await refreshAccounts();
  };

  const addAccountFromUri = async (uri: string) => {
    await invoke("add_account_from_uri", { uri });
    await refreshAccounts();
  };

  const deleteAccount = async (id: string) => {
    await invoke("delete_account", { accountId: id });
    await refreshAccounts();
  };

  return {
    accounts,
    loading,
    error,
    addAccountManual,
    addAccountFromUri,
    deleteAccount,
    refreshAccounts,
  };
}
