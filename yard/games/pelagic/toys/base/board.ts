// The made-up fight as the game's own water draws it (client/board/board.ts `Board`): everyone with their orders and what
// becomes of them if END TURN were pressed now. With `was`, the fight before a play she only holds yet: who the play
// brings stands there already, who it sinks is still there and pale, and what it does to each is in `hits` (its `events`).

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Board, Fish as BFish, Kin as BKin, Lane } from "../../client/board/board.ts";
import type { Ended, Fates, Fight, Fish, Happened, Kin } from "./fight.ts";
import { endTurn, figOf, kinPower, kinTough, moveOf, powerOf, strikeOf, toughOf } from "./fight.ts";

export type View = {
  readonly board: Board;
  /** What the play she holds takes of each, by figure. */
  readonly hits: ReadonlyMap<FigureId, number>;
  /** The fight this is of, with the play in it. */
  readonly then: Fight;
};

type Is = "printed" | "more" | "less";
const against = (n: number, printed: number): Is => (n > printed ? "more" : n < printed ? "less" : "printed");
const plate = (power: number, toughness: number, printed: readonly [number, number], damage: number): Board["fish"][number]["plate"] => ({ power, toughness, powerIs: against(power, printed[0]), toughnessIs: damage > 0 ? "less" : against(toughness, printed[1]) });

/** Two lists as one, in the order of the first: what stood before a play, and what stands after it. */
function both<T>(was: readonly T[], now: readonly T[], id: (x: T) => number): readonly { readonly x: T; readonly gone: boolean }[] {
  const here = new Map(now.map((x) => [id(x), x]));
  const old = new Set(was.map(id));
  return [...was.map((x) => ({ x: here.get(id(x)) ?? x, gone: !here.has(id(x)) })), ...now.filter((x) => !old.has(id(x))).map((x) => ({ x, gone: false }))];
}

/** What the board needs of a view that no toy's rule reads. */
const NONE = { tier: 0, row: 0 as const, place: 0, card: null, stings: false } as const;

export function viewOf(f: Fight, o: { readonly was?: Fight | undefined; readonly events?: readonly Happened[] | undefined; readonly passed?: readonly Fish[] | undefined; readonly playing?: boolean; readonly planning?: boolean; readonly lives?: { readonly maren: number; readonly hunter: number; readonly food: number } | null; /** END TURN by a toy's own rules. */ readonly end?: ((f: Fight) => Ended<unknown>) | undefined } = {}): View {
  const was = o.was ?? f;
  const ended = f.over !== null ? null : (o.end ?? endTurn)(f);
  const fates: Fates = ended?.fates ?? { fish: new Map(), kin: new Map(), strikes: [] };
  const then = ended?.f ?? f;
  const last = ended?.events.at(-1)?.lives ?? { maren: f.maren.hp, hunter: f.hunter.hp, food: f.food };
  const hits = new Map<FigureId, number>();
  for (const e of o.events ?? []) if (e.t === "hurt") hits.set(e.who, (hits.get(e.who) ?? 0) + e.n);
  const now = o.lives ?? { maren: was.maren.hp, hunter: was.hunter.hp, food: was.food };

  const fish = [...both<Fish>(was.fish, f.fish, (x) => x.id), ...(o.passed ?? []).map((x) => ({ x, gone: true }))].map(({ x, gone }): BFish => {
    const a = fates.fish.get(x.id);
    const strike = a?.strike ?? null;
    const ate = a?.ate ?? 0;
    const printed = { power: x.power, toughness: x.toughness };
    const body = { power: powerOf(x) + ate, toughness: toughOf(x) + x.damage + ate };
    const p = plate(body.power, body.toughness - x.damage, [x.power, x.toughness], x.damage);
    return {
      id: x.id, fig: figOf(x), name: x.name, art: x.art, order: gone ? { kind: "w" } : x.order, plate: p, fresh: x.fresh, tapped: x.tapped, ate,
      dies: gone ? "end" : (a?.dies ?? null), takes: a?.takes ?? 0, strike: strike === null ? null : { n: strike.n, at: strike.at }, past: 0,
      parts: (strike?.parts ?? []) as BFish["parts"], doubt: false, pulled: null,
      view: { ...NONE, id: x.id, kind: x.key, name: x.name, printed, now: body, plate: p, bites: x.grown, pump: { power: x.pump, toughness: 0 }, damage: x.damage, isNew: x.fresh, tapped: x.tapped, order: x.order.kind, guards: x.order.guards ?? null },
    };
  });

  const kin = both<Kin>(was.kin, f.kin, (k) => k.uid).map(({ x: k, gone }): BKin => {
    const a = fates.kin.get(k.uid);
    const p = plate(kinPower(k), kinTough(k), [k.power, k.toughness], k.damage);
    const canBlock = !k.tapped && !k.dazzled && !gone;
    return {
      uid: k.uid, fig: figOf(k), name: k.name, art: k.art, plate: p, does: moveOf(k) === "strike" ? "strike" : "wait", tapped: k.tapped, dazzled: k.dazzled, grabbed: false, holds: gone ? null : (a?.holds ?? null),
      dies: gone ? "end" : (a?.dies ?? null), takes: a?.takes ?? 0, ate: 0,
      view: { uid: k.uid, name: k.name, printed: { power: k.power, toughness: k.toughness }, now: { power: kinPower(k), toughness: kinTough(k) + k.damage }, plate: p, bites: k.grown, damage: k.damage, tapped: k.tapped, canBlock, stings: false, blocks: null },
      // Nothing the water draws reads the core's own view of a foe.
      foe: {} as BKin["foe"],
    };
  });

  const lanes: Lane[] = [];
  const lane = (ref: Lane["ref"], foe: number, amount: number, tapped: boolean, comes: boolean): void => {
    const s = fates.strikes.find((x) => x.ref === ref);
    lanes.push({ ref, foe, amount, times: 1, flags: [], comes: comes && s !== undefined, lands: s?.lands ?? amount, reaches: s?.reaches ?? 0, guards: (s?.guards ?? []) as Lane["guards"], fig: `e${foe}` as FigureId, hidden: false, tapped });
  };
  lane("h", f.hunter.uid, strikeOf(f.hunter), false, f.over !== "wins");
  for (const { x: k, gone } of both<Kin>(was.kin, f.kin, (q) => q.uid)) if (moveOf(k) === "strike") lane(k.uid, k.uid, kinPower(k), k.tapped, !gone && !k.dazzled);

  const over = f.over ?? then.over;
  const board: Board = {
    key: f.key, turn: f.turn, planning: o.planning ?? (o.playing !== true && f.over === null), playing: o.playing ?? false, fish, kin,
    hunter: { uid: f.hunter.uid, fig: figOf(f.hunter), name: f.hunter.name, art: f.hunter.art, boss: false, foe: {} as BKin["foe"], hp: now.hunter, max: f.hunter.max, after: last.hunter, dies: over === "wins", does: "strike", ate: 0 },
    lanes, food: { now: now.food, after: last.food, eaten: 0 }, maren: { hp: now.maren, max: f.maren.max, after: last.maren, bill: 0 },
    doubt: false, verdict: over, ink: null, glowing: false, outcome: null,
  };
  return { board, hits, then };
}
