// The way through the mountain, stop by stop (KEPT.md, bugs 3, 17, 18, 20, 21, 38; rulings 2, 5, 8, 16, 17, 23, 24, 26, 48, 49; promises 14, 16):
// what the map and a stop say before the press, and what the press does.

import { describe, expect, it } from "vitest";
import type { ActNo, CaseId, Difficulty, Game, GameState, Json, MapStop } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, actionKey, bossCase, caseDef, cloneState, createLog, drawnBossesOf, endDay, ensureMap, legalAction, legalActions, makeMap, mapView, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { Sign } from "../client/event.ts";
import type { DigKey } from "../content/digs.ts";
import { EVENTS, betOf, walksOn } from "../content/events.ts";
import type { Change } from "../content/events.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import type { LessonStep } from "../content/lesson.ts";
import { LESSON_ROWS, LESSON_STEPS, lessonBoard } from "../content/lesson.ts";
import { MIDDLES } from "../content/fights.ts";
import { DIG_ON, digOnHere } from "../mechanics/course/digon.ts";
import type { Dig } from "../mechanics/course/digsite.ts";
import { openAt, reach, siteOf } from "../mechanics/course/digsite.ts";
import { digOf } from "../mechanics/course/dug.ts";
import { eventHere, metOf } from "../mechanics/course/events.ts";
import { freeOf } from "../mechanics/course/forge.ts";
import { waitingAt } from "../mechanics/course/hard-rooms.ts";
import { caseNoise, waitsView } from "../mechanics/noise/index.ts";
import { waitsIn } from "../mechanics/noise/waits.ts";
import type { NoiseRun, NoiseState } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { FRAIL, fight } from "./helpers/asked-fight.ts";
import { flat } from "./helpers/course-fixture.ts";
import { DIGS, atDigs, courseRun, digPage, digStep, eventOf } from "./helpers/dig-site.ts";

const ACTS = [1, 2, 3] as const;
const quiet = (state: GameState, g: Game = game) => ({ game: g, state, log: createLog(false) });
const keysOf = (s: GameState): string[] => legalActions(game, s).map((l) => actionKey(l.action));
function took(s: GameState, key: string, g: Game = game) {
  const l = legalAction(g, s, key), r = l === null ? null : step(g, s, l.action);
  if (r === null || !r.ok) throw new Error(`${key} is not legal here`);
  return { s: r.state, events: flat(r.events) };
}
/** A run on the board of an act's map, `at` the stop it has just left (none: before its first). */
function onMap(act: ActNo, n: number, at: (x: MapStop) => boolean = () => false, difficulty: Difficulty = "regular"): GameState | null {
  const s = cloneState(newRun(game, { seed: seed(n), difficulty }));
  s.screen = { screen: "board" };
  s.run.act = act;
  const map = makeMap(game, s.run, act), stop = map.stops.find(at);
  map.at = stop?.id ?? null;
  s.run.map = map;
  s.run.day = (stop?.row ?? 0) + 1;
  return stop === undefined && at.length > 0 ? null : s;
}
const waysOn = (s: GameState) => legalActions(game, s).flatMap(({ action: a }) => (a.t === "travel" ? [a.stop] : []));

