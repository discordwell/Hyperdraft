# Six games beside the best of their kind: what they have in common (29 December 2026)

Somebody filmed the nine moments one meets most in Depths, Finance, Yu-Gi-Oh!, Minecraft, Magic and the draft, at a desk and on a phone held sideways, and marked them beside Hearthstone, Marvel Snap, Magic Arena,
Legends of Runeterra and Balatro: 3 a professional game, 2 between, 1 there but one can tell. Filmed between 02:30 and 03:25 UTC; much is mended since.

| | door | first hand | card played | attack | change of turns | their turn | winning blow | last page | next match |
|---|---|---|---|---|---|---|---|---|---|
| depths desk | 2 | 1 | 2 | 2 | 1 | 2 | 3 | 2 | 2 |
| depths phone | 2 | 1 | 2 | 1 | 1 | 1 | 3 | 2 | 2 |
| draft desk | 2 | 2 | 2 | 1 | 3 | 2 | 2 | 2 | 2 |
| draft phone | 2 | 1 | 1 | 2 | 2 | 2 | 2 | 1 | 2 |
| finance desk | 2 | 2 | 2 | 2 | 2 | 2 | 3 | 1 | 2 |
| finance phone | 2 | 1 | 1 | 2 | 1 | 2 | 3 | 2 | 2 |
| minecraft desk | 2 | 2 | 2 | 2 | 1 | 2 | 3 | 2 | 1 |
| minecraft phone | 2 | 2 | 1 | 2 | 1 | 2 | 1 | 2 | 1 |
| mtg desk | 2 | 2 | 2 | 2 | 2 | 2 | 3 | 2 | 2 |
| mtg phone | 2 | 2 | 2 | 2 | 2 | 2 | 3 | 1 | 2 |
| yugioh desk | 2 | 2 | 2 | 2 | 3 | 2 | 2 | 2 | 2 |
| yugioh phone | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 |

Out of the twelve lists `*.looks-desk.md` and `*.looks-side.md`; "Depths S15" is point 15 of Depths' side list, "D8" point 8 of a desk list. The code is `frontend/src/table` in this repository at 53e92d450e, read and not run; what landed after the films were made is said at each point and has not been filmed again. The most-met first.

## 1. The turn goes over without a sign or a breath -> FRAME (shared half landed), then each game
Games: all six (Depths D8 S19, Finance D8 S6, Minecraft D9 S13, Magic D11 S9 S11, Yu-Gi-Oh! D11 S9, Draft S9).
Seen: their first deed 0.2 to 0.9 s after End turn; "Your turn" over bodies and numbers, while their last deed still runs.
Cause: the frame only called your turn, and began theirs after `TURNS` (0.15 of the pace). Mended in 9a17d02e81, later than the films: `TurnCalls` in `Match.tsx`, `GOES_OVER` in `pace.ts`.
Still open, by the code:
- None of the six fills `TurnSign` or listens to `t-turn` yet (only Kindling does), so all six show the plain plate in the middle. A board can say where it lies with `data-seam`.
- `TurnCalls` plays the sound `turn` for whatever `banner` returns, so "They attack" (`magic/rules.ts`, Magic) sounds like "Your turn". The draft shares that code. This one is the frame's.
- The End turn button is the same with everything left to do and with nothing left (Minecraft D12 S12, Yu-Gi-Oh! D14). Both builders wrote "waits for the frame's hook", but the hook does not hold it: `Controls` in `kit/things.tsx` puts no mark on `.t-end` for it. Also the frame's.

## 2. On a phone a card's words come only by holding, one card at a time, and must be closed -> FRAME
Games: all six (Depths S15, Finance S2 S14, Minecraft S3, Magic S2, Yu-Gi-Oh! S3 S4, Draft S2 S13).
Cause: a tap or a slide only raises the card (`setRaised` in `play.tsx`). The words need `PRESS_MS` = 430 ms, and then open with `pinned: true`, which nothing ends when the finger lifts (`Inspect.tsx`: only the X or the shade). Since 84792184df the touch that closes it does nothing else, on purpose, because it had ended a turn; closing when the finger lifts would settle both. A slide after a hold does read card after card (`along` in `play.tsx`); nobody is told.
The silence: a touched card ticks since 21ca2f96cf (on cards/main). `Inspect.tsx` still opens and closes without a sound.

## 3. No music, and the place is hardly heard -> FRAME, and first a decision
Games: all six (Depths D5 S17, Finance D4 S20, Minecraft D16, Magic D5 S15, Draft D3; Yu-Gi-Oh! D9 has one tune at the same low level).
Cause: `PLACE` = -36.5 LUFS and `PLACE_SPREAD` in `audio/player.ts` put every room 22 dB under a common blow, by intent; `FRAME.md` line 177 says "a place breathes and does not hum". I found no ruling against music in `docs/cards`. A game can already change its room when somebody is close to the end (`room(moment)`; all but Finance do, whose room follows the Rate).

