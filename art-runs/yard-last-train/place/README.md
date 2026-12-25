# The pictures once more: the thing at work, in its place

Lists for the painter of what is painted again, one hand and one place: cards whose picture came from a house, a kitchen or a fair, foes and fittings that are flat and cut in facets. The six cards every new one is measured by are Coal Shovel, Steam Hammer, Runaway Boiler, Coupling Rod, Double Shift and Dining Car; the painter is handed two of them with each card. All else, the style, the ground, the deck, the paints, the words that are refused, is [`../grown/kit.py`](../grown/kit.py)'s, word for word. The lists are made: change a row, never a list.

    python3 kit.py                every row, and the lists want.json cuts out of them
    python3 kit.py cards-fair     reads these rows only and says what is wrong; writes nothing

## Painting them

346 pictures in the 20 lists `kit.py` writes; what is painted is named in `want.json`. In this order; each second list is painted from the pictures of the first lists before it, so look at those before it runs.

| Lists | First, second | What is in them |
|---|---|---|
| `shots-01`, `shots-02` | 12, 14 | The pictures that looked alike and are seen oftenest, each from a place of its own (23 December): two scenes of Act 1 and Powder Car, Ash Blanket, Straw Cow, Hay Wagon; two scenes of Act 2 and Open Her Up, Cut Loose, Blowdown, Whistle Stop, Raise the Steaks. Each is asked for twice, the first takes first; the second take is `<name>.b.png` and differs in what its last sentence says |
| `ten` | 10, 5, 1 | The first ten, across all kinds, as painted; then what four of them wait for: Brace's and Full Freight's carriages at work, the Yard Bull and the Outrider striking and hit; Full Freight's at work once more, since the file that came was the old round's |
| `soon` | 9, 1 | What a run shows in its first half hour, before every other list (asked for by the painter, 23 December): Headbutt's card and carriage, Cinder, Full Freight's carriage at work, and the cards Buck holds out. The second list is painted from the first at once |
| `runs` | 3 | The dogs run: the heeler, the hound and the Outrider on his pony, each as one sheet with the four drawings of a stride; one sheet each, so that the four are the same animal. Written by hand: `kit.py` does not know this list |
| `front` | 3 | Three things the pages round the fight stand on: the goods car the title's menu is lettered on, the inside of the Engine Shed, the full moon by itself. Written by hand, not from `rows/`: `kit.py` does not know this list |
| `want-01` | 10, 20 | The foes that were flat, Yard Bull first, then the Hangman Express, the Rail Gang, the Company Town and the others |
| `want-02` | 25, 14 | Headbutt's and Brace's carriages, then the common cards any train meets: Rivet Gun, Sand the Rails, Axle Grease, Mail Car, Cowcatcher |
| `want-03` | 24, 13 | The other commons, the first uncommons |
| `want-04` | 27, 14 | Uncommons, Ear Tag |
| `want-05` | 31, 15 | The last uncommons, the rares, Stoker's Pride with its card |
| `want-06` | 12, 22 | The foes whose picture was of another place: Cow Tipper, the Chair, the Ice Car, the Turntable, the Night Mail and the others; the opening of Act 3 |
| `want-07` | 20 | Fittings |
| `more-01` | 21, 14 | Headbutt's card, then the other commons that came from a house, a garden or a fair: Branding Iron, Kerosene, Cattle Car, Bull Bar, Milk Run, Ratchet, Cowhand, Well Done, Cow Pie, Graze, the cards of Hot Lunch and Trip Hammer; the Brand Inspector, the Slag Ladle |
| `more-02` | 51, 25 | The Devil on his horse, in his black coat; Her Hook; 23 uncommons and rares; the carriages at work of Dead Man's Switch, Coupling Rod, Double Shift and Runaway Boiler, whose pictures at rest stay (`kept`); nine fittings |
| `curtain` | 1, 1 | The Steam Curtain's carriage once more (25 December): its round dome with a lid that hops on the steam is taken for a pot, so a square tank with a great hand wheel stands in its place; the pipe and the nozzles stay |
| `lasso` | 1 | The Cowhand's carriage at rest once more (25 December): its loop hung down from the iron arm, and small on the page that is a noose; now it is whirled flat over the arm, as on her card. The one at work stays |
| `riders` | 3, 6 | The three Outriders of Act 3 hunt blue, white and yellow carriages and are called so, and all three have one painting: the same rider, pony and stride once more in three colours. The pose and the place on the canvas stay, for their gallop is cut from it |
| `no-pots` | 14, 11 | Before everything else (24 December): what is taken for a kettle becomes another machine out of its own name and rule: Fire Drill a shower, Carry On a travelling case, Kerosene a square tin (its card too), Burnt Ends a candle burning at both ends (its card too), You're Hired a crate for a desk, Spare Parts a driving wheel in the middle, Scalding Jet a hose, Condenser a hood, Flywheel a slide; the riders' camp without its coffee pot, Nell with a grease brush, the Milk Train's can without its handle. Made from the rows once, the three figures by hand: `kit.py` leaves it as it stands |
| `eleven-01`, `eleven-02` | 6 and 3, 16 and 8 | The eleven new cards of 24 December, `rows/eleven.json`: the card's picture and its carriage at rest, then the carriage at work, painted from the one at rest. `eleven-01` is Milk It, Moove Over and Go Down Swinging, which come into the game first; `eleven-02` is the other eight. Until they are painted each card wears a picture put together from ones that are here already |

