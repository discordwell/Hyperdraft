# A3 r1 p0, judge-true-text: the three drafts read for true text

Lens: every card does what its text says, read from its effects. A card fails this lens when its rendered words
mislead, promise what its operations do not do, or need a sentence past `text.rule-sentence` (45 words) or a face past
`cards.words` (40 words), both in `yard/harness/targets.ts`. Nothing else is judged here.

No draft writes card text. Each says the cage words every face from its operations (`cardText`,
`yard/games/beast/mechanics/cage/words.ts`). So the text risk sits in four places: the clause each new operation gets,
the operations' order, the hand-written words around the cards (trophies, statuses, count sentences), and the core
words a game-free operation brings with it.

## What was read and run

- The pool as built, every card at both faces, rendered by core `cardTextAt` beside its operations.
- Nine draft cards made only of operations the engine has, rendered on this game.
- Two plays in the lane's own test fixture (`yard/games/beast/test/helpers/cage-fixture.ts`): Louder! before and
  after Encore; Jump Scare past a Hall Moth's nerve.
- Evidence files are in this seat's scratch folder (`pnpm yard stage scratch A3 --game beast --round r1 --part p0
  --seat judge-true-text` prints it): `cards.json`, `probe.out`, `louder-probe.ts`, `panic-probe.ts`.
- The A1 gate's `engine.text-from-data` evidence (`run/verdicts/A1.json`). No A3 gate has run yet.

## Ranking

1. **draft-2.** Its new operations each carry one meaning and one clause. It writes the words for every new count
   before building (`plan.scalesSaid`, lines 730-740). It keeps Starstruck as built until core can tick it by hits.
   Its faults are a few clauses and two trophy prices, each mendable in one edit.
2. **draft-1.** Same method, and its names fix ask `T7-name-five`. But its Giveaway route renders core's chassis words
   on this game ("Exhaust", "Exhausted this encounter"). Triple Dare runs 76 words. Several cards apply or reduce a
   status whose words then go false (Cornered, Counted).
3. **draft-codex.** Many cards hold a condition, a snapshot or a second job, so their words read in an order the rule
   does not run. It adds hidden rules a face cannot show (printed-big noise, base push). Its trophies are written as
   engine notes, six of them 30 to 43 words. It ranks last on this lens. Its process lines (387) are the best of the
   three and are taken.

## TT-0: the pool as built (the synthesis keeps these cards)

- **TT-0.1 Louder! says "this turn" and doubles only what comes after it.** Its clause is "this turn, every Loud number
  counts twice" (`yard/games/beast/mechanics/cage/words.ts` 157). The rule doubles each Loud as it lands
  (`rules.ts` 197, 474-477), so a card played before Louder! is not doubled. Probe: Encore then Louder! leaves big noise
  3. Louder! then Encore leaves 6. The rule's own comment names the words "the rest of this turn" (`rules.ts` 170).
  Edit: the clause becomes "for the rest of this turn, every Loud number counts twice". Its regression test plays
  Encore before Louder! and reads big noise 3 beside the card's words.
- **TT-0.2 Panic's sentence names one source of two.** It says "Noise after it is in my cage fills it past its nerve"
  (`yard/games/beast/mechanics/cage/counts.ts` 147). Any Fright past the nerve a thing has left is panic
  (`rules.ts` 137-141). Probe: Jump Scare 12 on a Hall Moth of nerve 8 runs it in with 7 panic. Four came from the
  scare's overshoot and three from its own Loud, both before the moth was in the cage. Every draft prices its Show
  route by that overshoot (draft-1 line 260, draft-2 line 232). Edit: "Fright past its nerve: a scare bigger than the
  nerve it has left, or noise once it is full. It pushes harder for it, so the door costs me health or the cage
  bursts. Duck takes it off." (38 words.)
- **TT-0.3 Trophies are worded by hand, and no check reads them.** All 15 trophies carry a hand-written `says`
  (`yard/games/beast/content/relics.ts`). A1's gate says so: "15 relics whose words the pack writes by hand, which no
  module renders from data, so no check holds them to their numbers". Each draft adds about 40 more the same way.
  Edit: the cage and the dare word their trophies from data (`Mechanic.relicText`,
  `yard/packages/core/src/mechanic.ts` 380), and `relics.ts` drops `says`. `engine.text-from-data` then fails a trophy
  whose words drift (`engine.relic-words-stale`). This edit is in the gameplay lane.
- **TT-0.4 Three sets of words list card or status names by hand.** Confetti Cannon names The Big Reveal and Cool
  Down. The big noise's sentence names Air Horn and Wall of Sound (`counts.ts` 222). Never Seen Anything Like It's
  clause names four statuses (`words.ts` `scareByStatuses`), and `statusesOn` (`rules.ts` 316-318) counts four. Every
  draft adds a spender, a noise reader or a status. Edit: Confetti says "A card that spends all your Hype spends
  half". The big noise says "Cards that name it read it". The status clause and `statusesOn` read one list.
- **TT-0.5 Two names run five words** (ask `T7-name-five`). Take draft-1's and draft-2's names: Never Seen This Before
  and Prize Nobody Asked For (draft-1 line 591, draft-2 line 177).
- **TT-0.6 Readers of a count no fight page shows.** Air Horn and Wall of Sound read "big noise", which a first-timer
  never saw on a page (ask `T7-cold-words`; graphics ask `T3-noise-count`). A player cannot check such a card against
  its number. Whichever of these draft readers is kept, the fight page draws the count it reads, with an ask to
  graphics per count: draft-1's Tally Marks (228), The Tally Wall (430) and Studio Audience (413), which read the
  block's cells (ask `T7-days-job`), and draft-2's Trophy Case (529).
- Minor, one line each. Slam the Door says "If the bars hold, shut the door now" and shuts nothing on an empty cage;
  its idle line says why. Peer Pressure's "half" rounds up (`rules.ts` 413), while Rattle's and Behind's round down.

## draft-2: take, mend, drop

Take:
- Every face is its operations, worded by `cardText` (742-743). Its claim that the longest new faces fit (759) holds
  on my count: Contagious, Final Round and Speaker Tower come to about 22 to 25 words.
- The scales words table (730-740): each new count has its phrase before it is built.
- A reader that reads nothing says why (751-753, `IDLE_WHY` gains `noCreep`).
- Dare faces open "Dare:" (427-429), as built.
- Creeped Out's sentence and its decision (101-104). Promise 3's words gain the tick (696-698). Mend with it: Fright's
  sentence (`counts.ts` 130, "My scares and my noise fill it") gains the tick in the same edit.
- Starstruck stays as built until core ticks it by hits (706-708). No face prints `star 2` while the engine applies 1.

Mend before building (one edit each):
- **Reaction Shot (194)** `hypeByPanic, calm`. `hypeByPanic` already calms (`rules.ts` 493-497). Rendered, it says
  "then calm the cage. Calm the cage: everything in it falls back to its nerve." (25 words, probe). Drop the trailing
  `calm`.
- **There, There (175; `uncorner` 726)** sets Cornered's stacks to 0. The cage re-sizes Cornered from its escape
  count at every turn's start (`rules.ts` 665-668), so the thing is Cornered again after one move. Its words would
  say "takes it off" (77). Edit: `uncorner` clears the cage's escape count (`s.cornered`) too.
- **Special Guest (84)** counts as two heads in every card that counts things in the cage. Those cards say "for each
  thing in the cage": Head Count (291), Lean In Hard (290), Group Photo (295) and Packed House (299). Edit: those
  clauses say "for each head in the cage", and the guest's chip says "counts as two heads".
- **Superfan (204)** is Fright on everything not shut in. The draft calls it noise (204, 232, 638), but Earplugs and
  Spooked read noise. Edit: decide which. If Fright, drop "noise" from its notes, and Earplugs does nothing to it. If
  noise, word it as a Loud number.
- **Everybody Back In's better face, echo 35 (297)**, renders "35% of its own nerve". **Ringing Ears, 34 (342)**,
  renders "34% of the big noise" where the draft means a third. Edit: use the shares the cage words (25, 50, 75, 100,
  150, 200). Or add "a third" to `shareOf` (`words.ts` 52-68) and compute floor(x/3).
- **Never Seen This Before (173, 178)** counts six statuses, and its clause names four. Edit per TT-0.4.
- **Nightmare Fuel (253) and Haunted Camera (548)** tick at a door. A door at the turn's end can bring a thing to its
  nerve when nothing may run in (promise 9). Edit: the words and the rule say what happens (it runs in with his next
  card).
- **Under the Covers (251)**: "half the Creeped Out on every loose thing" reads as per thing. Edit: "half the Creeped
  Out on all loose things, added up".
- **Golden Mic (546) and Sixth Sense (545)** change numbers the faces print (Block, Loud). A hand card's claim would
  not match its step (`page.says-true`). Edit: the faces are worded with the run's trophies, or the price changes.

Drop:
- **Stadium Speakers' price (547)**, "Duck and Hold Still no longer calm the cage". Duck's own words would then be
  false, and Duck is the kept answer to a thing past its nerve (LN153). Give it another price.
- **Old Boombox (487) and Subwoofer (531)** as written. They carry noise into a turn, while the count says it "is gone
  when the turn ends" (`counts.ts` 222). Keep them only with that sentence changed in the same edit.

## draft-1: take, mend, drop

Take:
- Every face is operations the cage words. Names are four words at most (590-591).
- Starstruck until shut in (64) keeps its words short and true. Change Selfie's `star` clause (`words.ts`) and
  Starstruck's note (`yard/games/beast/content/statuses.ts`) in the same edit.
- Pocket on Air Horn and Wall of Sound (142-143). The keyword reads "stays in hand", and nothing on the face changes.

Mend before building:
- **The Giveaway route's core words (53, 105, 159-167).** On this game, core renders "Exhaust up to 1 card from your
  hand. Frighten a thing 4, plus 4 for each card Exhausted this encounter." (Bargain Bin, probe). Panic Room renders
  "Gain 4 Block for each enemy on the board." The game's own words are "Used up" (LN356), "fight" and "thing". Core
  `yard/packages/core/src/text/grammar.ts` hard-codes "Exhausted this encounter" (183, 221) and "enemy on the board"
  (175). "Up to" also makes each give-away optional. Edit: the cage words a give-away and the used-up count as its own
  words, as `draw` is the cage's. If not, file an ask to harness for core to read the game's words there. This covers
  Give It Away, Bargain Bin, Clear the Shelves, Grand Prize, Bars on the House, Pick a Winner, Empty the Warehouse and
  Panic Room.
- **Empty the Warehouse (166)** `exhaustFromHand 10` says "Exhaust up to 10 cards" in a hand of four. Edit: "Use up
  your hand".
- **Up to Eleven (148, 490)**: "every other card" reads as every second card. Edit: "every card you play after this
  one this turn is Loud 3 more".
- **echo 33 (188) and Show Them the Cage's 33 (206)** render "33%". If worded "a third", compute floor(x/3): for x = 3,
  floor(3·33/100) is 0, where a third of 3 is 1.
- **Cornered without a burst.** Go Viral and Premiere Night's `cornerLoose` (63, 129, 131), The Seeker's Lamp (446)
  and Shelter Door Wedge's twice (449) all apply it. Cornered's words say "It got out of my cage ... for each time"
  (`counts.ts` 209; `content/statuses.ts`). Edit: a status of its own for the price, or Cornered's words drop "got out".
- **Lose Count (96)** lowers the count. Counted's note says "which never comes down" (`content/statuses.ts`). Change
  that note in the same edit.
- **Got You Again (95)** `5+5·Cornered` reads core's Cornered stacks. Those stacks are hit-sized and re-sized each turn
  from the thing's next move (`rules.ts` 123-126, 665-668), not the times it got out. Cornered once, a thing that
  hits 14 (stacks 7) takes 40 and one that hits 6 (stacks 3) takes 20. Edit: read the escape count with a cage word, worded
  "for each time it got out".
- **Jittery (69)** adds n "each Fright an aimed card lands". That counts every frighten call, so The Unboxing (floor
  and reader) and Megaphone's aim each add it again. Edit: once per card, worded "each card you aim at it frightens
  it n more".
- **On Camera (68)**: "each card that frightens it". Broken item 8 (574) counts a card's Loud. Edit: the words say "each
  card whose Fright or Loud reaches it".
- **Instant Replay (107) and Clapperboard (440)**: "does its act twice" leaves open whether the Loud lands twice. Say
  which.
- **Domino Effect (187)** names "the next loose thing on the board", an order no page shows. Edit: "the loose thing to
  its right", or the player picks.
- **Group Rate (424)**: "pays its head count again" has two readings. Edit: "pays 1 more prize money for each head", or
  whatever it means.
- **Confetti Cannon (405)** adds a third card's name. Edit per TT-0.4.
- **Gift Card (157)** is used up and opens "Gain 6 Block", like Take Cover, which stays (B5.29-look-alike). Lead with
  its draw.

Drop:
- **Triple Dare (221).** It renders 76 words (probe), past the 40 a face holds. It names three bets, which the dare's
  own check refuses ("a dare card takes one dare", `yard/games/beast/mechanics/dare/index.ts` `cardFaults`). Edit: one
  bet on four heads.
- **High Roller (432)** changes each dare's head count. Every dare face says "the next door shuts on two or more", and
  each would be false while it is held. Drop it, or word dare faces with the run's trophies.

## draft-codex: take, mend, drop

Take:
- "Explicit additions to cage words and `scales`, never bespoke prose on a card face" (86).
- The rendering line (387). Faces, tooltips, offers and forecast come from effects alone. Hand previews are compared
  with the step. Openings are scanned for look-alikes, and every face at the tiers a run reaches is held to the word
  budget.
- Louder!'s "subsequent" sense (U19, 158), for TT-0.1. Do not take its "printed".
- Dread's sentence (244): "It falls by one after each hit of the usual tick, or I can spend it now."
- Cut to Black (R19, 203) is scoped to "its next move", which matches the cage's re-sizing of Cornered.
- A class is shown by its foe the first time a card can read it (248; ask `T7-cold-words`).

Drop:
- **The printed-big rule (84; R08 192; Hello 217).** Big noise would count only "a reward card whose printed face is
  big", and "Starter Loud gets no bonus". Hello's better face prints Loud 4. The big noise's sentence says "the ones
  of 3 or more", and Party Popper says "Loud 3 or more". A rule no face shows.
- **Cut the Feed (U23, 162).** "Remove next positive hit-bonus stack gain" has no plain words. It also does nothing on
  a thing whose bonus will not rise next move.
- **Listening Booth (284).** It says a card is quiet and still counts as big.
- **Surprise Prize (C12, 110).** It opens "Frighten a thing 2", as Surprise! opens "Frighten a thing 5". It is used up
  where Surprise! stays, and it shares Surprise!'s first word (B5.29-look-alike).

Mend before building:
- **"Base push" (U03 142, U09 148, R22 206).** The cage's push includes panic (`rules.ts` 69-71), and so does the
  plate every card names. Drop "base", or word it on the face.
- **Op order against reading order.** Double Up (U05, 144) doubles the bars as they stood before its own 5. Rules
  Lawyer (C19, 117) checks "short" before its bars but writes the check after them. "Never counts as bars in hold"
  says nothing. Write each condition before the act it reads.
- **Two at a Time (U22, 161)** says "nearest" and means least nerve left. Say "the loose thing with the least nerve
  left".
- **Don't Look Away (U25, 164)**: "rounded down by half". **Gaffer Tape (U30, 169)**: "leaves half its proposed loss".
  Reword both.
- **Across the Hall (U26, 165)** "moves" half the Dread to each other thing, which makes Dread from nothing. Say
  "copy".
- **The Replay (U29, 168)** says "calm incumbents by 1". Calm in this game takes all panic off (Duck's words). Say
  "take 1 panic off each thing in the cage".
- **Scaffolding (R02, 186)** lets "each normal or paid door keep its surplus". A held door has none. Drop "or paid".
- **Everybody Back In (R03, 187)** at 35/45% renders percentages. Mend as draft-2's echo.
- **Used-up cards that open like a card that stays.** 17 cards do (B5.29-look-alike):
  - "Frighten a thing": C12, C34, U23, R16, R19, R20, R24.
  - "Gain N Block": U30, R04, R17, R22.
  - "Put up N bars": U09, U32, R13.
  - "Frighten every loose thing": U28, R10, R18.

  Lead each with what only it does.
- **Trophies (254-318)** are engine notes. Six run 30 to 43 words: Pocket Full of Tape 43 (and differs by difficulty),
  Prize Budget 42, Overnight Permit 41, House Account 40, Broadcast Delay 40 and Late Checkout 35. Reword them from data
  (TT-0.3).

## For whichever pool is built

1. Each new cage word gets its clause in `words.ts` in the same edit as its rule. A test renders the card and plays
   it (the pattern of `yard/games/beast/test/words.test.ts`).
2. A share is one the cage words (`shareOf`). Or the word is added there, and the rule computes exactly that share.
3. A status's words and a count's sentence change in the same edit as any card or trophy that applies, lowers,
   carries or reads it in a new way. This covers Cornered, Counted, Starstruck, Fright, panic and the big noise
   (TT-0.2, and draft notes above).
4. Words that list names come from the list the rule reads (TT-0.4).
5. A trophy that changes a number or a condition a face prints is worded on the face in play, or not built. A face
   claim that differs from its step fails `page.says-true`.
6. A dare card names one bet, and its face stays within `cards.words`.
7. Operations run in the order their words read. A condition that reads before an act is written before it.
8. Trophies are worded from data (TT-0.3).

## Late notes

Read at the start, at each notes append, and before finishing: 131 rows, none added while I worked. My lens took
LN171, LN172, LN174 (count sentences, TT-0.2), LN153 (Stadium Speakers' price), LN356 (the Giveaway's "Exhausted"),
LN402 (five-word names, TT-0.5), LN176, LN183, LN247 and LN256 (the new cards' text), and LN412 (no name is flagged
for being real). The rest are another stage's or lane's, as the result lists row by row.

## Done and open

Done: the pool as built read card by card for true text, with two engine probes. Each draft judged through this lens,
ranked, with what to take, mend and drop, by line.

Open:
- TT-0.1 (Louder!) and TT-0.2 (panic's sentence) are defects in the built game. Each needs its edit and a regression
  test from the seat that builds the pool. A judge changes no code.
- The Giveaway's chassis words (draft-1) need the cage's own words or an ask to harness. This waits on whether the
  synthesis keeps that route. No ask is filed from this seat.
- `T5-second-route` is the stage's to close with a measured route. It is not this lens's.
- My word counts for draft faces not yet built are estimates. `content.card-words` reads them once built.
