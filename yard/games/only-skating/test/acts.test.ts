// The parties' acts in their fights (unit acts, T4 round 1; mechanic synthesis 4.1, LN273). Each of the fifteen
// parties' fights asks what 4.1's "what it asks" column says, through a move of a foe in that fight; each boss's every
// act takes health or brings someone in, and a boss's growing act shows its number round by round. The data part reads
// the three acts' packs (content/act1.ts to act3.ts). The engine part plants each party's act once, in a fight of its
// own on the page, and plays it through the pack's game.
//
// The deliberate break: a party whose act is missing from its fight, caught by `missingAsks` on a planted copy.

import { describe, expect, it } from "vitest";
import type { CaseDef, EncSim, EnemyDef, GameState, Op } from "../../../packages/core/src/index.ts";
import { intentHidden, legalAction, observe } from "../../../packages/core/src/index.ts";
import type { PartyId } from "../bible/story.ts";
import { parties } from "../bible/story.ts";
import { act1 } from "../content/act1.ts";
import { act2 } from "../content/act2.ts";
import { act3 } from "../content/act3.ts";
import { game } from "../content/index.ts";
import type { ActPack, FoeKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, FOES, fight, foe } from "../content/keys.ts";
import type { FoeLine } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";

// ---- the data: what each party's foes do ------------------------------------------------------------------------------

/** The enemies and fights of a pack. */
type Pack = { readonly enemies: Readonly<Record<string, EnemyDef>>; readonly cases: Readonly<Record<string, CaseDef>> };

const packOf = (acts: readonly ActPack[]): Pack => ({
  enemies: Object.fromEntries(acts.flatMap((a) => a.foes).map((d) => [d.id, d])),
  cases: Object.fromEntries(acts.flatMap((a) => a.fights).map((c) => [c.id, c])),
});

const opsOf = (d: EnemyDef): readonly Op[] => d.pattern.actions.flatMap((a) => a.effect);
const says = (id: string, ev: string) => (o: Op): boolean => o.op === "mech" && o.id === id && o.ev === ev;
const flagged = (flag: string) => (o: Op): boolean => o.op === "attack" && (o.flags ?? []).includes(flag);
const has = (d: EnemyDef, ...tests: readonly ((o: Op) => boolean)[]): boolean => tests.every((t) => opsOf(d).some(t));
const lineOfFoe = (d: EnemyDef): FoeLine | undefined => d.mech?.[LINE] as FoeLine | undefined;
/** A hit that grows with the troopers on the board (core's count of a foe's kind). */
const perTrooper = (o: Op): boolean => o.op === "attack" && typeof o.amount === "object" && o.amount.of.count === "enemiesNamed";
const attacks = (o: Op): boolean => o.op === "attack";
const mendsSelf = (o: Op): boolean => o.op === "mend";

/**
 * Each party's act, as 4.1's "what it asks" column names it, and what a foe of that party must do for its fight to ask
 * it. A boss's fight asks its boss's acts (the bosses' test below), so these read the fights that are not a boss's.
 */
