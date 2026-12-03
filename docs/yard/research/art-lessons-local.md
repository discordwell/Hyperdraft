# Art pipeline lessons from the owner's earlier projects

Research brief for HYPERDRAFT YARD, 2026-12-02. Local sources only.

Tags: **[S]** sourced from the named file. **[M]** measured by me from the named files. **[I]** inferred. **[J]** my judgment. "CC" means `/Users/discordwell/Projects/clawed-command/tools/asset_pipeline/` (`assets/` and `claudepad.md` are at that repo's root). "Main checkout" means `/Users/discordwell/Projects/HYPERDRAFT`.

## Findings

### F1. The four sources and how each turned out

| Source | What it produced | Evidence |
|---|---|---|
| CC, Feb–Mar 2026 | RTS sprites from ChatGPT and Gemini web via AppleScript and browser MCP. Of 259 catalog entries, 180 units are `game_ready` (60 idles, 120 four-frame sheets). The other 79 say `planned`, which is stale: the buildings are on disk. | [S: `config/asset_catalog.yaml`, `claudepad.md` 2026-03-03T14:00; M] |
| SCP card art, May 2026 | 680 painted 1024x1024 cards, 0 recorded failures. The run generated 630 of them; it skipped the other 50 because a valid file was already on disk. 633 of the 680 records name a Codex source image; the other 47 name no source. The run is gitignored, in the main checkout only. | [S: main checkout `art-runs/scp/full-run-status/final-validation.md`, `slice-0*-status.json`] |
| MNR, May 2026 | 120 cards through ChatGPT web, 120 of 120 succeeded. | [S: main checkout `assets/card_art/scp/mnr/_gen_summary.md`; `docs/art-generation/chatgpt-browser-download.md`] |
| Codex probe, 2026-11-22 | Six 16:9 scenes from two reference images. | [S: `~/.codex/sessions/2026/11/22/rollout-2026-11-22T21-47-49-01a20684-6614-7b11-9211-590152f4dace.jsonl`] |

### F2. How each source kept the style consistent, and how well it worked

**CC used a layered text prompt.** `assemble_prompt` puts `base_style.txt` first, then `faction_<id>.txt`, then the category template. The code comments on the order: "style-first — models weight early tokens more" [S: `scripts/generate_asset.py:108-154`]. Each faction overlay is one paragraph. It names the shape language, three hex colours, the materials, and the coalition species, and adds one "Everything looks…" sentence [S: `config/prompts/faction_*.txt`].

`ASSET_PIPELINE.md` says `references/master_style.png` is "uploaded with every request", but no such file exists in the repo or in its git history [M]. On 2026-03-04 the team "replaced single-reference-image prompt approach with 4-layer text prompt system" [S: claudepad].

Walk and attack sheets used the unit's own idle sprite as the reference image: "Match the EXACT character design from the attached reference image" [S: `scripts/regen_sprites.py:553-601`]. The sheet prompts did not use the layers. `build_walk_prompt` and `build_attack_prompt` are hard-coded text that names only the faction, so the idle-versus-sheet comparison below also compares layered prompts with unlayered ones [S: `regen_sprites.py:539-601`].

The idles worked, after two regeneration waves (23 idles, then 14 more, all passing QC) [S: claudepad 2026-03-05]. They now read as one family per faction [J: contact sheets I built from `assets/sprites/units`]. The shipped sheets did not work [J]:

- **Identity drift.** Chonk is an armoured mech when idle and a plain grey cat in both of its sheets. Sentinel, Jaycaller, Catnapper, Glitch Rat, Eftsaber and Croaker also change species or costume.
- **Leftover checkerboard.** Gulper's walk sheet is almost all checkerboard.
- **Wrong layouts.** Some two-row layouts were squeezed into one row (Magpike, Mech Commander).
- **Over-zoomed crops.** Pawdler and Hootseer walk.

In 67 of 120 shipped sheets, at least one frame has more than 8 opaque pixels (alpha above 128) on one cell edge. In 50 sheets, two or more frames do [M]. The count depends on the alpha cut-off: any alpha above 0 gives 101 and 85, and alpha above 200 gives 56 and 47 [M]. 243 of the 286 edge contacts are on the left or right edge. `regrid_sheet.py` shrinks any blob wider than 128 px to exactly the cell width and leaves no margin, and `process_walk_raw.py` scales the whole row to exactly 128 px high. So the count measures CC's packing as much as the model's framing [M, S: `scripts/regrid_sheet.py`, `scripts/process_walk_raw.py`]. The building construction and ambient sheets match each other frame to frame. They do not match the reference: they come out in a tan cardboard style unlike the silver-blue idle sprite they were given [J: `assets/sprites/buildings/*_construct.png`, `*_ambient.png`]. They also contain drawn text: "SECURE" and "ALERT" in `cat_flap_ambient.png`, frame numbers 1–4 in `cat_tree_construct.png`, digits in `fish_market_ambient.png`, and drawn frame-divider lines in `cat_tree_ambient.png` and `scratching_post_construct.png` [J].

**SCP and MNR used text packets plus a selection step.** The run went in five stages [S: `art-runs/scp/style-packet.md`, `style-references/selection-notes.md`, `proof-batch/qa/summary.md`]:

1. A style packet for the set: rules, six palette bands, a composition rotation, direction for each card type, and a negative prompt.
2. Twelve style explorations.
3. Three references picked, each covering a different mode.
4. An 18-image proof batch with written QA.
5. Per-card packets, generated in six slices.

A packet has 20 required fields, including `composition_rotation`, `location`, `action`, `focus`, `mood`, `reference_traits`, `final_prompt`, `negative_prompt` and `qa_notes` [S: `art-runs/mnr/production/validate_packets.py`]. Two variety rules apply. No composition mode may appear "more than twice in a row within a slice", and no artist reference may be reused more than about three times [S: `art-runs/mnr/style-packet.md`].

32 sampled ETH and MNR cards read as one hand, with varied compositions [J].

**The Codex probe kept its references in the conversation.** One reference was a model sheet of eight figures, the other an environment plate. Codex opened both with `view_image`, then made six `image_gen` calls. The calls shared one prefix that names each reference's role [S: rollout]. All six outputs keep the figures' proportions, faces and materials, and they reproduce the hats and headphones from the model sheet, which the prompt also named [J: `~/.claude/orchestrate/dwellhome-dual/aero-art/roam/`]. This is the strongest consistency anywhere in the material.

### F3. Sprite sheets and animation frames

CC asked for each animation as one 512x128 image of four frames. All 120 raw sheets on disk are 1536x1024 [M: `raw/units/`], so `process_walk_raw.py` scaled each row to 128 px high and `regrid_sheet.py` re-centred the blobs by flood fill [S: `scripts/process_walk_raw.py`, `scripts/regrid_sheet.py`].

The regeneration lists record 15 sheets with blank frames, and 5 with drift noted as "becomes rabbit", "becomes chick", "becomes ball" and "becomes statue" [S: `regen_sprites.py:83-126`]. Two other passes:

- **Cat pass.** 13 of 20 sheets came out clean. The other 7 went back to git for "checkerboard artifacts, blurry blobs for dark subjects". The black cat "consistently" failed [S: claudepad 2026-03-07].
- **Grids.** Two sheets came back as 2x2 grids and were reshaped by hand [S: claudepad 2026-03-05T12:00].

One-shot multi-frame sheets fail on layout, framing and identity far more often than single images [J].

### F4. Post-processing and QC, and which checks caught real defects

CC's shared processing chain, `download_and_validate`, runs four steps [S: `scripts/image_utils.py:117-173`]:

1. rembg removes the background when the image has no real alpha.
2. Gate on three tests: at least 1% opaque, no more than 95% opaque for idles, and Laplacian variance of at least 500.
3. Crop to the content.
4. Fit the result into its cell.

The gate runs on the raw image, before the resize. That is the misfire described below. `batch_sprites.py` and `regen_sprites.py` gate after the resize, but `download_and_validate` (added 2026-03-05, a day after the fix) and `batch_remaining.py` still gate the raw image [S: `image_utils.py:140-168`, `batch_remaining.py:289-306`, `batch_sprites.py:387-390`, `regen_sprites.py:471-472`; M: `git log`].

Sheets skip the gate (it logs "sheet (no QC)"), and a failed grid check only prints a warning [S: `image_utils.py:148-154`, `generate_asset.py:299-304`]. The path that made the shipped sheets, `regen_sprites.py` into `process_walk_raw.py`, runs no gate at all [S: `regen_sprites.py:419-448`].

**Checks that caught real defects:**

- **Blank frames.** The 15 blank-frame sheets were regenerated and then re-verified [S: claudepad 2026-03-05T12:00]. No shipped frame is fully empty [M]. The non-blank check is too weak, though. `heap_titan_walk.png`, one of the two sheets reshaped by hand from a 2x2 grid, ships with a first frame of 206 opaque pixels (a sliver) and a last frame that is a strip of miniature figures [M, J].
- **Sharpness.** The Laplacian gate caught genuinely blurry raw images, and 2 were regenerated [S: claudepad 2026-03-04T10:30].
- **Scoring.** Reviewer scores of 4 to 7 on idles flagged wrong species, pixel art and "generic blob" [S: `regen_sprites.py:51-79`].

**A check that fired falsely.** The Laplacian gate ran on the 1024 px raw image, where one image scored 343. The same image scored 8957 at 128 px. 18 of 22 "failures" were fixed by reprocessing alone [S: claudepad 2026-03-04T10:30].

**Defects that shipped anyway:**

- **Checkerboard.** ChatGPT web draws a checkerboard in place of real alpha [S: claudepad 2026-03-07].
- **Truncated and duplicate files.** Two building PNGs, `cat_flap.png` and `litter_box.png`, are cut off at exactly 825,000 bytes, and they are byte-identical. Their raw copies, `raw/cat_flap_chatgpt_0.png` and `raw/litter_box_chatgpt_0.png`, are truncated and identical in the same way, so the damage came in at download and the raws cannot restore them. `dream/flagpole.png` is also identical to `dream/letter_envelope.png` [M: full decode and md5 over 322 files].
- **No identity check.** Nothing compared an output against its reference.
- **Stale review sheet.** The review sheet shows only the first frame of each sheet (its `w // 4` crop). It was built at 2026-03-09 23:07, and 86 of the 120 sheets were rewritten 2–3 hours later [S: `make_review_sheets.py`; M: file dates].

SCP validated format, size and byte count, and all 680 images passed. The model also reviewed its own output. Slice 02 logs 5 rejected sources, with reasons such as "sleeve insignia" and "tiny door marking/number" [S: `full-run-status/slice-02-status.json`, `slice-02-notes.md`]. No other slice records rejections. A shoulder insignia survived in at least one MNR card [J, unverified: no card is named, and the verification pass did not find it again].

### F5. Throughput and failure rates

| Route | Throughput and failures | Source |
|---|---|---|
| CC, ChatGPT web | Pro mode 2–5+ min per image, Auto about 30 s. About 20% timeouts on one batch. 2 rate-limit events in 82 generations. 112 of 120 reference-guided sheets succeeded first pass. | [S: claudepad 2026-03-03 to 03-07] |
| MNR, ChatGPT web | 120 images in 5 h 13 min, about 2.6 min each. The scripts show no parallelism, so probably one stream [I, unverified]. | [S: `_gen_summary.md`; M] |
| SCP, Codex | 630 timestamped images from 6 parallel workers in 6.37 h, about 99 images/h, or 18–23 per worker per hour. If the 50 skipped files were made earlier in the same run, the total is 680 in about 6.4 h, about 106 images/h. That is likely, because the slice 01 and 04 records start about 75 min after the other four, but nothing records it [I]. Median gap between one worker's completions: 112–190 s. Each slice ran as 3 to 7 successive Codex sessions, 24 in all. | [M: slice status files, session ids in source paths] |
| Codex probe | 6 images in 2 min 47 s. The six calls were issued together, but they finished one at a time, 20–35 s apart. 254,480 input tokens (214,400 cached), 1,918 output tokens. | [S: rollout] |
| OpenAI API | Hit the billing hard limit after about 16 high-quality images. | [S: `feedback_image_generation.md`] |

Each SCP worker invented its own status schema (`items` or `cards`, `packet_path` or `packet_file`, and three names for the source path), and 23 timestamps in slice 05 are malformed, for example `22:29:40.6NZ` [M].

### F6. How `codex local exec` worked in practice

The 2026-11-22 run went in five steps [S: rollout, unless noted]:

1. The prompt told Codex to look at `ref-visitors.png` and `ref-plaza.png` in its working folder. It did not pass `-i`.
2. Codex opened both files with `view_image`.
3. It called `tools.image_gen__imagegen({prompt: common + scene, transparent_background: false})` six times.
4. A "16:9" request came back at 1672x941, and Codex trimmed it with `sips`.
5. Each original went to `~/.codex/generated_images/<session>/`, with `revisedPrompt`, `generationId` and `failure` recorded.

Codex's imagegen skill tells the model to ask the built-in tool for "a genuinely transparent background" and to keep its alpha, which implies the tool supports it; no run here tested it. The skill also says it edits only images that are already visible in the conversation [S: `~/.codex/skills/.system/imagegen/SKILL.md`]. The memory note says `-i` attaches references [S: `reference_codex_image_gen_route.md`]. I found no run that proves those images reach the image tool.

### F7. Prompt fragments worth reusing verbatim

```
- Readable silhouette at 64px display size
- Subject fills 70-85% of the canvas (no tiny character lost in empty space)
- Bold outlines separate all major shapes
```
[S: CC `config/prompts/base_style.txt`]

```
Frame 1: Wind-up — body coiling back, weapon/ability charging.
Frame 2: Strike — full extension, weapon/ability at peak impact.
Frame 3: Follow-through — weapon past target, effect visible (projectile, slash, spark).
Frame 4: Recovery — returning to ready stance, weapon lowering.
```
[S: `regen_sprites.py:594-597`. Reuse these as separate key poses, not as one sheet.]

```
ref-visitors.png is the character model sheet: <traits>. ref-plaza.png establishes <light, materials>. Match those materials and proportions.
No HUD, text, letters, numbers, logos, watermarks, readable marks or existing franchise imagery. Blank signs and screens.
```
[S: Codex probe prefix]

```
Treat documents and redactions as shapes, props, and visual rhythm, not as readable language.
Use as a single accent per card … Never the dominant; always the tell.
```
[S: SCP and MNR style packets]

## What this means for YARD

These recommendations are my judgment [J], unless a tag says otherwise. Each one names the findings it rests on.

**R1. Generate the asset catalog from the content data, and derive each asset's status from the files on disk** (F1, F5). Store one JSON row per image with these fields:

- `id`, `kind` (style_ref, model_sheet, pose, card_art, background, portrait) and `content_id`
- `template` and `params`
- `refs`, a list of `{asset_id, role}`
- `style_version`
- `canvas`: size and baseline
- `provenance`: session, `generationId`, `revisedPrompt`, raw path, sha256
- `qc`
- `review`: verdict, reason code, note

A harness command computes the status (planned → generated → processed → approved → game_ready) from what is on disk plus the review verdicts. Workers write through one CLI and do not write status files of their own.

**R2. Generate key poses one at a time against an approved model sheet, and animate procedurally** (F2, F3, F6). Never generate multi-frame sheets. The steps:

1. At the owner's first stop, show 3–4 candidate style sheets, each with the detective, one enemy per act, one card illustration and one background.
2. For each character, approve a model sheet before drawing any pose.
3. Generate each pose (idle, wind-up, strike, hit) as a separate transparent image. Keep the model sheet and the style reference in context. Use a fixed canvas with the feet on a stated baseline.
4. Let the paper-doll rig do the in-betweens.
5. Run one Codex session per character, so the model can see its earlier poses [I].

**R3. Prompt template set** (F2, F7):

- A noir `base_style` that keeps CC's readability block.
- Three act overlays in CC's faction format: street, Prohibition mob, and occult elite.
- Templates for `model_sheet`, `pose`, `card_art`, `background` and `portrait`. `card_art` uses the SCP packet fields with a noir composition rotation.
- One shared no-text and no-insignia block.
- MNR's one-accent rule. It suits noir's near-monochrome palette.

Frames, symbols, icons and VFX stay procedural.

**R4. Processing and QC, in order; each step targets a defect that shipped before** (F4, F6):

1. Fully decode the file and check its sha256, to catch truncated and duplicate files.
2. Crop or resize deterministically. Never trust the size in the prompt.
3. Require real alpha and run a checkerboard-lattice detector. Use rembg only as a fallback.
4. Crop to the content and anchor it at the baseline. Fail any image whose raw content runs off the raw canvas. Place the processed content with a fixed margin, so it never touches the cell edge; CC's fit-to-cell step left no margin.
5. Measure sharpness at display size.
6. Run an identity judge: a vision model compares each pose against its model sheet, after a cheap colour-histogram prefilter. It also catches slivers and miniatures that pass a non-blank check.
7. Run a vision check for text and insignia.
8. Rebuild the review sheet from disk.

**R5. Review sheet** (F4). Build one HTML page per batch, regenerated from disk each time:

- **Sprites.** The model sheet next to every pose, at game size and at 2x, on dark, light and checker backgrounds, with the baseline drawn. Add a looping preview of the rigged motion, and never show only the first frame.
- **Card art.** Show the art inside the card frame at play size, beside the full image and its reference.
- **Verdicts.** Approve or reject with a reason code (drift, text, crop, alpha, style), written back to the catalog. Keep CC's "candidates + promote" flow [S: claudepad 2026-03-06].

**R6. Build the game on placeholders first** (F1). HYPERDRAFT's `/new-set` already makes deterministic placeholder art first and real art afterwards [S: `.claude/commands/new-set.md:178-211`]. The text game and the eval loop never wait on art.

**R7. Throughput plan** (F5). SCP reached about 100 images per hour only with six parallel Codex sessions, at 18–23 images per session per hour. Four sessions would give about 70–90. Keep concurrency modest, because these sessions spend the owner's own account [S: memory note]. Do not count on several image calls inside one session running in parallel: the probe's six concurrent calls finished one at a time. Budget for regenerating 30–50% of sprite poses and about 5% of card art.

**R8. Never edit the raw files** (F4, F6). Copy each Codex original into `raw/` with its `generationId`, and write processed files elsewhere. A CC code review found and fixed a code path that overwrote raw files in place [S: claudepad 2026-03-05T19:10], and `regrid_sheet.py` still overwrites its input when given no output path [S: `regrid_sheet.py:8-9`]. Decode and hash each raw at ingest (R4 step 1). CC's truncated raws show that a raw copy is only as good as the download behind it (F4).

## Risks and unknowns

- **`-i` is unproven.** The route that is proven is `view_image` on files in the working folder [S]. The quality of `transparent_background: true` is also untested. A probe on five sprites settles both.
- **Dark subjects.** CC's black cat (Mouser) and Chonk "consistently produce bad results", and the cat pass blamed "blurry blobs for dark subjects" [S: claudepad 2026-03-07]. Noir is mostly dark. Rim light may help, but that is untested [I].
- **Text in noir props.** Newspapers, signs and badges invite readable text. SCP's own review rejected insignia and markings 5 times in one slice [S], and one MNR card may have kept an insignia [J, unverified].
- **Plan limits.** ChatGPT web's image caps are unknown. The probe's rollout records the Codex limit on a Pro plan, with a 7-day window. It read 10% used before the images and 11% after, and the credit balance did not move [S: rollout]. At 1% resolution, six images and about 256k tokens cost under about 2 points of a week. That is too coarse to plan a full run on.
- **The identity judge is unbuilt**, so its false-pass rate is unknown [I].
- **Proxies.** My edge-touch count is a proxy, and it moves with the alpha cut-off (F2). My style judgments come from contact sheets, not the running game.
- **Gaps.** I could not find whether SCP attached its three references on each call, whether that run was headless, or any record that CC's `normalize_palette.py` ran or caught anything.

## Verification

An adversarial check on 2026-12-02 opened each cited source and re-ran each measurement. Outcomes:

| # | Claim | Outcome |
|---|---|---|
| 1 | 67 and 50 edge-touching sheets; Chonk and six other units drift | **Confirmed, with a caveat.** 67 and 50 reproduce at alpha above 128 and more than 8 px on one edge. Other cut-offs give 56 to 101. Most contacts come from CC's no-margin fit, so the text now says so and R4 step 4 changed. Drift in Chonk, Sentinel, Jaycaller, Catnapper, Glitch Rat, Eftsaber and Croaker, the checkerboard Gulper sheet, the squeezed Magpike and Mech Commander sheets, and the over-zoomed Pawdler and Hootseer sheets are all visible in contact sheets. `regen_sprites.py:83-126` lists Chonk's walk sheet as blank-frame, not drift; the brief's Chonk example rests on its own contact sheet. |
| 2 | 15 blank, 5 drift; cat pass 13 of 20 kept, 7 restored | **Confirmed.** 10 blank walks and 5 blank attacks; drift in 4 walks and 1 attack, with `nibblet_walk` in both lists (19 sheets). Claudepad 2026-03-07T04:00 matches word for word. |
| 3 | SCP 680 of 680, 0 failures, about 6.4 h, about 105 images/h | **Corrected.** 680 valid 1024x1024 files and 0 recorded failures are right. The run generated 630 and skipped 50 already on disk, and 47 of those name no source. The 630 timestamps span 6.37 h, about 99/h. 105 holds only if the skipped 50 were made in the same window, which is likely but unrecorded. F1, F5 and R7 changed. Normalization is recorded only for slice 06 and the proof batch. |
| 4 | Probe: no `-i`, two `view_image` calls, six `image_gen` calls, 2 min 47 s, 1672x941 | **Confirmed, with a nuance.** The user turn carries text only. The six calls went out together through `Promise.allSettled`, from 03:48:27.6Z to the last result at 03:51:14.5Z, but they finished one at a time, 20–35 s apart. F5 and R7 now say so. |
| 5 | Imagegen skill: transparent background; edits only visible images | **Confirmed** as what the skill says (`SKILL.md` lines 77–79 and 117). It is an instruction, not a test; transparency quality stays untested. |
| 6 | Truncated, identical building PNGs; sheets skip QC; grid failure only warns | **Confirmed.** 322 PNGs decoded; only `cat_flap.png` and `litter_box.png` fail, both 825,000 bytes with the same md5, as are their raw copies. `flagpole.png` and `letter_envelope.png` also match. The cited line ranges say what the brief says. |
| 7 | Laplacian 343 at 1024 px and 8957 at 128 px; 18 of 22 fixed by reprocessing | **Confirmed** against claudepad 2026-03-04T10:30. F4 had the chain's order wrong: `download_and_validate` gates before the resize, and `batch_remaining.py` does too, so the misfire still exists in two of four paths. Corrected. |
| 8 | `master_style.png` missing; 4-layer text prompt, style first | **Confirmed.** It is absent from the repo and from `git log --all`; the four `references/` folders are empty. `generate_asset.py:108-154` and claudepad 2026-03-04T16:00 match. |

Other corrections:

- All 120 raw sheets are 1536x1024, not "1536x1024 or 1024x1024".
- The review sheet was built 2–3 hours before the last sheet rewrites, not a day.
- Slice 05 has 23 malformed timestamps, not one.
- "SECURE" and "ALERT" are in an ambient sheet, not a construct sheet.
- The raw-overwrite incident was a code path found in review, not a recorded overwrite.
- The black cat "consistently" failed; the source does not say every time.
- The 11% plan reading is the Codex limit, and it moved from 10% during the probe.
- No shipped frame is empty, but `heap_titan_walk.png` ships a 206-pixel sliver frame.
- The sheet prompts bypass the layered prompt.

Also checked and confirmed:

- The 259 catalog entries: 180 units `game_ready`, 79 `planned`; the planned files are on disk except one portrait.
- The two idle waves: 23, then 14.
- 112 of 120 first-pass sheets, 2 rate limits in 82, about 20% timeouts, Pro versus Auto timings, and the 2x2 grids.
- Reviewer scores 4 to 7.
- The faction overlay format and the `base_style.txt` lines.
- The attack frame lines at 594–597.
- SCP's six palette bands, 12 explorations, 3 references and 18 proof images.
- The 20 packet fields and both variety rules.
- Slice 02's 5 rejections.
- MNR's 120 of 120 in 5 h 13 min.
- The probe's token counts, `generationId`, `revisedPrompt`, `failure` and `sips` trim.
- The model sheet's eight figures.
- The OpenAI API's roughly 16 images.
- The memory note's `-i` and modest-concurrency lines.
- `new-set.md` stage 5.

Unverifiable or not re-checked:

- Where the 50 skipped SCP files came from.
- Whether MNR ran on one stream.
- The MNR shoulder insignia, since no card is named.
- The judgments that 32 ETH and MNR cards read as one hand and that the idles read as one family per faction.
- Whether `-i` images reach the image tool.
