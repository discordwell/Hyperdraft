// The chart and the pages between two fights as the page of the session holds them (page.ts `Chart`, `Choice`). What a page says of
// itself is said by the game's own functions (game.ts `Client`), and what it does not tell is not here either.

import { only, some } from "../../../protocol/src/only.ts";
import { cardName } from "./game.ts";
import type { After, CardInDeck, Hold, Page, Seen, SeenStop } from "./game.ts";
import type { AtChart, Chart, Choice, Offer, Part, Pays, Prisoner, Stop, StopFight, Then } from "./page.ts";
import { s } from "./say.ts";
import { findOf, goodsOf, groupName, inDeck, partOf, whoIs } from "./things.ts";

export const actName = (h: Hold, act: number): string => h.page.words.CHART.act[act - 1] ?? "Viviston";
const FIGHTS = new Set(["fight", "hard", "boss"]);

const thenOf = (obs: Seen, a: Pick<After, "lights" | "harder">): Then => ({ lights: a.lights, ...(a.harder > obs.siege.harder ? { larger: a.harder } : {}) });

// ---------------------------------------------------------------------------
// The chart: of each stop what its card says when it is pointed at (client/chart.tsx `Told`)

function fightAt(h: Hold, obs: Seen, x: SeenStop): StopFight {
  const { name } = h.tongue, last = x.kind === "boss" && obs.act === obs.acts, own = x.group === null ? null : groupName(h, x.group, obs.difficulty);
  // At the end of an act the ships are drawn, and named where the heading has not done so; at a fight there are as many as wait there, each of its people.
  const named = h.page.whoOf(x.foes).map(({ id, n }) => ({ name: name(id), n })).filter((k) => k.name !== own || k.n > 1), told = x.whose.map((who) => (who === null ? "" : (h.page.PEOPLES[who] ?? who)));
  const hull = last ? h.page.hullOf(x.foes[0]?.id ?? "", obs.rules["foeHull"]!, obs.difficulty) : null;
  return only<StopFight>({
    ships: x.foes.length > 0 ? undefined : some([...new Set(told)].map((people) => ({ people, n: told.filter((y) => y === people).length }))), named: some(named),
    back: some((x.back ?? []).map((b) => ({ name: name(b.kind), ...(b.blood > 0 ? { blood: Number(h.board.owes(b.blood)[0]?.n ?? 0) } : {}) }))),
    last: last ? only<NonNullable<StopFight["last"]>>({ hull: hull ?? undefined, says: h.page.words.CHART.with(x.after.lights) }) : undefined, pays: paysOf(h, x),
    // What holds in every next fight stands at the top of the page; this waits for the end of the act.
    begins: x.kind === "boss" && obs.begins.includes("weak") ? h.page.beginWords["weak"] : undefined,
  });
}
function paysOf(h: Hold, x: SeenStop): Pays | undefined {
  if (x.pays === null) return undefined;
  const { shows, eat, strip, feasts, kept, person, arm } = x.pays, { name } = h.tongue;
  const prisoner: Prisoner | undefined = person === null ? undefined : person.is === "person" ? whoIs(h, person.id!) : person.is === "stranger" ? { unknown: true } : { containers: person.n ?? 0 };
  const besides = { arm: arm ? (true as const) : undefined, prisoner };
  if (kept?.all === true) return only<Pays>({ leaves: "one", keptBy: name(kept.by), ...besides });
  return only<Pays>({ parts: shows, blood: eat, containers: strip, both: feasts ? true : undefined, keptBy: kept === null ? undefined : name(kept.by), ...besides });
}

