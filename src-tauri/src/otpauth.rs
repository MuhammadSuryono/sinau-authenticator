use url::Url;

pub struct ParsedOtpAuth {
    pub issuer: String,
    pub account_name: String,
    pub secret: String,
}

pub fn parse_otpauth_uri(uri: &str) -> Result<ParsedOtpAuth, String> {
    let trimmed = uri.trim();
    if !trimmed.starts_with("otpauth://") {
        return Err("Invalid QR code: expected otpauth:// URI".into());
    }

    let url = Url::parse(trimmed).map_err(|e| format!("Invalid URI: {e}"))?;

    let host = url.host_str().unwrap_or("");
    if host != "totp" && host != "hotp" {
        return Err("Unsupported OTP type: only TOTP is supported".into());
    }

    if host == "hotp" {
        return Err("HOTP is not supported".into());
    }

    let path = url.path().trim_start_matches('/');
    if path.is_empty() {
        return Err("Missing account label in URI".into());
    }

    let secret = url
        .query_pairs()
        .find(|(key, _)| key == "secret")
        .map(|(_, value)| value.into_owned())
        .ok_or_else(|| "Missing secret in URI".to_string())?;

    let issuer_from_query = url
        .query_pairs()
        .find(|(key, _)| key == "issuer")
        .map(|(_, value)| value.into_owned());

    let decoded_path = urlencoding::decode(path)
        .map(|s| s.into_owned())
        .unwrap_or_else(|_| path.to_string());

    let (issuer, account_name) = if let Some(query_issuer) = issuer_from_query {
        let account = if let Some((_, account)) = decoded_path.split_once(':') {
            account.to_string()
        } else {
            decoded_path.clone()
        };
        (query_issuer, account)
    } else if let Some((issuer, account)) = decoded_path.split_once(':') {
        (issuer.to_string(), account.to_string())
    } else {
        (decoded_path.clone(), decoded_path)
    };

    if issuer.trim().is_empty() && account_name.trim().is_empty() {
        return Err("Issuer and account name cannot both be empty".into());
    }

    Ok(ParsedOtpAuth {
        issuer: if issuer.trim().is_empty() {
            "Unknown".to_string()
        } else {
            issuer
        },
        account_name,
        secret,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_standard_uri() {
        let uri = "otpauth://totp/Issuer:account@email.com?secret=JBSWY3DPEHPK3PXP&issuer=Issuer";
        let parsed = parse_otpauth_uri(uri).unwrap();
        assert_eq!(parsed.issuer, "Issuer");
        assert_eq!(parsed.account_name, "account@email.com");
        assert_eq!(parsed.secret, "JBSWY3DPEHPK3PXP");
    }

    #[test]
    fn parses_uri_with_query_issuer() {
        let uri = "otpauth://totp/Google:user@gmail.com?secret=ABCDEF&issuer=Google";
        let parsed = parse_otpauth_uri(uri).unwrap();
        assert_eq!(parsed.issuer, "Google");
        assert_eq!(parsed.account_name, "user@gmail.com");
    }
}
