# T6 r5 p0: referee

Stage T6 (style) of `delve` (*The King Below*), round 5. LN61 set the round: the seven findings of round 4's referee
and nothing else. I held the amended style, `voxel`, against the owner's rows, the late notes placed at T6 (LN9, LN15,
LN16, LN18, LN48, LN60, LN61), the carried lines and the story's light and dark. The result is uncommitted in the
graphics lane (`yard-trunk-lanes/graphics`). Paths are from that lane's root unless they start with `run/`. I changed
no code, and the lane's tree is as I found it (37 status lines before and after).

**In one line.** All seven findings are fixed on the pick, each with a test, and the gate passes in the lane. No row is
contradicted. Three smaller findings go to a fixer: the worst is the founder's ore block, still drawn on the picked
run screen, which round 4 missed. Fifteen readings are listed for the owner: round 4's ten stand, and this round adds
five.

## The seven findings, held

| Finding | Verdict | What I saw |
|---|---|---|
| F1, the dark against its rule | fixed | Meadow: no light laid, the front wolf read, the wolf behind dimmed with a shut eye, the Lampstone in the hand. Stair: a Lampstone on the row, no fang chip. Old Country: a Lampstone on the row, all three intents read. `dark_faults()` is empty, and the test plants three faults and sees all three. Two readings come with it (R11, R12). |
| F2, one blue stone under every hand | fixed on the pick; short on the asked step at its largest size (G2) | By the art check's measure the lowest fifth of the pick's fights leads emerald, cyan, violet at both sizes. The whole screens lead azure (emerald one to four points behind), cyan, violet. |
| F3, the seam as flecks | fixed on the fights; not on the pick's run (G1) | The seam's block shows one stepped band with one gold glint. Measured: one piece. |
| F4, inks named for the title | fixed | `villainskin`, `villaindeep`, `villaineye`. The model's diff is the rename alone. No ink, model, part or script name holds a word of the title. |
| F5, the core block names what it forbids | fixed | The block says what the look has. See R14 on the line it kept. |
| F6, the asked step's run and home | fixed | "Home" sits on the house's hill at both sizes. The asked step's house and home are blocks. |
| F7, the forge behind Wren | fixed | The forge and the anvil stand clear between Wren and Keld on all four home screens. No figure pixel is over them. |

The diff holds only what the seven name. The Stair's fang chips went with F1 because they broke the same rule.

## What I checked besides the rows

