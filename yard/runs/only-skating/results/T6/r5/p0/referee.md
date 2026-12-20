# T6 r5 p0 referee: the look after the story's round, held to the rows

Stage T6 (style) of `only-skating`, round 5 (an amend-packet round), 2026-12-20. I changed no code. Paths are from the
graphics lane's root unless they start with `run/`.

**In one line.** The look follows the story's round: four named gods with shapes, a bargain that looks like one, Act
4's two places, Velvet hanging at 1 health, the Receiver, eight blessings in the bar. The gate passes. Three findings
are a fixer's, each small: the Last Park's joint lines hang three figures on wires, the blessings' changes on Scuff do
not show in a fight, and the Receiver's outline is a film's horned villainess.

## What I opened and ran

- At 1024 x 768: screens 1, 2, 3, 4, 5, 7, 9, 10 and 11 and the intro's scene. At 1280 x 720: screens 9 and 10. Crops
  at 2560 x 1440: screens 2, 5, 9 and 10, and six top bars. The three proofs (the lineup, the changes, the gods). The
  finals of the Receiver, Velvet's five poses, `bg.park.last`, `bg.park.pump` and `bg.front.trench`.
- `pnpm yard check --stage T6 --game only-skating`, in the lane: `art.hue-spread` pass (64), `art.public-paths` pass
  (200), `art.vibrancy-and-busyness` pass (70).
- `node_modules/.bin/tsc -p games/only-skating/client`: exit 0. `client/test/vigil.test.tsx`: 46 of 46 pass.
- `python3 art-runs/yard-only-skating/style/vigil/keep.py --check`: exit 0, the finals, screens and scenes are current.
- `tools/research/belongs.py --dir docs/yard/only-skating/research check` on the packet, the art tables, the test, the
  pose plan, both scripts and every file of `client/skin/`: exit 0.
- `client/skin/` holds 29 `.ts`, one `.tsx` and one `.html`: no binary, and no loader of a file.
- Round 5's three briefs to the Codex agent: none names a game or a setting.
- `git status` in the lane: of the earlier finals only `bg.front.trench` and `panel.intro_city` changed, as the revise
  says.

## Findings a fixer takes (the gate's own words)

**1. The Last Park's joint lines hang Scuff, Velvet and a Bailiff on wires. Worst 2.**
`art-runs/yard-only-skating/final/vigil/bg.park.last.webp` draws thin vertical joints down its banks at 0.184, 0.589
and 0.852 of its width. In the composed fight (screen 9, every size; plainest at 1280 x 720) each ends at a figure's
head: Scuff's, Velvet's and the right Bailiff's. Velvet, head down at 1 health, reads as hung from a wire. The story's
picture is "hanging in the air with her head down, and nothing holds her up" (7.4), and the park's ground is "white,
unmarked concrete, perfectly smooth" (5.2). Mend: take the joints off the banks, so the concrete is unmarked and no
line meets a figure. Screen 11 has the same lines.

**2. What a blessing does to her does not show in a fight. Worst 2.**
The four changes are built and tested. On `proof/panel.changes`, at 549 pixels tall, the cut and the eyes read, the
crust reads as an elbow pad and a knee pad, and I cannot tell the longer fingers from her own. In a fight at
1024 x 768 she is about 130 pixels tall. By hand, with the proof's figures scaled to that height, a change moves 8 to
81 of her 4,900 pixels (the Kick's eyes 8, the Catch's fingers 19, the Carver's cut 32, the Scab's crust 81). On
screen 9 she holds all eight blessings: at 2560 x 1440 I find the cut and, faintly, the eyes; at 1024 x 768 the cut is
a faint line and the rest is gone. LN577 asks that the bargain read as more sinister in "what it does to her", the
story asks each change "small and clear" in every picture (3.3), and LN526 (5) holds the look to its smallest size.
The secret ending's argument is her body: "Look what eight of them did to me." (8.5). Mend: each change reads on her
figure at the fight's size at 1024 x 768. The two that are light (the eyes, the cut) can carry more of the gods'
violet; the crust must not pass for a pad, and the fingers need a change of outline. Hold it with a test on the
rendered figure, not on the rig's groups alone. Reading 1 below goes with this.

**3. The Receiver's outline is a film's horned villainess. Worst 2.**
`char.receiver.idle` and the lineup proof: a tall thin woman in flat black, two tall horns curving up and in, a long
coat that flares to the floor like a robe, the hooked blade held upright like a staff, violet at the edge and in the
eyes. At a glance that is the horned dark fairy of a well-known animated film. The story's words lead there (her
shadow stood up, horned, in a long coat, a hooked blade in one hand), and no row of the research names her, so no
check holds it off. Nothing barred by the packet's table is taken. Mend, in the story's words still: the Bailiffs'
own horns on her own cropped head, the coat a coat with a split hem over legs that run into the
shadow, the blade low and forward as a blade. It then also reads as the collectors' kin, which the story says it is.
Ask `T6-belongs-horned` (words) asks for the row.

