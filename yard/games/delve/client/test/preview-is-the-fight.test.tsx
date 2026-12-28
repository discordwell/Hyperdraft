// What the page says before Work is what the Work then does (LN445, LN446, LN457): each laid card's face, the number over
// each foe and on her own tag, whoever comes in, what a foe stops of a card, and what stands on the seam's face. Each is read
// as the page reads it (turn.tsx, course.tsx `rowFace`) and held to the step itself. LN447's later fires: later-fires.test.tsx.

import { describe, expect, it } from "vitest";
import type { CaseId, EncounterView, GameEvent, GameState, LogEntry, Observation, RelicId } from "../../../../packages/core/src/index.ts";
import { createLog, legalActions, observe, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { act3FightId } from "../../content/act3/index.ts";
import { fightId } from "../../content/fights.ts";
import { CRACKS, OWN_STATUSES } from "../../content/statuses.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { signSaid } from "../../mechanics/course/foes/said.ts";
import { KEEP, keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf, rowOf } from "../../mechanics/course/row.ts";
import type { CourseCardData, CourseState } from "../../mechanics/types.ts";
import type { NoiseFight } from "../../mechanics/noise/index.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import type { FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { coverWords, laidWords, rowFace, stoppedOn } from "../course.tsx";
import { engine } from "../engine.tsx";
import { darkActing } from "../fight.tsx";
import { dealsInCards, foundNow } from "../found.tsx";
import { heldPlaces } from "../held-places.tsx";
import type { DelveObs, DelveState, Laid, Model } from "../shape.tsx";
import { HERO, KEY, VALUE, cracksTake, foeFigure } from "../shape.tsx";
import { laidWalls, waitingOf } from "../table.tsx";
import { turnOf, waits } from "../turn.tsx";
import { rowOf as laidWhole, obsOf, played } from "./deep-run.ts";
import { FORMS, around, draw, html, pageOf, readOf, storeAt, valuesOf, words, wrongOn } from "./drawn.tsx";
import { wrongHit } from "./strikes.ts";

const flat = (l: readonly LogEntry[]): GameEvent[] => l.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const dataOf = (k: KindKey): CourseCardData => KINDS[k].course;
const POOL = (Object.keys(KINDS) as KindKey[]).filter((k) => game.content.cards[kindId(k)] !== undefined);
const RELICS = Object.keys(game.content.relics);
const CASES = [1, 2, 3].flatMap((act) => Object.values(game.content.cases).filter((c) => c.act === act));

const fight = (caseId: string, deck: readonly { readonly k: KindKey; readonly tier: number }[], relics: readonly string[], seed: number): GameState =>
  encounterState(game, { caseId: caseId as CaseId, difficulty: "hard", soured: false, deck: deck.map((c) => ({ card: kindId(c.k), upgraded: c.tier > 1, tier: c.tier })), relics: relics as RelicId[], flags: [], hp: 90 }, seed);

/** The course as a state holds it, or null with no fight on. */
const courseIn = (s: GameState): CourseState | null => (s.screen.screen !== "encounter" || s.screen.enc.outcome !== null ? null : (s.screen.enc.mech![COURSE] as unknown as CourseState));

/** The page before Work with this row laid, and the turn the step makes of it: her Work's events and what comes after them. */
type Told = { readonly where: string; readonly s: GameState; readonly row: readonly Laid[]; readonly o: DelveObs; readonly turn: NonNullable<DelveObs["turn"]>; readonly work: readonly GameEvent[]; readonly then: readonly GameEvent[]; readonly end: GameState };
function told(where: string, s: GameState, seen: Observation, payload: string): Told {
  const row = rowOf(payload) ?? [], turn = turnOf(game, s, row, "forecast", seen), r = step(game, s, { t: "endTurn", payload });
  if (turn === null || !r.ok) throw new Error(`${where}: the page or the step refused a row the game takes`);
  const at = r.events.findIndex((b) => "block" in b && b.block === "endTurn");
  return { where: `${where} row ${payload}`, s, row, o: { inner: seen, row, turn } as unknown as DelveObs, turn, work: flat(r.events.slice(0, at + 1)), then: flat(r.events.slice(at + 1)), end: r.state };
}
/** `turns` turns of a fight, the hand laid whole in each, from the left and then from the right; and, where asked, the turn with nothing laid told too. */
function* walk(where: string, s0: GameState, { turns, none = false }: { readonly turns: number; readonly none?: boolean }): Generator<Told> {
  let s = s0;
  for (let t = 1; t <= turns && waits(s); t++) {
    const seen = observe(game, s), fight = seen.screen as EncounterView, hand = t % 2 === 1 ? fight.hand : [...fight.hand].reverse();
    const x = told(`${where} turn ${t}`, s, seen, laidWhole(s, { inner: { ...seen, screen: { ...fight, hand } } } as unknown as DelveObs));
    yield x;
    if (none) yield told(`${where} turn ${t}`, s, seen, "");
    s = x.end;
  }
}

/** The hits on foes, and the ore dug and the Guard given in a Work by the card that was at work; the Gas Toad's own gas and a Hall Miner who falls onto The King are no card's. */
function doneBy(work: readonly GameEvent[]): { readonly hits: readonly number[]; readonly guard: ReadonlyMap<number, number>; readonly dug: ReadonlyMap<number, number> } {
  const hits: number[] = [], guard = new Map<number, number>(), dug = new Map<number, number>();
  let card = -1, gas = false;
  for (const e of work) {
    if (e.e === "mech" && e.by === COURSE && e.ev === "sign" && ["sparks", "topples"].includes((e.about?.own as { readonly kind?: string } | undefined)?.kind ?? "")) gas = true;
    // A card right of a Hunker Down gives Guard in place of going.
    else if (e.e === "mech" && e.by === COURSE && ["fired", "hunkered"].includes(e.ev)) card = (e.about?.card as number | undefined) ?? -1;
    else if (e.e === "mech" && e.by === COURSE && ["dug", "quiet"].includes(e.ev) && e.about?.card === card) dug.set(card, (dug.get(card) ?? 0) + e.n);
    else if (e.e === "hit" && e.target.unit === "enemy") {
      if (!gas) hits.push(e.amount);
      gas = false;
    } else if (e.e === "block" && e.unit.unit === "player" && e.delta > 0) guard.set(card, (guard.get(card) ?? 0) + e.delta);
  }
  return { hits, guard, dug };
}

describe("each laid card's face", () => {
  // 2026-12-09, LN457: and the ore: the face and the seam said a dig the Work did not make.
  it("over the whole pool, every keepsake and every status that changes a hit, says the hits, the Guard and the ore the Work then gives", () => {
    const wrong: string[] = [], held = new Set<string>(), statuses = new Set<string>(), reach = { rows: 0, guards: 0, digs: 0, again: 0, twice: 0, walls: 0 };
    const read = (x: Told, relics: readonly string[]): void => {
      reach.rows++;
      const { hits, guard, dug } = doneBy(x.work), said = [x.turn.dealt, x.turn.carried].flatMap((by) => Object.values(by).flat());
      const sum = (ns: readonly number[]): number => ns.reduce((a, n) => a + n, 0);
      if (sum(said.map((d) => d.amount)) !== sum(hits)) wrong.push(`${x.where}: says ${said.map((d) => d.amount)}, deals ${hits}`);
      // One given to the thing it lies on (the Anvil) is worked by nobody, and is its picture alone.
      // One the fight is over before gives nothing and is out (the test after the next one holds that).
      for (const l of x.row.filter((y) => x.turn.onThing[y.uid]?.[y.at]?.given !== true && !x.turn.idle.some((i) => i.uid === y.uid && i.why === "unfired"))) {
        const f = rowFace(x.o, l.uid)!, dealt = x.turn.dealt[l.uid] ?? [], data = cardData(game, x.s.run.deck[l.uid as never]!.card)!, name = x.s.run.deck[l.uid as never]!.card;
        const bad = f.face.stopped === true ? null : wrongHit(f.face, dealt, data, x.row.some((y) => cardData(game, x.s.run.deck[y.uid as never]!.card)!.ops.some((op) => op.op === "spread")));
        if (bad !== null) wrong.push(`${x.where}: ${name} ${bad}`);
        if (dealt.length > 1) dealt.some((d, i) => dealt.some((e, k) => k > i && e.fire !== d.fire)) ? reach.again++ : reach.twice++;
        const says = /^Guard (\d+)$/.exec(f.face.first ?? "")?.[1];
        // Hunker Down's number is what each card to its right gives in place of going.
        if (says !== undefined && f.face.stopped !== true && !data.ops.some((op) => op.op === "hunker")) {
          reach.guards++;
          if (Number(says) !== (guard.get(l.uid) ?? 0)) wrong.push(`${x.where}: ${name} says Guard ${says}, gives ${guard.get(l.uid) ?? 0}`);
        }
        const digs = /^Dig (\d+)$/.exec(f.face.first ?? "")?.[1], took = dug.get(l.uid) ?? 0;
        if (digs !== undefined && f.face.stopped !== true && ++reach.digs && Number(digs) !== took) wrong.push(`${x.where}: ${name} says Dig ${digs}, digs ${took}`);
        // Regression (2026-12-22): under a Fold a wall hit for 5 and its words never said that it hits.
        if (data.wall !== undefined && dealt.length > 0 && ++reach.walls && !/it hits for/.test(laidWords(x.o, l.uid, f.said).line)) wrong.push(`${x.where}: ${name} hits and its words do not say so`);
      }
      if (hits.length === 0 || x.s.screen.screen !== "encounter") return;
      for (const r of relics) held.add(r);
      const enc = x.s.screen.enc;
      for (const [id, n] of [enc.player.statuses, ...enc.enemies.map((e) => e.statuses)].flatMap((st) => Object.entries(st))) if ((n ?? 0) > 0) statuses.add(id);
    };
    // Every card beside its road's own, a Pick among them, in each act in turn.
    POOL.forEach((k, i) => {
      const road = dataOf(k).arch, partners = POOL.filter((x) => x !== k && road !== undefined && dataOf(x).arch === road);
      const others = Array.from({ length: Math.min(4, partners.length) }, (_, n) => partners[(i + n * 3) % partners.length]!), c = CASES[(i * 7) % CASES.length]!, relics = [RELICS[(i * 2) % RELICS.length]!];
      for (const x of walk(`${k} ${c.id} ${relics}`, fight(c.id, [k, k, ...others, "pick" as const].map((y) => ({ k: y, tier: 1 + (i % 3) })), relics, 4000 + i), { turns: 1 })) read(x, relics);
    });
    // Every keepsake, beside cards that hit.
    const HITTERS: readonly KindKey[] = ["pick", "mattock", "hammer", "chisel", "drive", "cairn", "temper", "swing", "wedge", "crowbar"];
    RELICS.forEach((relic, i) => {
      const c = CASES[(i * 11) % CASES.length]!;
      for (const x of walk(`${relic} ${c.id}`, fight(c.id, HITTERS.map((k) => ({ k, tier: 1 + (i % 3) })), [relic], 9000 + i), { turns: 2 })) read(x, [relic]);
    });
    // Walls between a Fold and a Brace, which has them hit.
    for (const k of POOL.filter((x) => x !== "fold" && x !== "brace" && dataOf(x).wall !== undefined)) {
      const s = fight(CASES[0]!.id, (["fold", k, "brace", "brace", "brace"] as const).map((y) => ({ k: y, tier: 1 })), [], 4242), seen = observe(game, s);
      const uid = (y: KindKey): number => (seen.screen as EncounterView).hand.find((h) => h.card === kindId(y))!.uid as unknown as number, wall = [{ uid: uid("fold"), at: 0 }, { uid: uid(k), at: 1 }];
      const width = engine.observe({ inner: s, row: wall }).turn!.widths[uid(k)]!;
      read(told(`a Fold and ${k}`, s, seen, payloadOf([...wall, { uid: uid("brace"), at: 1 + width }])), []);
    }
    expect(wrong.slice(0, 12), `${wrong.length} wrong in ${reach.rows} rows`).toEqual([]);
    expect(Object.entries(reach).filter(([, n]) => n === 0)).toEqual([]);
    expect(RELICS.filter((r) => !held.has(r)), "keepsakes no hit was made with").toEqual([]);
    expect(OWN_STATUSES.filter((d) => ["hitBonus", "takesMore", "dealsLess"].includes(d.behaviour ?? "") && !statuses.has(d.id)).map((d) => d.id), "statuses no hit was made with").toEqual([]);
  });

  // 28 December 2026: what the keepsakes of that day do stands in the forecast before the Work.
  it("says the Guard of an empty block, the health of a card still waiting and the Guard she keeps, as the Work and her next turn have them", () => {
    const wrong: string[] = [], reach = { strewn: 0, fed: 0, kept: 0, dark: 0 }, relics = (["bale", "supper", "tortoise"] as const).map(keepsakeId);
    CASES.filter((_, i) => i % 4 === 0).forEach((c, i) => {
      const s0 = fight(c.id, (["hail", "brace", "brace"] as const).map((k) => ({ k, tier: 3 })), relics, 700 + i);
      // As it is, and with every foe at its last point, so that the first card wins it while the second waits.
      for (const hp of [Infinity, 1]) {
        const s = { ...s0, run: { ...s0.run, hp: 40 }, screen: { ...s0.screen, enc: { ...(s0.screen as { enc: { enemies: { hp: number }[] } }).enc, enemies: (s0.screen as { enc: { enemies: { hp: number }[] } }).enc.enemies.map((e) => ({ ...e, hp: Math.min(e.hp, hp) })) } } } as unknown as GameState;
        const seen = observe(game, s), hand = (seen.screen as EncounterView).hand, uid = (k: KindKey) => hand.find((h) => h.card === kindId(k))!.uid as unknown as number;
        const x = told(c.id, s, seen, payloadOf([{ uid: uid("hail"), at: 0 }, { uid: uid("brace"), at: 2 }])), all = [...x.work, ...x.then];
        const strewn = all.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "strewn" ? [{ at: e.about!.block!, n: e.n }] : []));
        if (JSON.stringify(x.turn.strewn) !== JSON.stringify(strewn)) wrong.push(`${x.where}: says ${JSON.stringify(x.turn.strewn)}, gives ${JSON.stringify(strewn)}`);
        reach.strewn += strewn.length;
        const from = all.findIndex((e) => e.e === "mech" && e.by === COURSE && e.ev === "fed"), fed = from < 0 ? undefined : all.slice(from).find((e) => e.e === "hp");
        const heals = Object.values(x.turn.heals).reduce((a, n) => a + n, 0), healed = fed?.e === "hp" ? fed.delta : 0;
        if (heals !== healed) wrong.push(`${x.where}: says ${heals} health, gives ${healed}`);
        reach.fed += healed;
        if (x.end.screen.screen !== "encounter" || x.end.screen.enc.outcome !== null) continue;
        const { kept } = x.turn.after.hero, has = x.end.screen.enc.player.block, dark = darkActing((seen.screen as EncounterView).enemies, x.turn.after) > 0;
        if (dark ? kept < has : kept !== has) wrong.push(`${x.where}: says she keeps ${kept}${dark ? " at the most" : ""}, and she has ${has}`);
        reach[dark ? "dark" : "kept"] += has;
      }
    });
    expect(wrong.slice(0, 12)).toEqual([]);
    expect(Object.entries(reach).filter(([, n]) => n === 0)).toEqual([]);
  });

  // 2026-12-22 to 12-25: Ambush said 15 with nobody there it hits, Throw Ore lay there as if the pack could pay, and Build Higher as
  // if a wall stood, or Staircase with nothing to its right it raises. The third room is a King's Miner's, whose pick comes down on the row.
  it("says so where the card finds nothing to do: laid alone it is marked, or its number is 0, in the hand too", () => {
    const silent: string[] = [];
    const heldIn = (o: DelveObs, at: DelveState, uid: number) => heldPlaces({ obs: o, shown: o, view: { ...engine.present(at), fired: 0 } } as unknown as Model, uid);
    let idle = 0, wants = 0;
    /** All a turn leaves but the piles, for what one card did in it. */
    const left = (s: GameState): string => (s.screen.screen !== "encounter" ? s.screen.screen : JSON.stringify([s.run.hp, s.run.mech, { ...s.screen.enc, piles: null, fired: null, log: null }]));
    for (const room of [1, 9, 15]) for (const k of POOL) {
      const s = fight(fightId(room), [k, "brace", "brace", "brace", "brace"].map((x) => ({ k: x as KindKey, tier: 1 })), [], 3);
      if (s.screen.screen !== "encounter") continue;
      const uid = s.screen.enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId(k))?.uid as unknown as number | undefined, seen = observe(game, s);
      const payload = uid === undefined ? undefined : [0, 1, 2].map((at) => payloadOf([{ uid, at }])).find((p) => legalActions(game, s).some((l) => l.action.t === "endTurn" && l.action.payload === p));
      if (uid === undefined || payload === undefined) continue;
      const x = told(`${k} in room ${room}`, s, seen, payload), none = told("nothing laid", s, seen, "");
      const why = x.turn.idle.find((i) => i.uid === uid)?.why;
      if (left(x.end) !== left(none.end)) {
        if (why === "still") silent.push(`${x.where}: it changes something`);
        continue;
      }
      idle++;
      // Held, it says so on every block where what it is for is nowhere.
      if (why === "wants") {
        const o = engine.observe({ inner: s, row: [] }), held = heldIn(o, { inner: s, row: [] }, uid);
        wants += held.idle.size;
        if (o.turn!.spots[uid]!.some((p, at) => "key" in p && !held.idle.has(at))) silent.push(`${x.where}: held`);
      }
      const { face } = rowFace(x.o, uid)!, says = why !== undefined || stoppedOn(x.o, uid) !== null || /^(?:Hit|Guard) 0/.test(face.first ?? "");
      if (!says) silent.push(x.where);
    }
    expect(silent).toEqual([]);
    // A level more of nothing is no gain: held behind a Staircase, a card that hits says what it comes to there, and one for walls nothing.
    const gains = (["hammer", "staggered"] as const).map((k) => {
      const f = foeFight([{ key: "wolf" }], ["grain", "brace", k]), at: DelveState = { inner: f.s, row: rowOf(f.payload)!.slice(0, 2) };
      return heldIn(engine.observe(at), at, f.uids[2]!).gains.length > 0;
    });
    expect(gains).toEqual([true, false]);
    expect([idle > 60, wants > 20]).toEqual([true, true]);
  });

  // Regression (a player by hand, 2026-12-27; 2026-12-09 and 12-20 before): right of the blow that ends the fight a Pick lay as
  // bright as any, "Hit 0 or dig 3" with the ore's 3 over it, and he wrote down ore that never came.
  it("a card the fight is over before is out, whatever it does: it lies under the flag with its own numbers, and nothing is counted for it", () => {
    const wrong: string[] = [], refused: string[] = [];
    for (const k of POOL) {
      // The Chisel's blow is the last one, and what it gives the next card comes too late with it.
      const f = foeFight([{ key: "wolf", hp: 1, full: 9000 }], ["chisel", k, ...Array.from({ length: 4 - KINDS[k].width }, () => null), "pick"], { len: 6 });
      if (!step(game, f.s, { t: "endTurn", payload: f.payload }).ok) {
        refused.push(k);
        continue;
      }
      const x = told(`${k} after the last blow`, f.s, observe(game, f.s), f.payload), [first, ...late] = x.row.map((l) => l.uid), fired = x.work.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" ? [e.about?.card] : []));
      expect(fired, x.where).toEqual([first]);
      if (x.turn.lifts.length > 0 || late.some((uid) => x.turn.scales[uid] !== undefined)) wrong.push(`${x.where}: something is said to raise what never activates`);
      for (const uid of late) if (/\b0\b/.test(rowFace(x.o, uid)!.face.first ?? "")) wrong.push(`${x.where}: ${uid} says ${rowFace(x.o, uid)!.face.first}`);
      const flags = (page: string, form: (typeof FORMS)[number]) => x.row.flatMap((l) => ((lies) => (page.split(`${lies}="${l.uid}"`)[1]?.split(`${lies}="`)[0]?.includes("data-late") === true ? [l.uid] : []))(form === "desk" ? "data-laid" : "data-laid-tile"));
      for (const form of FORMS) {
        const page = draw({ inner: f.s, row: x.row }, form);
        if (flags(page, form).join() !== late.join()) wrong.push(`${x.where}, ${form}: the flag is on ${flags(page, form)}, not on ${late}`);
        if (/data-idle-short=|data-glyph="idle"/.test(page)) wrong.push(`${x.where}, ${form}: a second sign for it`);
        if (valuesOf(page, VALUE.seam).length > 0) wrong.push(`${x.where}, ${form}: ore over it that never comes`);
      }
    }
    expect(wrong.slice(0, 12), `${wrong.length} wrong`).toEqual([]);
    expect(refused.length, `never laid there: ${refused}`).toBeLessThan(POOL.length / 10);
    // One spent on a stone before that blow had its turn: it is struck through, and has no flag.
    const f = foeFight([{ key: "wolf", hp: 1, full: 9000 }], ["brace", "chisel", "pick"], { before: (es, c) => void (c.stones = { 0: es.enc.enemies[0]!.uid as number }) });
    const x = told("a Brace on a stone before the last blow", f.s, observe(game, f.s), f.payload);
    expect([x.turn.idle, stoppedOn(x.o, f.uids[0]!)]).toEqual([[{ at: 2, uid: f.uids[2], why: "unfired" }], "all"]);
    const stands = foeFight([{ key: "wolf", hp: 9000, full: 9000 }], ["chisel", "hammer", "pick"]);
    for (const form of FORMS) expect(draw({ inner: stands.s, row: [...rowOf(stands.payload)!] }, form), form).not.toContain("data-late");
  });

  // Regression (a player by hand, 2026-12-27): "+1" stood over each of four empty blocks between Leave a Gap and a Sledgehammer that
  // said ×4: the fight was over at the fourth of five, and nothing said so.
  it("each empty block Leave a Gap counts says +1 where that activation comes, and has the flag where the fight is over by then", () => {
    const seen = new Set<string>();
    for (const hp of [1, 6, 14, 24, 34, 900]) {
      const f = foeFight([{ key: "wolf", hp, full: 9000 }], ["gap", null, null, null, "hammer"], { len: 6 });
      const x = told(`${hp} health`, f.s, observe(game, f.s), f.payload), hammer = x.row[1]!.uid;
      const came = x.work.filter((e) => e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === hammer).length;
      for (const form of FORMS) {
        const page = draw({ inner: f.s, row: x.row }, form);
        const over = [1, 2, 3].map((at) => ((marks) => (marks.includes('data-glyph="late"') ? "flag" : marks.includes("+1") ? "+1" : "none"))(page.split(`data-marks-at="${at}"`)[1]?.split("data-marks-at=")[0] ?? ""));
        expect(over, `${x.where}, ${form}: activated ${came} times`).toEqual([1, 2, 3].map((k) => (k < came ? "+1" : "flag")));
      }
      seen.add(`${came}`);
    }
    expect([...seen].sort()).toEqual(["1", "2", "3", "4"]);
  });

  // Regression (a stranger, 2026-12-23): "Against the stone man my Mattock lost its hit number. I took it for a fault of the row."
  it("keeps what a foe stops of it, struck through, and that does not happen, in the air too", () => {
    const laid = (puts: readonly FoePut[], row: Row, more: Parameters<typeof foeFight>[2] = {}) => {
      const f = foeFight(puts, row, { hard: true, lit: true, ...more });
      return { f, x: told(puts[0]!.key, f.s, observe(game, f.s), f.payload) };
    };
    const STONED: Parameters<typeof foeFight>[2] = { before: (es, c) => void (c.stones = { 0: es.enc.enemies[0]!.uid as unknown as number }) };
    for (const [puts, row, more, struck, whole] of [
      [[{ key: "stone", move: "Settle" }], ["mattock", null, "pick"], { meadow: true }, 0, 2],
      [[{ key: "shell" }], ["pick", "mattock"], {}, 1, 0],
      [[{ key: "maren" }], ["brace", "pick"], STONED, 0, 1],
      [[{ key: "maren" }], ["counterweight", "brace"], STONED, 0, 1],
    ] as const) {
      const { f, x } = laid(puts, row, more), of = (i: number) => f.uids[i] as unknown as number, face = (i: number) => rowFace(x.o, of(i))!.face;
      expect([face(struck).stopped, face(whole).stopped], x.where).toEqual([true, undefined]);
      expect(face(struck).first, "it keeps its number or its word").not.toMatch(/^$|^(?:Hit|Guard) 0/);
      const { hits, guard } = doneBy(x.work);
      expect([hits.length, guard.get(of(struck)) ?? 0], "nothing of it happens").toEqual([(x.turn.dealt[of(whole)] ?? []).length, 0]);
      for (const form of FORMS) expect(draw({ inner: f.s, row: x.row }, form), `${x.where}, ${form}`).toContain(' data-stopped="');
    }
  });
});

