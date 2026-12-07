#!/usr/bin/env node
// Writes tests/stress/results/summary.json, the evaluation numbers reported in
// the paper, from tests/stress/results/{stress,edge}.{json,csv}.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const R = path.join(__dirname, "results");
const ROOT = path.join(__dirname, "..", "..");
const load = (n) => JSON.parse(fs.readFileSync(path.join(R, `${n}.json`), "utf8"));
const s = load("stress"), e = load("edge");
const ms = [];
for (const n of ["stress", "edge"]) {
  const [head, ...lines] = fs.readFileSync(path.join(R, `${n}.csv`), "utf8").trim().split("\n");
  const cols = head.split(",");
  for (const line of lines) {
    const cells = line.match(/"((?:[^"]|"")*)"/g).map((c) => c.slice(1, -1).replace(/""/g, '"'));
    const row = Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
    if (row.dry_run === "preview") ms.push(Number(row.dry_run_ms));
  }
}
ms.sort((a, b) => a - b);
const at = (p) => ms[Math.min(ms.length - 1, Math.floor(p * ms.length))];
const round = (x) => Math.round(x);
// Number of tests as node --test reports it.
const run = require("node:child_process").spawnSync(process.execPath, ["--test", ...fs.readdirSync(path.join(ROOT, "tests"))
  .filter((f) => f.endsWith(".test.js")).map((f) => path.join("tests", f))], { cwd: ROOT, encoding: "utf8" });
const tests = Number((run.stdout.match(/^ℹ tests (\d+)/m) || [])[1]);
const v = {
  MainRequests: s.requests, MainCommands: s.logged_commands, MainReviewed: s.reviewed_commands, MainSim: s.simulator_full_previews, MainDry: s.dry_run_previews,
  EdgeRequests: e.requests, EdgeCommands: e.logged_commands, EdgeReviewed: e.reviewed_commands, EdgeSim: e.simulator_full_previews, EdgeDry: e.dry_run_previews,
  AllRequests: s.requests + e.requests, AllCommands: s.logged_commands + e.logged_commands, AllReviewed: s.reviewed_commands + e.reviewed_commands,
  AllSim: s.simulator_full_previews + e.simulator_full_previews, AllDry: s.dry_run_previews + e.dry_run_previews,
  SimMissed: (s.reviewed_commands + e.reviewed_commands) - (s.simulator_full_previews + e.simulator_full_previews),
  BothPreviewed: s.both_previewed + e.both_previewed, Agree: s.effects_agree + e.effects_agree,
  MainExploration: s.logged_commands - s.reviewed_commands,
  Tests: tests, MedianMs: round(at(0.5)), PNinetyMs: round(at(0.9)), MaxMs: round(ms[ms.length - 1]),
};
const out = JSON.stringify(v, null, 2) + "\n";
fs.writeFileSync(path.join(R, "summary.json"), out);
console.log(out);
