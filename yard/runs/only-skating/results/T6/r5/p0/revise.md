# T6 r5 p0 revise: the look follows the story's new round, and the stage can end

Stage T6 (style) of `only-skating`, round 5 (an amend-packet round), seat `revise`, 2026-12-20. Work is in the
graphics lane, uncommitted. Paths are from the lane's root unless they start with `run/`.

**In one line.** The look now draws what T2's rounds 4 and 5 changed: four named gods, a blessing on her body, a debt
in her board, the offer held out in long hands from the dark, Act 4's two places, Velvet as the last fight's foe and
the Receiver. Round 4's refused end is mended in its two parts. The gate passes. Two things are open, both small.

## The verdict's fault: `run.stage-end`

Round 4's gate failed on the stage's end alone (`run/results/T6/r4/stage-end.log`). It had two parts.

| Part | Mend |
|---|---|
| `lane.dirty`: 57 files under `yard/games/only-skating/look/`, round 3's three drafts, outside the lane's paths | `yard/games/only-skating/game.json` names the folder in `lanes.graphics` (`yard/games/only-skating/look/**`). A game may name a part it made inside its own folder (harness `lanesAtEnd`), and LN526 (1) says the drafts' code is committed. The harness's `declaredPaths` now lists it for T6, so the round's checkpoint commits it. `belongs.py check` on the three folders exits 0, no file there names a folder of this machine, and no loop or project of the yard reads the folder |
| `kept.changed`: files changed from the trunk with no `Kept:` line | The lines are below, for the session to run once the round's checkpoint is made. A seat cannot hand them to that checkpoint: a result carries `shrinks` and no `kept`. Ask `T6-kept-result` (harness) |

The one command, from `yard/` in the trunk's checkout, after the round's checkpoint:

```
pnpm yard stage checkpoint T6 --game only-skating --unit reasons \
  --path docs/yard/only-skating/style/draft-1.md --kept docs/yard/only-skating/style/draft-1.md="LN518, LN526: the owner sent the style back for a grimdark look drawn in code, and round 3 wrote this draft's page again for its new treatment" \
  --path docs/yard/only-skating/style/draft-2.md --kept docs/yard/only-skating/style/draft-2.md="LN518, LN526: the owner sent the style back for a grimdark look drawn in code, and round 3 wrote this draft's page again for its new treatment" \
  --path docs/yard/only-skating/style/draft-codex.md --kept docs/yard/only-skating/style/draft-codex.md="LN518, LN526: the owner sent the style back for a grimdark look drawn in code, and round 3 wrote this draft's page again for its new treatment" \
  --path docs/yard/only-skating/style/references.json --kept docs/yard/only-skating/style/references.json="LN518: the picked style is vigil, so its cast, screens, scenes and outline lines are recorded again; LN613: Act 4's two kept screens are among them" \
  --path yard/games/only-skating/art/tables.ts --kept yard/games/only-skating/art/tables.ts="LN518, LN527: the retired style's painted pictures are no longer asked for; LN629: Scuff and Velvet are written as women" \
  --path yard/games/only-skating/client/vitest.config.ts --kept yard/games/only-skating/client/vitest.config.ts="LN526: the look is three.js code under client/skin, so the client's tests take three from the shell's package" \
  --path yard/games/only-skating/game.json --kept yard/games/only-skating/game.json="LN518: art.style names vigil; LN526 (1): the graphics lane holds look/**, the three drafts' code" \
  --path yard/games/only-skating/style/poses.json --kept yard/games/only-skating/style/poses.json="LN526 (6): the plan lists every move the look makes in code; LN620: Velvet hangs at 1 health" \
  --path yard/games/only-skating/client/standins.tsx --kept yard/games/only-skating/client/standins.tsx="LN630: a comment wrote Scuff as a girl" \
  --path yard/games/only-skating/client/views.tsx --kept yard/games/only-skating/client/views.tsx="LN630: a comment wrote Velvet as he"
```

These ten are every file of the trunk that the lane changes. Everything else in the lane's diff is new.

