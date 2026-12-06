# Supplementary Materials

Companion to the paper *Showing What an AI Agent Will Change: File-Change
Previews for Agent Approval Prompts* (CSE 216, Fall 2026).

## 1. Code repository

<https://github.com/ty1erz/cse216-agent-file-review>

| Path | What it is |
|---|---|
| `prototype/` | Web prototype: simulated agent shell, plain and preview prompts, eight scenarios |
| `integrations/core/review.js` | Decides which commands are reviewed and builds the preview text |
| `integrations/core/sandbox.js` | Dry run in a copy-on-write clone under `sandbox-exec` |
| `integrations/claude-code/` | Claude Code plugin: PreToolUse hook, demo folder builder |
| `tests/` | Unit and integration tests (`node --test`) |
| `paper/` | LaTeX source, figures, and the script that generates every number in the paper |

Earlier iterations (web-only prototype, simulator-only plugin, wider command
range, dry run) are in the merged pull requests and the commit history.

## 2. Live demo

- Try it: <https://ty1erz.github.io/cse216-agent-file-review/#try>
- All scenarios with the answer key: <https://ty1erz.github.io/cse216-agent-file-review/#demo>

## 3. Evidence for the technical evaluation

| Path | Contents |
|---|---|
| `tests/stress/prompts.txt`, `prompts-edge.txt` | The 44 + 20 file-changing requests given to Claude Code |
| `tests/stress/runs/2026-12-05/{stress,edge}/` | Per-request logs: every Bash command the agent issued and the hook's decision (`NN.jsonl`), the session result (`NN.json`), and a run summary (`report.txt`) |
| `tests/stress/analyze_runs.js` | Replays each logged command in a fresh demo folder in both modes and compares the effects |
| `tests/stress/results/{stress,edge}.{csv,json}` | Per-command and summary output of the analysis (Table 1) |
| `tests/stress/demo_scenarios.js`, `results/scenarios.txt` | The eight study scenarios run through the plugin (Table 2) |
| `paper/make_numbers.js` → `paper/numbers.tex` | Generates every number cited in the paper from the files above |
| `research/command_selection.md`, `research/nl2bash_counts.json` | NL2Bash command counts used to pick the reviewed commands |

## 4. Reproducing the numbers

Requires macOS (APFS and `sandbox-exec`) and Node.js 20+.

```bash
node --test
```

```bash
node tests/stress/analyze_runs.js tests/stress/runs/2026-12-05/stress tests/stress/results/stress
```

```bash
node tests/stress/analyze_runs.js tests/stress/runs/2026-12-05/edge tests/stress/results/edge
```

```bash
node tests/stress/demo_scenarios.js > tests/stress/results/scenarios.txt
```

```bash
node paper/make_numbers.js && cd paper && latexmk -pdf main.tex
```

Rerunning the agent itself (needs a signed-in `claude` CLI; results vary from run to run):

```bash
node tests/stress/run_claude_code.js --prompts tests/stress/prompts.txt
```

## 5. Demo video

See `paper/demo-video-script.md` for the shot list. Link: TODO

## 6. Formative session materials

Protocol and consent form: paper appendices A and B. Facilitator notes: `paper/session-notes.pdf`.

## 7. AI chat logs

`paper/ai-logs/`: the Claude Code sessions used for this project, one PDF each
(user messages, Claude's replies, and one-line summaries of tool calls; tool
output omitted; email addresses redacted).

| File | Session |
|---|---|
| `01-proposal-and-milestone1.pdf` | Proposal review, web prototype, Milestone 1 |
| `02-milestone1-revision-a.pdf`, `03-milestone1-revision-b.pdf` | Milestone 1 revision |
| `04-plugin-first-attempt.pdf` | First plugin attempt |
| `05-plugin-dry-run-and-paper.pdf` | Plugin, dry run, evaluation, this paper |

ChatGPT or other tools used by team members outside Claude Code: TODO, add exports here.
