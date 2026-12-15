const defaultPort = process.env.PORT ?? "3000";
const baseUrl = new URL(process.env.WEB_BASE_URL ?? `http://127.0.0.1:${defaultPort}`);

if (!new Set(["http:", "https:"]).has(baseUrl.protocol)) {
  throw new Error("WEB_BASE_URL must use HTTP or HTTPS.");
}
if (baseUrl.username || baseUrl.password || baseUrl.pathname !== "/" || baseUrl.search || baseUrl.hash) {
  throw new Error("WEB_BASE_URL must be an origin without credentials, path, query, or fragment.");
}

const routes = [
  "/",
  "/organization",
  "/employees",
  "/letters",
  "/workflows",
  "/leave",
  "/attendance",
  "/shifts",
  "/reports",
  "/settings"
];

const requiredHeaders = new Map([
  ["x-content-type-options", "nosniff"],
  ["x-frame-options", "DENY"],
  ["referrer-policy", "strict-origin-when-cross-origin"],
  ["permissions-policy", "camera=(), microphone=(), geolocation=()"],
  ["cross-origin-opener-policy", "same-origin"]
]);

const failures = [];
let homeHtml = "";

for (const route of routes) {
  try {
    const response = await fetch(new URL(route, baseUrl), {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000)
    });
    const body = await response.text();

    if (!response.ok) {
      failures.push(`${route}: expected 2xx, received ${response.status}`);
    }
    if (!response.headers.get("content-type")?.includes("text/html")) {
      failures.push(`${route}: expected an HTML content type`);
    }
    for (const [header, expected] of requiredHeaders) {
      const actual = response.headers.get(header);
      if (actual !== expected) {
        failures.push(`${route}: ${header} expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
      }
    }
    if (route === "/") homeHtml = body;

    console.log(`${response.ok ? "PASS" : "FAIL"} ${route} (${response.status})`);
  } catch (error) {
    failures.push(`${route}: ${error instanceof Error ? error.message : String(error)}`);
    console.log(`FAIL ${route} (request error)`);
  }
}

try {
  const response = await fetch(new URL("/healthz", baseUrl), {
    headers: { accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(10_000)
  });
  const health = await response.json().catch(() => null);
  const failureCountBeforeHealthCheck = failures.length;

  if (!response.ok) failures.push(`/healthz: expected 2xx, received ${response.status}`);
  if (!response.headers.get("content-type")?.includes("application/json")) {
    failures.push("/healthz: expected an application/json content type");
  }
  if (health?.status !== "ok") failures.push("/healthz: expected a minimal status=ok response");
  if (!response.headers.get("cache-control")?.includes("no-store")) {
    failures.push("/healthz: expected Cache-Control: no-store");
  }
  for (const [header, expected] of requiredHeaders) {
    if (response.headers.get(header) !== expected) {
      failures.push(`/healthz: ${header} expected ${JSON.stringify(expected)}, received ${JSON.stringify(response.headers.get(header))}`);
    }
  }

  console.log(`${failures.length === failureCountBeforeHealthCheck ? "PASS" : "FAIL"} /healthz (${response.status})`);
} catch (error) {
  failures.push(`/healthz: ${error instanceof Error ? error.message : String(error)}`);
  console.log("FAIL /healthz (request error)");
}

const assetPaths = [...homeHtml.matchAll(/(?:href|src)=["']([^"']*\/_next\/static\/[^"']+)["']/g)]
  .map((match) => match[1].replaceAll("&amp;", "&"));
const cssAsset = assetPaths.find((assetPath) => assetPath.includes(".css"));
const jsAsset = assetPaths.find((assetPath) => /\.js(?:\?|$)/.test(assetPath));
const assets = [...new Set([cssAsset, jsAsset].filter((assetPath) => assetPath !== undefined))];

if (assets.length === 0) {
  failures.push("/: no Next.js CSS or JavaScript static asset was found in the rendered HTML");
}

for (const assetPath of assets) {
  try {
    const response = await fetch(new URL(assetPath, baseUrl), {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000)
    });
    await response.arrayBuffer();
    if (!response.ok) {
      failures.push(`${assetPath}: expected 2xx, received ${response.status}`);
    }
    console.log(`${response.ok ? "PASS" : "FAIL"} static asset (${response.status})`);
  } catch (error) {
    failures.push(`${assetPath}: ${error instanceof Error ? error.message : String(error)}`);
    console.log("FAIL static asset (request error)");
  }
}

if (failures.length > 0) {
  console.error(`\nStandalone web smoke failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`\nStandalone web smoke passed: ${routes.length} routes, ${assets.length} static assets, ${requiredHeaders.size} security headers per route.`);
}