## What the story changed, and what the look does about it

The source is `docs/yard/only-skating/story/synthesis.md` on the trunk (3.2, 3.3, 5.2, 6.5, 7.4, 7.5 and "To T6 and G1,
the look"). Every test below is in `yard/games/only-skating/client/test/vigil.test.tsx`, in the describe block "the
look as the story of T2 r5 has it". All 15 failed at the base.

| What changed (row) | What the look draws now | Test (it begins) |
|---|---|---|
| Four gods, one a kind of trick (LN624) | `godNames`: the Carver (spin), the Scab (grind), the Kick (flip), the Catch (Hands). `godShape(kind)`, a shape in the dark for each: blades on a rack, a crusted mass, a scatter of eyes, long hands. One treatment, black edged violet, no colour, number or star of a god | "names the four gods as the story does"; "gives each god a shape of its own in the dark" |
| A blessing is on her body (LN577) | Scuff's rig takes the gods she holds blessings of. Each changes her once: a cut on the forearm, a thin grey crust on an elbow and a knee, two violet points for eyes, fingers a joint too long. No sign is drawn on her. She wears them in every composed fight | "changes her body by the blessings she holds" |
| A debt is in her board, in its god's sign | Each debt in the top bar is a crack in her board cut in the shape of its god's sign, with the count | "draws each debt as a crack in her board" |
| The bargain looks like one (LN577) | An offered blessing is held out in a long hand from the dark, wrapped in a torn page with DON'T on it, under its own god's mark and name. The act's god is a shape past the light. The god's line stands over it in lower case. At the home the Carver holds out the stash's wrapped thing. Screen 10 is new: the Rest in the pump room, where the Catch holds out the last two (LN614). Each plate shows the price as a picture, her board with one more crack, and no word names a price | "holds each blessing out in a long hand from the dark" |
| Eight blessings a run (LN612, the owner's number, built as given) | One mark a god in the bar, with how many of that god's she holds: four marks carry eight | "holds eight blessings in the top bar" |
| The feat grows by act and the screen says how many more (LN611, LN615) | A plate beside the read-out: the feat's name and "2 more". A feat reached is lit. In the Last Park the kinds count to eight (LN621) | "says the act's feat by the screen's name" |
| Act 4, *Private Collection* (LN613) | Two places: the Last Park (`bg.park.last`), white concrete lit by the four gods' signs alone, and the pump room (`bg.park.pump`), with the act's one warm point in its stove | "builds Act 4's two places as the story has them" |
| Velvet is the last fight's foe; the Receiver (LN614, LN620) | Velvet has `attack`, `hit` and `hang`: at 1 health she hangs head down, where she cannot fall. The Receiver is a new figure: her shadow stood up, flat black, horned, one hooked blade, 1.95 of a trooper | "builds Velvet for the last fight" |
| The secret opens at Velvet's 1 health (LN621, LN622) | Screen 9, the Last Park's fight at that moment: eight blessings, no debt, the 8x4 reached, and Skate with her beside END TURN | "puts Skate with her beside the landing" |
| A Bailiff wears the sign of the god owed | The sign is cut into the flat of his blade. In the Last Park the Bailiffs wear the Catch's | "sends a Bailiff in the sign of the god owed" |
| The top bar is on every screen | The run page, the home and the Rest carry the bar. This closes round 4's one open item | "draws the top bar on the run page, the home and the Rest too" |
| Drop ships cross the sky; Velvet's shadow | Ships in the intro's first picture and over the front. At the home her shadow lies bigger than she is | "crosses the sky with drop ships"; "throws Velvet's shadow bigger than she is" |
| Three glances of the hand-off (LN553) | The packet's table: the Wrights in soot grey with no jointed arms, the Huntsman with a string of skate wheels and no mask, net or trophy belt, the Bought in the gods' changes | "holds the packet to the story's round" |
| LN630 | The lane's art tables already write both as women (rounds 3 and 4). The two comments it names are mended | round 3's two tests still hold the tables |

Two of round 4's tests moved to the new data shape with their assertions kept: the gifts in the bar (now one mark a
god) and the debts' count (now a list by god). `yard/games/only-skating/style/poses.json` gains `hang`.

## What stands as round 4 left it, and why

The foes of the three fights, Act 1's and Act 3's places, the run page's map, the wagon scene, the five card pictures,
the gift's picture, every earlier figure in every pose, the controls, the kinds' symbols and inks, and one step
beyond. Nothing the story changed touches them. All 58 earlier figure renders, the cards and the gift are byte for
byte the same; of the earlier finals only Act 2's place and the intro's picture differ, by their drop ships. The
fights of Acts 1 to 3 (screens 1 to 3 and 6 to 8) changed only in the bar, the read-out's feat and Scuff's changes,
and Act 2's also in its sky and the Bailiff's blade.

## How it was made

The Codex agent (`gpt-6.3-astra`, reasoning `xhigh`) drew all of it in three turns on one fresh thread, the most
LN526 (3) allows. The seat wrote the data (`FightState`, `lastPark`, `runs`, `offers`, `godNames` in
`client/skin/ui.ts`), the shots (`client/skin/render/page.ts`), the tests, `keep.py`, `refs.mts` and the packet. The
briefs are `codex/brief-r5a.md`, `-r5b.md` and `-r5c.md` in the seat's scratch.

- **r5a** (39 min) built all twelve things.
- **r5b** (74 min) mended ten faults the seat saw: the Last Park's signs sat at the frame's corners like buttons, its
  bank was a flat pale card, the long hands were strings of beads, her crust two boulders, the feat the dimmest text
  on its row, the Receiver slight.
- **r5c** (90 min) took two: the Last Park's light with no source, and screen 1's figure band, which r5b had moved onto
  its line. It was stopped at its wall-clock limit before its own last render. The seat rendered everything, compared
  checksums with r5b's (12 pictures differ: `bg.park.last` and screens 1, 6, 9 and 11), opened them and measured.

A render service in the scratch ran the pinned `render.ts`, whose hash never changed. It is stopped, and no browser is
left. Codex wrote only in `client/skin/` (12 files changed, 6 new: `changes.ts`, `collection.ts`, `gods.ts`,
`offer.ts`, `receiver.ts`, `signs.ts`), with no git change and no test edit.

## Measured

- **The gate** (`pnpm yard check --stage T6 --game only-skating`, in the lane): `art.hue-spread` pass (64),
  `art.public-paths` pass (200), `art.vibrancy-and-busyness` pass (70).
- **The art check, on the finals** (78 pictures, 64 figures): hue (red plus orange 0.7%, rose leads), vibrancy (strong
  colour 12.1%, floor 10.8%), busyness (4.7%) and consistency pass. `coverage` fails, as it does for every style sample.
- **The art check, on the screens:** all 14 kept screens and 4 scenes pass. Screen 1's figure band is 11.8% at 1024
  wide. One screen shown and not kept is out: the Last Park one step beyond at 2560 wide reads 6.8% strong colour
  against 6.9%. Outline faults only the eight step-beyond screens, which have no masks, as before.
- **Kept pictures:** `keep.py --check` exits 0. `refs.mts` rewrote `docs/yard/only-skating/style/references.json`. The
  kept screens' strong-colour floor went from 7.9% to 6.9% (the Last Park's fight at 2560 wide), and the outline line
  from 25.6 to 25.2.
