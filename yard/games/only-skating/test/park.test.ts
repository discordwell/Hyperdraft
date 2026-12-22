// The Last Park (T4 unit acts, round 4, 2026-12-20; content/park.ts; mechanic synthesis 2.10, story 7.4): Act 4's one
// fight in three parts, as the owner gave it (LN613, LN614, LN620 to LN622, LN633, LN634). The data part reads the
// park's foes and case without the game. The engine part fights the park directly on the pack's game, then comes to it
// as a run does: Act 3's boss beaten, the pump room, the park, with a save made at each.


import { beforeAll, describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, contentHash, createLog, endDay, initialRun, legalActions, makeMap, observe, seed, step } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { sceneOf } from "../content/act1.ts";
import { act1 } from "../content/act1.ts";
import { act2 } from "../content/act2.ts";
import { act3 } from "../content/act3.ts";
import { bailiffDefs } from "../content/gods.ts";
import type { FoeKey } from "../content/keys.ts";
import { FIGHTS, FOES, fight, foe } from "../content/keys.ts";
import { PARK, PARK_ROOM, RECEIVER_HP, VELVET_HP, act4 } from "../content/park.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { CaseLine, FoeLine } from "../mechanics/types.ts";
import { DEBT, KINDS, LINE } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";

const PARK_PACK = act4();
const byId = (id: string): EnemyDef => PARK_PACK.foes.find((d) => d.id === foe(id as FoeKey))!;
const CASE: CaseDef = PARK_PACK.fights[0]!;
const lineOfFoe = (d: EnemyDef): FoeLine => d.mech![LINE] as unknown as FoeLine;
const hitsOf = (a: EnemyDef["pattern"]["actions"][number]): number[] => a.effect.flatMap((o: Op) => (o.op === "attack" && typeof o.amount === "number" ? [o.amount] : []));

/** A foe's hits in the order it makes them, its opener then its cycle once. */
function hitsInOrder(d: EnemyDef, name: string): number[] {
  const acts = new Map(d.pattern.actions.map((a) => [a.id, a]));
  const order = d.pattern.then.kind === "cycle" ? d.pattern.then.order : [];
  return [...d.pattern.opener, ...order].map((id) => acts.get(id)!).filter((a) => a.name === name).flatMap(hitsOf);
}

/** Every other foe of the run: the three acts' and the gods' Bailiffs. */
const OTHERS: readonly EnemyDef[] = [...[act1(), act2(), act3()].flatMap((a) => a.foes), ...bailiffDefs()];

describe("the Last Park's case (2.10; content/park.ts)", () => {
  it("is the page's a4-park, the story's last fight, and a boss fight", () => {
    expect(PARK).toBe("a4-park");
    expect(CASE.id).toBe(fight(PARK));
    expect(CASE.name).toBe(story.scenes.find((s) => s.key === "a4-boss")!.title);
    expect(CASE.tier).toBe("boss");
    expect([FIGHTS[PARK]!.act, CASE.act]).toEqual([4, 4]);
  });

  it("wears every kind and the Ultimate bonus in every arm (LN616)", () => {
    expect(CASE.mech![LINE] as unknown as CaseLine).toEqual({ spot: "bowl", kinds: [...KINDS], ultimate: "always", park: true });
  });

  it("puts Velvet in front and the rails' Bailiffs behind her, and leaves the Receiver off the board (LN620, LN633)", () => {
    expect(PARK_ROOM).toEqual(["velvet", ...Array.from({ length: DEBT_TUNING.park.rails }, () => "rails_bailiff")]);
    expect(CASE.enemies.map((e) => e.enemy)).toEqual(PARK_ROOM.map(foe));
    expect(CASE.waves).toEqual([]);
  });

  it("opens on Velvet's line, in her own voice", () => {
    expect(CASE.opening).toEqual({ who: { by: "enemy", enemy: foe("velvet"), cast: "Velvet" }, says: sceneOf(PARK).opening!.text });
  });
});

describe("the Last Park's foes (2.10)", () => {
  it("gives each its role in the line's rules: Velvet stops at 1, the Receiver stands up out of her, the rails are on her account", () => {
    expect(PARK_PACK.foes.map((d) => [d.id, lineOfFoe(d).role, d.role])).toEqual([
      [foe("velvet"), "velvet", "boss"],
      [foe("receiver"), "receiver", "boss"],
      [foe("rails_bailiff"), "rails", "regular"],
    ]);
    for (const d of PARK_PACK.foes) expect(lineOfFoe(d).party, d.id).toBe(FOES[d.id as FoeKey].party);
  });

  it("LN614: gives Velvet so little health she falls in a turn, less than half Lord Alabaster's", () => {
    const lord = OTHERS.find((d) => d.id === foe("lord"))!;
    expect(byId("velvet").hp).toBe(VELVET_HP);
    expect(VELVET_HP * 2).toBeLessThan(lord.hp);
  });

  it("gives Velvet an offer and a small hit: she hands Sign Here, and hits for less than any foe of Act 3", () => {
    const v = byId("velvet");
    expect(v.pattern.actions.some((a) => a.effect.some((o) => o.op === "mech" && o.id === DEBT && o.ev === "sign"))).toBe(true);
    const act3Least = Math.min(...act3().foes.flatMap((d) => d.pattern.actions.flatMap(hitsOf)));
    for (const a of v.pattern.actions) for (const n of hitsOf(a)) expect(n, a.name).toBeLessThan(act3Least);
  });

  it("LN601: makes the Receiver the run's largest foe, every act of his taking health, his Reach 9 more each time", () => {
    const r = byId("receiver");
    expect(r.hp).toBe(RECEIVER_HP);
    for (const d of OTHERS) expect(r.hp, d.id).toBeGreaterThan(d.hp);
    expect(r.pattern.actions.every((a) => a.effect.some((o) => o.op === "attack"))).toBe(true);
    const reach = hitsInOrder(r, "Reach");
    expect(reach.slice(1).map((n, i) => n - reach[i]!)).toEqual(reach.slice(1).map(() => 9));
    expect(r.traits?.some((t) => /9 more/.test(t.says))).toBe(true);
  });

  it("LN621: makes a rails' Bailiff weak: the park's health and first hook on his face, collecting no debt of hers", () => {
    const b = byId("rails_bailiff");
    expect(b.hp).toBe(DEBT_TUNING.park.hp);
    expect(hitsInOrder(b, "Hook")).toEqual([DEBT_TUNING.park.hit]);
    expect(b.mech?.[DEBT]).toBeUndefined();
    expect(b.traits?.map((t) => t.says)).toEqual(["His hook doubles each turn he stands."]);
  });
});