describe("in every fight on Hard", () => {
  // 2026-12-20: her tag read 70 and the turn ended at 69. 2026-12-22 to 12-24: a foe's tag without his Cracks,
  // without who comes in, without what a wall hits him back for. 2026-12-25: nor what his Cracks take by Splitting Wedges.
  // 2026-12-09: a standing wall's mend showed only after the Work, and a wall laid to be fired twice stood with more than its face said.
  it("each foe is as his tag said, each wall as its block said, she is as hers said where no dark acts, and whoever comes in stood on the page before", () => {
    const wrong: string[] = [], reach = { rows: 0, pastGuard: 0, dark: 0, bitten: 0, split: 0, splitLast: 0, came: 0, felled: 0, whole: 0, struck: 0, drawnWalls: 0, drawnStood: 0, drawnBites: 0, drawnLost: 0, drawnIdle: 0, drawnDigs: 0 };
    /** The foes' turn after her Work, to where her next one starts. */
    const foesTurnOf = (x: Told): readonly GameEvent[] => x.then.slice(0, ((i) => (i < 0 ? x.then.length : i))(x.then.findIndex((e) => e.e === "turnStarted")));
    /** The same turn with every hidden move lost: all she can see. */
    const seenOnly = (x: Told): Told => {
      if (x.s.screen.screen !== "encounter") return x;
      const hidden = new Set((x.o.inner.screen as EncounterView).enemies.flatMap((e) => (e.intentHidden === true ? [e.uid] : [])));
      const s = { ...x.s, screen: { ...x.s.screen, enc: { ...x.s.screen.enc, enemies: x.s.screen.enc.enemies.map((e) => (hidden.has(e.uid) && e.intent !== null ? { ...e, intent: { ...e.intent, hesitate: true } } : e)) } } };
      return told(x.where, s, x.o.inner, payloadOf(x.row));
    };
    /** Her health as her next turn starts; null where the turn ends the fight won. */
    const health = (s: GameState): number | null => (s.screen.screen === "over" ? 0 : s.screen.screen !== "encounter" || s.screen.enc.outcome !== null ? null : s.run.hp);
    /** Foes with so little left that their Cracks fell some of them, with Splitting Wedges held. */
    const few = (s: GameState): GameState => (s.screen.screen !== "encounter" ? s : { ...s, screen: { ...s.screen, enc: { ...s.screen.enc, enemies: s.screen.enc.enemies.map((e, k) => ({ ...e, hp: Math.min(e.hp, 3 + 30 * (k % 2)) })) } } });
    const held = CASES.map((_, i) => RELICS[(i * 3) % RELICS.length]!), wedges = keepsakeId("splitting");
    [...CASES.map((c, i) => ({ c, i, relic: held[i]! })), ...CASES.flatMap((c, i) => (i % 4 === 0 ? [{ c, i, relic: wedges }] : []))].forEach(({ c, i, relic }) => {
      const deck = Array.from({ length: 9 }, (_, n) => ({ k: n === 0 ? ("pick" as const) : POOL[(i * 9 + n * 5) % POOL.length]!, tier: 1 + ((i + n) % 3) })), s0 = fight(c.id, deck, [relic], 300 + i);
      let drawn = false, mended = false;
      for (const x of walk(`${c.id} ${relic}`, relic === wedges ? few(s0) : s0, { turns: c.tier === "boss" ? 3 : 2, none: true })) {
        reach.rows++;
        const { after } = x.turn, foes = (x.o.inner.screen as EncounterView).enemies, sees = darkActing(foes, after) > 0 ? seenOnly(x) : x;
        // Each foe's health as the Work leaves him, and what his Cracks take before he moves.
        const hp = (uid: number, of: readonly GameEvent[], by?: string): number => of.reduce((n, e) => n + (e.e === "hp" && e.unit.unit === "enemy" && (e.unit.uid as unknown as number) === uid && (by === undefined || e.cause === by) ? e.delta : 0), 0);
        for (const f of after.foes) {
          const was = foes.find((e) => (e.uid as unknown as number) === f.uid)!.hp, is = Math.max(0, was + hp(f.uid, x.work));
          if (f.flees === undefined && f.drops === undefined && f.hp !== is) wrong.push(`${x.where}: foe ${f.uid} is said to have ${f.hp} and has ${is}`);
          const bite = -hp(f.uid, foesTurnOf(x), "bleeding");
          if (!f.down && (f.bite ?? 0) !== bite) wrong.push(`${x.where}: foe ${f.uid}'s Cracks are said to take ${f.bite} and take ${bite}`);
          if (bite > 0) reach.bitten++;
          const next = sees.then.slice(foesTurnOf(sees).length), split = -hp(f.uid, next, "bleeding"), falls = split > 0 && next.some((e) => e.e === "defeated" && (e.enemy as unknown as number) === f.uid);
          if (!f.down && ((f.splits?.n ?? 0) !== split || (f.splits?.last ?? false) !== falls)) wrong.push(`${x.where}: foe ${f.uid}'s Cracks are said to take ${JSON.stringify(f.splits)} as her next turn starts and take ${split}${falls ? ", the last" : ""}`);
          if (split > 0) reach.split++;
          if (falls) reach.splitLast++;
          if (f.down) reach.felled++;
        }
        // Each wall's health as the Work leaves it, and as what she can see of the foes' turn does: what it has then, less what her next turn's start gives.
        const walls = (of: readonly GameEvent[], uid: number, ev: string): number => of.reduce((n, e) => n + (e.e === "mech" && e.by === COURSE && e.ev === ev && e.about?.card === uid ? e.n : 0), 0);
        for (const w of after.walls) {
          const uid = x.row.find((l) => l.at <= w.at && w.at < l.at + x.turn.widths[l.uid]!)?.uid ?? x.turn.course.blocks[w.at]!.stands?.uid, b = courseIn(sees.end)?.built.find((y) => (y.uid as unknown as number) === uid);
          if (w.back > 0 || uid === undefined || b === undefined) continue;
          const theirs = foesTurnOf(sees), start = sees.then.slice(theirs.length), hit = walls(theirs, uid, "walled") - walls(theirs, uid, "mended"), left = b.health - walls(start, uid, "mended") + walls(start, uid, "walled");
          reach[hit === 0 ? "whole" : "struck"]++;
          if (w.left !== left || w.health !== left + hit) wrong.push(`${x.where}: the wall on ${w.at} is said to have ${w.health} and then ${w.left}, and has ${left + hit} and then ${left}`);
        }
        // Whoever comes in during the Work was told: he stood on the page as one who waits, or it said whom the noise wakes next.
        const came = x.work.flatMap((e) => (e.e === "arrived" ? [e.enemy as unknown as number] : []));
        const next = ((x.o.inner.screen as EncounterView).mech?.[NOISE] as { readonly next: { readonly kind: string } | null } | undefined)?.next;
        const waiting = [...waitingOf({ obs: { ...x.o, row: [] }, shown: null, view: null } as never).map((w) => w.enemy), ...(next ? [next.kind] : [])];
        for (const u of after.came) {
          reach.came++;
          if (!waiting.includes(u.enemy)) wrong.push(`${x.where}: ${u.enemy} comes in and stood nowhere before`);
        }
        if (came.length !== after.came.length) wrong.push(`${x.where}: ${came.length} come in, ${after.came.length} are said to`);
        const real = health(x.end);
        if (real !== null) {
          const h = after.hero;
          if (darkActing(foes, after) > 0) {
            reach.dark++;
            const seen = health(sees.end);
            if (h.next < real || (seen !== null && h.next !== seen)) wrong.push(`${x.where}: her tag calls ${h.next} certain, what she can see leaves ${seen}, all of it ${real}`);
          } else {
            if (h.block > 0 && h.struck > 0) reach.pastGuard++;
            if (h.next !== real) wrong.push(`${x.where}: her tag says ${h.next}, her next turn starts at ${real}`);
          }
        }
        // And one row of each fight is drawn, and one with a wall that stands and will have another health: the numbers on the page are these.
        const { blocks } = x.turn.course, stood = after.walls.filter((w) => w.health > 0 && blocks[w.at]?.stands?.wall === true && blocks[w.at]!.stands!.health !== w.health);
        if (x.row.length === 0 || after.won || (drawn && (mended || stood.length === 0))) continue;
        drawn = true;
        mended ||= stood.length > 0;
        reach.drawnStood += stood.length;
        const form = FORMS[i % 2]!, store = storeAt({ inner: x.s, row: [...x.row] }), page = pageOf(store, form);
        wrong.push(...wrongOn(page, store.obs()!).map((w) => `${x.where}, ${form}: ${w}`));
        const marks = (at: number): string => page.split(`data-marks-at="${at}"`)[1]?.split("data-marks-at=")[0] ?? "";
        const toCome = [...stood.map((w) => [w.at, w.health] as const), ...[...laidWalls(x.o)].flatMap(([at, w]) => (w.health > 0 ? [[at, w.health] as const] : []))];
        for (const [at, health] of toCome) expect(valuesOf(page, VALUE.wallAfter(at)), `${x.where}, ${form}: the wall on ${at} ${++reach.drawnWalls}`).toContain(`${health}`);
        for (const l of x.turn.idle.filter((y) => y.why !== "unfired")) expect(marks(l.at), `${x.where}, ${form}: ${l.uid} finds nothing to do ${++reach.drawnIdle}`).toMatch(/data-idle-short=|data-glyph="idle"/);
        // On a phone a foe's bar and his column say these.
        for (const f of form === "phone" ? [] : after.foes.filter((y) => !y.down)) {
          if ((f.bite ?? 0) > 0 && f.hp !== foes.find((e) => (e.uid as unknown as number) === f.uid)!.hp) expect(page, `${x.where}: his Cracks ${++reach.drawnBites}`).toContain(`data-after-bite="${foeFigure(f.uid)}"`);
          if (f.lost) expect(page, `${x.where}: his move is lost ${++reach.drawnLost}`).toContain(`data-after-lost="${foeFigure(f.uid)}"`);
        }
        // The seam's face says what the card laid on it digs.
        const face = x.row.find((l) => l.at + x.turn.widths[l.uid]! === blocks.length)?.uid, digs = face === undefined ? 0 : (doneBy(x.work).dug.get(face) ?? 0);
        if (digs > 0 && ++reach.drawnDigs) expect(words((form === "desk" ? page.split(`data-laid="${face}"`)[1]!.split("data-card-line=") : [marks(x.row.at(-1)!.at)])[0]!), `${x.where}, ${form}: the seam`).toMatch(new RegExp(form === "desk" ? `Dig ${digs}\\b` : `\\+ ?${digs}\\b`));
        if (after.hero.next !== x.s.run.hp) expect(valuesOf(page, VALUE.afterHp(HERO)), `${x.where}: her tag`).toContain(`${after.hero.next}`);
        expect(page.includes(`data-after-dark="${HERO}"`), `${x.where}: the dark's sign`).toBe(darkActing(foes, after) > 0);
        // What is left of a foe has his Cracks beside it, or off it already where his plate has no room for them, as on every phone.
        for (const f of after.foes) if (!f.down && f.hp !== foes.find((e) => (e.uid as unknown as number) === f.uid)!.hp) {
          const off = new RegExp(`data-after-cracks="${foeFigure(f.uid)}"[^>]*>(\\d+)<`).exec(page)?.[1];
          if (off === undefined) expect(valuesOf(page, VALUE.afterHp(foeFigure(f.uid))), `${x.where}, ${form}: foe ${f.uid}`).toContain(`${f.hp}`);
          expect(off, `${x.where}, ${form}: foe ${f.uid} with his Cracks off`).toBe(off === undefined && (form === "desk" || cracksTake(f) === 0) ? undefined : `${Math.max(0, f.hp - cracksTake(f))}`);
        }
        // His bar is hatched for all his Cracks will have taken as her next turn starts.
        for (const f of after.foes) if (!f.down && cracksTake(f) > 0) {
          const from = new RegExp(`data-plate-of="${foeFigure(f.uid)}".*?data-hp-soon="[^>]*?left:([\\d.]+)%`).exec(page)?.[1], { maxHp } = foes.find((e) => (e.uid as unknown as number) === f.uid)!;
          expect(from === undefined ? null : Math.round((Number(from) * maxHp) / 100), `${x.where}: foe ${f.uid}'s bar`).toBe(Math.max(0, f.hp - cracksTake(f)));
        }
      }
    });
    expect(wrong.slice(0, 12), `${wrong.length} wrong of ${reach.rows}`).toEqual([]);
    expect(Object.entries(reach).filter(([, n]) => n === 0), "what these fights reach").toEqual([]);
  });
});

