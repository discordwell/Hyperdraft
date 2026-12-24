// Promise 17 (docs/yard/delve/mechanic/synthesis.md 16.2): each keeper's thing takes one thing off the King's side
// (the menders' bucket, the horn, the lamp-thief's sack, the shield-bearer's shield: the pack's dew, song, colour and
// warmth), four examples on the last fight (section 12; story 7.4). Each is played through the engine on the pack's
// own fight 20 with the starter at stone, once with the piece in the kit and once without, the same seed both times.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { clauses, createLog, encSim, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { flagFacts } from "../../../packages/wiki/src/cases.ts";
import { game } from "../content/index.ts";
import { KING, act3FoeId } from "../content/act3/foes.ts";
import { fightId } from "../content/fights.ts";
import { foeId } from "../content/foes.ts";
import type { Piece } from "../content/kit.ts";
import { KIT, KIT_DOES, KIT_FLAGS } from "../content/kit.ts";
import { dataFn } from "../mechanics/course/data.ts";
import { FOES, shutBlocks } from "../mechanics/course/foes/index.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { lightsLit } from "../mechanics/course/ops/counts.ts";
import type { NoiseState, NoiseView } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { CourseState } from "../mechanics/types.ts";
import { wikiData } from "../wiki/index.ts";
import { courseIn } from "./helpers/course-fixture.ts";

const STONE = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));
const THE_KING = foeId("stowe");

/** Fight `n` of the pack with the starter at stone, the kit holding `pieces`. */
function fight(n: number, pieces: readonly Piece[], runSeed = 7, hp = 70): GameState {
  return encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck: STONE, relics: [], flags: pieces.map((p) => KIT[p]), hp }, runSeed);
}

/**
 * The King's fight with his rank (A4: the Hall Miners in front of him) taken off the board, so what Wren loses and what
 * mends is his alone.
 */
function kingAlone(pieces: readonly Piece[]): GameState {
  const s = fight(20, pieces, 7, 2000);
  const e = enc(s);
  e.enemies = e.enemies.filter((x) => x.enemy === THE_KING);
  return s;
}

function act(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}

/** Ends the turn laying nothing. */
const pass = (s: GameState): GameState => act(s, `endTurn:${payloadsOf(game).none(encSim({ game, state: s, log: createLog(false) }))}`);

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** Picks laid on the course's first free blocks, as many as are in hand, up to four: a King's Miner's pick may lie on one (2026-12-22). */
function picksLaid(s: GameState): string {
  const picks = enc(s).piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId("pick"));
  const c = courseIn(s, game);
  const open = Array.from({ length: c.len }, (_, b) => b).filter((b) => !shutBlocks(c).has(b));
  return `endTurn:${picks.slice(0, 4).map((u, i) => `${u}@${open[i]}`).join(",")}`;
}

