use keyring_core::Entry;
use serde::{Deserialize, Serialize};
use std::sync::OnceLock;

use crate::models::{Account, AccountMeta};

const SERVICE_NAME: &str = "com.sinau.authenticator";
const ACCOUNTS_KEY: &str = "accounts";

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
struct AccountStore {
    accounts: Vec<Account>,
}

fn ensure_keychain() -> Result<(), String> {
    static INIT: OnceLock<Result<(), String>> = OnceLock::new();

    match INIT.get_or_init(init_credential_store) {
        Ok(()) => Ok(()),
        Err(message) => Err(message.clone()),
    }
}

fn init_credential_store() -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        let store = apple_native_keyring_store::keychain::Store::new()
            .map_err(|e| format!("Keychain init error: {e}"))?;
        keyring_core::set_default_store(store);
    }

    #[cfg(target_os = "windows")]
    {
        let store = windows_native_keyring_store::Store::new()
            .map_err(|e| format!("Credential Manager init error: {e}"))?;
        keyring_core::set_default_store(store);
    }

    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    {
        return Err("Unsupported platform: only macOS and Windows are supported".into());
    }

    Ok(())
}

fn load_store() -> Result<AccountStore, String> {
    ensure_keychain()?;

    let entry = Entry::new(SERVICE_NAME, ACCOUNTS_KEY)
        .map_err(|e| format!("Keychain error: {e}"))?;

    match entry.get_password() {
        Ok(json) => {
            serde_json::from_str(&json).map_err(|e| format!("Failed to parse accounts: {e}"))
        }
        Err(keyring_core::Error::NoEntry) => Ok(AccountStore::default()),
        Err(e) => Err(format!("Failed to read from Keychain: {e}")),
    }
}

fn save_store(store: &AccountStore) -> Result<(), String> {
    ensure_keychain()?;

    let entry = Entry::new(SERVICE_NAME, ACCOUNTS_KEY)
        .map_err(|e| format!("Keychain error: {e}"))?;

    let json = serde_json::to_string(store)
        .map_err(|e| format!("Failed to serialize accounts: {e}"))?;

    entry
        .set_password(&json)
        .map_err(|e| format!("Failed to save to Keychain: {e}"))
}

pub fn list_accounts() -> Result<Vec<AccountMeta>, String> {
    let store = load_store()?;
    Ok(store.accounts.iter().map(AccountMeta::from).collect())
}

pub fn find_account(id: &str) -> Result<Account, String> {
    let store = load_store()?;
    store
        .accounts
        .into_iter()
        .find(|a| a.id == id)
        .ok_or_else(|| "Account not found".to_string())
}

fn is_duplicate(store: &AccountStore, issuer: &str, account_name: &str) -> bool {
    store.accounts.iter().any(|a| {
        a.issuer.eq_ignore_ascii_case(issuer) && a.account_name.eq_ignore_ascii_case(account_name)
    })
}

pub fn add_account(
    issuer: String,
    account_name: String,
    secret: String,
) -> Result<AccountMeta, String> {
    let mut store = load_store()?;

    if is_duplicate(&store, &issuer, &account_name) {
        return Err("An account with this issuer and name already exists".into());
    }

    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_secs();

    let account = Account {
        id: uuid::Uuid::new_v4().to_string(),
        issuer: issuer.trim().to_string(),
        account_name: account_name.trim().to_string(),
        secret,
        created_at: now,
    };

    let meta = AccountMeta::from(&account);
    store.accounts.push(account);
    save_store(&store)?;
    Ok(meta)
}

pub fn delete_account(id: &str) -> Result<(), String> {
    let mut store = load_store()?;
    let len_before = store.accounts.len();
    store.accounts.retain(|a| a.id != id);

    if store.accounts.len() == len_before {
        return Err("Account not found".into());
    }

    save_store(&store)
}

#[cfg(test)]
#[cfg(any(target_os = "macos", target_os = "windows"))]
mod tests {
    use super::*;

    #[test]
    fn keychain_roundtrip() {
        ensure_keychain().expect("keychain should initialize");

        let test_key = format!("test-{}", uuid::Uuid::new_v4());
        let entry = Entry::new(SERVICE_NAME, &test_key).expect("entry should be created");
        entry
            .set_password("test-value")
            .expect("should write to keychain");
        let value = entry.get_password().expect("should read from keychain");
        assert_eq!(value, "test-value");
        entry.delete_credential().expect("should delete test entry");
    }
}
