# Nineteen more hunts

Today each act has three plain hunts and two or three hard ones, and a run meets each about twice. These are nineteen more, each to be met once: four plain and two hard in Act 1, the same in Act 2, four plain and three hard in Act 3. Each stands beside the hunts there are and replaces none.

Each asks for something that would be wrong in an ordinary hunt. Twelve do it by one rule of their own, said in twelve words or fewer; seven by their kin and their turns alone, and need nothing new of the engine. (Four of the seven carry a sentence all the same, because it tells the turns to come.) Everything a hunt will do is told before END TURN by the forecast, which needs no change for any of them, since it plays the end of the turn.

**How to read the numbers.** They are Hard's, in the words of `content/foes.ts`. Where turn 1 is `grow(1)`, every later strike lands 1 stronger than it is printed; the examples give what lands. Turns are parted by a stroke. Regular takes its usual 15 in a hundred off the health and 1 off each strike.

| Act | Hunt | On the plate | Its rule | What it asks | Word |
|---|---|---|---|---|---|
| 1, plain | I Counted Six | Barracudinas | It strikes once for every 4 health left, or part of 4. | strike before you guard, and in fours | A |
| 1, plain | It Eats Anything | Tiger Shark | When it has eaten 9 food, it swims away and you win. | whose food is it | B |
| 1, plain | From Above | Gannets | A gannet dives in every turn. | guard with whoever can bite | none |
| 1, plain | From Underneath | Snake Mackerel | Every other turn it dives, and nothing strikes you. | everyone out, then everyone in | none |
| 1, hard | Mind the Tail | Thresher | When its tail is up, your strikers stay tapped next turn. | everyone home while the tail is up, everyone out while it is not | F |
| 1, hard | The Closing Ring | Humpback | Each turn its ring takes one of your places, down to three. | grow few, cast few | E |
| 2, plain | Don't Wake It | Hooded Seal | Asleep, it puts on 18 health a turn until something wakes it. | wake it now, or grow one turn more | C, A |
| 2, first | A Little Lamp | Dragonfish | Each cloud you ink lights a lamp that strikes you next turn. | what a cloud is worth to you | U |
| 2, plain | A Sea Serpent | Oarfish | Each hit on it takes 4 health at most. | many strikes, not big ones | C |
| 2, plain | Round Holes | Cookiecutters | The small ones bite your biggest, and the holes never close. | who is worth a guard | H |
| 2, first | Teeth That Don't Fit | Daggertooth | However many strike it, each takes that much damage. | how many to send | K |
| 2, hard | The Long Arms | The Long Arms | It takes 20 damage a turn at most, then jets away. | just enough, and the rest on guard | L |
| 2, first | Cold Squid | Cold Squid | It eats its own dead, and strikes once more for each. | whom to let live | I |
| 2, plain | One Long Run | Blackfish | Each turn it tires. On turn 5 it runs again. | guard, strike, guard, strike | none |
| 2, hard | Fangtooth | Fangtooth | Its strikes are 1 stronger for each of your followers. | how many you can afford to have there | T |
| 2, hard | A Red Light | Stoplight Loosejaw | While two Lightfish shine, nothing you do can find it. | put the lights out before anything else | S |
| 2, hard | How Much Bigger? | Swallower | It swallows your biggest. Once it holds 15 toughness, you win. | who is your biggest when it opens its mouth | B |
| 2, hard | Somebody's Inside | Pram Bug | Each turn it makes your smallest its Pram, until it has two. | who is your smallest as the turn ends | D |
| 3, plain | They Can Smell It | Rattails | Its strikes are 1 stronger for each food in the fall. | eat to guard yourself | G |
| 3, plain | Something in the Mud | Deep-Sea Lizardfish | Your strikers cannot find it, but each guard that its strike reaches hits it back. | attack by guarding | C |
| 3, plain | They're Not Waving | Hairy Crab | Each Waver that stands takes 2 off every hit on it. | the kin first, before one blow at the crab | M |
| 3, plain | It's Carrying Something | Carrier Crab | It holds its Sponge out before your biggest striker, whoever that is. | whom to spend on it, and be ready for the turn it has none | J |
| 3, hard | Eleven Arms | Brisinga | It strikes once more for each of yours that strikes. | send only who is worth an arm | A |
| 3, hard | One Breath | Goosebeak | A guard that lives through its first strike costs it a breath. | last seven turns | B |
| 3, hard | Four Ribbons | Phantom Jelly | Each turn one more arm comes down, unless you ink. | which body for which arm | none |

## What the rules need, in the order to build it

