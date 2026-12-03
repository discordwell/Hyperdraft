# Art route probe: transparency, keys and identity

Measured 2026-12-02 for HYPERDRAFT YARD's noir game. This probe answers the three open questions in `docs/yard/research/gap-codex-art-route-probe.md` (R1) and sets the recipe that every later art job follows. It also introduces the one tool those jobs call, `yard/tools/art/codex_image.py`.

Images, sidecars, mattes and measurement scripts are in `art-runs/yard-noir/probe/`. Git ignores that folder.

## Short answer

- **Transparency works.** All 9 calls made with `transparent_background: true` returned real RGBA alpha: 6 probe subjects and 3 recipe poses. None returned a drawn checkerboard. After the wrapper's cleanup, each image is one piece with a 1 to 2 px anti-aliased edge and no light halo. All 25 calls without the flag returned RGB.
- **References reach the tool by path.** 15 of 15 calls that passed a model sheet in `referenced_image_paths` show that file's path and sha256 in the tool's `inputImages`. No call needed `view_image` or `-i`.
- **Use the reference and the text block together.** Each one alone lost something:
  - Reference only kept 56 of 59 checklist features. It dropped the one-glove detail in 3 of 4 poses that show both hands.
  - Text only kept 60 of 60, but it drew both idle poses three-quarter when the prompt asked for profile.
  - Both together kept 60 of 60 and drew true profiles. They also kept 29 of 29 with the transparency flag on.
- **Keys work, but they are now a fallback.** Grey, magenta and blue backgrounds all matted to one piece with no fringe after a 1 px contraction. Each key colour has a catch, listed under Keying.
- **Time per image.** One session takes 37.0 s of wall time on average (median 36.1 s, range 27.5 to 51.0 s). Of that, the tool call takes 19.8 s. Transparent calls are slower: 40.9 s against 35.5 s. With 3 sessions at once, the 30-job batch finished in 365 s, which is 12.2 s per image, or about 300 images an hour.
- **Cost and failures.** The probe made 34 images. Every call succeeded on its first try, and every session made exactly one tool call. The 7-day Codex meter read 0.0% before and after, and the credit balance did not move.

## What was run

The route is `codex local exec --skip-git-repo-check -s workspace-write -C <tmpdir> "<instruction>" </dev/null` on the owner's login (codex-cli 0.170.0, model gpt-6.2-sol, provider `openai`). The wrapper's instruction tells Codex to make one tool call with the given arguments, passed verbatim, and nothing else. In all 34 sessions Codex made exactly that one call. It read no skill file, viewed no image and ran no shell command.

| Part | Images | What varied |
|---|---|---|
| Model sheet | 1 | The detective seen from the front, the right side and the back, on light grey. No reference. |
| Alpha | 6 | Flag true. Two subjects, 3 repeats each: a light subject (a nightclub singer in a cream gown, style A ink) and a dark subject (a mob heavy drawn as a black shadow-puppet silhouette, style D). |
| Key | 6 | Flag false. The same 2 subjects, each on light grey `#C4C4C4`, magenta `#FF00FF` and pure blue `#0000FF`. |
| Identity | 18 | Three arms (R: sheet by path only; T: text appearance block only; RT: both), 4 poses each (idle, punch, recoil, investigate), plus a repeat of idle and punch in every arm. Light grey key. |
| Recipe | 3 | RT with the flag true: idle, punch, recoil. |

The job files are `art-runs/yard-noir/probe/jobs.json` and `jobs_recipe.json`. The prompts are inside them.

## Transparency

Each image was measured from its decoded alpha channel. "Pieces" counts 4-connected regions of alpha above 0.

