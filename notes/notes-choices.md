# choices: every moment inside a hunt in which she picks one out of a few

ms are the page's own time from the press, filmed every 50 ms at 1728 x 934.

| moment | before | how it should go | state |
| --- | --- | --- | --- |
| A look at her deck (Whisk, Feather Star, the Fishing Float) | dark box whole in one frame at 950, `look` heard at 700, nothing leaves the deck, the card taken shows small by the hand 120 later, the other is no more | the cards come out of the pile, turn over, stand in the water before her; a press on one takes it to its place in the hand; the others go into the pile the words name, and its number rises as they land | landed 08:49. TAKE and PEEK are gone |
| Her stones' colours | dark box under the hunter's plate, there at once, gone at once; one sound at the press | one stone of each colour comes up out of the sand; the one pressed flies into its empty place over the pool; what she left sinks back | landed 09:00; right of the eating place's outline since 09:03 |
| The spent pile's cards a held card can take (Old Bones, The Bones Rise) | dark box pops as the card is lifted; the card taken flies from the pile's mark, silent | they come out of the pile, stand, go back as the card is let go; the one taken flies from where it stood and is heard | landed 09:03 |
| Words in the hand (point 15) | 232 of 335 faces at 11 px in a hand of seven | none under 14, the picture shrinks first | landed 10:2x (bdf2dbce84): 324 of 342 at 14 or more at seven, 18 at 11 (their last step is the shell's: 13 and 12 with no picture are never tried); a phone's large card 14 (was 12) |
| The spend step (over the hand's limit) | the cards that will go wear a ring and lie in the row among the others; SPEND and BACK are there in one frame | the cards that will go rise out of the row, a press on another swaps it; at DONE they fly to the spent pile from there | landed 09:40 |
| A follower that names another (Cleaner Shrimp, Sixgill, Black Swallower) | let go on the open water it went back to the hand; a Sixgill came young unasked; rings cut in and out; a swallowed kin sank like a beaten one | it swims from where it was let go to its berth and waits there pale; WHICH KIN?; the ones it may name are ringed, the ring pressed opens; it is solid at once | landed 09:53; keys, INSTANT and motion off checked 10:08 |
| MATH | its numbers cut in and out in one frame | they come in 190 ms and go in 130 | landed 09:53 |
| The look nobody is asked about after END TURN (a practised Whisk eats) | both cards laid on the spent pile; the one taken flew and was not in the hand till her next turn | they come out of the deck, stand 640 ms, the taken one goes to the hand, the other under the deck | landed 10:12 (d42f5ab738), a test in beats.test.tsx |


Closed 11:08. Played by a hurried mouse and by touch: 36 runs, about 840 steps, at any moment of a replay (the first 11 runs did not know the looks and the stones, the later 25 did); no page error, nothing left standing, no card unseen in the hand.

## The spend step at a full hand, and who stays home (from 11:20 UTC, 2026-12-23)
| moment | before | decided | after |
|---|---|---|---|
| more cards than the hand keeps | the game raised the newest by itself, DONE open | nothing is picked for her: DONE is shut until as many are raised as must go | landed 5655d0e87b |
| a card is taken | the old rule sent one home by itself, a note said whom | a card taken goes in, nobody leaves; those she started with come out of her cards and wait, none marked; a press sends one, going on takes everyone | landed 418ea63d5c |
| one is sent | (nothing seen, a line of words) | it turns round and swims off, 760 ms; the others go back into her cards, 240 ms; the note with PUT BACK stands from 300 ms | landed 418ea63d5c |
- Rule: mechanics/fall/home.ts (mayStay, advised, setHome, byHand, goneOn); FallRun.asks is there only in a run played by hand (client/engine.tsx packStep sets it). Page: client/stays.tsx, place in client/frame.ts byHerCards.
- Ten rewards by hand (4 in Act 1, 3 in Act 2, 3 in Act 3): before 10 presses, deck of 16. Now 10 presses and a deck of 20 if she sends nobody (asked 8 times); 16 presses and the same 16 if she sends whom the old rule sent.

## The sand under "Who stays home?" (13:00, landed ca12d7c3d4 and after)
Bank up 160 to 520 ms after the press, the fish on it from 260, all in place at 850. A press: the one sent swims off for 760, the sand sinks from 440, the note's own sand from 250 at a card's way end. Off: there at once.
Desk: 112 high at the foot, the map's lowest stop ends over it at 1728x934, 1440x900, 1280x720, 1024x768 in every act (map-lie.test). Phone: the map ends above it (72), at a stop it lies round LEAVE.
Presses (6c188cff62): one of the four takes a press from half its way on (470 ms after the row is there for the first, 70 more for each next); before that nothing of it does, so what lies under it is pressed. Checked at 0, 120, 300, 500 and 800 ms after the card is taken: nobody home; her cards open from 300 on (before it the page is turning).
client/test/deck.browser.ts: about 10 s for each step of a hunt on a worker at load 20, so `--stops 2` is longer than 6 minutes there; what is of the deck comes before stop 2.
