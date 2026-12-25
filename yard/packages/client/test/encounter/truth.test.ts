// The screen tells the truth (audit 5.6 item 7; ui-v2 D21): ending the turn
// costs exactly the heart tag's HP, and each hit deals its chip's number, with
// any spend staged. The owner will not playtest, so what the screen shows must
// be what the rules do. Each reference state (hooks/reference.ts) is drawn as
// the page draws it, with nothing staged and with each legal spend staged, its
// chips and tag read back from the markup; then the same state ends its turn
// through core's own `step`, and every hit on Augie and every HP he loses in
// the enemy turn is compared with what was drawn. Played runs do the same at
// every legal spend of every end of turn, through the model the screen draws
// from (plan.ts on core's endTurnPlan).
//
// Why the old test missed the look's defects 1 to 3 (screen look 1,
// 2026-12-04): it checked the tag only at the spend the search player chose,
// and the chips only with nothing staged; the search player never fills "Talk
// terms", so a staged step that calls Big Sal in, a closing spend, and the
// "?" its forecast put on a certain number were never drawn. Now every legal
// spend is staged, a scripted player that fills steps plays the encounters
// (Talk terms among them), and the three cases are named below.

import { describe, expect, it } from "vitest";
import type { EncounterView, EndTurnPlan, EventBlock, Game, GameEvent, GameState, LegalAction, LogEntry, Observation } from "@yard/core";
import { actionId, enemyId, observe, parseSpendPayload, spendAction, step } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { REFERENCES, referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";
import { cellarSession, exampleSession, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore, readSave } from "../../src/shared/session/save.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { intentChips } from "../../src/encounter/chips.ts";
import type { ScreenPlan } from "../../src/encounter/plan.ts";
import { stageReach } from "../../src/stage/reach.ts";
import { EncounterFx } from "../../src/encounter/fx/fx.ts";
import { heartOf, plannedIntent } from "../../src/encounter/plan.ts";
import { testStore } from "../shared/store-runs.ts";
import { frameSessions } from "../shared/frames.ts";
import { BITER, bigStep, caseOf, edit, enemy, gameWith, skill, start } from "../../../protocol/test/truth/helpers.ts";
import { wayOut } from "../../../content-noir/test/verify/way-out.ts";
import { assets, frameAt, render, tagsWith } from "./helpers.ts";

/** What ending the turn did to Augie: every hit of the enemy turn on him (before Block) in order, and the HP he is down as his next turn draws its cards. */
type Landed = { readonly hits: readonly number[]; readonly lost: number };

const isBlock = (x: LogEntry): x is EventBlock => "block" in x && "children" in x;

function landed(events: readonly EventBlock[]): Landed {
  const hits: number[] = [];
  let lost = 0;
  let next = false;
  let drawn = false;
  let over = false;
  let traded = false;
  const walk = (entries: readonly LogEntry[], inTurn: boolean): void => {
    for (const x of entries) {
      if (isBlock(x)) walk(x.children, inTurn || x.block === "enemyTurn");
      else visit(x, inTurn);
    }
  };
  const visit = (e: GameEvent, inTurn: boolean): void => {
    if (e.e === "turnStarted") next = true;
    if (next && e.e === "cardMoved") drawn = true;
    // What he sleeps off once the case is over is the day's, not the turn's: Strand's second cuff ends it with 20 more health.
    if (e.e === "encounterEnded") over = true;
    // Changing places with the Man in the Glass is no blow: the page says it beside the tag, not in it.
    if (e.e === "mech" && e.ev === "trade") traded = true;
    if (inTurn && e.e === "hit" && e.target.unit === "player") hits.push(e.amount);
    if (!drawn && !over && e.e === "hp" && e.unit.unit === "player") {
      if (!traded) lost -= e.delta;
      traded = false;
    }
  };
  walk(events, false);
  // More health than he had is no loss: a case closed gives him some back.
  return { hits, lost: Math.max(0, lost) };
}

/**
 * The hits the page's chip rows draw for the coming enemy turn, read from its markup in the order the rows stand: each
 * row's chips, 2×n as n twice. A row marked just in (rule 54) is the turn after's, and is left out.
 */
function drawnHits(markup: string): Map<number, number[]> {
  const out = new Map<number, number[]>();
  let row: number | null = null;
  for (const m of markup.matchAll(/<[a-z]+\s[^>]*>/g)) {
    const tag = m[0];
    const of = tag.match(/data-intent-of="(\d+)"/);
    if (of !== null) {
      row = tag.includes('data-just-in="true"') ? null : Number(of[1]);
      if (row !== null) out.set(row, []);
    }
    const hit = tag.match(/data-chip-hit="(\d+)"/);
    const hits = tag.match(/data-chip-hits="(\d+)"/);
    if (hit !== null && hits !== null && row !== null) for (let k = 0; k < Number(hits[1]); k++) out.get(row)!.push(Number(hit[1]));
  }
  return out;
}

/** The tag the page draws, 0 for none, and whether it is a floor. */
function drawnTag(markup: string): { readonly loss: number; readonly floor: boolean; readonly unknown: string | null } {
  const tag = tagsWith(markup, {}).find((t) => t.includes("data-heart-tag="));
  if (tag === undefined) return { loss: 0, floor: false, unknown: null };
  return { loss: Number(tag.match(/data-heart-tag="(\d+)"/)![1]), floor: tag.includes('data-heart-floor="true"'), unknown: tag.match(/data-heart-unknown="([^"]+)"/)?.[1] ?? null };
}

/** The inner markup of the first element whose opening tag carries `attr`, or null. */
function innerOf(markup: string, attr: string): string | null {
  const at = markup.indexOf(attr);
  if (at < 0) return null;
  const open = markup.lastIndexOf("<", at);
  const tag = markup.slice(open + 1).match(/^[a-z]+/)![0];
  const start = markup.indexOf(">", at) + 1;
  let depth = 1;
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = start;
  for (let m = re.exec(markup); m !== null; m = re.exec(markup)) {
    depth += m[1] === "/" ? -1 : 1;
    if (depth === 0) return markup.slice(start, m.index);
  }
  return markup.slice(start);
}

/** The order symbols are said in (rule 1), a wild last. */
const ORDER = ["boot", "lens", "lips", "key", "book", "wild"];
const inOrder = (syms: readonly string[]): readonly string[] => [...syms].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));

