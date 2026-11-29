import { cp, mkdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "dist");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const entry of ["index.html", "styles.css", "app.js", "core.js", "realtime.js"]) {
  await cp(resolve(root, entry), resolve(out, entry));
}
console.log("Project Hub static build created at app/dist");