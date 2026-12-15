# T7 r10 p0: unit-12-packet

Unit `packet` of the architect's plan (`run/results/T7/r10/p0/architect.md`), stage T7 (the slice) of `beast`, round
10. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`). My paths: `docs/yard/beast/style/packet-gloss.md`
and `yard/games/beast/style/poses.json`. The change is uncommitted, for the integrator.

## In one line

The packet now holds the slice's parts on the cage: the trunk's packet (T6 r3) kept whole, round 1's slice sections
brought from the tag `beast-v0.5` (`d6710594b`) less the pen, and three new sections: the cage on the fight screen
(16), the 3D stage and the 2D stage behind it (17), and the fallen and the Site's damage (18). No look changed.
`poses.json` is unchanged.

## What changed in the packet

- **Kept from the trunk** (T6 r3), word for word: the LN192 and LN193 notes, "The last boss and the ending", "What the
  mechanic may rely on", "Belongs to one work", section 13's "they paint nothing more in this run", the prompt blocks.
- **Brought from round 1** (T7 r1 to r7 at the tag), less the pen:
  - the old things' attack as their worst (LN28), the thousand eyes, the drain hands, the Counting Man's dread without
    the face (LN165), in sections 5 and 7;
  - the video's marks, the room's progress bar, the chapter and the moving dress counts (LN26), in section 2. The
    progress bar's loaded part now runs as far as what stands in the cage, where it read the pen;
  - the plan's corridor rules (T7 r3), the Deep Cells' rooms (LN165), the stand-ins, round 1's measured tables and
    T7's batch cost;
  - the colour lines of the Counting Man and the Thing from the Bottom (fear in every pose but the attack), and the
    lines of the thousand eyes and the drain hands. The look unit restored the finals and `art/tables.ts` these lines
    were painted with, and `games/beast/art/art.test.ts` reads them through the catalog.
- **Gone with the pen:** the door switch, the held door, the days on the door, the pot, the rattle, Riled, and round
  1's section 16 (the pen on the fight screen).
- **New:**
  - section 3: the play disc's tooltip in the pack's own words; *Hold the door* as a smaller steel disc of its own,
    shown only while the pack offers it, with its price; the *Like & subscribe* joke by the disc (LN27); the tin struck
    because the game spends no energy;
  - section 4: his block between fights, the one place the days are drawn (synthesis 5; LN171, LN181);
  - section 8: each figure's plate a small pill, as the style's own screens drew it, so the rows under the feet stay
    calm (LN185 (1); round 8's premise);
  - section 9: one open cage in every fight; a thing walks into it at its nerve; a shut thing stays down in its own
    cage; a shut thing is always seen in a cage, the page's cage drawn over any figure whose caged pose is not
    painted;
  - section 10: the cage's moments on the stage (a run-in, a door shut, a held door, a burst, a scare, the cards);
  - section 12: round 8's premise reading beside round 4's, both of the 2D stage on v0.5's page;
  - section 16, the cage on the fight screen: the two colour rules (his pink is what he has done, hazard yellow is
    danger), and a row for each part with where it is drawn, how it looks, and what it says at rest and behind a
    hover;
  - section 17, the 3D stage (LN367): what it draws, what stays the page's, where the 2D stage draws (no WebGL2,
    `?nowebgl`, a stage that throws), and where its palette parts from this packet, read from its source, for the redo;
  - section 18, the fallen and the damage (LN203 to LN208): who lies where is `games/beast/art/fallen.ts`'s; how they
    lie, how the style dresses each role for the redo, their hover, their stand-ins, and the damage to the building;
  - decisions 15 to 22 in section 15, and "As the cage takes it" under "What the mechanic may rely on".

## What the packet's half of the asks holds

The integrator answers these from the units' work (the architect's plan, step 2.9). The packet's half:

| Ask | Item | Where in the packet |
|---|---|---|
| T3-cage-screen | (1) bars over push all turn, the short plate | 16, "The cage's plate" and "A short cage": hazard yellow, not red (decision 18) |
| | (2) the nerve bar past its end for panic | 16, "A thing's nerve bar" |
| | (3) push by the class mark and a number | 16, "Its class mark and push" |
| | (4) two ends when short, each with its price | 3, "End turn" and "Hold the door"; 16, "The ends of the turn" |
| | (5) Cornered as a chip with its count | 16, "Cornered" |
| | (6) a thing drawn running into the cage mid-turn, no aim at it | 9; 16, "Running in"; decision 19 |
| | no longer drawn | 16, "What is not drawn" |
| T3-noise-count | (1) the big noise on the speaker by the cage | 16, "The big noise" |
| | (2) Read Me the Rules' topdeck pause | 16, "Read Me the Rules' pick" |
| | (3) the pick shown before play, the card greyed with its reason | 16, "A pick" |
| | (4) Used up | 16, "Used up" |
| T4-cage-marks | Spooked, a prize, Hiding as chips with their hovers | 16, "Its marks and statuses" |
| T5-chalk-shown | the Stick of Chalk's waiting Fright | 16, "The Stick of Chalk", by his plate |

## Verification

- `node_modules/.bin/vitest run --config games/beast/art/vitest.config.ts`: 14 of 14 pass on the new packet.
- The LN28 regression holds on the packet: with the trunk's packet swapped in, 5 tests fail ("the attack's prompt says
  no fear", "the idle's and the hit's prompts still say it is frightened of him"). The new packet was put back and
  compared equal.
- `pnpm art:catalog --game beast gloss --out <my scratch>`: the 56 jobs match the record (`catalog/gloss/jobs.json`)
  in every colour line. Two attack prompts (`char/boss_1/attack`, `char/thousand_eyes/attack`) differ from the record
  by `art/tables.ts`'s pose words. Both files are as the tag holds them, so this is the base's.
- `python3 -B art-runs/yard-beast/style/gloss/compose/test_style.py`: ok. The packet names no machine folder.
- The packet's new parts use no `###` heading, so the catalog's reader (`yard/tools/art/packets.ts`) reads the same
  blocks.

