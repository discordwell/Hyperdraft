/// <reference types="node" />
// The wiki (../../wiki/book.ts) as its page reads it: whole, true to the rules, small enough for a slow line, and silent about what is still ahead.

import { brotliCompressSync } from "node:zlib";
import { describe, expect, test } from "vitest";
import type { Entries } from "../../../../packages/wiki/src/entries.ts";
import { allEntries, bare, entryFaults, isOpen, linksOf } from "../../../../packages/wiki/src/entries.ts";
import { find, indexOf, shownOf, tokens } from "../../../../packages/wiki/src/find.ts";
import { ARTIFACTS } from "../../content/artifacts.ts";
import { EVENTS } from "../../content/events.ts";
import { MORNING, floorsUp, game } from "../../content/index.ts";
import { TO_AN_ACT } from "../../content/says.ts";
import { STOPS } from "../../content/words.ts";
import { KEPT } from "../../fight/cards.ts";
import { GROUPS, KINDS } from "../../fight/foes.ts";
import { ask } from "../../wiki/ask.ts";
import { entries } from "../../wiki/book.ts";
import { shownIn, stills } from "../../wiki/stills.ts";
import { engine } from "../engine.ts";
import { glyphs } from "../glyphs.tsx";
import { keptOf } from "../kept.ts";
import { mapIn } from "../pages.tsx";

const e: Entries = entries(), all = allEntries(e), at = new Map(all.map((x) => [x.to as string, x]));
/** Somebody who has not played yet. */
const NEW = { act: 1, met: new Set<string>() };
const answer = (id: string): string => bare(e.asks.find((a) => a.id === id)!.a);

