// The wiki (wiki/book.ts) as its page reads it: whole, true to the rules, small enough for a slow line, and silent about what is still ahead.

import { brotliCompressSync } from "node:zlib";
import { describe, expect, test } from "vitest";
import type { Rules } from "../../../packages/run/src/index.ts";
import type { Address, Entries } from "../../../packages/wiki/src/entries.ts";
import { allEntries, bare, entryFaults, isOpen, linksOf } from "../../../packages/wiki/src/entries.ts";
import { find, indexOf, shownOf, tokens } from "../../../packages/wiki/src/find.ts";
import { glyphs } from "../client/glyphs.tsx";
import { leadsTo, seenBy } from "../client/seen.ts";
import { stillOf } from "../client/stills.tsx";
import { CITIES } from "../content/cities.ts";
import { EVENTS } from "../content/events.ts";
import { GEAR } from "../content/gear.ts";
import { book, game } from "../content/index.ts";
import { GROUP_NAMES, STOPS } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";
import { PLAIN_RULES } from "../fight/great.ts";
import { dayOff, starters } from "../fight/joins.ts";
import { BUILDINGS, ME, MONEY_LASTS, PEOPLE, numberOf, readWho } from "../fight/people.ts";
import type { Ev, Fight, Man } from "../fight/rules.ts";
import { HOME, LETTER, OPENS, TIRED, besides, legal, names, start, step } from "../fight/rules.ts";
import { jobOf } from "../fight/says.ts";
import { OFFERS } from "../fight/survey.ts";
import { ask } from "../wiki/ask.ts";
import { entries } from "../wiki/book.ts";
import { SIGNS } from "../wiki/plain.ts";
import { stills } from "../wiki/stills.ts";

const e: Entries = entries(), all = allEntries(e), at = new Map(all.map((x) => [x.to as string, x])), pictures = stills();
/** Somebody who has not played yet. */
const NEW = { act: 1, met: new Set<string>() };

