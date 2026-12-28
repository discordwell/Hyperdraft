// The chart and the pages between two fights as the page of the session holds them (page.ts `Chart`, `Choice`).

import { only, some } from "../../../protocol/src/only.ts";
import { cardName } from "./game.ts";
import type { After, CardInDeck, Hold, Page, Seen, SeenStop } from "./game.ts";
import type { AtChart, Chart, Choice, Cost, Offer, Part, Pays, Prisoner, Stop, StopFight, Then } from "./page.ts";
import { s } from "./say.ts";
import { findOf, goodsOf, groupName, inDeck, partOf, whoIs } from "./things.ts";

export const ACTS = ["The Approach", "The Cordon", "The Shadow"];
const WHY: Readonly<Record<string, string>> = {
  racks: "no cubicle is free", containers: "too few containers", whole: "your blood is full", hands: "too few free hands", grown: "no part can be made better", done: "done", price: "you cannot pay that",
  nothing: "it would change nothing now", blood: "the city is dark, and those days would cost you more blood than you have to give",
};
const kindOf = (x: { readonly kind: string }, act: number, acts: number): string => (x.kind === "boss" ? (act === acts ? "The berth" : "The way out") : ({ gate: "The way in", fight: "A fight", hard: "A prison ship", port: "A dock", quiet: "The drift", lifeboat: "Escape pods", graveyard: "A wreck field", signal: "A signal" }[x.kind] ?? x.kind));
const STOPS: Readonly<Record<string, string>> = {
  port: "Containers buy a part, blood, a person, or make a part better. You can leave one part here for good.", quiet: "Days buy blood, a new part, or make a part better.", lifeboat: "Three people. One of them comes aboard.",
  graveyard: "Parts and other finds. Take what you can hold.", signal: "Two or three choices, each with a price.",
};

const thenOf = (obs: Seen, a: Pick<After, "lights" | "harder">): Then => ({ lights: Math.max(0, a.lights), ...(a.harder > obs.siege.harder ? { larger: a.harder } : {}) });

// ---------------------------------------------------------------------------
// The chart

/** What a fight will cost her. It takes seconds, so a session keeps it. */
export type Reckon = (stop: SeenStop) => Cost;
/** What the fight there will about cost her, as the page reckons it: fought some times by an ordinary player, with dice that are not the run's. */
export function reckon(h: Hold, stop: SeenStop): Cost {
  const m = stop.meets!, cost = h.cost.costOf(m.blood, Array.from({ length: h.cost.DICE }, (_, i) => h.cost.leftOf(h.book.door, m, i + 1)));
  return cost === "dies" ? { dies: true } : { blood: cost.about, ...(cost.bad === null ? {} : { badly: cost.bad }) };
}

