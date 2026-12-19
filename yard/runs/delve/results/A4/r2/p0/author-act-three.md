# A4 r2 p0 author-act-three

Seat: author, lens act three, round 2. Parts from LN462: Act 3 read once against the rows; the preview that is the fight (LN446, LN457); the later firings (LN447, LN458); the one function the preview and the fight share.

## Done

### One function for the preview and the fight (LN446, LN457)

- `yard/games/delve/mechanics/course/forecast.ts` `preview(game, state, payload)` runs the step's own turn end (core `runTurnEnd`: the course's Work as the fight lays it, keepsakes held, then the noise) on a copy. It returns the fires, every hit dealt to a foe with the card that dealt it, the events said, and the fight after.
- The course port reports to it: `yard/games/delve/mechanics/course/port.ts` `watchingWork`. Each fire is reported, and each hit is credited to its card. The amount is core's own `hit` event, so Rise, Undermined, Blinded, Ravenous, a lit foe and the keepsakes' `hit` point are all in it. The fight itself is never watched.
- `forecast`, the contract member `fires` and `forecastWork` now all come from that one run. `workFires` is deleted. It was a second Work with its own port.
- The page reads it once (`yard/games/delve/client/turn.tsx` `turnOf`). It gets the fires, what is said and the fight after from the preview, and a new `dealt` (`client/shape.tsx` `CourseTurn.dealt`; `turn.tsx` `dealtOf`).
- A laid card's face shows the hits it deals (`client/table.tsx` `faceLine`, `dealtLine`; `client/course.tsx` `LaidCard`). These replace its size at its tier. Equal hits show as "8×2". A card that strikes every foe shows what each foe takes at each fire: "12 all", or "12/18 all" when an Undermined foe takes more. A digger that only digs this Work shows no hit. A wall that strikes under the Fold shows its hits.
- The instance LN445 names: an edge the smith's cards fire again (Draw the Edge, Bellows Chain, Edge on Edge). Its face showed one hit and the Work dealt two. Keld's Mark, Draw the Edge, Pick: face 8, dealt 8, 8.
- What the other seats' cards need of the function: nothing more. A hit made through the Work's `strike` shows on its card's face, whatever its count. Act-two's new Temper count and act-one's light count reach the face through the Work itself. One rule for every card: deal a foe's hit through the port's `hit`, never core's `dealHit` directly, or the face cannot credit it.
- Cost: `forecast` takes 0.035 ms a call, against 0.025 before (2,340 calls, scratch bench). `turnOf` now runs the turn end once where it ran a Work and a turn end.

### Later firings (LN447, LN458)

- Ruling: a later fire lands on what stands next. On the face, that is the seam's next ore while the seam holds any. With none left there is no face (`work.ts` `faceOf`), so the card does what it does: a digger hits its foe. Off the face, a fire whose first fire felled its foe hits the next foe. No ore is made where the seam has none, so the ore's economy is unchanged.
- The fight already did this. A probe over 10,152 real fights lost no fire: six repeat sources, six diggers on the face, three keepsake sets, two tiers, every case. What failed the player was the page and the words. The face showed one hit at the card's size, and no word said what a digger does once the seam is out.
- The words: the keyword `seam` (`client/index.tsx`) now says "digs in place of what it does while the seam holds ore" and "A fire after the seam is dug out does what the card does, so a second fire is never lost". This is the rule every digger follows. It is not on each card: with act-two's new sentence, Keld's Heirloom's face already runs past the 40 words a card holds (`cards.words`), and this would add five more.

### Act 3, read against the rows

- No change. The Lamp-thief's sack lights the King's fight (`litWhen` sets `litAlways`), and act-one's one light count reads that as one light (LN444, LN459).
- No Act 3 text says "worked" (LN449), and no Act 3 foe or fight reads Cracks (LN452).
- The King (LN45, LN54, LN157) and the rest of Act 3 are carried whole from round 1 (`yard/games/delve/content/act3/`), as LN462 asks. `yard/games/delve/test/act3.test.ts` passes on the base with my change.

