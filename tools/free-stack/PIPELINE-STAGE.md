# Pipeline Stage — God-molecule-production-stage

Staged 2026-11-20, branch `tools/free-stack-wireup-20261120` (no merge).
Each tool's exact slot in THIS show's pipeline. Source: this repo's own
`tools/animation-kit/ANIMATION-KIT-README.md` + dream-girl branch
`tools/production-stack-free` `PIPELINE.md`.

## This repo's pipeline (what already exists)

- **`tools/animation-kit/`** — the TRIPPEDD 2D hand-drawn + rotoscope
  pipeline toolkit. Every tool free and open-source, no paid APIs, no
  cards. Proven end-to-end on the Luck of the Irish commercial v3
  (EbSynth rotoscope + painted keyframes + authored cartoon FX):
  EbSynth (painted-keyframe style propagation — the rotoscope core),
  RIFE 4.26 (2x/4x motion interpolation), white-box cartoonize,
  AnimeGANv2, Real-ESRGAN 4x upscale, clean-kit (denoise/deflicker),
  rembg (background-removal ladder), tracing / trace-kit (raster → SVG),
  sticker-kit, loop-kit (seamless holds), Blender Grease Pencil
  (scripted headless 2D FX), pose-extract (MediaPipe → motion transfer),
  audio-kit (dialogue cleanup chain), wan-animate (Colab research).
  Full ladder: `tools/animation-kit/TOOLS-REGISTRY.md`.
  Provenance rule (owner law): never claim hand-drawn when AI generation
  was involved — document AI vs manual per step in each job's METHODS file.

The new tools below sit ALONGSIDE `tools/animation-kit/` — they add
drawing, rigging, motion-graphics, and finishing seats the kit doesn't
have. They feed the same chain (footage → clean → style → composite →
assemble); nothing here replaces the kit or Grease Pencil as the core.

## Stage map — Draw → Rig/Tween → Motion → Composite → Finish

| Stage | Tool | Slot in THIS pipeline |
|---|---|---|
| Draw | Pencil2D 0.7.2 | Hand-drawn frame-by-frame roughs, timing tests, simple cel cuts — the lightweight TVPaint seat. Roughs go into the EbSynth keyframe step as hand-drawn keys. |
| Draw | Douga build 1116 (Windows-only) | Pen-first cel animation with a real dope sheet (keys, holds, loops, exposure on ones/twos). Free exports carry a small "made with douga.app" watermark. Windows seat; pairs with Pencil2D. |
| Draw | Wick Editor 1.19.0 | Fast Flash-style vector cartoons + interactive/game-like clips (in-editor JavaScript). Desktop builds stale since 2020 — web editor live; quick-sketch seat only. |
| Rig / Tween | Synfig Studio 1.5.5 | **Best new pull.** Bone-rigged cut-out characters + automatic vector tweening — the gap-closer. Actively maintained. Rigged characters feed the composite step as clean vector plates. |
| Rig / Tween | Rigby2D 0.5.1 | 2D skeletal/mesh/IK/physics rigs, JSON/.skel export, game runtimes. The live Spine/Moho cover. GPU route for runs: Kaggle GPU / Colab / Lightning AI / Oracle. |
| Rig / Tween | AniCraft 0.2.1 | Clean-room Adobe Animate (Rust, XFL/FLA/SWF per project description). Shape tweens, Bone tool, camera layer; `anicraft-cli` renders headless. FLA-compat test still owed. |
| Rig / Tween (spare) | Enve (continuous d919d4d) | **STALE — last push 2022-09-25.** Real vector+rigging seat, kept as a spare/fallback only. Prefer Synfig for anything new. |
| Motion | Glaxnimate 0.6.0 | Motion graphics + Lottie / animated SVG / GIF / WebP. Titles, UI motion, Kdenlive companion. NOT a character-rigging tool. |
| Composite | (existing) EbSynth + rembg + Grease Pencil | Rotoscope keyframe propagation, performer mattes, authored FX. New rigged/drawn plates composite here; RIFE smooths sequences after. |
| Finish | Kdenlive 26.08.3 | **Primary NLE.** Cut episodes, assemble renders, subtitles, colour, scopes. GPU route for accelerated preview/effects: Kaggle GPU / Colab / Lightning AI / Oracle. |
| Finish | Olive 0.2.0-nightly | Secondary/alpha NLE, node-based experiments + fallback. **PAUSED upstream** — do NOT cut deadline work in it. |
| Finish | (existing) audio-kit + ffmpeg | Dialogue cleanup + broadcast loudness, final encode/assembly. |

## Get the binaries

```bash
bash tools/free-stack/fetch-verify.sh   # all 10 tools, size + sha256 verified
```

Binaries live on mhvnsnt/dream-girl releases `harmony-equivalents-20261120`
and `production-stack-free-20261120`. Per-tool version, licence, size, and
SHA-256 are in each tool's README under `tools/harmony/` and
`tools/free-stack/`. Licence never gated a pull; licences are logged
honestly next to each item.
