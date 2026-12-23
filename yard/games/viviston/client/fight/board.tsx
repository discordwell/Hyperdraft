// The fight on the page: the board over her, in the window's own pixels.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Fought } from "../engine.ts";
import type { BoardProps } from "../fight.tsx";
import { boxPart } from "../her.ts";
import { her, placeOf } from "../her-layer.tsx";
import { painted } from "../art.ts";
import { sound } from "../sound/mouth.ts";
import { barOf, isPhone } from "../parts.tsx";
import type { Mounted } from "./mount.ts";
import { mount } from "./mount.ts";
import { gape, lasts } from "./play.ts";
import { rules } from "./rules.ts";
import type { Ev, Fight } from "./seam.ts";
import { handsOn } from "./seam.ts";
import type { Goes, Living, Shown } from "./stage.ts";
import { speak } from "./speak.ts";
import { voice } from "./voice.ts";

const calm = (): boolean => new URLSearchParams(location.search).has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** `containers`: how many she has on her back, as she is drawn. `lifted`: told which of them the fight has moved. */
export type Rest = { readonly containers: number; readonly lifted: (parts: readonly string[]) => void; /** Told what the bar shows, now and when the turn ends, at every change. */ readonly living: (now: Living, goes: Goes) => void; readonly day: number; /** What she said in this run on the other pages. */ readonly said: ReadonlySet<string> };
export type { Goes, Living };

/** What was said in this run, by her and by them, in every fight of it. The days go back only when another run begins. */
const run = { day: 0, said: new Set<string>() };

export function Board(p: BoardProps & Rest) {
  const at = useRef<HTMLDivElement>(null), up = useRef<Mounted | null>(null), now = useRef(p);
  const [heard] = useState(voice);
  now.current = p;
  if (p.day < run.day) run.said.clear();
  run.day = p.day;
  for (const line of p.said) run.said.add(line);
  const { box } = p, bar = barOf(box) * box.scale + box.offset.y, phone = isPhone(box);
  useLayoutEffect(() => {
    const it = mount(p.under(), at.current as HTMLElement, {
<<<<<<< HEAD
      rules, calm: calm(), say: heard.say, speak, said: run.said, city: painted("place/viviston") ?? painted("sky/viviston"), act: (key) => now.current.act(key), living: (at, goes) => now.current.living(at, goes),
=======
      rules, calm: calm(), say: voice, speak, said: run.said, city: painted("sky/viviston-far"), act: (key) => now.current.act(key), living: (at, goes) => now.current.living(at, goes),
>>>>>>> living/main
      her: {
        place: placeOf, coming: () => document.querySelector<HTMLElement>("canvas[data-her]")?.dataset["her"] === "coming", under: (x) => her()?.under(x) ?? null, wound: (rib, how) => her()?.wound(rib, how), hit: (spot, how) => her()?.hit(spot, how),
        boxes: () => Array.from({ length: now.current.containers }, (_, i) => boxPart(i)), paint: (id) => her()?.paint(id) ?? null, canvas: () => document.querySelector("canvas[data-her]"), lifted: (parts) => now.current.lifted(parts),
      },
    });
    up.current = it;
    (globalThis as { fight?: Mounted }).fight = it;
    return () => { it.dispose(); up.current = null; };
  }, []);
  // Her own arms hang under her while she fights with these; she has them back, and is whole, on every other page.
  useEffect(() => {
    her()?.arms(false);
    return () => { const it = her(); it?.arms(true); for (let rib = 0; rib < 5; rib++) it?.wound(rib, 0); sound.blood(null); sound.open(0); };
  }, []);
  useLayoutEffect(() => {
    const size = (): void => up.current?.size(innerWidth, innerHeight, bar, phone);
    size();
    addEventListener("resize", size);
    return () => removeEventListener("resize", size);
  }, [bar, phone]);
  const see = p.see as Fight, open = see.wounds.map((w) => w.n).join();
  useLayoutEffect(() => {
    const { played } = p;
    heard.knows(see);
    up.current?.show({ see, next: p.next as Fight | null, played: played === null ? null : { n: played.n, key: played.step.key, events: played.step.events as readonly Ev[] }, clock: p.clock, legal: p.legal } satisfies Shown);
  }, [p.see, p.next, p.played, p.legal]);
  useEffect(() => { see.wounds.forEach((w, rib) => her()?.wound(rib, gape(w.n))); }, [open]);
  useEffect(() => sound.blood(see.blood / see.max), [see.blood]);
  // What bleeds, and no hand is on it.
  const free = see.wounds.reduce((n, w, rib) => n + (handsOn(see, `w${rib}`).length > 0 ? 0 : w.n), 0);
  useEffect(() => sound.open(free), [free]);
  return <div ref={at} className="hff-at" />;
}
export const useLifted = (): readonly [readonly string[], (parts: readonly string[]) => void] => useState<readonly string[]>([]);
export const ms = (step: Fought): number => lasts(step.events as readonly Ev[]);