// Regression (a first player, 2026-12-22): the tag over the Great Tor's second wolf said 0, and the log that it flees.
// Regression (2026-12-26): with her cards some levels up for the fight, the note on a Ring Wall went by the level of its card:
// against The King in His House it said 24 where each wall gave 216.
it("the note on a Ring Wall and on a Rocking Stone that stand says what each gives in this Work, at the level it has as it gives it", () => {
  const wall = { stands: { kind: "wall", health: 9 } } as const;
  /** The note's numbers, on each form of the page, and what the Work gives after each of `by` has activated: the first wall mended, and the hits. */
  const both = (row: Row, noted: number, by: readonly number[]) => {
    // Each time the dark has heard her, all her cards go by one level more (the echo stone).
    const f = foeFight([{ key: "wolf", full: 9000 }], row, { lit: true, len: 6, before: (es) => {
      es.run.relics.push(keepsakeId("echostone") as RelicId);
      (es.enc.mech![NOISE] as unknown as NoiseFight).marks = 2;
    } });
    const uid = (i: number) => f.uids[i]! as unknown as number, store = storeAt({ inner: f.s, row: [...rowOf(f.payload)!] });
    const notes = FORMS.map((form) => /data-tip-line="([^"]*)"/.exec(pageOf(store, form).split(`data-scale-of="${uid(noted)}"`)[1] ?? "")?.[1] ?? "");
    const { work } = told("with the echo stone", f.s, observe(game, f.s), f.payload), of = (e: GameEvent, ev: string) => e.e === "mech" && e.by === COURSE && e.ev === ev;
    const gives = by.map((i) => {
      const its = work.slice(work.findIndex((e) => e.e === "mech" && of(e, "fired") && e.about?.card === uid(i)) + 1), next = its.findIndex((e) => of(e, "fired")), own = next < 0 ? its : its.slice(0, next);
      return { mends: own.flatMap((e) => (e.e === "mech" && of(e, "mended") ? [e.n] : []))[0], hits: own.flatMap((e) => (e.e === "hit" ? [e.amount] : [])) };
    });
    return { notes, gives };
  };
  // A Brace just left of a wall before the ring has activated, and one just right of the ring after it.
  const ring = both(["brace", wall, { stands: { kind: "fold", health: 9 } }, "brace", wall, null], 2, [0, 3]), [before, after] = ring.gives;
  expect([before!.mends! < after!.mends!, after!.hits]).toEqual([true, [after!.mends]]);
  for (const note of ring.notes) expect(note).toContain(`heals it ${before!.mends} to ${after!.mends}, and one just right of it makes that wall hit for ${before!.mends} to ${after!.mends}.`);
  const stone = both(["pick", null, { stands: "foot" }, "pick", null, null], 2, [2]);
  for (const note of stone.notes) expect(note).toContain(`hits every foe for ${stone.gives[0]!.hits[0]}`);
  // A player, 2026-12-28: a Long Shift has it go once more, when the laid cards are gone; the note told of that, and the hit came.
  const again = both([wall, "foot", "longshift", null, null, null], 1, [1]);
  for (const note of again.notes) expect(note).toContain(`hits every foe for ${again.gives[0]!.hits[0]}`);
});

