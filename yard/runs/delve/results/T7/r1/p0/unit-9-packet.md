# T7 r1 p0: unit-9-packet

The packet unit of the architect's plan. Lane: graphics (`yard-trunk-lanes/graphics`), on 1158de378. Nothing is
committed. Paths below are from the lane's root.

## What was done

**The packet in the one format.** `docs/yard/delve/style/packet-print.md` is the print's prompt packet in the format of
`yard/tools/art/packets.ts`, in `packet.md`'s words (LN31 (1)). `packet.md` is unchanged and stays the record of the
look.

- It holds the core block, the figure, card and object closings, the relic frame line, the three background lines, the
  no-text line, and a Character colours line for each figure.
- The core block is the style block alone, one for every act. A figure carries no act's block (`packet.md` section 4).
  A card or a panel carries its act's block in its brief.
- The print paints no places, so the packet has no stage line and no picture closing. The catalog refuses a plate and
  names what is missing.
- The lines the catalog has no place for are kept as labelled quotes, and a job writer reads them with `quoteAfter`:
  the figure line, the reference sentences, the facing sentence, the sun line, the empty line, the three act blocks and
  the step further.

**The proof.** Run `node art-runs/yard-delve/jobs/packet-proof.mts` from the lane's root. It exits 0, and changing one
word of the core block makes it exit 1 (tried).

- The catalog's `packetFile` finds `docs/yard/delve/style/packet-print.md` by `art.style` "print".
- `readPacket` reads every block, and each one matches `packet.md` word for word.
- A stage line and a place's closing are refused.
- `pnpm art:catalog --game delve --plan` now says "style print", with prompts. `packet.md` alone fails the reader with
  "no heading ### Core block".
- delve has no art tables yet (`yard/games/delve/art/tables.ts`, which is G1's), so the catalog itself writes no
  picture of delve's yet.

**The Starving Wolf's three poses, one batch through the art tool.**

- **How.** `art-runs/yard-delve/jobs/wolf.mts` writes the jobs. It reads every word from the packet through the
  catalog's lookup and reader, puts them in the order that made the kept creatures, and fails on `pull.py --check`'s
  banned words. It then runs `codex_image.py batch`: the idle first, then attack and hit with the idle passed by path,
  `-j 2`. `pgrep` was checked before each run, and the image lock was free. Each picture was matted with
  `codex_image.py matte`.
- **The silhouette.** The wolf is a gaunt, organic silhouette. No prompt holds "rake", "block", or any word that
  describes how it is built (LN9).
- **Pull 1, three calls.** The look was right, but vibrancy failed: chroma 34.8, against the references' 11.7 to 33.7.
  The hit came back calm-faced.
- **Pull 2, the idle only.** Chroma read 34.1 again. The cause is the keyline. A thin wolf is 20 to 23% keyline, at
  CIELAB C* 35 to 41, so the keyline alone adds 7 to 9 points of chroma. The risen stone is 4% keyline.
- **Pull 3, three calls.** I used `packet.md` section 9's own fix, more paper and fewer, fuller inks, before softening
  any ink. The wolf is now one lilac ink with form in a few indigo cut-lines, a large frost-white ruff and a pale muzzle.
  The hit's words now name a yelp, shut eyes and buckling legs. This pull passed.
- **The record.** Pulls 1 and 2 are kept in `art-runs/yard-delve/batches/t7-wolf/rejected/`.
- **Cost.** 7 image calls in all, 35 to 50 s each.

`pnpm yard art check art-runs/yard-delve/batches/t7-wolf/sprites --game delve --parts hue,vibrancy,consistency`: **PASS**

| Part | Reading |
|---|---|
| Hue | red plus orange 0.1%; dominant violet 56.4%, blue 26.6% |
| Vibrancy | chroma 30.1 (references 11.7 to 33.7); strong colour 83.2% (floor 65.7%) |
| Consistency | 3 figures, 0 faults |
| Per pose (measure.py) | idle 29.6 / 85%, attack 33.2 / 80%, hit 27.5 / 84%; figure edges 18%, 14%, 21%; one piece each, none cut by the canvas |

The coverage and busyness parts are left out on purpose. Coverage counts all 51 enemy poses of the game, and a batch
of figures holds no plate for busyness to read.

**Kept.** The matted pictures are copied unchanged to `art-runs/yard-delve/final/print/char.delve_wolf.{idle,attack,hit}.png`.
The kept cast with the wolf, `pnpm yard art check art-runs/yard-delve/final/print --game delve --parts hue,vibrancy,busyness`:
**PASS**.

| | Before the wolf (`packet.md` section 9) | With the wolf |
|---|---|---|
| Red plus orange | 1.3% | 1.1% |
| Dominant hue | violet 23.5% | violet 27.8% |
| Chroma | 29.2 | 29.3 |
| Strong colour | 70.9% | 72.5% |
| Busyness | 2.9% | 2.9%, unchanged |

On the Fell, the wolf takes lilac and frost-white, inks the night-blue ground does not take (LN16 (2)).

**The public repository.** Every sidecar and log in `batches/t7-wolf/` had home-folder paths. They now hold
repository-relative paths and `~`, as the round 3 pulls do. A grep finds no home path in my files.

## For the integrator

- **`keep.py` does not list the wolf.** `art-runs/yard-delve/style/synthesis/scripts/keep.py --check` exits 1
  ("extra char.delve_wolf.*" three times), so `style/packet/scripts/test_screens.py` fails one check. Running
  `keep.py` without `--check` deletes the three finals. Add these lines to `table()` in `keep.py`:
  `for pose in ("idle", "attack", "hit"): t[f"char.delve_wolf.{pose}.png"] = RUN / "batches" / "t7-wolf" / "sprites" / f"char.delve_wolf.{pose}.png"`.
- **`FINALS` in `client/art.tsx`** names the three finals, which exist now.
- **Height.** The wolf's alpha boxes are 1693x845 (idle), 1924x488 (attack) and 1185x738 (hit). Wren's idle box is
  470x1333. The stage needs the wolf's height as a share of Wren's. A wolf stands lower than Wren, and its body is on
  all fours.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| One core block for every act (the style block alone); an act's block goes in a card's brief or a panel's scene | `### Core block, Act N` with the act's block in it | `packet.md` section 4: figures carry no act's block, and round 3's figures were made without one | Add the per-act headings; `packet-proof.mts` names what moved |
| Character colours hold each figure's whole appearance (`packet.md`'s blocks), under the content names | Split each into G1's tables (kind and look) and a colours-only line | delve has no tables yet; the catalog finds a line by the content name | Move the look into `art/tables.ts` and cut the lines to colours |
| The object closing reuses the figure closing's words (new, untested on an object) | An empty closing | The format requires one; round 1's keepsakes had none | Edit the block |
| The wolf is one lilac ink with a large frost-white ruff | Pull 1's violet saddle (chroma 34.8), or a softened ink | `packet.md` section 9's order of fixes; pull 3's readings | Edit the Starving Wolf line, then rerun `wolf.mts` and the two batch commands |
| The wolf's prompts use the print's grammar (the figure line, the creature reference sentence), not `people.ts`'s | The catalog's figure frame and `IDLE_REFERENCE` | The kept creatures were made this way; `IDLE_REFERENCE` speaks of face, hair, hat and clothes | Build the jobs with `figurePose` |
| The hit keeps its pose: the head is thrown back over the shoulder toward the right while the body faces left | Pull it again | It reads as struck (a yelp, shut eyes, buckling legs); the facing rule is about the figure, and the body faces left | Delete `raw/char.delve_wolf.hit.png` and rerun the poses batch |

