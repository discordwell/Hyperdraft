// Who stands at a stop of the map, or what it is, as a picture: a fight's biggest foe, Wheels at her cart, the hammock of
// a Rest, a Stash's coins, and Scuff where she stands. The ring under them is the stop (grid.tsx). And a foe small, as a sign. Pictures, never controls.

import type { ReactNode } from "react";
import type { CaseId, Game } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { MapStopFacts } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import { cutOut, headOf } from "./art.tsx";

/** What the stops that are no fight are, by the glyph of their kind (grid.tsx `mapGlyphs`). */
export const PLACES: Readonly<Record<string, string>> = { shop: "person/mentor", rest: "thing/hang_rest", stash: "thing/hide_gold" };
export const HER = "person/player";

/** What says whose fight a stop is. */
type Named = Pick<MapStopFacts, "name" | "case">;
/** The case a stop names, or none where it is dealt as it is entered. A last stop's is told as itself: two ways one boss fights have his one name. */
export const caseAt = (s: Named, g: Game = game) => (s.case !== undefined ? g.content.cases[s.case as CaseId] : s.name === undefined ? undefined : Object.values(g.content.cases).find((c) => c.name === s.name));

/** The foe a room is known by from afar: the one with the most health. */
export function leadOf(room: readonly { readonly enemy: unknown }[], g: Game = game): string | null {
  const foes = room.map((e) => String(e.enemy));
  const hp = (k: string): number => g.content.enemies[k as keyof typeof g.content.enemies]?.hp ?? 0;
  return foes.reduce<string | null>((most, k) => (most === null || hp(k) > hp(most) ? k : most), null);
}

/** Whoever a boss's fight ends on, by the fight's case: the greatest of its last room. */
export function bossFoe(kase: string, g: Game = game): string | null {
  const fight = g.content.cases[kase as CaseId];
  return leadOf(fight?.waves.at(-1)?.enemies ?? fight?.enemies ?? [], g);
}

/** Whether this act ends on the Cook: its giants are his then, on the map and in a fight. In a run that was dealt another boss nobody names him (test/one-villain.test.ts). */
export function endsOnTheCook(map: { readonly stops: readonly (Named & { readonly kind: string })[] } | null | undefined): boolean {
  const kase = map?.stops.find((s) => s.kind === LAST_STOP)?.case;
  return kase !== undefined && bossFoe(kase) === "cook";
}

/** A picture cut close to what it shows, so its foot is the thing's own; `dark`: somebody, and not yet known who. */
type Stands = { readonly art: string; readonly dark?: true };

/** What stands at a stop. Null for one that shows its sign. */
export function standsAt(s: Named, glyph: string): Stands | null {
  if (glyph !== "fight" && glyph !== "hard") return PLACES[glyph] === undefined ? null : { art: PLACES[glyph] };
  const lead = leadOf(caseAt(s)?.enemies ?? []);
  return lead === null ? { art: cutOut("trooper"), dark: true } : { art: cutOut(lead) };
}

/** Whoever is known, off the dark behind him by a thin edge of light; and one who is not: his shape alone, in the blue of the smoke. */
const LIT = "drop-shadow(0 0 1px rgb(185 197 211 / .75)) drop-shadow(0 2px 3px rgb(0 0 0 / .7))", SHADE = "brightness(0) invert(.17) sepia(1) saturate(2) hue-rotate(178deg) drop-shadow(0 0 1px rgb(214 224 236)) drop-shadow(0 0 1px rgb(214 224 236 / .8))";

/**
 * The picture of `who`, no taller and no broader than `most`, its feet at the middle of its place's foot. `edge`: the room
 * to the right of that middle, for one who may be broader than it: he stands as near the middle as it lets him.
 */
export function StopFigure(props: { readonly who: Stands; readonly most: { readonly tall: number; readonly broad: number }; readonly edge?: number }): ReactNode {
  const { who: { art, dark }, most: { tall, broad }, edge } = props, url = useStore().game.art.picture(art);
  if (url === null) return null;
  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      draggable={false}
      data-stands={art}
      {...(dark === true ? { "data-dark": "" } : {})}
      style={{ position: "absolute", top: -tall, height: tall, ...(edge === undefined ? { left: -broad / 2, width: broad, maxWidth: "none" } : { left: 0, width: "auto", maxWidth: broad, transform: `translateX(min(-50%, calc(${edge}px - 100%)))` }), objectFit: "contain", objectPosition: "50% 100%", pointerEvents: "none", filter: dark === true ? SHADE : LIT }}
    />
  );
}

/** A foe as a sign beside a number: his head in a square of `size` px, light behind him, since most of them wear black. Who he is, the sign he stands in says under the pointer. */
export function FoeSign(props: { readonly foe: string; readonly size: number }): ReactNode {
  // One whose head nobody has cut out yet: the top of his picture.
  const { foe, size } = props, art = useStore().game.art, url = art.picture(headOf(foe)) ?? art.picture(cutOut(foe));
  if (url === null) return null;
  return <img src={url} alt="" aria-hidden="true" draggable={false} data-foe-sign={foe} style={{ flex: "none", width: size, height: size, objectFit: "cover", objectPosition: "50% 0", borderRadius: Math.round(size / 6), background: "color-mix(in srgb, var(--paper) 62%, var(--game-iron))", verticalAlign: "middle" }} />;
}
