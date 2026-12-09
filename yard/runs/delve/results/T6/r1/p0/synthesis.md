# T6 r1 p0: synthesis

Stage T6 (style) of `delve` (*The Buried Sun*), round 1. The pick is **draft-1, the myth told in prints**, kept as the
style `print`. Work is in the graphics lane (`yard-trunk-lanes/graphics`), uncommitted. Paths below are from that
lane's root unless they start with `run/`.

## What is on disk

| Path | What |
|---|---|
| `docs/yard/delve/style/packet.md` | The style packet: the look, the inks, each place, every prompt block, one face a person, what is drawn in code, the screens, motion, the gate's readings, the tools, the cost, the names |
| `yard/games/delve/game.json` | `art`: run `art-runs/yard-delve`, style `print`, references `delve.json`, table `content` |
| `art-runs/yard-delve/final/print/` | The kept style: draft-1's 28 kept pictures and its three grounds under the catalog's names (31 files) |
| `docs/yard/delve/style/references.json` | The references and anchors, in `four-dollars.json`'s shape, for the harness to record (ask `T6-refs`) |
| `art-runs/yard-delve/style/synthesis/scripts/` | `keep.py` (builds `final/print`; `--check`), `refs.mts` (writes the references file with the art check's own functions), `rim.py` (the rim graft, measured) |
| `art-runs/yard-delve/style/synthesis/screens/`, `measure/rim.json` | The Act 1 fight as drawn and with the rim, both sizes, and the outline readings |
| `run/asks.jsonl` | `T6-refs`, `T6-poses`, `T6-plant` (to the harness) |

## The pick

All three judges rank draft-1 first, draft-2 second, and draft-codex absent. DESIGN 7.3 has the panel pick among
treatments that pass, never by the best measures, so the panel's order stands. By my own look at both contact sheets
and both drafts' fight screens, the order is the same:

- draft-1's figures are vivid and cool, with one indigo keyline and organic single-silhouette creatures. Wren and
  Stowe are each one face across their pictures. It looks like no block game and not like the first game.
- draft-2's screens are the calmer and more of a piece, but its cast is pastel at the source (chroma 10.4). Its
  heroine and villain are the palest figures on the board, and its colour comes from a grade in code that no art tool
  has.

draft-codex never produced a picture or a document. Nothing is taken from it.

## What I took, and what I dropped

**From draft-1, kept whole:** the style block, word for word (it is the block that made the measured cast). Also kept:

- the indigo keyline and no black
- the ink table, with gold only at the sun's heart
- each place's ground, dark and light
- the appearance blocks
- the creatures
- the cross-section as rounded pockets and carved passages, with no grid
- the Hanging House
- intent stamps (glyph and number, dashed `?` unread)
- status chips (glyph and numeral)
- rarity cut into the frame's shape
- the pose plan
- the cost count
- the empty line ("No person is seen anywhere")
- the prompt lint

**From draft-1, changed:**

- **File names.** The pictures were renamed to the catalog's names, because the art check read `wren.idle` and
  `ground_fell` as "other", outside every reading.
- **The pose plan.** "Scarf or coat lag" is dropped, because the stage draws one sprite a pose. The print's
  defeat-slip is built as two tinted copies.
- **Keld's block.** It now says what tongs are.
- **Amos and the Great Tor** get the features that set them apart from Stowe.

**From draft-1, dropped:**

- "give bright creatures paler skins": see decision 5.
- the intro's tiny light: see decision 8.

**From draft-2, grafted:**

- **The moonlight rim on a figure past the light.** Proved on draft-1's own composer (below).
- **The busyness rule for grounds:** larger shapes, no grain, cut-lines near the ground's own value. It now governs
  the carved ground.
- **"One strong colour on each large part; small parts plain"**, in the new card closing, to cut the cards' 42 to 46%
  edge share.
- **The prompt lint's two more words**, lego and the founder's name.
- **The bell as a sound**, not a drawing.
- **Its raw cast as delve's dull plant** (ask `T6-plant`).

**From draft-2, dropped:**

- the chroma grade (not in any art tool, fitted to its batch)
- the pastel paint words
- the disc stacks with no numeral
- the tilt-shift blur
- the bell on a post
- the grid of rounded squares on the run screen
- the anvil
- lemon on costumes and pips
- Keld mirrored in code
- staging in depth as a style rule (it stays a candidate for T3)

## Where the judges disagreed, and my decision

1. **Which recording of the references sets the vibrancy band.** It flips both drafts' verdicts.
   - *Decision:* direction B's own 23 pictures, one entry a picture. That is the first game's recording: the named
     style's own pictures, one entry each, in the same file shape. It gives 11.7 to 33.7, with draft-1 at 28.3.
   - It was not chosen to pass the pick. Under it, draft-2 as made also fails its own direction's band, so the
     ranking is the same under every recording.
   - *To overrule:* change `DIRECTION` or the sets in `refs.mts`, rerun it, and the harness records the new file.
2. **Chroma headroom.**
   - judge-rows wanted the cast brought down to about 24. judge-bold wanted no averaging down, and more paper inside
     the figure.
   - *Decision:* keep the tested style block as it is, and add no "paler skins". If a batch drifts over the top, use
     the eel's route (more paper, fewer and fuller inks) before softening any ink. Without the chalky sentence,
     draft-1's first sheets ran 29.5 and 37.8.
   - *To overrule:* edit the style block in the packet, then re-measure.
3. **Statuses.**
   - judge-bold took draft-2's disc stacks. judge-buildable showed that `screen.glyphs` fails a status with no
     numeral.
   - *Decision:* draft-1's chips, always with a numeral.
   - *To overrule:* draw the stack with the numeral on its top disc.
4. **Staging.**
   - judge-buildable preferred draft-1's left and right, the client's row as it stands. research.md lists that exact
     screen as the reference game's, and fork K29 is T3's.
   - *Decision:* staging is not part of the style. The packet's screens use the client's row as a placeholder.
   - *To overrule:* T3's plan says where figures stand.
5. **The intro's light.**
   - judge-bold wanted the splinter made big. The story (5.3) says T6 keeps the splinter and the sun small and white.
   - *Decision:* the splinter stays small, and its light leads the frame as large flat white and pale-sky rings drawn
     in code.
   - *To overrule:* amend packet section 6.
6. **The grounds.**
   - judge-bold wanted the print carried into the room. judge-rows wanted the grounds calm.
   - *Decision:* both. Draw the ground in the print's finish (keyline, a second ink, carved cut-lines), in large
     shapes, at or under the busyness anchor. This is untested.

## Verified

- **`final/print` matches its table.** `python3 keep.py --check` passes.
- **The art check passes the kept style.** I ran `pnpm yard art check art-runs/yard-delve/final/print --game delve
  --refs docs/yard/delve/style/references.json --parts hue,vibrancy,busyness`. It exits 0, and all three parts pass:

  | Part | Reading |
  |---|---|
  | Hue | red plus orange 1.2% against the references' 14.2%; dominant violet |
  | Vibrancy | chroma 28.3 inside 11.7 to 33.7; strong colour 72.2% against the floor of 66.7% |
  | Busyness | the busiest plate 4.8% against 6.55% |

- **The stage's gate reads the kept finals, and only the harness's file is missing.** I ran `pnpm yard check --stage
  T6 --game delve`, with its verdicts written to the scratchpad. Both checks now read `delve's kept finals
  (final/print)`, and both fail on "the game has no references recorded", examined 0. That waits on ask `T6-refs`.
- **The references file is right.** `refs.mts` reproduces the judges' numbers: the band at picture grain, chroma 28.3,
  and a floor of 66.7%. It refuses a kept batch with a picture the check reads as "other". Pointed at draft-1's
  sprites under their old names, it exits 1 and writes nothing.
- **The rim works.** `rim.py` rebuilds draft-1's Act 1 fight, pixel-identical to draft-1's own screen. The arrival's
  lost outline drops from 33.2% to 3.2% at 1440x900, and from 30.3% to 0.0% at 1024x768. I opened the rimmed screen:
  the arrival reads as a shape in moonlight, and its stamp stays unread.
- **Draft-2's raw batch fails, as a plant should.** It fails vibrancy against delve's references: chroma 10.4, strong
  colour 11.1%.
- **Tests on the lane at this head.** `packages/core` manifest: 14 pass. `tools/art/check`: 14 pass, 10 skipped. No
  TypeScript in the workspace changed. No loop step needs a game's `art` part, and the story checks read no art for
  delve (it has no row in their table).

## Late notes

LN1 to LN15, as they stood at my last read:

| Row | Status | How |
|---|---|---|
| LN1 | taken | The stage ran through the harness's tools only. |
| LN2 | taken | The packet leaves staging to T3 and names the reference game's screen. |
| LN3 | not mine | It is T3's mechanic. |
| LN4 | taken | The style serves digging, building and the night without the founder's look. |
| LN5 | taken | The pose plan is set from the start. Four Dollars' own animation is not this stage's. |
| LN6 | not mine | It is T1's. |
| LN7 | taken | The names were checked against the list, and the prompt lint is in place. |
| LN8 | not mine | It is T2's. The cross-section draws the run's own layer. |
| LN9 | taken | Red plus orange is 1.2% and near-black 8.4%. Terrain and icons are drawn in code, and no creature is made of boxes. |
| LN10 | not mine | It is T3's. Light is drawn as countable rings. |
| LN11 | not mine | It is T1's. |
| LN12 | taken | No identifier carries the title or the hook. |
| LN13 | not mine | It is T2's. |
| LN14 | not mine | It is T2's. The packet draws its built things with no flame. |
| LN15 | taken | All of its synthesis items. |

## Done, and open

**Done.** I picked draft-1 and said what is grafted and what is dropped. I wrote the style packet, named the art run
and the kept style in `game.json`, and built `final/print`. I wrote the references file in the first game's shape and
asked the harness to record it. I proved the rim graft, and filed asks for the plant and for the poses.

**Open, worst first:**

1. **The T6 gate fails until the harness records `references/delve.json`** (`T6-refs`).
2. **The floor (66.7%) is set on 20 pictures.** Wren's own pictures read 55 to 66%, so a batch heavy in people can
   fall under it. The packet keeps batch 1's mix, and `T6-refs` asks for the floor to be recorded again on batch 1.
3. **Four new rules are untested by a picture:**
   - the carved ground
   - the card closing
   - Keld's tongs
   - the sheets for Amos and the Tor
4. **The round had no third treatment.** draft-codex was never made, so two cool neighbours were compared.
5. **No blind looker** has been asked which existing game this looks like.
6. **Three things wait on the harness:**
   - the art check's poses (`T1-art-poses`, forwarded as `T6-poses`)
   - delve's plants (`T6-plant`)
   - an outline reading (`T6-outline`)
7. **`pnpm art:finals` reads the first game's catalog.** `keep.py` copies delve's finals until it reads a game's own
   table.
8. **On the base:** `codex_image.py`'s provenance files record absolute machine paths.
