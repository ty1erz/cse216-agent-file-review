#!/usr/bin/env node
// Replays every Bash command logged by run_claude_code.js through the plugin,
// in a fresh demo folder per command, once with the sandboxed dry run and once
// with the simulator, and compares the two.
//
//   node tests/stress/analyze_runs.js <run-dir> <out-prefix>
//
// Writes <out-prefix>.csv (one row per reviewed command) and <out-prefix>.json
// (totals). The dry run needs macOS.

"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../..");
const { reviewCommand } = require(path.join(ROOT, "integrations/core/review.js"));
const { build } = require(path.join(ROOT, "integrations/claude-code/demo.js"));

const [runDir, outPrefix] = process.argv.slice(2);
if (!runDir || !outPrefix) { console.error("usage: analyze_runs.js <run-dir> <out-prefix>"); process.exit(1); }

// Which file changes, and how. A created file's source (known to the simulator
// for cp, not to the dry run) is a note, not a change, so it is left out; a
// move keeps its source because that file disappears.
const key = (e, root) => {
  const abs = (p) => p && path.resolve(root, p);
  const type = e.type === "create-dir" ? "mkdir" : e.type;
  const from = type === "move" || type === "move-dir" ? abs(e.from) : "";
  return `${type}|${from}|${abs(e.path)}`;
};
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

const scratch = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "fr-analyze-")));
const rows = [];
let commands = 0;
for (const file of fs.readdirSync(runDir).filter((f) => /^\d+\.jsonl$/.test(f)).sort()) {
  const id = file.slice(0, -6);
  const meta = JSON.parse(fs.readFileSync(path.join(runDir, `${id}.json`), "utf8"));
  const lines = fs.readFileSync(path.join(runDir, file), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const workRoot = path.join(runDir, "work", id);
  for (const [i, entry] of lines.entries()) {
    commands++;
    const fresh = path.join(scratch, `${id}-${i}`);
    build(fresh);
    // Point the logged folder and command at the fresh copy of the same demo folder.
    const real = fs.existsSync(workRoot) ? fs.realpathSync(workRoot) : workRoot;
    const swap = (s) => s.split(real).join(fresh).split(workRoot).join(fresh);
    const cwd = swap(entry.cwd);
    const command = swap(entry.command);
    const sim = reviewCommand(command, cwd, { env: { FILE_REVIEW_MODE: "simulate" } });
    if (sim.status === "skip") continue;
    const t = process.hrtime.bigint();
    const dry = reviewCommand(command, cwd, { env: { FILE_REVIEW_MODE: "auto" } });
    const ms = Number(process.hrtime.bigint() - t) / 1e6;
    const fallback = dry.mode === "dry-run" ? "" : (dry.text.match(/Dry run not possible \(([^)]*)\)/) || [])[1] || "";
    let agree = "";
    if (dry.mode === "dry-run" && sim.status === "preview") {
      const a = new Set(dry.effects.map((e) => key(e, dry.root)));
      const b = new Set(sim.effects.map((e) => key(e, sim.root)));
      agree = a.size === b.size && [...a].every((k) => b.has(k)) ? "yes" : "no";
    }
    rows.push({ request: id, section: meta.section, prompt: meta.prompt, command: entry.command.replace(new RegExp(real.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), "<demo>"),
      simulator: sim.status, dry_run: dry.mode === "dry-run" ? "preview" : "fallback", fallback_reason: fallback,
      dry_run_ms: ms.toFixed(1), dry_effects: dry.mode === "dry-run" ? dry.effects.length : "", sim_effects: sim.status === "preview" ? sim.effects.length : "", agree });
    fs.rmSync(fresh, { recursive: true, force: true });
  }
}
fs.rmSync(scratch, { recursive: true, force: true });

const cols = Object.keys(rows[0] || { request: 0 });
fs.writeFileSync(`${outPrefix}.csv`, [cols.join(","), ...rows.map((r) => cols.map((c) => csv(r[c])).join(","))].join("\n") + "\n");
const ms = rows.filter((r) => r.dry_run === "preview").map((r) => Number(r.dry_run_ms)).sort((a, b) => a - b);
const pct = (p) => ms.length ? ms[Math.min(ms.length - 1, Math.floor(p * ms.length))] : null;
const summary = {
  requests: fs.readdirSync(runDir).filter((f) => /^\d+\.json$/.test(f)).length,
  requests_with_reviewed_commands: new Set(rows.map((r) => r.request)).size,
  logged_commands: commands,
  reviewed_commands: rows.length,
  simulator_full_previews: rows.filter((r) => r.simulator === "preview").length,
  dry_run_previews: rows.filter((r) => r.dry_run === "preview").length,
  dry_run_fallbacks: rows.filter((r) => r.dry_run !== "preview").map((r) => r.fallback_reason),
  both_previewed: rows.filter((r) => r.agree).length,
  effects_agree: rows.filter((r) => r.agree === "yes").length,
  dry_run_ms: { median: pct(0.5), p90: pct(0.9), max: ms[ms.length - 1] ?? null },
};
fs.writeFileSync(`${outPrefix}.json`, JSON.stringify(summary, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
