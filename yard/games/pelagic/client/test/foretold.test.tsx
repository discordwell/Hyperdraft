// What the page foretells is what happens. Random fights of all three acts with any cards, keepsakes and orders (loose.ts):
// what the page says before END TURN, and while a card, an Act, an ink or a fish is still held, is held to the engine's step.
// From yard/: node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/foretold.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { step as coreStep } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { has, theHunter } from "../../mechanics/fall/floor.ts";
import { fallOf } from "../../mechanics/state.ts";
import type { Keyword } from "../../mechanics/types.ts";
import { FALL, FALL_EV, payloadText } from "../../mechanics/types.ts";
import { Water } from "../../test/helpers/water.ts";
import { boardOf } from "../board/board.ts";
import { asEarlier } from "../earlier.ts";
import { engine } from "../engine.tsx";
import type { Ahead, Outcome, PgState } from "../shape.tsx";
import { KEY, VALUE, mechOf } from "../shape.tsx";
import { NO_DRAFT, ahead, guardsOf, outcomeOf, played, problemIn, quiet, sameOrder, orderOf, unreadBy } from "../turn.tsx";
import { KEEPSAKES, dice, loose, looseKeys, looseOrders } from "./loose.ts";
import { BOTH, drawn, eventsOf, go, keysOf, modelOf, stateOf, storeOf } from "./page.ts";

const FIGHTS = Number(process.env["SEEDS"] ?? KEEPSAKES.length);
const fights = Array.from({ length: FIGHTS }, (_, i) => ({ seed: i + 1, states: [...loose(i + 1, 4)].filter((s) => engine.observe(s).turn !== null) }));
const some = <T,>(xs: readonly T[], n: number): readonly T[] => (xs.length <= n ? xs : Array.from({ length: n }, (_, i) => xs[Math.floor((i * xs.length) / n)]!));

/** What the fall tells of a step, in order. A card given up over a full hand is one nobody has seen yet, so which it is is left out. */
const toldBy = (es: readonly GameEvent[]) => es.flatMap((e) => (e.e === "mech" && e.by === FALL ? [{ ev: e.ev as string, n: e.ev === FALL_EV.spend ? 0 : e.n }] : []));
const saidBy = (told: Outcome["told"]) => told.map((t) => ({ ev: t.ev as string, n: t.ev === FALL_EV.spend ? 0 : t.n }));

const KEYWORDS = new Set(Object.values(game.content.cards).flatMap((c) => ((c as { readonly mech?: { readonly fall?: { readonly faces?: readonly { readonly keywords?: readonly Keyword[] }[] } } }).mech?.fall?.faces?.[0]?.keywords ?? []).map((k) => k.kw)));

