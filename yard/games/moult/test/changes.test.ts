// Whatever a foe is after a card, a jar, a moult, a hit or its own turn, it shows a move it has. Get It Over With had Loy make
// his move while a shell came down: he was in the Stag's from then on, still showing the move of a man in the open, and the
// page died at the next look (2026-12-23). Here every foe, at every move it has, meets every card and jar that makes a foe
// move now, takes its move or turns it: before and after it is broken, by her or by its own blow, before and after a moult,
// and through the turn's end.
//
//   CHANGES=all: every mover at every move, both sides of each card, and more orders (two minutes in four processes).

import { describe, expect, it } from "vitest";
import type { Action, EnemyId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, enemyDef, gainFavor, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game as moult } from "../content/index.ts";
import { fight } from "../content/foes/kit.ts";
import { SHELLS, shellsOf } from "../mechanics/beasts/loy.ts";

const ALL = process.env["CHANGES"] === "all";
/** Otherwise each move of a foe meets one mover in so many, every mover in its turn. */
const SAMPLE = 6;
/** What makes a foe move now, takes its move away, or sends it another way. */
const MOVERS = /"op":"(changeIntent|turnAround)"|"ev":"(over|slab|feed|feedAll|bait|baitHurt|turned|turnedMight|smell|inFront|inFrontBoth|decoy)"/;
const { cards, enemies, favors = {} } = moult.content;
const foes = Object.values(enemies).map((d) => d.id as string);
/** The game, with a fight for every foe: with another beside it. */
const met = foes.map((foe) => fight(3, `a3_met_${foe}`, "Met", "normal", foe, "ked"));
const game = { ...moult, content: { ...moult.content, cases: { ...moult.content.cases, ...Object.fromEntries(met.map((c) => [c.id, c])) } } } as typeof moult;
const movers = [
  ...Object.values(cards).filter((c) => c.type !== "junk" && !c.id.startsWith("jar_") && MOVERS.test(JSON.stringify(c))).flatMap((c) => (ALL ? [`${c.id}`, `${c.id}+`] : [`${c.id}+`])),
  ...Object.values(favors).filter((f) => MOVERS.test(JSON.stringify(cards[`jar_${f.id}` as never] ?? f))).map((f) => `jar:${f.id}`),
];

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
const fighting = (state: GameState): boolean => state.screen.screen === "encounter";
type Kept = { readonly beasts: { loy: { shells: string[]; at: number; left: number } | null }; cast: number };
const kept = (state: GameState): Kept => (enc(state).mech as unknown as { moult: Kept }).moult;

/** This foe with another beside it, about to make this move, and in her hand the mover, what it sets off, and attacks. */
function facing(foe: string, move: string, mover: string): GameState {
  const [, jar] = mover.split("jar:"), card = mover.replace("+", "");
  const deck = [...(jar === undefined ? [{ card, upgraded: mover.endsWith("+") }] : []), ...(card === "slab" ? [{ card: "over", upgraded: false }] : []), ...Array.from({ length: 3 }, () => ({ card: "cut", upgraded: false }))];
  const state = newRun(game, { seed: seed(5), difficulty: "hard", relics: [], deck } as never);
  Object.assign(state.run, { act: 3, hp: 900, maxHp: 900 });
  const sim = { game, state, log: createLog(false) };
  if (jar !== undefined) gainFavor(sim, jar as never);
  startEncounter(sim, { caseId: met[foes.indexOf(foe)]!.id, soured: false, street: null });
  const [e] = enc(state).enemies;
  e!.intent = { action: move as never, hesitate: false };
  const { loy } = kept(state).beasts;
  if (loy !== null) {
    const [second, first] = [shellsOf(moult.content, 2), shellsOf(moult.content, 1)], shells: readonly string[] = [SHELLS.king, second[0]!, first[0]!, SHELLS.hers], at = foe === SHELLS.king ? 0 : foe === SHELLS.hers ? 3 : second.includes(foe) ? 1 : 2;
    Object.assign(loy, { shells: shells.map((x, i) => (i === at && foe !== "loy_open" && foe !== "loy_cast" && foe !== "loy" ? foe : x)), at, left: 40 });
  }
  enc(state).player.block = 12;
  return state;
}