function fightAt(h: Hold, obs: Seen, x: SeenStop, all: boolean, cost: Reckon): StopFight {
  const { name } = h.tongue, hard = obs.difficulty === "hard" ? { hard: true as const } : {}, known = h.book.door.known, told = new Set<string>();
  const ships = x.foes.map(({ id, comes }) => {
    const k = told.has(id) ? undefined : h.engine.kindIn(known, hard, id);
    told.add(id);
    return only<StopFight["ships"][number]>({ name: name(id), comes, asks: k?.asks === undefined ? undefined : h.fill(k.text, k.n ?? {}), pull: k?.asks?.icon === "catch" ? k.pull : undefined });
  });
  const last = (): StopFight["last"] => { const k = h.engine.kindIn(known, hard, x.foes[0]?.id ?? ""); return only<NonNullable<StopFight["last"]>>({ hull: k === undefined || k.tally === true ? undefined : h.fullHull(k, obs.rules["foeHull"]!), lights: Math.max(0, x.after.lights), follows: obs.difficulty === "hard" ? true : undefined }); };
  return only<StopFight>({
    cost: x.meets === null ? undefined : cost(x), warns: x.kind === "hard" && x.meets === null ? "It strikes hard, and can take half your blood." : undefined, ships,
    back: some((x.back ?? []).map((b) => ({ name: name(b.kind), ...(b.blood > 0 && obs.difficulty !== "hard" ? { blood: b.blood } : {}) }))),
    last: x.kind === "boss" && obs.act === obs.acts ? last() : undefined, pays: paysOf(h, x, all), begins: x.told?.of === "boss" ? h.said.BEGIN_WORDS["weak"] : undefined,
  });
}
function paysOf(h: Hold, x: SeenStop, all: boolean): Pays | undefined {
  if (x.pays === null) return undefined;
  const { shows, eat, strip, feasts, kept, person, arm } = x.pays, { name } = h.tongue, carry = [...new Set(x.foes.flatMap((f) => f.parts))];
  const prisoner: Prisoner | undefined = person === null ? undefined : person.is === "person" ? whoIs(h, person.id!) : person.is === "stranger" ? { unknown: true } : { containers: person.n ?? 0 };
  const besides = { arm: arm ? (true as const) : undefined, prisoner };
  if (kept?.all === true) return only<Pays>({ leaves: "one", keptBy: name(kept.by), ...besides });
  return only<Pays>({ parts: shows, blood: eat, containers: strip, both: feasts ? true : undefined, keptBy: kept === null ? undefined : name(kept.by), ...besides, carry: some(carry.map((id) => (all ? partOf(h, { id, level: 0, way: null }) : { name: name(id) }))) });
}

function stopOf(h: Hold, obs: Seen, x: SeenStop, all: boolean, cost: Reckon): Stop {
  const { told } = x, bleeds = obs.blood - x.after.blood, { relit } = x.after;
  const offers: readonly Offer[] = [
    ...(told?.deals ?? []).map((d) => ({ name: h.tongue.name(d.who), price: d.price, ...goodsOf(h, d.goods) })), ...(told?.things ?? []).map((t) => findOf(h, t)), ...(told?.people ?? []).map((id) => ({ thing: whoIs(h, id) })),
  ];
  return only<Stop>({
    id: x.id, kind: kindOf(x, obs.act, obs.acts), name: x.group === null ? undefined : groupName(h, x.group, obs.difficulty), days: x.days, halts: x.halts ?? undefined,
    then: only<Stop["then"]>({ ...thenOf(obs, { ...x.after, lights: x.after.lights - relit }), relit: relit > 0 ? relit : undefined, costs: bleeds > 0 ? bleeds : undefined }),
    ways: x.lanes.map(({ to, days }) => ({ to, days })), returns: x.returns === null ? undefined : h.said.COMES_BACK.line(x.returns), says: x.group === null ? STOPS[x.kind] : undefined,
    heals: x.group === null && x.kind === "quiet" ? healsAt(h, obs, x) : undefined,
    fight: x.group === null ? undefined : fightAt(h, obs, x, all, cost), offers: some(offers),
  });
}

function healsAt(h: Hold, obs: Seen, x: SeenStop): NonNullable<Stop["heals"]> {
  const blood = Math.round(h.book.numbers.heal * obs.rules["heal"]!), lacks = Math.max(0, obs.bloodMax - x.after.blood);
  return { blood, ...(lacks < blood ? { lacks } : {}) };
}

/** The chart. `at`: she is on it, and not at a stop's own page. */
export function chartOf(h: Hold, obs: Seen, at: boolean, all: boolean, cost: Reckon): Chart {
  const stops = [...obs.chart.stops].sort((a, b) => a.x - b.x), here = stops.find((x) => x.here)!, ahead = stops.filter((x) => !x.been && x.kind !== "gate");
  const parts = [...new Set(ahead.filter((x) => x.open && x.pays?.kept?.all !== true).flatMap((x) => x.foes.flatMap((f) => f.parts)))];
  return only<Chart>({
    ...(at ? { on: here.id, ways: here.lanes.map(({ to, days }) => ({ to, days })), been: stops.filter((x) => x.been).map((x) => x.id) } : {}),
    stops: ahead.map((x) => stopOf(h, obs, x, all, cost)), parts: at && !all ? some(parts.map((id) => partOf(h, { id, level: 0, way: null }, true))) : undefined,
  });
}

