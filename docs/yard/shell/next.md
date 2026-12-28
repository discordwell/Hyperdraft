# The shared page and the wiki: for whoever carries them on

One page, kept as the work goes. What the shell gives a game, field by field, stands in [README.md](README.md); ideas that wait in
[LATER.md](../../../yard/packages/shell/LATER.md); the faults that come back in [AGAIN.md](../AGAIN.md); what is told to the games' leads in
[coordinators.md](../coordinators.md), at its end. How a game is made: [HOW.md](../HOW.md); the owner's words: [BRIEF.md](../BRIEF.md).

Last changed: 28 December 2026, 05:53 UTC.

## Where it stands

- **What is meant here:** `yard/packages/shell` (the page every game but Harrow, 1931 is drawn by), `yard/packages/wiki` (the rule book inside a game, its search, the page a run
  is planned on) and `yard/packages/lookback` (WHY DID I LOSE?). `yard/packages/core` belongs to all; a fault of it that stands in two games is mended here too.
- **The branch is `yard-kit`,** kept equal to `yard-trunk`: what is done goes onto the trunk the same hour, and the games' leads take it up with their next merge. Nobody deploys from here.
- **Who hangs on it:** eleven games on the trunk, and Make Them Work!, whose branch is `work/run` and which is not on the trunk yet. Harrow draws its own page (`packages/client`) and takes the wiki; it has copies of a few
  of the shell's parts (`ScrollMore.tsx`, the end of a fight), which do not follow by themselves. The twelve card games of the other half take `packages/shell/src/wiki/frame/` whole and unedited: nothing in that folder may import from outside it.
- **What came on 27 and 28 December:** the end of a fight is seen where it happens ([ends.md](ends.md)); a number on every offer that says how many of your cards interact with it; a card's number beside
  several foes says what each takes; UNDO says where its next press leads; the arrow at a list's foot turns round at its end and leads back up; a lost run opens again from the title as "Your last run", with its answer to
  why it was lost, and that answer comes within a minute and a half on every device; with a note open a finger's tap on a button presses it; on a phone a tap on an underlined word of something on offer
  explains the word ([pointing.md](pointing.md), 6); a lost picture is asked for again.

## What is open, in this order

The first two were asked for on the owner's side on 28 December.

1. **The number of how many of the deck's cards interact with an offer, in Put It Down and in Make Them Work!** (HOLD FAST draws its own page and has a builder of its own.) Both have rules of their own, and `ui/WorksWith.tsx` finds the run's cards by `kept.look`, which neither has
   yet. That is the first half: `kept.look` says what a run holds. The second: **for Make Them Work! reading the words is not enough.** Its lead tried it on all of its cards: in "Write 6 emails", "Every morning everybody gets one can more" and "Whenever one of yours works, he also
   writes an email" nothing is found that is brought, and "Whoever outdoes or is outdone gets 2 cans" is taken for one that brings outdoing. The game knows it better, for each of its cards says by its verbs what it makes and what it reads (`words.makes`, `words.reads`). So give `kept`
   an optional answer of the game's own to "do these two go together", and ask it where `ui/works-with.ts` asks `goTogether`. The owner's rule on it stays: it tells how many and which, never why.
2. **A look on a real iPhone.** Nobody here has one; a browser's phone size shows neither its bars nor its sound. What to press there first, on the owner's own:
   1. Open a game with the phone upright, press PLAY SIDEWAYS, begin a run, then turn the phone. Does the page fill the screen, and does nothing lie under the notch or the bar at the foot?
   2. In a fight carry a card to a foe with the thumb, and hold another one for half a second. Does the page stay where it is, with no zoom, no magnifying glass and no blue marking?
   3. Tap a sign over a foe, and with its note open tap END TURN. Does the turn end?
   4. On a reward tap an underlined word of a card (Mothlight has them), tap beside the note, then tap the card's picture. The first explains the word, the second only shuts the note, the third is for the card: in Mothlight it opens large, with TAKE IT beside it.
   5. Lock the phone in the middle of a fight and open it again. Is the sound back after the first tap, does the speaker in the corner stop it, and does WHY DID I LOSE? come to an end after a lost run?
