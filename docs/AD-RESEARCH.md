# AD RESEARCH — Building Better Ads in the Production Pipeline

*Owner directive 2026-10-10: research the most popular ads of the last 20 years and make our ads/commercials better. This doc is the PRODUCTION-STAGE application — how the tooling and pipeline implement the ad research.*

## What the research says (compressed)
The last 20 years of effective advertising converge on a few production principles:
- **Old Spice (2010):** absurdity + deadpan + single-take craft. Sales doubled.
- **Dollar Shave Club (2012):** founder on camera, $4,500, value prop in 10s, *"if it wasn't 100% essential, it was gone."*
- **Geico / Snickers:** fixed format, rotating content — consistency is the brand.
- **Adult Swim bumps:** one card, one sentence, deadpan; calm anchor inside chaos.
- **TikTok grammar:** Hook (0–3s) → Body → CTA; swap the hook when creative fatigues.
- **Apple/Nike:** restraint and myth — confidence reads as quality.

## Pipeline implications

### 1. Template everything, rotate the content
The Geico/Snickers lesson is a pipeline architecture: the commercial script is a FIXED template (timing, beats, layout) with ROTATING content (taglines, CTAs, fonts). This is already the model in font-wizard (`pipeline/make_commercial.py` + `commercial_rotation.json`). Apply the same pattern here:
- God Molecule promo template: straight setup (3s) → wrong turn (beat 3) → impossible image hold → ritual end.
- Network bumper template: card in → one sentence → card out (5–8s), music bed.

### 2. The 3-second hook is a render requirement
TikTok grammar means the first 90 frames must contain the entire promise. For generated/animated ads:
- No fade-ins, no establishing shots, no logos-first. Render the hook frame FIRST in the pipeline and review it before rendering the rest.
- Add a pipeline QC gate: extract frame 45 and frame 90 — if the promise isn't visible, the ad fails before it ships.

### 3. Controlled chaos needs a calm anchor (render rule)
The DSC warehouse / AS black card principle: the wilder the background, the plainer the foreground type must be. In the render pipeline:
- Effect intensity and type legibility are inversely coupled — when wave distortion / particles / glitch exceed threshold, type switches to the plain anchor font automatically.
- Owner's layout law (2026-10-10): hero title BIG inside safety bounds; margins only for rotating sell lines.

### 4. Karaoke captions as default
Word-timed captions are the current visual language of short-form. The pipeline should burn word-level captions onto promos by default (see the tiktok-video-skills reference: caption-animation), with safe-area placement for 9:16.

### 5. Anti-fatigue rotation
TikTok's rule: when creative fatigues, keep body + CTA, swap the hook. Pipeline support:
- Store hooks, bodies, CTAs as separate renderable modules, not baked timelines — so a new hook can be re-rendered without rebuilding the ad.
- Version every ad's modules in the repo; the rotation file picks the next combination.

### 6. Weirdness QA (God Molecule specific)
Absurdity must be committed and precise, not sloppy:
- Surreal beats get the same defect gates as character renders: intentional distortion vs. broken geometry must be distinguishable in review.
- "Half-weird reads as a mistake" — every glitch/portal/reality-break effect ships with an intent note in the commit message.

## Techniques to steal — pipeline checklist
- [ ] Every ad type has a fixed template with rotating content modules (never bake the whole timeline).
- [ ] Hook-frame QC gate: frames 45/90 reviewed before full render.
- [ ] Effect-intensity ↔ type-legibility coupling: wild background = plain anchor type.
- [ ] Hero title big inside safety bounds; margins only for rotating sell lines (owner layout law).
- [ ] Word-timed karaoke captions burned by default, 9:16 safe-area placed.
- [ ] Hooks/bodies/CTAs stored as separate modules for anti-fatigue swapping.
- [ ] Vertical (9:16) and horizontal (16:9) renders from the same modules — no separate builds.
- [ ] Surreal effects ship with intent notes; intentional weirdness distinguishable from defects in review.
- [ ] Every ad ends with a measurable CTA or a deliberate vibe-out — never a dead end by accident.