| Image | Canvas | Fully clear | Body alpha | Alpha 1 to 249 | Pieces, raw | Pieces after `matte` | Soft edge |
|---|---|---|---|---|---|---|---|
| dark 1 | 1145x1374 | 58.3% | 250 to 254 | 1.69% | 456 | 1 | 2 px |
| dark 2 | 1199x1312 | 57.8% | 250 to 254 | 1.61% | 585 | 1 | 1 px |
| dark 3 | 1199x1312 | 60.0% | 250 to 254 | 1.45% | 521 | 1 | 2 px |
| light 1 | 1024x1536 | 65.7% | 250 to 254 | 2.24% | 540 | 1 | 2 px |
| light 2 | 1024x1536 | 65.9% | 250 to 254 | 2.60% | 275 | 1 | 2 px |
| light 3 | 1024x1536 | 66.3% | 250 to 254 | 2.47% | 612 | 1 | 2 px |
| RT+flag idle | 1024x1536 | 80.5% | 250 to 254 | 1.19% | 240 | 1 | 2 px |
| RT+flag punch | 1024x1536 | 71.9% | 250 to 254 | 2.08% | 1,226 | 1 | 2 px |
| RT+flag recoil | 1024x1536 | 65.9% | 250 to 254 | 2.55% | 1,264 | 1 | 2 px |

- **The body is never fully opaque.** It sits at alpha 253 and 254, and at most 0.1% of pixels reach 255. `matte` snaps alpha of 250 or more to 255.
- **A faint haze surrounds every figure.** Each of the six probe images has 9,770 to 20,076 stray pixels outside the figure, with a mean alpha of 2.3 to 3.0 and a maximum of 15 to 17. They cause the hundreds of raw pieces. Cutting alpha below 16 leaves 1 or 2 pieces (the second is 1 px). Cutting below 32 leaves exactly 1 piece in all six. `matte` cuts below 16 and drops pieces under 64 px.
- **The edge is clean.** The partly transparent edge pixels average luminance 26 on the light subject and 4 on the dark one, so they belong to the black outline. Composited over white, near-black and red, neither subject shows a light or coloured halo (checked by eye at 3x).
- **The model owns the gaps.** Gaps between an arm and the body come back clear without any hole logic.
- **Edges are smoother than a key.** Real alpha gives a 1 to 2 px anti-aliased edge. A keyed matte has a hard 1-bit edge, which shows stair steps at 3x.

## Keying

All numbers below come from `matte` with its final defaults. "Before" is the share of ring-1 pixels blended with the key at tolerance 16 with no contraction. "After" is the same share with the defaults, which include a 1 px contraction.

| Image | Requested key | Returned key | Border px within 6 levels | Worst border px | Tol | Background | Pieces | Holes keyed | Key-blended edge, before → after |
|---|---|---|---|---|---|---|---|---|---|
| dark grey | `#C4C4C4` | `#BDBDBD` | 100% | 3 | 16 | 65.8% | 1 | 0 | 45% → 1.8% |
| light grey | `#C4C4C4` | `#BCBCBC` | 100% | 5 | 16 | 69.1% | 1 | 28,919 px | 39% → 0.7% |
| dark magenta | `#FF00FF` | `#FB03FB` | 76% | 30 | 40 | 61.6% | 1 | 0 | 53% → 0.0% |
| light magenta | `#FF00FF` | `#FB04F8` | 72% | 31 | 40 | 70.8% | 1 | 2 px | 54% → 0.1% |
| dark blue | `#0000FF` | `#0003FC` | 99.8% | 14 | 40 | 65.4% | 1 | 274 px | 51% → 0.1% |
| light blue | `#0000FF` | `#0002FC` | 99.0% | 13 | 40 | 70.8% | 1 | 7 px | 49% → 0.2% |

