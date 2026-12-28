// A player that weighs what it takes, makes better, buys and puts out by what that is worth to the run (worth.ts), and is the
// build's own in everything else: `--draft weigh`. Every question between two fights that changes the deck is asked alike: a
// card at a reward, a card to be made better, whichever of the deck it is, a shop's shelf.
//
// The fights seldom settle a question alone, and somebody has to choose: so it goes by what they say and by how the cards
// read together (genre.ts), the reading counting for so many fights (`comes`, `stays`).
//
// A kit file (kit.ts).

import type { Action, ActionKey, Game, GameState, Observation, RunState } from "@yard/core";
import { step } from "@yard/core";
import type { Bot, BotOptions, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, mixString } from "../src/model.ts";
import { Faces } from "./faces.ts";
import { Mind } from "./genre.ts";
import type { Rival, Said, WorthNumbers } from "./worth.ts";
import { Contest, WORTH, between } from "./worth.ts";

export type WeighDraftNumbers = {
  readonly worth: WorthNumbers;
  /** So many answers to a question are fought out, those that read best, the player's own among them. */
  readonly many: number;
  /** What one point of the reading, an ordinary card, is as a share of full health a fight: 0.053 at ten rewards of Delve!. */
  readonly point: number;
  /** For how many bouts the reading counts where a card comes: at those rewards four tenths of what 24 bouts said was true. */
  readonly comes: number;
  /**
   * And where a card of the deck is only made better or goes. That moves a fight by 0.02 or so, where a card moves it by 0.1 and
   * luck by 0.6: with the reading at 30 the luckiest card was made better, three of four times a start card, while twelve decks
   * of Delve! with the same raises on their picked cards won 0.8 fights more in its second act (2026-12-25).
   */
  readonly stays: number;
  /** The most fights for one question. */
  readonly most: number;
  /**
   * A coin is worth this part of a full health bar, spread over so many fights. At 1/400 no start card was ever worth its 75 coins,
   * and one less saved 0.022 of the bar a fight in Delve!'s second act (2026-12-25).
   */
  readonly coin: number;
  readonly spread: number;
  /** Only which card is made better is asked, and all else is the player's own. */
  readonly raisesOnly?: true;
};
/**
 * In whole runs on Hard no better than `--draft trials`, on the same twenty starts each (2026-12-25): Delve! 4 won for 5, the
 * Beast 9 for 7, at seven and two and a half times the time.
 */
export const WEIGH_DRAFT: WeighDraftNumbers = { worth: WORTH, many: 8, point: 0.05, comes: 30, stays: 300, most: 48, coin: 1 / 1000, spread: 6 };
/**
 * By the reading alone, with no fight: what is at stake in one card made better is less than so few fights can say. Against
 * `--draft trials` on Hard it leans to a gain in Delve! that is not proved, and shows none in the Beast (TRIAL-DRAFT.md, 2026-12-25).
 */
export const RAISE_BY_READING: WeighDraftNumbers = { ...WEIGH_DRAFT, most: 0, raisesOnly: true };

export type Asked = Rival & { readonly key: ActionKey };
/** What a question came to, for a tool that wants to see it. */
export type Weighed = { readonly act: number; readonly own: ActionKey; readonly work: number; readonly broken: number; readonly said: readonly Said<Asked>[] };

/** The answers that only change the deck, by their kind. */
const CHANGES: ReadonlySet<Action["t"]> = new Set(["takeCard", "skipCard", "upgrade", "removeCard", "copyCard", "buyCard", "tradeCard", "leaveFence"]);

export class WeighDraftBot implements Bot {
  readonly name: string;
  onWeighed: ((w: Weighed) => void) | null = null;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly n: WeighDraftNumbers;
  private readonly faces: Faces;
  private readonly contest: Contest;
  private mind: Mind;
  private seen = "";

  constructor(game: Game, inner: Bot, o: BotOptions, n: WeighDraftNumbers = WEIGH_DRAFT) {
    this.game = game;
    this.inner = inner;
    this.n = n;
    this.name = `${inner.name}, weighing`;
    this.faces = new Faces(game);
    this.contest = new Contest(game, this.faces, o, n.worth);
    this.mind = new Mind(this.faces.reading);
  }

