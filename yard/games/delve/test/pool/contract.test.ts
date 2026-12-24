// The tests every part of the pool must pass (A3 r1, the contract seat, 2026-12-12; A3.contract.md): every id resolves,
// every card has a rarity and an archetype tag, every status has a card that applies it, no card carries a text field,
// each archetype has the spike the pool names, and every written thing is its skeleton's (content/pool/skeleton.ts),
// in the split that shares no file. Written before the pool: the tests that read written things fail until the parts
// write them, and each failure names the part. The contract's; no part writes it.

import { describe, expect, it } from "vitest";
import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import { authoredText } from "../../../../packages/lint/src/text-from-data.ts";
import { plan } from "../../bible/plan.ts";
import { game } from "../../content/index.ts";
import { PARTS, POOL, KEEPSAKE_POOL, ROAD_POOL, RUN_POOL, STARTER_DECK, STATUS_POOL } from "../../content/pool/skeleton.ts";
import type { CardSkeleton, PoolKey } from "../../content/pool/skeleton.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { isStub } from "../../mechanics/course/ops/family.ts";
import { FAMILIES, FAMILY_OF, OPS, TODAY_OPS, isPoolOp } from "../../mechanics/course/ops/index.ts";
import { SCALES, courseScales } from "../../mechanics/course/scales.ts";
import type { CourseCardData, CourseOp, StatusWord } from "../../mechanics/types.ts";
import { DELVE_ARCHETYPES } from "../../mechanics/types.ts";

const CARDS = Object.entries(POOL) as [PoolKey, CardSkeleton][];
// ADDENDUM-12 part 2 (2026-12-19; LN538): the trader's own cards are no reward's; the plan counts them apart.
/** What a reward may show: a card another has replaced is offered nowhere (content/index.ts `notOffered`). */
const REWARDS = CARDS.filter(([k, c]) => c.rarity !== "starter" && c.fenceOnly !== true && game.content.notOffered?.includes(kindId(k as KindKey)) !== true);
const TRADER = CARDS.filter(([, c]) => c.fenceOnly === true);
const idOf = (key: string): string => `delve_${key}`;
const cardOf = (g: Game, key: string): CardDef | undefined => g.content.cards[idOf(key) as keyof Game["content"]["cards"]];

/** Every op a card's data holds, its `onBuild`, its `onFace` and a `then` list's among them. */
function opsOf(d: CourseCardData): CourseOp[] {
  const all: CourseOp[] = [];
  const walk = (ops: readonly CourseOp[]): void => {
    for (const op of ops) {
      all.push(op);
      if (op.op === "spendOre") walk(op.then);
    }
  };
  walk(d.ops);
  walk(d.onBuild ?? []);
  walk(d.onFace ?? []);
  return all;
}

/** A card's archetype tag as the pack holds it: its course data's `arch`, or the chassis's starter or neutral. */
const tagOf = (def: CardDef): string => (def.type === "junk" ? "junk" : (cardData(game, def.id)?.arch ?? (def.archetype === "starter" ? "starter" : "neutral")));

/** The parts, by name, each with the cards and keepsakes the skeleton gives it, unwritten. */
function missingByPart(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  // The integrator (2026-12-12; the referee's finding 16): a thing that waits on a harness ask is held out of the pack,
  // and the plan names it in `unfired` with the ask, so no player is offered what does nothing.
  const held = (key: string, waits: readonly string[] | undefined): boolean => waits !== undefined && waits.length > 0 && (plan.unfired?.[idOf(key)] ?? "").includes(waits[0]!);
  for (const [key, c] of CARDS) if (cardOf(game, key) === undefined && !held(key, c.waits)) (out[c.part] ??= []).push(key);
  for (const [key, k] of Object.entries(KEEPSAKE_POOL)) if (game.content.relics[idOf(key) as keyof Game["content"]["relics"]] === undefined && !held(key, (k as { readonly waits?: readonly string[] }).waits)) (out[k.part] ??= []).push(key);
  return out;
}

