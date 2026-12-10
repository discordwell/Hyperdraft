# T6 r1 p0 synthesis: the style, picked

Stage T6 (style) of `beast` (*Everybody Back In*), round 1, 2026-12-10. Work is in the graphics lane
(`yard-trunk-lanes/graphics`, branch `yard/beast/T6`), uncommitted. Paths are from that lane's root unless they start
with `run/`.

**In one line.** The kept style is `gloss`: draft-2's ink line and its bet (a plum Beast, and a hot pink that is his
alone), on draft-1's bright, cold, tiled Site, with a Beast who has no horns. It is painted. The stage's gate passes
on it, and so does the art check on all ten composed screens.

## The pick

**Draft-2, *Gloss Paint and Chalk*, as the base.** Two judges of three rank it first. The third (buildable) ranks the
built draft first by its lens alone and says: "If the kept style is painted, keep draft-2 and graft from draft-1."

- It is the only draft that made a bet and paid for it: the Site gives up hot colour so that one person can have it.
- Its faults were in things code and a few pictures can change: a dark panel, flat grounds of one hue, a grey suit,
  a pair of horns. Draft-1's faults were its fur and its one family of hue, which were the treatment.

The kept style is not draft-2 as drafted. It takes the bold judge's whole bet: draft-2's hot hero on draft-1's bright
washable building.

| | draft-2 as drafted | `gloss`, kept |
|---|---|---|
| Hues a composed screen holds (line 3.83) | 1.28 to 3.34 | 4.26 to 5.28 |
| A fight's figure band at 2560 wide (line 10.7%), with the figures standing in it | 9.3% to 15.8% (buildable's reading) | 8.0% to 10.3% |
| Strong colour, the cast | 23.0% | 39.8% |
| Chroma, the cast (band 8.7 to 26.5) | 15.0 | 18.2 |
| Weakest outline: median, share of the edge under 10 | 14.1, 25% | 17.7, 6% |
| Near-black on a fight | a dark panel under 40% of it | none drawn; no panel |

**Painted, not built (LN16).** The story puts most of the Beast in his face. A flat line carries a grin, a wince and a
sulk, and all three are in the kept pictures. The comedy is a cartoon monster; the horror is an ordinary official
building in plain light. Flat painted figures on flat drawn rooms are one finish. A built style spends nothing from
the image plan and is made again byte for byte, which this one is not; that is the cost.

## What I took from each draft, and what I dropped

**From draft-2 (the base).**

- Took: the bottle-green ink line and flat gloss paint (the style block, with a new palette); plum fur; the pink that
  is his alone, on chalk, tallies, tags and a rare card's tag; the kennel dog, the office guard and Nan (painted again
  from the kept packet); the Counting Man seen close from behind; the card as a glyph and a number with a punched
  rarity tag; the honest mask; the home's wall of tallies, the camera and Nan's shadow; the Beast's defeat as a sulk
  on the floor; three keepsakes (carried as they are).
- Dropped: the horns and the round nose (both judges who weighed it); the grey suit and the grey Porter; the dark
  panel; green on green; mint moths on a mint wall; `sprites.py`, which recoloured figures in code after the tool
  leaked his pink; figures stood above the rows the check reads; six buttons at home.

**From draft-1, *Tiled*.**

- Took: the Beast's outline (a mop of fur with no neck); the washable tiled building in plain light with nothing
  hidden in shadow; light screens with the hand on the room's floor; the Porter in violet; the fence walker (its three
  pictures carried as they are); the cage with a full ink line round its base; `poses.json`'s shape; the plate under
  a figure and the intent over its head; the home's three services; grounds saved as place pictures; the finding that
  blue-leaning colour words come back azure.
- Dropped: the cream Beast in his wall's colour; lemon as his colour; the white rim on every figure; fur drawn as
  many small locks; rules text on a card; the mesh of the Yard; the cage read as the figure when it was drawn apart
  from it.

**From draft-codex, *Cold Porcelain*.**

- Took: the cage as the `defeat` pose, which the stage plays today with no ask; the sample cards' names, which are
  the formats themselves (*Hundred Days*, *Enormous Tip*, *Last to Leave*); the heading "Belongs to one work", which
  the names check spares; a "Decided here" section with how to overrule each choice; costs counted by kind.
