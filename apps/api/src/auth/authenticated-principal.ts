export interface AuthenticatedPrincipal {
  /** Exact issuer from the signature-verified OIDC token. */
  issuer: string;
  /** Stable subject from the signature-verified OIDC token. */
  subject: string;
  audiences: readonly string[];
  expiresAt: number;
}

declare module "express-serve-static-core" {
  interface Request {
    auth?: AuthenticatedPrincipal;
  }
}
