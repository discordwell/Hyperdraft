# The pictures of `first`

30 pictures in two lists, in the order they are wanted: `jobs.json` (19: the nine cards, the nine carriages at rest, the Slag Ladle at rest), then `jobs-2.json` (11: the nine carriages at work, the Slag Ladle pouring and struck). The second list is painted from the first one's pictures, so run it after. Everything goes to `raw/` here.

    git lfs pull --include "art-runs/yard-last-train/raw/night-line/**"     the pictures the prompts are given
    python3 yard/tools/art/codex_image.py batch art-runs/yard-last-train/first/jobs.json
    python3 yard/tools/art/codex_image.py batch art-runs/yard-last-train/first/jobs-2.json

Look at each before the second list runs. A card must read at 124 by 61 px, which is its window in the hand, cut from its middle. A carriage must have the bare flatcar's six wheels, all on one line, with nothing below them, and its picture at work the same flatcar in the same place. To paint one again, delete it and run its list again; a carriage at rest that changes takes its picture at work with it. The Slag Run has no place of its own to paint: no fight has one yet, and all of them stand on their act's.

`jobs-3.json` (1) stands alone and can run at any time: the opening's first picture once more, `panel.intro_road`, taller by its sky and with a head and a hat on the great rider nearest to us, which the smoke took. Keep it only if it is better than the one that is there. It goes to `final/night-line/panel.intro_road.webp`; then set `aspect` in `yard/games/last-train/client/intro.ts` to its own width over height (leave it out at 1672 by 941), which `art.test.tsx` holds it to.

## Into the game

1. The game must name them. In `yard/games/last-train/art/tables.ts`: a `car_<id>` row for each carriage in `CARS` (`onFlatcar`, with a line for its work), a line for each card in `CARD_WORDS`, and `slag_ladle` in `art.cast` beside `model_one` (`wide: true, act: 2, height: 1.3`, poses idle, attack, hit). The words are the prompts' own. In `style/poses.json`, `pieces`: `"<id>": ["char.car_{id}.attack"]` for each card. In `client/rail/ride.ts`, `GAITS`: `slag_ladle: "wheels"`. The names here take the foe's key to be `slag_ladle`; if content calls it something else, rename the three files.
2. Cut out, scaled and written as WebP, in a folder apart so that no older picture is made again (needs Pillow, numpy and scipy). From `yard/`:

       node tools/art/finals.ts --game last-train night-line --from ../art-runs/yard-last-train/first/raw --out /tmp/first-finals

   It lists every other picture as missing; that is expected. Copy the 30 `.webp` files, and not its `manifest.json`, to `art-runs/yard-last-train/final/night-line/`. The client serves whatever is there by its name.
3. With all of `final/night-line` pulled from LFS, still from `yard/`: `node games/last-train/art/sizes.ts` measures the figures into `client/sizes.tsx` (it opens Playwright's Chromium), and `python3 games/last-train/art/gear.py` finds each carriage's wheels, so they turn, and writes `client/rail/gear-cuts.ts`. It stops on a carriage without four or six clear wheels: paint that one again. `art/faces.ts` measures the cards' words, not their pictures; `tools/art/cuts.ts` is for places. Neither is needed here.
4. `node_modules/.bin/vitest run -c games/last-train/client/vitest.config.ts games/last-train/client/test/art.test.tsx`, then look at a fight with the nine in the hand and on the train.

Pictures are kept in Git LFS: committing them needs `git lfs install`, and pushing them needs the write key.