- Dropped: built figures for this game; one hue for cast and ground; fights with no cage; statuses as words.

**New in the kept style, from no draft.**

- His suit is the Site's own teal, with the number scrubbed over in his chalk and his fingertips pink.
- The hall moth is cream and lemon, so it shows on a green and cyan wall.
- His pink is out of the core block. No other figure's prompt names it, and none came back wearing it.
- A ground carries no ink line where figures stand, and its wall meets its floor by hue, not by a line.
- Each plate holds inks of its own, so no screen is one hue.
- His colour grows: a shut door keeps his chalk, the Yard's fence has his cages, the top bar counts in his marks.

## Where the judges disagreed, and what I decided

| Question | The judges | Decided | To overrule |
|---|---|---|---|
| The base | rows and bold: draft-2. buildable: draft-codex, by its lens alone | draft-2, painted | name another style in `yard/games/beast/game.json`; the three drafts are on disk |
| The horns | rows: drop them, a new sheet. bold: a nearness to remove, not a taking | dropped, with the nose; draft-1's outline | the Beast's `look` in the art tables, then his five pictures again |
| His colour | bold: pink. Two drafts chose lemon | pink; lemon is the Site's hazard yellow and the moth's wings | "Character colours" in the packet, `PINK` in `compose/kit.py` |
| The pink held off others | bold: keep the recolour in code and extend it. rows and buildable: drop it, hold it in the words | in the words: the core block does not name it | none needed; a figure that comes back pink is painted again |
| The cage | rows: draft-1's cage, read as the figure. buildable: that changed what is measured; a `defeat` picture needs no ask | the cage is painted in the `defeat` pose, so it is the figure | `CAGED` in the art tables, `poses.json` |
| Rarity | rows and bold: chalk tallies on the frame, or the tag. buildable: the punched tag | the punched tag | `card` in `compose/kit.py` |
| How many poses | bold: seven a figure if the plan allows. The drafts: three | four painted for an enemy (idle, attack, hit, defeat), a contact frame for a boss | `yard/games/beast/style/poses.json` |
| The hues line | buildable: widen the colours, or record screens of beast's own | widened; the first game's line is carried | `docs/yard/beast/style/references.json`, `compose/refs.mts` |

## What I made

| Part | Where |
|---|---|
| The packet, in the one format | `docs/yard/beast/style/packet-gloss.md` |
| The manifest's art: run, style `gloss`, references, table | `yard/games/beast/game.json` |
| The art tables: the sample cast, the intro's first picture, cards and keepsakes ahead of the content | `yard/games/beast/art/tables.ts` (and `tsconfig.json`) |
| 31 kept finals and their manifest | `art-runs/yard-beast/final/gloss/` |
| The raw pictures, the jobs, the one set aside | `art-runs/yard-beast/raw/gloss/`, `catalog/gloss/`, `rejected/gloss/` |
| The pose plan as data | `yard/games/beast/style/poses.json` |
| Ten composed screens with figure masks | `art-runs/yard-beast/style/gloss/screens/` |
| The references file, in the art check's shape | `docs/yard/beast/style/references.json` |
| The scripts: grounds, screens, references, a test | `art-runs/yard-beast/style/gloss/compose/` |

- **Figures:** the Beast (a sheet; idle, attack, hit, defeat), the Porter (a sheet; idle), a hall moth (idle, attack,
  hit, and in its cage), an office guard, a kennel dog and a fence walker (idle, attack, hit each), Nan.
- **Pictures:** four cards, three keepsakes, the intro's first picture.
- **Plates, drawn in code:** the Deep Cells, the Offices, the Yard, his block.
- **Screens** at 2560 x 1440 and 1024 x 768: a fight in each act's place, the run, the home.

**The route is the art tool's own.** `pnpm art:catalog --game beast gloss` wrote the jobs from the packet and the
tables. `codex_image.py batch` painted them. `pnpm art:finals --game beast gloss` matted and sized them and wrote the
manifest. No job was written by hand.

**Cost.** 24 sessions of the image tool, three at once, each 35 to 68 seconds. 23 pictures were kept. One card was
set aside: it came back with pink tallies because the card closing named his pink, and the closing no longer does.
Six pictures are carried from the drafts.

