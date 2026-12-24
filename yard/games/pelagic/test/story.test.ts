// The story's names and its promises that a test can hold (T2's synthesis, docs/yard/pelagic/story/synthesis.md). Ids
// are the roles people and facts play, never their names, and no identifier in the bible carries the title or the
// hook's objects, so changing any of them later is cheap. This reads the title and the hook from the manifest, so it
// names neither itself.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RULES, fromBible, linesOf, sampleRuns } from "../../../packages/lint/src/story/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import type { Way } from "../bible/story.ts";
import { SECOND_BOSSES, chart, choices, story, storyOf } from "../bible/story.ts";
import { FIGHT_SPECS } from "../content/fights.ts";
import { FIGHTS } from "../content/keys.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string; readonly hook?: string };
const source = readFileSync(new URL("../bible/story.ts", import.meta.url), "utf8");

const SMALL = new Set(["the", "a", "an", "of", "and", "in", "on", "to"]);
const POOL = ["pool", "follow-up", "elite", "street"];

/** A name's words, lower case: `boss-1.harm` is boss, harm. */
const wordsOf = (key: string): readonly string[] =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0);

/** Every key the bible gives a thing: people, facts, scenes, groups, objects, the page's stops, the kit's kinds. */
function bibleKeys(): readonly string[] {
  return [
    ...story.cast.map((p) => p.id),
    ...story.facts.map((f) => f.id),
    ...story.scenes.flatMap((s) => [s.key, ...(s.group === undefined ? [] : [s.group])]),
    ...story.objects.map((o) => o.id),
    ...Object.keys(chart),
    ...Object.keys(choices),
    ...(story.collectible?.kinds ?? []),
  ];
}

/** Every name the bible's file declares at the head of a line: its helpers, its tables and its types. */
const declared = [...source.matchAll(/^\s*(?:export\s+)?(?:const|let|function|type)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]!);

/** The keys and the declared names together: everything a rename would have to touch. */
const allNames = (): readonly string[] => [...bibleKeys(), ...declared];

describe("the story's names", () => {
  const title = wordsOf(manifest.title).filter((w) => !SMALL.has(w));
  const said = new Set(wordsOf(manifest.hook ?? ""));
  /** The hook's objects by their own words: each story object's name and hook words that the hook sentence says. */
  const hookObjects = [...new Set(story.objects.flatMap((o) => [...wordsOf(o.name), ...(o.hook ?? []).flatMap(wordsOf)]))].filter((w) => w.length > 1 && !SMALL.has(w) && said.has(w));

  it("gives no key or declared name of the bible a word of the title", () => {
    expect(title.length).toBeGreaterThan(0);
    expect(declared.length).toBeGreaterThan(0);
    expect(allNames().filter((k) => wordsOf(k).some((w) => title.includes(w)))).toEqual([]);
  });

  it("keys the cast by role, never by a person's name", () => {
    const names = TOLD.flatMap(([, told]) => told.cast).flatMap((p) => wordsOf(p.name).filter((w) => !SMALL.has(w)));
    expect(allNames().filter((k) => wordsOf(k).some((w) => names.includes(w)))).toEqual([]);
  });

  // T2 r1 referee, finding 4: `boss-3.eggs` and `afterTheWhale` carried the hook's own nouns.
  it("gives no key or declared name a word of the hook's objects", () => {
    expect(hookObjects.length).toBeGreaterThan(0);
    expect(allNames().filter((k) => wordsOf(k).some((w) => hookObjects.includes(w)))).toEqual([]);
  });

  it("keeps the hook in the manifest, beside the title, in a sentence or two", () => {
    expect(manifest.hook).toMatch(/^[A-Z][^.]*\.(?: [A-Z][^.]*\.)?$/);
  });
});

/** The story of each run there can be, by which of an act's bosses it meets. */
const TOLD = [[], ["boss-1b"], ["boss-1c"], ["boss-1d"], ["boss-2b"], ["boss-2c"], ["boss-2d"], ["boss-1b", "boss-2b"]].map((bosses) => [bosses.join(" and ") || "the first bosses", storyOf(bosses)] as const);

