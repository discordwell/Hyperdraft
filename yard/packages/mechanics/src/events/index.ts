// Events: a stop on the map with nobody to fight, where each thing to be had has its price (map kind `event`, core
// `StopDoes`). A game writes its events as data (`EventDef`) and gives them to its defining module as
// `hub: eventHub(EVENTS)`; this file draws which one stands at a stop, lists what the run can pay for, and makes the
// trade. Every event can be left alone, and no event is met twice in a run while another is left.

import type { CallerGift, CardId, Game, HubActs, HubOffer, HubView, Json, MapState, MechFault, RelicId, RewardRoll, RunState, Seed, Sim } from "@yard/core";
import { article, cardId, createCard, drawFrom, gainGold, gainPlace, give, giftWorth, giveRelic, healRun, heroHealthWord, modulesOf, openGifts, relicId, rngKeys, seed, stopAt, sumSaid, wordsOf } from "@yard/core";

/** What a choice costs: health (never the last of it), gold, a card of the deck, or a junk card the deck then holds. */
export type EventCost = { readonly health: number } | { readonly gold: number } | { readonly card: string } | { readonly curse: string };
/**
 * What a choice gives: health back, gold, a card, or a relic; `gift`: anything a caller can give (core `CallerGift`: a card improved, three to choose
 * from), and `own`: something only this game has (`EventOwn`), both in the words of `says`.
 */
export type EventGain = { readonly health: number } | { readonly gold: number } | { readonly card: string } | { readonly relic: string } | { readonly gift: CallerGift; readonly says: string } | { readonly own: string; readonly says: string };
/** What a game does itself for a gain of its `own`: whether it can be had now, and what it does; `does` returns what of the module's run state it changes. */
export type EventOwn = { readonly can: (run: RunState, r: Json | null, own: string) => boolean; readonly does: (sim: Sim, r: Json | null, own: string) => Json };

export type EventChoice = { readonly label: string; readonly pays: readonly EventCost[]; readonly gets: readonly EventGain[] };
export type EventDef = {
  /** Small letters and dashes. */
  readonly id: string;
  readonly name: string;
  /** What lies there that the picture, the name and the buttons do not say, in a sentence. Absent where they say it all. */
  readonly says?: string;
  readonly choices: readonly EventChoice[];
  /** The words on the way out, which costs nothing. */
  readonly leave: string;
  /** The acts it can stand in. Absent: every one. */
  readonly acts?: readonly number[];
};

type Met = { readonly act: number; readonly stop: string; readonly event: string };
type EventRun = { readonly met: readonly Met[] };
const metOf = (r: Json | null): readonly Met[] => (r as EventRun | null)?.met ?? [];

/** The game's hub with its events beside it, so a page finds the words of the one it stands at (`eventAt`). */
export type EventHub = HubActs & { readonly events: readonly EventDef[] };

// ---- which event ----------------------------------------------------------------------------------------------------

/** A hash of the act's map. The sim's players look ahead on other seeds, and the event before them must stay the same. */
function mapSeed(map: MapState): Seed {
  let h = 0x811c9dc5;
  for (const ch of map.stops.map((s) => `${s.id}:${s.kind}:${s.case ?? ""};`).join("")) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return seed(h);
}

/** The event the run stands at and has not answered, or null. */
function standing(all: readonly EventDef[], game: Game, run: RunState, r: Json | null, own?: EventOwn): { readonly def: EventDef; readonly stop: string } | null {
  const here = run.map === undefined ? null : stopAt(run.map);
  if (run.map === undefined || here === null || game.content.map?.kinds[here.kind]?.does.does !== "event") return null;
  const met = metOf(r);
  if (met.some((m) => m.act === run.act && m.stop === here.id)) return null;
  const events = all.filter((e) => e.acts === undefined || e.acts.includes(run.act));
  // One that hands out a relic he has does not come: one he was at before comes again instead (the owner, 2026-12-25: "you shouldn't get the rubber duck event if you already have hte rubber duck").
  const useful = events.filter((e) => !e.choices.some((c) => c.gets.some((g) => "relic" in g && run.relics.includes(relicId(g.relic)))));
  const fresh = useful.filter((e) => !met.some((m) => m.event === e.id));
  const open = fresh.filter((e) => e.choices.some((c) => canPay(run, c, r, own)));
  const def = drawFrom(mapSeed(run.map), rngKeys.event(run.act, here.id, "pick"), 0, [open, fresh, useful, events].find((p) => p.length > 0) ?? [], (e) => e.id);
  return def === undefined ? null : { def, stop: here.id };
}