// Regression (a player by hand, 2026-12-27): the blow of one who wakes for a bone, which first comes a turn later, stood in the front
// foe's row of what this Work does, and he was counted as fallen. The number was not the blow's either: 21, and 24 came.
it("who wakes for a bone has his next blow over his hollow, as he then strikes, and the front foe's row has none of it", () => {
  const drawn = new Set<string>();
  for (const c of CASES) {
    const f = foeFight([{ key: "wolf", full: 9000 }], ["chisel", "bone"], { hard: true, sleeps: true, room: c.id }), foe = f.foes[0]!, x = told(c.id, f.s, observe(game, f.s), f.payload);
    const on = (es: readonly GameEvent[]) => es.reduce((n, e) => n + (e.e === "hit" && e.target.unit === "enemy" && (e.target.uid as unknown as number) === foe ? e.amount : 0), 0);
    const next = told(`${c.id}, the turn after`, x.end, observe(game, x.end), ""), blow = on([...next.work, ...next.then]), [woken] = x.turn.after.came;
    // Where the move he comes in with is no hit he has no number, nor for a Lake Eel's Shock, which goes by the row she lays next.
    expect([on(x.then), woken!.blow ?? 0], x.where).toEqual([0, blow]);
    if (woken!.enemy === "delve_eel") expect(woken!.blow, x.where).toBeUndefined();
    if (drawn.has(`${woken!.enemy} ${blow}`)) continue;
    drawn.add(`${woken!.enemy} ${blow}`);
    for (const form of FORMS) {
      const page = draw({ inner: f.s, row: x.row }, form), { els, texts } = readOf(page), tag = els.find((e) => e.attrs["data-value-of"] === VALUE.afterHp(foeFigure(foe)))!.parent;
      expect(Number(/data-den-hits="">(\d+)</.exec(page)?.[1] ?? 0), `${x.where}, ${form}`).toBe(blow);
      expect(texts.filter((t) => around(t.el).includes(tag!)).map((t) => t.text).join(""), `${x.where}, ${form}`).toBe(`→${x.turn.after.foes[0]!.hp}`);
    }
  }
  expect(drawn.size).toBeGreaterThan(4);
});

