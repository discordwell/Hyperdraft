// The numbers the page shows before END TURN are what END TURN does (the owner, 2026-12-21: "precise combat
// calculations"; BRIEF's preview-equals-fight). Over positions the sim's players reach, the client's preview of the
// planned turn (turn.tsx `outcomeOf`, its `after`: each striker's strike as it lands, what each follower eats and takes
// and whether it dies, each foe's loss, health and death and what it eats, Maren's health, the fall, and each strike of
// the hunt's turn with its guards and what reaches her) is held to the turn as the engine plays it: the same reader
// (`afterOf`) on the engine's own end of the turn and hunt's turn on the real state, its piles and its seed, which is
// held to the step's own events; and each death and each health against the step's result. Where the preview says a
// part cannot be known (a dark strike), that part is not held to it.
//
// The positions: a run of the sim's player, and random fights of all three acts with any cards and orders (test/loose.ts),
// as many as there are keepsakes, so every keyword and every keepsake is met. Every card, foe and number is read from the
// pack. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/after.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EventLog, GameEvent, GameState, LogEntry, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, encSim, endTurnThroughEnemyTurn, step as coreStep } from "../../../../packages/core/src/index.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { foeOf } from "../../mechanics/fall/data.ts";
import { has, theHunter } from "../../mechanics/fall/floor.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { isAfterField } from "../facts.tsx";
import { live } from "../board/live.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { fallOf } from "../../mechanics/state.ts";
import type { FallEv, Keyword, OwnWord, Told, ToldOf } from "../../mechanics/types.ts";
import { FALL, FALL_EV, payloadText } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import type { After, FallPayload, Outcome, PgState, Shape } from "../shape.tsx";
import { VALUE, mechOf } from "../shape.tsx";
import { dice, loose, looseOrders } from "./loose.ts";
import { afterOf, orderOf, outcomeOf, played, problemIn, quiet } from "../turn.tsx";

const start = (seed: number): PgState => engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);