describe("the skeleton itself: the decided pool, whole and consistent", () => {
  // A3 r2 (bold R2): the Anvil, an uncommon, makes 101. A4 r2 (2026-12-18, LN452): a starter of Cracks at each rarity, 104.
  // A4 r3 (2026-12-19, LN465): Cracking Hammer, a common, 105. (LN467) Wedge Cairn, an uncommon bridge, 106.
  // 2026-12-22: three uncommons made common (Heaped Cairn, Hammer, Wedge Cairn) and six rares uncommon, now that a raise adds to every card.
  // Raise a Course, an uncommon made common, which the mason had one fewer of than any other road.
  // 2026-12-24: ten are offered no more (content/index.ts `LEFT`), six new ones come in, and each road keeps four commons at least.
  it("holds the plan's counts: 102 reward cards (46 common, 39 uncommon, 17 rare), the starter's six kinds, 54 keepsakes, 5 statuses, 6 archetypes", () => {
    const by = (r: string) => REWARDS.filter(([, c]) => c.rarity === r).length;
    expect([REWARDS.length, by("common"), by("uncommon"), by("rare")]).toEqual([plan.counts["cards"], 46, 39, 17]);
    expect(CARDS.length - REWARDS.length - TRADER.length - game.content.notOffered!.length).toBe(6);
    for (const road of DELVE_ARCHETYPES) expect(REWARDS.filter(([, c]) => c.arch === road && c.rarity === "common").length, road).toBeGreaterThanOrEqual(4);
    expect(TRADER.length).toBe(plan.counts["traderCards"]);
    expect(Object.keys(KEEPSAKE_POOL)).toHaveLength(plan.counts["relics"]!);
    expect(Object.keys(STATUS_POOL)).toHaveLength(plan.counts["statuses"]!);
    expect(Object.keys(ROAD_POOL).sort()).toEqual([...DELVE_ARCHETYPES].sort());
    expect([...(plan.archetypes ?? [])].sort()).toEqual([...DELVE_ARCHETYPES].sort());
  });

  it("every id it names resolves inside it: the starter deck, the seeds, the bench, the roads, each status's cards and keepsakes", () => {
    const known = new Set<string>([...Object.keys(POOL), ...Object.keys(KEEPSAKE_POOL)]);
    const named = [
      ...STARTER_DECK,
      ...RUN_POOL.seeds,
      ...Object.values(RUN_POOL.partners).flat(),
      ...RUN_POOL.bench,
      ...Object.values(ROAD_POOL).flatMap((r) => [r.scaler, ...r.partners]),
      ...Object.values(STATUS_POOL).flatMap((s) => [...s.appliedBy.cards, ...s.appliedBy.keepsakes, ...s.readBy]),
    ];
    for (const k of named) expect([k, known.has(k)]).toEqual([k, true]);
    for (const k of STARTER_DECK) expect([k, POOL[k].rarity]).toEqual([k, "starter"]);
  });

  it("no id carries the title or the hook (A3.contract.md; LN12): no king, below, house or night", () => {
    for (const key of [...Object.keys(POOL), ...Object.keys(KEEPSAKE_POOL), ...Object.keys(STATUS_POOL)]) expect([key, /king|below|house|night/i.test(key)]).toEqual([key, false]);
  });

  it("every card's shape is ops the course knows, and a card's may-drop ops are in its shape", () => {
    const known = new Set<string>([...Object.keys(OPS), ...TODAY_OPS]);
    for (const [key, c] of CARDS) {
      for (const op of c.shape) expect([key, op, known.has(op)]).toEqual([key, op, true]);
      for (const op of c.may ?? []) expect([key, op, (c.shape as readonly string[]).includes(op)]).toEqual([key, op, true]);
    }
  });

  it("the split shares no file: no path is two parts', and every card's, keepsake's and op's part is one of them", () => {
    const owner = new Map<string, string>();
    const root = (p: string): string => p.replace(/\/\*\*$/, "/").replace(/\*\.tsx$/, "");
    for (const [part, s] of Object.entries(PARTS))
      for (const p of s.paths) {
        expect([p, owner.get(p)]).toEqual([p, undefined]);
        owner.set(p, part);
      }
    const all = [...owner.keys()];
    // A folder (`/**`) or a pattern (`*.tsx`) holds no other part's path.
    for (const a of all)
      if (a.endsWith("/**") || a.includes("*."))
        for (const b of all) if (a !== b && owner.get(a) !== owner.get(b) && b.startsWith(root(a)) && !(a.endsWith("*.tsx") && b.slice(root(a).length).includes("/"))) throw new Error(`${a} (${owner.get(a)}) holds ${b} (${owner.get(b)})`);
    for (const [key, c] of CARDS) expect([key, c.part in PARTS]).toEqual([key, true]);
    for (const [key, k] of Object.entries(KEEPSAKE_POOL)) expect([key, k.part in PARTS]).toEqual([key, true]);
    for (const [name, family] of Object.entries(FAMILIES))
      for (const [op, h] of Object.entries(family)) {
        const file = `yard/games/delve/mechanics/course/ops/${name}.ts`;
        expect([op, owner.get(file)]).toEqual([op, h.part]);
      }
  });

  it("every pool op has one family and its handler (its client line: client/test/pool-lines.test.tsx)", () => {
    const counted = Object.values(FAMILIES).reduce((n, f) => n + Object.keys(f).length, 0);
    expect(counted).toBe(Object.keys(OPS).length);
    for (const op of Object.keys(OPS)) expect([op, FAMILY_OF[op as keyof typeof FAMILY_OF] !== undefined]).toEqual([op, true]);
  });
});