function stopOf(h: Hold, obs: Seen, x: SeenStop): Stop {
  const { CHART, ARRIVAL, FURTHER } = h.page.words, fights = FIGHTS.has(x.kind), last = x.kind === "boss" && obs.act === obs.acts, other = x.kind === "quiet" ? h.page.otherWay(obs) : null;
  const { lights, relit, fallen } = x.after, lands = last ? obs.landing : undefined, carried = Math.max(0, relit - (lands?.lights ?? 0)), calls = obs.people.some((p) => p.id === "gwen") ? (h.book.people["gwen"]?.fight?.n?.["out"] ?? 0) : 0;
  const says = [
    ...(fights && calls > 0 && lights > 0 ? [CHART.called(calls)] : []), ...(last && !fallen ? [ARRIVAL.first(h.volleysAt(lights))] : []), ...(lands === undefined ? [] : [CHART.lands(lands.words)]),
    ...(x.kind === "hard" ? [CHART.hits] : x.halts === null && !fights ? [h.page.stopLine(x.kind, obs.act)] : []), ...(other === null ? [] : [FURTHER.other.stop(other.many, other.days)]),
  ];
  return only<Stop>({
    id: x.id, kind: h.page.stopName(x.kind, obs.act), name: x.group === null ? undefined : groupName(h, x.group, obs.difficulty), days: x.days, halts: x.halts ?? undefined,
    then: only<Stop["then"]>({ ...thenOf(obs, { ...x.after, lights: lights - relit }), relit: carried > 0 ? carried : undefined, falls: fallen ? true : undefined }),
    ways: x.lanes.map(({ to, days }) => ({ to, days })), returns: x.returns === null ? undefined : h.page.COMES_BACK.line(x.returns), says: some(says),
    heals: x.kind === "quiet" ? healsAt(h, obs, x) : undefined, fight: fights ? fightAt(h, obs, x) : undefined,
  });
}

function healsAt(h: Hold, obs: Seen, x: SeenStop): NonNullable<Stop["heals"]> {
  const blood = Math.round(h.book.numbers.heal * obs.rules["heal"]!), lacks = Math.max(0, obs.bloodMax - x.after.blood);
  return { blood, ...(lacks < blood ? { lacks } : {}) };
}

/** The chart. `at`: she is on it, and not at a stop's own page. */
export function chartOf(h: Hold, obs: Seen, at: boolean): Chart {
  const stops = [...obs.chart.stops].sort((a, b) => a.x - b.x), here = stops.find((x) => x.here)!;
  return only<Chart>({
    ...(at ? { on: here.id, ways: here.lanes.map(({ to, days }) => ({ to, days })), been: stops.filter((x) => x.been).map((x) => x.id) } : {}),
    stops: stops.filter((x) => !x.been && x.kind !== "gate").map((x) => stopOf(h, obs, x)),
  });
}

// ---------------------------------------------------------------------------
// The other pages

const AGES: ReadonlySet<Choice["page"]> = new Set(["wrecks", "parts", "dock", "wreck field"]);
type Asks = Exclude<Page, { kind: "fight" | "end" | "chart" }>;
/** What stands beside the act with this key; undefined: its name says it all. */
type Beside = (key: string) => Omit<Offer, "act"> | undefined;
type Made = Omit<Choice, "offers"> & { readonly beside: Beside; readonly shut?: readonly Offer[] };

export function atChart(obs: Seen, { feed }: Extract<Page, { kind: "chart" }>, keys: readonly string[], idOf: (key: string) => string): AtChart {
  return { place: "map", ...(feed === null || !keys.includes("feed") ? {} : { offers: [{ act: idOf("feed"), blood: feed.n, /* the game says how many are left then */ price: obs.containers - feed.containers, days: feed.days, then: thenOf(obs, feed.after) }] }) };
}

/** `keys`: what can be done there. */
export function choiceOf(h: Hold, obs: Seen, page: Asks, keys: readonly string[], idOf: (key: string) => string): Choice {
  const { beside, shut = [], ...made } = askOf(h, obs, page, (key) => keys.includes(key));
  const offers = [...keys.flatMap((key): Offer[] => { const more = beside(key); return more === undefined ? [] : [{ act: idOf(key), ...more }]; }), ...shut];
  // Said wherever a part is offered that is better already (client/parts.tsx `offersBetter`).
  const ages = AGES.has(made.page) && offers.some((o) => o.card?.way !== undefined) ? [h.page.words.PARTS.ages] : [], rule = [...(made.rule === undefined ? [] : [made.rule]), ...ages].join(" ");
  return { ...only<Omit<Choice, "offers">>({ ...made, rule: rule === "" ? undefined : rule }), offers };
}