0. **The shape, once.** A hunter's own rule stands as data beside its `turns` in `content/foes.ts`, with its sentence. One place in `mechanics/fall/` reads it, at the moments a rule can speak: its turn is drawn and the hunt's turn begins (`drawHunt`, `huntBegins`), it is hit (`foeTakes`), a guard has met its strike (`meets`), it has eaten (`eats`), her turn starts (`turn.ts`). `foesCheck`, the words, the view, `wiki/foes.ts` and `value.ts` (which reads only the printed turns, so the players' search misjudges a rule it is not told) learn each word as it comes. In the same step, for content: a quiet turn for a hunter, with a plain word of its own (Wait says "so it can block in your next turn", which is not true of a hunter); several kin on one turn; kin that Grow; names for five strikes and more.
1. **Act 1.** Word A, a count picks which form of its turn stands: the Barracudinas, by health left. Word B, it goes away and the hunt is won: the Tiger Shark, by food eaten. Word F, a stun for those that struck: the Thresher. Word E, places on her floor that change by turn: the Humpback.
2. **Act 2.** Word C, what a hit does to it: the Oarfish (a cap) and the Hooded Seal (it wakes, and A picks the form). B again after a swallow: the Swallower, by toughness held. Word D, one of hers joins its side: the Pram Bug.
3. **Act 3.** A again, by her strikers: the Brisinga, which needs the shown strikes to read her orders. B again, by the turn: the Goosebeak. C the other way round: the Lizardfish. Word G, strikes made stronger by a count: the Rattails, put on as growth and taken off again.

Since then, H and I: what a kin's strike does that nobody met (the Cookiecutters), and a hunter that eats its own dead and strikes the more (the Cold Squid; until 23 December its Squids ate before hers did). And J: a kin that comes back once it is gone (the Carrier Crab). K, L, S and T are Act 2's of 23 December: a cut for whoever strikes it (the Daggertooth), only so much a turn (the Long Arms), kin that hide it (the Loosejaw), and strikes made stronger by how many of hers there are (the Fangtooth). M, N and O: kin that take from every hit (the Hairy Crab), health back for what it sinks (The One That Hasn't Eaten), and a shell that shuts on the turn after a hit (the Giant Isopod). P, Q and R: a body that only the strong reach, higher each turn (Long Legs), guards that stay tapped (the Frozen Squid), and strikers at half their power until they eat (the Hagfish Knot). U: what she inks with strikes back a turn later (the Dragonfish).

Free of the engine: Gannets, Snake Mackerel, Blackfish, Hairy Crab, Phantom Jelly. The two that have a quiet turn wait for step 0.

Five of the nineteen have a page in `bible/story.ts` already, under a plainer title and with lines that fit: `a1-barracudinas`, `a1-mackerel`, `a2-swallower` (a plain fight there, a hard one here), `a3-rattails`, `a3-wavers`. The title changes, the lines stay. The other fourteen need a page.

## Act 1, the Blue

**As built** (2026-12-22, `content/foes.ts`, which is what holds). Every hunt of the act now strikes hardest on turns 4 and 5 and frenzies on turn 8, a hard one on turn 9, so the turns below were written again after they were played; "in the tries" is of the designers' first numbers. What changed beside the numbers: the Barracudinas and the Mackerel do nothing at all on turn 1; the Tiger wants 9 food, not 7, since a full floor fed it off for nothing, and never strikes three times, since each food makes every one of its strikes stronger; the Mackerel dives on turns 1, 3, 5 and 7, so that its sentence is true from the first turn, and comes up with two strikes and then with four.

**Mended the same day, after a player who had not seen the design played all eight by hand.** The Gannets had stopped coming after turn 5 and left a plain fish: now one dives in every turn, and the plate says so. The Thresher's tail hit for 2 or 3 and never kept anybody of any size at home: now it stuns whoever struck, big or small, and its worst strikes come in the turn after. The Mackerel has 30 health, so that its second volley comes. The Humpback strikes heavy, as often as its ring leaves her places. Of the hunts there were before, the Lancetfish was the dullest and has a rule now (at the end of this act), and the Blue Shark says that it eats.

### I Counted Six (`a1-barracudinas`, plain)

**Barracudinas**, health 24, family teeth. **It strikes once for every 4 health left, or part of 4.**

Barracudinas are needle-thin silver fish that hover upright in the dark water and turn head up or head down in a moment. The men in the bathyscaphe Trieste called them silvery javelins, shooting up and down and glowing a brilliant yellow.

- **Kin.** None.
- **Turns.** rest / light(1) / light(1) / light(2) / light(3) / light(3), each of them struck once for every 4 health left or part of 4, so six times at 24. The turn before its strikes get stronger, the plate says so. (Nothing grows on turn 1: these are the numbers that land.)
- **Frenzy.** From turn 7: light(3), as many times again; grows 1.
- **What it asks.** She strikes before she guards, and strikes in fours, because what she takes off now is a strike that never comes. Turn 4: it has 23 health and shows six strikes of 2. Nip for 2 and four strikers for 7 bring it to 14, so four strikes are left, two ghosts stop two of them and 4 reaches her. The same floor all on guard loses nothing, and leaves six strikes, of 3 each, for turn 5.
- **Who shines.** Lifts Nip, the 1 damage of Heat ink, Shoal and Sting, which all take fish away before the strikes come. Hard for walls and for whoever waits: ghosts stop the 1s and the 2s, not the 3s.
- **What is seen.** Six thin silver fish, and six strikes on the board. With every 4 health lost one fish rolls belly up and sinks out of the picture, and one strike goes with it; its health bar is notched in fours.
- **Figure.** Six needle-thin silver fish, heads up, in a loose fan, each with one pale yellow line of light down its side. The six are six parts, so that one to six can be shown; one alone must still read as this hunter. idle: they hang and tip a little, never together. strike: those still there dart out straight as javelins, one after another. hit: the nearest rolls belly up and sinks. No other hunter is made of upright lines.
- **Engine.** Word A, a count picks which form of its turn stands: here how often each written strike is made, by the health it has left. Picked as its turn is drawn, and again as the hunt's turn begins, because her strikes have lowered it by then. Strikes need names past the fourth (COUNT in content/foes.ts). On Regular it has 20 health, so five fish.
- **In the tries.** Cost 8.9, 7.9 turns.

### It Eats Anything (`a1-tiger`, plain)

**Tiger Shark**, health 34, family teeth. **When it has eaten 9 food, it swims away and you win.**

Tiger sharks have been opened and found to hold number plates, pieces of tyre, and once a chicken coop with the feathers still in it. What a tiger shark cannot digest it throws up again.

- **Kin.** None. The fall opens on 3 food.
- **Turns.** grow(1) / eat(2), light(3) / eat(2), heavy(5) / eat(2), light(3), light(2) / eat(2), heavy(6) / eat(2), light(4), light(2)
- **Frenzy.** From turn 7: eat(2), light(3), heavy(6); grows 1.
- **What it asks.** She chooses whose the food is: feed it and it is gone sooner but strikes harder, or starve it and fight. As with any hunter, each food it eats makes its later strikes 1 stronger. Fed: turn 2 it eats 2 and its 4 lands; turn 3 it eats 1 and its 8 stops at Bosun, who sinks and leaves 3 food; turn 4 it eats 2 and strikes for 7 and 6; on turn 5 it has had 5, so 2 food left lying sends it off before its 12 lands, hardly scratched. Starved, the starter takes seven turns to sink it. It needs a floor that can spare food, so it stands from stop 4 on.
- **Who shines.** Lifts Bones, whose dead feed it, and Scraps and Wreckfish; lifts Gulp and Vent the other way, by clearing the fall. Hard for a thin fast deck with neither the food nor the strikes for 34 health.
- **What is seen.** It circles over the heap with its mouth open, and its belly fills in nine steps: a tyre, a number plate and a boot push out its skin. At nine it rolls over, coughs up the tyre and swims off upward, its strike never made.
- **Figure.** A blunt square head, a thick grey body with dark stripes down the side, a slow swinging tail. idle: circles, jaw a little open. coil: nose down to the food. strike: the whole head comes forward, mouth wide. The belly is a part of its own that swells in nine steps, and from the fifth a round tyre and a square number plate show through the skin, so that the count is read from the outline. Leaving: rolls once, lets the tyre go, swims up and out.
- **Engine.** Word B, the hunter goes away and the hunt is won: asked after each of its Eats, before the strikes of the same turn. What it has eaten is counted and shown, 5 of 9.
- **In the tries.** Cost 6.6, 7.0 turns.

### From Above (`a1-gannets`, plain)

**Gannets**, health 22, family teeth. **A gannet dives in every turn.**

Gannets drop into the sea from as high as a ten-storey house, at up to a hundred kilometres an hour, and swim down after the fish. They have air bags under the skin of the face and chest for the blow, and no nostrils on the outside.

- **Kin.** One Gannet on turn 2 and on every turn after it, while fewer than six are there. New kind, Gannet: 3/1, family teeth, its round is strike, strike. (As built it blocks as any kin does: a bird in the way of a striker meets it, and its own strike never comes.)
- **Turns.** grow(1) / light(1) / light(2) / light(3) / light(3), light(2) / light(3), light(2) / light(4), light(2)
- **Frenzy.** From turn 8: light(4), heavy(5); grows 1.
- **What it asks.** She guards with whoever has a bite, however small, or lets the birds through and races, since nothing ever blocks her. Turn 4: the flock strikes for 3 and a Gannet for 3. A ghost stops the bird, and it goes up to come again. A young Wreckfish, 1/1, stops it, sinks and takes the bird with it: 3 a turn that she never sees again. It is simple enough for the first stop.
- **Who shines.** Lifts Heat ink (3 to every kin), Rockfish, Nip, Shoal (a fry is worth a bird) and any deck that only strikes. Hard for ghosts and walls without power, and for one big body, which can meet one bird a turn.
- **What is seen.** White birds fall from the top edge, each on a straight line of bubbles, and go back up the way they came. One more hangs at the surface each turn, and none ever stands in front of the flock.
- **Figure.** The hunter is a flock seen from below: four or five white birds sitting on the silver surface along the top edge, bellies and webbed feet, one with its wings half folded. No other hunter is at the top. The kin, Gannet: an arrowhead, white with black wing tips and a yellow head, wings folded back, nose down, a straight trail of bubbles above it. Its idle hangs high, over her guards' heads, so that it plainly blocks nothing; strike: drops the whole height; then wings half open and up again.
- **Engine.** Kin that come every turn from a turn on (`every` in content/fights.ts). In content: the new kin.
- **In the tries.** Cost 8.1, 7.8 turns.

### From Underneath (`a1-mackerel`, plain)

**Snake Mackerel**, health 30, family teeth. **Every other turn it dives, and nothing strikes you.**

The snake mackerel comes up out of the deep at night to hunt just under the surface. In 1947 one jumped aboard the raft Kon-Tiki and landed on a man's sleeping bag, and the crew believed that nobody had seen one alive before.

- **Kin.** None.
- **Turns.** rest / light(4), light(3) / rest / heavy(8), light(3), light(3), light(2) / rest / heavy(9), light(4), light(3), light(2) / rest
- **Frenzy.** From turn 8, round and round: heavy(9), light(4), light(4), light(3) | rest; grows 1.
- **What it asks.** She is all courage one turn and all care the next: everyone strikes or eats while it is under, everyone guards and the ink is kept for when it comes up. Turn 4 shows 8, 3, 3 and 2, which want four different bodies. On turn 5 nothing comes at all, so everyone left strikes or eats and nobody stays behind. In an ordinary hunt that is how she loses.
- **Who shines.** Lifts eaters, who get a whole turn to eat in, walls, and ink held back for the loud turn. Hard for a deck that strikes a little every turn and has no second use for its bodies.
- **What is seen.** On its quiet turns it is gone: a shadow under the bottom edge and a thread of bubbles, and no strike on the board. Then it comes straight up, jaws first.
- **Figure.** A long thin black and silver fish with a jutting lower jaw, big eyes and a row of small fins behind. Two resting shapes: before a loud turn, coiled level near the bottom; on a quiet one, sunk under the bottom edge with only the back fin and rising bubbles. strike: shoots straight up, mouth open, the whole body one upright line. hit: bends like a bow. No other hunter comes from below.
- **Engine.** Nothing, once a hunter can have a quiet turn: a turn that does nothing, with a plain word of its own (here: dives).
- **In the tries.** Cost 4.1, 7.1 turns.

### Mind the Tail (`a1-thresher`, hard)

**Thresher**, health 34, family teeth. **When its tail is up, your strikers stay tapped next turn.**

The upper half of a thresher shark's tail is as long as the rest of the shark. It dives at a shoal, whips the tail over its own head, and eats the sardines it has stunned, three or four at a blow.

- **Kin.** None.
- **Turns.** grow(1) / heavy(6) / tail, light(5) / heavy(8), light(3), light(2) / tail, light(5), light(2) / heavy(9), light(3), light(3) / tail, light(5), light(3) / heavy(9), light(4). tail is new: each follower that struck this turn is tapped through her next, so that it does not strike, eat, guard or Act. It is no strike: no guard stops it and Dazzle does not dim it.
- **Frenzy.** From turn 9: tail, light(5), heavy(8), light(2); grows 1.
- **What it asks.** On the turns the tail is up everyone stays home, to guard and to eat, and on the others everyone goes. One who strikes under the tail strikes once in two turns, and is no guard in the turn of its worst bite. Whoever can end the hunt strikes all the same, and one short of it she has a floor of sleepers and 15 coming.
- **Who shines.** Lifts followers that eat one turn and strike the next, who join as the tail comes down, and damage that is no strike (Vent, Sting, Nip, a guard's bite). Hard for whoever strikes every turn with the same few.
- **What is seen.** On the turns it will swing, a tail as long as its body stands cocked over its head. From the tip a thin line runs to each follower told to strike; take one back from the attack and its line goes. Those it hit lie there tapped a turn longer.
- **Figure.** A small shark's head with one huge round eye, and behind it a tail whose upper half is a scythe as long as the whole body: at 97 by 60 the tail is the hunter and takes half the width. idle: the tail trails behind in a long curve. coil: the tail stands up and over the back like a scorpion's, and stays so all through a turn that has a tail in it. strike: with the tail, it cracks over the head in a burst of white bubbles; without, a plain bite. hit: bends in the middle.
- **Engine.** Word F: a stun for the followers that struck this turn, strikes made during her own turn counted. Who struck is kept already (the flags turn.struck); the new word stands beside rake in mechanics/fall/foes.ts.
- **In the tries.** Cost 8.6, 7.5 turns.

### The Closing Ring (`a1-humpback`, hard)

**Humpback**, health 30, family eye. **Each turn its ring takes one of your places, down to three.**

A humpback swims in a ring under a shoal and blows a curtain of bubbles that the fish will not cross. It draws the ring in, and then comes up through the middle with its mouth open.

- **Kin.** None.
- **Turns.** grow(1) / heavy(5) / heavy(6), light(2) / heavy(6), heavy(5), light(2) / heavy(7), heavy(5), light(2) / heavy(6), heavy(4) / heavy(6), light(2) / heavy(7). A strike more for each place the ring has taken, so that on turns 4 and 5 there are as many strikes as places; whoever has come through those two has the worst behind her. Her places: six on turn 1, five on turn 2, four on turn 3, three from turn 4 on.
- **Frenzy.** From turn 9: heavy(7), light(4), light(3); grows 1.
- **What it asks.** She grows few bodies and does not cast many: one too many sinks her smallest, as a seventh does in any hunt. Turn 4, three places: a ghost 0/3 and a Rockfish fed to 4/4 stand there, with 3 mana, two Rockfish and a Wreckfish in hand. In an ordinary hunt she casts a Rockfish and a young Wreckfish; here the second of them sinks the ghost. So she casts the one body worth most, and the 2 food makes the Rockfish 6/6 before 9 and 3 come on turn 5.
- **Who shines.** Lifts Gulp and one big body, Rise (who is back in the hand needs no place) and tricks. Shoal has to think: feed the few, or let the ring sink a fry for its food. Never fewer than three places, so no deck is switched off.
- **What is seen.** A ring of bubbles stands round her floor. Each turn one more of her places fills with white foam and is closed; the next to go is already fizzing. A follower with no place left sinks and leaves its food.
- **Figure.** A broad dark back, a knobbled head with white grooves down the throat, and two white flippers, each a third as long as its body, spread like wings: the flippers tell it from every other hunter. idle: tilts slowly round, one burst of bubbles from the top of its head for each place it has taken. strike: comes up through the middle, mouth open, throat swollen. The ring is drawn on her floor and is no part of the figure.
- **Engine.** Word E: how many places her floor has, as a number that changes with the turn. The readers of the floor's size take it in place of tuning's floor: state.ts, verbs/index.ts, verbs/join.ts, observe.ts and value.ts in mechanics/fall/. As her turn starts, after the new kin have come, makeRoom sinks who has no place. The kin's own limit stays six.
- **In the tries.** Cost 12.1, 7.4 turns.

### A Mouthful of Fangs (`a1-first-fangs`, one of the first)

**Lancetfish**, health 24, family teeth. **It swallows whole what it sinks, and every 6 damage frees one.**

The lancetfish has a mouth like a drawer of knives and watery muscles that tire at once, so it lies in wait and gulps its prey whole. What it swallows lies in its stomach nearly undigested, and some fish of the deep were first described from the inside of a lancetfish.

- **Kin.** None.
- **Turns.** grow(1) / light(5) / heavy(6), light(3) / light(6), light(3) / heavy(8), light(4) / light(7), light(4) / heavy(9), light(5). Two strikes and never three, one of them big.
- **Frenzy.** From turn 8: light(6), heavy(9); grows 1.
- **The rule.** What the hunter would sink has not sunk: it leaves no food, lies in no pile and is inside, with whoever was aboard it. While it holds any, the damage it takes is counted, and at 6 the biggest joins her again, unhurt and with all it had grown. A hit of 12 frees two. What is left over counts on while it still holds one. It has room for three, which is what its belly shows: while it is full, whoever it would swallow sinks as in any hunt. (Without that a whole deck could lie in there, with nothing in hand to hurt it, and the hunt had no end.)
- **What it asks.** In an ordinary hunt the smallest body goes in front of the biggest strike, and its food feeds the rest. Here it feeds nobody, and is held until somebody strikes hard. So she guards with whom she can spare for a turn, and strikes in sixes: a Nip kept back for the last 2 damage brings a Wreckfish home in the middle of her turn, in time to guard.
- **Who shines.** Lifts strikers, a guard that bites (Rockfish hurts it on the way down), and whoever does something as it joins, since it joins again. Hard for Bones, whose dead do not sink, and for a deck that waits for food.
- **What is seen.** Whoever it bites goes into its mouth, and looks out of its thin belly, up to three of them. Struck hard enough, the fish coughs one up, which swims home.
- **Figure.** As before, with three pouches under the belly, each with a small dark fish and its eye. By the plan, whom it will let go kicks.
- **Engine.** One word more, `keeps`: what the hunter sinks is held as Auntie Glim holds hers (verbs/join.ts), and is let go by damage.
- **By hand.** Hard, 80 health: the starter won on turn 6 and lost 3 with smaller strikes; a Coelacanth deck won on turn 7 and lost 19, two Wreckfish, a Rockfish and two ghosts inside it at once.

## Act 2, the Sparks

**As built** (2026-12-22, `content/foes.ts`, which is what holds). The rules and their sentences are as below; the turns, kin and health below are the ones that stand, and "in the tries" is of the designers' first numbers. What changed, and why: the Seal strikes harder once it is awake, and three times on every other turn, since a floor that had four quiet turns to grow lost nothing to two strikes; the Oarfish strikes harder, since it is short and alone; the Cookiecutters come three on turn 3 and three on turn 5, each 3/1, since four at once went down to one inking of Heat and their hunt was over, and since the smallest guard should be worth one of them; the Blackfish has less health and strikes a little softer on its first two turns, and its frenzy is its first strike again, with its breath back; the Pram Bug has a little less health and a weaker second strike. The Swallower stands as it was written.

What a turn asks was seen by hand on Hard: to wake the Seal, or feed the floor one turn more; to stop feeding at 4 against the Oarfish, and let the big one guard; to spend sources in the ink while the Blackfish is strong; whom to make the biggest, a bait or the third meal that sends the Swallower away; and whether 10 damage is worth a Pram.

**Mended on 23 December, after a model that had not seen the design played all eight by hand.** A Cracked Stone woke the Seal on turn 1 with its 1 damage, before she had done anything: now it sleeps through any hit under 3, and strikes for 2 or 3 more once it is awake, since it wakes later. The Cookiecutters were a plain hunt with a crowd in it: they have a rule now, and come two at a time on turns 3, 4 and 5. The Cold Squid, the act's dullest old hunt, has a rule too (its section is the last of this act). The Oarfish cost our playing models 20 health and ended runs: one strike of each turn is 1 less, and it frenzies on turn 7, since a deck of few big bodies needs that long for nine hits. The Swallower's plate says that its floating away is a win. The Pram Bug's kin is a Pram, since a Barrel Shrimp is one of hers. By the searching bot on Hard, drafted decks and finished ones: Seal 6.1, Oarfish 4.0 (8.8 before), Cookiecutters 6.8, Cold Squid 6.0 health.

**Harder on the evening of 23 December.** Four careful players won four whole runs by hand on Hard, and their hunts of this act died on turn 3 or 4, before a rule had worked. Against the decks they had (`hand-2.1` to `hand-2.4`, players/run-decks.json) an ordinary hunt now lives to turn 5 or 6 and a hard one to turn 6 or 7, and it does so by what it asks on turns 2 and 3 before it does so by its health.

**Mended in the night of 23 December.** Two careful players met every hunt of this act by hand with the strongest decks and won all 24, most of them for nothing. A rule that stood on small kin died with one inking of Heat, and she inks every turn. So: *A Little Lamp* has a rule now, and it is about the ink; the Cold Squid's rule feeds on its dead; the Pram Bug takes somebody whatever she guards; nothing at all finds the Loosejaw behind its lights; the Seal is worth more for each turn it is let sleep. What a hunt does once every foe has acted (the Seal's 18, the Pram) is played by END TURN's forecast like everything else, so it is seen before.

### Don't Wake It (`a2-seal`, plain)

**Hooded Seal**, health 60, family eye. **Asleep, it puts on 18 health a turn until something wakes it.**

A hooded seal can dive deeper than a kilometre, and on some dives it stops swimming and only drifts down, which is thought to be how it rests. A male in a temper blows a red balloon out of one nostril.

- **Kin.** One Little Light (2/3, as today) on each of turns 1, 2 and 3.
- **The rule.** It sleeps until a hit takes 3 or more of its health, or until turn 5. Each turn it sleeps through puts 18 on it, its most health with it.
- **Turns.** Asleep: rest. From the turn it wakes, that turn too: heavy(16), light(9), light(5) / light(10), light(8), light(6) / heavy(17), light(10), light(5) / light(11), light(9), light(6). These numbers are what lands; it never grew. Woken on turn 1 it still does nothing on turn 1, and turn 2 is its first waking turn.
- **Frenzy.** From turn 8: light(11), heavy(15), light(6); grows 1.
- **What it asks.** When. It is worth 60 on turn 1, 78 on turn 2, 96 on turn 3 and 114 on turn 4, and it strikes for 30 a turn from the moment it wakes. A floor that puts on more than 18 a turn's worth of power should wait and wake it with one great blow; one that does not should wake it at once. In an ordinary hunt a turn without a strike is a turn lost.
- **Who shines.** Lifts Vent, Gulp and every deck that grows faster than the seal does. Whoever hits for 1 or 2 may scratch at it all the while it sleeps: fry, thorns, small Sting, the 1 of a Heat ink.
- **What is seen.** It hangs nose down, eyes shut, sinking like a leaf, and has no strike on the board. Its health says 60 -> 78 before END TURN, and with each turn slept through it is bigger. Tell one follower to strike it and the forecast shows its eye open and its strikes with their numbers; take the order back and it sleeps again. Awake, a red balloon stands out of its nose.
- **Figure.** A long grey seal with black blotches, thick in the middle, small flippers. Two states that must be told apart at a glance: asleep, nose down, eyes shut, turning slowly as it sinks, all grey; awake, upright, mouth open, a red balloon as big as its head out of one nostril. idle and coil in each state; strike: lunges from the chest, balloon swinging. hit, asleep: the eyes snap open.
- **Engine.** Words A and C together: it is asleep or awake, which foeTakes (the one place that hurts a foe) or turn 5 changes, and that picks the form of its turn. Its waking turns are counted from the turn it woke. The form is picked again as the hunt's turn begins, so that this turn's blow wakes it in time to strike back; never before turn 2.
- **By hand.** Hard, 80 health: two finished decks won on turn 4. One woke it at once and lost 6; the other let it sleep to 96, woke it with a blow of 46 and lost 14.

### A Sea Serpent (`a2-oarfish`, plain)

**Oarfish**, health 44, family eye. **Each hit on it takes 4 health at most.**

The oarfish is the longest fish that has bones, a silver ribbon of up to eleven metres with a red crest, and many a sailor's sea serpent may have been one. Nearly every big one ever found had lost the end of its tail, and had lived on without it.

- **Kin.** None.
- **Turns.** grow(1) / light(7), light(4) / heavy(11), light(6) / light(8), light(6) / heavy(12), light(6) / light(8), light(7)
- **Frenzy.** From turn 7: light(8), heavy(11); grows 1.
- **What it asks.** She counts strikers and not their strength: it takes eleven hits, however big. Turn 5, it has 17: Sea Cucumber 6/8, Herring Ball 2/5 and Coelacanth 7/6 strike with 15 and take 10 (4, 2 and 4). So the food goes to the Ball, whose 2 can still become 4, and the Coelacanth, worth no more than a 4/4 on the attack, is the one to stand in front of the 13.
- **Who shines.** Lifts Shoal, followers that strike two or three times, thorns and tricks: each is a hit of its own. The Big One's strike is worth 4, so it stands guard and shares its food out; a great heap of Sting is one hit a turn.
- **What is seen.** A silver ribbon across the whole water, marked off in bands, and eleven marks on its health bar. A hit breaks off one band at most, which drifts away still shining, however hard the blow.
- **Figure.** A flat silver ribbon hung across the picture in a long S, a red fin rippling all along its back, a red crest standing up on a small blunt head at the left, the tail end at the right. Nine bands with a dark seam between them, each a part: they go from the tail end, so that it gets shorter and the head never changes. idle: one wave runs down the fin. strike: the front third whips forward. hit: a band snaps off and turns over as it sinks. It is the longest and thinnest hunter there is.
- **Engine.** Word C, what a hit does to it: a cap in foeTakes, so that strikes, tricks, Sting and ink all meet it.
- **In the tries.** Cost 3.8, 5.9 turns.

### Round Holes (`a2-cookies`, plain)

**Cookiecutters**, health 62, family teeth. **The small ones bite your biggest, and the holes never close.**

A cookiecutter shark is no longer than your forearm; it sucks itself on to something far bigger, turns, and takes out a plug as round as if a cutter had done it. In the 1970s they bit holes in the rubber noses of American submarines, and the boats had to go in for repair.

- **Kin.** Two Cookiecutters on each of turns 1 to 5. New kind, Cookiecutter: 2/4, family teeth, its round is strike, strike.
- **The rule.** A Cookiecutter's strike that nobody guards leaves Maren alone and lands on her biggest, as that one stands then, wherever it is put: it loses that much power and that much toughness for the rest of the fight. A guard stops the bite and hits back, and keeps the hole that was meant for the other. With nobody on her floor they bite her.
- **Turns.** grow(1) / light(7), light(4) / heavy(11), light(5) / light(8), light(6) / heavy(12), light(6)
- **Frenzy.** From turn 6: light(9), heavy(10); grows 1.
- **What it asks.** Who is worth a guard. Turn 3 shows 2 and 2 at a Wreckfish 7/7: left alone it ends the turn 3/3, and two more come. A Rockfish in front of one kills it and is gone; the Wreckfish itself can stand there and bite back, and then it does not strike. Hurting her health is the hunter's work alone, so every guard given to a small shark is one that does not stand in front of the 10.
- **Who shines.** Lifts whoever has something small to spare, fry and ghosts, and every deck whose strength lies in many: a hole in a 2/2 is a small loss. The Big One has everything to lose. No one inking of Heat sinks a pair, and there are five pairs.
- **What is seen.** Pairs of green lights far down in the dark, a pair for each turn to come. The current of each small shark runs as far as a guard could stop it, and turns off there to whom it will bite, who wears a pale round where each hole will be, and says 7/7 -> 3/3. The holes stay in its picture.
- **Figure.** The hunter is the biggest of them: a cigar-brown shark, short blunt snout, one very large green eye, a dark collar behind the head, a pale green glow along the belly that stops at the collar, round lips. The kin, Cookiecutter: the same at a third of the size and thinner, its mouth always a perfect round with a saw of teeth below. It needs a far form, only a pair of green points, for turns 1 and 2. strike: darts, sticks, spins once about itself, drops off.
- **Engine.** Word H: a strike of the hunter's kin that met no guard lands on her biggest (block.ts `bites`), and what is lost so is kept apart from damage (`Follower.holes`).
- **By hand.** Hard, 80 health: two finished decks won on turns 4 and 5 and lost 11 and 7, and carried the holes to the end.

### One Long Run (`a2-blackfish`, plain)

**Blackfish**, health 62, family teeth. **Each turn it tires. On turn 5 it runs again.**

Blackfish is the sailors' old name for the pilot whale, which sprints down through the dark at up to nine metres a second after something big. The people who measured it called them the cheetahs of the deep sea: one long run, and then there is no breath for another.

- **Kin.** None.
- **Turns.** rest / light(13), light(6) / light(10), light(5) / light(5), light(3) / light(15), light(8) / light(12), light(6) / light(6), light(4). These numbers are what lands; it does not grow on turn 1.
- **Frenzy.** From turn 8, a third run: light(15), light(8); grows 1.
- **What it asks.** When to strike. She puts bodies down on turns 1 and 2 before anything else and gives them up without regret; turn 4 is the one to strike with all of them, for 5 and 3 come back; and on turn 5, when an ordinary hunt is won by striking once more, 15 and 8 come at whoever has nobody at home. As it was at first, it tired once and for good, and after turn 4 there was nothing left to decide.
- **Who shines.** Lifts Bones and cheap bodies, ghosts, walls, and every slow deck, which has turns 4 and 7 to itself. Hard for whoever has nothing on the floor on turn 2: it strikes for 19 then.
- **What is seen.** It comes in out of the dark in one long straight line, and the trail of bubbles behind it is shorter each turn, like the numbers of its strikes.
- **Figure.** A long black body with a round bulging forehead, no beak, a low hooked fin and a pale anchor-shaped mark on the throat. idle on turn 1: small and far off, coming head on. strike: stretched out flat, it crosses the picture from right to left with a white trail behind. Three steps of tiredness: a long trail and a level body; half the trail; no trail, tail hanging, mouth open. hit: the head jerks up.
- **Engine.** Nothing, once a hunter can have a quiet turn (its turn 1).
- **In the tries.** Cost 4.5, 6.5 turns.

### How Much Bigger? (`a2-swallower`, hard)

**Swallower**, health 76, family jaws. **It swallows your biggest. Once it holds 15 toughness, you win.**

The black swallower takes fish twice as long as itself into a belly that stretches until you can see through it; one of 19 centimetres was found with a snake mackerel of 86 in it. A meal that big can go bad before it is digested, and the gas floats the swallower up to the top, dead.

- **Kin.** None.
- **Turns.** grow(1) / light(6), light(4), light(2) / swallow, heavy(11), light(4) / light(7), light(5), light(2) / swallow, heavy(11), light(5) / light(8), heavy(9). swallow is new and comes before the strikes: it takes her biggest off the floor as it stands. That one has not sunk, leaves no food, and is back when the fight ends.
- **Frenzy.** From turn 7: swallow, light(8), heavy(9); grows 1.
- **What it asks.** She chooses who is biggest when the mouth opens, and never leaves the guard that matters to that one. Turn 5: it holds 5 and shows a swallow, 12 and 6, and she has Bosun 3/4 and a new Rockfish 2/2. If Bosun is to guard the 12, he is swallowed first and all 12 lands. If he strikes, he does his 3 and then goes in (it holds 9), and the Rockfish stops the 12. Fed on purpose it is gone on turn 5: a body of 6 and one of 9 make 15.
- **Who shines.** Lifts Shoal, whose biggest is a small loss, and Rise and Jet Away: the big one is in the hand when the mouth opens. The Big One has to think, for its one body goes in on turn 3; or it feeds the fish until it floats.
- **What is seen.** A small black fish over a belly that you can see through, and whoever it has swallowed sits in there and looks out. The belly says 5 of 15, and its plate on which turn it swallows next. Too full, it turns over and floats up, belly first.
- **Figure.** A small black fish, all lower jaw, hung over a round clear belly four times its size with veins across it. The belly is a part that grows in five steps, and up to three dark shapes of swallowed followers show inside it, each with an open eye. idle: the fish hardly moves, the belly swings. reach: the jaw unhooks and opens wider than the head. strike: snaps, the belly lagging behind. Leaving: rolls over and rises belly up. Her own Black Swallower is drawn with one long fish curled in its belly; here it is the several faces looking out, and the open jaw in front, that tell the two apart.
- **Engine.** Word B again, with a swallow before it: the first thing the hunter does on that turn is to take her biggest off the floor. It sets off nothing that hears a sinking, adds its toughness to what the hunter holds, and a guard that is swallowed guards nothing. At 15 the hunter goes away and the hunt is won. In bible/story.ts this page is a plain fight and has to become a hard one.
- **In the tries.** Cost 8.7, 5.5 turns.

### Somebody's Inside (`a2-phronima`, hard)

**Pram Bug**, health 74, family slime. **Each turn it makes your smallest its Pram, until it has two.**

The pram bug is a clear shrimp-like thing no bigger than the end of your thumb, which hollows out a jelly, moves in, and pushes its young about in the barrel. People like to say that the monster in the film Alien was drawn from it.

- **Kin.** One Pram on turn 1, which was somebody before you came. New kind, Pram: 3/3, family slime, its round is strike, wait.
- **The rule.** From turn 2, once every foe has acted, it takes her smallest that has lived through the turn: that one sinks, leaves its food, and stands across the water as a Pram. While two Prams stand it takes nobody.
- **Turns.** grow(1) / light(5), light(4) / light(8), light(4) / light(6), light(5), light(2) / light(9), light(5) / light(7), light(6), light(2)
- **Frenzy.** From turn 7: light(8), heavy(8); grows 1.
- **What it asks.** Who is her smallest as the turn ends, and whether a Pram is better left alive. In an ordinary hunt a kin that strikes for 3 every other turn is sunk on sight; here a third is made of hers the moment one of two is gone. So she keeps a fry or a ghost by to be taken, spends the smallest on guard so that it is not there to take, or leaves two Prams standing and guards against them.
- **Who shines.** Lifts whoever has a fry to spare, ghosts, and guards that are meant to sink. Whoever has three big bodies pays with one of them. Heat ink still clears the Prams, and each cleared one costs her another of hers.
- **What is seen.** Its hook hangs over the water from the first turn on, and stops over whoever it will take by the orders as they stand; put another there who is smaller and it swings over to that one. As the turn ends it closes, the one it has turns clear as glass, drifts across and stands up on the other side in the same outline, with two red eyes inside.
- **Figure.** A clear glassy shrimp, bent like a comma, nearly all of its head two huge dark red eyes, sitting in the mouth of a clear barrel that it holds with its claws; small red dots, its young, along the barrel's inside. idle: the barrel turns slowly. strike: it leans out of the barrel with two long claws. hit: pulls itself back in. The kin, Pram: a clear empty shell, wide as a fist beside the hunter, in the rough outline of a fish or a shrimp, with two red eyes in it and nothing else. It must read as hollow: rim light, dark middle.
- **Engine.** Word D, `barrels`: at a moment of its own, `done`, once every foe has acted and before the turn is over (core hook `foesDone`), so that the forecast plays it. Until the night of 23 December a strike that reached Maren took the smallest; two players in two let nothing through, or let a fry through, and never saw a Pram.
- **By hand.** Hard, 80 health: one finished deck won on turn 7 and lost 21; one that inks three ghosts a turn won on turn 6 and lost nothing.

### Cold Squid (`a2-first-cold`, one of the first)

**Cold Squid**, health 58, family flashes. **It eats its own dead, and strikes once more for each.**

Squid grow faster than nearly anything else in the sea, and many eat a tenth of their own weight in a day. They are quick, they hunt in packs, and what sinks past a pack does not get far. And they eat each other: of the deep kinds that were filmed with a meal in their arms, about two in five were eating one of their own.

- **Kin.** Two Squids (2/3) on turn 1, one on turn 3 and one on turn 4. In this act its round is strike, eat 2.
- **The rule.** A Squid that sinks, by whatever hand, is eaten: it leaves no food, and from then on the Cold Squid strikes once more every turn, a light strike of 2 and what it has grown.
- **Turns.** grow(1) / light(5), light(4) / heavy(8), light(4) / light(6), light(4) / heavy(9), light(4)
- **Frenzy.** From turn 6: light(5), light(4), heavy(8); grows 1.
- **What it asks.** Whom to let live. A living Squid strikes for 2 every other turn and nearly anything stops it; a dead one is a strike of the hunter's every turn, for good, and grows with it. In an ordinary hunt the first inking of Heat clears the small ones away and that is all profit; here it is two strikes more.
- **Who shines.** Lifts whoever goes straight for the hunter, whoever has many small bodies to stand before many small strikes, and Glow, which dims without killing. Heat ink and thorns think twice, and so does a deck that lives on what dead kin leave.
- **What is seen.** A Squid that sinks does not go down: it goes into the Cold Squid's arms and is eaten. The plate counts them, and in each strike that is owed to one there is that one, small, behind the number. A guard that would sink one shows the strike it will bring before END TURN.
- **Engine.** Word I, `cannibal`: heard where a kin sinks, and a form of its turn for each it has eaten. With Blot it eats nobody on a turn she inks.
- **By hand.** Hard, 80 health: two finished decks won on turns 5 and 6 and lost 8 and 10. Each had inked Heat over both Squids on turn 1, and by turn 5 stood against six strikes.

### Fangtooth (`a2-fangtooth`, hard)

**Fangtooth**, health 72, family jaws. **Its strikes are 1 stronger for each of your followers.**

For its size no fish in the sea has longer teeth; two of them slide up into sockets on either side of the brain when the mouth is shut. It cannot see much. It swims into whatever is there and bites, and the more there is to swim into, the better it does.

- **Kin.** None.
- **The rule.** As its turn begins her followers are counted, tapped or not, those on guard too, and each of its strikes that turn is that much stronger, on a guard as on Maren.
- **Turns.** grow(1) / light(4), light(3) / heavy(7), light(2) / light(4), light(3) / heavy(8), light(3) / light(5), light(4)
- **Frenzy.** From turn 7: light(5), heavy(7); grows 1.
- **What it asks.** How many she can afford to have there. Turn 4 shows two strikes: with three followers they are 8 and 7, with six of them 11 and 10. So a fry that neither strikes nor stops anything is worth less than nothing, what can be put on top of another goes there, food goes into one body, and a weak one is let go before END TURN.
- **Who shines.** Lifts The Big One, guests on a host, whoever strikes three times alone, and tricks. The wide floors have to win a turn sooner or hold somebody back in the hand.
- **What is seen.** The plate counts her followers. Each strike's number goes up by one as another joins and down as one leaves, while she is still choosing; as it strikes it gathers itself once for all of them.
- **Engine.** Word T, `crowds`: counted as the hunt's turn begins and put on as growth for that turn alone, as the Rattails' food is.

### A Red Light (`a2-red`, hard)

**Stoplight Loosejaw**, health 75, family lure. **While two Lightfish shine, nothing you do can find it.**

Red light does not get far in the sea, and most of what lives down there cannot see it at all. The stoplight loosejaw makes its own and sees by it, so it looks at you for a long while before you know that anything is there.

- **Kin.** Two Lightfish (2/2) on turn 1 and one on each of turns 2 to 5. A Lightfish strikes every turn, so it blocks only on the turn it comes.
- **The rule.** While two or more of them stand there that are not Dazzled, nothing of hers takes health off the hunter: no strike, no trick, no Vent. Only the Sting that is already in it does. It is no longer a dark hunter: its strikes show their numbers.
- **Turns.** grow(1) / light(7), light(5) / light(8), light(5) / heavy(12), light(5) / light(8), light(6) / heavy(12), light(6)
- **Frenzy.** From turn 7: light(8), heavy(11); grows 1.
- **What it asks.** The lights first. In an ordinary hunt nobody guards against a kin that strikes for 2; here somebody with 2 power has to, for a guard bites back, and that is how a light goes out. One more comes on each turn until the fifth, so all that shine as her turn ends have to be bitten, or next turn her strikers stay home.
- **Who shines.** Lifts guards that bite, Heat ink, and Dazzle, which puts a light out for the turn; and Sting laid on it while it is plain to see. A floor that only strikes stands there and is hit, and so does one that only Vents.
- **What is seen.** The lights hang in front of it and it is a shape behind them, with one red spot; with one light or none it is plain to see. A strike that will not find it ends at the lights.
- **Engine.** Word S, `lights`: nothing finds it while so many of its kin stand.
- **By hand.** Hard, 80 health: one finished deck won on turn 5 and lost 8; another drew its best three cards at once and won on turn 3 for 4. It is the lightest of the hard ones.

### A Little Lamp (`a2-first-lamp`, one of the first)

**Dragonfish**, health 58, family lure. **Each cloud you ink lights a lamp that strikes you next turn.**

A dragonfish carries its light on a thread under its chin, and lights along its sides besides; it hangs still in the dark, and whoever comes to look at the light is eaten.

- **Kin.** One Little Light (2/3) on turn 1 and one on turn 3.
- **The rule.** For each card she inks with, one light strike more in its next turn, of 3 and what it has grown, and in that turn alone. Nothing she inks with this turn strikes this turn.
- **Turns.** grow(1) / heavy(9, beckon), light(5) / light(6), heavy(5) / heavy(10), light(4) / light(7), light(4)
- **Frenzy.** From turn 6: light(6), light(3), heavy(9, beckon); grows 1.
- **What it asks.** What a cloud is worth to her. Everywhere else she inks with all she may, every turn, since it costs a card she would not have played; here three clouds are three strikes of 4 on the turn after. So she inks with one, or with three on a turn after which she has guards for all of them, or with everything on the turn that wins.
- **Who shines.** Lifts Drift, whose ghosts stand in front of what they brought, whoever has many small guards, and every deck that plays its cards. The one that inks its whole hand each turn pays for it.
- **What is seen.** As she inks, lamps light up on a string out of its jaws, one for each cloud, and the plate counts them and says for how much. In its next turn each of them hangs in a strike of its own, behind the number, and goes out with it.
- **Engine.** Word U, `lamps`: counted as she inks, and a form of its turn for each number of lamps.
- **By hand.** Hard, 80 health: two finished decks won on turns 4 and 5 and lost 17 and 15.

### Teeth That Don't Fit (`a2-first-teeth`, one of the first)

**Daggertooth**, health 58, family jaws. **However many strike it, each takes that much damage.**

A daggertooth is a thin, soft fish as long as your arm with teeth like slivers of glass, too long for the mouth they are in. It seizes a squid from behind and saws, and leaves long straight cuts: salmon come up from the deep with them down their sides.

- **Kin.** None.
- **The rule.** Each that takes health off it, once its strikes of the turn are done, is hit for as many as struck this turn, itself too. All of them strike first with all they have. It is a hit and no strike: no guard stops it, Shell makes it smaller, and one that a kin blocks is counted and not cut.
- **Turns.** grow(1) / light(5), light(4) / heavy(10, gape), light(4) / light(6), light(4), light(2) / heavy(10, gape), light(5), light(2)
- **Frenzy.** From turn 6: light(7), light(3), heavy(10, gape); grows 1.
- **What it asks.** How many to send. Turn 4, five of hers can strike, 4/6, 3/4, 3/4, 3/3 and 1/1: all five do 14 and four of them are gone; the three thickest do 10 and all live, and the others stand in front of the 7 and the 5. In an ordinary hunt one more striker is always more; here it is one more tooth in everybody.
- **Who shines.** Lifts The Big One and thick bodies, who can go four together, tricks and Vent, which nothing cuts, and Rise. Shoal and fry think: many small ones may go together on the last turn, when it does not matter who lives.
- **What is seen.** As many teeth stand out of its mouth as she has told to strike it, one more with each order; each of hers that is going wears the number it will take, and who will sink of it is marked before END TURN.
- **Engine.** Word K, `cuts`: at the moment one of hers is done striking (round.ts `strikes`), a Rake on that one alone, for as many as have set out this turn. The orders that the game proposes never send one that it would sink.

### The Long Arms (`a2-giant`, hard)

**The Long Arms**, health 70, family eye. **It takes 20 damage a turn at most, then jets away.**

A giant squid that is touched does not stay to fight. It empties its whole mantle at once and is somewhere else, and its two long arms, which are longer than all the rest of it, come back for you out of the dark.

- **Kin.** None.
- **The rule.** It loses 20 health a turn at the most, by strikes, tricks, Vents and Sting together. What is more is lost, and a strike that comes after finds nothing. As her next turn starts it is back.
- **Turns.** grow(1) / light(5), light(4), light(2) / heavy(10), light(4), light(2) / light(5), light(5), light(3) / heavy(11), light(5), light(3) / light(6), light(5), light(4), light(2)
- **Frenzy.** From turn 7: heavy(9), light(5), light(4), light(3); grows 1.
- **What it asks.** Exactly 20, with as few as can make it, and everybody else in front of its arms: three or four of them every turn, so that one wall is not enough. A floor that can do 40 has twenty to spare for guarding or for growing, and saves its tricks for the turn after.
- **Who shines.** Lifts whoever has many bodies, some to strike and more to guard, and Dazzle, which dims every arm. A deck that wins in one great turn has to win in five good ones.
- **What is seen.** The plate counts, 0 of 20 damage, and by her orders what it will come to. At 20 it is gone out of the light in one pulse, and a strike sent after it goes through ink.
- **Engine.** Word L, `jets`: a cap over the turn in foeTakes, and at that count no strike of hers finds it.

## Act 3, the Bottom

**As built** (2026-12-22, `content/foes.ts`, which is what holds). The numbers below are the designers' first; they were written again after the seven were played by hand and by the bot. What changed beside the numbers: every hunter Grows 1 on turn 1, and only the Goosebeak has no turn after its frenzy, which is its turns 6 and 7. The Rattails read the food once her eaters have eaten and what her turn's end drops has fallen, and never strike for 1, since Regular could not make that softer. A Waver has 4 toughness, not 3, so that one card of Heat ink no longer sinks a pair of them: two cards do, or a guard with the bite for it. A kin that Grows grows in power and toughness both, as every body does, so a Waver left alone is 3/6 and then 5/8. The Hairy Crab itself strikes once on turns 2 and 4, so that the Wavers are what hurts. Each of the Brisinga's arms strikes for 4. On the turn the Goosebeak goes up it strikes first, and the forecast says what lands beside "you win".

**Mended on 2026-12-23, after a player who had not seen the design played all of them by hand.** Every hunt of the act strikes harder: against the decks of whole runs a plain one cost about 4 and a hard one 3, and most were over on turn 5 before their rule had been felt twice. No hunter has more health for it, and Long Legs, the Unfed, the Carrier and the Phantom have a little less than they had.

- **The Rattails** stir 2 food up out of the mud every turn, once they have struck. One good meal used to end the rule for the whole fight; now the heap is a question on every turn, and one eater answers it. (A foe's word of its own, `stir`: the forecast, the page and the log say it, and the next turn's strikes count it.)
- **The Carrier** picks up another Sponge when it has had none for one whole turn of hers. Whoever sinks the Sponge, or takes it for herself, has that one turn for everything she has, and the plate says when the next one comes. (Word J: a kin that comes back. No Sponge comes once she has Blotted the water, as with every kin.)
- **The Phantom's** arms are four different ones, always in this order: a plain heavy 7; a light 4 that Beckons, so that her smallest body meets it and leaves whatever it was guarding; a light 6, which is Through as every light strike is; and a heavy 9 that Gapes. Which arm to stop, and with whom, is the question, and the smallest guard is never safe on the fourth.
- **The Goosebeak's** last two turns are its worst: four strikes each, and the hardest of the fight on turn 7. Turn 6 used to be softer than turn 5.

**Mended again on 2026-12-23, after four careful players each won a whole run on Hard.** With a floor of five or six ready on turn 2 the act's hunts were dead on turn 3 or 4, whatever their sentence said. Each now asks something of a full floor on turn 2 and on turn 3, and only then has health for it.

- **They're Not Waving.** "Each Waver that stands takes 2 off every hit on it." (Word M, `wards`.) Two Wavers are there from the start and one more comes every turn, 2/5 each, and they strike and grow as before. Six bodies of 3 do 6 to the crab past two Wavers, and nothing past three. So the first turn goes to the Wavers, and what hits every kin at once is worth more here than anywhere.
- **The One That Hasn't Eaten.** "Each of yours it sinks gives it 8 health." (Word N, `feeds`. At full health it gets them on top.) Its first strike of every turn Gapes, so nothing small stands in front of it for nothing. Which guard to give up was never a question before: here it is worth more to take 7 than to lose a 1/1. What sinks by itself, or in its strike back at a striker, feeds it nothing.
- **Shell and Legs** (Giant Isopod, an old hunt that had no sentence). "Strike it, and nothing hurts it in your next turn." (Word O, `curls`.) A Vent, a trick and Sting do not curl it up, and do nothing to it either while it is curled. So she holds back until one turn can carry everything, and stands guard with everybody on the turn after.
- **Long Legs** (an old hunt). "It stands taller each turn, and only strong strikes reach it." (Word P, `tall`, in place of a sentence about its Isopods; none come any more.) A sea spider's body hangs between eight legs ten times as long, and what is small swims under it. A strike of 3 reaches it on turn 2, 4 on turn 3, 5 on turn 4, and the plate says this turn's and the next one's. It is the strike that counts, with Shoal and all else that is on it. The rest have a use, since four strikes come. A Vent, a trick and Sting reach it as ever.
- **Frozen Squid** (an old hunt that had no sentence). "Whoever guards against it stays tapped in your next turn." (Word Q, `hooks`.) The hooks on a colossal squid's arms turn in their sockets and do not let go. A thick guard is what any other hunt wants there; here it pays with its next turn, and a thin one that sinks pays nothing.
- **Hagfish** (an old hunt that had no sentence). "Whoever strikes it comes back slimed: half power until they eat." (Word R, `slimes`.) A shark that bites a hagfish lets go with its mouth full. So hers strike one turn and eat the next, not all of them on the same turn, and Gulp washes it off by itself. The slime is on the follower's own number, on guard too. **Since later that day (three cards a turn): "Your strikers and guards come back slimed: half power until they eat."** In 11 of 20 fights nobody of hers was slimed before the last turn, because a strong deck holds back until one turn ends it; a guard meets it every turn.
- **The Carrier.** Its Sponge has no eyes, and nothing Dazzles it (`blind`, a kin's own). Glim's Rod used to put it off its one task on every turn.
- **Four Ribbons.** The first arm is down on turn 1, though it does nothing yet, so two strike on turn 2, three on turn 3 and all four from turn 4, and it has 150 health. The hunt was over with two of them still rolled up.
- **Eleven Arms.** It strikes harder by itself, 10 and 7 on turn 2 and 16 and 9 on turn 3, so that sending nobody is no answer either. An arm is 3 and not 4: at 4 a floor of small ones lost whatever it did.
- **One Breath.** 240 health, and strikes a step harder. The decks that win a run took 160 off it by turn 5, and the breath that the hunt is about was never counted out.
- **The Rattails and the Lizardfish** keep their rules, with more health, and the first strike of the Rattails is 1 harder on turns 2 to 4.

What the crab's plate said when the Sponge was gone, what the Rattails had "Grown", and why a kin let her strikers by are mended with them.

**Mended a third time on 2026-12-23, after two hand players played all twelve.** No health and no strike changed; what was flat was a rule.

- **The Carrier.** Its Sponge stood aside for whoever could sink it, so a big one never met it and the rest hardly noticed. Now the crab holds it out before her biggest striker whoever that is, also where nothing can block her strikers (Sea Glass). It costs her best strike on turn 2, or a small body beside bigger ones that stay home, and the turn after it has none.
- **Long Legs.** A bar of 4 power that never moved was passed on turn 3 and forgotten, and a deck of small ones never passed it (48 health in the planner's hands). Now the bar rises by one a turn from 3 on turn 2, the strike counts and not the bare power, and it stands higher in the water each turn. The small deck pays 27, in a race it can win.
- **The One That Hasn't Eaten** eats at full health too: the first ones it sank gave it nothing, and the sentence was not true.
- **The Wavers** take nothing off Sting, as no shell does. **The Lizardfish** is found by whatever strikes it in its own turn, as the Alarm Jelly's friend does.
- **Said better.** The forecast names whom a Beckon pulls in its way and off which strike; nothing "hits for 7" after it is defeated; a count of one is "1 follower"; the Rattails' plate gives the food there is now and what there will be as it strikes.

**Mended a fourth time on 2026-12-23: the five hard ones, against 28 decks of whole runs as they came to a hard hunt of this act.** A hard hunt here cost less than one of Act 2 and ended no run. Each was turned by the thing it is about.

- **Four Ribbons.** On a turn she inks no arm comes down. So two are down from the start, and they are the two that go Through: a light 9, and a light 8 that Beckons. The third is a heavy 7 and the last a heavy 8 that Gapes. With one arm down at first, three clouds of ink kept the whole hunt to one harmless strike.
- **One Breath.** A guard that lives through the first strike of its turn costs it a breath, so a floor with one great guard is done on turn 5. What comes beside the first strike is half as strong again for it, and more.
- **Eleven Arms.** An arm is 5, and what it strikes with by itself is as it was, give or take 1. With an arm at 5 and 1 less on each of its own it was easier than at 3, since then she sends fewer. Three decks of only small ones lose no more to it at 5 than at 3 (48 and 50 health, 10 and 8 of 21 lost); they are as weak against the act's other hard hunts.
- **The One That Hasn't Eaten.** 8 health again for each it sinks, 1 or 2 more on the strikes beside its mouth, and 100 health instead of 108: a hunt lost to its meals is lost sooner, and one without them is not longer.
- **Long Legs.** It stands one higher from the start, 4 on turn 2, and strikes 1 less for it.

**They're Not Waving, the same day.** Fourteen decks of whole runs that met it lost 20 health to it, twice what the act's other plain hunts take, and the runs it ended went on to turn 8 and beyond. The crab strikes about a quarter softer from turn 4 on. The Wavers, its health and its first two hunting turns are as they were.

**Mended a fifth time on 2026-12-23: the hard ones made even, after forty whole runs on Hard.** With three cards a turn Four Ribbons cost those runs 8 health and One Breath 31, and One Breath ended 3 of the 12 that met it. Only strikes changed, and how many arms hang at the start.

- **Four Ribbons.** Three arms are down as the hunt begins. A deck that inks on every turn kept two of them up for the whole hunt; now it keeps the last one up, and one turn without ink brings that down for good. The first two strike 9 and 8.
- **One Breath.** The strike added to its third and its fifth turn is gone.
- **The One That Hasn't Eaten.** It strikes three times a turn and not four.

**The same two a step up, 2026-12-24**, when Carmine came down one, so that the act's cost lies less in its last fight.

- **Four Ribbons.** Its light strikes are 10 and 9, and its last arm 9.
- **The One That Hasn't Eaten.** Its last strike is 1 harder on every turn, and both light ones in its frenzy.

### They Can Smell It (`a3-rattails`, plain)

**Rattails**, health 88, family slime. **Its strikes are 1 stronger for each food in the fall.**

Rattails find a dead thing on the deep floor by its smell, and the first of them is usually there about half an hour after it lands. Most come swimming up the current, nose to the mud.

- **Kin.** None. The fall opens on 8 food.
- **Turns.** grow(1) / light(3), light(1) / heavy(6), light(1) / light(3), light(2) / heavy(7), light(2)
- **Frenzy.** From turn 6: light(4), heavy(6), light(1); grows 2.
- **Since.** They stir 2 food up after every turn's strikes, so the rule never ends; see above.
- **What it asks.** She eats to guard herself, and does not let her dead pile up: the food is counted as the hunt's turn begins, after her eaters. Turn 3, 9 food lie and 16 and 11 come. Her five strike for 29 and she takes 27. If all five eat instead, 8 and 3 come (one of them grows up and drops a little more), and each of the five is up to 2 bigger. One eater takes 2 off every strike there is.
- **Who shines.** Lifts Gulp and Vent, which empty the fall. Bones and guards given up have to think: each body that sinks is 1 to 3 more on every strike. For once a great heap of food is a danger.
- **What is seen.** Big heads, noses down in the heap. The heap and the numbers on its strikes go up and down together: each time a follower is told to eat, food goes and every number falls.
- **Figure.** Three or four fish as one hunter: huge blunt heads with big pale eyes and an underslung mouth, and bodies that thin away to a whip, grey-violet; heads together low at the left, tails fanned up to the right like a hand. idle: the noses nudge the mud, tails waving. coil: every head lifts at once. strike: one head shoots forward, the tails straighten. The more food, the higher the heads and the faster the tails: three steps are enough.
- **Engine.** Word G, strikes made stronger by a count. The food has to be put on as growth when the hunt's turn begins and taken off again as the round ends: a rule can only make a strike smaller once core has dealt it (the answer is clamped in packages/core/src/mechanic.ts, runBeforeBlock), so adding it in fallBeforeBlock shows the number and does not land it. The strikes shown count the food left after the eaters she has told.
- **In the tries.** Cost 12.3, 5.8 turns.

### Something in the Mud (`a3-lizardfish`, plain)

**Deep-Sea Lizardfish**, health 76, family teeth. **Your strikers cannot find it, but each guard that its strike reaches hits it back.**

The deep-sea lizardfish lies still on the mud with its head propped up, and waits for something to swim to its mouth. Each one is both male and female, because so far down any two that meet have to do.

- **Kin.** None.
- **Turns.** grow(1) / light(7), light(4) / heavy(12), light(7), light(4) / light(11), light(8), light(5) / heavy(14), light(10), light(7)
- **Frenzy.** From turn 6: light(10), light(8), heavy(12); grows 2.
- **What it asks.** She strikes with nobody: who guards is who attacks, so her best stand in front, where she would never put them. Turn 4 shows 12, 9 and 6. A Coelacanth 7/6 that strikes does nothing; on guard it bites for 7, stops 7 of the 12 and sinks. With four on guard 16 goes into the fish and 3 reaches her; with nobody 27 does. Each turn she picks who is worth a bite, and the rest eat.
- **Who shines.** Lifts Gulp and walls that have grown a little power; Vent, Sting and tricks, which find it wherever it lies; and Glow ink, which halves its biggest strike. Shoal has to think: a fry on guard bites for 1.
- **What is seen.** Two eyes and a row of teeth in a mound of mud. A follower told to strike stirs up a cloud and comes back with nothing. When it bites a guard the whole fish shows for a moment, with the guard's teeth in it.
- **Figure.** A mound of mud along the bottom edge as wide as the picture, and out of it a flat lizard's head: two round eyes on top, a mouth that runs back past them, needle teeth that show even when it is shut. idle: only the eyes move. strike: the head and a third of the body come out in one straight lunge and are back the next moment. hit: mud slides off its back and the pale body shows. The colour of mud all over, the eyes the brightest thing in the picture.
- **Engine.** Word C the other way round: strikes of hers that nothing blocks do 0 to it where they land (lands in round.ts), and a guard hits the hunter back with its power, as it hits kin today (meets in block.ts). Tricks, Vent, Sting and ink are as ever.
- **In the tries.** Cost 10.8, 5.6 turns.

### They're Not Waving (`a3-wavers`, plain)

**Hairy Crab**, health 95, family legs. **Each Waver that stands takes 2 off every hit on it.** (As first built it had no sentence, and the Wavers struck every other turn: the lines below are of that.)

These crabs grow their own food: bacteria, on the hairs of their arms. They wave the arms slowly over a vent or a seep to feed the bacteria, and then comb them off and eat them.

- **Kin.** Two Wavers on turn 1 and two more on turn 3. New kind, Waver: 1/3, family legs, its round is grow(2), strike. The first two wave on turns 2, 4 and 6 and strike on turns 3, 5 and 7, for 3, then 5, then 7; the other two are a turn behind them.
- **Turns.** grow(1) / light(6), light(3) / heavy(12), light(4) / light(7), light(5) / heavy(13), light(5)
- **Frenzy.** From turn 6: light(7), heavy(11), light(4); grows 2.
- **What it asks.** She goes for the kin before the hunter, and at once, while a wave is all they do. Turn 2: two Wavers wave, and will strike for 3 each on turn 3 and for 5 each on turn 5, beside the hunter's 13 and 5. Heat ink on turn 2, one card for 3 to each kin, sinks both: she has given up a card and not 16 health. Two more come on turn 3, and the same choice again. They grow in the arms only, and never have more than 3 toughness.
- **Who shines.** Lifts ink, tricks and everything that hits kin (Scald Them, Grab, Sixgill Shark). Hard for a deck that only strikes the hunter: a Waver that waved can block, and four of them soon hit harder than it does.
- **What is seen.** Arms like mops, held up and swaying over a chimney. With every wave the small crabs' arms are a size bigger, and so is the number on them.
- **Figure.** The hunter: a pale, eyeless crab, wide and flat, two front arms as long as its body and thick with yellow hair, held up like two mops. The kin, Waver: the same crab at a third of the size, its arms a part of its own in three sizes, for one, two and three waves. idle: the arms sway from side to side together, slowly. The wave itself (coil): both arms go right up and spread. strike: both come down in front. The hairy arms over a small body are what must be seen at 97 by 60.
- **Engine.** Nothing: the engine takes Grow from any foe. In content: the new kin, the word grow in KinMove, two kin on one turn (FightSpec.kin in content/fights.ts holds one).
- **In the tries.** Cost 9.8, 5.4 turns.

### It's Carrying Something (`a3-carrier`, plain)

**Carrier Crab**, health 90, family legs. **It holds its Sponge out before your biggest striker, whoever that is.**

A carrier crab holds a live sponge or a coral over itself with its hind legs wherever it goes. One was filmed on the floor of the Mediterranean fending off a sixgill shark with its sponge.

- **Kin.** One Sponge on turn 1. New kind, Sponge: 0/9, family legs, its round is wait, wait: it never strikes and can block every turn.
- **Turns.** grow(1) / heavy(10), light(5) / light(7), light(5) / heavy(13), light(5) / light(8), heavy(9), light(4)
- **Frenzy.** From turn 6: light(7), heavy(11), light(4); grows 2.
- **What it asks.** She sends many of one size, or one great one to break the sponge. Turn 3: Coelacanth 7/6, Bosun 4/5 and Rockfish 3/3 strike for 14 and the sponge takes the 7, so 7 lands. If the Coelacanth eats instead, only 3 lands now; but at 9/8 it sinks the sponge on turn 4, and on turn 5 there is none and everything lands. A Nip first and then a 7 sinks it too.
- **Who shines.** Lifts Shoal, which loses one small strike a turn, strikers with Through, and any trick that takes a kin away: on her side the Sponge is the best wall of the act. The Big One thinks. That nothing can block her strikers is no help here.
- **What is seen.** The crab holds a great sponge over itself, and as soon as followers are told to strike it swings it round in front of the biggest of them. Change the orders and the sponge moves.
- **Figure.** The hunter: a tall thin-legged red crab, small body high up, long front claws, and the last pair of legs bent up over its back like hooks. The kin, Sponge: a big pale yellow lump full of holes, as wide as the crab's body, that stands over and before the crab as if held by those hooks. idle: the crab rocks, the sponge with it. When the Sponge blocks, it tips forward in front of the crab; the crab's strike comes out from under it. hit, for the Sponge: it dents and fills out again.
- **Engine.** Word J, `carries`: the Sponge blocks out of turn and by no choice of its own (`holdsOut` in `mechanics/fall/own.ts`). In content: the new kin.
- **In the tries.** Cost 7.2, 5.8 turns.

### Eleven Arms (`a3-brisinga`, hard)

**Brisinga**, health 84, family legs. **It strikes once more for each of yours that strikes.**

The man who collected Norway's fairy tales dredged up this starfish from a fjord in 1853, and named it after the necklace of the goddess Freyja. It holds its long arms up in the current, each set with tiny pincers that shut on whatever touches them.

- **Kin.** None.
- **Turns.** grow(1) / light(5), light(2) / heavy(11), light(2) / light(7), light(3) / heavy(13), light(4) / light(8), light(4); and on every one of these turns light(3) more for each follower that struck.
- **Frenzy.** From turn 7, round and round: light(7), light(4) | heavy(11), light(5), and light(3) more for each that struck; grows 2.
- **What it asks.** She strikes only with those that are worth an arm: every striker brings a strike of 4. Turn 4, six on the floor: Coelacanth 7/6, Bone Worm 5/6, Herring Ball 4/7 and three stars 2/2. All six strike for 22, and 8, 4 and six 4s come back, 36. The three big ones strike for 16 and bring 8, 4 and three 4s; the three stars stand in front of those, and 15 gets through. Each star that stays home saves her 7 and costs 2 of damage.
- **Who shines.** Lifts the Big One, Vent and tricks: a Vent wakes no arm. A follower that strikes three times is still one follower. Shoal has to think: a fry that strikes for 1 brings a 4.
- **What is seen.** A star on the mud with its arms up like the ribs of an umbrella. Each follower told to strike makes one more arm bend down towards it, and one more number joins the strikes on the board; take the order back and the arm goes up again.
- **Figure.** A small round body like a button, coral red, and eleven long thin arms edged with fine spines, standing up and outward like a bare umbrella. The arms are parts: up to six can be bent forward and down, one for each striker, so that they can be counted. idle: the arms sway one after another. reach: the bent ones point. strike: they whip in and curl at the tip. hit: all arms shut over the button. Told from the Phantom Jelly, whose four ribbons hang down, by arms that stand up.
- **Engine.** Word A again, by another count: her followers that struck this turn. Two things the Barracudinas did not need: the strikes shown while she gives orders have to read those orders (shownStrikes in block.ts), and up to eight strikes in a turn need names and places past the sixth (NTH in words.ts and payload.ts).
- **In the tries.** Cost 14.3, 7.7 turns.

### One Breath (`a3-goosebeak`, hard)

**Goosebeak**, health 160, family eye. **After turn 7 it must go up for air, and you win.**

The goose-beaked whale goes deeper than any other animal that breathes air, almost three kilometres down. One stayed under for three hours and forty-two minutes, and then even that one had to come up.

- **Kin.** None.
- **Turns.** grow(1) / light(6), light(4) / heavy(13), light(5) / light(6), light(4), light(2) / heavy(13), light(5), light(2) / light(7), light(5), light(3) / heavy(14, "through"), light(6), light(3)
- **Frenzy.** None is ever reached: as turn 8 starts it is gone. (Where the table wants one: light(9), heavy(14).)
- **What it asks.** She asks how to stand seven turns, not how to win: 160 health is more than most decks can do in the time. Turn 5 shows 14, 6 and 3, and it has 130 left. Her five big ones strike for 40, a ghost stops the 14, and 9 gets through. Three of the five on guard let nothing through and leave it 130, which does not matter: two hunts more and it is gone. So from turn 3 on she guards first, eats second, and strikes with who is left.
- **Who shines.** Lifts walls, Rise (bodies that come and go), Gulp, Coffinfish, and ink spent every turn. A fast deck can still sink it, and gets a turn or two less of it for its speed.
- **What is seen.** Over its head stands a row of seven bubbles, its breath, and one goes out each turn. With the last it tips up and rises straight out of the picture, and the water is empty.
- **Figure.** A big thick body, brown behind and pale as old teeth at the head, crossed by long white scars; a short beak, two small teeth at the tip of the lower jaw, a mouth like a small smile, a tiny fin far back. A row of seven round bubbles over it goes out one by one: they are parts of the figure and must be countable at 97 by 60, so about five pixels each. idle: hangs level, hardly moving. strike: a slow heavy swing of head and shoulders. Leaving: tips up and rises out of the top edge.
- **Engine.** Word B again, by the turn: asked as her turn starts, before anything of that turn happens (after huntRests in turn.ts), and the start of her turn has to stop there when the fight is over.
- **In the tries.** Cost 17.8, 6.8 turns.
- **Since.** A guard that lives through the first strike of its turn costs it a breath more, and with the last one gone it goes up at once. So one great body on guard shortens the hunt, and the turns are as content/foes.ts has them.

### Four Ribbons (`a3-phantom`, hard)

**Phantom Jelly**, health 100, family threads. **Each turn one more of its four arms comes down.**

The giant phantom jelly has no stinging threads, only four arms like ribbons, each as long as a bus. It lives in almost every ocean, and people have seen it only a hundred times or so since the first was caught in 1899.

- **Kin.** None.
- **Turns.** grow(1) / heavy(7) / heavy(7), heavy(7) / heavy(7), heavy(7), heavy(7) / heavy(7), heavy(7), heavy(7), heavy(7) / heavy(7), heavy(7), heavy(7), heavy(7)
- **Frenzy.** From turn 7: heavy(7), heavy(7), heavy(7), heavy(7), all Through as in every frenzy; grows 1.
- **Since.** The four arms differ, see above; the lines below are of four alike. Three of them are down as the hunt begins. And on a turn she inks no arm comes down, so the ink has something to say here.
- **What it asks.** She counts bodies, not size: each arm wants one guard, and any guard will do. Turn 4 shows three arms of 8. Bosun 4/5, Herring Ball 4/7, Wreckfish 4/4 and two Coelacanths 7/6 strike for 26, a ghost stops one arm as well as a Coelacanth would, and 16 gets through; and turn 5 brings four arms, 32. So from turn 3 on she casts the cheapest bodies she has and gives them up, and the great ones strike.
- **Who shines.** Lifts Shoal, Bones and the ghosts of Drift ink: four 1/1 stop four arms. A floor of two or three great bodies is the wrong floor for once: two arms stopped, two land.
- **What is seen.** Under a dark bell as wide as the water hang four ribbons, rolled up. Each turn one more comes down and stays down, and each one down is one strike, all with the same number.
- **Figure.** A wide dark red bell like a hat, smooth, with nothing hanging from its rim, and under its middle four broad ribbons with frilled edges, the colour of dried blood lit from below. The ribbons are four parts, each rolled up tight or down to the bottom edge, so that none to four are down. idle: the bell opens and shuts slowly, the ribbons that are down ripple. reach: the next one unrolls. strike: each ribbon that is down swings in, one after another. hit: the bell crumples on one side. Dark, slow and hanging: nothing else in this act comes from the top.
- **Engine.** Nothing. (Four strikes a turn already have their name.)
- **In the tries.** Cost 23.7, 6.1 turns.

## Carmine's other ways

He is the last fight of every run, and fought in one way only: whoever came a third time knew it all (the owner, 2026-12-23). Each way is a boss of its own in `content/keys.ts` with the same name, story, picture and pack; the run draws one, and Act 3's map shows it from the first step, so that she can build towards it.

### Carmine at the whale (`boss-3b`)

**Each turn he eats of the whale and strikes harder for the rest of the fight. What your animals eat of it, he does not get.** 30 food lie in the fall as it opens, and he reaches for 8 a turn: every 2 he gets are 1 on each of his strikes.

- **What it asks.** Who eats and who strikes. An eater takes 2, so each of hers that eats is 1 off all his strikes from now on, and four leave him nothing that turn. But what hers eat is gone as well, and with the last of it he frenzies: her meals and his are one clock.
- **Who shines.** Decks that eat, and Vent, which burns the food from under him. Hard for tricks and ink, whose floor is too small to eat.
- **What is seen.** All eight of his arms reach down to the heap and hold what he will take this turn, with what it gives him written on them; an eater she sends takes hers out of his arms, and the number and all his strikes fall. The heap grows small. He reddens with each meal.
- **Left out.** That finishing the whale wins: Maren needs it for her eggs. A second body as in his first way: the frenzy is the turn of this one, and it comes by the whale and not by his health.
- **In the tries.** Reaching for 3, with strikes as in his first way, he cost the strongest nothing: two eaters are on every floor by Act 3. Reaching for 6 he had something to eat in one hunt of four, for 8 in more than one of three, and at the same cost.

### Carmine inks (`boss-3c`)

**Each turn his ink covers the next two cards of your draw pile, and they are gone for this fight. Each 30 damage he takes that turn clears one.**

- **What it asks.** To see two cards she would have drawn next, and say what each is worth. A draw or a look has one back now, whoever strikes him hard enough has the first or both, and one that is worth nothing may drown. Without that it would be a clock and no more.
- **Who shines.** A thick deck, and a floor that already stands and strikes. Hard for a thin deck that waits for one card.
- **What is seen.** The two lie open before him, larger than the pile, the ink creeping up over them; each says how much damage it still lacks, and as her orders change so does the number, until it stands clear. What drowns sinks in black, and lies nowhere until the fight is won.
- **How it turns.** Her pile runs out: then he frenzies. A thin deck comes there sooner, and not by the ink alone.
- **Left out.** Ink over her hand: the choice of what to play is hers. Cards gone for the run: a last fight has no after.

## More bosses for Acts 1 and 2

Each asks a deck something no other fight asks. The rules in full are in `rules.md` §9; the numbers are Hard's and stand in `content/foes.ts`.

### Bull Sea Lion (`boss-1c`, Act 1)

*"Each turn he takes the most expensive card left in your hand. At half his health he drops them all."*

- **What it asks.** What is worth holding on to? A deck that waits for mana with giants in its hand feeds him. A cheap quick deck empties its hand and gives him a Nip, and so does ink, which can take the dear card out of the hand first.
- **What she can do every turn.** Play the marked card, or play another and give that one up. The mark is his jaws on the card itself, and it goes on to the next one as soon as the first is played or let go over the water.
- **The great turn.** What he drops costs nothing. So the giant he took on turn 2 swims for nothing on turn 6, and it is worth holding back strikers for one blow that takes him past half in the middle of her turn.
- **What it does besides.** Strikes in twos and threes, and from the drop on three light ones or a heavy with two light. No kin.

### Man o' War (`boss-1d`, Act 1)

*"When one of the four falls, the others strike 2 harder."*

- **What it asks.** In what order? There are four healths in place of one, and each that falls makes the rest worse. So the first to go is the one she can least live with, and the last the one she can stop best. The brood does nothing to her today and is why every later turn is worse. The mouth is the hardest strike and the most health, and any guard stops it. The sting is thin, and stings who bites it.
- **What she can do every turn.** Let each striker go over the one it is to hurt. What is over is lost, so one great striker wastes half its blow on the brood, and five small ones come out even.
- **The great turn.** Two of them in one turn: the others get harder once in the hunt's turn and not twice.
- **What it does besides.** The sail strikes light and often, twice and from turn 6 three times. No turn that turns it, no more kin.

### The Flasher (`boss-2c`, Act 2)

*"The colour you spend most on gives you no mana next turn."*

- **What it asks.** What to spend on. A deck of one colour has every other turn dark. A deck of two spends as much on one as on the other and loses nothing, or all on one this turn and all on the other the next. Cards of no colour are free of it, and so is a card of two colours when nothing else is played.
- **What she can do every turn.** The order of her cards does not matter, the sum does: one more card of the second colour, or one left in the hand, and another colour goes dark or none. That is said before END TURN on the sources themselves.
- **How it turns.** At half her health the second lamp opens and she takes two colours at a time, even ones too. So the way that was safe is shut, and the rest of the hunt is won with what is on the floor, with mana of any colour, and with a third colour.
- **What it does besides.** Strikes three times every turn from turn 2 on. No kin.
- **Why it is not what was paid.** Whose mana pays the part of a cost without a colour is the game's own choice, so by the mana spent the game would have chosen for her what goes dark. By the colour on the card it is hers.

### The Fire Body (`boss-2d`, Act 2)

*"At half its health it breaks in two. Each half has all that is left."*

- **What it asks.** When to strike with everything. All that the turn of the break takes off it is taken off both halves, so 30 more in that turn are 60 less to do after. A deck with one great turn holds it until the hunter is a little over half. A deck that takes a few off it each turn gets nearly the whole hunter twice.
- **What she can do every turn.** Stop short of half, or go far past it. With two of her strikers at home the hunter stays at 63 and she guards well; with all of them out it is at 31, and so are both halves.
- **How it turns.** The break is the turn. From the next turn on both bodies strike, and it frenzies; in the turn that breaks it, it strikes as it showed and no more. To be rid of one half first is to be rid of its strikes.
- **What it does besides.** Strikes three times every turn from turn 2 on. No kin but its own half.
- **Why the turn and not the one blow.** By the one blow a Nip at the wrong moment broke it at 59, and nobody would have meant that. With the turn it is the same choice, and all of a deck can share in it.

## What the numbers rest on

All nineteen were tried in a rough copy that is thrown away: a small search player played each on Hard, eight fights with the starter in Act 1, twelve with six decks of runs in Acts 2 and 3. It knows none of the new rules and only looks a turn ahead, so where a rule asks for a plan (feed the shark, wait for the seal, keep most of them home) it pays more than one who has read the sentence. Its costs are for comparing, not for reading as health. By the same player, today's hunts (Act 1's as they were before their frenzies moved a turn later) cost on average, plain and hard: Act 1 7.0 and 9.6, Act 2 4.0 and 11.5, Act 3 4.0 and 8.9; these cost 6.9 and 10.4, 4.5 and 12.2, 10.0 and 18.6. Act 1 is no dearer than it was, and Act 3 is meant to be. Measure each again once it is built.

## Left out, and why

- **The Eel in the Hold** (what guards its first strike can guard its second). Tried: one thick guard may now take both, so it helps her. Its story page is an Unknown that cannot start a fight yet.
- **Torpedo Ray** (whoever strikes it is numb next turn). A turn skipped.
- **Snubnosed Eel** (it strikes from inside her biggest, as hard as that one). Good, and the first spare for Act 3; it asks nearly what the Swallower asks.
- **Spider Crab** (soft every third turn, when it sheds). The second spare. The Snake Mackerel already has a turn to strike in and a turn to guard in.
- **Whipnose** (power and toughness change places). Two sums for every body every turn.
- **Cuttlefish**, and a Cookiecutter bite that lasts. Only a tax.
- **Goblin Shark** (past the first guard). A bigger strike under another name.
- **Alarm Jelly** (each turn it is hurt it calls a kin). Too near the seal.
- **Crown Jelly's ring**, **Deepstaria**. Long turns, and a second hunt about places.
- **The pack that eats its own.** That is Carmine's pack, and belongs to his fight.
- **Whitetip** (once more if it hurt Maren), **Penguin**. A bad turn makes the next one worse.
- **Two hunters in one fight.** The largest job of all, for one or two hunts.

## Where the facts come from

- Barracudinas and the Trieste: <https://en.wikipedia.org/wiki/Barracudina>
- Tiger shark: <https://utmsi.utexas.edu/science-and-the-sea/radio-program/big-appetites/>
- Gannets: <https://www.birdlife.org.za/wp-content/uploads/2022/08/Cape-Gannet_Fact-Sheet-2.pdf>
- Snake mackerel on the Kon-Tiki: <https://www.newworldencyclopedia.org/entry/Kon-Tiki>
- Lancetfish: <https://en.wikipedia.org/wiki/Lancetfish>
- Thresher: <https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0067380>
- Humpback: <https://www.nationalgeographic.com/animals/article/humpback-whales-bubbles-tools>
- Hooded seal, balloon and depth: <https://www.fisheries.noaa.gov/species/hooded-seal>; its drifting, for which rest is one of the reasons proposed: <https://pmc.ncbi.nlm.nih.gov/articles/PMC4106908/>
- Oarfish and its tail: <https://meridian.allenpress.com/copeia/article-abstract/2013/2/356/115230/Systematics-Biology-and-Distribution-of-the?redirectedFrom=fulltext>
- Cookiecutters and submarines: <https://quirkscience.com/films/can-a-cookiecutter-shark-bite-a-submarine/>
- Pilot whales: <https://besjournals.onlinelibrary.wiley.com/doi/10.1111/j.1365-2656.2008.01393.x>
- Black swallower: <https://en.wikipedia.org/wiki/Black_swallower>. It is the gas of the spoiled meal that brings it up; it does not burst.
- Pram bug: <https://en.wikipedia.org/wiki/Phronima_sedentaria>. That Alien's monster comes from it is often said, and nobody shows that its makers said so; the page says "people like to say".
- Rattails at bait: <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00458/full>
- Deep-sea lizardfish: <https://oceantoday.noaa.gov/creaturesofthedeep_bathysaurus/>
- Carrier crab and the sixgill: <https://www.sciencedirect.com/science/article/abs/pii/S0967063711001944>
- Brisinga: <https://echinoblog.blogspot.com/2008/10/brisingids-pt-2-norse-godsdeep-sea.html>; its pincers: <https://www3.mbari.org/expeditions/Northern09/L5/sept3.htm>
- Phantom jelly: <https://www.livescience.com/giant-phantom-jellyfish-spotted>
