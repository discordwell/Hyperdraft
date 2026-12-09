// The hub pictures' hotspots, measured on the painted pictures (art-hub, 2026-12-06), as cuts.ts holds the plates':
// each picture's polygons are pinned to the sha256 of the raw image they were measured on, and the finals write
// them into manifest.json's `hub` only while that raw image is the one in place. Every polygon is [x, y] shares of
// the picture, as the manifest writes ways. The design's first layout (hub.design.json, the yard-hub worktree's
// hotspots.json at af5f415f) is what the pictures were painted to; these are where the paint put things.
//
// `hubSpec` is what `pnpm art:catalog B` writes to catalog/B/hub.json for hub.py: the guides' layout and colours, the
// tiles, and each composite's parts.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { HubBox, HubDesign, HubSize } from "./hub.ts";
import { CANVAS, CUT_ROWS, DISTRICT_COLOURS, HUB, HUB_PARTS, MAP_SIZE, OFFICE_SIZE, TILES, hubFile } from "./hub.ts";

export type Pt = readonly [number, number];
export type Poly = readonly Pt[];

/** The map's measured hotspots (the design's names: §3.1, §3.3, §4, §10.3). */
export type MapSpots = {
  readonly raw: string;
  readonly districts: Readonly<Record<string, Poly>>;
  /** Act 1's open corner of Crown Hill, the Ashworths' tradesmen's gate. */
  readonly partial: Readonly<Record<string, Poly>>;
  /** The days off's buildings, each its painted sign or front. */
  readonly buildings: Readonly<Record<string, Poly>>;
  readonly landmarks: Readonly<Record<string, { readonly at: Pt; readonly line?: Poly }>>;
  /** Every Act 1 case's pin, inside its own district and no other (checked). */
  readonly where: Readonly<Record<string, { readonly district: string; readonly spot: Pt }>>;
};

/** The office's measured hotspots: the design's twelve things, the window panes' box, the door glass's box, where arrivals land. */
export type OfficeSpots = {
  readonly raw: string;
  readonly hotspots: Readonly<Record<string, Poly>>;
  /** The box the act's window view is drawn in, behind the painting (whose panes are clear). */
  readonly window: HubBox;
  /** The door's frosted pane, where the visitors' silhouettes stand. */
  readonly doorGlass: HubBox;
  /** The wall map's paper, where the client may draw the day's pins in miniature. */
  readonly wallMap: Poly;
  /** Where each arrival prop lands and how tall it is drawn, as shares of the office picture. */
  readonly props: Readonly<Record<string, { readonly at: Pt; readonly height: number }>>;
};

/** A shop's counter, measured: its front (drawn over the host), its top (where the wares lie) and where the host stands. */
export type ShopSpots = {
  readonly raw: string;
  readonly counter: Poly;
  readonly top: Poly;
  /** The removal's place (§5.2): Sorkin's ticket spike (PAWN IT), Rosa's slate of tabs (WIPE THE SLATE). */
  readonly removal: Poly;
  /** The host's figure (manifest `people[person]`): the middle of the feet at x, the baseline at `feet`, `height` the figure's height, all shares of the picture. */
  readonly host: { readonly person: string; readonly x: number; readonly feet: number; readonly height: number };
};

export type HubSpots = {
  readonly "map/harrow"?: MapSpots;
  readonly "office/base"?: OfficeSpots;
  readonly "shop/pawnshop"?: ShopSpots;
  readonly "shop/gilded_bell"?: ShopSpots;
};

