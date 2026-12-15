import assert from "node:assert/strict";
import test from "node:test";
import { validateEnvironment } from "../dist/config/environment.js";

const validProductionEnvironment = {
  NODE_ENV: "production",
  PORT: "4000",
  CORS_ORIGINS: "https://portal.example.test",
  AUTH_MODE: "oidc",
  OIDC_ISSUER: "https://identity.example.test/issuer",
  OIDC_AUDIENCE: "ebi-api,ebi-worker",
  OIDC_JWKS_URI: "https://identity.example.test/keys",
  OIDC_ALLOWED_ALGORITHMS: "RS256,ES256"
};

test("development defaults to disabled auth for the current health-only API", () => {
  const result = validateEnvironment({ NODE_ENV: "development", PORT: "4000" });
  assert.equal(result.AUTH_MODE, "disabled");
  assert.equal(result.CORS_ORIGINS, "http://localhost:3000");
});

test("production requires explicit CORS and OIDC configuration", () => {
  assert.throws(
    () => validateEnvironment({ NODE_ENV: "production", CORS_ORIGINS: "https://portal.example.test" }),
    /OIDC_ISSUER/
  );
  assert.throws(
    () => validateEnvironment({ NODE_ENV: "production", AUTH_MODE: "disabled", CORS_ORIGINS: "https://portal.example.test" }),
    /AUTH_MODE=oidc/
  );
});

test("accepts explicit HTTPS OIDC settings and an asymmetric algorithm allowlist", () => {
  const result = validateEnvironment(validProductionEnvironment);
  assert.equal(result.AUTH_MODE, "oidc");
  assert.equal(result.OIDC_ISSUER, validProductionEnvironment.OIDC_ISSUER);
  assert.equal(result.OIDC_ALLOWED_ALGORITHMS, "RS256,ES256");
});

test("rejects wildcard CORS and symmetric/unsupported JWT algorithms", () => {
  assert.throws(
    () => validateEnvironment({ ...validProductionEnvironment, CORS_ORIGINS: "*" }),
    /Wildcard CORS/
  );
  assert.throws(
    () => validateEnvironment({ ...validProductionEnvironment, OIDC_ALLOWED_ALGORITHMS: "HS256" }),
    /asymmetric JWS algorithms/
  );
});

test("requires HTTPS for production issuer and JWKS URLs", () => {
  assert.throws(
    () => validateEnvironment({ ...validProductionEnvironment, OIDC_JWKS_URI: "http://identity.example.test/keys" }),
    /HTTPS in production/
  );
});

test("rejects unknown runtime environments and invalid ports", () => {
  assert.throws(() => validateEnvironment({ NODE_ENV: "staging" }), /NODE_ENV/);
  assert.throws(() => validateEnvironment({ NODE_ENV: "development", PORT: "0" }), /PORT/);
});
