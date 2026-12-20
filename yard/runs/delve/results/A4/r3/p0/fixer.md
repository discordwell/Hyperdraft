# A4 r3 p0, fixer: what the page says of the horn, the events and the light

I read round 3, as the integrator joined it at the lane's head `038c650f6`, against its judges (LN319, LN325, LN439,
LN442, LN444, LN445, LN449, LN464 to LN467, LN469, LN470). Five faults turned up. Each is mended at its cause, and each
has a regression test that fails before the mend. Every gate the round passed still passes on the checks I read again.
`content.act-seams` still fails, and it waits on the owner.

No card, keepsake, foe or place was added, renamed or dropped, so the art handoff is not written again. No owner's
number moved, so `run/changes.tsv` has no row. Nothing is committed: the stage's end commits.

## The five faults

### 1. The horn's words said no miners come to the King's fight (LN443, LN481)

The bar and the reward say what each of the keepers' things does (`yard/games/delve/content/kit.ts` `KIT_DOES`). The
horn's sentence was "Nobody answers the King's call: no miners come to his fight." But his fight opens with two Hall
Miners in front of him (`content/act3/foes.ts` `KING.rankAtStart`), whatever the kit holds. The horn stops his call,
and nothing more.

- Mend: "Nobody answers the King's call: no more miners join his fight." It has the same number of words, so the
  reward's budget is unchanged.
- Test: `yard/games/delve/test/kit.test.ts`, "promise 17: the horn's words: the rank he opens with stands by him, and
  none joins it". It plays his whole fight with the horn: the rank he opens with stands through his cycle, and none
  joins it. Without the horn, one joins at his opener. The test then holds the words. At the head it fails on the
  words.

### 2. An event's greyed choice gave the wrong reason (LN443, LN469)

An event's page greys a choice the run cannot take, and says why. The reason came from the words of the choice's price
(`client/event.ts` `shortOf`). A gamble has no price, so this check missed it. Six cases were wrong:

- With 5 or 8 health, "Take the whole seam", "Climb down for the coins" and "Sleep a while" said "Nothing is left to
  find." The true reason is that the gamble may cost more health than the run has.
- With every keepsake held, Tansy's "Bet 80 gold on her best piece" said "You have 300 gold."

The mend:

- `canTake` now reads one function, `shortfall` (`mechanics/course/events.ts`). It returns the first part of the price
  the run cannot pay. Failing that, it returns the first thing the gamble may take or give that the run cannot have.
- The page says why from that part: "You have N gold.", "You haven't the health to spare." for a price, or "You
  haven't the health to risk it." for a gamble. It says "Your deck holds none." or "Nothing is left to find." for the
  last two cases.
- Which choices the board offers is unchanged.

Test: `yard/games/delve/client/test/between.test.tsx`, "says truly why a choice it cannot take stands greyed: the gold,
the health it costs or risks, the deck, the keepsakes". It checks every event at five settings of health, gold and
keepsakes held. Each reason must match what the choice pays and every way its gamble can fall. At the head it fails
on the six cases above.

### 3. The discard pile's tooltip said "Worked" (LN449, LN450, LN451)

The tooltip said "Cards laid and Worked, and the rest of the hand at the end of the turn." (`client/fight.tsx`).
Round 2's words test reads only the keywords and the glyphs' titles, so it never read this line.

- Mend: "Cards the Work fired, and the rest of the hand at the end of the turn."
- Test: `yard/games/delve/client/test/tips.test.tsx`, "says 'work' for the Work alone (LN449)". It reads every scripted
  frame, with every word, tooltip and label on it. At the head it fails on this one line.

### 4. Taking the lights away left a Lamp Niche's walls lit (LN444, LN468)

`mechanics/course/counts.ts` `throwDownTo` is the lights count's `set`, which the harness's count probes use. It took
lights away by their cards. A wall that holds a Lamp Niche's light is no light by its card, so it was never taken: set
to none, the count stayed at the number of lamped walls.