- **The returned key never matches the requested hex.** Grey came back 4 to 9 levels darker on every one of the 21 grey images, from `#BBBABA` to `#C0BFBF`. Always measure the key from the border, which `--key auto` does.
- **Magenta comes back as a gradient.** Its border drifts up to 31 levels from the median, so only 72 to 76% of border pixels sit within 6 levels, but 99.9% sit within 16. At tolerance 12 the dark magenta matte left 5 pieces. Blue drifts at most 14 levels, and grey at most 5.
- **A grey key leaves gaps opaque.** A flood fill from the border cannot reach a gap enclosed by the figure, such as the space between an arm and the coat. Such gaps occurred in 7 of the 21 grey-key images, at 3,000 to 29,000 px each. `matte` now keys enclosed near-key regions of 64 px or more. It keeps smaller ones, at most 283 px per image, because those may be figure pixels that happen to match a neutral key.
- **A saturated key gets drawn into the figure.** In dark blue, the model drew the line between the fist and the coat in key blue, as 27 fragments of 25 px or less. At tolerance 16 with no hole keying, 838 opaque blue-tinted pixels remained. A saturated key is a colour the art never uses, so `matte` treats every near-key pixel as background: tolerance 40, and every enclosed region keyed. Remaining key-tinted pixels drop to 3 to 86 per image (magenta 391 → 39 and 140 → 3, blue 413 → 86 and 838 → 40).
- **No key tinted the figure.** The median cream of the singer's gown is (253, 234, 202) on grey, (253, 237, 199) on magenta and (252, 237, 187) on blue. Real alpha gives (252–253, 229–232, 192–195). Blue makes the cream about 12 levels yellower. No key turned the cream pink.
- **One known number reproduces.** On the earlier noir image, `matte --tol 12 --contract 0 --holes 0 --speck 1` gives 72.14% background, 1 piece and 11 enclosed pixels, which matches the gap brief's F6 exactly.
- **Readability is a separate problem.** Over a near-black backdrop (`#12121A`), the style D silhouettes nearly vanish whichever matte made them. That belongs to style and background design, not to keying.

## Identity across poses

Every pose was scored against the model sheet on 10 features: black fedora, amber hatband, black bob, cheek scar, cream coat, square buckle, amber-striped tie, glove on the right hand only, spectator shoes and key pin. I judged them by eye from 3x crops. A feature that a pose hides is not scored, such as the pin on the far lapel of a right-facing profile, which the sheet's own profile view also hides. The code measures come from `art-runs/yard-noir/probe/scripts/identity.py`.

| Arm | Features kept | One-glove rule | Idle drawn in profile | Canvases | Figure height | Worst tone drift (cream, black, amber) | Idle r against sheet profile |
|---|---|---|---|---|---|---|---|
| R, sheet only | 56/59 | 1 of 4 two-hand poses | 2/2 | 1536x1024 ×3, 1024x1536 ×2, 1199x1312 ×1 | 953–1441 px | 7, 3, 16 | 0.88, 0.56 |
| T, text only | 60/60 | 4 of 4 | 0/2 (three-quarter) | 1024x1536 ×3, 1199x1312 ×3 | 1232–1485 px | 10, 6, 16 | 0.15, 0.23 |
| RT, both | 60/60 | 4 of 4 | 2/2 | 1024x1536 ×4, 1199x1312 ×1, 1536x1024 ×1 | 926–1434 px | 6, 4, 13 | 0.64, 0.82 |
| RT with the flag | 29/29 | 2 of 2 | 1/1 | 1024x1536 ×3 | 1280–1456 px | 7, 4, 17 | 0.79 |

