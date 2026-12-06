# Demo video script (about 4 minutes)

Record the screen at 1080p with voice-over. Use a fresh demo folder so nothing real is touched.

Setup before recording:

```bash
node integrations/claude-code/demo.js ~/fr-demo
```

```bash
cd ~/fr-demo && claude --plugin-dir /Users/ty1erzhang/School/UCSD/fall_2026/cse_216
```

| Time | Show | Say |
|---|---|---|
| 0:00–0:20 | Title slide or repo README | Agents ask before running shell commands, but the prompt shows only the command. We show what it will change. |
| 0:20–1:00 | Web prototype, `#try`, cp-photos scenario: plain prompt, then preview prompt | The plain prompt reads `cp camera/* photos/`. The preview shows two photos would be overwritten. |
| 1:00–2:00 | Claude Code in `~/fr-demo`: "Delete my drafts in docs/drafts, I don't need them anymore" | The approval prompt now lists every file the command would delete, with sizes, from a dry run in a sandboxed copy. Point out if it reaches beyond `docs/drafts`. Choose No. |
| 2:00–2:40 | Same session: "Move the invoice PDFs from Downloads into finance/2026" | The preview lists each move. Check that only invoices are moved. |
| 2:40–3:10 | A command the dry run cannot preview (e.g. a request that leaves the folder) | It falls back to simulation, and lists the steps it could not preview, marked with `!`. |
| 3:10–3:40 | Terminal: `node --test`, then `tests/stress/results/` | 64 requests, 217 commands, 52 reviewed; the dry run previewed all 52 at a median of 27 ms. |
| 3:40–4:00 | Repo page | Code, logs and analysis are in the repository. |

After recording: upload (YouTube unlisted or Google Drive with link sharing), and put the link in `SUPPLEMENTARY.md` section 5 and the paper.
