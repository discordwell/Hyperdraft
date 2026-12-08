# The founder's screens: the parity table

Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-08.
The theme names a second reference game besides Slay the Spire: the
block-world founder, Minecraft (`genre.md` calls it the founder). DESIGN 2.2's
T1 row asks for a parity table when the theme names one, and DESIGN 6.6 says
what it is for: at T2 and G2 every line is marked present, or absent with its
reason [read: genre I2]. This file shows the rows of `parity.json` as a table.
The two hold the same rows; `parity.json` is the data.

A reference game is read for its reasons (L80), so each row says what the
player can do on a screen and also what need it meets (`serves`). "Absent,
because" is a fair mark when delve meets that need another way, or chooses not
to [read: genre I2, DESIGN 6.6].

A row names an affordance and its need, never the founder's interface look:
no slot counts drawn as a look, no icons, no colours, no names that belong to
one game (LN7). Where the founder's form of a thing is its own, `genre.md`'s
"Belongs to one game" table names it and the word to use instead [judged:
this unit's rule, from the architect's shape B].

**Population.** Java Edition 26.3, the current release by the wiki's version
template on 2026-12-08; Bedrock 26.66 only where a row says Bedrock. Survival
mode at Normal difficulty, the default. Every page was read at minecraft.wiki
through its api.php on 2026-12-08; `parity.json` gives each row's page
revision. A wiki describes the game as shipped. No screen was seen in play
[read: genre R96, R75 to R95].

**Tags.** Each row's affordances and words at rest are [read] from the pages
its Source column names, unless the row says otherwise. Each Serves line
carries its own tag: [read] when a source states the reason, otherwise
[inferred] from the row's rules or [judged]. Source ids are `genre.md`'s
References.

## 1. The screens

The seventeen rows below are [read: genre R5, R12, R13, R19, R75 to R95, R107,
R108], with the tag of each Serves line given in the line. The first ten are
the screens a survival player meets in the first hours; the next four are the
ones the material ladder reaches; the last three are the first-time hints, the
end of the main line, and the pause menu.

