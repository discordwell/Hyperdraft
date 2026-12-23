p='$LEAD/reports/polish/critic-2.md'
t=open(p).read()
ph='(The ranking and what the six share are written last and stand here at the top once they are there.)\n'
assert t.count(ph)==1 and '## The draft' not in t
top='''## The ranking
Nearest first to a game one would pay for:
1. **The draft.** The only one that is a whole evening from door to last page: a dining car, packs of foil, landscapes in the windows that are your lands. Packs and deck are finished but for the paper under the pointer; what is open is in the match.
2. **Nine Fires.** The blow, the glass, the light through the empty window: the best single moments of the six. Open: numbers.
3. **Clankers.** The strongest hand of its own and the best first minute. Open: in the end it is played by figures of 60 to 90 px.
4. **Pokemon.** The most beautiful field, and the most waiting: their turn, and an evolution nobody sees.
5. **Minecraft.** A land one wants to be in, and half the time cannot see: night, small hand.
6. **Yu-Gi-Oh!** A long way since this morning, but the moment it is named after is empty, and the first thing it shows is a dialog box.

## The three things they share
1. **The web page is still there under the pointer and at the start.** A cream or white sheet with round corners, about 590 by 350 to 400, opens over the table in all six (C/nf-hover.png, ygo-hover.png, pk-hover.png, cl-hover2.png, mc-hover.png, dr-hover.png): the same card a second time beside the one you point at, or the same words again beside a card one can already read. Three of the six (Yu-Gi-Oh!, Pokemon, the draft) also open with a dialog box with X, dots and "Next", while Nine Fires, Clankers and Minecraft teach on the table and are better for it. It is what one meets most, and the one thing that looks alike in six games that otherwise look like nobody else. Mend, once in the frame: the card itself comes up large out of the hand; the sheet's ground, corners and letters come from the game; explained words only where the card uses one.
2. **The time is spent on reading and saved on what happens.** A card of theirs stands still for 2 to 3 seconds over the place where it is about to do something, and then the consequence is overtaken by the next step: two soldiers gone in 150 ms and the next attack already drawn; Gardevoir comes while Research is held up; an exiled creature tears under "Your turn". Hearthstone and Arena do it the other way round. Mend: held up at the edge, on their side, 1.2 s, shorter the second time the same card or Ability is seen; and the next step waits until what fell is down. For the first step of a new turn the frame can do this since midday (`leaves(step)`, told in asks.md); between two steps of the same turn it is missing.
3. **Numbers say the wrong thing or stand on each other.** The loss is a running sum of the turn in Nine Fires, Clankers and the draft: a blow of 5 says "-6", one of 4 says "-13". In Clankers it is meant so (the code says "all of them together"), but one cannot see that it is meant. And losses, forecasts and life lie on one another (Nine Fires 2, Yu-Gi-Oh! 3 and 5, the draft 4). Mend: a blow shows its own number, for as long as it is alone there; the forecast goes when the blow comes.

Smaller, and also shared: "Your turn" is hung over the creatures whose turn it is (Nine Fires, Yu-Gi-Oh!, Pokemon; in the draft it stands on the seam and is right). The last page's empty tick box after "last match" means "lost".

## The order in which I would mend
1. The sheet under the pointer (frame, all six), and the three dialog boxes at the start as a lesson on the table.
2. The draft 1 (the dead whole again) and Pokemon 1 (the evolution): small, and each is the best moment of its game.
3. Yu-Gi-Oh! 1 and 2: fill the wait; the trap itself strikes.
4. The running sum in three games; Nine Fires 2.
5. Minecraft 1 (eyes and a rim of light), then its hand.
6. How long their cards stand and where; the step that waits for the fallen.
7. Clankers 1 and 2, Pokemon 3.

## A second match, after a loss?
- The draft: yes, and rather a second draft; the deck is one's own fault.
- Nine Fires: yes, at once; one saw it coming.
- Clankers: the surest yes; one knows what to shoot first next time.
- Pokemon: yes; the empty Bench says why.
- Minecraft: yes, for the land; the first two turns of digging cost a little.
- Yu-Gi-Oh!: only if one knows the real game.

## What I could not see
No win (I lost all six on Hard, and the filmed matches that ended were lost too), no phone, no smoothness (no graphics card here), nothing heard, no fast pace, no reduced motion, no guest and no "My AI plays". The long film of the draft did not reach its end: my filming script set and took back a block in a circle, which is not the game's fault.

'''
t=t.replace(ph,top)
old="(C/pk-a.png, seen once).\n"
assert t.count(old)==1
t=t.replace(old,"(C/pk-a.png, seen once). Under the pointer a white sheet with the same Arven a second time covers your whole Active Pokémon (C/pk-hover.png; shared).\n")
t=t.rstrip('\n')+'''

## The draft
Seen: the door, two filmed matches (14 moves; 90 moves, not to the end), and by hand three packs, the deck and a match against Ada on Hard, lost on turn 9. Opening, taking and passing, and the deck page are the best pages of the six: the pack is torn, your colours fill the windows of the car, the neighbour nods, the curve is made of the real cards (C/dr-after1.png, C/dr-deck.png). Lands that are blinds with a landscape behind them are the best idea in the house. What follows is, but for 3, about the match.
1. **Who dies in a fight is whole again and walks home before it tears.** Your Pridemate blocks with Solemn Simulacrum before it: at 164 ms the Simulacrum is already half torn, at 814 comes the blow of 6; at 1097 it stands there without a scratch, at 1297 it is back in its row, both rows have moved together, and the sound of tearing is heard; only from 1664 on does it tear, 850 ms after the blow, while the bar already speaks of its ability (C/dr-c66.jpg). The same with Hangarback Walker and your Conclave Mentor: blow at 824, home and whole at 1190, torn at 1857 (C/dr-fightcombat.jpg). In every fight in which something dies, and it undoes the good idea of the half torn card. In Arena and Hearthstone it falls where it was hit. Mend: the tear stays as it is and goes on to the end under the blow, in the lane; the rows close up afterwards. (With Valorous Stance and with Indrik's fight it is right: C/dr-stance.jpg, 3892; C/dr-duel.jpg, 2922.)
2. **Their card stands for 2 to 3 seconds over your creatures.** Valorous Stance: read from 326 to 3242 ms, exactly on your Elvish Visionary, its 1/1 and your name (C/dr-stance.jpg); every creature of Ada's 2.5 s. Her turn 8 took 19 s, the one before about 10. The first time one reads it, the third time one waits. Mend: held up over HER side or in the empty strip at the left edge (there are 200 px of bare cloth), 1.2 s, and less for a card one has seen in this match; one can stop it with the pointer.
3. **Paper on the most beautiful pages.** After "Open the packs" a dialog box first ("Take two, pass the rest", X, dots, Next; C/dr-pack.png). Then in the pack, 14 large cards one can read, and under the pointer a cream sheet with the same words again that covers the next card and half of the one after it (C/dr-hover.png; C/dr-pass.jpg, 43 ms): 45 cards are chosen by comparing neighbours, and it hides the neighbour. "Keep this hand" is the same box, over your own windows (C/dr-m1.png). Mend: in the pack the card grows a little and there is no sheet, only a slip for a word that needs explaining, below the card; the lesson is a line on the table; the hand is kept with a button at its side.
4. **The last blows are counted wrong and go on for a dead man.** "-1", then "-6" for Keiga's 5, then "-8" for a Ninja's 2 (C/dr-c122.jpg, 616 to 1816; C/dr-hit.jpg; C/dr-c75.jpg), each on top of the forecast tag and the die. In the last attack you are at 0 after the third of eight, at about 2 s, and five more come one after the other until 5.7 s, down to -14, by cards of 125 px on an empty cloth (C/dr-last.jpg). Mend: each blow its own number, the tag goes when the first one comes; and once it is enough, the rest come together, as one.
5. **The mana covers the name.** In the hand the balls of the cost lie on the upper left of the card, over the first letters of its printed name: "Eternal Witness", "Steel Leaf Champion", "Affectionate Indrik" are half covered, and the printed cost is on the right of the same line (C/dr-m1.png, C/dr-t3.png). Always there. Mend: the balls stand above the card's edge, clear of the name.

Small: in the early turns two creatures of 220 px lie in the middle of a cloth of 1650 (C/dr-t3.png); they could be a third larger while there are few. Journey to Nowhere: your Hawk tears while "Your turn" is called and the light changes (F/23-125910/film-draft-desk-a/013.jpg, 1834 to 2234). A creature that steps out for a blow at you passes under your own small ones at the side (C/dr-c122.jpg, 1166). Ada's hand hangs over her last window (C/dr-m1.png).
The first critic's three: the table that jumps and fighters that shrink **better** (who fights is the largest, nobody jumps; what is left is that both rows close up before the dead are down: 1); one creature four times **better** (there once, and it goes from there to its place; still 2.5 s: 2); signs instead of something happening **better** (skull, arrow and star are gone, the torn card, the lamp that jumps and the shutter are splendid), but "dead, then alive, then torn" is **still there** in fights (1).
**A second match?** Yes, and more likely a second draft: the last page shuts your seven blinds, puts out your lamp and lays "Back to the table" under your finger (C/dr-lost.png), and one already knows which card one should not have passed.
'''
open(p,'w').write(t)
a='$LEAD/reports/polish/asks.md'
s=open(a).read()
open(a,'a').write(('' if s.endswith('\n') else '\n')+'Critic, second sitting | nothing built; $LEAD/reports/polish/critic-2.md | six games ranked, up to five points each, and what they share: the cream sheet under the pointer, the time their cards stand, running sums | for whoever has the frame: the first of the shared three is one mend for all six\n')