## 4. Their card is up for the same time however much it says, and lies on what one needs -> FRAME (the time), each game (the place)
Games: all six (Depths D10 S9, Finance D6 S7, Minecraft S16, Magic S4, Draft S6; Yu-Gi-Oh! D3 S5 for its sound, mended in 99d00fe055).
Cause of the time: `reading()` in `pace.ts` stops growing at 6.5 words (1.15 of the pace, 1.5 s), so fifty words get what seven get; `stands` takes up to 40 per cent off again while its deeds run. A card once met has 0.38, from the third time 0.22 (0.5 and 0.3 s): Finance's fifth of a second.
Cause of the place: each game's own `.t-announce-card` rule. `standClear` in `Over.tsx` keeps it off what the card is about, and off the rest only when it has to move anyway. That the target is not lit meanwhile (Finance S7): Finance hides the frame's line itself (`finance.css` 514).

## 5. Deeds run into one another, and an attack falls before it is read -> FRAME (shared half landed), then each game
Games: five (Finance D8 S6, Minecraft S14, Magic D9 S11, Yu-Gi-Oh! S1, Draft D5 S8 S9).
Cause: `pace.ts` gives what a step left on the board at most `LEFT` = 0.34 of the pace (0.44 s), the same for a small attack and a deadly one: the draft's half second. How long a thing needs, a game says in `leaves`; of the six, Depths, Magic, Yu-Gi-Oh! and the draft have it, Finance and Minecraft do not.
Yu-Gi-Oh! S1 (an early touch swallows their trap): the button stays "End turn" while your own move is still shown (`plays` in `kit/things.tsx`, on purpose), and pulling a card skips the rest (`table.skip()` in `play.tsx`). It should not skip an answer of theirs. That is the frame's.

## 6. Again is not answered: the page stands, then two pages shine through each other -> FRAME
Games: all six (Depths D14, Finance S18, Minecraft D11 S15, Magic D15 S14, Draft D8 S14; Yu-Gi-Oh! D18 S16 is quick, but nothing of the last match is left).
Cause: `useOpening` waits for the server and the next page before anything moves; the `Ending` is not told that Again was pressed (`EndingProps` has no such field, only the button is disabled); then `turning.ts` fades the old page over the new one in 170 ms. The doors do better because Depths, Minecraft and Magic hang their own picture over the wait (`turnsBehind`); Cats does it for Again too (`games/cats/again.ts`), a pattern to take. 114e951697 lets a thing go over from page to page (`data-crosses`), and none of the six uses it. Magic's shared board already has an attribute of that name with another meaning (`magic/board.tsx` 114, 155).
The early press that clicks and does nothing (Depths D14, Magic S14): `End.tsx` swallows presses for `DEAF_MS` = 600, but the click sound is made before that (`listen` in `audio/index.ts`). The wait of 0.4 to 2.3 s is partly the slow machine.

## 7. The last page covers its own words, or says little -> EACH GAME
Games: Magic S1 (the band over the lower half of "You lost"), Finance D3 S17 (the bell over the sentence; mended in fa24088d14), Draft S5 (second line cut by the edge), Yu-Gi-Oh! S12 (the board right at the foot of YOU LOST), Depths D13 S20 (one line; mended in 2344100898).
Cause: each `Ending` places word, reason and buttons by itself in `games/<id>/ending.css`, and the rules for a low window leave no room for the longest text (Magic: band of 112 px at the foot; draft: a foot of 28 to 32 per cent).

## 8. With one card up or taken, names and prices of the others cannot be read -> FRAME
Games: Depths (S15, S18), Finance (D2 D10 S3), Minecraft (D17), Magic (D4 S3), Yu-Gi-Oh! (D4).
Two causes. The row sinks by 9 per cent when something is held (`kit.css` 52, "the others step back"); Finance (5 px) and Yu-Gi-Oh! (3 per cent) have already overruled it, so the common value is what is wrong. And the card pointed at stands over its left neighbour: `makesWay` in `kit/read.ts` moves only those to its right (on purpose, 24 December, so that the row does not slide away under the mouse). Finance went round it with `above` (69296bfc6e), Magic with a narrower card (752a974be9); Yu-Gi-Oh! still has it and has asked.
In their turn Depths lowers its hand itself (`depths.css` 224, 373, 412), and Magic's hand is low while one answers an attack: those two are the games' own.