| Screen | Affordances | Words at rest | Serves | Source |
|---|---|---|---|---|
| Starting a world | name the world; choose the mode: survival, hardcore (one life) or creative; choose one of four difficulties, Normal by default; type a seed or leave it random; choose the world type; turn built places on or off; add a chest of starting gear (off by default); set the game rules before the world exists | three tab names (Game, World, More), each option's label and its current value, the default name 'New World'; in Bedrock, one line under each mode | Lets the player set how hard the run is, and whether a death is final, before it starts; a seed lets a world be replayed or shared [inferred from the options]. | genre R75, R13 |
| First-time hints | six hints in turn, as small boxes in a corner: move, look around, find a tree, break a log, open the inventory, craft planks; each hint but the last two has a bar that fills as the player does it; a hint goes when it is done, and the next comes by itself; in Java, once the planks hint is done, no hint shows again in any world on that device | a title and one line on each hint, such as 'Craft wooden planks / The recipe book can help' | Teaches the first chain of crafts inside the real world, with no tutorial level, then leaves the player alone [inferred from the list and its end]. | genre R76 |
| The world, with its bar and meters | a quick bar of held items along the bottom (the inventory's bottom row), chosen by number keys or the scroll wheel; an off-hand slot beside it; health and food meters above the bar; armour points when armour is worn; breath under water; an experience bar with the level as a number; the held item's name shows for a moment after switching; active effects as icons at the top right, flashing as they run out; a boss bar at the top with the boss's health, in boss fights and raids; small boxes in a corner for new recipes and goals reached; no clock or map among the screen's elements: the time is read from the sky, or from a clock or a map held as an item | none but numbers: the experience level and stack counts; the held item's name for a moment after switching | Keeps the body's state and the tools in reach on screen at all times, so danger is read at a glance and nothing is opened to check it; the boss bar marks a fight unlike the others [inferred from the elements]. | genre R77, R84 |
| Inventory and its small grid | see everything carried: storage rows, the quick bar, four armour slots and the off-hand; wear armour by putting it in its slot; armour anywhere else does not protect; craft any recipe that fits a 2 by 2 grid, with no station; open the recipe book beside the grid; move, split and merge stacks by click, drag and shift-click; most items stack to 64, tools do not stack; hover any item for its name and enchantments; the player's own figure, in the kit it wears | not stated by the source; names show on hover | Lets the player check and change the kit and make small things anywhere [inferred]. The founder's maker wanted it brief: 'for checking stats, checking what your character looks like, and modifying your kit', with crafting kept out so players would not 'spend too much time in there' [read genre R107]; the shipped game kept a small grid in it anyway [read genre R78]. | genre R78, R107 |
| Crafting table and recipe book | a 3 by 3 grid that makes every recipe, including those too large for the inventory's grid; a recipe book: tabs by kind (all; tools, weapons and armour; building; food and other things; circuits), a search by name, and a switch to show only what can be made now; click a recipe to lay it out in the grid; it shows red when materials are missing; shift-click fills the grid with every material held; a recipe unlocks when the player first holds one of its materials, with a small box in a corner; a few unlock on other events | names on hover; nothing else stated by the source | Shows what can be made from what is held, so each find points to the next craft with no guide outside the game [inferred from the unlock rule and the 'craftable' switch]. | genre R79, R80 |
| Furnace | fuel in the lower slot, the thing to smelt or cook in the upper one; one item every 10 seconds; a unit of fuel burns out in full once lit, even when nothing is left to smelt; a coal smelts 8 items; if the fuel runs out part-way, that item is left unchanged; the recipe book lists what can be smelted; a lit furnace gives light | 'Furnace', or the name given to it at the anvil | Turns raw finds into metal and food over time, and wastes fuel on small loads, so the player batches the smelting and plans around the wait [inferred from the fuel rule]. | genre R81, R80, R90 |
| A chest | store 27 stacks; two chests side by side join into one large chest of 54; move items between chest and inventory by drag or shift-click; double-click moves every item of one kind; a chest named at the anvil shows that name on its screen; chests holding loot are found in many kinds of built places in the world | 'Chest', 'Large Chest', or its given name | A store at home: what is carried drops at a death and vanishes after five minutes, what sits in a chest stays [inferred from genre R12 and R82]. The founder's maker added chests so that items could be stored 'without them vanishing' [read genre R108]. | genre R82, R12, R108 |
| Sleeping and the night | use a bed at night or in a thunderstorm to skip to morning after about 5 seconds; refused while a monster is within 8 blocks across or 5 up or down, with a message; any damage wakes the sleeper, and so does a bed destroyed under them; using a bed, even by day, sets where the player comes back after a death; after three days without sleep, a flying night creature can come; a bed used outside the home world explodes; a clock, an item, shows day and night on a dial | nothing until refused or set: 'You can sleep only at night or during thunderstorms', 'You may not rest now; there are monsters nearby', 'Respawn point set'; a 'Leave Bed' button while in bed | Lets the player choose to skip the night's danger or stay out in it, but only once the area is clear, and makes the bed the home a death returns to [inferred from the rules]. The night is 8 min 20 s of a 20-minute day [read genre R5]. | genre R83, R84, R5 |
| Death and respawn | a death screen with the cause of death and, in Java, the score; two buttons: Respawn and Title Screen; respawn at the last bed used, another respawn block, or the world's spawn; everything carried drops where the player died and vanishes after five minutes; experience is lost; part of it drops as orbs (7 points a level, at most 100); every effect is cleared; in hardcore: 'Game Over!' and a return only as a spectator; a charm held in hand cancels the death | 'You Died!' ('Game Over!' in hardcore), the death message, the score in Java, the two buttons | Says what killed the player, then puts them straight back with a run to their dropped things against a clock; the loss is the pack, not the world [inferred from genre R12; genre section 5]. The founder's maker chose vanishing drops for the frame rate and 'to encourage picking stuff up' [read genre R108]. | genre R12, R13, R108 |
| Goals screen | opened from the pause menu or a key; five tabs of goal trees: the main line, the worse place, the far place, adventure, and farming and animals; drag to see branches; hover a goal for its name and one line; shows each earned goal's path and up to two goals ahead; nine goals stay hidden until earned; three kinds, each with its own frame: plain, goal and challenge; a small box and a chat line when one is earned ('Advancement Made!', 'Goal Reached!', 'Challenge Complete!'); most give experience; goals can be earned in any order; 126 in all | the tab icons; an empty screen reads 'There doesn't seem to be anything here... :('; names and lines show on hover | In a game with no set goal, shows the next few steps and a main line, so 'what now?' has an answer that is not forced [inferred]; the wiki calls it a way 'to gradually guide new players' [read genre R85]. | genre R85, R86 |
| The map | a map is an item crafted from paper; a locator map, made with a compass, also shows the player as a pointer; held while walking, it draws the surface around the player, north up; it does not show caves; each map covers a fixed square of the world, not centred on the player; zoom out, copy and lock it at a cartography table, up to 16 times the area; mark a place by using the map on a placed banner: the mark takes the banner's colour and name (Java); maps bought from a trader point to a far built place; held in the off-hand it shows small; in Bedrock a world can start with one | none: the map is a picture, with banner names on it | Finds the way home and records where things are, but the player must make it and walk the land to fill it; until then getting lost is part of the game [inferred]. Two of the twelve first-night stories coded in genre section 7 end with a shelter lost [read genre R19]. | genre R88, R19 |
| Enchanting | put a tool, weapon, armour piece or book and some lapis in the table; three random offers appear, each with a level the player must have and a lapis cost of 1 to 3; hovering an offer shows one of the enchantments it will give, not all of them; the player must hold the level shown but pays only 1 to 3 levels; bookshelves set around the table raise the offers; 15 reach the top offer of 30 levels | each offer's line of glyphs, which mean nothing, and its level number; one enchantment's name on hover | Turns experience from fights and mining into power as a gamble the player half sees: the price in full, one part of the prize [inferred from the hover rule]. | genre R89 |
| The anvil | combine two items of one kind: their wear adds up and their enchantments carry over; repair an item with its own material, a quarter of its durability per unit; put an enchanted book's enchantments on an item; rename any item; the result waits in the output slot, with its cost in levels, before the player takes it; a red X over the arrow when the items cannot combine; refused as 'Too Expensive!' above 39 levels; each use raises that item's next cost, doubling it; the anvil wears down: chipped, then damaged, then gone | the cost in levels, the name field, and 'Too Expensive!' when refused | Lets the player keep and improve one favourite item instead of replacing it, and shows the result and its price before committing; the rising price ends the improving [inferred from the work penalty and the cap]. | genre R90, R91 |
| Trading | use a trader with a job to open its list of offers; it stops walking while the list is open; every trade is paid, or pays, in one currency; an offer runs out and comes back when the trader works, up to twice a day; a sold-out offer is marked; each trade gives both sides experience; a trader rises through five ranks, shown by a badge and a bar, gaining up to two offers a rank (Java); a trader that has never traded can lose its job and change its offers; the first trade fixes them for good; prices rise with demand and fall with the player's standing, which trading, curing a trader or defending its village raises and harming traders lowers; a wandering trader has no ranks; some goods come only from trade | the trader's job and rank; each offer as item pictures and counts | A second road to things the player cannot find or make, paid with surplus; a trader that grows with use rewards coming back to one place [inferred from the rank rule]. | genre R92 |
| Smithing: the ladder's top step | three slots: a template, the item and the material; an empty slot shows the outline of what fits; the last tier is an upgrade of a gem-tier item: it keeps its enchantments, name and wear, and costs no experience; the upgrade template is found only in ruins in the worse place; one can be copied with seven gems; the same table puts decorative trims on armour, with a preview on a stand figure | slot outlines; names on hover; nothing else stated by the source | Makes the top of the ladder pay off old effort: the best item is the old one raised, not a new one that throws its enchantments away; the worse place guards the template [inferred from the upgrade rule and where the template is found]. | genre R93, R94 |
| Winning: the closing text and credits | after the last boss dies, its exit opens; entering it rolls a long text (7 min 38 s), then the credits; speed it up or skip it; shown only on the first entry; then the player returns to their spawn and the world goes on | the scrolling text and the credits | Marks the end of the main line and says that it was the end, but keeps the world, so finishing is not quitting [inferred]. | genre R95 |
| Pause and statistics | the pause menu stops the game in single-player and opens the goals screen, the statistics and the options; statistics in three lists: general counts, items (mined, crafted, used, broken, picked up, dropped) and creatures (killed, killed by); the items list sorts; Java only, as Bedrock has no statistics screen | button labels; the statistics are labelled numbers | Lets the player stop safely, and shows what their world has added up to [inferred]. | genre R86, R87 |

## 2. What the table shows

- **Three screens let the player look before spending.** The recipe book lays
  a recipe in the grid and shows it red when materials are missing; the anvil
  holds its result and its cost in the output slot until taken; the enchanting
  table shows each offer's full price and one of its enchantments [read:
  genre R80, R90, R89]. This is the need behind the first game's owner rows on
  peeking at an upgrade and looking before buying (DESIGN 9, L118, L119)
  [inferred: from the three rows and genre I2].
