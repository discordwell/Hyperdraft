# Last Train: the art handoff, started by hand (2026-12-14)

The owner asked on 2026-12-14 for the handoff of Last Train's art to Codex to start now, by hand, ahead of the slice
stage (brief 5.45, row LN374; the standing handoff is brief 5.44, row LN371). This page is what the art needs to
start. The slice stage (T7) still follows the tuning stage (T5) and builds the working screen; the real layout and
beat samples are written to the shared file when it has.

## What is still moving

The content is in tuning. A card's numbers will move. A few cards may be added, renamed or dropped, and the pool
widens in the stages after the first stop. So paint in this order, the steadiest first:

1. The fixed cast and the train: Daisy (`player`), the Devil on foot and riding (`villain`, `devil_rider`), the stoker,
   the herd, the engine, the empty car and the caboose.
2. The three places, the title and the two world logos.
3. The sixteen foes (three poses each: idle, attack, hit).
4. The cards' pictures and their cars, then the fittings. `last-train-art-handoff.json` is made again when T5 ends,
   and what changed is written to the shared file.

## What to read

| What | Where |
|---|---|
| The look, the colours by role, the cast by silhouette, the fight's layout, the prompt blocks | `docs/yard/last-train/style/packet-night-line.md` |
| Everything the slice needs pictured, with what exists | `yard/notes/last-train-art-handoff.json` |
| The style sample's finished pictures (51, LFS) | `art-runs/yard-last-train/final/night-line/` |
| The sample's art table: each figure's and car's shape in words, and the frames | `yard/games/last-train/art/tables.ts` |
| The poses painted and the moves made in code | `yard/games/last-train/style/poses.json` |
| The story, its people and its pictures | `yard/games/last-train/bible/story.ts`, `bible/screens.json`, `docs/yard/last-train/story/synthesis.md` |
| Cards, fittings, foes and fights as the engine holds them | `yard/games/last-train/content/` |
| The game as text, to play it | from `yard/`: `pnpm play --game last-train --seed 1` |

## Counts on 2026-12-14

| Kind | In the content | Pictured in the sample |
|---|---|---|
| Cards (a card's picture) | 32 | 6 |
| Cards (the card's car at rest; a car that fires also has an attack pose) | 32 | 8 |
| Fittings | 15 | 1 (`headlamp`) |
| Foes (idle, attack, hit) | 16 | 0 under the content's ids |
| Places | 3 acts | 3 (one each) |
| Story pictures | | 4 panels |

Eleven of the sample's pictures carry ids the content does not use (`brand_hand`, `hound`, `model_one`, `bell`,
`big_whistle`): the sample was painted before the content named its own. The json lists them under
`sampleFinalsUnderOtherIds`. The content's ids are the ones the client reads.

## Keys and sizes

A picture's key is `card.<id>`, `relic.<id>`, `char.<id>.<pose>`, `bg.<place>.<line>` or `panel.<id>`, and a card's
car is the figure `car_<card id>`. For the 3D stage (LN328, LN330): the scene's figures list the train left to right
as `engine`, then `car_<card id>` or `car_empty` for each place, then `car_caboose`; Daisy's figure has art `player`;
and before each attack beat comes a pose beat on the acting figure whose pose is the acting card's id.

## The owner's rulings on the look

- The train is the hero of a fight: the engine side-on and whole, fully rendered, heading screen-left, one painted
  car a card, the caboose last (LN221, LN222).
- The packet says nothing is near black and nothing is orange: iron is slate blue, the Devil's engine has raspberry
  driving wheels, and Daisy's cars are lemon, azure, jade and bone white. The owner has said before that designs
  default to orange and black.
- The game's title is Last Train. The title screen draws it as a logo in the look of a transit agency's wordmark:
  slanted heavy letters with one simple mark, in its own lettering and artwork that copy no real agency's (LN311,
  LN312).
- CowTrain (the railway Daisy steals her engine from) and CowTrans (the authority behind the line and the roads)
  are the world's names. Each has its own cow-themed logo, drawn where such a body would paint it: engines, tickets,
  signs and notices (LN305, LN308).

## Open, for whoever paints

- Five cards have the paint `ash` (`open_her_up`, `ash_hopper`, `clinkers_rake`, `spark_shower`, `blowdown`), which
  the packet does not give a colour: it names lemon, azure, jade and bone white. Pick one inside the packet's rules
  and name it in the shared file.
- `cinder` and `ear_tag` are junk cards with no paint and no car.
- Whether the finished art is flat pictures on the 3D stage, built models, or both is the painter's call with the
  owner; the slice's 2D fallback reads the keys above either way.

## Where the work lands

Cut a branch from `origin/yard-trunk`, commit there, and name the commit in the shared file. Pictures go under
`art-runs/yard-last-train/final/night-line/` (LFS) by the keys above; stage code under
`yard/packages/shell/src/cinema/volume/` and `yard/games/last-train/client/skin/`. The harness merges the branch.
