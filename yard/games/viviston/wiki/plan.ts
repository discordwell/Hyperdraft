// The run as the shared plan page wants it (packages/wiki/src/plan/plan.ts): everything a run can bring, what each stop
// lays before her, who stands where; and one run dealt by the run's own rules, which the plan's odds are held against.
// test/wiki.test.ts does that, and holds both against this wiki's own arithmetic (odds.ts).

import type { Deal, Dealt } from "../../../packages/wiki/src/plan/held.ts";
import { standsAt } from "../../../packages/wiki/src/plan/odds.ts";
import type { Act, Form, Hidden, Offer, Pool, Route, RunPlan, Stop, StopId, Thing, Who } from "../../../packages/wiki/src/plan/plan.ts";
import { drawChart } from "../rules/chart.ts";
import { die, some } from "../rules/dice.ts";
import { rulesOf } from "../rules/reckon.ts";
import { layGraveyard, layPort, layWrecks, show, shownAt, somebody } from "../rules/stock.ts";
import type { Chart, Rank, RunState, Shown, StopKind } from "../rules/types.ts";
import { run } from "../content/game.ts";
import { groupsOf, lockedIn, partsOf, peopleOf, poolOf, showsOf, signalsOf } from "./odds.ts";
import { STOPS, groupName, linesOf } from "./pages.ts";
import { ACT_NAMES, STOP_NAMES, TITLE, book, nameOf, taleOf, tongue } from "./source.ts";
import { USUAL } from "./usual.ts";
import { sample } from "./waters.ts";
import { HANDS_BY, PLAN_SAY } from "./words.ts";

const { numbers, cards, people, arms, foes, groups, signals } = book;
/** Kinds of arm shown after a boss (rules/run.ts). */
const ARMS_SHOWN = 3;
const LAST = numbers.acts;
const armKinds = Object.keys(arms).filter((id) => id !== "plain");
const WAYS = [null, "own", "metal"] as const;

// ---------------------------------------------------------------------------
// Pools: the lists the rules show from. A part's weight in each is its rarity's.

const weighed = (ids: readonly string[]): Pool => ({ holds: ids.map((id) => ({ id: `c:${id}`, weight: numbers.weight[(cards[id] as { rarity: Shown }).rarity] })) });
const lockedAt = (rank: Rank): { readonly id: string; readonly acts: readonly number[] }[] => {
  const at = new Map<string, number[]>();
  for (const [g, x] of Object.entries(groups)) { const who = x.rank === rank ? lockedIn(book, g) : null; if (who !== null) at.set(who, [...(at.get(who) ?? []), x.act]); }
  return [...at].map(([id, acts]) => ({ id: `r:${id}`, acts }));
};
const carrying = Object.keys(foes).filter((f) => (foes[f]?.parts.length ?? 0) > 0);
const pools: Readonly<Record<string, Pool>> = {
  people: { holds: peopleOf(book).map((id) => ({ id: `r:${id}` })), leaves: "seen" },
  // Each ship is as likely as any other of its rank, and holds one of them.
  locked: { holds: lockedAt("hard"), leaves: "seen" },
  lockedLast: { holds: lockedAt("boss"), leaves: "seen" },
  arms: { holds: armKinds.map((id) => ({ id: `a:${id}`, ...(arms[id]?.boss === undefined ? {} : { acts: [arms[id].boss] }) })), leaves: "seen" },
  port: weighed(poolOf(book, "port")), graveyard: weighed(poolOf(book, "graveyard")), quiet: weighed(poolOf(book, "quiet")),
  ...Object.fromEntries(carrying.map((f) => [`e:${f}`, weighed(foes[f]?.parts ?? [])])),
};

// ---------------------------------------------------------------------------
// Things.

