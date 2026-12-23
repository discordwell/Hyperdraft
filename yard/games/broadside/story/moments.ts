// What a turn of a fight was, in the words the voices wait for, and the board at the worst of it. It reads the fight's own
// events, so nothing is said that did not happen.

import { crosses, rim } from "../fight/geo.ts";
import { endsOf } from "../fight/item.ts";
import { K } from "../fight/numbers.ts";
import type { Ev, Fight, Foe, Kind } from "../fight/index.ts";
import type { Bout, Deeds, Snap } from "./state.ts";

/** What the picker needs of the fight's data. */
export type Kinds = Readonly<Record<string, Kind>>;

/** The hull a hit must take to be talked about. */
const LOUD = 14;
/** How near two ships are when one has slipped by the other. */
const NEAR = 2.2;

const own = (e: Ev): boolean => e.act === undefined || e.act === 0;
const small = (e: Ev): boolean => e.side === "port" || e.side === "starboard";

/** Reads one turn into the bout and the deeds, and says what it was. `after` is null when the fight ended with it. */
export function turnOf(before: Fight, after: Fight | null, events: readonly Ev[], kinds: Kinds, bout: Bout, deeds: Deeds): Set<string> {
  const when = new Set<string>();
  const foe = new Map<string, Foe>([...before.foes, ...before.due, ...(after?.foes ?? [])].map((f) => [f.id, f]));
  const kindOf = (id: string | undefined): Kind | undefined => kinds[foe.get(id ?? "")?.kind ?? ""];
  const mine = events.find((e) => e.t === "sail" && e.id === "me");
  const path = mine?.path ?? [];
  const share = (n: number): number => n / before.max;

  const honked = new Set<string>();
  const onto = new Map<string, number>();
  const passed = { port: new Set<string>(), starboard: new Set<string>() };
  let dealt = 0;
  let wrecked = 0;
  let hull = before.hp;
  deeds.turns++;
  for (const e of events) {
    if (e.t === "hit" && e.by === "me") {
      const dmg = e.dmg ?? 0;
      dealt += dmg;
      if (e.card === "ram" || e.card === "crash") deeds.crashes += dmg;
      else {
        deeds.honks += dmg;
        bout.loud++;
        if (e.side !== undefined && own(e)) {
          honked.add(e.side);
          onto.set(e.to ?? "", (onto.get(e.to ?? "") ?? 0) + 1);
        }
        if (dmg > deeds.biggest && dmg >= LOUD) when.add("biggest");
        deeds.biggest = Math.max(deeds.biggest, dmg);
      }
    }
    if ((e.t === "hit" || e.t === "crash") && foe.has(e.by ?? e.from ?? "") && foe.has(e.to ?? "") && e.by !== e.to) when.add("others");
    if (e.t === "ram") when.add(kindOf(e.to)?.parks && foe.get(e.to ?? "")?.open === 1 ? "crashParked" : "crash");
    if (e.t === "crash" && e.to === "me") when.add("rammed");
    if (e.t === "push" && e.by === "me") { when.add("shove"); deeds.shoved++; }
    if (e.t === "pass" && small(e)) passed[e.side as "port" | "starboard"].add(e.to ?? "");
    if (e.t === "dies") {
      wrecked++;
      const kind = foe.get(e.to ?? "")?.kind ?? "";
      deeds.wrecks[kind] = (deeds.wrecks[kind] ?? 0) + 1;
    }
    if (e.t === "bow" && e.n === 0) when.add("miss");
    if (e.t === "test" && e.done === true) when.add("testDone");
    if (e.t === "hurt") {
      const dmg = e.dmg ?? 0;
      deeds.lost += dmg;
      bout.hurt += dmg;
      deeds.to[before.fight] = (deeds.to[before.fight] ?? 0) + dmg;
      if (dmg > 0 && e.from !== undefined) {
        if (e.side === "stern") { when.add("behind"); deeds.behind += dmg; }
        if (e.side === "bow" && e.card !== "ram") when.add("front");
        when.add(`hitBy:${before.fight}`);
      }
      hull = e.hp ?? hull;
    }
  }
  for (const side of ["port", "starboard"] as const) if (honked.has(side)) {
    if (side === "port") { bout.left++; deeds.left++; } else { bout.right++; deeds.right++; }
  }
  if (honked.has("port") && honked.has("starboard")) when.add("both");
  if (onto.size >= 3) when.add("three");
  if ([...onto.values()].some((n) => n >= 3)) when.add("twice");
  if (wrecked > 0) when.add(wrecked > 1 ? "two" : "wreck");
  if (dealt > deeds.bestTurn && dealt >= 3 * LOUD) when.add("best");
  deeds.bestTurn = Math.max(deeds.bestTurn, dealt);
  if (passed.port.size > 0 && passed.starboard.size > 0) {
    const close = events.filter((e) => e.t === "pass" && (e.gap ?? 9) <= K.CLOSE);
    if (close.some((e) => e.side === "port") && close.some((e) => e.side === "starboard")) when.add("between");
  }
  bout.quiet = honked.size === 0 ? bout.quiet + 1 : 0;
  if (bout.quiet === 2) when.add("idle");
  if (bout.left >= 3 && bout.right === 0) when.add("left");

  const { len, turn } = before.plan;
  if (len >= K.TOP) { when.add("fast"); deeds.fast++; }
  if (len > K.TOP + 1) when.add("veryFast");
  if (len <= K.SLOW) when.add("slow");
  if (Math.abs(turn) >= 150) when.add("around");
  if (before.helm.skid === 1 && before.plan.swing !== 0) when.add("skid");
  if (before.item.kind === "line" && before.item.done === "open") {
    const [x1, y1, x2, y2] = endsOf(before.item, K.LINE);
    if (crosses(path.filter((_, i) => i % 3 !== 2), x1, y1, x2, y2)) when.add("red");
  }
  const at = after?.me;
  if (at && rim(at.x, at.y) > 0.86) when.add("edge");
  if (before.turn > 10 && !bout.long) { bout.long = true; when.add("long"); }
  if (hull > 0 && share(hull) < 0.25 && bout.low < 2) { bout.low = 2; when.add("quarter"); }
  else if (hull > 0 && share(hull) < 0.5 && bout.low < 1) { bout.low = 1; when.add("half"); }
  return when;
}

