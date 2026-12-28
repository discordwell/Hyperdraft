// Writes a run down while it is played (packages/shell/src/kept/tale.ts), stop by stop: what lay there, what she took of
// it, and what each fight took from her turn by turn. What is written so far is data (`Telling`) and lies in the run's save, so
// that the next build of the game writes on. Pure: it reads what the player saw and what each step said, and no page.

import type { ActionKey, KeptTells, Log } from "../../../../packages/shell/src/game.ts";
import { tongue } from "../../content/game.ts";
import type { State as Fighting } from "../../fight/types.ts";
import type { Observation } from "../../rules/observe.ts";
import type { CardInDeck, CardOffer, Deal, Fate, RunEvent } from "../../rules/types.ts";
import type { Fought, PageEvent, Shape } from "../engine.ts";
import { FIGHT, engine, groupName, groupSaid } from "../engine.ts";
import { faceOf } from "../face.ts";
import { bledOf, signalWords } from "../say.ts";
import { END } from "../words.ts";
import type { ActTold, CardKey, CardTold, FightTold, GoodsTold, Got, OfferTold, PartTold, ShipTold, StopTold, Story, TurnTold } from "./story.ts";

type Any = Pick<CardOffer, "id" | "way"> & { readonly both?: true };
const keyOf = ({ id, way, both }: Any): CardKey => `${id}${way === null ? "" : `/${way}`}${both === true ? "/both" : ""}`;
type Open<T> = { -readonly [K in keyof T]: T[K] };
type Stop = Omit<Open<StopTold>, "parts"> & { readonly parts: Open<PartTold>[] };
type Act = Omit<Open<ActTold>, "ways"> & { readonly ways: (readonly string[])[] };
/** What is written so far. `pages`: which part of the stop she is at tells of which page; `fight`: the one that goes on, by its part there; `lost`: why she was lost, in lines. */
export type Telling = {
  readonly acts: readonly ActTold[]; readonly stops: readonly StopTold[]; readonly cards: Readonly<Record<CardKey, CardTold>>; readonly names: Story["names"];
  readonly pages: Readonly<Record<string, number>>;
  readonly fight: { readonly part: number; readonly turns: readonly TurnTold[]; readonly ships: readonly ShipTold[] } | null;
  readonly lost: readonly string[];
};
const NOTHING: Telling = { acts: [], stops: [], cards: {}, names: {}, pages: {}, fight: null, lost: [] };
/** A fight as it goes on. */
type Fight = { readonly part: Open<FightTold & { got: Got }>; readonly turns: Map<number, { did: string[]; cost: number; by: Map<string, number> }>; readonly ships: Map<string, { n: number; cost: number }> };

const fightIn = (obs: Observation): Fighting | null => ("at" in obs.page && obs.page.at === "fight" ? (obs.page.fight as Fighting | null) : null);
const events = (log: Log<PageEvent>): readonly PageEvent[] => log.filter((x): x is Extract<typeof x, PageEvent> => "e" in x);
/** Which page of a stop something was done on, by what lay on it: a page that comes again once something else was asked is the same one. */
const pageOf = ({ page }: Observation): string => {
  if (!("ask" in page)) return page.at === "signal" ? `signal ${page.id}` : page.at;
  const on = page.ask === "wrecks" ? page.wrecks.map((w) => w.foe) : page.ask === "parts" ? page.cards.map(keyOf) : page.ask === "aboard" ? page.who : page.ask === "arm" ? page.kinds : [];
  return `${page.ask} ${on.join()}`;
};