## Findings for later stages

**4. The offer's words are the pack's stand-ins, and three sit badly. Worst 1, for T3.** The home offers "the Carver:
Speed", and the story has Wheels ask the Kick to be fast (3.3). The Catch's blessing is named Grip, which is also the
count beside the line (LN600). Its text says "1 Hold". Which gift is which god's is the rules'; the look's plate takes
any name.

**5. Two things the slice draws from the pack. Worst 1, for T7.** The look's stand-in spots mark a Ramp with spin's
arrow, a Floor with Hands and a Stair and a Gap with flip (screen 4, and "The Holy Stair" on screen 1). Story 6.9
proposes ramp for flip, floor for spin, stairs and gaps for Hands. Flip's symbol is a halfpipe, so a ramp under spin's
arrow is the confusion LN617 names. And Act 2's drop ships are in the place's picture but stand behind the Greedygut
in the composed fight, so that screen shows none.

**6. Two things for the full art. Worst 1, for G1.** No composed screen holds the Receiver's fight, the true last
boss (LN620), and at 1.95 of a trooper it is the tallest figure the stage must fit. And Act 2's offer will set the
Kick's eyes in the dark over hands that hold things out, which sits near research row look-27 ("a dealer's eyes in
the dark"): keep it a scatter of many eyes, never a pair over two hands.

## Readings the owner should see before they are built

Each is a row read another way on purpose. None fails the gate.

| | Row | How it was read | Defensible? | To overrule |
|---|---|---|---|---|
| 1 | LN577, LN622 | One change a god. A second blessing of that god changes nothing more, so a run with eight looks as a run with four does | Partly. The story left it to T6 and asks "small, clear, never gory". But the secret ending rests on "what eight of them did to me", and he asked for more sinister | Say a second blessing deepens its god's change |
| 2 | LN624, LN519 | All four gods are one black edged violet. They are told apart by a shape in the dark, their kind's symbol and a name. None has a colour | Yes: research rows chaos-44 and chaos-60 give the setting's four colour sets to their owner, and the story decided it. It costs the glance by colour that the setting's four have | Ask for a hue of the game's own for each god |
| 3 | L57 | Screens 9 and 10 are kept screens, so they set the style's own lines. The kept screens' least strong colour falls to the Last Park's, and later screens are held to that lower floor. The same fight one step beyond (screen 11) reads a tenth of a point under it at 2560 wide | Yes: the story gives the park no light of its own. The floor is this style's own, as round 3's reading G said | Take 9 and 10 out of `OWN` in `keep.py` and run `refs.mts` |
| 4 | L58 | In the Last Park the only light is the gods' violet, and the Bailiffs' skin and blade edges and the Receiver's lip are that violet too. Rose is still worn by nobody | Yes: they are the gods' own things, and the story makes that light the same everywhere. The hue check passes | Give the Bailiffs a skin clear of violet |
| 5 | LN621 | The Bailiffs in the Last Park wear the Catch's sign and stand there with no debt owed, on Velvet's account | It is the story's reading, and LN633 hands it to T3. The rig takes any god's sign | T3 settles it |
| 6 | round 3's A to F | Unchanged this round and on the record in `run/results/T6/r3/p0/referee.md`: the dome dark (LN518), the knights' distance from the setting (LN519; round 4 added cables, pistons and a lit slit), the finish short of the fan film's (LN267), rose kept as the war's light, the 1980s candidate retired (LN271), nearness to the yard's other looks read by hand | As written there. Nearness was not read again with Act 4's screens | As written there |

