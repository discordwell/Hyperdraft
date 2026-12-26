// A run an earlier build of the game left, written as this build keeps one (engine.tsx `goesOn`): what that build had not
// begins empty, and what has another name now takes it. Every step says the day the game changed. A step goes only when no
// player can still have a run from before it.

import type { GameState, MapState, RelicId, RunState } from "../../../packages/core/src/index.ts";
import { createCard, gainPlace, step } from "../../../packages/core/src/index.ts";
import type { FittingRow } from "../content/fittings.ts";
import { FITTINGS } from "../content/fittings.ts";
import { game } from "../content/index.ts";
import { CINDER } from "../content/keys.ts";
import type { RiderKey } from "../content/riders.ts";
import { layPayload } from "../mechanics/train/lays.ts";
import { freshTrain } from "../mechanics/train/turn.ts";
import type { AshState, Lay, TrainRun, TrainState } from "../mechanics/types.ts";
import { ASH, TRAIN, at } from "../mechanics/types.ts";
import type { LtState } from "./shape.tsx";

/** What the page of 22 December 2026, 22:00, and those before it kept of a run: the cards laid stood beside the pack's state. */
type Left = Omit<LtState, "inner"> & { readonly inner: GameState; readonly lays?: readonly Lay[] };
/** The train of a fight of those builds, where it differs. */
type OldTrain = Partial<Omit<TrainState, "turn" | "run" | "fight">> & {
  readonly fight?: TrainState["fight"];
  readonly run: { readonly fired: Record<string, number>; readonly heatBy: Record<string, number>; readonly damage: Record<string, number> };
  readonly turn: { readonly woke: readonly number[]; readonly laid: readonly number[]; readonly drawn: number; readonly drawnPast: number; readonly repeats: number; readonly boilers: number; readonly highballs: readonly number[]; readonly played: number; readonly hitFoes: readonly number[]; readonly aimed: boolean };
};

/** 2026-12-22, the grown game: a fight's train keeps the order its cards coupled in, what each thing has been counted, and what is there next turn. */
function trainNow(old: OldTrain): TrainState {
  const fresh = freshTrain(old.flatcars!, old.cab ?? 0);
  const { woke, laid, drawn, drawnPast, repeats, boilers, highballs, played, hitFoes, aimed } = old.turn;
  const { flatcars: _f, turn: _t, run, fight: _g, next, ...kept } = old;
  return {
    ...fresh,
    ...kept,
    // Nobody wrote down which came first: front to back is as they mostly do.
    order: Object.keys(old.cars ?? {}).map(Number).sort((a, b) => a - b).map((f) => old.cars![at(f)]!),
    next: { ...fresh.next, ...next },
    run: { ...fresh.run, fired: { ...run.fired }, heatBy: { ...run.heatBy }, damage: { ...run.damage } },
    turn: {
      ...fresh.turn,
      count: { drawn, drawnPast, repeat: repeats, played },
      acted: Object.fromEntries(woke.map((uid) => [String(uid), Math.max(1, run.fired[String(uid)] ?? 1)])),
      laid: [...laid],
      boilers,
      highballed: highballs.length,
      hitFoes: [...hitFoes],
      aimed,
    },
  };
}

/** 2026-12-22, the grown game: three Berths are one, whose card keeps its carriage; the Lamplighter, who does what the Headlamp did, is aboard in its place. */
function fittingsNow(run: RunState, r: TrainRun): { readonly relics: RunState["relics"]; readonly train: TrainRun } {
  const had = run.relics.map(String);
  const berths = had.filter((k) => /^berth_\d$/.test(k));
  const relics = [...new Set(had.flatMap((k) => (k === "headlamp" ? [] : berths.includes(k) ? ["first_class_berth"] : [k])))] as unknown as RunState["relics"];
  const riders = had.includes("headlamp") ? [...new Set([...(r.riders ?? []), "lamplighter" satisfies RiderKey])] : r.riders;
  return { relics, train: { ...r, ...(riders === undefined ? {} : { riders }) } };
}

/** 2026-12-22, the grown game: a shop's shelf or a choice of fittings that held one there is no more holds another he has not, at the same price. */
function shelfNow(screen: GameState["screen"], had: readonly string[]): GameState["screen"] {
  const now = (shelf: readonly RelicId[]): RelicId[] => {
    const seen = new Set<string>([...had, ...shelf]);
    return shelf.map((k) => {
      if (Object.hasOwn(FITTINGS, k)) return k;
      const other = Object.entries<FittingRow>(FITTINGS).find(([x, row]) => row.rarity !== "boss" && !seen.has(x))![0];
      seen.add(other);
      return other as RelicId;
    });
  };
  if (screen.screen === "fence") {
    const names = now(screen.stock.relics.map((r) => r.relic));
    return { ...screen, stock: { ...screen.stock, relics: screen.stock.relics.map((r, i) => ({ ...r, relic: names[i]! })) } };
  }
  if (screen.screen !== "reward") return screen;
  return { ...screen, queue: screen.queue.map((q) => (q.choice === "eliteRelic" || q.choice === "bossRelic" || q.choice === "prizeRelic" ? { ...q, options: now(q.options) } : q)) };
}

