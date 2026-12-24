# offer: notes (2026-12-23 14:59 UTC begun)

## 1. A card offered
As it was: "Take Snipe Eel. It joins the gang's deck.", "Buy Krill: 50 catch. It joins the gang's deck.": all of it seen on the page already, and Shoal, Rise, fry, Stung not said. A stranger points at the card, not at a word of 16 px.
Decision: the tooltip of a card that is read is its name and what the words that are its own mean (client/meant.ts, ownWords): at most five lines of about 41 letters, the rarest words first where there is no room for all; no such word, no tooltip by mouse. The hand keeps its own (meant).
Now on: reward, shop (buy and remove), Unknown, practise (both of the pair), who stays home, the gang, the piles, a look at the top cards. A price in the shop is never covered. On a phone a hold opens the same over the way to the wiki.
Also: Stung's words read "then 1 falls by 1" for Stung 1; now "It takes N as its side's turn starts, then 1 less each turn."
Seen by mouse at 1728x934 on each page, by finger at 844x390 on the reward.

## 2. The catch's "+10" (decided, not built; the lead put five others before it at 15:30)
As it was: "+0" in 16 px at half light under the net; nothing says what of. "untouched" is lost for good at the first health lost; "together" is Bosun and Whisk both on the floor as she wins; "crowd" three followers.
Decision: under the net a row for each deed with what earns it drawn before its "+10": Whisk and Bosun, small, each lit while on the floor; the curl of her health. By the orders as they stand (a strike that reaches her) the curl's +10 is in the colour of loss before END TURN; when it is lost, a fish and "+10" sinks out of her plate and the row is gone; when both stand, a fish swims from the newcomer to the net.

## 3. The ink (the lead's "nothing is chosen for me", and the brief's 3 and 4)
As it was: a card of no colour let go on Maren was Glow without a word; which colour a card is was known only from its frame; with an ink of two her second arm held nothing and did nothing, and after the first card the page was as still as before it.
Decision: a card of no colour let go on her stands in her arm with the three gems over it, all three breathing, and the board shows what each would do as it is pointed at; the ink is made as one is pressed, not before (client/play.ts `inkOf` is null while a card or a colour is missing). Let go on a gem it is that colour at once, as before. With two wanted, the picked gem stays lit, the others stay pale and can still be pressed.
What a card would bring: while her ink is pointed at, or half filled, each card in the hand that could go in wears a bead of its colour on its upper edge (three on one that may be any).
What waits looks as if it waits: the arm with the empty place dips and lifts and its place lights, till the card is there.
END TURN with a colour open says so on its button as an unfinished ink does.
Seen by mouse at 1728x934 (one wanted, two wanted), by finger at 844x390 (two wanted).

## 4. A ghost with no place (the lead's 2)
As it was: on a full floor of larger ones the ghost was a breath of a shape on the sand before the ink was given, was made behind Maren, and was taken off the page in the middle of its sinking.
Decision: while the card is over the ink it lies at her side in ink, tipped, its eye crossed; given, the cloud draws together right there, it is whole for a moment, gets its cross and sinks (scene.ts, skin-pale.ts `doomed`).

## 5. A card carried as a young one (the lead's 3)
Its words, its grown numbers and their price are grey on the card while it would come as the 1/1 (hand.tsx `WhileHeld`); "Young 3" and the small price stay. In the water its tooltip says that no words of its card count until it has eaten.

## The order of the rest (lead, 16:35 UTC)
New fish to the food without a word (t9, y2), room round marked words (p5, l6); then: 1 who goes on a full floor is the player's (rules.md 4), then the deeds; 2 where food comes from under MATH; 3 a strike's real power on the striker; 4 the source that goes at the pass; 5 how the shark eats, pointed at; 6 MATH's face; then orders that stay.
- my camera closes itself after 90 s without a command, and each look ends with here.sh stop (lead, 16:50)