describe("the map", () => {
  // BRIEF 5.24 (LN46). Regression: the row before the boss was filled with Rests, so 201 of 481 stops offered two of the same.
  it("offers three ways on at most stops, and hardly ever a choice between two of the same", () => {
    const pages = Array.from({ length: 60 }, (_, n) => ACTS.flatMap((act) => {
      const { stops } = onMap(act, n + 1)!.run.map!;
      return stops.filter((x) => x.to.length > 1).map((x) => x.to.map((id) => stops.find((y) => y.id === id)!.kind));
    })).flat();
    expect(pages.filter((kinds) => kinds.length > 2).length / pages.length).toBeGreaterThan(2 / 3);
    expect(pages.filter((kinds) => new Set(kinds).size === 1).length / pages.length).toBeLessThan(0.02);
  });

  // BRIEF 5.24 (LN45).
  it("says what each way pays before it is chosen: a harder fight a keepsake, a plain one ore and no keepsake", () => {
    const stops = Array.from({ length: 10 }, (_, n) => mapView(game, onMap(1, n + 1)!.run)!.stops).flat();
    const says = (kind: string) => stops.filter((x) => x.kind === kind).map((x) => [/keepsake/.test(x.says), / ore/.test(x.says)].join());
    expect([new Set(says("vein")), new Set(says("hollow"))]).toEqual([new Set(["true,false"]), new Set(["false,true"])]);
  });

  // 2026-12-23: a first player saw what each hard room pays before going in, and not who is in it.
  it("says who waits in each hard room, and he is who is met there", () => {
    let met = 0;
    for (const act of ACTS)
      for (let n = 1; n <= 12; n++) {
        const { stops } = onMap(act, n)!.run.map!;
        for (const room of stops.filter((x) => x.kind === "vein")) {
          const s = onMap(act, n, (x) => x.kind !== "bench" && x.to.includes(room.id));
          if (s === null || !waysOn(s).includes(room.id)) continue;
          const { name = "" } = mapView(game, s.run)!.stops.find((x) => x.id === room.id)!, { screen } = took(s, `travel:${room.id}`).s;
          expect([name, screen.screen === "encounter" && screen.enc.enemies.some((e) => name.includes(game.content.enemies[e.enemy]!.name))]).toEqual([name, true]);
          met++;
        }
      }
    expect(met).toBeGreaterThan(20);
  });

  // LN54, LN325. Regression: on 120 of 300 maps every road came to the King with two keepers' things or more.
  it("names each fight that gives a keeper's thing, which is hers as it is won, and some road comes to the King with one at most", () => {
    const got = new Set<string>(), gives = new Set(Object.values(game.content.cases).filter((c) => {
      const f = fight([["sledge", 9]], { room: c.id, weak: true, hp: 900, alone: true });
      for (let turn = 0; turn < 12 && c.onClose.length > 0 && f.s.screen.screen === "encounter"; turn++) f.work(f.may("sledge@1") ? "sledge@1" : "");
      for (const flag of f.s.run.flags) got.add(flag);
      return f.s.run.flags.length > 0;
    }).map((c) => c.id as string));
    expect(got).toEqual(new Set(Object.values(KIT)));
    for (let n = 1; n <= 40; n++)
      for (const act of [2, 3] as const) {
        const { run } = onMap(act, n)!, { stops } = run.map!, has = (x: MapStop): number => Number(x.case !== null && gives.has(x.case));
        for (const x of mapView(game, run)!.stops) expect([x.id, x.marks?.length ?? 0]).toEqual([x.id, has(stops.find((y) => y.id === x.id)!)]);
        const least = (x: MapStop): number => has(x) + (x.to.length === 0 ? 0 : Math.min(...x.to.map((id) => least(stops.find((y) => y.id === id)!))));
        expect(Math.min(...stops.filter((x) => x.row === 0).map(least))).toBeLessThan(2);
      }
  });

  // Regression (2026-12-23): the same middle fight stood on day 4 of 104 runs out of 104.
  it("holds no middle fight the run before met, where the act has another that may stand there", () => {
    for (const [i, ids] of MIDDLES.entries())
      for (const id of ids.length > 1 ? ids : [])
        for (let n = 1; n <= 12; n++) {
          const { run } = newRun(game, { seed: seed(n), difficulty: "hard", profile: { ...NEW_PROFILE, runsPlayed: 1, met: { [id]: 1 } } });
          const act = ACTS[i]!, { stops } = makeMap(game, { ...run, act }, act), at = (row: number) => stops.find((x) => x.row === row)!.case!;
          // No fight stands right after one with the same foes, and that comes first.
          const opens = (c: CaseId) => caseDef(game.content, c).enemies.map((e) => e.enemy).join();
          if (ids.some((x) => x !== id && opens(x) !== opens(at(0)))) expect(at(3), `seed ${n}, after ${id}`).not.toBe(id);
        }
  });

  // Regression (2026-12-19, 2026-12-23): leaving the stall walked through a Rest and into the boss with no map between.
  it("waits for the press where only one way goes on", () => {
    for (const act of ACTS)
      for (const row of [2, 4, 5]) {
        const s = onMap(act, 5, (x) => x.row === row && x.kind !== "bench")!;
        endDay(quiet(s));
        expect([act, row, s.screen.screen, waysOn(s).length]).toEqual([act, row, "board", 1]);
      }
  });

  // BRIEF 5.133.
  it("shows from its first step the boss the run was dealt, and so does the last page's way for a run lost before him", () => {
    for (const act of [1, 2] as const) {
      const shown = new Set<string>();
      for (let n = 1; n <= 12; n++) {
        const s = newRun(game, { seed: seed(n), difficulty: "hard" });
        const at: GameState = { ...s, run: { ...s.run, act }, screen: { screen: "board" } };
        delete at.run.map;
        ensureMap(quiet(at));
        const { run } = at, map = run.map!, foes = game.content.cases[bossCase(game, run)]!.enemies.map((e) => e.enemy as string);
        const last = map.stops.find((x) => x.kind === LAST_STOP)!, foe = waitingAt(game, run, last)!.foe;
        expect(foes).toContain(foe);
        expect(digOf(game, { ...run, map: { ...map, at: map.stops[0]!.id } }).ahead.find((x) => x.act === act && x.kind === LAST_STOP)!.foes).toContain(foe);
        shown.add(foe);
      }
      expect(shown.size, `act ${act}`).toBe(new Set(drawnBossesOf(game.content.acts[act - 1]!).map((b) => game.content.cases[b.fallback]!.enemies.map((e) => e.enemy).join())).size);
    }
  });
});