- Mend: what is taken from such a wall is its light. The light goes dark and the wall stands.
- Test: `yard/games/delve/test/pool/lights-lit.test.ts`, "taking the lights away darkens a wall's Lamp Niche light, and
  the wall still stands". At the head the count stays at 2.

### 5. The fight page missed a Lamp Niche's light (LN444, LN468)

Two client readers decided "a light" by the card, not by the one count:

- `client/table.tsx` `rowLights`: the row holds a card with the op `light`.
- `lightFired`: such a card has fired.

So in the Old Country's dark, a row of a Lamp Niche and a wall lit every foe. But a dark foe's mark said nothing of
the light, and the replay drew the foes dark through the whole Work.

The mend:

- The preview now records the lights lit after each fire, from the same run of the turn's end the fight uses
  (`mechanics/course/forecast.ts` `Preview.lit`, `lightsLit`).
- The turn carries this count (`client/turn.tsx`, `client/shape.tsx` `CourseTurn.lit`), and both readers read it.

Test: `yard/games/delve/client/test/lights-lit.test.tsx`, "a dark foe's mark says the light on the course lights it,
and the Work lights the foes once the wall stands". With the head's `table.tsx` it fails (`rowLights` false).

## The judges, row by row

- **LN319, LN325**: hold. Every event's choice costs something or is a gamble, and Walk on is the third choice. The
  keepers' things are given as their fights close. One reading for A6: the Tinker's swap of a Brace for a keepsake costs
  less than his 60 gold for the same thing, so the buy is mostly dominated. The prices are drafts.
- **LN439**: holds. An event's card is made at the tier an offer of the act would bring it (`change` `card` through
  core `offerTier`). `test/late-offers.test.ts` holds the bench's tiers in each act.
- **LN442**: holds. Light the Room is a light, and it stays lit beside the course.
- **LN444**: there is still one count, `lightsLit`. Lamp Niche's walls count in it, and so does a fight lit for the
  fight. Faults 4 and 5 were two readers that missed the walls, and both are mended.
- **LN445, LN449**: hold, now that fault 3 is mended. No string a player reads says "worked".
- **LN464**: holds. No offer reads the deck (`test/pool/offers-untied.test.ts`). Ask `A4-first-morning` is still the
  owner's.
- **LN465**: holds. Wedge, Scoring Iron and Spalling Hammer are commons that put Cracks on a foe. Scoring Iron and
  Spalling Hammer also hit that foe. `test/pool/quarry.test.ts` holds the census.
- **LN466**: holds. Core's `enemyArrived` gives each later arrival what the four keepsakes give every foe as the fight
  opens, and a census holds it (`test/late-arrival.test.ts`). No card gives every foe something as a fight opens.
- **LN467**: three bridges stand (Waymark, Lamp Niche, Wedge Cairn). The round measured that a two-road deck is still
  worse than one road. That is open for A6.
- **LN469**: holds. The pool holds 11 events, drawn at random, each with two choices and Walk on. No choice hands over
  a card for nothing. Fault 2 was in the page's words.
- **LN470**: holds. No counter is shown anywhere, and each thing shows as it is gained and while it is held. Fault 1
  was in what the horn's sentence said.

Read and left as they are: "first blow" for the King's opener of two blows, which the shield takes whole. It is the
story's own phrase, and the move's words make the whole opener the shield's. The wish's "Nothing happens." is how a
lost gamble falls, and the choice still cost 10 gold. `story.no-text-says-no-effect` passes.

## Carried and dropped

Round 3's joined work is carried whole. Nothing is dropped. These four mends replace code, and only within the
function each names:

- `shortOf`'s guess from the price's words;
- `throwDownTo`'s lights;
- `rowLights`'s and `lightFired`'s card tests;
- the horn's sentence.

No source file shrank.

