import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("API exposes honest health and readiness states", async () => {
  const source = await read("../apps/api/src/server.ts");
  assert.match(source, /\/health/);
  assert.match(source, /\/ready/);
  assert.match(source, /databaseStatus === "connected"/);
  assert.match(source, /reply\.code\(503\)/);
});

test("worker does not pretend that scheduled jobs are implemented", async () => {
  const source = await read("../apps/worker/src/worker.ts");
  assert.match(source, /Queue execution is intentionally disabled/);
  assert.match(source, /SIGTERM/);
});

test("dashboard clearly marks the model as not connected", async () => {
  const source = await read("../apps/web/src/main.tsx");
  assert.match(source, /IA non connectée/);
  assert.match(source, /NON CONNECTÉ/);
});
