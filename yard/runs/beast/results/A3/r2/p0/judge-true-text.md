# A3 r2 p0, judge-true-text: the pool as built, read for true text

Lens: every card does what its words say, read from its effects. A card or trophy fails when its words mislead,
promise what its operations do not do, or need a sentence past `text.rule-sentence` or a face past `cards.words`
(both in `yard/harness/targets.ts`). Nothing else is judged here.

This round has no drafts. The pool as built is the one entry, so there is nothing to rank. What follows is a list the
revise seat can build from: each item names the card, what its words say, what the engine does, and one edit.

## What was read and run

- All 123 cards at both faces, 56 trophies, 3 statuses and 15 count sentences, rendered by core `cardTextAt` and
  `relicText` beside their operations. Every family's acts were read against its words: `marks`, `show`, `crowd`,
  `dread`, `giveaway`, `build` and `volume` in `yard/games/beast/mechanics/cage/ops/`, plus `rules.ts`, `trophies.ts`,
  `words.ts` and `counts.ts`.
- Six plays on the lane's test fixture (`yard/games/beast/test/helpers/cage-fixture.ts`), quoted below.
- The A3 gate (`run/verdicts/A3.json`). `content.card-words` passes: the longest face is 40 words (Triple Dog Dare, at
  the line). No sentence is longer than 28 words. `engine.text-from-data` passes: 56 trophies are worded from data.