const partForm = (id: string, way: (typeof WAYS)[number]): Form => {
  const v = tongue.card(id, way);
  return { ...(v.name === nameOf(id) ? {} : { name: v.name }), text: v.text, figures: { [PLAN_SAY.grip]: `${v.grip}`, ...(v.places > 1 ? { [PLAN_SAY.places]: `${v.places}` } : {}) } };
};
/** Where a thing comes from that no offer brings. */
function fromWhere(id: string): { readonly from?: string; readonly hidden?: true } {
  const n = book.starter.filter((x) => x === id).length;
  if (n > 0) return { from: PLAN_SAY.starts(n) };
  return { from: PLAN_SAY.signal, hidden: true };
}
/** Whatever some stop lays before her. */
const offered = new Set(Object.values(pools).flatMap((p) => p.holds.map((h) => h.id)));
const things: readonly Thing[] = [
  ...Object.keys(cards).map((id): Thing => ({
    id: `c:${id}`, kind: "part", name: nameOf(id), rarity: (cards[id] as { rarity: string }).rarity,
    forms: (tongue.more(id) ? WAYS : [null]).map((way) => partForm(id, way)), ...(offered.has(`c:${id}`) ? {} : fromWhere(id)),
  })),
  ...Object.keys(people).map((id): Thing => ({ id: `r:${id}`, kind: "person", name: nameOf(id), forms: [{ text: tongue.personWords(id) }], ...(offered.has(`r:${id}`) ? {} : fromWhere(id)) })),
  ...armKinds.map((id): Thing => ({ id: `a:${id}`, kind: "arm", name: nameOf(id), forms: [{ text: tongue.personWords(id) }] })),
];

// ---------------------------------------------------------------------------
// Stops.

const improved = numbers.furthered;
const { port, graveyard } = numbers;
const range = ([lo, hi]: readonly [number, number]): string => (lo === hi ? `${lo}` : `${lo} to ${hi}`);
const beforeLast = Array.from({ length: LAST - 1 }, (_, i) => i + 1);
const offersAt: Partial<Record<StopKind, readonly Offer[]>> = {
  hard: [{ how: "given", draws: [{ pool: "locked" }], note: PLAN_SAY.freed }],
  port: [
    { how: "buy", draws: [{ pool: "port", times: port.deals.part }], take: port.deals.part, price: { common: range(port.part.common), uncommon: range(port.part.uncommon), rare: range(port.part.rare) }, improved, note: PLAN_SAY.price(port.furthered) },
    { how: "buy", draws: [{ pool: "people", times: port.deals.person }], take: port.deals.person, note: PLAN_SAY.passage(range(port.person)) },
  ],
  quiet: [{ how: "choose", draws: [{ pool: "quiet", times: numbers.rules.grown }], improved, note: PLAN_SAY.grown }],
  lifeboat: [{ how: "choose", draws: [{ pool: "people", times: numbers.lifeboat }], note: PLAN_SAY.oneByOne }],
  graveyard: [{ how: "choose", draws: [{ pool: "graveyard", times: graveyard.parts }], take: graveyard.parts, improved, note: HANDS_BY(graveyard.hands.common, graveyard.hands.uncommon, graveyard.hands.rare) }],
  boss: [{ how: "choose", draws: [{ pool: "arms", times: ARMS_SHOWN }], acts: beforeLast, note: PLAN_SAY.arm }, { how: "given", draws: [{ pool: "lockedLast" }], acts: beforeLast, note: PLAN_SAY.freed }],
};
const AS: Readonly<Record<(typeof STOPS)[number], Stop["as"]>> = { fight: "fight", hard: "hard", port: "shop", quiet: "rest", lifeboat: "other", graveyard: "treasure", signal: "event", boss: "boss" };

/** What signals ask and give, a line for each choice; shut until he presses. */
const told = (ids: readonly string[]): string[] =>
  ids.flatMap((id) => (signals[id]?.choices ?? []).map((c) => PLAN_SAY.choice(nameOf(id), taleOf(id).choices[c.id] ?? c.id, tongue.words(c.price), tongue.words(c.gain))));
