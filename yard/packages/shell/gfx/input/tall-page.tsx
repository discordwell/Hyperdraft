// The wiki's frame as a client draws it that is not on the shell (src/wiki/frame/draw.ts), in a window of any shape:
// wiki-tall.touch.spec.ts bundles it into a blank page. Under it lies a page with a few things that have an entry, two
// foes over a hand of cards. A card is the frame's own plain one, a picture a patch with the thing's address on it.

import { useMemo, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { Entries } from "../../../wiki/src/entries.ts";
import { ALL_SEEN } from "../../../wiki/src/entries.ts";
import type { Draw } from "../../src/wiki/frame/draw.ts";
import { madeOf } from "../../src/wiki/frame/made.ts";
import type { Nav } from "../../src/wiki/frame/Root.tsx";
import { WikiRoot } from "../../src/wiki/frame/Root.tsx";
import type { LitPage } from "../../src/wiki/frame/state.ts";
import type { LitThing } from "../../src/wiki/lit-thing.ts";
import { stoodBack } from "../../src/wiki/room.ts";

const INKS = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; overflow: hidden; }
  body { --ground: darkslategray; --paper: ivory; --shadow: black; --tip: ivory; --on-tip: darkslategray; --hot: gold; --on-hot: black; --focus: gold; --card: ivory; --on-card: black; --radius-card: 8px; --track-display: .02em;
    --font-display: Impact, "Arial Narrow", sans-serif; --font-body: Arial, sans-serif; --rarity-common: gray; --rarity-uncommon: teal; --rarity-rare: gold; --rarity-special: crimson; --rarity-starter: gray; color: var(--paper); background: var(--ground); font: 16px/1.3 var(--font-body); }
  .host { position: absolute; inset: 0; transform-origin: 0 0; background: midnightblue; }
  .host > * { position: absolute; display: grid; place-items: center; overflow: hidden; border-radius: 8px; background: steelblue; font-size: 13px; }
  .patch { display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; border-radius: 6px; background: steelblue; color: white; font: 11px/1 sans-serif; }`;

const Patch = (props: { readonly says: string }) => <span className="patch">{props.says}</span>;
const draw: Draw = {
  Card: () => null,
  shape: 0.68,
  tiers: () => 0,
  Pic: ({ pic }) => <Patch says={pic} />,
  Sign: ({ name, size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label={name}>
      <path d="M12 2 22 12 12 22 2 12Z" fill="currentColor" />
    </svg>
  ),
};

/** What lies on the page, in shares of it: two foes at the top and five cards in a hand at the foot. */
const PLACES = [[0.08, 0.2, 0.36, 0.22], [0.56, 0.2, 0.36, 0.22], [0.02, 0.78, 0.18, 0.17], [0.215, 0.78, 0.18, 0.17], [0.41, 0.78, 0.18, 0.17], [0.605, 0.78, 0.18, 0.17], [0.8, 0.78, 0.18, 0.17]] as const;

let stack: readonly (string | null)[] | null = [null];
const listeners = new Set<() => void>();
const set = (next: typeof stack): void => {
  stack = next;
  for (const l of [...listeners]) l();
};
const NAV: Nav = {
  open: (page) => set(page === stack?.at(-1) ? stack : [...(stack ?? []), page]),
  back: () => set(stack!.slice(0, -1)),
  close: () => set(null),
  onTypes: () => () => {},
  looking: () => false,
};
const useWindow = (): { readonly w: number; readonly h: number } => {
  const now = useSyncExternalStore((l) => (window.addEventListener("resize", l), () => window.removeEventListener("resize", l)), () => `${innerWidth} ${innerHeight}`);
  return useMemo(() => ({ w: innerWidth, h: innerHeight }), [now]);
};

function Host(props: { readonly entries: Entries }) {
  const { entries: e } = props, w = madeOf(e), box = useWindow(), form = box.h < 480 ? "phone" : "desk";
  const places = useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => stack);
  const [page, setPage] = useState<HTMLElement | null>(null);
  const tos = [...e.foes.slice(0, 2).map((f) => `e:${f.id}`), ...e.cards.slice(0, 5).map((c) => `c:${c.id}`)];
  const lit = useMemo((): LitPage => {
    const things = page === null ? [] : tos.map((to, i): LitThing => ({ to, kind: to.startsWith("e:") ? "foe" : "card", parts: [[page.children[i]!]], title: "", says: "", wears: "" }));
    return { things, at: stoodBack("table", box, form), fight: null, over: () => null, stands: () => things.map((_, i) => ({ x: PLACES[i]![0] * box.w, y: PLACES[i]![1] * box.h, w: PLACES[i]![2] * box.w, h: PLACES[i]![3] * box.h })) };
  }, [page, box, form]);
  const back = places === null ? null : stoodBack(places.at(-1) === null ? "table" : "rail", box, form);
  return (
    <>
      <div ref={setPage} className="host" style={back === null ? {} : { transform: `translate(${back.x}px, ${back.y}px) scale(${back.k})`, zIndex: places!.at(-1) === null ? 0 : 2, pointerEvents: "none" }}>
        {tos.map((to, i) => (
          <div key={to} style={{ left: `${100 * PLACES[i]![0]}%`, top: `${100 * PLACES[i]![1]}%`, width: `${100 * PLACES[i]![2]}%`, height: `${100 * PLACES[i]![3]}%` }}>{w.at.get(to)?.it.name}</div>
        ))}
      </div>
      {places !== null && page !== null && (
        <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" }}>
          <WikiRoot w={w} draw={draw} stack={places} lit={lit} hard={false} reached={ALL_SEEN} form={form} box={box} home="" nav={NAV} types={false} shuts answers={false} />
        </div>
      )}
    </>
  );
}

/** Puts the page up with the wiki of these entries open over it. */
export function putUp(entries: Entries): void {
  const at = document.createElement("div");
  document.head.append(Object.assign(document.createElement("style"), { textContent: INKS }));
  document.body.append(at);
  flushSync(() => createRoot(at).render(<Host entries={entries} />));
}
/** Goes to a place of the wiki, null for the page under it. */
export const go = (page: string | null): void => NAV.open(page);
export const at = (): string | null | undefined => stack?.at(-1);