/** What changed between two moments, but for a fight's own. */
function gotOf(a: Observation, b: Observation, had: (c: CardInDeck) => CardKey): Got {
  const n = (k: "blood" | "bloodMax" | "containers" | "lights", got = b[k] - a[k]): Got => (got === 0 ? {} : { [k]: got });
  const was = new Map(a.deck.map((c) => [c.uid, c])), is = new Map(b.deck.map((c) => [c.uid, c])), away = (o: Observation): ReadonlySet<string> => new Set(o.out.map((x) => x.card.uid));
  const [out, outThen] = [away(a), away(b)];
  const joined = b.deck.filter((c) => !was.has(c.uid) && !out.has(c.uid)).map(had), gone = a.deck.filter((c) => !is.has(c.uid) && !outThen.has(c.uid)).map(had);
  const better = b.deck.flatMap((c) => ((old) => (old === undefined || keyOf(old) === keyOf(c) ? [] : [[had(old), had(c)] as const]))(was.get(c.uid)));
  const people = (o: Observation): readonly string[] => o.people.map((p) => p.id), aboard = people(b).filter((p) => !people(a).includes(p)), off = people(a).filter((p) => !people(b).includes(p));
  const arms = b.arms.length > a.arms.length ? b.arms.filter((k, i) => b.arms.indexOf(k) === i && b.arms.filter((x) => x === k).length > a.arms.filter((x) => x === k).length) : [];
  const racks = b.racks.all - a.racks.all;
  return {
    ...n("blood"), ...n("bloodMax"), ...n("containers"), ...n("lights"), ...(racks === 0 ? {} : { racks }), ...(b.day === a.day ? {} : { days: b.day - a.day }),
    ...(joined.length === 0 ? {} : { joined }), ...(better.length === 0 ? {} : { better }), ...(gone.length === 0 ? {} : { gone }), ...(aboard.length === 0 ? {} : { aboard }), ...(off.length === 0 ? {} : { off }), ...(arms.length === 0 ? {} : { arms }),
  };
}
/** Two of them as one. */
function added(a: Got, b: Got): Got {
  const out: Record<string, unknown> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const had = out[k];
    if (typeof v === "number") { const sum = ((had as number | undefined) ?? 0) + v; if (sum === 0) delete out[k]; else out[k] = sum; } else out[k] = [...((had as readonly unknown[] | undefined) ?? []), ...(v as readonly unknown[])];
  }
  return out as Got;
}