const laterSignals = Object.keys(signals).filter((id) => signals[id]?.after !== undefined);
const shut = (title: string, lines: readonly string[]): readonly Hidden[] => (lines.length === 0 ? [] : [{ title, lines }]);

const stops: readonly Stop[] = STOPS.map((id): Stop => ({
  id, name: STOP_NAMES[id], as: AS[id], gives: linesOf[id],
  ...(offersAt[id] === undefined ? {} : { offers: offersAt[id] }),
  ...(id === "fight" || id === "hard" || id === "boss" ? { once: true as const } : {}),
  ...(id === "signal" ? { hidden: shut(PLAN_SAY.laterShut, told(laterSignals)) } : {}),
}));

// ---------------------------------------------------------------------------
// Acts.

/** Charts drawn for the one number no table holds: how often a fight is one of those that may stand by the way in. */
const CHARTS = 60;
function meets(act: number, rank: Rank): ReadonlyMap<string, number> {
  const all = groupsOf(book, act, rank);
  if (rank !== "fight") return new Map(all.map((g) => [g, 1 / all.length]));
  const soft = all.filter((g) => groups[g]?.soft === true);
  // The rules deal those that may stand by the way in to the first stops, and whoever is left to all the others.
  const shares = Array.from({ length: CHARTS }, (_, i) => {
    const { stops: on } = sample(book, act, i).chart;
    const first = new Set(on[0]?.lanes.map((l) => l.to));
    const fights = on.filter((s) => s.kind === "fight");
    const near = fights.filter((s) => first.has(s.id)).length;
    return (near + ((fights.length - near) * (soft.length - near)) / (all.length - near)) / fights.length;
  });
  const softly = shares.reduce((a, b) => a + b, 0) / CHARTS;
  return new Map(all.map((g) => [g, groups[g]?.soft === true ? softly / soft.length : (1 - softly) / (all.length - soft.length)]));
}

/** What is cut out of each of a group's wrecks: she chooses one part, for every wreck she holds. */
const wrecksOf = (group: string, rank: Rank): readonly Offer[] =>
  (groups[group]?.foes ?? []).filter((f) => carrying.includes(f)).map((f) => ({ how: "choose", draws: [{ pool: `e:${f}`, times: showsOf(book, rank) }], improved, note: PLAN_SAY.wreck(nameOf(f)) }));

const whoAt = (act: number, rank: Rank): readonly Who[] =>
  [...meets(act, rank)].map(([g, chance]) => ({ name: groupName(g), chance, page: `e:${groups[g]?.foes[0]}`, ...(rank === "boss" && act === LAST ? {} : { offers: wrecksOf(g, rank) }) }));

const holds: Act["holds"] = Object.fromEntries(STOPS.map((k) => {
  if (k === "boss") return [k, { least: 1, mean: 1, most: 1 }];
  const least = numbers.stops[k];
  const may = numbers.extra.includes(k);
  return [k, { least, mean: least + (may ? numbers.more / numbers.extra.length : 0), most: least + (may ? 1 : 0) }];
}));

const acts: readonly Act[] = ACT_NAMES.slice(0, LAST).map((name, i): Act => ({
  name, holds, length: (USUAL[i] as (typeof USUAL)[number]).length, where: PLAN_SAY.where,
  ways: [{ name: PLAN_SAY.usual, stops: (USUAL[i] as (typeof USUAL)[number]).stops }, ...PLAN_SAY.ways],
  who: { fight: whoAt(i + 1, "fight"), hard: whoAt(i + 1, "hard"), boss: whoAt(i + 1, "boss") },
  hidden: shut(PLAN_SAY.signalsShut, told(signalsOf(book, i + 1))),
}));

export const plan: RunPlan = {
  game: "viviston", title: TITLE,
  kinds: [
    { id: "part", one: "part", many: "parts", steps: PLAN_SAY.steps },
    { id: "person", one: "person", many: "people" },
    { id: "arm", one: "arm", many: "arms" },
  ],
  things, pools, stops, acts, taken: PLAN_SAY.taken,
};

