// Part P-keepsakes's tests (A3 r1): every keepsake the skeleton gives P-keepsakes written as its skeleton says, with words
// from data (T10) and, where its hook is core's, the passive that hook names. The contract seat wrote the first two
// failing (2026-12-12); P-keepsakes made them pass in content/keepsakes/ and mechanics/course/keepsakes.ts, holding the
// seven that wait on a reader the game lacks out of the pack, each with its ask, and added a test that plays each
// keepsake: through core's passives in a real fight, and at its point (`atPoint`), first alone and then through the
// course where the part that owns the point's file calls it.

import { describe, expect, it } from "vitest";
import type { CardId, CardUid, EncSim, EventBlock, GameEvent, GameState, LogEntry, RelicDef } from "../../../../packages/core/src/index.ts";
import { applyStatus, cloneState, createLog, drive, economyValue, encSim, finishEncounter, legalAction, relicId, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import { foldEvents, projectView } from "../../../../packages/core/src/view.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { KEEPSAKES, WAITING, WAITS } from "../../content/keepsakes/index.ts";
import { KEEPSAKE_POOL, STARTER_DECK } from "../../content/pool/skeleton.ts";
import { BLINDED, CRACKS, RISE, UNDERMINED } from "../../content/statuses.ts";
import type { CourseKeepsake, KeepsakeCtx } from "../../mechanics/course/keepsakes.ts";
import { CALLERS, KEEP, KEEPSAKE_WORDS, POINTS, atPoint, atWorkStart, keepsakeId, keptData, keptRow, openFace, withHeld } from "../../mechanics/course/keepsakes.ts";
import type { WorkCtx } from "../../mechanics/course/ops/family.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import type { CourseCardData, CourseState, NoiseState, WorkRules } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { NOISE_TUNING } from "../../mechanics/noise/tuning.ts";
import { courseOf, fakeFight, hitsBy, lay } from "../helpers/fake-port.ts";
import { work } from "../../mechanics/course/work.ts";
import { rulesWith } from "./kit.ts";

const relicOf = (key: string): RelicDef | undefined => game.content.relics[`delve_${key}` as keyof typeof game.content.relics];
const mine = Object.entries(KEEPSAKE_POOL).filter(([, k]) => k.part === "P-keepsakes");

/** A keepsake that is not as its skeleton says: its key and what is off. */
type Off = { readonly key: string; readonly [what: string]: unknown };

describe("P-keepsakes: the keepsakes", () => {
  it("every keepsake the skeleton gives P-keepsakes is written, at its rarity and name; one that waits on an ask is written and held out of the pack", () => {
    const waiting = new Map(WAITING.map((r) => [r.id as string, r]));
    const off = mine.flatMap(([key, k]): Off[] => {
      const r = WAITS[key as CourseKeepsake] === undefined ? relicOf(key) : waiting.get(keepsakeId(key as CourseKeepsake));
      return r === undefined ? [{ key, missing: true }] : r.name !== k.name || r.rarity !== k.rarity ? [{ key, name: r.name, rarity: r.rarity }] : [];
    });
    expect(off).toEqual([]);
  });

  it("a keepsake whose hook is core's carries that passive; one a module reads by id carries its words (says)", () => {
    const all = new Map([...KEEPSAKES, ...WAITING].map((r) => [r.id as string, r]));
    const off = mine.flatMap(([key, k]): Off[] => {
      const r = all.get(keepsakeId(key as CourseKeepsake));
      if (r === undefined) return [{ key, missing: true }];
      if (k.hook === "core:economy") return r.passives.statics.some((s) => s.mod === "economy") ? [] : [{ key, hook: k.hook }];
      if (k.hook.startsWith("core:")) {
        const on = k.hook.slice(5);
        return r.passives.triggers.some((t) => t.on === on) ? [] : [{ key, hook: k.hook }];
      }
      return typeof r.says === "string" && r.says.length > 0 ? [] : [{ key, says: r.says ?? null }];
    });
    expect(off).toEqual([]);
  });

  it("the seven held out wait on a reader the game lacks: the run's (asks A1-bread, A3-run-keepsakes) or Keld's bench, core's prize stop (A3-bench-keepsakes); none is in the pack", () => {
    expect(Object.fromEntries(WAITING.map((r) => [r.id, WAITS[r.id.replace(/^delve_/, "") as CourseKeepsake]]))).toEqual({
      delve_stick: "A1-bread",
      delve_luckystone: "A3-run-keepsakes",
      delve_ledger: "A3-run-keepsakes",
      delve_tongs: "A3-bench-keepsakes",
      delve_ration: "A3-run-keepsakes",
      delve_scale: "A3-run-keepsakes",
      delve_goodstone: "A3-bench-keepsakes",
    });
    for (const r of WAITING) expect([r.id, relicOf(r.id.replace(/^delve_/, ""))]).toEqual([r.id, undefined]);
    // The skeleton's own waits are among them.
    for (const [key, k] of mine) if ((k as { readonly waits?: readonly string[] }).waits !== undefined) expect([key, WAITS[key as CourseKeepsake]]).toEqual([key, (k as { readonly waits: readonly string[] }).waits[0]]);
  });

  it("the pack holds the noise's eight keepsakes beside these, in the skeleton's order", () => {
    const order = Object.keys(KEEPSAKE_POOL).map((k) => `delve_${k}`);
    const held = Object.keys(game.content.relics);
    expect(held).toEqual(order.filter((id) => held.includes(id)));
    expect(Object.entries(KEEPSAKE_POOL).filter(([, k]) => k.part === "P-noise").map(([key]) => relicOf(key)?.name)).toEqual(
      Object.values(KEEPSAKE_POOL).filter((k) => k.part === "P-noise").map((k) => k.name),
    );
  });

  it("T10: each keepsake's words are built from its numbers, the numbers it plays with", () => {
    for (const r of [...KEEPSAKES, ...WAITING]) {
      const key = r.id.replace(/^delve_/, "") as CourseKeepsake;
      if (KEEPSAKE_POOL[key].part !== "P-keepsakes") continue;
      expect([key, r.says]).toEqual([key, KEEPSAKE_WORDS[key]]);
    }
    // 2026-12-23: twenty words at most on a face.
    expect(KEEPSAKES.map((r) => [r.name, (r.says ?? "").split(/\s+/).length] as const).filter(([, n]) => n > 20)).toEqual([]);
    // A number said as a figure is the one the keepsake plays with.
    expect(KEEPSAKE_WORDS.vest).toContain(`${KEEP.vest.guard} Guard`);
    expect(KEEPSAKE_WORDS.wedgebag).toContain(`Cracks ${KEEP.wedgebag.cracks}`);
    expect(KEEPSAKE_WORDS.crock).toContain(`mend ${KEEP.crock.mend} health`);
    expect(KEEPSAKE_WORDS.coin).toContain(`${KEEP.coin.gold} gold`);
    expect(KEEPSAKE_WORDS.oresack).toContain(`${KEEP.oresack.ore} ore`);
  });

  // 2026-12-23: with a Bag of Wedges, a Cold Chisel and a Glass of Glowworms it ended 8 of 12 hard rooms of Act 1 on the first
  // turn, 2 without; each half alone, 2. The pair is as strong as it was, and its halves are met far apart.
  it("Tinker's Box is offered from Act 2; what puts a status on every foe is, in Act 1", () => {
    expect(relicOf("box")!.acts).toEqual([2, 3]);
    for (const k of ["wedgebag", "coldchisel", "glowglass"]) expect([k, relicOf(k)!.acts]).toEqual([k, undefined]);
  });

  it("every point says what its number is and where it is read", () => {
    for (const p of Object.keys(POINTS)) expect([p, CALLERS[p as keyof typeof CALLERS].length > 0]).toEqual([p, true]);
  });
});

// ---- a real fight of the pack -------------------------------------------------------------------------------------

const STARTER = STARTER_DECK.map((k) => ({ card: `delve_${k}` as CardId, upgraded: true, tier: 1 }));

/** A fight of the pack by its number, with these keepsakes held. */
function fightWith(n: number, keys: readonly CourseKeepsake[], opts: { readonly deck?: typeof STARTER; readonly seed?: number; readonly log?: boolean } = {}): GameState {
  return encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck: opts.deck ?? STARTER, relics: keys.map((k) => relicId(keepsakeId(k))), flags: [], hp: 70 }, opts.seed ?? 1, createLog(opts.log === true));
}

