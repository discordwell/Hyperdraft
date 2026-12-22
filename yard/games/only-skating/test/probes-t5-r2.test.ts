// T5 r2 p0: the defects the round's lookers found (runs/only-skating/results/T5/r2/p0/looker-rules.md, looker-screen.md,
// looker-first-timer.md), one test a finding. "rules N" is looker-rules' finding N, "screen SN" looker-screen's,
// "first-timer N" looker-first-timer's. T4 round 4 (unit forks) carries each finding whose class still holds on the
// decided rules, on the pack as it stands: screen S3 (Walk on's words once a blessing is taken), S6 (a carried landing
// told foe by foe), S8 and S9 (the seams' words), S11 (a stop dealt as it is entered), rules 4, 9 and 10, first-timer 3.
// Dropped with their rules: rules 2 (Wind Ups and half turns), S4 (the gift's Bailiff in its price), first-timer 4 (a
// gift's let-off and its Bailiff), S2 (the bail and Hold), S1 (the bail's price), S12, first-timer 6 and 8 (Ridden,
// Hold, Rattled), rules 5 (each hard foe's growing hit: the closing-in hit grows every fight now, promise 7).

import { describe, expect, it } from "vitest";
import type { FoeKey } from "../content/keys.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardId, dealOnEntry, initialRun, kindPools, legalAction, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FOES, foe } from "../content/keys.ts";
import type { LineState } from "../mechanics/types.ts";
import { DEBT, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, read } from "./helpers/fight.ts";

type Hub = readonly { readonly key: string; readonly by: string; readonly name: string; readonly price: string }[];
const hubOf = (s: GameState): Hub => ((observe(game, s).screen as { hub?: Hub }).hub ?? []).filter((h) => h.by === DEBT);

describe("screen S3: the offer's way out once a blessing is taken (looker-first-timer 7; LN597)", () => {
  /** A run played by the greedy player, its offers left, to the first screen the gods' offer stands on. */
  function toFirstOffer(): GameState {
    const bot = makeBot(game, { bot: "greedy" });
    let s = newRun(game, { seed: seed(3), difficulty: "regular" });
    for (let i = 0; i < 4000 && hubOf(s).length === 0; i++) {
      const d = bot.decide(observe(game, s), publicModel(game, s));
      const l = legalAction(game, s, d.key)!;
      const r = step(game, s, l.action);
      if (!r.ok) throw new Error(`${d.key} was refused`);
      s = r.state;
    }
    return s;
  }
  it("screen S3: Walk on says 'nothing owed' only while no blessing of this offer is taken", () => {
    const s = toFirstOffer();
    const first = hubOf(s);
    const walk = first.find((h) => h.name === "Walk on");
    expect(walk?.price).toBe("nothing owed");
    const take = first.find((h) => h.name !== "Walk on" && !h.name.startsWith("Hand back"))!;
    const r = step(game, s, legalAction(game, s, take.key)!.action);
    if (!r.ok) throw new Error("the blessing was refused");
    const after = hubOf(r.state).find((h) => h.name === "Walk on");
    if (after !== undefined) expect(after.price).not.toContain("nothing owed");
  });
});

describe("screen S6: a landing that fells a foe and goes on is told foe by foe, adding up to the landing (promise 5)", () => {
  it("screen S6: a line of 30 landed on the first of the cold open's foes hits each in turn, the hits adding up to what it dealt", () => {
    let s = fightOf(game, "a1_first_boots", Array(10).fill("brace"), { hp: 999 });
    s = edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.cards = [{ uid: 900, key: "ollie", tier: 0, points: 30, plain: true, put: emptyBar() }];
      l.plainPoints = 30;
      l.trickPoints = 0;
      for (const e of es.enc.enemies) e.block = 0;
    });
    const foes = read(game, s).enc.enemies.map((e) => e.hp);
    const first = read(game, s).enc.enemies[0]!.uid;
    const r = endTurn(game, s, `land:${first}`);
    const hits = flat(r.events as never).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : []));
    const expected: number[] = [];
    let left = 30;
    for (const hp of foes) {
      if (left <= 0) break;
      expected.push(Math.min(hp, left));
      left -= hp;
    }
    expect(hits).toEqual(expected);
    expect(hits.length).toBeGreaterThan(1);
  });
});

describe("screen S8 and S9: the seams say no picture's key, and a fight's closing line names Scuff", () => {
  const said = (children: readonly unknown[]): readonly string[] => {
    const s = fightOf(game, "a1_first_boots", Array(10).fill("brace"), { hp: 999 });
    const o = observe(game, s);
    return narrate([{ block: "endTurn", label: "", children } as never], o, o);
  };
  it("screen S8: an act's closing and the next act's opening are said without 'scene/'", () => {
    const panels = [
      { panel: "scene/a1-close", lines: [{ name: "Scuff", says: "They're still on my board." }] },
      { panel: "scene/a1-close", lines: [] },
    ];
    const lines = said([{ e: "actEnded", act: 1, panels }, { e: "actStarted", act: 2, name: "No Man's Land", panels }]);
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l).not.toContain("scene/");
  });
  it("screen S9: a case's closing line is said as Scuff's", () => {
    const lines = said([{ e: "told", case: "a1_first_boots", says: "You can keep the stairs." }]);
    expect(lines).toContain("Scuff: “You can keep the stairs.”");
  });
});