// Regression (a player by hand, 2026-12-27): of a Hound she had thrown a bone the block said "bites at block 2 for 17", as if at
// her, and it hit the front foe for 51.
it("a blow of one she has thrown a bone is said to be the front foe's, for what it then takes from him", () => {
  let said = 0;
  for (const c of CASES.filter((x) => x.tier !== "boss")) {
    const f = foeFight([{ key: "wolf", full: 9000 }], [{ kind: "bone", tier: 2 }], { hard: true, sleeps: true, room: c.id }), s = told(c.id, f.s, observe(game, f.s), f.payload).end;
    if (!waits(s)) continue;
    const x = told(`${c.id}, the turn after`, s, observe(game, s), ""), hits = [...x.work, ...x.then].flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : []));
    for (const sign of x.turn.after.signs.filter((y) => y.turned === true)) {
      said++;
      expect([sign.takes, hits], x.where).toEqual([0, [sign.n]]);
      expect(signSaid(sign, { foe: () => "It", thing: () => "it" }), x.where).toBe(`It hits the front foe for ${sign.n}, not you.`);
    }
  }
  expect(said).toBeGreaterThan(0);
});

it("whoever flees as the boss falls is said to, with no number, and one who falls beside him is not", () => {
  for (const [hp, how] of [[1000, "fled"], [1, "killed"]] as const) {
    const f = foeFight([{ key: "wolf", hp }, { key: "tor", hp: 1 }], ["sledge"], { lit: true, meadow: true, room: fightId(7) }), wolf = f.foes[0]!, x = told(`a wolf of ${hp}`, f.s, observe(game, f.s), f.payload);
    expect(x.work.flatMap((e) => (e.e === "defeated" && (e.enemy as unknown as number) === wolf ? [e.how] : [])), x.where).toEqual([how]);
    for (const form of FORMS) {
      const page = draw({ inner: f.s, row: x.row }, form), fig = foeFigure(wolf);
      expect([page.includes(`data-after-flees="${fig}"`), valuesOf(page, VALUE.afterHp(fig))], `${x.where}, ${form}`).toEqual(how === "fled" ? [true, []] : [false, ["0"]]);
    }
  }
});