describe("a stop", () => {
  // Regression (2026-12-10): the forge offered to raise the Rubble of a Hard run.
  it("the forge and the Rest raise any card but Rubble", () => {
    for (const ore of [{}, { 2: 99, 3: 99, 4: 99 }]) {
      const s = onMap(1, 5, (x) => x.row === 4 && x.kind !== "bench", "hard")!;
      s.run.mech = { ...s.run.mech, [COURSE]: { ore } };
      endDay(quiet(s));
      const at = "2" in ore ? s : took(s, `travel:${waysOn(s)[0]}`).s;
      const raised = keysOf(at).flatMap((k) => /:(?:sit|raise):(\d+)$/.exec(k)?.[1] ?? []).map((uid) => at.run.deck[uid as never]!.card as string);
      expect([raised.length > 0, raised.includes(game.content.hardJunk!)]).toEqual([true, false]);
    }
  });

  // 2026-12-22, 2026-12-23. What a card burned takes with it is the wiki's burn-the-same-level.
  it("a night at the Rest is one of three, sleep, a raise without ore or a card burned, and there is no way on before it is spent", () => {
    const before = onMap(1, 5, (x) => x.row === 4 && x.kind !== "bench")!;
    before.run.mech = { ...before.run.mech, [COURSE]: { ore: {} } };
    endDay(quiet(before));
    const s = took(before, `travel:${waysOn(before)[0]}`).s;
    const nights = (at: GameState) => keysOf(at).filter((k) => /^(offDuty|mech:course:(sit|burn)):/.test(k));
    const kinds = new Set(nights(s).map((k) => k.replace(/:\d+$/, "")));
    expect([kinds, waysOn(s)]).toEqual([new Set(["offDuty:rest", "mech:course:sit", "mech:course:burn"]), []]);
    for (const kind of kinds) {
      const after = took(s, nights(s).find((k) => k.startsWith(kind))!).s;
      expect([kind, nights(after), waysOn(after).length > 0]).toEqual([kind, [], true]);
    }
  });

  // BRIEF 5.51 (LN469, LN480). Regression: Keld's bench gave a card for the taking.
  it("an Event gives nothing for nothing: each choice but walking on has a price or can go badly, and no act there adds a card for free", () => {
    const bad = (xs: readonly Change[]): boolean => xs.length === 0 || xs.some((x) => (x.k === "hp" || x.k === "gold") && x.n < 0);
    for (const e of EVENTS) for (const c of e.choices) expect(walksOn(c) || c.pays.length > 0 || (betOf(c) ?? []).some((o) => bad(o.gets)), `${e.id}: ${c.label}`).toBe(true);
    // LN469: two or three choices, and one of them is to walk on.
    for (const e of EVENTS.filter((x) => x.dig === undefined)) expect([e.id, [2, 3].includes(e.choices.length), e.choices.filter(walksOn).length]).toEqual([e.id, true, 1]);
    const tiers = ACTS.map((): number[] => []);
    for (const act of ACTS)
      for (let n = 1; n <= 12; n++) {
        const s = onMap(act, n, (x) => x.kind === "bench" && x.row > 0);
        if (s === null) continue;
        s.run.gold = 200;
        for (const key of keysOf(s)) {
          const { s: after, events } = took(s, key);
          const got = events.flatMap((e) => (e.e === "cardGained" ? [e.tier] : []));
          if (got.length === 0) continue;
          tiers[act - 1]!.push(...got);
          const choice = metOf(courseRun(after)).at(-1)?.choice, here = eventHere(game, s.run, s.run.mech![COURSE]!);
          const bet = here !== null && choice !== undefined && betOf(here.def.choices[choice]!) !== null;
          expect(bet || events.some((e) => ((e.e === "hp" || e.e === "gold") && e.delta < 0) || e.e === "cardRemoved"), `act ${act}, run ${n}: ${key}`).toBe(true);
        }
      }
    // LN439: a card given there comes at a higher level later in the run too.
    const [first, second, third] = tiers.map((all) => Math.min(...all));
    expect([first! < second!, second! < third!]).toEqual([true, true]);
  });

  // 2026-12-24.
  it("after a boss of Act 2 she has all her health back on Regular, and on Hard only a part of what she lost", () => {
    for (const { fallback } of drawnBossesOf(game.content.acts[1]!))
      for (const hard of [undefined, true] as const) {
        const f = fight(["pick", "pick", "pick"], { room: fallback, hp: 30, ...(hard && { hard }) }), full = f.s.run.maxHp;
        f.s.run.day = game.content.economy.daysPerAct;
        let left = 0;
        for (let i = 0; i < 9 && f.s.run.act === 2; i++) {
          if (f.s.screen.screen === "encounter") for (const e of f.foes) Object.assign(e, { hp: 1, block: 0 });
          left = f.hp;
          f.act(f.s.screen.screen === "encounter" ? "endTurn:1@0" : legalActions(f.game, f.s).map((l) => l.key).find((k) => /^leaveRelic|^skipCard/.test(k))!);
        }
        expect([fallback, f.s.run.act, f.hp > left, f.hp === full]).toEqual([fallback, 3, true, hard === undefined]);
      }
  });

  // 2026-12-23.
  it("nobody tells a story there or in a fight: a boss alone has a line, and only as his fight opens", () => {
    const cases = Object.values(game.content.cases);
    expect(cases.filter((c) => c.told !== undefined || (c.opening !== null && c.tier !== "boss")).map((c) => c.name)).toEqual([]);
  });
});

