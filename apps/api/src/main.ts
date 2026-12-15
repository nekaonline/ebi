import "reflect-metadata";
import helmet from "helmet";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  const environment = config.get<string>("NODE_ENV", "development");
  const origins = config.get<string>("CORS_ORIGINS", "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (environment === "production" && origins.length === 0) {
    throw new Error("CORS_ORIGINS must contain explicit approved origins in production.");
  }

  app.use(helmet({
    crossOriginResourcePolicy: { policy: "same-site" },
    strictTransportSecurity: environment === "production"
      ? { maxAge: 15_552_000, includeSubDomains: true }
      : false
  }));
  app.setGlobalPrefix("api/v1");
  app.enableCors({
    origin: (origin: string | undefined, callback: (error: Error | null, allowed?: boolean) => void) => {
      if (!origin) return callback(null, true);
      if (!origins.includes(origin)) return callback(null, false);
      return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    credentials: false,
    maxAge: 600
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
    forbidUnknownValues: true
  }));
  app.enableShutdownHooks();

  app.getHttpAdapter().getInstance().disable("x-powered-by");
  const port = config.get<number>("PORT", 4000);
  await app.listen(port, "0.0.0.0");
}

void bootstrap();
