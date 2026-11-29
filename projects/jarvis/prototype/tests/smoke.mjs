import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("<script>");
const end = html.indexOf("</script>", start + 8);
assert.notEqual(start, -1, "Expected an inline application script");
assert.notEqual(end, -1, "Expected the inline application script to close");
assert.equal(html.indexOf("<script>", start + 1), -1, "Expected exactly one inline application script");
new Script(html.slice(start + 8, end), { filename: "jarvis-inline.js" });

for (const id of [
  "voiceBtn", "demoBtn", "stopBtn", "chatForm", "chatlog",
  "taskForm", "tasks", "clearData", "micStatus", "presence", "apiTokenBtn"
]) {
  assert.match(html, new RegExp('id="' + id + '"'), "Missing required UI element: " + id);
}

assert.match(html, /localStorage/, "Expected browser-local persistence");
assert.match(html, /SpeechRecognition|webkitSpeechRecognition/, "Expected optional speech recognition");
assert.match(html, /speechSynthesis/, "Expected speech synthesis");
assert.match(html, /prefers-reduced-motion/, "Expected reduced-motion support");
assert.match(html, /fetch\(['"]\/api\/health['"]/, "Expected server health detection");
assert.match(html, /fetch\(['"]\/api\/chat['"]/, "Expected server-side model chat integration");
assert.match(html, /sessionStorage/, "Expected session-scoped access token storage");
console.log("JARVIS prototype checks passed.");