/** 2026-12-22, the road: the Devil's offer in Act 2 stands at an Unknown stop, as every happening does; and the road keeps which stop has been answered, so one he has acted at is not asked again. */
function roadNow(map: MapState | undefined, r: TrainRun): { readonly map: MapState | undefined; readonly train: TrainRun } {
  if (map === undefined) return { map, train: r };
  const stops = map.stops.map((s) => ((s.kind as string) === "deal" ? { ...s, kind: "unknown", case: null } : s));
  const done = map.at !== null && map.acted?.includes(map.at) === true && r.road === undefined;
  return { map: { ...map, stops }, train: done ? { ...r, road: { answered: `${map.act}:${map.at}` } } : r };
}

/**
 * 2026-12-24, small sums: every sum of money is a fifth of what it was. Hers, what the shop she stands in asks and what she
 * owes at the Company Store are divided once, each rounded her way; everything else is priced as it is met. A run of a
 * build since says that it is counted so (types.ts `TrainRun.byFive`), and is left as it is.
 */
function moneyNow(run: RunState, screen: GameState["screen"]): { readonly run: RunState; readonly screen: GameState["screen"] } {
  const train = (run.mech as Record<string, unknown> | undefined)?.[TRAIN] as Partial<TrainRun> | undefined;
  if (train?.byFive === true) return { run, screen };
  const less = (n: number): number => Math.floor(n / 5);
  const tab = train?.road?.tab;
  const owes = tab === undefined ? {} : { road: { ...train!.road, tab: less(tab) } };
  const now = { ...run, gold: Math.ceil(run.gold / 5), ...(train === undefined ? {} : { mech: { ...run.mech, [TRAIN]: { ...train, ...owes, byFive: true } as never } }) };
  if (screen.screen !== "fence") return { run: now, screen };
  const cheaper = <T extends { readonly price: number; readonly full?: number }>(shelf: readonly T[]): T[] => shelf.map((x) => ({ ...x, price: less(x.price), ...(x.full === undefined ? {} : { full: less(x.full) }) }));
  const { stock } = screen;
  return { run: now, screen: { ...screen, stock: { ...stock, cards: cheaper(stock.cards), relics: cheaper(stock.relics), removalPrice: less(stock.removalPrice) } } };
}

/** The run as this build keeps one, its cards laid still to be laid. */
export function asKeptNow(saved: Left): { readonly state: LtState; readonly lays: readonly Lay[] } {
  const { lays = [], inner: was, ...page } = saved;
  let { run, screen } = structuredClone(was);
  const old = (run.mech as Record<string, unknown> | undefined)?.[TRAIN] as TrainRun | undefined;
  if (old !== undefined) {
    const { relics, train: fitted } = fittingsNow(run, old);
    const { map, train } = roadNow(run.map, fitted);
    run = { ...run, relics, ...(map === undefined ? {} : { map }), mech: { ...run.mech, [TRAIN]: train as never } };
  }
  ({ run, screen } = moneyNow(run, shelfNow(screen, run.relics)));
  if (screen.screen === "encounter") {
    const fought = (screen.enc.mech as Record<string, unknown>)[TRAIN] as OldTrain | TrainState;
    if (fought.order === undefined) screen = { ...screen, enc: { ...screen.enc, mech: { ...screen.enc.mech, [TRAIN]: trainNow(fought as OldTrain) as never } } };
    // 2026-12-26, no ash pan any more: the Cinders in it lie in the discard pile. So do those a card had thrown before 2026-12-23
    // and not billed yet, for which there was no pan.
    const { pan, thrown } = (screen.enc.mech as Record<string, unknown>)[ASH] as AshState & { readonly pan?: number };
    const billed = pan === undefined ? ((fought.turn as { readonly thrown?: number }).thrown ?? 0) : 0;
    const { discard } = screen.enc.piles;
    for (let n = (pan ?? 0) + billed; n > 0; n--) discard.push(createCard(run, CINDER, 0, "encounter", gainPlace({ ...was, run, screen })));
    screen = { ...screen, enc: { ...screen.enc, mech: { ...screen.enc.mech, [ASH]: { thrown: thrown + billed } satisfies AshState } } };
  }
  // 2026-12-23: an act has no card of its own, its name being on its chart.
  const seam = page.seam.filter((p) => !p.panel.startsWith("act/"));
  return { state: { ...page, seam, inner: { ...was, run, screen } }, lays };
}

/**
 * 2026-12-22, the lays: a card laid leaves the hand and is paid for there and then, where it stood in the hand till the
 * turn's end. Each is laid again by the rules; one they refuse now is back in the hand, its energy unspent.
 */
export function laidAgain(state: GameState, lays: readonly Lay[]): GameState {
  return lays.reduce((s, lay) => {
    const r = step(game, s, { t: "mech", id: TRAIN, payload: layPayload(lay) });
    return r.ok ? r.state : s;
  }, state);
}