  reset(): void {
    this.inner.reset();
    this.contest.reset();
    this.mind = new Mind(this.faces.reading);
    this.seen = "";
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const own = this.inner.decide(obs, model);
    if (obs.screen.view === "encounter") return own;
    const state = model.sample(0), asked = this.asked(obs, state, own.key);
    if (asked.length < 2) return own;
    const from = this.contest.work, said = this.contest.fight(state, asked, mix(mixString("weigh-draft"), model.key), this.n.most);
    this.onWeighed?.({ act: state.run.act, own: own.key, work: this.contest.work - from, broken: this.contest.broken, said });
    return { key: said[0]!.rival.key, steps: 0, search: null };
  }

  /** The answers to the question this screen asks, where the player's own is one of them; none where it asks nothing of the deck. */
  private asked(obs: Observation, state: GameState, own: ActionKey): Asked[] {
    if (obs.screen.view === "reward" && obs.screen.choice.choice === "card") this.offered(obs.screen.choice.options);
    const its = obs.legal.find((l) => l.key === own)?.action;
    if (its === undefined) return [];
    const from = state.run, after = (action: Action): GameState | null => { const r = step(this.game, state, action, { events: false }); return r.ok ? between(this.game, r.state, state) : null; };
    // An act of a module's asks which card is made better, and nothing else of the deck; the rest of what modules offer is theirs to price.
    const mech = its.t === "mech", raises = mech || this.n.raisesOnly === true;
    if (raises ? !raisesOne(from, after(its)?.run) : !CHANGES.has(its.t)) return [];
    const had = Object.values(from.deck).map((c) => this.faces.of(c));
    this.mind.think(had);
    const out = obs.legal.flatMap(({ key, action }): Asked[] => {
      if (action.t !== "mech" ? mech || !CHANGES.has(action.t) : !mech) return [];
      const s = after(action);
      if (s === null || (raises && !raisesOne(from, s.run))) return [];
      return [{ key, name: changeOf(from, s.run), after: s, pays: ((s.run.gold - from.gold) * this.n.coin) / this.n.spread, guess: this.n.point * this.reads(from, s.run), counts: Object.keys(s.run.deck).some((uid) => from.deck[uid as unknown as keyof typeof from.deck] === undefined) ? this.n.comes : this.n.stays }];
    });
    // The same done to another copy of a card is the same answer.
    const names = new Set<string>();
    // To leave all as it is comes in with the player's own: a shop has more than so many answers, and without it one had to be bought.
    const first = (x: Asked): number => Number(x.key === own || x.name === UNCHANGED), worth = (x: Asked): number => x.guess + x.pays;
    return out.sort((a, b) => first(b) - first(a) || worth(b) - worth(a)).filter((x) => !names.has(x.name) && names.add(x.name)).slice(0, this.n.many);
  }

  private offered(offer: readonly { readonly card: Parameters<Faces["of"]>[0]["card"]; readonly tier: number }[]): void {
    const mark = JSON.stringify(offer.map((c) => [c.card, c.tier]));
    if (mark !== this.seen) this.mind.saw(offer.map((c) => this.faces.of(c)));
    this.seen = mark;
  }

  /** How the deck of `now` reads against that of `was`: what came is worth, less what went; a card made better is one more of itself. */
  private reads(was: RunState, now: RunState): number {
    const of = (run: RunState, but?: number) => Object.values(run.deck).filter((c) => c.uid !== but).map((c) => this.faces.of(c));
    let v = 0;
    for (const c of Object.values(now.deck)) {
      const old = was.deck[c.uid];
      if (old === undefined || c.tier > old.tier) v += this.mind.worth(this.faces.of(c), of(was, c.uid));
    }
    for (const c of Object.values(was.deck)) if (now.deck[c.uid] === undefined) v -= this.mind.worth(this.faces.of(c), of(was, c.uid));
    return v;
  }
}

/** What an answer does to the deck, by the names of the cards and not by which copy it is. */
function changeOf(was: RunState, now: RunState): string {
  const cards = (of: RunState, but: RunState) => Object.values(of.deck).filter((c) => but.deck[c.uid]?.tier !== c.tier).map((c) => `${c.card}+${c.tier}`).sort().join(" ");
  return `${cards(was, now)} > ${cards(now, was)}`;
}
const UNCHANGED = " > ";

/** Whether all that changed is that one card was made better, or that one and copies of it (a game may raise them together). */
function raisesOne(was: RunState, now: RunState | undefined): boolean {
  if (now === undefined) return false;
  const [a, b] = [Object.values(was.deck), Object.values(now.deck)];
  const raised = b.filter((c) => c.tier > (was.deck[c.uid]?.tier ?? Infinity));
  return a.length === b.length && new Set(raised.map((c) => c.card)).size === 1 && b.every((c) => was.deck[c.uid] !== undefined);
}
