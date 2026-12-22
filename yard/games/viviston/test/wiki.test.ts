// The wiki: every thing in the game has a page, no page leads nowhere or gives away what comes later, its odds are what
// the rules deal, and the answers it gives are what the rules do.

import { describe, expect, it } from "vitest";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { oddsAlong } from "../../../packages/wiki/src/plan/odds.ts";
import { planFaults, usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { book, run, tongue } from "../content/index.ts";
import { KINDS } from "../content/foes.ts";
import { loose } from "../rules/dice.ts";
import { drawChart } from "../rules/chart.ts";
import type { CardInDeck, CardOffer, Place, RunState, StopKind } from "../rules/types.ts";
import type { Made, Route, Step } from "../wiki/odds.ts";
import { EXACT_ARMS, EXACT_PARTS, EXACT_PEOPLE } from "../wiki/exact.ts";
import { shownAt } from "../rules/stock.ts";
import { poolOf, reckon, roll } from "../wiki/odds.ts";
import { ENTRIES, PART_IDS, STOPS, entryAt, leadsTo, linesOf, lookUp } from "../wiki/pages.ts";
import { deal, plan } from "../wiki/plan.ts";
import { RULED_ARMS, RULED_PARTS, RULED_PEOPLE } from "../wiki/rulings.ts";
import { sheetOf, taleOf } from "../wiki/source.ts";
import { USUAL } from "../wiki/usual.ts";
import { trip, waterOf } from "../wiki/waters.ts";
import { QUESTIONS } from "../wiki/words.ts";
import { begin } from "./quick.ts";

const at = (id: string) => entryAt.get(id)!;

describe("the wiki", () => {
  it("has a page for every part, person, arm, ship, stop and signal, and says of each what the game says", () => {
    for (const id of PART_IDS) for (const way of tongue.more(id) ? ([null, "own", "metal"] as const) : [null]) expect(at(`c:${id}`).text, id).toContain(tongue.card(id, way).text);
    for (const id of Object.keys(book.people)) expect(at(`r:${id}`).text, id).toContain(tongue.personWords(id));
    for (const id of Object.keys(book.arms)) if (id !== "plain") expect(at(`a:${id}`).text, id).toContain(tongue.personWords(id));
    for (const id of Object.keys(book.foes)) expect(at(`e:${id}`).title, id).not.toBe(id);
    for (const [id, s] of Object.entries(book.signals)) for (const c of s.choices) for (const uses of [c.price, c.gain]) expect(at(`u:${id}`).text, id).toContain(tongue.words(uses));
    for (const k of STOPS) expect(linesOf[k].length, k).toBeGreaterThan(0);
    expect(new Set(ENTRIES.map((e) => e.id)).size).toBe(ENTRIES.length);
    for (const e of ENTRIES) {
      expect(`${e.title} ${e.text}`, e.id).not.toMatch(/undefined|NaN|\[object/);
      for (const to of leadsTo(e.text, e.id)) expect(entryAt.has(to), `${e.id} leads to ${to}`).toBe(true);
    }
  });

  it("shows each ship on both difficulties, and keeps the last one's ways shut", () => {
    for (const id of Object.keys(book.foes)) {
      const s = sheetOf(id);
      expect(s.hull * s.pull, id).toBeGreaterThan(0);
      for (const r of s.rounds) for (const m of r.moves) for (const d of ["hard", "regular"] as const) expect(m.words[d], id).not.toMatch(/^$|undefined|NaN|[{}]/);
      expect(s.rounds.length, id).toBeGreaterThan(0);
      if (s.last) for (const line of [s.rule, ...s.always]) expect(at(`e:${id}`).text, id).not.toContain(line);
    }
  });

  it("names nothing that only comes after a choice elsewhere, unless it is looked up by its name", () => {
    const later = ENTRIES.filter((e) => e.later);
    expect(later.length).toBeGreaterThan(0);
    for (const l of later) {
      for (const e of ENTRIES) if (!e.later) expect(e.text.includes(l.title), `${e.title} names ${l.title}`).toBe(false);
      expect(lookUp(l.title).filter((e) => e.title === l.title).map((e) => e.id)).toContain(l.id);
      const short = l.title.split(" ").slice(0, -1).join(" ");
      if (short !== "") expect(lookUp(short).some((e) => e.id === l.id), l.title).toBe(false);
    }
    for (const id of Object.keys(book.signals)) for (const line of Object.values(taleOf(id).later)) expect(at(`u:${id}`).text).not.toContain(line);
  });

  it("answers for things that are in the game, and types no number there that can be tuned", () => {
    for (const id of [...Object.keys(EXACT_PARTS), ...Object.keys(RULED_PARTS)]) expect(book.cards[id], id).toBeDefined();
    for (const id of [...Object.keys(EXACT_PEOPLE), ...Object.keys(RULED_PEOPLE)]) expect(book.people[id], id).toBeDefined();
    for (const id of [...Object.keys(EXACT_ARMS), ...Object.keys(RULED_ARMS)]) expect(book.arms[id], id).toBeDefined();
    // 0, 1 and the count of turns are the rules' own; every other number stands on the part.
    for (const line of [...Object.values(EXACT_PARTS), ...Object.values(RULED_PARTS)].flatMap((x) => Object.values(x).flat())) expect(line).not.toMatch(/[3-9]|\d\d/);
  });

  it("says a part can be found where the run shows it, and nowhere else", () => {
    for (const at of ["port", "quiet", "graveyard"] as const) {
      const family = { port: null, quiet: "grown", graveyard: "taken" } as const;
      expect([...poolOf(book, at)].sort(), at).toEqual([...shownAt(book, at, family[at], null)].sort());
    }
  });

  it("finds a thing by its name first", () => {
    for (const e of ENTRIES.filter((x) => !x.later)) expect(lookUp(e.title.toUpperCase()).map((x) => x.title)[0], e.title).toBe(e.title);
    expect(lookUp("  ")).toEqual([]);
  });
});

/** An act nobody has written yet meets another's ships (`content/foes.ts`), and nobody can be locked up in two places. */
const BORROWED = Object.values(book.groups).some((g) => g.rank !== "fight" && g.foes.some((f) => KINDS[f]?.act !== g.act));
describe("the odds", () => {
  const means = { held: 1, containers: book.numbers.start.containers };
  const route: Route = USUAL.map((a) => a.stops.flatMap((kind): Step[] => (kind === "boss" ? [] : [{ kind: kind as Made }])));

  it("worked out are the odds rolled", () => {
    const said = reckon(book, route, means), rolled = roll(book, route, means, 4000, 5);
    for (const [id, c] of said) {
      if (BORROWED && id in book.people) continue;
      const first = rolled.first(id, false);
      const seen = first.reduce((n, x) => n + (x < rolled.turns ? 1 : 0), 0) / rolled.runs;
      expect(Math.abs(seen - (c.seen.at(-1) ?? 0)), id).toBeLessThan(0.05);
    }
  });

  it("of the plan are the odds the run deals, and the ones worked out here", { timeout: 120_000 }, () => {
    expect(planFaults(plan)).toEqual([]);
    expect(held(plan, deal, { runs: 600 }).apart.filter((line) => !(BORROWED && line.includes("r:")))).toEqual([]);
    const said = reckon(book, route, means);
    // A few of each kind are enough: the plan's own odds of all of them take seconds.
    for (const id of ["c:letterbox", "c:whip", ...(BORROWED ? [] : ["r:tam", "r:szabo"])].filter((x) => plan.things.some((t) => t.id === x))) {
      const p = oddsAlong(plan, usualRoute(plan), id).at(-1)!;
      expect(Math.abs(p.seen - (said.get(id.slice(2))?.seen.at(-1) ?? 0)), id).toBeLessThan(0.03);
    }
  });

  it("has a way through every chart that takes no fewer days than the shortest", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const water = waterOf(drawChart(loose(seed), book, 1));
      const none = trip(water, []), some = trip(water, [{ kind: "port" }, { kind: "hard" }, { kind: "quiet" }]);
      expect(none.days).toBeGreaterThan(0);
      expect(some.days).toBeGreaterThanOrEqual(none.days);
      expect(some.short).toBe(0);
    }
  });
});