| Check | Result |
|---|---|
| No prompt holds a word that pulls one game's look | Holds. Nothing is painted, so no prompt ran. The nine blocks name no game and none of its signs. |
| No picture or model takes what the list says belongs to one game | Holds, but for G1. The anvil is near the line (below). |
| Every place's colour comes from the story | Holds better than in round 4: green, teal and violet now lie under the three hands. The stage's own choices stay as readings: violet soil (R3), the Old Country's orchid and azure (R4), deep green under a meadow whose run page shows blue stone (R13). |
| The measures beside the references are the art check's own | Holds. `refs.mts --check` says the references file is what it writes. My run of the art check on the 20 screens prints `measures/screens.txt` line for line. |
| The composed screens show every part the drafts' list names | Holds: three fights, the run and the home, at two sizes and two strengths. |
| `game.json` names the art run and the kept style | Holds: `art.run` `art-runs/yard-delve`, `art.style` `voxel`, `art.references` `docs/yard/delve/style/references.json`. |

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `LN48` (owner): figures and world voxel-built, rendered and not painted | answered | 44 finals, none painted. One was rebuilt this round (`bg.home.day`). |
| `LN48`: the asked step and one beyond, both shown | answered, read another way on "whole" (R5) | Ten screens each. The asked step's run and home are now fair beside the pick. |
| `LN48`: more of the block game he named, nothing that is its own | read another way (R1) | The build is the genre's; the palette is not the founder's. |
| `LN48`: the buried sun goes | answered | Nothing of the last story is on a screen or in the packet. |
| `L13-style` (owner): the picked style exists before the mechanic is designed | answered | The packet, the models, the finals and the references exist. The gate passes in the lane: `art.hue-spread` (examined 30), `art.vibrancy-and-busyness` (examined 35). |
| `L139`: judgment stages on the strongest model | answered | As round 4. |
| `P7`: every real defect gets a regression test | answered | Seven checks in `compose/test_screens.py`, one a finding. I planted two again in process: the old flecks read five pieces, and the forge at its old place reads 55 and 93 figure pixels over it. |
| `P13`: art briefs name the existing tools and forbid new pipelines | answered | Packet section 10, unchanged. |
| `P17`: a report ends with done and open, no automation | answered | The revise ends so. |
| `LN4` (owner): each verb in the look, in this world's words | partly | Craft is now plain: the forge and anvil stand clear. Build in a fight is still a card standing in its block, where the story says stacked blocks on the course (R15). |
| `LN7`: nothing on the "Belongs to one game" list | answered on the fights, short on the run | G1. |
| `LN9`, its kept part | answered | Orange is at most 1% of any screen and red is under 1%. Near-black is at most 1.9%. |
| `LN12` (owner): no identifier carries the title | answered | F4, with its test. |
| `LN15`: what a style draft holds | answered, read another way on two items | As round 4 (R10). |
| `LN16` (1): the world is made of blocks | answered | Every screen. |
| `LN16` (2): more than one hue a screen; the places differ in dominant hue | answered on the pick; partly on the asked step | Every screen holds 3.95 hues or more. The pick's fights lead azure, cyan, violet. The asked step's lead blue, azure, then violet at the small size and blue at the large (G2). |
| `LN16` (3): busyness measured on the composed fights | answered | All under their lines. The closest is the Stair at 1024 wide, 0.4 points inside. |
| `LN16` (4), (5), (6) | answered | As round 4. |
| `LN18`: references by path, the pose plan, the plant file, the stop's screens | answered | The stop's screens are composed again in `style/voxel/screens/`. |
| `LN60` | not the referee's | For round 4's codex draft. |
| `LN61`: the seven findings and nothing else; no process left; the gate's verdict in scratch | answered | The diff is the seven. No verdict file is in the lane. |
| The story's light and dark (story 5.3) | answered, read another way twice | Each fight keeps the rule. The plate's own lampstone is read as no laid light (R11), and the Old Country's dark is on no screen (R12). |
| `L57` (owner verdict): vibrant, less busy, judged on a composed screen | answered | Strong colour is 71% to 89% of the pick's screens. No check holds a screen to it yet (ask `T6-screens-strong`). |
| `L58` (owner): real examples of the named style; no hue carries both light and clothes | answered, read another way on the examples (R2) | As round 4. |
| `L37`, `P14` (owner): pictures on the owner's plan | answered | Nothing spent. |
| `L38` (owner): generated pictures mixed with parts drawn in code | read another way | Rendered models stand for generated pictures, by LN48. |
| `L39` (owner): a few poses a figure | answered | Five to seven poses a figure. |
| `L74` (owner): combat read by eye | answered | A glyph and a number over the head; chips under the figure; a shut eye for a hidden intent. One chip is on the wrong owner (G3). |
| `L138` (owner): the asked step and one beyond | answered | As LN48. |
| `B5.14-skin` (owner): every enemy and person has a picture | left | Six kinds built. The rest are a later art stage's. |
| `B5.24-harder-shown` (owner): the harder way marked, its pay drawn | answered | A rose ring, "Harder", "+3 bluesilver". The face inside the ring is G1. |
| `LN1`, `LN17` (owner): built through the harness's tools | answered | `pnpm art:build`, `pnpm yard art check`, `pnpm yard check`. |
| `LN2`, `LN3` (owner): the turn is its own | not touched | The screens draw the course and one Work. |
| `LN21` (owner): each choice names its alternative | answered | The revise lists six choices, each with the other way. |
| `LN34` (owner): words a person would say | answered for the screens, read another way on the title page (R8) | No new words. |
| `LN43` (owner): no Undo; hidden intent kept and judged | answered | No Undo drawn. The hidden intent is drawn by its rule. |
| `LN45` (owner): the last boss acts | answered | A horn with a number and a hit, two of his folk in front. R6 on his size. |
| `LN46` (owner): the run reads at a glance | answered | Unchanged on the pick. The asked step's run now reads too. |
| `LN47` (owner): pictured intro, no painted words | answered for this stage, read another way | As round 4. |
| `LN53`: the dark needs an answer a player can see | answered, read another way (R11, R12) | The meadow shows the dark with the answer in the hand. The other two show it answered. |

## The readings to overrule before they are built

Round 4's ten stand as written there (`run/results/T6/r4/p0/referee.md`); nothing in this round changed one. In
short:

1. **R1.** "More Minecraft" is read as the build, not the palette. Still the one the owner most needs.
2. **R2.** The references leave the founder out.
3. **R3.** The meadow's soil is violet where the story says brown-grey.
4. **R4.** The Old Country has orchid walls and an azure sky to hold the hue line.
5. **R5.** "The whole screen built" is the world and the cast; the furniture is code.
6. **R6.** The King stands 1.2 of Wren on his fight; his model is 1.74.
7. **R7.** The King's folk wear green where the story says stone-grey.
8. **R8.** The title page's word budget went from 24 to 30.
9. **R9.** Five poses for every enemy; a card's frame is its metal.
10. **R10.** The core block says "cubes".