describe("every id resolves: each skeleton has its written thing in the pack, and the pack holds nothing else", () => {
  it("every card, keepsake and status of the skeleton is written (the parts that have one left are named)", () => {
    expect(missingByPart()).toEqual({});
    for (const s of Object.values(STATUS_POOL)) expect([s.id, game.statuses?.some((d) => d.id === s.id)]).toEqual([s.id, true]);
  });

  it("every card and keepsake in the pack is one of the skeleton's, and the starter deck is the skeleton's", () => {
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      expect([def.id, def.id.startsWith("delve_") && def.id.slice(6) in POOL]).toEqual([def.id, true]);
    }
    for (const id of Object.keys(game.content.relics)) expect([id, id.startsWith("delve_") && id.slice(6) in KEEPSAKE_POOL]).toEqual([id, true]);
    expect(game.content.starterDeck).toEqual(STARTER_DECK.map(idOf));
  });
});

describe("every card has a rarity and an archetype tag, and every written card is its skeleton's", () => {
  it("every card in the pack has a rarity and an archetype tag", () => {
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      expect([def.id, typeof def.rarity, tagOf(def)]).toEqual([def.id, "string", expect.stringMatching(/^(cairn|edge|mason|lamplight|lode|quarry|starter|neutral)$/)]);
    }
  });

  it("each written card has its skeleton's name, width, kind, type, rarity, tag, standing, and its ops in its shape's order", () => {
    /** Each written card that differs from its skeleton: its key, its part, and each field as written and as decided. */
    const off: { readonly key: string; readonly part: string; readonly fields: Record<string, { readonly got: unknown; readonly want: unknown }> }[] = [];
    for (const [key, s] of CARDS) {
      const def = cardOf(game, key);
      if (def === undefined || def.type === "junk") continue;
      const d = cardData(game, def.id)!;
      const want = {
        name: s.name,
        width: s.width,
        kind: s.kind,
        type: s.type,
        rarity: s.rarity,
        tag: s.arch,
        feeds: s.feeds ?? null,
        beside: s.beside === "may" ? (d.beside === true) : (s.beside ?? false),
        usedUp: s.usedUp ?? false,
        digs: s.digs ?? false,
        wall: s.wall ?? false,
        spike: s.spike ?? null,
        fields: [...(s.fields ?? [])].sort(),
        ops: s.shape.filter((op) => !(s.may ?? []).includes(op) || d.ops.some((o) => o.op === op)),
      };
      const cardFields = ["feedsAs", "onBuild", "deep", "onFace", "forgeStep", "edgesAs", "comesBack", "on", "takes", "unlaid", "firstHand"].filter((f) => (d as Record<string, unknown>)[f] !== undefined);
      const wallFields = ["fall", "bites", "turns", "guards", "byWall", "healthPer"].filter((f) => d.wall !== undefined && (d.wall as Record<string, unknown>)[f] !== undefined);
      const got = {
        name: def.name,
        width: def.base.cost,
        kind: d.kind,
        type: def.type,
        rarity: def.rarity,
        tag: tagOf(def),
        feeds: d.feeds ?? null,
        beside: d.beside === true,
        usedUp: d.usedUp === true,
        digs: d.digs !== undefined,
        wall: d.wall !== undefined,
        spike: d.spike === undefined ? null : d.spike.grows > 0 ? "grows" : "counts",
        fields: [...cardFields, ...wallFields].sort(),
        ops: d.ops.map((o) => o.op),
      };
      const fields = Object.fromEntries(
        (Object.keys(want) as (keyof typeof want)[]).filter((k) => JSON.stringify(got[k]) !== JSON.stringify(want[k])).map((k) => [k, { got: got[k], want: want[k] }]),
      );
      if (Object.keys(fields).length > 0) off.push({ key, part: s.part, fields });
    }
    expect(off).toEqual([]);
  });

  it("every op of every written card is built, with its words and its line: no card the pack deals holds a stub", () => {
    const t = game.rules.mechanics.defining;
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      const d = cardData(game, def.id);
      expect([def.id, d === null]).toEqual([def.id, false]);
      for (const op of opsOf(d!)) {
        if (!isPoolOp(op)) continue;
        expect([def.id, op.op, isStub(OPS[op.op])]).toEqual([def.id, op.op, false]);
      }
      // Its words render at every tier a run reaches (its line on the face: client/test/pool-lines.test.tsx).
      for (let tier = 0; tier <= 5; tier++) expect([def.id, tier, t.cardText?.(game, def, tier) ?? null]).not.toEqual([def.id, tier, null]);
    }
  });
});