// ---------------------------------------------------------------------------
// One run dealt by the run's own rules.

/** Charts thrown away before a way is given up that no chart has. */
const TRIES = 400;

/** A chart of the act that has every stop the way makes, and the stops of it that answer to them. */
function stopsFor(s: RunState, way: readonly StopId[], pick: (below: number) => number): readonly { readonly kind: StopKind; readonly group: string | null }[] {
  for (let i = 0; i < TRIES; i++) {
    const left = drawChart(die(s.dice, "chart"), book, s.act).stops.slice(1);
    const made = new Array<Chart["stops"][number] | undefined>(way.length);
    // Those asked for by name first, so that nobody else is given their stop.
    const order = way.map((at, k) => ({ ...standsAt(at), k })).sort((a, b) => Number(b.who !== undefined) - Number(a.who !== undefined));
    for (const { kind, who, k } of order) {
      const fits = left.filter((x) => x.kind === kind && (who === undefined || groupName(x.group ?? "") === who));
      const one = fits[pick(fits.length)];
      if (one !== undefined) made[k] = left.splice(left.indexOf(one), 1)[0];
    }
    if (made.every((x) => x !== undefined)) return made as readonly { readonly kind: StopKind; readonly group: string | null }[];
  }
  throw new Error(`no chart of act ${s.act} has ${way.join(", ")}`);
}

export const deal: Deal = (n, route: Route, pick) => {
  const s = structuredClone(START);
  s.dice.seed = n + 1;
  const part = (x: { readonly id: string }): string => `c:${x.id}`;
  const person = (id: string | null): readonly string[] => (id === null ? [] : [`r:${id}`]);
  /** Whoever is locked up there; behind a hard ship that names nobody, a stranger. */
  const freed = (kind: Rank, group: string | null): string | null => {
    const who = group === null ? null : lockedIn(book, group);
    if (who === null || s.shown.people.includes(who)) return kind === "hard" ? somebody(book, s) : null;
    s.shown.people.push(who);
    return who;
  };
  const free = (ids: readonly string[]): Dealt => ({ free: ids, sale: [] });
  const at = (kind: StopKind, group: string | null): Dealt => {
    switch (kind) {
      case "fight":
      case "hard":
      case "boss": {
        if (kind === "boss" && s.act === LAST) return free([]);
        const wrecks = layWrecks(book, s, (groups[group ?? ""]?.foes ?? []).map((foe) => ({ foe, parts: foes[foe]?.parts ?? [] })), kind, rulesOf(book, s).shown);
        const shown = kind === "boss" ? some(die(s.dice, "people"), armKinds.filter((id) => arms[id]?.boss === s.act && !s.shown.arms.includes(id)), ARMS_SHOWN) : [];
        s.shown.arms.push(...shown);
        return free([...wrecks.flatMap((w) => w.parts.map(part)), ...person(freed(kind, group)), ...shown.map((id) => `a:${id}`)]);
      }
      case "port":
        return { free: [], sale: layPort(book, s).flatMap(({ goods }) => (goods.kind === "part" ? [part(goods.card)] : goods.kind === "person" ? person(goods.id) : [])) };
      case "quiet": return free(show(book, s, die(s.dice, "quiet"), shownAt(book, "quiet", "grown", null), rulesOf(book, s).grown).map(part));
      case "lifeboat": return free(Array.from({ length: numbers.lifeboat }, () => somebody(book, s)).flatMap(person));
      case "graveyard": return free(layGraveyard(book, s).flatMap((t) => (t.card === null ? [] : [part(t.card)])));
      case "signal":
      case "gate": return free([]);
    }
  };
  const out: Dealt[] = [free([])];
  route.forEach((way, i) => {
    s.act = i + 1;
    for (const stop of stopsFor(s, way, pick)) out.push(at(stop.kind, stop.group));
  });
  return out;
};
const START: RunState = run.newRun({ seed: 1, difficulty: "hard" });
