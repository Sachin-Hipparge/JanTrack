import express from "express";
import { spawn } from "node:child_process";
import path from "node:path";
const app = express();
app.get("/api/notices", (_, res) =>
  res.sendFile(path.resolve("public/notices.json")),
);
for (const name of ["projects", "works"])
  app.get("/api/" + name, (_, res) =>
    res.sendFile(path.resolve("public/" + name + ".json")),
  );
app.use(express.static("dist"));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`JanTrack at http://localhost:${port}`));
function refresh() {
  const job = spawn(process.execPath, ["refresh.mjs"], {
    stdio: "inherit",
  });
  job.on("exit", (code) => {
    if (code) console.error("Refresh failed. Keeping previous snapshot.");
  });
}
refresh();
setInterval(refresh, 86400000);