// ---- the trade ------------------------------------------------------------------------------------------------------

/** The run's copy of a card an event may take: the least upgraded, the oldest first. A card held for one act is not the deck's to give. */
const copyOf = (run: RunState, card: CardId) =>
  Object.values(run.deck)
    .filter((c) => c.card === card && c.lifetime === "run")
    .sort((a, b) => a.tier - b.tier || a.uid - b.uid)[0];

/** Whether the run can pay for a choice, and what it gives can still be had. */
function canPay(run: RunState, c: EventChoice, r: Json | null, own?: EventOwn): boolean {
  const pays = c.pays.every((p) => ("health" in p ? run.hp > p.health : "gold" in p ? run.gold >= p.gold : "card" in p ? copyOf(run, cardId(p.card)) !== undefined : true));
  return pays && c.gets.every((g) => ("own" in g ? own?.can(run, r, g.own) === true : !("relic" in g) || !run.relics.includes(relicId(g.relic))));
}

function gain(sim: Sim, card: string): void {
  const id = cardId(card);
  const tier = sim.game.content.tuning.starterTier ?? 0;
  const uid = createCard(sim.state.run, id, tier, "run", gainPlace(sim.state));
  sim.log.emit({ e: "cardGained", card: uid, def: id, tier, lifetime: "run" });
}

/** Returns what a gain of the game's own changes in the module's run state. */
function trade(sim: Sim, c: EventChoice, r: Json | null, stop: string, own?: EventOwn): Json {
  const run = sim.state.run;
  for (const p of c.pays) {
    if ("health" in p) {
      run.hp -= p.health;
      sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -p.health, after: run.hp, cause: "damage" });
    } else if ("gold" in p) gainGold(sim, -p.gold);
    else if ("card" in p) {
      const uid = copyOf(run, cardId(p.card))!.uid;
      delete run.deck[uid];
      sim.log.emit({ e: "cardRemoved", card: uid });
    } else gain(sim, p.curse);
  }
  const later: RewardRoll[] = [];
  let changed: Json = {};
  for (const [i, g] of c.gets.entries()) {
    if ("gift" in g) later.push(...give(sim, `event${run.act}${stop}${i}`, g.gift));
    else if ("own" in g) changed = own!.does(sim, r, g.own);
    else if ("health" in g) healRun(sim, g.health);
    else if ("gold" in g) gainGold(sim, g.gold);
    else if ("card" in g) gain(sim, g.card);
    else giveRelic(sim, relicId(g.relic));
  }
  if (later.length > 0) openGifts(sim, later);
  return changed;
}

/** About what a choice is worth in health, so the sim's plain player, who takes the first act listed, takes a good one. */
function worth(game: Game, run: RunState, c: EventChoice): number {
  const paid = c.pays.map((p) => ("health" in p ? p.health * (run.hp * 2 <= run.maxHp ? 2 : 1) : "gold" in p ? p.gold / 5 : "card" in p ? 2 : 8));
  const got = c.gets.map((g) => ("gift" in g ? giftWorth(game, run, g.gift) / 5 : "own" in g ? 15 : "health" in g ? Math.min(g.health, run.maxHp - run.hp) : "gold" in g ? g.gold / 5 : "card" in g ? 8 : 15));
  return got.reduce((a, n) => a + n, 0) - paid.reduce((a, n) => a + n, 0);
}

// ---- words ----------------------------------------------------------------------------------------------------------

const list = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "nothing") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const cardName = (game: Game, id: string): string => game.content.cards[cardId(id)]?.name ?? id;

