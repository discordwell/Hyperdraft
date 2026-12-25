// Proofs of wiki/questions.ts (test/helpers/proof.ts): fights of the pack on Regular through the real `step`, the deck dealt in
// its listed order, and whole runs where an answer is about more than one fight.

import { expect } from "vitest";
import type { Action, EnemyState, GameState, HandCardView, Observation, TraitView } from "../../../../packages/core/src/index.ts";
import { cardId, createLog, encounterKey, favorId, legalActions, newRun, observe, relicId, rngKeys, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { BeastsView } from "../../mechanics/beasts.ts";
import { beastsIn, DRAGS } from "../../mechanics/beasts.ts";
import { endCost } from "../../mechanics/ends.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import { viewOf } from "../../mechanics/moult.ts";
import { N, blowOf, blowsOf, hitOf, mightFor, ruleOf } from "../../wiki/reads.ts";
import { depths, onPage } from "../helpers/page.ts";
import type { Proofs } from "../helpers/proof.ts";

type Encounter = Extract<GameState["screen"], { readonly screen: "encounter" }>["enc"];
type Given = {
  readonly hard?: boolean; readonly hp?: number; readonly act?: 1 | 2 | 3; /** Which stop of the act it is met at. */ readonly stop?: number;
  /** What she has on her. She has the Bit of Fence here only where a proof gives it to her. */
  readonly relics?: readonly string[]; readonly jars?: readonly string[];
  /** The moves the foes begin on, for a room that opens in two ways. */
  readonly shows?: readonly string[];
};
const { cards } = game.content;
const isAttack = (id: string): boolean => cards[cardId(id)]!.type === "attack";

/** A run, and the fight it is in. */
export class Play {
  state: GameState;
  constructor(state: GameState) { this.state = state; }
  /** A fight of the pack. `deck`: the cards in the order they are drawn, "cut+" for an upgraded one; once they are shuffled again the seed deals. */
  static at(room: string, deck: string, given: Given = {}): Play {
    const dealt = deck.split(" ").map((c) => ({ card: cardId(c.replace("+", "")), upgraded: c.endsWith("+") }));
    const first = rngKeys.shuffle(encounterKey(room as never, null), 1), relics = (given.relics ?? []).map((r) => relicId(r));
    for (let n = 1; n < 40; n++) {
      const state = newRun(game, { seed: seed(n), difficulty: given.hard === true ? "hard" : "regular", deck: dealt, forced: { [first]: { forced: "order", uids: dealt.map((_, i) => i + 1) } } as never, ...(given.hp === undefined ? {} : { hp: given.hp }) });
      Object.assign(state.run, { relics, act: given.act ?? 1 }, given.jars === undefined ? {} : { favors: given.jars.map((j) => favorId(j)) });
      if (given.stop !== undefined) state.run.map!.at = state.run.map!.stops.find((s) => s.row === given.stop! - 1)!.id;
      startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
      const play = new Play(state);
      if (given.shows !== undefined && play.enc.enemies.map((e) => e.intent!.action as string).join() !== given.shows.join()) continue;
      expect(play.hand.join(" "), "the hand as it is listed").toBe(deck.split(" ").slice(0, N.draw).join(" "));
      return play;
    }
    throw new Error(`${room} never opens on ${given.shows?.join(", ")}`);
  }
  /** A whole run, walked as far as `until`: every fight on the way won in a blow, nothing taken. */
  static walked(n: number, difficulty: "regular" | "hard", until: (p: Play) => boolean): Play | null {
    const p = new Play(newRun(game, { seed: seed(n), difficulty }));
    for (let k = 0; k < 900 && p.state.screen.screen !== "over"; k++) {
      if (until(p)) return p;
      p.on();
    }
    return null;
  }
  /** One step on: a blow at whoever is left, or past what is offered, or to the next stop. */
  on(): void {
    if (this.fighting) for (const e of this.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
    const ways = legalActions(game, this.state).map((l) => l.action), of = (t: Action["t"]) => ways.find((a) => a.t === t);
    this.does(ways.find((a) => a.t === "play" && a.target !== null && isAttack(this.state.run.deck[a.card]!.card)) ?? of("skipCard") ?? of("leaveRelic") ?? of("leaveFence") ?? of("endTurn") ?? ways[0]!);
  }
  /** From a fight that is won to the next. */
  next(): this {
    expect(this.won, "the fight is won").toBe(true);
    for (let k = 0; k < 20 && !this.fighting; k++) this.on();
    return this;
  }
  get fighting(): boolean { return this.state.screen.screen === "encounter"; }
  get won(): boolean { return !this.fighting && this.state.run.lastEncounter?.result === "victory"; }
  get enc(): Encounter { if (this.state.screen.screen !== "encounter") throw new Error("the fight is over"); return this.state.screen.enc; }
  get obs(): Observation { return observe(game, this.state); }
  /** What the page shows of the moult: limbs, the old shell, what a moult gives now and why it can't be done. */
  get view(): MoultView { return viewOf(this.obs.screen as never)!; }
  get beasts(): BeastsView { return beastsIn(this.obs.screen as never)!; }
  get shell(): number { return this.enc.player.block; }
  get might(): number { return this.enc.player.statuses.grit; }
  get cracked(): number { return this.enc.player.statuses.exposed; }
  get energy(): number { return this.enc.player.energy; }
  get hp(): number { return this.state.run.hp; }
  /** The Might a moult gives now. */
  get gives(): number { return this.view.moult.might; }
  get hand(): readonly string[] { return this.enc.piles.hand.map((h) => this.named(h.uid)); }
  private named(uid: number): string { const c = this.state.run.deck[uid as never]!; return `${c.card}${c.tier > 0 ? "+" : ""}`; }
  foe(id: string, nth = 0): EnemyState { const e = this.enc.enemies.filter((x) => x.enemy === id)[nth]; if (e === undefined) throw new Error(`no ${id} stands there`); return e; }
  has(id: string): boolean { return this.enc.enemies.some((e) => e.enemy === id); }
  shows(id: string, nth = 0): string { return this.foe(id, nth).intent!.action; }
  /** What stands at that foe's feet by this name, and over its head as its move. */
  mark(id: string, name: string): TraitView | undefined { return this.seen(id).traits?.find((t) => t.name === name); }
  seen(id: string): Extract<Observation["screen"], { readonly view: "encounter" }>["enemies"][number] {
    const { uid } = this.foe(id), { screen } = this.obs;
    if (screen.view !== "encounter") throw new Error("the fight is over");
    return screen.enemies.find((e) => e.uid === uid)!;
  }
  /** A card in the hand as the page has it: its words now, whether it can be played, and why not. */
  card(id: string): HandCardView {
    const { screen } = this.obs, at = this.hand.indexOf(id);
    if (screen.view !== "encounter" || at < 0) throw new Error(`no ${id} in the hand: ${this.hand.join(" ")}`);
    return screen.hand[at]!;
  }
  does(action: Action): this {
    const went = step(game, this.state, action);
    if (!went.ok) throw new Error(`refused: ${JSON.stringify(action)}`);
    this.state = went.state;
    return this;
  }
  private take(what: string, is: (a: Action) => boolean): this {
    const found = legalActions(game, this.state).find(({ action }) => is(action));
    if (found === undefined) throw new Error(`cannot ${what} with ${this.hand.join(" ")}`);
    return this.does(found.action);
  }
  /** Plays the first such card, or drinks such a jar, at that foe where it is aimed at one. */
  play(id: string, foe: string | null = null): this {
    const at = foe === null ? null : this.foe(foe).uid;
    return this.take(`play ${id}`, (a) => a.t === "play" && this.named(a.card) === id && (at === null || a.target === at));
  }
  moult(): this { return this.take("moult", (a) => a.t === "mech" && a.payload === "moult"); }
  end(turns = 1): this { for (let k = 0; k < turns; k++) this.take("end the turn", (a) => a.t === "endTurn"); return this; }
  /** One blow away from falling. */
  weak(id: string): this { Object.assign(this.foe(id), { hp: 1, block: 0 }); return this; }
}

/** What a play takes off her or gives her: health and Shell lost, Might gained. */
export function changed(p: Play, by: (p: Play) => unknown): { readonly health: number; readonly shell: number; readonly might: number } {
  const was = { hp: p.hp, shell: p.shell, might: p.might };
  by(p);
  return { health: was.hp - p.hp, shell: was.shell - p.shell, might: p.might - was.might };
}
/** The health a blow of hers takes off a foe. */
function dealt(p: Play, foe: string, by: (p: Play) => unknown): number {
  const was = p.foe(foe).hp;
  by(p);
  return was - p.foe(foe).hp;
}
/** On turn 2 against the Watchman with 5 Might, no Shell and this hand, two Plates in it; the Plates were moulted on turn 1. */
function strong(hand: string, given: Given = {}): Play {
  const p = Play.at("a1_watchman", hand, given).play("plate").play("plate").moult().end();
  expect(p.might).toBe(MIGHT);
  return p;
}
/** The Watchman on its back: her Shell has stopped all of its charge. */
function onItsBack(): Play {
  const p = Play.at("a1_watchman", FULL).end(2);
  expect(p.shows("watchman")).toBe("back");
  return p;
}
const { wears, holds, per, limbs, plate } = N, MIGHT = N.might, TWO = N.twoPlates;
/** Five cards, so that every hand is all of them: with two Cuts, one is in the hand with a limb gone too. */
const CUT = hitOf("cut").n, FULL = "cut plate crusher cut plate", TWICE = "nut cut plate crusher cut";

export const PROOFS: Proofs = {
  // ---- the moult ------------------------------------------------------------------------------------------------------
  "moult-cannot": {
    says: "fact", shows: "All her Shell picked off: no moult, and one again once a Plate is on. Moulted by herself once, or with no energy left, she can't either, though there is Shell on her.",
    run() {
      const bare = Play.at("a1_watchman", "pick pick pick plate cut").play("pick").play("pick").play("pick");
      expect([bare.shell, bare.energy, bare.view.moult.why]).toEqual([0, N.energy, "No Shell on."]);
      expect(() => bare.moult()).toThrow();
      expect(bare.play("plate").moult().view.moults).toBe(1);
      const once = Play.at("a1_watchman", FULL).moult().play("plate");
      expect([once.shell, once.energy, once.view.moult.why]).toEqual([plate, N.energy - N.cost - 1, "Moulted this turn."]);
      const spent = Play.at("a1_watchman", FULL).play("plate").play("cut", "watchman").play("cut", "watchman");
      expect([spent.shell > 0, spent.energy, spent.view.moult.why]).toEqual([true, 0, `A moult costs ${N.cost} energy.`]);
    },
  },
  "moult-smell": {
    says: "fact", shows: "Two foes that are not going to attack do nothing as the turn ends; after a moult both come at her. The Watchman on its back, that can't smell her, does not.",
    run() {
      const met = () => Play.at("a1_waiting", FULL, { shows: ["wings", "watches"] }), quiet = met(), p = met();
      expect(changed(quiet, () => quiet.end())).toMatchObject({ health: 0, shell: 0 });
      p.moult();
      expect([p.shows("watchman"), p.shows("squire")]).toEqual(["lunge", "lunge"]);
      expect(changed(p, () => p.end()).health).toBe(blowOf("watchman", "lunge") + blowOf("squire", "lunge"));
      const down = onItsBack();
      expect(changed(down, () => down.moult().end()).health).toBe(0);
    },
  },
  "moult-when": {
    says: "fact", shows: "Two Pismires about to bite show the same bite after a moult, and that is all that comes; the Squire beside them, who was only watching, comes too. The Watchman on its back makes no other move for a moult.",
    run() {
      const bites = (p: Play) => [0, 1].map((nth) => p.shows("pismire", nth)), p = Play.at("a1_seam", FULL), told = p.seen("pismire").intent!.text;
      expect([bites(p), p.shows("squire")]).toEqual([["bite", "bite"], "watches"]);
      p.moult();
      expect([bites(p), p.seen("pismire").intent!.text, p.shows("squire")]).toEqual([["bite", "bite"], told, "lunge"]);
      expect(changed(p, () => p.end()).health).toBe(2 * blowOf("pismire", "bite") + blowOf("squire", "lunge"));
      const only = Play.at("a1_pismires", FULL).moult();
      expect(changed(only, () => only.end()).health).toBe(4 * blowOf("pismire", "bite"));
      const down = onItsBack();
      expect([down.moult().shows("watchman"), down.view.moults]).toEqual(["back", 1]);
    },
  },
  "moult-overnight": {
    says: "fact", shows: "Nothing is played and no foe strikes: the moult gives twice as much on turn 2. Where the jaws knock Shell off, only what is left is doubled.",
    run() {
      const p = Play.at("a1_watchman", FULL);
      expect([p.shell, p.gives]).toEqual([wears, mightFor(wears)]);
      p.end();
      expect([p.shell, p.gives]).toEqual([wears, mightFor(0, wears)]);
      expect(p.moult().might).toBe(mightFor(0, wears));
      const hit = Play.at("a1_trapjaw", FULL).end(), left = wears - blowOf("trapjaw", "jaws");
      expect([hit.shell, hit.gives]).toEqual([left, mightFor(0, left)]);
    },
  },
  "moult-twice": {
    says: "yes", shows: "Split the Back, a Plate and then her own moult, and the other way about: two moults in a turn. A second one of her own she can't make until the next turn.",
    run() {
      const own = Play.at("a1_watchman", "split plate plate cut crusher").play("split").play("plate").moult();
      expect(own.view.moultsNow).toBe(2);
      expect(own.play("plate").view.moult.why).toBe("Moulted this turn.");
      expect(own.end().play("plate").view.moult.why).toBe(null);
      expect(Play.at("a1_watchman", "split plate plate cut crusher").moult().play("plate").play("split").view.moultsNow).toBe(2);
    },
  },
  "moult-broken": {
    says: "no", shows: "The Trap-jaw knocks all the Shell off in two turns: no Might, no old shell, and a shell that holds no more. The same Shell moulted gives all three.",
    run() {
      const p = Play.at("a1_trapjaw", FULL).end(2);
      expect(p.shell).toBe(0);
      expect([p.might, p.view.cast, p.view.holds, p.view.moults]).toEqual([0, 0, holds, 0]);
      const own = Play.at("a1_trapjaw", FULL).moult();
      expect([own.might, own.view.cast, own.view.holds, own.view.moults]).toEqual([mightFor(wears), wears, holds + N.grows, 1]);
    },
  },

  // ---- Shell ----------------------------------------------------------------------------------------------------------
  "shell-stays": {
    says: "yes", shows: "The jaws take 10 of her 15 Shell: the 5 left are on her next turn, and a moult counts them twice.",
    run() {
      const p = Play.at("a1_trapjaw", FULL).end(), left = wears - blowOf("trapjaw", "jaws");
      expect(left).toBeGreaterThan(0);
      expect([p.enc.turn, p.shell]).toEqual([2, left]);
      expect(p.moult().might).toBe(mightFor(0, left));
      expect(mightFor(0, left)).toBeGreaterThan(mightFor(left));
    },
  },
  "shell-most": {
    says: "fact", shows: "Two moults, and her shell holds 5 more after each, on the next turn as well, and in the next fight what it held at first. Made for a Bigger Woman takes the end off it.",
    run() {
      const p = Play.at("a1_watchman", "split plate cut crusher bigger");
      expect(p.view.holds).toBe(holds);
      expect(p.play("split").view.holds).toBe(holds + N.grows);
      expect(p.play("plate").moult().view.holds).toBe(holds + 2 * N.grows);
      expect(p.end().view.holds).toBe(holds + 2 * N.grows);
      expect(p.play("bigger").view.boundless).toBe(true);
      expect(p.weak("watchman").play("cut", "watchman").next().view.holds).toBe(holds);
    },
  },
  "shell-triple": {
    says: "no", shows: "The Watchman is kept waiting on turn 1 and draws back on turn 2, so the same Shell stands untouched: the moult is worth the same on turns 2 and 3.",
    run() {
      const p = Play.at("a1_watchman", "wait plate crusher cut cut").play("wait", "watchman").end();
      expect([p.enc.turn, p.shell, p.gives]).toEqual([2, wears, mightFor(0, wears)]);
      p.end();
      expect([p.enc.turn, p.shell, p.gives]).toEqual([3, wears, mightFor(0, wears)]);
      expect(p.moult().might).toBe(mightFor(0, wears));
    },
  },
  "shell-next-fight": {
    says: "no", shows: "She wins one fight with two Plates more on than she started with, and one Soft in a shell that a moult has made larger: the next of each run starts as every fight does.",
    run() {
      const p = Play.at("a1_watchman", FULL).play("plate").play("plate").weak("watchman");
      expect(p.shell).toBe(wears + TWO);
      p.play("cut", "watchman").next();
      expect([p.enc.turn, p.shell, p.view.holds]).toEqual([1, wears, holds]);
      const bare = Play.at("a1_watchman", FULL).moult().weak("watchman");
      expect([bare.shell, bare.view.holds]).toEqual([0, holds + N.grows]);
      bare.play("cut", "watchman").next();
      expect([bare.shell, bare.view.holds]).toEqual([wears, holds]);
    },
  },
  "shell-on-foes": {
    says: "fact", shows: "The Sexton's Wife digs herself Shell on turn 1. The Cut of turn 2 meets it and takes no health, and what is left is still on her on turn 3, when the next Cut takes the rest of its damage off her health.",
    run() {
      const p = Play.at("a1_sextons", "cut plate crusher plate plate", { shows: ["bite", "digs"] }).end();
      expect(p.foe("sexton_hen").block).toBe(N.digs);
      expect(dealt(p, "sexton_hen", () => p.play("cut", "sexton_hen"))).toBe(0);
      expect(p.foe("sexton_hen").block).toBe(N.digs - CUT);
      p.end();
      expect(p.foe("sexton_hen").block).toBe(N.digs - CUT);
      expect(dealt(p, "sexton_hen", () => p.play("cut", "sexton_hen"))).toBe(CUT - (N.digs - CUT));
      expect(p.foe("sexton_hen").block).toBe(0);
    },
  },
  "end-turn-number": {
    says: "fact", shows: "What stands on End turn is the health the turn's end then takes, none where Shell stops it all; and what is said there of her Shell is what she wakes with.",
    run() {
      for (const does of [(p: Play) => p, (p: Play) => p.moult(), (p: Play) => p.play("plate")]) {
        const p = does(Play.at("a1_trapjaw", FULL)), told = endCost(game, p.state)!;
        const { health } = changed(p, () => p.end());
        expect([told.least, told.most]).toEqual([health, health]);
        expect(told.shell).toEqual({ least: p.shell, most: p.shell });
      }
      expect(endCost(game, Play.at("a1_trapjaw", FULL).state)!.most).toBe(0);
      expect(endCost(game, Play.at("a1_trapjaw", FULL).moult().state)!.most).toBe(blowOf("trapjaw", "jaws"));
    },
  },

  // ---- Might ----------------------------------------------------------------------------------------------------------
  "might-left-over": {
    says: "fact", shows: "Moults of 15, 14 and 10 new Shell give 3, 2 and 2 Might, and leave nothing on her.",
    run() {
      const p = Play.at("a1_watchman", "split plate plate cut crusher");
      expect(changed(p, () => p.play("split"))).toMatchObject({ shell: wears, might: wears / per });
      p.play("plate").play("plate");
      expect(TWO % per).toBeGreaterThan(0);
      expect(changed(p, () => p.moult())).toMatchObject({ shell: TWO, might: mightFor(TWO) });
      expect(p.shell).toBe(0);
      const ten = Play.at("a1_watchman", "pick cut plate crusher cut").play("pick");
      expect(ten.shell).toBe(mightFor(TWO) * per);
      expect(ten.moult().might).toBe(mightFor(TWO));
    },
  },
  "hit-harder": {
    says: "fact", shows: "A Cut does 6 before the moult of 15 Shell and 9 after it, turns later as well, and each of the hits of All Four at Once does 3 more.",
    run() {
      const four = hitOf("four").n, deck = "cut four plate crusher cut", gives = mightFor(wears), cuts = (p: Play) => dealt(p, "watchman", () => p.play("cut", "watchman"));
      expect(cuts(Play.at("a1_watchman", deck))).toBe(CUT);
      const p = Play.at("a1_watchman", deck).moult();
      expect([p.might, gives > 0]).toEqual([gives, true]);
      expect(cuts(p)).toBe(CUT + gives);
      expect(dealt(p, "watchman", () => p.play("four", "watchman"))).toBe(limbs * (four + gives));
      p.end();
      expect(cuts(p)).toBe(CUT + gives);
    },
  },
  "might-next-fight": {
    says: "yes", shows: "Might is still there turns after the moult, and gone as the next fight of the run starts.",
    run() {
      const p = Play.at("a1_watchman", FULL).moult().end(2);
      expect(p.might).toBe(mightFor(wears));
      p.weak("watchman").play("cut", "watchman").next();
      expect([p.enc.turn, p.might]).toEqual([1, 0]);
    },
  },
  "might-on-card": {
    says: "yes", shows: "A Cut says its bare number before the moult, and with 5 Might the larger one, and takes exactly that off the foe.",
    run() {
      expect(Play.at("a1_watchman", FULL).card("cut").text).toContain(`Deal ${CUT} damage`);
      const p = strong(FULL);
      expect(p.card("cut").text).toContain(`Deal ${CUT + MIGHT} damage`);
      expect(dealt(p, "watchman", () => p.play("cut", "watchman"))).toBe(CUT + MIGHT);
    },
  },
  "might-each-hit": {
    says: "yes", shows: "All Four at Once lands four hits, each with all her Might in it; with none it lands four bare ones, and a limb short it lands three.",
    run() {
      const four = hitOf("four").n, hand = "plate plate four cut arm";
      const bare = Play.at("a1_watchman", hand);
      expect(dealt(bare, "watchman", () => bare.play("four", "watchman"))).toBe(limbs * four);
      const p = strong(hand);
      expect(dealt(p, "watchman", () => p.play("four", "watchman"))).toBe(limbs * (four + MIGHT));
      const short = strong(hand).play("arm", "watchman");
      expect(dealt(short, "watchman", () => short.play("four", "watchman"))).toBe((limbs - 1) * (four + MIGHT));
    },
  },

  // ---- limbs ----------------------------------------------------------------------------------------------------------
  "limb-back": {
    says: "fact", shows: "Two limbs lost and 15 Shell on: a moult, and she has all four. With 1 Shell on and a limb gone the moult gives 0 Might and the limb is back. A second moult of the turn grows none.",
    run() {
      expect(Play.at("a1_watchman", "arm arm cut plate cut").play("arm", "watchman").play("arm", "watchman").moult().view.limbs).toBe(limbs);
      const p = Play.at("a1_trapjaw", "plate pick arm cut crusher").play("plate").play("pick").end().play("arm", "trapjaw").end();
      expect([p.shell, p.view.limbs, p.gives]).toEqual([1, limbs - 1, 0]);
      p.moult();
      expect([p.shell, p.view.limbs, p.might]).toEqual([0, limbs, 0]);
      const twice = Play.at("a1_watchman", "split arm plate cut crusher").play("split").play("arm", "watchman").play("plate").moult();
      expect([twice.view.moults, twice.view.limbs]).toEqual([2, limbs - 1]);
    },
  },
  "limb-cards": {
    says: "fact", shows: "One limb lost and then another: a card fewer next turn, and two fewer the turn after. With all of them she draws five.",
    run() {
      const deck = "arm cut plate crusher arm cut cut cut cut cut cut cut", p = Play.at("a1_watchman", deck).play("arm", "watchman").end();
      expect([p.view.limbs, p.hand.length]).toEqual([limbs - 1, N.draw - 1]);
      const two = Play.at("a1_watchman", deck).play("arm", "watchman").play("arm", "watchman").end();
      expect([two.view.limbs, two.hand.length]).toEqual([limbs - 2, N.draw - 2]);
      expect(two.end().hand.length).toBe(N.draw - 2);
      expect(Play.at("a1_watchman", deck).end().hand.length).toBe(N.draw);
    },
  },
  "limb-next-fight": {
    says: "yes", shows: "She loses two limbs, wins without a moult, and starts the next fight with four and a full hand. (One given away for good is missing again: the proof of limb-for-good.)",
    run() {
      const p = Play.at("a1_watchman", "arm arm cut plate cut cut cut cut").play("arm", "watchman").play("arm", "watchman").end();
      expect([p.view.limbs, p.hand.length]).toEqual([limbs - 2, N.draw - 2]);
      p.weak("watchman").play("cut", "watchman").next();
      expect([p.enc.turn, p.view.limbs, p.hand.length]).toEqual([1, limbs, N.draw]);
    },
  },

  // ---- Soft, the old shell, Cracked -----------------------------------------------------------------------------------
  "soft-hurts-more": {
    says: "no", shows: "The same bite takes 10 off her Shell, and 10 off her health when she is Soft. After a moult a card that is played only while Soft can be; with a Plate on again it can't.",
    run() {
      const bite = blowOf("trapjaw", "jaws"), dressed = Play.at("a1_trapjaw", FULL), naked = Play.at("a1_trapjaw", FULL).moult();
      expect(naked.view.soft).toBe(true);
      expect(changed(dressed, () => dressed.end())).toMatchObject({ shell: bite, health: 0 });
      expect(changed(naked, () => naked.end())).toMatchObject({ shell: 0, health: bite });
      const p = Play.at("a1_watchman", "slip plate cut crusher plate+", { relics: ["horn"] }).moult();
      expect([p.view.soft, p.card("slip").playable]).toEqual([true, true]);
      p.play("plate");
      expect([p.view.soft, p.card("slip").playable, p.card("slip").why]).toEqual([false, false, "You are not Soft."]);
    },
  },
  "cast-for": {
    says: "fact", shows: "The old shell of a moult lies there turn after turn. Stood up it takes the charge and she nothing; climbed into it is on her; pushed over it falls on every foe for what is in it.",
    run() {
      const met = (card: string) => Play.at("a1_watchman", `${card} cut plate crusher cut`).moult().end();
      expect(met("stand").end().view.cast).toBe(wears);
      const stood = met("stand").play("stand"), charge = blowOf("watchman", "charge");
      expect([stood.shell, stood.view.cast, stood.view.stand]).toEqual([0, 0, { hp: wears, of: wears }]);
      expect([changed(stood, () => stood.end()).health, stood.view.stand]).toEqual([0, { hp: wears - charge, of: wears }]);
      const worn = met("climb").play("climb");
      expect([worn.shell, worn.view.cast]).toEqual([wears, 0]);
      const fallen = Play.at("a1_waiting", "topple cut plate crusher cut").moult(), might = fallen.might, had = fallen.enc.enemies.map((e) => e.hp);
      fallen.play("topple");
      expect(fallen.enc.enemies.map((e, i) => had[i]! - e.hp)).toEqual([wears + might, wears + might]);
    },
  },
  "cast-replaced": {
    says: "fact", shows: "An old shell of 15, then a moult of one Plate: 7 lies there and no more. One stood up before that moult still stands with its 15.",
    run() {
      const p = Play.at("a1_watchman", "split plate cut crusher stand").moult();
      expect(p.view.cast).toBe(wears);
      p.play("plate").play("split");
      expect([p.view.cast, p.view.stand]).toEqual([plate, null]);
      const up = Play.at("a1_watchman", "split plate cut crusher stand").moult().play("stand").play("plate").play("split");
      expect([up.view.cast, up.view.stand]).toEqual([plate, { hp: wears, of: wears }]);
    },
  },
  "cracked-number": {
    says: "no", shows: "Cuts into a foe turn after turn: half as much again while it is Cracked 2 and just the same when it is Cracked 1, and the bare number once it is over. Two Headbutts at once make the number larger and not the hit, and it is over later.",
    run() {
      const p = Play.at("a1_trapjaw", TWICE).end().play("nut", "trapjaw"), more = Math.floor(CUT * 1.5);
      const cuts: (readonly [number, number])[] = [];
      for (let k = 0; k < 4; k++) {
        const on = p.foe("trapjaw").statuses.exposed;
        cuts.push([on, dealt(p, "trapjaw", () => p.play("cut", "trapjaw"))]);
        p.end();
      }
      expect(new Set(cuts.map(([on]) => on))).toEqual(new Set([2, 1, 0]));
      expect(cuts.map(([, took]) => took)).toEqual(cuts.map(([on]) => (on > 0 ? more : CUT)));
      // Two Headbutts in one turn: a larger number, the same hit, and it is over later.
      const most = Play.at("a1_trapjaw", "nut nut plate crusher cut").end().play("nut", "trapjaw").play("nut", "trapjaw");
      expect(most.foe("trapjaw").statuses.exposed).toBe(4);
      expect(dealt(most, "trapjaw", () => most.play("cut", "trapjaw"))).toBe(more);
      expect(most.end(3).foe("trapjaw").statuses.exposed).toBeGreaterThan(0);
    },
  },

  // ---- cards and jars -------------------------------------------------------------------------------------------------
  "plate-full": {
    says: "fact", shows: "Two Plates on 15, and the third puts on the 1 that still fits; at 30 the fourth can't be played though there is energy for it. After a moult it can.",
    run() {
      const p = Play.at("a1_watchman", "plate plate plate plate cut").play("plate").play("plate").end();
      const room = holds - p.shell;
      expect([room > 0, room < plate]).toEqual([true, true]);
      expect(changed(p, () => p.play("plate")).shell).toBe(-room);
      expect([p.shell, p.energy > 0]).toEqual([holds, true]);
      expect(p.card("plate")).toMatchObject({ playable: false, why: "Your shell is full." });
      expect(p.card("cut").playable).toBe(true);
      expect(p.moult().card("plate").playable).toBe(true);
    },
  },
  "upgrade-one-copy": {
    says: "no", shows: "A run comes to a rest and upgrades a Cut: one Cut of the four has a plus, and nothing more can be upgraded there.",
    run() {
      const kind = (p: Play) => p.state.run.map?.stops.find((s) => s.id === p.state.run.map!.at)?.kind;
      const p = [1, 2, 3, 4, 5].map((n) => Play.walked(n, "regular", (x) => kind(x) === "rest" && legalActions(game, x.state).some((l) => l.action.t === "offDuty"))).find((x) => x !== null)!;
      const cuts = () => Object.values(p.state.run.deck).filter((c) => c.card === "cut").map((c) => c.tier).sort();
      expect(cuts()).toEqual([0, 0, 0, 0]);
      p.does({ t: "offDuty", what: "study" });
      const up = legalActions(game, p.state).map((l) => l.action).find((a) => a.t === "upgrade" && p.state.run.deck[a.card]!.card === "cut")!;
      p.does(up);
      expect(cuts()).toEqual([0, 0, 0, 1]);
      expect(legalActions(game, p.state).some((l) => l.action.t === "upgrade")).toBe(false);
    },
  },
  "crusher-three-times": {
    says: "fact", shows: "The Crusher with no Might, with 3 and with 5: 3 more damage for each, where a Cut gains 1. It is one hit: a body on the Corpse-carrier's back is knocked off, and no more.",
    run() {
      const { n, might } = hitOf("crusher"), hits = (p: Play) => dealt(p, "watchman", () => p.play("crusher", "watchman"));
      expect(hits(Play.at("a1_watchman", FULL))).toBe(n);
      expect(hits(Play.at("a1_watchman", FULL).moult())).toBe(n + might * mightFor(wears));
      expect(hits(strong(FULL))).toBe(n + might * MIGHT);
      const cut = strong(FULL);
      expect(dealt(cut, "watchman", () => cut.play("cut", "watchman"))).toBe(CUT + MIGHT);
      const { n: bodies } = ruleOf("corpse_carrier", "bodies"), heap = Play.at("a1_heap", FULL).moult().play("crusher", "corpse_carrier");
      expect(heap.mark("corpse_carrier", "Bodies")?.n).toBe(bodies - 1);
    },
  },
  "eyes-wait": {
    says: "no", shows: "Played on turn 1 and moulted on turn 2, it puts its Shell on then; two played come back together in one moult, and the moult after that gives none.",
    run() {
      const p = Play.at("a1_watchman", "eyes eyes cut plate crusher").play("eyes").end();
      expect([p.shell, p.view.moult.after]).toEqual([wears, N.eyes]);
      expect(p.moult().shell).toBe(N.eyes);
      const both = Play.at("a1_watchman", "eyes eyes split plate crusher").play("eyes").play("eyes").moult();
      expect(both.shell).toBe(2 * N.eyes);
      expect(both.play("split").shell).toBe(0);
    },
  },
  "pay-took-shell": {
    says: "fact", shows: "With Pay in Shell out: a card she has the energy for takes no Shell, one that costs 1 more than she has takes 4 and her last energy, one with no energy left takes 4. One that costs 0 takes none. Without it the same card can't be played.",
    run() {
      const p = Play.at("a1_watchman", "pay crusher cut plate crusher").play("pay");
      expect(changed(p, () => p.play("crusher", "watchman")).shell).toBe(0);
      expect(p.energy).toBe(1);
      expect(changed(p, () => p.play("crusher", "watchman")).shell).toBe(N.pays);
      expect(p.energy).toBe(0);
      expect(changed(p, () => p.play("cut", "watchman")).shell).toBe(N.pays);
      const nothing = Play.at("a1_watchman", "pay crusher arm cut plate").play("pay").play("crusher", "watchman").play("cut", "watchman");
      expect(nothing.energy).toBe(0);
      expect(changed(nothing, () => nothing.play("arm", "watchman")).shell).toBe(0);
      const bare = Play.at("a1_watchman", "pay crusher cut plate crusher").play("crusher", "watchman");
      expect(bare.card("crusher").playable).toBe(false);
    },
  },
  "halfway-double": {
    says: "yes", shows: "The jaws knock 10 of her 15 off, and the moult gives 10 once and the 5 left twice; where nothing strikes, all 15 count twice. Upgraded, the 10 count twice as well.",
    run() {
      const bite = blowOf("trapjaw", "jaws"), p = Play.at("a1_trapjaw", "halfway cut plate crusher plate").play("halfway").end();
      expect([p.shell, p.view.moults, p.might]).toEqual([0, 1, mightFor(bite, wears - bite)]);
      expect(p.might).toBeGreaterThan(mightFor(wears));
      expect(p.might).toBeLessThan(mightFor(0, wears));
      expect(Play.at("a1_trapjaw", "halfway+ cut plate crusher plate").play("halfway+").end().might).toBe(mightFor(2 * bite, wears - bite));
      expect(Play.at("a1_watchman", "halfway cut plate crusher plate").play("halfway").end().might).toBe(mightFor(0, wears));
    },
  },
  "climb-moult-again": {
    says: "no", shows: "The old shell put back on and moulted that turn gives its single Might again; what the jaws leave of it is doubled on the next turn.",
    run() {
      const hand = "climb split plate cut crusher", p = Play.at("a1_trapjaw", hand).end();
      const old = p.shell;
      expect(changed(p, () => p.moult()).might).toBe(mightFor(0, old));
      p.play("climb");
      expect([p.shell, p.gives]).toEqual([old, mightFor(old)]);
      const q = Play.at("a1_trapjaw", hand).moult().play("climb");
      expect([q.shell, q.gives]).toEqual([wears, mightFor(wears)]);
      q.end();
      const left = wears - blowOf("trapjaw", "jaws");
      expect([q.shell, q.gives]).toEqual([left, mightFor(0, left)]);
      const again = Play.at("a1_trapjaw", hand).moult().play("climb");
      expect(changed(again, () => again.play("split")).might).toBe(mightFor(wears));
    },
  },
  "past-shell-stays": {
    says: "no", shows: "Take It on the Chin, and the bite takes its 10 off her health and nothing off the Shell; the Snail-hunter's reach does the same with no card played. The same bite without the card is all Shell.",
    run() {
      const bite = blowOf("trapjaw", "jaws"), p = Play.at("a1_trapjaw", "chin plate cut crusher plate").play("chin");
      expect(changed(p, () => p.end())).toMatchObject({ health: bite, shell: 0 });
      const bare = Play.at("a1_trapjaw", "chin plate cut crusher plate");
      expect(changed(bare, () => bare.end())).toMatchObject({ health: 0, shell: bite });
      const hunter = Play.at("a1_bitten", FULL).end();
      expect(hunter.shows("snail_hunter")).toBe("reaches");
      expect(changed(hunter, () => hunter.end())).toMatchObject({ health: blowOf("snail_hunter", "reaches"), shell: blowOf("ked", "bite") });
    },
  },
  "clove-then-moult": {
    says: "yes", shows: "Clove Oil and then a moult: four limbs, all the jar gave still in her hand, and five cards next turn. Without the moult she draws two; and a second moult of the turn grows none back.",
    run() {
      const deck = `${FULL} cut cut cut cut cut cut`, jars = ["clove"];
      const p = Play.at("a1_watchman", deck, { jars }).play("jar_clove"), had = [p.energy, p.hand.length] as const;
      expect([p.view.limbs, ...had]).toEqual([1, N.energy + limbs - 1, N.draw + limbs - 1]);
      p.moult();
      expect([p.view.limbs, p.energy, p.hand.length]).toEqual([limbs, had[0] - 1, had[1]]);
      expect(p.end().hand.length).toBe(N.draw);
      expect(Play.at("a1_watchman", deck, { jars }).play("jar_clove").end().hand.length).toBe(N.draw - (limbs - 1));
      const late = Play.at("a1_watchman", "split plate crusher cut plate cut cut cut", { jars }).play("split").play("jar_clove").play("plate").moult();
      expect(late.view.limbs).toBe(1);
    },
  },
  "grit-remove": {
    says: "fact", shows: "At a shop on Hard every card of the deck can be taken out but this one. In a fight Pad It Out stuffs it in for 5 Shell more; it is in no pile then, and in the deck of the next fight again.",
    run() {
      const p = [1, 2, 3, 4, 5].map((n) => Play.walked(n, "hard", (x) => x.state.screen.screen === "fence" && legalActions(game, x.state).some((l) => l.action.t === "removeCard"))).find((x) => x !== null)!;
      const deck = Object.values(p.state.run.deck), goes = legalActions(game, p.state).flatMap((l) => (l.action.t === "removeCard" ? [l.action.card] : []));
      expect(deck.filter((c) => !goes.includes(c.uid)).map((c) => c.card)).toEqual(["grit_in"]);
      const f = Play.at("a1_watchman", `pad grit_in crusher cut plate`), grit = f.enc.piles.hand[1]!.uid;
      expect(f.card("grit_in").playable).toBe(false);
      f.play("pad").does({ t: "chooseCard", card: grit }).does({ t: "doneChoosing" });
      const { piles } = f.enc;
      expect(piles.exhausted).toContain(grit);
      expect(f.shell).toBe(wears + 4 + 5);
      f.end(2);
      expect(f.hand).not.toContain("grit_in");
      f.weak("watchman").play("cut", "watchman").next();
      expect(f.state.run.deck[grit]!.card).toBe("grit_in");
      expect([...f.enc.piles.hand.map((h) => h.uid), ...f.enc.piles.window, ...f.enc.piles.unseen]).toContain(grit);
    },
  },

  // ---- relics ---------------------------------------------------------------------------------------------------------
  "fence-what": {
    says: "fact", shows: "A new run has it. With it the first turn that ends Soft takes half of the bite, and the next one all of the stings; without it both are whole, and in Shell it is not used.",
    run() {
      expect(newRun(game, { seed: seed(1), difficulty: "regular" }).run.relics).toEqual(["wedge"]);
      const bite = blowOf("trapjaw", "jaws"), stings = blowOf("trapjaw", "stings"), took = (relics: readonly string[]) => { const p = Play.at("a1_trapjaw", FULL, { relics }).moult(); return [changed(p, () => p.end()).health, changed(p, () => p.end()).health]; };
      expect(took(["wedge"])).toEqual([bite / 2, stings]);
      expect(took([])).toEqual([bite, stings]);
      const dressed = Play.at("a1_trapjaw", FULL, { relics: ["wedge"] });
      expect(changed(dressed, () => dressed.end())).toMatchObject({ health: 0, shell: bite });
    },
  },
  "fence-spent": {
    says: "yes", shows: "Soft on the Watchman's quiet turn, and the charge of the next does all its damage. Soft for the first time as it charges, and it does half.",
    run() {
      const charge = blowOf("watchman", "charge"), bare = (p: Play) => p.play("pick").play("pick").play("pick"), given = { relics: ["wedge"] }, deck = "pick pick pick pick pick";
      const early = bare(Play.at("a1_watchman", deck, given));
      expect([early.view.soft, changed(early, () => early.end()).health]).toEqual([true, 0]);
      expect([early.shell, changed(early, () => early.end()).health]).toEqual([0, charge]);
      const kept = bare(Play.at("a1_watchman", deck, given).end());
      expect(changed(kept, () => kept.end()).health).toBe(charge / 2);
    },
  },
  "steel-crusher": {
    says: "fact", shows: "The Crusher and the Crusher+ as the first attack after a moult: Might four times and six times. As the second attack the Crusher counts it three times again, and without the Steel three and five.",
    run() {
      const { n, might } = hitOf("crusher"), up = hitOf("crusher", true), M = mightFor(wears);
      const hits = (hand: string, id: string, relics: readonly string[]) => { const p = Play.at("a1_watchman", hand, { relics }).moult(); return dealt(p, "watchman", () => p.play(id, "watchman")); };
      expect(hits(FULL, "crusher", ["steel"])).toBe(n + (might + 1) * M);
      expect(hits("cut plate crusher+ cut plate", "crusher+", ["steel"])).toBe(up.n + (up.might + 1) * M);
      expect(hits(FULL, "crusher", [])).toBe(n + might * M);
      expect(hits("cut plate crusher+ cut plate", "crusher+", [])).toBe(up.n + up.might * M);
      const second = Play.at("a1_watchman", "split cut crusher plate cut", { relics: ["steel"] }).play("split").play("cut", "watchman");
      expect(dealt(second, "watchman", () => second.play("crusher", "watchman"))).toBe(n + might * M);
    },
  },

  // ---- foes -----------------------------------------------------------------------------------------------------------
  "pale-sign": {
    says: "fact", shows: "On turn 1 the Watchman shows only what it will hit for next turn, and the end of the turn takes nothing; on turn 2 it shows the hit itself, and it lands.",
    run() {
      const charge = blowOf("watchman", "charge"), p = Play.at("a1_watchman", FULL), { intent, traits } = p.seen("watchman");
      expect(intent!.parts).toMatchObject([{ part: "mech", ev: "winds", n: charge }]);
      expect(traits!.find((t) => t.id === "next")).toMatchObject({ name: "Next turn", n: charge });
      expect(changed(p, () => p.end())).toMatchObject({ health: 0, shell: 0 });
      expect(p.seen("watchman").intent!.parts).toMatchObject([{ part: "hit", perHit: charge, hits: 1 }]);
      expect(changed(p, () => p.end())).toMatchObject({ health: 0, shell: charge });
    },
  },
  "trapjaw-bites-now": {
    says: "fact", shows: "The first Cut sets the jaws off then and there, the second does not, and the turn ends without another bite. Not hit, it bites as the turn ends; and showing its stings it bites at no hit.",
    run() {
      const bite = blowOf("trapjaw", "jaws"), p = Play.at("a1_trapjaw", FULL);
      expect(p.shows("trapjaw")).toBe("jaws");
      expect(changed(p, () => p.play("cut", "trapjaw")).shell).toBe(bite);
      expect(changed(p, () => p.play("cut", "trapjaw")).shell).toBe(0);
      expect(changed(p, () => p.end())).toMatchObject({ health: 0, shell: 0 });
      const left = Play.at("a1_trapjaw", FULL);
      expect(changed(left, () => left.end()).shell).toBe(bite);
      expect(left.shows("trapjaw")).toBe("stings");
      expect(changed(left, () => left.play("cut", "trapjaw"))).toMatchObject({ health: 0, shell: 0 });
    },
  },
  "corpse-no-damage": {
    says: "fact", shows: "The Crusher and two Cuts each knock one body off and take no health; the next Cut does all its damage. Nobody touched, it stabs twice and then sticks one more on, and does so again three turns later. The Bombardier dead, it has none, hits harder for each it had, and the first Cut does all its damage.",
    run() {
      const { n } = ruleOf("corpse_carrier", "bodies"), p = Play.at("a1_heap", "crusher cut cut plate four", { shows: ["refills", "stab"] });
      expect(p.mark("corpse_carrier", "Bodies")?.n).toBe(n);
      const took = [dealt(p, "corpse_carrier", () => p.play("crusher", "corpse_carrier")), dealt(p, "corpse_carrier", () => p.play("cut", "corpse_carrier"))];
      expect(p.mark("corpse_carrier", "Bodies")?.n).toBe(n - 2);
      p.end();
      for (let k = 2; k <= n; k++) took.push(dealt(p, "corpse_carrier", () => p.play("cut", "corpse_carrier")));
      expect(took).toEqual([...Array.from({ length: n }, () => 0), CUT]);
      const left = Play.at("a1_heap", FULL, { shows: ["refills", "stab"], hp: 900 }), bodies = Array.from({ length: 7 }, () => { const on = left.mark("corpse_carrier", "Bodies")!.n; left.end(); return on; });
      expect(bodies).toEqual([n, n, n, n + 1, n + 1, n + 1, n + 2]);
      const { each } = ruleOf("corpse_carrier", "bodies"), last = Play.at("a1_heap", FULL, { shows: ["spray", "sticks"], hp: 900 }).weak("bombardier").play("cut", "bombardier");
      expect([last.mark("corpse_carrier", "Bodies"), last.foe("corpse_carrier").statuses.grit, dealt(last, "corpse_carrier", () => last.play("cut", "corpse_carrier"))]).toEqual([undefined, n * each, CUT]);
      expect(Array.from({ length: 4 }, () => { const on = last.shows("corpse_carrier"); last.end(); return on; })).toEqual(["without", "stab", "stab", "without"]);
    },
  },
  "ked-drinks": {
    says: "fact", shows: "A bite that Shell stops leaves the Ked where it is. One that reaches her health has it cling to her, and then it takes 4 past her Shell, which would have stopped both blows; after the moult it takes nothing, nor once it is killed.",
    run() {
      const { n } = ruleOf("ked", "stays"), sexton = blowOf("sexton", "bite"), deck = "pick pick pick plate+ cut plate+ plate+";
      const dressed = Play.at("a1_diggers", FULL).end();
      expect(dressed.shows("ked")).toBe("bite");
      const bitten = () => { const p = Play.at("a1_diggers", deck).play("pick").play("pick").play("pick").end(); expect(p.shows("ked")).toBe("drinks"); p.play("plate+"); expect(p.shell).toBeGreaterThan(sexton + n); return p; };
      const on = bitten();
      expect(changed(on, () => on.end())).toMatchObject({ health: n, shell: sexton });
      const off = bitten().moult();
      expect(off.has("ked")).toBe(false);
      const dead = bitten().weak("ked");
      dead.play("cut", "ked");
      expect(changed(dead, () => dead.end()).health).toBe(0);
    },
  },
  "ked-moulted-off": {
    says: "yes", shows: "The Ked on her is gone with the moult and not there on any later turn, and where it was the last foe the fight is won. Three that have not bitten her yet all stay through a moult.",
    run() {
      const deck = "pick pick pick plate cut plate plate", bitten = () => Play.at("a1_diggers", deck).play("pick").play("pick").play("pick").end().play("plate");
      const p = bitten().moult();
      expect([p.has("ked"), p.has("sexton")]).toEqual([false, true]);
      p.end(2);
      expect(p.has("ked")).toBe(false);
      const last = bitten().weak("sexton").play("cut", "sexton");
      expect(last.enc.enemies.map((e) => e.enemy)).toEqual(["ked"]);
      expect(last.moult().won).toBe(true);
      const three = Play.at("a1_keds", FULL, { shows: ["bite", "bite", "bite", "watches"] }).moult();
      expect(three.enc.enemies.filter((e) => e.enemy === "ked").length).toBe(3);
    },
  },
  "slater-heals": {
    says: "fact", shows: "It sheds its front half with 15 Shell on it: it heals 15. With an old shell of hers lying there it heals half of that more, and the old shell is gone.",
    run() {
      const deck = "joint joint joint plate cut joint", met = () => Play.at("a1_slater", deck, { hp: 68 }).play("joint", "slater").play("joint", "slater").play("joint", "slater").end();
      const healed = (p: Play): number => { expect(p.shows("slater")).toBe("front"); while (p.hand.includes("joint") && p.energy > 0) p.play("joint", "slater"); return -dealt(p, "slater", () => p.end()); };
      const p = met(), half = p.foe("slater").block;
      expect([half, p.view.cast]).toEqual([Math.floor(ruleOf("slater", "halves").wears / 2), 0]);
      expect(healed(p)).toBe(half);
      const with_ = Play.at("a1_slater", deck).moult().play("joint", "slater").play("joint", "slater").end(), had = with_.view.cast;
      expect([had, with_.foe("slater").block]).toEqual([wears, half]);
      expect(healed(with_)).toBe(half + Math.floor(had / 2));
      expect(with_.view.cast).toBe(0);
    },
  },

  // ---- the fight and the run ------------------------------------------------------------------------------------------
  "stag-throw": {
    says: "fact", shows: "Thrown with no Shell on she is hit with her old shell, for what is in it, and a Plate takes its part of that. Thrown in Shell she loses as much health as she wears, and wears it still; with an old shell standing in front of her it is the same, and that one takes nothing.",
    run() {
      const naked = Play.at("a1_stag", FULL).moult().end(2);
      expect([naked.shows("stag"), naked.shell]).toEqual(["tosses", 0]);
      expect(changed(naked, () => naked.end())).toMatchObject({ health: N.wears, shell: 0 });
      const clad = Play.at("a1_stag", "plate plate plate crusher cut").moult().end(2).play("plate");
      expect(clad.shows("stag")).toBe("tosses");
      expect(changed(clad, () => clad.end())).toMatchObject({ health: N.wears - N.plate, shell: N.plate });
      const p = Play.at("a1_stag", "plate plate plate crusher cut").play("plate").play("plate").end(2);
      expect([p.shows("stag"), p.shell > 0]).toEqual(["throws", true]);
      const worn = p.shell;
      expect(changed(p, () => p.end())).toMatchObject({ health: worn, shell: 0 });
      const behind = Play.at("a1_stag", "split plate plate stand cut").play("plate").play("plate").end(2).play("split").play("stand").play("plate").play("plate"), { stand } = behind.view;
      expect([behind.shows("stag"), behind.shell, stand!.hp > TWO]).toEqual(["throws", TWO, true]);
      expect(changed(behind, () => behind.end())).toMatchObject({ health: TWO, shell: 0 });
      expect(behind.view.stand).toEqual(stand);
    },
  },
  "long-fight": {
    says: "fact", shows: "Sixteen turns in a fight of each act and against a boss, and on Hard as well, the foe's Might read at the start of each: none before the turn it says, and then as much more every turn.",
    run() {
      const might = (room: string, act: 1 | 2 | 3, hard = false): readonly number[] => { const p = Play.at(room, FULL, { hp: 9000, act, hard }); return Array.from({ length: 16 }, () => { const n = p.enc.enemies[0]!.statuses.grit; p.end(); return n; }); };
      const grows = (from: number, by: number) => Array.from({ length: 16 }, (_, k) => Math.max(0, k + 1 - (from - 1)) * by);
      expect(might("a1_trapjaw", 1)).toEqual(grows(DRAGS.from, DRAGS.might[0]));
      expect(might("a2_men", 2)).toEqual(grows(DRAGS.from, DRAGS.might[1]));
      expect(might("a3_seam", 3)).toEqual(grows(DRAGS.from, DRAGS.might[2]));
      expect(might("a1_stag", 1)).toEqual(grows(DRAGS.boss, DRAGS.might[0]));
      for (const [act, room] of [[1, "a1_trapjaw"], [2, "a2_beetles"], [3, "a3_seam"]] as const) expect(might(room, act, true), room).toEqual(grows(DRAGS.hard[act - 1]!, DRAGS.might[act - 1]!));
      expect(might("a2_upholsterer", 2, true)).toEqual(grows(DRAGS.boss, DRAGS.might[1]));
    },
  },
  "more-to-come": {
    says: "fact", shows: "A run on Hard comes to a fight with more on the way: everybody is dead on turn 1, the fight stays open, and as many as the sign said come in when the turn it named ends. So in both later acts. On Regular no fight of a run has any.",
    run() {
      for (const act of [2, 3]) {
        const waits = (p: Play) => p.fighting && p.state.run.act === act && p.beasts.more !== null && p.enc.enemies.length > 0 && game.content.cases[p.enc.caseId]!.tier === "normal" && !p.enc.enemies.some((e) => ["blackbeetle", "chinch", "courser"].includes(e.enemy));
        const p = [1, 2, 3, 4, 5, 6].map((n) => Play.walked(n, "hard", waits)).find((x) => x !== null)!, { more } = p.beasts, { turn } = more!;
        // Everybody who stands there is killed on turn 1, by Cuts put into her hand for it.
        for (const { uid } of p.enc.piles.hand) p.state.run.deck[uid] = { ...p.state.run.deck[uid]!, card: cardId("cut") };
        while (p.enc.enemies.length > 0) { p.enc.player.energy = N.energy; const { enemy } = p.enc.enemies[0]!; p.weak(enemy).play("cut", enemy); }
        expect([p.fighting, p.enc.enemies.length, p.enc.turn]).toEqual([true, 0, 1]);
        for (let k = 1; k < turn; k++) { p.end(); expect(p.enc.enemies.length).toBe(0); }
        p.end();
        expect(p.enc.enemies.length).toBe(more!.n);
      }
      expect(Play.walked(1, "regular", (p) => p.fighting && p.beasts.more !== null)).toBe(null);
    },
  },
  "hard-what-changes": {
    says: "fact", shows: "The same fight on both: more health on Hard and the same blow, nothing healed after it where Regular heals 4, less healed after a boss, and the junk in the deck a run starts with. A run on Hard comes to fights that more foes come into, and one on Regular to none. The end of a turn can be undone on Regular, and not on Hard.",
    async run() {
      const on = (hard: boolean) => { const p = Play.at("a1_trapjaw", FULL, { hard, hp: 30 }), { hp } = p.foe("trapjaw"), blow = p.seen("trapjaw").intent!.text; p.weak("trapjaw").play("cut", "trapjaw"); return { hp, blow, healed: p.hp - 30 }; };
      const regular = on(false), hard = on(true), { healAfterCase } = game.content.economy;
      expect(hard.hp).toBeGreaterThan(regular.hp);
      expect(hard.blow).toBe(regular.blow);
      expect([regular.healed, hard.healed]).toEqual([healAfterCase.regular, 0]);
      // The boss of the first act, killed at 28 health on each: what she has as the second act begins.
      const second = ([["regular"], ["hard"]] as const).map(([difficulty]) => {
        const p = Play.walked(1, difficulty, (x) => x.fighting && game.content.cases[x.enc.caseId]!.tier === "boss")!;
        p.state.run.hp = 28;
        for (let k = 0; k < 60 && p.state.run.act === 1; k++) p.on();
        return p.hp;
      });
      expect(second[0]).toBe(game.content.economy.maxHp);
      expect(second[1]).toBeGreaterThan(28);
      expect(second[1]).toBeLessThan(second[0]!);
      const starts = (difficulty: "regular" | "hard") => Object.values(newRun(game, { seed: seed(1), difficulty }).run.deck).filter((c) => c.card === "grit_in").length;
      expect([starts("regular"), starts("hard")]).toEqual([0, 1]);
      // Once more from stop 5 of the third act on, and twice more from stop 10, Loy once; not before, and not in the second.
      const run = (act: 2 | 3, room: string, foe: string, ...stops: number[]) => [Play.at(room, FULL, { act }), ...stops.map((stop) => Play.at(room, FULL, { hard: true, act, stop }))].map((p) => p.seen(foe).intent!.text);
      expect(run(3, "a3_seam", "seam_louse", 4, 5, 9, 10)).toEqual(["Hooks 11", "Hooks 11", "Hooks 7x2", "Hooks 7x2", "Hooks 7x3"]);
      expect(new Set(run(2, "a2_men", "victuallers_man", 10)).size).toBe(1);
      expect(new Set(run(3, "a3_boxer", "bet_hannaway", 5, 10)).size).toBe(3);
      expect(run(3, "a3_loy_you", "loy_you", 15)).toEqual(["Card for card: 17 damage twice and gains 0 Shell", "Card for card: 17 damage 3 times and gains 0 Shell"]);
      const more = (p: Play) => p.fighting && p.beasts.more !== null;
      expect(Play.walked(1, "hard", more)).not.toBe(null);
      expect(Play.walked(1, "regular", more)).toBe(null);
      for (const act of [1, 2, 3] as const) expect(Object.values(game.content.enemies).filter((e) => e.role === "regular" && e.acts.includes(act) && e.hp > 1 && (e.hardBaseHp ?? e.hp) <= e.hp).map((e) => e.id), `act ${act}`).toEqual([]);
      const undone = async (hard: boolean) => depths(await onPage(Play.at("a1_trapjaw", FULL, { hard }).state), "endTurn");
      expect([await undone(false), await undone(true)]).toEqual([[1], [0]]);
    },
  },
  // ---- cards of 2026-12-24 ----------------------------------------------------------------------------------------------------------
  "setting-new-shell": {
    says: "no", shows: "The Watchman's Charge into Shell put on this turn, and into as much from last turn.",
    run() {
      const into = (old: boolean): number => {
        const p = Play.at("a1_watchman", "setting cut cut cut plate").play("setting");
        while (p.shows("watchman") !== "charge") p.end();
        p.enc.player.block = 30;
        Object.assign(p.enc.mech!["moult" as never] as object, { old: old ? 30 : 0 });
        return 30 - p.end().shell;
      };
      const charge = blowOf("watchman", "charge");
      expect([into(false), into(true)]).toEqual([charge, Math.ceil(charge / 2)]);
    },
  },
  "backswing-where": {
    says: "fact", shows: "Catch Him on the Backswing at the Watchman, Soft: on a turn it shows its Charge for the next, and on one it shows nothing.",
    run() {
      const adds = (shown: boolean): number => {
        const p = Play.at("a1_watchman", "backswing cut cut cut plate");
        while ((p.mark("watchman", "Next turn") !== undefined) !== shown) p.end();
        p.enc.player.block = 0;
        return dealt(p, "watchman", (x) => x.play("backswing"));
      };
      expect(adds(true)).toBeGreaterThanOrEqual(adds(false) + blowOf("watchman", "charge"));
    },
  },
  "newone-twogrew": {
    says: "no", shows: "You Should See the New One and Two Grew Back in play, a moult with every limb on, and one with a limb lost.",
    run() {
      const might = (arm: boolean): number => {
        const p = Play.at("a1_watchman", "newone twogrew arm cut plate").play("newone").play("twogrew");
        if (arm) p.play("arm");
        const { gives, limbs: had } = { gives: p.gives, limbs: p.view.limbs + p.view.lost }, m = p.moult().might - gives;
        expect(p.view.limbs).toBe(had + 1);
        return m;
      };
      expect([might(false), might(true)]).toEqual([0, 2]);
    },
  },
  "twomoves-moult": {
    says: "no", shows: "A Trap-jaw that has bitten twice, and a moult in front of it the turn after.",
    run() {
      const p = Play.at("a1_trapjaw", "twomoves cut cut cut plate").play("twomoves").end(), { hp } = p;
      p.enc.player.block = 10;
      expect(p.moult().foe("trapjaw").intent?.hesitate).toBe(true);
      expect(p.end().hp).toBe(hp);
    },
  },
  "missedme-counts": {
    says: "fact", shows: "Missed Me against the Watchman's Charge: a miss, an old shell, a limb, the Bit of Fence, and nothing at all.",
    run() {
      const charge = blowOf("watchman", "charge"), after = (cards: string, given: Given = {}): readonly [number, number] => {
        const p = Play.at("a1_watchman", `missedme ${cards}`, given), before = cards.split(" ").filter((c) => !["cut", "plate"].includes(c));
        while (p.shows("watchman") !== "charge") p.end();
        p.enc.player.block = 0;
        if (before.includes("stand")) { p.enc.player.block = 30; p.moult(); Object.assign(p.enc.player, { energy: 9 }); p.enc.player.statuses.grit = 0; }
        for (const c of ["missedme", ...before]) p.play(c);
        const { hp } = p;
        return [p.end().might, hp - p.hp];
      };
      const all = Math.floor(charge / per);
      expect(after("slip cut cut plate")).toEqual([all, 0]);
      expect(after("stand cut cut plate")).toEqual([all, 0]);
      expect(after("better cut cut plate")).toEqual([all, 0]);
      expect(after("cut cut cut plate", { relics: ["wedge"] })).toEqual([Math.floor(Math.ceil(charge / 2) / per), Math.floor(charge / 2)]);
      expect(after("cut cut cut plate")).toEqual([0, charge]);
    },
  },
  "plenty-twice": {
    says: "yes", shows: "One Is Plenty once and twice, with a limb missing: the hand of the next turn.",
    run() {
      const hand = (plays: number): number => {
        const p = Play.at("a1_watchman", "plenty plenty arm cut plate cut cut cut cut cut cut cut cut").play("arm");
        for (let k = 0; k < plays; k++) p.play("plenty");
        return p.end().hand.length;
      };
      expect([hand(0), hand(1), hand(2)]).toEqual([N.draw - 1, N.draw + 1, N.draw + 2]);
    },
  },
  "windback-later": {
    says: "fact", shows: "Get My Wind Back, then When You've Finished with 30 Shell on: energy, cards and Might of the next turn.",
    run() {
      const p = Play.at("a1_watchman", "windback halfway cut cut plate cut cut cut cut cut cut cut cut");
      p.enc.player.block = 30;
      p.play("windback").play("halfway").end();
      const n = Math.floor((2 * p.view.shedMost) / 10);
      expect(n).toBeGreaterThan(0);
      // A hand holds ten.
      expect([p.energy, p.hand.length, p.might]).toEqual([3 + n, Math.min(10, N.draw + n), 0]);
    },
  },
  "loaded-what": {
    says: "fact", shows: "Headbutt left in an old shell of 1, 3 Might on her, and four Pismires: its damage with the Might and its marks on the one that breaks it, and the card in the discard pile. Lead With the Left, Soft: no card for it.",
    run() {
      const with_ = (id: string): Play => {
        const p = Play.at("a1_pismires", `loaded ${id} plate plate cut cut cut cut cut cut cut cut`);
        (p.enc.mech!["moult" as never] as { cast: number }).cast = 1;
        p.enc.player.block = 0;
        p.play("loaded").does({ t: "chooseCard", card: p.enc.piles.hand.find((h) => p.state.run.deck[h.uid]!.card === id)!.uid });
        expect(p.enc.piles.discard.some((uid) => p.state.run.deck[uid]!.card === id)).toBe(true);
        p.enc.player.statuses.grit = 3;
        for (const e of p.enc.enemies) Object.assign(e, { hp: 60, maxHp: 60 });
        return p.end();
      };
      const nut = with_("nut"), hurt = nut.enc.enemies.filter((e) => e.hp < 60);
      expect([hurt.length, 60 - hurt[0]!.hp, hurt[0]!.statuses.exposed! > 0]).toEqual([1, 7 + 3, true]);
      expect(with_("left").hand.length).toBe(N.draw);
    },
  },
};
