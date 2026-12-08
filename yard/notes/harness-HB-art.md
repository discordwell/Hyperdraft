# HB, the art tools: what changed for the graphics lane

2026-12-08. Branch `yard-hb`, the art tools' half of unit HB (the runner and the tests are the other half,
`harness-HB.md`). It closes the second game's (delve's) open asks to the harness about art, T6-screens, T6-widths,
T6-outline and T6-finals, and what would have stopped its first act's art. Progress log: `harness-HB-art.notes.md`.

## For the graphics lane, in short

| Stage work | What the tools now do, and what the stage writes |
|---|---|
| Compose screens | Put each art stage's composed screens in `art-runs/yard-<id>/final/<style>/screens/`, each with its figure mask in `screens/masks/<same name>` (figures white on black). `art.screens` (T7, G1, G3, F1) and `art.outline` (G1, G3, F1) read that folder. A stage that composed none fails `art.no-screens`, naming this. The style stage's `style/<style>/screens/` (the stop page's) is not read: it holds the alternatives shown beside the pick. |
| Hold screens to the owner's | Each screen holds at least 3.83 hues (the least of the first game's three accepted screens) and its figure band is at most their busiest read at the screen's own width: 12.06% at 1024, 11.43% at 1280, 11.22% at 1440, 10.55% at 1920, 10.71% at 2560. A screen at another width fails, naming `record.ts --screens --widths`. |
| Outlines | Each figure of a mask keeps a median difference across its edge of at least 14.5 and at most 14.6% of its edge under 10 (the weakest of the picked print's 19 figures, `packet/screens/picked`). |
| Plan a batch | `pnpm art:catalog --game <id>` paints the enemies in the poses of `yard/games/<id>/style/poses.json` (a pose the rule has no words for, a contact frame, waits until `cast.<id>.poses` gives words, and is listed). It reads the packet from `yard/games/<id>/style/packet-<style>.md` first: an art stage cannot write `docs/yard/<id>/`. Delve's `docs/yard/delve/style/packet.md` is not in the one format (`tools/art/packets.ts`: `### Core block` headings and fenced blocks), so the catalog refuses it and names where to write one. |
| Size the disk | Before it writes jobs the catalog sizes the run's disk plan at the art plan's budget (or, while the pool is the scaffold's, at the pictures it makes plus the redo allowance) and writes none when the volume does not hold it with the 5 GiB floor. `--plan` prints the plan at that figure. |
| Generate | `python3 yard/tools/art/codex_image.py batch <jobs> -j 3` as before. It now holds a machine-wide image lock (one batch at a time; a second waits, or exits 4 with `--no-wait`), and stops starting jobs after 3 fail in a row, saying why (`--stop-after`). A batch run again makes only what is missing. |
| Keep | `pnpm art:finals --game <id>` reads the game's table: `yard/games/<id>/art/finals.ts` (`finals`), else the table the catalog plans from `art/tables.ts`'s data. A figure stands at `cast.<id>.height` (a share of the hero's idle, 1 when absent; `anchor: "body"` for a beast on all fours), a bystander at `people.<id>.figure.height`; `art.finals` may give the stage, and per style drawn scales and stage cuts. Model sheets are not finals. This retires `style/synthesis/scripts/keep.py`. |
| Check | Coverage asks nothing of the scaffold's keys, and holds every content key at G3, not at G1's pilot. The art check places `piece.<id>`. |

## The asks, answered

The maintainer answers them in the trunk's `yard/` (this unit may not write the run folder):

```
pnpm yard ask --game delve --answer T6-screens --by "harness HB" --how "the art check reads a kind screen (screen.<name>, or any picture in a screens folder) whole with tools/art/check/screen.py: hues held and the figure band, against accepted.screens in the game's references (record.ts --screens); art.screens reads <art run>/final/<style>/screens at T7, G1, G3 and F1; delve's references carry the first game's three"
pnpm yard ask --game delve --answer T6-widths --by "harness HB" --how "the accepted screens are recorded at each width a game ships (1024, 1280, 1440, 1920, 2560) and a screen is held at its own width (screen.py: the cover crop's scale as a 16:9 width); measured at its own size a narrower screen reads busier still (10.6, 13.0, 16.2% at 1920, 1440, 1024)"
pnpm yard ask --game delve --answer T6-outline --by "harness HB" --how "screen.py reads each figure of masks/<file>: the CIE76 difference of local means just inside and outside its alpha edge (4 px rings, 9 px windows), median and share under 10; rule outline and check art.outline (G1, G3, F1), line from accepted.outline (record.ts --outline; delve's from its picked screens: 14.5, 14.6%); plant art.lost-outline"
pnpm yard ask --game delve --answer T6-finals --by "harness HB" --how "pnpm art:finals --game <id> reads the game's FinalsTable (yard/games/<id>/art/finals.ts, else the table its art tables' data plans); the first game's table is games/four-dollars/art/finals.ts; keep.py is retired"
```

## The proofs

| Claim | How it was checked | Result |
|---|---|---|
| The tool reads the stage's numbers | `screen.py` on the first game's three accepted screens against the style stage's `anchors.json` (`screens.test.ts`) | equal: hues 5.74, 3.83, 5.38; the band at 1920, 1440 and 1024 for each, to four places; the same sha256 |
| A narrower screen is not read as busier | the first game's office screen resized to 1024 wide: 11.29%, over the 1920 line (10.55%), under the 1024 line (12.06%); by hand, delve's picked Noon Hall fight at 1024: 11.6% | passes at its width (`screens.test.ts`, where the first game's art is on disk; the rule's own test always) |
| Each new check catches its plant | `art.screens`: the first game's B as shown (23.8% in the band) and a painted busy screen; by hand, delve's round 1 (Noon Hall 17.3% at 1440) and the tabletop alternative's homes and fights (1.7 to 3.3 hues); `art.outline`: the painted screens' figures printed in their ground's colour, and by hand every one of delve's 19 picked figures so printed | caught |
| The first game's art check is unchanged in its verdict | every art check test on a trunk-state copy of the first game's art run (materialized from the LFS store; `YARD_ART_RUNS`); `yard art check` on its kept `final/B` at the base commit and at this head; the default parts of a picture batch unchanged | 58 of 58 pass (the kept B passes, the discarded palettes fail, each old plant is caught); the two reports are the same line for line: FAIL on coverage alone, six keys, as before this unit (Benny Lusk, the Debtor, Hale's Shadow, the Runner, two sandhogs: the trunk's finals predate their pictures) |
| Finals byte for byte | the old tool and the new on the same trunk-state `raw/B`, all files and the manifest compared | see "Finals" below |

## Finals

The finals tool before this unit (`13f6cc85`) and after it, each run on the same raw pictures: the trunk's own
`art-runs/yard-noir/raw/B` and `matte/B`, materialized read-only from the shared Git LFS store (this worktree's sparse
checkout holds no raw folder, and the design branch's raw pictures are a later state). `pnpm art:finals B` (before) and
`pnpm art:finals --game four-dollars B` (after), `-j 2`, 12 and 9 minutes on a machine at load 75 to 185.

| Compared | Files | Identical |
|---|---|---|
| before against after | 456 and 456 | all 456, `manifest.json` among them; the printed report is the same but for its first line |
| the committed `final/B` against before | 459 and 456 | 448. Not the tool: the content and the tables moved since those finals were written. Six cards the content no longer has are only in the committed folder; Benny Lusk's three poses (written under his enemy id since M2) only in the new; four door-glass figures re-rendered from their parts; the manifest's `benny_lusk` entry and the backgrounds the tables now list differ. The tool before this unit makes the same |

## What would stop the second game's first act's art

| Stop | Whose | Now |
|---|---|---|
| The catalog read the packet only at `docs/yard/<id>/style/packet-<style>.md`; the style stage wrote `packet.md`, not in the one format; an act stage cannot write the game's documents | harness | fixed: read from `yard/games/<id>/style/packet-<style>.md` first; refused with where to write. The packet in the one format is the stage's (G1's pilot or its amend-packet round) |
| The catalog painted a boss's attack1, attack2 and defeat; coverage asks the pose plan's attack and contact, and defeat is made in code | harness | fixed |
| Coverage asked a picture of every scaffold key; G1's gate held every content key on a pilot | harness | fixed |
| The first game's ritual pieces (`piece.<id>`) unplaceable: its finals would fail as read in part | harness | fixed, with a class test over every file its tables name |
| The disk plan sized at a constant 100 pictures | harness | fixed in the catalog. At this volume's 13.8 GiB free, delve's plan fits at 100 pictures (needs 10.4 GiB) and is refused at 300 (needs 17.6 GiB, 3.8 short) and 450 (9.2 short): free space before G3 |
| Two batches at once on the owner's plan; a usage limit failing every job | harness | fixed (`codex_image.py`) |
| Finals for a data-table game; keep.py's renamed copies have no crop, scale, baseline or manifest | harness | fixed (`tableFromArt`) |
| No composed screens anchors or outline line in delve's references | harness | recorded by the tool (commit `47b83a9c`) |
| `yard/games/delve/art/tables.ts` (the cast's words, people, places, panels) and `art/subjects/*.json` | the stage | not written yet: until then every picture waits, listed |
| The style packet in the one format at `yard/games/delve/style/packet-print.md` | the stage | its own words are in `docs/yard/delve/style/packet.md` section 4 |
| Composed screens with masks in `final/print/screens/` | the stage | its composer exists (`style/packet/scripts/screens.py`) |
| `plants.json` lines for the new plants on delve: `"art.busy-screen": "style/draft-1/screens"` | the stage | tests give the folder directly |

## Open, for the runner's owner

- G1 cannot write `docs/yard/<id>/` (`harness/run/lanes.ts writesGameDocs`: theme stages only), yet T6-refs asks G1 to
  record `picked` again on batch 1's cast into `docs/yard/delve/style/references.json`, the file `game.json` names. The
  lane can write `yard/games/delve/style/references.json` and name it in `game.json` (both in its paths), or the runner
  lets art stages write `<docs>/style/`.
- The disk recheck runs in the catalog, which every art stage runs before it generates. A recheck at the launch of an
  art stage is one call in the runner (`harness/run`, not this unit's paths): `diskAt(manifest, diskFigure(artPlan(...),
  null))` in `tools/art/catalog.ts`.
- `harness/run/disk.ts measuredInputs` divides an art run's whole size by its finished pictures. Early in a game the
  style drafts dominate (delve: 397 MB over 31 finals, 12.8 MB a picture against the first game's 8.9).
- No stage texts for G1 and G3 (`harness/stages/`); the table above is what they would say about the art tools.
- `docs/yard/harness/BUILD.md`: this unit's row is below; the other half of HB holds that file's open edit.

> **HB, the art tools.** What the second game's style stage asked of the art tools | `tools/art/check/{screen.py,pixels,rules,batch,check,references,record,game}.ts`, `references/four-dollars.json`, `tools/art/{finals,catalog,people,codex_image.py}`, `games/four-dollars/art/finals.ts`, `harness/checks/art/{run,screens,outline,coverage}*`, `harness/plants/art/{busy-screen,lost-outline}*`, `harness/targets.ts` (art.outline), `docs/yard/delve/style/references.json` (recorded by the tool), tests beside them | HA2; M1's art check; M2's catalog | Each with a test that fails without it: a composed screen read whole against the accepted screens at its own width; a figure that loses its outline fails; the finals read a game's table (the first game's byte for byte, a data-table game painted by Pillow); the catalog paints the pose plan and finds the packet an art stage can amend; coverage asks nothing of the scaffold; the art check places the pieces; the disk plan sized at the art plan's figure; one image batch at a time. `yard/notes/harness-HB-art.md`. | Medium | HA2 |
