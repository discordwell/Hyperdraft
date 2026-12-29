# Minecraft

Two bases of nine squares face each other down three lanes: the **forest**, the **hills** and the **cave**. Mobs stand in the lanes. You are a figure on the board yourself, with 20 health and a Bed to wake in. Bring the other player down to no health with no Bed left, or fill them with 8 oil.

## The rules

**Your turn.** You draw a card (you begin with five; the first player's first turn draws none, and the second player begins with one more wood and one more stone). Then, in any order: act once with your own figure, use each of your mobs once, play cards and craft while your materials last.

**You act once a turn.** Put your figure down on

- the ground of a lane, to **mine** it. What you mine yourself gets one deeper, and gives more the next time;
- something in a lane, to **strike** it: for 1, or for what your weapon deals.

You stand there until your next turn. With no guard in that lane, the other side may strike you past your walls.

| Lane | first | then | from then on |
|---|---|---|---|
| Forest | 2 wood | 3 wood | 4 wood |
| Hills | 2 stone | 2 stone, 1 iron | 2 stone, 2 iron |
| Cave | 1 iron, 1 redstone | 1 iron, 2 redstone | 1 iron, 2 redstone, 1 diamond |

**Workers** mine too, at the depth you have dug, and add something of their own. Each lane is mined once a turn by each side.

**Mobs** act from the turn after they come: strike, work, or step to the lane beside (stepping uses the turn up, unless the card says otherwise). A mob that has acted is tired: it does not guard until your next turn. So every mob either strikes now or stands guard.

**A strike goes down its lane until it is used up.** While an awake enemy mob stands there it must be aimed at one. What is left goes on into the base: the front square of that column, the middle one, the back one, then the player. A mob that is struck hits back with its attack, and so does one you strike yourself.

**Light and dark.** By day the forest, the hills and both bases are lit. The cave never is. At night nothing is. A torch lights the lane it stands in, for both sides, or its square of a base and the squares beside it. Two rounds of day, two rounds of night.

- **Folk** come into lit lanes, and work only there.
- **Monsters** come into dark lanes, and at night onto any dark empty square of the other base. From there they strike the player past every wall. Mobs in that column's lane, and the player, can strike them back.
- Some monsters burn at daybreak where it is lit.
- A torch in a lane can be struck out, by a mob or by you.

**Your base.** Blocks and buildings stand on its nine squares and are your armour. **Crafting** needs no card: a Torch for 1 wood, a Wall of 4 health for 2 stone, an Iron Sword for 1 wood and 2 iron, with which your own strike deals 3.

**The Bed.** When you would fall you wake in it with 20 health, without your gear, and the Bed is gone. A hit down the hills reaches it when nothing stands before it. Oil does not care about Beds.

At most four mobs of a side in a lane, ten cards in hand. Materials are kept from turn to turn. An empty deck costs you nothing but the draw.

## What a turn asks of you

Where do I go: for what I lack, for what they are about to do, or where it is safe to stand? Which mobs strike and which stay awake? What is lit when it gets dark, theirs and mine?

## The five decks

- **Builder**: a village. Workers, walls and buildings that pay every turn; then golems and a Beacon that make every villager a soldier.
- **Miner**: you do the fighting. Dig deep and fast, come up with a diamond sword and armor, and let the Warden or the Ender Dragon clear the way.
- **Raider**: monsters for every purpose: creepers through walls, spiders over them, phantoms past the guards, and anything at all into a base left dark.
- **Compleated Dominion**: hard, cheap bodies, some with oil, that force bad trades until a praetor arrives. Eight oil ends it with the Bed still standing.
- **Box of Horrors**: a dark that fights for you. It puts out torches, takes cards and materials, and has things that cannot be guarded against or even aimed at while no light falls on them.

The other seven decks of the old game are in the code and are not dealt.

## What the board must show

- The three lanes with both sides' mobs, who is tired and who guards, and both bases behind them as three by three squares.
- The sky: day or night, and how many turns until it changes. Which lanes and which squares are lit now.
- Both figures, and where they stand. Both Beds.
- What each lane's ground gives you now and one deeper, and whether you have mined it this turn.
- Health, oil, materials, gear and own strike of both players.
- Before you let go: what this does, with the numbers before and after.
- Every card of the hand whole and with its name, on phones too: up to ten of them. What it costs stands in the upper left corner, one material under the other on a phone held sideways, for a neighbour covers any other place.
- The first hand in the middle, each card with its sentence (`first-hand.css`), until somebody presses; where each of its cards has been in a first hand on this browser before, it goes down by itself after 1.2 s. In the match itself no sentence: whoever asks for a square or a mob has what they want over their head (`Wants` in `World.tsx`).
- Beside a mob its own one or two sentences. Tired, Worker and Quick are only named there, and explained when somebody asks.

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** it is decided early and goes on long, over after turn 8 of 13 at the median, and once it is over half the turns have nothing left to decide. The decks are even (46 to 54 of 100); Vorinclex, Voice of Hunger is played in 17 ±8 of 100 times it comes to a hand.
- **The bot's weights cannot be made again from the repository** (`W`, `KEY`, `SPECIAL`, `MAT` in `src/ai/minecraft/bot.py`). They were fitted to who won in quick matches, then some were changed by hand; the scripts are on the branch `saved/cards-labs`, `coordinator/reports/next/kept/minecraft/`. Two things made the fit work: ten cards drawn at random in each match got another worth, or a card the bot never plays never gets one; and the weights were judged by matches, not by how well they foretold.
- **A Creeper is worth -6 to the bot, and that is meant.** It goes up with its first strike. When it was worth more alive, a ready one inside a base struck 116 times of 214; now 99 of 113.
- **A Lost Soul is worth 0.7 in the hand beside its price** (`HELD`). At 0 the bot throws it into lit lanes without a torch, at 1.5 it sits on it.
- **Builder against Box of Horrors lies on two sides of even:** the Builder wins 59 of 100 on Hard and 44 on Regular. Whatever the lists, the two levels are 15 to 20 points apart there: count both before you touch either deck. The Builder's one Snow Golem is part of it; with two he won 69 on Hard.
- **Count decks compiled and at the site's speed.** With a sixth of its time Hard plays another game: the Builder won 75 of 100 and the Raider 33.
- **There is no recipe for a Bed.** When there was one, Beds were built by the score and matches stalled. The Bed has 6 health, since one TNT took a Bed of 4 by itself.
- **After a change to `scene/land.js` or to the cameras in `scene/places.ts` run `scripts/minecraft-art/door.mjs` again.** Until the land is built in the browser, and wherever there is no WebGL, a painting of it made by that script stands there, and figures and squares are laid over it.
- **Whatever has the look of a floor square is taken for one to build on.** Beside each base the floor went on for one more square in every row, only to fill the picture, and "Your base is full" was not believed. Now the meadow begins there (`L.edge` in `scene/land.js`).
- **What must be known this turn has to stay on the board.** A refusal is read for about three seconds. Why a worker did not mine in the dark was gone before the player's next look, and it was put down as a lost press. So a lane that nobody can mine any more is pale, and a player who has acted is grey like a tired mob.
- **The music** (`games/minecraft/music.ts`) is written in steps on a ladder of five, G A B D E by day and G B♭ C D F by night, so every tune in it has both skies at once: write a new one in steps too. Under a bar only the bass may leave the ladder. C5 with G5 soon after it on wood is "your turn" and is taken out wherever it comes about; one D4 alone on wood is "their turn", so a bar struck by itself is never that. Near your end one tongue of iron says a low G on and on: no heart, for Depths and Finance have one;
  whatever else is changed among the sounds, G and D are the two notes both ladders have.
- **What a lane gives lies in its rock** (`Gives` in World.tsx), and never over it: there it lay on the lane behind, was read as that one's, and got under numbers, figures and the oil. Five points of one player were this one thing.
- **Nobody in a lane moves because their player comes out** (`standIn` in scene/crowd.ts keeps the place at the ore free): the next press fell on somebody else. On a wide screen all numbers of a lane stand on one line, each under its own; only where a pair has less than `legible` px (`PLATE`) does every second one go a line higher.
- **Whom one aims at stays free:** a figure that is held stands beside whom it will strike and not at the pointer (`Wish` in scene/stage.ts).
- **Three new players, 28 December 2026:** what they ran into and what became of it is in [hands/minecraft.md](hands/minecraft.md), what their six matches say about the decks in [hands/minecraft.balance.md](hands/minecraft.balance.md).

- **Where a striker stops is one rule, `stopsAt` in `scene/stage.ts`**, and the drawing and the camera both ask it. The close picture at the last blow goes only as near as striker and struck are both whole.
- **A blow is shown once** (`foretold` in `scene/stage.ts`): the scene shows the contact, the board tells of it later, on a slow machine much later. Whoever it kills falls from the contact on (`topples`).
- **Without a graphics card the land needs seconds for a new light**: it is worked out, and then painted in many pictures. Sky and figures wait for it, two seconds at most. Figures breathe and flames move only with one; nobody has looked at that on a real machine.
- **How loud a sound is comes from `audio/ladder.ts`; what a mob is made of from `MADE` in `sound.ts`.** A new mob wants a line there, or it has the plain swing.
- **Counted again on 29 December 2026, too few to say anything** (48 matches, 16 judged turn by turn): 4 of 13 turns come after a match is decided, 5 of 13 before. No rule was changed for it.

**Tried, and did not work**

- One world to dig through in place of the three lanes: whoever began won 92 of 100, or half the matches never ended.
- Tuning the bot's weights by small random steps against itself: after 10,200 matches 42 of 100 against the ones set by hand. A second fit on twice the matches: 48 (2,464 matches).
- A third Explore Map in the Miner for his third Strip Mine: 61 of 100 against the Builder on Hard, 39 against the Horrors on Regular.
- Cards that need no dark, so that the Horrors are stuck less: they are, and win 47 of 100 on Regular after 54.
- A wooden sign with one line on it ("Craft an Iron Sword ...") as the way to make the sword on a phone: it lay over the materials and the hand, and nobody took it for a button. Now the first touch shows the price and the new strike where they stand, and the big button says "Craft".
- The held card made see-through so that it hides nothing: neither it nor what lay under it could be read. Now it is small and above the pointer, and the mob stands half seen where it will come.
- Cards of the usual shape, only larger, in the hand of a phone held sideways: they hid the whole cave. Square ones are as readable and hide nothing.
- The sky tied to the moment the new light is worked out: the land still stood in the old one for seconds.
- Naming a bad pairing after 100 matches: two that stood at 64 and 62 came to 56 and 54 after 290.
