export interface AccountMeta {
  id: string;
  issuer: string;
  accountName: string;
}

export interface TotpCode {
  code: string;
  remaining: number;
}

export interface AccountWithCode extends AccountMeta {
  code: string;
  remaining: number;
}

export type NavItem = "accounts" | "preferences" | "settings";
