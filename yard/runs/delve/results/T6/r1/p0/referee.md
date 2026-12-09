# T6 r1 p0: referee

Stage T6 (style) of `delve` (*The Buried Sun*), round 1. I held the synthesis's result against every row this brief
names: the owner's row `L13-style`, the lines the stage carries (L139, P7, P13, P17), the late notes placed at T6
(LN9, LN15), the owner's late notes (LN1 to LN5, LN12), and the owner's two rows behind the gate's checks (L57,
L58). The result is the pick (draft-1, kept as the style `print`), the packet, `final/print`, the references file
and `game.json`'s `art` block, all uncommitted in the graphics lane. Paths are from that lane's root unless they
start with `run/`. I changed no code.

**In one line.** The style itself contradicts no owner row. One carried row, L139, is contradicted at this seat, and
that is the harness's to fix. Eight readings are listed for the owner to overrule. Six findings go to a fixer.

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L13-style` (owner): the picked style exists before the mechanic is designed | partly | The pick exists: `docs/yard/delve/style/packet.md`, `art-runs/yard-delve/final/print/` (31 pictures), and `game.json` `art` (run, style `print`, references `delve.json`). T3 is `pending` in `run/state.json`. The "fully illustrated and animated" half of the quote is planned: the poses in packet §8 and the full count in §11. Missing: the stage's gate fails both checks with "the game has no references recorded" (examined 0) until the harness records `references/delve.json` (ask `T6-refs`). The work is not committed yet. |
| L139: judgment stages run on the strongest model | **contradicted** at this seat | `yard/harness/brief/cast.ts:42` gives `STRONGEST = "fable"` only to a premise attack: "Every other seat runs on the session's model." This referee seat runs on Opus 5.5, not fable. The journal does not record which model ran the judges or the synthesis. The fix is in the harness's paths. |
| P7: every real defect gets a regression test | partly | The round fixed no code. It found one real defect and only worked around it: the art check passes a batch while reading only part of it (finding F1). `refs.mts` refuses such a batch, but no test and no ask exist for the check itself. |
| P13: art briefs name the existing tools and forbid new pipelines | answered, with one stand-in | Packet §10 names `codex_image.py`, `measure.py` and `pnpm yard art check`, and forbids new pipelines. draft-2's grade was dropped for this reason. One stand-in: `keep.py` copies and renames for `final/print` because `pnpm art:finals` reads only the first game's catalog. The result is not the finals tool's output (no crop, scale, baseline or manifest), and no ask was filed (F6). |
| P17: a report ends with done and open, and offers no automation | answered | The synthesis ends with "Done, and open". It offers no automation. |
| LN9: colour from sky, water, stone and glow; red plus orange and near-black printed; terrain and icons in code; no box creatures; no cube words | answered | Packet §3 takes each place's colour from sky, water, stone and glow. Red plus orange and near-black are printed for both treatments: draft-1 1.2% and 8.4%, draft-2 1.9% and 0.0%. Neither treatment is led by them. Terrain, icons, frames, stamps and chips are drawn in code. By eye, no creature is built from boxes. I scanned all 37 of draft-1's prompt sidecars and found no blocky, voxel, cube, pixel, lego, the founder's name, torch, flame, candle or fire. LN9 says "generate only what has a face", but LN15 is later and more specific and asks for generated cards, relics, the well and a panel. I read LN15 as governing. |
| LN15: what a style draft is, and what the synthesis writes | partly | draft-1 and draft-2 each hold all eight treatment items. The synthesis items are all on disk. `refs.mts --out <scratchpad>` rebuilds `references.json` identically, in `four-dollars.json`'s shape, and ask `T6-refs` is filed. Missing: draft-codex's treatment, the one that differs "from both in dominant hue and in light", was never made (F2). No looker was asked which existing game the style looks like. |
| L57 (owner verdict, carried as the gate's vibrancy and busyness): keep the vibrancy, less busy, judged on a composed screen | partly | Vibrancy: cast chroma 28.3, strong colour 72.2%, and vivid by eye. Busyness: the gate passes on three grounds drawn in code as flat bands (2.4 to 4.8%). Packet §6 replaces those grounds with a carved ground that no screen has measured. The composed fight screens, where L57 judges busy, read 9.9 to 21.0% in the figure band, and no check reads them (F3). |
| L58 (owner, carried as the gate's hue check): not orange and black; no one hue carries both light and clothes | answered | Red plus orange is 1.2%, against the references' 14.2% and the discarded 62.3% and 24.1%. Light is green, cyan and white rings; clothes are azure and violet. DESIGN 7.3's extra reading, "the treatments differ in dominant hue", is met by its label only (reading 5, F2). |
| LN1 (owner): built through the harness's own stages and tools | answered, with the P13 stand-in | Every picture came from `codex_image.py` and every measure from `measure.py` and the art check. `keep.py` stands in for `art:finals`. |
| LN2 (owner): a turn plays unlike Slay the Spire | deliberately read another way, half disclaimed | Every composed fight shows a Slay the Spire turn: hero left, enemies right, a hand of five with a cost seal on each card, End turn bottom right, and draw and discard piles. research.md's "Belongs to one game" lists that screen. Packet §7 calls the staging a placeholder but says nothing of the cost seal or the turn's furniture (F5). |
| LN3 (owner): no symbol-filling mechanic | not touched | The style adds no rule. |
| LN4 (owner): a block world of Minecraft's kind: digging, crafting, building, surviving | deliberately read another way | The theme is carried by the verbs: the cross-section dug by the player, the forge, the house raised each act, and the night. Nothing in the look is a block. The packet goes past LN7 and LN9 here: "no cell is square", and ore is "never faceted". research.md's own list offers "blocks drawn in code in our own treatment" and "a dig grid of our own design" as free to use. This is reading 2. |
| LN5 (owner direction): figures idle, react and move when they attack | answered for delve's plan | Packet §8: a breath on the idle, a painted hit with a recoil, a painted wind-up and contact for anyone armed, and a recover. Four Dollars' own animation is not this stage's. |
| LN12 (owner): no identifier carries the title or the hook | answered | The style id is `print`. Picture names use the bible's ids (`player`, `villain`, `smith`) and plain nouns. I searched the art run, the scripts, `references.json` and `game.json`: no identifier names the buried sun. |

## The readings to overrule before they are built

1. **The game's references are the maintainer's direction B.** The owner named no style for delve. The references
   file holds direction B's 23 pictures (Monument Valley, Okami HD, Hokusai, Hiroshige), and its `named.quote` says
   so plainly. Every later batch's hue line and chroma band comes from them. *Defensible:* it is the first game's
   shape, the named style's own pictures with one entry each, and under every per-picture recording draft-1 passes.
   *To overrule:* change `DIRECTION` or the sets in `art-runs/yard-delve/style/synthesis/scripts/refs.mts`, rerun it,
   and have the harness record the new file.
2. **No block anywhere in the look (LN4).** The owner said "themed around Minecraft". The packet reads that as the
   verbs only and bans even a square cell and a faceted ore. *Defensible in part:* cubes and box creatures are one
   game's signature (LN7, LN9). But research's list leaves blocks drawn in the game's own way free to use, and a
   player shown these screens would see a mountain folk myth, not a block world. *To overrule:* amend packet §1 and
   §6 to admit a block-world element of delve's own, such as cut stone courses in the cross-section or a dig grid of
   its own design.
3. **Vibrancy is read as a band with a ceiling, and the inks are softened to stay under it.** The style block keeps
   "the inks are soft and a little chalky". Under the recording now chosen, the cast has 5.4 of room under the top
   (28.3 against 33.7). The sentence stays because it is the tested block. The owner "loves the vibrancy" and has
   said the designs run too conservative. *Defensible:* it keeps the block that made the measured cast. *To
   overrule:* drop the sentence, make a small sample, and re-measure.
4. **Busyness is judged on bare grounds, not on composed screens.** L57 says "judged on a composed game screen". The
   gate reads plates, and the plates are placeholders (F3). *Defensible for the gate as it is built.* It is not yet
   true of the screens the owner will see.
5. **"The treatments differ in dominant hue" is read as met.** draft-1's cast is violet 22.7%, azure 21.8% and blue
   20.5%: violet leads by 0.9 points in a three-way cool tie. draft-2 is blue as made and azure graded. Packet §9
   states the difference as met. *Not defensible as the reading's purpose,* which is to give a real choice of hue.
   The treatment meant to give it never ran (F2).
6. **The vibrancy floor is set on the 20 pictures it judges.** At T6 it cannot fail: the floor is the cast's mean
   less two standard errors. It binds later batches, and there Wren's own pictures (55 to 66%) sit under 66.7%.
   *Defensible:* it is `record.ts`'s rule, and `T6-refs` asks for the floor to be recorded again on batch 1.
7. **The intro's splinter stays small.** judge-bold wanted the sun to lead the first frame. Story 5.3 says T6 keeps
   it small and white, and the packet leads the frame with drawn white rings instead. *Defensible:* the story
   section says so in those words.
8. **The screens are a Slay the Spire turn (LN2).** This is a placeholder, but only the staging is disclaimed (F5).

## Findings for a fixer

Severity is `worst`, 1 to 5, higher is worse.

- **F1 (3). The art check passes a batch it mostly cannot read.** I ran `pnpm yard art check
  art-runs/yard-delve/style/draft-1/raw --game delve --refs docs/yard/delve/style/references.json --parts
  hue,vibrancy,busyness`. It exits 0, "PASS". Its cast is 2 of the folder's 28 pictures (the two model sheets). Its 18
  figures and the intro (`wren.idle`, `stone.hit`, `keld.idle`, `intro.well` and the rest) parse as
  "other" and are not named. Busyness says "no plates in the batch", and the batch still passes.
  This is the harness's own rule broken: a check that looked at too little has not passed. `batch.ts` is in no
  lane's paths. *Fix:* file an ask to the harness that the check names every file it reads as "other" and fails a
  part that read nothing. Its regression test is this folder, which passes today.
- **F2 (3). The round's third treatment is missing.** DESIGN's T6 row asks for three or four style packets that
  differ in dominant hue. LN15 asks draft-codex to differ "in dominant hue and in light". Only two cool treatments
  exist, and packet §9 says they differ (reading 5). *Fix:* amend packet §9 to give the hue numbers and say that
  violet leads azure by 0.9 points, so the two treatments share one hue family. List the missing third treatment
  as open for the owner's first stop.
- **F3 (3). The busyness pass rests on placeholder grounds.** Packet §9's busyness reading (4.8%) is on flat bands.
  §6 says those bands will be replaced by a carved ground, keyline-edged with cut-lines, that no screen has drawn.
  The composed fights read 9.9 to 21.0% in the figure band. *Fix:* draw the carved ground for one place in code.
  Measure it as a plate and inside a composed fight. Until then, say in §9 that the pass is on the placeholder.
- **F4 (2). L139 is contradicted at the judgment seats.** `cast.ts` runs judges, synthesis and referee on the
  session's model, and this seat runs on Opus 5.5, not fable. *Fix:* an ask to the harness that judgment seats take
  `STRONGEST`, and that the journal records each seat's model.
- **F5 (2). Packet §7 disclaims the staging but not the rest of the turn.** The cost seal on every card, the hand
  of five, End turn and the piles are the reference game's turn. LN10's bench, for example, has no energy and costs
  a card by its width. *Fix:* one sentence in §7 saying that these are the client's placeholder too and that T3
  owns them.
- **F6 (2). No ask covers `pnpm art:finals` for a second game.** `keep.py` stands in, and `final/print` is a
  renamed copy, not finals. *Fix:* file the ask (finals read a game's own table) so that G1 does not inherit the
  stand-in.

## By eye

I opened the contact sheet (`style/draft-1/contact/all.png`), the Act 1 fight with the rim, the Noon Hall fight, the
cross-section and the home. I agree with all three judges: the figures are vivid and cool under one indigo keyline,
the creatures are single organic shapes, Wren and Stowe each keep one face, and the style looks like its own game and
like no block game. Four things the judges did not settle:

- Keld still holds a spanner, in `final/print/person.smith.png` and on the home screen. The tongs clause is untested.
- The drawn grounds are flat bands. Each fight reads as one hue family: the Fell blue, the Noon Hall violet. The
  packet's only guard is "keep the moss green and the brine cyan in every screen's light".
- The moonlight rim works on the measure (33.2% lost to 3.2%). By eye it is a jagged pale edge, nearer an electric
  outline than moonlight. G1's packet looker should judge it.
- The cards' cost seals and the screen's furniture are the reference game's (F5).

## What I ran

- `python3 art-runs/yard-delve/style/synthesis/scripts/keep.py --check`: "final/print matches the table".
- `pnpm yard art check art-runs/yard-delve/final/print --game delve --refs docs/yard/delve/style/references.json
  --parts hue,vibrancy,busyness`: PASS with exit 0. Red plus orange 1.2% against 14.2%. Chroma 28.3 in 11.7 to
  33.7. Strong colour 72.2% against 66.7%. Busiest plate 4.8% against 6.55%.
- `pnpm yard check --stage T6 --game delve --runs <scratchpad>`: both checks fail, examined 0, "the game has no
  references recorded". Both read `final/print`.
- `node art-runs/yard-delve/style/synthesis/scripts/refs.mts --out <scratchpad>`: identical to
  `docs/yard/delve/style/references.json`.
- `npx vitest run` in `yard/tools/art/check`: 14 pass, 10 skipped.
- F1's command above, and the same command on `style/draft-1/sprites`, which reads nothing and fails as it should.
- The packet's names against research.md's "Belongs to one game". None is listed except generic words (Rest,
  Trade, Forge, Dig, well, bell), which the list allows in their plain sense.

The lane's tree is as I found it: `game.json` modified, `art-runs/yard-delve/` and `docs/yard/delve/style/` new.

## Late notes

LN1 to LN15, as they stood at my last read.

| Row | Status | How |
|---|---|---|
| LN1 | taken | Held in the table: answered, with the `keep.py` stand-in. |
| LN2 | taken | Held: read another way, half disclaimed (F5). |
| LN3 | not mine | T3's mechanic. The style adds no rule. |
| LN4 | taken | Held: read another way (reading 2). |
| LN5 | taken | Held: answered for delve's pose plan. Four Dollars' animation is not this stage's. |
| LN6 | not mine | T1's research. |
| LN7 | taken | The packet's names and prompts checked against the list and the banned words. |
| LN8 | not mine | T2's story. |
| LN9 | taken | Held: answered. Sidecars scanned. LN15 governs where the two differ. |
| LN10 | not mine | T3's. Cited only as evidence for F5. |
| LN11 | not mine | T1's. |
| LN12 | taken | Held: answered. Identifiers searched. |
| LN13 | not mine | T2's. |
| LN14 | not mine | T2's. |
| LN15 | taken | Held: partly (F2, no blind looker). Its synthesis items verified on disk. |

## Done, and open

**Done.** I held the result against fifteen rows. I re-ran the kept style's art check, the stage's gate, the
references build and the art check's tests. I found one defect in the art check and proved it with a command. I
listed eight readings for the owner and six findings for a fixer.

**Open, worst first:**

1. The T6 gate fails until the harness records `references/delve.json` (`T6-refs`).
2. F1 to F6, above.
3. Four new packet rules are untested by a picture: the carved ground, the card closing, Keld's tongs, and the
   sheets for Amos and the Tor.
4. No looker has been asked which existing game the style looks like.
5. The floor of 66.7% sits above the player's own pictures. It waits on batch 1 (`T6-refs`).
6. On the base: `codex_image.py`'s sidecars record absolute home-directory paths. The first game's art run commits
   984 such files.