describe("a dig", () => {
  // KEPT.md, promise 14: nothing in the game is out of reach.
  it("lets her dig out every block that holds something", () => {
    for (const [key, def] of Object.entries(DIGS))
      for (const face of def.faces) {
        const site = siteOf(def, face), d = { def, site, drew: { is: "den" } } as unknown as Dig, dug: number[] = [];
        for (let more = reach(d, dug); more.length > 0; more = reach(d, dug)) dug.push(...more);
        expect([key, face, site.kinds.flatMap((k, at) => (["gold", "find", "mark", "arrow", "past"].includes(k) && !openAt(d, at, dug) ? [at] : []))]).toEqual([key, face, []]);
      }
  });

  const SITES = (Object.keys(DIGS) as DigKey[]).flatMap((key) => eventOf(key).acts.map((act) => ({ key, act })));
  const heard = (s: GameState): number => (s.run.mech![NOISE] as unknown as NoiseRun).count / 10;
  const hasOf = (s: GameState) => ({ hp: s.run.hp, gold: s.run.gold, noise: heard(s), ore: Object.values(courseRun(s).ore).reduce((a, n) => a + n, 0), raise: freeOf(courseRun(s)), card: Object.keys(s.run.deck).length, keepsake: s.run.relics.length });
  const after = (s: GameState, xs: readonly Sign[]) => xs.reduce((a, x) => ({ ...a, [x.k]: a[x.k as "card"] + ("n" in x ? x.n : 1) }), hasOf(s));

  // Regression (2026-12-24): to one with 9 health a star said "14 health" and took 8.
  it.each(SITES)("$key, act $act: each swing and the way out give and take what their signs say, and who is said to go on ahead does", { timeout: 60_000 }, ({ key, act }) => {
    for (const [i, run] of atDigs(key, act, 2).entries()) {
      let s: GameState = { ...run, run: { ...run.run, hp: i === 0 ? 9 : run.run.maxHp - 1 } };
      for (let k = 0; k < 6; k++) {
        const page = digPage(s)!, block = page.blocks.find((b) => b.swing !== null && (b.swing.hp > 0 || b.either !== null)) ?? page.blocks.find((b) => b.swing !== null);
        if (block === undefined) break;
        const now = digStep(s, block.swing!.payload).state, signs = block.signs ?? { pays: [], ways: [{ gets: [] }] };
        expect(signs.ways.map((x) => ({ ...after(s, [...signs.pays, ...x.gets]), noise: heard(s) + block.swing!.noise }))).toContainEqual(hasOf(now));
        if (block.swing!.wakes === 1 && page.woken.k === "waits") expect(waitsView(game, now.run, "next")).toEqual(page.woken.who);
        s = now;
      }
      const { out } = digPage(s)!;
      expect(hasOf(digStep(s, out.payload).state)).toEqual(after(s, out.pays));
    }
  });
});

