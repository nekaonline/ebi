import {
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { IS_PUBLIC_ROUTE, OIDC_TOKEN_VERIFIER } from "./auth.constants.js";
import type { AuthenticatedPrincipal } from "./authenticated-principal.js";
import { OidcTokenVerifier } from "./oidc-token-verifier.js";

@Injectable()
export class OidcBearerAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
    @Inject(OIDC_TOKEN_VERIFIER) private readonly tokenVerifier: OidcTokenVerifier
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_ROUTE, [
      context.getHandler(),
      context.getClass()
    ]);
    if (isPublic) return true;

    if (this.config.get<string>("AUTH_MODE", "disabled") !== "oidc") {
      throw new ServiceUnavailableException("Authentication is not configured for protected routes.");
    }

    const request = context.switchToHttp().getRequest<Request>();
    const authorization = request.headers.authorization;
    if (typeof authorization !== "string") {
      throw new UnauthorizedException("A valid bearer access token is required.");
    }

    const match = /^Bearer\s+([^\s]+)$/i.exec(authorization.trim());
    if (!match?.[1]) {
      throw new UnauthorizedException("A valid bearer access token is required.");
    }

    const principal: AuthenticatedPrincipal = await this.tokenVerifier.verify(match[1]);
    request.auth = principal;
    return true;
  }
}