/** The symbols the clip draws as held for a later beat, and those that go on no step, on the cards that show them and beside them ("wild" for a wild): struck, or on the yellow of the wild they earn (waste.ts `earnsOn`). */
function drawnPools(markup: string): { readonly held: readonly string[]; readonly lost: readonly string[] } {
  const syms = (inner: string | null, mark: string): string[] => (inner === null ? [] : [...inner.matchAll(new RegExp(`${mark}="([a-z]+)"`, "g"))].map((m) => m[1]!));
  return { held: syms(innerOf(markup, "data-held="), "data-pool-symbol"), lost: inOrder([...syms(markup, "data-struck-symbol"), ...syms(markup, "data-earns-symbol")]) };
}

/** What the end of turn held for a later beat and lost (rule 28), as the events of the player's end of turn say. */
function landedPools(events: readonly EventBlock[], heldBefore: { readonly symbols: readonly string[]; readonly wilds: number }): { readonly held: readonly string[]; readonly lost: readonly string[] } {
  let held: readonly string[] = [...heldBefore.symbols, ...Array.from({ length: heldBefore.wilds }, () => "wild")];
  const lost: string[] = [];
  const walk = (entries: readonly LogEntry[]): void => {
    for (const x of entries) {
      if (isBlock(x)) {
        if (x.block !== "enemyTurn") walk(x.children);
      } else if (x.e === "held") held = [...x.symbols, ...Array.from({ length: x.wilds }, () => "wild")];
      else if (x.e === "symbolsLost") lost.push(...x.symbols, ...Array.from({ length: x.wilds }, () => "wild"));
    }
  };
  walk(events);
  return { held, lost: inOrder(lost) };
}

/** The heart tag's visible text, or "" for none. */
function tagText(markup: string): string {
  const at = markup.indexOf("data-heart-tag=");
  if (at < 0) return "";
  const open = markup.lastIndexOf("<", at);
  let depth = 0;
  for (const m of markup.slice(open).matchAll(/<(\/?)span\b[^>]*>/g)) {
    depth += m[1] === "/" ? -1 : 1;
    if (depth === 0) return markup.slice(open, open + m.index!).replace(/<[^>]+>/g, "");
  }
  return markup.slice(open).replace(/<[^>]+>/g, "");
}

const endTurns = (o: Observation): LegalAction[] => o.legal.filter((l) => l.action.t === "endTurn");

/** The hits the screen's model draws for a plan, in the order the actors act (plan.ts plannedIntent, chips.ts). */
function modelHits(sp: ScreenPlan, enc: EncounterView): number[] {
  return sp.plan.actors.flatMap((a) => {
    // One just in (rule 54, 2026-12-06) sits the coming enemy turn out; his row is drawn as the turn after's, behind the
    // just-in mark (ChipRow), so none of its hits is among those that land.
    if (a.justIn) return [];
    const intent = a.unknown ? null : plannedIntent(sp, a);
    if (intent === null) return [];
    return intentChips(intent, { actor: a.statuses, you: enc.statuses, meter: enc.meter, steps: [] }).flatMap((c) => (c.hit === null ? [] : Array.from({ length: c.hit.hits }, () => c.hit!.perHit)));
  });
}

/**
 * Every legal spend of this end of turn, staged as the screen stages it and planned as the screen plans it, against
 * the real step on `state`: the tag is the HP lost (all of it when it is a floor), and the chips' hits, in the order the
 * actors act, are the hits that land. Returns how many spends it checked and how many brought someone in.
 */