/** A whole run by a quick player whose every hit fells, state by state; its three nights are spent each in its own way. */
const quick: Game = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) as Game["content"]["enemies"] } };
const whole: readonly GameState[] = (() => {
  const bot = makeBot(quick, { bot: "t2", t2: { beam: 2, maxNodes: 6 } }), nights = [/^mech:course:sit:/, /^mech:course:burn:/, /^offDuty:rest/];
  const all = [newRun(quick, { seed: seed(1), difficulty: "regular" })];
  for (let i = 0; i < 4000 && all.at(-1)!.screen.screen !== "over"; i++) {
    const s = all.at(-1)!, seen = observe(quick, s), night = seen.legal.find((l) => nights[0]?.test(l.key)), free = seen.legal.filter((l) => l.action.t !== "mech");
    if (night !== undefined) nights.shift();
    all.push(took(s, night?.key ?? bot.decide(free.length === 0 ? seen : { ...seen, legal: free }, publicModel(quick, s)).key, quick).s);
  }
  return all;
})();

describe("a whole run", () => {
  // 2026-12-23.
  it("is told on its last page stop by stop, in order, each once and as what it was", () => {
    const end = whole.at(-1)!, { stops, ahead } = digOf(quick, end.run);
    expect(end.screen).toMatchObject({ screen: "over", result: "won" });
    const went: string[] = [];
    for (const { run } of whole) {
      const at = run.map?.stops.find((x) => x.id === run.map!.at), said = `${run.map?.act} ${at?.row} ${at?.kind}`;
      if (at !== undefined && went.at(-1) !== said) went.push(said);
    }
    expect([stops.map((x) => `${x.act} ${x.row} ${x.kind}`), ahead]).toEqual([went, []]);
  });

  // Regression (2026-12-22, 2026-12-23): the price of digging on was met only in the boss's fight, and what went ahead hit as softly
  // as before however much it was fed.
  it.each(ACTS)("dig on, act %i: the health and the harder hits the page adds up are those of the one who then waits with the boss", (act) => {
    const key = `mech:${COURSE}:${DIG_ON}`, first = whole.find((s) => s.screen.screen === "reward" && s.run.act === act && keysOf(s).includes(key))!;
    let s = structuredClone(first), hp = 0, rise = 0;
    delete (s.run.mech![NOISE] as unknown as NoiseRun).waits;
    while (keysOf(s).includes(key)) {
      const { who, was } = digOnHere(game, s.run, s.run.mech![COURSE]!, { screen: "reward", opening: false })!.more;
      hp += who.hp - (was?.hp ?? 0);
      rise = who.rise;
      s = took(s, key).s;
    }
    const waits = waitsIn(s.run)!;
    const met = (more: number) => {
      const f = fight([], { hp: 900, room: bossCase(game, s.run), run: { [NOISE]: { act, count: 0, waits: { ...waits, more } } as unknown as Json } }).work(), [he] = f.foes;
      return { kind: he!.enemy as string, hp: he!.maxHp, rise: f.stacks("rise") };
    };
    const fed = met(waits.more!);
    expect([fed.kind, fed.hp, fed.rise - met(0).rise]).toEqual([waits.kind, hp, rise]);
    expect(rise).toBeGreaterThan(0);
  });
});

