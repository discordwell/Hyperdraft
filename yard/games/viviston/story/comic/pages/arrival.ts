// The arrival at Viviston: two pages before the last battle. She comes down outside the city and unloads; the enemy has
// found her, and its flagship comes. Written by hand; what changes is chosen by what she brings, how the lights stand
// after it, and which flagship this run has (the owner, 2026-12-26).

import { boxOf, lay } from "../../../client/comic/draw.ts";
import type { Balloon, Box, Page, Panel } from "../../../client/comic/page.ts";
import { landsSay } from "../../../client/comic/saga/about.ts";
import { comesDown } from "../../../client/comic/saga/whole.ts";
import { ARRIVED, WHO_ARRIVES as WHO, bandOf, cargoOf } from "../arrival-words.ts";

export type Arrival = {
  /** Containers she unloads. */
  readonly cargo: number;
  /** The city's lights, less than 0 where it is black: before that, and after. */
  readonly lights: { readonly before: number; readonly after: number };
  /** The last boss of this run. */
  readonly flagship: string;
  /** What was in each of her hands (`client/up.ts`), from her stern on. */
  readonly arms?: readonly string[];
  /** For the ship of those she has met: who comes back, by kind. */
  readonly back?: readonly string[];
  /** This player has read these pages in one of the last few runs: then they are one page, and nobody says again what was funny then. `ship`: this flagship had come then, too, and needs no introduction. */
  readonly again?: "city" | "ship";
  /** What had been promised for this day by what was chosen on the way (`rules/observe.ts`). */
  readonly comes?: Parameters<typeof landsSay>[0];
};
/** The hour of it: lemon and rose where the city is lit, lilac where nothing is won or lost, bottle green where it is black. */
const hour = (lights: number): "lit" | "dim" | "black" => (lights >= 10 ? "lit" : lights >= -9 ? "dim" : "black");
const CITY = { at: [0.5, 0.42], w: 0.62 } as const;

/** The same picture elsewhere, and so much further down what is said in it. */
const moved = (panel: Panel, box: Box, by: number): Panel => ({ ...panel, box, ...(panel.says === undefined ? {} : { says: panel.says.map((b) => ({ ...b, at: [b.at[0], b.at[1] + by] as const, ...(b.to === undefined ? {} : { to: b.to.map(([x, y]) => [x, y + by] as const) }) })) }) });
/** The narrator, in the upper left corner of the first picture. */
function atTop(text: string): Balloon { const it: Balloon = { who: "", kind: "tell", text, at: [0, 0], wide: 640 }, [, , w, h] = boxOf(lay(it)); return { ...it, at: [61 + w / 2, 61 + h / 2] }; }

