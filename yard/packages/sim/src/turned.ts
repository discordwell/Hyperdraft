// A choice turned round (`--turned HOW`): any player, but where a choice whose name begins with these words is open it is
// made the other way. The same starts played as the player would and turned round say whether what it always does is right,
// or only what it always does. The names are those a row of `--acts` gives the choices between fights (acts.ts `choiceName`)
// and the buttons in one ("act:..."): a button is taken out of the game itself, so that a player that thinks a turn
// through thinks it through without.
//
// A kit file (kit.ts).

import type { Action, EncSim, Game, GameState, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix } from "../src/model.ts";
import { buttonKey, choiceName } from "./acts.ts";

const HOW = ["never", "always", "once", "twice", "last", "any"] as const;
type Turn = { readonly how: (typeof HOW)[number]; readonly what: string; /** Of a button: closed on this turn of a fight alone, from this act of the run on, and up to the end of this act. */ readonly on?: number; readonly from?: number; readonly until?: number; /** Only while the deck holds so many cards or more. */ readonly cards?: number };

/**
 * "never X", "always X" (the first X there is), "once X" and "twice X" (always, until the deck holds one or two of the card
 * X names), "last X" and "any X" (of those that begin so, where two or more are open), "; " between them; the first that
 * finds its choice open goes before the later ones; or what is wrong with them. In a fight a button can be closed, "never act:x", or pressed once in each
 * turn, as the player would end it, "always act:x"; with "on turn 1", "from act 2" or "until act 3", or several of them in this order, after it where that
 * holds there alone. "with 14 cards" after any of them: only while the deck holds so many or more.
 */
export function turnsOf(words: string): readonly Turn[] | string {
  const out: Turn[] = [];
  for (const w of words.split(";").map((x) => x.trim())) {
    const [, how, what, on, from, until, cards] = /^(\w+) (.+?)(?: on turn (\d+))?(?: from act (\d+))?(?: until act (\d+))?(?: with (\d+) cards)?$/.exec(w) ?? [];
    if (!HOW.includes(how as never)) return `--turned takes ${HOW.join(", ")} and the beginning of a choice's name, not "${w}"`;
    if ((on ?? from ?? until) !== undefined && ((how !== "never" && how !== "always") || !what!.startsWith("act:"))) return `--turned: a turn or an act goes with "never act:..." and "always act:..." alone, not "${w}"`;
    out.push({ how: how as Turn["how"], what: what!, ...(on === undefined ? {} : { on: Number(on) }), ...(from === undefined ? {} : { from: Number(from) }), ...(until === undefined ? {} : { until: Number(until) }), ...(cards === undefined ? {} : { cards: Number(cards) }) });
  }
  return out;
}

/** Whether what is said holds on this turn of a fight, in this act, with so many cards in the deck. */
const holds = (t: Turn, turn: number, act: number, cards: number): boolean => (t.on === undefined || turn === t.on) && (t.from === undefined || act >= t.from) && (t.until === undefined || act <= t.until) && (t.cards === undefined || cards >= t.cards);

/** The game with the buttons these turns name closed where they name them. */
export function closing(game: Game, turns: readonly Turn[]): Game {
  const its = turns.filter((t) => t.how === "never" && t.what.startsWith("act:"));
  return its.length === 0 ? game : withoutButtons(game, (es, button) => its.some((t) => button.startsWith(t.what) && holds(t, es.enc.turn, es.run.act, Object.keys(es.run.deck).length)));
}

