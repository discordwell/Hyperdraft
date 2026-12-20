# A3 r2 p0: referee, the revised pool held against the owner's rows

Seat `referee`, stage A3 (the pool) of `beast`, round 2 (critics and a revision), part 0, shape `several`. Lane: the
gameplay lane of beast, branch `yard/beast/A3`, base `000dfe21d`, with the revise seat's work uncommitted (49 files).
This seat changed no file in the lane. Notes: `run/notes/A3-r2p0-referee.md`. Scratch: `pnpm yard stage scratch A3
--game beast --round r2 --part p0 --seat referee` (the pool's dump, the scaler count, the check outputs).

Read: the revise's report and the four judges' reports of this round, round 1's referee, the gate's verdicts
(`run/verdicts/A3.json`, made at 10:58Z on content `4b71cb3d9609c8e6`, before the revision), the asks, and the late
notes (135 rows, LN6 to LN432 with S1-Q1 and S1-Q2, the same at every read).

Checked from the pool itself, not from the reports:
- A dump of every kind and trophy as core renders it (`cardTextAt`, `relicText`), with each face's operations.
- The scalers counted by the module's own `scales` (`yard/games/beast/mechanics/cage/scales.ts`).
- Op lists compared with the numbers removed, and each card's ops held as a set against every other's.
- A grep of the cage's rules, trophies and families for each spelling of a cap.
- Run in the lane: `content.card-words` pass (246), `engine.text-from-data` pass (188),
  `engine.player-text-words` pass (562), `content.owner-numbers` pass.
- `content.counts-explained`, run in the lane on the final code: one fault, the big noise's turn claim
  (`A3-noise-turn-makers`). On Camera's sentence, mended after the revise's last reading, now holds.
- `titles.py lint` passes (10,425 titles), and all 179 names of the pool pass `titles.py check` (LN30).

The measures (census, growth, pool census, fight ends) were not made here. Each is stale on this content and the
gate makes it. The routes measure the revise started is running (`run/lab/routes.progress.json`); I left it alone.

## 1. In short

- **The round did what LN432 asked, but for the Crowd.**
  - The fire census was read again on the game's drafter.
  - The soft lock is a lost race, with its ask filed (`A3-trap-race`).
  - The routes measure is running, niced, on two workers.
  - The Dread clears 3 acts of 10. Going Live pays, the opening draws three of ten, and On Camera and Starstruck show
    what they do.
  - The Crowd still clears none of 10.
- **The seven checks:** five hold, and two hold with a finding each. Two cards now hold another card's whole act
  (G3), and the caps list misses three spellings this round made (G5).
- **Six findings for the fixer, all small:**
  - G1: dare faces print base stakes under three trophies.
  - G2: no trophy makes or spends cards used up.
  - G3: Thumbnail Face holds The Unboxing's act.
  - G4: the big noise's sentence is false under Feedback Loop.
  - G5: the caps list misses three spellings.
  - G6: two asks give a cause the build no longer has.
- **Tuning data for A6:** five items. The worst is the Crowd at 0 of 10, which contradicts LN256 for one route.
- **Readings for the owner:** eight. The one he most needs is O1: six routes and the counts on the screen, with one
  route that still clears nothing.

## 2. The checks the brief names

| Check | Result |
|---|---|
| Every archetype has a route, its scaler and partners named, and a best deck; no route asks nothing | **Yes on paper; one route clears nothing.** Section 2.1 gives each route from the pool's own route and role tags. Each has makers, readers and named partners, and a census deck (`yard/games/beast/players/census.ts`). The Crowd's deck clears 0 of 10 at Act 2's size (T1). No routes reading exists yet. On the pool before this round, judge-bold's replay of the measure's first phase found no scaler that starts by itself (55 of 55, highest Turn It Up 1.76 against the line of 2.5). This round made Thumbnail Face a scaler that makes its own count (T2). |
| The caps list is complete | **No, by three spellings this round made (G5).** Every spelling round 1 and judge-bold listed is still in the pool as listed. Round 1's fixer kept the used-up readers (Bury the Tape, Empty the Warehouse) and Sticky Note's one card; judge-bold's table leaves those out, but round 1 kept them with reasons, so they are covered. The rest of the grep found clamps in worth functions only. |
| The bold critic's list was taken whole, and each item left out has a reason other than strength | **Yes.** B15 to B21 are each in the code (section 2.2). B21 is built aimed, not on the room, for sameness 1.2: on the room it was Mosh Pit's act. That reason is not strength. Turn It Up's swap (judge-bold 5) was conditional on a tier reading that calls it self-starting; that reading was not run (two workers at most), so the condition never arose. |
| No card carries hand-written text | **Yes.** No kind has a text field, and no trophy has `says`. Every face comes from its operations, and every trophy from data. Buffering's `says` is core's junk field, given at T7 for LN161. It is no offered card. The rules line `cage.kept` names the three kept cards, as promise 14 does. |
| No two cards share an effect structure once numbers are removed | **No two share one; one holds another's whole (G3).** No two of the 122 kinds share an op list, base or better face, with or without their flags. Held as sets, a card holding a starter card or a one-coin plain card (Encore, Take Cover, Hype Man, Cold Spot, Lights Out) is a floor and passes. Two such holds were made this round: Thumbnail Face holds The Unboxing's reader (G3), and Reaction Shot holds Wait For It's two coins. The second passes, since its own act is the panic converter. |
| The counts in `plan.ts` are the pool's | **Yes.** 122 kinds, the plan's 122 (125 decided, 3 waiting), and Buffering as junk. 57 trophies, the plan's 57 (61 decided, less two boss and two fence trophies waiting): 17 common, 19 uncommon, 11 rare, 10 boss. 56 scalers by the module's `scales`, the plan's 56 (57 decided, less Solid Gold Bars). Statuses 3, marks 7, archetypes 6, growth 6. Ten boss trophies are in `plan.unfired`, Feedback Loop among them, and so is Double or Nothing (O4). |
| No id carries the game's title or hook | **Yes.** The title is "Everybody Back In"; its card's key is `pile_in`. The hook names the Beast, YouTube and a hundred days. `beast_` is the pack's namespace (round 1's decision 2). `hundred_days` and `barsByHundreds` name the owner's example card (LN7), not the hook. This round's new ids (`feedback_loop`, `barsOnOwnRun`, `scareByHeads`, `NAN_DRAWS`, `drawRelics`, `volume-show`, `crowd-show`) carry neither. |

