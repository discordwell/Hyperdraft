# What the screen asks of the art

Written by the screen's builders for the run that owns the finished art (`art-runs/yard-noir/final/B`, its `manifest.json`). Each entry says what the screen would draw, why it cannot today, and the data that would let it. The client draws nothing it would have to guess.

## 1. A way's opening, as a polygon (2026-12-04, screen T0)

**Draws.** ui-v2 D12: a wave that comes in by a way (the room's window, the cellar's drain) stands its figures in the way while its tell shows, "darkened to a fifth of their value with a thin yellow rim, clipped to the window or doorway", so they read as people at the glass and not as holes.

**Today.** The rules say where a way is (`Place.ways[].at`, a spot) and the tell's door chip stands there. Where the window's glass or the drain's mouth is in the picture is a fact of the painting, not of the rules, so it is not in the content (the maintainer's ruling for screen T0). With no shape the client draws no figures at a way; a wave's waiting figures (`stage.waiting`, Big Sal behind his desk) are drawn as they are.

**Asked.** In the manifest, beside the occluders: `backgrounds[key].ways[wayId]`, the way's opening as one polygon, a list of `[x, y]` shares of the unmirrored plate (as `occluders` are), the figures drawn inside it and clipped to it. Wanted now, for the two ways Act 1 has:

| Plate | Way | The opening | A first guess at the polygon, from the 1672 by 941 plate |
|---|---|---|---|
| `bg/case/somebodys_been_in_her_room` | `window` | The glass of the window at the right, under the torn blind, where the pickers climb in off the fire escape (Somebody's Been in Her Room: the second picker on turn 2, the last wave on turn 4 or 5). | `[[0.86, 0.11], [0.965, 0.085], [0.965, 0.37], [0.86, 0.385]]` |
| `bg/case/wine_cellar` | `drain` | The drain under the wine press at the right, where the rats come up (the cellar's last wave and the room's trickle). The plate paints no drain; the cut would be the floor's shadow under the press. | `[[0.84, 0.80], [0.98, 0.80], [0.98, 0.87], [0.84, 0.87]]` |

The guesses were read off the plates by eye; the art run's cut is the real one. A case that later gains a way (`Place.ways`) gets a line here when it does.

## 2. The plates' occluders (2026-12-04, screen C3)

Asked first in `screen-core-asks.md` item 5 and restated here so the art run has one list: `backgrounds[key].occluders`, polygons the client draws over every figure upstage of the fight line. Wanted: the desk of `bg/case/big_sals_back_office` (Big Sal waits behind it), the bed of `bg/case/somebodys_been_in_her_room`, the barrels of `bg/case/wine_cellar` (Bridget stands among them).
