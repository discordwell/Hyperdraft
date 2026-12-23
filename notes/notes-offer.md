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
