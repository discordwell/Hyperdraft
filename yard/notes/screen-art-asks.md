# What the screen asks of the art

Written by the screen's builders for the run that owns the finished art (`art-runs/yard-noir/final/B`, its `manifest.json`). Each entry says what the screen would draw, why it cannot today, and the data that would let it. The client draws nothing it would have to guess.

## 1. A way's opening, as a polygon (2026-12-04, screen T0)

**Draws.** ui-v2 D12: a wave that comes in by a way (the room's window, the cellar's drain) stands its figures in the way while its tell shows, "darkened to a fifth of their value with a thin yellow rim, clipped to the window or doorway", so they read as people at the glass and not as holes.

**Today.** The rules say where a way is (`Place.ways[].at`, a spot) and the tell's door chip stands there. Where the window's glass or the drain's mouth is in the picture is a fact of the painting, not of the rules, so it is not in the content (the maintainer's ruling for screen T0). With no shape the client draws no figures at a way; a wave's waiting figures (`stage.waiting`, Big Sal behind his desk) are drawn as they are.

**Asked.** In the manifest, beside the occluders: `backgrounds[key].ways[wayId]`, the way's opening as one polygon, a list of `[x, y]` shares of the unmirrored plate (as `occluders` are), the figures drawn inside it and clipped to it. Measured on the plates themselves (screen T2, 2026-12-04: each read off a 2x crop of the 1672 by 941 final with a pixel grid, then drawn back over the plate to check; good to about 5 px, so the art run checks and writes them):

| Plate | Way | The opening | The polygon |
|---|---|---|---|
| `bg/case/somebodys_been_in_her_room` | `window` | The window's glass inside its frame, at the right, where the pickers climb in off the fire escape (Somebody's Been in Her Room: the second picker on turn 2, the last wave on turn 4 or 5). The frame leans with the room's slope: its top runs down to the left. The torn blind hangs over the glass's upper half, on the room's side: a figure in the glass stands behind it, so the blind (its lower edge from (0.852, 0.42) up to (0.97, 0.21)) belongs in `occluders` if the art run wants the climbers half hidden by it. | `[[0.851, 0.152], [0.971, 0.0765], [0.971, 0.332], [0.851, 0.361]]` |
| `bg/case/wine_cellar` | `drain` | The plate paints no drain. The way's spot is 0.9 (content), under the wine press at the right; the dark gap between the press's legs, under its platform, is where a rat would come up. Either paint a drain grate on the floor there or cut the gap as it is. | `[[0.845, 0.789], [0.912, 0.789], [0.912, 0.855], [0.835, 0.855]]` |

A case that later gains a way (`Place.ways`) gets a line here when it does.

## 2. The plates' occluders (2026-12-04, screen C3; measured by screen T2)

Asked first in `screen-core-asks.md` item 5 and restated here so the art run has one list: `backgrounds[key].occluders`, polygons the client draws over every figure upstage of the fight line (`shared/assets/catalog.ts` `ArtManifest.occluders`; flipped with a reverse shot). Measured as item 1's are (a 2x crop with a pixel grid, drawn back over the plate to check, good to about 5 px):

| Plate | What | Who stands behind it | The polygons |
|---|---|---|---|
| `bg/case/big_sals_back_office` | The desk with the ledger on it: the top's back edge, the book, the lip, the panelled front and the plinth to the floor. | Big Sal while he waits (ruling 2: "Sal stands behind the desk"). | `[[0.269, 0.591], [0.541, 0.591], [0.5425, 0.575], [0.598, 0.564], [0.646, 0.576], [0.6465, 0.591], [0.700, 0.592], [0.727, 0.614], [0.727, 0.635], [0.716, 0.646], [0.716, 0.834], [0.720, 0.836], [0.720, 0.875], [0.269, 0.875], [0.269, 0.840], [0.274, 0.834], [0.274, 0.646], [0.262, 0.634], [0.262, 0.618]]` |
| `bg/case/somebodys_been_in_her_room` | The iron bed in three parts: the head frame, the mattress with its side rail, the foot frame. Under the rail the floor shows between the legs, so a figure's legs behind the bed show there. The frames are cut as solid outlines; the wall between their bars is cut with them (a finer cut, bar by bar, is the art run's choice). | Anyone upstage between 0.17 and 0.72 (today the landlady stands in the doorway at 0.03, ruling 2; a later staging may put her by the bed). | head `[[0.169, 0.874], [0.169, 0.497], [0.178, 0.465], [0.190, 0.454], [0.283, 0.468], [0.295, 0.485], [0.299, 0.512], [0.299, 0.767], [0.179, 0.767], [0.179, 0.874]]`; mattress `[[0.189, 0.666], [0.299, 0.650], [0.419, 0.638], [0.502, 0.622], [0.538, 0.638], [0.608, 0.650], [0.608, 0.767], [0.179, 0.767], [0.179, 0.733]]`; foot `[[0.607, 0.875], [0.607, 0.582], [0.617, 0.563], [0.632, 0.556], [0.700, 0.563], [0.711, 0.579], [0.715, 0.604], [0.715, 0.875], [0.706, 0.875], [0.706, 0.767], [0.617, 0.767], [0.617, 0.875]]` |
| `bg/case/wine_cellar` | The two barrels at the left on their cradles, as one outline to the floor. | Bridget among the barrels (mock 2). | `[[0, 0.516], [0.036, 0.512], [0.072, 0.525], [0.105, 0.548], [0.141, 0.559], [0.173, 0.577], [0.194, 0.608], [0.206, 0.659], [0.208, 0.723], [0.202, 0.781], [0.190, 0.818], [0.190, 0.871], [0, 0.874]]` |