/** The states of a run the sim's `bot` plays from `s0`. */
function statesFrom(s0: PgState, bot: BotKind, cap: number): PgState[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: PgState[] = [];
  let s = s0;
  while (out.length < cap) {
    const keys = player.next(s);
    if (keys.length === 0) return out;
    for (const key of keys) {
      out.push(s);
      const r = engine.step(s, key);
      if (!r.ok) return out;
      s = r.state;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}

/** Every keyword the pool's cards carry, by its kind, and a card with each. */
const KEYWORDS: ReadonlyMap<Keyword["kw"], string> = (() => {
  const out = new Map<Keyword["kw"], string>();
  for (const [id, c] of Object.entries(game.content.cards)) {
    const faces = ((c as { readonly mech?: { readonly fall?: { readonly faces?: readonly { readonly keywords?: readonly Keyword[] }[] } } }).mech?.fall?.faces ?? []);
    for (const k of faces[0]?.keywords ?? []) if (!out.has(k.kw)) out.set(k.kw, id);
  }
  return out;
})();

/** Every keepsake the pool gives. */
const KEEPSAKES: readonly RelicId[] = Object.keys(game.content.relics) as RelicId[];

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
const blocks = (log: readonly LogEntry[], names: readonly string[]): GameEvent[] => log.flatMap((x) => ("block" in x && names.includes(x.block) ? flat(x.children) : []));

/** What a turn's end and the hunt's turn tell, and where in that the hunt's turn begins. */
type EndTold = Pick<Outcome, "told" | "hunt">;

/** The turn as the engine plays it on the real state: its own end of the turn and hunt's turn, read by `afterOf` with each striker's own working. */
function played_(inner: GameState, d: FallPayload, strikers: Outcome["strikers"]): { readonly after: Omit<After, "hidden">; readonly events: readonly GameEvent[]; readonly left: ReadonlySet<number>; readonly run: EndTold } {
  const events: GameEvent[] = [];
  const told: Told[] = [];
  const log: EventLog = {
    enabled: true,
    emit(e) {
      events.push(e);
      if (e.e === "mech" && e.by === FALL) told.push({ ...((e.about?.own as unknown as ToldOf | undefined) ?? { cause: { by: "rule", key: e.ev } }), ev: e.ev as FallEv, n: e.n });
    },
    open() {},
    close() {},
    take: () => [],
  };
  const state = cloneState(inner);
  let hunt: number | null = null;
  endTurnThroughEnemyTurn(encSim({ game: played(inner), state, log }), payloadText(d), undefined, () => (hunt = told.length));
  const left = new Set(told.flatMap((t) => ((t.ev === FALL_EV.leave || t.ev === FALL_EV.rise) && t.who !== undefined && "f" in t.who ? [t.who.f] : [])));
  return { after: afterOf(quiet(inner), { told, hunt, after: state }, strikers), events, left, run: { told, hunt } };
}

/**
 * What the turn's end alone does: each follower's strike, meal and death there, and each foe's death there. A meal of the
 * hunt's turn is left out: a practised Tripod Fish eats of what a guard sunk by a dark strike drops.
 */
function endOf(a: Omit<After, "hidden">, { told, hunt }: EndTold): unknown {
  const eats = (id: number): number => told.slice(0, hunt ?? told.length).reduce((n, t) => n + ((t.ev === FALL_EV.eat || t.ev === FALL_EV.gulp) && t.who !== undefined && "f" in t.who && t.who.f === id ? t.n : 0), 0);
  return {
    followers: Object.fromEntries(Object.entries(a.followers).map(([id, f]) => [id, { strike: f.strike, eats: eats(Number(id)), end: f.dies === "end" }])),
    foes: Object.fromEntries(Object.entries(a.foes).map(([uid, f]) => [uid, f.dies === "end"])),
  };
}

/** The positions: turns at rest (no spend step), her stones chosen: a run of the sim's, and a few of each random fight's. */
const every = <T,>(xs: readonly T[], n: number): readonly T[] => (xs.length <= n ? xs : Array.from({ length: n }, (_, i) => xs[Math.floor((i * xs.length) / n)]!));
const atRest = (s: PgState): boolean => !s.spending && engine.observe(s).turn?.outcome != null;
const FIGHTS = Number(process.env["SEEDS"] ?? KEEPSAKES.length + 4);
const turns: readonly { readonly s: PgState; readonly from: number }[] = [
  ...every(statesFrom(start(1), "greedy", 200).filter(atRest), 40).map((s) => ({ s, from: 0 })),
  ...Array.from({ length: FIGHTS }, (_, i) => every([...loose(i + 1, 6)].filter(atRest), 12).map((s) => ({ s, from: i + 1 }))).flat(),
];

/** The drafts held at a position: the one the page sets, and others at random, every follower given one of the orders it may take. */
function draftsAt(s: PgState, seed: number): FallPayload[] {
  const r = dice(seed);
  return [s.draft!, ...Array.from({ length: 4 }, () => looseOrders(r, s).draft!)].filter((d) => problemIn(quiet(s.inner), d) === null);
}

/** The rules by which a hunter takes less of a hit than is thrown at it. */
const TAKES_LESS: ReadonlySet<string | undefined> = new Set<OwnWord>(["cap", "jets", "smallest", "wards", "curls"]);
const ownWordOf = (es: ReturnType<typeof quiet>): string | undefined => es.enc.enemies.map((e) => foeOf(es.game, e.enemy)?.own?.word).find((w) => w !== undefined);

describe("the numbers on the board before END TURN", () => {
  it("are what the engine's turn does, over the sim's positions, every keyword and keepsake met", () => {
    let held = 0;
    let unknown = 0;
    let falls = 0;
    const kwMet = new Set<string>();
    const keptMet = new Set<string>();
    const seen = { strikes: 0, blocked: 0, eats: 0, takes: 0, followerDies: 0, foeDies: 0, guards: 0, reaches: 0 };
    for (const [i, { s, from }] of turns.entries()) {
      const es = quiet(s.inner);
      for (const d of draftsAt(s, i)) {
        const at = `fight ${from}, turn ${es.enc.turn}: ${payloadText(d)}`;
        const o = outcomeOf(s.inner, d);
        expect(o, at).not.toBeNull();
        const shown = o!.after;
        const truth = played_(s.inner, d, o!.strikers);
        // The engine's own end of the turn on the real state is the step's: the same events in the same order.
        const st = coreStep(played(s.inner), s.inner, { t: "endTurn", payload: payloadText(d) });
        if (!st.ok) throw new Error(`the engine refuses ${payloadText(d)}`);
        const stepped = blocks(st.events as unknown as LogEntry[], ["endTurn", "enemyTurn"]);
        expect(JSON.stringify(truth.events)).toBe(JSON.stringify(stepped));
        // Each death and each health against the step's result: a follower or a foe said to die is gone from the board.
        const next = st.state.screen.screen === "encounter" && st.state.screen.enc.outcome === null ? st.state : null;
        if (next !== null) {
          const nfs = fallOf(quiet(next))?.followers ?? [];
          // What her next turn's start did is no part of this turn: who left the floor then, and what the hunter lost by it (Rusty Bell).
          const dawn = blocks(st.events as unknown as LogEntry[], ["turnStart"]);
          const leftThen = new Set(dawn.flatMap((e) => (e.e === "mech" && ([FALL_EV.sink, FALL_EV.leave, FALL_EV.rise] as readonly string[]).includes(e.ev) ? [e.about?.block] : [])));
          const lostThen = (uid: number): number => dawn.reduce((n, e) => (e.e === "hp" && e.unit.unit === "enemy" && (e.unit.uid as number) === uid ? n + e.delta : n), 0);
          for (const [id, f] of Object.entries(truth.after.followers)) if (!truth.left.has(Number(id)) && !leftThen.has(Number(id))) expect(f.dies !== null, `${at}: follower ${id}`).toBe(!nfs.some((x) => x.id === Number(id)));
          for (const [uid, f] of Object.entries(truth.after.foes)) if (f.dies !== null) expect(next.screen.screen === "encounter" && next.screen.enc.enemies.some((e) => (e.uid as number) === Number(uid))).toBe(false);
          // Maren's health as her next turn starts.
          expect(truth.after.hp, at).toBe(next.run.hp);
          const hunter = theHunter(quiet(s.inner)) as number;
          const hp = next.screen.screen === "encounter" ? next.screen.enc.enemies.find((e) => (e.uid as number) === hunter)?.hp : undefined;
          expect(truth.after.foes[hunter]?.hp, at).toBe(hp === undefined ? undefined : hp - lostThen(hunter));
        }
        // The preview, held to the turn where it says it can be known.
        if (shown.hidden) {
          unknown++;
          // The turn's end is known all the same: each strike, meal and death there.
          expect(endOf(shown, o!), at).toEqual(endOf(truth.after, truth.run));
          // A guess is never drawn as a fact (the undo check, 2026-12-21; a guard a Beckon pulled away, 2026-12-22): whatever the dark strike changed wears its sign.
          for (const [id, f] of Object.entries(shown.followers)) {
            const did = truth.after.followers[Number(id)]!;
            if (!f.doubt) expect({ takes: did.takes, dies: did.dies }, `${at}: follower ${id}`).toEqual({ takes: f.takes, dies: f.dies });
          }
          continue;
        }
        const { hidden: _, ...known } = shown;
        // The working behind each strike is the strike: its parts add up to what lands, on the kin or the hunter.
        for (const [id, f] of Object.entries(known.followers)) {
          const by = o!.strikers[Number(id)];
          // One that a card has strike as others set out (a practised Moray) was told no strike of its own: its number stands alone, with no working beside it.
          if (by === undefined) expect(f.strike === null || orderOf(d, Number(id)).kind !== "s", `${at}: follower ${id}`).toBe(true);
          else if (f.strike !== null && f.dies !== "end" && truth.after.foes[theHunter(es) as number]?.dies === null) {
            const thrown = by.parts.reduce((n, x) => n + x.n, 0);
            // A hunter whose rule takes less of a hit than is thrown at it (the Oarfish): the page crosses out what was thrown.
            if (f.strike.at === "h" && TAKES_LESS.has(ownWordOf(es))) expect(thrown, `${at}: follower ${id}`).toBeGreaterThanOrEqual(f.strike.n);
            else expect(thrown, `${at}: follower ${id}`).toBe(f.strike.n);
          }
        }
        // Each strike's lane: it comes where the foe that shows it strikes in the turn, and lands what the turn lands.
        for (const x of o!.strikes) {
          const did = truth.after.hunt.find((h) => h.ref === x.ref);
          if (truth.after.hp > 0 && x.comes) expect({ lands: x.lands, reaches: x.reaches, guards: x.guards }, `${at}: strike ${x.ref}`).toEqual({ lands: did?.lands ?? 0, reaches: did?.reaches ?? 0, guards: did?.guards ?? [] });
          if (truth.after.hp > 0 && !x.comes) expect(did?.reaches ?? 0, `${at}: strike ${x.ref}`).toBe(0);
        }
        if (truth.after.hp === 0 || known.hp === 0) {
          // She falls in the hunt's turn, and the run ends there: the page says she falls, and the turn's end as it is.
          expect(known.hp, at).toBe(0);
          expect(truth.after.hp, at).toBe(0);
          expect(endOf(shown, o!), at).toEqual(endOf(truth.after, truth.run));
          falls++;
          continue;
        }
        expect(known, at).toEqual(truth.after);
        held++;
        // What the held positions met.
        const fs = fallOf(es)?.followers ?? [];
        for (const f of fs) {
          if (orderOf(d, f.id).kind === "w") continue;
          for (const kw of KEYWORDS.keys()) if (has(es, fallOf(es)!, f, kw)) kwMet.add(kw);
        }
        for (const r of s.inner.run.relics) keptMet.add(r as string);
        for (const f of Object.values(known.followers)) {
          if (f.strike !== null) seen.strikes++;
          if (f.strike !== null && f.strike.at !== "h") seen.blocked++;
          if (f.eats > 0) seen.eats++;
          if (f.takes > 0) seen.takes++;
          if (f.dies !== null) seen.followerDies++;
        }
        for (const f of Object.values(known.foes)) if (f.dies !== null) seen.foeDies++;
        for (const h of known.hunt) {
          if (h.guards.length > 0) seen.guards++;
          if (h.reaches > 0) seen.reaches++;
        }
      }
    }
    expect(held).toBeGreaterThan(1000);
    // Every number the board shows was met, many times over.
    for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(20);
    expect([...KEYWORDS.keys()].filter((k) => !kwMet.has(k))).toEqual([]);
    expect(KEEPSAKES.filter((r) => !keptMet.has(r as string))).toEqual([]);
    // A turn the preview cannot know whole is rare. One that draws a card is held whole: a card in the hand changes no number.
    expect(unknown).toBeLessThan(held / 5);
  });

  it("are drawn on the water as the engine has them, at a desk's size and a phone's: what is always in sight, and with MATH on the working", () => {
    // Each number (`data-value-of`, facts.tsx `isAfterField`) against `Outcome.after`, the drafts of a sample of the
    // positions set as the page sets them; a number is drawn where the preview has it and nowhere else (the owner,
    // 2026-12-21: "a detailed combat overlay option is valuable, in addition to the summary").
    let drawn_ = 0;
    let grew = 0;
    const verdicts = { dies: 0, wins: 0, none: 0 };
    try {
      for (const { s, from } of turns.filter((_, i) => i % 11 === 0)) for (const d of draftsAt(s, from).slice(0, 3)) {
        const at: PgState = { ...s, draft: d };
        const o = outcomeOf(at.inner, d)!;
        const a = o.after;
        const hunter = theHunter(quiet(at.inner)) as number | null;
        const always = new Map<string, string>();
        // What a dark strike may add is a question beside it, never the number it already is (2026-12-22).
        if (a.hp !== at.inner.run.hp) always.set(VALUE.hpAfter, String(a.hp));
        const fallNow = fallOf(quiet(at.inner))?.fall ?? 0;
        if (a.fall !== fallNow) always.set(VALUE.fallAfter, String(a.fall));
        for (const [uid, f] of Object.entries(a.foes)) {
          const e = at.inner.screen.screen === "encounter" ? at.inner.screen.enc.enemies.find((x) => (x.uid as number) === Number(uid)) : undefined;
          if (Number(uid) === hunter && f.hp !== e?.hp) always.set(VALUE.foeAfter(Number(uid)), String(f.hp));
        }
        // What each that shows Eat gets, the hunter too, and 0 where nothing is left for it; one that is dead by then gets none.
        for (const x of o.eats) if (x.foe === hunter || a.foes[x.foe]?.dies === null) always.set(VALUE.foeEats(x.foe), String(x.n));
        // On a phone what a kin grows to says that it eats.
        const grows = o.eats.filter((x) => x.foe !== hunter && x.n > 0 && x.body !== null).map((x) => VALUE.foeEats(x.foe));
        const frenzy = mechOf(engine.observe(at))!.fall.hunter?.stage === 3;
        for (const [id, f] of Object.entries(a.followers)) {
          const body = o.strikers[Number(id)] ?? f.body;
          const now = mechOf(engine.observe(at))!.fall.followers.find((x) => x.id === Number(id))!;
          if (body === null || (body.power === now.plate.power && body.toughness - now.damage === now.plate.toughness)) continue;
          always.set(VALUE.powerThen(Number(id)), String(body.power));
          always.set(VALUE.toughnessThen(Number(id)), String(body.toughness - now.damage));
          if (f.eats > 0) grew++;
        }
        for (const x of o.joins) always.set(`ghost${x.id}:power`, String(x.plate.power)).set(`ghost${x.id}:toughness`, String(x.plate.toughness));
        // In its frenzy every strike that lands on her says its number.
        for (const x of o.strikes) if (x.comes && x.reaches > 0 && (frenzy || x.guards.length > 0)) always.set(VALUE.reaches(x.ref), `−${x.reaches}`);
        // A strike that the hunt makes smaller says what is left of it (board.ts `cut`).
        const own = mechOf(engine.observe(at))!.fall.hunter?.own;
        const hit = own?.count?.what === "hits" ? (own.count.each ?? Infinity) : Infinity;
        const left = (n: number): number => Math.min(n, hit);
        for (const [id, f] of Object.entries(a.followers)) {
          const throws = (o.strikers[Number(id)]?.parts ?? []).reduce((n, x) => n + x.n, 0);
          if (f.strike?.at === "h" && (hit < Infinity || own?.word === "wards" || own?.word === "curls") && throws > left(f.strike.n)) always.set(VALUE.strikes(Number(id)), String(left(f.strike.n)));
        }
        const math = new Map(always);
        for (const [id, f] of Object.entries(a.followers)) {
          if (f.strike !== null) math.set(VALUE.strikes(Number(id)), String(f.strike.at === "h" ? left(f.strike.n) : f.strike.n));
          if (f.dies === null && f.takes > 0) math.set(VALUE.takes(Number(id)), `−${f.takes}`);
        }
        for (const [uid, f] of Object.entries(a.foes)) if (Number(uid) !== hunter && f.dies === null && f.loses > 0) math.set(VALUE.foeLoses(Number(uid)), `−${f.loses}`);
        // One that turns off to bite one of hers has nothing to say beside her.
        for (const x of o.strikes) if (x.comes && x.bites === null) math.set(VALUE.reaches(x.ref), x.reaches > 0 ? `−${x.reaches}` : "0");
        const verdict = hunter !== null && a.foes[hunter]?.dies != null && a.hp > 0 ? "wins" : a.hp === 0 ? "dies" : null;
        verdicts[verdict ?? "none"]++;
        for (const box of [boxOf(1440, 900, "desk"), boxOf(844, 390, "phone")]) for (const [on, all] of [[false, always], [true, math]] as const) {
          const want = new Map([...all].filter(([k]) => box.form === "desk" || !grows.includes(k)));
          live.setMath(on);
          const html = pageOf(at, box);
          const where = `fight ${from}: ${payloadText(d)} at ${box.size.w}x${box.size.h}${on ? " with MATH" : ""}`;
          expect(sorted(valuesIn(html)), where).toEqual(sorted(want));
          for (const way of ["−", "+"]) expect(html.includes(`data-doubt="${way}"`), `${where}: ${way}?`).toBe(a.hidden && (hunter === null || a.foes[hunter]?.dies !== "end"));
          // Who goes is seen on the creature itself, on both sides, and nobody else: in red who dies, by the mouth beside its
          // numbers who is swallowed alive; one that Carmine eats has both, since it dies of that mouth. One that the Pram Bug takes
          // stands across the water as its Pram already.
          const crosses = [...html.matchAll(/data-crosses="([^"]+)"/g)].map((x) => `f${x[1]!}`);
          const doomed = [...new Set([...crosses, ...[/data-plate-of="([^"]+)"[^>]*data-dies=""/g, /data-plate-of="([^"]+)"(?:(?!data-plate-of).)*?data-goes="in"/gs].flatMap((is) => [...html.matchAll(is)].map((x) => x[1]!))])].sort();
          expect(doomed, where).toEqual([...Object.entries(a.followers).flatMap(([id, f]) => (f.dies === null ? [] : [`f${id}`])), ...Object.entries(a.foes).flatMap(([uid, f]) => (f.dies === null || Number(uid) === hunter ? [] : [`e${uid}`]))].sort());
          // A turn that kills her, or wins, says so by END TURN.
          expect(/data-region="verdict" data-verdict="([a-z]+)"/.exec(html)?.[1] ?? null, where).toBe(verdict);
          drawn_ += want.size;
        }
      }
    } finally {
      live.setMath(false);
    }
    expect(drawn_).toBeGreaterThan(400);
    expect(grew).toBeGreaterThan(0);
    expect(verdicts.none).toBeGreaterThan(5);
  });
});

const sorted = (m: ReadonlyMap<string, string>): Record<string, string> => Object.fromEntries([...m].sort(([x], [y]) => (x < y ? -1 : 1)));

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

function boxOf(w: number, h: number, form: "desk" | "phone"): DesignBox {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
}

function pageOf(s: PgState, box: DesignBox): string {
  const store = storeOf(s);
  const m = store.getSnapshot().model;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: m, send: () => null, box }))));
}

/** The board's forecast numbers a page draws, by field. */
function valuesIn(html: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const x of html.matchAll(/data-value-of="([^"]+)"[^>]*>([^<]*)</g)) if (isAfterField(x[1]!)) out.set(x[1]!, x[2]!.replace(/&#x27;/g, "'"));
  return out;
}
