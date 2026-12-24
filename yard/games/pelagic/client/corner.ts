// Her cards and the map are one press away on every page of a run, at one place, and by one key each (the owner,
// 2026-12-24: "You should always have a map button that you can pull up because sometimes when you're taking a card, you
// have to decide on the map"). Where the two stand, which keys they have and the four signs a run always has: her cards,
// the map, the rules, the settings. The signs are drawn on her line (line.tsx `Corner`); a corner of the shell's own may
// take them from `SIGNS` as they are.

import { useEffect } from "react";
import type { Rect, Send } from "../../../packages/shell/src/game.ts";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";
import { cardsArt, mapArt, seahorseArt, snailArt } from "../skin/line.ts";
import { GANG_DRAWER, MAP_DRAWER } from "./drawers.ts";
import { LINE_W, PHONE_LINE_W } from "./frame.ts";
import { route } from "./route.ts";
import type { Model, Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";

/** A run's four signs, in the order every game of the yard has them. */
export const SIGNS = { deck: cardsArt, map: mapArt, wiki: seahorseArt, menu: snailArt } as const;

/** A phone's page has nothing of its line under this, which in a hunt is her hand's and between two hunts her health's. */
export const PHONE_FOOT = 60;
/** A desk from here up has room in a hunt for both under her piles as large as they are drawn. */
const TALL = 890;
/** How large they are drawn on a desk that has less, of that. */
export const LOW = 0.66;

/** Where the two stand, the map over her cards: by the window alone, so that it is the same place on every page. */
export function cornerAt(box: { readonly form?: string; readonly size: { readonly h: number } }): { readonly map: Rect; readonly deck: Rect; readonly k: number } {
  const { h } = box.size;
  if (box.form === "phone") return { map: { x: 0, y: h - PHONE_FOOT - 92, w: PHONE_LINE_W, h: 44 }, deck: { x: 0, y: h - PHONE_FOOT - 48, w: PHONE_LINE_W, h: 48 }, k: 1 };
  const k = h >= TALL ? 1 : LOW, [map, deck] = [Math.round(52 * k), Math.round(56 * k)];
  return { map: { x: 0, y: h - 2 - deck - map, w: LINE_W, h: map }, deck: { x: 0, y: h - 2 - deck, w: LINE_W, h: deck }, k };
}

/** What the map's sign does on a page: it opens the map, or the page is the map and the sign only says so; null where there is none, in a hunt opened by itself and where the run has ended. */
export type MapSign = "opens" | "here" | null;
export function mapSign(m: Pick<Model, "obs" | "shown" | "local">): MapSign {
  const { view } = route(m);
  return pageObs(m)?.run.map === undefined || view === "ending" ? null : view === "run" ? "here" : "opens";
}

/** What a key opens: D her cards, M the map; null for any other. */
const opens = (e: Pick<KeyboardEvent, "key">): typeof GANG_DRAWER | typeof MAP_DRAWER | null => ({ d: GANG_DRAWER, m: MAP_DRAWER } as const)[e.key.toLowerCase()] ?? null;

/** The two keys on a page of a run. */
export function cornerKeys(e: Pick<KeyboardEvent, "key">, m: Model, send: Send<Shape>): boolean {
  const open = opens(e);
  if (open === null || (open === MAP_DRAWER && mapSign(m) !== "opens")) return false;
  send({ kind: "drawer", open });
  return true;
}

/** The same keys over a page that lies on another, which the shell gives no key but Escape: `on` says what each does there. */
export function useCornerKeys(on: { readonly deck: () => void; readonly map: () => void; readonly escape?: () => void }): void {
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || wiki.isOpen()) return;
      const open = opens(e), go = open === GANG_DRAWER ? on.deck : open === MAP_DRAWER ? on.map : e.key === "Escape" ? on.escape : undefined;
      if (go === undefined) return;
      // The page under it is itself again by the time the shell would route this press, and would open what it has just shut.
      e.preventDefault();
      e.stopImmediatePropagation();
      go();
    };
    window.addEventListener("keydown", press, true);
    return () => window.removeEventListener("keydown", press, true);
  });
}