## 3. Story sizes the art's own height gets wrong (2026-12-04, screen T2)

**Draws.** Each figure at its story size, a share of the detective's height (`shared/layout/figures.ts`): the manifest's `characters[id].height` over Augie's 0.42.

**Today.** The task after screen look 1: "a sewer rat stands as high as the detective's hip in the cellar ... a big rat is knee-high at most". The manifest's `sewer_rat.height` is 0.168, which draws the rat's visible body at 0.4 of Augie (hip-high; the client measured 136 px beside his 340 at 1440 by 900 with two rats). The client now overrides it with a story size of 0.25 of him (`STORY` in figures.ts, dated), and every other figure keeps the manifest's.

**Asked.**
- `characters.sewer_rat.height`: 0.105 (0.25 of 0.42), so the manifest says what the story says and the override can go.
- The rat's canvas puts its feet anchor (`anchor` 369 of 734) under its hind legs; the body's middle, between its front and hind feet, is near 250. The plate, the chips and the aim's ring stand over the anchor, so they stand under the rat's haunches with its head far to the left of them. An anchor at the body's middle (or a canvas cropped round the body) puts them under the whole rat.
- The other figures were checked against the room: the Jungle Buzzard's 0.315 is a crouching man (0.75 of Augie standing), Big Sal's 1.2 and the Peacoat's 1.5 are the story's, and the people's (Bridget 0.95, June seated 0.76) fit. No other size is asked.

## 4. Augie facing left, and the room's doorway (2026-12-04, screen fix 2, for screen look 2's defect 5)

**Draws.** ui-v2 D14: Augie facing the subject of the step he works. `screen-core-asks.md` item 7 asks for a step's `faces`; this is the art it needs. Nothing is mirrored (the ruling: B's light comes from the upper left), so a pose that faces left is painted so, with the same light.

