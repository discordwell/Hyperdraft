# art-pipeline research notes

Started 2026-12-02. Topic: art generation + animation for YARD noir game.

## Plan
1. OpenAI image model docs (transparent bg, reference images, sizes, input fidelity)
2. Style consistency techniques (master ref, model sheets, palette lock, templates)
3. Background removal / post-processing (rembg, BiRefNet, chroma key, slicing)
4. ClawedCommand local pipeline (primary source on disk)
5. StS / Monster Train / Griftlands / Darkest Dungeon animation
6. Juice literature
7. Web stacks: PixiJS, Phaser, Motion/GSAP, Rive, Spine, DragonBones (versions + licenses)
8. Noir + occult visual references
9. Write brief

## Progress log

### ClawedCommand pipeline (local primary source, ~/Projects/clawed-command/tools/asset_pipeline)
- Layered prompt: base_style.txt -> faction overlay -> category template -> asset params (commit 5721e7e, 2026-03-04). Replaced single-reference-image approach. Fictional "Whisker Studio" anchor name. Per-faction 5-color palettes. style version tracking v1/v2.
- base_style: bold 2-3px outlines, flat fills 2-3 value steps/hue, top-left lighting, subject fills 70-85% canvas, readable at 64px.
- unit_sheet template: single horizontal row, N frames, fixed frame WxH, "no drifting", each frame within cell.
- regrid_sheet.py: "ChatGPT generates 4 sprites at arbitrary positions" -> connected-component blobs (alpha>10, min_area 200) recentered into 128x128 cells.
- verify_grid.py: dims multiple of tile; no bleed across boundaries; consistent positioning.
- image_utils QC: file <5000B reject; opaque px <1% = empty; >95% opaque = missing bg; Laplacian variance <500 = blurry. rembg if alpha.min()>200.
- d0fe1bb: QC bug - sharpness measured on raw 1024 rembg output failed; after crop+resize to 128 passed. Move QC after resize. 74 assets pass after.
- qc_check: coverage <5% empty, <15% sparse, >95% full; palette adherence (deltaE tolerance 20) <0.3 fail.
- normalize_palette: CIE76 delta-E in Lab, remap within tolerance 15.
- 4cf7d4e: regenerated all 120 walk/attack sheets using idle sprite as visual reference for consistency.
- 43cabf3: 23 idle sprites were "washed-out blobs, wrong species, or pixel-art style mismatches".
- e615c8e: 13/20 sheets regenerated OK; 7 restored from git due to "checkerboard artifacts, dark subjects". 
- 3959f30: Gemini ~30s per image via browser.

### OpenAI image models (developers.openai.com/api/docs/guides/image-generation, fetched 2026-12-02)
- Current API models: gpt-image-2.5-sunburst (editing precision), gpt-image-2.5-flare (fast); GPT-Image-2.6 Sunburst/Flare also listed. gpt-image-2 separate (launched 2026-04-21 per danielvaughan blog).
- Sizes: custom WxH multiples of 16, ratio 1:3..3:1, edge <=3840, 655,360..8,294,400 px. 2.5 above 2560x1440 experimental.
- background transparent with png/webp. Quality low..max (2.5/2.6). complexity low/med/high (default high) - "Higher complexity can increase latency and introduce unwanted changes".
- GIF output: frame_count 2-16 (default 9), frame_duration_ms 20-2000 (default 200); reference stills via edit endpoint.
- SVG output: generations only, n=1.
- Limitations verbatim: "may occasionally struggle to maintain visual consistency for recurring characters or brand elements across multiple generations"; "difficulty placing elements precisely in structured or layout-sensitive compositions"; "Complex prompts may take up to 2 minutes".
- Masks: "entirely prompt-based"/guidance. Markup edits: transparent annotation PNG same size as first image.
- Cost: 2.5: $30/M image output tokens, $8/M image input. gpt-image-2 1024x1024 historical: $0.006 low / $0.053 med / $0.211 high.
- Transparency: community thread 1402707 (2026-10-01): gpt-image-2 returns 'Transparent background is not supported for this model.' Preview discontinued; 2.5 family has "more robust transparency support" (forum user _j, not labeled staff). APIYI says shutdown 2026-09-30 (third party).
### openai/skills imagegen SKILL (github openai/skills skills/.system/imagegen) — Codex built-in tool
- Built-in image_gen is default; quality, input_fidelity, masks, background, output_format are fallback-CLI-only, "Do not assume they are built-in image_gen tool arguments." -> built-in path has no transparency switch.
- Built-in edits only on images visible in context; local files loaded via view_image first. One image_gen call per asset.
- Prompt schema: Use case / Asset type / Input images (by index + role) / Scene / Subject / Style / Composition / Lighting / Palette / Constraints / Avoid. Edits: "change only X; keep Y unchanged" repeated each iteration to reduce drift.
- Image API (fallback): up to 16 input images per edit; gpt-image-1.5 preserves first 5 input images with higher fidelity; gpt-image-1 first image gets richest detail.
### LOCAL MEASUREMENT: ~/.codex/generated_images (37 PNGs from Nov 22 + Dec 2 sessions)
- All 37 RGB, zero with alpha. Sizes: 33x 1672x941, 1x 941x1672, 1x 1254x1254, 1x 1448x1086, 1x 1024x1536. -> Plan for post-process bg removal on every sprite.

