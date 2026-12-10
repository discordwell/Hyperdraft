// The plates' stage cuts: facts of a painting the screen needs and the rules
// leave to the art (the screen's asks, yard-screen notes/screen-art-asks.md
// items 1 and 2, 2026-12-04). `pnpm art:finals` writes them into manifest.json
// under `backgrounds[key]`:
//
// - `occluders`: the plate's own foreground, cut as polygons (the desk, the
//   bed, the barrels), which the client draws over every figure upstage of
//   the fight line (bystanders and waiting figures), so a figure stands behind
//   it (ui-v2 D15; shared/assets/catalog.ts ArtManifest.occluders).
// - `ways`: a way's opening (content's `Place.ways[].id`) as one polygon, the
//   figures of a wave that comes in by it drawn inside it and clipped to it
//   while its tell shows (ui-v2 D12).
//
// Each polygon is a list of [x, y] shares of the unmirrored plate; the client
// flips them with a reverse shot. Each plate's cuts were measured on one raw
// image, named by the start of its sha256: a plate painted again drops them
// with a warning until they are measured again, as DRAWN_SCALE does. Measured
// on 2x crops of the 1672 by 941 final with a pixel grid and checked by
// drawing them back over the plate with the case's figures standing behind
// them (art-runs/yard-noir/catalog/B/stage_look.py).

export type Point = readonly [x: number, y: number];
export type Polygon = readonly Point[];

export type StageCut = {
  /** The start of the sha256 of the raw plate the polygons were measured on. */
  readonly raw: string;
  /** The plate's foreground pieces by name; the manifest lists their polygons. */
  readonly occluders?: Readonly<Record<string, Polygon>>;
  /** Each way's opening by its content id. */
  readonly ways?: Readonly<Record<string, Polygon>>;
  /** What was cut, for whom, and how it was checked. */
  readonly why: string;
};