/** The game with every button of a fight closed that `isShut` holds of, by its key (acts.ts `buttonKey`): it is on no menu, and refused. */
export function withoutButtons(game: Game, isShut: (es: EncSim, button: string) => boolean): Game {
  type Menu = (es: EncSim, s: never) => readonly string[];
  type Module = { readonly id: string; readonly acts?: { readonly menu: Menu; readonly problem: (es: EncSim, s: never, payload: string) => string | null; readonly play?: true | { readonly menu: Menu } } };
  const without = (m: Module): Module => {
    const { acts } = m ?? {};
    if (acts === undefined) return m;
    const { play } = acts;
    const shut = (es: EncSim, payload: string): boolean => isShut(es, buttonKey({ t: "mech", id: m.id, payload } as Extract<Action, { readonly t: "mech" }>));
    const open = (its: Menu): Menu => (es, s) => its(es, s).filter((p) => !shut(es, p));
    // Some of a module's buttons may stand on a list of their own, those weighed with the plays (core Acts `play`).
    return { ...m, acts: { ...acts, menu: open((es, s) => acts.menu(es, s)), problem: (es, s, p) => (shut(es, p) ? "Closed for this player." : acts.problem(es, s, p)), ...(typeof play === "object" ? { play: { ...play, menu: open((es, s) => play.menu(es, s)) } } : {}) } };
  };
  const mechanics = Object.fromEntries(Object.entries(game.rules.mechanics).map(([k, m]) => [k, without(m as unknown as Module)]));
  return { ...game, rules: { ...game.rules, mechanics: mechanics as unknown as Game["rules"]["mechanics"] } };
}

export class Turned implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly turns: readonly Turn[];
  /** The turn a button was last pressed on for it, and in which fight. */
  private pressed = "";

  constructor(game: Game, inner: Bot, turns: readonly Turn[]) {
    this.game = game;
    this.inner = inner;
    this.turns = turns;
    this.name = `${inner.name}, turned`;
  }

  reset(): void {
    this.inner.reset();
  }

  sees(state: GameState): void {
    (this.inner as { sees?(s: GameState): void }).sees?.(state);
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view === "encounter") return this.inFight(obs, obs.screen, this.inner.decide(obs, model));
    if (obs.legal.length < 2) return this.inner.decide(obs, model);
    let legal = obs.legal;
    for (const t of this.turns) {
      const { how, what } = t;
      if (!holds(t, t.on ?? 0, obs.run.act, obs.run.deck.length)) continue;
      const its = legal.filter((l) => choiceName(this.game, obs, l.action).startsWith(what));
      if (its.length === 0) continue;
      if (how === "never") {
        const others = legal.filter((l) => !its.includes(l));
        if (others.length > 0) legal = others;
      } else if (how === "always") legal = its;
      else if (how === "once" || how === "twice") {
        const wanted = its.filter((l) => "card" in l.action && obs.run.deck.filter((c) => c.card === (l.action as { readonly card: unknown }).card).length < (how === "once" ? 1 : 2));
        if (wanted.length > 0) legal = wanted;
      }
      else if (its.length > 1) return { key: (how === "last" ? its.at(-1)! : its[mix(model.key, 0x7a3) % its.length]!).key, steps: 0, search: null };
    }
    if (legal === obs.legal) return this.inner.decide(obs, model);
    const said = legal.length === 1 ? null : this.inner.decide({ ...obs, legal }, model);
    // A player that reads the choice elsewhere than in the list is turned round all the same.
    return said !== null && legal.some((l) => l.key === said.key) ? said : { key: legal[0]!.key, steps: 0, search: null };
  }

  /** What the player says in a fight, but the button that is always to be pressed before it ends the turn. */
  private inFight(obs: Observation, at: { readonly case: { readonly id: string }; readonly turn: number }, said: Decision): Decision {
    const here = `${obs.run.day} ${at.case.id} ${at.turn}`;
    if (here === this.pressed || obs.legal.find((l) => l.key === said.key)?.action.t !== "endTurn") return said;
    for (const t of this.turns) {
      if (t.how !== "always" || !holds(t, at.turn, obs.run.act, obs.run.deck.length)) continue;
      const button = obs.legal.find((l) => l.action.t === "mech" && buttonKey(l.action).startsWith(t.what));
      if (button === undefined) continue;
      this.pressed = here;
      return { key: button.key, steps: 0, search: null };
    }
    return said;
  }
}