New this round, from the revise's choices:

11. **R11. The lampstone on its post beside Wren is the place's own light, not a laid one.** So a lampstone glows on
    the stage in every fight, lit or dark, and a fight that is lit differs from one that is not by a card on the row
    alone. The story does give the front foe Wren's lamp, so the meadow reads true. In the Old Country, where nothing
    shows until a light is laid, a player will see a lit lampstone at Wren's feet and no intents. *Defensible on the
    meadow, weak below.* The owner called hidden intent annoying, and LN53 asks for an answer he can see. *To
    overrule:* drop the `lampstone(...)` lines of `*_near` in `compose/world.py`, or draw a laid Lampstone's light on
    the stage, then build.
12. **R12. The Old Country fight is shown lit, so no screen shows its dark.** The dark with every intent hidden is the
    one the owner lost most to (LN53). The stop's screens show a dark unanswered on the meadow only. *Defensible:* the
    answer in use is the better picture, and the busy line holds. *To overrule:* take `(0, "lamp")` from the hall's
    `laid` in `FIGHTS`; `dark_faults` then asks for three shut eyes.
13. **R13. The meadow's ground is deep green under its fight and blue stone under its run.** The run page cuts the
    same meadow as turf, violet soil, blue stone, then teal. The fight's cut face is turf, violet soil, deep green.
    *Defensible by the measure:* it makes the meadow's lead differ from the Old Country's. A player who looks at both
    pages sees two grounds. *To overrule:* `GROUND["meadow"]` in `compose/screens.py`, or the run layer's `STRATA` in
    `compose/world.py`.
14. **R14. The core block keeps "No flame, no orange light, no black".** The packet now says a thing named is a pull,
    and the same block names three. *Defensible:* it is the owner's colour rule, and no painted picture is planned.
    *To overrule:* say the lights instead (the sentence before it already does) and cut the line.
15. **R15. A thing built in a fight is its card standing in its block.** The story says a wall, a lampstone and a
    cairn are stacked on the course. The screens show the card's picture. *Defensible:* it is the client's layout,
    and the card's picture is the built thing. It is also why a laid light changes nothing on the stage (R11). *To
    overrule:* a small built model on the block in place of the card, which is the slice's to wire.

## Findings for a fixer

Severity is `worst`, 1 to 5, higher is worse.