const esOf = (s: GameState, log = false): EncSim => encSim({ game, state: s, log: createLog(log) });

/** Ends the turn on a row (`uid@block` pairs; "" lays nothing): the state after, and the step's events. */
function endTurn(s: GameState, payload: string): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`endTurn:${payload} was refused`);
  const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
  return { state: r.state, events: flat(r.events as readonly EventBlock[] as unknown as readonly LogEntry[]) };
}

/** The course's events of a step by name. */
const courseEvents = (events: readonly GameEvent[], ev: string): number[] => events.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === ev ? [e.n] : []));

/** The first card of a kind in the hand. */
const inHand = (s: GameState, card: string): CardUid => esOf(s).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === card)!.uid;
const courseIn = (es: EncSim): CourseState => es.enc.mech![COURSE] as unknown as CourseState;
const stacks = (u: { readonly statuses: unknown }, id: string): number => (u.statuses as Readonly<Record<string, number>>)[id] ?? 0;

/** A copy of a fight with the keepsakes held set to `keys`, as the run would hold them from here on. */
function holding(s: GameState, keys: readonly CourseKeepsake[]): GameState {
  const c = cloneState(s);
  c.run.relics = keys.map((k) => relicId(keepsakeId(k)));
  return c;
}

/** Wins the fight now (every foe gone) and closes it, as the engine does; the state after. */
function win(s: GameState): GameState {
  const c = cloneState(s);
  const es = esOf(c);
  es.enc.enemies.splice(0);
  es.enc.outcome = "victory";
  finishEncounter(es);
  return c;
}

