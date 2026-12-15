import { Controller, Get, Header } from "@nestjs/common";
import { Public } from "./auth/public.decorator.js";

@Controller()
export class AppController {
  @Public()
  @Get("health")
  @Header("Cache-Control", "no-store")
  health(): { status: "ok" } {
    return { status: "ok" };
  }
}