### 2.1 The routes, from the pool

| Route | Its count | Readers and converters | Makers and multipliers | Census deck | Acts at Act 2's size |
|---|---|---|---|---|---|
| The Show | your Hype | The Unboxing, Crowd Barrier, Turn It Up, Premiere Night, The Big Reveal, Cool Down, The Front Row, Thumbnail Face; Going Live, Live Stream, Superfan, Reaction Shot read noise, On Camera, Hype given, panic | Hype Man, Wait For It, Shout-Out, Thumbnail Face, Like and Subscribe, The Crowd Goes Wild; Go Viral, Megaphone | `SHOW_DECK` | 17 of 40 (round 1) |
| The Volume | the big noise | Air Horn, Wall of Sound, Stage Dive, Ringing Ears, Speaker Stack, Mosh Pit | Encore, Up to Eleven, Mic Drop; Make Some Noise!, Louder! | `VOLUME_DECK` | 10 of 40 (round 1) |
| The Dread | Creeped Out | Boo!, Across the Hall, Contagious, Under the Covers, Ghost Story, Lights Flicker | Under the Bed, Cold Spot, Look Behind You, Overnight Challenge, Monster in the Vents, Nightmare Fuel; Night Terrors, Double Feature | `DREAD_DECK` | **3 of 10** (this round, 10 dev seeds) |
| The Crowd | heads in the cage | Peer Pressure, Lean In Hard, Head Count, Group Photo, Packed House, Squeeze In, Mixed Company, Domino Effect, Help Me Out | Bump in the Night, Everybody Back In, Plus One, Bring a Friend, Conga Line | `CROWD_DECK` | **0 of 10** (this round, five decks) |
| The Build | your bars, kept past a door | Check the Locks, Rattle the Bars, Behind the Bars, Cage Match, Carry the Set | Scaffolding, Measure Twice, Brace Yourself, Not You; Double Up, Deluxe Cage | `BUILD_DECK` | 5 of 40 (round 1) |
| The Giveaway | cards used up this fight | Bargain Bin, Bars on the House, Biggest Giveaway Ever, Bury the Tape, Empty the Warehouse | Give It Away, Gift Card, Clear the Shelves | `GIVEAWAY_DECK` | 19 of 40 (round 1) |