/** Measured per style (art-hub notes, "Hotspots"). */
export const HUB_SPOTS: Readonly<Record<string, HubSpots>> = {
  B: {
    "map/harrow": {
      // Measured 2026-12-06 on the composite (raw/B/map.harrow.png): the districts traced by their colour families
      // (catalog/B/hub_districts.py), the rest read on grid crops (looks/hub/measure/grid_*.png) and checked by
      // catalog/B/hub_mapspots.py: every pin and building inside its own district and no other, the gate inside the Hill.
      raw: "f31cb4fda7ce",
      districts: {
        flats: [[0.354, 0.664], [0.235, 0.648], [0.202, 0.634], [0.0, 0.661], [0.0, 0.063], [0.454, 0.079], [0.465, 0.092], [0.462, 0.105], [0.439, 0.117], [0.402, 0.192], [0.421, 0.377], [0.411, 0.459], [0.365, 0.589], [0.362, 0.651]],
        narrows: [[0.549, 0.885], [0.0, 0.885], [0.0, 0.663], [0.202, 0.634], [0.343, 0.664], [0.354, 0.664], [0.363, 0.65], [0.374, 0.668], [0.431, 0.672], [0.452, 0.692], [0.478, 0.7], [0.533, 0.776], [0.556, 0.87]],
        lantern_row: [[0.494, 0.728], [0.472, 0.694], [0.452, 0.692], [0.431, 0.672], [0.369, 0.664], [0.362, 0.649], [0.361, 0.605], [0.411, 0.459], [0.421, 0.377], [0.402, 0.212], [0.405, 0.184], [0.439, 0.117], [0.504, 0.074], [0.459, 0.061], [0.539, 0.059], [0.554, 0.074], [0.559, 0.172], [0.576, 0.206], [0.585, 0.313], [0.615, 0.405], [0.616, 0.443], [0.608, 0.555], [0.59, 0.625], [0.568, 0.66], [0.508, 0.698]],
        cut: [[0.642, 0.885], [0.551, 0.885], [0.556, 0.87], [0.533, 0.776], [0.495, 0.727], [0.496, 0.713], [0.512, 0.694], [0.577, 0.65], [0.603, 0.587], [0.616, 0.417], [0.585, 0.313], [0.584, 0.262], [0.593, 0.272], [0.652, 0.278], [0.752, 0.326], [0.794, 0.437], [0.787, 0.555], [0.776, 0.582], [0.735, 0.635], [0.737, 0.743], [0.696, 0.81], [0.676, 0.873]],
        crown_hill: [[0.697, 0.895], [0.643, 0.884], [0.676, 0.873], [0.696, 0.81], [0.737, 0.743], [0.735, 0.635], [0.776, 0.582], [0.787, 0.555], [0.793, 0.519], [0.793, 0.429], [0.77, 0.385], [0.759, 0.337], [0.745, 0.32], [0.652, 0.278], [0.588, 0.268], [0.576, 0.206], [0.559, 0.172], [0.56, 0.114], [0.554, 0.074], [0.545, 0.062], [0.752, 0.063], [0.785, 0.051], [0.841, 0.065], [1.0, 0.061], [1.0, 0.884], [0.758, 0.885]],
      },
      partial: { act1_crown_hill_gate: [[0.56, 0.085], [0.665, 0.085], [0.665, 0.205], [0.58, 0.215]] },
      buildings: {
        office: [[0.277, 0.525], [0.323, 0.525], [0.323, 0.575], [0.277, 0.575]],
        pawnshop: [[0.188, 0.475], [0.232, 0.475], [0.232, 0.525], [0.188, 0.525]],
        morgue: [[0.012, 0.68], [0.095, 0.68], [0.095, 0.79], [0.012, 0.79]],
        gilded_bell: [[0.48, 0.45], [0.53, 0.45], [0.53, 0.53], [0.48, 0.53]],
        library: [[0.38, 0.55], [0.445, 0.55], [0.445, 0.67], [0.38, 0.67]],
        athenaeum: [[0.878, 0.15], [0.979, 0.15], [0.979, 0.26], [0.878, 0.26]],
      },
      landmarks: {
        kessler_viaduct: { at: [0.18, 0.325], line: [[0.0, 0.371], [0.099, 0.342], [0.18, 0.325], [0.417, 0.312]] },
        water_tower: { at: [0.073, 0.21] },
        jungle: { at: [0.165, 0.37] },
        gasholder: { at: [0.323, 0.179] },
        ragman_loft: { at: [0.206, 0.283] },
        pier_nine: { at: [0.275, 0.82], line: [[0.275, 0.72], [0.27, 0.9]] },
        anchor: { at: [0.24, 0.72] },
        fish_market: { at: [0.4, 0.73] },
        morgue: { at: [0.055, 0.735] },
        bell_sign: { at: [0.5, 0.49] },
        ledger_building: { at: [0.51, 0.17] },
        bank: { at: [0.525, 0.33] },
        library: { at: [0.4125, 0.61] },
        crown_line: { at: [0.6375, 0.65], line: [[0.564, 0.86], [0.6375, 0.65], [0.717, 0.477], [0.78, 0.386]] },
        union_hall: { at: [0.585, 0.68] },
        sluice_gate: { at: [0.57, 0.865] },
        tunnel_mouth: { at: [0.782, 0.377] },
        clock_tower: { at: [0.79, 0.09] },
        athenaeum: { at: [0.927, 0.208] },
        ashworth_house: { at: [0.585, 0.125] },
        hill_trolley: { at: [0.87, 0.6] },
      },
      where: {
        somebodys_been_in_her_room: { district: "flats", spot: [0.13, 0.55] },
        night_court: { district: "flats", spot: [0.26, 0.6] },
        fulton_street_at_dawn: { district: "flats", spot: [0.16, 0.59] },
        the_jungle_under_the_viaduct: { district: "flats", spot: [0.165, 0.37] },
        wine_cellar: { district: "crown_hill", spot: [0.62, 0.175] },
        ashworth_study: { district: "crown_hill", spot: [0.585, 0.13] },
        closing_time_at_the_anchor: { district: "narrows", spot: [0.24, 0.72] },
        chalk_on_the_water_tower: { district: "flats", spot: [0.073, 0.21] },
        the_gray_homburg: { district: "narrows", spot: [0.42, 0.79] },
        a_clean_pair_of_hands: { district: "narrows", spot: [0.055, 0.735] },
        ninth_street_shakedown: { district: "flats", spot: [0.36, 0.47] },
        smoke_over_tar_street: { district: "flats", spot: [0.07, 0.49] },
        sorkin_writes_everything_down: { district: "flats", spot: [0.21, 0.44] },
        big_sals_back_office: { district: "flats", spot: [0.11, 0.45] },
        twelve_dollars_and_a_watch: { district: "flats", spot: [0.3, 0.4] },
        the_school_on_cable_street: { district: "flats", spot: [0.34, 0.57] },
        the_roofs: { district: "flats", spot: [0.206, 0.283] },
        sorkins_vault: { district: "flats", spot: [0.206, 0.283] },
        the_ledger_cage: { district: "flats", spot: [0.206, 0.283] },
        shell_game_act1: { district: "flats", spot: [0.37, 0.52] },
        rats_in_the_coal_cellar_act1: { district: "flats", spot: [0.05, 0.54] },
        a_truck_off_pier_nine_act1: { district: "narrows", spot: [0.32, 0.86] },
        two_drunks_swinging_act1: { district: "narrows", spot: [0.26, 0.75] },
        the_paddy_wagon_act1: { district: "flats", spot: [0.14, 0.25] },
        the_ragmans_cart_act1: { district: "narrows", spot: [0.35, 0.78] },
        coffee_in_the_jungle_act1: { district: "flats", spot: [0.25, 0.45] },
        dips_on_the_trolley_act1: { district: "flats", spot: [0.31, 0.61] },
      },
    },
    "office/base": {
      // Measured 2026-12-06 on the composite (raw/B/office.base.png) on grid crops (looks/hub/measure/grid_office_*.png);
      // the window box is the keyed panes' own box.
      raw: "c0e892027a5b",
      hotspots: {
        door: [[0.008, 0.085], [0.162, 0.085], [0.162, 0.872], [0.008, 0.872]],
        letter_slot: [[0.045, 0.735], [0.12, 0.735], [0.12, 0.785], [0.045, 0.785]],
        wall_map: [[0.2, 0.062], [0.578, 0.062], [0.578, 0.49], [0.2, 0.49]],
        calendar: [[0.606, 0.096], [0.7, 0.096], [0.7, 0.378], [0.606, 0.378]],
        window: [[0.732, 0.043], [0.983, 0.043], [0.983, 0.594], [0.732, 0.594]],
        cot: [[0.72, 0.625], [1, 0.625], [1, 0.926], [0.72, 0.926]],
        lamp_books: [[0.15, 0.49], [0.29, 0.49], [0.29, 0.745], [0.15, 0.745]],
        deck: [[0.253, 0.738], [0.322, 0.738], [0.322, 0.81], [0.253, 0.81]],
        // Story v3 (2026-12-08): the office thing four_dollars is now blotter, Ida's carbon, at the same place.
        blotter: [[0.33, 0.674], [0.456, 0.674], [0.456, 0.728], [0.33, 0.728]],
        notebook: [[0.4, 0.728], [0.537, 0.728], [0.537, 0.84], [0.4, 0.84]],
        case_file: [[0.537, 0.702], [0.645, 0.702], [0.645, 0.833], [0.537, 0.833]],
        telephone: [[0.645, 0.54], [0.703, 0.54], [0.703, 0.748], [0.645, 0.748]],
      },
      window: [0.7587, 0.0822, 0.191, 0.4634],
      doorGlass: [0.039, 0.147, 0.089, 0.331],
      wallMap: [[0.21, 0.09], [0.57, 0.09], [0.57, 0.47], [0.21, 0.47]],
      props: {
        note: { at: [0.085, 0.9], height: 0.05 },
        tag: { at: [0.115, 0.915], height: 0.06 },
        paper: { at: [0.1, 0.935], height: 0.07 },
        chalk: { at: [0.085, 0.56], height: 0.07 },
        // Story v3 (2026-12-08): the carbon in its handkerchief at the bills' place, drawn a third taller than the bills were
        // (0.045), so the lilac paper reads on the office at 1440 x 900 (looks/topup6/in_place/office_blotter_heights.png).
        blotter: { at: [0.393, 0.705], height: 0.06 },
      },
    },
    "shop/pawnshop": {
      // Measured 2026-12-06 on raw/B/shop.pawnshop.png (looks/hub/measure/grid_pawnshop.png): the glass counter's top from
      // its back edge to its front edge, its front below; the ticket spike at its right end.
      raw: "e9dfc5e32666",
      counter: [[0, 0.635], [1, 0.635], [1, 1], [0, 1]],
      top: [[0.02, 0.645], [0.89, 0.645], [0.89, 0.77], [0.02, 0.77]],
      removal: [[0.9, 0.5], [0.99, 0.5], [0.99, 0.72], [0.9, 0.72]],
      host: { person: "sorkin", x: 0.79, feet: 0.93, height: 0.68 },
    },
    "shop/gilded_bell": {
      // Measured 2026-12-06 on raw/B/shop.gilded_bell.png (looks/hub/measure/grid_bell.png): the bar top from its back
      // edge to its front edge, its front below; the chalk slate of tabs.
      raw: "b9a5b6749ebd",
      counter: [[0, 0.645], [1, 0.645], [1, 1], [0, 1]],
      top: [[0, 0.65], [1, 0.65], [1, 0.717], [0, 0.717]],
      removal: [[0.19, 0.36], [0.26, 0.36], [0.26, 0.54], [0.19, 0.54]],
      host: { person: "rosa", x: 0.84, feet: 1.12, height: 0.87 },
    },
  },
};