describe("the story's checks", () => {
  it("has another form for each act's other boss, who stands under its own name in every place the first one did", () => {
    // Carmine fights in more ways than one, and is one villain in one story.
    const nameOf = (f: (typeof FIGHTS)[number]): string => FIGHT_SPECS[f.key as keyof typeof FIGHT_SPECS]!.name;
    const others = FIGHTS.filter((f) => f.tier === "boss" && nameOf(FIGHTS.find((x) => x.tier === "boss" && x.act === f.act)!) !== nameOf(f));
    expect(SECOND_BOSSES).toEqual(others.map((f) => f.key));
    for (const { key, act } of others) {
      const told = JSON.stringify(storyOf([key]));
      const [first, other] = [story, storyOf([key])].map((s) => s.cast.find((p) => p.id === `boss-${act}`)!.name) as [string, string];
      expect([other, told.includes(first.split(" ").at(-1)!), told.includes(other)]).toEqual([FIGHT_SPECS[key as keyof typeof FIGHT_SPECS]!.name, false, true]);
    }
  });

  // Default 5 has everybody who comes back say something; the owner, 2026-12-23, wants a story that is seen and not said.
  it("takes every default of the method but the one that has everybody speak", () => {
    expect(Object.entries(story.method).filter(([, t]) => !t.taken).map(([d]) => d)).toEqual(["5"]);
  });

  for (const [who, told] of TOLD)
    it.each(RULES.filter((r) => r.method !== "5").map((r) => [r.id, r] as const))(`${who}: finds nothing under %s`, (_id, rule) => {
      const r = rule.read(fromBible(told));
      expect(r.read).toBe(true);
      if (r.read) expect(r.found.map((f) => `${f.code} ${f.path}: ${f.message}`)).toEqual([]);
    });
});

describe("the pool", () => {
  const pool = (act: number) => story.scenes.filter((s) => s.act === act && POOL.includes(s.slot));

  it("is largest in Act 1 (L15), and every act links a pair (L14)", () => {
    expect(pool(1).length).toBeGreaterThan(pool(2).length);
    expect(pool(2).length).toBeGreaterThan(pool(3).length);
    for (const act of [1, 2]) expect(pool(act).some((s) => s.follows !== undefined)).toBe(true);
  });

  it("marks every case, and every fight with its family (L23)", () => {
    const cases = story.scenes.filter((s) => s.slot === "cold-open" || POOL.includes(s.slot));
    expect(cases.filter((s) => chart[s.key] === undefined).map((s) => s.key)).toEqual([]);
    expect(Object.keys(chart).filter((k) => !cases.some((s) => s.key === k))).toEqual([]);
    for (const s of cases) expect(chart[s.key]!.family !== undefined, s.key).toBe(s.fight === true);
  });
});

// LN2015: a run's events are drawn from a pool, each offers two or three options, and no event simply hands the
// player a card.
describe("the Unknowns (LN2015)", () => {
  const unknowns = story.scenes.filter((s) => chart[s.key]?.stop === "unknown");
  const CARD = /\b(follower|trick)s?\b/i;
  const tipsTo = (key: string) => Object.entries(choices).flatMap(([at, ways]) => ways.filter((w) => w.tip === key).map((w) => `${at}: ${w.label}`));

  /**
   * Whether a way can be taken whatever the player holds: its price is nothing, health or a fight at once, never catch,
   * a follower or a trick, and it is no tip, whose fight may have no row below or be spent.
   */
  const alwaysOpen = (w: Way) => w.tip === undefined && !/\bcatch\b/i.test(w.costs) && !CARD.test(w.costs);

  it("are a pool in every act", () => {
    for (const act of [1, 2, 3]) expect(unknowns.filter((s) => s.act === act).length, `act ${act}`).toBeGreaterThanOrEqual(3);
  });

  it("each offer two or three ways, and no way does nothing", () => {
    for (const s of unknowns) {
      const ways = choices[s.key] ?? [];
      expect(ways.length, s.key).toBeGreaterThanOrEqual(2);
      expect(ways.length, s.key).toBeLessThanOrEqual(3);
      for (const w of ways) expect(w.gives.trim(), `${s.key}: ${w.label}`).not.toMatch(/^(nothing|)$/i);
    }
  });

  // T2 r1 referee, finding 1: with no catch, no follower or trick to give, or a tip's fight spent, nine Unknowns kept
  // one way, and WORDS rule 8 allows no screen with one choice.
  it("each keep two ways with an empty purse, no follower or trick to give, and every tipped fight spent", () => {
    expect(unknowns.filter((s) => (choices[s.key] ?? []).filter(alwaysOpen).length < 2).map((s) => `${s.key}: ${(choices[s.key] ?? []).filter(alwaysOpen).map((w) => w.label).join(", ") || "none"}`)).toEqual([]);
  });

  it("never hand over a card: a card comes for a card given up, or at a price", () => {
    for (const [key, ways] of Object.entries(choices))
      for (const w of ways.filter((x) => /pick one of three/i.test(x.gives)))
        expect(CARD.test(w.costs) || /catch/i.test(w.costs), `${key}: ${w.label} costs ${w.costs}`).toBe(true);
  });

  // T2 r1 referee, finding 2: tips came from rows 2 to 7 for fights that stood no higher than rows 5 and 9, and two
  // Unknowns tipped the same fight, so "taken next" could not hold.
  it("put each tipped fight on the row right below its one Unknown, as a hard fight of the act that stands nowhere else", () => {
    for (const [key, ways] of Object.entries(choices)) {
      const at = story.scenes.find((s) => s.key === key)!;
      for (const w of ways.filter((x) => x.tip !== undefined)) {
        const to = story.scenes.find((s) => s.key === w.tip);
        const where = `${key}: ${w.label} tips ${w.tip}`;
        expect(chart[w.tip!]?.stop, where).toBe("hard-fight");
        expect(to?.act, where).toBe(at.act);
        expect(to?.follows, where).toBe(key);
        expect(to?.day, where).toBe(at.day + 1);
        expect(tipsTo(w.tip!), where).toHaveLength(1);
      }
    }
  });

  // T2 r1 referee, finding 2: the eel was charted as a hard fight, which reads as a later stop of its own.
  it("fight the eel at once where its Unknown stands: a fight with no stop of its own, started by one way", () => {
    const inside = Object.entries(chart).filter(([, p]) => p.stop === "none").map(([k]) => k);
    expect(inside.length).toBeGreaterThan(0);
    for (const key of inside) {
      const s = story.scenes.find((x) => x.key === key)!;
      const starts = Object.entries(choices).flatMap(([at, ways]) => ways.filter((w) => w.fights === key).map(() => at));
      expect(starts, key).toEqual([s.follows]);
      expect(s.fight, key).toBe(true);
    }
    for (const ways of Object.values(choices)) for (const w of ways) if (w.fights !== undefined) expect(chart[w.fights]?.stop, w.label).toBe("none");
  });

  it("point every kit piece at a kind of the kit", () => {
    for (const [key, ways] of Object.entries(choices))
      for (const w of ways)
        if (w.brings !== undefined) expect(story.collectible!.carried.some((c) => c.scene === key && c.kind === w.brings), `${key}: ${w.label}`).toBe(true);
  });
});