describe("P-keepsakes: the keepsakes core carries, played in a fight of the pack", () => {
  it("Sheepskin Vest: Guard 10 as the fight opens, kept on the first turn", () => {
    expect(esOf(fightWith(5, ["vest"])).enc.player.block - esOf(fightWith(5, [])).enc.player.block).toBe(KEEP.vest.guard);
  });

  it("Bag of Wedges, Cold Chisel, Glass of Glowworms: every foe starts with Cracks, Undermined and Blinded", () => {
    const es = esOf(fightWith(5, ["wedgebag", "coldchisel", "glowglass"]));
    expect(es.enc.enemies.length).toBeGreaterThan(1);
    for (const e of es.enc.enemies) expect([stacks(e, CRACKS), stacks(e, UNDERMINED), stacks(e, BLINDED)]).toEqual([KEEP.wedgebag.cracks, KEEP.coldchisel.undermined, KEEP.glowglass.blinded]);
  });

  it("Splitting Wedges, Every Colour of Stone, Frost Wedge: every foe comes in with Cracks of the keepsake's own", () => {
    const with_ = (k: CourseKeepsake) => esOf(fightWith(5, [k])).enc.enemies.map((e) => stacks(e, CRACKS));
    const foes = esOf(fightWith(5, [])).enc.enemies;
    expect([with_("splitting"), with_("colours")]).toEqual([KEEP.splitting.cracks, KEEP.colours.cracks].map((n) => foes.map(() => n)));
    // Frost Wedge's grow by half as the first turn starts.
    expect(with_("frostwedge")).toEqual(foes.map(() => KEEP.frostwedge.cracks + Math.floor((KEEP.frostwedge.cracks * KEEP.frostwedge.halves) / 2)));
  });

  it("Heavy Gloves: Wren starts each fight with Rise 2", () => {
    expect(stacks(esOf(fightWith(5, ["gloves"])).enc.player, RISE)).toBe(KEEP.gloves.rise);
  });

  it("Hobnail Boots: one card more in the first hand; Heavy Pack: two more each turn", () => {
    const hand = (keys: readonly CourseKeepsake[]): number => esOf(fightWith(5, keys)).enc.piles.hand.length;
    const bare = hand([]);
    expect([hand(["hobnails"]) - bare, hand(["heavypack"]) - bare]).toEqual([KEEP.hobnails.cards, KEEP.heavypack.cards]);
  });

  it("Sun-Stone: every foe starts the fight with Rise 1 more", () => {
    const rise = (keys: readonly CourseKeepsake[]) => esOf(fightWith(5, keys)).enc.enemies.map((e) => stacks(e, RISE));
    expect(rise(["sunstone"])).toEqual(rise([]).map((r) => r + KEEP.sunstone.rise));
  });

  it("Pack Saddle: a card reward shows one card more", () => {
    const s = fightWith(5, ["saddle"]);
    expect(economyValue(game, s.run, "offerSize") - game.content.economy.offerSize).toBe(KEEP.saddle.cards);
  });

  it("Every Colour of Stone: a foe that gains Cracks while Blinded, or Blinded while it holds Cracks, gains Undermined 1", () => {
    const s = fightWith(4, ["colours"]);
    const es = esOf(s);
    const foe = { unit: "enemy" as const, uid: es.enc.enemies[0]!.uid };
    const ctx = { source: { src: "card" as const, card: 1 as CardUid, attack: false }, target: null, subject: null, paired: false };
    // A status put on runs its triggers as the engine drives them (rule 79).
    const put = (status: string, n: number): number => {
      applyStatus(es, foe, status, n, ctx);
      drive(es);
      return stacks(es.enc.enemies[0]!, UNDERMINED);
    };
    const before = stacks(es.enc.enemies[0]!, UNDERMINED);
    expect([put(CRACKS, 3), put(BLINDED, 1), put(CRACKS, 1)]).toEqual([before, before + KEEP.colours.undermined, before + 2 * KEEP.colours.undermined]);
  });

  it("Bread Crock and Lucky Coin: a fight won mends 4 more and pays 10 gold more", () => {
    const hurt = (keys: readonly CourseKeepsake[]): GameState => {
      const s = cloneState(fightWith(4, keys));
      s.run.hp = 30;
      return s;
    };
    const bare = win(hurt([]));
    const kept = win(hurt(["crock", "coin"]));
    expect([kept.run.hp - bare.run.hp, kept.run.gold - bare.run.gold]).toEqual([KEEP.crock.mend, KEEP.coin.gold]);
  });

  it("Trophy Tooth: Wren gains Rise 1 for a foe her Work fells while others stand", () => {
    const s = cloneState(fightWith(5, ["tooth"], { deck: STARTER.filter((c) => c.card === "delve_pick") }));
    const es = esOf(s);
    expect(es.enc.enemies.length).toBeGreaterThan(1);
    es.enc.enemies[0]!.hp = 1;
    const l = legalAction(game, s, `endTurn:${es.enc.piles.hand[0]!.uid}@0`);
    expect(l).not.toBeNull();
    const r = step(game, s, l!.action, { events: false });
    expect(r.ok).toBe(true);
    if (r.ok) expect(stacks(esOf(r.state).enc.player, RISE)).toBe(KEEP.tooth.rise);
  });
});

// ---- each point, alone ------------------------------------------------------------------------------------------------

/** A point's context holding these keepsakes and nothing else of a fight. */
const held = (keys: readonly CourseKeepsake[], x: Partial<KeepsakeCtx> = {}): KeepsakeCtx => ({ held: keys.map(keepsakeId), c: null, n: 0, ...x });

const edge = { kind: "edge", ops: [] } as CourseCardData;
const moveCard = { kind: "move", ops: [] } as CourseCardData;
const cairn = { kind: "stands", feeds: "cairn", ops: [] } as unknown as CourseCardData;
const wall = { kind: "stands", feeds: "wall", ops: [] } as unknown as CourseCardData;