## Late notes

I read LN1 to LN35 at the start, at each append to my notes, and before finishing. No new rows were added.

- **Taken.**
  - **LN5:** the wolf's idle, attack and hit are painted for motion.
  - **LN7:** the wolf is a generic animal, an organic single silhouette, nothing from the "Belongs to one game" list.
  - **LN9:** I described the wolf by its silhouette, the banned-word lint ran on every prompt, and red plus orange is
    0.1%.
  - **LN15:** only `codex_image.py` made pictures. I checked `pgrep` before every batch, never ran login, logout or
    `sr`, looked at every picture, and measured with `measure.py`.
  - **LN16:** the wolf takes inks the Fell's ground does not.
  - **LN17:** I used the harness's tools: the catalog lookup, the art tool and the art check.
  - **LN22:** one batch, at most three images at once, before the plan ends.
  - **LN31 (1):** `packet-print.md` exists, and the proof shows the catalog reads it.
- **Not mine:**
  - LN1 to LN4, LN6, LN8, LN10 to LN14, LN19 to LN21, LN23, LN24, LN26 to LN30, LN32 and LN35 belong to other stages.
  - LN18, LN25, LN31 (2) and (3), LN33 and LN34 belong to other T7 units: the screens and grounds, engine, fight and
    pages, frames and words. My files hold prompts and no string a player reads.

## Open

1. **`keep.py` and `test_screens.py`.** `test_screens.py` fails one check until `keep.py` lists the wolf, and a plain
   `keep.py` run deletes the wolf finals. This needs two lines from the integrator (above).
2. **The hit pose.** A looker may read the wolf's hit as its Howl, because the head is up and the mouth is open. The
   stage's flash and recoil on the hit cue should tell the two apart. The lookers' play decides.

## Left

- Naming the wolf finals in `FINALS` in `client/art.tsx`, and the wolf's height share for the stage: the integrator and
  the look unit.
- The `keep.py` rows: the integrator.
- delve's art tables (`yard/games/delve/art/tables.ts`), so that the catalog writes delve's jobs itself: G1's.
- The rest of Act 1's cast and the bosses: G1's (LN22).
- `packet.md` section 9's cast numbers predate the wolf. `refs.mts` records the floor again on G1's batch.