describe("what stands in it", () => {
  test("leads nowhere that is not there", () => expect(entryFaults(e)).toEqual([]));

  test("has everything the game has, and nobody only an older run still meets", () => {
    const has = (kind: string): readonly string[] => all.filter((x) => x.kind === kind).map((x) => x.it.id).sort();
    const rooms = Object.entries(BUILDINGS).filter(([, b]) => b.past !== true), met = new Set(rooms.flatMap(([, b]) => [...b.who.flat(), b.top[0]].map((x) => readWho(x)[0])));
    expect(has("c")).toEqual(Object.keys(CARDS).sort());
    expect(has("r")).toEqual(Object.keys(GEAR).sort());
    expect(has("s")).toEqual(Object.keys(STOPS).sort());
    expect(has("e")).toEqual([ME, ...met].sort());
    expect(has("v")).toEqual([...Object.keys(CITIES).filter((c) => CITIES[c]!.past !== true), ...Object.keys(EVENTS), "town"].sort());
    // Every room is told of in each city it stands in, with everybody who is in it.
    const told = e.events.filter((v) => v.kind === "city").flatMap((v) => v.ways ?? []);
    for (const [id, b] of rooms) expect(told.some((w) => new Set([...b.who.flat(), b.top[0]].map((x) => `e:${readWho(x)[0]}`)).size === w.leads!.length && w.leads![0] === `e:${readWho(b.top[0])[0]}`), id).toBe(true);
  });

  test("says a number wherever it counts one, and no name of the rules", () => expect(JSON.stringify({ ...e, moved: {} }).match(/.{0,50}(?:\bNaN\b|\bInfinity\b|undefined|\$N|who:|(?<!\[)\[[a-z]:).{0,20}/g) ?? []).toEqual([]));

  test("has a picture for whatever it shows, and shows no other", () => {
    const named = [...e.foes.map((f) => `e:${f.id}`), ...e.relics.map((r) => `r:${r.id}`), ...e.cards.map((c) => `c:${c.id}`), ...[...JSON.stringify(e).matchAll(/"((?:place|elevator|ride|opens|how|who|card|wear)\/[a-z0-9]+|glyph:[a-z-]+)"/g)].map((m) => m[1]!)];
    const shown = [...new Set(named)], files = shown.flatMap((p) => stillOf(p) ?? []);
    expect(files.filter((f) => !pictures.has(f))).toEqual([]);
    expect(shown.filter((p) => p.startsWith("glyph:") && glyphs[p.slice(6)] === undefined)).toEqual([]);
    expect(SIGNS.map((s) => s.name)).toEqual(SIGNS.map((s) => glyphs[s.sign]!.title));
  });

  test("is small enough for a slow line, its pictures too", () => {
    expect(brotliCompressSync(JSON.stringify(e)).length).toBeLessThan(60 * 1024);
    for (const [name, make] of pictures) expect(make().length, name).toBeLessThan(40 * 1024);
  });
});

describe("what is still ahead", () => {
  const later = all.filter((x) => !isOpen(x.it.waits, NEW)), open = all.filter((x) => isOpen(x.it.waits, NEW));

  test("waits: a later act until it is reached, and each place of the last act until one has been there", () => {
    expect(open.filter((x) => (x.kind === "e" || x.kind === "v") && (x.it.act ?? 1) > 1).map((x) => x.to)).toEqual([]);
    const four = { act: 4, met: new Set(["in-openrange"]) }, seen = (id: string): boolean => isOpen(at.get(id)!.it.waits, four);
    expect([seen("v:openrange"), seen("e:cameback"), seen("v:open"), seen("e:assistant")]).toEqual([true, true, true, true]);
    expect([seen("v:careful"), seen("e:worried"), seen("v:grandtotal"), seen("e:onething"), seen("v:rules")]).toEqual([false, false, false, false, false]);
  });

  test("is named nowhere in what is open from the first day on", () => {
    const said = JSON.stringify([open.map((x) => x.it), e.how, e.plans, e.mistakes, e.asks, e.sections, e.say, e.stops, e.groups]), here = new Set(open.map((x) => x.it.name));
    const names = [...later.filter((x) => x.it.waits!.unsaid !== true && !here.has(x.it.name)).map((x) => x.it.name), ...Object.values(CITIES).flatMap((c) => c.land?.name ?? [])];
    // Two of the small towns lie in a state that is called as a later city is.
    const states = new Set(Object.values(CITIES).flatMap((c) => c.name.split(", ").slice(1)));
    expect([...new Set(names)].filter((name) => !states.has(name) && new RegExp(`(?<![A-Za-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`).test(said))).toEqual([]);
    expect(linksOf(said).filter((to) => later.some((x) => x.to === to))).toEqual([]);
  });

  test("stands in what the site answers from behind its act too", () => {
    const { pages, later: held } = JSON.parse(JSON.stringify(ask)) as { pages: { id: string }[]; later: { id: string; act: number }[] };
    expect(held.map((p) => p.id).sort()).toEqual(later.filter((x) => x.it.waits!.act !== undefined).map((x) => x.to as string).sort());
    expect(pages.map((p) => p.id)).toEqual(expect.arrayContaining(["u:how", "u:ways", "c:lawn", "e:intern", "t:can", "v:town"]));
    expect(pages.filter((p) => held.some((h) => h.id === p.id))).toEqual([]);
  });
});

describe("the search", () => {
  const index = indexOf(e), first = (line: string): string | undefined => ((shown) => (shown.asksFirst ? shown.asks[0]!.ask.id : shown.groups[0]?.hits[0]?.doc.to))(shownOf(find(index, line)!));

  test("answers each of its questions, typed as it stands, with that question first", () => {
    const plain = (q: string): string => tokens(q).join(" ");
    expect(e.asks.filter(({ q }) => ((shown) => !shown.asksFirst || plain(shown.asks[0]!.ask.q) !== plain(q))(shownOf(find(index, q)!))).map((a) => a.id)).toEqual([]);
  });

  test("finds something open for each line it says one can type", () => {
    const opens = (to: string): boolean => isOpen(at.get(to)?.it.waits, NEW);
    expect((e.say.examples ?? []).filter((line) => {
      const found = find(index, line), shown = found === null ? null : shownOf(found);
      return shown === null || !(shown.asks.some((a) => opens(a.ask.on)) || shown.groups.some((g) => g.hits.some((h) => opens(h.doc.to))));
    })).toEqual([]);
  });

  test("gives players what they want first", () => {
    const wanted: Readonly<Record<string, string>> = {
      "how do I win": "how-win", "who is asleep": "asleep", "why did my intern go home": "gone-home", "how do I heal": "more-patience", "remove a card": "cross-off", "what does overtime cost": "overtime-cost",
      intern: "e:intern", "junior banker": "e:banker", bryce: "e:rival", "the lawn": "c:lawn", raleigh: "v:raleigh", block: "t:shrug", mana: "t:energy", "energy drink": "t:can", "luxury apartment": "s:hard", "red beret": "r:beret",
    };
    expect(Object.fromEntries(Object.keys(wanted).map((line) => [line, first(line)]))).toEqual(wanted);
  });
});

describe("what is written by hand is as the rules have it", () => {
  const text = (id: string): string => ((x) => (x.kind === "e" ? [x.it.rule, ...(x.it.hint === undefined ? [] : [bare(x.it.hint)])].join(" ") : x.kind === "v" ? bare(x.it.text ?? "") : ""))(at.get(id)!), answer = (id: string): string => bare(e.asks.find((a) => a.id === id)!.a), page = (id: string): string => e.pages.find((p) => p.id === id)!.text.map(bare).join(" ");

  test("the lines on the bosses", () => {
    expect([MONEY_LASTS, OPENS]).toEqual([3, 3]);
    expect(text("v:saltlake")).toContain("three days, and then half of his week");
    expect(text("v:austin")).toContain("five questions");
    expect(jobOf("survey", 1, 1)).toContain("Has 5 questions");
    // What his line says of the loan is what it does: energy and cards today, and hours on every evening from the next one on.
    const f = start({ seed: 3, group: "breakfast", deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "lawn", level: 0 })), rules: PLAIN_RULES, patience: 1e4, most: 1e4, people: true }), { by } = f.asks!.find((x) => x.q === "loan")!, took = step(f, `answer:${by}:0`).state;
    expect([took.energy - f.energy, took.hand.length - f.hand.length, took.later!.filter((d) => d.by === by && d.side === 1).map((d) => [d.day, d.on])]).toEqual([3, 2, [[f.day + 1, true]]]);
  });

  /** The first room of the game, with nothing in the hand but what is given. */
  const room = (over: Partial<Fight> = {}): Fight => ({ ...start({ seed: 3, group: "lawn", deck: ["lawn", "duck"].map((id, i) => ({ uid: `c${i}`, id, level: 0 })), rules: PLAIN_RULES, patience: 100, most: 100, people: true }), ...over });

  test("a shrug does not help against Doug's own work", () => {
    const f = room(), quiet = { ...f, room: f.room.map((m) => ({ ...m, asleep: true })), lift: f.lift.map((m) => ({ ...m, asleep: true })), hand: ["c1"] }, shrugged = step(quiet, "play:c1").state;
    expect(shrugged.desk[0].shrug).toBeGreaterThan(0);
    expect(step(shrugged, "end").state.patience).toBe(100 - TIRED);
    expect(answer("shrug-doug")).toMatch(/^No\./);
  });
  test("your emails stay over night, and theirs do not", () => {
    const f = room(), next = step({ ...f, desk: [{ ...f.desk[0], emails: 7 }, { ...f.desk[1], emails: 7 }] }, "end").state;
    expect([next.desk[0].emails, next.desk[1].emails]).toEqual([7, 0]);
    expect(answer("emails-stay")).toMatch(/^Yours do/);
  });
  // The first of those who started is whoever did the most (fight/door.ts `result`).
  test("whoever started the last fight has the day off, and where too few would be left only whoever did the most", () => {
    expect([["a"], ["a", "b"], ["a", "b", "c"], ["a", "b", "c", "d"]].map((his) => dayOff(his, ["b", "a"]))).toEqual([[], ["b"], ["b"], ["b", "a"]]);
    expect(dayOff(["a", "b", "c", "d"], ["c", "a", "b"])).toEqual(["c", "a"]);
    expect(page("chairs")).toContain("of three people the best one rests and the two others start");
  });
  test("nine people start with three, and every four more with one more", () => {
    expect([2, 8, 9, 12, 13, 17].map(starters)).toEqual([2, 2, 3, 3, 4, 5]);
    expect(page("chairs")).toContain("From nine people on you choose three, and one more for every four after that");
  });

  const HARD = { ...book.numbers.rules!, foeHits: 2 } as Rules, REGULAR = { ...HARD, foeHits: 1 };
  const enters = (group: string, rules: Rules, more: Partial<Parameters<typeof start>[0]> = {}): Fight => start({ seed: 3, group, deck: [], rules, patience: 1e6, most: 1e6, people: true, ...more });
  const top = (f: Fight): Man => [...f.room, ...f.lift].find((m) => m.top === true)!, rooms = Object.entries(BUILDINGS).filter(([, b]) => b.past !== true);

  test("everybody's week has as many hours as the wiki says, on both difficulties", () => {
    const wrong: string[] = [];
    for (const [on, rules] of [["regular", REGULAR], ["hard", HARD]] as const) for (const [id] of rooms) {
      const f = enters(id, rules), act = BUILDINGS[id]!.act;
      for (const m of [...f.room, ...f.lift]) {
        const it = e.foes.find((x) => x.id === m.who)!, [least, most = least] = (it.health[on] ?? it.health.regular).replaceAll(",", "").split(" to ").map(Number);
        if (it.act === act && m.top !== true && (m.week < least! || m.week > most!)) wrong.push(`${on} ${id} ${m.who}: ${m.week}, and it says ${it.health[on]}`);
      }
      const said = bare(e.events.filter((v) => v.kind === "city").flatMap((v) => v.ways ?? []).find((w) => w.name === GROUP_NAMES[id])!.gives);
      if (!said.includes(`${top(f).week.toLocaleString("en-US")}${on === "hard" && top(f).week !== top(enters(id, REGULAR)).week ? " on Hard" : " hours in"}`)) wrong.push(`${on} ${id}, its boss: ${top(f).week}, and it says "${said}"`);
    }
    expect(wrong).toEqual([]);
  });

  test("Hard adds what its page says, takes from the weeks of the first act what it says, and leaves the second as it is", () => {
    const more = rooms.map(([id, b]) => ((r, h) => ({ id, act: b.act, last: b.act === 4 && b.rank === "boss", boss: top(h).step > top(r).step || besides(h, top(h)) > besides(r, top(r)), room: h.room.length - r.room.length, week: Math.round(100 * (top(h).week / top(r).week - 1)) }))(enters(id, REGULAR), enters(id, HARD)));
    const first = more.filter((x) => x.act === 4 && BUILDINGS[x.id]!.soft === true), [early, late, last] = [more.filter((x) => x.act < 3), more.filter((x) => x.act > 2 && !x.last && !first.includes(x)), more.filter((x) => x.last)];
    expect(early.filter((x) => x.boss || x.room !== 0 || (x.act === 1 ? x.week >= 0 : x.week !== 0))).toEqual([]);
    expect([...last.filter((x) => x.room !== 0), ...first.filter((x) => x.room !== 0)]).toEqual([]);
    expect([late.filter((x) => x.boss).length > late.length / 2, late.filter((x) => x.room === 1).length > late.length / 2]).toEqual([true, true]);
    for (const act of [1, 3, 4]) expect(page("hard")).toContain(`${Math.abs(more.find((x) => x.act === act)!.week)}%`);
  });

  /** A row of Doug and somebody with cans, and a boss who is never full. */
  const night = (): Fight => {
    const f = enters("lawn", REGULAR), [doug] = f.crew, boss = top(f), one = (id: number, who: string, cans: number): Man => ({ ...doug!, id, who, cans });
    return { ...f, sits: true, ids: 90, crew: [doug!, one(50, "intern", 2), one(51, "lawyer", 0)], lift: [], room: [{ ...boss, free: 1e6, week: 1e6 }], aim: [boss.id] };
  };
  const worked = (evs: readonly Ev[], id: number): number => evs.filter((x) => x.t === "work" && x.side === 0 && x.id === id).length;

  test("whoever sat down today works once in OVERTIME and sleeps the day after, and whoever sleeps gets no can", () => {
    const f = night(), sits = step({ ...f, crew: f.crew.slice(0, 2), cards: [{ uid: "p", id: "who:lawyer", level: 0 }], hand: ["p"], free: ["p"] }, "play:p:2").state, she = sits.crew.at(-1)!;
    expect(she.who).toBe("lawyer");
    const { state, events } = step(sits, "ot"), of = (id: number): Man => state.crew.find((m) => m.id === id)!;
    expect([worked(events, 50), worked(events, she.id)]).toEqual([3, 1]);
    expect([of(50), of(she.id)].map((m) => [m.asleep, m.cans])).toEqual([[true, 0], [true, 0]]);
    expect(step(state, "end").state.crew.filter((m) => m.id > 1).map((m) => [m.asleep, m.cans])).toEqual([[false, 1], [false, 1]]);
  });
  test("cans handed out during OVERTIME do not make it longer", () => {
    const f = night(), long = (crew: readonly Man[]): number => step({ ...f, crew: [...crew] }, "ot").events.filter((x) => x.t === "round").length;
    expect(long([...f.crew, { ...f.crew[1]!, id: 52, who: "efficiency", cans: 0 }])).toBe(long(f.crew));
  });
  test("when nobody in the room has a free hour left the next one comes down the same evening, and what is left over is theirs", () => {
    const f = enters("golfhouse", REGULAR), { events } = step({ ...f, desk: [{ ...f.desk[0], push: 400 }, f.desk[1]] }, "end"), down = events.findIndex((x) => x.t === "arrive");
    expect(down).toBeGreaterThan(0);
    expect(events.findIndex((x) => x.t === "theirs")).toSatisfy((i: number) => i < 0 || i > down);
    expect(events.slice(down).some((x) => x.t === "strike" && x.side === 0)).toBe(true);
  });

  test("The Man Who Came Back: who signs, who comes with him, and when they work", () => {
    const evening = (rules: Rules): readonly Ev[] => {
      const f = enters("lobby", rules), boss = top(f), one = f.crew[0]!;
      const seen: Fight = { ...f, crew: [one, { ...one, id: 70, who: "assistant", many: 3 }], room: [{ ...boss, free: 1 }], aim: [boss.id], lift: [{ ...one, id: 71, who: "lawyer", free: 9, week: 9 }], gone: [{ who: "intern", step: 1, week: 9, many: 1 }] };
      return step(seen, "end").events;
    };
    for (const [rules, works] of [[REGULAR, false], [HARD, true]] as const) {
      const evs = evening(rules), back = evs.find((x) => x.t === "letter")!, [intern] = (back as Extract<Ev, { t: "letter" }>).with!;
      // Three Assistants of his and the Lawyer upstairs; not Doug.
      expect(back).toMatchObject({ names: 4, free: 4 * LETTER });
      expect(evs.some((x) => x.t === "work" && x.side === 1 && x.id === intern!.id)).toBe(works);
      expect(evs.some((x) => x.t === "poach")).toBe(false);
    }
  });
  test("whoever of his own list is sent home is a name less for The Man Who Came Back, and does not come back with him", () => {
    const f = enters("lobby", REGULAR), one = f.crew[0]!, g: Fight = { ...f, crew: [one, { ...one, id: 80, who: "lawyer", card: "p" }, { ...one, id: 81, who: "banker" }] };
    const home = (x: Fight, id: number): Fight => step(x, legal(x).find((a) => a.kind === "seat" && a.at === id && a.to === HOME)!.key).state, [his, theirs] = [home(g, 80), home(g, 81)];
    expect([his, theirs].map((x) => [names(g) - names(x), (x.gone ?? []).map((q) => q.who)])).toEqual([[1, []], [1, ["banker"]]]);
  });
  test("The One-Thing Man: his days, and whom his NO is for", () => {
    const f = enters("hundredzeros", REGULAR), doug = f.crew[0]!, crew = [doug, { ...doug, id: 60, who: "intern", step: 2 }, { ...doug, id: 61, who: "lawyer", step: 1 }], { events } = step({ ...f, crew }, "end");
    // Doug hands over 2, the Intern on step 2 has 6, and the Lawyer 3: whoever hands over the most is said no to, and what the others do counts.
    expect(events.findLast((x) => x.t === "no")).toMatchObject({ id: 60 });
    expect(events.reduce((n, x) => n + (x.t === "strike" && x.side === 0 ? x.n : 0), 0)).toBe(numberOf("doug", 0) + numberOf("lawyer", 0));
    const told = at.get("e:onething")!.it as { readonly exact: readonly string[] };
    expect(told.exact.slice(0, 3).map((l) => /^Day (\d), ([A-Z]+): /.exec(bare(l))!.slice(1))).toEqual([["1", "NO"], ["2", "YOU"], ["3", "MAIL"]]);
  });
  test("The Worried Builder: no answer is a yes on the first morning, and a no after it", () => {
    const f = enters("bigtree", REGULAR), next = step(f, "end").state, third = step(next, "end").state;
    expect([f.asks?.[0]?.q, next.asks?.[0]?.q]).toEqual(["stop", "stop"]);
    expect([f.grew ?? 0, next.grew ?? 0, third.grew ?? 0]).toEqual([0, 0, 1]);
  });
  test("no rule of the Rule Keeper counts while he sleeps", () => {
    const f = enters("longlist", REGULAR), boss = { ...top(f), top: true as const }, busy = { ...f.crew[0]!, id: 900, who: "intern" };
    // Somebody who has worked a hundred times today already, and does so once more in the evening.
    const on = (asleep: boolean): number => ((ev) => ev.slice(0, ev.findIndex((x) => x.t === "theirs")).reduce((n, x) => n + (x.t === "strike" && x.side === 1 ? x.n : 0), 0))(step({ ...f, lift: [], crew: [...f.crew, busy], tally: { [busy.id]: [0, 100] }, room: [{ ...boss, asleep, free: 1e6, week: 1e6 }], aim: [boss.id] }, "end").events);
    expect(on(true)).toBe(0);
    expect(on(false)).toBeGreaterThan(0);
  });
});

test("the run tells the wiki whom he has met, and where he is", () => {
  const s = game.rules.newRun({ seed: 5, difficulty: "hard" }), o = game.rules.observe(s), seen = seenBy(o as never), [city] = o.chart.stops.map((x) => (x.more as { readonly city: string }).city);
  expect(seen.run).toEqual({ act: 1, difficulty: "hard" });
  expect(seen.screen).toEqual({ view: "run", enemies: [{ enemy: `in-${city}` }] });
  for (const [title, to] of [["Patience 60 of 60", "t:patience"], ["Energy: 3 of 3", "t:energy"], ["END TURN", "u:fight"], ["The night bus", "u:bus"]] as const) expect(leadsTo(title)).toBe(to);
  expect(all.filter((x) => x.to === ("u:fight" satisfies Address))).toHaveLength(1);
});
