// The fight on the page: the board over her, in the window's own pixels.

import { quieted } from "./crack.ts";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { readSettings } from "../../../../packages/shell/src/session/save.ts";
import type { Since } from "../../rules/fight-door.ts";
import type { Observation } from "../../rules/observe.ts";
import type { Fought } from "../engine.ts";
import type { BoardProps } from "../fight.tsx";
import { boxPart } from "../her.ts";
import { SLOTS } from "../racks.ts";
import { bear, her, isOnHerWay, placeOf } from "../her-layer.tsx";
import { cityOnBoard } from "../../look/city/on-board.ts";
import { body } from "../ship.ts";
import { jumps, quick as paced, settles } from "../move/pace.ts";
import { sound } from "../sound/mouth.ts";
import { barOf, isPhone } from "../parts.tsx";
import type { Mounted } from "./mount.ts";
import { wayOf } from "../../look/index.ts";
import { mount } from "./mount.ts";
import type { Longer } from "./play.ts";
import { doersHear } from "./doers.tsx";
import { gape } from "./gape.ts";
import { lasts } from "./play.ts";
import { rules } from "./rules.ts";
import type { Ev, Fight } from "./seam.ts";
import { handsOn } from "./seam.ts";
import type { Falls, Goes, Living, Shown } from "./stage.ts";
import { torn } from "./shows.ts";
import { awaitsShips } from "../settled.ts";
import { voice } from "./voice.ts";
import { stored } from "../stored.ts";

const calm = (): boolean => new URLSearchParams(location.search).has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const quick = (): boolean => readSettings(stored(), namespaceOf("viviston")).speed !== "normal";

const longer = (v: Fight): Longer => (by, of = "comes") => { const f = v.foes.find((q) => q.id === by), way = f === undefined ? null : wayOf(f.kind); return f === undefined || way == null ? 0 : 1000 * ((of !== "comes" ? way[of] : torn(f, v) === "rams" ? (way.rams ?? way).longer : way.longer) ?? 0); };

/** `containers`: how many she has on her back, as she is drawn. `lifted`: told which of them the fight has moved. */
export type Rest = { readonly obs: Observation | null; readonly containers: number; readonly lifted: (parts: readonly string[]) => void; /** Told what the bar shows, now and when the turn ends, at every change. */ readonly living: (now: Living, goes: Goes) => void; };
export type { Goes, Living };

let laid: Mounted | null = null;
/** What the board that was just put away hands on to the one that is put up in the same moment. */
let falls: Falls | null = null;
/** The board that is on the page now. */
export const stageNow = (): Mounted["stage"] | null => laid?.stage ?? null;
awaitsShips(() => stageNow()?.awaits === true);
/** Puts the board away that lies there. Comes when nothing of it is seen any more. */
export const putAway = async (): Promise<void> => void (await laid?.stage.putAway());

export function Board(p: BoardProps & Rest) {
  const at = useRef<HTMLDivElement>(null), up = useRef<Mounted | null>(null), now = useRef(p);
  const [heard] = useState(() => voice({ brief: quick, caught: rules.caught }));
  now.current = p;
  const { box } = p, bar = barOf(box) * box.scale + box.offset.y, phone = isPhone(box);
  useLayoutEffect(() => {
    const it = mount(p.under(), at.current as HTMLElement, {
      ...(falls === null ? {} : { falls }), rules, calm: calm(), settles, jumps, brief: quick, pace: paced, longer, say: (e) => { doersHear(e); heard.say(e); }, city: cityOnBoard(() => now.current.obs), act: (key) => now.current.act(key), living: (at, goes) => now.current.living(at, goes),
      her: {
        place: placeOf, coming: () => her()?.coming() ?? isOnHerWay(), under: (x) => her()?.under(x) ?? null, paint: (id) => her()?.paint(id) ?? null, canvas: () => her()?.canvas() ?? null, falls: () => her()?.falls() ?? (isOnHerWay() ? 0 : Infinity), arms: body.arms, ...(body.grasps === true ? { grasps: true } : {}), ...(body.rests === true ? { rests: true } : {}), ...(body.stacks === true ? { stacks: true, pick: (x: number, y: number) => her()?.pick(x, y) ?? null } : {}), ...(body.loosens === undefined ? {} : { loosens: (won: boolean) => { const { obs, box } = now.current; return obs === null ? null : body.loosens!(obs, isPhone(box), won); } }), ...(body.tool === undefined ? {} : { tool: body.tool }), ...(body.shard === undefined ? {} : { shard: body.shard }), tell: (what) => void her()?.tell(what),
        boxes: () => Array.from({ length: body.stacks === true ? now.current.containers : Math.min(SLOTS, now.current.containers) }, (_, i) => boxPart(i)), lifted: (parts) => now.current.lifted(parts),
      },
    });
    up.current = laid = it; falls = null;
    (globalThis as { fight?: Mounted }).fight = it;
    return () => { if ((now.current.played?.step.events as readonly Ev[] | undefined)?.some((e) => e.next === true) === true) falls = it.handsOver(); else it.dispose(); up.current = null; if (laid === it) laid = null; };
  }, []);
  // Her own arms hang under her while she fights with these; she has them back, and is whole, on every other page; where she lies dead, `Her` opens her wounds again at once.
  useEffect(() => {
    bear({ hang: false });
    return () => { bear({ hang: true, wounds: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 } }); sound.hold(false); sound.blood(null); sound.open(0); sound.creeps(null); sound.waits(false); };
  }, []);
  useLayoutEffect(() => {
    // The lesson's box hangs lower than the bar it lies on: the ships stand under it, and no word goes behind it (asked for so by the lead, 2026-12-23).
    const size = (): void => up.current?.size(innerWidth, innerHeight, Math.max(bar, document.querySelector(".hf-ask")?.getBoundingClientRect().bottom ?? 0), phone);
    size();
    addEventListener("resize", size);
    return () => removeEventListener("resize", size);
  }, [bar, phone]);
  const see = p.see as Fight, open = see.wounds.map((w) => w.n).join();
  useLayoutEffect(() => {
    const { played } = p;
    heard.knows(see);
    up.current?.show({ see, next: p.next as Fight | null, played: played === null ? null : { n: played.n, key: played.step.key, events: quieted(played.step.events as readonly Ev[], calm()) }, clock: p.clock, legal: p.legal, ...(p.since === undefined ? {} : { since: p.since as Since<Fight> }), act: p.obs?.act ?? 1 } satisfies Shown);
  }, [p.see, p.next, p.played, p.legal]);
  useEffect(() => { bear({ wounds: { ...see.wounds.map((w) => gape(w.n)) } }); }, [open]);
  useEffect(() => sound.blood(see.blood / see.max), [see.blood]);
  // What bleeds, and no hand is on it.
  const free = see.wounds.reduce((n, w, rib) => n + (handsOn(see, `w${rib}`).length > 0 ? 0 : w.n), 0);
  useEffect(() => sound.open(free), [free]);
  return <div ref={at} className="hff-at" />;
}
export const useLifted = (): readonly [readonly string[], (parts: readonly string[]) => void] => useState<readonly string[]>([]);
/** `before`: the fight it was done in. */
export const ms = (step: Fought, before: BoardProps["see"] | null): number => lasts(quieted(step.events as readonly Ev[], calm()), quick(), before === null ? undefined : longer(before as Fight));
