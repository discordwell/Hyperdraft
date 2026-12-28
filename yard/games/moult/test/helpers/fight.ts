// Fights of the game through the real `step`, for every test: what a player can do is a word of `go`, and what she can see is read off
// the page's own view of the fight.

import type { CardId, CaseId, EnemyDef, EnemyState, GameState, LegalAction, Observation } from "../../../../packages/core/src/index.ts";
import { createLog, gameForRun, indexById, legalActions, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { narrate } from "../../../../packages/protocol/src/index.ts";
import { beast, fight as room, leaks, move, plates, strikes } from "../../content/foes/kit.ts";
import { game as pack } from "../../content/index.ts";
import type { BeastsView } from "../../mechanics/beasts.ts";
import type { S } from "../../mechanics/beasts/own.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import type { ShellId } from "../../mechanics/shells.ts";
import { N } from "../../wiki/reads.ts";

export const BLOW = 10, FLICK = 4, LEAK = 4;
const stands = move("stands", "Stands there", null), hits = (n: number, times = 1) => move("hits", "Hits", "bite", strikes(n, times));
/** Foes with nothing about them but what they do each turn, for what two things of hers do together. None smells a moult. */
const PLAIN = {
  still: [stands], hits: [hits(BLOW)], thrice: [hits(FLICK, 3)], hard: [hits(N.over.blow)],
  /** Hits hard on its first turn; for the first time on its third. */
  early: [hits(N.over.blow), ...[1, 2, 3].map((k) => ({ ...stands, id: `stands${k}` as never }))], late: [stands, { ...stands, id: "waits" as never }, hits(BLOW)],
  leaks: [move("cuts", "Cuts", null, leaks(LEAK)), stands], plated: [move("plates", "Puts it on", null, plates(50)), stands],
};
const plain: EnemyDef[] = Object.entries(PLAIN).map(([id, moves]) => beast(id, id, { hp: 400, moves }));
/** The game, with a room for each plain foe, and one for two that stand still: `t_still`, `t_still_still`. They are of no act, so no map has them. */
const content: typeof pack.content = { ...pack.content, enemies: { ...pack.content.enemies, ...indexById(plain) }, cases: { ...pack.content.cases, ...indexById([...Object.keys(PLAIN).map((id) => [id]), ["still", "still"], ["still", "hits"]].map((ids) => room(4 as never, `t_${ids.join("_")}`, "A fight", "normal", ...ids))) } };
export const game: typeof pack = { ...pack, content, tunings: { ...pack.tunings!, base: content } };
/** The game under the shell she wears in this run. */
export const on = (s: GameState): typeof pack => gameForRun(game, s.run);

export type Setup = {
  readonly hard?: boolean; readonly hp?: number; readonly shell?: number; readonly might?: number; readonly energy?: number;
  readonly relics?: readonly string[]; readonly jars?: readonly string[];
  /** The cards behind the hand, in the order they are drawn; and which act and which stop of it this is. */
  readonly draws?: string; readonly act?: number; readonly stop?: number;
  /** What each foe has left, by its place; the moves they open on, for a room that opens in two ways. */
  readonly foes?: readonly number[]; readonly shows?: string; readonly seed?: number;
  /** The boss's shell she has on in place of her own. */
  readonly in?: ShellId | undefined;
};
const words = (script: string): string[] => script.split(" ").filter(Boolean);

/** This fight as it opens, with these cards in her hand (`+`: upgraded): no Shell on, energy for anything and health for a long fight, or what `setup` says. */
export function fight(id: string, hand = "", { hard = false, hp = 900, shell = 0, might = 0, energy = 9, relics = [], jars = [], draws = "cut cut cut cut cut cut cut cut cut", act, stop, foes = [], shows, seed: at = 5, in: wears }: Setup = {}): GameState {
  const deck = words(`${hand} ${draws}`).map((c) => ({ card: c.replace("+", "") as CardId, upgraded: c.endsWith("+") })), of = pack.content.cases[id as CaseId]?.act ?? 1;
  for (let n = at; n < at + 40; n++) {
    const state = newRun(game, { seed: seed(n), difficulty: hard ? "hard" : "regular", deck, ...(wears === undefined ? {} : { tuning: `deal-${wears}` }) });
    Object.assign(state.run, { act: act ?? of, hp, maxHp: Math.max(hp, state.run.maxHp), relics: [...relics], ...(jars.length === 0 ? {} : { favors: [...jars] }) });
    if (stop !== undefined) state.run.map!.at = state.run.map!.stops.find((s) => s.row === stop - 1)!.id;
    startEncounter({ game: on(state), state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
    const { piles, enemies, player } = enc(state), all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].sort((a, b) => a - b), held = words(hand).length;
    if (shows !== undefined && enemies.map((e) => e.intent!.action).join(" ") !== shows) continue;
    Object.assign(piles, { hand: all.slice(0, held).map((uid) => ({ uid, paired: false })), window: [], unseen: all.slice(held) });
    foes.forEach((left, i) => (enemies[i]!.hp = left));
    Object.assign(player, { ...(energy < 0 ? {} : { energy }), ...(shell < 0 ? {} : { block: shell }) });
    player.statuses.grit = might;
    return state;
  }
  throw new Error(`${id} never opens on ${shows}`);
}
/** The same as the game has it: her energy, the Shell she walks in with, and her first five cards off the top of this deck. */
export const opens = (id: string, deck: string, setup: Setup = {}): GameState =>
  fight(id, words(deck).slice(0, N.draw).join(" "), { shell: -1, energy: -1, hp: pack.content.economy.maxHp, ...setup, draws: words(deck).slice(N.draw).join(" ") });

export const inFight = (s: GameState): boolean => s.screen.screen === "encounter";
export const enc = (s: GameState) => { if (s.screen.screen !== "encounter") throw new Error(`the fight is over: ${s.screen.screen}`); return s.screen.enc; };
/** What is kept of her shell in this fight. */
export const her = (s: GameState): S => enc(s).mech!["moult"] as unknown as S;
export const cardOf = (s: GameState, uid: number): string => s.run.deck[uid as never]!.card as string;

/** The same moment with so much on her, and energy for anything. */
export function wears(s: GameState, shell: number, might = enc(s).player.statuses.grit): GameState {
  const now = structuredClone(s), { player } = enc(now);
  Object.assign(player, { energy: 9, block: shell });
  player.statuses.grit = might;
  return now;
}
/** The same moment with these cards in her hand and no others. */
export function holding(s: GameState, hand: string): GameState {
  const now = structuredClone(s), cards = words(hand), { piles } = enc(now), had = piles.hand.map((h) => h.uid), all = [...had, ...piles.unseen, ...piles.discard].slice(0, cards.length);
  all.forEach((uid, i) => { now.run.deck[uid] = { ...now.run.deck[uid]!, card: cards[i]!.replace("+", "") as CardId, tier: cards[i]!.endsWith("+") ? 1 : 0 }; });
  const others = [...had, ...piles.discard].filter((uid) => !all.includes(uid));
  Object.assign(piles, { hand: all.map((uid) => ({ uid, paired: false })), unseen: piles.unseen.filter((uid) => !all.includes(uid)), discard: others });
  return now;
}

// ---- what she does ----------------------------------------------------------------------------------------------------------

type Is = (l: LegalAction) => boolean;
export const can = (s: GameState, is: Is): boolean => legalActions(on(s), s).some(is);
export function does(s: GameState, is: Is, what = "that"): GameState {
  const ways = legalActions(on(s), s), found = ways.find(is);
  if (found === undefined) throw new Error(`cannot do ${what}; there is ${ways.map((l) => l.key).join(" ")}`);
  const done = step(on(s), s, found.action);
  if (!done.ok) throw new Error(`refused: ${what}`);
  return done.state;
}
/** What a word of a script is: "moult", "end", a card ("cut", "cut+"), a jar ("jar:spirit"), either of them at a foe by its name or its place ("cut@sac", "cut@2"; else the first there is), or a card chosen ("choose:cut", "done"). */
function means(s: GameState, word: string): Is {
  const [said, at] = word.replace("jar:", "jar_").split("@") as [string, string?], [, chosen] = said.split("choose:"), id = (chosen ?? said).replace("+", "");
  const is = (uid: number): boolean => cardOf(s, uid) === id && (!said.endsWith("+") || s.run.deck[uid as never]!.tier > 0);
  if (said === "moult") return (l) => l.key === "mech:moult:moult";
  if (said === "end" || said === "done") return ({ action: a }) => a.t === (said === "end" ? "endTurn" : "doneChoosing");
  if (chosen !== undefined) return ({ action: a }) => a.t === "chooseCard" && is(a.card);
  const target = at === undefined ? enc(s).enemies[0]?.uid : /^\d+$/.test(at) ? enc(s).enemies[Number(at) - 1]!.uid : foe(s, at).uid;
  return ({ action: a }) => a.t === "play" && is(a.card) && (a.target === null ? at === undefined : a.target === target);
}
/** Does these one after another. */
export const go = (s: GameState, script: string): GameState => words(script).reduce((now, word) => does(now, means(now, word), word), s);
export const able = (s: GameState, word: string): boolean => can(s, means(s, word));
/** What the page reads out as she does this. */
export function told(s: GameState, word: string): string {
  const went = step(on(s), s, legalActions(on(s), s).find(means(s, word))!.action);
  if (!went.ok) throw new Error(`refused: ${word}`);
  return narrate(went.events, observe(on(s), s), observe(on(s), went.state)).join(" ");
}
export const moult = (s: GameState): GameState => go(s, "moult");
export const end = (s: GameState): GameState => go(s, "end");
export const play = (s: GameState, card: string, at?: string): GameState => go(s, at === undefined ? card : `${card}@${at}`);
export const jar = (s: GameState, id: string, at?: string): GameState => play(s, `jar:${id}`, at);
/** Ends her turns, each in so much Shell, until this foe shows this move. */
export function until(s: GameState, id: string, shown: string, shell = 0): GameState {
  for (let k = 0; k < 12; k++) { s = wears(s, shell); if (shows(s, id) === shown) return s; s = end(s); }
  throw new Error(`${id} never shows ${shown}`);
}

/** The last fight, the King's shell broken and Loy in this one, which is whole. */
export function loyIn(shell: string, cards = "", setup: Setup = {}): GameState {
  const s = fight("a3_loy", "cut", { foes: [1], hp: 9000, ...setup });
  Object.assign(her(s).beasts.loy!, { shells: her(s).beasts.loy!.shells.map((x, at) => (at === 1 ? shell : x)) });
  return holding(wears(go(s, "cut end end"), setup.shell ?? 0), cards);
}

// ---- what she sees ----------------------------------------------------------------------------------------------------------

export const foes = (s: GameState, id: string): EnemyState[] => enc(s).enemies.filter((e) => (e.enemy as string) === id);
export const foe = (s: GameState, id: string): EnemyState => { const [e] = foes(s, id); if (e === undefined) throw new Error(`no ${id} stands there`); return e; };
type Page = Extract<Observation["screen"], { readonly view: "encounter" }>;
export const page = (s: GameState): Page => { const { screen } = observe(on(s), s); if (screen.view !== "encounter") throw new Error("no fight on the page"); return screen; };
export const seen = (s: GameState, id: string) => page(s).enemies.find((e) => (e.enemy as string) === id);
/** The move the page shows over this foe, or null where it makes none. */
export const shows = (s: GameState, id: string): string | null => { const intent = seen(s, id)?.intent ?? null; return intent === null || intent.hesitate ? null : (intent.action as string); };
/** The number of a mark that stands at a foe, or undefined where there is none. */
export const mark = (s: GameState, id: string, of: string): number | undefined => seen(s, id)?.traits?.find((t) => t.id === of)?.n;
/** What a rule of this foe says on the page now. */
export const says = (s: GameState, id: string, of: string): string | undefined => seen(s, id)?.traits?.find((t) => t.id === of)?.says;
export const view = (s: GameState) => page(s).mech!["moult"] as unknown as MoultView & { readonly beasts: BeastsView };
/** A card in her hand as the page has it: its words now, whether it can be played, and why not. */
export const inHand = (s: GameState, id: string) => page(s).hand[enc(s).piles.hand.findIndex((h) => cardOf(s, h.uid) === id)]!;
export const might = (s: GameState): number => enc(s).player.statuses.grit;
export const shell = (s: GameState): number => enc(s).player.block;
/** What the end of this turn takes off her health. */
export const costs = (s: GameState): number => s.run.hp - end(s).run.hp;
export const hand = (s: GameState): string[] => enc(s).piles.hand.map((h) => cardOf(s, h.uid));
export const pile = (s: GameState, of: "discard" | "exhausted" | "unseen"): string[] => enc(s).piles[of].map((uid) => cardOf(s, uid));
export const deck = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card as string).sort();
export const sum = (xs: readonly number[]): number => xs.reduce((n, x) => n + x, 0);

/** A fight that goes on: the same, for a test that follows one through. */
export class Play {
  state: GameState;
  constructor(state: GameState) { this.state = state; }
  go(script: string): this { this.state = go(this.state, script); return this; }
  get enc() { return enc(this.state); }
  get view() { return view(this.state); }
  get on() { return this.enc.player.statuses; }
  get might(): number { return might(this.state); }
  get shell(): number { return shell(this.state); }
  get energy(): number { return this.enc.player.energy; }
  get hp(): number { return this.state.run.hp; }
  get hand(): string[] { return hand(this.state); }
  /** The Might a moult gives now. */
  get gives(): number { return this.view.moult.might; }
  get dead(): boolean { return this.state.screen.screen === "over" && this.hp === 0; }
  foe(at: string | number = 1): EnemyState { return typeof at === "number" ? this.enc.enemies[at - 1]! : foe(this.state, at); }
  shows(id: string): string | null { return shows(this.state, id); }
  mark(id: string, of: string): number | undefined { return mark(this.state, id, of); }
  card(id: string) { return inHand(this.state, id); }
  /** One hit away from falling. */
  weak(at?: string | number): this { Object.assign(this.foe(at), { hp: 1, block: 0 }); return this; }
  with(energy: number): this { this.enc.player.energy = energy; return this; }
  /** Has these cards in her hand beside what is there, out of her deck, and energy for anything. */
  finds(...cards: readonly string[]): this {
    const { piles } = this.enc;
    for (const card of cards) {
      if (this.hand.filter((c) => c === card).length >= cards.filter((c) => c === card).length) continue;
      const uid = [...piles.unseen, ...piles.window, ...piles.discard].find((c) => cardOf(this.state, c) === card);
      if (uid === undefined) throw new Error(`no ${card} in the deck`);
      for (const p of ["unseen", "window", "discard"] as const) piles[p] = piles[p].filter((c) => c !== uid);
      piles.hand = [...piles.hand, { uid, paired: false }];
    }
    return this.with(9);
  }
  /** The health this takes off that foe. */
  took(script: string, at: string | number = 1): number { const { uid, hp } = this.foe(at); this.go(script); return hp - (this.enc.enemies.find((e) => e.uid === uid)?.hp ?? 0); }
  /** What this takes off her, and the Might it gives her. */
  lost(script: string): { readonly health: number; readonly shell: number; readonly might: number } {
    const { hp, shell: on, might: had } = this;
    this.go(script);
    return { health: hp - this.hp, shell: on - this.shell, might: this.might - had };
  }
}
