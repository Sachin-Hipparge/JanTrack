// Enable environment proxies on Node versions that support them.
import * as http from "node:http";
http.setGlobalProxyFromEnv?.();
try {
  const { collect } = await import("./collector.mjs");
  await collect();
} catch (error) {
  console.error("Collector error on", process.version, error.cause ?? error);
  if (error.message.includes("node:sqlite")) {
    console.error("Install the latest Node 24 release for built-in SQLite.");
  }
  process.exitCode = 1;
}
