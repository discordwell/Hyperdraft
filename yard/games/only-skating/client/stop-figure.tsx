// Who stands at a stop of the map, or what it is, as a picture: a fight's biggest foe, Wheels at her cart, the drum with its fire of
// a Rest, a Stash's coins, and Scuff where she stands. The ring under them is the stop (grid.tsx). And a foe small, as a sign. Pictures, never controls.

import type { ReactNode } from "react";
import type { Game } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { MapStopFacts } from "../../../packages/shell/src/page.ts";
import { Img } from "../../../packages/shell/src/ui/Img.tsx";
import { game } from "../content/index.ts";
import * as stops from "../mechanics/line/stops.ts";
import { cutOut, headOf } from "./art.tsx";

/** What the stops that are no fight are, by the glyph of their kind (grid.tsx `mapGlyphs`). */
export const PLACES: Readonly<Record<string, string>> = { shop: "person/mentor", rest: "thing/hang_rest", stash: "thing/hide_gold" };
export const HER = "person/player";

/** What says whose fight a stop is. */
type Named = Pick<MapStopFacts, "name" | "case">;
// The rest is the module's (mechanics/line/stops.ts), of the pack's own game.
export const caseAt = (s: Named, g: Game = game) => stops.caseAt(g, s);
export const leadOf = (room: readonly { readonly enemy: unknown }[], g: Game = game): string | null => stops.leadOf(g, room);
export const bossFoe = (kase: string, g: Game = game): string | null => stops.bossFoe(g, kase);
export const nameOfFoe = (foe: string, g: Game = game): string => stops.nameOfFoe(g, foe);
export const endsOnTheCook = (map: Parameters<typeof stops.endsOnTheCook>[1]): boolean => stops.endsOnTheCook(game, map);

/** A picture cut close to what it shows, so its foot is the thing's own; `dark`: somebody, and not yet known who. */
type Stands = { readonly art: string; readonly dark?: true; /** Known, and seen as a black shape alone. */ readonly shape?: true };

/** Whose shape somebody has who is not known yet, by the act: a soldier's in the city and at the front, and in the dome, where no soldier has followed her, one of its lord's own. */
const UNKNOWN = (act: number | undefined): string => (act === 3 ? "deep_attendant" : "trooper");

/** What stands at a stop of this act's map. Null for one that shows its sign. */
export function standsAt(s: Named, glyph: string, act?: number): Stands | null {
  if (glyph !== "fight" && glyph !== "hard") return PLACES[glyph] === undefined ? null : { art: PLACES[glyph] };
  const lead = leadOf(caseAt(s)?.enemies ?? []);
  return lead === null ? { art: cutOut(UNKNOWN(act)), dark: true } : { art: cutOut(lead) };
}

/** Whoever is known, as he is; and one who is not: his shape alone, in ink. */
const SHADE = "brightness(0)";

/**
 * The picture of `who`, no taller and no broader than `most`, its feet at the middle of its place's foot. `edge`: the room
 * to the right of that middle, for one who may be broader than it: he stands as near the middle as it lets him.
 */
export function StopFigure(props: { readonly who: Stands; readonly most: { readonly tall: number; readonly broad: number }; readonly edge?: number }): ReactNode {
  const { who: { art, dark, shape }, most: { tall, broad }, edge } = props, url = useStore().game.art.picture(art);
  if (url === null) return null;
  const figure = (
    <Img
      src={url}
      aria-hidden="true"
      data-stands={art}
      {...(dark === true ? { "data-dark": "" } : {})}
      style={{ position: "absolute", top: -tall, height: tall, ...(edge === undefined ? { left: -broad / 2, width: broad, maxWidth: "none" } : { left: 0, width: "auto", maxWidth: broad, transform: `translateX(min(-50%, calc(${edge}px - 100%)))` }), objectFit: "contain", objectPosition: "50% 100%", pointerEvents: "none", ...(dark === true || shape === true ? { filter: SHADE, opacity: shape === true ? 0.94 : 0.86 } : {}) }}
    />
  );
  // Regression (played by thumb, 2026-12-28): eight black soldiers, and nothing on the page said that they are whoever.
  return dark !== true ? figure : <>{figure}<span aria-hidden="true" className="display" style={{ position: "absolute", left: 0, top: -tall * 0.62, translate: "-50% -50%", fontSize: Math.round(tall * 0.4), lineHeight: 1, color: "var(--game-bone)", pointerEvents: "none" }}>?</span></>;
}

/** A foe as a sign beside a number: his head in a square of `size` px, light behind him, since most of them wear black. Who he is, the sign he stands in says under the pointer. */
export function FoeSign(props: { readonly foe: string; readonly size: number; /** What its px are, where not the page's own (cost.tsx `u`). */ readonly by?: (px: number) => string }): ReactNode {
  // One whose head nobody has cut out yet: the top of his picture.
  const { foe, by = (px: number): number => px } = props, size = by(props.size), art = useStore().game.art, url = art.picture(headOf(foe)) ?? art.picture(cutOut(foe));
  if (url === null) return null;
  return <Img src={url} aria-hidden="true" data-foe-sign={foe} style={{ flex: "none", width: size, height: size, objectFit: "cover", objectPosition: "50% 0", borderRadius: by(Math.round(props.size / 6)), background: "color-mix(in srgb, var(--paper) 62%, var(--game-iron))", verticalAlign: "middle" }} />;
}
