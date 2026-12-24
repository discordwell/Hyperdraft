// The marks a beast can wear in a fight beside its rule (mechanics/beasts.ts `marks`), in the words and with the numbers of a
// fight: every fight is fought here twice, once with a blow a turn and a moult now and then and once with all she has, and
// each mark is kept as it is first seen; and so is each look at a fight that had a sign on it for the first time.

import type { EncounterView, GameState } from "../../../packages/core/src/index.ts";
import { cardId, createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { OPEN } from "../mechanics/beasts/loy.ts";
import { LAST as END } from "./run.ts";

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

/** What is told over a foe's head and at its feet, by its names. */
const toldIn = (screen: EncounterView): readonly string[] => screen.enemies.flatMap((e) => [...(e.traits ?? []).map((t) => `at ${t.id} ${t.name}`), ...(e.intent?.parts ?? []).map((p) => `over ${p.part === "mech" ? p.ev : p.part === "status" ? p.status : p.part}`)]);

function keep(screen: EncounterView, looks: Map<string, EncounterView>): void {
  for (const what of toldIn(screen)) if (!looks.has(what)) looks.set(what, screen);
}

function fought(id: string, hard: boolean, seen: Map<string, Map<string, Mark>>, looks: Map<string, EncounterView>): void {
  let state = fightOf(id), turn = 0, hits = 0, answered = false;
  while (state.screen.screen === "encounter" && state.screen.enc.turn <= LAST) {
    const { enc } = state.screen;
    state.run.hp = state.run.maxHp;
    if (enc.turn >= LOW) for (const e of enc.enemies) Object.assign(e, { hp: Math.min(e.hp, 1), block: 0 });
    if (enc.turn !== turn) [turn, hits, answered] = [enc.turn, 0, false];
    const { screen, legal } = observe(game, state);
    if (screen.view !== "encounter") return;
    if (id !== END.fight) keep(screen, looks);
    for (const e of screen.enemies) for (const t of (e.traits ?? []) as readonly Mark[]) {
      const id = e.enemy as string;
      if (enemies[id as never]!.traits?.some((x) => x.id === t.id) === true) continue;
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

/** Every move of whoever stands there as a fight opens, those too that wait for what no fight here came to. */
function moved(id: string, looks: Map<string, EncounterView>): void {
  const open = fightOf(id);
  if (open.screen.screen !== "encounter") return;
  open.screen.enc.enemies.forEach(({ enemy }, i) => {
    for (const { id: action } of enemies[enemy as never]!.pattern.actions) {
      const state = structuredClone(open);
      if (state.screen.screen === "encounter") Object.assign(state.screen.enc.enemies[i]!, { intent: { action, hesitate: false } });
      const { screen } = observe(game, state);
      if (screen.view === "encounter") keep(screen, looks);
    }
  });
}

type Met = { readonly marks: ReadonlyMap<string, ReadonlyMap<string, Mark>>; readonly looks: readonly EncounterView[] };
let all: Met | null = null;
/** All fights are fought the first time one is asked for. */
function met(): Met {
  if (all !== null) return all;
  const seen = new Map<string, Map<string, Mark>>(), looks = new Map<string, EncounterView>();
  for (const id of Object.keys(cases)) for (const hard of [false, true]) fought(id, hard, seen, looks);
  for (const id of Object.keys(cases)) if (id !== END.fight) moved(id, looks);
  return (all = { marks: seen, looks: [...new Set(looks.values())] });
}
/** Every fight but the last, each time something stood in it that had not stood in one before. */
export const looksAt = (): readonly EncounterView[] => met().looks;
/** A beast's marks, a line each. */
export function marksOf(foe: string): readonly string[] {
  return [...(met().marks.get(foe)?.values() ?? [])].map((m) => `**${m.name}${m.n === undefined ? "" : ` ${m.n}`}**: ${m.says}`);
}
