import assert from "node:assert/strict";
import test from "node:test";
import { ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import {
  createLocalJWKSet,
  createRemoteJWKSet,
  customFetch,
  exportJWK,
  generateKeyPair,
  SignJWT
} from "jose";
import { OidcTokenVerifier } from "../dist/auth/oidc-token-verifier.js";

const issuer = "https://identity.example.test/oidc";
const audience = "ebi-api";
const now = Math.floor(Date.now() / 1000);
const { privateKey, publicKey } = await generateKeyPair("RS256");
const jwk = {
  ...await exportJWK(publicKey),
  kid: "test-signing-key",
  use: "sig",
  alg: "RS256"
};
const localKeySet = createLocalJWKSet({ keys: [jwk] });
const verifierConfig = {
  issuer,
  audiences: [audience],
  jwksUri: "https://identity.example.test/jwks.json",
  algorithms: ["RS256"]
};
const verifier = new OidcTokenVerifier(verifierConfig, () => localKeySet);

async function signToken({
  tokenIssuer = issuer,
  tokenAudience = audience,
  subject = "account-subject-42",
  expiration = now + 300,
  includeExpiration = true,
  signingKey = privateKey,
  algorithm = "RS256"
} = {}) {
  const builder = new SignJWT({})
    .setProtectedHeader({ alg: algorithm, kid: "test-signing-key", typ: "JWT" })
    .setIssuer(tokenIssuer)
    .setAudience(tokenAudience)
    .setSubject(subject)
    .setIssuedAt(now - 5);

  if (includeExpiration) builder.setExpirationTime(expiration);
  return builder.sign(signingKey);
}

test("verifies signature, exact issuer/audience, subject and expiry", async () => {
  const token = await signToken({ tokenAudience: [audience, "other-api"] });
  const principal = await verifier.verify(token);

  assert.deepEqual(principal, {
    issuer,
    subject: "account-subject-42",
    audiences: [audience, "other-api"],
    expiresAt: now + 300
  });
});

test("rejects a token from a different issuer or audience", async () => {
  await assert.rejects(verifier.verify(await signToken({ tokenIssuer: "https://wrong.example.test" })), UnauthorizedException);
  await assert.rejects(verifier.verify(await signToken({ tokenAudience: "other-api" })), UnauthorizedException);
});

test("rejects expired tokens, missing expiry and missing subject", async () => {
  await assert.rejects(verifier.verify(await signToken({ expiration: now - 10 })), UnauthorizedException);
  await assert.rejects(verifier.verify(await signToken({ includeExpiration: false })), UnauthorizedException);
  await assert.rejects(verifier.verify(await signToken({ subject: "" })), UnauthorizedException);
});

test("rejects invalid signatures and algorithms outside the configured allowlist", async () => {
  const otherKeys = await generateKeyPair("RS256");
  await assert.rejects(verifier.verify(await signToken({ signingKey: otherKeys.privateKey })), UnauthorizedException);

  const strictVerifier = new OidcTokenVerifier(
    { ...verifierConfig, algorithms: ["PS256"] },
    () => localKeySet
  );
  await assert.rejects(strictVerifier.verify(await signToken()), UnauthorizedException);
});

test("fails closed when verifier configuration is absent", async () => {
  const disabledVerifier = new OidcTokenVerifier(null);
  await assert.rejects(disabledVerifier.verify("not-a-token"), ServiceUnavailableException);
});

test("distinguishes unavailable signing keys from an invalid caller token", async () => {
  const token = await signToken();
  const unavailableKeySets = [
    createRemoteJWKSet(new URL(verifierConfig.jwksUri), {
      [customFetch]: async () => { throw new TypeError("JWKS network failure"); }
    }),
    createRemoteJWKSet(new URL(verifierConfig.jwksUri), {
      [customFetch]: async () => new Response(null, { status: 503 })
    })
  ];

  for (const keySet of unavailableKeySets) {
    const unavailableKeySetVerifier = new OidcTokenVerifier(verifierConfig, () => keySet);
    await assert.rejects(unavailableKeySetVerifier.verify(token), ServiceUnavailableException);
  }
});
