# W1 r1 p1 looker-first-timer: notes

- Lane: the words lane of beast. Scratch: the seat's own scratch folder (from `pnpm yard stage scratch`).
- Late notes read at start: 153 rows, LN6 to LN677 with S1-Q1, S1-Q2. Only LN231 is placed at W1.
- Target: `front-page.surprises` at most 2 (hard, first-timer), read from yard/harness/targets.ts.
- Plan: build the wiki into scratch, read only the front page, play act 1 in the text game on hard, count surprises.
- Built the wiki into scratch (`pnpm wiki:build --game beast --out`): all 13 build checks ok, 356 pages. The front page is index.html, whose lead tile goes to the Quick start (differ.html, 566 words).
- Read only index.html and differ.html. Questions held before play: who is Nan; what a "store" is beside a shop; where bars come from (only Put Up Bars named, in item 10); whether "A Quiet card frightens nothing" means no Fright at all.
- Playing dev seed 1000038 on hard (`pnpm play --game beast --hard`). Fight 1 Hall Moths won turn 2, 68/70.
- Seen in play but not on the front page: the Window zone, Used up, a thing's class (Safe), the Scene, the hard deck's Buffering card. The narration says "loses N nerve" where the front page says "takes Fright".
- Fights 2 to 4 (The Coat Rack, Two Chairs, The Prize Cupboard) won; 48/70 on day 5. The front page's rules (Fright to nerve, Loud after the act, panic, calm, bars kept by an empty cage, head-count squared) predicted every turn.
- Surprise candidate: Old Boombox (first trophy offer) says "the big noise at 4"; neither the front page nor the fight screen ever shows the big noise (the screen shows it only while a card in hand reads it, per games/beast/examples/cards.ts line 14), and it did nothing visible for three fights.
- Other words met that the front page never names: Hype, On Camera, Creeped Out, Starstruck, a thing's "count" (Lose Count), its class (Bring a Friend reads it), "A Hundred Days" (Tally Marks).
- Day 7: going to the shop past a hard fight printed "The Thing with a Thousand Eyes, loose ahead ... gone on ahead of you to the front gate". Nothing on the front page or the map's Ahead line says a passed hard fight comes back. Surprise.
- Day 9 (Side by Side, hard fight): Creeped Out 2 did nothing for two cards, then landed 2 Fright with the first card of the next turn. The front page names no status; the text screen explains Spooked and Cornered inline but not Creeped Out. Its glossary term (games/beast/wiki/terms.ts) says "with your first card each turn". Surprise.
- The narration credited that landing to "Look Behind You", a card from the turn before.
- Day 10 Cell Nine won, 47/70. Health is not restored between fights on hard; rests heal 21.
- Act 1 won at day 12 (The Counting Man, turn 5), 35/70; act 2 opened at 66/70. Stopped there.
- Surprise count, front page only: 4 against at most 2. (1) passed hard fights wait at the front gate; (2) the big noise from Old Boombox, unseen and inert; (3) Creeped Out's first-card timing; (4) "A Quiet card frightens nothing" (games/beast/wiki/index.ts:87, also rule 8's text) against Mosh Pit and The Big Reveal, Quiet cards that frighten, both offered in act 1.
- Wiki defects seen while checking them: every case page's Steps heading is empty (61 of 61) though the fights have bonuses (content/act*/steps.ts); regular fight pages say "Pays 0 prize money" though cells pay; "How you reach it" uses another game's leads ("street lead", "goes cold", "day 4's new lead" for a row-6 fight) or is empty; the Counting Man's pages give base hits and never say he counts; hard fight pages say Elite and relics.
- Screen words (harness protocol): "exhaust" in Bargain Bin's choice (packages/protocol/src/names.ts), the Window zone, "[scene/a1-close]" tags (Words.pictureKeys not "unsaid").

- Commands played (seed 1000038, hard, `pnpm play --game beast --hard --seed 1000038`), one a line, joined by |:

```
1|2|2|1|1|1|2|3|3|3|2|3|4|8|1|1|3|1|2|3|3|play Surprise! #2 -> Hall Moth 2|End turn: shut the door on one|take Found You!|take Double Up|play Surprise! #1 -> Of
fice Chair 1|play Put Up Bars #6|play Put Up Bars #7|play Double Up #14|play Duck #9|End turn|play Hello, Everybody! #10|play Found You! #13 -> Night Guard 3|pl
ay Surprise! #4 -> Office Chair 2|End turn: shut the door on three|take Wall of Sound|play Hello, Everybody! #10|play Found You! #13 -> Left Shoes 1|play Surpri
se! #3 -> Left Shoes 2|play Double Up #14|play Duck #8|End turn: shut the door on two|take I Bet I Can|take Bring a Friend|go to 5b (Rest)|rest|play Surprise! #
4 -> Office Chair 1|play Put Up Bars #6|play Double Up #14|play Duck #9|End turn|play I Bet I Can #16|play Put Up Bars #7|play Put Up Bars #5|End turn: shut the
 door on three|take Scaffolding|go to 7a (Shop)|buy Creepy Mask for 10|buy Steel Bars for 10|leave the shop|play Bring a Friend #17 -> Hall Moth 1|play Surprise
! #1 -> Hall Moth 2|play Put Up Bars #6|play Duck #9|End turn: hold the door (take 4)|take Look Behind You|go to 9b (Hard fight)|play Look Behind You #21 -> The
 Same Thing 1|play Found You! #13 -> The Same Thing 1|play Surprise! #4 -> The Same Thing 1|play Put Up Bars #5|play Duck #8|End turn: hold the door (take 2)|pl
ay Creepy Mask #19 -> The Same Thing 2|play Bring a Friend #17 -> The Same Thing 2|play Scaffolding #18|play Steel Bars #20|End turn: shut the door on one|take 
Clipboard|take Reaction Shot|play Look Behind You #21 -> Rat Swarm 1|play Bring a Friend #17 -> Drain Hands 2|play Surprise! #3 -> Drain Hands 3|play Reaction S
hot #22|play Duck #9|play Put Up Bars #5|End turn: hold the door (take 4)|play Surprise! #1 -> Rat Swarm 1|play Wall of Sound #15|play Double Up #14|End turn: s
hut the door on one|take Bargain Bin|rest|play Surprise! #1 -> Hall Moth 2|play Surprise! #4 -> Hall Moth 3|play Bargain Bin #23 -> Hall Moth 2|exhaust no more|
play Reaction Shot #22|play Duck #8|play Steel Bars #20|End turn: shut the door on two|play Found You! #13 -> The Counting Man 1|play Surprise! #2 -> The Counti
ng Man 1|play Put Up Bars #6|play Put Up Bars #5|play Wall of Sound #15|play Double Up #14|End turn|play Surprise! #3 -> The Counting Man 1|play Hello, Everybod
y! #10|play Scaffolding #18|play Put Up Bars #7|End turn|play Creepy Mask #19 -> The Counting Man 1|play Look Behind You #21 -> The Counting Man 1|play Bring a 
Friend #17 -> The Counting Man 1|play Plus One #12 -> The Counting Man 1|play Duck #9|End turn|play Creepy Mask #19 -> The Counting Man 1|play Surprise! #3 -> T
he Counting Man 1|End turn: shut the door on one|take Clown Car|skip the card|
```
- Last read of run/late-notes.md before finishing: 153 rows, none new.