The painted lists, and those written by hand, are named in `want.json`, `painted`, and stand as they are: the kit never writes one over. A row changed since is asked for again in another list, as Headbutt's card was. `came` names what is painted out of a list that is still open. In a list of `takes` every picture is asked for twice: look at both, give the better one the name without `.b`, and leave the other out (take-in passes over a name with `.b`). `card.x` in a list is x's card alone; its carriage stays where x stands.

The old pictures stand until the new ones are in. A card's picture may go in by itself; a carriage goes in with its picture at work, and a foe with all three of its poses, since the old ones show another thing.

    git lfs pull --include "art-runs/yard-last-train/raw/night-line/**"     the pictures the prompts are given
    python3 yard/tools/art/codex_image.py batch art-runs/yard-last-train/place/want-01.jobs-1.json

To paint a painted picture again, change its row, put its id under another list in `want.json` and run `kit.py`: a picture whose words are no longer those it was painted from is asked for there. Delete the old file, and what was painted from it.

Everything goes to `raw/` here, under the names the game has already, so the results take the places of the old ones: "Into the game" in [`../grown/README.md`](../grown/README.md) holds, with `--from ../art-runs/yard-last-train/place/raw`. A picture's words in `art/tables.ts` change with it.

## What changes with its picture

| Id | Is now | Becomes |
|---|---|---|
| `cold_front` | The Cold Front, foe and fight; "He's melted" in its last line | The Ice Car; "It's melted" |
| `turntable` | its moves Skip a Groove, Slow Number | Round Again, Creep |
| `trestle_foreman` | its move Charge the Sawhorse | Rough Cut |

What stands on wheels has other wheels now. The Ice Car, the Chair, the Turntable, Model Two, Model T-Bone and the engine and both vans of the Night Mail roll on their own, the Rail Gang stands on its own hand car, and the Hangman's engine, the Hook Car and the Town are cut again, and so are the Slag Ladle and Her Hook: `client/rail/foes.json` and `gear.ts` hold what was measured on the old pictures. Coyote's attack is one of its two running strides, so it has no flash. The Slag Ladle is painted facing left like every foe here; it stands ahead of the train and pours toward it, so its three pictures are mirrored when they go in, as the old ones were.

## What a picture must be