## 9. What one holds becomes a stamp or a ghost over the table -> EACH GAME
Games: Draft (D7 S16), Finance (S4), Minecraft (D4), Magic (D6 S10: it dives under the edge; the desk's half mended in 3da7e50734).
Cause: the frame draws it a little larger than it lay (`.t-held-card`, 1.12, over a target 1.03). The games overrule that: draft `scale: .5` (`match.css` 195), Minecraft `opacity: .38` (`minecraft.css` 270), Finance hides price and name and shrinks the animal (`finance.css` 319 to 328). They do it to keep the target free; the frame offers no other way.
Not a point of its own any more: Draft S1 (nothing at all under the finger) was filmed on b9fc8b4d5c, which has the frame's fault of 02:54; mended for all in 313b482fbe.

## 10. Who strikes, or the great one that comes, is partly outside the window -> EACH GAME
Games: Minecraft (D7 S6), Draft (S3), Magic (S7), Yu-Gi-Oh! (S11, mended in 99d00fe055), Depths (D18 S10, mended in c40e068302).
Cause: no shared code. Depths and Minecraft bring the picture closer to the one who is struck; the draft's attacker draws back behind the strip; Magic's large flyers are taller than their half on a phone. The strip at the top (40 to 44 px, `--t-strip`) is the edge that cuts in the last two. Depths' way fits Minecraft: go only as close as both are whole.

## 11. They begin while my first hand is still in the air -> FRAME
Games: Depths (D6 S18), Minecraft (D8 S17), each time they begin; Finance (D11) shows "Keep all" before there are cards.
Cause: `deals` in `kit/motion.tsx` (247) lets the match go on when the last card LEAVES the deck (`leavesDeck`), and that card flies for another 440 ms (`DRAWN_MS`), while their first deed waits only `TURNS` (0.2 s). 9a17d02e81 does not reach this: `goesOver` counts only from your turn to theirs. To wait until the last card lies, and a breath, is a change in one place. Finance deals by itself (`dealsItself`), so its button is its own.

## 12. The door has two equal first buttons -> FRAME
Games: Depths, Finance (D15 S16), Minecraft, Yu-Gi-Oh! (D16 S16); Magic's door looks the same in its picture, though its filmers do not say it.
Cause: `Ways.tsx` gives Regular and Hard the same classes (`t-main t-start`). That both stand there and one press begins is the owner's wish (24 December, in that file) and stays; that they weigh the same is not said there. `Door.tsx` knows the level last played (`was.level`) and does not hand it to `Ways`.

## Left out for want of room (all of them each game's own, and in its own list)
- Numbers on a neighbour or on the number they change: Finance S5 D9, Depths S7, Minecraft S1 S5, Yu-Gi-Oh! D5 S2 S10.
- A question far from what it asks about, or lying on it: Magic D12 S12, Finance D14 S11 S19, Yu-Gi-Oh! S8, Minecraft S4, Depths S8.
- One voice for everybody who strikes: Finance D5, Minecraft D2.
- Nothing moves while one thinks: Magic D13 S15, Draft D4 S15, Minecraft S11 (perhaps the machine).

## The last look (29 December 2026, 08:50 to 10:00 UTC)

The same nine moments by new eyes, 71 of 108 a 3, after two more rounds of lists. What is named below was mended after it and has not been looked at again.

| | door | first hand | card played | attack | change of turns | their turn | winning blow | last page | next match |
|---|---|---|---|---|---|---|---|---|---|
| draft desk | 3 | 3 | 2 | 1 | 3 | 2 | 3 | 3 | 2 |
| draft phone | 2 | 3 | 2 | 2 | 3 | 3 | 3 | 3 | 2 |
| depths desk | 3 | 3 | 3 | 1 | 3 | 2 | 3 | 3 | 3 |
| depths phone | 3 | 3 | 2 | 3 | 3 | 1 | 3 | 3 | 3 |
| finance desk | 3 | 3 | 2 | 2 | 3 | 2 | 3 | 3 | 3 |
| finance phone | 3 | 3 | 2 | 3 | 3 | 2 | 3 | 3 | 3 |
| yugioh desk | 2 | 3 | 2 | 2 | 3 | 2 | 3 | 2 | 3 |
| yugioh phone | 2 | 2 | 2 | 3 | 2 | 2 | 3 | 2 | 3 |
| minecraft desk | 3 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 |
| minecraft phone | 3 | 2 | 2 | 3 | 3 | 2 | 3 | 3 | 3 |
| mtg desk | 3 | 3 | 2 | 2 | 3 | 3 | 3 | 3 | 3 |
| mtg phone | 3 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 |

What kept the others from a 3, in more than one game: a card of theirs was gone before it was read (Depths, Finance, Yu-Gi-Oh!; its time now goes by its words); a card taken up lay over the place it was meant for, or what may be
hit was hard to see (Yu-Gi-Oh!, Finance); a mark or a number stood on somebody beside the one it was about (the draft, Finance, Magic, Depths).