export const STAGE_CUTS: Readonly<Record<string, Readonly<Record<string, StageCut>>>> = {
  B: {
    // The screen's asks 1 and 2 (measured by screen T2), checked here by drawing them back.
    "bg/case/big_sals_back_office": {
      raw: "8c68205dae5d",
      occluders: {
        desk: [[0.269, 0.591], [0.541, 0.591], [0.5425, 0.575], [0.598, 0.564], [0.646, 0.576], [0.6465, 0.591], [0.7, 0.592], [0.727, 0.614], [0.727, 0.635], [0.716, 0.646], [0.716, 0.834], [0.72, 0.836], [0.72, 0.875], [0.269, 0.875], [0.269, 0.84], [0.274, 0.834], [0.274, 0.646], [0.262, 0.634], [0.262, 0.618]],
      },
      why: "The desk with the ledger, top to plinth, for Big Sal waiting behind it (0.50, lift 0.1); the screen's polygon, drawn back: it follows the desk's edge within a few pixels.",
    },
    "bg/case/wine_cellar": {
      raw: "cb8bfa24ff46",
      occluders: {
        barrels: [[0, 0.516], [0.036, 0.512], [0.072, 0.525], [0.105, 0.548], [0.141, 0.559], [0.173, 0.577], [0.194, 0.608], [0.206, 0.659], [0.208, 0.723], [0.202, 0.781], [0.19, 0.818], [0.19, 0.871], [0, 0.874]],
      },
      ways: {
        // The gap under the press as it is (no grate painted): the screen's left edge took in the press's slanted left leg; it now starts at the leg's inner edge.
        drain: [[0.852, 0.789], [0.912, 0.789], [0.912, 0.851], [0.846, 0.851]],
      },
      why: "The two barrels on their cradles, for Bridget among them (0.07), the screen's polygon drawn back; the drain is the dark gap between the press's legs under its platform, where the rats come up (0.90).",
    },
    "bg/case/somebodys_been_in_her_room": {
      raw: "a26f64607a34",
      occluders: {
        bed_head: [[0.169, 0.874], [0.169, 0.497], [0.178, 0.465], [0.19, 0.454], [0.283, 0.468], [0.295, 0.485], [0.299, 0.512], [0.299, 0.767], [0.179, 0.767], [0.179, 0.874]],
        mattress: [[0.189, 0.666], [0.299, 0.65], [0.419, 0.638], [0.502, 0.622], [0.538, 0.638], [0.608, 0.65], [0.608, 0.767], [0.179, 0.767], [0.179, 0.733]],
        bed_foot: [[0.607, 0.875], [0.607, 0.582], [0.617, 0.563], [0.632, 0.556], [0.7, 0.563], [0.711, 0.579], [0.715, 0.604], [0.715, 0.875], [0.706, 0.875], [0.706, 0.767], [0.617, 0.767], [0.617, 0.875]],
        blind: [[0.851, 0.15], [0.971, 0.075], [0.971, 0.165], [0.955, 0.19], [0.935, 0.205], [0.92, 0.215], [0.905, 0.235], [0.89, 0.255], [0.875, 0.255], [0.86, 0.29], [0.852, 0.31]],
      },
      ways: { window: [[0.851, 0.152], [0.971, 0.0765], [0.971, 0.332], [0.851, 0.361]] },
      why: "On the plate as repainted with its doorway (top-up 2), the bed and window did not move (edge fit shift 0, 0), so the screen's bed (head, mattress, foot, cut solid) and window stand, drawn back; the torn blind on the room's side of the glass, its lower edge read from 0.31 at the left up to 0.165 at the right, hides the climbers' upper half. The doorway at the left needs no cut: the landlady (0.04) stands in front of its open door.",
    },
    "bg/case/the_jungle_under_the_viaduct": {
      raw: "9641fba23c6d",
      ways: {
        arch: [[0.597, 0.84], [0.597, 0.38], [0.605, 0.355], [0.615, 0.335], [0.63, 0.31], [0.65, 0.29], [0.67, 0.275], [0.7, 0.25], [0.75, 0.225], [0.8, 0.205], [0.84, 0.2], [0.88, 0.204], [0.92, 0.21], [0.96, 0.222], [1, 0.236], [1, 0.84]],
      },
      why: "The right arch's opening from the pier's face to the right edge, under the arch's curve and down to the floor, where the bulls come in (0.80, lift 0.35): figures at that spot stand against the cream sky through the arch.",
    },
    "bg/case/chalk_on_the_water_tower": {
      // Words-art (2026-12-09): re-pinned to the plate painted again with the boots under the tower; the yard office's
      // window stands where it stood (a crop of both at 4x: within a few pixels), so the polygon is unchanged.
      raw: "e4bf85a3cff8",
      ways: { yard_office: [[0.8, 0.343], [0.822, 0.343], [0.822, 0.4], [0.8, 0.4]] },
      why: "The yard office's one window, dark, in its gable end beyond the fence (the spot 0.80, lift 0.4, is at it); the office's walls below are hidden by the fence and its door is not painted.",
    },
    "bg/case/the_gray_homburg": {
      raw: "858979df74ef",
      ways: { warehouse_door: [[0, 0.378], [0.268, 0.378], [0.268, 0.846], [0, 0.846]] },
      why: "The padlocked double doors in the left wall, both leaves; the case shows this plate reversed, so its spot 0.87 is 0.13 here.",
    },
    "bg/case/a_clean_pair_of_hands": {
      raw: "de4194e46dac",
      ways: { coal_hatch: [[0.026, 0.64], [0.118, 0.64], [0.118, 0.828], [0.026, 0.828]] },
      why: "The small iron coal door low in the left wall, frame and leaf; the case shows this plate reversed, so its spot 0.93 is 0.07 here.",
    },
    "bg/district/flats": {
      raw: "f616be571fd2",
      ways: { cellar_door: [[0.022, 0.535], [0.129, 0.535], [0.129, 0.848], [0.022, 0.848]] },
      why: "The cellar doorway at the foot of the brick wall, painted in top-up 2 for the School on Cable Street (the Professor comes in by it, 0.08), its open door inside the frame. Top-up 4 painted the plate again to its bottom edge; measured again on a 2x grid crop (looks/topup4/cuts/flats_cellar.png): the doorway stands where it stood, the same polygon.",
    },
    "bg/case/rats_in_the_coal_cellar_act1": {
      raw: "b85642e86ded",
      ways: {
        chute: [[0.853, 0.638], [0.92, 0.62], [1, 0.606], [1, 0.838], [0.853, 0.838]],
        coal: [[0.085, 0.838], [0.119, 0.787], [0.156, 0.758], [0.202, 0.73], [0.234, 0.705], [0.28, 0.673], [0.321, 0.656], [0.372, 0.648], [0.418, 0.636], [0.464, 0.628], [0.496, 0.622], [0.538, 0.648], [0.579, 0.685], [0.62, 0.726], [0.657, 0.771], [0.694, 0.808], [0.74, 0.838]],
      },
      why: "The case shows this plate reversed: the chute's spot (0.08, lift 0.1) is the wooden coal bin at the right edge here, the only thing there (the hatch high in the wall is far above it); the coal's spot (0.62) is the heap, cut along its top, read with the band's levels stretched.",
    },
    "bg/case/the_paddy_wagon_act1": {
      raw: "fb44f363ec25",
      occluders: {
        lamp_post: [[0.029, 0.02], [0.04, 0.02], [0.043, 0.13], [0.047, 0.16], [0.043, 0.19], [0.044, 0.6], [0.05, 0.625], [0.048, 0.66], [0.048, 0.832], [0.02, 0.832], [0.021, 0.66], [0.019, 0.625], [0.027, 0.6], [0.028, 0.19], [0.025, 0.16], [0.028, 0.13]],
      },
      ways: { wagon: [[0.728, 0.42], [0.763, 0.42], [0.763, 0.75], [0.728, 0.75]] },
      why: "The lamp post stands on the kerb in front of the drifter when he is moved to 0.06 (his feet a step upstage, the post's foot on the floor line); the wagon's way is its narrow rear door, the wave's spot (0.76, lift 0.1) at its edge.",
    },
    "bg/case/dips_on_the_trolley_act1": {
      raw: "525edf73befb",
      ways: { trolley_door: [[0.838, 0.433], [0.893, 0.433], [0.893, 0.7], [0.838, 0.7]] },
      why: "The trolley car's door near its right end, its windowed leaves from the roof's lower edge to the step, where the motorman's friend boards (0.86, lift 0.12).",
    },
    "bg/case/ninth_street_shakedown": {
      raw: "c52ce6b12d6c",
      occluders: { telephone_pole: [[0.932, 0.021], [0.952, 0.021], [0.955, 0.45], [0.959, 0.86], [0.931, 0.86]] },
      why: "The telephone pole's shaft, its foot on the street in front of the collector and his Mugger waiting by it (0.93); the crossarms are above every head and left out.",
    },
    "bg/case/shell_game_act1": {
      raw: "add5735a857e",
      occluders: {
        lamp_post: [[0.059, 0.02], [0.072, 0.02], [0.074, 0.56], [0.078, 0.575], [0.075, 0.6], [0.076, 0.7], [0.082, 0.715], [0.087, 0.735], [0.087, 0.848], [0.039, 0.848], [0.039, 0.735], [0.045, 0.715], [0.05, 0.7], [0.059, 0.6], [0.05, 0.575], [0.058, 0.56]],
      },
      why: "The lamp post the beat cop leans on while he waits (0.07): its foot is on the pavement's edge, in front of him a step upstage; the bracket and lamp are above every head and left out.",
    },
    "bg/case/a_truck_off_pier_nine_act1": {
      raw: "1bf6e639439b",
      ways: { cab_window: [[0.466, 0.619], [0.522, 0.636], [0.522, 0.695], [0.466, 0.684]] },
      why: "Not a way of content's today: the cab's side window, for the driver while he is in the cab (beats 1 and 2). A standing figure's head stays on the 40% line whatever its lift (yard-screen stand.ts), and this window is at 62 to 70% of the height, so the driver shows in the cab only if the screen draws him inside this polygon as it draws a way's figures.",
    },
    // Art-acts (2026-12-05): the ways and occluders Acts 2 and 3's designs name, measured on grid crops
    // (looks/acts/cuts/*.png) and drawn back over each plate with its figures (looks/acts/cuts/_checks.png). The way ids
    // are the designs' (`mirror`, `service_door`) or the designs' words where they give none (kitchen door, front door).
    "bg/case/last_call_at_the_gilded_bell": {
      raw: "4071a6df8459",
      occluders: {
        coat_check_shelf: [[0.107, 0.556], [0.251, 0.556], [0.251, 0.586], [0.107, 0.586]],
        coat_check_door: [[0.118, 0.612], [0.243, 0.612], [0.243, 0.782], [0.118, 0.782]],
      },
      ways: {
        kitchen_door: [[0, 0.355], [0.085, 0.36], [0.085, 0.75], [0, 0.755]],
        front_door: [[0.93, 0.36], [1, 0.35], [1, 0.78], [0.93, 0.78]],
      },
      why: "Dot stands behind the coat-check hatch (0.12, act2-staged §4): its shelf and half-door are drawn over her, the dark hatch between them left open so she shows through it. The kitchen swing door at the left edge is Out the back's subject (Augie forces it at 0.10); the front door at the right edge is where the raid's waves and Benny (0.96) come in.",
    },
    "bg/case/the_civic_improvement_ball": {
      raw: "64ce398f51d3",
      ways: {
        mirror: [[0.746, 0.79], [0.746, 0.26], [0.77, 0.225], [0.811, 0.205], [0.852, 0.225], [0.876, 0.26], [0.876, 0.79]],
        service_door: [[0.942, 0.34], [1, 0.34], [1, 0.8], [0.942, 0.8]],
      },
      why: "act3-staged §3.1: the gilt mirror's glass (0.86) is the way the rupture wave walks out of and where fx.mirror_door lies in the dark beat; the service door at the far right (0.96) is the staff's way in. The glass is measured inside the carved frame, its arched top included.",
    },
    "bg/case/under_crown_hill": {
      raw: "85d2ddcea547",
      ways: { mirror: [[0.786, 0.74], [0.786, 0.21], [0.81, 0.165], [0.862, 0.139], [0.914, 0.165], [0.938, 0.21], [0.938, 0.74]] },
      why: "act3-staged §3.9: the silver mirror on the right wall, the Landlord's door: the Guests from Below come out of it, fx.mirror_door lies on it and scene.landlord leans behind it. Measured inside the sick-gold frame, its arch included.",
    },
    "bg/case/ashworth_study": {
      raw: "ca0ac79188bb",
      ways: { mirror: [[0.399, 0.133], [0.616, 0.133], [0.616, 0.377], [0.399, 0.377]] },
      why: "act3-staged §3.6, Ashworth's Mirrors: the gilt mirror over the hearth (0.50, lift 0.45) shows dark in Act 3, fx.mirror_door over it, and the Guests come out of it. The dark glass inside the frame.",
    },
  },
};