- **Act 4's places:** the Last Park alone has no red, orange or rose and no warm point, at a mean L* of 14.3. The pump
  room's stove is 0.16% of the place. Screen 9's stage reads L* 28.8 at 1024 x 768.
- **Code:** `tsc` is clean for the client and its tests. The client tests pass 253 of 253 (238 before, 15 new).
  `pnpm gfx --game only-skating` is green. `belongs.py check` on the packet, tables, test and look code exits 0.
- **At the trunk's head.** The lane holds T2 r3's bible; the gate merges the trunk first. In a scratch copy of that
  merge with this round's files laid over it, `tsc` is clean, the client tests pass 254 of 254 and the game's story
  and map tests 113 of 113. There the tests hold the look's words to the bible's: the gods' names, the feats' names,
  the offers' lines and Skate with her.

## Decisions

1. **The drafts' folder is named in the manifest, not moved out.** The other way was to take the three folders out of
   the lane. LN526 (1) says they are committed. To overrule, drop the line from `lanes.graphics` and delete `look/`.
2. **The seat did not run the `Kept:` checkpoint.** A seat is told not to commit. The lines are above. To overrule,
   let the synthesis seat of a kept stage run `--unit reasons`.
3. **Three Codex turns on a fresh thread, for this seat.** Round 4 read LN526 (3) the same way.
4. **Screen 9 shows the moment the secret opens,** not a plain run's last fight. It is the fullest state the screen
   holds: eight blessings, all four changes, the 8x4, the second control. To overrule, change `lastPark`.