// Regression (a player on a phone, 2026-12-28): "-> 8" stood over the Great Tor's health and it fell, by its Cracks; and with both foes at
// "-> 0" The Geode's sign went back to what it throws with nothing laid.
it("a foe who falls before he can move, to the row or to his Cracks, has his move crossed out over him, and on a phone nothing left of him", () => {
  for (const key of ["tor", "wolf", "foreman", "geode"]) for (const by of ["row", "Cracks"] as const) for (const beside of [[], [{ key: "tor", hp: 90 }]]) {
    const f = foeFight([{ key, hp: by === "row" ? 1 : 90 }, ...beside], ["sledge", "pick"], { lit: true, before: (es) => void (by === "Cracks" && Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 90 })) });
    const x = told(`${key}, felled by ${by}, ${beside.length} beside him`, f.s, observe(game, f.s), f.payload), uid = f.foes[0]!, fig = foeFigure(uid);
    const fell = (of: readonly GameEvent[]): boolean => of.some((e) => e.e === "defeated" && (e.enemy as unknown as number) === uid);
    expect([fell(x.work), fell(x.then)], x.where).toEqual([by === "row", by !== "row"]);
    for (const form of FORMS) {
      const page = draw({ inner: f.s, row: x.row }, form), over = page.split(`data-head-of="${fig}"`)[1]!.split("data-head-of=")[0]!, plate = page.split(`data-plate-of="${fig}"`)[1]!.split("data-plate-of=")[0]!;
      expect(over, `${x.where}, ${form}: over him`).toContain('data-glyph="void"');
      if (form === "phone" || by === "row") expect(/data-(?:value-of="[^"]*after[^"]*"|after-cracks="[^"]*")[^>]*>(\d+)</.exec(plate)?.[1], `${x.where}, ${form}: what is left of him`).toBe("0");
    }
  }
});