## Checked

- **The gate**, with its verdicts written to my scratch folder (`--runs`): `art.hue-spread` pass (examined 19),
  `art.vibrancy-and-busyness` pass (examined 23).
- **The art check on the finals:** pass. Red plus orange 0.0% of the cast (references 12.5%). Dominant hue cyan
  13.4%, then magenta 7.4%, yellow 5.7%, emerald 4.2%. Near-black 9.1%. Chroma 18.2 (references 8.7 to 26.5).
  Strong colour 39.8% (the floor it sets: 27.2%). The busiest plate 3.9% (line 6.6%). Consistency: 19 figures, 0
  faults.
- **The art check on the ten screens:** pass. Hues 4.26 to 5.28 (line 3.83). Fights 8.0% to 10.3% at 2560 wide (line
  10.7%) and 8.8% to 10.8% at 1024 wide (line 12.1%). 26 figures keep their outline; the weakest is the fence walker
  in the Yard at 1024, median 17.7 with 6.0% of its edge under 10.
- **The references file is what its script writes:** `node art-runs/yard-beast/style/gloss/compose/refs.mts --check`.
- **The tools read it.** `readPacket` reads the packet. `posePlanOf` reads the plan. The catalog and the finals tool
  ran from the tables.
- **Names:** `belongs.py check` and `entries.py check` exit 0 on the packet, the tables, the composing scripts and
  the jobs.