// The scout is in the boss's mouth from the canyon to the end of her fight: these read the runs as they are dealt.
describe("the rows a run deals", () => {
  const runs = sampleRuns(fromBible(story), 1000);

  function shownBetween(from: string, to: string, test: (s: Scene) => boolean): readonly string[] {
    const n = new Map<string, number>();
    for (const run of runs) {
      const keys = run.scenes.map((s) => s.key);
      const [a, b] = [keys.indexOf(from), keys.indexOf(to)];
      expect(a >= 0 && b > a, `run ${run.seed} shows ${from} before ${to}`).toBe(true);
      for (const s of run.scenes.slice(a + 1, b)) if (test(s)) n.set(s.key, (n.get(s.key) ?? 0) + 1);
    }
    return [...n].map(([k, c]) => `${k} in ${c} of ${runs.length} runs`);
  }

  it("has the scout speak in no scene shown while the boss has him", () => {
    expect(shownBetween("a2-late", "a2-boss", (s) => linesOf(s).some((l) => l.by === "scout"))).toEqual([]);
  });

  it("deals no pool piece between an act's last dens and its boss", () => {
    for (const act of [1, 2, 3]) expect(shownBetween(`a${act}-late`, `a${act}-boss`, () => true), `act ${act}`).toEqual([]);
  });
});

// L75: nothing counts down. No line and no way promises a clock.
describe("no clock (L75)", () => {
  it("has no line, deed or way that counts turns or races a timer", () => {
    const texts = [
      ...story.scenes.flatMap((s) => [...linesOf(s).map((l) => l.text), ...(s.optional === undefined ? [] : [s.optional.name])]),
      ...Object.values(choices).flatMap((ws) => ws.flatMap((w) => [w.label, w.costs, w.gives])),
    ];
    expect(texts.filter((t) => /\b(turns? left|in \d+ turns?|before it (reaches|lands)|hurry|countdown|timer)\b/i.test(t))).toEqual([]);
  });
});

// 5.2: no sunlight reaches below the Blue. T2 r1 referee, finding 5: Carmine said "by morning" on the bottom.
describe("the world", () => {
  it("has no line below the Blue that speaks of the sun or the morning", () => {
    const below = story.scenes.filter((s) => s.act > 1).flatMap((s) => linesOf(s).map((l) => `${s.key}: ${l.text}`));
    expect(below.filter((t) => /\b(sun|sunlight|sunrise|sunset|daylight|dawn|morning|tomorrow)\b/i.test(t))).toEqual([]);
  });
});