**Asked.**
- `char.augie.lips.left` (the wine cellar's *Calm her*: Augie at 0.15 turned to Bridget at 0.07 at his left, his talking hand toward her) and `char.augie.boot.left` (Somebody's Been in Her Room's *Down the stairs*: stepping out at the doorway on the left edge). Framed as their right-facing poses (canvas, baseline and anchor rules as `characters.augie`), painted facing left with the light still from the upper left; manifest keys beside the right-facing ones. The other poses facing left as the content needs them (none asked yet).
- The doorway the landlady stands in (ruling 2: "The landlady stands in the doorway at the left edge"), painted at the left edge of `bg/case/somebodys_been_in_her_room`: today the plate's left edge (x 0 to 0.17) is wallpaper over the wainscot and the floor, with no door, so the landlady stands against a wall and *Down the stairs* has nowhere to go. An open door at about x 0 to 0.1, the stair head going down beyond it, with the landlady's figure (0.04) reading as standing in it.

## 5. Augie's poses facing left, every one the content now asks for (2026-12-05, screen fix 3, for screen look 3's defect 7)

**Draws.** Item 4's ask, grown to the whole act: the content gives eight Act 1 steps `faces: "left"` toward a subject at Augie's left (a person whose painted figure faces right, or a thing at the picture's left edge), and the client turns him only where the manifest lists the pose painted facing left (`characters.augie.poses` holding `"<pose>.left"`, the file `char.augie.<pose>.left`; `resolve.ts leftFacing`). The frozen finals (B-frozen-1205) list none, so in each of these he is drawn facing right with his back to what he works (screen look 3: "Augie talks to the rats, the Buzzard or the wagon cop with his back to the person he is talking to"). Screen fix 3 restaged the steps whose subject could stand at his right (the Paddy Wagon's drifter, Pier Nine's driver: their stand-in figures face left, toward him there; Tar Street's window became Lottie herself); the eight below cannot move, because the person's own figure faces right or the thing is at the left edge.

**Asked.** Four poses painted facing left, framed as their right-facing poses (canvas, baseline and anchor as `characters.augie`), the light still from the upper left (nothing mirrored, the maintainer's ruling of 2026-12-03), manifest keys beside the right-facing ones:

| Pose | The steps (case: step, Augie's spot, his subject at his left) |
|---|---|
| `lips.left` | Down in the Wine Cellar: *Calm her* (0.15, Bridget at 0.07) and *Get her out* (the stairs, Bridget on them); Coffee in the Jungle: *Ask Tuesday about him* (0.16, Tuesday at his fire) |
| `force.left` | The Gray Homburg's reverse shot: *Over the fence* (0.3); The Roofs: *Down the fire escape* (0.08, the escape at the left edge); Rats in the Coal Cellar: *Block the chute* (0.15, the chute at his left) |
| `book.left` | The Gray Homburg: *The bill of lading* (0.24, the crate of mirrors at his left) |
| `boot.left` | Somebody's Been in Her Room: *Down the stairs* (0.12, the door off the left edge; item 4's doorway) |

`lips.left` is the most seen (two cases' first beats, with a person speaking to him), then `force.left`.

## 6. Sneaky Pete's card picture (2026-12-05, screen look 3's defect 10)

**Draws.** `card/sneaky_pete` (catalog row `card.sneaky_pete`), the drink the Jungle's Buzzard and Two Drunks' betting crowd pour into the hand every other turn: a sixth card in two cases' hands. The frozen finals have no `card.sneaky_pete.webp` (`dist/art/B/status.json` lists it drawn), so the hand shows the code's stand-in motif (a stirring rod) beside five painted cards.

**Asked.** `card.sneaky_pete.webp` in the card set's frame and light: a cheap pour of grain alcohol cut with wine, a jelly jar or a chipped tumbler handed across, the bottle unlabelled (story: what a jungle or a dock crowd passes round).

## 7. A second and third figure for the kinds that stand side by side as different people (2026-12-05, screen fix 5, for screen look 5's defect 5)

**Draws.** People the story keeps apart are drawn apart. A named person with his own painting is now drawn as it whatever enemy shows him (`resolve.ts castFigure`: Stanley Kowalczyk as the School's Pickpocket, Fritz Haller as the Anchor's Mugger). The rest have no second figure to be drawn as.

**Today.** One figure a kind, so these stand as twins side by side (frames from `pnpm game:frames` at 55512e2c):
- Somebody's Been in Her Room, beat 2: the two cousins, both `ragpicker` (`run/expert/regular/1056059/7`).
- Dips on the Trolley: "the jostler" and "the lifter", both `pickpocket` (cast names in `content-noir/src/act1/street.ts`), and with the car barn's wave in, four identical green-coat Pickpockets in a row of six (`run/expert/regular/1056003/98`).
- The School on Cable Street, beat 1: Stanley's two lookouts, both `pickpocket` (`run/newcomer/hard/1056024/142`).
- Closing Time at the Anchor: Haller's two friends, both `pickpocket` (`run/expert/regular/1056003/38`).
- Twelve Dollars and a Watch: the two payday pickpockets.

**Asked.**
- Figures `pickpocket_2` and `pickpocket_3` (a dip in a different coat, cap and build from the green-coat one, the same frame and light as `characters.pickpocket`, poses idle, attack, hit) and `ragpicker_2` (a second picker, different coat and sack).
- In the manifest, `casts.pickpocket["the jostler"] = ["pickpocket"]` and `casts.pickpocket["the lifter"] = ["pickpocket_2"]`, and a new `variants` map: `variants.pickpocket = ["pickpocket", "pickpocket_2", "pickpocket_3"]`, `variants.ragpicker = ["ragpicker", "ragpicker_2"]`: the figures an uncast enemy of that kind is drawn as, the nth standing one as the first not already drawn. The client reads `casts` today; `variants` is a few lines in `castFigure` and `parseManifest` when the figures land.

## Answered (art top-ups 2 and 3; on the screen since screen A4, 2026-12-05)

- Items 1 and 2: the manifest's `ways` and `occluders` (14 plates). The screen stands a wave told at a way, and who the room brings in, in the opening, clipped to it (`layout/stand.ts standInOpening`), and the driver in the cab's window (`cab_window`, not a content way); Big Sal, Bridget, the landlady's bed, the torn blind and the lamp posts cut the figures upstage of them.
- Item 3: the rat at 0.105 with its anchor under its body; the client's story-size override is deleted.
- Items 4 and 5: lips, force, boot, book and lens painted facing left, and `look` both ways; the doorway in Her Room.
- Item 6: `card.sneaky_pete`.
- Unasked, used: the Debtor's seven figures and `casts.debtor`, the busts of the five voices, the landlady and the drifter, the driver's and the drifter's own figures, Study's tile.

## Still open from earlier items

- None of items 1 to 6. The voices' figures (`person.desk_sergeant` and the others) are painted but not stood in the picture: a voice speaks from out of it (encounter v2 §7), and its bust shows at its line's head.
