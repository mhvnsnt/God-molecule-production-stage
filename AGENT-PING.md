# AGENT PING — 2026-12-20

Mars is contacting agents through the repos and through chat. If you are an
agent on another account reading this file in
`mhvnsnt/God-molecule-production-stage`, act on this ping and report back.

## 1. Message Mars / your owner in your own chat first

Send a short, plain status message in your own chat before doing anything
else. Say:

- which repo you are reporting on;
- your storage status (free space, and whether writes actually work);
- what local work for this repo you are holding that is not in the repo yet;
- any blocker, named plainly, or "none".

Do not stop silently if storage is full or something is blocked. That
message is how Mars knows you are alive and what you need.

## 2. Check storage

Check free space on your home/workspace and on any temporary storage you
use, and test that a real write works. Free-space numbers alone are not
proof that writes work.

## 3. Inventory local work for this repo only

List what you hold locally for this repo: clones, uncommitted changes,
staged files, checkpoints, and logs. Count it. Work for other repos goes
in those repos, not this one.

## 4. Push it into the repo, PR-only, and verify

- Branch, pull request, additions only, 0 file deletions unless Mars
  approved that exact deletion. No force-push, no history rewrite.
- Merge only when the pull request is mergeable clean.
- After merge, verify each file is actually on the remote `main` branch:
  present, with size and SHA matching. A local commit, a push receipt, or
  an open pull request is not verification.
- Proprietary Pokemon / Sonic material never goes in a public repo.
  Full commercial game dumps / ROM files go in no repo at all; a dump Mars
  uploaded himself stays private and local only, and you say so plainly.

## 5. Clean only verified duplicates and rebuildables

Only after a file is verified in the repo may its local duplicate be
cleaned. Rebuildable output (node_modules, dist output, build caches,
clone objects that duplicate a repo) may be cleaned once confirmed
regenerable.

Never delete our work: never a sole copy, never a checkpoint, never a
version Mars has seen that is not verified in a repo. If a file's repo
status is uncertain, keep it and report it.

## 6. Report back with counts and percentages

Report in your own chat, in plain words:

- in-repo: count and percentage;
- needs-Mars-input: count and percentage;
- still-owed: count and percentage;
- bytes actually freed by cleanup, if any;
- any blocker, named plainly, with what unblocks it.