// A4 (2026-12-18, asks T5-king-idles): the King is act three's (content/act3/foes.ts). He opens on Call the Rows, and a
// Hall Miner comes when none has empty arms, unless the horn stops him; his first blow is his second turn's (2026-12-22),
// and the shield takes it. Each piece takes one part off a turn, never a whole turn.
describe("promise 17: each keeper's thing takes one thing off the King's side", () => {
  it("promise 17: the menders' bucket (dew): his menders stop patching the King", () => {
    const mended = (pieces: readonly Piece[]) => {
      const s = kingAlone(pieces);
      enc(s).enemies[0]!.hp -= 100;
      // The Hall Miner who comes stands in front of him.
      const hp = (at: GameState) => enc(at).enemies.find((e) => e.enemy === foeId("stowe"))!.hp;
      return hp(pass(s)) - hp(s);
    };
    expect([mended(["warmth"]), mended(["warmth", "dew"])]).toEqual([KING.mends, 0]);
  });

  it("promise 17: the horn (song): nobody comes to carry for the King", () => {
    const rank = (pieces: readonly Piece[]) => enc(pass(kingAlone(pieces))).enemies.filter((e) => e.enemy === foeId("hallminer")).length;
    // Turn 1 is his opener. He stands with nobody to carry for him, so one comes.
    expect([rank(["warmth"]), rank(["warmth", "song"])]).toEqual([1, 0]);
  });

  // A4 r3 fixer (2026-12-19; LN443, LN481): what the bar and the reward say each thing does (KIT_DOES) is what his fight
  // does. The horn's words said "no miners come to his fight", and his fight opens with his rank of Hall Miners whatever
  // the kit holds: the horn stops his call, and the rank he opens with stands.
  it("promise 17: the horn's words: the rank he opens with stands by him, none joins it after his blows, and noise still wakes one", () => {
    const miners = (s: GameState) => enc(s).enemies.filter((e) => e.enemy === foeId("hallminer")).length;
    const turns = (s: GameState, n: number) => Array.from({ length: n }).reduce<GameState>((t) => pass(t), s);
    // Both carry a block of hers already (2026-12-22), so on his opener and each move of his cycle he would call one in.
    const laden = (s: GameState) => {
      const c = enc(s).mech!["course"] as unknown as CourseState;
      for (const me of Object.values(c.foes!)) if (me.ask === "hallminer") me.n = 1;
      return s;
    };
    const horn = laden(fight(20, ["warmth", "song"], 7, 2000));
    expect([miners(horn), miners(turns(horn, 5))]).toEqual([KING.rankAtStart, KING.rankAtStart]);
    expect(miners(turns(laden(fight(20, ["warmth"], 7, 2000)), 1))).toBe(KING.rankAtStart + 1);
    expect(KING.rankAtStart).toBeGreaterThan(0);
    const v = observe(game, horn).screen;
    expect((v.view === "encounter" ? (v.mech?.["noise"] as { next?: { kind: string } }) : undefined)?.next?.kind).toBe(foeId("hallminer"));
    expect(KIT_DOES.song.men).toBe("The King calls no miners after his blows. They still step in at each notch of his health, and noise still wakes one.");
  });

  // 2026-12-24: in his walking house and in gold he calls nobody, and the noise wakes a Hall Miner there as in every fight of
  // his. So the horn does another thing there than behind his men, and so does the sack: `KIT_DOES` says each by the way he comes.
  describe.each([["in his house", 308, "kinghouse"], ["in gold", 309, "kinggold"]] as const)("where he comes %s", (_way, n, king) => {
    /** Who stands there once the dark has heard her the time that wakes, each with whether it hides his move. */
    const woken = (pieces: readonly Piece[]) => {
      const s = fight(n, pieces), { wakesAt, mark, unit } = NOISE_TUNING;
      Object.assign(enc(s).mech!["noise"] as unknown as NoiseState, { marks: wakesAt[2]! - 1, heard: wakesAt[2]! * mark * unit });
      const v = observe(game, pass(s)).screen;
      return v.view === "encounter" ? v.enemies.map((e) => [e.enemy, e.intentHidden === true]) : [];
    };
    const he = [act3FoeId(king), false];
    it("promise 17: the horn's words: nobody sleeps by the seam for the noise to wake, and nobody steps in front of him", () => {
      const next = (pieces: readonly Piece[]) => ((s) => (s.view === "encounter" ? (s.mech!["noise"] as unknown as NoiseView).next?.kind ?? null : undefined))(observe(game, fight(n, pieces)).screen);
      expect([next([]), next(["song"])]).toEqual([foeId("hallminer"), null]);
      expect(woken(["song"])).toEqual([he]);
    });
    it("promise 17: the sack's words: it is one light lit from the first turn on, and shows what the Miner who stepped in front will do; the King's own move the dark never hides", () => {
      const lights = (s: GameState) => lightsLit(courseIn(s, game), dataFn(game));
      for (const pieces of [[], ["colour"]] as const) expect([fight(n, pieces), pass(fight(n, pieces))].map(lights)).toEqual([pieces.length, pieces.length]);
      expect([woken([]), woken(["colour"])]).toEqual([[[foeId("hallminer"), true], he], [[foeId("hallminer"), false], he]]);
    });
  });

  it("promise 17: the lamp-thief's sack (colour): every foe of the last fight is lit as if a lampstone stood, and it takes no block", () => {
    const hidden = (pieces: readonly Piece[]) => {
      const v = observe(game, fight(20, pieces)).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return v.enemies.map((e) => e.intentHidden === true);
    };
    // The Old Country's dark hides an unlit foe's intent (2.11); with the sack every foe's shows, and nothing was laid.
    const rank = KING.rankAtStart + 1;
    expect([hidden([]), hidden(["colour"])]).toEqual([Array.from({ length: rank }, () => true), Array.from({ length: rank }, () => false)]);
    // No block went to it: the course's blocks are the same with colour and without. T5 r9 (looker-first-timer F3): the
    // first hand deals no light into a fight the sack lights, so the hands, and the rows of them, may differ; the blocks
    // were the rows' measure of a block taken.
    const blocks = (pieces: readonly Piece[]) => {
      const v = observe(game, fight(20, pieces)).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return JSON.stringify((v.mech?.["course"] as { blocks?: unknown } | undefined)?.blocks);
    };
    expect(blocks(["colour"])).toEqual(blocks([]));
    expect(blocks([])).toMatch(/"free":true/);
  });

  it("promise 17: the shield-bearer's shield (warmth): the King's first blow does nothing", () => {
    // What his own first three turns take from a Wren who lays nothing: his first blow is on his second (2026-12-22).
    const lost = (pieces: readonly Piece[]) => {
      let s = kingAlone([...pieces, "song"]);
      return [1, 2, 3].map(() => {
        const was = s.run.hp;
        s = pass(s);
        return was - s.run.hp > 0;
      });
    };
    expect(lost(["warmth"])).toEqual([false, false, true]);
    expect(lost([])).toEqual([false, true, true]);
  });
});

