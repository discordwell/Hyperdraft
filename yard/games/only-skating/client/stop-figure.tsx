// Who stands at a stop of the map, or what it is, as a picture: a fight's biggest foe, Wheels at her cart, the hammock of
// a Rest, a Stash's coins, and Scuff where she stands. The ring under them is the stop (grid.tsx). Pictures, never controls.

import type { ReactNode } from "react";
import type { Game } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { MapStopFacts } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import { ART, FIG } from "./shape.tsx";
import type { Span } from "./spans.ts";
import { SPANS } from "./spans.ts";

/** A picture and where the figure is in it (spans.ts): a figure of the game by its art key, or a thing. */
type Pictured = { readonly art: string; readonly of: "figure" | "thing" } & Pick<Span, "wide" | "box">;

const figure = (art: string, span: string): Pictured | null => (SPANS[span] === undefined ? null : { art, of: "figure", wide: SPANS[span].wide, box: SPANS[span].box });
const foe = (key: string): Pictured | null => figure(ART.foe(key), key);

/** What the stops that are no fight are, by the glyph of their kind (grid.tsx `mapGlyphs`). */
const PLACES: Readonly<Record<string, Pictured | null>> = {
  shop: foe("mentor"),
  rest: { art: "thing/hang_rest", of: "thing", wide: 1.341, box: [0.008, 0.008, 0.983, 0.983] },
  stash: { art: "thing/hide_gold", of: "thing", wide: 1.002, box: [0.008, 0.008, 0.983, 0.983] },
};

/** The case a stop names, or none where it is dealt as it is entered. */
export const caseAt = (s: Pick<MapStopFacts, "name">, g: Game = game) => (s.name === undefined ? undefined : Object.values(g.content.cases).find((c) => c.name === s.name));

/** The foe a room is known by from afar: the one with the most health. */
export function leadOf(room: readonly { readonly enemy: unknown }[], g: Game = game): string | null {
  const foes = room.map((e) => String(e.enemy));
  const hp = (k: string): number => g.content.enemies[k as keyof typeof g.content.enemies]?.hp ?? 0;
  return foes.reduce<string | null>((most, k) => (most === null || hp(k) > hp(most) ? k : most), null);
}

/** What stands at a stop; `dark`: somebody, and not yet known who. Null for one that shows its sign. */
export function standsAt(s: Pick<MapStopFacts, "name">, glyph: string): (Pictured & { readonly dark?: true }) | null {
  if (glyph !== "fight" && glyph !== "hard") return PLACES[glyph] ?? null;
  const lead = leadOf(caseAt(s)?.enemies ?? []), known = lead === null ? null : foe(lead);
  const somebody = foe("trooper");
  return known ?? (somebody === null ? null : { ...somebody, dark: true });
}

export const HER = figure(FIG.hero, "player");

/** The figure of `who`, no taller and no broader than `most`, its feet at the middle of its place's foot. */
export function StopFigure(props: { readonly who: Pictured & { readonly dark?: true }; readonly most: { readonly tall: number; readonly broad: number }; readonly attrs?: Readonly<Record<string, string>> }): ReactNode {
  const { art, of, wide, box: [x, y, w, h], dark } = props.who, table = useStore().game.art;
  const url = of === "figure" ? table.figure(art, "idle") : (table.picture?.(art) ?? null);
  if (url === null) return null;
  const high = Math.min(props.most.tall / h, props.most.broad / (w * wide)), broad = high * wide;
  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      draggable={false}
      {...props.attrs}
      style={{ position: "absolute", left: -broad * (x + w / 2), top: -high * (y + h), width: broad, height: high, maxWidth: "none", pointerEvents: "none", filter: dark === true ? "brightness(0) drop-shadow(0 0 1px var(--paper)) drop-shadow(0 0 1px var(--paper))" : "drop-shadow(0 2px 3px rgb(0 0 0 / .7))" }}
    />
  );
}