- Evidence is in this seat's scratch folder. `pnpm yard stage scratch A3 --game beast --round r2 --part p0 --seat
  judge-true-text` prints it. It holds `cards.json`, `cards.txt`, `relics.txt`, `render.ts`, `probe.ts` and `probe2.ts`.

## Round 1's items, as built

| r1 item | Now |
|---|---|
| TT-0.1 Louder! "this turn" | Closed: "For the rest of this turn". |
| TT-0.2 panic's sentence | Closed: names both sources. |
| TT-0.3 trophies worded by hand | Closed: every trophy is worded from data. |
| TT-0.4 hand lists of names | Closed: Confetti Cannon and the big noise name no cards, and Never Seen This Before and Prop Box read `statusNames()`. |
| TT-0.5 five-word names | Closed: Never Seen This Before, Prize Nobody Asked For (LN402). |
| TT-0.6 counts no page shows | Waits on the graphics asks (A3-on-camera-count, A3-creeped-count, A3-jittery-count, A3-guest-count, A3-spooked-count, A3-hundreds-count). |
| Giveaway's core words | Open: TT-5. |
| Gift Card's look-alike | Moved, not mended: TT-6. |
| Peer Pressure rounds "half" up | Open: TT-16. |

## Findings, worst first

### TT-1. The Bullhorn lifts cards that are not Loud 3 as printed

- Words (`words.ts` 988): "Every card of Loud 3 or more as printed is Loud 2 more. Every card you aim after one this
  turn is Loud 1 more."
- Rule (`rules.ts` `noise`, 253): `big = n >= bigLoud`, where `n` already includes the families' `loud` point (Up to
  Eleven, Superfan, Running Commentary, Second Camera).
- Probe: Up to Eleven, then Hello, Everybody! (printed Loud 2) on The Eyes. Without The Bullhorn the target takes 7
  Fright. With it, 9, and the event `bullhorn:7` fires.
- The words and the rule's own comment (`rules.ts` 238, 247: "it lifts only a card a deck drafts as big") agree. The
  code is the outlier.
- Edit: the Bullhorn's lift reads `printed >= ctx.t.bigLoud` and not `n`.
- Test: under The Bullhorn, Up to Eleven then Hello, Everybody! lands Loud 5 on each thing, not 7.
- Second sentence (see TT-10): "Price: every card you aim after a card of Loud 3 or more this turn is Loud 1 more."
  "After one" has no noun a reader can find.

### TT-2. Biggest Giveaway Ever reads as a count it does not multiply

- Words: "For the rest of the fight, frighten every loose thing 3 for each card used up this fight, as it is used up."
- "For each card used up this fight" is the readers' phrase for "times the count" (Bargain Bin, Bars on the House,
  Bury the Tape, Empty the Warehouse). So the face reads as 3 times the count, every time a card is used up.
- Rule (`giveaway.ts` `hear`): 3 for each card, as that card is used up.
- Probe: three Gift Cards after it gave 3, 3, 3. They did not give 3, 6, 9.
- Edit (`giveaway.ts` `text`, `giveaway`): "for the rest of the fight, each time a card is used up, frighten every loose
  thing 3". These are the words of Gift Bag and The Prize Wheel.
- Same edit in `yard/games/beast/bible/plan.ts` `SCALES_SAID`: `"cards used up this fight"` becomes
  `/\bfor each card used up this fight\b|\beach time a card is used up\b/i`.
- Test: the face's words, and 3, 3, 3 on three used-up cards.

### TT-3. Domino Effect passes the whole Fright, and its words read as the card's 5

- Words: "Frighten a thing 5. Its Fright lands on the loose thing to its right too. Loud 1."
- Rule (`crowd.ts` `passOn`): the thing to the right takes everything the target holds.
- Probe: The Eyes holding 15 Fright, then Domino Effect. The Hall Moth (nerve 8) takes 21: 20 passed, 1 Loud, and 13
  of it is panic.
- "Too", after "Frighten a thing 5", reads as the 5 landing twice.
- Edit (`crowd.ts` `text`, `passOn`): "all its Fright lands on the loose thing to its right too". The face becomes
  18 words, and `SCALES_SAID`'s `/\bits Fright lands on\b/` still matches.

### TT-4. Faces do not show the numbers the run's trophies set, though core gives the cage what it needs

- Core passes the trophies held to a module's `cardText` (`yard/packages/core/src/mechanic.ts` `mechCardText`,
  `held`). The cage's `cardText` is `cageCardText(game, card, tier)` (`mechanics/cage/index.ts` 329), so it drops them.
  Every face prints the base numbers in every run.
- What it prints falsely, by trophy:
  - The Bullhorn and Second Camera: the Loud of big cards and of aimed cards.
  - Indoor Voice: a Loud 1 card is silent.
  - Running Commentary: the Loud of cards that give Hype.
  - The Seeker's Lamp: the Fright of aimed cards.
  - Collector's Shelf: Plus One says "1 more head" and counts 2.
  - Clearance Sale: the readers of cards used up count each twice.
  - Confetti Cannon: "Spend all your Hype" spends half.
  - Stunt Mat, Prize Budget and Double or Nothing: the dare faces. `betText` also reads the `DARE_TUNING` constant,
    not `dareTuning(game)` (`mechanics/dare/index.ts` 427).
- Asks A3-loud-lift, A3-aim-lift and A3-dare-stakes ask graphics to draw numbers from a dry play. Numbers that hold for
  the whole run need no ask.
- Edit: `cageCardText` takes `held` and words each number the run's trophies set. The dare's `betText` does the same
  from `dareTuning(game)` and `forfeitFor`'s parts.
- Numbers that change within a turn still need the dry play: Up to Eleven, Louder!, Superfan, Quiet on Set!,
  Megaphone, Jittery, and the forfeit step.

### TT-5. Give-away cards say "Exhaust" where the game says "used up"

- Give It Away, Bargain Bin, Clear the Shelves and Bury the Tape open with "Exhaust up to 1 card from your hand." This
  is core's word (`yard/packages/core/src/ops/exhaustFromHand.ts`), and the game's word is "Used up" (LN356).
- Bargain Bin and Bury the Tape name one act two ways on one face: "Exhaust up to 1 card ... for each card used up
  this fight."
- Ask A3-used-words (harness, open) asks core to read the game's word. The cage need not wait: it already words core's
  `topdeck` itself.
- Edit (`words.ts` `cageCardText`): `exhaustFromHand` is said "you may use up a card from your hand", or "you may use
  up as many as N cards from your hand". The choice is the player's, and he may stop at none (core
  `beginHandChoice`, `doneChoosing`), so "may" is true.
- Test: the words test renders Bargain Bin.

### TT-6. Gift Card opens like two cards that stay

- `page.look-alike` flags a real pair. Gift Card (used up) opens "Draw a card." as Encore and Check the Locks do, and
  both of those stay. In round 1 it opened "Gain 6 Block." as Take Cover does.
- Edit: `words.ts` says Gift Card's two clauses as one sentence, "Draw a card and gain 6 Block.", which no card that
  stays opens with.
- The third flagged pair is not a fault: Give It Away and Bargain Bin both stay. The check reads "used up" inside a
  count's words as a fate (ask A3-fate-count-words).

### TT-7. Count sentences on the fight page name one maker where the pool has two or three

The page draws each count's `says` as its tip (`yard/games/beast/client/cage.tsx` `COUNT_SAYS`). Each of these
sentences is false on a thing another card marked:

| Count | Says | Also made by |
|---|---|---|
| Jittery | "Peekaboo made it jumpy" | Musical Chairs |
| Starstruck | "My Selfies put it on" | Free Samples, Cut to Black |
| On Camera | "Thumbnail Face put it on camera" | Like and Subscribe |
| Special Guest | "My Plus Ones made it a guest" | Name Tags |
| Spooked | "My masks put it on" | Trick or Treat, Monster in the Vents |

Edit: each sentence names its makers from the pack's cards that carry the maker word, as `content/statuses.ts`
`answersTo` names the answers. Example: "Peekaboo and Musical Chairs put it on."

### TT-8. Creeped Out "stays until it is shut in", and Lights Flicker takes it off

- `CREEPED_TIP` and the count sentence (`ops/dread.ts` 563, 586) both say it stays.
- Probe: Under the Bed then Lights Flicker. Creeped Out goes from 4 to none.
- Edit: both say "It stays until it is shut in or a card cashes it in". Or they name the cards that carry `tickNow`.

### TT-9. Three rules lines and the Hype sentence say what the pool has made false

- `cage.nerve` (`words.ts` CAGE_RULES): "Fright falls only when the cage is calmed or bursts." Not You lets a thing out
  at half its nerve (`build.ts` `release`). Add: ", or a card lets a thing out".
- `cage.hype`: "only the cards that name it read it." Teleprompter, a trophy, reads it. Make it: "only the cards and
  trophies that name it read it".
- The Hype count's sentence: "turn it into Fright, bars or Block." Turn It Up draws cards with it. Add: "or cards".

### TT-10. Three boss trophies do not mark their price

- Six boss trophies say "Price:". The Bullhorn, Found Footage and Clearance Sale put their price in a plain second
  sentence.
- Edit: those second sentences open with "Price:".

### Minor, one edit each

- **Bring a Friend.** "Frighten a thing 5. Frighten every loose thing of its class 5." The target takes both (probe:
  11 on The Eyes alone). The game's own grammar leaves a target out only with "every other" (Look Behind You), so the
  words are true but easy to misread. Edit (`crowd.ts` `scareClass`): "frighten it and every other loose thing of its
  class 5".
- **Final Round.** "lose health for each bar short" gives no number. The door costs 2 a bar, and Brace Yourself and
  Spare Key print theirs. Edit (`build.ts` `holdNow` text): "lose 2 health for each bar short", read from the tuning's
  door price.
- **Air Horn, Wall of Sound.** "Stays in your hand." follows the act, so it reads as the card staying once played.
  Core `pocket` keeps it only when it is not played. Edit (`words.ts`): "Not played, it stays in your hand as your
  turn ends." This follows Sticky Note's words. Faces go from 21 to 28 words.
- **Reading Glasses.** "A Read stop makes 4 cards better" names a stop the map does not have. Read is one choice at a
  Rest stop (`content/map.ts` 105). Edit: "Choosing Read at a Rest stop makes 4 cards better, not 3."
- **Sneak Peek.** "Scry 3." is core's word, and no rule, page or count in this game says what it is. Edit: the cage
  words `scry` in the game's words, as it does `topdeck`.
- **Hype lines with no total.** On Camera, Live Stream, Foam Finger, Catch and Release, Laugh Track and Studio Audience
  tell a gain of Hype, but their events are not in `words.ts` `HYPE_GAINS`. So their lines give no new total. In a deck
  with no reader they also do not say "No card in your deck reads Hype yet." This sits beside LN432's "On Camera shows
  nothing": the words are true, and the page draws no Hype in a deck that cannot use it. Edit: add the six events to
  `HYPE_GAINS`.
- **Peer Pressure.** It rounds "half" up (`crowd.ts` `Math.ceil`, and `rules.ts` `scareByPush`). Every other "half" in
  the pool rounds down. Edit: round down, or say "rounded up".
- **The variant No Holding the Door** sets `door: "none"`. `CAGE_RULES` reads the `CAGE_TUNING` constant, so
  `cage.short` still offers the hold. So do the words of Final Round, Brace Yourself, Spare Key, Late Checkout and
  Clown Car's price. This matters only if a player can choose that variant.

## Checked and true

Each of these was read against its operations and does what it says:

- Got You Again reads the times a thing got out. There, There forgets them. Cut to Black's next move skips both
  bonuses.
- Jittery pays once per card. On Camera pays on Loud as well as on Fright (probe: Hype 1 to 2).
- The Front Row's Block is given after core clears Block, so it guards.
- Lights Flicker lands three times over. Contagious, Nightmare Fuel and Double Feature work as worded.
- Help Me Out, Conga Line, Packed House, Not You, Carry the Set, Cage Match, Deluxe Cage, Measure Twice, Brace
  Yourself, Speaker Stack, Up to Eleven, Mic Drop, Mosh Pit and Stage Dive work as worded.
- Every dare face at its base stakes. Empty the Warehouse's kept cards. Buffering ("Nan never takes it out": core `leaves: "never"`).
- Every common and uncommon trophy, apart from the items above.

## Late notes

The file was read at the start, at each append to the notes, and before finishing: 135 rows, none added while I
worked.

This lens took LN124 (prize money and trophy on the faces), LN153 (Duck's words), LN161 (Buffering's words), LN170,
LN171 and LN181 (the hundred days' readers), LN172 (TT-7, TT-8, TT-9), LN175 (TT-9), LN176, LN183, LN247 and LN256
(every new card read), LN229 and LN232 (each count's sentence against its rule), LN14 (each edit keeps its
`scalesSaid` phrase), LN249 (Slam the Door on an empty cage), LN356 (TT-5), LN402 (the name is four words now), LN412
(no name flagged for being real) and LN432 (On Camera, Starstruck and Going Live read for words). The result lists
every other row as another stage's or lane's.

## Done and open

Done: every card, trophy, status, count sentence and rule line of the pool as built was read for true text, with six
probes on the fixture. Round 1's items were checked against the build.

Open, for the revise seat. A judge changes no code. Each item needs its edit and, for a defect in play, a test that
fails without it.

- TT-1 to TT-4 are defects in play or on the face: The Bullhorn's rule, Biggest Giveaway Ever's words, Domino Effect's
  words, and faces that ignore the trophies held.
- TT-5 to TT-10 and the minor items are word edits in `words.ts`, `ops/*.ts`, `trophies.ts`, `counts.ts` and
  `bible/plan.ts` (`SCALES_SAID`, for TT-2).
- No ask was filed from this seat. TT-5 can close without ask A3-used-words. TT-6's third pair waits on ask
  A3-fate-count-words.