1. **On her train, beside its line, or in the Devil's stockyards, works or desert, at night.** One that could hang in a house, a kitchen, a fair or a harbour is wrong.
2. **What the card does, seen,** as the card reads today.
3. **A joke is a cow's or a train's,** and comes from what she does with the thing.
4. Daisy is brown and white with a yellow tag. Other cows are the herd.
5. A card reads at 124 by 61 px: one subject, large, the place behind it quiet. A fitting reads at 40 px: one object, no place. A carriage is known by its outline at 120 px, and carries what its card shows.

## Writing a row

`rows/ten.json` is the example. The parts are those of `../grown/README.md`, "Writing a row", but for these:

A **card** has `night`, `paint`, `place` and `card`, and gives `card.<id>`. With `car`, `foot`, `high`, `long` and `painted` it gives the carriage at rest too, and with `work` the carriage at work. Without `night`, `place` and `card` it gives the carriage alone.

- `shot`, `small`, `light`, in place of `place`: a card seen from somewhere of its own, as every card not painted before 23 December 2026 is. `shot`: where our eye is, and how near. `card`: who does what with what. `small`: the two or three shapes it still is at the size of a stamp. `light`: the hour, where the light comes from, the ground and how far one sees: it ends the order, so no two orders end alike. Before a new one is written, look at what its neighbours in the same rarity have: from in front, from behind, from above, from below, through something, near, far, the moment just caught. One plain thing seen from the side is right where it reads best, in at most one card of four, and never twice in one rarity in the same light. In all up to 1650 characters. What matters stands in the middle half of the width, since a card's window shows no more on a reward, and never at the top left, where its cost and its name lie. `other`: what a second take has otherwise.
- `kept`: a carriage whose picture at rest stays, by its file in `raw/night-line`, instead of `car` and what goes with it: with `work` it gives the carriage at work, painted from that picture.
- `card`: who does what with what, large, and how high it stands in the picture. Up to 1100 characters with its place. `{colour}` where something wears the card's paint; it need not.
- `place`: what stands behind, in one line without a verb: "the chimneys and pale furnace mouths of the Devil's steelworks going by". The night's colour and that it is quiet are added.
- `also`: who and what is in it that has a picture already: `daisy`, `engine`, `flatcar`, `caboose`, `clinker`, `imp`, `cow`, `cows`, or `{"file", "words"}` for another in `raw/night-line`. A card that names Daisy or the locomotive without it is refused. Two are good, three the most.
- `measure`: two of the six, if others than the night's own suit it better: `coal_shovel` for somebody at work, `steam_hammer` for a machine, `dining_car` for cows aboard.

A **foe** or a **rider**: `attack` and `hit` may wait until the standing figure has been looked at; put them in the same row then. It is painted beside two or three figures of the round hand, by default the Brand Hand and the Hound, the Devil on his horse, Model One or the engine, by its `like`; `beside` names others (`["brand_hand", "ox"]`). A flat picture is refused there: what players know a foe by, its outline and its colours, is said in `look`. `known`, `{"file", "words"}`, hands over a picture that shows this very foe in the round hand already (the Hangman's engine, the Town of a scene). `group`: several in one figure (the Drovers). The herd and the Devil are painted from themselves, as before; the Devil on his horse is a `horseman`, `known` by the sample of him in his shirtsleeves.

An **icon** is as before. A **panel** is a scene of the story: `refs`, `people` (what each of them shows) and `scene`, which begins with where we see it from and ends with its light. A window wider than the picture cuts its foot, or its top and its foot (client/staged.tsx `PAINTED_LOW`), CONTINUE stands at the lower right, and what is said stands at the speaker's mouth (client/scenes.tsx `MOUTHS`): it needs a quiet place there, and new numbers when the picture changes.

The kit asks about words out of a house or a fair ("is this on her train or beside its line?"). It cannot see whether the picture shows the rule, or whether it could only be this game.
