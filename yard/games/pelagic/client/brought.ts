// What a step between two hunts changed, read as it is done (slice.tsx) and drawn by the page after it: homing.tsx sees it
// home, and deck.tsx tells who came back and who grew.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Committed } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { basicOf } from "../mechanics/fall/button.ts";
import { lostOf } from "../skin/arms.ts";
import { fallPayload } from "./hub.ts";
import type { Colour, PgObs, Shape, Took, Went } from "./shape.tsx";

/**
 * What a step between two hunts changed of what she holds, or the catch a hunt that is over has paid (`hunt`). `cards`: each
 * with the offer it was taken from, where it was one. `lost` and `got`: health, each by itself, since a step can do both.
 */
export type Brought = {
  readonly cards: readonly { readonly uid: number; readonly offer: { readonly uid: number; readonly from: string } | null }[];
  /** The plain sources that came and went by themselves, by their colours, as her deck's colours changed with it. */
  readonly sources: { readonly come: readonly Colour[]; readonly go: readonly Colour[] };
  readonly bettered: readonly number[];
  readonly gone: readonly number[];
  readonly relics: readonly string[];
  readonly gold: number;
  readonly lost: number;
  readonly got: number;
  /** The hunt it won, whose catch comes out of the one that was beaten (`comesOut`). */
  readonly hunt?: true;
};

/** Every change of her health in a step's log. */
const healthIn = (log: readonly unknown[]): readonly number[] =>
  (log as readonly (GameEvent | { readonly children: readonly unknown[] })[]).flatMap((x) => ("children" in x ? healthIn(x.children) : x.e === "hp" && x.unit.unit === "player" ? [x.delta] : []));

/** What a step brought, or null where it changed nothing she holds; of a hunt only what winning it paid. */
export function broughtBy({ before, after, shown }: Pick<Committed<Shape>, "before" | "after" | "shown">): Brought | null {
  const gold = after.run.gold - before.run.gold;
  if (before.screen.view === "encounter") return after.screen.view === "reward" && gold > 0 ? { cards: [], sources: { come: [], go: [] }, bettered: [], gone: [], relics: [], gold, lost: 0, got: 0, hunt: true } : null;
  const had = new Map(before.run.deck.map((c) => [c.uid as number, c]));
  const has = new Set(after.run.deck.map((c) => c.uid as number));
  const held = new Set(before.run.relics.map((r) => r.relic as string));
  const health = healthIn(shown);
  const sourcesOf = (deck: PgObs["run"]["deck"], other: { readonly has: (uid: number) => boolean }) => deck.flatMap((c) => (other.has(c.uid as number) ? [] : (basicOf(game, c.card) ?? [])));
  const b: Brought = {
    cards: after.run.deck.flatMap((c) => (had.has(c.uid) ? [] : [{ uid: c.uid as number, offer: offeredAs(before, c.card) }])),
    sources: { come: sourcesOf(after.run.deck, had), go: sourcesOf(before.run.deck, has) },
    bettered: after.run.deck.flatMap((c) => ((had.get(c.uid)?.tier ?? c.tier) < c.tier ? [c.uid as number] : [])),
    gone: [...had.keys()].filter((uid) => !has.has(uid)),
    relics: after.run.relics.flatMap((r) => (held.has(r.relic) ? [] : [r.relic as string])),
    gold,
    lost: health.reduce((n, d) => n + Math.max(0, -d), 0),
    got: health.reduce((n, d) => n + Math.max(0, d), 0),
  };
  return b.cards.length + b.bettered.length + b.gone.length + b.relics.length + b.lost + b.got === 0 && b.gold === 0 ? null : b;
}

/** The face a card just taken was offered as (stops.tsx `Offered`: on a reward, at the cleaners and in an Unknown), or null for one that comes by itself. */
function offeredAs(o: PgObs | null, card: string): { readonly uid: number; readonly from: string } | null {
  const s = o?.screen;
  if (s?.view === "reward" && s.choice.choice === "card") {
    const i = s.choice.options.findIndex((f) => f.card === card);
    return i < 0 ? null : { uid: 1000 + i, from: "reward" };
  }
  if (s?.view === "board") {
    const takes = (s.hub ?? []).flatMap((h) => { const p = String(h.key).split(":take:"); return p.length === 2 ? [p[1]] : []; });
    const at = takes.indexOf(card);
    return at < 0 ? null : { uid: 3000 + at, from: "unknown" };
  }
  const i = s?.view === "fence" ? s.cards.findIndex((c) => !c.sold && c.card.card === card) : -1;
  return i < 0 ? null : { uid: 2000 + i, from: "shop" };
}

/** The way of an Unknown a step took, or the one it goes on with (mechanics/fall/gang.ts: `way:<piece>:<n>`, then `give:<uid>` before what it gives); null once it is done. */
export function tookAfter(was: Took | null, { key, before }: Pick<Committed<Shape>, "key" | "before">): Took | null {
  const [verb, a, b] = fallPayload(key as string)?.split(":") ?? [];
  if (verb === "way" && a !== undefined && b !== undefined) return { piece: a, way: Number(b), lost: Math.round(10 * lostOf(before.run.hp, before.run.maxHp)) / 10 };
  const left = verb === "give" ? before.run.deck.find((c) => c.uid === Number(a))?.card : undefined;
  return was === null || left === undefined ? null : { ...was, left };
}

const atHome = (o: PgObs): readonly number[] => (o.deck?.cards ?? []).flatMap((c) => (c.home ? [c.uid] : []));

/**
 * Who came back by themselves, who grew for the run and who joined for the last fight in a step (`Local.went`), told until she travels on or changes the
 * deck by hand; a later step that moves none leaves the note as it was.
 */
export function wentAfter(was: Went | null, c: Pick<Committed<Shape>, "action" | "before" | "after">): Went | null {
  const act = c.action.t === "pack" ? c.action.action.t : null;
  if (act === "setting" || c.after.screen.view === "encounter") return null;
  const after = atHome(c.after);
  const back = atHome(c.before).filter((uid) => !after.includes(uid) && c.after.deck?.cards.some((x) => x.uid === uid) === true);
  const had = new Map((c.before.deck?.cards ?? []).map((x) => [x.uid, x.grown]));
  const grew = (c.after.deck?.cards ?? []).filter((x) => x.grown > (had.get(x.uid) ?? 0)).map((x) => x.uid);
  // Regression (a stranger, 2026-12-24): three little fish hung on her line after a hunt, "nothing told me what or why".
  const come = c.before.screen.view !== "encounter" ? [] : (c.after.deck?.kit ?? []).filter((name) => c.before.deck?.kit.includes(name) !== true);
  // Regression (a stranger, 2026-12-27): 67 at the end of an act was 78 on the next one's map, "nothing on the page said that I was healed or by how much".
  const healed = c.after.run.act > c.before.run.act ? Math.max(0, c.after.run.hp - c.before.run.hp) : 0;
  return back.length + grew.length + come.length + healed > 0 ? { back, grew, come, healed, act: c.after.run.act, least: c.after.deck?.least ?? 0 } : act === "travel" ? null : was;
}
