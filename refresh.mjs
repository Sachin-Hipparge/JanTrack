import * as http from "node:http";
import { projects, tenders } from "./projects.mjs";
http.setGlobalProxyFromEnv?.();
const jobs = {
  projects,
  tenders,
  notices: async () => (await import("./collector.mjs")).collect(),
};
let successes = 0;
await Promise.all(
  Object.entries(jobs).map(async ([name, job]) => {
    try {
      await job();
      successes++;
    } catch (error) {
      console.error(
        name,
        "refresh failed. Keeping previous snapshot.",
        error.cause ?? error,
      );
    }
  }),
);
if (!successes) process.exitCode = 1;
