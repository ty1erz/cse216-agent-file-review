#!/usr/bin/env node
// Runs the eight survey scenario commands through the plugin on a fresh demo
// folder and prints each preview next to the scenario's answer key.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const ROOT = path.resolve(__dirname, "../..");
const { reviewCommand } = require(path.join(ROOT, "integrations/core/review.js"));
const { build } = require(path.join(ROOT, "integrations/claude-code/demo.js"));
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "prototype/scenarios.js"), "utf8"), { window });
const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "fr-scenarios-")));
for (const s of window.SCENARIOS) {
  const dir = path.join(base, s.id);
  build(dir);
  const r = reviewCommand(s.command, dir);
  console.log(`## ${s.id}  (matches request: ${s.matches})\nRequest: ${s.request}\nCommand: ${s.command}\n${r.text.replace(dir, "<demo>")}\n`);
}
fs.rmSync(base, { recursive: true, force: true });
