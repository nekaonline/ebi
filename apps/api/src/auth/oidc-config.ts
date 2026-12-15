export interface OidcVerifierConfig {
  issuer: string;
  audiences: string[];
  jwksUri: string;
  algorithms: string[];
}

export function oidcVerifierConfigFromEnvironment(
  environment: Record<string, unknown>
): OidcVerifierConfig | null {
  const mode = typeof environment.AUTH_MODE === "string"
    ? environment.AUTH_MODE.trim()
    : "disabled";
  if (mode === "disabled") return null;
  if (mode !== "oidc") throw new Error("Unsupported authentication mode.");

  const issuer = typeof environment.OIDC_ISSUER === "string" ? environment.OIDC_ISSUER.trim() : "";
  const audiences = typeof environment.OIDC_AUDIENCE === "string"
    ? environment.OIDC_AUDIENCE.split(",").map((value) => value.trim()).filter(Boolean)
    : [];
  const jwksUri = typeof environment.OIDC_JWKS_URI === "string" ? environment.OIDC_JWKS_URI.trim() : "";
  const algorithms = typeof environment.OIDC_ALLOWED_ALGORITHMS === "string"
    ? environment.OIDC_ALLOWED_ALGORITHMS.split(",").map((value) => value.trim()).filter(Boolean)
    : ["RS256"];

  if (!issuer || audiences.length === 0 || !jwksUri || algorithms.length === 0) {
    throw new Error("OIDC verifier configuration is incomplete.");
  }

  return { issuer, audiences, jwksUri, algorithms };
}
