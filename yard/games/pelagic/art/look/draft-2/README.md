# Pelagic · The engraved deep

From `yard/`, make all pictures and masks and time the live fight in software GL with one command.

```sh
node games/pelagic/art/look/draft-2/render.ts --time
```

The output is in `art-runs/yard-pelagic/style/draft-2/` at the repository root. The supplied
`render.ts` runs the browser. `page.ts` lists jobs and composes their layers. `tsconfig.json`
extends the yard's strict settings.

## Making another picture

Pass a `Tableau` from `tableaux.ts` and a three.js renderer to `stage` in `stage.ts`. The camera
looks straight down the Z axis. An actor's x, baseline and bounding width are pixels measured
from the top left. Roll and yaw are radians. Set `face` to −1 to look left. The distance list is
drawn once. The cast moves with `frame(seconds)`. Call `flatten()` to take a still and `dispose()`
when changing pictures. The fight uses a cropped live canvas over a cached plate. Its mask uses
the same vertices and expanded contours.

- `forms.ts` sweeps profiles, fluted fins, lenses, arms and strokes.
- `batch.ts` groups fight geometry by shader and supplies joint transforms for each animation frame.
- `figures.ts` fits and places each rig. `motion.ts` holds pose and departure data.
- `cephalopods.ts` builds Maren and the pack. `fish.ts` sweeps the fish profiles.
- `visitors.ts` folds Agnes’s cloak and opens or closes the giant’s eye.
- `hunters.ts` articulates the gulper’s pouch and the two sets of toothed jaws. `shells.ts` builds the isopod and crab.
- `whale.ts` builds the rolled whale and the colonies on its exposed flank.
- `remains.ts` builds the skull, spine, ribs and colonies of earlier whale falls.
- `engraving.ts` shades the curved meshes, cuts lines in surface coordinates and inks their edges.
- `water.ts` rules the water, sunbeams and silt.
- `glow.ts` drifts snow and sparks and caches fixed blooms at quarter resolution.
- `rock.ts` builds the layered stone. `places.ts` arranges ledges, vents, sea fans, shoals and jellies.
- `gifts.ts` builds the card effects. `cards.ts` sets the six sample cards into arched frames.
- `print.ts` draws the marks and type. `keepsakes.ts` draws the seven objects.
- `hud.ts` places the fight controls. `sheet.ts` lays out the parts.
- `chart.ts` holds the twelve rows of ledges and the routes between them.
- `run.ts` draws the paths, stops and key. `home.ts` draws the letter outlines and buttons.
