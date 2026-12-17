// T5 r2 p0: the defects the round's lookers found (runs/only-skating/results/T5/r2/p0/looker-rules.md, looker-screen.md,
// looker-first-timer.md), one test a finding, each failing on the lane as the lookers found it. "rules N" is
// looker-rules' finding N, "screen SN" looker-screen's, "first-timer N" looker-first-timer's.

import { describe, expect, it } from "vitest";
import type { ActNo, Game, GameState, MapState, MapStop, RunState, StopKind } from "../../../packages/core/src/index.ts";
import type { Json } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, cardId, caseId, contentHash, dealOnEntry, initialRun, kindPools, makeMap, observe, seed, stopId, wordsOf } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import type { FoeKey } from "../content/keys.ts";
import { FOES, STARTER, foe } from "../content/keys.ts";
import { bailiffSize } from "../mechanics/debt/fight.ts";
import { WALK_ON, debtCost, debtHub } from "../mechanics/debt/hub.ts";
import { lineNarrate } from "../mechanics/line/observe.ts";
import type { Debt, DebtRun, LineState } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, flat, lineIn, read } from "./helpers/fight.ts";
import { FX, fixture, withContent } from "./helpers/fixture.ts";

// ---- a run planted on a map (test/probes-t5.test.ts's road) ------------------------------------------------------------

const KINDS = {
  first: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 0 },
  fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 6 },
  stash: { does: { does: "prize", relics: 2 }, word: "Stash", weight: 2 },
  rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 2 },
} as const;
const ROAD: readonly StopKind[] = ["first", "fight", "rest", "fight"];
const REST = 2;
const onMap = (g: Game): Game => withContent((c) => ({ ...c, map: { kinds: KINDS, last: { word: "Boss" }, rows: ROAD.length, width: [1, 1] }, acts: [c.acts[0], { ...c.acts[0], act: 2 }, { ...c.acts[0], act: 3 }] }), g);
const MAPPED = onMap(fixture);

function roadAt(act: ActNo, at: number): MapState {
  const stops: MapStop[] = ROAD.map((kind, row) => ({ id: stopId(row, 0), row, col: 0, kind, case: kind === "first" || kind === "fight" ? caseId(FX.carry) : null, to: [stopId(row + 1, 0)] }));
  stops.push({ id: stopId(ROAD.length, 0), row: ROAD.length, col: 0, kind: LAST_STOP, case: null, to: [] });
  return { act, stops, at: stopId(at, 0), taken: stops.slice(0, at + 1).map((s) => s.id), passed: [] };
}

const debts = (owed: readonly Debt[] = []): DebtRun => ({ owed: [...owed], free: [], letOff: 0, nextId: owed.length + 1, offer: null, offers: [] });

/** A run standing at the road's Rest in `act`, owing `owed`. */
function atRest(act: ActNo, owed: readonly Debt[] = []): RunState {
  const run = initialRun(MAPPED, { seed: seed(1), difficulty: "regular", forced: {}, deck: STARTER.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })), hp: 70, gold: 99, relics: [], flags: [] });
  run.act = act;
  run.map = roadAt(act, REST);
  run.mech = { ...run.mech, [DEBT]: debts(owed) };
  return run;
}

/** A spin trick in the line, held by no card of the deck (a planted state). */
const SPIN_TRICK = { uid: 900, key: "frontside_180", tier: 0, kind: "spin", adds: 3 } as const;

/** The spin the fight screen shows, in degrees. */
const shownDegrees = (s: ReturnType<typeof fightOf>): number => (observe(game, s).screen as { mech?: { line?: { degrees?: number } } }).mech?.line?.degrees ?? -1;

describe("rules 2: a riding line's Wind Ups unwind as its own half turns do (promise 7)", () => {
  it("rules 2: a Frontside 180 and two Wind Ups ridden through three turns under Block read 540, 360, 180, 0", () => {
    let s = fightOf(game, "a1_bridge", Array(10).fill("brace"), { hp: 999 });
    s = edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ ...SPIN_TRICK }];
      l.half = 1;
      l.windUps = 2;
    });
    const seen = [shownDegrees(s)];
    for (let t = 0; t < 3; t++) {
      s = edit(game, s, (es) => {
        es.enc.player.block = 999;
      });
      s = endTurn(game, s, "ride").state;
      seen.push(shownDegrees(s));
    }
    expect(seen).toEqual([540, 360, 180, 0]);
    expect(lineIn(game, s).windUps).toBe(0);
  });
});