// ---------------------------------------------------------------------------
// The other pages

type Asks = Exclude<Page, { kind: "fight" | "end" | "chart" }>;
/** What stands beside the act with this key; undefined: its name says it all. */
type Beside = (key: string) => Omit<Offer, "act"> | undefined;
type Made = Omit<Choice, "offers"> & { readonly beside: Beside; readonly shut?: readonly Offer[] };

export function atChart(obs: Seen, { feed }: Extract<Page, { kind: "chart" }>, keys: readonly string[], idOf: (key: string) => string): AtChart {
  return { place: "map", ...(feed === null || !keys.includes("feed") ? {} : { offers: [{ act: idOf("feed"), blood: feed.n, /* the game says how many are left then */ price: obs.containers - feed.containers, days: feed.days, then: thenOf(obs, feed.after) }] }) };
}

/** `keys`: what can be done there. */
export function choiceOf(h: Hold, obs: Seen, page: Asks, keys: readonly string[], idOf: (key: string) => string): Choice {
  const { beside, shut = [], ...made } = askOf(h, obs, page);
  return { ...only<Omit<Choice, "offers">>(made), offers: [...keys.flatMap((key) => { const more = beside(key); return more === undefined ? [] : [{ act: idOf(key), ...more }]; }), ...shut] };
}

