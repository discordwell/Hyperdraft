# A3 r1 p0: referee, the pool held against the owner's rows

Seat `referee`, stage A3 (the pool) of `beast`, round 1, part 0, shape `several`. Lane: the gameplay lane of beast
(branch `yard/beast/A3`) at `be1a998f6` with the synthesis's three edits uncommitted. This seat changed no file in the
lane. Notes: `run/notes/A3-r1p0-referee.md`.

Read: the synthesis (`run/results/A3/r1/p0/synthesis.md`), the three drafts' and four judges' reports, the plan as the
synthesis left it (`yard/games/beast/bible/plan.ts`, `test/plan.test.ts`, `test/scales.test.ts`), the pool as built
(`yard/games/beast/mechanics/cage/{cards,rules,tuning}.ts`, `mechanics/dare/index.ts`, `content/{relics,statuses}.ts`,
`players/census.ts`), core's statuses, ops and relic passives, the asks, and the late notes (131 rows, LN6 to LN416,
S1-Q1, S1-Q2, the same at every read).

Checked from the pool itself: a script in this seat's scratch parsed every card row of synthesis section 5 and every
trophy row of section 6, removed the numbers, and compared the operations. `plan.test.ts` and `scales.test.ts` pass in
the lane (16 tests). The titles list (`docs/yard/beast/research/titles`) lints clean at 10,425 titles, and all 181
names of the pool pass `yard/tools/research/titles.py check`.

## 1. The checks the brief names

| Check | Result |
|---|---|
| Every archetype has a route, its scaler, partners and best deck; no route asks nothing | Six routes, each with makers, a multiplier, a cash-in, trophies and an Act 2 and Act 3 deck (8.1, 8.3); the decks count 17 and 21. **Fault:** the Build names "bars kept past a door" as its count, but every Build reader reads "your bars", which the starter's three Put Up Bars and every deck's door bars fill (F5). |
| The caps list is complete | **No.** Section 2 misses six spellings, and says no source of scaling is once a fight while five used-up readers are (F1). The copy rule of eleven new powers is not stated, which is how B2 to B5's switches came to be (F4). |
| The bold critic's list taken whole, each item left out for a reason other than strength | **Yes.** B1 to B14 are in. Every take-list item left out is merged for sameness (Escape Room, Grand Prize, Bottomless Cage, Golden Mic, Stadium Speakers, Haunted Camera, Broadcast Delay, No Off Switch, Paper Walls, seven of draft-1's boss trophies), made one bet by the dare's own `cardFaults` (Triple Dare), re-made to keep a promise (Mic Drop, promise 2), or held back on the bold critic's own condition (the mount). The Bullhorn's "first", which bold kept for strength, is removed as the brief says. |
| No card carries hand-written text | **Yes** for cards: every face is cage words and core ops. Trophies: the 15 built ones still carry `says` in `content/relics.ts`; TT-0.3 drops it for `Mechanic.relicText`, which core has. Seven things wait on asks and have no operation yet (F6). |
| No two cards share an effect structure with numbers removed | **Yes.** No two of the 121 faces (or a face and the starter's) share an operation list. Near pairs are allowed by the sameness rule as a card and its one trophy: Speaker Stack and Whistle, The Crowd Goes Wild and Ring Light, Scaffolding and The Old Padlock. |
| The counts in `plan.ts` are the pool's | **Yes.** cards 125 (121 and the starter's 4), relics 60 (17, 19, 11, 11, 2), statuses 3, marks 7, archetypes 6, growth 6, scalers 56: the section 5 rows with a "Reads" count are 56. All 49 built finds and 15 built trophies are in the pool. |
| No id carries the game's title or hook | **Yes** on every key. The title is "Everybody Back In": the card of that name has the key `pile_in`. Every id carries the pack's prefix `beast_` (`yard/games/beast/mechanics/cage/cards.ts` `PREFIX`, `yard/games/beast/content/keys.ts` `trophyId`), the game's own id since T4, as mothlight's carries `moth_`. Read as a namespace, not the hook (decision 2). |

