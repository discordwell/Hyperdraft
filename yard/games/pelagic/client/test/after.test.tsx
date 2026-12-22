// The numbers the page shows before END TURN are what END TURN does (the owner, 2026-12-21: "precise combat
// calculations"; BRIEF's preview-equals-fight). Over positions the sim's players reach, the client's preview of the
// planned turn (turn.tsx `outcomeOf`, its `after`: each striker's strike as it lands, what each follower eats and takes
// and whether it dies, each foe's loss, health and death and what it eats, Maren's health, the fall, and each strike of
// the hunt's turn with its guards and what reaches her) is held to the turn as the engine plays it: the same reader
// (`afterOf`) on the engine's own end of the turn and hunt's turn on the real state, its piles and its seed, which is
// held to the step's own events; and each death and each health against the step's result. Where the preview says a
// part cannot be known (a dark strike), that part is not held to it.
//
// The positions: the sim's players over seeded runs, and a run for each keepsake of the pool holding it from the start
// with a follower of each keyword in its deck, so every keyword and every keepsake is met. Every card, foe and number is
// read from the pack. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/after.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EncSim, EnemyUid, EventLog, GameEvent, GameState, LogEntry, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, createCard, createLog, encSim, endTurnThroughEnemyTurn, giveRelic, step as coreStep } from "../../../../packages/core/src/index.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { fallKeepsakes } from "../../mechanics/fall/data.ts";
import { triggersOf } from "../../mechanics/fall/cardop.ts";
import { keywordOf, theHunter } from "../../mechanics/fall/floor.ts";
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
import type { Keyword } from "../../mechanics/types.ts";
import { payloadText } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import type { After, FallPayload, PgState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import type { BySource } from "../turn.tsx";
import { afterOf, orderOf, outcomeOf, played, problemIn, quiet, withOrder } from "../turn.tsx";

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

/** Two followers that do something as they survive the hunt's turn (Survive), read from the pack. */
const SURVIVORS: readonly string[] = Object.entries(game.content.cards)
  .filter(([, c]) => (c as { readonly mech?: { readonly fall?: { readonly faces?: readonly { readonly triggers?: readonly { readonly when: string }[] }[] } } }).mech?.fall?.faces?.[0]?.triggers?.some((t) => t.when === "survives") === true)
  .map(([id]) => id);

/** Every keepsake the pool gives. */
const KEEPSAKES: readonly RelicId[] = Object.keys(game.content.relics) as RelicId[];

/** A new run holding `relic` from its start, with a follower of each keyword added to its deck. */
function holding(seed: number, relic: RelicId): PgState {
  const s = start(seed);
  const inner: GameState = cloneState(s.inner);
  giveRelic({ game: played(inner), state: inner, log: createLog(false) }, relic);
  for (const card of [...KEYWORDS.values(), ...SURVIVORS]) createCard(inner.run, card as never, 0, "run", "start");
  return engine.pack!.enter!(inner);
}

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
const blocks = (log: readonly LogEntry[], names: readonly string[]): GameEvent[] => log.flatMap((x) => ("block" in x && names.includes(x.block) ? flat(x.children) : []));

/** The turn as the engine plays it on the real state: its own end of the turn and hunt's turn, read by `afterOf`. */
function played_(inner: GameState, d: FallPayload): { readonly after: Omit<After, "hidden">; readonly events: readonly GameEvent[] } {
  const events: GameEvent[] = [];
  const after = afterOf(quiet(inner), inner.run.hp, (ears) => {
    const state = cloneState(inner);
    let enemyTurn = false;
    let acting: EnemyUid | null | undefined;
    const by: { actor: EnemyUid | null; hits: number; pastBlock: number }[] = [];
    const log: EventLog = {
      enabled: true,
      emit(e) {
        events.push(e);
        ears.listen(e, enemyTurn);
        if (e.e === "hit" && e.target.unit === "player" && acting !== undefined) {
          let x = by.find((q) => q.actor === acting);
          if (x === undefined) by.push((x = { actor: acting, hits: 0, pastBlock: 0 }));
          x.hits += e.amount;
          x.pastBlock += e.amount - (e.taken ?? 0) - e.absorbed;
        }
      },
      open(block) {
        if (block === "enemyTurn") enemyTurn = true;
      },
      close() {},
      take: () => [],
    };
    const sim: EncSim = encSim({ game: played(inner), state, log });
    endTurnThroughEnemyTurn(
      sim,
      payloadText(d),
      (_at, actor, moment) => {
        if (moment === "runs") acting = actor.actor === "scene" ? null : actor.uid;
        else if (moment === "ran") acting = undefined;
      },
      ears.between,
    );
    ears.after(sim);
    return by as BySource;
  });
  return { after, events };
}

/** What the turn's end alone does: each follower's strike, meal and death there, and each foe's death there. */
function endOf(a: Omit<After, "hidden">): unknown {
  return {
    followers: Object.fromEntries(Object.entries(a.followers).map(([id, f]) => [id, { strike: f.strike, eats: f.eats, end: f.dies === "end" }])),
    foes: Object.fromEntries(Object.entries(a.foes).map(([uid, f]) => [uid, f.dies === "end"])),
  };
}

/** The positions: turns at rest (no spend step), from the sim's runs and the keepsakes' runs. */
const runs: readonly PgState[][] = [
  statesFrom(start(1), "greedy", 300),
  statesFrom(start(2), "greedy", 300),
  statesFrom(start(3), "random", 200),
  statesFrom(start(4), "random", 200),
  ...KEEPSAKES.map((r, i) => statesFrom(holding(100 + i, r), i % 2 === 0 ? "greedy" : "random", 160)),
];
const turns = runs.flat().filter((s) => !s.spending && engine.observe(s).turn !== null);

/** The drafts held at a position: the one the page sets, and each follower given each other order it may take. */
function draftsAt(s: PgState): FallPayload[] {
  const t = engine.observe(s).turn!;
  const es = quiet(s.inner);
  const out: FallPayload[] = [t.draft];
  for (const [id, cs] of Object.entries(t.choices)) for (const c of cs) if (c.key !== null && (c.order.kind !== orderOf(t.draft, Number(id)).kind || c.order.guards !== orderOf(t.draft, Number(id)).guards)) out.push(withOrder(t.draft, Number(id), c.order));
  if (t.ink.key !== null) out.push({ ...t.draft, ink: !t.draft.ink });
  return out.filter((d) => problemIn(es, d) === null);
}

describe("the numbers on the board before END TURN", () => {
  it("are what the engine's turn does, over the sim's positions, every keyword and keepsake met", () => {
    let held = 0;
    let unknown = 0;
    let falls = 0;
    const kwMet = new Set<string>();
    const keptMet = new Set<string>();
    const seen = { strikes: 0, blocked: 0, eats: 0, takes: 0, followerDies: 0, foeDies: 0, guards: 0, reaches: 0, survives: 0 };
    for (const s of turns) {
      const es = quiet(s.inner);
      for (const d of draftsAt(s)) {
        const o = outcomeOf(s.inner, d);
        expect(o, payloadText(d)).not.toBeNull();
        const shown = o!.after;
        const truth = played_(s.inner, d);
        // The engine's own end of the turn on the real state is the step's: the same events in the same order.
        const st = coreStep(played(s.inner), s.inner, { t: "endTurn", payload: payloadText(d) });
        if (!st.ok) throw new Error(`the engine refuses ${payloadText(d)}`);
        const stepped = blocks(st.events as unknown as LogEntry[], ["endTurn", "enemyTurn"]);
        expect(JSON.stringify(truth.events)).toBe(JSON.stringify(stepped));
        // Each death and each health against the step's result: a follower or a foe said to die is gone from the board.
        const next = st.state.screen.screen === "encounter" && st.state.screen.enc.outcome === null ? st.state : null;
        if (next !== null) {
          const nfs = fallOf(quiet(next))?.followers ?? [];
          for (const [id, f] of Object.entries(truth.after.followers)) expect(f.dies !== null, `follower ${id} ${payloadText(d)}`).toBe(!nfs.some((x) => x.id === Number(id)));
          for (const [uid, f] of Object.entries(truth.after.foes)) if (f.dies !== null) expect(next.screen.screen === "encounter" && next.screen.enc.enemies.some((e) => (e.uid as number) === Number(uid))).toBe(false);
          // Maren's health as her next turn starts, the ink's bill in it. Regression (the undo check, 2026-12-21): the
          // board said 75 beside an ink that billed 2, and she opened her next turn at 73.
          expect(truth.after.hp, payloadText(d)).toBe(next.run.hp);
          // The hunter's health, the fall and what each follower has eaten as her next turn starts, Survive's in them.
          // Regression (the undo check, 2026-12-21): the Tripod Fish's meal as the next turn opens was shown nowhere.
          const now = fallOf(quiet(next))!;
          const hunter = theHunter(quiet(s.inner)) as number;
          expect(truth.after.foes[hunter]?.hp, payloadText(d)).toBe(next.screen.screen === "encounter" ? next.screen.enc.enemies.find((e) => (e.uid as number) === hunter)?.hp : null);
          if (!fallKeepsakes(es.game, es.run).some((k) => k.k === "twoColours")) expect(truth.after.fall, payloadText(d)).toBe(now.fall);
          for (const f of fallOf(es)?.followers ?? []) {
            const later = now.followers.find((x) => x.id === f.id);
            if (later !== undefined) expect(later.bites - f.bites, `${payloadText(d)}: follower ${f.id} ate`).toBe(truth.after.followers[f.id]!.eats);
            if (later !== undefined && triggersOf(es, f, "survives").length > 0) seen.survives++;
          }
        }
        // The preview, held to the turn where it says it can be known.
        if (shown.hidden) {
          unknown++;
          // The turn's end is known all the same: each strike, meal and death there.
          expect(endOf(shown), payloadText(d)).toEqual(endOf(truth.after));
          // A guess is never drawn as a fact (the undo check, 2026-12-21): whatever the dark strike changed wears its sign.
          for (const [id, f] of Object.entries(shown.followers)) {
            const did = truth.after.followers[Number(id)]!;
            if (!f.doubt) expect({ takes: did.takes, dies: did.dies }, `${payloadText(d)}: follower ${id}`).toEqual({ takes: f.takes, dies: f.dies });
          }
          continue;
        }
        const { hidden: _, ...known } = shown;
        // The working behind each strike is the strike: its parts add up to what lands, on the kin or the hunter.
        for (const [id, f] of Object.entries(known.followers)) {
          const by = o!.strikers[Number(id)];
          expect(f.strike === null || by !== undefined, `${payloadText(d)}: follower ${id}`).toBe(true);
          if (f.strike !== null && f.dies !== "end" && truth.after.foes[theHunter(es) as number]?.dies === null) expect(by!.parts.reduce((n, x) => n + x.n, 0), `${payloadText(d)}: follower ${id}`).toBe(f.strike.n);
        }
        // Each strike's lane: it comes where the foe that shows it strikes in the turn, and lands what the turn lands.
        for (const x of o!.strikes) {
          const did = truth.after.hunt.find((h) => h.foe === x.foe);
          if (truth.after.hp > 0 && x.comes) expect({ lands: x.lands, reaches: x.reaches, guards: x.guards }, `${payloadText(d)}: strike of ${x.foe}`).toEqual({ lands: did?.lands ?? 0, reaches: did?.reaches ?? 0, guards: did?.guards ?? [] });
          if (truth.after.hp > 0 && !x.comes) expect(did?.reaches ?? 0, `${payloadText(d)}: strike of ${x.foe}`).toBe(0);
        }
        if (truth.after.hp === 0 || known.hp === 0) {
          // She falls in the hunt's turn, and the run ends there: the page says she falls, and the turn's end as it is.
          expect(known.hp, payloadText(d)).toBe(0);
          expect(truth.after.hp, payloadText(d)).toBe(0);
          expect(endOf(shown), payloadText(d)).toEqual(endOf(truth.after));
          falls++;
          continue;
        }
        // A dark strike the ink stops is not drawn: the page says what it does (nothing) and not that it was there.
        const seenStrikes = truth.after.hunt.filter((h) => h.reaches > 0 || h.guards.length > 0 || known.hunt.some((k) => k.foe === h.foe));
        expect(known, `${payloadText(d)}`).toEqual({ ...truth.after, hunt: seenStrikes });
        held++;
        // What the held positions met.
        const fs = fallOf(es)?.followers ?? [];
        for (const f of fs) {
          if (orderOf(d, f.id).kind === "w") continue;
          for (const kw of KEYWORDS.keys()) if (keywordOf(es.game, f, kw) !== undefined) kwMet.add(kw);
        }
        for (const k of fallKeepsakes(es.game, es.run)) keptMet.add(k.k);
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
    const verdicts = { dies: 0, wins: 0, none: 0 };
    try {
      for (const s of turns.filter((_, i) => i % 25 === 0)) for (const d of draftsAt(s).slice(0, 4)) {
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
          if (Number(uid) !== hunter && f.eats > 0) always.set(VALUE.foeEats(Number(uid)), String(f.eats));
        }
        for (const [id, f] of Object.entries(a.followers)) {
          const body = o.strikers[Number(id)] ?? f.body;
          const now = fallOf(quiet(at.inner))!.followers.find((x) => x.id === Number(id))!;
          if (f.eats === 0 || body === null) continue;
          always.set(VALUE.powerThen(Number(id)), String(body.power));
          always.set(VALUE.toughnessThen(Number(id)), String(body.toughness - now.damage));
        }
        const math = new Map(always);
        for (const [id, f] of Object.entries(a.followers)) {
          if (f.strike !== null) math.set(VALUE.strikes(Number(id)), String(f.strike.n));
          if (f.dies === null && f.takes > 0) math.set(VALUE.takes(Number(id)), `−${f.takes}`);
        }
        for (const [uid, f] of Object.entries(a.foes)) if (Number(uid) !== hunter && f.dies === null && f.loses > 0) math.set(VALUE.foeLoses(Number(uid)), `−${f.loses}`);
        for (const x of o.strikes) if (x.comes) math.set(VALUE.reaches(x.foe), x.reaches > 0 ? `−${x.reaches}` : "0");
        const verdict = hunter !== null && a.foes[hunter]?.dies != null && a.hp > 0 ? "wins" : a.hp === 0 ? "dies" : null;
        verdicts[verdict ?? "none"]++;
        for (const box of [boxOf(1440, 900, "desk"), boxOf(844, 390, "phone")]) for (const [on, want] of [[false, always], [true, math]] as const) {
          live.setMath(on);
          const html = pageOf(at, box);
          const where = `${payloadText(d)} at ${box.size.w}x${box.size.h}${on ? " with MATH" : ""}`;
          expect(sorted(valuesIn(html)), where).toEqual(sorted(want));
          for (const way of ["−", "+"]) expect(html.includes(`data-doubt="${way}"`), `${where}: ${way}?`).toBe(a.hidden && (hunter === null || a.foes[hunter]?.dies !== "end"));
          // Who dies is seen on the creature itself, on both sides, and nobody else.
          const doomed = [...html.matchAll(/data-plate-of="([^"]+)"[^>]*data-dies=""/g)].map((x) => x[1]!).sort();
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
