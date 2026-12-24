// The pool's contract (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the skeleton against the
// decided pool and the plan, the registry whole, the split with no shared path, and the pack against the skeleton. The
// tests that read the pack fail by design until the parts have written it; each says what is left. The contract's
// file: no part writes it.

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import type { CardDef } from "../../../../packages/core/src/index.ts";
import { WAITING, plan } from "../../bible/plan.ts";
import { PREFIX, kindId } from "../../mechanics/cage/cards.ts";
import { FAMILY_PART, PARTS as PART_NAMES } from "../../mechanics/cage/ops/family.ts";
import { families, familyOf, poolMarkNames } from "../../mechanics/cage/ops/index.ts";
import type { CageCardEv } from "../../mechanics/types.ts";
import { CARD_GROUPS, DARE_CARD_EVS, FAMILY_IDS, POOL_CARD_EVS, POOL_WORDS, ROUTES, ROUTE_ROLES, TROPHY_KEYS } from "../../mechanics/types.ts";
import { applyCardEv } from "../../mechanics/cage/rules.ts";
import { fakeRoom } from "../helpers/fake-room.ts";
import { game } from "../../content/index.ts";
import { CARDS, CONTRACT_PATHS, INTEGRATOR_PATHS, MARKS, PARTS, SPIKES, STARTER, TROPHIES, WAITING_CARDS, WAITING_TROPHIES } from "../../content/pool/skeleton.ts";
import { cardFaults, marksUnapplied, packCard, relicsMissing, spikeFaults } from "./kit.ts";

const cardKeys = Object.keys(CARDS) as (keyof typeof CARDS)[];
const trophyKeys = Object.keys(TROPHIES) as (keyof typeof TROPHIES)[];
const count = <T>(xs: readonly T[], f: (x: T) => boolean): number => xs.filter(f).length;