function askOf(h: Hold, obs: Seen, page: Asks): { readonly [K in keyof Made]: Made[K] | undefined } & Pick<Made, "place" | "page" | "choose" | "beside"> {
  const { name } = h.tongue, mine = (uid: string): CardInDeck => obs.deck.find((c) => c.uid === uid)!, free = Math.max(0, obs.racks.free), cannot = (why: string | null): { readonly cannot: string } => ({ cannot: WHY[why ?? ""] ?? String(why) });
  const takes = free > 0 ? `A part takes a cubicle for good. ${s(free, "cubicle is", "cubicles are")} free.` : "No cubicle is free. You say what is cut loose for a part.";
  switch (page.kind) {
    case "wrecks": return {
      place: "reward", page: "wrecks", choose: `THE WRECKS. One thing for each wreck you hold. ${takes}`,
      wrecks: page.wrecks.map((w) => ({ name: name(w.foe), ...(w.fate === null ? {} : { done: { graft: "grafted", eat: "eaten", strip: "stripped" }[w.fate] ?? w.fate }) })), kept: some((page.kept ?? []).map((w) => ({ name: name(w.foe), by: name(w.by) }))),
      beside: (key) => { const [verb, i, id] = key.split(":"); return verb === "graft" ? { card: partOf(h, page.wrecks[Number(i)]!.parts.find((c) => c.id === id)!) } : verb === "eat" ? { blood: page.eat, ...(page.feasts ? { containers: page.strip.n } : {}) } : { containers: page.strip.n }; },
      shut: page.strip.open || page.feasts ? undefined : [{ name: "strip a wreck", ...cannot(page.strip.why) }],
    };
    case "aboard": return { place: "reward", page: "aboard", ...(page.who.length === 1 ? { choose: "SOMEBODY ASKS TO COME ABOARD.", rule: "Whoever you leave is not met again." } : { choose: "WHO COMES ABOARD?", rule: "One of them can, and whoever you leave is not met again." }), beside: (key) => (key === "nobody" ? undefined : { thing: whoIs(h, key.slice(4)) }) };
    case "arm": return { place: "reward", page: "arm", choose: `WHICH ARM DO YOU GROW? You have ${obs.arms.length}. ${page.kinds.every((k) => !("room" in (h.book.arms[k]?.fight?.on ?? {}))) ? "One more is a hand more each turn. " : ""}An empty hand moves into it for nothing, if it fits.`, beside: (key) => ({ thing: whoIs(h, key.slice(4)) }) };
    case "parts": return { place: "reward", page: "parts", choose: `${page.from === "grow" ? "WHAT DO YOU GROW?" : "TAKE ONE."} ${takes}`, beside: (key) => (key === "none" ? undefined : { card: partOf(h, page.cards.find((c) => c.id === key.slice(5))!) }) };
    case "room": return {
      place: "work", page: "cut loose", choose: `WHAT GOES? ${page.card === null ? "You hold more than you have cubicles for: what you name is cut loose." : `${cardName(h, page.card)} needs a cubicle, and none is free: what you name is cut loose.`}`,
      part: page.card === null ? undefined : partOf(h, page.card), beside: (key) => (key === "over:container" ? { says: `you have ${obs.containers}` } : { card: inDeck(h, mine(key.slice(5))) }),
    };
    case "further": {
      const pays = [...(page.days > 0 ? [`takes ${s(page.days, "day")}`] : []), ...(page.price > 0 ? [`costs ${s(page.price, "container")}`] : [])], one = page.uid === null ? null : mine(page.uid);
      return {
        place: "work", page: "better", choose: `${one === null ? "WHICH PART GETS BETTER?" : `WHICH WAY DOES ${cardName(h, one).toUpperCase()} GET BETTER?`}${page.fuses === true ? " It gets better in both ways. Then you use up another part." : ""}${pays.length === 0 ? "" : ` It ${pays.join(" and ")}, once the way is chosen.`}`,
        part: one === null ? undefined : partOf(h, one, true), days: page.days > 0 ? page.days : undefined, price: page.price > 0 ? page.price : undefined,
        beside: (key): { readonly card: Part } | undefined => (key === "back" ? undefined : { card: key.startsWith("pick:") ? inDeck(h, mine(key.slice(5))) : partOf(h, { id: one!.id, level: 1, way: key.slice(4) as "own" | "metal", ...(one!.way === null ? {} : { both: true as const }) }, true) }),
      };
    }
    case "home": return {
      place: "work", page: page.days !== undefined ? "send out" : page.into !== undefined ? "use up" : "leave", days: page.days, price: page.price > 0 ? page.price : undefined, brings: some(page.brings.map((c) => h.said.COMES_BACK.where(c))),
      choose: page.days !== undefined ? `WHICH HAND DO YOU SEND OUT? It is back in ${s(page.days, "day")}, by itself.` : page.into !== undefined ? `WHICH PART IS USED UP for ${cardName(h, mine(page.into))}? It is gone for good.` : `WHICH PART DO YOU LEAVE HERE? It stays for good.${page.price > 0 ? ` It costs ${s(page.price, "container")}.` : ""} Only a part that joined on the way leaves a cubicle free.`,
      beside: (key) => { if (key === "back") return undefined; const c = page.cards.find((x) => x.uid === key.slice(5))!; return { card: inDeck(h, mine(c.uid)), ...(c.frees && page.days === undefined ? { frees: true as const } : {}), ...(c.gives === "" ? {} : { says: c.gives }) }; },
    };
    case "port": return {
      place: "shop", page: "dock", choose: "A DOCK. Each deal can be made once.",
      beside: (key) => {
        if (key === "leave") return undefined;
        if (key === "home") return { price: page.home.price, next: page.home.next, says: "One part stays here for good; if it had a cubicle, that is free again." };
        const d = page.deals.find((x) => x.key === key)!;
        return { name: name(d.who), price: d.price, ...(d.goods.kind === "blood" ? { blood: d.gets, makes: obs.blood + d.gets } : goodsOf(h, d.goods)) };
      },
      shut: [...page.deals.filter((d) => !d.open).map((d) => ({ name: name(d.who), price: d.price, ...goodsOf(h, d.goods), ...cannot(d.why) })), ...(page.home.open ? [] : [{ name: "leave a part here", ...cannot(page.home.why) }])],
    };
    case "quiet": {
      const then = thenOf(obs, page.after), takesNow = { days: page.days, then };
      return {
        place: "stop", page: "drift", choose: `THE DRIFT. The next thing you do here takes ${s(page.days, "day")}: ${s(then.lights, "light")} left then${then.larger === undefined ? "" : `, and each ship's first blow ${then.larger} larger`}. The one after it takes ${s(page.days + 1, "day")}.`,
        beside: (key) => ({
          heal: { blood: page.heal.n, makes: page.heal.to, ...takesNow }, further: { says: "one part, in one of two ways", ...takesNow },
          grow: { says: `one of ${page.grow.n} of your own, better already${page.grow.overboard ? ". No cubicle is free: you say what is cut loose" : ""}`, ...takesNow },
        })[key],
        shut: ([["lie still", page.heal], ["make a part better", page.further], ["grow a new part", page.grow]] as const).filter(([, x]) => !x.open).map(([what, x]) => ({ name: what, ...cannot(x.why) })),
      };
    }
    case "graveyard": return {
      place: "stop", page: "wreck field", choose: `A WRECK FIELD. Take what you can hold: ${page.held} of ${page.hands} hands full. ${takes}`, hands: { now: page.held, most: page.hands },
      lifted: some(page.things.filter((t) => t.lifted).map((t) => findOf(h, t).name!)), lacking: page.overboard > 0 ? page.overboard : undefined, behind: page.behind > 0 ? page.behind : undefined,
      beside: (key) => { if (key === "done") return undefined; const t = page.things[Number(key.split(":")[1])]!; return findOf(h, t, t.words); },
      shut: page.things.filter((t) => !t.open).map((t) => ({ ...findOf(h, t, t.words), ...cannot(t.why) })),
    };
    case "signal": {
      const tale = h.signals[page.id]!;
      const comes = (c: (typeof page.choices)[number]): Omit<Offer, "act"> => {
        const named = c.gives.flatMap(({ v, id, way = null }) => (id === undefined || (v !== "card" && v !== "gain") ? [] : [{ v, id, way }]));
        // The part or the person that it gives by name stands beside it on the page.
        return only<Offer>({ costs: c.price === "" ? "nothing." : c.price, gains: c.gain === "" ? "nothing now." : c.gain, brings: some(c.brings.map((b) => h.said.COMES_BACK.where(b))), named: some(named.map(({ v, id, way }) => (v === "card" ? { card: partOf(h, { id, level: way === null ? 0 : 1, way }) } : { thing: whoIs(h, id) }))) });
      };
      return {
        place: "stop", page: "signal", choose: `A SIGNAL: ${h.signalNames[page.id] ?? ""}. ${tale.says.join(" ")}`, beside: (key) => { const c = page.choices.find((x) => key === `choose:${x.id}`); return c === undefined ? undefined : comes(c); },
        shut: page.choices.filter((c) => !c.open).map((c) => ({ name: tale.choices.find((x) => x.id === c.id)!.label, ...comes(c), ...cannot(c.why) })),
      };
    }
    case "seam": return { place: "stop", page: "between acts", choose: `THE END OF ACT ${obs.act}. On the way to ${ACTS[obs.act] ?? "Viviston"} ${page.mends} blood comes back. ${s(obs.lights, "light")} left, ${s(obs.containers, "container")} aboard.`, blood: page.mends, beside: () => undefined };
    case "arrival": return {
      place: "stop", page: "outside the city", beside: () => undefined,
      choose: `OUTSIDE VIVISTON. ${[h.arrival.unloads(page.cargo, page.lights.before, page.lights.after), h.arrival.keeps(page.cargo), h.arrival.comes(groupName(h, page.flagship, obs.difficulty)), h.arrival.first(h.volleysAt(page.lights.after))].filter((x) => x !== "").join(" ")}`,
    };
  }
}