### Background removal / consistency
- ToonOut arXiv 2509.06839: BiRefNet fine-tuned on 1,228 anime images; Pixel Accuracy 95.3% -> 99.5% (own test set). Weights MIT, dataset CC-BY 4.0. Base BiRefNet weak on hair wisps, line art, transparency.
- BiRefNet HR-matting (HF ZhengPeng7/BiRefNet_HR-matting) MIT, trained at 2048x2048. RMBG-2.0 is CC-BY-NC-4.0 (avoid).
- Unity AI sprite generator blog 2026-04-28 (beta): spritesheet = 4x4 = 16 frames sampled from 5-second video; Remove BG tab; Style Reference; Custom Seed; calls outputs "placeholder assets".
- dev.to Alan West (Apr 28): generators treat "sprite sheet" as aesthetic not structure -> generate frames individually, composite into grid; near-white threshold >240 "handles 80% of cases"; corner flood-fill tolerance 30.
- Chroma key (forum/blogs, secondary): magenta #FF00FF key; flood-fill from corners then tight fuzz; diffusion "pure" key colors drift (blue carries green 25-70) -> measure actual key color.
- OpenAI prompting guide (cookbook image-gen-models-prompting-guide): "A drawn checkerboard is not transparency" - check decoded alpha; reusable character reference; "Repeat the appearance constraints"; assign reference image a role (palette/texture/medium); pass previous output as next edit input, one change at a time; restate constraints on drift. 2.6 Flare = speed, Sunburst = detail/layout/edit accuracy.
- Cookbook high input fidelity: gpt-image-2 has input_fidelity disabled since 2026-04-21 (always high). Forum: high fidelity resists viewpoint changes.

### Game animation references
- StS: BaseMod wiki (github.com/daviscook477/BaseMod/wiki/Custom-Character-Animations): "Spine is the toolkit Megacrit used to create their animations." StS runs animations at 30fps.
- Monster Train 2: Trainworks-Reloaded wiki: Spine runtime 4.2 (MT1 = Spine 3.6). Example states idle, hit_react, attack. Spine Pro $379; $69 Essential lacks meshes. DragonBones only exports up to Spine 3.x.
- Darkest Dungeon: Bourassa, Game Developer 2016-02-08 (Road to IGF): art drawn in Photoshop, "animated in ... Spine by Esoteric Software"; "Dark pooling blacks, gritty, loose coloring, and a flat overall style"; influences Mignola, Davis, Bachalo, Kalvachev. 80.lv 2015-06-09: full side-view "meant fewer assets"; custom C++ engine.
- Griftlands/Klei: GDC 2017 "Doing 2D game animation the Klei way" (Agala, Bouthillier, gamedeveloper.com 2017-06-02): Flash build process, symbol-based animation, costume + color swapping, animation re-use. Klei dev (forum, secondhand via search): Griftlands custom engine descended from Don't Starve; transitions are play/queue animation calls, no state graphs. Forum 403'd - unverified directly.
- DD pose-snap camera zoom technique: NOT FOUND in primary source.

