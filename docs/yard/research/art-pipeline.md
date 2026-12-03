# Art generation and animation for YARD

Researched 2026-12-02. Tags: **[S]** sourced (URL or local path inline), **[I]** inferred from sources, **[J]** my judgment. "Not found" means I looked and failed.

## Findings

### 1. The image tool YARD will call

- [S] The built-in tool in codex-cli 0.170.0 takes four arguments: `prompt`, `referenced_image_paths`, `num_last_images_to_include` (up to 5) and `transparent_background` (default false). It has no size, quality or count argument. Source: the tool declaration in `~/.codex/sessions/2026/12/02/rollout-2026-12-02T16-20-37-01a238d8-6ca3-7da2-aa1b-15539fc5d5e8.jsonl`. OpenAI's own Codex imagegen skill calls `background` a fallback-CLI-only control (https://github.com/openai/skills/blob/main/skills/.system/imagegen/references/image-api.md). That is the CLI's parameter name. The copy installed with codex-cli 0.170.0 (`~/.codex/skills/.system/imagegen/SKILL.md`) tells agents to ask the built-in tool for transparency and keep its alpha, so the skill and the tool do not conflict. The same skill ships `scripts/remove_chroma_key.py`, which turns a flat key color into alpha. G3 can start from it.
- [S] Ten codex-cli 0.170.0 sessions are logged for 2026-11-22 and 2026-12-02. The image tool was declared in all five that ran on model provider `openai` and in none of the five that ran on `subrouter`. Two of the `subrouter` sessions asked for images and reported the tool unavailable (`rollout-2026-11-22T21-12-52-…`, `rollout-2026-12-02T16-19-34-…`). [I] YARD's generator must run Codex on the `openai` provider (the ChatGPT login), not through subrouter.
- [S] The five sessions with the tool made 37 calls, all with `transparent_background: false`, and none failed. All 37 files in `~/.codex/generated_images/` are RGB without alpha. Sizes: 33 at 1672x941, one each at 941x1672, 1254x1254, 1448x1086 and 1024x1536. The 2026-12-02 probe finished 14 s after its call. Across all 37 calls a generation took 12 to 83 s, with a median of 27 s and a mean of 30 s. 29 of the 37 took 20 to 40 s. Within a session the calls ran one after another.
- [S] The 2026-12-02 probe asked for a flat cut-paper noir detective in black, cream and sodium yellow on a "plain solid light-gray background". In a 10 px border band, 99.98% of pixels sit within 3 levels of the median (196,196,195). On the 1 px edge alone the figure is 99.84%, and every edge pixel is within 6 levels. 72% of the image sits within 8 levels of the median (measured on `exec-7166f3d3-….png`). The head came back in profile as asked. The body turned three-quarter.
- [S] The API offers GPT-Image-2.6 and 2.5 in "Sunburst" ("detailed visual work") and "Flare" ("fast iteration") variants, custom sizes in multiples of 16 up to 3840 px, `background: "transparent"`, and GIF output of 2 to 16 frames (https://developers.openai.com/api/docs/guides/image-generation). The same page says the model "may occasionally struggle to maintain visual consistency for recurring characters or brand elements across multiple generations" and "may have difficulty placing elements precisely in structured or layout-sensitive compositions".
- [S] A forum post dated 2026-10-01 reports that gpt-image-2 answers transparency requests with "Transparent background is not supported for this model.", although it had worked "a few days back" (https://community.openai.com/t/is-transparent-background-support-broken-in-gpt-image-2/1402707). An announcement dated 2026-09-16 had put GPT-Image-2 transparency in preview, and a reply not marked as OpenAI staff says the 2.5 family supports it. The installed Codex skill also says CLI `gpt-image-2` does not support `background=transparent`. Not found: which model serves the ChatGPT-login route.
- [S] OpenAI's prompting guide: "A drawn checkerboard is not transparency", so check the decoded alpha. Build a reusable character reference, repeat appearance constraints on every call, give each reference image one role (palette, texture or medium), and edit one change at a time (https://developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide).
- [S] OpenAI "added a refusal which triggers when a user attempts to generate an image in the style of a living artist" ("Addendum to GPT-4o System Card: Native image generation", 2025-03-25, https://cdn.openai.com/11998be9-5319-4302-bfbf-1167e093f1fb/Native_Image_Generation_System_Card.pdf). The card frames this as a conservative choice "with this version of 4o image generation", about prompts that use the artist's name. Unverified: whether the model behind the Codex tool in 2026 still refuses.

### 2. What ClawedCommand already paid for

Source: `~/Projects/clawed-command/tools/asset_pipeline/` and its git history. ClawedCommand drove the ChatGPT web app through AppleScript (commit e615c8e), not the Codex tool, so its failure rates may not carry over.

- [S] Commit 5721e7e replaced a single reference image with four prompt layers (base style, faction overlay, category template, asset parameters), a fictional studio name as anchor, and a 5-color palette per faction.
- [S] Commit 4cf7d4e regenerated all 120 walk and attack sheets with the idle sprite as reference. Commit 43cabf3 regenerated 23 idles that were "washed-out blobs, wrong species, or pixel-art style mismatches". In commit e615c8e's wave, 13 of 20 sheets survived and 7 were restored from git for "checkerboard artifacts, dark subjects".
- [S] `regrid_sheet.py` exists because "ChatGPT generates 4 sprites at arbitrary positions". It finds the sprites as connected components and re-centers each in its cell.
- [S] QC rejects files under 5000 bytes, images under 1% or over 95% opaque, and Laplacian variance under 500. Palette remapping uses CIE76 ΔE ≤ 15. Commit d0fe1bb moved QC after the resize, because raw 1024 px output failed a sharpness check that the 128 px result passed. The later helper `download_and_validate` in `image_utils.py` (commit 3959f30) runs QC before the crop again, although its docstring says crop, resize, then QC. [I] The gate order needs a test, not a comment.
- [I] `download_and_validate` crops each image to its own bounding box before fitting it to the cell. An attack pose with an outstretched arm therefore draws the body smaller than the idle pose.

### 3. Background removal and sheets

- [S] ToonOut fine-tuned BiRefNet on 1,228 annotated anime images and raised pixel accuracy on its own test set from 95.3% to 99.5%. Weights are MIT and the dataset is CC-BY 4.0 (Hugging Face `joelseytre/toonout`). The abstract names hair and transparency as the hard cases for anime images (https://arxiv.org/abs/2509.06839). BiRefNet is MIT (https://huggingface.co/ZhengPeng7/BiRefNet). BRIA RMBG-2.0 carries an "other" license.
- [S] One practitioner reports that a near-white threshold above 240 "handles 80% of cases" and that a corner flood fill at tolerance 30 handles colored backgrounds. Because generators treat "sprite sheet" as an aesthetic, the same post says to generate frames separately and composite them yourself (https://dev.to/alanwest/how-to-stop-getting-garbage-sprite-sheets-from-ai-image-generators-3pli).
- [S] Qwen-Image-Layered splits an image into a variable number of RGBA layers (https://arxiv.org/abs/2512.15603). Its code repository is Apache 2.0 (https://github.com/QwenLM/Qwen-Image-Layered). Not found: any test of it producing rig parts.

### 4. How the reference games animate with few assets

- [S] **Slay the Spire** uses Spine at 30 fps (https://github.com/daviscook477/BaseMod/wiki/Custom-Character-Animations). In decompiled code the Ironclad plays two skeleton animations: "Idle", looped at 0.6 time scale, and "Hit", played at 0.6 time scale and mixed back to Idle over 0.1 s. Death swaps to a static `corpse.png` (https://github.com/Li-Binghui/MySlayTheSpire/blob/master/src/main/java/com/megacrit/cardcrawl/characters/Ironclad.java). The repository does not include `skeleton.json`, so whether the skeleton holds unused animations is unverified. Attacks are code tweens on the whole sprite, and every distance below is multiplied by `Settings.scale` (https://github.com/Li-Binghui/MySlayTheSpire/blob/master/src/main/java/com/megacrit/cardcrawl/core/AbstractCreature.java):
  - ATTACK_FAST runs 0.4 s. Its ease-out branch only runs while more than 0.5 s remain, so it never runs. The sprite jumps about 85 px (90 × fade(0.8)) toward the target on the first frame and eases back to rest. ATTACK_SLOW runs 1.0 s: it eases out to 90 px over 0.5 s and back over 0.5 s.
  - STAGGER starts 20 px away from the attacker and eases back over 0.3 s.
  - SHAKE oscillates within ±8 px (a 16 px band) and FAST_SHAKE within ±4 px (an 8 px band), both at 150 px/s.
  - HOP sets a 0.7 s timer but ends when the sprite lands. Its velocity drops by a fixed amount each frame, so at 60 fps it lasts about 0.58 s.
- [S] **Monster Train 2** uses Spine runtime 4.2. Its modding example has three states: idle, hit_react and attack (https://github.com/Monster-Train-2-Modding-Group/Trainworks-Reloaded/wiki/Custom-Animated-Characters).
- [S] **Darkest Dungeon** was drawn in Photoshop and "animated in … Spine". Its look is "Dark pooling blacks, gritty, loose coloring, and a flat overall style", after Mignola, Davis, Bachalo and Kalvachev (Chris Bourassa interviewed by Kris Graft, 2016-02-08, https://www.gamedeveloper.com/audio/road-to-the-igf-red-hook-studios-i-darkest-dungeon-i-). A full side view "meant fewer assets" (https://80.lv/articles/red-hook-studios-talks-about-the-creation-of-darkest-dungeon). A community port lists one skeleton per state for one enemy: combat (idle), attack_lunge, attack_uppercut, defend and dead (https://github.com/rain12312a/Darkest-Dungeon-integrated-with-LLM/blob/master/MONSTER_IMPORT_GUIDE.md). [I] Each skill is a held pose, not a long frame sequence.
- [S] **Griftlands** comes from Klei, whose Flash-based pipeline uses symbol animation with "costume and color swapping" and "animation re-use" (GDC 2017, https://gamedeveloper.com/art/video-doing-2d-game-animation-the-klei-way). [I] The talk does not name Griftlands, so its use of this pipeline is inferred. Unverified: a Klei forum post saying Griftlands has no state graphs (the forum returned 403).

### 5. Juice

- [S] The canonical talks are "Juice It or Lose It" (Jonasson and Purho, GDC Europe 2012, https://www.gdcvault.com/play/1016487/Juice-It-or-Lose) and Nijman's "Art of Screenshake" (2013), which improved a shooter with 30 small tweaks (https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games). The counterpoint is "Don't Juice It or Lose It" (Kelly, 2014): polish can cost immersion (https://gdcvault.com/play/1020861/Don-t-Juice-It-or).
- [S] A study ranked Steam action games with a model trained on player reviews, then checked the top 8 and the last 8 against a 19-feature framework. It says hit stop, sound coherence and camera control "may strongly influence" impact feel, and that lacking one "may ruin players' impact feel" (Lin et al., 2022, https://arxiv.org/abs/2208.06155). [I] Sixteen games make this a hypothesis, not a measured effect size.
- [S] Smash Ultimate's hitlag is ⌊d×0.65+6⌋ frames before multipliers, where d is damage, capped at 30. The attacker freezes on the hit frame. The victim freezes on its first flinch frame and shakes (https://www.ssbwiki.com/Hitlag). [I] At 60 fps a 10-damage hit freezes 12 frames, about 200 ms.
- [S] Anticipation, squash and stretch, and slow in and slow out come from Thomas and Johnston, 1981 (https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation).

### 6. Web stacks (npm registry and GitHub API, 2026-12-02)

| Library | Latest | License | Notes |
|---|---|---|---|
| pixi.js | 8.23.0 (2026-11-11) | MIT | ParticleContainer draws 1,000,000 particles at 60 fps against 200,000 sprites, per the vendor's benchmark (https://pixijs.com/blog/particlecontainer-v8). Ships MeshPlane and PerspectiveMesh. |
| pixi-filters | 6.1.5 | MIT | old-film, dot, cross-hatch, color-map, godray, shockwave, motion-blur |
| phaser | 4.2.1 (4.0.0 on 2026-04-10) | MIT | Full framework |
| motion | 14.14.0 | MIT | |
| gsap | 3.15.1 | Standard no-charge | Commercial use allowed, plugins included. It bars no-code builders that compete with Webflow (https://gsap.com/standard-license). |
| @rive-app/webgl2 | 2.57.0 | MIT runtime | Free-plan exports show a splash screen, and $9 per seat per month removes it (https://rive.app/pricing). The text-format CLI is a "technical preview" (https://community.rive.app/c/announcements/introducing-the-rive-cli-and-rml). |
| spine-pixi-v8 | 4.3.13 | Spine license | Essential costs $69 (list $99) and cannot save or export meshes or IK; Professional costs $379 (list $449). Both are per named user and require under $500,000 a year in revenue or funding (https://esotericsoftware.com/spine-purchase). The runtime license requires "each user of the Products" to hold an editor license "unless you have licensed the Spine Editor and comply with Section 2" of the editor license (https://esotericsoftware.com/spine-runtimes-license). Section 2 lets a licensed developer ship "without requiring each user of the Products to obtain their own Spine Editor license", provided the developer holds a valid license whenever the product or its content changes and the product does not substitute for the editor (https://esotericsoftware.com/spine-editor-license). Players need no license. |
| DragonBonesJS | last commit 2025-05-24 | MIT | npm release dates from 2021. Forum posts say the editor exports Spine data only up to version 3.3 (https://forum.defold.com/t/dragon-bones-4-9-5-supports-spine-3-3/3630); no official source found. |

### 7. Noir references that can turn occult

- [S] *Weird Tales* (from 1923) printed "The Call of Cthulhu" in 1928 (https://en.wikipedia.org/wiki/Weird_Tales).
- [S] *Sin City* (1991): "Black and white are the sole colors most of the time, with exception of red, yellow, blue, and pink" (https://en.wikipedia.org/wiki/Sin_City).
- [S] Alan Moore called Mignola's style "German expressionism meets Jack Kirby" (https://en.wikipedia.org/wiki/Mike_Mignola).
- [S] Cooke's *Parker* books (2009–2013) were finished in watercolor and brush, and Cooke "kept scenes dark and reserved". Noel Sickles' *Reader's Digest* illustrations and the UPA and Hanna-Barbera studios inspired only the separate styles he drew for the side crime stories in *The Outfit* (https://en.wikipedia.org/wiki/Richard_Stark%27s_Parker:_The_Hunter).
- [S] *Batman: The Animated Series* (1992) called its look "Dark Deco": backgrounds painted in "light colors on black paper", with "vintage" colors "partly inspired by" the 1940s *Superman* cartoons and by *Caligari*, *Citizen Kane* and *Metropolis* (https://en.wikipedia.org/wiki/Batman:_The_Animated_Series).
- [S] Reiniger's silhouette puppets "sometimes included 20–50 separate pieces" fused with lead wire. For *Prince Achmed* (1926) she built backlit glass planes in front of the camera. Wikipedia calls this both "the first form of a multiplane camera" and "a predecessor to the multiplane camera" (https://en.wikipedia.org/wiki/Lotte_Reiniger).

## What this means for YARD

### Four style sheets

[J] Describe each style in words and never name a living artist (finding 1). Each sheet holds a text style block, a palette file, one style plate and a fictional studio anchor (finding 2).

- **A. Ink and one lamp.** Flat black masses on cream paper, hard shadow shapes, no gradients. One spot color per act: sodium amber, then blood red, then absinthe green. It draws on *Sin City*, Mignola and Darkest Dungeon (findings 4 and 7). The probe already did this cleanly. It is the easiest style to palette-lock, key and read small. Risk: monotony over 90 minutes.
- **B. Pulp cover gouache.** Painted, saturated, lurid light and visible brushwork. Act 3 drifts toward *Weird Tales*: sickly pastels and stipple. It gives the richest card art and is the hardest to keep consistent or to key. Grade it with a lookup table instead of quantizing it.
- **C. Dark Deco cel.** Clean-line cel figures over backgrounds painted light-on-black with deco geometry, turning Expressionist in Act 3. Cel figures survive tweening, but the style needs two rendering modes.
- **D. Shadow theatre.** Silhouettes with a few cream or spot details, jointed like Reiniger puppets, over layered backgrounds lit through venetian blinds. A paper-doll rig looks intended here, so this style is the cheapest to animate well. Risk: faces carry little expression.

Test each style on the same five assets: a 4-pose detective sheet, an Act 1 enemy, an Act 3 summon, a card illustration and a background. Generate each three times. Score drift across the runs, keying success and readability at game size before the owner picks at review stop 1.

### Per-asset pipeline

[J] Generate a manifest from the content data. Each entry records its template version, its references and its palette. After generation it also records the prompt, `revisedPrompt`, `generationId` and saved path.

1. **Model sheet first.** Generate each character's poses together on one flat key color. Then regenerate each pose alone with the sheet passed in `referenced_image_paths`, repeating the appearance block word for word (findings 1 and 2).
2. **Key color per style.** Pick a color the style's palette never uses. Gray worked for style A and would collide with style D's smoke.
3. **Gates.** A G1 or G2 failure means regenerate, not repair.
   - G1, file: the image decodes, exceeds 5 KB and has the requested aspect.
   - G2, background: at least 99% of border pixels lie within 6 levels of their median, and the checkerboard detector finds nothing.
   - G3, matte: flood-fill at the measured key color, then strip the key color from edge pixels. Fall back to BiRefNet or ToonOut on holes. Check coverage and the component count: 1 for a sprite, N for a sheet.
   - G4, normalize: palette remap for A, C and D, and a lookup table for B. Scale every pose by one per-character constant from the idle pose, and align poses on the feet baseline (finding 2's crop bug).
   - G5: run sharpness and palette QC after the resize.
   - G6: a vision model checks each pose against the sheet for silhouette, costume, palette and facing.
   - G7: the real client renders every pose over every act background for screenshot review.
4. **Budget.** [I] About 29 characters × 5 poses, 100 card illustrations, 35 backgrounds and 30 icons come to roughly 300 assets. At 2.5 attempts each that is 750 generations. At the logged mean of 30 s per image that is about 6 hours of serial generation, or 4 to 8 hours using the 10th to 90th percentile (19 to 40 s). The owner allows a card and artifact pool larger than standard. Each extra 100 illustrations adds about 2 hours.

### Animation rig

[J] This rig follows the Slay the Spire and Darkest Dungeon model (findings 4 and 5). Each combatant gets 4 to 6 full-body poses: idle, attack, hit, special, and optionally wind-up and defeat. There are no limb rigs, and code makes the motion:

- **Idle.** MeshPlane breathing of 1 to 2%, plus a slight sway.
- **Attack.**
  1. Pull back for about 100 ms. Slay the Spire's fast attack has no pull-back, so this step is a choice of ours, not a copy.
  2. Swap to the attack pose with a motion-blur smear.
  3. Lunge about 90 px.
  4. Hold a hit-stop that scales with damage up to a cap.
- **Target reaction.** The target swaps to its hit pose, flashes white, shakes within ±4 px (Slay the Spire's FAST_SHAKE; its SHAKE uses ±8 px), takes a 20 px knockback that eases back over 0.3 s, and blends back to idle in 0.1 s.
- **Case-track plays** get their own poses: investigate, talk, pick lock. Darkest Dungeon ships an investigate pose.
- **Paper-doll parts** only for props and the talking head.

Keep timings in one data file per theme, and have a harness test assert that every core event type has an animation.

### Rendering stack

[J] Use these:

- **PixiJS v8 for the stage.** It brings meshes and the ParticleContainer. pixi-filters adds film grain, halftone, a color-map per act and god rays for Act 3.
- **DOM and React for cards, the hand, leads and menus.** Text renders crisply, and the accessibility tree serves the browser-automated players in BRIEF phase 6.
- **GSAP timelines for choreography.** GSAP drives both Pixi objects and DOM nodes.

Skip these:

- **Spine:** authoring happens in a GUI, and generated art does not come in parts. Licensing is not the obstacle. One developer seat ($69 Essential or $379 Professional) covers shipping, and players need no license. Meshes and IK need Professional.
- **DragonBones:** it is effectively unmaintained.
- **Phaser:** it duplicates YARD's own core.
- **Rive:** watch its CLI for UI, but do not adopt it yet.

## Risks and unknowns

- **The image tool is absent through subrouter.** [S] None of the five logged `subrouter` sessions declared it, and two of them failed to make their images. The generator must pin the `openai` provider and fail fast when `image_gen__imagegen` is missing from the tool list.
- **Transparency on the owner's login is untested.** [S] Every logged call used false. Three calls with `true` and an alpha check settle it. Until then, key every sprite.
- **The model and output sizes on that route are unknown.** [S] The tool has no size argument, and sizes varied from 941 to 1672 px per side. [I] Card art gets cropped, not composed to frame.
- **ChatGPT-plan image quota:** not found.
- **Drift at scale.** [S] OpenAI documents the consistency limit, ClawedCommand regenerated 23 idles for wrong species and style mismatches (commit 43cabf3), and the probe turned the body three-quarter when asked for profile. ClawedCommand's 7 rejected sheets in commit e615c8e failed on checkerboard artifacts and dark subjects, not drift. [J] Budget for regeneration.
- **Refusals.** [S] OpenAI refused living-artist styles at the March 2025 GPT-4o launch. Unverified: whether the current model still does. Never name a living artist either way. Unverified, no source recorded: a forum report of a noir graphic-novel style blocked with no artist named.
- **Unverified:** Darkest Dungeon's camera during skills, the Griftlands forum claim, and whether Rive's text format covers bones and raster images.
- **Not researched:** copyright of generated art.

## Verification

Checked 2026-12-02 by a second agent that opened each source. Local evidence was re-measured from the files.

| # | Claim | Outcome |
|---|---|---|
| 1 | Codex tool arguments | Confirmed in the session's tool declaration: `prompt`, `referenced_image_paths`, `num_last_images_to_include` (the guidance says up to 5), and `transparent_background` ("Defaults to false"). It has no size, quality or count argument. Corrected: the inference that the skill is older than the tool. The installed skill already routes transparency to the built-in tool. |
| 2 | 37 RGB images, all `false`, 99.98% background, 14 s | Confirmed: 37 RGB files with the listed sizes, 37 calls all `false`, none failed, and the probe took 14.1 s. The 99.98% figure holds in a 10 px border band (99.84% on the 1 px edge), and 72% matches. Corrected: five sessions made the calls, not six. Per-image time is 12 to 83 s (mean 30 s), not 20 to 40 s, so the budget was recomputed. Added: the tool is never declared on the `subrouter` provider. |
| 3 | OpenAI consistency limit | Confirmed word for word, along with the Sunburst/Flare names, sizes in multiples of 16 up to 3840 px, `background: "transparent"`, and GIFs of 2 to 16 frames. |
| 4 | Slay the Spire Idle/Hit and tweens | Partly corrected. The code plays only Idle and Hit, but the skeleton file is not in the repository, so "only" is unverified. 90 px, 0.4 s, 20 px and 0.3 s are in the code, but the fast attack jumps about 85 px on its first frame, with no wind-up. The 8 px band belongs to FAST_SHAKE (±4 px). SHAKE uses ±8 px, a 16 px band. HOP's 0.7 s is a timer the hop ignores; it lands after about 0.58 s at 60 fps. The rig's shake wording was adjusted. |
| 5 | ClawedCommand 120 sheets, 13 of 20, regrid | Confirmed from commit messages, the 120 sheets in 4cf7d4e, and `regrid_sheet.py`'s docstring. Corrected: the Drift risk had cited the 13 of 20 wave, whose rejects were checkerboards and dark subjects. Added: the later `download_and_validate` puts QC before the crop again. |
| 6 | Hit stop, sound, camera | Confirmed: the quote, top 8 and last 8, and 19 features. Softened "mattered most" to the paper's "may strongly influence". |
| 7 | Spine license and prices | Prices confirmed ($69 and $379 are sale prices, list $99 and $449), as is Essential lacking meshes and IK. Corrected: the brief dropped "unless you have licensed the Spine Editor". Section 2 of the editor license lets a licensed developer ship without players holding licenses. The Skip Spine reasoning now rests on GUI authoring and part-less art only. |
| 8 | Living-artist refusal | Quote confirmed in "Addendum to GPT-4o System Card: Native image generation" (2025-03-25). Unverified: whether it still applies to the current model. The unsourced forum anecdote is marked unverified. |
| — | Other numbers | Confirmed: npm versions and dates, the pixi benchmark (1,000,000 against 200,000 at 60 fps), pixi-filters names, MeshPlane and PerspectiveMesh, the GSAP terms, Rive's $9 Cadet plan and the CLI "technical preview", ToonOut's 1,228 images and 95.3% to 99.5%, the ToonOut, BiRefNet and RMBG licenses, Qwen-Image-Layered (Apache 2.0 from its GitHub repository), the dev.to quotes, the Smash hitlag formula, BaseMod's 30 fps, Monster Train 2's Spine 4.2 states, the Darkest Dungeon quotes and its five-state Cutthroat, the Klei GDC 2017 talk, the Juice and Screenshake talks, the twelve principles, *Weird Tales*, *Sin City* and the Moore quote on Mignola. Corrected: ToonOut's "hair wisps, line art" (the abstract names hair and transparency), *Parker*'s influences (Sickles and UPA apply only to side stories), BTAS's palette ("partly inspired", and *Citizen Kane* added) and the Reiniger details. The DragonBones Spine 3.3 limit rests on forum posts only. The Griftlands link to Klei's pipeline is inferred. |
