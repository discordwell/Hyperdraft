/// <reference path="../play.d.ts" />
// What a run shows of the cards and parts there are, for `pnpm yard pools --game broadside` (packages/count/src/walks.ts). A match takes its own player half
// a minute, so each fight is won with any key, for the share of her hull such a fight costs; with `--fought` they are fought, and one that is
// lost counts as won and leaves her a third of it.

import type { Met, Offer, Seen } from "../../../packages/count/src/pools.ts";
import { CARD } from "../../../packages/count/src/pools.ts";
import type { How, OwnPools, Walk } from "../../../packages/count/src/walks.ts";
import { fight, run as whole } from "../content/index.ts";
import { type Run, road } from "../play/run/road.mjs";
import { pilots } from "./run.ts";

const SPARED = 0.3, ACTS = 3;
/** What its rarities are called in the other games. */
const RARITY = { common: "plain", uncommon: "seldom", rare: "old" } as const;
const FROM: Readonly<Record<string, Offer["from"]>> = { start: "opening", fight: "fight", captain: "hard", gap: "boss", yard: "shop" };
const COSTS: Readonly<Record<string, number>> = { fight: 0.08, captain: 0.2, end: 0.3 };
const RANK: Readonly<Record<string, Met["what"]>> = { fight: "fight", captain: "hard", end: "boss" };

type Toy = { readonly over: (f: unknown) => string | null; readonly see: (f: unknown) => { readonly me: { readonly hull: number } }; readonly ROAD: { readonly cards: Readonly<Record<string, readonly [number, string]>>; readonly families?: readonly (readonly string[])[] }; readonly NAMES: Readonly<Record<string, string>> };
/** All that lies at a stop besides what is typed for the page. */
type Lies = { readonly offer?: readonly string[]; readonly one?: { readonly parts: readonly string[] }; readonly card?: string | null; readonly part?: string | null; readonly shown?: number; readonly finds?: readonly { readonly card?: string; readonly part?: string }[]; readonly stock?: readonly { readonly id: string }[]; readonly goods?: readonly { readonly id: string }[] };

function walk({ difficulty, fought }: How): Walk {
  const toy = fight as unknown as Toy, hull = whole.start(1, difficulty).of;
  /** What the fight that is on costs where it is not fought. */
  let costs = 0;
  const run = road({
    ...toy,
    over: (f: unknown) => (!fought || toy.over(f) === "lost" ? "won" : toy.over(f)),
    see(f: unknown) {
      const v = toy.see(f), left = !fought ? Math.max(hull / 10, v.me.hull - costs * hull) : toy.over(f) === "lost" ? SPARED * hull : v.me.hull;
      return { ...v, me: { ...v.me, hull: Math.ceil(left) } };
    },
  } as never);
  const { PARTS, plain } = whole;
  /** What lies here, cards by the name they had before they were refitted. */
  const laid = (s: Run): readonly (readonly [string, readonly string[]])[] => {
    const h = (s.here ?? {}) as Lies, finds = (h.finds ?? []).slice(0, h.shown);
    const goods = [...(h.offer ?? []), ...(h.goods ?? []).map((x) => x.id), h.card, ...finds.map((f) => f.card)].flatMap((id) => (typeof id === "string" ? [plain(id)] : []));
    return [[CARD, goods], ["part", [...(h.one?.parts ?? []), ...(h.stock ?? []).map((x) => x.id), h.part, ...finds.map((f) => f.part)].flatMap((id) => (typeof id === "string" ? [id] : []))]];
  };
  const seen = (seed: number): Seen => {
    let s = run.start(seed, difficulty), stop = "";
    const player = pilots.knows(seed), offers: Offer[] = [], met: Met[] = [], stops: number[] = [], first = s.deck.length;
    let open: Offer[] = [];
    for (let steps = 0; s.end === null; steps++) {
      if (steps > 20_000) return { seed, whole: false, end: "does not end", offers, met, stops, deck: { first, last: s.deck.length, better: 0 } };
      const here = `${s.act}:${s.at}`, { kind, signal } = s.place === "stop" ? run.stopAt(s) : { kind: "", signal: undefined };
      if (s.place === "stop" && here !== stop) {
        stop = here;
        open = laid(s).flatMap(([what, ids]) => (ids.length === 0 ? [] : [{ act: s.act + 1, from: FROM[kind] ?? "event", what, ids, took: [] }]));
        offers.push(...open);
        if (signal !== undefined) met.push({ act: s.act + 1, what: "event", id: signal });
      }
      stops[s.act] = Math.max(stops[s.act] ?? 0, s.at);
      const fights = s.place === "fight";
      costs = (fights ? COSTS[run.stopAt(s).kind] : undefined) ?? 0;
      const r = run.step(s, fights && !fought ? run.legal(s)[0]!.key : player(s)).state, came = [...missing(r.deck.map(plain), s.deck.map(plain)).filter((id) => id !== "jammed").map((id) => [CARD, id] as const), ...missing(r.parts, s.parts).map((id) => ["part", id] as const)];
      for (const [what, id] of came) {
        const from = open.find((o) => o.what === what && o.ids.includes(id));
        if (from !== undefined) (from.took as string[]).push(id);
        else offers.push({ act: s.act + 1, from: "given", what, ids: [id], took: [id] });
      }
      for (const x of r.log.slice(s.log.length)) if (RANK[x.kind] !== undefined) met.push({ act: s.act + 1, what: RANK[x.kind]!, id: x.id });
      s = r;
    }
    return { seed, whole: s.end === "won", end: s.end ?? "", offers, met, stops, deck: { first, last: s.deck.length, better: s.deck.filter((id) => plain(id) !== id).length } };
  };
  const acts = Array.from({ length: ACTS }, (_, i) => i + 1), all = (of: string): string[] => Object.entries(toy.ROAD.cards).flatMap(([id, [, r]]) => (r === of ? [id] : []));
  return {
    stock: {
      title: "Ponderous", acts: ACTS, names: toy.NAMES, kinds: (toy.ROAD.families ?? []).map((ids, i) => ({ name: `family ${i + 1}`, ids })),
      pools: [...Object.entries(RARITY).map(([group, its]) => ({ what: CARD, group, ids: all(its) })), { what: "part", group: "", ids: Object.keys(whole.COMMON).filter((id) => PARTS[id] !== undefined) }],
      foes: acts.flatMap((act) => {
        const { kinds, captains, end, first: soft = [] } = whole.act(act - 1);
        return [{ act, what: "fight" as const, ids: [...new Set([...soft, ...kinds.flat()])] }, { act, what: "hard" as const, ids: captains }, { act, what: "boss" as const, ids: end }].filter((f) => f.ids.length > 0);
      }),
    },
    goes: fought ? "every fight played" : "her own player chooses the way, and every fight is won at once",
    run: seen,
  };
}

/** What the first list has and the second has not, each as often as it is more. */
function missing(now: readonly string[], was: readonly string[]): string[] {
  const left = [...was];
  return now.filter((id) => ((i) => (i < 0 ? true : (left.splice(i, 1), false)))(left.indexOf(id)));
}

export const pools: OwnPools = { walk };