- **A reference alone generalises asymmetric details.** In the R arm, both punches and the recoil got two gloves. The sheet shows one glove, but nothing in the prompt said so. Every arm with the text block kept the asymmetry.
- **Text alone loses the camera angle.** Both T idles turned three-quarter, although the prompt asked for profile. Both arms with the sheet drew true profiles that match its side view.
- **The tone holds with or without the sheet.** The median cream, black and amber of each figure stay within 17 levels of the sheet's (246, 219, 172), (8, 7, 5) and (236, 149, 19) in every arm.
- **Repeats agree.** The idle and punch repeats differ only slightly in pose. Their feature scores match, and no repeat broke the glove rule where its twin kept it.
- **A near-copy gate needs care.** No pose reached r 0.9 against the sheet's profile view. The closest, R idle 1 at 0.88, is a legitimate idle that resembles the side view. A 0.9 reject threshold, as the gap brief's R4 proposes, would sit right on good idle poses. Apply it only to poses that differ from every sheet view.
- **Scale and framing vary.** The tool picks the canvas, and a landscape sheet pulls the R and RT arms toward 1536x1024. The same character's figure ranged from 926 to 1,485 px tall. The prompt asked for 80% of the canvas height, but figures filled 82 to 98% of it, and the smallest margin was 15 px.

## The recipe

Every art job from now on follows these rules.

1. **Generate only through the wrapper.** It runs one `codex local` session per image. It checks from the rollout that the tool got exactly the prompt, references and flag that were asked for. It moves the PNG out of `~/.codex/generated_images` and writes a provenance sidecar. Never call `codex exec` without `local`, because the session then has no image tool. Never run `codex login` or `codex logout`.
2. **Make every sprite with `--transparent`.** End the prompt with this line: `Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.`
3. **Clean every image with `matte`, even real alpha.** It removes the alpha haze, snaps the body to 255 and drops specks. Gate on its report:
   - `alpha` is `real`, or `keyed` for a fallback job.
   - `components` equals the number of figures you asked for.
   - `fringe_px` is at most 2 for real alpha, or 0 for a keyed matte.
   - The sidecar's `mode` is `RGBA` whenever the flag was set. An RGB result from a flag-true call means transparency regressed (see Risks). Then switch the job to the key fallback.
4. **Use a flat key only as a fallback.** Choose a saturated colour that the style's palette never uses. Pure blue `#0000FF` is the first choice for the noir styles: its border drifted least (14 levels), and black, cream, amber, blood red and absinthe green are all far from it. Use magenta `#FF00FF` when a style uses blue. Use light grey only for a palette with no greys, and expect it to come back 4 to 9 levels darker. Never use green `#00FF00`, which collides with Act 3's absinthe green. Every key prompt ends with this line: `Background: a perfectly flat solid <name> (<hex>), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, gradient, text or letters.`
5. **Generate a model sheet first, then pass it by path and keep the text block.** Each pose call passes the approved sheet with `--ref` (or `refs` in a batch). It opens with the reference sentence, then the frame and pose, then the full appearance block word for word, then the style block, then the background line. The reference sentence that worked:

   > The reference image is a character model sheet showing one detective from the front, side and back. Draw that same character, matching her face, hair, hat, coat, belt, tie, gloves, shoes, pin, colours and proportions exactly. This is a new image, not an edit of the reference.

   Spell out every asymmetric or small detail in the text, such as which hand wears the glove or which lapel carries the pin. The sheet alone does not carry them.
6. **Make one pose per call.** Never ask for a multi-frame sheet.
7. **Normalise every sprite in code.** Never trust the canvas or the figure's size. Crop to the alpha bounding box, scale by one constant per character taken from its idle pose, and align feet on a baseline. To keep margins, ask for about 70% of the canvas height. That figure is a guess: 80% came back as 82 to 98%.
8. **Keep raw and processed files apart.** The wrapper's `--out` file is the raw image. Write `matte` output to a different path, and never write over the raw file.
9. **Throughput.** Run batches at `-j 3`, the default. That rate is 12.2 s per image, about 300 an hour. A few hundred assets at 2.5 attempts each take about 2.5 hours. Higher concurrency is untested.

Avoid these:

- `view_image`, `-i`, or "keep it in context". Paths in `referenced_image_paths` are the only proven channel.
- Edit wording in pose prompts, such as "edit", "modify" or "change the pose of". The gap brief recorded r ≈ 0.99 copies from edit wording.
- Atmosphere inside sprites: smoke, glow, rim light, rain or venetian-blind light.
- The bundled `remove_chroma_key.py` with `--soft-matte` on a neutral key. The gap brief showed it drops the cream areas.

