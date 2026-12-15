import { cp, mkdir, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const appDirectory = resolve(scriptDirectory, "..");
const standaloneAppDirectory = resolve(appDirectory, ".next/standalone/apps/web");
const standaloneNextDirectory = resolve(standaloneAppDirectory, ".next");

await mkdir(standaloneNextDirectory, { recursive: true });
await cp(resolve(appDirectory, ".next/static"), resolve(standaloneNextDirectory, "static"), {
  force: true,
  recursive: true
});

const publicDirectory = resolve(appDirectory, "public");
try {
  await stat(publicDirectory);
  await cp(publicDirectory, resolve(standaloneAppDirectory, "public"), {
    force: true,
    recursive: true
  });
} catch (error) {
  if (!(typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT")) {
    throw error;
  }
}

console.log("Prepared standalone Next.js runtime assets.");