### After the ghost and "who goes" (lead, 17:00): the ink again, before points 2 to 6
(a) END TURN with a half filled ink: the press ends the turn and the card in her arm goes home to the hand in the same breath. (b) as an ink is made it is seen what the next one wants: one arm more goes up and stays up with its empty place. (c) pointing at her with nothing in the hand: is it seen there too that a card of no colour may be any of the three? Last of all (M6, M8): a white pearl in the pool pays any colour; the same pearl on a card means any one mana.

### X7x (lead, 18:10): a follower that joined this turn, dragged down to the hand, stays and says nothing: it says why while it is held there, as the other three do. Typecheck only with ~/coordinator/tc.sh <worktree> --game pelagic, once before a landing; while working GOMAXPROCS=2 and one project.

## 6. Who goes on a full floor (landed 7d63c4a7aa, 18:33)
As it was: a stranger's Wreckfish was pushed out as it was about to be a 6/6: "the game chooses WHICH".
Decision: the card let go on one of hers takes that one's place (`play:N>in=fM`); on the water the smallest goes as before. While it is over one, that one lies at her side with its cross and the newcomer stands in its place; thin dashed rings round the others. Not where the card names somebody or goes aboard one. No place on the menu, so the bot plays as it did.
Seen by mouse at 1728x934 and by finger at 844x390.

## 7. The ink again (landed 7d63c4a7aa)
(a) END TURN goes through, and the card swims from her arm to its place in the hand as the hunt begins (240 ms). Before, the press only gave the card back: it was made so on 22 December because two cards in her arms went without a word. What the ink still wants is now seen before the press (the arm that waits), so the loss of an ink is no surprise; nobody has played the new form yet.
(b) As an ink is made, one arm more goes up, its empty place lit for 1.3 s; then it stays half up, asleep (the closed eye), to her next turn.
(c) Pointing at her body said nothing of ink; now all of her does, and the cards wear their beads, three on one of no colour.

## 8. Deeds (landed 7d63c4a7aa)
Each deed is a small plate under the net: what earns it, and +10. What is not so is its pale shape. Green: so as this turn leaves it. Pink and tipped: so now, and this turn loses it. Lost for good: "+10" sinks out of her plate and its plate is gone (its room stays, so the snail and the seahorse stay where they are pressed). On a phone the pictures stand beside one sum.

## 9. Marked words (p5, l6), a new one led to the hand (X7x) (landed 7d63c4a7aa)
6 px over and under a marked word and 5 beside it belong to it while its card is pointed at (client/letters.ts); not in the hand, whose cards have their own tooltip.
X7x: over the seabed on the way down she was refused already, and the second reason was never begun (live.ts).

## 10. The food's sum (E2, J2), 18:35 to 18:52
Under MATH the heap says each part: a picture and its number, two abreast over the heap (one on a phone, clear of her life), what is taken in pink. client/board/heap.ts reads it from what the engine tells of its own run: a body that sank is the picture of what it left, a keepsake its own, an eater what it takes. A rest without a picture where a feast is eaten by all and gone once. Decided against writing it into the count's own tag (the eaters' plates lie on it) and against the sand under it (the hand's place).

## 11. The order given is the order done (stranger1.md 1), 18:52 to 19:08, landed 67b22590fb
inPlace (types.ts) writes orders by follower, but those that eat, those that strike, and those that guard one strike stay in the order they were told; round.ts reads the orders so. Before: the order they joined. The bot writes by follower and joined, so nothing of its play moves. The lead's wish after it: from the top they stand as they strike; whoever stands stays, the next goes at least 44 lower (stand.ts attackers), a crowd in ranks reads from the top left. NOT done: moving one up or down among them to change its turn. It is let go, and goes back to its place; called back to the rest and sent again it is last. It wants a key of its own for every place (engine, gestures, the page's contract), about an hour; a wish for later if the next stranger tries it.

## 12. The turns (stranger1.md 2), 19:08 to 19:24
One bead a turn up to the frenzy, full behind us, this turn's white, then the three fins, lit once it is there with what it has grown since (+1, +2, from Act 3 +2, +4). An open eye stands at the turn a sleeper wakes by itself. Dashed beads where its own rule may bring the frenzy sooner. A boss whose turned hunt has no frenzy has no row then.