5. **One change a god, and a second blessing does not deepen it.** The story left this to T6. The bar's count says how
   many. To overrule, the rig takes the count.
6. **The look's words are data held to the bible by tests,** not imports from it, because the lane's bible is a round
   old. To overrule after the merge, import `gods` and the strings in `client/skin/ui.ts`.
7. **Screens 9 and 10 are kept screens.** They set lines of the references. The floor of strong colour is now the Last
   Park's. To overrule, take 9 and 10 out of `OWN` in `keep.py` and run `refs.mts`.
8. **The Last Park is lit by the gods alone, at the cost of colour.** Screen 9 at 2560 wide read 9.7% strong colour
   with blue-white pools that nothing made, and reads 6.9% without them. The story gives the park no light of its own.
9. **r5c's work was kept though it was stopped.** Its last message is missing. The seat's own render, checksums, look
   and measures stand in for it.
10. **The blessings named on the offer are the pack's gifts as stand-ins** (Speed, Nerve, Grip). Which gift is which
    god's is the rules'.

## Asks

| Ask | To | What |
|---|---|---|
| `T6-kept-result` (new) | harness | A result carries `shrinks` to the round's checkpoint and no `kept` or `amends`, so a kept stage's seat cannot state its findings |

`T6-look-paths` no longer holds the stage: the manifest names the folder. `T2-gods-answer` and `T2-client-pins` are
the slice's. `T6-look-near`, `T6-sandbox-render` and `T6-cinema-pose`, `-colours`, `-pass` are still open to the
harness.

## Done

- The stage's end can pass: the drafts are in the lane's paths, and the ten `Kept:` lines are written.
- The look follows the story's round in fifteen tested things, with two new kept screens, a new figure, three new
  poses and two new places. The packet, the pose plan and the references are current.
- The gate, the art checks on the kept pictures, the typecheck, the client tests and `pnpm gfx` pass, in the lane and
  on a copy of the merge.

## Open

1. The Last Park one step beyond at 2560 wide (screen 11, shown and not kept) reads 6.8% strong colour, a tenth of a
   point under the kept screens' least. No Codex turn is left this seat.
2. The stage's end will ask for the ten `Kept:` lines until the session runs the command above.

## Left

- The endings' pictures (Velvet old in *Down at Last*, the kiss, the drop ship's cabin) and the later pictures of
  Velvet's shadow are scenes of a later stage. The packet says how each is built.
- The feat's sizes and the Last Park's rules are T3's. The look draws a name and a number.
- For T7: the slice draws the look's symbols under the client's glyph names (packet section 14) and reads the answer
  to a blessing by its god's kind.
- Still weak in the pictures: Scuff's longer fingers and the cracks in her crust read only close up; the Carver at the
  home is faint by design; the Last Park's bowl is mostly under the fight's plates.
- Not measured this round: the Last Park's draw count, and nearness to the yard's other looks with the new screens.

## Late notes

I read the file at the start, at each append to my notes, and before this report: 207 rows, LN257 to LN635, with no
row added while I worked. The result lists every row.