const ASKS: Readonly<Record<PartyId, { readonly asks: string; readonly holds: (d: EnemyDef) => boolean }>> = {
  conscripts: { asks: "land big, early: a landing carries on through them", holds: (d) => has(d, flagged("loot"), perTrooper) },
  officers: { asks: "ride only under full cover; land on whistle turns", holds: (d) => has(d, says(LINE, "whistle"), flagged("example")) },
  nuns: { asks: "few big tricks over many small", holds: (d) => has(d, says(LINE, "penance")) },
  // What the Wrights ask is the seize's answer; the mend is how a pair of them holds out, and the Cathedral stands alone.
  priests: { asks: "fell the one who holds it", holds: (d) => has(d, says(LINE, "seize")) },
  knights: {
    asks: "land before the armour, ride over it",
    // The armour turn is Block with at most a shove under its biggest hit: T5 r2 (looker-rules finding 4, LN74) gave the
    // wall a shove, since a wall that took nothing was a turn the knights did nothing to her.
    holds: (d) => {
      const hitOf = (a: (typeof d.pattern.actions)[number]): number => a.effect.reduce((n, o) => (o.op === "attack" && typeof o.amount === "number" ? Math.max(n, o.amount) : n), 0);
      const most = Math.max(0, ...d.pattern.actions.map(hitOf));
      return most > 0 && d.pattern.actions.some((a) => a.effect.some((o) => o.op === "gainBlock") && hitOf(a) < most);
    },
  },
  keepers: { asks: "land before the polish; another kind on a roped turn", holds: (d) => has(d, says(LINE, "polish"), says(LINE, "rope")) },
  brutes: { asks: "land on the grabber", holds: (d) => has(d, says(LINE, "grab")) && d.pattern.actions.some((a) => a.effect.some(attacks) && a.effect.some(mendsSelf)) },
  swarm: { asks: "cover many hits; use the spot early", holds: (d) => has(d, says(LINE, "eat"), (o) => o.op === "summon") && d.pattern.actions.some((a) => a.effect.some((o) => o.op === "attack" && o.times !== 1)) },
  debtors: { asks: "land on the Bought", holds: (d) => has(d, says(DEBT, "push")) },
  privateers: { asks: "land each turn, or pay", holds: (d) => has(d, says(LINE, "fee")) },
  hunter: { asks: "stay under his mark, or land", holds: (d) => has(d, says(LINE, "mark")) },
  troupe: { asks: "Hold, or land", holds: (d) => has(d, flagged("cue")) },
  turncoats: { asks: "come owing nothing, or land 720s", holds: (d) => has(d, says(DEBT, "sign")) },
  // Their hiding is the line's, read by their party (mechanics/line/foes.ts `lineIntentHidden`).
  seers: { asks: "land to see them", holds: (d) => lineOfFoe(d)?.party === "seers" },
  collectors: { asks: "a 720, or beat them", holds: (d) => lineOfFoe(d)?.role === "bailiff" },
};

/**
 * Fights known not to ask their party's act, each with why; this unit cannot mend them (another unit's path), and its
 * result asks for each. The Walking Cathedral (a1-walker, content/act1.ts) is the T3 simulation's `cathedral`: three
 * hits of 3, then Block 10 and a hit of 7. It seizes nothing and mends no one, so the Wrights' hard fight does not ask
 * "fell the one who holds it".
 */
const KNOWN: readonly string[] = [];

/** Every fight that is not a boss's whose room holds no foe doing its party's act, as "<party> at <fight>", but the known. */
export function missingAsks(pack: Pack): string[] {
  return FIGHT_KEYS.filter((k) => FIGHTS[k]!.tier !== "boss").flatMap((k) => {
    const party = FIGHTS[k]!.party;
    const c = pack.cases[fight(k)];
    const foes = (c?.enemies ?? []).map((slot) => pack.enemies[slot.enemy]).filter((d): d is EnemyDef => d !== undefined);
    const at = `${party} at ${k}`;
    return foes.some((d) => ASKS[party].holds(d)) || KNOWN.includes(at) ? [] : [at];
  });
}

/** A boss's acts that take no health and bring no one in (4.1, the T3 referee's T7). */
export const idleActs = (d: EnemyDef): string[] => d.pattern.actions.filter((a) => !a.effect.some((o) => o.op === "attack" || o.op === "summon")).map((a) => a.name);

const BOSSES = (Object.keys(FOES) as FoeKey[]).filter((k) => FOES[k].kind === "boss");

/** A foe's acts in the order it makes them, opener then two turns of its cycle, as the names and hits it shows. */
function actsInOrder(d: EnemyDef): { readonly name: string; readonly hit: number | null }[] {
  const byId = new Map(d.pattern.actions.map((a) => [a.id, a]));
  const order = d.pattern.then.kind === "cycle" ? d.pattern.then.order : [];
  return [...d.pattern.opener, ...order, ...order].map((id) => {
    const a = byId.get(id)!;
    const h = a.effect.find((o) => o.op === "attack");
    return { name: a.name, hit: h?.op === "attack" && typeof h.amount === "number" ? h.amount : null };
  });
}