describe("P-keepsakes: each point as the keepsakes held change its number", () => {
  it("workStart: Plumb Line lifts block 1; Echo Stone a tier a mark; Tinker's Box a tier a status on the front foe; Night's Bargain every card; Heavy Hammer every edge", () => {
    const port = { marks: () => 2, statuses: () => 3, foes: () => [7], emit: () => undefined };
    expect([0, 1].map((block) => atPoint("workStart", held(["plumb"], { block, data: moveCard })))).toEqual([KEEP.plumb.tiers, 0]);
    expect(atPoint("workStart", held(["echostone"], { block: 2, data: moveCard, port }))).toBe(2 * KEEP.echostone.tiers);
    expect(atPoint("workStart", held(["box"], { block: 2, data: moveCard, port }))).toBe(3 * KEEP.box.tiers);
    expect(atPoint("workStart", held(["bargain"], { block: -1, data: moveCard, n: 1 }))).toBe(1 + KEEP.bargain.tiers);
    // 2026-12-22: an edge as the row counts it, a card drawn by Draw the Edge too.
    expect([true, false].map((edge) => atPoint("workStart", held(["heavyhammer"], { block: 3, data: moveCard, edge })))).toEqual([KEEP.heavyhammer.tiers, 0]);
    expect(atPoint("workStart", held([], { block: 0, data: edge, n: 2, port }))).toBe(2);
  });

  it("fires: Double Hook fires block 1 once more; temper: Bellows Chain fires an edge a Temper lifts once more and rings", () => {
    expect([0, 1].map((block) => atPoint("fires", held(["doublehook"], { block, n: 1 })))).toEqual([1 + KEEP.doublehook.fires, 1]);
    const rang: number[] = [];
    const port = { marks: () => 0, statuses: () => 0, foes: () => [], emit: (ev: string, n: number) => void (ev === "rang" && rang.push(n)) };
    expect(atPoint("temper", held(["bellows"], { block: 2, n: 1, port }))).toBe(1 + KEEP.bellows.fires);
    expect(rang).toEqual(Array.from({ length: KEEP.bellows.rings }, () => 1));
    expect(atPoint("temper", held([], { block: 2, n: 1, port }))).toBe(1);
  });

  // A4 r2 (2026-12-18; LN449, LN456): Keld's Stamp no longer marks the Picks "worked", a mark no screen showed; they fire
  // a tier higher, which the forecast shows (the Work adds it as it adds Heavy Hammer's).
  it("dig and digs: Pick Strap shakes ore loose by a dig; Keld's Stamp lifts the Picks a tier and stops their dig", () => {
    expect([3, 0].map((n) => atPoint("dig", held(["strap"], { n })))).toEqual([KEEP.strap.loose, 0]);
    expect(atPoint("dig", held([], { n: 3 }))).toBe(0);
    expect(["delve_pick", "delve_mattock"].map((card) => atPoint("digs", held(["stamp"], { card, n: 1 })))).toEqual([0, 1]);
    expect(["delve_pick", "delve_mattock"].map((card) => atPoint("workStart", held(["stamp"], { card, block: 1, data: edge })))).toEqual([KEEP.stamp.tiers, 0]);
    expect(KEEP.stamp.tiers).toBeGreaterThan(0);
  });

  it("seam, forge, past: Bottomless Sack doubles the seam; Heavy Hammer prices half again and Keld's File an edge 1 less; Keld's Old Apron raises past the metal at twice the price", () => {
    expect(atPoint("seam", held(["bottomless"], { n: 6 }))).toBe(6 * KEEP.bottomless.times);
    const price = (keys: readonly CourseKeepsake[], card: string, n: number) => atPoint("forge", { ...held(keys, { card, n }), game });
    expect(price(["heavyhammer"], "delve_brace", 4)).toBe(6);
    expect(price(["file"], "delve_pick", 4)).toBe(4 - KEEP.file.less);
    expect(price(["file"], "delve_brace", 4)).toBe(4);
    expect(price(["file", "heavyhammer"], "delve_pick", 3)).toBe(Math.ceil((3 * 3) / 2) - KEEP.file.less);
    expect(price(["file"], "delve_pick", 1)).toBe(1);
    expect([atPoint("past", held(["oldapron"])), atPoint("past", held([]))]).toEqual([KEEP.oldapron.times, 0]);
  });

  it("snap, stay, foeHit, foeSize: Leather Apron takes 3 off a snap and off a hit that reaches past walls; Salt Pouch has one card stay; Hard Hat meets the dark with Guard, and takes 3 off each hit from it and 1 off any other; Pocket Mirror 3 off a hit of the first turn", () => {
    expect([7, 1].map((n) => atPoint("snap", held(["apron"], { n })))).toEqual([7 - KEEP.apron.less, 0]);
    expect([atPoint("stay", held(["saltpouch"])), atPoint("stay", held([]))]).toEqual([KEEP.saltpouch.cards, 0]);
    expect((["fell", "salt", "hall"] as const).map((place) => atPoint("foeHit", held(["hardhat"], { c: courseOf(place), n: 1 })))).toEqual([0, 0, 0]);
    const size = (keys: readonly CourseKeepsake[], unlit: boolean, past: boolean) => atPoint("foeSize", held(keys, { n: 10, unlit, past }));
    expect([size([], true, true), size(["hardhat"], true, false), size(["hardhat"], false, true), size(["apron"], true, false), size(["apron"], false, true)]).toEqual([10, 10 - KEEP.hardhat.less, 10 - KEEP.hardhat.every, 10, 10 - KEEP.apron.less]);
    const mirror = esOf(fightWith(4, ["pocketmirror"]));
    const first = atPoint("foeSize", { es: mirror, c: null, n: 10 });
    mirror.enc.turn = KEEP.pocketmirror.turns + 1;
    expect([first, atPoint("foeSize", { es: mirror, c: null, n: 10 })]).toEqual([10 - KEEP.pocketmirror.less, 10]);
    expect(atPoint("foeHit", held([], { c: courseOf("fell"), n: 1 }))).toBe(1);
  });

  it("face, foldFrom: Mossy Cairn leaves the face open under a Cairn; Mason's Plumb counts the Fold from the first wall", () => {
    expect([cairn, wall].map((data) => atPoint("face", held(["mossy"], { data, n: 1 })))).toEqual([0, 1]);
    expect([atPoint("foldFrom", held(["masonplumb"], { n: 2 })), atPoint("foldFrom", held([], { n: 2 }))]).toEqual([KEEP.masonplumb.from, 2]);
  });

  it("atWorkStart: a Work's blocks take the keepsakes' tiers and fires into its scratch, read off the rules' keepsakes (withHeld)", () => {
    const slot = (data: CourseCardData, laid = true) => ({ uid: 1, card: "x", tier: 1, width: 1, data, laid, built: null });
    const port = { marks: () => 0, statuses: () => 0, foes: () => [], emit: () => undefined };
    const ctx = (r: WorkRules, slots: unknown[], row: unknown[] = []) => ({ c: courseOf("fell"), r, w: { gain: slots.map(() => 0), extra: slots.map(() => 0) }, slots, row, port, edges: slots.map((s) => ((s as { readonly data: CourseCardData } | null)?.data.kind === "edge" ? 1 : 0)) }) as unknown as WorkCtx;
    const x = ctx(withHeld(rulesWith("fell", []), [keepsakeId("plumb"), keepsakeId("doublehook"), keepsakeId("heavyhammer")]), [slot(moveCard), null, slot(edge)]);
    atWorkStart(x);
    expect({ gain: x.w.gain, extra: x.w.extra }).toEqual({ gain: [KEEP.plumb.tiers, 0, KEEP.heavyhammer.tiers], extra: [KEEP.doublehook.fires, 0, 0] });
    const none = ctx(rulesWith("fell", []), [slot(edge)]);
    atWorkStart(none);
    expect({ gain: none.w.gain, extra: none.w.extra }).toEqual({ gain: [0], extra: [0] });
  });

  it("atWorkStart: under Bellows Chain an edge to the right of a Temper that lifts it fires once more, and rings; so does the row's first edge, with no ring, and no other", () => {
    const temper = { kind: "spike", ops: [{ op: "edgeTier", count: "edges" }], spike: { grows: 0, ring: "ring" } } as unknown as CourseCardData;
    // Bluesilver Picks, which Temper counts under the unit fixture's bar ("raised") as under the shipped one.
    const bluePick = (uid: number, at: number) => ({ uid, at, card: "delve_pick", width: 1, tier: 2, data: { kind: "edge", ops: [], digs: 1 } as unknown as CourseCardData });
    const rang: number[] = [];
    const port = { marks: () => 0, statuses: () => 0, foes: () => [], emit: (ev: string) => void (ev === "rang" && rang.push(1)) };
    const left = bluePick(1, 0);
    const right = bluePick(3, 2);
    const slots = [{ ...left, laid: true, built: null }, { uid: 2, card: "temper", tier: 1, width: 1, data: temper, laid: true, built: null }, { ...right, laid: true, built: null }];
    const r = withHeld(rulesWith("fell", []), [keepsakeId("bellows")]);
    const x = { c: courseOf("fell"), r, w: { gain: [0, 0, 0], extra: [0, 0, 0] }, slots, row: [left, right], port, edges: [1, 0, 1] } as unknown as WorkCtx;
    atWorkStart(x);
    expect(x.w.extra).toEqual([KEEP.bellows.fires, 0, KEEP.bellows.fires]);
    expect(rang).toEqual(Array.from({ length: KEEP.bellows.rings }, () => 1));
    // With no Temper, the first alone.
    const plain = { ...x, w: { gain: [0, 0, 0], extra: [0, 0, 0] }, slots: [slots[0], null, slots[2]] } as unknown as WorkCtx;
    atWorkStart(plain);
    expect(plain.w.extra).toEqual([KEEP.bellows.fires, 0, 0]);
  });

  it("atWorkStart: under Mason's Plumb a card beside a wall fires a tier higher, on either side of it, and none beside a flat one", () => {
    const slot = (data: CourseCardData, width = 1, flat = false) => ({ uid: 1, card: "x", tier: 1, width, data, laid: false, built: { flat } });
    const gain = (slots: unknown[]): number[] => {
      const x = { c: courseOf("fell"), r: withHeld(rulesWith("fell", []), [keepsakeId("masonplumb")]), w: { gain: slots.map(() => 0), extra: slots.map(() => 0) }, slots, row: [], port: { marks: () => 0, statuses: () => 0, foes: () => [], emit: () => undefined }, edges: slots.map(() => 0) } as unknown as WorkCtx;
      atWorkStart(x);
      return [...x.w.gain];
    };
    const up = KEEP.masonplumb.tiers;
    expect(gain([slot(moveCard, 2), null, slot(wall), slot(moveCard), slot(moveCard)])).toEqual([up, 0, 0, up, 0]);
    expect(gain([slot(moveCard), slot(wall, 1, true), null, null, null])).toEqual([0, 0, 0, 0, 0]);
  });

  it("withHeld: under Mason's Plumb a Fold's data counts from the first wall (point foldFrom); openFace: under Mossy Cairn a Cairn on the last block leaves the face open", () => {
    const fold = { kind: "spike", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }] } as unknown as CourseCardData;
    const base = rulesWith("fell", [{ card: "pool_fold", data: fold }]);
    const from = (r: WorkRules): unknown => (r.data("pool_fold").ops[0] as { readonly from: number }).from;
    expect([from(base), from(withHeld(base, [keepsakeId("masonplumb")])), from(withHeld(base, []))]).toEqual([2, KEEP.masonplumb.from, 2]);
    const c = courseOf("fell");
    c.built = [{ uid: 1, card: "delve_cairn", tier: 1, at: c.len - 1, width: 1, health: 0, flat: false, n: 0 }];
    const r = rulesWith("fell", []);
    expect([openFace(c, r), openFace(c, withHeld(r, [keepsakeId("mossy")]))]).toEqual([null, c.len - 1]);
    c.built = [];
    expect(openFace(c, r)).toBe(c.len - 1);
  });

  it("keptData, keptRow: under Keld's Stamp a Pick digs no more, with no mark on its data; a Mattock is as it was", () => {
    const pick = { kind: "edge", ops: [{ op: "hit", who: "front", size: { m: 1, plus: 0 } }], digs: 1 } as unknown as CourseCardData;
    const stamp = [keepsakeId("stamp")];
    expect(keptData(stamp, pick, "delve_pick")).toEqual({ kind: "edge", ops: pick.ops });
    expect(keptData(stamp, pick, "delve_mattock")).toBe(pick);
    expect(keptData([], pick, "delve_pick")).toBe(pick);
    const row = [{ uid: 1, at: 0, card: "delve_pick", width: 1, tier: 1, data: pick }];
    expect(keptRow(stamp, row).map((l) => [l.data.kind, l.data.digs])).toEqual([["edge", undefined]]);
  });

  it("the points a keepsake no longer reads give their number back: the first hand, the draw, the bench, a status, a count", () => {
    const all = Object.keys(KEEP) as CourseKeepsake[];
    for (const p of ["firstHand", "draw", "bench", "status", "count"] as const) expect([p, atPoint(p, held(all, { n: 5 }))]).toEqual([p, 5]);
  });
});