/** Writes on, on a copy of what can still change: the last stop and the fight in it. */
function writing(from: Telling) {
  const cards: Record<CardKey, CardTold> = { ...from.cards }, names: Record<string, { name: string; line: string }> = { ...from.names }, acts: Act[] = from.acts.map((a) => ({ ...a, ways: [...a.ways] }));
  const stops: Stop[] = from.stops.map((s, i, all) => ({ ...s, parts: i < all.length - 1 ? (s.parts as Open<PartTold>[]) : s.parts.map((p) => ({ ...p })) })), open = stops.at(-1)?.parts ?? [];
  const on = from.fight === null ? undefined : (open[from.fight.part] as Fight["part"] | undefined);
  let fight: Fight | null = on === undefined ? null : { part: on, turns: new Map(from.fight!.turns.map(({ n, did, cost, by }) => [n, { did: [...did], cost, by: new Map(by) }])), ships: new Map(from.fight!.ships.map(({ id, n, cost }) => [id, { n, cost }])) };
  let /** What is told of the pages of the stop she is at. */ pages = new Map(Object.entries(from.pages).flatMap(([page, i]) => (open[i] === undefined ? [] : [[page, open[i]] as const]))), lost = from.lost;
  /** It as data again. */
  const written = (): Telling => {
    const { parts } = stops.at(-1)!;
    return { acts, stops, cards, names, pages: Object.fromEntries([...pages].map(([page, part]) => [page, parts.indexOf(part)])), fight: fight === null ? null : { part: parts.indexOf(fight.part), turns: turnsOf(fight), ships: shipsOf(fight) }, lost };
  };
  const card = (c: Any): CardKey => {
    const key = keyOf(c), { name, grip, text } = faceOf({ ...c, way: c.way });
    cards[key] ??= { id: c.id, way: c.way, ...(c.both === true ? { both: true as const } : {}), name, grip, text: tongue.card(c.id, c.both === true ? "both" : c.way).text || text };
    return key;
  };
  const named = (id: string, line = "", name = tongue.name(id)): string => { names[id] ??= { name, line }; return id; };
  const person = (id: string): string => named(id, tongue.personWords(id));

  /** The chart as it is, with the ways she has sailed on it. */
  const actOf = ({ act, chart, difficulty }: Observation): Act => {
    const had = acts.find((x) => x.act === act); if (had !== undefined) return had;
    const told: Act = {
      act, ways: [],
      stops: chart.stops.map(({ id, x, y, kind, group, foes }) => ({ id, x, y, kind, lead: foes[0] === undefined ? null : named(foes[0].id), group: group === null ? null : named(group, "", groupName(group, difficulty)) })),
      lanes: chart.stops.flatMap((s) => s.lanes.filter((l) => s.id < l.to).map((l) => [s.id, l.to, l.days] as const)),
    };
    acts.push(told); return told;
  };
  const comes = (obs: Observation, days: number, got: Got): Stop => {
    const s = obs.chart.stops.find((x) => x.id === obs.chart.at), to: Stop = { act: obs.act, at: obs.chart.at, kind: s?.kind ?? "gate", day: obs.day, lights: obs.lights, days, got, parts: [] };
    actOf(obs); stops.push(to); pages = new Map(); return to;
  };
  const here = (obs: Observation): Stop => { const last = stops.at(-1); return last !== undefined && last.act === obs.act && last.at === obs.chart.at ? last : comes(obs, 0, {}); };
  /** The part that tells of this page; a new one where it was not open yet. */
  const told = (obs: Observation, make: () => OfferTold): Open<PartTold> => {
    const at = here(obs), page = pageOf(obs), had = pages.get(page); if (had !== undefined) return had;
    const part = { ...make(), got: {} } as Open<PartTold>; at.parts.push(part); pages.set(page, part); return part;
  };
  /** What belongs to no page of its own, and goes with what was done last here. */
  const with_ = (obs: Observation): Open<PartTold> => { const { parts } = here(obs), last = parts.at(-1); if (last !== undefined) return last; const part = { t: "did", what: "other", got: {} } as Open<PartTold>; parts.push(part); return part; };

  const goodsOf = ({ goods }: Pick<Deal, "goods">): GoodsTold => (goods.kind === "part" ? { is: "part", card: card(goods.card) } : goods.kind === "person" ? { is: "person", id: person(goods.id) } : goods.kind === "blood" ? { is: "blood", n: goods.n } : { is: "surgery" });

  const begins = (obs: Observation): void => {
    const f = fightIn(obs), { page } = obs; if (f === null || !("at" in page) || page.at !== "fight") return;
    const part = { t: "fight", group: named(page.group, "", groupName(page.group, obs.difficulty)), rank: page.rank, ships: [], from: f.blood, to: f.blood, turns: [], end: null, containers: obs.containers, lights: obs.lights, got: {} } as Fight["part"];
    here(obs).parts.push(part); fight = { part, turns: new Map(), ships: new Map() }; seen(f);
  };
  /** Each kind of ship by the most of it there ever was at a time. */
  const seen = (f: Fighting): void => { for (const kind of new Set(f.foes.map((x) => x.kind))) { const n = f.foes.filter((x) => x.kind === kind).length, had = fight!.ships.get(named(kind)); fight!.ships.set(kind, { n: Math.max(n, had?.n ?? 0), cost: had?.cost ?? 0 }); } };

  const fights = (key: string, a: Observation, b: Observation, log: readonly PageEvent[]): void => {
    if (fight === null) begins(a);
    const f = fightIn(a), then = fightIn(b); if (fight === null || f === null) return;
    const turn = fight.turns.get(f.turn) ?? { did: [], cost: 0, by: new Map<string, number>() }; fight.turns.set(f.turn, turn);
    const own = key.slice(FIGHT.length), over = b.page, end = "at" in over && over.at === "end", won = !end || over.won;
    if (own !== "end") { const did = engine.did?.(a, key as ActionKey)?.did; if (did !== undefined) turn.did.push(did); }
    const left = then !== null && then.group === f.group ? then.blood : end && !won ? 0 : b.blood;
    // While the fight goes on it says itself what each ship has cost; its last step says only which wound bled.
    const bled = bledBy(f, log), took = then !== null && then.group === f.group ? Object.entries(then.cost ?? {}).map(([k, x]) => [k, x - (f.cost?.[k] ?? 0)] as const) : bled.by;
    // The step she was lost in cost her what she had, however hard they struck: "-96" beside 58 blood was taken for a mistake by all who read it (2026-12-26). What each ship struck for is told beside it.
    turn.cost += f.blood - left;
    for (const [kind, n] of took) if (n !== 0) { turn.by.set(kind, (turn.by.get(kind) ?? 0) + n); const ship = fight.ships.get(kind); fight.ships.set(named(kind), { n: ship?.n ?? 0, cost: (ship?.cost ?? 0) + n }); }
    if (then !== null && then.group === f.group) return seen(then);
    const { part } = fight;
    part.to = left; part.end = end && !won ? "lost" : "won"; part.containers = part.containers - b.containers; part.lights = part.lights - b.lights;
    close();
    if (end && !won) { const fought = log.find((e): e is Fought => e.e === "fought"); lost = [b.tally.lostTo === null ? "" : END.lostLine(groupSaid(b.tally.lostTo, b.difficulty), fought?.near ?? null), bledOf(fought?.events ?? [])].filter((line) => line !== ""); }
  };
  const close = (): void => {
    if (fight === null) return;
    fight.part.turns = turnsOf(fight); fight.part.ships = shipsOf(fight); fight = null;
  };

  /** What she took of what lay there; what it gave besides goes with it. */
  const takes = (key: string, a: Observation, b: Observation): void => {
    const { page } = a, [verb = "", one = "", two = ""] = key.split(":"), got = gotOf(a, b, card);
    let part: Open<PartTold>; /** Joined by what is told as taken. */ let shown: CardKey | null = null, who: string | null = null;
    if ("ask" in page) switch (page.ask) {
      case "wrecks": {
        part = told(a, () => ({ t: "wrecks", wrecks: page.wrecks.map((w) => ({ foe: named(w.foe), parts: w.parts.map(card), did: null, took: null })), kept: (page.kept ?? []).map(({ foe, by }) => ({ foe: named(foe), by: person(by) })) }));
        if (part.t === "wrecks" && (verb === "graft" || verb === "eat" || verb === "strip")) { const i = Number(one), offer = page.wrecks[i]?.parts.find((c) => c.id === two); shown = offer === undefined ? null : card(offer); const did: Fate = verb; part.wrecks = part.wrecks.map((w, j) => (j === i ? { ...w, did, took: shown } : w)); }
        break;
      }
      case "parts": { part = told(a, () => ({ t: "parts", cards: page.cards.map(card), took: null })); if (part.t === "parts" && verb === "take") { const offer = page.cards.find((c) => c.id === one); shown = offer === undefined ? null : card(offer); part.took = shown; } break; }
      case "aboard": part = told(a, () => ({ t: "people", who: page.who.map(person), took: null })); if (part.t === "people" && verb === "yes") part.took = who = one; break;
      case "arm": part = told(a, () => ({ t: "arm", arms: page.kinds.map(person), took: null })); if (part.t === "arm" && verb === "arm") { part.took = one; shown = null; } break;
      // What goes, and what gets better: asked for what was done just before.
      default: part = with_(a);
    } else switch (page.at) {
      case "port": { part = told(a, () => ({ t: "dock", deals: page.deals.map((d) => ({ who: named(d.who), price: d.price, goods: goodsOf(d), took: false })) })); if (part.t === "dock" && verb === "deal") { const i = Number(one), goods = page.deals[i]?.goods; if (goods?.kind === "part") shown = card(goods.card); if (goods?.kind === "person") who = goods.id; part.deals = part.deals.map((d, j) => (j === i ? { ...d, took: true } : d)); } break; }
      case "graveyard": { part = told(a, () => ({ t: "field", things: page.things.map((x) => ({ card: x.card === null ? null : card(x.card), salvage: x.salvage === null ? null : named(x.salvage, x.words), took: false })) })); if (part.t === "field" && verb === "done") { part.things = part.things.map((x, i) => ({ ...x, took: page.things[i]?.lifted === true })); const lay = part.things.flatMap((x) => (x.took && x.card !== null ? [x.card] : [])); part.got = added(part.got, without(got, lay)); return; } break; }
      case "signal": { part = told(a, () => ({ t: "signal", id: named(page.id, "", signalWords(page.id).name), choices: page.choices.map((c) => ({ name: signalWords(page.id, page.about).choice(c.id), pays: c.price, gives: c.gain, took: false })) })); if (part.t === "signal" && verb === "choose") { const at = page.choices.findIndex((c) => c.id === one); part.choices = part.choices.map((c, i) => (i === at ? { ...c, took: true } : c)); } break; }
      case "quiet": part = told(a, () => ({ t: "did", what: "heal" })); break;
      case "seam": part = told(a, () => ({ t: "did", what: "seam" })); break;
      case "chart": part = verb === "feed" ? told(a, () => ({ t: "did", what: "feed" })) : with_(a); break;
      default: part = with_(a);
    }
    const rest = without(got, shown === null ? [] : [shown]), { aboard, arms, ...more } = rest, others = aboard?.filter((p) => p !== who), arm = part.t === "arm" ? undefined : arms;
    for (const p of [...(aboard ?? []), ...(rest.off ?? []), ...(arms ?? [])]) person(p);
    part.got = added(part.got, { ...more, ...(others === undefined || others.length === 0 ? {} : { aboard: others }), ...(arm === undefined ? {} : { arms: arm }) });
  };
  /** Without the parts that are seen as taken already, each once. */
  const without = (got: Got, shown: readonly CardKey[]): Got => {
    const left = [...shown], joined = got.joined?.filter((c) => { const i = left.indexOf(c); if (i < 0) return true; left.splice(i, 1); return false; }), { joined: _, ...rest } = got;
    return joined === undefined || joined.length === 0 ? rest : { ...rest, joined };
  };

  return {
    written,
    first(obs: Observation): void { actOf(obs); comes(obs, 0, {}); begins(obs); },
    step(k: ActionKey, a: Observation, b: Observation, log: Log<PageEvent>): void {
      const key: string = k, all = events(log), sailed = all.find((e): e is Extract<RunEvent, { e: "sailed" }> => e.e === "sailed");
      if (fightIn(a) !== null && key.startsWith(FIGHT)) fights(key, a, b, all);
      else if (sailed !== undefined) { actOf(a).ways.push(sailed.way); const { days: _, ...got } = gotOf(a, b, card); comes(b, sailed.days, got); }
      else takes(key, a, b);
      if (b.act !== a.act) comes(b, 0, {});
      if (fight === null && fightIn(b) !== null) begins(b);
    },
    story(last: Observation): Story {
      close();
      const { page } = last, deck = new Map<CardKey, number>(); for (const c of last.deck) { const key = card(c); deck.set(key, (deck.get(key) ?? 0) + 1); }
      for (const { id } of last.people) person(id); for (const id of last.arms) person(id);
      return {
        v: 1, acts, stops: stops.filter((s) => s.parts.length > 0 || s.kind !== "gate"), cards, names,
        end: { day: last.day, blood: last.blood, bloodMax: last.bloodMax, containers: last.containers, lights: last.lights, lightsMax: last.lightsMax, racks: last.racks.all, deck: [...deck].map(([c, n]) => ({ card: c, n })), people: last.people.map((p) => p.id), arms: last.arms, lost: "at" in page && page.at === "end" && !page.won ? lost : [], to: last.tally.lostTo },
      };
    },
  };
}

