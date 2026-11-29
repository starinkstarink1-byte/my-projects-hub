import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/gi)];
assert.equal(scripts.length, 1, "Expected exactly one inline application script");
new Script(scripts[0][1], { filename: "jarvis-inline.js" });

for (const id of [
  "voiceBtn", "demoBtn", "stopBtn", "chatForm", "chatlog",
  "taskForm", "tasks", "clearData", "micStatus", "presence"
]) {
  assert.match(html, new RegExp('id="' + id + '"'), "Missing required UI element: " + id);
}

assert.match(html, /localStorage/, "Expected browser-local persistence");
assert.match(html, /SpeechRecognition|webkitSpeechRecognition/, "Expected optional speech recognition");
assert.match(html, /speechSynthesis/, "Expected speech synthesis");
assert.match(html, /prefers-reduced-motion/, "Expected reduced-motion support");
console.log("JARVIS prototype checks passed.");
