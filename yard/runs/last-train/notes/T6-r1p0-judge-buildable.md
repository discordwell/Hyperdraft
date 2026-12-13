# T6 r1 p0, judge-buildable: notes

Lens: whether each draft can be built in this engine and proved by its checks.

- Lane: yard-trunk-lanes/last-train/graphics. Scratch: yard-trunk-lanes/last-train/scratch/T6/r1/p0/judge-buildable.
- Late notes read at start: LN209 to LN225, LN275 to LN278 (21 rows).
- Read the three seat reports (draft-1 Night Line, draft-2 Under the Green Moon, draft-codex Malachite Grade).
- Open ask to my lane's subject: T6-train-figure (graphics to harness), filed by draft-2.

## Screens opened (all 30, both sizes), by eye

- draft-1 (Night Line): strongest by eye. Violet/rose night, painted engine in slate with jade lining, cars painted by role (lemon coal, azure hammer, jade salvage/dining). Train fills the rail edge to edge; foes alongside on a plain near ground at larger scale; one foe aboard on a flatcar. Chips over each car, lemon brackets on the targeted car. Run chart: soot way taken, lit open ways, washed-out shut ways with red discs, engine on her stop; some stop names are crossed by lines (Cud Junction, Lowing Bend, Tally Point). Home: painted cab, Daisy whole, Clinker, two buttons. Steerworks backdrop is the busiest plate. Every screen leads violet: three acts look alike in hue.
- draft-2 (Green Moon): flatter, code-drawn places; the moon moves act to act (high, horizon, below). Engine plum with raspberry wheels; cars sage/silver, small. Train fitted to 70% width, foes ahead on the rail at 1.5x scale. Order numbers under cars. At 1024 the engine is small and Daisy's head tiny. Run chart: clear, half the sheet empty. Home: plain code cab, one button. Places differ by act (violet, azure, lime).
- draft-codex (Malachite Grade): oil-painted engine in brown/brass-olive, muted green grade, low chroma; engine and cars small and dark, cars near-black and hard to tell apart at 1024; pink intent tags carry words ("Rear car", "Track", "Engine"). No top run bar, no draw/discard piles, no chips over cars, only one bracket under the acting car. Home has no Daisy and no button. Run chart is Act 3, with the painted rider at the end; clean but thin lines.

## Measured (outputs in my scratch folder)

- `pnpm yard art check` on each draft's finals and screens: d1-final, d1-screens, d2-final, d2-screens, dc-pictures, dc-screens (.txt). d1 and d2 finals read (hue pass, consistency pass). draft-codex's pictures FAIL: 32 of 32 names the check cannot place, no manifest; its printed readings came from a scratch alias catalogue.
- screen.py on all 30 screens (screen-measure.jsonl, screen-table.txt). Drafts' printed numbers reproduce; draft-1's outline differs on three rows, its worst (18.8 / 14.6%) the same.
- Tallest figure as a share of the screen's height, from the masks (tallest.txt): at 1024x768 draft-1 0.198, 0.201, 0.155; draft-2 0.143, 0.155, 0.126; draft-codex 0.128 on all three. `screen.figure-size` (gate at T7 and after) has its line in harness/checks/screen/figure-size.check.ts; all three are under it, draft-1 by the least.
- readPacket on each document (packet.txt): draft-2 parses (scenery fails by design: places drawn in code); draft-1 fails on a missing heading; draft-codex has no core block.
- parsePosePlan (poses.txt): draft-1 ok; draft-2 fails (hyphens in `code`); draft-codex has no pose plan file.

## The engine, read

- shell game.ts: StageFigure has its own feet, height, art key and kind; beats include turn, attack (blow, shot, throw), pose, arrive from left or right, defeat. So each car can be a stage figure today. A melee blow travels along x only (director.ts).
- StageTable.backdrop is one picture (cover-cropped) or one drawing in code (SVG for the stage's size). It does not move. A figure is one picture a pose: no layers, no turning wheels.
- RunMap takes a backdrop picture, glyphs by kind and inks by part (taken, ahead, open, shut, course, stop, here): all three charts fit it.
- Client template table.tsx: the hand's band is 214 design px with whole cards; draft-1's near lane (feet at 74.5%) and cut hand do not fit it at 1024x768.
- Research look.md section 7 sizes the train at eight carriages and the locomotive across the narrowest box (114 x 38 px each). draft-1's cars are 14.7% of the width each and the engine and tender 35%: four cars fill the rail.

## Order through my lens

1 draft-1, 2 draft-2, 3 draft-codex. Late notes re-read here: 21 rows, none new.

## Report written

- `run/results/T6/r1/p0/judge-buildable.md`. Order: draft-1, draft-2, draft-codex.
- Shared gap named for the synthesis: no draft composes the research's eight-car train; all fights are under the figure gate's line; the train's motion has no route in the shell.
- Filed no ask (a judge writes its report and notes only). Named for the synthesis: a motion ask to harness, and that nothing asks each card for its car (LN222-holder is open).
- Late notes re-read before finishing: 21 rows (LN209 to LN225, LN275 to LN278), none new.