// Regression (a player on a phone, 2026-12-28): a Digging Cairn on the first block dug 3 ore, and 7 in another fight, and nothing on the page had said so.
it("ore that is dug from another block than its own is told over whoever digs it: by a card laid, by one that stands, and of the last of it no more than is left", () => {
  for (const ore of [9, 1]) for (const cairn of ["claimcairn" as const, { stands: "claimcairn" as const }]) {
    const f = foeFight([{ key: "tor" }], [cairn, "brace", null], { lit: true, len: 5, before: (_, c) => void Object.assign(c.seam, { ore }) });
    const x = told(`${typeof cairn === "string" ? "laid" : "standing"}, ${ore} ore`, f.s, observe(game, f.s), f.payload), dug = x.work.reduce((n, e) => n + (e.e === "mech" && e.by === COURSE && e.ev === "dug" ? e.n : 0), 0);
    expect(dug, x.where).toBe(ore === 1 ? 1 : 2);
    for (const form of FORMS) {
      const page = draw({ inner: f.s, row: x.row }, form), over = words(page.split('data-marks-at="0"')[1]?.split("data-marks-at=")[0] ?? "");
      // On a desk the card laid says it itself.
      expect(typeof cairn === "string" && form === "desk" ? words(page.split(`data-laid="${f.uids[0]!}"`)[1]!) : over, `${x.where}, ${form}`).toMatch(typeof cairn === "string" && form === "desk" ? new RegExp(`Dig ${dug}\\b`) : new RegExp(`\\+ ?${dug}\\b`));
    }
  }
});

// Regression (a player on a phone, 2026-12-28): "+7" stood over the Digging Cairn, and 9 ore came, 2 of them by her Pick Strap.
it("ore a keepsake shakes loose beside a dig is counted over the block that digs, laid or standing", () => {
  const relic = keepsakeId("strap");
  for (const held of [[relic], []]) for (const cairn of ["claimcairn" as const, { stands: "claimcairn" as const }]) {
    const f = foeFight([{ key: "tor" }], [cairn, "brace", null], { lit: true, len: 5, before: (s, c) => void (Object.assign(c.seam, { ore: 9 }), Object.assign(s.run, { relics: held })) });
    const laid = typeof cairn === "string", x = told(`${held.length} held, ${laid ? "laid" : "standing"}`, f.s, observe(game, f.s), f.payload), loose = x.work.reduce((n, e) => n + (e.e === "mech" && e.by === COURSE && e.ev === "loosed" ? e.n : 0), 0);
    expect(loose, x.where).toBe(held.length * 2);
    // The dig takes 2: with what is shaken loose its sign says 4. On a desk a card laid says "Dig 2" itself, and the sign has the other 2.
    for (const form of FORMS) {
      const over = words(draw({ inner: f.s, row: x.row }, form).split('data-marks-at="0"')[1]?.split("data-marks-at=")[0] ?? "").match(/\+ ?(\d+)/)?.[1];
      expect(over, `${x.where}, ${form}`).toBe(laid && form === "desk" ? (loose === 0 ? undefined : "2") : `${2 + loose}`);
    }
  }
});