Round 3's reading H is closed: this round's briefs name no setting.

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-style | answered | The kept style stands; T3 goes round after it |
| L57 | answered, with reading 3 | No draft is drawn in an amend round. The busy line passes (4.7% on the busiest plate, the packet's reading) |
| L58 | answered, with reading 4 | `art.hue-spread` passes; rose leads the cast and nobody wears it |
| L61 | answered | Energy is a wheel, End turn a kicktail that says END TURN. Skate with her is a plain flat plate beside it. Panels are flat |
| P13 | answered | Packet section 9 names the tools; nothing new is added |
| P17 | answered | The revise and this report end on done and open and offer no automation |
| B5.27-run-page | answered | Screen 4 as round 4 left it, now under the top bar. Act 4 has no page, as the story says |
| B5.25-kind | answered | She skates in every picture; the far future is in every place |
| B5.26-send-up | answered | The gods' names, shapes and marks are the game's own; no star, number or colour set. Finding 3 is outside the list |
| LN258 | answered | She rides a rail, a lip, the coping, and the Last Park's stair rail |
| LN266 | answered | `belongs.py check` exit 0 on the look and its packet |
| LN267 | partly | Round 3's reading C stands |
| LN269 | answered | The dark gods now have four shapes; the other four tropes stand |
| LN271 | read another way | Round 3's reading E stands |
| LN272 | answered | Nothing of that company's is copied |
| LN281 | answered | The Unbending stand on the intro's wall; no barred cue |
| LN518 | answered | Act 4's two places are dark: the Last Park's stage and the pump room, by the packet's readings |
| LN519 | answered, with readings 2 and 6 | Slaughter, rot, excess and schemes as shapes in the dark; a horned collector; drop ships |
| LN520, LN524 | answered | The Receiver's hooked blade and the Bailiffs' hooks read as blades |
| LN526 | answered, but for (5) | Code only; three Codex turns, the third stopped at its limit and its work rendered and measured by the seat; `poses.json` gains `hang`. Nearness to other looks was not read again |
| LN553 | answered | The packet's table and a test hold the three glances; the three parties are still stand-ins |
| LN577 | partly | Its look: answered (screens 5 and 10). What it does to her: finding 2 |
| LN611, LN615 | answered | The feat's name and "N more" beside the read-out on screens 1, 2, 3 and 9 |
| LN612 | answered | Four marks carry eight: a mark alone is one, a number says more |
| LN613, LN614 | answered | The pump room with two blessings held out; the Last Park; Velvet at 1 of 12 |
| LN617 | answered | One symbol and one ink a kind on cards, the line, the bar, the map, a god's mark, a debt's crack, a Bailiff's blade and the park's four signs. Finding 5 is the stand-in data |
| LN620 | partly | Velvet hangs at 1 health; finding 1. The Receiver is built; finding 3 |
| LN621, LN622 | answered for the fight | Screen 9 is the moment the secret opens. The endings' pictures are a later stage's |
| LN624 | answered, with reading 2 | `godNames`, `godShape`, `godMark`; a blessing's plate carries its god's mark and name |
| LN629, LN630 | answered | Two tests hold both women in the look's words. My search of the tables, the two comments, the look's code and the packet finds no "girl", "kid", "fourteen" or "his rail" |
| LN578 | answered | The story stands, and nothing it kept was redrawn |

The stage's own checks:

| Check | Verdict |
|---|---|
| No prompt pulls one existing game's look | Answered: the packet's blocks and round 5's three briefs name none |
| No picture or model takes what belongs to one game | Answered against the packet's table. Finding 3 is a likeness the table does not list |
| Every place's colour comes from the story | Act 4: the pump room answered (iron, one stove). The Last Park answered for its light, contradicted for "unmarked" (finding 1). Acts 1 to 3 as round 4 left them |
| The measures are the art check's own | Answered: `refs.mts` imports the check's `pixels.ts`, `batch.ts`, `rules.ts` and `record.ts`. My pixel counts in finding 2 are by hand and say so |
| The composed screens show every part | Answered: a fight in each of four acts, the run, the home, the offer at a Rest, each under the top bar |
| `game.json` names the art run and the kept style | Answered: `art.run`, `art.style` `vigil` |

## What I carried from the last result

Round 3's referee table is my base. Its five gate findings were mended in rounds 3 and 4 and stay mended: I saw Scuff
grown, Velvet a woman, the Attendants' own want mark, the dome's blue noon and the brutes' plain plates. Its readings
are reading 6 above.

## Late notes

Read at the start, at each append to my notes, and before this report: 207 rows, LN257 to LN635, no row added while I
worked. The result lists each one.

## Done

- The round's look held against every row the brief names, the late notes placed here and the story's four places.
- The gate, the typecheck, the look's test, the finals' currency and the names check run again: all pass.
- Three findings for the fixer, three for later stages and six readings written above. One ask filed:
  `T6-belongs-horned` (words).

## Open

1. Findings 1 to 3 wait for the fixer.
2. The stage's end asks for the ten `Kept:` lines of `run/results/T6/r5/p0/revise.md` until the session runs its one
   command (`T6-kept-result`).
3. Nearness to the yard's other looks has no harness measure (`T6-look-near`).

## Left

- Screens 6 and 8 and the wagon scene: not opened. The first two changed in the bar and the feat only, and the scene
  not at all.
- The merged head: not built again here. The gate merges the trunk first.
- No render was run: I read the kept pictures, which `keep.py --check` says are current.