export function arrival({ cargo, lights, flagship, arms, back = [], comes: had = [], again }: Arrival): readonly Page[] {
  const brings = cargoOf(cargo), band = bandOf(lights.after), was = hour(lights.before), now = hour(lights.after);
  const lit = lights.after > 0 ? `${lights.after} of its quarters lit` : lights.after < 0 ? `${-lights.after} of its quarters in enemy hands` : "all of it dark";
  // Whatever she says has a tail that reaches well into her hand: with a stub beside it nobody knew who was speaking (a player, 2026-12-28).
  const unloads: Record<typeof brings, Panel> = {
    lot: { id: "A1.3", box: [486, 666, 666, 420], picture: { of: `arrive-chain-${was}` }, sees: "Her hands set containers down in a row, doors open: rifles and long crates in every one. A chain of people passes them from hand to hand to tentacle. Somebody very small sits on the topmost container and waves them on.", says: [{ who: WHO.she, text: ARRIVED.brings.lot, at: [760, 716], to: [[624, 780]], wide: 210 }, { who: WHO.she, text: ARRIVED.bargain, at: [1004, 716], joins: true, wide: 300 }] },
    little: { id: "A1.3", box: [486, 666, 666, 420], picture: { of: `arrive-dented-${was}` }, sees: "One of her hands sets down a single dented container, between old outlines on the ground where others would have stood.", says: [{ who: WHO.she, text: ARRIVED.brings.little, at: [612, 722], to: [[784, 826]], wide: 230 }, { who: WHO.she, text: ARRIVED.bargain, at: [1006, 726], to: [[862, 826]], wide: 300, bend: -0.1 }] },
    none: { id: "A1.3", box: [486, 666, 666, 420], picture: { of: `arrive-empty-${was}` }, sees: "All her hands lie open on the ground in front of him, palms up, empty. He is as large as one joint of a finger.", says: [{ who: WHO.she, text: ARRIVED.brings.none, at: [600, 712], to: [[600, 838]] }, { who: WHO.she, text: ARRIVED.bargain, at: [1000, 1034], to: [[1066, 838]], wide: 270 }] },
  };
  // Why the city has more lights than she has put on stands where everybody looks at them.
  const lands = landsSay(had, cargo + lights.after).map((text, i): Balloon => { const it: Balloon = { who: "", kind: "tell", text, at: [0, 0], wide: 470 }, [, , w, h] = boxOf(lay(it)); return { ...it, at: [i === 0 ? 61 + w / 2 : 1139 - w / 2, brings === "none" ? 1539 - h / 2 : 1117 + h / 2] }; });
  const then: Panel = brings === "none"
    ? { id: "A1.4", box: [48, 1104, 1104, 448], picture: { of: `arrive-lunch-${now}` }, sees: "Her palm, flat on the ground, as large as a yard. In the middle of it he has put down his lunch, unwrapped, half of it for her. He sits on the ball of her thumb with the other half.", says: [{ who: WHO.brock, text: ARRIVED.lunch, at: [700, 1172], to: [[356, 1208]], wide: 340 }, ...lands] }
    : { id: "A1.4", box: [48, 1104, 1104, 448], picture: { of: `arrive-look-${now}`, lays: [{ put: `quarters:${lights.after}`, ...CITY }] }, sees: `The city from the field, ${lit}: those she has just armed have changed. Everybody has stopped, a rifle over the shoulder, and looks there.`, says: lands };
  const comes: Record<"absolute" | "appeal" | "talok", Panel> = {
    absolute: { id: "A2.5", box: [48, 914, 1104, 638], picture: { of: "arrive-absolute" }, sees: "A wall across the whole sky, all its shutters dark but one. She gets up from the field under it, and people run.", says: [{ who: WHO.court, kind: "court", text: ARRIVED.absolute, at: [600, 1006], wide: 470 }] },
    appeal: { id: "A2.5", box: [48, 914, 1104, 638], picture: { of: "arrive-appeal", lays: back.slice(0, 3).map((kind, i) => ({ put: `ship:${kind}`, at: [0.66 + i * 0.135, 0.35], w: 0.1, tall: 0.18, dark: true })) }, sees: "A long white house in the sky, its door shut, and beside it open niches with ships in them that she knows. She gets up from the field under it, and people run.", says: [{ who: WHO.court, kind: "court", text: ARRIVED.appeal, at: [336, 1138], wide: 500 }] },
    talok: { id: "A2.5", box: [48, 914, 1104, 638], picture: { of: "arrive-talok" }, sees: "Low over the field, out of its own dust, comes a long, bent, dark red ship with a row of teeth along its belly, and a clan to its left and right. In front, at an open hatch, his legs crossed, sits Talok with a radio.", says: [{ who: WHO.talok, text: brings === "none" ? ARRIVED.talok.without : ARRIVED.talok.with, at: [286, 982], to: [[494, 1098]], wide: 400 }] },
  };
  const which = flagship === "everythingInItsPlace" ? "absolute" : flagship === "appeal" ? "appeal" : flagship === "talok" ? "talok" : null;
  const lands_: Panel = { id: "A1.1", box: [48, 48, 1104, 600], picture: { of: `arrive-land-${was}`, lays: [{ put: `quarters:${lights.before}`, at: [0.5, 0.4], w: 1.02 }, { put: "arrive-crowd" }, { put: comesDown(arms) }] }, sees: "From the ground, very low: she comes down onto a bare field outside the city, all her arms reaching for the ground like the legs of a spider, dust going away from her in a ring. Seven people with carts, seen from behind, hold on to their hats." };
  // She lands, the city has changed, the enemy comes: read in a row the two pages were the same nine pictures in eight of ten runs (main, 2026-12-27).
  if (again !== undefined) return [{ id: "A1", comes: "settles", panels: [{ ...lands_, box: [48, 48, 1104, 520] }, moved(then, [48, 586, 1104, 420], -518), ...(which === null ? [] : [moved({ ...comes[which], ...(again === "ship" ? { says: [] } : {}) }, [48, 1024, 1104, 528], 86)])] }];
  return [
    {
      id: "A1", comes: "settles",
      panels: [
        { ...lands_, says: [atTop(lights.before > 0 ? ARRIVED.city.lit : ARRIVED.city.none)] },
        { id: "A1.2", box: [48, 666, 420, 420], picture: { of: "arrive-brock" }, sees: "From above, over the edge of her hand: Brock Johnson, a terrato almost as round as a ball, in dress blues cut like a tent, alone on the bare ground, all six eyes turned up at us.", says: [{ who: WHO.brock, text: ARRIVED.asks, at: [338, 730], to: [[300, 862]], wide: 220 }] },
        unloads[brings], then,
      ],
    },
    {
      id: "A2", comes: "turns",
      panels: [
        { id: "A2.1", box: [48, 48, 543, 400], picture: { of: `arrive-shut-${now}` }, sees: "A shelter with a red double door, shut. Out of it comes one enormous ragged balloon with nothing in it but a furious scrawl. Two dockworkers study the ground.", says: [{ who: "", kind: "scrawl", text: "", at: [332, 146], wide: 420, to: [[322, 262]] }, { who: WHO.brock, text: ARRIVED.rage, at: [188, 378], to: [[52, 356]], wide: 220, bend: 0 }] },
        { id: "A2.2", box: [609, 48, 543, 400], picture: { of: `arrive-open-${now}` }, sees: "The door is open, and Jennifer Holdstal stands in it, arms folded, not a hair out of place." },
        { id: "A2.3", box: [48, 466, 686, 430], picture: { of: `arrive-talk-${now}` }, sees: "Jennifer from the side. She looks up into the large eye, which has come down to her.", says: [{ who: WHO.jennifer, text: band === "black" && brings !== "none" ? ARRIVED.stands.armed : ARRIVED.stands[band], at: [214, 526], to: [[230, 646]], wide: 310, bend: 0.12 }, { who: WHO.jennifer, text: brings === "none" ? ARRIVED.nothing : ARRIVED.keep[band], at: [250, 848], to: [[206, 768]], wide: 360, bend: 0 }] },
        { id: "A2.4", box: [752, 466, 400, 430], picture: { of: `arrive-mast-${now}` }, sees: "Straight up a lookout mast: a thin terrato at the top, held on by three limbs, the fourth stretched out as far as it goes, with an eye at the end of it.", says: [{ who: WHO.lookout, text: ARRIVED.seen, at: [848, 522], to: [[950, 592]] }, { who: WHO.jennifer, text: ARRIVED.good, at: [962, 842], to: [[874, 836]], bend: 0 }] },
        // Who answers him is seen: the tail of that balloon went out of the picture, and nobody knew whose it was (a player, 2026-12-27).
        { id: "A2.4b", box: [768, 764, 126, 116], inset: 8, picture: { of: `arrive-talk-${now}`, shows: [0.1, 0.36, 0.165, 0.245] }, sees: "Jennifer Holdstal, her arms folded." },
        ...(which === null ? [] : [comes[which]]),
      ],
    },
  ];
}
