// The keys of the corner of a run's pages (string.tsx `Quay`): D shows the deck and M the map, from any page, and the same
// key puts it away again. The shell gives a page no key while something lies over it, so what lies there asks here itself.

import { useEffect } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";
import type { Model, Shape } from "./engine.tsx";

type Send = ViewProps<Shape>["send"];

/** `there`: the page has a map to lay over it. True when the key was one of the two and did something. */
export function cornerKey(key: string, m: Model, send: Send, there: boolean): boolean {
  const { drawer } = m.shell, deck = drawer === "deck", which = key.toLowerCase();
  if ((drawer !== null && !deck) || (which !== "d" && which !== "m") || (which === "m" && !there && !deck)) return false;
  if (which === "d" || deck) send({ kind: "drawer", open: "deck" });
  if (which === "m" && there && !(deck && m.chart)) send({ kind: "local", msg: { t: "chart", open: !m.chart } });
  return true;
}

/** The two keys while the deck or the map lies over the page. */
export function useCornerKeys(m: Model, send: Send, there: boolean): void {
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      // The deck may lie over the map: the first of them to hear the key has done it.
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || wiki.isOpen() || e.target instanceof HTMLInputElement) return;
      if (cornerKey(e.key, m, send, there)) e.preventDefault();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [m, send, there]);
}
