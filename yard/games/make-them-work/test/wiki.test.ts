// The wiki (wiki/book.ts) as its page reads it: whole, true to the rules, small enough for a slow line, and silent about what is still ahead.

import { brotliCompressSync } from "node:zlib";
import { describe, expect, test } from "vitest";
import type { Address, Entries } from "../../../packages/wiki/src/entries.ts";
import { allEntries, bare, entryFaults, isOpen, linksOf } from "../../../packages/wiki/src/entries.ts";
import { find, indexOf, shownOf, tokens } from "../../../packages/wiki/src/find.ts";
import { glyphs } from "../client/glyphs.tsx";
import { leadsTo, seenBy } from "../client/seen.ts";
import { stillOf } from "../client/stills.tsx";
import { CITIES } from "../content/cities.ts";
import { EVENTS } from "../content/events.ts";
import { GEAR } from "../content/gear.ts";
import { game } from "../content/index.ts";
import { STOPS } from "../content/words.ts";
import { THINGS } from "../fight/act4.ts";
import { CARDS } from "../fight/cards.ts";
import { PLAIN_RULES } from "../fight/great.ts";
import { dayOff } from "../fight/joins.ts";
import { BUILDINGS, ME, MONEY_LASTS, PEOPLE, readWho } from "../fight/people.ts";
import type { Fight } from "../fight/rules.ts";
import { OPENS, TIRED, start, step } from "../fight/rules.ts";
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
  const text = (id: string): string => ((x) => (x.kind === "e" ? [x.it.rule, ...(x.it.hint === undefined ? [] : [bare(x.it.hint)])].join(" ") : x.kind === "v" ? bare(x.it.text ?? "") : ""))(at.get(id)!), answer = (id: string): string => bare(e.asks.find((a) => a.id === id)!.a);

  test("the lines on the bosses", () => {
    expect([MONEY_LASTS, OPENS, THINGS[2].word]).toEqual([3, 3, "YOU"]);
    expect(text("v:saltlake")).toContain("three days, and then half of his week");
    expect(text("v:austin")).toContain("five questions");
    expect(jobOf("survey", 1, 1)).toContain("Has 5 questions");
    const { word } = OFFERS["loan"]!.answers[0];
    expect((word as (x: unknown) => string)({ k: 1 })).toMatch(/^Sure: 3 energy and 2 cards now, .* back every evening from tomorrow on$/);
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
  test("whoever started the last fight has the day off once one has four people, and not before", () => {
    expect(dayOff(["a", "b", "c"], ["a", "b"])).toEqual([]);
    expect(dayOff(["a", "b", "c", "d"], ["a", "b"])).toEqual(["a", "b"]);
    expect(answer("day-off")).toContain("once you have four people");
  });
});

test("the run tells the wiki whom he has met, and where he is", () => {
  const s = game.rules.newRun({ seed: 5, difficulty: "hard" }), o = game.rules.observe(s), seen = seenBy(o as never), [city] = o.chart.stops.map((x) => (x.more as { readonly city: string }).city);
  expect(seen.run).toEqual({ act: 1, difficulty: "hard" });
  expect(seen.screen).toEqual({ view: "run", enemies: [{ enemy: `in-${city}` }] });
  for (const [title, to] of [["Patience 60 of 60", "t:patience"], ["Energy: 3 of 3", "t:energy"], ["END TURN", "u:fight"], ["The night bus", "u:bus"]] as const) expect(leadsTo(title)).toBe(to);
  expect(all.filter((x) => x.to === ("u:fight" satisfies Address))).toHaveLength(1);
});