function checkEveryEnd(game: Game, state: GameState, session: Session, at: string): { readonly ends: number; readonly arrivals: number; readonly closing: number } {
  const o = session.obs();
  if (o.screen.view !== "encounter") return { ends: 0, arrivals: 0, closing: 0 };
  const enc = o.screen;
  let ends = 0;
  let arrivals = 0;
  let closing = 0;
  for (const l of endTurns(o)) {
    if (l.action.t !== "endTurn") continue;
    const plan = session.plan(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst);
    expect(plan, `${at} ${l.key}: no plan for a legal end of turn`).not.toBeNull();
    const sp: ScreenPlan = { plan: plan!, staged: parseSpendPayload(l.action.payload)!.spend.length > 0 };
    const heart = heartOf(plan!, enc, (u) => `Enemy ${u}`, o.run.hp);
    // Rule 54: one just in who stands to act in the turn after shows that move, staged or not (trunk check A, defect 1:
    // a staged spend's arrival with a known move drew no chip at all).
    for (const a of plan!.actors) if (a.justIn && a.intent !== null && a.intent.nothing === null) expect(plannedIntent(sp, a), `${at} ${l.key}: a just-in move not drawn`).toBe(a.intent);
    const r = step(game, state, l.action);
    if (!r.ok) throw new Error("the real step refused a legal end of turn");
    const got = landed(r.events);
    const where = `${at} ${l.key}`;
    if (plan!.closes) {
      closing++;
      expect(heart, `${where}: a closing spend shows a tag`).toBeNull();
      expect(modelHits(sp, enc), `${where}: a closing spend shows hits`).toEqual([]);
      expect(got.hits, where).toEqual([]);
      continue;
    }
    arrivals += plan!.actors.filter((a) => a.arrival !== null).length;
    const loss = heart?.loss ?? 0;
    if (plan!.unknown.length > 0) {
      // A pick not yet rolled or a hidden intent is left out and named: what lands is at least the tag.
      expect(heart?.unknown.length, where).toBe(plan!.unknown.length);
      if (plan!.unknown.every((u) => u.why !== "unseenCard")) expect(got.lost, `${where}: under the tag's floor`).toBeGreaterThanOrEqual(Math.min(o.run.hp, loss));
    } else {
      // A tag past his HP kills him: he loses what he has (the end of turn arms in two presses, SPEC §6.8).
      expect(got.lost, `${where}: HP lost against the tag`).toBe(Math.min(o.run.hp, loss));
      if (got.lost < o.run.hp) expect(got.hits, `${where}: hits against the chips`).toEqual(modelHits(sp, enc));
    }
    ends++;
  }
  return { ends, arrivals, closing };
}

/** A player that fills steps: it ends the turn with the spend that fills the most (Talk terms among them), and otherwise plays every card that spend does not need, attacks at the weakest enemy first. */
function filler(session: Session): string {
  const o = session.obs();
  if (o.screen.view !== "encounter") throw new Error("the filler plays encounters only");
  if (o.screen.pending !== null) return o.legal[0]!.key;
  const score = (l: LegalAction): [number, number] => {
    if (l.action.t !== "endTurn") return [-1, -1];
    const p = session.plan(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst)!;
    return [p.landing.filled.filter((f) => !f.optional).length, p.landing.steps.reduce((n, s) => n + s.adds, 0)];
  };
  let best = endTurns(o)[0]!;
  let top = score(best);
  for (const l of endTurns(o)) {
    const s = score(l);
    if (s[0] > top[0] || (s[0] === top[0] && s[1] > top[1])) [best, top] = [l, s];
  }
  if (top[0] > 0 || best.action.t !== "endTurn") return best.key;
  const keep = new Set<number>(parseSpendPayload(best.action.payload)!.spend);
  const weakest = [...o.screen.enemies].sort((a, b) => a.hp - b.hp)[0]?.uid ?? null;
  const plays = o.legal.filter((l) => l.action.t === "play" && !keep.has(l.action.card));
  const pick = plays.find((l) => l.action.t === "play" && l.action.target === weakest) ?? plays.find((l) => l.action.t === "play" && l.action.target === null) ?? plays[0];
  return (pick ?? best).key;
}

/**
 * A player that kills first: every play at the weakest enemy, then any play with no target, then the end of turn that
 * places the most. It finds the look's defect 3 again (a Goon down when Big Sal calls the boys) since the regulars'
 * hallway numbers (tune-attrition, 2026-12-05) left the filler two Goons standing at every call.
 */
function killer(session: Session): string {
  const o = session.obs();
  if (o.screen.view !== "encounter") throw new Error("the killer plays encounters only");
  if (o.screen.pending !== null) return o.legal[0]!.key;
  const weakest = [...o.screen.enemies].sort((a, b) => a.hp - b.hp)[0]?.uid ?? null;
  const plays = o.legal.filter((l) => l.action.t === "play");
  const pick = plays.find((l) => l.action.t === "play" && l.action.target === weakest) ?? plays.find((l) => l.action.t === "play" && l.action.target === null);
  if (pick !== undefined) return pick.key;
  let best = endTurns(o)[0]!;
  let top = -1;
  for (const l of endTurns(o)) {
    if (l.action.t !== "endTurn") continue;
    const n = session.plan(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst)!.landing.steps.reduce((k, x) => k + x.adds, 0);
    if (n > top) [best, top] = [l, n];
  }
  return best.key;
}

/** A store showing a session, settled. */
function shown(session: Session): Store {
  const t = testStore();
  t.store.load(session);
  t.clock.advance(400);
  return t.store;
}

let heldSeen = 0;
let lostSeen = 0;

/**
 * With nothing staged and with each legal spend staged, each hit lands its chip's number, ending the turn costs the
 * heart tag's HP, and the symbols drawn held and lost are the ones held and lost.
 */