/** Every card loaded for this turn, by its id. */
export function loadedIn(before: Fight): string[] {
  return Object.values(before.ports).flatMap((side) => side.flatMap((l) => (l.old ? [] : [before.cards[l.c]?.id ?? ""])));
}

type At = { x: number; y: number; h: number };
const along = (path: readonly number[], share: number): At => {
  const n = Math.max(0, Math.min(path.length / 3 - 1, Math.round(share * (path.length / 3 - 1))));
  return { x: path[3 * n] ?? 0, y: path[3 * n + 1] ?? 0, h: path[3 * n + 2] ?? 0 };
};

/**
 * The worst moment of a turn: the board as the worst hit landed. It weighs the hull lost in that one hit, and more when
 * the ship was hit from two sides, was still driving, or did it to herself.
 */
export function worstOf(before: Fight, events: readonly Ev[], group: string, last: boolean): Snap | null {
  const me: At = { ...before.me };
  const foes = new Map(before.foes.map((f) => [f.id, { kind: f.kind, x: f.x, y: f.y, h: f.h, hp: f.hp, max: f.max }]));
  const paths = new Map<string, readonly number[]>();
  const sides = new Set<string>();
  let worst: Snap | null = null;
  for (const e of events) {
    const f = foes.get(e.id ?? e.to ?? "");
    if (e.t === "sail" && e.path) {
      paths.set(e.id ?? "", e.path);
      Object.assign(e.id === "me" ? me : (f ?? {}), along(e.path, 1));
    } else if ((e.t === "push" || e.t === "towed") && f) Object.assign(f, { x: e.x ?? f.x, y: e.y ?? f.y, h: e.h ?? f.h });
    else if (e.t === "hit" && f) f.hp = e.hp ?? f.hp;
    if (e.t !== "hurt" || !(e.dmg ?? 0)) continue;
    if (e.side !== undefined) sides.add(e.side);
    const driving = own(e);
    const self = e.from === undefined || e.card === "ram";
    const score = (e.dmg ?? 0) / before.max + (self ? 0.08 : 0) + (sides.size > 1 ? 0.08 : 0) + (driving ? 0.05 : 0) + (last ? 0.08 : 0) + ((e.hp ?? 0) / before.max < 0.3 ? 0.06 : 0);
    if (worst !== null && worst.score >= score) continue;
    const by = foes.get(e.from ?? "");
    if (by && !driving && e.from) Object.assign(by, along(paths.get(e.from) ?? [by.x, by.y, by.h], e.at ?? 1));
    worst = {
      score, act: before.act, group, me: driving && paths.has("me") ? along(paths.get("me") ?? [], e.at ?? 1) : { ...me },
      foes: [...foes.values()].filter((x) => x.hp > 0).map(({ kind, x, y, h, hp, max }) => ({ kind, x, y, h, hurt: Math.round((1 - hp / max) * 100) / 100 })),
      from: by ? { x: by.x, y: by.y } : null, side: e.side ?? null, hull: Math.round(((e.hp ?? 0) / before.max) * 100) / 100, self,
    };
  }
  return worst;
}

/** The end of a turn with the most ships close by. */
export function parkedAt(after: Fight, group: string): Snap | null {
  const near = after.foes.filter((f) => Math.hypot(f.x - after.me.x, f.y - after.me.y) < NEAR + 1);
  if (near.length === 0) return null;
  const score = near.length + near.reduce((n, f) => n + 1 / (1 + Math.hypot(f.x - after.me.x, f.y - after.me.y)), 0) / 10;
  return { score, act: after.act, group, me: { x: after.me.x, y: after.me.y, h: after.me.h }, foes: after.foes.map((f) => ({ kind: f.kind, x: f.x, y: f.y, h: f.h, hurt: 0 })), from: null, side: null, hull: Math.round((after.hp / after.max) * 100) / 100, self: true };
}