// ---------------------------------------------------------------------------
// What people ask, played.

const start = (more: Partial<RunState> = {}): RunState => ({ ...begin(3), ...more });
const keys = (s: RunState): string[] => run.legal(s).map((a) => a.key);
const go = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${r.why}; there is ${keys(s).join(" ")}`); return r.state; };
const taken = Object.keys(book.cards).find((id) => book.cards[id]?.family === "taken" && book.cards[id]?.rarity === "common") as string;
const joined = (n: number): CardInDeck[] => Array.from({ length: n }, (_, i) => ({ uid: `x${i}`, id: taken, level: 0, way: null, from: "port" }));
const offer: CardOffer = { id: taken, level: 0, way: null };
const boxes = (n: number): Place => ({ at: "graveyard", things: [{ card: null, salvage: Object.keys(book.salvage).find((id) => book.salvage[id]?.does.some((u) => u.v === "containers")) as string, hands: 0, lifted: n > 0 }] });
const wreck = (s: RunState): RunState => ({ ...s, asks: [{ ask: "wrecks", rank: "fight", group: Object.keys(book.groups)[0] as string, wrecks: [{ foe: Object.keys(book.foes)[0] as string, parts: [offer], fate: null }] }] });
/** She lies before a stop of this kind, with every other stop but the way out made. */
const before = (kind: StopKind, s = start()): { s: RunState; id: string } => {
  const id = s.chart.stops.find((x) => x.kind === kind)?.id as string;
  return { id, s: { ...s, been: s.chart.stops.filter((x) => x.id !== id && x.kind !== "boss").map((x) => x.id) } };
};
const quiet = (s: RunState): RunState => ({ ...s, place: { at: "quiet", done: 0 } });

const PLAYED: { readonly [K in (typeof QUESTIONS)[keyof typeof QUESTIONS][number]["id"]]: () => void } = {
  "die-outside": () => {
    const { s, id } = before("quiet", start({ blood: 2, lights: 0 }));
    expect(go(s, `go:${id}`).blood).toBe(1);
  },
  "over-full": () => {
    const s = start({ blood: 69, bloodMax: 70, lights: 10 });
    expect(go(quiet(s), "heal").blood).toBe(70);
  },
  "no-room": () => {
    const s = start();
    const full = { ...s, deck: [...s.deck, ...joined(s.racks - s.containers)] };
    const after = go(wreck(full), keys(wreck(full)).find((k) => k.startsWith("graft")) as string);
    expect(after.containers).toBe(s.containers - 1);
    expect(after.deck.length).toBe(full.deck.length + 1);
  },
  "all-parts": () => {
    const s = start({ containers: 0, blood: 20 });
    const full = wreck({ ...s, deck: [...s.deck, ...joined(s.racks)] });
    expect(keys(full).some((k) => k.startsWith("graft"))).toBe(false);
    expect(go(full, keys(full).find((k) => k.startsWith("eat")) as string).blood).toBeGreaterThan(20);
  },
  "starter-frees": () => {
    const s = start({ containers: 0 });
    const full = go({ ...s, deck: [...s.deck, ...joined(s.racks)], place: { at: "port", deals: [], home: true } }, "home");
    const less = go(full, `home:${s.deck[0]?.uid}`);
    expect(keys(wreck(less)).some((k) => k.startsWith("graft"))).toBe(false);
    expect(keys(wreck(go(full, "home:x0"))).some((k) => k.startsWith("graft"))).toBe(true);
  },
  "lost-box": () => {
    const s = start();
    const tight = { ...s, containers: s.racks, place: boxes(1) };
    expect(go(tight, "done").containers).toBe(s.racks);
  },
  "one-fate": () => {
    const s = wreck(start({ blood: 20 }));
    const after = go(s, keys(s).find((k) => k.startsWith("graft")) as string);
    expect(keys(after).some((k) => k.startsWith("eat") || k.startsWith("strip"))).toBe(false);
  },
  twice: () => {
    const s = quiet(start());
    const uid = s.deck[0]?.uid as string;
    const once = go(go(go(s, "further"), `pick:${uid}`), "way:own");
    expect(keys(go(once, "further"))).not.toContain(`pick:${uid}`);
  },
  "sail-past": () => {
    const s = start();
    const open = keys(s).filter((k) => k.startsWith("go:")).map((k) => k.slice(3));
    const near = s.chart.stops[0]?.lanes.map((l) => l.to) ?? [];
    expect([...open].sort()).toEqual([...near].sort());
  },
  "come-back": () => {
    const { s, id } = before("port");
    const left = go(go(s, `go:${id}`), "leave");
    expect(keys(left)).not.toContain(`go:${id}`);
    expect(keys(left).some((k) => k.startsWith("go:"))).toBe(true);
  },
  "look-free": () => {
    const s = quiet(start());
    expect(go(s, "leave").day).toBe(s.day);
  },
  "more-each": () => {
    let s = quiet(start({ blood: 5 }));
    const spent: number[] = [];
    for (let i = 0; i < 3; i++) { const next = go(s, "heal"); spent.push(next.day - s.day); s = { ...next, blood: 5 }; }
    expect(spent).toEqual([1, 2, 3]);
  },
  "dark-days": () => {
    const { s, id } = before("port", start({ blood: 60, lights: 0 }));
    const there = go(s, `go:${id}`);
    expect(60 - there.blood).toBe((there.day - s.day) * book.numbers.dark);
  },
  "ask-twice": () => {
    const { s, id } = before("lifeboat");
    let now = go(s, `go:${id}`);
    const met: string[] = [];
    while (now.place.at === "lifeboat") { met.push(now.place.who); now = go(now, "next"); }
    expect(met.length).toBe(book.numbers.lifeboat);
    expect(new Set(met).size).toBe(met.length);
    for (const who of met) expect(now.shown.people).toContain(who);
  },
};

describe("what people ask", () => {
  for (const [rule, asked] of Object.entries(QUESTIONS)) for (const q of asked) it(`${rule}: ${q.q} ${q.a}`, () => PLAYED[q.id as keyof typeof PLAYED]());
  it("has a proof for every answer, and no proof for none", () => {
    expect(Object.keys(PLAYED).sort()).toEqual(Object.values(QUESTIONS).flatMap((x) => x.map((q) => q.id as string)).sort());
  });
});