## Measures

All at the lane's head `038c650f6` plus this seat's edits, in the gameplay lane:

- **Client suite** (`games/delve/client`): 28 files, 604 passed, 1 expected fail, after all five mends.
- **Game suite** (`games/delve/test`): 65 files, 1,365 passed, 5 expected fail, 2 todo.
- **Typecheck**: clean for `games/delve`, `games/delve/client` and `games/delve/client/test`.
- **Gate checks read again**: `engine.player-text-words` passes (825), `story.no-text-says-no-effect` passes (1,636),
  `content.owner-numbers` passes, and `story.pieces-read-as-intended` passes (121).
- **The two count bands**, since fault 4 changes what they take away: `content.count-twice` passes.
  `content.counts-explained` fails on `noise.toward` alone, as it did at the integrator's gate (A6's, LN463).
- **Not read again**: `fights.every-fight-ends`, the whole runs, the whole-game loop and the graphics loop. No rule of
  a fight changed. The mends change words, a probe's `set`, and a count the preview now records beside the fires it
  already made. The stage's end reads them.

## Decisions made in the owner's place

1. **The horn keeps the rank, and its words say so.** The alternative was to have the horn also take away the two
   Hall Miners he opens with. That is a rule change, and the boss reading was measured without it. To overrule: make
   fight 20's opening foes (`content/act3/fights.ts`) depend on the horn, then reword `KIT_DOES.song`.
2. **A gamble the run's health cannot risk says "You haven't the health to risk it."**, apart from a health price's
   "to spare". To overrule: `shortOf` in `client/event.ts`. The test reads both.
3. **Taking a lamped wall's light away darkens the wall and leaves it standing.** The alternative was to throw the wall
   down. That would take a wall from the walls' count as well. To overrule: `lampOnly` in
   `mechanics/course/counts.ts`.
4. **The fight page reads "a light" as the count rising above none after a fire.** The alternative was to add Lamp
   Niche to the card test. That copies the niche's rule of which blocks are beside it. To overrule: `rowLights` and
   `lightFired` in `client/table.tsx`.

## Open, worst first

1. `content.act-seams` (gate) fails until the owner answers ask `A4-seam-scenes` (LN370). `story.seams` (advisory)
   fails with it, and lists the fights that open Acts 2 and 3 as forced fights after a boss with no safe place before
   them (B5.14-seams). The same answer settles both.
2. The bridges do not bring a two-road deck level with a one-road deck (LN467, LN479). The Cairn and walls decks are
   strong and one-dimensional (LN136). For A6.
3. `content.counts-explained` (band) fails on `noise.toward` (A6's, LN463). `content.core-share` (band) fails on the
   Cairns' share, 5.4% (A6's, LN421).
4. Ask `A4-preview` (harness): `client/turn.tsx` `scalesOf` runs a Work of its own. A thing standing from an earlier
   Work shows its hits on no face.
5. The run policy holds no weight for Spalling Hammer, Wedge Cairn, Scoring Iron, Drill the Line or Freeze and Thaw.
   Lamp Niche's weight is from its old form (LN166). Mother Lode does nothing without Burst the Vein and is offered by
   itself. The events' prices and odds are drafts. All are for A6.
6. Keld's Good Stone and Keld's Tongs are held out of the pool on ask `A3-bench-keepsakes` (harness). That ask's
   premise has moved: the bench is now the course's own event, so `mechanics/course/events.ts` can read both. They were
   not built this round.
7. Asks `A4-first-morning` (owner), `A4-machine-browser` and `A4-handoff-since` (harness) are open.
   `words.cold-read-list` (advisory) waits on the reader stage in the graphics lane.

## Left

- `fights.every-fight-ends`, the whole runs, `pnpm game --game delve` and `pnpm gfx --game delve` were not run after
  these mends.
- The event page names the card a choice makes ("a Cairn"), but not the tier it will come at.