describe("every status has a card that applies it", () => {
  /** The statuses a card's data puts on, by the word its ops name. */
  const applies = (d: CourseCardData): StatusWord[] => [
    ...opsOf(d).flatMap((op) => (op.op === "status" || op.op === "statusPer" || op.op === "statusOnHits" || op.op === "statusByNext" || op.op === "copyStatus" || op.op === "carryStatus" ? [op.status] : [])),
    ...(d.wall?.bites === undefined ? [] : [d.wall.bites.status]),
  ];

  it("each status the skeleton names is put on by a card of its own list, and only Ravenous by a rule alone (the caves' dark; no card applies it)", () => {
    for (const [word, s] of Object.entries(STATUS_POOL)) {
      if (s.appliedBy.cards.length === 0) expect([word, "rule" in s.appliedBy]).toEqual([word, true]);
    }
    expect(Object.entries(STATUS_POOL).filter(([, s]) => s.appliedBy.cards.length === 0).map(([w]) => w)).toEqual(["ravenous"]);
  });

  it("each status a card can apply has a written card in the pack that applies it", () => {
    const put = new Set<StatusWord>();
    for (const def of Object.values(game.content.cards)) {
      const d = def.type === "junk" ? null : cardData(game, def.id);
      if (d !== null) for (const w of applies(d)) put.add(w);
    }
    const unput = Object.entries(STATUS_POOL).filter(([word, s]) => s.appliedBy.cards.length > 0 && !put.has(word as StatusWord)).map(([word, s]) => ({ status: word, by: s.appliedBy.cards.map((k) => `${k} (${POOL[k].part})`) }));
    expect(unput).toEqual([]);
  });
});

describe("no card carries a text field (L52)", () => {
  it("no card or keepsake in the pack carries rules text written by hand: its words are rendered from its effects", () => {
    expect([...authoredText(game.content.cards, "cards"), ...authoredText(game.content.relics, "relics")]).toEqual([]);
  });
});

describe("each archetype has the spike the pool names (L124, B5.24-routes)", () => {
  it("each of the plan's archetypes has its scaler in the pack, tagged with it, growing with the count the player lays", () => {
    const off: { readonly archetype: string; readonly scaler: string; readonly part: string; readonly tag: string | null; readonly scales: readonly string[]; readonly wants: string }[] = [];
    for (const a of plan.archetypes ?? []) {
      const road = ROAD_POOL[a as keyof typeof ROAD_POOL];
      const def = cardOf(game, road.scaler);
      const tag = def === undefined ? null : tagOf(def);
      const scales = def === undefined ? [] : courseScales(game, def);
      if (tag !== a || !scales.includes(SCALES[road.count])) off.push({ archetype: a, scaler: road.scaler, part: POOL[road.scaler].part, tag, scales, wants: SCALES[road.count] });
    }
    expect(off).toEqual([]);
  });

  it("the first morning draws three of the six roads' scalers the pool names (B10, ask A3-seeds)", () => {
    expect(game.content.firstChoice?.cards).toEqual(RUN_POOL.seeds.map((k) => kindId(k as Parameters<typeof kindId>[0])));
    expect(game.content.firstChoice?.draw).toBe(RUN_POOL.seedsDraw);
    expect(RUN_POOL.seeds.map((k) => Object.values(ROAD_POOL).some((r) => r.scaler === k))).toEqual(RUN_POOL.seeds.map(() => true));
    const partners = Object.entries(RUN_POOL.partners).map(([k, ps]) => [`delve_${k}`, ps.map((p) => `delve_${p}`)]);
    // The content names two roads more, which only a deal's first morning lays out (content/seeds.ts `PARTNERS`).
    const { cards = [], partners: named = {} } = game.content.firstChoice ?? {};
    expect(Object.entries(named).filter(([k]) => cards.some((c) => c === k)).map(([k, ps]) => [k, ps.map((p) => p.card)])).toEqual(partners);
  });
});