describe("screen S3: the offer's way out after a gift is taken, and the gift taken said (looker-first-timer 7)", () => {
  it("screen S3: Walk on says 'nothing owed' only while no gift of this offer is taken; taking one narrates it and the debt", () => {
    const run = atRest(2);
    const r = run.mech![DEBT] as unknown as DebtRun;
    const first = debtHub.menu(MAPPED, run, r);
    expect(first.find((o) => o.payload === WALK_ON)?.price).toBe("nothing owed");
    const gift = first.find((o) => o.payload.startsWith("take:"))!;
    const board: GameState = { schema: SCHEMA, contentHash: contentHash(MAPPED.content), run, screen: { screen: "board" } };
    const took = act(MAPPED, board, `mech:${DEBT}:${gift.payload}`);
    const told = flat(took.events as never).flatMap((e) => (e.e === "mech" && e.by === DEBT && typeof e.told === "string" ? [e.told] : []));
    expect(told.join(" ")).toContain(`You take ${gift.name}`);
    expect(told.join(" ")).toContain("1 debt");
    const after = took.state.run;
    const walk = debtHub.menu(MAPPED, after, after.mech![DEBT] as unknown as DebtRun).find((o) => o.payload === WALK_ON);
    expect(walk?.price).not.toContain("nothing owed");
  });
});

describe("screen S4: a gift's price says its Bailiff's size, which grows with each debt owed (looker-first-timer 1, LN262, LN263)", () => {
  it("screen S4: the price names the Bailiff's health and hit, bigger with one debt owed than with none, and the 720's way out", () => {
    const none = debtCost(MAPPED, atRest(2), 0);
    const one = debtCost(MAPPED, atRest(2), 1);
    const [lone, more] = [bailiffSize(MAPPED, atRest(2), 0), bailiffSize(MAPPED, atRest(2), 1)];
    expect(more.hp).toBeGreaterThan(lone.hp);
    expect(none).toContain(`a Bailiff (${lone.hp} health, hits ${lone.hit})`);
    expect(one).toContain(`a Bailiff (${more.hp} health, hits ${more.hit})`);
    expect(none).toContain("A 720 lets a debt go.");
    // The menu's line is the price at what she owes now.
    const owing = atRest(2, [{ id: 1, gift: "nerve", from: "rest" }]);
    const gifts = debtHub.menu(MAPPED, owing, owing.mech![DEBT] as unknown as DebtRun).filter((o) => o.payload.startsWith("take:"));
    expect(gifts.length).toBeGreaterThan(0);
    for (const g of gifts) expect(g.gives).toContain(`${more.hp} health, hits ${more.hit}`);
  });
});

describe("first-timer 4: the let-off names the debt it lets go, and a gift's Bailiff is named by it (looker-rules 12)", () => {
  const owe = (gifts: readonly ("speed" | "luck" | null)[]) => (r: DebtRun): DebtRun => ({ ...r, owed: gifts.map((gift, i) => ({ id: i + 1, gift, from: "rest" as const })), nextId: gifts.length + 1 });
  const letOffSaid = (half: number): string => {
    let s = fightOf(game, "a1_bridge", Array(10).fill("brace"), { hp: 999, debt: owe(["speed", "luck"]) });
    s = edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "five_forty", tier: 0, kind: "spin", adds: 5 }];
      l.half = half;
    });
    const r = endTurn(game, s, "land:1");
    return flat(r.events as never).flatMap((e) => (e.e === "mech" && e.by === DEBT && e.ev === "letOff" && typeof e.told === "string" ? [e.told] : [])).join(" ");
  };
  it("first-timer 4: a 720 says which gift's debt goes, and a 900 is said a 900", () => {
    expect(letOffSaid(4)).toMatch(/^A 720\. The dark gods let Speed's debt go: “/);
    expect(letOffSaid(5)).toMatch(/^A 900\. The dark gods let Speed's debt go: “/);
  });
  it("first-timer 4: at a boss, a gift's Bailiff stands on the board as that gift's", () => {
    const s = fightOf(game, "a1_boss", Array(10).fill("brace"), { hp: 999, debt: owe(["luck"]) });
    const names = read(game, s).enc.enemies.map((e) => e.cast);
    expect(names).toContain("Luck's Bailiff");
  });
});