describe("the skeleton: the decided pool as typed entries (A3 r1 synthesis 5 to 7, the fixer's amendments)", () => {
  it("holds the starter's 4 kinds, 129 reward cards (48 common, 51 uncommon, 30 rare), the Shop's own 4 (2 uncommon, 2 rare), 58 trophies and 10 statuses and marks, as the plan counts them", () => {
    const own = (k: (typeof cardKeys)[number]): boolean => (CARDS[k] as { readonly fenceOnly?: true }).fenceOnly === true;
    const reward = cardKeys.filter((k) => CARDS[k].rarity !== "starter" && !own(k));
    const nan = cardKeys.filter(own);
    expect([cardKeys.length - reward.length - nan.length, reward.length, nan.length]).toEqual([4, 129, 4]);
    expect(["common", "uncommon", "rare"].map((r) => count(reward, (k) => CARDS[k].rarity === r))).toEqual([48, 51, 30]);
    // A5 (2026-12-19, LN538): the Shop's own shelf.
    expect(["common", "uncommon", "rare"].map((r) => count(nan, (k) => CARDS[k].rarity === r))).toEqual([0, 2, 2]);
    // A3 r2 referee (G2): Everything Must Go, a rare.
    expect(["common", "uncommon", "rare", "boss", "fence"].map((r) => count(trophyKeys, (k) => TROPHIES[k].rarity === r))).toEqual([17, 19, 12, 10, 0]);
    expect([plan.counts["cards"], plan.counts["relics"]]).toEqual([cardKeys.length, trophyKeys.length]);
    const marks = Object.values(MARKS);
    expect([plan.counts["statuses"], plan.counts["marks"]]).toEqual([count(marks, (m) => m.kind === "status"), count(marks, (m) => m.kind === "mark")]);
    expect(plan.counts["scalers"]).toBe(count(cardKeys, (k) => CARDS[k].reads !== null));
  });

  // 2026-12-24: easy cards of its own for each way, whatever leaves the pool. The dares' fourth is Nothing Up My Sleeve: 4 once
  // it is offered (content/index.ts `WAITING`).
  it("offers each way at least three commons, and four where it has four", () => {
    const offered = cardKeys.filter((k) => game.content.cards[kindId(k)]!.rarity === "common" && !game.content.notOffered!.includes(kindId(k)));
    const floor = { show: 4, marks: 4, volume: 4, dread: 4, crowd: 4, build: 4, giveaway: 3, dare: 3 };
    expect(Object.entries(floor).filter(([way, least]) => count(offered, (k) => CARDS[k].group === way) < least)).toEqual([]);
  });

  it("waits for its asks as the plan does: three cards and four trophies, none in the skeleton's tables", () => {
    expect(Object.keys(WAITING_CARDS).sort()).toEqual(Object.keys(WAITING.cards).sort());
    expect(Object.keys(WAITING_TROPHIES).sort()).toEqual(Object.keys(WAITING.trophies).sort());
    for (const k of [...Object.keys(WAITING_CARDS), ...Object.keys(WAITING_TROPHIES)]) expect([k, k in CARDS || k in TROPHIES]).toEqual([k, false]);
  });

  it("names its trophies by the keys the modules read, and its starter by its cards", () => {
    expect([...trophyKeys].sort()).toEqual([...TROPHY_KEYS].sort());
    expect(STARTER.every((k) => CARDS[k].rarity === "starter")).toBe(true);
  });

  it("no id carries the game's title or hook (LN12)", () => {
    const words = ["everybody", "back_in", "beast", "youtube", "mrbeast"];
    const bad = [...cardKeys, ...trophyKeys, ...Object.keys(MARKS)].filter((k) => words.some((w) => k.includes(w)));
    expect(bad).toEqual([]);
  });

  it("every card has a rarity and an archetype tag; a route card names its route and its role, and only a route card does", () => {
    for (const k of cardKeys) {
      const c: { readonly group: string; readonly route?: string; readonly role?: string; readonly rarity: string } = CARDS[k];
      expect([k, CARD_GROUPS.includes(c.group as never), ["starter", "common", "uncommon", "rare"].includes(c.rarity)]).toEqual([k, true, true]);
      const route = (ROUTES as readonly string[]).includes(c.group);
      expect([k, route ? c.route === c.group && ROUTE_ROLES.includes(c.role as never) : c.route === undefined && c.role === undefined]).toEqual([k, true]);
    }
  });

  it("every id resolves: each spike's cards and trophies, each card's words, each mark's words", () => {
    for (const [r, sp] of Object.entries(SPIKES)) {
      expect([r, (ROUTES as readonly string[]).includes(r)]).toEqual([r, true]);
      for (const k of [...sp.scalers, ...sp.partners]) expect([r, k, k in CARDS]).toEqual([r, k, true]);
      for (const k of sp.trophies) expect([r, k, k in TROPHIES]).toEqual([r, k, true]);
    }
    expect(Object.keys(SPIKES).sort()).toEqual([...ROUTES].sort());
    const core = ["block", "topdeck", "scry", "giveAway", ...DARE_CARD_EVS];
    for (const k of cardKeys) for (const w of [...CARDS[k].base, ...CARDS[k].better]) expect([k, w, core.includes(w) || familyOf(w) !== undefined || !POOL_CARD_EVS.includes(w as never)]).toEqual([k, w, true]);
    for (const [k, m] of Object.entries(MARKS)) for (const w of m.words) expect([k, w, cardKeys.some((c) => [...CARDS[c].base, ...CARDS[c].better].includes(w as never))]).toEqual([k, w, true]);
  });

  it("every status and mark has a card of the pool that puts it on, or a rule that does", () => {
    for (const [k, m] of Object.entries(MARKS)) {
      const by = cardKeys.filter((c) => [...CARDS[c].base, ...CARDS[c].better].some((w) => (m.words as readonly string[]).includes(w)));
      expect([k, m.byRule !== null || by.length > 0]).toEqual([k, true]);
    }
  });

  it("each route's spike: its scalers read its count, by the skeleton (L124, B5.24-routes)", () => {
    for (const [r, sp] of Object.entries(SPIKES)) for (const k of sp.scalers) expect([r, k, CARDS[k].reads]).toEqual([r, k, sp.count]);
  });
});

describe("the registry: every pool word has one family, the one its part builds", () => {
  it("each word of `POOL_WORDS` is its family's, and each family is its part's", () => {
    for (const f of FAMILY_IDS) for (const w of POOL_WORDS[f]) expect([w, familyOf(w)?.id, familyOf(w)?.part]).toEqual([w, f, FAMILY_PART[f]]);
    const all = families().flatMap((f) => f.words);
    expect(all.length).toBe(new Set(all).size);
    expect([...all].sort()).toEqual([...POOL_CARD_EVS].sort());
    for (const f of families()) expect([f.id, PART_NAMES.includes(f.part)]).toEqual([f.id, true]);
  });

  it("a hush holds against every lift: a card Quiet on Set! hushes lands quiet with Turn It Up down (P-volume's report, item 5)", () => {
    const r = fakeRoom([{ nerve: 90, push: 3 }]);
    const play = (uid: number, kind: string, words: readonly (readonly [CageCardEv, number])[], loud: number): void => {
      r.playing.card = { uid, kind, usedUp: false, aimed: false };
      for (const [ev, n] of words) applyCardEv(r.s, r.port, ev, n, null, r.ctx);
      applyCardEv(r.s, r.port, "loud", loud, null, r.ctx);
      r.playing.card = null;
    };
    play(1, "eleven", [["loudUp", 3]], 0);
    play(2, "quiet_set", [["hushNext", 1]], 0);
    const before = r.fright(1);
    play(3, "hello", [], 4);
    expect(r.fright(1) - before).toBe(0);
  });

  it("the families name each status and mark they put on a thing once, apart from the cage's own four (TT-0.4)", () => {
    const names = poolMarkNames();
    expect(names.length).toBe(new Set(names).size);
    expect(names.filter((n) => ["harder hits", "Jumpy", "Starstruck", "a prize"].includes(n))).toEqual([]);
  });
});