// ---- the points that act on a fight ------------------------------------------------------------------------------------

describe("P-keepsakes: the points that act on a fight of the pack", () => {
  it("fightStart: Stone Annex lengthens the course; the Mallet sets a Cairn on block 1, the Crook a Drystone Wall on the next, Ever-Lit Stone a Lampstone beside the course, each a card for the fight; Sun-Stone lights it", () => {
    const s = holding(fightWith(4, []), ["annex", "mallet", "crook", "everlit", "sunstone"]);
    const es = esOf(s);
    const c = courseIn(es);
    c.built = [];
    (c as { litAlways: boolean }).litAlways = false;
    const deck = Object.keys(es.run.deck).length;
    expect(atPoint("fightStart", { es, c, n: 5 })).toBe(5 + KEEP.annex.blocks);
    expect(c.built.map((b) => [b.card, b.at, b.width])).toEqual([
      ["delve_lamp", -1, 0],
      ["delve_cairn", 0, 1],
      ["delve_wall", 1, 1],
    ]);
    const wallData = (game.content.cards["delve_wall" as CardId] as { readonly mech?: { readonly course?: { readonly wall?: { readonly health: { m: number; plus: number } } } } }).mech!.course!.wall!;
    expect(c.built[2]!.health).toBe(sizeAt(COURSE_TUNING, wallData.health, 1));
    expect(c.litAlways).toBe(true);
    // Each is a card for the fight, waiting in the exhausted pile while it stands, and leaves the deck as the fight ends.
    expect(Object.keys(es.run.deck).length).toBe(deck + 3);
    for (const b of c.built) expect([b.card, es.run.deck[b.uid as CardUid]?.lifetime, es.enc.piles.exhausted.includes(b.uid as CardUid)]).toEqual([b.card, "encounter", true]);
    expect(Object.keys(win(s).run.deck).length).toBe(deck);
  });

  it("turnStart: Splitting Wedges takes every foe's Cracks off its health as Wren's turn starts", () => {
    const s = holding(fightWith(5, ["wedgebag"]), ["wedgebag", "splitting"]);
    const es = esOf(s);
    const hp = es.enc.enemies.map((e) => e.hp);
    const lost = atPoint("turnStart", { es, c: courseIn(es), n: 0 });
    expect(es.enc.enemies.map((e) => e.hp)).toEqual(hp.map((h) => h - KEEP.wedgebag.cracks * KEEP.splitting.ticks));
    expect(lost).toBe(hp.length * KEEP.wedgebag.cracks);
    expect(atPoint("turnStart", { es: esOf(holding(s, ["wedgebag"])), c: null, n: 0 })).toBe(0);
  });

  it("close: Ore Sack pays 1 ore more, and 2 when nothing arrived; Heavy Pack adds a Rubble to the deck for the run", () => {
    const s = holding(fightWith(4, []), ["oresack", "heavypack"]);
    const es = esOf(s);
    const noise = es.enc.mech![NOISE] as unknown as NoiseState;
    noise.arrived = 0;
    const deck = Object.values(es.run.deck).filter((c) => c.card === "delve_rubble").length;
    expect(atPoint("close", { es, c: courseIn(es), n: 3 })).toBe(3 + KEEP.oresack.quiet);
    const rubble = Object.values(es.run.deck).filter((c) => c.card === "delve_rubble");
    expect(rubble.length).toBe(deck + KEEP.heavypack.rubble);
    expect(rubble.every((c) => c.lifetime === "run")).toBe(true);
    // A fight that something arrived in pays less.
    noise.arrived = 1;
    expect(atPoint("close", { es: esOf(holding(s, ["oresack"])), c: null, n: 3 })).toBe(3 + KEEP.oresack.ore);
    expect(KEEP.oresack.quiet).toBeGreaterThan(KEEP.oresack.ore);
  });

  // Regression (the integrator, 2026-12-12; the fire census's Tier 0, "events do not add up after endTurn"): Heavy
  // Pack's Rubble and the cards the keepsakes make for a fight joined the deck with no event, so a fight's events did
  // not fold to its next state.
  it("a fight won holding Heavy Pack says each Rubble it makes (core cardGained), so its events fold to its next state", () => {
    // The caves' Shell-Beast: one foe, no wave behind it.
    const s = holding(fightWith(9, []), ["heavypack"]);
    const es = esOf(s);
    es.enc.enemies[0]!.hp = 1;
    es.enc.enemies[0]!.block = 0;
    const won = step(game, s, legalAction(game, s, `endTurn:${inHand(s, "delve_pick")}@0`)!.action, { events: true });
    if (!won.ok) throw new Error("refused");
    expect(won.state.screen.screen).not.toBe("encounter");
    expect(JSON.stringify(foldEvents(projectView(s), won.events, statusTableOf(game)))).toBe(JSON.stringify(projectView(won.state)));
    const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
    expect(flat(won.events as unknown as readonly LogEntry[]).filter((e) => e.e === "cardGained").length).toBe(KEEP.heavypack.rubble);
  });

  // Regression (the integrator, 2026-12-12; P-noise's report, open 1): Rope and Bell's words promised ore for each foe
  // the noise woke, and no close paid it, since the noise writes none of the course's run state.
  it("close: Rope and Bell's ore for each arrival felled is paid by the course's close", () => {
    const s = holding(fightWith(4, []), ["ropebell" as CourseKeepsake]);
    const es = esOf(s);
    const noise = es.enc.mech![NOISE] as unknown as NoiseState & { came?: { uid: number; level: number }[] };
    noise.came = [{ uid: 999, level: 1 }];
    es.enc.enemies = [];
    expect(atPoint("close", { es, c: courseIn(es), n: 3 })).toBe(3 + NOISE_TUNING.ropeOre);
    expect(atPoint("close", { es: esOf(holding(s, [])), c: null, n: 3 })).toBe(3);
  });

  it("hit: Stonemason's Gloves add 1 to each of Wren's hits, and 1 for each Cairn standing", () => {
    const es = esOf(holding(fightWith(4, []), ["masongloves"]));
    const c = courseIn(es);
    c.built = [0, 1].map((at) => ({ uid: 900 + at, card: "delve_cairn", tier: 1, at, width: 1, health: 0, flat: false, n: 0 }));
    expect(atPoint("hit", { es, c, n: 5 })).toBe(5 + KEEP.masongloves.hits + 2 * KEEP.masongloves.rise);
    c.built[1]!.flat = true;
    expect(atPoint("hit", { es, c, n: 5 })).toBe(5 + KEEP.masongloves.hits + KEEP.masongloves.rise);
  });

  it("reveal: Pocket Mirror shows every foe's move on the fight's first turn, and not after", () => {
    const es = esOf(holding(fightWith(15, []), ["pocketmirror"]));
    expect(es.enc.turn).toBe(1);
    expect(atPoint("reveal", { es, c: courseIn(es), n: 0 })).toBe(1);
    es.enc.turn = 2;
    expect(atPoint("reveal", { es, c: courseIn(es), n: 0 })).toBe(0);
  });

  it("workEnd: Ever-Lit Stone and Double Hook ring every Work, the Mallet's Cairn while it stands, Stone Annex for a Work that built, Splitting Wedges for a Cracks card laid, Mason's Plumb once more a Fold", () => {
    const s = holding(fightWith(4, []), ["everlit", "doublehook", "mallet", "annex", "splitting", "masonplumb"]);
    const es = esOf(s);
    const c = courseIn(es);
    c.built = [];
    atPoint("fightStart", { es, c, n: c.len });
    const fold = { uid: 950, card: "delve_fold", tier: 1, at: 2, width: 1, health: 5, flat: false, n: 0 };
    const cairnLaid = { uid: 951, card: "delve_cairn", tier: 1, at: 3, width: 1, health: 0, flat: false, n: 0 };
    c.built.push(fold, cairnLaid);
    const data = (card: string) => (game.content.cards[card as CardId] as { readonly mech?: { readonly course?: CourseCardData } }).mech?.course ?? ({ kind: "move", ops: [] } as CourseCardData);
    const wedge = game.content.cards["delve_wedge" as CardId] === undefined ? ({ kind: "move", ops: [{ op: "status", who: "front", status: "cracks", stacks: { m: 1, plus: 0 } }] } as CourseCardData) : data("delve_wedge");
    const row = [
      { uid: 951, at: 3, card: "delve_cairn", width: 1, tier: 1, data: data("delve_cairn") },
      { uid: 952, at: 4, card: "delve_wedge", width: 1, tier: 1, data: wedge },
    ];
    expect(atPoint("workEnd", { es, c, n: 0, row })).toBe(KEEP.everlit.rings + KEEP.doublehook.rings + KEEP.mallet.rings + KEEP.annex.rings + KEEP.splitting.rings + KEEP.masonplumb.rings);
    // The Mallet's Cairn thrown down rings no more, nor does a Work that builds nothing and lays no Cracks card.
    c.built = c.built.filter((b) => !(b.card === "delve_cairn" && b.at === 0) && b !== fold);
    expect(atPoint("workEnd", { es, c, n: 0, row: [] })).toBe(KEEP.everlit.rings + KEEP.doublehook.rings);
  });
});

