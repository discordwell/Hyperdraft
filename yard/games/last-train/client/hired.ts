// A foe that works for the train (You're Hired): it stands on its carriage as it was painted, over the bare flatcar, with
// the railway's cap on. Its own picture is the only one there is of it, so the cap is drawn here and set on its head.

import type { StageFigure } from "../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { drawnAs } from "../content/keys.ts";
import CAPS from "./rail/caps.json" with { type: "json" };
import { standsOn } from "./layout.tsx";
import type { Aspect, TrainLayout } from "./shape.tsx";
import { ART, FIG } from "./shape.tsx";
import { DRAW, PAINT } from "./skin.tsx";

/** The cap's key in the art table. */
export const CAP = "hired_cap";

const INK = `stroke="${DRAW.line}" stroke-width="2.500" stroke-linejoin="round"`;
/** The cap facing left: `long` wide and `tall` high over all, its band `band` wide with its middle `at` from the left and its lower edge `up` from the foot of the peak. */
export const DRAWN = { long: 88, tall: 58, band: 68, at: 52, up: 13 } as const;
const SVG = [
  `<svg xmlns="http://www.w3.org/2000/svg" width="${DRAWN.long * 3}" height="${DRAWN.tall * 3}" viewBox="1 2 ${DRAWN.long} ${DRAWN.tall}">`,
  `<path d="M22 42L27 13Q55 -4 84 13L88 42Z" fill="${PAINT.azure}" ${INK}/>`,
  `<path d="M20 38Q54 31 88 38V49Q54 41 20 49Z" fill="${DRAW.ironDeep}" ${INK}/>`,
  `<path d="M22 47Q6 49 2.500 58Q26 59 50 46Q34 44 22 47Z" fill="${DRAW.ironDeep}" ${INK}/>`,
  `<circle cx="42" cy="23" r="6.500" fill="${DRAW.lamp}" ${INK}/>`,
  "</svg>",
].join("");
export const CAP_URL = svgUrl(SVG);
/** Where the cap's picture is held, as a share of its width: the middle of its band. */
export const CAP_AT = DRAWN.at / DRAWN.long;

/**
 * How a foe wears it (rail/caps.json), in shares of the foe's height from its feet: the cap's middle `x` across and its lower
 * edge `up`, as `wide` as the head; `right` for one that faces that way. `feet`: where its feet are in its own picture at
 * rest, as a share of that picture's width, as the stage finds them.
 */
type Worn = { readonly x: number; readonly up: number; readonly wide: number; readonly feet: number; readonly right?: boolean };
export const capOf = (foe: string): Worn | undefined => (CAPS as Readonly<Record<string, Worn>>)[drawnAs(foe)];

/**
 * How tall one stands on its carriage: that share of the engine's height, or so much over its small card, from its feet to
 * the card's top, that its head is seen past it; and how much of the carriage's length it may have. A phone's small cards
 * are the larger, and hid all but its feet.
 */
const STANDS = { tall: 0.95, past: 1.8, wide: { desk: 1.05, phone: 1.4 } } as const;

/** The hired foes on their carriages and the cap on each: `foes`, who stands on which carriage. */
export function hiredOn(foes: readonly { readonly flatcar: number; readonly foe: string }[], l: Pick<TrainLayout, "cars" | "engine" | "bar" | "rail">, aspect: Aspect, form: "desk" | "phone"): readonly StageFigure[] {
  return foes.flatMap(({ flatcar, foe }) => {
    const on = l.cars[flatcar - 1];
    if (on === undefined) return [];
    const art = ART.foe(foe);
    const deck = standsOn(on, 0, l.bar.h, l.rail);
    const height = Math.min(Math.max(STANDS.tall * l.engine.height, STANDS.past * (deck - on.chip.y)), (STANDS.wide[form] * on.box.w) / aspect(art), deck - l.bar.h - 4);
    const feet = { x: on.feet.x, y: deck };
    const cap = capOf(foe);
    // As it was painted, for the cap is set on it so. Regression (2026-12-24): one that had faced Daisy from the left of her
    // was turned about on its carriage, and its cap hung beside its head.
    const faces = cap?.right === true ? "right" : "left";
    const stands: StageFigure = { id: `hired:${flatcar}`, art, faces, feet, height, weight: "medium", kind: "fighter", dark: false, rides: FIG.car(flatcar) };
    if (cap === undefined) return [stands];
    const k = (cap.wide * height) / DRAWN.band;
    const tall = DRAWN.tall * k;
    // Its foot is just before its wearer's, which draws it in front, and the stage lifts it to the head.
    return [stands, { ...stands, id: `cap:${flatcar}`, art: CAP, feet: { x: feet.x + cap.x * height, y: feet.y + 0.5 }, height: tall, lifts: { idle: (cap.up * height - DRAWN.up * k) / tall } }];
  });
}