## Wrapper usage

`yard/tools/art/codex_image.py` needs Python 3. Its `matte` command also needs Pillow.

```sh
# one image
python3 yard/tools/art/codex_image.py gen --prompt-file pose.txt --out art-runs/yard-noir/x/detective_punch.png \
    --ref art-runs/yard-noir/x/detective_sheet.png --transparent

# a batch: JSON list of {"prompt", "out", "refs"?, "transparent"?}; paths relative to the JSON file
python3 yard/tools/art/codex_image.py batch jobs.json -j 3

# clean or key one image, print QC as JSON
python3 yard/tools/art/codex_image.py matte raw.png sprite.png [--key auto|#rrggbb] [--tol N] [--holes N] [--contract 1]
```

- **`gen` exit codes.** 0 means the image is at `--out`, with `<out>.json` beside it. 2 means no image was made: no rollout, no tool in the session, a tool failure, or more than one call. 3 means the tool did not get what the call asked for: a missing or extra reference, a different sha256, a different flag, or a prompt changed beyond whitespace. On a failure nothing is written to `--out`.
- **`gen` sidecar.** The sidecar records:
  - the prompt, the flag and each reference's path and sha256
  - width, height, colour mode and the file's sha256
  - `generation_id` and the rollout path
  - `wall_seconds` and `tool_seconds`
- **`batch`.** It skips jobs whose `out` already exists, so a rerun finishes only the missing jobs. It prints one JSON line per job and a summary line. It exits 1 if any job failed.
- **`matte`, real-alpha path.** It takes this path when 5% or more of the input's pixels are fully clear. Alpha below 16 becomes 0, and alpha of 250 or more becomes 255. Pieces under 64 px are dropped.
- **`matte`, key path.** It takes this path for any other input. It measures the key from the border and flood-fills from the border. It keys enclosed near-key regions and contracts the edge by 1 px. A saturated key gets tolerance 40 and every enclosed region keyed. A neutral key gets tolerance 16, and only regions of 64 px or more are keyed.
- **`matte` report.** It reports these fields:
  - `alpha` (`real` or `keyed`), `key`, `tol` and `holes`
  - `border_within6`, the share of 1 px border pixels within 6 levels of the key
  - `background_share`, `components` and `largest_share`
  - `holes_keyed_px`, `enclosed_key_px` and `specks_dropped_px`
  - `fringe_px` and `edge_ring_shares`, which describe the outer 3 rings. For a keyed matte, a ring pixel counts when it is closer to the key than half the body's typical distance. For real alpha, it counts when its alpha is partial.

The wrapper's checks were exercised by replaying real probe rollouts with Codex stubbed out (`art-runs/yard-noir/probe/scripts/check_wrapper.py`):

- A matching call passes.
- A missing reference, an extra reference, a flipped flag and a changed prompt each exit 3.
- A change that is only whitespace passes. This is the one deviation the probe saw: Codex added a space after a newline in 1 of 34 prompts.
- A `subrouter` session with no image tool exits 2 with "the session has no image tool".

## Risks and unknowns

- **Transparency could regress.** A forum report dated 2026-10-01 says `gpt-image-2` once refused transparent backgrounds. This probe got 9 of 9, but that is one day of evidence. Step 3 of the recipe checks every image, and the blue key is the fallback.
- **The probe covers one character, two styles and one day.** The noir styles tested were A (ink) and D (silhouette). Styles B and C, gouache and cel, were not tested. The identity checklist was judged by one viewer, and RT with the flag has only 3 images.
- **Quota is measured only coarsely.** The meter has 1% resolution and stayed at 0.0% for 34 images, so it does not bound the cost of a full run.
- **Concurrency above 3 is untested.** The 6 parallel workers in SCP ran on a different setup.