// ---- through the course, where the part that owns the point's file calls it --------------------------------------

describe("P-keepsakes: each point read through the course (the caller is the part CALLERS names)", () => {
  it("fightStart (course/index.ts init, P-rules): a fight opens with the Mallet's Cairn, the Crook's wall, Ever-Lit's lamp, the Annex's blocks and Sun-Stone's light", () => {
    const bare = courseIn(esOf(fightWith(4, [])));
    const c = courseIn(esOf(fightWith(4, ["mallet", "crook", "everlit", "annex", "sunstone"])));
    expect({ len: c.len - bare.len, built: c.built.map((b) => [b.card, b.at]), lit: c.litAlways }).toEqual({
      len: KEEP.annex.blocks,
      built: [
        ["delve_lamp", -1],
        ["delve_cairn", 0],
        ["delve_wall", 1],
      ],
      lit: true,
    });
  });

  it("seam (course/index.ts init, P-rules): Bottomless Sack's seam holds twice its ore", () => {
    const bare = courseIn(esOf(fightWith(4, [])));
    const c = courseIn(esOf(fightWith(4, ["bottomless"])));
    expect([c.seam.start, c.seam.ore]).toEqual([bare.seam.start * KEEP.bottomless.times, bare.seam.ore * KEEP.bottomless.times]);
  });

  it("reveal (course/index.ts intentHidden, P-rules): in the Old Country, Pocket Mirror shows every foe's move on the first turn", () => {
    const hidden = (keys: readonly CourseKeepsake[]) => {
      const es = esOf(fightWith(18, keys));
      return es.enc.enemies.map((e) => game.rules.mechanics.defining.intentHidden?.(es, es.enc.mech![COURSE]!, e.uid) ?? false);
    };
    // The front one's move is on the course, where she sees it; the two behind stand past her light.
    expect(hidden([])).toEqual([false, true, true]);
    expect(hidden(["pocketmirror"]).some((h) => h)).toBe(false);
  });
});