describe("rules 4: the Unbending's wall does something (LN74)", () => {
  /** A foe's moves in the order it makes them, its opener then its cycle twice: each move's name and the health its hits take. */
  const movesOf = (key: string): { readonly name: string; readonly hits: number }[] => {
    const d = game.content.enemies[foe(key as FoeKey)]!;
    const byId = new Map(d.pattern.actions.map((a) => [a.id, a]));
    const order = d.pattern.then.kind === "cycle" ? d.pattern.then.order : [];
    return [...d.pattern.opener, ...order, ...order].map((id) => {
      const a = byId.get(id)!;
      const hits = a.effect.reduce((n, o) => n + (o.op === "attack" && typeof o.amount === "number" ? o.amount * Number(o.times ?? 1) : 0), 0);
      return { name: a.name, hits };
    });
  };
  it("rules 4: every move of the Unbending, Sentry and Captain, hits her", () => {
    for (const key of ["knight", "knight_captain"]) for (const m of movesOf(key)) expect(m.hits, `${key} ${m.name}`).toBeGreaterThan(0);
  });
});

describe("screen S11: a stop dealt as it is entered deals a fight named nowhere else on its map while one is left", () => {
  it("screen S11: on 60 maps of each act, every unnamed fight stop entered first deals a case no stop of the map names, where the act holds one", () => {
    let dealt = 0;
    for (let n = 0; n < 60; n++)
      for (const act of [1, 2, 3] as const) {
        const run = { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act };
        const map = makeMap(game, run, act);
        const named = new Set(map.stops.flatMap((x) => (x.case === null ? [] : [x.case])));
        const pool = kindPools(game, act, game.content.map!).get("again") ?? [];
        for (const stop of map.stops.filter((x) => x.kind === "again")) {
          // One with the foes of the next fight on its road is not left (`MapRules.apart`).
          const foesIn = (c: string): string => game.content.cases[c as keyof typeof game.content.cases]!.enemies.map((e) => e.enemy as string).sort().join(" ") || c;
          const next = (id: string): string[] => map.stops.filter((x) => x.id === id).flatMap((x) => (x.case === null ? x.to.flatMap(next) : [x.case as string]));
          const near = new Set(stop.to.flatMap(next).map(foesIn));
          const left = pool.filter((c) => !near.has(foesIn(c)) && !named.has(c) && (game.content.map!.caseRows?.[c] ?? 0) <= stop.row && game.content.map!.follows?.[c] === undefined);
          if (left.length === 0) continue;
          const c = dealOnEntry(game, run, map, stop);
          expect(named.has(c!), `seed ${n} act ${act} ${stop.id} dealt ${c}`).toBe(false);
          dealt++;
        }
      }
    expect(dealt).toBeGreaterThan(0);
  });
});

describe("rules 9 and 10, first-timer 3: the words a hit grows by, a card with a place of its own, and a run that opens on its story", () => {
  it("rules 9: every foe whose hit counts the troopers standing says so in a trait", () => {
    const perStanding = (key: FoeKey) =>
      game.content.enemies[foe(key)]!.pattern.actions.some((a) => a.effect.some((o) => o.op === "attack" && typeof o.amount === "object" && o.amount.of.count === "enemiesNamed"));
    const levy = (Object.keys(FOES) as FoeKey[]).filter(perStanding);
    for (const key of levy) expect((game.content.enemies[foe(key)]!.traits ?? []).map((t) => t.says).join(" "), key).toMatch(/1 more for each .*standing/);
  });
  it("rules 10: Frontside 180 is not Kick Turn less its Block at the same cost", () => {
    const [fs, kt] = [game.content.cards[cardId("frontside_180")]!, game.content.cards[cardId("kick_turn")]!];
    expect(fs.type !== "junk" && kt.type !== "junk" && fs.base.cost < kt.base.cost).toBe(true);
  });
  it("first-timer 3: the run opens on the story's opening scene, with the Deep End and the warning against the dark", () => {
    // The intro is said as pictured screens since T7 (content/intro.ts); its words are read in either form.
    const intro = game.content.intro;
    const said = [...(intro?.lines ?? []), ...(intro?.screens ?? []).flatMap((s) => s.lines.map((l) => (typeof l === "string" ? l : l.text)))].join(" ");
    expect(said).toContain("Deep End");
    expect(said).toContain("never ends well");
  });
});