## 2. Findings for the fixer (the gate's own words)

**F1. The caps list is incomplete.** worst 2. Section 2 lists 15 caps removed. The pool still holds these spellings,
none listed as removed or kept:

- *A condition that stops growth above a size.* Starstruck's softening: core's `dealsLess` multiplies a hit by one
  factor whatever the stacks (`yard/packages/core/src/statuses.ts`), so a second Selfie or Free Samples softens nothing
  more; its stacks pay only Short Circuit, Never Seen This Before and Prop Box. Mixed Bag pays double at two classes and
  no more at five. Folding Chairs leaves 4 bars at two heads and no more at six. The Stick of Chalk (built) gives 3 at
  two heads and no more at six.
- *A mark a second copy cannot raise* (the spelling B7 removed on Spooked): Special Guest and On Camera have no number,
  so a second Plus One or Thumbnail Face on the same thing does nothing.
- *Once a fight on a scaling source.* Section 2 item 15 says "none is in the pool". Five readers or spenders are used up:
  Squeeze In (the push), Bury the Tape (cards used up), Premiere Night (Hype), Solid Gold Bars (prize money), Empty the
  Warehouse (cards used up); and Training Montage, the hand's tier.
- *A carry limit.* Sticky Note keeps the leftmost card only, where core's `endOfTurnKeep` also offers `all`.

Mend: list each as removed (a number of its own) or as kept, with the reason. The used-up ones may well be kept for
the Giveaway's count; say so. The Starstruck stacks need an ask to core for a `dealsLess` by stacks, or a line that
the softening is kept at one and why.

**F2. Promise 17 would be false for fourteen readers.** worst 2. Section 9 rewords the promise as "A converter spends
what it reads, and every route's reader has a floor", and its example test plays every `role: "reader"` kind at no
count. The pool puts every route card in a route group, and these read a count and have no floor at their base face:
Speaker Stack, Superfan, Live Stream, Contagious, Double Feature, Help Me Out, Deluxe Cage, Biggest Giveaway Ever, Ghost
Story, Ringing Ears, Packed House, and the built Squeeze In, Mixed Company and Check the Locks, now in the Crowd's and
the Build's groups. Four of them are called converters and spend nothing they read: Speaker Stack, Superfan, Ghost
Story, Peer Pressure (Carry the Set does not say whether it spends the Block). Mend: give each a floor in its own coin
(Live Stream's, Contagious's, Double Feature's and Deluxe Cage's better faces already hold one), or name it a maker
with why; call the four by what they do, or make them spend.