3. **What new players stumble over in two games or more.** Every game writes it down in `yard/games/<id>/hands.md`. What stands in two of them is mended here once, with its cause, and gets its line in [AGAIN.md](../AGAIN.md). All thirteen lists were
   read on 28 December, 03:30 UTC. Of the shared page this is still open, the numbers those of the lists:
   - **A finger that begins on the empty room beside or above a list does not roll it** (Mothlight 47, Only Skating 45): `ui/CardList.tsx`, `ui/ScrollMore.tsx`. The strip at a list's foot does since the 28th.
   - **After an upgrade the page closes at once, and nothing says which card got better** (Make Them Work! P101, Last Train P34).
   - **A kept run:** the numbered boxes under a fight are empty (Moult P52; mended in two games by themselves, "a turn that cost nothing says 0"), long names run over the frame (Moult P52), a stop on its map does not lead to that stop's fight (Put It Down 36),
     and a thing bought in a shop has no price of its own there, only the whole visit has (Delve! 75).
   - **The large card held covers the line that says what to do next** (Make Them Work! F173, `ui/hand/Hand.tsx`).
4. **WHY DID I LOSE? in Pelagic on a slow device.** Its player by program plays too badly with less thought (`full` in its `Rules`), so there the answer is cut by the clock after a minute and a half and not made with fewer steps. Not measured in a browser.
5. **The number on an offer (BRIEF 5.237)** is as true as the words it is read from: the cards' and the game's own `kinds`, `goes` and `foes` in `games/<id>/wiki/terms.ts`. After a game's words have changed, read `node packages/wiki/bin/speaks.ts --game ID` through
   once; Last Train's lead did on the 28th, and the seven kinds of sentence that were read wrongly there are read rightly in every game now. Only Skating says it in its own way (`worksWith: "own"`). Whoever plays by reading is not told it yet
   (`packages/players/src/words.ts`), and by the owner's rule on tests at the interface he ought to be.