describe("the parties' acts in their fights (4.1)", () => {
  const PACK = packOf([act1(), act2(), act3()]);

  it("puts every one of the fifteen parties in a fight of the page", () => {
    const fought = new Set(FIGHT_KEYS.map((k) => FIGHTS[k]!.party));
    expect(Object.keys(parties).filter((p) => !fought.has(p as PartyId))).toEqual([]);
    expect(Object.keys(parties)).toHaveLength(15);
  });

  it("gives every fight of a party a foe that does what the party asks", () => {
    expect(missingAsks(PACK)).toEqual([]);
  });

  it("break: a party whose act is missing from its fight, caught by missingAsks", () => {
    // The Attendants' polish taken out of every Attendant's moves: each of their fights stops asking it.
    const noPolish: Pack = {
      ...PACK,
      enemies: Object.fromEntries(
        Object.entries(PACK.enemies).map(([id, d]) =>
          lineOfFoe(d)?.party === "keepers" && lineOfFoe(d)?.role !== "boss"
            ? [id, { ...d, pattern: { ...d.pattern, actions: d.pattern.actions.map((a) => ({ ...a, effect: a.effect.filter((o) => !says(LINE, "polish")(o)) })) } } as unknown as EnemyDef]
            : [id, d],
        ),
      ) as Record<string, EnemyDef>,
    };
    const keepers = FIGHT_KEYS.filter((k) => FIGHTS[k]!.party === "keepers" && FIGHTS[k]!.tier !== "boss").map((k) => `keepers at ${k}`);
    expect(missingAsks(noPolish)).toEqual(keepers);
    // The Huntsman's room holding a Crawler in his place: his fight asks nothing of his.
    const hunt = PACK.cases[fight("a2-hunt")]!;
    const noHunter: Pack = { ...PACK, cases: { ...PACK.cases, [hunt.id]: { ...hunt, enemies: [{ enemy: foe("crawler"), cast: null, ownStep: null }] } } };
    expect(missingAsks(noHunter)).toEqual(["hunter at a2-hunt"]);
  });

  it("gives each party's foes their party and each fight its party and spot as marks (LN361)", () => {
    for (const k of FIGHT_KEYS.filter((x) => FIGHTS[x]!.act !== 1)) {
      const c = PACK.cases[fight(k)]!;
      expect(c.marks?.map((m) => m.toLowerCase())).toEqual([parties[FIGHTS[k]!.party].name.toLowerCase(), FIGHTS[k]!.spot]);
      expect((c.mech?.[LINE] as { readonly spot: string }).spot).toBe(FIGHTS[k]!.spot);
    }
    for (const d of [...act2().foes, ...act3().foes]) expect(lineOfFoe(d)?.party).toBe(FOES[d.id as FoeKey].party);
  });

  it("makes every act of each boss take health or bring someone in", () => {
    expect(BOSSES).toEqual(["pay_wagon", "cook", "lord"]);
    for (const k of BOSSES) expect([k, idleActs(PACK.enemies[foe(k)]!)]).toEqual([k, []]);
    // A boss that only armours on one of its acts is caught.
    const wagon = PACK.enemies[foe("pay_wagon")]!;
    const idle: EnemyDef = { ...wagon, pattern: { ...wagon.pattern, actions: [...wagon.pattern.actions, { id: wagon.pattern.actions[0]!.id, name: "Idle", effect: [{ op: "gainBlock", amount: 5, target: { sel: "self" } }] }] as unknown as EnemyDef["pattern"]["actions"] } };
    expect(idleActs(idle)).toEqual(["Idle"]);
  });

  it("grows the Cook's cleaver and Lord Alabaster's 'Off the floor' by 4 a round, shown in each intent, and no other act of theirs", () => {
    for (const [k, growing] of [["cook", "Cleaver"], ["lord", "Off the Floor, Please"]] as const) {
      const d = PACK.enemies[foe(k)]!;
      const acts = actsInOrder(d);
      const swings = acts.filter((a) => a.name === growing).map((a) => a.hit!);
      expect(swings.length).toBeGreaterThan(8);
      // Round by round, 4 more, until the spelled-out rounds end and the last repeats.
      const rising = swings.slice(0, swings.length - 2);
      expect(rising.slice(1).map((n, i) => n - rising[i]!)).toEqual(rising.slice(1).map(() => 4));
      for (const name of new Set(acts.map((a) => a.name).filter((n) => n !== growing))) expect(new Set(acts.filter((a) => a.name === name).map((a) => a.hit)).size).toBe(1);
      expect(d.traits?.some((t) => /4 more/.test(t.says))).toBe(true);
    }
  });
});