## 13. Four to six that strike (the lead, 19:27), a card held, two strikes that differ
- Decided: a crowd is read as a page is. Two ranks, three above and the rest below, from the top left in the order sent; all past the ink's places and before the hunter; every number under its body. Their currents begin where the rank ends, so none runs over a neighbour. Three above is kept while they fit, so who stands already does not move when the next one comes. Where many are held by kin of their own the ranks part elsewhere (2 and 4, 4 and 2) and then all are drawn smaller, down to 0.6.
- `client/board/stand.ts`: `ranks`, `Stand` (place, size, its kin's place, where the open water begins), `roomIn`. The old "beside" plates of a crowd are gone. Regression test: "stands four to six that strike past the ink's places ...", every size of both forms, up to six kin at them on a desk and three on a phone.
- Not solved: six that are all held, on a phone. There is no room for twelve numbers in two ranks; the row begins over the ink's last place then.
- A held play: the others wear the price and the light they will have after it (Nip held: Scraps goes from 0 to 1).
- MATH writes "11 first + 7" where the Bill Chip makes the first of two the harder; two alike stay "7 x2".

## 14. The ink that waits, and the guard the light sets free (21:09, 2850f7a692)
- Ink: a sign with the cloud and has/takes at her arms whenever the ink takes more than one (faint where the hand holds too few). The empty arm goes down to the hand, curls twice and goes back, every 2.5 s. The deed of the first card is drawn faint, and solid from below as far as the ink is full: it reads as a gauge. A press while it waits calls the cards (they rise one after another with their drops; MOTION off: each lights up in its place).
- Guard: the draft was right (`redraft` lets go of an order on a strike that is not shown). The board drew the plan as it was before the card, and after it the guard fell asleep at home as any other. Now `Fish.freed` takes the order of the turn after the key, only for one who guards a strike that goes, and never where the card is held over one of hers (a fish must not swim from under the card). The scene keeps who is awake until he is told something or the turn ends.
- Tests: the count at both sizes (fight.test), the press on Maren (ink.browser), the guard held, taken back and given (water.test).
- The camera: `wait 100` after a `roll` before a `load`, or the load waits for ever.

## 15. Tired (21:28, a67abc6e2e)
- One pose for both sides (`tired` in scene.ts, `TIRED` in stand.ts, `heavy` in skin-paint.ts for the lids). Dim is `limp`: tired and tensed for nothing, so one that will strike keeps its light. Gone with the quarter turn: its taller rows, two ranks for two, numbers at the side.
- One waiting has its eyes shut and a bubble; one tired has half lids and hangs lower. Seen side by side on desk and phone they are two things.
- Her own tired follower said nothing of it when pointed at; it does now, and says "can only guard" where it still may.

## 16. Whale Ribs (21:35, 58c8368b5c)
- The words were wrong, not only unclear: no `rested` in its data, and told.test has it give 1 mana as it is laid. The check in cards.test ("a source says that it gives from next turn on...") fails for the old words.
- In a hand of eight Octopus Garden's words leave no room for its picture; on a phone the picked card shows both.

## 17. Orders that stay (how it is, for whoever is asked; no rule changed)
- A new turn carries every order on whose follower still stands and may still act; it lets go of each whose follower would die of it, one after another until none does (`safely`, client/engine.tsx), unless the turn as it stands wins. The game gives no order of its own.
- What surprised a player: one let go swam home and fell asleep there, as if it could do nothing. It is awake at home now (scene.ts `set`), as a guard whose strike a card takes away is.

## 18. Small things after link 57 (from 21:40)
- Her arms: three cards apart. What hid the next place was its own beckoning: it came down and to the right, under the card beside it and behind the count. It goes up over the others now. A card in her arm has no price and no numbers: nothing of them counts there, and "2" and "3/4" stood side by side.
- A price of a number and colours: a small + before the colours' marks. After the number it was wrong on a phone: "5+ 7/6".
- MATH's face: the strike's sign and 1+4 (spoken "Math"). Her pearl of any colour has a ring of all three. A source that leaves with a card sent home is seen to go. What a strike has beyond its follower's power stands on its plate (+6) with MATH off too.
- Whatever says that a hunter eats rings the food when pointed at (CSS in water.tsx `EATS_HERE`: knows it by the mark of eating in the sign, so it needs nothing of signs' code).

## 19. The lead's order of 22:1x: the boxes of a hunt (ADDENDUM-215: one or two plain sentences, never read twice, every word explained in its turn)
1. A strike with Through says so of itself, with its own sum (guard's toughness and 1 off; the rest reaches her): with its guard, else with the one held or the best at home. The same for her own strikes with Through and for the word under a card.
2. A follower with orders: what will happen, in its order, by name, two sentences; the card's own words not first.
3. Every box of a hunt (not the hunters' own rule, not Dazzle: signs has those): a check prints those over two sentences or 25 words for the saves in ~/play/ends; shorten or say why not. Pictures: ~/play/stranger2/s088, s089, s091. Land in pieces, after the arms and the plus.
- The check: client/test/boxes.test.tsx (every `data-tip` of the drawn page over all hunts, orders given; `BOXES=<folder>` prints the list for saves; on w1 the saves lie in ~/ends-offer). First list 22:21: followers 3 to 5 sentences, kin 3 to 6, the hunter's strikes read out as "(light; Through)", its life with its growth (signs takes that away), Ink 32 words, Math 27.
- Form decided: ORDER of what happens. Follower with orders: "Strikes Thread for 2 and takes 1 back. Then its Sting takes 2, and it sinks." Kin: "It blocks Rockfish, takes 2 and lives, then strikes you for 2." + one more sentence at most. Strike: title "Strike 4"; "It goes through Bosun: his toughness, 3, and 1 more come off, and 0 reaches you." Card's own words only for one that waits.

## 20. YOU WIN's price and END TURN's order (00:48, landed 01:10, 28a7b89adf)
- YOU WIN shows Maren's arm and what the turn still costs, nothing where it is free. END TURN's box has the order of a turn. Mistake: the board line was written before the push had gone through; since then the push gates the line.

## 21. The map from every page (ADDENDUM-231, 01:35, 6b4ca820d2), and the corner (ADDENDUM-234/236)
- First at the foot of Maren's line with keys of my own; since the shell has the corner (738f0ce38e) it is `views.corner` = `RunCorner` (client/corner.tsx): the shell's DeckButton, MapButton and SettingsButton in our drawing, and our seahorse for RULES (it opens RULES at the word it stirs for, which the shell's RulesButton cannot). `views.full` gives both drawers the whole page. Our own D and M, our own cross and the CSS over the shell's drawer are gone.
- The open sign is a cross. The map opened over THE GANG takes its place (the shell has one drawer), so the same press then leads to the page and not back to THE GANG.
- Places: `cornerRoom` in client/frame.ts, one for every page. The hunter lies lower for it by `low` (client/board/measure.ts), a boss more; those that strike at the front are lowered with him, the first most.
- Cards that may stay home come out of the sign at the top right now, for that is where her cards are.
- Tests: client/test/corner.test.tsx (each kind of page, desk and phone), client/test/corner.browser.ts (the same by hand in a browser, and the browser's word on a name found twice).
- The map is whole on a phone too: `MapDrawer` (client/map-over.tsx) draws it smaller, by the page's height over the map's.
- `tallOf(hunter)` (client/board/size.ts) says how tall the board must take him: a hunter, a boss, or one who holds his head up (`UPRIGHT`: the Bull Sea Lion, whose face was under the signs on a phone). On a phone the back or the fin of the highest boss still goes under them.
- Left: a boss's own rule told whole; lists that a player reads line by line; six all held on a phone.
- 04:06, 179fe02e99: the last sign touched the page's side, for `cornerAt` left the room at the wrong end; corner.test holds both ends now. deck.browser.ts by hand after it: one stop, no faults (two stops had not ended in 400 s on the full worker).