6. **A run begun on an older build than it ended on** is kept with the maps of its acts and its last deck (`kept/acts.ts`, by Santa Claude's lead), and its fights can't be told. UNDO finds its way over a new build (`session/way.ts`, `test/way-newer.test.ts`), and that could be the pattern.
7. **On Only Skating's phone a tap on the large card goes through it** to the card under it (its own hand, `client/phone/fight.tsx`); told to its lead.
8. **HOLD FAST's new rules are unknown to the players by program** (`packages/players/src/hold`): five of their tests are red for it since 27 December.
9. **Asked for by Moult's lead, no hurry:** the look of a kept run's page (Moult P52); the wiki's DealBook by Hard only; leaves of the hints that name jars; a boss broken in a run that is then given up.
10. The ideas in LATER.md. Nobody has begun one.

## What was tried and did not work

- **Our own notes on what goes with what,** for the number on an offer. The wiki knows for each word who makes it and who reads it, and it told the player exactly what he is to find out by himself. It goes by what stands on the two pieces, and by nothing else.
- **"It works with 3 of your cards."** Not true of a card that lasts "until you play another attack". The owner's own word is true of all of them: they interact with it.
- **Giving a slow device the same player and cutting the answer off when the time is over.** WHY DID I LOSE? then ended with half a sentence just where it is asked most. The player looks less far ahead there instead: with 600 steps for an action every
  turn of 19 lost fights was judged as with 1500, with 300 all but one of 137.
- **Letting the browser turn the page however long it takes to keep its picture.** On a busy machine it takes seconds and the next page stood black. After one second the page changes without it.
- **A part a game must ask for.** What is on by default is in every game the same day. What needs one field from each lead (`goesOn`: where a run left stands, under CONTINUE) is in six of eleven.
- **Looked at and left:** the large card on a phone hides part of a foe while it is held. In every game, with 5, 8 and 10 cards in the hand, that is two fifths of one foe at the most, and its words need the room.

## How it is looked at and tested by program

From `yard/`, after `pnpm install`:

| What | Command |
|---|---|
| Types: the shell with its tests; a game's page | `node_modules/.bin/tsc --noEmit -p packages/shell` (3 s); `-p games/ID/client`. A new field in `src/game.ts` breaks every game that does not have it: make it optional |
| The shell's tests, the wiki's, core's | from `packages/shell`: `../../node_modules/.bin/vitest run --config vitest.config.ts` (50 s); from `yard`: `node_modules/.bin/vitest run --project 'game*' packages/wiki` (80 s), `... packages/core` (6 s). What each is for: `KEEP.md` beside them |
| A game's page after a change here | `node_modules/.bin/vitest run --config games/ID/client/vitest.config.ts` (30 to 240 s) |
| A finger and a mouse in real browsers | from `packages/shell`: `npx playwright test -c gfx/playwright.config.ts --project=touch-chromium` (or `touch-webkit`, `input`) with a file of `gfx/input/` |
| Can a build be played through at all | `pnpm yard playable --game ID` |
| The seams between pages as film | `pnpm yard film seams ID [bosses]` |
| What a stranger sees in a picture | `python3 yard/tools/lead/cold.py a.jpg b.jpg` ([cold.md](../../../yard/tools/lead/cold.md)); two to four minutes |
| What a stranger does with his hands | [tools/hands](../../../yard/tools/hands/README.md) |
| What the words of a game's cards are read as | `node packages/wiki/bin/speaks.ts --game ID` |
| Cards whose number is not what a foe takes, where several stand | `node loops/says-deals.ts --game ID` (25 s; plays at random and tries every card on a copy) |
| WHY DID I LOSE? on a slow device | `lookback/test/asks.test.ts` gives it a clock and 2, 6 or 40 s for each play; in a browser hold Chromium to one core (`taskset -c 0`) |
| The wiki's file of a game, and what is missing in it | `node packages/wiki/bin/entries.ts --game ID` |

**Any page of a game without playing there:** open a build with `?hooks=1` and call `__yard.frames()` in the page: for each kind of page a saved run, which `__yard.loadSave(frame.save)` opens. `__yard.legal()` and `__yard.act(key)` play on from
there, `&seed=N`, `&motion=off` and `&nowebgl=1` hold it still. Put It Down, HOLD FAST and Make Them Work! have no such frames.

**Red by the owner's wish:** two tests of `gfx/input/explain.touch.spec.ts` want the word WIKI in an explanation 40 px high. In Only Skating only a tap on the word itself opens the wiki (asked, 24 December), so it is 34 there and both stay red.

## What surprised

- **A picture that fails to load tells nobody.** Its `error` event does not bubble; it is heard only at the document in the capture phase (`src/art/again.ts`).
- **A finger's long press still ends in a click** in Chromium, 900 ms later too. Whatever is opened by a click and may lie under a resting finger has to ask how long the finger lay there.
- **What lies in the fight's own layers outlives the fight.** A part with a `visibility: visible` of its own shows although its parent is hidden, and an animation of opacity on a `display: contents` element shows nothing at all.
- **What a sentence names is harder to read by program than it looks.** "Wall 5" on a wall names no other wall, "7 damage past Shell" does not ask for Shell, "Rust" on you and "Rust" on a foe are two things. Twenty such pairs are the tests of
  `packages/wiki/src/speaks.ts`, and every game's words brought two or three more to look at. A sentence read wrongly is mended by its shape and never by a list of cards, and all games are read before and after: three
  of the first tries for Last Train's made a sentence of another game worse.
- **Tests that lean on a game's content break with it.** Three of core's were red as soon as Harrow's shop had finds of its own. A test of a shared rule builds the few things it needs itself.
- **How likely a run meets each thing** took more than half of the time of Only Skating's wiki build. It is kept on disk now under what the plan says and the code that reckons it (`packages/wiki/src/plan/kept-odds.ts`).
- **The trunk moves while one tests.** Several merges come in the time of one whole run of all tests. So a change lands when the tests of what it touches are green, and the rest runs beside it.
- **Worktrees without the paintings** show empty pictures in every page, and a few tests of Last Train and Only Skating are red there for want of them: `git lfs pull` for the art run of the one game that is looked at.
