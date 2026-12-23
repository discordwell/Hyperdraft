# Pelagic on the shared hand (branch pelagic/onehand, worktree ~/wt/onehand)

## Progress
- Read both hands; played today's hand at 1728 by 934 (mouse) and 844 by 390 (finger): 11 kinds of card, ink of 1, 2 and 3 cards, a card too dear, 11 cards held.
- Merged pelagic/screen d6a5925b9 (the taller cards).
- This list written before any code.
- Built and pushed (pelagic/onehand). How each line came out: SAME where it says SAME. 9 to 12, 33, 45, 46 and 47 do as before through a round-about of ours (named under `harness:`). 5, 26 and 54 to 56 as written there; 47 the fish keep the number keys. 51: since the hand of 10fa68d9c a card dragged onto the water answers too. 24: not slower (see the report).
- Merged pelagic/screen four more times, last at b5f3ea8ec; a fish that may rise has its room at the row's end as there. Desk cards are drawn without the 14 px least, so each keeps its picture as before.

- Round 2 (2026-12-23): merged pelagic/screen 55c9bdaca, then 2783747e1; the ways round of :210 and of the two :552 are out; `askAt` puts the question beside the food; asks still open are in client/HAND-ASKS.md (new line numbers, and one new BUG at :576: a `shut` place's refusal lies under the open table's control). cards.browser.ts has --phone and the new plays: 436 plays at each size, no fault (desk before the second merge, phone after it). Whole fights by mouse and touch: no fault. At aaf912b66 the rest of the checkers and the suites run (/tmp/ck/q/all, /tmp/ck/suite3.log).

## What our hand does today, line by line
SAME = the shared hand does it the same. OTHER = it does it otherwise (which is better, and why). CANNOT = see the `harness:` lines.

### Picking a card up
1. A press picks a card up, a second press on it puts it back, a press on another card takes that one instead. A press never plays. SAME.
2. A drag starts after a few pixels; let go over the hand or over nothing the card goes back. SAME.
3. Escape puts back what is held, pressed or dragged. SAME.
4. A picked card has a lime outline. OTHER, better: it also stands 12 px out of the row, and a line over it says where to press ("Click where it goes").
5. Its tooltip says what the card is for by kind ("Drag it onto one of your followers"). OTHER, no worse: the shared words name the place where there is one ("Drag it onto Moon Jelly") and else say to press it and see; the card's own text names the kind.
6. A right click or a hold opens the card's page and upgrades. SAME (the page comes from the face).
7. A finger's hold slides along the row and reads each card. Ours has none: OTHER, better.