describe("P-keepsakes: the course's calls, played through a Work", () => {
  it("snap (port.ts, P-rules): with Leather Apron a wolf struck in the open snaps back for 3 less, half of its snap", () => {
    const snapped = (keys: readonly CourseKeepsake[]): number[] => {
      const s = fightWith(5, keys);
      return courseEvents(endTurn(s, `${inHand(s, "delve_pick")}@0`).events, "snapped");
    };
    const bare = snapped([]);
    expect(bare.length).toBeGreaterThan(0);
    expect(snapped(["apron"])).toEqual(bare.map((n) => n - KEEP.apron.less));
  });

  it("hit (port.ts, P-rules): with Stonemason's Gloves a Pick hits 1 harder, and 1 again beside the Mallet's Cairn", () => {
    const bearAfter = (keys: readonly CourseKeepsake[]): number => {
      const s = fightWith(4, keys);
      const after = endTurn(s, `${inHand(s, "delve_pick")}@1`).state;
      return esOf(after).enc.enemies[0]!.hp;
    };
    expect([[], ["mallet"] as const].map((k) => bearAfter(k) - bearAfter([...k, "masongloves"]))).toEqual([KEEP.masongloves.hits, KEEP.masongloves.hits + KEEP.masongloves.rise]);
  });

  it("turnStart (index.ts, P-rules): with Splitting Wedges every foe loses its Cracks as each of Wren's turns starts, the first and the next", () => {
    // By itself: the Cracks each foe comes in with fall off its health twice as each turn starts, once as the foes' own does.
    const s = fightWith(5, ["splitting"]), foes = esOf(s).enc.enemies, had = KEEP.splitting.cracks, bare = esOf(fightWith(5, [])).enc.enemies;
    expect(foes.map((e) => stacks(e, CRACKS))).toEqual(foes.map(() => had));
    expect(foes.map((e, i) => bare[i]!.hp - e.hp)).toEqual(foes.map(() => had * KEEP.splitting.ticks));
    const next = esOf(endTurn(s, "").state).enc.enemies, plain = esOf(endTurn(fightWith(5, []), "").state).enc.enemies;
    expect(next.map((e, i) => plain[i]!.hp - e.hp)).toEqual(next.map(() => had * (1 + 2 * KEEP.splitting.ticks)));
  });

  it("close (index.ts, P-rules): a fight won with nothing arrived pays Ore Sack's ore; Heavy Pack's Rubble joins the deck", () => {
    const ore = (s: GameState): number => Object.values(((s.run.mech?.[COURSE] ?? {}) as { readonly ore?: Readonly<Record<string, number>> }).ore ?? {}).reduce((a, n) => a + n, 0);
    const rubble = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.card === "delve_rubble").length;
    const bare = win(fightWith(4, []));
    const kept = win(fightWith(4, ["oresack", "heavypack"]));
    expect([ore(kept) - ore(bare), rubble(kept) - rubble(bare)]).toEqual([KEEP.oresack.quiet, KEEP.heavypack.rubble]);
  });

  it("foeHit (index.ts beforeBlock, P-rules): with Hard Hat the meadow's foes in the dark meet Wren's Guard", () => {
    // A seed on which a foe behind the front bites on the first turn, so the dark's hit is read.
    const seed = [1, 2, 3, 4, 5, 6, 7, 8].find((n) => esOf(fightWith(5, ["vest"], { seed: n })).enc.enemies.slice(1).some((e) => e.intent?.action !== "howl" && e.intent !== null))!;
    const hp = (keys: readonly CourseKeepsake[]): number => endTurn(fightWith(5, keys, { seed }), "").state.run.hp;
    expect(hp(["vest", "hardhat"])).toBeGreaterThan(hp(["vest"]));
  });

  it("workEnd (index.ts turnEnd, P-rules): Ever-Lit Stone rings at every Work, and the noise hears it", () => {
    const rang = (keys: readonly CourseKeepsake[]) => {
      const r = endTurn(fightWith(4, keys), "");
      return { rang: courseEvents(r.events, "rang").length, heard: (esOf(r.state).enc.mech?.[NOISE] as unknown as NoiseState | undefined)?.heard ?? 0 };
    };
    const bare = rang([]);
    const lit = rang(["everlit"]);
    expect(lit.rang - bare.rang).toBe(KEEP.everlit.rings);
    expect(lit.heard).toBeGreaterThan(bare.heard);
  });

  it("workStart (work.ts, P-roads; the rules carry the keepsakes held): with Plumb Line the Pick on block 1 fires a tier higher", () => {
    const bearAfter = (keys: readonly CourseKeepsake[]): number => {
      const s = fightWith(4, keys);
      return esOf(endTurn(s, `${inHand(s, "delve_pick")}@0`).state).enc.enemies[0]!.hp;
    };
    expect(bearAfter([])).toBeGreaterThan(bearAfter(["plumb"]));
  });

  it("digs (dig.ts, P-lode; the rules carry the keepsakes held): with Keld's Stamp a Pick on the face strikes and digs no ore", () => {
    const dug = (keys: readonly CourseKeepsake[]): number => {
      const s = fightWith(4, keys);
      const face = courseIn(esOf(s)).len - 1;
      return courseIn(esOf(endTurn(s, `${inHand(s, "delve_pick")}@${face}`).state)).dug;
    };
    expect(dug([])).toBeGreaterThan(0);
    expect(dug(["stamp"])).toBe(0);
  });

  // The keepsakes the Work reads: each waits on the Work's rules carrying the keepsakes held (course/index.ts turnEnd and
  // forecast.ts: withHeld, P-rules) and on its point's caller (CALLERS).
  const bearLost = (keys: readonly CourseKeepsake[], payload: (s: GameState) => string, set?: (es: EncSim) => void): number => {
    const s = cloneState(fightWith(4, keys));
    set?.(esOf(s));
    const before = esOf(s).enc.enemies[0]!.hp;
    return before - esOf(endTurn(s, payload(s)).state).enc.enemies[0]!.hp;
  };
  const pickAt0 = (s: GameState): string => `${inHand(s, "delve_pick")}@0`;

  it("fires (work.ts atWorkStart, P-roads): with Double Hook the card on block 1 fires twice", () => {
    expect(bearLost(["doublehook"], pickAt0)).toBe((1 + KEEP.doublehook.fires) * bearLost([], pickAt0));
  });

  it("workStart (work.ts atWorkStart, P-roads): Heavy Hammer lifts an edge a tier, Night's Bargain every card, Echo Stone a tier a mark, Tinker's Box a tier a status on the front foe", () => {
    const bare = bearLost([], pickAt0);
    expect(bearLost(["heavyhammer"], pickAt0)).toBeGreaterThan(bare);
    expect(bearLost(["bargain"], pickAt0)).toBeGreaterThan(bare);
    const marked = (es: EncSim): void => void ((es.enc.mech![NOISE] as unknown as NoiseState).marks = 2);
    expect(bearLost(["echostone"], pickAt0, marked)).toBeGreaterThan(bearLost([], pickAt0, marked));
    expect(bearLost(["coldchisel", "glowglass", "box"], pickAt0)).toBeGreaterThan(bearLost(["coldchisel", "glowglass"], pickAt0));
  });

  it("dig (dig.ts, P-lode; the rules carry the keepsakes held): with Pick Strap a Pick's dig on the face shakes 1 ore loose", () => {
    const loose = (keys: readonly CourseKeepsake[]): number => {
      const s = fightWith(4, keys);
      const face = courseIn(esOf(s)).len - 1;
      return courseIn(esOf(endTurn(s, `${inHand(s, "delve_pick")}@${face}`).state)).loose;
    };
    expect(loose(["strap"]) - loose([])).toBe(KEEP.strap.loose);
  });
});