describe("the kit in a run, on the chassis's board", () => {
  it("each fight that gives a piece gives it as it closes, won by clearing the room", () => {
    const picks = Array.from({ length: 10 }, () => ({ card: kindId("pick"), upgraded: true }));
    const giving = Object.values(game.content.cases).flatMap((c) => c.onClose.flatMap((op) => (op.op === "setFlag" ? [[c, op.flag] as const] : [])));
    // A4: the Old Country's four, and the horn-blower on the King's Stair.
    expect(giving).toHaveLength(5);
    for (const [c, flag] of giving) {
      const s = encounterState(game, { caseId: c.id, difficulty: "regular", soured: false, deck: picks, relics: [], flags: [], hp: 70 }, 7);
      // Every foe at 1 health: each Pick laid fells the front one, so one Work clears the room.
      for (const e of enc(s).enemies) e.hp = 1;
      const after = act(s, picksLaid(s));
      expect(after.run.lastEncounter?.result, c.name).toBe("victory");
      expect(after.run.flags).toEqual([flag]);
    }
  });
});

// T4 round 3 (story 7.4; LN34): a keeper's thing is said by its name, and each move of the King that a thing takes off
// says which thing does it. The pieces were "Dew, a piece of the morning" and the move read "19 damage twice, unless the
// kit holds warmth: Stowe's first blow does nothing and mends 12, ...".
describe("the keepers' things in the King's words", () => {
  const tc = { game, combat: null, voice: "it" as const };
  const king = game.content.enemies[foeId("stowe")]!;
  const said = (name: string) => clauses(tc, king.pattern.actions.find((a) => a.name === name)!.effect);

  it("each piece has its keeper's name, and a meaning a person would say", () => {
    expect(KIT_FLAGS.map((f) => [f.id, f.name])).toEqual([
      [KIT.dew, "The menders' bucket"],
      [KIT.song, "The horn"],
      [KIT.colour, "The lamp-thief's sack"],
      [KIT.warmth, "The shield-bearer's shield"],
    ]);
    // One sentence a clause can carry, which says more than the name (the narration says the name, then this).
    for (const f of KIT_FLAGS) {
      expect(f.meaning).toMatch(/^You have the [^.:]+\.$/);
      expect(f.meaning.toLowerCase()).not.toBe(`you have ${f.name!.toLowerCase()}.`);
    }
  });

  it("the King's moves and his rule say the things that take a part off them, by name, the bucket once for all his moves", () => {
    const bucket = `heals ${KING.mends}`;
    expect(FOES["stowe"]!.more!.filter((line) => /bucket/.test(line))).toEqual([`At each of his moves he heals ${KING.mends} of the health he has lost, unless you have the bucket the King's menders patch him with.`]);
    expect(said("Blow")).toMatch(new RegExp(`^\\d+ damage twice \\([^)]+\\) and ${bucket}$`));
    // His first Call and his first Stand in the Dark are the opener's (2026-12-22): no blow and no Rise, and the blow the shield takes.
    expect(said("Call the Rows")).toBe(bucket);
    expect(said("Stand in the Dark")).toMatch(new RegExp(`^\\d+ damage \\([^)]+\\), unless you have the shield that takes the King's first blow, gains \\d+ Guard and ${bucket}$`));
    for (const a of king.pattern.actions) expect(clauses(tc, a.effect), a.name).not.toMatch(/kit holds|morning|Stowe|dew|song|colour|warmth/);
  });

  // The rule names a thing in the thing's own words, or its entry says nothing of what it changes (2026-12-22, the bucket).
  it("the wiki's entry of each thing that takes a part off his moves or his rule says so", () => {
    const facts = flagFacts(game, wikiData.own);
    const changes = (id: string) => JSON.stringify(facts.find((f) => f.id === id)!.changes);
    for (const id of [KIT.dew, KIT.song, KIT.warmth]) expect(changes(id), id).toContain("The King");
  });
});