// ---- the engine: each party's act, planted once in its fight -----------------------------------------------------------

const TRICKS = Array.from({ length: 10 }, () => "ollie");

/** The fight of a page key on the pack's game, with ten Ollies. */
const start = (key: string, opts: Parameters<typeof fightOf>[3] = {}): GameState => fightOf(game, fight(key), TRICKS, { act: FIGHTS[key]!.act, ...opts });

const foesOn = (s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);

/** Only these foes on the board (a planted state: the rest gone before anything happened). */
const only = (s: GameState, keep: readonly number[]): GameState =>
  edit(game, s, (es) => {
    es.enc.enemies = es.enc.enemies.filter((e) => keep.includes(e.uid as number));
  });

/** A foe's next act planted: the first of its moves whose operations pass `does`. */
function next(s: GameState, uid: number, does: (o: Op) => boolean): GameState {
  return edit(game, s, (es: EncSim) => {
    const e = es.enc.enemies.find((x) => x.uid === uid)!;
    const a = game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.effect.some(does));
    if (a === undefined) throw new Error(`${e.enemy} has no such move`);
    e.intent = { action: a.id, hesitate: false };
  });
}

/** Her Block and energy set (a planted state). */
const setPlayer = (s: GameState, block: number, energy?: number): GameState =>
  edit(game, s, (es) => {
    es.enc.player.block = block;
    if (energy !== undefined) es.enc.player.energy = energy;
  });

/** Plays `n` Ollies from her hand into the line. */
function tricks(s: GameState, n: number): GameState {
  let at = s;
  for (const uid of inHand(game, s, "ollie").slice(0, n)) at = play(game, at, uid).state;
  return at;
}

/** The hits each foe's intent shows (rule 47), by uid. */
function shownHits(s: GameState): Map<number, number> {
  const v = observe(game, s).screen as unknown as { readonly enemies: readonly { readonly uid: number; readonly intent: { readonly parts: readonly { readonly part: string; readonly hits?: number; readonly perHit?: number }[] } | null }[] };
  return new Map(v.enemies.map((e) => [e.uid, (e.intent?.parts ?? []).filter((p) => p.part === "hit").reduce((a, p) => a + (p.hits ?? 0) * (p.perHit ?? 0), 0)]));
}

const canEnd = (s: GameState, payload: string): boolean => legalAction(game, s, `endTurn:${payload}`) !== null;
const gold = (s: GameState): number => s.run.gold;
const hpLost = (from: GameState, to: GameState): number => from.run.hp - to.run.hp;
const enemyHp = (s: GameState, uid: number): number => read(game, s).enc.enemies.find((e) => e.uid === uid)!.hp;