const here = dirname(fileURLToPath(import.meta.url));
/** The design's layout (hub.design.json). */
export function readDesign(): HubDesign {
  return JSON.parse(readFileSync(join(here, "hub.design.json"), "utf8")) as HubDesign;
}

/** The lights each act's layer keeps (§3.2), as districts and extra boxes (the Kessler yards' one lamp in Act 3). */
export const LIGHT_REGIONS: Readonly<Record<1 | 2 | 3, { readonly districts: readonly string[]; readonly partial: readonly string[]; readonly boxes: readonly HubBox[] }>> = {
  1: { districts: ["flats"], partial: ["act1_crown_hill_gate"], boxes: [] },
  // Act 2's tunnel mouth glows at the trench's top, which the painting put just inside the Hill's colour.
  2: { districts: ["lantern_row", "cut"], partial: [], boxes: [[0.75, 0.34, 0.06, 0.07]] },
  3: { districts: ["crown_hill", "lantern_row"], partial: [], boxes: [[0.02, 0.12, 0.2, 0.26]] },
};

/** catalog/B/hub.json: everything hub.py needs, its numbers decided here. */
export function hubSpec(style = "B"): unknown {
  const spots = HUB_SPOTS[style] ?? {};
  const tiled = (key: string, size: HubSize, key_colour?: string): unknown => {
    const parts = Object.entries(HUB_PARTS).filter(([, p]) => p.of === key);
    return {
      kind: "tiled",
      whole: HUB[key]!.out,
      tiles: parts.map(([, p]) => p.out),
      refs: parts.map(([, p]) => p.refs![0]),
      size,
      out: `${hubFile(key)}.png`,
      ...(key_colour === undefined ? {} : { key: key_colour }),
    };
  };
  const door = spots["office/base"]?.doorGlass;
  return {
    canvas: CANVAS,
    cutRows: CUT_ROWS,
    tiles: TILES,
    design: readDesign(),
    colours: DISTRICT_COLOURS,
    composites: {
      "map/harrow": tiled("map/harrow", MAP_SIZE),
      "office/base": tiled("office/base", OFFICE_SIZE, "#FF00FF"),
      ...Object.fromEntries(
        ([1, 2, 3] as const).map((act) => [`map/lights.${act}`, { kind: "lights", night: HUB[`map/lights.${act}`]!.out, whole: HUB["map/harrow"]!.out, size: MAP_SIZE, out: `${hubFile(`map/lights.${act}`)}.png`, regions: LIGHT_REGIONS[act] }]),
      ),
      ...Object.fromEntries(
        Object.keys(HUB)
          .filter((k) => k.startsWith("office/glass/"))
          .map((k) => [k, { kind: "glass", part: HUB[k]!.out, out: `${hubFile(k)}.png`, size: door === undefined ? null : [Math.round(door[2] * OFFICE_SIZE[0]), Math.round(door[3] * OFFICE_SIZE[1])] }]),
      ),
    },
    spots,
  };
}