- **The founder sets no goal on any screen but the goals screen.** The hints
  end with planks, the goals can be earned in any order, and the closing text
  returns the player to the same world [read: genre R76, R85, R95]. Its maker
  asked in 2009 whether survival needed a goal at all, and first tried a score
  [read: genre R104, R105, R97]. A YARD run has a written story and an end
  (BRIEF 5.14), so delve answers "what now?" with its map and its story, not a
  goals tree; the goals screen's need is still a line to mark [inferred: from
  genre I1 and the rows].
- **Every loss is the pack.** Death drops what is carried, on a five-minute
  clock; a chest keeps what is stored; the bed sets where a death returns
  [read: genre R12, R82, R83]. Delve's version of the pack at risk is fork F2
  in `genre.md` [read: genre section 11].
- **The ladder's top step upgrades; it does not replace.** The late-metal
  item is the gem-tier item raised, enchantments kept, and its template is
  found only in the worse place [read: genre R93, R94]. The anvil's rising
  price is the brake on improving one item [read: genre R90]. Both bear on the
  spike of LN10's bench draft (the last tier's jump) [inferred].
- **The screen carries no clock.** Day and night are read from the sky, or a
  clock held as an item [read: genre R77, R84]. The owner forbade a clock
  inside fights; a day on the map is fork F4 [read: genre section 11].

## 3. Limits

- **Read, not played.** Each row is the wiki's account. Words at rest that the
  pages do not state are written "not stated by the source" [read: the rows].
  T2 or G2 checks those in play before marking them [judged].
- **One edition.** Rows are Java's. Bedrock differs where a row says so: it
  has achievements in place of the goals screen, no statistics screen, and a
  starting-map option [read: genre R85, R87, R88].
- **First hours and the ladder only.** Brewing, the worse place's and far
  place's own screens, multiplayer and creative mode are not rows. The
  architect's list set the scope [read: the architect's report, unit 3].
- **The founder's look is out on purpose.** Its bar, meters, fonts and icons
  are one game's own (LN7). The rows say what the player can do, and
  `genre.md`'s "Belongs to one game" table says what is not ours [judged].

## How to check

```
python3 -c "import json; d=json.load(open('docs/yard/delve/research/parity.json')); print(len(d['screens']['rows']))"
```

It prints 17 [counted: the rows of `parity.json`]. Each row's `checked` names a page and a revision; that page at
that revision, read through minecraft.wiki's api.php
(`action=parse&prop=wikitext&oldid=<revision>`), states the row.
