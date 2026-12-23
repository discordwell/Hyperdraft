// The marks a beast can wear in a fight beside its rule (mechanics/beasts.ts `marks`), in the words and with the numbers of a
// fight: every fight is fought here twice, once with a blow a turn and a moult now and then and once with all she has, and
// each mark is kept as it is first seen.

import type { GameState } from "../../../packages/core/src/index.ts";
import { cardId, createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { OPEN } from "../mechanics/beasts/loy.ts";

type Mark = { readonly id: string; readonly name: string; readonly n?: number; readonly says: string };
const { cards, cases, enemies } = game.content;
const DECK = ["cut", "cut", "cut", "crusher", "plate", "plate", "plate", "plate", "plate"];
/** From this turn on one blow is enough for each, so that what comes after it is met too; and the last turn looked at. */
const LOW = 8, LAST = 40;

function fightOf(id: string): GameState {
  const state = structuredClone(newRun(game, { seed: seed(7), difficulty: "regular" })), one = Object.values(state.run.deck)[0]!;
  Object.assign(state.run, { act: cases[id as never]!.act, hp: 400, maxHp: 400, deck: Object.fromEntries(DECK.map((c, i) => [100 + i, { ...one, uid: 100 + i, card: cardId(c) }])) });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
  return state;
}

function fought(id: string, hard: boolean, seen: Map<string, Map<string, Mark>>): void {
  let state = fightOf(id), turn = 0, hits = 0, answered = false;
  while (state.screen.screen === "encounter" && state.screen.enc.turn <= LAST) {
    const { enc } = state.screen;
    state.run.hp = state.run.maxHp;
    if (enc.turn >= LOW) for (const e of enc.enemies) Object.assign(e, { hp: Math.min(e.hp, 1), block: 0 });
    if (enc.turn !== turn) [turn, hits, answered] = [enc.turn, 0, false];
    const { screen, legal } = observe(game, state);
    if (screen.view !== "encounter") return;
    for (const e of screen.enemies) for (const t of (e.traits ?? []) as readonly Mark[]) {
      const id = e.enemy as string;
      // Every beast drags on: a rule of the book says so.
      if (t.id === "drags" || enemies[id as never]!.traits?.some((x) => x.id === t.id) === true) continue;
      const of = seen.get(id) ?? new Map<string, Mark>();
      seen.set(id, of);
      if (!of.has(t.id) || of.get(t.id)!.n === 0) of.set(t.id, t);
    }
    const play = (type: string): string | undefined => { const may = legal.filter(({ action: a }) => a.t === "play" && cards[state.run.deck[a.card]!.card]?.type === type); return may.at(hard ? -1 : 0)?.key; };
    const moult = (): string | undefined => legal.find((l) => l.key.startsWith("mech:") && l.key.includes("moult"))?.key;
    // Whoever hits him on the floor has him run past the next of his shells.
    const most = enc.enemies.some((e) => (e.enemy as string) === OPEN) ? 0 : hard || turn >= LOW ? 9 : 1;
    const hit = hits < most ? play("attack") : undefined, other = hit !== undefined || answered ? undefined : turn % 3 === 2 ? moult() : play("skill");
    if (hit !== undefined) hits++;
    else answered = true;
    const key = hit ?? other ?? legal.find((l) => l.action.t === "endTurn")?.key ?? legal[0]?.key;
    const went = key === undefined ? null : step(game, state, legalAction(game, state, key as never)!.action);
    if (went === null || !went.ok) return;
    state = went.state;
  }
}

let all: ReadonlyMap<string, ReadonlyMap<string, Mark>> | null = null;
/** A beast's marks, a line each. All fights are fought the first time one is asked for. */
export function marksOf(foe: string): readonly string[] {
  if (all === null) {
    const seen = new Map<string, Map<string, Mark>>();
    for (const id of Object.keys(cases)) for (const hard of [false, true]) fought(id, hard, seen);
    all = seen;
  }
  return [...(all.get(foe)?.values() ?? [])].map((m) => `**${m.name}${m.n === undefined ? "" : ` ${m.n}`}**: ${m.says}`);
}