// 2026-12-12, 12-22, 12-24: a second wave walked in and "nothing had said the fight has one".
it("whoever comes in later stands on the page the turn before, by his kind and his health, and nobody is told who does not come", () => {
  const wrong: string[] = [], reach = { wave: 0, second: 0, noise: 0 }, deck = STARTER.map((k) => ({ k, tier: 1 }));
  /** The fight of a boss to whom a wolf has gone on ahead. */
  const waited = (caseId: string): GameState => {
    const was = fight(caseId, deck, [], 5), s: GameState = { ...was, run: { ...was.run, mech: { ...was.run.mech, [NOISE]: { act: was.run.act, count: 0, waits: { kind: "delve_wolf", level: 2 } } } }, screen: { screen: "board" } };
    startEncounter({ game, state: s, log: createLog(false) }, { caseId: caseId as CaseId, soured: false, street: null });
    return s;
  };
  for (const [where, first] of [...CASES.map((c) => [c.id, fight(c.id, deck, [], 5)] as const), ...CASES.filter((c) => c.tier === "boss").map((c) => [`${c.id} and a wolf`, waited(c.id)] as const)]) {
    let s = first;
    for (let t = 1; t <= 4 && waits(s); t++) {
      const seen = observe(game, s), { turn, enemies } = seen.screen as EncounterView, x = told(`${where} turn ${t}`, s, seen, "");
      const due = waitingOf({ obs: { ...x.o, row: [] }, shown: null, view: null } as never).filter((w) => (w.second === undefined ? w.from === "wave" || (w.from === "noise" && w.turns <= 1) : w.second.turn === turn + 1));
      for (const w of due) reach[w.second === undefined ? (w.from as "wave" | "noise") : "second"]++;
      // Whom a foe calls in, his own move says.
      const calls = enemies.flatMap((e) => (e.intent?.hesitate === true ? [] : (e.intent?.parts ?? []).flatMap((p) => (p.part === "arrives" ? p.arrivals.flatMap((a) => Array.from({ length: a.count }, () => a.enemy as string)) : []))));
      const came = [...x.work, ...x.then].flatMap((e) => (e.e === "arrived" && !((i) => i >= 0 && calls.splice(i, 1).length > 0)(calls.indexOf(e.def)) ? [`${e.def} ${e.hp}`] : []));
      if (due.map((w) => `${w.enemy} ${w.hp}`).sort().join() !== came.sort().join()) wrong.push(`${x.where}: told ${due.map((w) => `${w.enemy} ${w.hp}`)}, came ${came}`);
      s = x.end;
    }
  }
  expect(wrong).toEqual([]);
  expect(Object.entries(reach).filter(([, n]) => n === 0)).toEqual([]);
});

// LN87, LN106, LN167 (2026-12-10): "Light the Room seemed kind of broken. It didn't disappear sometimes."
it("the seam's face says before Work whether what lies on it will cover it: a light leaves its block, a wall stays", () => {
  for (const [room, kind] of [[2, "lightroom"], [9, "lamp"], [2, "wall"], [16, "wall"]] as const) {
    const inner = fight(fightId(room), STARTER.map((k) => ({ k, tier: 1 })), [], 3);
    if (inner.screen.screen !== "encounter") throw new Error("no fight");
    const uid = inner.screen.enc.piles.hand[0]!.uid, s: DelveState = { inner: { ...inner, run: { ...inner.run, deck: { ...inner.run.deck, [uid]: { ...inner.run.deck[uid]!, card: kindId(kind) } } } }, row: [] };
    const face = engine.observe(s).turn!.course.blocks.find((b) => b.face)!.at, laid = engine.step(s, KEY.lay(uid as unknown as number, face + 1 - KINDS[kind].width));
    if (!laid.ok) throw new Error(laid.reason);
    const page = draw(laid.state), at = page.indexOf(`data-marks-at="${face}"`), says = page.slice(at, at + 3000).includes(html(coverWords(KINDS[kind].name, false)));
    const x = told(`${kind} in room ${room}`, laid.state.inner, engine.observe(laid.state).inner, payloadOf(laid.state.row));
    const { beside } = engine.observe({ inner: x.end, row: [] }).turn!.course;
    expect([says, beside.some((b) => b.uid === (uid as unknown as number))], x.where).toEqual([kind === "wall", kind !== "wall"]);
  }
});

describe("what a foe does next to the course", () => {
  // As asked, 2026-12-25: on Hard the Gas Toad's gas takes two blocks a turn, and what it will do stands on the page a turn before.
  it("left alone, the gas takes the blocks the page showed, and goes off for the number the page showed a turn before", () => {
    const room = CASES.find((c) => c.tier === "boss" && c.enemies.some((e) => e.enemy === "delve_toad"))!.id;
    for (const hard of [false, true]) {
      let s: DelveState = { inner: foeFight([{ key: "toad" }], [], { hard, room, before: (es) => void (es.run.hp = es.run.maxHp = 999) }).s, row: [] }, told: number | null = null;
      for (let turn = 1; told === null; turn++) {
        const seen = (at: DelveState) => ((page) => ({ of: (cloud: string) => page.split(`data-gas="${cloud}"`).length - 1, flame: (whose: string) => ((n) => (n === undefined ? null : Number(n)))(new RegExp(`data-blast="${whose}" data-blast-n="(\\d+)"`).exec(page)?.[1]) }))(draw(at));
        const was = seen(s), r = engine.step(s, KEY.work);
        if (!r.ok || turn > 9) throw new Error("it never goes off");
        s = r.state;
        told = was.flame("later");
        const is = seen(s);
        expect(is.of("lies"), `turn ${turn}, hard: ${hard}`).toBe(was.of("lies") + was.of("next"));
        if (told !== null) expect(is.flame("her")).toBe(told);
      }
      const went = engine.step(s, KEY.work);
      expect(went.ok && s.inner.run.hp - went.state.inner.run.hp).toBe(told);
    }
  });

  // 2026-12-25, The Low Gallery on Hard: a card laid on the block hid the stone that falls there once the card has gone.
  it("a stone that will fall where a card lies is drawn over that card", () => {
    const f = foeFight([{ key: "delver2" }, { key: "hod" }], ["pick", "pick", { stands: { kind: "wall", health: 90 } }, "pick"], { hard: true, lit: true, len: 6, room: act3FightId(307) });
    for (const form of FORMS) expect([...draw({ inner: f.s, row: [...rowOf(f.payload)!] }, form).matchAll(/data-marks-at="(\d+)"[^>]*><span data-on-block="\1"/g)].map((m) => Number(m[1])).sort(), form).toEqual([0, 1]);
  });
});

// 2026-12-23: the sign on the run bar, beside the deck's: the hand the next fight deals, before and after each card taken.
it("before every fight of a run that takes every card, the page says how many cards it deals", () => {
  const greedy = (o: DelveObs): string => {
    const first = (...ts: readonly string[]) => ts.flatMap((t) => o.inner.legal.filter((l) => l.action.t === t)).at(0)?.key;
    return first("takeCard", "takeRelic", "buyCard", "removeCard", "leaveRelic", "leaveFence", "travel") ?? o.inner.legal[0]!.key;
  };
  const { states } = played(3, (o) => o.inner.run.act === 2 && o.inner.screen.view === "encounter", greedy), hands = new Set<number>();
  for (let i = 1; i < states.length; i++) {
    const [before, after] = [obsOf(states[i - 1]!), obsOf(states[i]!)];
    if (before.inner.screen.view === "encounter" || after.inner.screen.view !== "encounter" || after.inner.screen.turn !== 1) continue;
    const boots = after.inner.run.relics.some((r) => r.relic === keepsakeId("hobnails")) ? KEEP.hobnails.cards : 0, { hand } = foundNow(before);
    expect(after.inner.screen.hand.length - boots, `the hand at step ${i}`).toBe(hand);
    hands.add(hand);
  }
  const deals = states.filter((s) => dealsInCards(obsOf(s)));
  for (const s of [deals[0]!, deals.at(-1)!]) for (const form of FORMS) expect(draw({ inner: s, row: [] }, form)).toContain(`data-found-hand="${foundNow(obsOf(s)).hand}"`);
  expect(hands.size, "it grows on the way").toBeGreaterThan(1);
});