## Tests

- `yard/games/delve/client/test/preview-is-the-fight.test.tsx` (LN446, LN457, LN445). It covers every card kind beside its road's partners and every keepsake, in all three acts: 4,140 rows. Delve's four statuses that change a hit are each present on rows that hit. The preview's hits equal the step's hits in order, and each laid face shows exactly the hits it deals.
  - On the base (lane head f4e18c714), with the preview built but without the face mend: 634 of 4,140 rows are wrong, and LN445's instance fails.
  - Passes after, in 16 s.
- `yard/games/delve/client/test/later-fires.test.tsx` (LN447, LN458). Every repeat op in the pool is found by its op (twice, twiceIf, timesPer, repeat, refire, again: 8 cards). Every keepsake that fires a card again is found too (Bellows Chain, Double Hook). Each is tried on the face of a one-ore seam and against a front foe at 1 health. No fire does nothing, the face shows every hit, and the seam's words say the rule.
  - On the base: 188 faces are wrong and the words are missing.
  - Passes after, in 4 s.
- `yard/games/delve/client/test/strikes.ts`: what a face shows and what the hits make, shared by the two tests.
- I applied my change alone to a copy of the lane head, so other seats' half-written files were left out. On that copy these gameplay tests pass, 331 tests: `test/course.test.ts`, `probes-r2`, `probes-r3`, `probes-r4`, `probes-r8`, `examples`, `promises`, `runs`, `work` and `act3`. On the same copy, the client's engine and words tests pass (41, with my two). Fourteen rendered tests about laid faces and the face's marks were run. One fails there only because the copy lacks the card art, and it passes in the lane. The five rendered tests that read a laid card's numbers pass in the lane. Seventy-five fight tests ran with none failing; I stopped that file before its end because it takes over a minute a test under this load. The lane's client typecheck is clean.

Checkpoint: 90429364216b in the lane (author-act-three, 8 files). My lines in `client/course.tsx` and `client/index.tsx` went into act-two's checkpoint c02839283, since both seats edit those files.

## Carried, dropped

- Carried: Act 3 as round 1 wrote and joined it.
- Dropped: `workFires` in `mechanics/course/forecast.ts`, the preview's second Work.

## Open

- `client/turn.tsx` `scalesOf` (the Temper, Drive Home and Fold chips) still runs a Work of its own.
- `client/table.tsx` `digFires` and `faceSoft` still replay the dig with their own rules. They show ore, not hits, but they are copies, and they leave out a `deep` digger, Keld's Stamp's digs and Follow the Vein.
- A thing standing from an earlier Work (a wall, Light the Room beside the course, a lode) shows its hits on no face. The foes' after-marks carry them.
- Ask `A4-preview` (to harness): the gate checks content.preview-equals-fight and content.repeat-firings-kept can read `preview` and the two tests, or bind LN446 and LN447 to them.
- The whole client suite and `pnpm game --game delve` are the integrator's to run at the join.

## Decisions

- A later fire after the seam is dug out does what the card does (a digger hits its foe). The other reading, a "next ore" past the seam, would make ore the seam never held. To overrule: say so, and the dig takes ore beyond the seam's own on a later fire.
- The rule is said in the keyword `seam`, not on each digger's card. Saying it on the card adds five words, and Keld's Heirloom is already past the 40 a card holds. To overrule: move the sentence to `courseText` in `mechanics/course/words.ts`, and cut Keld's Heirloom's other words to fit.
- The instance LN445 names is the smith's later fires. An edge that Draw the Edge, Bellows Chain or Edge on Edge fires again showed one hit on its face. On the base, a laid face never got an edge's lifted tier wrong, so this is the instance the test fails on. To overrule: name another instance, and the whole-pool test takes it as a named case.
- A card that strikes every foe shows each fire's amounts once ("12 all"). The other choice was one number per foe hit ("12×2 all"), which reads as two hits each. To overrule: drop the `every` branch in `client/table.tsx` `dealtLine`.