- **G1 (2). The picked run screen still draws the founder's ore block on the harder way.** In `run_layer` in
  `compose/world.py`, a face of kind `vein` lays seven loose ore cubes and two eye cubes on a stone face. On
  `1-whole-screen-built-4-the-run` it sits inside the rose ring at both sizes. Packet section 7 now lists the ore
  block as the founder's own and says the run's harder face is "one band": that is true of the asked step only. F3
  named the fights; I missed this face in round 4. The seam's test reads `block` in `screens.py` and not the plate.
  *Fix:* build the vein from joined slabs (the composer's `VEIN`), keep the eyes clear of it, build `bg.run.section`
  again, and let the test read the model's ore as one piece.
- **G2 (1). On the asked step at 2560 wide the deep stratum does not show on the meadow or the Old Country.** The
  lowest fifth leads violet under the meadow and blue under the Old Country; the whole screens read blue 31 and
  violet 30, and blue 35 and violet 34. Packet section 4 says the last stratum runs to the screen's foot. Section 7
  still says the turf lies on "violet soil, then blue stone". The revise says the first in its left. *Fix:* cap the
  flat strata's rows so the last starts above the hand at every size, and bring the two packet lines in step. The
  ground test reads the pick only; let it read both strengths.
- **G3 (1). The meadow's hidden wolf carries a rime chip on its plate.** Rime is a state of Wren's row (the mechanic's
  turn rule), and a hit's flag is drawn on the intent (LN31). Here the intent is a shut eye and the chip tells part of
  what the dark hides. The revise names it in its left. *Fix:* drop the chip from the second wolf in `FIGHTS`.

## Near the line, held

- **The anvil.** The research's list names "the anvil" among the founder's upgrade marks. The story names Keld's
  anvil, and the home now shows it clear beside the forge. It is a smith's anvil: a post and an iron slab. Keep it
  beside the forge, and never make it the upgrade's own icon or station.
- **The King's folk, Keld, the row.** As round 4.

## By eye

- The three fights now look like three places. Green, teal and violet under the hands do more for that than anything
  on the stage.
- The seam's vein reads as a pale stair with a gold step. It is one piece and it matches the Struck Lode's picture.
  It is the same white and gold in all three places; the ladder's metals are not in it.
- The dimmed wolf is only a little bluer than the lit one. The shut eye carries the reading.
- The forge is a blue box with a gold slot and a chimney. It stands clear and is still the smallest thing on the page.
- A card with three lines of words still runs to the foot of its panel.
- Wren's and Keld's eyes still read as dark glasses at the largest size.

## What I ran

- `pnpm yard check --stage T6 --game delve --runs <scratchpad>` in the lane: both checks pass. No verdict in the lane.
- `pnpm yard art check` on the 20 screens: pass, line for line as recorded. On `final/voxel`: coverage alone fails
  (87 of 132 keys), as a style stage's does.
- `compose/test_screens.py`: ok. `refs.mts --check`: the references file is what it writes.
- My own probes on `measure.py`'s functions: each fight's lead hues on the whole screen, on the stage and in the
  lowest fifth, for both strengths and both sizes.
- I opened the pick's five screens at 1024 wide, crops of the row, the foes, the forge and the run's ways at 2560
  wide, the asked step's run and home, and all twelve fight screens side by side.

## Late notes

LN1 to LN61, as the file stood at my last read (61 rows).

| Row | Status | How |
|---|---|---|
| LN1, LN17 | taken | Held: made and measured with the harness's own tools. |
| LN2 | taken | Held: the screens draw the course and one Work, no energy. |
| LN3 | not mine | The mechanic's. The style adds no rule. |
| LN4 | taken | Held verb by verb: craft answered (F7), build in a fight partly (R15). |
| LN5 | taken | The pose plan held: five to seven poses a figure. |
| LN6, LN11 | not mine | The research's. |
| LN7 | taken | Every changed screen held to the list: G1, and the anvil near the line. |
| LN8, LN13 | not mine | The story's. |
| LN9 | taken | Its kept part held: no screen led by red, orange or near-black. |
| LN10, LN19, LN20 | not mine | The mechanic's. |
| LN12 | taken | Identifiers searched again: none carries a word of the title (F4). |
| LN14 | taken | Its item on each place's dark and light, as the story's 5.3 has it: held on the three fights. |
| LN15 | taken | Held item by item: R10, R14. |
| LN16 | taken | Held ruling by ruling: (2) answered on the pick, G2 on the asked step. |
| LN18 | taken | Its four files checked: the stop's screens are composed again. |
| LN21 | taken | Each of the revise's choices checked for its other way; five go on as readings. |
| LN22 | not mine | G3's. Nothing here is painted. |
| LN23 to LN33 | not mine | Other stages' (T4, T5, T7, A1, A2, A3). |
| LN34 | taken | The screens' labels held to it: no new words. |
| LN35 to LN42 | not mine | Other stages'. |
| LN43 | taken | No Undo drawn; the hidden intent held to its rule: answered. |
| LN44 | not mine | The pool's. |
| LN45 | taken | The King's call and his folk in front held on the Old Country fight. |
| LN46 | taken | The run screens held: answered; G1 sits in the harder way's ring. |
| LN47 | taken | Held: the built pictures are unchanged, no painted words. |
| LN48 | taken | Held part by part: R1, R5. |
| LN49 | taken | Open items in my result carry `ask` and `band`. |
| LN50 to LN52 | not mine | The mechanic's and the tuning's. |
| LN53 | taken | The dark's answer on the screens held: answered, R11 and R12. |
| LN54 to LN59 | not mine | Other stages'. |
| LN60 | not mine | For round 4's codex draft. |
| LN61 | taken | Held the round to the seven findings; ran the gate with `--runs` set to scratch; no process of mine is running. |

## Done, and open

**Done.** I held the seven findings, 40 lines of rows and six besides-checks. I ran the gate, the art check on the
screens and the finals, the references check and the style's test, measured the fights myself and planted two faults
again. I listed fifteen readings for the owner and three findings for a fixer.

**Open, worst first.**

1. The picked run screen draws the founder's ore block on the harder way (G1).
2. The asked step at its largest size does not show the deep stratum on two places (G2).
3. A rime chip on a hidden foe's plate (G3).
4. No check reads a composed screen's strong colour (ask `T6-screens-strong`, open to the harness).
5. `pnpm art:build` drops a scene it cannot place without a line (ask `T6-built-skip`, open to the harness).

**Left.**

- I did not run `pnpm gfx`: it takes the browser slot and writes records in the lane. The stage's end runs it at the
  merged head.
- I planted two of the seven faults again, not all seven.
- The Stair fight at 1024 wide is 0.4 points inside its busy line. A fourth foe crosses it.
- `yard/games/delve/art/built/draft-1/` still names the old inks: a draft's record.
- Thirteen enemy kinds, three people, the keepers, 18 card pictures and the other intro and seam pictures are a later
  art stage's. The slice's client still draws the print.
