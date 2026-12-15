import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { OIDC_TOKEN_VERIFIER } from "./auth/auth.constants.js";
import { OidcTokenVerifier } from "./auth/oidc-token-verifier.js";
import { oidcVerifierConfigFromEnvironment } from "./auth/oidc-config.js";
import { OidcBearerAuthGuard } from "./auth/oidc-bearer-auth.guard.js";
import { validateEnvironment } from "./config/environment.js";
import { AppController } from "./app.controller.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
      validate: validateEnvironment
    }),
    ThrottlerModule.forRoot([{ name: "default", ttl: 60_000, limit: 90 }])
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    {
      provide: OIDC_TOKEN_VERIFIER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => new OidcTokenVerifier(
        oidcVerifierConfigFromEnvironment({
          AUTH_MODE: config.get<string>("AUTH_MODE", "disabled"),
          OIDC_ISSUER: config.get<string>("OIDC_ISSUER", ""),
          OIDC_AUDIENCE: config.get<string>("OIDC_AUDIENCE", ""),
          OIDC_JWKS_URI: config.get<string>("OIDC_JWKS_URI", ""),
          OIDC_ALLOWED_ALGORITHMS: config.get<string>("OIDC_ALLOWED_ALGORITHMS", "RS256")
        })
      )
    },
    { provide: APP_GUARD, useClass: OidcBearerAuthGuard }
  ]
})
export class AppModule {}
