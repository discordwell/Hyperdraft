// Proofs of wiki/questions.ts (test/helpers/proof.ts): two things of the pack meeting in a fight, on Regular, through the real
// `step`. The foes are plain ones, made as the pack's are (content/foes/kit.ts), so that no rule of a foe's own has a part in
// it; cards, relics, jars and every number are the pack's.

import { expect } from "vitest";
import type { Action, CardId, CaseId, EnemyDef, FavorId, Game, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, indexById, legalActions, newRun, observe, relicId, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { beast, fight, leaks, move, plates, strikes } from "../../content/foes/kit.ts";
import { game as pack } from "../../content/index.ts";
import type { CardData, Does } from "../../mechanics/kinds.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import { TUNING, viewOf } from "../../mechanics/moult.ts";
import { N, opsOf } from "../../wiki/reads.ts";
import type { Proofs } from "../helpers/proof.ts";

// ---- a fight -------------------------------------------------------------------------------------------------------------

const BLOW = 10, FLICK = 4, LEAK = 4;
const stands = move("stands", "Stands there", null), hits = (n: number, times = 1) => move("hits", "Hits", "bite", strikes(n, times));
/** Foes with one thing to do each and nothing else about them. None smells a moult. */
const plain = (id: string, ...moves: Parameters<typeof beast>[2]["moves"][number][]): EnemyDef => beast(id, id, { hp: 400, moves });
const FOES = {
  /** Never does a thing. */
  still: plain("still", stands),
  /** Hits every turn; three times; for more than an old shell holds. */
  hits: plain("hits", hits(BLOW)), thrice: plain("thrice", hits(FLICK, 3)), hard: plain("hard", hits(N.over.blow)),
  /** Hits hard on its first turn, or for the first time on its third, and then stands there. */
  early: plain("early", hits(N.over.blow), ...[1, 2, 3].map((k) => ({ ...stands, id: `stands${k}` as never }))),
  late: plain("late", stands, { ...stands, id: "waits" as never }, hits(BLOW)),
  /** Makes her Leak once. Puts Shell on. */
  leaks: plain("leaks", move("cuts", "Cuts", null, leaks(LEAK)), stands), plated: plain("plated", move("plates", "Puts it on", null, plates(50)), stands),
} satisfies Readonly<Record<string, EnemyDef>>;
type Foe = keyof typeof FOES;

type Given = {
  readonly foes?: readonly Foe[]; readonly relics?: readonly string[]; readonly jars?: readonly string[];
  readonly might?: number; readonly shell?: number; readonly energy?: number; readonly hp?: number;
};
type Encounter = Extract<GameState["screen"], { readonly screen: "encounter" }>["enc"];
const deckOf = (words: string) => words.split(" ").filter(Boolean).map((w) => ({ card: w.replace("+", "") as CardId, upgraded: w.endsWith("+") }));
/** What is left to draw behind the first hand. */
const REST = "cut cut cut plate cut cut plate cut cut cut";

class Table {
  state: GameState;
  private readonly game: Game;
  /** Turn 1 of a fight, with this hand (`+`: upgraded), energy for anything and the Shell she walks in with. She has no Bit of Fence. */
  constructor(hand: string, { foes = ["still"], relics = [], jars = [], might = 0, shell, energy = 9, hp = 70 }: Given = {}) {
    const id = `together_${foes.join("_")}`, { content } = pack;
    this.game = { ...pack, content: { ...content, enemies: { ...content.enemies, ...indexById(Object.values(FOES)) }, cases: { ...content.cases, ...indexById([fight(1, id, "A fight", "normal", ...foes)]) } } };
    const state = newRun(this.game, { seed: seed(7), difficulty: "regular", deck: [...deckOf(hand), ...deckOf(REST)] });
    Object.assign(state.run, { hp, relics: relics.map((r) => relicId(r)), ...(jars.length === 0 ? {} : { favors: jars as readonly string[] as FavorId[] }) });
    startEncounter({ game: this.game, state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
    this.state = state;
    const { piles, player } = this.enc, all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].sort((a, b) => a - b), n = deckOf(hand).length;
    Object.assign(piles, { hand: all.slice(0, n).map((uid) => ({ uid, paired: false })), window: [], unseen: all.slice(n) });
    Object.assign(player, { energy, ...(shell === undefined ? {} : { block: shell }) });
    player.statuses.grit = might;
  }
  get enc(): Encounter { if (this.state.screen.screen !== "encounter") throw new Error("the fight is over"); return this.state.screen.enc; }
  /** What the page shows of the moult: limbs, old shells, what a moult gives now. */
  get view(): MoultView { return viewOf(observe(this.game, this.state).screen as never)!; }
  get shell(): number { return this.enc.player.block; }
  get energy(): number { return this.enc.player.energy; }
  /** Her Might, Cracked, Numb and Leaking. */
  get on(): Record<"grit" | "exposed" | "shaken" | "bleeding", number> { return this.enc.player.statuses as never; }
  get might(): number { return this.on.grit; }
  get dead(): boolean { return this.state.screen.screen === "over" && this.state.run.hp === 0; }
  get hand(): readonly string[] { return this.enc.piles.hand.map((h) => this.named(h.uid)); }
  private named(uid: number): string { return this.state.run.deck[uid as never]!.card; }
  foe(n = 1) { return this.enc.enemies[n - 1]!; }
  private take(what: string, is: (a: Action) => boolean): this {
    const found = legalActions(this.game, this.state).find(({ action }) => is(action));
    if (found === undefined) throw new Error(`cannot ${what} with ${this.hand.join(" ")}`);
    const went = step(this.game, this.state, found.action);
    if (!went.ok) throw new Error(`refused: ${what}`);
    this.state = went.state;
    return this;
  }
  /** Plays these cards one after another, an aimed one at the nth foe. */
  play(cards: string, n = 1): this {
    for (const card of cards.split(" ")) { const at = this.enc.enemies[n - 1]?.uid; this.take(`play ${card}`, (a) => a.t === "play" && this.named(a.card) === card && (a.target === null || a.target === at)); }
    return this;
  }
  jar(id: string): this { return this.play(`jar_${id}`); }
  moult(): this { return this.take("moult", (a) => a.t === "mech"); }
  get canMoult(): boolean { return this.view.moult.why === null; }
  end(turns = 1): this { for (let k = 0; k < turns; k++) this.take("end the turn", (a) => a.t === "endTurn"); return this; }
  /** Finds this card in her deck, and has energy for anything again. */
  finds(card: string): this {
    const { piles, player } = this.enc, uid = [...piles.unseen, ...piles.window, ...piles.discard].find((c) => this.named(c) === card);
    if (!this.hand.includes(card)) {
      if (uid === undefined) throw new Error(`no ${card} in the deck`);
      for (const p of ["unseen", "window", "discard"] as const) piles[p] = piles[p].filter((c) => c !== uid);
      piles.hand = [...piles.hand, { uid, paired: false }];
    }
    player.energy = 9;
    return this;
  }
  with(energy: number): this { this.enc.player.energy = energy; return this; }
  /** The health this takes off the nth foe. */
  took(by: (t: Table) => unknown, n = 1): number { const { uid, hp } = this.foe(n); by(this); return hp - (this.enc.enemies.find((e) => e.uid === uid)?.hp ?? 0); }
  /** The health the end of this turn takes off her. */
  costs(): number { const { hp } = this.state.run; this.end(); return hp - this.state.run.hp; }
}
const at = (hand: string, given: Given = {}): Table => new Table(hand, given);
const { per, limbs, wears } = TUNING;
const DRAW = pack.content.tuning.draw;
const play = (cards: string, n = 1) => (t: Table): unknown => t.play(cards, n);
const end = (t: Table): unknown => t.end(), moult = (t: Table): unknown => t.moult();
/** What a Cut and a Crusher deal at so much Might. */
const cut = (might: number): number => N.cut + might, crusher = (might: number): number => at("crusher", { might }).took(play("crusher"));

// ---- cards in play that hurt a foe -------------------------------------------------------------------------------------------

const HURTS: readonly Does[] = ["jab", "jabAll", "hitBack", "grip", "gripMight"];
/** How each that there is comes to hurt somebody. */
const IN_PLAY: Readonly<Record<string, (t: Table) => number>> = {
  spall: (t) => t.play("spall").took(moult),
  rivets: (t) => t.play("rivets").took(play("plate")),
  busy: (t) => t.play("busy").took(play("plate")),
  holding: (t) => t.play("holding arm").took(end),
  isthat: (t) => t.play("isthat").took(end),
};

export const PROOFS: Proofs = {
  // ---- words --------------------------------------------------------------------------------------------------------------
  "cracked-and-might": {
    says: "yes", shows: "A Cut with Might on a foe, and the same after a Headbutt has Cracked it.",
    run() {
      const { might, plain, now } = N.cracked, t = at("nut cut cut", { might });
      expect(at("cut", { might }).took(play("cut"))).toBe(plain);
      expect(t.play("nut").took(play("cut"))).toBe(now);
      expect(now, "half as much again of card and Might").toBe(Math.floor(1.5 * (N.cut + might)));
    },
  },
  "numb-and-might": {
    says: "yes", shows: "A Cut with Might, and the same once Numb to the Wrist has made her Numb.",
    run() {
      const { might, plain, now } = N.numb;
      expect(at("cut", { might }).took(play("cut"))).toBe(plain);
      expect(at("dead cut", { might }).play("dead").took(play("cut"))).toBe(now);
      expect(now, "more goes than a third of the card").toBe(Math.floor((2 * (N.cut + might)) / 3));
    },
  },
  "leaking-past-shell": {
    says: "no", shows: "She Leaks with all her Shell on, and a foe Leaks with more Shell on than it Leaks.",
    run() {
      const t = at("", { foes: ["leaks"] });
      expect(t.costs()).toBe(LEAK);
      expect(t.shell).toBe(wears);
      const foe = at("", { foes: ["plated"] }).end().finds("cut");
      foe.foe().statuses["bleeding"] = LEAK;
      const { block } = foe.foe();
      expect(foe.took(play("cut")), "its Shell does stop a Cut").toBe(0);
      expect(foe.took(end)).toBe(LEAK);
      expect(foe.foe().block).toBe(block - N.cut);
    },
  },
  "moult-takes-off": {
    says: "no", shows: "Cracked, Numb and Leaking at 3 before a moult, after it, and a turn later.",
    run() {
      const t = at("");
      Object.assign(t.on, { exposed: 3, shaken: 3, bleeding: 3 });
      expect(t.moult().on).toMatchObject({ exposed: 3, shaken: 3, bleeding: 3 });
      expect(t.end().on).toMatchObject({ exposed: 2, shaken: 2, bleeding: 2 });
      expect(t.end(2).on).toMatchObject({ exposed: 0, shaken: 0, bleeding: 0 });
    },
  },
  "new-shell-goes-first": {
    says: "fact", shows: "A Plate over last turn's Shell, and Pick at It twice: the Plate goes, and only then what lay under it.",
    run() {
      const t = at("").end().finds("plate").play("plate"), on = t.shell;
      expect([t.view.old, on > wears]).toEqual([wears, true]);
      const picks = at("pick pick").end().finds("plate").finds("pick").play("plate").play("pick");
      expect([picks.shell, picks.view.old], "5 of the Plate's").toEqual([on - 5, wears]);
      expect(picks.view.moult.might).toBe(Math.floor((on - 5 + wears) / per));
      expect(picks.view.moult.might, "more than if the old had gone").toBeGreaterThan(Math.floor((on - 5 + wears - 5) / per));
      picks.finds("pick").play("pick");
      expect([picks.shell, picks.view.old]).toEqual([on - 10, on - 10]);
    },
  },
  "old-shell-breaks": {
    says: "yes", shows: "A hit on an old shell with less in it: what is over takes health, or her own Shell first.",
    run() {
      const { left, blow } = N.over, t = at("stand", { foes: ["hard"], shell: left }).moult().play("stand");
      expect(t.view.stand).toEqual({ hp: left, of: left });
      expect(t.costs()).toBe(blow - left);
      expect(t.view.stand).toBeNull();
      const plated = at("stand plate", { foes: ["hard"], shell: left }).moult().play("stand plate"), { shell } = plated;
      expect([plated.costs(), plated.shell]).toEqual([blow - left - shell, 0]);
    },
  },
  "limb-then-moult": {
    says: "no", shows: "A limb given and then a moult, no moult, and the moult first.",
    run() {
      const drew = (t: Table): number => t.end().hand.length;
      expect(drew(at("arm").play("arm").moult())).toBe(DRAW);
      expect(drew(at("arm").play("arm"))).toBe(DRAW - 1);
      expect(drew(at("arm").moult().play("arm"))).toBe(DRAW - 1);
    },
  },

  // ---- cards that hit -----------------------------------------------------------------------------------------------------
  "cracked-one-on-me": {
    says: "no", shows: "A foe's hit on her while she is Cracked 1, and two turns of them after a Headbutt.",
    run() {
      const one = at("", { foes: ["hits"], shell: 0 });
      one.on.exposed = 1;
      expect(one.costs()).toBe(BLOW);
      const t = at("nut", { foes: ["hits"], shell: 0 }).play("nut");
      expect(t.on.exposed).toBe(N.headbutt);
      expect([t.costs(), t.costs()]).toEqual([1.5 * BLOW, BLOW]);
    },
  },
  "backout-twice": {
    says: "yes", shows: "Put My Back Out once, and twice by The Arm as Well, by Gin Trap and by Milk Claws.",
    run() {
      const might = 3, given = { might }, once = at("backout", given).took(play("backout"));
      expect(once).toBeGreaterThan(at("backout").took(play("backout")));
      for (const t of [at("after backout", given).play("after"), at("backout", { ...given, relics: ["trap"] })]) {
        expect(t.took(play("backout"))).toBe(2 * once);
        expect(t.might).toBe(0);
      }
      const claws = at("milk backout", given).play("milk").moult(), after = at("backout", { might: claws.might }).took(play("backout"));
      expect(claws.took(play("backout"))).toBe(2 * after);
      expect(claws.might).toBe(0);
    },
  },
  "same-place-each-hit": {
    says: "yes", shows: "Same Place Again after All Four at Once, after four Cuts, after one, and after a hit from A Slap in Passing.",
    run() {
      const after = (hand: string): number => at(`${hand} same`).play(hand).took(play("same")), none = at("same").took(play("same")), one = after("cut") - none;
      expect(one).toBeGreaterThan(0);
      expect(after("four")).toBe(none + limbs * one);
      expect(after("cut cut cut cut")).toBe(after("four"));
      expect(after("busy plate"), "the hit of a card in play").toBe(none + one);
      expect(at("arm four same").play("arm four").took(play("same")), "a limb short: the arm's hit and three").toBe(none + limbs * one);
    },
  },
  "grip-lets-go": {
    says: "no", shows: "Hold of a Leg, then a hit from A Slap in Passing, then a Cut; and a second one on another foe.",
    run() {
      const t = at("busy grip plate cut").play("busy grip"), bite = t.view.held[0]!.n;
      expect(t.took(play("plate")), "it hits").toBe(1);
      expect(t.view.held).toHaveLength(1);
      expect(t.took(end)).toBe(bite);
      expect(t.finds("cut").play("cut").view.held).toEqual([]);
      expect(t.took(end)).toBe(0);
      const two = at("grip grip", { foes: ["still", "still"] }).play("grip", 1).play("grip", 2);
      expect(two.view.held.map((h) => h.foe)).toEqual([two.foe(2).uid]);
    },
  },
  "slab-order": {
    says: "fact", shows: "Clear the Slab with a Plate, a moult and a Crusher in two orders, two foes standing there; and with a card that draws.",
    run() {
      const two = (hand: string): Table => at(hand, { foes: ["still", "still"] }), a = two("slab plate split crusher"), b = two("slab split plate crusher");
      const plate = at("plate").play("plate").shell;
      const dealt = a.took(play("slab"));
      expect(a.foe(2).hp).toBe(a.foe(2).maxHp);
      expect([a.might, a.shell]).toEqual([Math.floor(plate / per), 0]);
      expect(dealt).toBe(crusher(a.might));
      expect(b.took(play("slab"))).toBe(crusher(b.might));
      expect([b.might, b.shell], "the moult first, and the Plate stays on").toEqual([wears / per, plate - wears]);
      const draws = at("slab chin cut");
      expect(draws.took(play("slab"))).toBe(cut(0));
      expect(draws.hand.length, "what Take It on the Chin drew").toBe(3);
      expect(draws.hand).toContain("cut");
    },
  },

  // ---- twice -----------------------------------------------------------------------------------------------------------------
  "hits-or-happens": {
    says: "no", shows: "A Headbutt that hits twice and one that happens twice, and Hold of a Leg by Gin Trap and by Sledgehammer.",
    run() {
      const cracks = (t: Table) => ({ dealt: t.took(play("nut")), foe: t.foe().statuses["exposed"], her: t.on.exposed }), once = cracks(at("nut")), { headbutt: n } = N;
      expect(once).toMatchObject({ foe: n, her: n });
      expect(cracks(at("nut", { relics: ["trap"] }))).toEqual({ dealt: 2 * once.dealt, foe: n, her: n });
      expect(cracks(at("stand rope nut").moult().play("rope"))).toMatchObject({ foe: n, her: n });
      expect(cracks(at("after nut").play("after"))).toEqual({ dealt: 2 * once.dealt, foe: 2 * n, her: 2 * n });
      const holds = (relic: string): number => at("grip", { relics: [relic] }).play("grip").view.held.length;
      expect([holds("trap"), holds("sledge")]).toEqual([1, 2]);
    },
  },
  "arm-twice": {
    says: "yes", shows: "Leave Him the Arm by itself, after The Arm as Well, and with one limb to spare by then; with Gin Trap it only hits twice.",
    run() {
      const once = at("arm"), dealt = once.took(play("arm"));
      expect(once.view.limbs).toBe(limbs - 1);
      const t = at("after arm").play("after");
      expect(t.view.limbs).toBe(limbs - 1);
      expect(t.took(play("arm"))).toBe(2 * dealt);
      expect(t.view.limbs).toBe(limbs - 3);
      const short = at("arm after arm").play("arm after");
      expect(short.view.limbs).toBe(2);
      expect([short.took(play("arm")), short.view.limbs]).toEqual([2 * dealt, 1]);
      const trap = at("arm", { relics: ["trap"] });
      expect([trap.took(play("arm")), trap.view.limbs]).toEqual([2 * dealt, limbs - 1]);
    },
  },
  "milk-waits": {
    says: "yes", shows: "Milk Claws, a moult, two turns without an attack, then a Cut and another.",
    run() {
      const t = at("milk cut cut").play("milk").moult().end(2).finds("cut");
      expect(t.took(play("cut"))).toBe(2 * cut(t.might));
      expect(t.finds("cut").took(play("cut"))).toBe(cut(t.might));
    },
  },
  "pepper-stays-in-play": {
    says: "fact", shows: "The pepper and then each card that stays in play and hurts a foe, against the same without it; then a Cut; and the pepper with a Cut.",
    run() {
      for (const [id, hurt] of Object.entries(IN_PLAY)) {
        const hand = `${id} plate arm`, foes = [id === "isthat" ? "hits" : "still"] as const;
        // The Plate or the arm that is played after it is the card the pepper is for, and a Plate that happens twice sets off what waits for one.
        const plain = hurt(at(hand, { foes })), peppered = hurt(at(hand, { foes, jars: ["pepper"] }).jar("pepper"));
        expect(peppered, id).toBe(id === "rivets" || id === "holding" ? 2 * plain : plain);
      }
      const t = at("spall cut", { jars: ["pepper"] }).jar("pepper").play("spall");
      expect(t.took(play("cut")), "it is kept for the Cut").toBe(2 * cut(0));
      expect(at("cut", { jars: ["pepper"] }).jar("pepper").took(play("cut"))).toBe(2 * cut(0));
    },
  },

  // ---- cards that moult ------------------------------------------------------------------------------------------------------
  "burst-no-might": {
    says: "no", shows: "Burst Out of It with two foes there and more Might or less; and every card in play that hurts a foe, with Might and without.",
    run() {
      for (const might of [0, 9]) {
        const t = at("spall", { might, foes: ["still", "still"] }).play("spall"), second = t.foe(2).hp;
        expect([t.took(moult), second - t.foe(2).hp]).toEqual([N.burst, N.burst]);
      }
      const { cards } = pack.content, hurts = Object.values(cards).filter((c) => c.type === "habit" && opsOf(c.id).some((o) => o.op === "damage" || (o.op === "mech" && HURTS.includes(o.ev as Does))));
      expect(hurts.map((c) => c.id as string).sort(), "each of them is played here").toEqual(Object.keys(IN_PLAY).sort());
      for (const c of hurts) for (const side of [0, 1] as const) {
        const does = IN_PLAY[c.id]!, hand = `${c.id}${side === 1 ? "+" : ""} plate arm`, foes = [c.id === "isthat" ? "hits" : "still"] as const;
        const more = does(at(hand, { foes, might: 6 })) > does(at(hand, { foes })), says = ("mech" in c ? (c.mech?.[MOULT] as unknown as CardData & { readonly says: readonly string[] }) : { says: [] }).says[side]!;
        expect(more, says).toBe(says.includes("Might adds to it"));
      }
    },
  },
  "half-is-no-moult": {
    says: "no", shows: "Back Half First with a limb gone, Burst Out of It and Another One Under It waiting and Small Claw First played; then the moult.",
    run() {
      const t = at("spall eyes arm first half").play("spall eyes arm first"), half = Math.floor(wears / 2);
      expect(t.took(play("half"))).toBe(0);
      expect({ shell: t.shell, might: t.might, cast: t.view.cast, limbs: t.view.limbs, back: t.hand.includes("first"), can: t.canMoult }).toEqual({ shell: wears - half, might: Math.floor(half / per), cast: 0, limbs: limbs - 1, back: false, can: true });
      expect(t.took(moult)).toBe(N.burst);
      expect({ cast: t.view.cast, limbs: t.view.limbs, back: t.hand.includes("first"), shell: t.shell > 0 }).toEqual({ cast: wears - half, limbs, back: true, shell: true });
    },
  },
  "halfway-next-turn": {
    says: "fact", shows: "When You've Finished, the end of the turn, Come Out Swinging, and a moult of her own over a Plate. With Gin Trap a Cut hits twice before, once in that turn, and twice again in the one after.",
    run() {
      const t = at("halfway swing", { foes: ["hits"] }).play("halfway");
      expect([t.view.moultsNow, t.shell]).toEqual([0, wears]);
      t.end();
      expect([t.view.moultsNow, t.shell]).toEqual([1, 0]);
      const once = at("swing", { might: t.might }).took(play("swing"));
      expect(t.finds("swing").took(play("swing"))).toBe(2 * once);
      expect(t.finds("plate").play("plate").canMoult).toBe(true);
      expect(t.moult().view.moultsNow).toBe(2);
      expect(t.finds("plate").play("plate").canMoult, "one of her own and no more").toBe(false);
      const trap = at("cut halfway cut", { relics: ["trap"], foes: ["hits"] });
      expect(trap.took(play("cut"))).toBe(2 * cut(0));
      expect(trap.play("halfway").end().finds("cut").took(play("cut"))).toBe(cut(trap.might));
      expect(trap.end().finds("cut").took(play("cut"))).toBe(2 * cut(trap.might));
    },
  },
  "lot-counts": {
    says: "fact", shows: "The Lot after each way that Shell comes off her: a moult, half of it, Pick at It, a foe's hit, and When You've Finished after that hit.",
    run() {
      const lot = (t: Table): number => { const dealt = t.finds("lot").took(play("lot")); return dealt - t.might; };
      expect(lot(at("lot").moult())).toBe(wears);
      expect(lot(at("half lot").play("half"))).toBe(Math.floor(wears / 2));
      expect(lot(at("half pick lot").play("half pick"))).toBe(Math.floor(wears / 2));
      const hit = at("half lot", { foes: ["hits"] }).play("half").end();
      expect(hit.shell, "the foe has knocked some off").toBeLessThan(wears - Math.floor(wears / 2));
      expect(lot(hit)).toBe(Math.floor(wears / 2));
      expect(lot(at("halfway lot", { foes: ["hits"] }).play("halfway").end()), "what it left on her and what it knocked off").toBe(wears);
    },
  },
  "cant-and-eyes": {
    says: "no", shows: "Can't Keep a Thing On, Another One Under It and Spare Shell in one moult; then a Plate, which does moult her.",
    run() {
      const t = at("cant eyes plate", { relics: ["stone"] }).play("cant eyes").moult(), bare = at("eyes").play("eyes").moult().shell;
      expect(t.view.moultsNow).toBe(1);
      expect(t.shell, "the relic's Shell stays on as well").toBeGreaterThan(bare);
      expect(at("cant eyes").play("cant eyes").moult().shell).toBe(bare);
      expect(at("cant plate").play("cant plate")).toMatchObject({ shell: 0 });
      expect(t.play("plate").view.moultsNow).toBe(2);
    },
  },
  "buckram-and-cant": {
    says: "yes", shows: "Layer on Layer with Can't Keep a Thing On over four turns, and without it.",
    run() {
      const moults = (t: Table): number[] => [t.view.moults, ...[1, 2, 3].map(() => t.end().view.moults)];
      const t = at("cant buckram").play("cant buckram");
      expect(moults(t)).toEqual([1, 2, 3, 3]);
      expect(t.shell).toBe(0);
      const without = at("buckram").play("buckram"), { shell } = without;
      expect([moults(without), without.shell]).toEqual([[0, 0, 0, 0], shell + 2 * (shell - wears)]);
    },
  },
  "tomorrow-deadly": {
    says: "yes", shows: "A blow for more health than she has: without the card, with it and a moult next turn, with it and the fight won next turn, with it and Back Half First, and with nothing.",
    run() {
      const given: Given = { foes: ["early"], shell: 0, hp: 5 }, put = (): Table => at("tomorrow half", given).play("tomorrow").end();
      expect(at("", given).end().dead).toBe(true);
      expect(put()).toMatchObject({ dead: false, state: { run: { hp: 5 } } });
      const saved = put().finds("plate").play("plate").moult().end();
      expect([saved.dead, saved.state.run.hp]).toEqual([false, 5]);
      expect(put().end().dead).toBe(true);
      const won = put().finds("cut");
      won.foe().hp = 1;
      won.play("cut");
      expect([won.dead, won.state.screen.screen, won.state.run.hp >= 5]).toEqual([false, "reward", true]);
      const half = put().finds("plate").play("plate").finds("plate").play("plate").finds("half").play("half");
      expect(half.view.due).toBe(N.over.blow);
      expect(half.end().dead).toBe(true);
    },
  },
  "miss-new-shell": {
    says: "yes", shows: "Shan't Miss It, a moult with nothing lying there, and a second over the first; and Climb Back In.",
    run() {
      const t = at("miss split plate").play("miss").moult();
      expect(t.hand).toEqual(["split", "plate"]);
      expect(t.play("plate split").hand).toHaveLength(N.drawn);
      expect(at("miss climb").play("miss").moult().play("climb").hand).toHaveLength(N.drawn);
    },
  },

  // ---- Shell ------------------------------------------------------------------------------------------------------------------
  "rivet-no-double": {
    says: "no", shows: "Rivet It Shut as two turns end in the same Shell, new and then old, and what a moult would give for it in the second.",
    run() {
      const t = at("rivet").play("rivet"), each = Math.floor(wears / per);
      expect(t.end().might).toBe(each);
      expect([t.shell, t.view.old]).toEqual([wears, wears]);
      expect(t.end().might).toBe(2 * each);
      expect(at("").end().view.moult.might, "a moult counts it double").toBe(2 * each);
    },
  },
  "isthat-on-a-miss": {
    says: "yes", shows: "Is That It? as a hit misses, lands on the old shell, is stopped by her Shell, and takes health.",
    run() {
      const back = at("isthat", { foes: ["hits"] }).play("isthat").took(end), bare = (hand: string, does: string): Table => at(`isthat ${hand}`, { foes: ["hits"] }).play("isthat").moult().play(does);
      expect(back).toBeGreaterThan(0);
      const missed = bare("slip", "slip"), { might } = missed;
      expect([missed.took(end), missed.view.slip]).toEqual([back + might, 0]);
      expect(bare("stand", "stand").took(end)).toBe(back + might);
      const hurt = at("isthat", { foes: ["hits"], shell: 0 }).play("isthat");
      expect(hurt.took(end)).toBe(0);
      expect(at("elbow slip", { foes: ["hits"], shell: 0 }).play("slip elbow").end().foe().statuses["exposed"], "Point of the Elbow, at a miss").toBeGreaterThan(0);
    },
  },

  // ---- old shells ---------------------------------------------------------------------------------------------------------------
  "stand-how-long": {
    says: "fact", shows: "An old shell stood up over three turns and a second moult; then a card that uses it, and a hit that breaks it.",
    run() {
      const t = at("stand").moult().play("stand").end(3), whole = { hp: wears, of: wears };
      expect(t.view.stand).toEqual(whole);
      t.finds("plate").play("plate").moult();
      expect([t.view.stand, t.view.cast > 0]).toEqual([whole, true]);
      expect(at("stand eat").moult().play("stand eat").view.stand).toBeNull();
      expect(at("stand", { foes: ["hits"] }).moult().play("stand").end().view.stand).toEqual({ hp: wears - BLOW, of: wears });
      expect(at("stand", { foes: ["hard"] }).moult().play("stand").end().view.stand).toBeNull();
    },
  },
  "chin-and-old-shell": {
    says: "no", shows: "Take It on the Chin in a Plate: with an old shell standing there, with Slip, and with neither.",
    run() {
      const t = (hand: string): Table => at(`${hand} plate chin`.trim(), { foes: ["hits"] }).moult().play(`${hand} plate chin`.trim()), plate = at("plate", { shell: 0 }).play("plate").shell;
      const stood = t("stand"), slipped = t("slip"), bare = t("");
      expect([stood.costs(), stood.shell, stood.view.stand?.hp]).toEqual([0, plate, wears - BLOW]);
      expect([slipped.costs(), slipped.shell, slipped.view.slip]).toEqual([0, plate, 0]);
      expect([bare.costs(), bare.shell]).toEqual([BLOW, plate]);
    },
  },

  // ---- limbs ----------------------------------------------------------------------------------------------------------------------
  "holding-after-moult": {
    says: "no", shows: "Still Holding with a limb lost, the moult that grows it back, two more turns, and the foe's death with another beside it.",
    run() {
      const t = at("holding arm", { foes: ["still", "still"] }).play("holding arm"), bite = t.took(end);
      expect(bite).toBeGreaterThan(0);
      expect(t.moult().view.limbs).toBe(limbs);
      expect([t.took(end), t.took(end)]).toEqual([bite, bite]);
      t.foe().hp = 1;
      expect(t.end().enc.enemies).toHaveLength(1);
      expect(t.took(end)).toBe(0);
    },
  },
  "five-limbs-draw": {
    says: "yes", shows: "Two Grew Back and a moult, one more limb or two, over two turns.",
    run() {
      for (const [card, more] of [["twogrew", 1], ["twogrew+", 2]] as const) {
        const t = at(card).play("twogrew").moult();
        expect(t.view.limbs).toBe(limbs + more);
        expect([t.end().hand.length, t.end().hand.length]).toEqual([DRAW + more, DRAW + more]);
      }
      expect(at("").moult().end().hand).toHaveLength(DRAW);
    },
  },
  "better-and-shell": {
    says: "no", shows: "Rather the Arm in Shell that stops the hit, in less, and in Shell that stops the first of three; and the turn after.",
    run() {
      const t = at("better", { foes: ["hits"] }).play("better");
      expect([t.costs(), t.view.limbs, t.shell]).toEqual([0, limbs, wears - BLOW]);
      expect([t.costs(), t.view.limbs], "it is over with the turn").toEqual([2 * BLOW - wears, limbs]);
      const thin = at("better", { foes: ["hits"], shell: BLOW - 1 }).play("better");
      expect([thin.costs(), thin.view.limbs]).toEqual([0, limbs - 1]);
      const three = at("better", { foes: ["thrice"], shell: FLICK }).play("better");
      expect([three.costs(), three.view.limbs], "the second took the limb, the third her health").toEqual([FLICK, limbs - 1]);
    },
  },

  // ---- hits that miss --------------------------------------------------------------------------------------------------------------
  "slip-three-hits": {
    says: "no", shows: "A foe that hits three times, with Slip and without.",
    run() {
      expect(at("", { foes: ["thrice"], shell: 0 }).costs()).toBe(3 * FLICK);
      const t = at("slip", { foes: ["thrice"], shell: 0 }).play("slip");
      expect([t.costs(), t.view.slip]).toEqual([2 * FLICK, 0]);
      const nobody = at("holdit", { foes: ["thrice"] }).play("holdit");
      expect(nobody.costs(), "Nobody In There, too").toBe(2 * FLICK);
    },
  },
  "slip-unused": {
    says: "yes", shows: "Slip and a Plate over it against a foe that first hits on its third turn; and the same with no Slip.",
    run() {
      const t = at("slip plate", { foes: ["late"], shell: 0 }).play("slip plate"), { shell } = t;
      expect(t.end(2).view.slip).toBe(1);
      expect([t.costs(), t.shell, t.view.slip]).toEqual([0, shell, 0]);
      expect(at("plate", { foes: ["late"], shell: 0 }).play("plate").end(3).shell).toBe(0);
    },
  },

  // ---- relics --------------------------------------------------------------------------------------------------------------------------
  "sledge-goes-by-print": {
    says: "yes", shows: "Sledgehammer with a Crusher she pays for, one that Oil for New Joints makes free, and a Cut.",
    run() {
      const dear = at("crusher cut", { relics: ["sledge"] });
      expect(dear.took(play("crusher"))).toBe(2 * crusher(0));
      expect(dear.energy).toBe(9 - 3);
      expect(dear.took(play("cut"))).toBe(cut(0));
      const free = at("crusher", { relics: ["sledge", "oil"] }).moult().with(0);
      expect(free.took(play("crusher"))).toBe(2 * crusher(free.might));
    },
  },
  "gaff-paid-in-shell": {
    says: "yes", shows: "Quick Hook with its first attack behind it: a Crusher paid all in Shell, half in Shell, in energy, and with a limb.",
    run() {
      const deals = (energy: number, relics: readonly string[] = [], hand = "pay cut crusher"): number => at(hand, { relics: ["gaff", ...relics] }).play(hand.replace(" crusher", "")).with(energy).took(play("crusher"));
      expect([deals(0), deals(1), deals(2)]).toEqual([crusher(0) + N.hook, crusher(0), crusher(0)]);
      expect(deals(0, ["nippers"], "cut crusher")).toBe(crusher(0) + N.hook);
    },
  },
};