### The card under the pointer
8. On a desk it lifts at its own size where it was grabbed. SAME.
9. Over a thing it may name it shrinks to 84 by 112 and hangs 34 px over the pointer, so its numbers never lie on the numbers it would make (a player's fault mended on 2026-12-22, "4/4" through "4/4"). CANNOT.
10. Over Maren it takes the size of the place in her arm. CANNOT.
11. Over a follower that can carry it, it vanishes, for the guest is seen on that back already. CANNOT.
12. Over the whole and young bubbles it hangs higher, clear of their cost. CANNOT.
13. On a phone it is 80 by 104 and hangs over the finger. SAME (`ghost`).
14. It springs back where nothing took it. SAME.

### What the page tells while a card is held (all of it stays ours, read from the shared hand's `useHandNow`)
15. Who comes, pale, in the place it will have, with its numbers; asleep or awake. SAME, ours.
16. A guest on its host's back, and what the host becomes ("1/4"). SAME, ours.
17. Mana left ("36 -> 35"), Maren's life after the turn, each foe's and follower's numbers after, who dies, YOU WIN and YOU DIE. SAME, ours.
18. The cards a play draws or looks at, as backs at the row's end. SAME, ours.
19. Merely picked up, a card that needs nothing named already tells all this. OTHER: the shared hand gives no key until the pointer is on a place; we work it out from the card's own ways, so nothing is lost.
20. Only pointed at in the row it tells nothing. SAME.
21. Things it may name are ringed white, the one under the pointer lime. SAME in what it means; the ring is the shared one in our colours (`ring`).
22. The water's edge glows where a drop on open water plays. OTHER, no worse: the shared ring goes round the table; where one thing alone can take the card, that thing lights instead, which says more.
23. Maren's arms lean to the card, the ink she would make is seen. SAME, ours.

### Where it is dropped
25. Open water plays a card that needs nothing named. SAME.
26. A card with one thing it must name: dropped anywhere on the water it goes to that thing. SAME for a drop. Pressed: OTHER, the thing itself must be pressed (ours took a press anywhere on the water). No worse: it is ringed and named ("Click Moon Jelly").
27. With several things to name, open water keeps it up with them ringed. SAME.
28. A card that MAY name something: its first drop on open water keeps it up, a press on the water then plays it with nothing. SAME (`any` with nothing to mark, and a way for each thing).
29. Any number of things: each drop or press marks or unmarks, the water plays it. SAME (`any`).
30. Exactly two, or one or two: the last it can take plays at once. OTHER by itself (one more press on the water), but SAME once we give the last one as a way.
31. A guest: on a follower it rides, on the water it swims by itself. SAME (a way for each).
32. A follower that carries all it can says "Full", and a drop there goes back. SAME (`shut`), and said sooner: over it, before it is let go.
33. The same by a press: ours refused it. CANNOT: the press falls through to the water and plays the card there.
34. Whole or young, both payable: two bubbles with their cost and body, a drop or press on either. SAME (two ways at two places, drawn by us). One payable: that one bubble, and anywhere on the water. SAME.
35. A source on the water or on the pool of sources. SAME (a way at each).
36. A source that a card names, on the token itself. SAME.
37. The spent pile opens as a row over the hand while a card that names one of its cards is held. SAME (its cards are places, the row is ours to draw).
38. Cards of the hand a card names: pressed to mark. SAME; and OTHER, better, they can be dropped on too.
39. Maren takes any card as ink: on her body or her arms, for a card of no colour one of three. SAME (`gives`, each place `exact`).
40. An ink of several cards: each waits in an arm, the last makes the ink; a card in an arm comes back by a press or a drag. SAME; the arms stay ours.
41. When she takes none, a drop on her says why. SAME (`shut`). Pressed: as line 33.
42. A follower swims in from where its card was let go. SAME, ours.

### A card that cannot be played
43. It is shaded: dark where it is of no use, light where Maren may still take it, not at all for a card that is only ink. SAME, by our own style on the shared hand's marks.
44. Too dear, with ink still open: it lifts, Maren takes it, and let go on the water it says why ("1 mana short, even young"). SAME (`why`).
45. The same card pressed and then the water pressed: ours says why and puts it back. CANNOT: the press does nothing.
46. Of no use at all: pressed or pulled it shakes and says why over the card. CANNOT on a desk, where only its tooltip says it. On a phone its large face says it. SAME.

### Keys
47. 1 to 9 pick her FISH (the contract's three ways to give an order). In the shared hand they pick cards. CANNOT have both; the fish keep them.
48. Tab goes to a card, Enter plays one that has a single way, else picks it up. SAME.
49. With the card up, arrows go round its places and Enter takes one. Ours has none: OTHER, better.
50. E ends the turn, M is MATH, a letter gives a picked fish its order. SAME, ours.

### The hand asked a question
51. ON TOP n / SET ASIDE n: a press on a card answers. SAME (`answer`, `ask`); the words stand over the hand and no longer at the top of the water: better, nearer the cards.
52. The spend step: press cards to mark them, press again to unmark, BACK, DONE. SAME (`answer`), BACK stays ours.
53. DONE where fewer may be picked. SAME, ours.

### A full hand
54. Cards narrow side by side and never lie over one another; the names stay to eleven; past a finger's width the row scrolls and says how many are out of sight. OTHER: the shared row (`layHand`) fans past 72 px each, which on our phone hides names and numbers from five cards up. We keep our row (`slotsOf`), handed in as `spots`: the empty places for followers told to rise hang on it too.
55. A card too narrow for its words shows its whole face over the row when pointed at, card sized. OTHER, better: the shared look is 224 by 306 and stands clear of the places the card can go.
56. A narrow card's own face: ours shows cost, picture, name, numbers. The shared one shows cost, picture, name, `marks`; we give the numbers as marks. SAME.
57. On a phone: the picture with cost, name and numbers in 56 px. The shared narrow face needs more height; we hand in our own (`draw`), and our own large face (`look`).
58. The new taller cards (166 by 206 at 934 high). SAME: the row's sizes are ours to give.

### Undo
59. UNDO takes back the card given to an arm last, before any step. SAME, ours. A play is undone by the engine. SAME.
60. END TURN with half an ink given: the cards come back and the water says what it lacked. SAME, ours.

### Touch
61. A tap picks up and shows the card large; a tap on a place plays; a tap on the large card puts it back. SAME.
62. A finger's flick from the row lifts the card, a slide along a long row scrolls it. SAME.

## harness: lines (each met by playing Pelagic on the hand; line numbers of yard-trunk's Hand.tsx, plays.ts, now.ts as merged here)
Where Pelagic goes round one meanwhile, the round-about is named, so it can be deleted when the hand has it.
harness: Hand.tsx:267 A BUG, and the first to mend: a card played keeps its marks (`settle` returns on "play" before `setMarks`, and marks are kept by uid). Play Quake with one source marked, UNDO it, or draw it again a turn later with only drags in between, and drag it once onto the water: it plays at once with the old mark (plays.ts:175 lets a card with marks go by its first drop). Wanted: a play clears the marks. Picking the card up by a press clears them, a drag does not. Nothing goes round it; client/test/cards.browser.ts faults on it for the cards of any number (Squat Lobster, Quake, Argonaut, Feel Around).
harness: Hand.tsx:624 the lifted card has one size and is always drawn: over a place it covers the numbers the play would make there. Wanted: the game says, by the place it is over, a size, how far over the pointer, or not drawn at all (DragLayer has `sizeAt` and `clear`). Round it: `heldCss` in client/hand.tsx.
harness: Hand.tsx:210 a place whose key is not in the legal list is a disabled button: a drop there plays, a press does nothing. A list that leaves out some sets of things (any number of followers) is common. Wanted: a press sends what a drop sends. Round it: such places go by `gives` (`sent` in cardsOf).
harness: Hand.tsx:552 a `shut` place takes no press: with the card up the press goes through to the open table and plays the card there. Wanted: it says its word and the card stays up. Round it: `shut` in cardsOf, `shutBy` in fight.tsx `give`.
harness: Hand.tsx:552 a card with a `why` that is up has no place at the open table: a press there does nothing, or presses what lies under. Wanted: what a drop there does (plays.ts:172: back, and why). Round it: `water-refuses` in fight.tsx.
harness: Hand.tsx:482 on a desk a press or a pull on a card that can go nowhere is silent: only its tooltip says why, after a moment. Wanted: the `why` over the card, as for one let go on the table. Round it: the pointer's press round `<Hand>` in fight.tsx, which says it for a pull too.
harness: Hand.tsx:132 on a phone a tap on a card that can go nowhere opens its tooltip as a page over the game's own `look`, which line 481 opens by the same tap; the page hides most of the table and must be closed. Wanted: the look alone (`TAP_WHOLE` on such a card where there is a look). Round it: `TAP_WHOLE` round `<Hand>` in fight.tsx.
harness: Hand.tsx:342 and :591, now.ts:64 the number keys cannot be given to the game: in Pelagic 1 to 9 pick a fish (the owner's three ways to give an order). Wanted: `keys={false}`, no badges. Round it: fightKeys takes every digit, `[data-hand-key]` is hidden.
harness: Hand.tsx:49, :203 and plays.ts:38 one `ring` for every place, and a lit place has no mark in the page: a creature wants a round ring, a card a card's corners, the open table an edge, a place the game draws itself none; and the lit one another colour. Wanted: `ring` as a function of the place and whether it is lit. Round it: the `<style>` of HandLook.
harness: Hand.tsx:551 the places lie over all of the table (z-live + 1), so a ring crosses the number at a creature's foot. Wanted: the game says the layer, or the rings lie at the table's own. Round it: the same `<style>`.
harness: Hand.tsx:541 and :110 the words count `exact` places and `gives`: while Maren may take a card for ink every card says "Click where it goes" and never "Click the water". Wanted: name the only place that is not exact. Nothing goes round it.
harness: Hand.tsx:138 a question that takes several cards cannot show which are picked. Wanted: `picked` on a card (selected, and `aria-pressed`). Round it: `draw` while she spends down to her limit.
harness: Hand.tsx:607 the question stands 40 px over the row and hides what stands at the table's foot (Pelagic's count of food). Wanted: the game may give its place, and a button beside it (BACK).
harness: Hand.tsx:512 the words of a card stay at 14 px and take the room of its picture (`textLeast={14}`): at 1728 by 934 Beaked Whale and Black Swallower have no picture at all, at 1440 by 800 half the cards have none. Wanted: the game's own least, or a picture that keeps a share of the card. Round it: `draw` in fight.tsx draws the desk's cards without it, as the page did before.
harness: Hand.tsx:408 with a look of the game's own (`look` a function) a card of no use, tapped to be read, stays read until it is tapped again: a press anywhere else no longer ends it, and the game is not told that it is only read. Wanted: the same press ends it as with the shared look. Round it: `PhoneLook` in client/hand.tsx listens for that press.
harness: Hand.tsx:526 the row is as long as its cards, not as its `spots`: an empty place kept at its end (the card a fish held over the hand would be) cannot be scrolled to, and the last card lies under it. Wanted: the length of the last spot. Round it: `room` in HandLook, client/hand.tsx.

## Round 3 (2026-12-23)
- Merged pelagic/screen bbcef63bbe, then c1ae88d0dc. HEAD af205cf567, pushed. Out: `data-refuses` rule, `room`, `[data-hand-key]`, `heldCss`, TAP_WHOLE and the press wrapper round `<Hand>`, PhoneLook's listener, the ring rules, the `[data-cant]` shades (now `HandCard.over`).
- In: `ringOf`, `heldOver`, `digits={false}`, `picked`.
- Mended on the way: a press by the edge of a foe's ring opened that foe's page; on a phone a kin's number lay over BACK.
- harness: DragLayer draw at Hand.tsx:707, a NarrowFace of 60 by 78 with two lines of name pushes its numbers out of its foot (we hide the marks).
- The dark box with a "♦" by the last card on a phone is `Backs`: the card the held play would draw. Not a fault.
- Checks at the final commit: /tmp/ck/q3 (local), workers w1/w2 cards whole at d9bfa75c50, w3 suites.

## Round 4 (2026-12-23, to 08:00)
- pelagic/onehand dde44a5fa0, pushed, not landed: level with pelagic/screen a51b4162a2; orders' b0aeb9b731 (spend step's backs on the shared hand) merged in.
- A card let go is seen once: Maren's pose cue came 140 ms before the card's move, so `drags.letGo` missed the drop. beats.tsx sends pose, blow and card on one cue; a follower's card makes no flight (it stands in the water from the pointer). Regression test: beats.test.tsx "a card played".
- A trick that wins the fight never settles, so its card is gone at the pointer and flies nowhere (as before; filmed).
- A card under the pointer rises 8 px (`RISE`, hand.tsx); a card flying home leaves its place faint.
- harness: Hand.tsx:652 (flight home seen twice), :638 (no rise under the pointer), and at :707 the held card is always a NarrowFace, so its look changes as it lands: wanted, the game's `draw` for it too.
- Films at the commit: ~/play/onehand/film/{k5-575,t5-550,b5-575,h5-0}.jpg; winning blow w1-550.jpg. Checks on workers: /tmp/ck/r4/w1.log, w2.log, w3.log.

## Point 4 of ADDENDUM-149 (2026-12-23, landed 78e8da5e9c at 10:32)
- In: LANDS_MS = 300 (beats.tsx; the shell gives a pose 500 and a card flies as long as the pose beside it), WhileHeld gives [data-drag-ghost] a layer of its own (hand.tsx), the 70 px blur of the open water is four strips (EDGE).
- Painting of one carry (thread time, trace): 61 to 163 ms before, 18 to 22 after. That is all that is measured better.
- NOT proven: the stall of 184 to 267 ms. Never seen here, on fbd4bc0d8b (filmed), 4712e29ba6 (before) or mine. Stillest stretch at the quietest: lift 55 to 60, let go 65 to 100, before and after alike. Limit: no graphics card here (commit 16 to 24 ms for reading the canvas back, drawing 10 to 15), load 10 to 33.
- harness: ui/DragLayer.tsx:48 `willChange: "transform"` on the ghost; then our rule in WhileHeld goes.
- Tools: ~/play/onehand/{stall,glow,warm,prof,gl,shot}.ts, builds in ~/play/onehand/dist/{old,new,p4b} served on 5344 (pid in /tmp/ck/http.pid; stop it at the end), ~/wt/onehand-old (tree of fbd4bc0d8b, mine, can go).
- 10:55 smooth found the likely cause of the stall: skin-cloud.ts ghostly() read a pixel back (getImageData) at every frame of a carry (a2b5d70697 takes it out). My profile of the first lift (prof.ts, 09:38) had both names in it, ghostly 32 ms and getImageData 12 ms, and I went past them.
- harness: ui/Tip.tsx `pressed()` (about :640): `const on = this.innermost(); if (on !== undefined && refuses(on.el) ...)` asks only the innermost anchor. Pressed on an underlined word of a card that can't be played, `on` is the word, which refuses nothing: the press closes what is open and says nothing. Wanted: the innermost hovered anchor that refuses. Seen since the hand's words stand at 14 and reach the card's middle (Sea Lily, Argonaut, False Bottom; hands.browser.ts "a card that can't be played said nothing").
- hands.browser.ts wants `--flat --turns 4 --form desk|phone` on a machine without a graphics card: without --flat a tap lasts long enough to be a hold and nearly every tap is a false fault.
- 12:20 THE SAND landed 1e10789e12: skin/shore.ts (paint), client/ground.tsx (Ground, Askew, Hollows, Heaps, Stone), pool.tsx ManaCup (Beads). Tools: ~/play/onehand/{sandsaves,sandshot,sanddrag,shorepic}.ts, saves and pictures in ~/play/onehand/sand/.
- harness: hand/lay.ts `HandSpot`: a `lean?: number` (degrees), put as `rotate` on the card inside (Hand.tsx [data-hand-card] > button) and 0 while it is pointed at, up, focused or flying. Ours is a style sheet over the shell's marks until then (client/ground.tsx Askew).
- NEXT: 16 px in the hand (ADDENDUM-173 no. 1). Plan: card 188x244 up to 7 side by side (left 84, right about 302), 8 at 165, words 16; tell lane letters the width and height.

## Words at 16, two prices, UNDO (2026-12-23, 12:20 to 13:55)
- Landed: 4f8baba78f (16 px), 92ab2e210f (two prices, names), 8838abdf8d (UNDO holds the longest name).
- Sizes (client/table.tsx, design px; the window's are 1.038 times that at 1728x934): card 188x234 to six, 181 at seven, 157 at eight, 146 at nine (each 3 px over the one before it), ground 264. `wordsAt`: 16, or 14 on a card under 136 wide or 200 high.
- harness: ui/card/name.ts phoneNameSteps(narrow, words, 16): one step left on a narrow face, steps.at(-2) is undefined and Card throws; no title of two lines at 16. Wanted: two lines at the least itself, never fewer than two steps. Ours until then: client/hand.tsx `Names`.
- One fight with a finger, filmed at 8838abdf8d: ~/play/onehand/finger/fight.webm, sheet.jpg (two fights, 0 faults).
- Tools new: ~/play/onehand/{faces,undonames}.ts, land.sh. 5344 is stopped, ~/wt/onehand-old is removed, 5342 stays up.
- 14:05 letters mended on a phone what my 18 px marks broke (163 of 320 faces at eight cards); check faces.browser.ts --phone too, always.