/** A cost as its button says it: "8 health", "a Heavy Coat from your deck". */
export const costWords = (game: Game, p: EventCost): string => ("health" in p ? `${p.health} ${heroHealthWord(wordsOf(game))}` : "gold" in p ? sumSaid(wordsOf(game), p.gold) : "card" in p ? `${article(cardName(game, p.card))} from your deck` : `${article(cardName(game, p.curse))} in your deck`);
export const gainWords = (game: Game, g: EventGain): string => ("says" in g ? g.says : "health" in g ? `${g.health} ${heroHealthWord(wordsOf(game))} back` : "gold" in g ? sumSaid(wordsOf(game), g.gold) : "card" in g ? article(cardName(game, g.card)) : (game.content.relics[relicId(g.relic)]?.name ?? g.relic));

// ---- the hub --------------------------------------------------------------------------------------------------------

const payloadOf = (e: EventDef, way: number | "leave"): string => `event:${e.id}:${way}`;

export function eventHub(events: readonly EventDef[], own?: EventOwn): EventHub {
  const choiceOf = (payload: string): EventChoice | undefined => events.flatMap((e) => e.choices.filter((_, i) => payloadOf(e, i) === payload))[0];
  return {
    events,
    menu: (game, run, r, at) => {
      const here = at === undefined || at.screen === "board" ? standing(events, game, run, r, own) : null;
      if (here === null) return [];
      const { def } = here;
      const offers = def.choices.flatMap((c, i): { readonly w: number; readonly offer: HubOffer }[] =>
        canPay(run, c, r, own) ? [{ w: worth(game, run, c), offer: { payload: payloadOf(def, i), name: `${def.name}: ${c.label}`, price: list(c.pays.map((p) => costWords(game, p))), gives: list(c.gets.map((g) => gainWords(game, g))), forced: true } }] : [],
      );
      const leave = { w: 0, offer: { payload: payloadOf(def, "leave"), name: `${def.name}: ${def.leave}`, price: "nothing", forced: true } satisfies HubOffer };
      return [...offers, leave].sort((x, y) => y.w - x.w).map((x) => x.offer);
    },
    apply: (sim, r, payload) => {
      const run = sim.state.run;
      const here = standing(events, sim.game, run, r, own);
      const c = choiceOf(payload);
      if (here === null || !payload.startsWith(`event:${here.def.id}:`) || (c === undefined ? payload !== payloadOf(here.def, "leave") : !canPay(run, c, r, own))) throw new Error(`no event here takes ${payload} now`);
      const changed = c === undefined ? {} : trade(sim, c, r, here.stop, own);
      return { ...(changed as object), met: [...metOf(r), { act: run.act, stop: here.stop, event: here.def.id }] } satisfies EventRun;
    },
    trap: (_game, payload) => choiceOf(payload)?.pays.some((p) => "health" in p || "curse" in p) === true,
  };
}

/** Each id an event names that the game's content does not have, for the module's `check`. */
export function eventFaults(game: Game, events: readonly EventDef[]): MechFault[] {
  const { cards, relics } = game.content;
  return events.flatMap((e) =>
    e.choices.flatMap((c) =>
      [...c.pays, ...c.gets].flatMap((x) => {
        const id = "card" in x ? x.card : "curse" in x ? x.curse : "relic" in x ? x.relic : null;
        const known = id === null || ("relic" in x ? relics[relicId(id)] : cards[cardId(id)]) !== undefined;
        return known ? [] : [{ code: "event-names-nothing", path: `events.${e.id}`, message: `"${c.label}" names '${id}', which the game's content does not have` }];
      }),
    ),
  );
}

// ---- for a page -----------------------------------------------------------------------------------------------------

/** The event a page stands at: its words and each way through it, with the action's key, or null where the run cannot pay. */
export type EventAt = { readonly def: EventDef; readonly leave: string; readonly keys: readonly (string | null)[] };

/** The event among a board's acts (`BoardView.hub`), or null for none. */
export function eventAt(game: Game, hub: readonly HubView[] | undefined): EventAt | null {
  for (const m of modulesOf(game)) {
    const keyOf = (e: EventDef, way: number | "leave"): string | null => hub?.find((h) => h.key === `mech:${m.id}:${payloadOf(e, way)}`)?.key ?? null;
    for (const def of (m.hub as Partial<EventHub> | undefined)?.events ?? []) {
      const leave = keyOf(def, "leave");
      if (leave !== null) return { def, leave, keys: def.choices.map((_, i) => keyOf(def, i)) };
    }
  }
  return null;
}