describe("what stands in it", () => {
  test("leads nowhere that is not there", () => expect(entryFaults(e)).toEqual([]));

  // BRIEF 5.143: every name can be looked up, events and all.
  test("every key, person, thing, stop, offer and fight of the game is there", () => {
    const has = (kind: string): readonly string[] => all.filter((x) => x.kind === kind).map((x) => x.it.id).sort(), of = (x: object): readonly string[] => Object.keys(x).sort();
    expect([has("c"), has("e"), has("r"), has("s")]).toEqual([[...KEPT].sort(), of(KINDS).filter((id) => KINDS[id]!.thing !== true), of(ARTIFACTS), of(STOPS)]);
    expect(e.events.filter((v) => v.kind === "stairs").map((v) => v.id).sort()).toEqual(of(EVENTS));
    // Each group stands on the floors it can be met on, but the two of the lift, of which that floor says only that there are two.
    expect(e.events.filter((v) => v.kind === "floor").flatMap((v) => v.ways ?? []).length).toBe(Object.keys(GROUPS).length - 2);
  });

  test("says a number wherever it counts one, and no name of the rules", () => expect(JSON.stringify({ ...e, moved: {} }).match(/.{0,50}(?:\bNaN\b|\bInfinity\b|undefined|\$N|who:|(?<!\[)\[[a-z]:).{0,20}/g) ?? []).toEqual([]));

  test("has a small picture for whatever it shows, and calls each sign as the game does", async () => {
    for (const [name, picture] of await stills(shownIn(e))) expect(picture.length, name).toBeLessThan(110 * 1024);
    const signs = [...new Set([...JSON.stringify(e).matchAll(/"glyph:([a-z-]+)"/gi)].map((m) => m[1]!)), ...e.words.flatMap((w) => w.sign ?? [])];
    expect(signs.filter((name) => glyphs[name] === undefined)).toEqual([]);
    expect(e.signs.map((s) => s.name)).toEqual(e.signs.map((s) => glyphs[s.sign]!.title));
    expect(brotliCompressSync(JSON.stringify(e)).length).toBeLessThan(60 * 1024);
  });
});

describe("what is still ahead", () => {
  const later = all.filter((x) => !isOpen(x.it.waits, NEW)), open = all.filter((x) => isOpen(x.it.waits, NEW));

  test("waits: the two ways of the lift and the corner until one has stood there, and the afternoon until the lift is behind one", () => {
    expect(later.map((x) => x.to).sort()).toEqual(["e:cage", "e:lift", "u:afternoon", "v:corner", "v:floor-14", "v:floor-21"]);
    const seen = (id: string, act: number, ...met: readonly string[]): boolean => isOpen(at.get(id)!.it.waits, { act, met: new Set(met) });
    expect([seen("e:lift", 1, "lift"), seen("e:cage", 1, "lift"), seen("u:afternoon", 2), seen("v:corner", 2), seen("v:corner", 2, "corner")]).toEqual([true, false, true, false, true]);
  });

  test("is told nowhere in what is open from the first day on", () => {
    const said = JSON.stringify([open.map((x) => ({ ...x.it, later: [], fights: [], hint: "" })), e.how, e.plans, e.mistakes, e.asks.filter((a) => open.some((x) => x.to === a.on)), e.sections, e.say, e.groups, e.signs]);
    expect(said.match(/.{0,40}(?:Full Up|Mind the Step|[Tt]he cage|[Tt]he corner|asleep on|washed|siesta(?!")).{0,30}/g) ?? []).toEqual([]);
    // Floor 13 says that there are two ways, and leads to both: each opens at a press.
    expect(linksOf(said).filter((to) => later.some((x) => x.to === to))).toEqual(["e:lift", "e:cage"]);
  });

  test("stands in what the site answers from behind its act and its fight too", () => {
    const { pages, later: held, met } = JSON.parse(JSON.stringify(ask)) as { pages: { id: string }[]; later: { id: string }[]; met: { id: string; met: string[] }[] };
    expect([held.map((p) => p.id).sort(), met.map((p) => [p.id, p.met])]).toEqual([["u:afternoon", "v:corner", "v:floor-14", "v:floor-21"], [["e:lift", ["e:lift"]], ["e:cage", ["e:cage"]]]]);
    expect(pages.map((p) => p.id)).toEqual(expect.arrayContaining(["u:how", "u:ways", "c:shove", "e:boy", "t:rung", "v:floor-1", "s:boss"]));
  });

  test("opens once one stands before it: a run at its last fight says which it is, and how hard it is", () => {
    const seen = (group: string) => ((s) => { const o = engine.observe(s); return keptOf(o, mapIn(o)); })(((s) => (game.rules.step(s, `go:${s.chart.stops.find((x) => x.kind === "boss")!.id}`) as { readonly state: typeof s }).state)(engine.starts![group]!(3)));
    for (const [group, id] of [["lift", "lift"], ["step", "cage"], ["corner", "corner"]] as const) {
      const { run, screen } = seen(group);
      expect([run.difficulty, (screen as { readonly enemies: readonly { readonly enemy: string }[] }).enemies[0]!.enemy], group).toEqual(["hard", id]);
    }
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
      "how do I heal": "rungs-between", "why did a new one get on": "a-new-one-comes", "how do I get rid of a stuck key": "stuck-out", "can I undo end turn": "undo-turn", "does the boy jump every time": "only-the-boy-jumped",
      "upgrade a card": "how-tune", "why does the boy not fall": "only-the-boy-jumped", "the boy": "e:boy", "old lady": "e:widow", janitor: "e:keeper", shove: "c:shove", "mind your heads": "c:longway", "oil tin": "r:oil", hp: "t:rung", upgrade: "t:tune", crate: "t:crate", "the dentist": "v:dentist", "floor 1": "v:floor-1",
    };
    expect(Object.fromEntries(Object.keys(wanted).map((line) => [line, first(line)]))).toEqual(wanted);
  });
});

describe("what is written by hand is as the rules have it", () => {
  // The answer said that what is left over is gone (until 2026-12-31).
  test("minutes that are left at the lift are kept, on top of the new hours", () => {
    const after = (gold: number): number => (game.rules.step({ ...engine.starts!["seam"]!(1), gold }, "on") as { readonly state: { readonly gold: number } }).state.gold;
    expect([after(0), after(60)]).toEqual([MORNING, MORNING + 60]);
    expect([answer("lift-late"), bare(e.pages.find((p) => p.id === "clock")!.text.at(-1)!)]).toEqual([expect.stringContaining("What is left over you keep"), expect.stringContaining("keep what was left")]);
  });

  test("the house floor by floor: where a door stands open, where nobody is home, and from which floor on a whole floor stands in the way", () => {
    const on = new Map<string, Set<number>>();
    for (let seed = 1; seed <= 200; seed++) for (const act of [1, 2] as const) {
      const s = act === 1 ? game.rules.newRun({ seed, difficulty: "regular" }) : (game.rules.step(engine.starts!["seam"]!(seed), "on") as { readonly state: ReturnType<typeof game.rules.newRun> }).state;
      for (const x of s.chart.stops) on.set(`${x.kind} ${act}`, (on.get(`${x.kind} ${act}`) ?? new Set()).add(floorsUp({ act, path: [] }) + x.row + 1));
    }
    const told = (id: string): string => bare(e.events.find((v) => v.id === id)!.text!), floors = (kind: string): readonly number[] => [...on.get(kind)!].sort((a, b) => a - b);
    expect([floors("shop 1"), floors("rest 1"), Math.min(...floors("hard 1")), floors("shop 2"), floors("rest 2")]).toEqual([[5], [8, 12], 6, [18], [21, 25]]);
    expect([told("floor-2"), told("floor-6"), told("floor-9"), told("floor-14"), told("floor-21")]).toEqual([expect.stringContaining("On floor 5 one of them stands open"), expect.stringMatching(/a harder fight against a whole floor.*On floor 8 nobody is home/), expect.stringContaining("On floor 12 nobody is home"), expect.stringContaining("On floor 18 a door stands open"), expect.stringContaining("On floors 21 and 25 nobody is home")]);
    expect(e.events.filter((v) => v.kind === "floor").map((v) => v.name)).toEqual(["Floor 1", "Floors 2 to 5", "Floors 6 to 8", "Floors 9 to 12", `Floor ${TO_AN_ACT}: the lift`, "Floors 14 to 20", "Floors 21 to 25", `Floor ${2 * TO_AN_ACT}: the corner`]);
  });
});
