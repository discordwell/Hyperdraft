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
import { FIGHTS, FOES, STARTER, fight, foe } from "../content/keys.ts";
import { INTEREST, PARK, PARK_LEVEL, PARK_ROOM, act4 } from "../content/park.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { CaseLine, FoeLine } from "../mechanics/types.ts";
import { DEBT, KINDS, LINE } from "../mechanics/types.ts";
import { closingHit } from "../mechanics/line/ride.ts";
import { rowOf, spotKeys } from "../mechanics/line/spots.ts";
import { lineOf } from "../mechanics/state.ts";
import { edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";

const PARK_PACK = act4();
const byId = (id: string): EnemyDef => PARK_PACK.foes.find((d) => d.id === foe(id as FoeKey))!;
const CASE: CaseDef = PARK_PACK.fights[0]!;
const lineOfFoe = (d: EnemyDef): FoeLine => d.mech![LINE] as unknown as FoeLine;
const hitsOf = (a: EnemyDef["pattern"]["actions"][number]): number[] => a.effect.flatMap((o: Op) => (o.op === "attack" && typeof o.amount === "number" ? [o.amount] : []));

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
    expect(CASE.mech![LINE] as unknown as CaseLine).toEqual({ spot: "bowl", kinds: [...KINDS], ultimate: "always", park: true, trick: PARK });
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
    expect(byId("velvet").hp).toBe(PARK_LEVEL.regular.velvet);
    expect(byId("velvet").hp * 2).toBeLessThan(lord.hp);
  });

  it("gives Velvet an offer and a small hit: she hands Sign Here, and hits for no more than the lightest foe of Act 3", () => {
    const v = byId("velvet");
    expect(v.pattern.actions.some((a) => a.effect.some((o) => o.op === "mech" && o.id === DEBT && o.ev === "sign"))).toBe(true);
    const act3Least = Math.min(...act3().foes.flatMap((d) => d.pattern.actions.flatMap(hitsOf)));
    const own: readonly string[] = v.pattern.then.kind === "cycle" ? v.pattern.then.order : [];
    for (const a of v.pattern.actions.filter((x) => own.includes(x.id))) for (const n of hitsOf(a)) expect(n, a.name).toBeLessThanOrEqual(act3Least);
  });

  // Lord Alabaster's other two ways count her landings double and more, so his health there is no measure beside this one's.
  const COUNTS_MORE: ReadonlySet<string> = new Set(spotKeys().flatMap((key) => { const row = rowOf(key)!; return row.boss !== undefined && (row.counts ?? row.multiplies) !== undefined ? [foe(row.boss)] : []; }));
  it("LN601: makes the Receiver the run's largest foe on either setting, all its parts together, but for one whose place multiplies her landings; every act of its a hit that then takes her Block", () => {
    const r = byId("receiver");
    expect([r.hp, r.hardBaseHp]).toEqual([PARK_LEVEL.regular.parts[0], PARK_LEVEL.hard.parts[0]]);
    const all = (at: "regular" | "hard"): number => PARK_LEVEL[at].parts.reduce((n, x) => n + x, 0);
    expect(COUNTS_MORE).toEqual(new Set([foe("lord_collection"), foe("lord_deep")]));
    for (const d of OTHERS.filter((x) => !COUNTS_MORE.has(x.id))) {
      expect(all("regular"), d.id).toBeGreaterThan(d.hp);
      expect(all("hard"), d.id).toBeGreaterThan(d.hardBaseHp ?? d.hp);
    }
    for (const a of r.pattern.actions) for (const effect of [a.effect, a.hardEffect!]) expect([effect[0]!.op, (effect.at(-1) as { ev?: string }).ev], a.name).toEqual(["attack", "collect"]);
    expect(r.traits?.map((t) => [t.says, t.hardSays])).toEqual([[`It hits ${INTEREST.n} harder every turn.`, `It hits ${INTEREST.hard} harder every turn.`], ["Whatever Block you have left after it hits, it takes and wears. It hits harder by half the Block it wears.", undefined]]);
  });

  it("is harder on Hard than on Regular in every number of the Receiver's and its arm's", () => {
    for (const d of [byId("receiver"), byId("velvet")])
      for (const a of d.pattern.actions.filter((x) => x.effect.some((o) => o.op === "mech" && o.ev === "collect"))) {
        const [easy, hard] = [a.effect, a.hardEffect!].map((e) => e.flatMap((o) => (o.op === "attack" ? [o.amount as number] : [])));
        easy!.forEach((n, i) => expect(hard![i]!, `${d.name}'s ${a.name}`).toBeGreaterThan(n));
      }
    expect(byId("receiver").hardBaseHp!).toBeGreaterThan(byId("receiver").hp);
    expect(INTEREST.hard!).toBeGreaterThan(INTEREST.n);
  });

  it("LN621: makes a rails' Bailiff weak: the park's health and first hook on his face, collecting no debt of hers", () => {
    const b = byId("rails_bailiff");
    expect(b.hp).toBe(DEBT_TUNING.park.hp);
    expect(b.pattern.actions.map((a) => [a.name, hitsOf(a)])).toEqual([["Hook", [DEBT_TUNING.park.hit]]]);
    expect(b.mech?.[DEBT]).toBeUndefined();
    expect(b.traits?.map((t) => t.says)).toEqual(["His hook doubles each turn he stands, up to 60."]);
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
    expect(receiver?.hp).toBe(PARK_LEVEL.regular.parts[0]);
  });

  /** Velvet alone at 1 with the arm out, her turn begun, `block` hers. */
  const held = (block: number, difficulty: "regular" | "hard" = "regular"): GameState => {
    const s = edit(game, fightOf(game, fight(PARK), Array.from({ length: 10 }, () => "ollie"), { act: 4, difficulty }), (es) => {
      es.enc.enemies[0]!.hp = 1;
      es.enc.enemies.splice(1);
      es.enc.player.block = 99;
    });
    return edit(game, endTurn(game, s, "ride").state, (es) => {
      es.enc.player.block = block;
      lineOf(es)!.closing = 0;
    });
  };
  const first = (s: GameState): { readonly name: string; readonly hits: readonly number[]; readonly block: number } => {
    const e = (observe(game, s).screen as unknown as { enemies: { name: string; block: number; intent: { parts: { part: string; perHit: number }[] } }[] }).enemies[0]!;
    return { name: e.name, block: e.block, hits: e.intent.parts.filter((p) => p.part === "hit").map((p) => p.perHit) };
  };

  // Velvet at 1 did nothing but shove her for 3 and 4 until she was landed on again, and the Land button said that would
  // leave her at 1: a starter deck went round for ever, and a grind deck built 2,000 Block there in safety.
  it("lets nobody wait on Velvet at 1: the arm that comes out of her hits harder every turn, and goes on from there once the Receiver is out", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const { arm, reach } = PARK_LEVEL[difficulty];
      const more = difficulty === "hard" ? INTEREST.hard! : INTEREST.n;
      let s = held(0, difficulty);
      expect(first(s).hits, difficulty).toEqual([arm]);
      s = endTurn(game, s, "ride").state;
      expect(first(s).hits, difficulty).toEqual([arm + more]);
      s = endTurn(game, play(game, s, inHand(game, s, "ollie")[0]!).state, `land:${read(game, s).enc.enemies[0]!.uid}`).state;
      expect([first(s).name, first(s).hits], difficulty).toEqual(["The Receiver", [reach + 2 * more]]);
    }
  });

  it("puts on the one who hits her the Block that hit leaves her, and the Receiver comes out wearing it", () => {
    const closing = closingHit(read(game, held(0)), lineIn(game, held(0)));
    const s = endTurn(game, held(closing + PARK_LEVEL.regular.arm + 20), "ride").state;
    expect([read(game, s).enc.player.block, first(s).block, first(s).hits]).toEqual([0, 20, [PARK_LEVEL.regular.arm + INTEREST.n + 10]]);
    const lined = play(game, s, inHand(game, s, "ollie")[0]!).state;
    const out = endTurn(game, lined, `land:${read(game, s).enc.enemies[0]!.uid}`).state;
    // The landing that brings it out takes that Block down first.
    const { deals } = (observe(game, lined).screen as unknown as { mech: { line: { lands: { landing: { deals: number } }[] } } }).mech.line.lands[0]!.landing;
    expect([first(out).name, first(out).block]).toEqual(["The Receiver", 20 - deals]);
    // Half the Block it wears is on its hit, less what the landing broke off it.
    expect(first(out).hits).toEqual([PARK_LEVEL.regular.reach + 2 * INTEREST.n + (20 - deals) / 2]);
    // A hit her Block does not stop leaves nothing to take.
    expect(first(endTurn(game, held(3), "ride").state).block).toBe(0);
  });

  it("takes the Block she keeps between turns as it comes out", () => {
    const s = held(60);
    const kept = edit(game, play(game, s, inHand(game, s, "ollie")[0]!).state, (es) => {
      lineOf(es)!.keepBlock = true;
    });
    const out = endTurn(game, kept, `land:${read(game, s).enc.enemies[0]!.uid}`).state;
    expect([first(out).name, first(out).block, read(game, out).enc.player.block]).toEqual(["The Receiver", 60, 0]);
  });

  it("says a landing on Velvet at 1 lets out what is in her, never that it leaves her at 1", () => {
    const s = held(0);
    const lined = play(game, s, inHand(game, s, "ollie")[0]!).state;
    const line = (observe(game, lined).screen as unknown as { mech: { line: { lands: { words: string; brings: boolean }[] } } }).mech.line;
    expect(line.lands.map((l) => l.brings)).toEqual([true]);
    expect(line.lands[0]!.words).toContain("comes out");
    expect(line.lands[0]!.words).not.toContain("stands at 1");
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

  it("goes from Act 3 to the pump room, half of what the Lord took given back (LN634), where the gods offer two and a save loads, and from there to the park, where one loads too", async () => {
    const { game, state } = await arrive();
    expect([state.run.act, state.run.hp, state.screen.screen]).toEqual([4, 9 + Math.floor((state.run.maxHp - 9) / 2), "board"]);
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
