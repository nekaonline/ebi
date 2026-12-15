import { SetMetadata } from "@nestjs/common";
import { IS_PUBLIC_ROUTE } from "./auth.constants.js";

/** Marks an endpoint public; keep this limited to explicitly reviewed routes such as health. */
export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC_ROUTE, true);