## Kept, and why

- **The trunk's packet is the base,** because it holds the style's third round (LN192, LN193, the last boss, what the
  mechanic may rely on), which the tag does not.
- **Round 1's slice sections are ported** because the owner said the look stands as built (LN192), and the look unit
  restored the finals they describe (the architect's decision 4).
- **`poses.json` is unchanged.** The cage asks for no new painted pose: a run-in is the code-made walk. The fallen are
  dress from `games/beast/art/fallen.ts`, not enemies of the content, so the pose plan names none.

## Seen beside my paths

- **The screens tool photographs the WebGL page.** `games/beast/art/screens.ts` composes each screen on the page it
  opens without `?nowebgl`, and the graphics loop records frames the same way. So once the look unit sets `RENDERER` to
  `Theatre`, the composed screens and `art.screens` read the 3D Site, whose palette is not this packet's (section 17).
  The references were recorded from the 2D style. This is for the screens unit and the integrator.
- **The 3D stage's palette parts from the packet** (section 17, for the redo): an orange and amber `signal`, a coral
  `accent` light on him (`#ff526c`, 26 degrees warmer than his chalk), a rim light and tube glow within six degrees of
  hue of his suit's teal (L58), and a red *ON AIR* sign with a dot on the cover's 3D title (`look-4`).

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A short cage is hazard yellow, not red (packet decision 18) | Red, as T3-cage-screen (1) asks | Packet section 2: no red on a fight's frame, and a test holds it; the architect's cage unit draws it yellow | The plate's colour in `client/cage.tsx` and the rule in section 2 |
| 2 | Hold the door is a smaller steel disc with his palm on a cell door, beside the play disc (decision 20) | A plain button, or v0.5's switch | Synthesis 2.6 gives each end its price; the architect's decision 1 makes each end its own control; L61 asks the controls in the game's character | Section 3 and `Ends` in `client/cage.tsx` |
| 3 | The Stick of Chalk's waiting Fright is drawn by his plate | On the trophy, or by the cage (T5-chalk-shown offers both) | It is his chalk and lands with his next card: a count is drawn on the thing it acts on (the packet) | Move the row in section 16 and in `CageCounts` |
| 4 | The 3D stage keeps Codex's palette until the redo, and is listed, not mended (decision 21) | Hold the 3D world to section 1 now | LN367 takes Codex's stage; LN193 gives the 3D look to the redo; the look unit takes the skin byte for byte | `client/skin/world.ts` and `cast.ts` |
| 5 | The fallen lie still, with no wound and no blood, in the Site's colours; a D-class wears the Site's teal issue (decision 22) | Blood, or the orange of other works | The style has no red and no orange; LN203 asks only that they lie there; LN12 (3) and (4) | Section 18, for the redo |
| 6 | Round 1's colour lines replace the trunk's for the Counting Man and the Thing | Keep the trunk's lines | The restored finals were painted with round 1's; the trunk's fail the LN28 test 5 times | The two lines under "Character colours" |

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 115 rows each time, LN6 to
LN383, as the brief's launch list. The result lists each row. The packet takes LN12, LN17 to LN19, LN21 to LN28, LN40,
LN152, LN153, LN165, LN170 to LN175, LN179, LN181, LN182, LN184, LN185, LN192 to LN194, LN200, LN203 to LN208, LN367
and LN383 where the style draws them. The rest are other stages' or other units'.

## Done and open

Done:

- The packet's slice sections on the cage, the 3D stage and the fallen, with decisions 15 to 22.
- Round 1's colour lines restored, held by the LN28 test.
- `poses.json` read and kept.

Open: nothing of mine.

Left:

- Whether the page meets section 16 is read at the integrator's gate, on the units' work.
- The screens tool's stage, as above, for the screens unit and the integrator.
- The 3D stage's palette, the fallen and the damage are the redo's (LN193).