The Show, the Volume, the Build and the Giveaway were read in round 1 on 40 seeds. This round changed three of their
cards (Going Live, Thumbnail Face, Reaction Shot) and none was read again.

### 2.2 The bold list, item by item

| Item | In the code |
|---|---|
| B15 Lights Flicker holds what it runs in | `pool/dread.ts` `flicker`: `barsOnOwnRun` 100 at both faces. 40 words, at the `cards.words` line. |
| B16 Domino Effect runs down the row | `ops/crowd.ts` `passOn`: a loop that goes on past each link brought to its nerve. |
| B17 Studio Audience reads the biggest cell | `trophies.ts`: `Math.max(0, ...block.map((c) => c.heads))`. |
| B18 Going Live waits for the loud turn | `pool/show.ts` `going_live`: `pocket`, Hype 1 (3), all the noise. The revise also added a draw (T3). |
| B19 Feedback Loop | `content/relics.ts`, `trophies.ts` (carry all; price at `afterNoise`). It is in `plan.unfired`, and its picture is asked (`A3-card-feedback-loop`). |
| B20 The Crowd Goes Wild counts heads | `rules.ts` `door`: `s.powers.wild * heads`. |
| B21 Peer Pressure reads heads | `pool/crowd.ts`: aimed, `scare` 2 then `scareByHeads` 3 (4). Aimed for sameness 1.2 (the decision is the revise's). |

## 3. Findings for the fixer (the gate's own words)

**G1. Dare faces print base stakes under three trophies.** worst 2. L52 holds that what the text says is what the game
does. Under Stunt Mat (forfeit halved), Prize Budget (2 more forfeit) and Double or Nothing (pay twice), every dare
card still prints the base stakes for the whole run. This is TT-4's last part, which the revise left (its open item 9).
- The cause: the cage words the dare's clause through core's `cardOp.text(ev, n, said)`, which takes no trophies
  (`yard/games/beast/mechanics/cage/words.ts` `otherClause`). `betText` also reads `DARE_TUNING`, not
  `dareTuning(game)`.
- Mend, in the lane:
  - `cageCardText` already takes `held`. Either the cage words the bet's whole-run stakes itself, or core's
    `cardOp.text` takes `held`. Core is the gameplay lane's, as the revise's `FirstChoice.drawRelics` shows.
  - The rise for each dare already open changes within a turn, so it stays the dry play's (`A3-dare-stakes`).
- Test: a dare face under Double or Nothing says twice the pay, and one under Stunt Mat says half the forfeit.

**G2. No trophy makes or spends cards used up.** worst 2. `content.core-share` fails on "used up". It wants at
least 3 trophies acting on the count, one of them making or spending it (LN177). Two halves:
- The probe's half: it sees none of the four trophies that pay on the count (`A3-share-heard`). That half is the
  harness's.
- The pool's half: all four only pay. Even with the probe mended, the band fails until a trophy makes or spends the
  count.
- Mend: judge-buildable 7.7. Add a port verb that uses up one stated card (`useUpOne` in `mechanics/types.ts`
  `CagePort`, the real and dry ports, and `test/helpers/fake-room.ts`), then a trophy through it. A rule must state
  which card is used up (`A3-give-choice`).
- The revise left this (its section 3.7) without a reason beyond the ask.

**G3. Thumbnail Face holds The Unboxing's whole act.** worst 1.
- With the numbers removed, Thumbnail Face is now `scare`, `scareByHype`, `onCamera`. The Unboxing is `scare`,
  `scareByHype`. Both are once, aimed, Fright, reading your Hype and keeping it.
- The revise made this for On Camera's count (its section 2). It is the shape judge-sameness 1.1 parted: one card's
  act whole inside another's.
- Mend: give On Camera's maker a reader in a shape no Show card holds, for example Block for each Hype, kept (Cool
  Down spends it). Or have it read the On Camera on its thing ("1 more for each On Camera on it"). Then read
  `content.counts-explained` and `content.count-twice` again.