function askOf(h: Hold, obs: Seen, page: Asks, may: (key: string) => boolean): { readonly [K in keyof Made]: Made[K] | undefined } & Pick<Made, "place" | "page" | "choose" | "beside"> {
  const { name } = h.tongue, mine = (uid: string): CardInDeck => obs.deck.find((c) => c.uid === uid)!, free = Math.max(0, obs.racks.free), words = h.page.words, cannot = (why: string | null): { readonly cannot: string } => ({ cannot: (words.WHY[why ?? ""] ?? String(why)).replace(/\.$/, "") });
  const { FURTHER, ROOM, SEAM, ARRIVAL } = words, takes = free > 0 ? ROOM.takes(free) : ROOM.overboard;
  switch (page.kind) {
    case "wrecks": return {
      place: "reward", page: "wrecks", choose: `THE WRECKS. One thing for each wreck you hold. ${takes}`,
      wrecks: page.wrecks.map((w) => ({ name: name(w.foe), ...(w.fate === null ? {} : { done: { graft: "grafted", eat: "eaten", strip: "stripped" }[w.fate] ?? w.fate }) })), kept: some((page.kept ?? []).map((w) => ({ name: name(w.foe), by: name(w.by) }))),
      beside: (key) => { const [verb, i, id] = key.split(":"); return verb === "graft" ? { card: partOf(h, page.wrecks[Number(i)]!.parts.find((c) => c.id === id)!) } : verb === "eat" ? { blood: page.eat, ...(page.feasts ? { containers: page.strip.n } : {}) } : { containers: page.strip.n }; },
      shut: page.strip.open || page.feasts ? undefined : [{ name: "strip a wreck", ...cannot(page.strip.why) }],
    };
    case "aboard": { const { ABOARD } = words, under = ABOARD.under(page.from, page.who.length, may("nobody")); return { place: "reward", page: "aboard", choose: ABOARD.title(page.who.length).toUpperCase(), ...(under === "" ? {} : { rule: under }), beside: (key) => (key === "nobody" ? undefined : { thing: whoIs(h, key.slice(4)) }) }; }
    case "arm": return { place: "reward", page: "arm", choose: `${words.ARM.title.toUpperCase()} ${words.ARM.under(obs.arms.length + 1, page.kinds.every((k) => !("room" in (h.book.arms[k]?.fight?.on ?? {}))))}`, beside: (key) => ({ thing: whoIs(h, key.slice(4)) }) };
    case "parts": return { place: "reward", page: "parts", choose: `${(page.from === "grow" ? words.PARTS.grow : `${words.PARTS.signal}.`).toUpperCase()} ${takes}`, beside: (key) => (key === "none" ? undefined : { card: partOf(h, page.cards.find((c) => c.id === key.slice(5))!) }) };
    case "room": return {
      place: "work", page: "cut loose", choose: `WHAT GOES? ${(page.card === null ? ROOM.lost : ROOM.waits(cardName(h, page.card))).replace("what you press", "what you name")}`,
      part: page.card === null ? undefined : partOf(h, page.card), beside: (key) => (key === "over:container" ? { says: `you have ${obs.containers}` } : { card: inDeck(h, mine(key.slice(5))) }),
    };
    case "further": {
      const one = page.uid === null ? null : mine(page.uid), twin = page.fuses === true || h.page.twins(obs) === null ? "" : ` ${FURTHER.twin}`;
      return {
        place: "work", page: "better", choose: `${one === null ? FURTHER.title.toUpperCase() : `WHICH WAY DOES ${cardName(h, one).toUpperCase()} GET BETTER?`} ${page.fuses === true ? FURTHER.fuses : FURTHER.pays(page.days, page.price)}${twin}`,
        part: one === null ? undefined : partOf(h, one, true), days: page.days > 0 ? page.days : undefined, price: page.price > 0 ? page.price : undefined,
        beside: (key): Omit<Offer, "act"> | undefined => {
          if (key === "back") return undefined;
          if (!key.startsWith("pick:")) return { card: partOf(h, h.page.becomes(one!, key.slice(4) as "own" | "metal", page.days), true) };
          const c = mine(key.slice(5));
          return { card: inDeck(h, c), ...(page.fuses === true || !h.page.goesBoth(c) ? {} : { says: FURTHER.other.part(obs.rules["bothWays"]!) }) };
        },
      };
    }
    case "home": {
      const goes = words.goesWords(page.days, page.into === undefined ? undefined : cardName(h, mine(page.into)));
      return {
        place: "work", page: page.days !== undefined ? "send out" : page.into !== undefined ? "use up" : "leave", days: page.days, price: page.price > 0 ? page.price : undefined, brings: some(page.brings.map((c) => h.page.COMES_BACK.where(c))),
        choose: `${goes.title.toUpperCase()} ${goes.asks} ${words.HOME.pays(page.price)}${goes.frees}`,
        beside: (key) => { if (key === "back") return undefined; const c = page.cards.find((x) => x.uid === key.slice(5))!; return { card: inDeck(h, mine(c.uid)), ...(c.frees && page.days === undefined ? { frees: true as const } : {}), ...(c.gives === "" ? {} : { says: c.gives }) }; },
      };
    }
    case "port": return {
      place: "shop", page: "dock", choose: "A DOCK. Each deal can be made once.",
      beside: (key) => {
        if (key === "leave") return undefined;
        if (key === "home") return { price: page.home.price, next: page.home.next, says: words.PORT.home.line };
        const d = page.deals.find((x) => x.key === key)!;
        return { name: name(d.who), price: d.price, ...(d.goods.kind === "blood" ? { blood: d.gets, makes: obs.blood + d.gets } : goodsOf(h, d.goods)) };
      },
      shut: [...page.deals.filter((d) => !d.open).map((d) => ({ name: name(d.who), price: d.price, ...goodsOf(h, d.goods), ...cannot(d.why) })), ...(page.home.open ? [] : [{ name: "leave a part here", ...cannot(page.home.why) }])],
    };
    case "quiet": {
      const then = thenOf(obs, page.after), takesNow = { days: page.days, then }, other = page.further.open ? h.page.otherWay(obs) : null;
      return {
        place: "stop", page: "drift", choose: `THE DRIFT. The next thing you do here takes ${s(page.days, "day")}: ${words.litOr(then.lights)} then${then.larger === undefined ? "" : `, and each ship's first blow ${then.larger} larger`}. The one after it takes ${s(page.days + 1, "day")}.`,
        beside: (key) => ({
          heal: { blood: page.heal.n, makes: page.heal.to, ...takesNow }, further: { says: `${words.QUIET.further.line}${other === null ? "" : ` ${FURTHER.other.page(other.days)}`}`, ...takesNow },
          grow: { says: `${words.QUIET.grow.line(page.grow.n)}${page.grow.overboard ? ` ${ROOM.overboard}` : ""}`, ...takesNow },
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
      const tale = h.page.signalWords(page.id, page.about);
      const comes = (c: (typeof page.choices)[number]): Omit<Offer, "act"> => {
        const named = c.gives.flatMap(({ v, id, way = null }) => (id === undefined || (v !== "card" && v !== "gain") ? [] : [{ v, id, way }]));
        // The part or the person that it gives by name stands beside it on the page.
        return only<Offer>({ costs: c.price === "" ? "nothing." : c.price, gains: c.gain === "" ? "nothing now." : c.gain, brings: some(c.brings.map((b) => h.page.COMES_BACK.where(b))), named: some(named.map(({ v, id, way }) => (v === "card" ? { card: partOf(h, { id, level: way === null ? 0 : 1, way }) } : { thing: whoIs(h, id) }))) });
      };
      return {
        place: "stop", page: "signal", choose: `A SIGNAL: ${tale.name}. ${tale.says.join(" ")}`, beside: (key) => { const c = page.choices.find((x) => key === `choose:${x.id}`); return c === undefined ? undefined : comes(c); },
        shut: page.choices.filter((c) => !c.open).map((c) => ({ name: tale.choice(c.id), ...comes(c), ...cannot(c.why) })),
      };
    }
    case "seam": return { place: "stop", page: "between acts", choose: `THE END OF ACT ${obs.act}. ${actName(h, obs.act + 1)} comes next. ${obs.lights < 0 ? `${words.litOr(obs.lights)}.` : SEAM.left(obs.lights)} ${SEAM.lights(obs.containers, obs.containers * h.book.numbers.relights)}${page.mends > 0 ? ` ${SEAM.mends(page.mends)}` : ""}`, blood: page.mends > 0 ? page.mends : undefined, beside: () => undefined };
    case "arrival": return {
      place: "stop", page: "outside the city", beside: () => undefined,
      choose: `${ARRIVAL.title.toUpperCase()}. ${[page.again === true ? ARRIVAL.again : "", ARRIVAL.unloads(page.cargo, page.lights.before, page.lights.after), ARRIVAL.keeps(page.cargo), ARRIVAL.comes(groupName(h, page.flagship, obs.difficulty)), ARRIVAL.first(h.volleysAt(page.lights.after))].filter((x) => x !== "").join(" ")}`,
    };
  }
}
