# Cape full rig v3 — PARTIAL (boss 2026-12-19 21:46 CST, v2 rejected)

Shortfalls first: proof is 96f rendered step-2 at 12fps (4s, Cycles CPU — Workbench/EGL broken after VM restart); cape dynamics are verlet bone-grid cloth (88 particles), not Blender Cloth modifier — Blender cloth exploded/teared own-eyes on this dense double-layer cape at full-res and proxy (f5/f21 spikes); spine-bend segment uses idle pose (arms raised in source idle frame); repo landing/Purple Lot re-render still owed (parent route). No spend/taps/push by this lane.

## Legs reverted to approved walk exact
Cause of v2 noodle legs: FootIK influence + foot-flat rotation applied after IK, plus keyframing while proof action evaluated over manual poses.
Fix: built from full-rig-v1, FootIK influence 0, no leg/foot edits at all. Walk = `walk_default_APPROVED_boss20261219` exact, bend segment legs = `idle_default_APPROVED_boss20261219` exact.
Gate: leg bone world positions proof vs approved source, all 96 frames, max diff 2.27e-07. Own-eyes walk f9/f29 legs straight/normal, no squiggle.

## Cape cloth physics always
Verlet dynamics on 88-bone cape grid (11x8): pin top row to shoulders, gravity + inertia (damping 0.985), grid distance constraints (rest lengths from animated drape), 4 substeps x 6 iterations, 12 body capsule colliders (spine/hips/head/thighs/shins/arms/forearms) push-out, self-collision particle min-distance 0.045, floor clamp. Simulated positions keyframed onto cape bones; render cape skin follows.
Gate: hem centre moves every frame (max 0.242, walk ~0.036/frame), own-eyes f9/f29 walk + f63/f73 spine bend cape drapes/flows, no stiff board, no leg clip visible.

## Files
cape-full-rig-v3-proof.mp4 (540x674, 12fps, 4.00s, sha256 710c926a…5a0c, full-decode OK), cape-full-rig-v3.blend, make_proof_v3.py, proof-metrics.json, frames/.
