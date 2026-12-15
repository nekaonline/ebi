import { ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import {
  createRemoteJWKSet,
  errors as JoseErrors,
  jwtVerify,
  type JWTVerifyGetKey,
  type JWTPayload
} from "jose";
import type { AuthenticatedPrincipal } from "./authenticated-principal.js";
import type { OidcVerifierConfig } from "./oidc-config.js";

export type JwksKeySetFactory = (url: URL) => JWTVerifyGetKey;

export class OidcTokenVerifier {
  private readonly keySet: JWTVerifyGetKey | null;

  constructor(
    private readonly config: OidcVerifierConfig | null,
    keySetFactory: JwksKeySetFactory = createRemoteJWKSet
  ) {
    this.keySet = config ? keySetFactory(new URL(config.jwksUri)) : null;
  }

  async verify(token: string): Promise<AuthenticatedPrincipal> {
    if (!this.config || !this.keySet) {
      throw new ServiceUnavailableException("Authentication is not configured.");
    }

    let payload: JWTPayload;
    try {
      ({ payload } = await jwtVerify(token, this.keySet, {
        issuer: this.config.issuer,
        audience: this.config.audiences,
        algorithms: this.config.algorithms,
        clockTolerance: 5
      }));
    } catch (error) {
      if (
        !(error instanceof JoseErrors.JOSEError)
        || error instanceof JoseErrors.JWKSTimeout
        || error instanceof JoseErrors.JWKSInvalid
        || error.code === "ERR_JOSE_GENERIC"
      ) {
        throw new ServiceUnavailableException("Identity signing keys are unavailable or invalid.");
      }
      throw new UnauthorizedException("Access token is invalid or expired.");
    }

    if (
      typeof payload.iss !== "string"
      || typeof payload.sub !== "string"
      || payload.sub.trim().length === 0
      || typeof payload.exp !== "number"
      || !Number.isFinite(payload.exp)
    ) {
      throw new UnauthorizedException("Access token is missing required claims.");
    }

    const audiences = typeof payload.aud === "string"
      ? [payload.aud]
      : Array.isArray(payload.aud)
        ? payload.aud.filter((audience): audience is string => typeof audience === "string")
        : [];

    if (audiences.length === 0) {
      throw new UnauthorizedException("Access token is missing required claims.");
    }

    return {
      issuer: payload.iss,
      subject: payload.sub,
      audiences,
      expiresAt: payload.exp
    };
  }
}