const turnsOf = ({ turns }: Fight): readonly TurnTold[] => [...turns].map(([n, { did, cost, by }]): TurnTold => ({ n, did: [...did], cost, by: [...by] }));
const shipsOf = ({ ships }: Fight): readonly ShipTold[] => [...ships].map(([id, { n, cost }]): ShipTold => ({ id, n, cost }));

/** How the shell has a run of ours told (`GameClient.kept.tells`). */
export const TELLS: KeptTells<Shape, Telling> = {
  begins(first) { const w = writing(NOTHING); w.first(first); return w.written(); },
  step(told, key, a, b, log) { const w = writing(told); w.step(key, a, b, log); return w.written(); },
  story(told, last) { return writing(told).story(last); },
};

type Blow = { readonly t: string; readonly id?: string; readonly kind?: string; readonly by?: string; readonly rib?: number | null; readonly n?: number; readonly of?: string };
/** The blood she lost in the last step of a fight, and to which ships: a wound's to the one that opened it, any other to the one that did something last. */
function bledBy(f: Fighting, log: readonly PageEvent[]): { readonly all: number; readonly by: readonly (readonly [string, number])[] } {
  const opened = new Map<number, string | undefined>(f.wounds.map((w, i) => [i, w.of])), ships = new Map(f.foes.map((x) => [x.id, x.kind])), by: [string, number][] = [];
  let all = 0, doer: string | undefined;
  for (const e of log.flatMap((x) => (x.e === "fought" ? (x.events as readonly Blow[]) : []))) {
    if (e.t === "enter" && e.id !== undefined && e.kind !== undefined) ships.set(e.id, e.kind);
    doer = ships.get((e.t === "foe" ? e.id : e.by) ?? "") ?? doer;
    if (e.t === "wound" && typeof e.rib === "number" && e.of !== undefined) opened.set(e.rib, e.of);
    if (e.t !== "bleed") continue;
    const of = typeof e.rib === "number" ? opened.get(e.rib) : doer; all += e.n ?? 0;
    if (of !== undefined) by.push([of, e.n ?? 0]);
  }
  return { all, by };
}
