mod models;
mod otpauth;
mod storage;
mod totp;

use models::{AccountMeta, TotpCode};

#[tauri::command]
fn list_accounts() -> Result<Vec<AccountMeta>, String> {
    storage::list_accounts()
}

#[tauri::command]
fn add_account_manual(
    issuer: String,
    account_name: String,
    secret: String,
) -> Result<AccountMeta, String> {
    if issuer.trim().is_empty() {
        return Err("Issuer is required".into());
    }
    if account_name.trim().is_empty() {
        return Err("Account name is required".into());
    }

    let normalized_secret = totp::validate_secret(&secret)?;
    totp::generate_code(&normalized_secret)?;

    storage::add_account(issuer, account_name, normalized_secret)
}

#[tauri::command]
fn add_account_from_uri(uri: String) -> Result<AccountMeta, String> {
    let parsed = otpauth::parse_otpauth_uri(&uri)?;
    let normalized_secret = totp::validate_secret(&parsed.secret)?;
    totp::generate_code(&normalized_secret)?;

    storage::add_account(parsed.issuer, parsed.account_name, normalized_secret)
}

#[tauri::command]
fn get_totp_code(account_id: String) -> Result<TotpCode, String> {
    let account = storage::find_account(&account_id)?;
    totp::generate_code(&account.secret)
}

#[tauri::command]
fn delete_account(account_id: String) -> Result<(), String> {
    storage::delete_account(&account_id)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .invoke_handler(tauri::generate_handler![
            list_accounts,
            add_account_manual,
            add_account_from_uri,
            get_totp_code,
            delete_account,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
