# Character tooling — MARS

This directory carries the **knowledge** for MARS's character work. The **bytes** — the source GLB,
the rigs, the tools, the published evidence — live in `mhvnsnt/TRIPPEDD-Production-studios-`, which
`AGENTS.md` names as the executable production/QC/provenance authority. This repo is the
animation-and-Blender tooling lane; the two are not duplicates and neither should be rebuilt from
the other.

| what | where |
|---|---|
| **MARS oral assembly handoff** (authoritative) | [`MARS_MOUTH_HANDOFF.md`](MARS_MOUTH_HANDOFF.md) |
| source model, 61.8 MB, committed | `TRIPPEDD:assets/source_models/MARS_source.glb` |
| rigs | `TRIPPEDD:assets/rigs/MARS_FACE.blend`, `MARS_ORAL.blend` |
| the whole mouth build, one command | `TRIPPEDD:tools/character/build_mouth.sh` |
| the arbiter gate | `TRIPPEDD:tools/character/mouth_proof.py` — currently **7 of 8** |
| published pixels + manifests + sha256 | `TRIPPEDD:docs/evidence/` |
| the target frame (8 of 8, 2026-09-12) | `TRIPPEDD:docs/evidence/mouth/03_WIDE_mouth.png` |

## Why this file exists

MARS's mouth was built, measured and working, and was then lost — it lived in a local-only commit
and a gitignored `renders/` directory instead of in a pushed branch. Reconstructing it cost a day,
and this repo's own `HANDOFF.md` recorded **"IN PROGRESS: None recorded"** while that whole lane was
live. An agent picking up character work here had no way to know any of it existed.

**Read the handoff before touching his mouth, his eyes or his hair.** It records 13 approaches that
were tried and measured WORSE, each with its number, so none of them gets tried a third time.

## The four rules that cost the most to learn

1. **`blender -b` exits 0 after a Python exception.** Grep the output for a `saved`/`wrote …blend`
   line. Never trust the exit code. A rig tool once printed its entire healthy report and wrote
   nothing.
2. **Ask whether the metric can express the failure.** A median over 30,420 vertices is 0.00 before
   and after a repair that moves 2,541 of them — it refused a working fix. Gate on p90 and max.
   Four separate instruments in this project have reported PASS on a visibly broken render.
3. **Geometry correctness and appearance correctness are separate gates.** Zero positional drift,
   89 of 89 shape keys, 11 of 11 vertex groups — and the face still shattered, because normals and
   UVs were never carried. **A vertex position is not a surface.** Use Blender's DATA TRANSFER
   modifier, not a hand-rolled copy.
4. **Nothing exists until it is committed AND pushed.** Everything pushed survived the container
   reset. Nothing else did. The split was perfectly clean.