describe("screen S2: a bail and a spent Hold are said after the hit that causes them, each line of its own foe", () => {
  /** A riding line of 12 in the Morning Bell with `block` Block and `hold` Hold, ridden through the Sisters' turn: the events and the lines said. */
  const rideThrough = (block: number, hold: number) => {
    let s = fightOf(game, "a1_first_bell", Array(10).fill("brace"), { hp: 999 });
    s = edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 12 }];
      l.hold = hold;
      es.enc.player.block = block;
    });
    const before = observe(game, s);
    const r = endTurn(game, s, "ride");
    return { events: flat(r.events as never), lines: narrate(r.events, before, observe(game, r.state)) };
  };
  it("screen S2: the hit that bails the line is said before the bail, and no foe's Ridden ends after another foe's name", () => {
    const { events, lines } = rideThrough(0, 0);
    const hitAt = events.findIndex((e) => e.e === "hit" && e.target.unit === "player");
    const bailAt = events.findIndex((e) => e.e === "mech" && e.ev === "bailed");
    expect(hitAt).toBeGreaterThanOrEqual(0);
    expect(bailAt).toBeGreaterThan(hitAt);
    expect(lines.filter((x) => /^[^:"]+: [^:"]+'s .+ ends\.$/.test(x))).toEqual([]);
  });
  it("screen S2: the hit that spends a Hold is said before the Hold's line", () => {
    const { events } = rideThrough(0, 1);
    const hitAt = events.findIndex((e) => e.e === "hit" && e.target.unit === "player");
    const heldAt = events.findIndex((e) => e.e === "mech" && e.ev === "held");
    expect(heldAt).toBeGreaterThan(hitAt);
  });
});

describe("screen S6: a landing that fells a foe and goes on is told foe by foe, adding up to the landing", () => {
  it("screen S6: a line of 30 landed on the first of three Troopers of 13 health hits them for 13, 13 and 4", () => {
    let s = fightOf(game, "a1_first_boots", Array(10).fill("brace"), { hp: 999 });
    s = edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 30 }];
      for (const e of es.enc.enemies) e.block = 0;
    });
    const first = read(game, s).enc.enemies[0]!.uid;
    const r = endTurn(game, s, `land:${first}`);
    const hits = flat(r.events as never).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : []));
    expect(hits).toEqual([13, 13, 4]);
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

describe("screen S1: the fight screen prices each end of the turn and says where a ride bails (looker-rules 8, first-timer 2)", () => {
  /** Two Long Masks hitting 12 and 10, her Block 10, a line of 6: a ride bails at the first mask's hit. */
  const masks = () => {
    const s = fightOf(game, "a3_masks", Array(10).fill("brace"), { hp: 70, act: 3 });
    return edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 6 }];
      es.enc.player.block = 10;
    });
  };
  type Ends = { readonly ride: { readonly takes: number; readonly meets: string | null; readonly by: string | null; readonly hit: number } | null; readonly land: Readonly<Record<string, number>> };
  const endsOn = (s: ReturnType<typeof fightOf>): Ends => ((observe(game, s).screen as { mech?: { line?: { ends?: Ends } } }).mech!.line!.ends!);
  it("screen S1: the ride's line names the bail and whose hit, and each end's price is the health it then takes", () => {
    const s = masks();
    const ends = endsOn(s);
    expect(ends.ride?.meets).toBe("bail");
    expect(ends.ride?.by).toMatch(/^Long Mask/);
    expect(ends.ride?.hit).toBeGreaterThan(10);
    const lost = (payload: string): number => 70 - endTurn(game, s, payload).state.run.hp;
    expect(lost("ride")).toBe(ends.ride!.takes);
    for (const [uid, takes] of Object.entries(ends.land)) expect(lost(`land:${uid}`), `land on ${uid}`).toBe(takes);
    expect(ends.ride!.takes).not.toBe(Object.values(ends.land)[0]);
    const said = lineNarrate((observe(game, s).screen as { mech?: { line?: Json } }).mech!.line!, wordsOf(game));
    expect(said.some((l) => /^ {2}If you ride on: you take \d+, and the line bails at Long Mask \d's hit of \d+\.$/.test(l))).toBe(true);
    expect(said.some((l) => l.startsWith("  If you land:"))).toBe(true);
  });
});