/** Every foe there shows a move of its own, and the page can look at it. */
function look(state: GameState, did: string): void {
  if (!fighting(state)) return;
  for (const e of enc(state).enemies) {
    const has = enemyDef(moult.content, e.enemy as EnemyId).pattern.actions.map((a) => a.id as string);
    if (e.intent !== null) expect(has, `${did}: ${e.enemy} shows ${e.intent.action}`).toContain(e.intent.action);
  }
  observe(game, state);
}
function does(state: GameState, did: string, is: (a: Action) => boolean): GameState | null {
  if (!fighting(state)) return null;
  const found = legalActions(game, state).find(({ action }) => is(action));
  if (found === undefined) return null;
  const went = step(game, state, found.action);
  if (!went.ok) throw new Error(`refused: ${did}`);
  look(went.state, did);
  // A card that has her choose: the first there is.
  return does(went.state, did, ({ t }) => t === "chooseCard" || t === "scryPlace") ?? went.state;
}
const cardOf = (state: GameState, a: Action): string => (a.t === "play" ? (state.run.deck[a.card]?.card as string | undefined) ?? "jar" : a.t);
/** One thing done, or null where it cannot be: the mover, a hit that breaks the first foe, a moult, the turn's end; `own`: from here its own blow breaks it. */
function act(state: GameState, what: string, mover: string, did: string): GameState | null {
  if (!fighting(state)) return null;
  const now = structuredClone(state) as GameState, e = enc(now), [first] = e.enemies;
  e.player.energy = 9;
  if (what === "break") { Object.assign(first!, { hp: 1, block: 0 }); return does(now, did, (a) => a.t === "play" && cardOf(now, a) === "cut" && (a.target === null || a.target === first!.uid)); }
  if (what === "moult") { e.player.block = Math.max(e.player.block, 12); return does(now, did, (a) => a.t === "mech"); }
  if (what === "own") { Object.assign(first!, { hp: 12, block: 0 }); (kept(now) as unknown as { turned: object[] }).turned.push({ foe: first!.uid, might: false }); return now; }
  if (what === "end") return does(now, did, (a) => a.t === "endTurn");
  const card = mover.startsWith("jar:") ? "jar" : mover.replace("+", "");
  return does(now, did, (a) => a.t === "play" && (cardOf(now, a) === card || (card === "jar" && cardOf(now, a).startsWith("jar"))) && (a.target === null || a.target === first!.uid));
}

/** What is done, and then what: a tree, so that what two orders begin with is played once. */
type Then = { readonly [what: string]: Then };
const END: Then = { end: { end: {} } };
const FEW: Then = { mover: { ...END, break: END, moult: { end: {} } }, break: { mover: END }, moult: { mover: { end: {} } }, own: { mover: END } };
const WHOLE: Then = {
  mover: { ...END, break: END, moult: END },
  break: { mover: { ...END, moult: { end: {} } }, moult: { mover: END }, end: { mover: END, break: { mover: END } }, break: { mover: END } },
  moult: { mover: END, break: { mover: END } },
  own: { ...END, mover: END, moult: { mover: END } },
};

describe("a foe shows a move it has", () => {
  it("knows what makes a foe move", () => expect(movers.map((m) => m.replace("+", ""))).toEqual(expect.arrayContaining(["over", "slab", "chew", "worry", "jar:meat", "jar:honey"])));
  it.each(foes)("%s", (foe) => {
    const wrong = new Set<string>();
    enemyDef(moult.content, foe as EnemyId).pattern.actions.forEach(({ id: move }, i) => movers.forEach((mover, k) => {
      if (!ALL && (i + k) % SAMPLE !== 0) return;
      const walk = (state: GameState, then: Then, did: string): void => {
        for (const [what, next] of Object.entries(then)) {
          const now = `${did}, ${what === "mover" ? mover : what}`;
          let went: GameState | null = null;
          try { went = act(state, what, mover, now); } catch (e) { wrong.add(`${now}: ${(e as Error).message.split("\n")[0]}`); }
          if (went !== null) walk(went, next, now);
        }
      };
      walk(facing(foe, move, mover), ALL ? WHOLE : FEW, `${foe} at ${move}`);
    }));
    expect([...wrong]).toEqual([]);
  });
});
