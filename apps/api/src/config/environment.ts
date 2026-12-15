export type AuthMode = "disabled" | "oidc";

const supportedAsymmetricAlgorithms = new Set([
  "RS256", "RS384", "RS512",
  "PS256", "PS384", "PS512",
  "ES256", "ES384", "ES512",
  "EdDSA"
]);

function readText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function parseCsv(value: string): string[] {
  return value.split(",").map((part) => part.trim()).filter(Boolean);
}

function requireUrl(name: string, value: string, production: boolean): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be an absolute URL.`);
  }

  if (url.protocol !== "https:" && !(url.protocol === "http:" && !production)) {
    throw new Error(`${name} must use HTTPS in production; HTTP is allowed only in development.`);
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error(`${name} must not contain credentials, a query string or a fragment.`);
  }
  return url;
}

export function validateEnvironment(config: Record<string, unknown>): Record<string, unknown> {
  const environment = readText(config.NODE_ENV, "development");
  if (!["development", "test", "production"].includes(environment)) {
    throw new Error("NODE_ENV must be development, test or production.");
  }
  const production = environment === "production";
  const port = Number(config.PORT ?? 4000);
  const corsOrigins = readText(
    config.CORS_ORIGINS,
    production ? "" : "http://localhost:3000"
  );
  const authMode = readText(config.AUTH_MODE, production ? "oidc" : "disabled");

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port number.");
  }
  if (production && !corsOrigins) {
    throw new Error("CORS_ORIGINS must be configured explicitly in production.");
  }
  if (corsOrigins.split(",").some((origin) => origin.trim() === "*")) {
    throw new Error("Wildcard CORS origins are not allowed.");
  }
  if (authMode !== "disabled" && authMode !== "oidc") {
    throw new Error("AUTH_MODE must be either disabled or oidc.");
  }
  if (production && authMode !== "oidc") {
    throw new Error("AUTH_MODE=oidc is required in production.");
  }

  const issuer = readText(config.OIDC_ISSUER);
  const audience = readText(config.OIDC_AUDIENCE);
  const jwksUri = readText(config.OIDC_JWKS_URI);
  const algorithms = parseCsv(readText(config.OIDC_ALLOWED_ALGORITHMS, "RS256"));

  if (authMode === "oidc") {
    if (!issuer || !audience || !jwksUri) {
      throw new Error("OIDC_ISSUER, OIDC_AUDIENCE and OIDC_JWKS_URI are required when AUTH_MODE=oidc.");
    }
    requireUrl("OIDC_ISSUER", issuer, production);
    requireUrl("OIDC_JWKS_URI", jwksUri, production);

    if (parseCsv(audience).length === 0) {
      throw new Error("OIDC_AUDIENCE must include at least one exact audience value.");
    }
    if (algorithms.length === 0 || algorithms.some((algorithm) => !supportedAsymmetricAlgorithms.has(algorithm))) {
      throw new Error("OIDC_ALLOWED_ALGORITHMS must contain only explicitly supported asymmetric JWS algorithms.");
    }
  }

  return {
    ...config,
    NODE_ENV: environment,
    PORT: port,
    CORS_ORIGINS: corsOrigins,
    AUTH_MODE: authMode,
    OIDC_ISSUER: issuer,
    OIDC_AUDIENCE: audience,
    OIDC_JWKS_URI: jwksUri,
    OIDC_ALLOWED_ALGORITHMS: algorithms.join(",")
  };
}
