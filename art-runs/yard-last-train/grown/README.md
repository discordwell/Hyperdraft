# The pictures of the grown game

Every card, foe, fitting and rider that has no picture yet, as lists for the painter. The words are in `rows/*.json`, one row a card, foe, fitting or rider, holding only what is its own. `kit.py` adds the text all pictures share, word for word as in the lists of [`../first`](../first/README.md), which came out right at the first try, and writes the lists. The lists are made: change a row, never a list.

    python3 kit.py              every row file
    python3 kit.py roads        one, or several
    python3 kit.py want         lists in the order they are wanted, cut out of all the rows by want.json
    python3 kit.py proof        proof.json against the first lists: the same prompts, but for the changes it names

`rows/x.json` gives `x.jobs-1.json` (cards, carriages at rest, figures standing, fittings) and `x.jobs-2.json` (carriages at work, attacks, hits). The kit refuses a row and says why; a file with a refused row writes nothing. Lists that are written have been read by the painter's own tool, with the painting left out.

## Painting them

395 pictures in 13 sets, wanted in this order. Run a set's first list, look, then its second.

| Lists | First, second | What is in them |
|---|---|---|
| `roads` | 12, 6 | The six cards a whole run is built round |
| `want-01` | 14, 7 | A rare for each of the seven builds: Meltdown, Double-Header, All Aboard!, Ashes to Ashes, Holy Cow, Ghost Car, Herd Instinct |
| `want-02` | 14, 7 | The other seven: Perpetual Mootion, Baggage Car, Gravy Train, Till the Cows Come Home, Cowlossus, Rolling Blaze, Mad Cow |
| `want-03` | 11, 22 | The hard fights' foes, the Brand Inspector first, and the Devil aboard |
| `want-04` | 26, 13 | The four rares for any train, nine uncommon cards |
| `want-05`, `want-06` | 26, 13 each | The other 26 uncommon cards |
| `want-07`, `want-08` | 26, 13 each | The 26 common cards |
| `want-09` | 10, 20 | The Heeler of the first fight, the other foes of Act 1, the first of Act 2 |
| `want-10` | 11, 22 | The other foes of Acts 2 and 3 |
| `want-11` | 23 | Fittings, common and uncommon |
| `want-12` | 21 | Fittings, rare and a boss's, then the nine riders |

`want.json` holds the order. After a change to a row, `python3 kit.py want` writes them all again. A list by family (`python3 kit.py heat`) is only a check on a row file: delete it afterwards, or a picture is asked for twice.

    git lfs pull --include "art-runs/yard-last-train/raw/night-line/**"     the pictures the prompts are given
    python3 yard/tools/art/codex_image.py batch art-runs/yard-last-train/grown/roads.jobs-1.json
    python3 yard/tools/art/codex_image.py batch art-runs/yard-last-train/grown/roads.jobs-2.json

Everything goes to `raw/` here. The second list is painted from the first one's pictures, so look at those before it runs. A card must read at 124 by 61 px, cut from its middle. A carriage must have the bare flatcar's six wheels on one line with nothing below them, and at work it is the same flatcar in the same place. The Brand Inspector, the Heeler and Model T-Bone have pictures under their names already, copies of the Brand Hand, the Hound and Model One; these are their own, and replace them. A pink machine must be pale, as strawberry milk is: the Devil's raspberry is the same hue, only darker. To paint a picture again, delete it and run its list again; one that was painted from it goes with it.

## Into the game

The steps of [`../first/README.md`](../first/README.md), "Into the game", hold, with these differences:

- The pictures are cut out with `--from ../art-runs/yard-last-train/grown/raw`.
- In `art/tables.ts` a carriage is a line of `enamelled`: its machine is the row's `car`, the sentence on its height and `painted`, its last argument is `work`. The paints are called azure (blue), bone (white), ash (black), lemon, jade and pink there. A card's line in `CARD_WORDS` is the row's `card` with what stands behind it; a foe is a row of `art.cast`, as `slag_ladle` is; a fitting is `relic.<id>`. `brand_inspector`, `heeler` and `town_model` have no row there yet, since their pictures were copies: give them one, and measure all three again.
- A rider is one picture, `char.<id>.idle`, like Buck's.

## Writing a row

`rows/roads.json` is the example. A row has `kind`, `id` (the game's), `name`, and:

| Kind | Its parts | Gives |
|---|---|---|
| `card` | `paint`, `night`, `card`, `car`, `foot`, `high`, `long`, `painted`, `work`; if wanted `behind`, `also` | `card.<id>`, `char.car_<id>.idle`, `char.car_<id>.attack` |
| `foe` | `like`, `who`, `look`, `parts`, `idle`, `attack`, `hit`; if wanted `wide`, `unlike`, `again` | `char.<id>.idle`, `.attack`, `.hit` |
| `rider` | `like`, `who`, `look`, `idle`; if wanted `wide`, `unlike` | `char.<id>.idle` |
| `icon` | `object` | `relic.<id>` |

A card:

- `paint`: blue, white, yellow, green, black (smoke lilac on the train) or pink. `night`: the act whose night stands behind the subject: 1 violet, 2 iron blue, 3 bottle green. Spread them, so that a hand is not of one colour. The kit doubts blue on 2, green on 3, and lilac or pink on 1.
- `card`: the subject, large, in the middle, four fifths of the picture's height. Say `{colour}` where it wears its paint. What stands behind it is added; `behind` replaces that sentence. `also` hands the painter a kept picture for somebody in it: `"cow"` (the black-and-white one), `"cows"`, `"imp"`, or `{"file", "words"}` for another in `raw/night-line`.
- `car`: "A ... car: a flatcar carrying ...", at rest. Front is screen-left. `foot`: what stands on the deck, a noun without "the" (`"dome"`), or a list of plurals or several (`["blasting box", "milking stool"]`). `high`: 0.5, 0.75, 1 or 1.5 times the flatcar's own height; 1.5 is as tall as the canvas lets it be. `long`: `half`, `two thirds` or `three quarters` of the deck.
- `painted`: which parts wear the paint, as `{paint}`, once, and what the others are.
- `work`: the frame of the blow, going on from "At work:" ("the lid flung back ..."). Only what is there at rest moves, light and flame aside. That the flatcar stays still is added.

A foe:

- `like`: `machine`, `train` (side-on, on the line), `imp` (and any person), `horseman`, `animal`: which kept picture it is painted beside, how it is framed and which way it faces. A rider may be a `cow` too. `cows` is several of them in one figure, and may be a foe; each can look her own way, so the pose must say which. `devil` is the Devil himself, painted from his own picture. `unlike`: what the kept one has and this one has not ("with no boiler and no arms").
- `who` follows its name: "Slag Ladle, one of the works' own machines". `look` is its shape, then its colours; `{raspberry}` in it, at the end of a sentence or between commas, is the Devil's mark, which every foe wears. `parts`: what must stay the same in every pose, with commas.
- `attack` goes on from "the contact frame of", `hit` from "struck from screen-left:". Which way it faces is added. `wide`: true if it is wider than tall.

An icon's `object` is one thing, known at 40 px.

What the kit cannot see: whether the thing says what the card does, whether it is one shape, and whether it would make somebody smile.