describe("rules 4 and 5: the Unbending's wall does something, and every hard fight's threat grows the longer it runs (LN74, LN180)", () => {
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
  it("rules 5: every hard fight's foe has a move whose hit grows each time it comes round, and none that falls", () => {
    const hard = (Object.keys(FOES) as FoeKey[]).filter((k) => FOES[k].kind === "hard");
    expect(hard.length).toBeGreaterThan(0);
    for (const key of hard) {
      const byName = new Map<string, number[]>();
      for (const m of movesOf(key)) byName.set(m.name, [...(byName.get(m.name) ?? []), m.hits]);
      const grows = [...byName.values()].some((xs) => xs.length > 1 && xs.every((x, i) => i === 0 || x >= xs[i - 1]!) && xs[xs.length - 1]! > xs[0]!);
      expect(grows, key).toBe(true);
    }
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
          const left = pool.filter((c) => !named.has(c) && (game.content.map!.caseRows?.[c] ?? 0) <= stop.row && game.content.map!.follows?.[c] === undefined);
          if (left.length === 0) continue;
          const c = dealOnEntry(game, run, map, stop);
          expect(named.has(c!), `seed ${n} act ${act} ${stop.id} dealt ${c}`).toBe(false);
          dealt++;
        }
      }
    expect(dealt).toBeGreaterThan(0);
  });
});

describe("screen S12 and first-timer 6 and 8: the line's own lines name one Ridden, say what Hold does, and count Rattled", () => {
  /** The line's lines on a fight screen of the Morning Bell, the line planted. */
  const lineSaid = (plant: (l: LineState, es: Parameters<Parameters<typeof edit>[2]>[0]) => void): readonly string[] => {
    let s = fightOf(game, "a1_first_bell", Array(10).fill("brace"), { hp: 999 });
    s = edit(game, s, (es) => plant(es.enc.mech!["line"] as unknown as LineState, es));
    return lineNarrate((observe(game, s).screen as { mech?: { line?: Json } }).mech!.line!, wordsOf(game));
  };
  it("screen S12: a riding line says its turns ridden, and no line of its own calls a number Ridden", () => {
    const said = lineSaid((l) => {
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 12 }];
      l.ridden = 1;
    });
    expect(said.some((x) => x.includes("has ridden 1 turn"))).toBe(true);
    expect(said.filter((x) => /Ridden \d/.test(x))).toEqual([]);
  });
  it("first-timer 6: Hold left says what a Hold does", () => {
    const said = lineSaid((l) => {
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 12 }];
      l.hold = 1;
    });
    expect(said.find((x) => x.startsWith("  Hold: 1 left."))).toMatch(/spends one/);
  });
  it("first-timer 8: a landing on a Rattled foe says its half again in the reckoning", () => {
    const said = lineSaid((l, es) => {
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 12 }];
      for (const e of es.enc.enemies) (e.statuses as Record<string, number>)["rattled"] = 1;
    });
    expect(said.find((x) => x.startsWith("  Lands for"))).toContain("half again on a Rattled foe");
  });
});

describe("rules 9 and 10, first-timer 3: the words a hit grows by, a card with a place of its own, and a run that opens on its story", () => {
  it("rules 9: every foe whose hit counts the troopers standing, and the Oathless whose hits count her debts, says so in a trait", () => {
    const perStanding = (key: FoeKey) =>
      game.content.enemies[foe(key)]!.pattern.actions.some((a) => a.effect.some((o) => o.op === "attack" && typeof o.amount === "object" && o.amount.of.count === "enemiesNamed"));
    const levy = (Object.keys(FOES) as FoeKey[]).filter(perStanding);
    expect(levy.length).toBeGreaterThan(0);
    for (const key of levy) expect((game.content.enemies[foe(key)]!.traits ?? []).map((t) => t.says).join(" "), key).toMatch(/1 more for each .*standing/);
    expect((game.content.enemies[foe("oathless")]!.traits ?? []).map((t) => t.says).join(" ")).toMatch(/for each debt you owe/);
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
  it("first-timer 4: a debt with no gift sends a Bailiff named as a debt's", () => {
    const s = fightOf(game, "a1_boss", Array(10).fill("brace"), { hp: 999, debt: (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: null, from: "card" }], nextId: 2 }) });
    expect(read(game, s).enc.enemies.map((e) => e.cast)).toContain("Debt's Bailiff");
  });
});