- This also bears on T2.

**G4. The big noise's sentence is false under Feedback Loop.** worst 1. `mechanics/cage/counts.ts`, the `noise`
count's `says`: "It is gone when the turn ends, but for what Echo Chamber carries over."
- Under Feedback Loop it never falls in a fight. The page draws this sentence as the chip's tip (`COUNT_SAYS`), so a
  player holding the new trophy reads a false rule (L102, LN172, B5.29-page-says).
- Mend: name the trophies that carry it from the pack, as `makersOf` names a mark's makers.
- Test: the sentence names Feedback Loop.

**G5. The caps list misses three spellings this round made.** worst 1. Name each, kept or removed, with its reason:
- Studio Audience reads only the block's biggest cell, a top over cells. B17's reason: it pays a run that built one
  big door, where every cell would pay what every deck makes (LN297).
- Foam Finger skips each turn's first run-in. Sameness 1.4's reason: it parts the trophy from The Crowd Goes Wild's
  count.
- Feedback Loop takes Echo Chamber's place when both are held (`trophies.ts`: the carry is all, and Echo Chamber's
  half is never read). See O5.

**G6. Two asks give a cause the build took out.** worst 1. `A3-r2-client-moved` item 2 and `A3-held-falls-walks` both
say a Starstruck thing pushes less in the cage. The revise took that job out (its section 3.5).
- The client suite's list (the revise's scratch `client-tests.txt`) was read while it stood, so its 18 red tests may
  now be fewer.
- Mend: read the client suite on the final pool, then correct both asks' lines and the count.

## 4. Tuning data for later stages

**T1. The Crowd clears no act (A6).** worst 3. 0 of 10 at Act 2's size after B16, B20 and B21, in five decks (the
revise's section 4). This contradicts LN256 for the Crowd.
- Where it dies moved from the Eyes to the guards. The revise's theory: the guards' cut takes the bars a door of many
  heads needs, and the Crowd deck holds no answer to a cut.
- To test: the same 10 seeds with Gaffer Tape held, and with Steel Bars in the deck beside Peer Pressure. The round-1
  fixer read two Steel Bars only before Peer Pressure.
- This is the one round LN385 gives a finding. It is carried.