**F3. Status words that the pool makes false.** worst 2. Cornered's note says "until it is caged", and There, There
takes it off a loose thing and Cut to Black skips it for a move. Starstruck's new note says "until it is caged"
(section 10), and Short Circuit's `unstar` takes it off a loose thing. Section 10 rewords Counted's note for Lose Count
but neither of these (judge-true-text, rule 3: a status's words change in the same edit as any card that lowers it).
L52 and L102 hold these words; `engine.text-from-data` is a gate. Mend: each note names the card answers, in the same
edit as the card, with a test that plays the card and reads the note.

**F4. The new powers' copy rule is not stated.** worst 2. Section 9.3 turns four switches into counts. Of the pool's
other powers, `echo`, `wild` and Double Feature add per copy; Night Shift, Live Stream, The Front Row, Superfan,
Speaker Stack, Overnight Challenge, Contagious, Nightmare Fuel, Help Me Out, Deluxe Cage and Biggest Giveaway Ever do
not say. Built as `s.powers.x = true`, each is the switch B2 to B5 removed. Mend: one rule in section 9 (every power
adds per copy, with the exceptions named and why), held by a test that plays two copies.

**F5. The Build's named count is not what its readers read.** worst 2. Route table 8.1 names "bars kept past a door".
Double Up, Rattle the Bars, Behind the Bars, Check the Locks and Cage Match read "your bars" (their `scales`), which
the starter's three Put Up Bars fill and which every deck puts up to shut a door. That is LN297's fault ("what it counts
is something the deck must go out of its way to have"), and the bold critic named it (judge-bold 5). Mend: name the
Build's real count and the partners that arrange it (Scaffolding, Measure Twice, The Old Padlock, Toolbox), and say what
the readers pay on starter bars alone, as a first reading for the routes measure; or re-point the Build's readers to the
bars a door kept.

**F6. Seven things have no operation, yet the plan counts them in.** worst 2. Instant Replay, Training Montage and Solid
Gold Bars wait on asks `A3-replay`, `A3-tier-up` and `A3-spend-money`; Ruth's Bookmark, House Account, Knitting Basket and
Tea Cosy on `A3-run-trophies`. The plan counts them (125 cards, 60 relics), and `POOL_IN` true holds the pack equal to
the plan. Written now, each is either a stub whose words promise what the engine does not do (L52, P6), or left out
(the plan's count then false). Section 12.1 says each is "written with its data", which no op allows. Mend: say which
holds until the ask lands. The plan counts them out (with the reason in its comment), or they stay out of every offer
and the shop, named in `plan.unfired` with the ask.

**F7. Not You does nothing as written.** worst 2. `releaseOne`: "the least pusher goes back out, not Cornered". The pool
does not say what Fright it goes out with. At its nerve it runs straight back in at Not You's own `loud` step, because
the run-in runs after every card's Loud, quiet or not (`yard/games/beast/mechanics/cage/rules.ts` `applyCardEv`, its `loud` case; promise 3). Mend: say its Fright
on release (a burst's half, or none), with a test that plays it.

**F8. `players/census.ts` has no owner in the split.** worst 1. `censusRoutes` holds the Show's and the Volume's decks.
The dud census reads each route's cards in the deck stated there, and six parts each need a deck. Section 12.3 gives the
file to no part. Mend: give it to P-rules or the contract seat, with the six 8.3 decks.

**F9. A used-up card that opens like Surprise!.** worst 1. Cut to Black (used up) is `scare 8, unbonus, star`, so it opens
"Frighten a thing 8" as Surprise! and Over Your Shoulder do, which stay (B5.29-look-alike; judge-buildable 5 named this
shape). Mend: lead with its answer (`unbonus`).

**F10. The Padded Cage changes its act, not only its cap.** worst 1. Built: "the first burst each fight leaves nothing
Cornered". Pool: "a burst lets things out at three quarters of their nerve". Section 2 says only "no first". A burst
that never Cornered would stop a repeat from costing more (B5.29-fights-end), which may be the reason; say it (LN85).

## 3. Readings the owner should see before they are built

**O1. Six routes and four new marks, not fewer counts made deep.** worst 3. LN176 asks for more cards and depth on the
existing parts, and LN189 adds that one count done whole reads deeper than five done thin. The pool answers with six
routes, each on its own count (Hype, the big noise, Creeped Out, heads, kept bars, cards used up), plus four new marks
(Creeped Out, Special Guest, Jittery, On Camera) and a used-up count on the screen. A fight can now show, besides bars,
push, Fright and panic: Hype, the big noise, the used-up count, and on one thing up to Cornered, Counted, Starstruck,
Spooked, Jittery, Creeped Out, Special Guest, On Camera, a prize and Hiding. Each has its sentence (section 7), and the
bands `content.counts-explained` and `content.count-twice` read them. The owner called v0.5 janky (LN170) with fewer
counts than this. Defensible: each count has its makers, multiplier and cash-in. To overrule: fold the Giveaway into
the dares and the Volume into the Show, and keep two of the four marks.

**O2. Every drawn card is still played.** worst 2. Promise 2 keeps "no energy". T7-plays-itself found the only choices
in a turn were order and target. The pool adds choices through order (the Creeped Out tick with the first card, Quiet
on Set!, Up to Eleven), two cards that stay in hand, four give-aways, Final Round and where to put marks. LN137 asks for
more than one decision late in a run. Whether that is enough is the owner's call; the alternative is a T3 step back.

**O3. The days on a door still do nothing.** worst 2. LN171 and LN181 ask why a player would want the tally higher.
Tally Marks and The Tally Wall read "cells A Hundred Days shut", which keeps promise 22 (no pay reads the days). The
chalked days themselves have no reader, and T7-days-job's other way (take the count off the run page) is graphics'.
Closing T7-days-job on these two cards leaves its own words unmet.

**O4. A starter card's upgrade feeds the Volume.** worst 2. LN297 names "the starter's attacks and their upgrades".
Hello, Everybody!'s better face is Loud 4, a big card, by T5 r9's choice. Up to Eleven also makes the starter's four
Surprise! big for the turn, the shape that won 82% of runs when The Bullhorn did it with Party Popper (the comment on `noise` in
`yard/games/beast/mechanics/cage/rules.ts`). Defensible: one kept card, an upgrade the player chooses, and Up to Eleven holds a place (LN139).

**O5. Promises stand in words while cards lift them.** worst 2. Section 9 says every promise stands but 17, and names
four trophy exceptions. Pool cards also make a promise's words false while they act: There, There and Cut to Black
(promise 8, "until it is caged"); Night Shift, Teleprompter and Clipboard (promise 12, "five cards a turn": the synthesis
reads "five" as the deal); Instant Replay (promise 12, "no card is played twice"); Measure Twice, Folding Chairs and The
Old Padlock (promise 5, "the cell takes every bar"); Brace Yourself and Late Checkout (promise 6's price); Night Light,
Clown Car and Velvet Rope (promise 4's push). The probe already reads Scaffolding this way. Changing the words is a step
back to T3. To overrule: reword the promises there.

**O6. Fewer than half the names send up a challenge-video format.** worst 1. LN10 asks for most. About 45 of 121 do
(the Show's, the Giveaway's, the dares, A Hundred Days, Musical Chairs, Quiet on Set!). The Dread, the Volume, the Crowd
and the Build are named in horror, music, party and building words.

**O7. Eighteen things ship unfired.** worst 1. The eleven boss trophies wait on A4's acts (a one-act pack ends at its
boss), and seven things wait on harness asks (F6). P6 says a card is done when a player fires it. Defensible for the
boss trophies, each with its own played test.

## 4. Tuning data (for A6, the tuning of cards and scaling)

- **T1, worst 2.** Read first as self-starting: Up to Eleven with Party Popper on the starter; Old Boombox with Air
  Horn on turn 1; The Seeker's Lamp and Prop Box on the starter's Surprise!; Hello's better face under Make Some Noise!.
- **T2, worst 1.** Heads in the cage is a count every deck makes, since every fight ends by caging. Read whether Head
  Count, Lean In Hard, Group Photo and Packed House pay in decks that are not the Crowd.
- **T3, worst 1.** The used-up count is fed by every deck's powers, dares and prizes. Read whether the Giveaway is one
  route with another, and trust none of its readings until ask `A3-give-choice` lands.
- **T4, worst 1.** Spooked and Jittery both add Fright to one marked thing per card (LN174); `content.count-twice` reads
  whether they do one job. Faces of four clauses or more (Bury the Tape, Triple Dog Dare, Short Circuit, Cut to Black,
  Empty the Warehouse, the two cards that stay in hand) are the likely ones past `cards.words`.

## 5. Every row this brief names

"Answered" cites the synthesis's section; F, O and T are the items above.

### The owner's rows for this stage

| Row | Verdict |
|---|---|
| L52 | Partly. Cards from their operations, trophies from data (TT-0.3). Missing: F3, F6. |
| L102 | Partly. F3. |
| L122 | Answered: Creeped Out, no fall, two multipliers, a route (5.6, 7, 9.1). |
| L124 | Answered: each route's spike (8.3); no narrow condition on a payoff (2.14). |
| P6 | Read another way: O7. Not for things offered while their operation is missing: F6. |
| P8 | Answered: A Hundred Days' hundred (LN7) stands as built with its dated comment; the pool sets no other owner number. |
| B5.14-rarity-boss | Answered in design (12.4): rares only at a boss, core's `rarePity`. Read once A4 gives a boss that does not end the run. |
| B5.24-routes | Partly. Six arranged routes; the Build's count is filled by any deck (F5); self-starters to read (T1). |
| LN70 | Answered: 8.5 lists the far-stronger candidates. |
| B5.27-map-made | Not touched: the pool changes no map rule. |
| L52-examples | Partly. No promise is added; promise 17's example fails as reworded (F2). |
| LN75 | Answered: no card reads deck size. |
| LN77 | Answered: the starter is unchanged; give-aways, take-outs, Knitting Basket and the draw cards lessen a large deck. |
| LN79, LN81, LN85, LN86, LN88 | Answered in design: each card has a floor or a resource, and no probe card is dropped (49 of 49, 15 of 15). The census reads them at the build. F2 holds the floors. |
| LN90 | Partly. Ask `A3-give-choice` is filed; the search holding Air Horn and Wall of Sound is read at the build (T5-second-route). |
| B5.29-page-says | Answered in design (10, last item). |
| B5.29-renders | Partly. New marks' chips and the new cards' pictures wait on graphics asks the authors file (TT-0.6, LN200). |
| B5.29-look-alike | Partly. F9. |
| B5.29-fights-end | Answered in design: a burst halves Creeped Out and Cornered still grows. F7, F10. |
| B5.21-card-words | Partly. Read at the build (T4). |
| B5.29-wins-through, B5.29-growth-use | Not readable from a design: the census at the build. |
| LN154 | Answered in design: Duck kept, a burst halves Creeped Out, Lose Count lowers the count, Final Round refused at a price that ends the run. |
| LN172 | Partly, and read another way: every new mark has its sentence (7); the number of counts rises (O1). |
| LN174 | Partly. Each mark names its own decision (7); Spooked and Jittery are read (T4). |
| LN175 | Answered: Hype is unchanged. |
| LN177 | Answered in design: shares by hand (11), the probes at the build. "Used up" is declared a core mechanic. |
| LN233, LN235, LN332, LN334 | Answered in design: 121 cards; `balance.pool-seen` reads them at the build. |
| LN340 | Partly. Ten opening trophies, drawn once ask `A3-nan-draw` lands; until then the same three every run. |
| LN296 | Answered in design: each route's price is due every fight (8.3, 8.4). |
| LN323, LN324 | Answered in design: offers exceed takes about three to one (12.4); `offers.judged` reads it. |
| LN380 | Answered: far-stronger lines are listed and none is capped. |

### Lines this stage carries

| Row | Verdict |
|---|---|
| L2 | Answered: seven asks to the harness for what core lacks. |
| L21 | Answered: Earplugs, Night Light, The Old Padlock, Spare Key, Clown Car, The Padded Cage. |
| L25 | Read another way: six archetypes, not "a few" (O1). |
| L27 | Answered: each mark has makers and readers (7). |
| L28 | Answered: Never Seen This Before, Prop Box, Mixed Company, Mixed Bag, Trick or Treat. |
| L34 | Not readable from a design (`balance.always-picks` is not built). |
| L116 | Answered: Starstruck lasts until caged; no mark ends with its turn. |
| L133 | Answered. |
| P1 | Answered: every boss trophy carries its price; Go Viral pays Loud 4; Spooked panics in the cage. |
| P17 | Answered here (section 8). |
| B5.13-weak-caller | Not the pool's: A4's foes. |
| B5.14-rarity-guidelines | Answered: 33 rares, many simply welcome. |
| LN10 | Partly (O6). |
| LN12-cage | Answered: promise 1 stands; no card kills. |
| B1.4-risk-relics | Answered: Stunt Mat, Double or Nothing, Crowd Pleaser, Poker Chip, Prize Budget. |
| LN137 | Partly: each route names its late decisions (8.3); every drawn card is still played (O2). |
| LN139 | Partly: boss trophies are priced; Up to Eleven and The Seeker's Lamp lift the starter, which the row allows (T1). |
| LN141 | Answered: the read-first list (8.4). |
| LN153 | Answered: Duck stays kept. A give-away takes "up to" its number, so before ask `A3-give-choice` lands the player still chooses whether to give Duck away. |
| LN170 | Read another way (O1, O2). |
| LN171 | Partly (O3). |
| LN173 | Answered by T3: the cage has no pot, and the pool adds none. |
| LN176 | Answered (11): the door, the bars, Fright, Hype, the days and the block each gain cards. |
| LN237 | Partly: measured at the build. |
| LN238 | Answered: the unstated multipliers and pairs (8.1). |
| LN297 | Contradicted on the Build (F5); read another way on the Volume (O4). |
| LN319 | Answered: no always-take offer; the opening is one of three. |
| LN325 | Answered: the opening is one of three; boss trophies three or none behind a boss; others behind Hard rooms. |
| LN333 | Partly: the rarity split is given (5.12); measured at the build. |

### Late notes placed at this stage

| Row | Verdict |
|---|---|
| LN30 | Answered: the titles list is filled (10,425 titles) and lints clean; this seat checked all 181 pool names against it, and none is a title. |
| LN176, LN183 | Answered (11). |
| LN247 | Answered: 121 cards and 60 trophies, well past the module's 54 and 15. |
| LN256 | Partly: the Build and the Crowd each have makers, payoffs and bridges (5.7, 5.8); that a deck of each clears acts is the build's reading. |
| LN364 | Partly: the opening's list is ten, drawn once ask `A3-nan-draw` lands; the shares are read again once A4 adds acts. |

## 6. The ask this stage must close

`T5-second-route` stays open. It closes on a reading of the built pool on the trusted player (three acts in ten at
Act 2), which the author part's integrator makes; a design cannot answer it. Not declined: it is this stage's.

## 7. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `T5-second-route` left open for the author part | answer it from the design, or decline it | the ask wants a reading on the trusted player, which only the built pool gives | answer it with synthesis 14's design, or decline it to A6 |
| The `beast_` prefix read as the pack's namespace, not the hook | count every id as carrying "Beast" and rename the prefix | the prefix is the game's id since T4; mothlight prefixes `moth_`; the keys name roles | file a finding to rename the prefix in every save and test |
| Six routes and four marks (O1) put to the owner as a reading, not failed as a contradiction | fail LN172 and LN189 here | LN189 is a maintainer's note placed at T3 asking for a reading; LN172 and LN174 are held by bands read in play | send the pool back with fewer counts |
| Promises lifted by cards (O5) put to the owner, not a step back to T3 | step back to T3 to reword the promises | the probe already reads Scaffolding and four trophies as exceptions while held | reword the promises at T3 |
| Tuning data sent to A6 | keep it for this stage's band round | the bands that read it run on the built pool; A6 tunes cards, statuses and scaling | file it to the stage that reads it first |

## 8. Done and open

**Done.** The pool held against every row this brief names, the late notes placed here, and the seven checks of the
brief, each read from the pool's own tables and the lane's code; ten findings for the fixer, seven readings for the
owner, four items of tuning data.

**Open**, worst first:

1. F1 to F7 wait on the fixer; F8 to F10 are small.
2. `T5-second-route` waits on the author part's reading of the built pool.
3. Every measured row (routes, census, pool-seen, counts, fights) waits on the built pool.

**Left.**

- No measure was run: the pool is not built.
- `page.look-alike`, `content.card-words` and `content.count-twice` were read by eye, not run.
