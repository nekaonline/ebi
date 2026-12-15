import assert from "node:assert/strict";
import test from "node:test";
import {
  ServiceUnavailableException,
  UnauthorizedException
} from "@nestjs/common";
import { OidcBearerAuthGuard } from "../dist/auth/oidc-bearer-auth.guard.js";

function createContext(request = {}, handler = () => undefined, Controller = class {}) {
  return {
    getHandler: () => handler,
    getClass: () => Controller,
    switchToHttp: () => ({ getRequest: () => request })
  };
}

function createGuard({ publicRoute = false, authMode = "oidc", verify = async () => ({
  issuer: "https://identity.example.test",
  subject: "account-1",
  audiences: ["ebi-api"],
  expiresAt: 1_900_000_000
}) } = {}) {
  const reflector = { getAllAndOverride: () => publicRoute };
  const config = { get: (_key, fallback) => authMode ?? fallback };
  return new OidcBearerAuthGuard(reflector, config, { verify });
}

test("permits explicitly public routes without a token", async () => {
  const guard = createGuard({ publicRoute: true, authMode: "disabled" });
  assert.equal(await guard.canActivate(createContext({ headers: {} })), true);
});

test("fails closed for protected routes while authentication is disabled", async () => {
  const guard = createGuard({ authMode: "disabled" });
  await assert.rejects(guard.canActivate(createContext({ headers: {} })), ServiceUnavailableException);
});

test("rejects absent or malformed bearer credentials", async () => {
  const guard = createGuard();
  await assert.rejects(guard.canActivate(createContext({ headers: {} })), UnauthorizedException);
  await assert.rejects(
    guard.canActivate(createContext({ headers: { authorization: "Basic dXNlcjpwYXNz" } })),
    UnauthorizedException
  );
});

test("replaces client-supplied identity fields with only the verified principal", async () => {
  const request = {
    headers: { authorization: "Bearer signed.jwt.value" },
    userId: "spoofed-client-user",
    auth: { subject: "spoofed-client-subject" }
  };
  const guard = createGuard();
  assert.equal(await guard.canActivate(createContext(request)), true);
  assert.deepEqual(request.auth, {
    issuer: "https://identity.example.test",
    subject: "account-1",
    audiences: ["ebi-api"],
    expiresAt: 1_900_000_000
  });
});

test("rejects invalid tokens", async () => {
  const request = { headers: { authorization: "Bearer invalid" } };
  const guard = createGuard({ verify: async () => { throw new UnauthorizedException(); } });
  await assert.rejects(guard.canActivate(createContext(request)), UnauthorizedException);
});
