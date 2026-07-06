use data_encoding::BASE32;
use totp_rs::{Algorithm, TOTP};

use crate::models::TotpCode;

const PERIOD: u64 = 30;

pub fn normalize_secret(secret: &str) -> String {
    secret
        .chars()
        .filter(|c| !c.is_whitespace())
        .collect::<String>()
        .to_uppercase()
}

pub fn validate_secret(secret: &str) -> Result<String, String> {
    let normalized = normalize_secret(secret);
    if normalized.is_empty() {
        return Err("Secret key cannot be empty".into());
    }

    BASE32
        .decode(normalized.as_bytes())
        .map_err(|_| "Invalid secret key: must be valid Base32".to_string())?;

    Ok(normalized)
}

fn build_totp(secret: &str) -> Result<TOTP, String> {
    let normalized = validate_secret(secret)?;
    let secret_bytes = BASE32
        .decode(normalized.as_bytes())
        .map_err(|_| "Invalid secret key".to_string())?;

    Ok(TOTP::new_unchecked(
        Algorithm::SHA1,
        6,
        1,
        PERIOD,
        secret_bytes,
    ))
}

pub fn generate_code(secret: &str) -> Result<TotpCode, String> {
    let totp = build_totp(secret)?;
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_secs();

    let code = totp.generate(now);

    let remaining = (PERIOD - (now % PERIOD)) as u8;

    Ok(TotpCode { code, remaining })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validates_known_secret() {
        let secret = "JBSWY3DPEHPK3PXP";
        assert!(validate_secret(secret).is_ok());
    }

    #[test]
    fn generates_six_digit_code() {
        let secret = "JBSWY3DPEHPK3PXP";
        let result = generate_code(secret).unwrap();
        assert_eq!(result.code.len(), 6);
        assert!(result.remaining > 0 && result.remaining <= 30);
    }
}
