use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Account {
    pub id: String,
    pub issuer: String,
    pub account_name: String,
    pub secret: String,
    pub created_at: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AccountMeta {
    pub id: String,
    pub issuer: String,
    pub account_name: String,
}

impl From<&Account> for AccountMeta {
    fn from(account: &Account) -> Self {
        Self {
            id: account.id.clone(),
            issuer: account.issuer.clone(),
            account_name: account.account_name.clone(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TotpCode {
    pub code: String,
    pub remaining: u8,
}