- **`compose/test_style.py`:** ok. It holds the catalog's names, a mask for every screen, the pose plan's shape, the
  manifest and the references, that no other figure wears his pink (draft-2's raw dog reads 1.29% and would fail),
  and that no text file names an account's folder.
- **`pnpm game --game beast`:** ok in 75.7 s, with `tsc games/beast/art` in it. `pnpm gfx --game beast` cannot run:
  beast has no client until T7, and the stage's end skips it for that reason.
- I opened every new picture and every screen at both sizes.

## Late notes

LN6 to LN16, as the file stood at my last read.

| Row | Status | How |
|---|---|---|
| LN6 | taken | The Beast is a monster of the game's own who cages: his pictures, the cage as every enemy's defeat, his tag on it. |
| LN7 | taken | Day marks: chalk tallies on his wall, on shut doors and on a keepsake; a card named *Hundred Days*. |
| LN8 | taken | The screens show caging, not escape: a caged moth in the first fight, his cages along the Yard's fence, the gate held by the Porter. |
| LN9 | not mine | The genre is T1's and T3's. The style draws the screens the story lists. |
| LN10 | taken | The four sample cards are named for formats. The real names and abilities are T3's and A3's. |
| LN11 | taken | The Site plays it straight in its colours and its plain light; the Beast is the one hot thing in it. |
| LN12 | taken | (1) No real face, name, mark or brand; the horns are gone; the names check passes. (2) No entry of the wiki is drawn. (3) Defeat is a cage. (4) Nothing real is mocked. |
| LN13 | not mine | T3's mechanic drafts. |
| LN14 | not mine | T4's mechanic module. |
| LN15 | not mine | T2's third round. |
| LN16 | taken | Scratch in `beast-T6-r1-synthesis`; the gate run with `--runs`; no process left; one batch at a time, three at once; painted, and why, above. |

## Asks

- Filed, to the harness: `T6-cage-stays` (a defeat look that holds the pose, and a drop from above if T3 wants one);
  `T6-sidecar-paths` (`codex_image.py` writes absolute paths into each picture's provenance file).
- Still open from the drafts' seats: `T6-art-hint`, `T6-batch-orphans`.

## Decisions the owner would have been asked

1. **The pick:** draft-2's line and bet on draft-1's bright Site, kept as `gloss`. Other choice: draft-1 or the built
   draft as drafted. Evidence: two judges of three; the table above. To overrule: name another style in `game.json`.
2. **Painted, not built.** Other choice: built, at no cost to the image plan. Evidence: the story's "most of what he
   is shows in his face"; two judges. To overrule: build from `yard/games/beast/art/built/draft-codex/`.
3. **The Beast has no horns and no nose, and wears the Site's teal.** Other choice: draft-2's horned Beast in grey.
   Evidence: two judges found him near a film's monster on the research's list. To overrule: his `look` in the art
   tables and his line in the packet, then five pictures.
4. **Pink is his; lemon is the Site's.** Other choice: lemon, which two drafts chose. Evidence: pink is opposite the
   Site's green and cyan and lemon is their neighbour; the story leaves the choice to this stage. To overrule: the
   packet's "Character colours".
5. **A caged figure is one painted picture, its `defeat` pose.** Other choice: a cage drawn in code over an idle.
   Evidence: the stage plays a `defeat` pose today; the drawn cage hid its figure's edge in both painted drafts. To
   overrule: `CAGED` in the art tables.
6. **Four painted poses an enemy.** Other choice: three, as the drafts planned, which is a quarter fewer figure
   pictures. To overrule: `poses.json`.
7. **The references are the research's 41.** Other choice: one direction's own. Evidence: every draft and judge was
   read against the 41; the owner named no look. To overrule: `compose/refs.mts`.
8. **The plates' line and the screens' lines are the first game's, carried.** The owner has accepted no screen of
   this game. The strong-colour floor and the outline line are this style's own. To overrule: `record.ts --screens`
   on screens the owner accepts.
9. **The Yard's sky goes blue-violet at the hill's edge, and the gatehouse is the Site's green.** A Yard of night
   blue alone held 2.5 hues. Other choice: blue alone, under the line. To overrule: `DUSK` in `compose/kit.py`,
   `yard` in `compose/grounds.py`.
10. **The Porter's buttons are silver; the story says brass.** A warm metal came back gold in the drafts. To
    overrule: his line in the packet.
11. **Six pictures are carried, not painted again:** the fence walker's three (draft-1) and three keepsakes
    (draft-2). To overrule: delete them from `raw/gloss` and run the catalog's jobs.
12. **The enemies' ids in the art tables are this stage's** (`hall_moth`, `office_guard`, `kennel_dog`,
    `fence_walker`). The pool names its own; the art stage after it moves the rows.
13. **I rewrote absolute paths in the drafts' files too** (87 provenance files, 6 measure outputs): the repository
    is public and the stage's end commits them.

## Done

- Picked one treatment and grafted from the other two.
- Wrote the packet, the manifest's art, the art tables, the pose plan and the references file.
- Painted 23 pictures through the art tool, finished 27 finals, drew four plates, composed ten screens.
- Measured everything with the art check, ran the gate, and wrote a test of the style's files.

## Open, worst first

1. Two wide fights sit close under the busy line: the Deep Cells 10.3% and the Yard 10.1% against 10.7% at 2560
   wide. A third enemy or a busier figure crosses it.
2. A caged figure leaves the stage after its defeat, and no cage is seen arriving, until the shell has a look for it
   (`T6-cage-stays`).
3. The strong-colour floor is low, 27.2%, because the cast's pictures spread wide: the Beast and the Porter are
   strong, the dog and the guard are pale. It is set on 19 pictures and is recorded again when the cast is whole.
4. The Beast's likeness across pictures rests on the eye: the art check finds no face on fur.
5. The fence walker's three pictures are in draft-1's hand, not painted from the kept packet.
6. The tool returns card pictures at 16:9 and 2:1, not the catalog's 3:1. The finals tool keeps them whole and warns.
7. On the base: `codex_image.py` writes absolute paths (`T6-sidecar-paths`); a stopped batch leaves its sessions
   (`T6-batch-orphans`); the gate's hint for a game with no art block misleads (`T6-art-hint`).

## Left

- Ruth, Gus, the Director and the Counting Man as figures are not painted. The Porter has only his idle.
- The guard, the dog and the fence walker have no caged picture yet. No boss has a contact frame.
- The intro's second and third pictures, the seams, the ending and the loss are not painted.
- No screen is composed into `final/gloss/screens/`: T7 photographs the client's own there.
- The skin and the client are T7's: the plates as backdrop pictures, the light interface, the card.
- Rain in the Yard is not drawn.
- The cards' names and numbers on the screens are stand-ins for T3 and A3.
- The three drafts stay in `art-runs/yard-beast/style/` (222 MB) as the alternatives the pick was made from.