// ---- the engine: the park fought directly -----------------------------------------------------------------------------------

describe("the Last Park, fought directly (the pack's game)", () => {
  let game: Game;
  beforeAll(async () => {
    game = (await import("../content/index.ts")).game;
  });
  const start = (): GameState => fightOf(game, fight(PARK), Array.from({ length: 10 }, () => "ollie"), { act: 4 });
  const onBoard = (s: GameState): string[] => read(game, s).enc.enemies.map((e) => e.enemy as string);

  it("stands Velvet in front of the rails' Bailiffs, the Receiver off the board, at a spot of every kind with the Ultimate bonus", () => {
    const s = start();
    expect(onBoard(s)).toEqual(PARK_ROOM.map((k) => foe(k) as string));
    const spot = lineIn(game, s).spot;
    expect([spot.kinds, spot.ultimate]).toEqual([[...KINDS], true]);
  });

  /** Each rails' Bailiff's hook as his intent shows it. */
  const railsHooks = (s: GameState): (number | undefined)[] => {
    const v = observe(game, s).screen as unknown as { readonly enemies: readonly { readonly enemy: string; readonly intent: { readonly parts: readonly { readonly part: string; readonly perHit?: number }[] } | null }[] };
    return v.enemies.filter((e) => e.enemy === foe("rails_bailiff")).map((e) => e.intent?.parts.find((p) => p.part === "hit")?.perHit);
  };

  it("LN621: shows each rails' Bailiff's hook, the park's first on the first turn and doubled on the next", () => {
    const s = start();
    expect(railsHooks(s)).toEqual([DEBT_TUNING.park.hit, DEBT_TUNING.park.hit]);
    const blocked = edit(game, s, (es) => {
      es.enc.player.block = 99;
    });
    expect(railsHooks(endTurn(game, blocked, "ride").state)).toEqual([2 * DEBT_TUNING.park.hit, 2 * DEBT_TUNING.park.hit]);
  });

  it("brings the Receiver in at the health park.ts gives him when Velvet is hit at 1 (the line's `receiver`)", () => {
    const s = edit(game, start(), (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    const velvet = read(game, s).enc.enemies[0]!;
    expect(velvet.enemy).toBe(foe("velvet"));
    const lined = play(game, s, inHand(game, s, "ollie")[0]!).state;
    const after = endTurn(game, lined, `land:${velvet.uid}`).state;
    const receiver = read(game, after).enc.enemies.find((e) => e.enemy === foe("receiver"));
    expect(receiver?.hp).toBe(RECEIVER_HP);
  });
});

describe("Act 4 as a run comes to it (LN613)", () => {
  /** The act's first morning on the pack: a run that has just won Act 3. */
  const arrive = async (): Promise<{ readonly game: Game; readonly state: GameState }> => {
    const { game } = await import("../content/index.ts");
    const run = initialRun(game, { seed: seed(5), difficulty: "regular" });
    run.act = 3;
    run.hp = 9;
    const map = makeMap(game, run, 3);
    const boss = map.stops.find((x) => x.kind === LAST_STOP)!;
    run.map = { ...map, at: boss.id, taken: [boss.id] };
    const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
    endDay({ game, state, log: createLog(false) });
    return { game, state };
  };
  const by = (game: Game, s: GameState, t: string): GameState => {
    const l = legalActions(game, s).find((x) => x.action.t === t)!;
    const r = step(game, s, l.action, { events: false });
    if (!r.ok) throw new Error(`${t} refused`);
    return r.state;
  };

  it("goes from Act 3 to the pump room, healed (LN634), where the gods offer two and a save loads, and from there to the park, where one loads too", async () => {
    const { game, state } = await arrive();
    expect([state.run.act, state.run.hp, state.screen.screen]).toEqual([4, state.run.maxHp, "board"]);
    expect(state.run.map!.stops.map((s) => s.kind)).toEqual(["rest", LAST_STOP]);
    expect(legalActions(game, state).filter((l) => l.key.startsWith(`mech:${DEBT}:take:`))).toHaveLength(2);
    const loaded = JSON.parse(JSON.stringify(state)) as GameState;
    expect(observe(game, loaded)).toEqual(observe(game, state));
    let s = by(game, loaded, "offDuty");
    if (s.screen.screen === "board") s = by(game, s, "travel");
    if (s.screen.screen !== "encounter") throw new Error(`the park is not fought: ${s.screen.screen}`);
    expect([s.run.act, s.screen.enc.caseId]).toEqual([4, fight(PARK)]);
    const again = JSON.parse(JSON.stringify(s)) as GameState;
    expect(observe(game, again)).toEqual(observe(game, s));
    expect(legalActions(game, again).map((l) => l.key)).toEqual(legalActions(game, s).map((l) => l.key));
  });
});