describe("the registry's load order: every module of the mechanics and the content loads as the first a reader imports", () => {
  // rules.ts loads the registry, the registry its families, and a family the registry again, value.ts or words.ts, and
  // those rules.ts: a module that reads one still loading, as its own file loads, fails only where a reader imports it
  // first. A3 r1 met both: the registry listed its families as it loaded, so every test entering at a family's file read
  // "Cannot read properties of undefined (reading 'words')"; and words.ts called rules.ts's `burstFright` as it loaded,
  // "burstFright is not a function", for every test entering at rules.ts. Each module is loaded on its own here, the first
  // import of a fresh graph.
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const modules = ["mechanics", "content"].flatMap((d) => readdirSync(join(root, d), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts")).map((f) => `${d}/${f}`)).sort();
  it.each(modules)("%s", async (p) => {
    vi.resetModules();
    const loaded = await import(/* @vite-ignore */ join(root, p)).then(
      () => "loaded",
      (e: unknown) => (e instanceof Error ? e.message : String(e)),
    );
    expect(loaded).toBe("loaded");
  });
});

describe("the split: parts that share no file", () => {
  const all = [...CONTRACT_PATHS, ...INTEGRATOR_PATHS, ...Object.values(PARTS).flatMap((p) => p.paths)];
  const under = (glob: string, path: string): boolean => glob.endsWith("/**") && path.startsWith(glob.slice(0, -2));
  it("no path is two parts', and no file lies under another part's folder", () => {
    expect(all.length).toBe(new Set(all).size);
    const clashes = all.flatMap((p) => all.filter((g) => g !== p && under(g, p)).map((g) => `${p} under ${g}`));
    expect(clashes).toEqual([]);
  });

  it("every part of the registry has its paths, and every family's file is its part's", () => {
    expect(Object.keys(PARTS).sort()).toEqual([...PART_NAMES].sort());
    for (const f of FAMILY_IDS) expect([f, PARTS[FAMILY_PART[f]].paths.includes(`yard/games/beast/mechanics/cage/ops/${f}.ts`)]).toEqual([f, true]);
    for (const k of cardKeys) expect([k, PARTS[CARDS[k].part].paths.includes(`yard/games/beast/mechanics/cage/pool/${CARDS[k].file}.ts`)]).toEqual([k, true]);
  });
});

describe("the pack against the skeleton (fails by design until the parts have written the pool)", () => {
  it("every card of the pack is a card of the skeleton, and no text is written on a card (L52)", () => {
    const cards = Object.values(game.content.cards) as CardDef[];
    const stray = cards.filter((d) => d.type !== "junk" && !(d.id.slice(PREFIX.length) in CARDS)).map((d) => d.id);
    expect(stray).toEqual([]);
    const written = cards.filter((d) => d.type !== "junk" && ["text", "says", "words"].some((f) => f in d)).map((d) => d.id);
    expect(written).toEqual([]);
  });

  it("every trophy of the pack is a trophy of the skeleton", () => {
    expect(Object.keys(game.content.relics).filter((id) => !(id.slice(PREFIX.length) in TROPHIES))).toEqual([]);
  });

  it("every card of the skeleton is written at its shape", () => {
    expect(PART_NAMES.flatMap(cardFaults)).toEqual([]);
    expect(cardKeys.filter((k) => packCard(k) === undefined)).toEqual([]);
  });

  it("every trophy of the skeleton has its relic", () => {
    expect(relicsMissing()).toEqual([]);
  });

  it("every status and mark has a card of the pack that puts it on", () => {
    expect(marksUnapplied()).toEqual([]);
  });

  it("each archetype has the spike the pool names", () => {
    expect(ROUTES.flatMap((r) => spikeFaults(r))).toEqual([]);
  });
});