// The owner, 2026-12-21: "precise combat calculations".
describe("what the page says of the turn", () => {
  const turns = fights.flatMap(({ seed, states }) => some(states, 6).flatMap((s) => [s.draft!, looseOrders(dice(seed), s).draft!].filter((d) => problemIn(quiet(s.inner), d) === null).map((d) => ({ s, d, at: `fight ${seed}, turn ${quiet(s.inner).enc.turn}: ${payloadText(d)}` }))));

  // A turn that wins gives her back the arm she gave.
  const w = new Water({ hunt: "a1-shark", hand: ["it-grows-back"], health: 6 }).cast("it-grows-back"), won = { s: stateOf(w), d: { ...NO_DRAFT, orders: [{ follower: w.follower("arm").id, kind: "s" as const }] }, at: "an arm that wins" };
  const y = new Water({ hunt: "a1-shark", floor: ["wreckfish"] }), young = { s: stateOf(y), d: { ...NO_DRAFT, orders: [{ follower: y.follower("wreckfish").id, kind: "s" as const }] }, at: "one with Young" };

  it("is what END TURN does: every blow, meal and death in order, her health and the hunter's, the food, and what gets past each guard", () => {
    const met = { sinks: 0, kinSink: 0, guards: 0, eats: 0 }, words = new Set<string>(), kept = new Set<string>();
    for (const { s, d, at } of [won, young, ...turns]) {
      const es = quiet(s.inner), o = outcomeOf(s.inner, d)!, { after } = o, hunter = theHunter(es) as number;
      const r = coreStep(played(s.inner), s.inner, { t: "endTurn", payload: payloadText(d) });
      if (!r.ok) throw new Error(`refused: ${at}`);
      expect(saidBy(o.told), at).toEqual(toldBy(eventsOf(r.events, "endTurn", "enemyTurn")));
      for (const f of fallOf(es)!.followers) if (orderOf(d, f.id).kind !== "w") for (const kw of KEYWORDS) if (has(es, fallOf(es)!, f, kw)) words.add(kw);
      for (const k of s.inner.run.relics) kept.add(k);
      if (r.state.screen.screen !== "encounter" || r.state.screen.enc.outcome !== null) {
        expect(after.hp, at).toBe(r.state.screen.screen === "over" ? 0 : r.state.run.hp);
        continue;
      }
      // What her next turn's start did is no part of this one.
      const dawn = eventsOf(r.events, "turnStart"), next = quiet(r.state);
      const gone = new Set([...dawn.flatMap((e) => (e.e === "mech" && e.about?.block !== undefined ? [Number(e.about.block)] : [])), ...o.told.flatMap((t) => ((t.ev === FALL_EV.leave || t.ev === FALL_EV.rise) && t.who !== undefined && "f" in t.who ? [t.who.f] : []))]);
      for (const [id, f] of Object.entries(after.followers)) {
        if (!gone.has(Number(id))) expect(f.dies === null, `${at}: follower ${id}`).toBe(fallOf(next)!.followers.some((x) => x.id === Number(id)));
        if (f.dies !== null) met.sinks++;
        if (f.eats > 0) met.eats++;
      }
      expect(after.hp, at).toBe(next.run.hp);
      expect(after.fall, `${at}: the food`).toBe(fallOf(next)!.fall - dawn.reduce((n, e) => (e.e === "mech" && e.ev === FALL_EV.drop ? n + e.n : n), 0));
      const hurt = dawn.reduce((n, e) => (e.e === "hp" && e.unit.unit === "enemy" && (e.unit.uid as number) === hunter ? n + e.delta : n), 0);
      const foes = new Map(next.enc.enemies.map((e) => [e.uid as number, e.hp]));
      // What the start of her next turn takes of it is foretold as far as no card she has not seen has a part in it.
      expect(after.foes[hunter]!.hp, at).toBeGreaterThanOrEqual(foes.get(hunter)!);
      expect(after.foes[hunter]!.hp, at).toBeLessThanOrEqual(foes.get(hunter)! - hurt);
      for (const [uid, f] of Object.entries(after.foes)) if (f.dies !== null) expect([foes.has(Number(uid)), met.kinSink++ >= 0], at).toEqual([false, true]);
      // What reaches her of each strike comes to what she loses in the hunt's turn.
      expect(o.strikes.reduce((n, x) => n + (x.comes ? x.reaches : 0), 0), at).toBe(eventsOf(r.events, "enemyTurn").reduce((n, e) => (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 ? n - e.delta : n), 0));
      met.guards += o.strikes.filter((x) => x.guards.length > 0).length;
    }
    for (const [what, n] of Object.entries(met)) expect(n, what).toBeGreaterThan(5);
    expect([...KEYWORDS].filter((k) => !words.has(k)), "every keyword is met").toEqual([]);
    expect(KEEPSAKES.filter((k) => !kept.has(k)), "every keepsake is met").toEqual([]);
  });

  it("stands on the water: both healths, the food, what gets past a guard, who goes, and whether she wins or dies", () => {
    const verdicts = new Set<string | null>();
    for (const [i, { s, d, at }] of [won, ...turns.filter((_, i) => i % 23 === 0)].entries()) {
      const inner = structuredClone(s.inner), hunter = theHunter(quiet(inner)) as number;
      const him = (inner as unknown as { screen: { enc: { enemies: { uid: number; hp: number }[] } } }).screen.enc.enemies.find((e) => e.uid === hunter)!;
      // They have health to spare in these fights: with one of the two at 1, a turn is lost or won.
      if (i % 3 === 1) inner.run.hp = 1;
      if (i % 3 === 2) him.hp = 1;
      const { after: a, strikes } = outcomeOf(inner, d)!;
      const want = new Map<string, string>();
      if (a.hp !== inner.run.hp) want.set(VALUE.hpAfter, String(a.hp));
      if (a.fall !== fallOf(quiet(inner))!.fall) want.set(VALUE.fallAfter, String(a.fall));
      if (a.foes[hunter]!.hp !== him.hp) want.set(VALUE.foeAfter(hunter), String(a.foes[hunter]!.hp));
      for (const x of strikes) if (x.comes && x.reaches > 0 && x.guards.length > 0) want.set(VALUE.reaches(x.ref), `−${x.reaches}`);
      const verdict = a.hp === 0 ? "dies" : a.foes[hunter]!.dies !== null ? "wins" : null;
      verdicts.add(verdict);
      for (const box of BOTH) {
        const html = drawn(storeOf({ ...s, inner, draft: d }), box), where = `${at} on a ${box.form}`;
        const has = new Map([...html.matchAll(/data-value-of="([^"]+)"[^>]*>([^<]*)</g)].map((x) => [x[1]!, x[2]!]));
        for (const key of [VALUE.hpAfter, VALUE.fallAfter, VALUE.foeAfter(hunter), ...strikes.filter((x) => x.guards.length > 0).map((x) => VALUE.reaches(x.ref))]) expect([key, has.get(key)], where).toEqual([key, want.get(key)]);
        expect(/data-region="verdict" data-verdict="([a-z]+)"/.exec(html)?.[1] ?? null, where).toBe(verdict);
        const goes = new Set([...html.matchAll(/data-crosses="([^"]+)"/g)].map((x) => x[1]!));
        for (const m of [...html.matchAll(/data-plate-of="f(\d+)"[^>]*data-dies=""/g), ...html.matchAll(/data-plate-of="f(\d+)"(?:(?!data-plate-of).)*?data-goes="in"/gs)]) goes.add(m[1]!);
        expect([...goes].sort(), where).toEqual(Object.entries(a.followers).flatMap(([id, f]) => (f.dies === null ? [] : [id])).sort());
      }
    }
    expect([...verdicts].sort()).toEqual(["dies", null, "wins"].sort());
  });
});

/** What stands on the board, as the step leaves it and as it was promised. */
const figures = (fall: ReturnType<typeof fallIn>, hp: number) => ({
  hers: fall.followers.map((f) => ({ id: f.id, power: f.plate.power, toughness: f.plate.toughness, stung: f.stung, tapped: f.tapped })).sort((a, b) => a.id - b.id),
  food: fall.fall,
  mana: fall.mana,
  sources: fall.sources.map((x) => x.card),
  hp,
});
const fallIn = (s: PgState) => mechOf(engine.observe(s))!.fall;

describe("what is still held", () => {
  it("shows what letting it go does, at once and at the turn's end: any card, Act and ink", () => {
    const met: Record<string, number> = {};
    const count = (what: string): void => void (met[what] = (met[what] ?? 0) + 1);
    for (const { seed, states } of fights) for (const s of some(states, 3)) {
      const o = engine.observe(s), r = dice(seed), names = new Map(fallIn(s).hand.map((h) => [h.card, h.name]));
      for (const key of looseKeys(r, o)) {
        const name = names.get(Number(/^play:(\d+)/.exec(key)?.[1])), at = `fight ${seed}: ${key} (${name ?? ""})`;
        const a: Ahead | null = ahead(o.turn!, { t: "key", key }), did = engine.step(s, key);
        // A play that names nobody on a full floor is an earlier build's: a step still reads it, and the page never shows it.
        if (a === null && did.ok && asEarlier(key) !== null) continue;
        expect(a !== null, at).toBe(did.ok);
        if (a === null || !did.ok) continue;
        count(key.split(/[:>]/).slice(0, key.startsWith("mech") ? 3 : 1).join(":"));
        const now = a.now!, all = toldBy(eventsOf(did.log)), said = saidBy(now.told), known = now.unknown.from ?? said.length;
        expect(said.slice(0, known), at).toEqual(all.slice(0, known));
        const over = did.state.inner.screen.screen !== "encounter";
        expect(now.won, at).toBe(over);
        if (over) continue;
        const stays = Object.values(now.hers).filter((h) => h.fate === "stays" || h.fate === "joins");
        const promised = figures({ ...now.fall, followers: now.fall.followers.filter((f) => stays.some((h) => h.id === f.id)) }, now.hp);
        expect({ ...promised, hers: promised.hers.map((f) => ({ ...f, ...stays.find((h) => h.id === f.id)!.body })) }, at).toEqual(figures(fallIn(did.state), quiet(did.state.inner).run.hp));
        const foes = new Map(quiet(did.state.inner).enc.enemies.map((e) => [e.uid as number, e.hp]));
        for (const [uid, f] of Object.entries(now.foes)) expect([uid, f.gone ? undefined : f.hp], at).toEqual([uid, foes.get(Number(uid))]);
        for (const h of Object.values(now.hers)) if (h.fate !== "stays") count(h.fate);
        // Then the turn from there. Of a card nobody has seen it is not said which it is, and what the turn comes to is.
        expect(a.draft, at).toEqual(did.state.draft);
        if (a.doubt || did.state.draft === null || now.fall.look !== null) continue;
        const sums = (x: Outcome) => (now.unknown.draws > 0 ? [x.after.hp, x.after.foes, x.after.fall] : x);
        expect(sums(a.outcome!), at).toEqual(sums(outcomeOf(did.state.inner, did.state.draft, unreadBy(s.inner))!));
      }
    }
    for (const what of ["play", "mech:fall:act", "mech:fall:ink", "joins", "sinks", "leaves"]) expect(met[what] ?? 0, what).toBeGreaterThan(2);
  });

  // Regression (the player of 2026-12-22): Down They Go, which draws, put a "−?" on her life with nothing hidden; and before that a guess stood as a fact.
  // No hunter is dark any more. What a Feather Star+ grows by is still hidden: which of the cards she lets go are followers.
  it("wears the sign of a guess where the turn's end hangs on a card nobody has seen, and only there", () => {
    for (const [hunt, hangs] of [["a3-phantom", true], ["a1-shark", false]] as const) {
      const s = stateOf(new Water({ hunt, hand: ["feather-star+"], deck: ["krill", "rockfish", "nip", "scraps", "grouper", "nip", "moray", "source-glow"] })), look = go(s, "play:1");
      const { doubt, maren } = boardOf(modelOf(s), { t: "key", key: "play:1" as never })!, comes = keysOf(look).filter((k) => k.startsWith("scryPlace:")).map((k) => boardOf(modelOf(go(look, k)))!.maren.after);
      expect([comes.length, doubt, comes.some((hp) => hp !== maren.after)], hunt).toEqual([3, hangs, hangs]);
    }
  });

  // The owner, 2026-12-21: "defenders draw lines to show their interception intent!"
  it("shows what an order does before it is given, and each one offered is taken: a strike, a meal, a guard, a wait", () => {
    const met = new Set<string>();
    for (const { seed, states } of fights) for (const s of some(states, 2)) {
      const t = engine.observe(s).turn!;
      for (const [id, ways] of Object.entries(t.choices)) for (const c of ways) {
        const now = ahead(t, { t: "fish", follower: Number(id), order: c.order }), at = `fight ${seed}: ${id} ${JSON.stringify(c.order)}`;
        expect(now === null, at).toBe(c.key === null);
        if (c.key === null || sameOrder(c.order, orderOf(t.draft, Number(id)))) continue;
        const given = engine.observe(go(s, c.key)).turn!;
        expect({ blocks: now!.blocks, outcome: now!.outcome }, at).toEqual({ blocks: given.blocks, outcome: given.outcome });
        met.add(c.order.kind);
      }
    }
    expect([...met].sort()).toEqual(["e", "g", "s", "w"]);
  });

  // A player, 2026-12-27, pulled a card onto a strike to have its fish guard there.
  it("shows a follower's card held on a strike as it stands once it has joined and guards there", () => {
    let met = 0;
    for (const { seed, states } of fights) for (const s of some(states, 2)) {
      const t = engine.observe(s).turn!, plays = keysOf(s).filter((k) => /^play:\d+$/.test(k)) as Parameters<typeof guardsOf>[1][];
      for (const key of plays) for (const guards of guardsOf(t, key).slice(0, 2)) {
        const held = ahead(t, { t: "key", key, guards })!, after = go(s, key), was = new Set(fallOf(quiet(s.inner))!.followers.map((f) => f.id));
        const joined = fallOf(quiet(after.inner))!.followers.find((f) => !was.has(f.id) && f.card === Number(key.slice(5)))!;
        if (held.now!.unknown.draws > 0 || engine.observe(after).turn === null) continue;
        const given = engine.observe(go(after, KEY.order(joined.id, { kind: "g", guards }))).turn!;
        expect({ blocks: held.blocks, hp: held.outcome?.after.hp }, `fight ${seed}: ${key} before ${guards}`).toEqual({ blocks: given.blocks, hp: given.outcome?.after.hp });
        met++;
      }
    }
    expect(met).toBeGreaterThan(5);
  });
});