**T2. Thumbnail Face makes and reads its own count (A6; this stage's band if the routes reading lands first).** worst 2.
- How it feeds itself: On Camera gives 1 Hype for each card that reaches the thing, for each stack on it. Every card
  of Loud 1 or more reaches it, the starter's included. Each Thumbnail Face adds a stack and reads the Hype.
- So copies of one common feed each other through any card beside them, and Hype never falls.
- The theory: alone at three copies on a boss, it reads near or past `routes.line`.
- Read it in the measure's first phase. If it starts by itself, its count becomes the On Camera that other makers put
  on (G3's second mend does this).

**T3. Two numbers were raised for the drafter's blindness (A6).** worst 1. Going Live's draw and Crowd Pleaser's 2 to
5 Hype a dare. The revise names the cause of each as the deck-blind drafter (`A3-deck-worth`), not the card (LN90).
When the ask lands, read each at its round-1 number. Final Round, Musical Chairs and Quiet on Set! are not in this
item: the lookahead read each, and their draws pay the place each holds (LN88).

**T4. Peer Pressure reads a count every deck fills (A6).** worst 1. Heads in the cage rise as any deck cages
(round 1's T2, LN297). Read it in a deck that is not the Crowd's, at a boss.

**T5. The Dread's three acts are on dev seeds only (A6).** worst 1. Read the same deck on confirm seeds. Lights
Flicker now runs the room in and covers it in one play (LN141), so read it as carefully as a scaler. Its height stays
(judge-bold 7).

## 5. Readings the owner should see

**O1. Six routes and the counts on the screen, with one route clearing nothing.** worst 3. Round 1's O1 stands.
- LN176 asks for more cards and depth, and LN189 says one count done whole reads deeper than five done thin. The pool
  keeps six routes, each on its own count, and the marks beside them.
- After two rounds the Crowd clears 0 acts of 10 (T1). The Dread clears 3, and the Show, the Volume, the Build and the
  Giveaway clear acts.
- The owner called v0.5 janky (LN170) with fewer counts than this.
- Defensible: each count has its makers, multiplier and cash-in, and `content.count-twice` passes.
- To overrule: fold the Crowd's heads readers into the Build (bars by heads) and the Show (Hype by heads), and keep the
  run-in chain as a Dread partner. That leaves five routes.

**O2. Every drawn card is still played.** worst 2. Round 1's O2 stands (T7-plays-itself, LN137, LN170).
- This round adds a third card that stays in the hand (Going Live) and four cards that draw.
- Order, target, the cards that stay and the give-aways are the choices.
- The alternative is a step back to T3.

**O3. The days on a door still do nothing.** worst 2. LN171 asks why a player would want the tally higher.
- The revise answers with The Tally Wall's Block, but it and Tally Marks both read the cells A Hundred Days shut, not
  the days.
- The hundred days on a door still have no reader. Promise 22 forbids one, and no page shows a 100 (`T7-days-job`).
- Defensible: the cells are what a person sees counted. To overrule: give the days a job (a step back on promise 22),
  or take the number off the door.

**O4. Double or Nothing is named "unfired" for the drafter's blindness.** worst 2. `plan.unfired` is for a thing that
by design never fires (P6). Double or Nothing fires in sampled encounters, and no whole run's drafter takes it.
- It is an uncommon a person is offered in Act 1, and `content.fire-census` passes with it listed.
- Defensible while `A3-deck-worth` is open: no number raises it and keeps its name.
- To overrule: retune it until a whole run takes it, or hold it out of offers until the ask lands.

**O5. Feedback Loop is Echo Chamber's act at a boss.** worst 1.
- Feedback Loop carries all the noise, with a price. Echo Chamber carries half. Held together, Echo Chamber does
  nothing.
- judge-sameness's rule 3 calls a second trophy on one act one too many. judge-bold kept both: the rare tier keeps
  the Volume's only carry, and L21 wants a boss relic that takes the limit off.
- To overrule: fold B19 into Echo Chamber and move it to the boss tier.

**O6. Starstruck softens a quarter at any stacks.** worst 1. L116's quote asks that Weaken "do a little bit more".
- Kept on the census: Selfie +1.17 and Free Samples +1.09. It now shows in 38 fights of 69, read in the lane by the
  revise.
- To overrule: `STARSTRUCK_BPS` 5000 (`yard/games/beast/content/statuses.ts`).

**O7. Fewer than half the names send up a challenge-video format.** worst 1. Round 1's O6 stands (LN10). The new name,
Feedback Loop, is a sound word.

**O8. Promises stand in words while cards lift them.** worst 2. Round 1's O5 stands unchanged. This round adds no
promise exception. Changing a promise's words is a step back to T3.

## 6. Every row this brief names

"Answered" names where. F, G, T and O are this report's items; "r1" is round 1's referee.

### The owner's rows for this stage

| Row | Verdict |
|---|---|
| L52 | Partly. Cards come from their operations and trophies from data; `engine.text-from-data` passes. Missing: dare stakes under three trophies (G1). |
| L102 | Partly. `engine.player-text-words` passes; the big noise's sentence is false under Feedback Loop (G4). |
| L122 | Answered: the Dread, Creeped Out landing every turn, clears 3 of 10 at Act 2 (on dev seeds; T5). |
| L124 | Partly. Studio Audience's threshold is gone (B17), and no new spike rests on a narrow condition. The Crowd's spike does not carry an act (T1). |
| P6 | Read another way: boss trophies wait on A4 (r1 O7, defensible); Double or Nothing is named unfired for the drafter's blindness (O4). |
| P8 | Answered: `content.owner-numbers` passes; A Hundred Days' hundred (LN7) stands with its dated comment. |
| B5.14-rarity-boss | Answered in design: rares at a boss through core's `rarePity`. Read once A4 gives a boss that does not end the run. |
| B5.24-routes | Partly. Six arranged routes; no routes reading yet (the measure is running); Thumbnail Face may start itself (T2). |
| LN70 | Answered: `bold.far-stronger` passed at the last gate. The gate reads it again on this content. No height was lowered. |
| B5.27-map-made | Answered: `content.map-made` passes (500 maps, the revise). The pool changes no map rule. |
| L52-examples | Answered: `engine.promise-examples` passes (the revise). No promise changed. |
| LN75 | Answered: no card reads deck size, and `balance.growth-pays` passed at the last gate. |
| LN77 | Answered: the starter is unchanged. Four more cards draw, which lessens what a larger deck costs. |
| LN79 | Partly. Going Live, the one dud, is retuned and read in a bridge deck. The census is made again at the gate. |
| LN81 | Answered: the census counts the resource a card gives; the dare trophies' worth waits on `A3-deck-worth` (T3). |
| LN85 | Answered: each weak card was retuned with its cause written (the revise's 3.3 table), and the round is kept. |
| LN86 | Partly. Each finding has a theory. Going Live's cause was the drafter, and it was retuned anyway (T3). |
| LN88 | Answered: Final Round, Musical Chairs, Quiet on Set! and Going Live now pay the place they hold. |
| LN90 | Partly. Nightmare Fuel's worth is mended, with a test. The deck-blind drafter is asked (`A3-deck-worth`). Two numbers were raised for it meanwhile (T3). |
| B5.29-page-says | Answered: `page.says-true` passes (149,780 claims, the revise). G4 is a tip, not a claim. |
| B5.29-renders | Partly. `page.every-card-renders` passes. The beast client suite is red (18 of 450 at the revise's reading), and the client's test typecheck has been red since A3 r1. Both are asked of graphics (`A3-r2-client-moved`, `A3-client-reds`; G6). |
| B5.29-look-alike | Answered: one pair, Give It Away and Bargain Bin, which is the check's own reading (`A3-fate-count-words`). The revise read it on the final words; this seat's run of the check did not end (section 9). |
| B5.29-fights-end | Answered for the content. The one soft lock is a lost race that ends, and its reading waits on `A3-trap-race`. The loop finder finds 0 loops in 20,000 decks. |
| B5.21-card-words | Answered: `content.card-words` passes. The longest faces are 40 words, at the line: Lights Flicker and Triple Dog Dare. |
| B5.29-wins-through | Answered at the last gate. The census is made again at the gate. |
| B5.29-growth-use | Not read: untrusted, with no reading (LN390, carried to A6). |
| LN154 | Answered: Duck is kept and a burst halves Creeped Out. The trap is a lost race (`A3-trap-race`). |
| LN172 | Partly. Starstruck and On Camera now show what they do (`content.counts-explained`, run here: one fault). The big noise's turn claim waits on `A3-noise-turn-makers`, and its sentence is false under Feedback Loop (G4). |
| LN174 | Answered: `content.count-twice` passes. Starstruck's push job was taken out because it was the bars' job. |
| LN175 | Answered: Hype is as built. |
| LN177 | Partly: "used up" has no trophy that makes or spends it (G2). |
| LN233, LN332, LN334 | Answered in design: 118 offered cards and 57 trophies. `balance.pool-seen` passed on cards at the last gate and is made again. |
| LN235 | Partly. Five routes clear acts; the Crowd does not (T1). |
| LN340 | Answered: the opening draws three of Nan's ten by the run's key (`FirstChoice.drawRelics`, with its test). Read again at the gate. |
| LN296 | Answered: `balance.no-cruise` passed at the last gate; the no-cruise list keeps its heights. |
| LN323 | Answered: the advisory passed at the last gate. |
| LN324 | Answered: `balance.taking-everything-loses` passed at the last gate. |
| LN380 | Answered: no height was lowered. Jump Scare and the no-cruise list stand. |

### Lines this stage carries

| Row | Verdict |
|---|---|
| L2 | Answered: core's first choice draws relics, built in the lane because the stage showed the need. |
| L21 | Answered: Feedback Loop takes off the noise's fall. Earplugs, Night Light, The Old Padlock and Spare Key stand. |
| L25 | Read another way: six archetypes, not "a few" (O1). |
| L27 | Answered: each mark and status has makers and readers. |
| L28 | Answered: Mixed Company, Mixed Bag, Never Seen This Before, Prop Box and Trick or Treat. |
| L34 | Not readable: `balance.always-picks` is not built. |
| L116 | Read another way: no mark ends with its turn, and Starstruck stays at a quarter (O6). |
| L133 | Answered. |
| P1 | Answered: Feedback Loop keeps its whole carry with a price of its own, and no payoff was averaged down. |
| P17 | Answered here (section 10). |
| B5.13-weak-caller | Not the pool's: A4's foes. |
| B5.14-rarity-guidelines | Answered. |
| LN10 | Partly (O7). |
| LN12-cage | Answered: promise 1 stands, and Peer Pressure and Domino Effect land Fright only. |
| B1.4-risk-relics | Partly. Stunt Mat, Crowd Pleaser (5 Hype a dare), Poker Chip and Prize Budget fire; Double or Nothing does not (O4). |
| LN137 | Partly (O2). Each route names its late decisions. |
| LN139 | Answered: The Seeker's Lamp now pays only for Jittery the player put on, and Feedback Loop is priced. |
| LN141 | Partly. Lights Flicker and Reaction Shot now pay twice for one play. The Dread's act reading measured the first; neither is read in the routes measure yet (T5). |
| LN153 | Answered: Duck is kept; Quiet on Set!, Mosh Pit and Reaction Shot calm. |
| LN170 | Read another way (O1, O2). |
| LN171 | Read another way (O3). |
| LN173 | Answered by T3: the cage has no pot, and the pool adds none. |
| LN176 | Answered: this round reworks seven cards on the cage, the bars, Fright, Hype and the block, and adds a trophy. |
| LN237 | Partly. Two bridge decks measure Going Live, Group Photo and The Crowd Goes Wild with their partners. Feedback Loop is not measured in a run. |
| LN238 | Answered: Going Live with Superfan and Go Viral, The Crowd Goes Wild with Special Guest, and Studio Audience with the Crowd's big doors. No card names any of them. |
| LN297 | Partly. The Seeker's Lamp no longer pays for Surprise! (sameness 1.3), but Peer Pressure reads a count every deck fills (T4). Round 1's O4 (Hello's better face, Up to Eleven) stands. |
| LN319 | Answered: no offer is one a player always takes. The opening is one of three, and Feedback Loop carries a price. |
| LN325 | Answered: Feedback Loop is behind a boss. The opening and the Stores offer a choice. |
| LN333 | Partly: read by `balance.pool-seen` at the gate. |

### Late notes placed at this stage

| Row | Verdict |
|---|---|
| LN30 | Answered: the titles list lints, and all 179 names pass `titles.py check`. |
| LN176, LN183 | Answered (as above). |
| LN247 | Partly. The pool is broad (118 offered cards, 57 trophies), and most synergies are unnamed. Winning runs end on five kinds of deck, not six (T1). |
| LN256 | **Contradicted for the Crowd** (T1). The Build was measured in round 1 (5 of 40). |
| LN364 | Answered: the opening draws three of ten. Read again at the gate. |
| LN432 | Answered item by item, but for the Crowd (T1). The routes measure is running; its tier reading was not started. |

## 7. Asks

Open asks to the gameplay lane (none is one this brief says the stage must close):
- `G2-hype-says` is answered in the lane: Hype's sentence now names cards. Its asker may close it.
- `T5-block-job` (placed A4): Studio Audience now reads the block. Its line on the run page is A4's to settle.
- `G5-pool-sounds`: 63 of the pool's family events have no cue in `yard/games/beast/audio/cues.ts`, Feedback Loop's
  two among them. Left by this round.

No ask filed by this seat.

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A card holding a starter card or a one-coin plain card is a floor; only a reader's whole act held by another card is a finding (G3) | flag every hold, Reaction Shot's of Wait For It too | Reaction Shot's own act is the panic converter; judge-sameness passes "two of Block, bars and a calm" | file Reaction Shot beside G3 |
| The Crowd at 0 of 10 goes to A6 as tuning (T1), not to this round's fixer | a gate finding | LN385: a finding gets one fix round, and this was it; LN432 named the Crowd for this round | send it to the fixer now |
| Double or Nothing's `unfired` line goes to the owner (O4), not the fixer | a gate finding: `unfired` is for things that never fire by design | the check passes; the cause is the harness's (`A3-deck-worth`) | a fixer retunes it |
| G2's pool half goes to the fixer | wait for `A3-share-heard` | with the probe mended, the band still fails without a maker | carry it to A6 |
| No measure run, and the routes measure left running | run the census or a routes replay here | the gate makes each, and the routes measure holds the worker slots | run them |
| `beast_` and `hundred_days` do not carry the hook | rename them | round 1's decision 2; `hundred_days` is the owner's example card (LN7) | file a rename |

## 9. What this seat ran

In the lane, each on the final code (content `00197ce90cae214f`, the routes measure's):
- `content.card-words`, `engine.text-from-data`, `engine.player-text-words` and `content.owner-numbers` pass.
- `content.counts-explained` fails on one fault, `content.count-says-otherwise` on `cage.noise` (the turn claim).
- `page.look-alike` ran past 19 minutes of CPU at a machine load of about 33 with no verdict, and I stopped it. The
  revise read it on the same content and code, with one pair.

The pool's dump, its scaler count and the check outputs are in this seat's scratch.

## 10. Done and open

**Done.**
- I held the revised pool against the seven checks of the brief, each from the pool's own data.
- I held it against every owner row this brief names, the lines it carries and the late notes placed here.
- Six findings go to the fixer, five items of tuning data to A6, and eight readings to the owner.

**Open**, worst first:
1. The Crowd clears no act (T1, A6).
2. `bold.routes` and `bold.spike-proved` have no reading. The routes measure is running. Its tier reading
   (`--tier reached`) was not started. The line may not fit the refill shape (`T3-refill-line`), and the measure
   writes nothing until its partner search ends (`A3-routes-first-phase`).
3. G1 to G6 wait on the fixer.
4. `fights.every-fight-ends` waits on `A3-trap-race`.
5. `content.core-share`'s probe half waits on `A3-share-heard`. `content.counts-explained`'s big noise claim waits on
   `A3-noise-turn-makers`.
6. The beast client suite and its test typecheck are red (graphics: `A3-r2-client-moved`, `A3-client-reds`).

**Left.**
- No measure was run here, and no act was read: each is the gate's or another stage's.
- The four routes read in round 1 (the Show, the Volume, the Build, the Giveaway) were not read again after this
  round's changes to three of their cards.