// Regression (2026-12-23): with an Eel waiting for the boss, a winning Work's tip promised a Crawler beside him, and what came was the Eel, heavier.
it("a Work that wakes somebody as it wins says what he makes of the one who waits with the boss, and that is who waits then", () => {
  const waiting = (waits: Json | undefined, wakes: number) => {
    const f = fight(["pick"], { foes: [FRAIL], run: { [NOISE]: { act: 1, count: 0, ...(waits !== undefined && { waits }) } } }), n = f.enc.mech![NOISE] as unknown as NoiseState;
    n.told = Array.from({ length: wakes }, () => ({ kind: n.sends, level: 1, due: 9 }));
    const { joins } = f.noise;
    return { joins, waits: waitsView(game, f.work("pick@1").s.run) };
  };
  const [first, more] = [waiting(undefined, 1), waiting({ kind: "delve_eel", level: 1 }, 2)];
  expect(first.joins).toEqual([null]);
  expect(more.joins.map((j) => j!.who.name)).toEqual([more.waits!.name, more.waits!.name]);
  expect([more.joins[0]!.who, more.joins[1]!.who]).toEqual([more.joins[1]!.was, more.waits]);
  expect(more.waits!.hp).toBeGreaterThan(more.joins[0]!.was.hp);
  // Regression (2026-12-23): the page said of a Starving Wolf that he strikes for 0.
  const { run } = newRun(game, { seed: seed(1), difficulty: "hard" });
  for (const kind of new Set(Object.values(game.content.cases).map((c) => (caseNoise(c) as { readonly sends: string }).sends)))
    expect([kind, waitsView(game, { ...run, mech: { ...run.mech, [NOISE]: { act: 1, count: 0, waits: { kind, level: 1 } } as unknown as Json } })!.hit > 0]).toEqual([kind, true]);
});

// BRIEF 5.147.
describe("the lesson", () => {
  type Came = { readonly foes: number; readonly lost: number; readonly dug: boolean };
  const DID: Readonly<Record<LessonStep, (c: Came) => boolean>> = { lay: (c) => c.foes === 0, order: (c) => c.foes === 0, wall: (c) => c.lost === 0, dig: (c) => c.dug, noise: (c) => c.dug && c.foes === 1, two: (c) => c.foes === 0 };

  it.each(LESSON_STEPS)("%s: the row it shows does what it asks, and laying nothing does not", (name) => {
    const board = lessonBoard(name), did = [LESSON_ROWS[name], []].map((row) => {
      const uid = (card: string) => Object.values(board.run.deck).find((c) => c.card === `delve_${card}`)!.uid;
      const { s, events } = took(board, `endTurn:${row.map(([card, at]) => `${uid(card)}@${at}`).join(",")}`);
      return DID[name]({ foes: s.screen.screen === "encounter" ? s.screen.enc.enemies.length : 0, lost: board.run.hp - s.run.hp, dug: events.some((e) => e.e === "mech" && e.by === COURSE && e.ev === "dug") });
    });
    expect(did).toEqual([true, false]);
  });
});
