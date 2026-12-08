# Supplementary materials

Evidence for our CSE 216 (Fall 2026, UC San Diego) final paper, *Showing What an AI Agent Will Change: File-Change Previews for Agent Approval Prompts*. The paper itself is submitted separately and is not in this repository.

| Item | Where |
|---|---|
| Demo video (3 min): the web prototype, then a real Claude Code session with the file-review plugin. The only edits are title cards, captions and three pauses that hold a preview on screen. | Watch online: https://ty1erz.github.io/cse216-agent-file-review/video/ (file: [`demo-video.mp4`](demo-video.mp4)) |
| Web prototype (live) | https://ty1erz.github.io/cse216-agent-file-review/ and [`prototype/`](../prototype) |
| file-review plugin: hook, dry run, simulation | [`integrations/`](../integrations) |
| Automated tests (77) | [`tests/`](../tests); run `node --test` |
| Requests given to Claude Code (64) | [`tests/stress/prompts.txt`](../tests/stress/prompts.txt), [`prompts-edge.txt`](../tests/stress/prompts-edge.txt) |
| Logs of every command Claude Code issued (217) | [`tests/stress/runs/2026-12-05/`](../tests/stress/runs/2026-12-05) |
| Replay of each command through the dry run and the simulator | [`tests/stress/analyze_runs.js`](../tests/stress/analyze_runs.js) → [`tests/stress/results/`](../tests/stress/results) (`stress.*`, `edge.*`) |
| Numbers reported in the paper (coverage, agreement, latency, test count) | [`tests/stress/summarize.js`](../tests/stress/summarize.js) → [`tests/stress/results/summary.json`](../tests/stress/results/summary.json) |
| Demonstration on the eight prototype scenarios | [`tests/stress/demo_scenarios.js`](../tests/stress/demo_scenarios.js) → [`tests/stress/results/scenarios.txt`](../tests/stress/results/scenarios.txt) |
| Earlier model tests through UCSD TritonAI | [`tests/stress/plans.json`](../tests/stress/plans.json), [`plans-glm53.json`](../tests/stress/plans-glm53.json), [`generate_plans.py`](../tests/stress/generate_plans.py), [`replay.js`](../tests/stress/replay.js) |
| Choice of reviewed commands (NL2Bash and agent command counts) | [`research/`](../research) |
| Survey design and collector | [`docs/experiment-design.md`](../docs/experiment-design.md), [`survey/`](../survey) |
| Online survey responses and trial-level data (de-identified) | [`survey-results.xlsx`](survey-results.xlsx) |
| Formative session: facilitator's notes (in Chinese; no names recorded) | [`session-notes.pdf`](session-notes.pdf) |
| AI chat logs (PDF), matching the paper's AI Use Statement | [`ai-logs/`](ai-logs) |
| Earlier iterations of the system | Merged pull requests and commit history |

## Reproducing the numbers

Requires macOS (for the sandboxed dry run) and Node.js 20 or later:

```bash
node --test
node tests/stress/analyze_runs.js tests/stress/runs/2026-12-05/stress tests/stress/results/stress
node tests/stress/analyze_runs.js tests/stress/runs/2026-12-05/edge tests/stress/results/edge
node tests/stress/demo_scenarios.js > tests/stress/results/scenarios.txt
node tests/stress/summarize.js
```

## AI chat logs

| File | Session |
|---|---|
| `01-proposal-and-milestone1.pdf` | Proposal review, web prototype, Milestone 1 |
| `02-milestone1-revision-a.pdf`, `03-milestone1-revision-b.pdf` | Milestone 1 revision |
| `04-plugin-first-attempt.pdf` | First plugin attempt |
| `05-plugin-dry-run-and-paper.pdf` | Plugin, dry run, evaluation, paper drafting and these materials |

Each PDF has the user messages, Claude's replies and one-line summaries of tool calls; tool output is omitted and email addresses are removed.