describe("each party's act, planted once in its own fight (the pack's game)", () => {
  it("the Levy: each hits 1 harder for each trooper standing, and a hit past her Block takes coin (a2-gap)", () => {
    const s = start("a2-gap");
    const [a, b] = foesOn(s);
    // T5 fixer (finding 1): the Front Trooper's Snatch at 5 a trooper less 1, so 7 with three standing and 6 with two.
    expect([...shownHits(s).values()]).toEqual([7, 7, 7]);
    expect([...shownHits(only(s, [a!, b!])).values()]).toEqual([6, 6]);
    const one = setPlayer(next(only(s, [a!]), a!, flagged("loot")), 0);
    expect(gold(endTurn(game, one).state)).toBeLessThan(gold(one));
  });

  it("the Provosts: the whistle, and she cannot ride next turn (a1-poster)", () => {
    const s = start("a1-poster");
    const [provost] = foesOn(s);
    const whistled = endTurn(game, setPlayer(next(only(s, [provost!]), provost!, says(LINE, "whistle")), 99)).state;
    const lined = tricks(whistled, 1);
    expect(canEnd(lined, "ride")).toBe(false);
    expect(canEnd(lined, `land:${provost}`)).toBe(true);
  });

  it("the Sisters: penance hits more for each trick she played last turn (a1-first-bell)", () => {
    const s0 = start("a1-first-bell");
    const [sister] = foesOn(s0);
    const s = only(s0, [sister!]);
    const planted = setPlayer(next(s, sister!, says(LINE, "penance")), 0);
    const none = endTurn(game, planted).state;
    const three = endTurn(game, tricks(planted, 3), `land:${sister}`).state;
    expect(hpLost(planted, three)).toBeGreaterThan(hpLost(planted, none));
  });

  it("the Wrights: a seized trick is held from her discard pile (a1-first-shrine)", () => {
    const s0 = start("a1-first-shrine");
    const [wright] = foesOn(s0);
    const s = setPlayer(next(only(s0, [wright!]), wright!, says(LINE, "seize")), 99);
    const after = endTurn(game, tricks(s, 1), `land:${wright}`).state;
    expect(lineIn(game, after).seized).toHaveLength(1);
  });

  it("the Unbending: armour one turn, so a landing that turn meets it (a1-bridge)", () => {
    const s0 = start("a1-bridge");
    const [knight] = foesOn(s0);
    const after = endTurn(game, setPlayer(next(s0, knight!, (o) => o.op === "gainBlock"), 99)).state;
    expect(read(game, after).enc.enemies.find((e) => e.uid === knight)!.block).toBeGreaterThan(0);
  });

  it("the Attendants: polish takes a riding line's last trick, and the rope closes the spot (a2-bowl)", () => {
    const s0 = start("a2-bowl");
    const [attendant] = foesOn(s0);
    const s = only(s0, [attendant!]);
    const polished = endTurn(game, setPlayer(tricks(next(s, attendant!, says(LINE, "polish")), 3), 99), "ride").state;
    expect(lineIn(game, polished).tricks).toHaveLength(2);
    const roped = endTurn(game, setPlayer(next(s, attendant!, says(LINE, "rope")), 99)).state;
    expect(lineIn(game, roped).spot.open).toBe(false);
    expect(lineIn(game, roped).spot.ropedBy).toBe(attendant);
  });

  it("the Greedyguts: grabbed, she cannot ride and lands only on the grabber; a bite mends him (a2-larder)", () => {
    const s0 = start("a2-larder");
    const [grabber, other] = foesOn(s0);
    const s = next(next(s0, grabber!, says(LINE, "grab")), other!, (o) => o.op === "gainBlock");
    const grabbed = tricks(endTurn(game, setPlayer(s, 99)).state, 1);
    expect(lineIn(game, grabbed).grabbedBy).toBe(grabber);
    expect(canEnd(grabbed, "ride")).toBe(false);
    expect(canEnd(grabbed, `land:${other}`)).toBe(false);
    expect(canEnd(grabbed, `land:${grabber}`)).toBe(true);
    const hurt = edit(game, only(s0, [grabber!]), (es) => {
      es.enc.enemies[0]!.hp = 20;
    });
    const bit = endTurn(game, setPlayer(next(hurt, grabber!, mendsSelf), 99)).state;
    expect(enemyHp(bit, grabber!)).toBeGreaterThan(20);
  });

  it("the Teeming: one more comes in, and the spot is eaten (a2-first-swarm)", () => {
    const s0 = start("a2-first-swarm");
    const [first] = foesOn(s0);
    const after = endTurn(game, setPlayer(next(s0, first!, (o) => o.op === "summon"), 99)).state;
    expect(foesOn(after).length).toBe(4);
    expect(lineIn(game, after).spot.open).toBe(false);
  });

  it("the Bought: a debt pushed on her unless she landed on him (a2-air)", () => {
    const s0 = start("a2-air");
    const [owing] = foesOn(s0);
    const s = setPlayer(next(only(s0, [owing!]), owing!, says(DEBT, "push")), 99);
    expect(debtIn(game, endTurn(game, s).state).owed).toHaveLength(1);
    expect(debtIn(game, endTurn(game, tricks(s, 1), `land:${owing}`).state).owed).toHaveLength(0);
  });

  it("the Licensed: coin for a turn her line rides, none for a landed one (a2-seal)", () => {
    const s0 = start("a2-seal");
    const [privateer] = foesOn(s0);
    const s = setPlayer(tricks(next(only(s0, [privateer!]), privateer!, says(LINE, "fee")), 2), 99);
    expect(gold(endTurn(game, s, "ride").state)).toBe(gold(s) - 8);
    expect(gold(endTurn(game, s, `land:${privateer}`).state)).toBe(gold(s));
  });

  it("the Huntsman: his net takes a riding line of 25 or more and leaves a smaller one (a2-hunt)", () => {
    const s0 = start("a2-hunt");
    const [hunter] = foesOn(s0);
    const s = next(s0, hunter!, says(LINE, "mark"));
    const big = endTurn(game, setPlayer(tricks(setPlayer(s, 0, 5), 5), 99), "ride").state;
    expect(lineIn(game, big).tricks).toHaveLength(0);
    const small = endTurn(game, setPlayer(tricks(s, 3), 99), "ride").state;
    expect(lineIn(game, small).tricks).toHaveLength(3);
  });

  it("the Mummers: the cue bails a riding line through her Block (a3-first-play)", () => {
    const s0 = start("a3-first-play");
    const [mummer] = foesOn(s0);
    const s = setPlayer(tricks(next(only(s0, [mummer!]), mummer!, flagged("cue")), 3), 99);
    const after = endTurn(game, s, "ride").state;
    expect(lineIn(game, after).tricks).toHaveLength(0);
    expect(lineIn(game, after).bails).toBe(1);
  });

  it("the Oathless: Sign Here into her hand for the fight, and 3 harder a hit for each debt she owes (a3-oath)", () => {
    const s0 = start("a3-oath");
    const [knight] = foesOn(s0);
    const after = endTurn(game, setPlayer(next(s0, knight!, says(DEBT, "sign")), 99)).state;
    expect(inHand(game, after, "sign_here")).toHaveLength(1);
    // T5 fixer (finding 1): the Great Swing at 18, and 3 more a debt.
    const swing = (o: Op): boolean => o.op === "attack" && o.amount === 18;
    const owingTwo = start("a3-oath", { debt: (r) => ({ ...r, owed: [{ id: 1, gift: "nerve", from: "rest" }, { id: 2, gift: null, from: "card" }], nextId: 3 }) });
    expect(shownHits(next(s0, knight!, swing)).get(knight!)).toBe(18);
    expect(shownHits(next(owingTwo, foesOn(owingTwo)[0]!, swing)).get(foesOn(owingTwo)[0]!)).toBe(24);
  });

  it("the Forewarned: hidden while her line rides, shown once she lands (a3-masks)", () => {
    const s0 = start("a3-masks");
    const seers = foesOn(s0);
    const rode = endTurn(game, setPlayer(tricks(s0, 3), 99), "ride").state;
    expect(seers.map((u) => intentHidden(read(game, rode), u as never))).toEqual(seers.map(() => true));
    const landed = endTurn(game, setPlayer(tricks(rode, 1), 99), `land:${seers[0]}`).state;
    expect(seers.filter((u) => foesOn(landed).includes(u)).map((u) => intentHidden(read(game, landed), u as never))).toEqual(seers.filter((u) => foesOn(landed).includes(u)).map(() => false));
  });

  it("the Bailiffs: their own fight, 2 harder a hit for each debt she owes, and felling one there pays none (a3-early)", () => {
    const s0 = start("a3-early", { debt: (r) => ({ ...r, owed: [{ id: 1, gift: "speed", from: "rest" }], nextId: 2 }) });
    const clear = start("a3-early");
    const [first] = foesOn(s0);
    expect([...shownHits(s0).values()]).toEqual([...shownHits(clear).values()].map((n) => n + 2));
    for (const uid of foesOn(s0)) expect(lineOfFoe(game.content.enemies[read(game, s0).enc.enemies.find((e) => e.uid === uid)!.enemy]!)?.role).toBe("bailiff");
    const weak = edit(game, s0, (es) => {
      es.enc.enemies[0]!.hp = 1;
      es.enc.enemies[0]!.block = 0;
    });
    const after = endTurn(game, setPlayer(tricks(weak, 1), 99), `land:${first}`).state;
    expect(foesOn(after)).not.toContain(first);
    expect(debtIn(game, after).owed.map((d) => d.id)).toEqual([1]);
  });
});