### Juice
- Jonasson & Purho, "Juice It or Lose It", GDC Europe 2012 Indie Games Summit (gdcvault.com/play/1016487). Counterpoint: Folmer Kelly "Don't Juice It or Lose It" GDC Europe 2014 (polish may cost immersion).
- Nijman "Art of Screenshake" INDIGO 2013: 30 tweaks; Game Developer 2014-01-02 mentions screen shake opposite to gunfire, 33% chance enemy explodes on death. Full list not found in text.
- Hicks, Dickinson, Holopainen, Gerling "Good Game Feel" DiGRA 2018: survey of 17 developers, affinity diagram, applied to Candy Crush Saga + Downwell (dl.digra.org/index.php/dl/article/view/936).
- arXiv 2208.06155 "What Features Influence Impact Feel?": 19-feature framework; top-8 vs last-8 Steam action games; hit stop, sound coherence, camera control most influential; "lack of dedicated design on one of these three features may ruin players' impact feel".
- SSBWiki Hitlag: Ultimate floor((d*0.65+6)*...) frames; cap 30 frames; attacker freezes, victim freezes first flinch frame while shaking. Sakurai Famitsu col. 490 (fan translation): more damage -> longer hitstop, cap exists.
- Disney 12 principles: Thomas & Johnston, The Illusion of Life (1981).

### Web stacks (npm registry + gh api, queried 2026-12-02)
- pixi.js 8.23.0 (2026-11-11) MIT; @pixi/react 9.0.0 (2026-11-25) MIT. PixiJS blog: ParticleContainer 1,000,000 particles @60fps vs 200,000 sprites in Container on M3 MBP (vendor benchmark); >3x v7.
- phaser 4.2.1 (2026-07-09) MIT.
- motion 14.14.0 (2026-11-13) MIT. animejs 5.0.0 (2026-12-01) MIT.
- gsap 3.15.1 (2026-11-04) "Standard no charge license": commercial OK, all plugins incl. SplitText/MorphSVG; prohibited = no-code visual animation builders competing with Webflow; "AI-generated code is not a Prohibited Use".
- @rive-app/canvas & webgl2 2.57.0 (2026-12-02) MIT runtimes. Rive pricing: Free exports play splash screen; Cadet $9/seat/mo removes it; runtime MIT no royalties. Rive CLI + RML (XML text of Rive object model) = "technical preview", agent-oriented; local builds free; publish signs .riv; "web runtimes refuse unsigned scripts". RML doc example shows Artboard, StateMachine, KeyedObject; bones/meshes/images in RML not confirmed in docs I read.
- Spine: @esotericsoftware/spine-pixi-v8 4.3.13 (2026-07-24), proprietary license. Essential $69 (meshes/IK not included), Professional $379, Enterprise $2,499 + $379/user; businesses >$500k revenue need Enterprise. Runtimes license: "each user of the Products obtains their own Spine Editor license" unless licensee complies; "Products made available to others do not substitute for the Spine Editor".
- DragonBones: DragonBonesJS last commit 2025-05-24; npm dragonbones.js 5.7.4 (2021-04-16), pixi-dragonbones 5.7.0-1 (2019). Effectively unmaintained. Exports only to Spine 3.x (per MT2 wiki).

### Visual references (Wikipedia unless noted)
- Cooke Parker (Wikipedia "Richard Stark's Parker"): watercolor + brush finish; "visual shorthand"; scenes dark and reserved; influences Noel Sickles Reader's Digest illus., UPA + Hanna-Barbera animation, Clowes Ice Haven. The Hunter Jul 2009 ... Slayground Dec 2013. The Hunter = black/white + blue tones (reviews, secondary). per-book color unconfirmed.
- Sin City: first story Apr 1991; "Black and white are the sole colors most of the time, with exception of red, yellow, blue, and pink"; spot color highlights characters.
- Mignola: Alan Moore "German expressionism meets Jack Kirby"; Hellboy Seed of Destruction 1994. DD Bourassa cites Mignola (Game Developer 2016).
- BTAS (1992): "Dark Deco" = Art Deco 1940s NY + noir; Radomski: backgrounds "light colors on black paper"; palette from 1940s Superman cartoons + Caligari, Metropolis, Citizen Kane.
- Fleischer Superman: 17 shorts 1941-43; first $50,000, others $30,000; rotoscoping; influenced BTAS.
- Weird Tales: first issue Mar 1923; Brundage sole cover artist Jun 1933-Aug/Sep 1936, $90 fee; Finlay covers from Dec 1935; Call of Cthulhu Feb 1928.
- Lotte Reiniger: Prince Achmed 1926 oldest surviving animated feature; silhouette puppets 20-50 pieces joined with lead wire; first multiplane camera 1923-26.