async function holdsAtEverySpend(label: string, game: Game, state: GameState): Promise<void> {
  await assets();
  const store = shown(new Session(game, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  const o = store.getSnapshot().obs!;
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  let staged = 0;
  for (const l of endTurns(o)) {
    if (l.action.t !== "endTurn") continue;
    store.setStaging(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst);
    const sizes = parseSpendPayload(l.action.payload)!.spend.length === 0 ? ([[1440, 900], [1024, 768]] as const) : ([[1440, 900]] as const);
    for (const [w, h] of sizes) {
      const markup = render(store, frameAt(w, h));
      const drawn = drawnHits(markup);
      const tag = drawnTag(markup);
      const r = step(game, state, l.action);
      if (!r.ok) throw new Error("refused");
      const after = landed(r.events);
      // No reference state hides an intent or brings in a pick, so every number is the whole truth.
      expect(tag.floor, `${label} ${l.key}`).toBe(false);
      expect(after.lost, `${label} ${l.key}: HP lost against the heart tag`).toBe(Math.min(o.run.hp, tag.loss));
      // Every row's hits in the order the rows act are the hits that land: the enemies left to right, then any arrival.
      expect(after.hits, `${label} ${l.key}: hits against the chips`).toEqual([...drawn.values()].flat());
      // Screen T1 (C4, 2026-12-04): what the staged spend will not place, drawn as symbols under the slots, is what
      // the end of turn holds for a later beat and loses (rule 28, ruling 10); with nothing staged, what is held now.
      const pools = drawnPools(markup);
      const real = landedPools(r.events, o.screen.held);
      if (parseSpendPayload(l.action.payload)!.spend.length > 0) {
        expect(pools.held, `${label} ${l.key}: held symbols drawn`).toEqual(real.held);
        expect(pools.lost, `${label} ${l.key}: lost symbols drawn`).toEqual(real.lost);
        heldSeen += pools.held.length;
        lostSeen += pools.lost.length;
      } else {
        expect(pools.lost, `${label}: nothing staged, nothing said of a loss`).toEqual([]);
        expect(pools.held, `${label}: nothing staged, what is held now`).toEqual([...o.screen.held.symbols, ...Array.from({ length: o.screen.held.wilds }, () => "wild")]);
      }
    }
    staged += parseSpendPayload(l.action.payload)!.spend.length > 0 ? 1 : 0;
  }
  expect(staged).toBeGreaterThan(0);
}

/**
 * The Ledger Cage with a way out after him, the page found and the Ragman standing alone: the open beat is his Defeat alone, so a spend holds
 * its boots and keys for the rag chute (rule 28, ruling 16, 2026-12-04: held only behind a Defeat). No reference state
 * has such a beat open, so held symbols are drawn here.
 */
function cageBehindTheDefeat(): GameState {
  return edit(start(wayOut, { case: "the_ledger_cage", deck: ["jab", "duck", "snoop", "jab", "duck", "case_file", "gumshoe", "jab", "duck", "snoop"] }), (c) => {
    const e = c.screen.screen === "encounter" ? c.screen.enc : null;
    if (e === null) throw new Error("not an encounter");
    for (const b of e.progress.beats.slice(0, 2)) for (const st of b.steps) Object.assign(st, { filled: true, placed: 3 });
    Object.assign(e.progress.beats[2]!.steps.find((st) => st.key === "dots_page")!, { filled: true, placed: 3 });
    e.enemies = e.enemies.filter((x) => x.enemy === "ragman");
  });
}

/** A boss or a hard case with every step done but his own: this much health, and so many symbols on him. */
function takesAny(id: string, man: string, his: string, hp: number, laid: number): GameState {
  const s = edit(start(noir, { case: id, deck: ["jab", "duck", "snoop", "case_file", "sweet_talk", "jab", "duck", "jab", "duck", "jab"], hp: 70 }), (c) => {
    const e = c.screen.screen === "encounter" ? c.screen.enc : null;
    if (e === null) throw new Error("not an encounter");
    for (const st of e.progress.beats.flatMap((b) => b.steps)) if (st.key !== his) Object.assign(st, { filled: true, placed: 3 });
    const he = e.enemies.find((x) => x.enemy === man)!;
    he.hp = hp;
    e.enemies = [he];
  });
  // A turn goes by, and with it his step has opened.
  const r = step(noir, s, spendAction([]));
  if (!r.ok) throw new Error("refused");
  return edit(r.state, (c) => { if (c.screen.screen === "encounter") c.screen.enc.progress.beats.flatMap((b) => b.steps).find((x) => x.key === his)!.placed = laid; });
}

describe("the screen tells the truth (audit 5.6 item 7)", () => {
  for (const ref of REFERENCES) {
    it(`${ref.id}: with nothing staged and with each legal spend staged, each hit lands its chip's number, ending the turn costs the heart tag's HP, and the symbols drawn held and lost are the ones held and lost`, async () => {
      await holdsAtEverySpend(ref.id, referenceGame(ref.id), referenceState(ref.id));
    });
  }

  it("the Ledger Cage behind the Ragman's Defeat: the same, where a spend holds symbols for the chute", async () => {
    await holdsAtEverySpend("the cage behind the Defeat", wayOut, cageBehindTheDefeat());
  });

  // docs/yard/four-dollars/fights.md, rule 4: what a spend leaves to go is what it leaves, and it closes the case where it says 0.
  it("Captain Royce with every other step full: the same, and the number over him is what each spend leaves to go", async () => {
    const state = takesAny("captain_royce", "captain_royce", "defeat_captain_royce", 48, 6);
    await holdsAtEverySpend("any symbol on Royce", noir, state);
    const store = shown(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    const left = (markup: string, attr: string): number | null => { const m = new RegExp(`${attr}="(\\d+)"`).exec(markup); return m === null ? null : Number(m[1]); };
    const said: (number | null)[] = [];
    for (const l of endTurns(store.getSnapshot().obs!)) {
      if (l.action.t !== "endTurn") continue;
      const { spend, optionalFirst } = parseSpendPayload(l.action.payload)!;
      store.setStaging(spend, optionalFirst);
      const markup = render(store, frameAt(1440, 900));
      expect(left(markup, "data-laid-sign")).toBe(2);
      const r = step(noir, state, l.action);
      if (!r.ok) throw new Error("refused");
      const after = r.state.screen.screen === "encounter" ? observe(noir, r.state).screen : null;
      const toGo = after?.view === "encounter" ? after.enemies.find((e) => e.enemy === "captain_royce")!.lays!.toGo : 0;
      expect(left(markup, "data-laid-sign-then") ?? 2, l.key).toBe(toGo);
      said.push(toGo);
    }
    expect([...new Set(said)].sort()).toEqual([0, 1, 2]);
  });

  // Regression (seen on film, 2026-12-24): what he had no more room for hung over the clip under CASE CLOSED.
  it("Captain Royce closed with more symbols than he asks: none of them is left in the air once he is down", async () => {
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.load(new Session(noir, takesAny("captain_royce", "captain_royce", "defeat_captain_royce", 48, 7), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(1000);
    store.timeline.finish();
    const fx = new EncounterFx(store, () => ({ x: 100, y: 100, w: 20, h: 20 }));
    const hand = (store.getSnapshot().obs!.screen as EncounterView).hand;
    fx.setScene(store.getSnapshot().obs!.screen as EncounterView, () => null, { x: 470, y: 400 }, { w: 152, h: 212 });
    const spend = [...hand].sort((a, b) => b.symbols.length - a.symbols.length).slice(0, 2);
    expect(spend.flatMap((c) => c.symbols).length).toBeGreaterThan(1);
    store.setStaging(spend.map((c) => c.uid), false);
    store.press(store.endTurnKey()!);
    const waits = () => fx.active().filter((it) => it.kind === "token" && it.step === null).length;
    let most = 0, over = -1, still = 0;
    for (let t = 0; t < 5000 && store.timeline.busy(); t += 20) {
      clock.advance(20);
      most = Math.max(most, waits());
      if (over < 0 && fx.getEnding() !== null) over = t;
      if (over >= 0 && t > over + 400) still = Math.max(still, waits());
    }
    expect(most).toBeGreaterThan(1);
    expect(over).toBeGreaterThanOrEqual(0);
    expect(still).toBe(0);
  });

  // Regression (found on film, 2026-12-24): the symbols laid on him flew to his step's tile in the file, at the other end of the page from the man who went down.
  it("the symbols laid on Captain Royce fly to his chest", async () => {
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.load(new Session(noir, takesAny("captain_royce", "captain_royce", "defeat_captain_royce", 48, 6), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(1000);
    store.timeline.finish();
    const screen = store.getSnapshot().obs!.screen as EncounterView;
    const him = screen.enemies.find((e) => e.enemy === "captain_royce")!.uid;
    stageReach(store).set({ step: () => 0, dash: () => 0, hand: () => null, face: () => null, struck: () => null, wall: () => null, hip: () => null, walks: () => null, strolls: () => 0, leaves: () => [], enters: () => {}, foot: () => null, chest: (who) => (who === him ? { x: 1200, y: 420, w: 120, h: 400, side: -1 } : null) });
    const fx = new EncounterFx(store, () => ({ x: 100, y: 100, w: 20, h: 20 }));
    fx.setScene(screen, () => null, { x: 470, y: 400 }, { w: 152, h: 212 });
    store.setStaging([...screen.hand].sort((a, b) => b.symbols.length - a.symbols.length).slice(0, 2).map((c) => c.uid), false);
    store.press(store.endTurnKey()!);
    const ends = new Map<string, readonly [number, number]>();
    for (let t = 0; t < 5000 && store.timeline.busy(); t += 20) {
      clock.advance(20);
      for (const it of fx.active()) if (it.kind === "token" && it.flight !== null) ends.set(it.id, [it.flight.to.x + it.flight.to.w / 2, it.flight.to.y + it.flight.to.h / 2]);
    }
    expect(ends.size).toBeGreaterThan(1);
    expect([...new Set([...ends.values()].map(String))]).toEqual(["1200,420"]);
  });

  it("Victor with every other step full: UNDO brings back his health, what lies on him and the case closed on him, and a reload shows each as it was", () => {
    const kept = memoryStore();
    const at = takesAny("three_minutes_with_victor", "victor", "beat_victor", 48, 6);
    const state: GameState = { ...at, run: { ...at.run, difficulty: "regular" } };
    const session = new Session(noir, state, { mode: "run", store: kept, profile: NEW_CLIENT_PROFILE });
    const reloads = () => { const l = readSave(kept, noir); expect(l.kind === "ok" ? observe(noir, l.envelope.state) : l.kind).toEqual(session.obs()); };
    const press = (key: string) => { const was = session.obs(); expect(session.act(key).ok, key).toBe(true); reloads(); return was; };
    const goesBackTo = (was: Observation) => { expect(session.undo()).toBeTruthy(); expect(session.obs()).toEqual(was); reloads(); };
    goesBackTo(press(session.obs().legal.find((l) => l.action.t === "play" && l.action.target !== null)!.key));
    const closes = endTurns(session.obs()).find((l) => { const r = step(noir, state, l.action); return r.ok && r.state.screen.screen !== "encounter"; })!;
    const stood = press(closes.key);
    expect(session.obs().screen.view).not.toBe("encounter");
    goesBackTo(stood);
  });

  // Regression (found on the page, 2026-12-24): the slot of what would stop him stood beside the pause of one whom the card just put on the case makes Hesitate.
  it("whoever will Hesitate for the step your pitch fills has no slot for a card that stops him: Matron Pruce and her charts", () => {
    const first = step(noir, start(noir, { case: "the_quiet_house", deck: Array<string>(12).fill("case_file"), hp: 70 }), spendAction([]));
    if (!first.ok) throw new Error("refused");
    const s = edit(first.state, (c) => { if (c.screen.screen === "encounter") for (const st of c.screen.enc.progress.beats.flatMap((b) => b.steps)) if (st.key === "the_charts") st.placed = (st.def.goals.find((g) => g.goal === "symbols") as { count: number }).count - 1; });
    const { screen } = observe(noir, s);
    if (screen.view !== "encounter") throw new Error("not in the fight");
    const store = shown(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    const slot = `data-answer-of="${screen.enemies.find((e) => e.answer?.symbol === "key")!.uid}"`;
    expect(render(store, frameAt(1440, 900))).toContain(slot);
    store.setStaging([screen.hand[0]!.uid], false);
    expect(render(store, frameAt(1440, 900))).not.toContain(slot);
  });

  it("draws held and lost symbols somewhere among those states' spends", () => {
    expect(heldSeen, "held symbols drawn").toBeGreaterThan(0);
    expect(lostSeen, "lost symbols drawn").toBeGreaterThan(0);
  });

  it("holds at every legal spend of every end of turn of the recorded fight states and of encounters a player that fills steps plays", () => {
    let ends = 0;
    let arrivals = 0;
    let closing = 0;
    const add = (c: { readonly ends: number; readonly arrivals: number; readonly closing: number }) => {
      ends += c.ends;
      arrivals += c.arrivals;
      closing += c.closing;
    };
    // Every fight state real play recorded (loops/frames.jsonl: each Act 1 case's beats, tells, waves in, rows of one to
    // nine, Drunk 0 to 10), each with every legal spend.
    for (const { frame, session, obs } of frameSessions((o) => o.screen.view === "encounter" && o.screen.pending === null)) add(checkEveryEnd(noir, frame.save, session, `${frame.id} (${obs.screen.view === "encounter" ? obs.screen.case.name : ""})`));
    // The cases a run seldom reaches, from their first turn to their end: Big Sal's office (Talk terms calls him in),
    // the Ledger Cage (Read the debts sends the Debtors out) and the wine cellar (the drain).
    for (const id of ["v2-sal", "v2-boss", "v2-cellar-open"] as const) add(playEncounter(id));
    expect(ends).toBeGreaterThan(400);
    expect(closing).toBeGreaterThan(5);
    // A spend that brings someone in who acts: the case the old screen missed.
    expect(arrivals).toBeGreaterThan(0);
  });
});

/** The cellar with a card of the hand just played that asks something, on the first turn somebody there swings. */
function askedMidTurn(): Session {
  for (const emptyTurns of [0, 1, 2, 3]) {
    const cellar = () => cellarSession(noir, { shuffles: 1, emptyTurns });
    for (const l of cellar().obs().legal.filter((x) => x.action.t === "play")) {
      const s = cellar();
      if (!s.act(l.key).ok) throw new Error("refused");
      const { screen } = s.obs();
      if (screen.view === "encounter" && screen.pending !== null && screen.incoming.afterBlock > 0) return s;
    }
  }
  throw new Error("no card of the cellar's hands asks anything while somebody swings");
}

describe("the heart tag with a choice pending", () => {
  // Regression (act1.spec's won run, step 61, 2026-12-04): with a scry's placement pending no end of turn is legal, so
  // the plan was null and the tag went, while the observation's Incoming still said what the enemy turn takes.
  it("still says what the observation's Incoming says, from the plan with no spend", async () => {
    await assets();
    const session = askedMidTurn();
    const after = session.obs();
    if (after.screen.view !== "encounter" || after.screen.pending === null) throw new Error("no choice pending");
    expect(after.legal.some((l) => l.action.t === "endTurn")).toBe(false);
    const store = shown(session);
    const tag = drawnTag(render(store));
    expect(tag.loss).toBe(after.screen.incoming.lost);
    expect(tag.loss).toBeGreaterThan(0);
  });
});

/** Plays a reference state's encounter to its end with the filler, checking every legal spend of every end of turn. */
function playEncounter(id: ReferenceId): { readonly ends: number; readonly arrivals: number; readonly closing: number } {
  const game = referenceGame(id);
  const session = referenceSession(id);
  let mirror = referenceState(id);
  const out = { ends: 0, arrivals: 0, closing: 0 };
  for (let i = 0; i < 400; i++) {
    const o = session.obs();
    if (o.screen.view !== "encounter") break;
    if (o.screen.pending === null) {
      const c = checkEveryEnd(game, mirror, session, `${id} turn ${o.screen.turn}`);
      out.ends += c.ends;
      out.arrivals += c.arrivals;
      out.closing += c.closing;
    }
    const c = session.act(filler(session));
    if (!c.ok) throw new Error(`${id}: refused`);
    const m = step(game, mirror, c.action, { events: false });
    if (!m.ok) throw new Error("mirror refused");
    mirror = m.state;
  }
  return out;
}

/** Big Sal's office (the real case, ruling 12's "Talk terms, or put Sal down"), played by the filler from its first turn. */
function salOffice(): { readonly session: Session; mirror: GameState } {
  return { session: referenceSession("v2-sal"), mirror: referenceState("v2-sal") };
}

describe("the look's three cases (screen look 1, 2026-12-04)", () => {
  // Defect 1: with Talk terms staged the tag read −3 and the end of turn took 15, because the step's on-fill calls Big
  // Sal in and he acted at once, with his pattern's fixed opener. Since rule 54 (2026-12-06, BRIEF 5.8) one who comes in
  // during your turn is just in and acts only in the enemy turn after, so the tag leaves his Shakedown out.
  it("defect 1: Talk terms staged brings Big Sal in just in, and the tag is what lands, his Shakedown not among it", async () => {
    await assets();
    const { session, mirror } = salOffice();
    const store = shown(session);
    const o = store.getSnapshot().obs!;
    const talk = endTurns(o).find((l) => l.action.t === "endTurn" && session.plan(parseSpendPayload(l.action.payload)!.spend, false)!.landing.filled.some((f) => f.step === "talk_terms"));
    expect(talk, "a spend that fills Talk terms on turn 1").toBeDefined();
    if (talk === undefined || talk.action.t !== "endTurn") return;
    store.setStaging(parseSpendPayload(talk.action.payload)!.spend, false);
    const sal = session.plan(parseSpendPayload(talk.action.payload)!.spend, false)!.actors.filter((a) => a.arrival?.enemy === "big_sal");
    expect(sal.map((a) => [a.acts, a.justIn, a.hits])).toEqual([[false, true, 0]]);
    const markup = render(store);
    const tag = drawnTag(markup);
    expect(tag.floor).toBe(false);
    // He walks in behind the just-in mark with his move for the turn after (trunk check A, 2026-12-07, defect 1: his
    // row was drawn with no chip at all).
    const row = innerOf(markup, 'data-arrival-of="big_sal"');
    expect(row, "Big Sal's row").not.toBeNull();
    expect(tagsWith(markup, { "data-arrival-of": "big_sal" })[0]).toContain('data-just-in="true"');
    expect(row).toContain("data-just-in-mark=");
    expect(row).toMatch(/data-chip-hit="\d+"/);
    const r = step(noir, mirror, talk.action);
    if (!r.ok) throw new Error("refused");
    const after = landed(r.events);
    expect(after.lost).toBe(tag.loss);
    expect(after.hits).toEqual([...drawnHits(markup).values()].flat());
  });

  // Defect 2: with a closing spend staged every chip still showed a hit that would not land.
  it("defect 2: with a closing spend staged everybody pauses, and the tag, the hatch and the tell are gone", async () => {
    await assets();
    // The wine cellar's executable example before its last action, which closes the case (SPEC §11.1 beat 10).
    const t = testStore();
    const before = exampleSession(noir, "wine-cellar", wineCellarExample.script.filter((st) => "act" in st).length - 1);
    t.store.load(before);
    t.clock.advance(400);
    const closing = endTurns(t.store.getSnapshot().obs!).find((l) => l.action.t === "endTurn" && before.plan(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst)?.closes === true);
    expect(closing).toBeDefined();
    if (closing === undefined || closing.action.t !== "endTurn") return;
    let markup = render(t.store);
    expect([...drawnHits(markup).values()].flat().length).toBeGreaterThan(0);
    t.store.setStaging(parseSpendPayload(closing.action.payload)!.spend, parseSpendPayload(closing.action.payload)!.optionalFirst);
    markup = render(t.store);
    expect([...drawnHits(markup).values()].flat()).toEqual([]);
    // Nothing acts after the case closes (rule 39): over every head and in the room stands the pause, and nothing else.
    const signs = tagsWith(markup, {}).flatMap((t) => (/^<[a-z]+[^>]* data-chip-sym="([^"]*)"/.exec(t)?.[1] ?? []));
    expect(new Set(signs)).toEqual(new Set(["hesitate"]));
    expect(drawnTag(markup).loss).toBe(0);
    expect(markup).not.toContain("data-hp-loss=");
    expect(markup).not.toContain("data-tell=");
    expect(markup).toContain("CLOSE THE CASE");
  });

  // Defect 3: after a kill made Sal's Call the Boys do something, the tag read −2? and took exactly 2: the forecast cut at
  // the arrival in the enemy turn, who acts only next turn. A "?" may stand only where a part truly cannot be known.
  it("defect 3: an arrival in the enemy turn, who acts only next turn, puts no unknown on the tag", async () => {
    await assets();
    const start = salOffice();
    const session = start.session;
    let mirror = start.mirror;
    let calls = 0;
    for (let i = 0; i < 400 && session.obs().screen.view === "encounter"; i++) {
      const o = session.obs();
      if (o.screen.view !== "encounter") break;
      const summons = [...o.screen.enemies.map((e) => e.intent), o.screen.scene.intent].some((x) => x?.parts.some((p) => p.part === "arrives" && p.arrivals.some((a) => a.count > 0)) === true);
      if (o.screen.pending === null && summons) {
        for (const l of endTurns(o)) {
          if (l.action.t !== "endTurn") continue;
          const plan: EndTurnPlan = session.plan(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst)!;
          if (plan.closes || plan.actors.some((a) => a.arrival !== null)) continue;
          calls++;
          expect(plan.unknown, `turn ${o.screen.turn} ${l.key}`).toEqual([]);
          const store = shown(session);
          store.setStaging(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst);
          const markup = render(store);
          expect(drawnTag(markup).floor, `turn ${o.screen.turn} ${l.key}: the tag marked as a floor`).toBe(false);
          // What a player sees: no "?" on the tag (the old screen drew "−2?" here on 19 of 22 such tags, measured).
          expect(tagText(markup), `turn ${o.screen.turn} ${l.key}`).not.toContain("?");
        }
        checkEveryEnd(noir, mirror, session, `Big Sal turn ${o.screen.turn}`);
      }
      const c = session.act(killer(session));
      if (!c.ok) throw new Error("refused");
      const m = step(noir, mirror, c.action, { events: false });
      if (!m.ok) throw new Error("mirror refused");
      mirror = m.state;
    }
    expect(calls, "Call the Boys bringing a Goon in the enemy turn").toBeGreaterThan(0);
  });

  // Before rule 54 (2026-12-06, BRIEF 5.8) the Swinger the spend brings in acted at once with a move not yet picked, so
  // the tag said "At least −3" and named him. Now he comes in just in and lands nothing this turn: nothing is unknown.
  it("a spend's arrival whose move is a pick not yet rolled is just in: the tag is the Biter's 3, whole, and his chip says he waits", async () => {
    await assets();
    const g = pickGame();
    const state = start(g, { case: "truth_call_picks", deck: ["truth_talk", ...Array<string>(9).fill("duck")] });
    const store = shown(new Session(g, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    store.setStaging([1 as never], false);
    const markup = render(store);
    const tag = drawnTag(markup);
    expect(tag).toEqual({ loss: 3, floor: false, unknown: null });
    // The arrival's chip over his waiting figure is his face and the hidden glyph, with no number, and says he waits.
    const row = tagsWith(markup, { "data-arrival-of": "truth_swinger" });
    expect(row).toHaveLength(1);
    expect(row[0]).toContain("comes in and waits");
    expect(markup).toContain('data-chip-sym="hidden"');
    expect(markup).not.toMatch(/data-heart-tag="\d+"[^>]*>[^<]*\?/);
  });
});

describe("one just in (rule 54; BRIEF 5.8)", () => {
  // Regression (trunk check A, 2026-12-07, defect 1): an enemy who came in during your turn had his move drawn as this
  // turn's hit, unmarked, while the heart tag rightly left him out (run/expert/regular/1056038/572, the Guest from
  // Below; run/greedy/regular/1058362/121, a Ragpicker). Every recorded fight state with one just in, nothing staged.
  it("is drawn behind the just-in mark with his move as the turn after's, every other row unmarked, and the tag leaves him out", async () => {
    await assets();
    let seen = 0;
    for (const { frame, session, obs } of frameSessions((o) => o.screen.view === "encounter" && o.screen.pending === null && o.screen.enemies.some((e) => e.justIn))) {
      if (obs.screen.view !== "encounter") continue;
      const enc = obs.screen;
      const markup = render(shown(session));
      for (const e of enc.enemies) {
        if (e.intent === null && !enc.intentsHidden) continue;
        const row = tagsWith(markup, { "data-intent-of": String(e.uid) }).filter((t) => !t.includes("data-arrival-of="));
        expect(row, `${frame.id}: enemy ${e.uid}'s row`).toHaveLength(1);
        expect(row[0]!.includes('data-just-in="true"'), `${frame.id}: enemy ${e.uid}'s row marked just in`).toBe(e.justIn);
        if (!e.justIn) continue;
        seen++;
        const inner = innerOf(markup, `data-intent-of="${e.uid}"`)!;
        expect(inner, `${frame.id}: enemy ${e.uid}'s mark`).toContain('data-just-in-mark="true"');
        const chips = [...inner.matchAll(/<span\b[^>]*data-chip-sym="[^"]*"[^>]*>/g)].map((m) => m[0]);
        expect(chips.length, `${frame.id}: enemy ${e.uid}'s chips`).toBeGreaterThan(0);
        for (const c of chips) expect(c, `${frame.id}: enemy ${e.uid}'s chip`).toContain('data-chip-later="true"');
      }
      expect(drawnTag(markup).loss, `${frame.id}: the tag`).toBe(Math.max(0, enc.incoming.lost));
    }
    expect(seen, "enemies just in among the recorded states").toBeGreaterThan(0);
  });
});

/** A case whose step's on-fill calls in one enemy whose move is a pick (rule 48), beside a Biter. */
function pickGame(): Game {
  const swing = { id: actionId("truth_swing"), name: "Swing", effect: [{ op: "attack", amount: 6, times: 1 }] } as const;
  const jab = { id: actionId("truth_jab"), name: "Jab", effect: [{ op: "attack", amount: 2, times: 1 }] } as const;
  const swinger = { ...enemy("truth_swinger", "Swinger", 30, []), pattern: { actions: [swing, jab], opener: [], then: { kind: "pick", options: [{ action: swing.id, weight: 1, notTwice: false }, { action: jab.id, weight: 1, notTwice: false }] }, swaps: [] } };
  const kase = {
    ...caseOf("truth_call_picks", { enemies: [BITER], steps: [{ key: "talk", goals: [{ goal: "symbols", accepts: ["lips"], count: 1 }] as never, onFill: [{ op: "call" }] }, bigStep()] }),
    waves: [{ enemies: [{ enemy: enemyId("truth_swinger"), cast: null, ownStep: null }], turn: null, waits: { x: 0.6, lift: 0.1 } }],
  };
  return gameWith({ cards: [skill("truth_talk", ["lips"], [])], enemies: [swinger as never], cases: [kase as never] });
}
