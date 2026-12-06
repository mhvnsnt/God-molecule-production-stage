# HANDOFF — God-molecule-production-stage

**Last updated: 2026-11-22 (America/New_York).**
**Repo:** `mhvnsnt/God-molecule-production-stage` (PRIVATE), default branch `main`.
**Purpose of this file:** any agent that picks up work here reads this FIRST, then the linked docs. It states what we've done, where we're at, and what we're working toward — so the owner can say "go to this repo, pick up the work" and you just know. Update this file in the same PR whenever the state changes (add, don't delete).

## 1. What this repo is

Animation and Blender tooling for the God Molecule show — the production-stage tooling repo. (Do not confuse it with `God-Molecule-Show-Studio`, the public show repo — that one holds the show; this one holds the animation and Blender tooling that builds it.) Vite + TypeScript app with `src/`, `tools/`, `docs/`, and the animation reference.

## 2. Where we're at

### DONE
- **Working method statement (2026-10-27):** `WORKING-METHOD.md` landed.
- **Anti-clobber laws (2026-10-17):** in `AGENTS.md` (owner law, after the DXMMII 54k-file wipe).

### IN PROGRESS
- **MARS oral assembly (character lane, 2026-12-06).** Live, and it was NOT recorded here while it
  ran — see `docs/character/MARS_MOUTH_HANDOFF.md`. Tools, rigs and evidence are in
  `mhvnsnt/TRIPPEDD-Production-studios-`; the knowledge and the pointers are here. Gate
  (`mouth_proof.py`) stands at **7 of 8**. What remains is retopology of the mouth region — both
  cut-based attempts measured worse and are recorded as rejected with their numbers.
- **None recorded** (previously). No open PRs, no releases. Last push 2026-11-20 was the working-method sync; no new tooling work recorded since 2026-10-27.

### BLOCKED
- Nothing recorded as blocked. The repo is quiet — the live rig work (Ashes part-separation repair + TURNFIX) is tracked as PRs #34/#35 in the show repo, not here. If tooling work is needed for those PRs, it belongs here and should be linked from there.

## 3. What we're working toward

The animation and Blender tooling the God Molecule show is built with — rigs that actually turn, parts properly separated, models assembled perfectly like their source. Bar for done: the tooling proves itself on the real show models (the Ashes rig repair in the show repo is the current proof case), with his eyes on the result.

## 4. Standing rules that apply here

- **Branch → PR → merge, always.** Never push to main directly. Add-only, zero-conflict PRs, no force pushes.
- **Checkpoint-and-save law:** CHECKPOINT.md first, update after every step; the repo is the save; resume, never restart.
- **No-temp-storage law:** nothing in /tmp or any wipeable location, ever. Everything goes straight into the repo or a durable folder the second it exists.
- **Real-source-only:** every part comes from the actual source code and files, wired up fully. No hand-tooled lookalikes, no fake panels.
- **Anti-clobber / no-data-loss:** never wipe or overwrite another lane's work.
- **Pre-made parts first:** use existing parts/kits before building anything new.

## 5. Key files and paths

| What | Where |
|---|---|
| Agent rules (read first) | `AGENTS.md`, `WORKING-METHOD.md`, `ANIMATION-REFERENCE.md` |
| Docs | `docs/` |
| App / source | `src/`, `index.html`, `server.ts`, `package.json` |
| Tooling | `tools/`, `infra/` |
| **MARS character handoff** | `docs/character/MARS_MOUTH_HANDOFF.md` (bytes live in `TRIPPEDD-Production-studios-`) |
| Sister repo (show, public) | `mhvnsnt/God-Molecule-Show-Studio` — the show; rig PRs #34/#35 live there |

## 6. Open decisions needing the owner

- **What tooling gets built next:** the next tooling milestone follows the show repo's rig work — if the Ashes repair needs tooling here, that need should be stated in the show PRs, not guessed here. His call if the scope grows.
- **Show direction past the rig:** same as the show repo — his call.

## 7. How to pick up

1. Read this HANDOFF.md first, then `AGENTS.md` and `ANIMATION-REFERENCE.md`.
2. Check the show repo's rig PRs (#34, #35 in `God-Molecule-Show-Studio`) — that is where the live work is; build tooling here only when those PRs need it.
3. Resume from the stated next step — never restart, never re-derive finished work.
4. Land work branch → PR → merge, add-only. Update this HANDOFF.md in the same PR when the state changes.