### StS decompiled code (github Li-Binghui/MySlayTheSpire, AbstractCreature.java + Ironclad.java)
- enum CreatureAnimation {FAST_SHAKE, SHAKE, ATTACK_FAST, ATTACK_SLOW, STAGGER, HOP, JUMP} = code tweens on animX/animY.
- ATTACK_FAST: 0.4 s timer, lunge 90*scale px toward target (exp5In out, fade back). ATTACK_SLOW 1.0 s (exp10In). STAGGER 0.3 s, 20*scale px. HOP/JUMP 0.7 s. SHAKE threshold 8*scale px at 150*scale px/s.
- Ironclad Spine: only "Idle" (loop, timeScale 0.6) and "Hit" (then queue Idle, mix Hit->Idle 0.1 s). Attack = code lunge, no authored attack anim.
- Darkest Dungeon file structure (community port guide github rain12312a/Darkest-Dungeon-integrated-with-LLM MONSTER_IMPORT_GUIDE.md): brigand_cutthroat has one Spine skeleton per state: combat (idle), attack_lunge, attack_uppercut, defend (hit), dead = 5. Hero mod (mrglrgl/The-Paladin) adds afflicted, heroic, camp, investigate, idle, walk-ish, one per skill. -> DD = one pose-skeleton per skill, not frame animation.
- pixi-filters 6.1.5 (2025-11-29) MIT, peer pixi >=8: old-film, cross-hatch, dot, color-map (LUT), godray, shockwave, glitch, crt, simple-lightmap, outline, drop-shadow, motion-blur, zoom-blur, rgb-split.
- PixiJS v8 src/scene: mesh-plane (MeshPlane), mesh-perspective (PerspectiveMesh), mesh-simple, particle-container, text-split, sprite-nine-slice, layers.
- Phaser 4.0.0 released 2026-04-10; pixi 8.0.0 2024-03-05. spine-pixi-v8 peer pixi ^8.16.0.
- Qwen-Image-Layered arXiv 2512.15603 (Dec 2025, CVPR 2026): decomposes image into variable number of RGBA layers; Apache 2.0.

### LOCAL: Codex built-in tool schema (codex-cli 0.170.0, session log ~/.codex/sessions/2026/12/02/rollout-...16-20-37...jsonl)
- image_gen__imagegen({prompt, referenced_image_paths?, num_last_images_to_include? (<=5), transparent_background?: boolean default false}) -> {image_url, output_hint}. No size/quality/n params. Description: "Set transparent_background to true when the request calls for a transparent background, including background removal or a cutout".
- openai/skills SKILL.md says background is fallback-only -> it is OUT OF DATE vs this tool.
- All logged calls (Nov 22 x5 sessions, Dec 2 x1) used transparent_background:false -> transparent=true on own-login route UNTESTED.
- Timing: Dec 2 probe call 22:20:45.8 -> completed 22:20:59.8 (14 s). Nov 22 batch completions arrive ~20-40 s apart. 0 failures in logs.
- Dec 2 probe prompt: noir detective, flat cut-paper graphic-novel, bold black ink, palette black/cream/sodium yellow, plain solid light-gray bg. Result 1024x1536 RGB: clean flat ink; head in profile but body 3/4 (partial drift from "profile"). Background median ~ (196,195,195).
- Probe bg: border px 99.98% within 3 levels of median (196,196,195), 100% within 6; 72% of image within 8 of bg -> flood-fill key viable.
- OpenAI 4o image gen system card (cdn.openai.com/11998be9-5319-4302-bfbf-1167e093f1fb/Native_Image_Generation_System_Card.pdf, Mar 25 2025): "We added a refusal which triggers when a user attempts to generate an image in the style of a living artist." -> describe Mignola/Miller styles in words. Forum anecdote: noir graphic-novel style blocked even without name.
- Model sheet (Wikipedia): "a document used to help standardize the appearance, poses, and gestures of a character"; keeps many artists "on model".
- Eiserloh GDC 2016 "Juicing Your Cameras With Math" covers camera shake + smoothing; trauma details NOT verified.
- ClawedCommand download_and_validate crops each image to bbox and thumbnails independently -> per-pose scale would pop (inferred).

## Status: research done 2026-12-02; writing brief next.
- 2026-12-02: brief written to docs/yard/research/art-pipeline.md (~2,500 words). Done.
