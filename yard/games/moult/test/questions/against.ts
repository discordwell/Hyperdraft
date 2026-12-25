// Proofs of wiki/questions.ts (test/helpers/proof.ts): fights of the pack through the real `step`, a run's own stops for what
// lies between two fights, and the page's own session for Undo.

import { expect } from "vitest";
import type { CardId, GameState, RunState } from "../../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, relicPool, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import type { BeastsView } from "../../mechanics/beasts.ts";
import { GRUB_BITES } from "../../mechanics/beasts.ts";
import type { Fight, MoultView } from "../../mechanics/moult.ts";
import { TUNING } from "../../mechanics/moult.ts";
import { FOR_FIGHTS } from "../../wiki/questions.ts";
import { N, blowsOf as blows, ruleOf as rule } from "../../wiki/reads.ts";
import { back, depths, onPage } from "../helpers/page.ts";
import type { Proofs } from "../helpers/proof.ts";

const { economy: eco, tuning } = game.content;
type Difficulty = RunState["difficulty"];
type Legal = ReturnType<typeof legalActions>[number];

// ---- a fight ----------------------------------------------------------------------------------------------------------

type Setup = { readonly on?: Difficulty; readonly shell?: number; readonly might?: number; readonly hp?: number; readonly relics?: readonly string[]; readonly jars?: readonly string[]; /** What each foe has left, by its place. */ readonly foes?: readonly number[] };

const inFight = (s: GameState): boolean => s.screen.screen === "encounter";
const enc = (s: GameState) => { if (s.screen.screen !== "encounter") throw new Error(`the fight is over: ${s.screen.screen}`); return s.screen.enc; };
/** What is kept of her shell in this fight. */
const her = (s: GameState): Fight => enc(s).mech!["moult"] as unknown as Fight;
const cardOf = (s: GameState, uid: number): string => s.run.deck[uid as never]!.card as string;

/** This fight as it opens, with these cards in her hand (`+`: upgraded), nine Cuts to draw and energy for anything. */
function fight(id: string, words = "", { on = "regular", hp = 900, relics = [], jars = [], shell = 0, might = 0, foes = [] }: Setup = {}): GameState {
  const held = words.split(" ").filter(Boolean), deck = [...held, ...Array.from({ length: 9 }, () => "cut")].map((c) => ({ card: c.replace("+", "") as CardId, upgraded: c.endsWith("+") }));
  const state = newRun(game, { seed: seed(5), difficulty: on, deck });
  Object.assign(state.run, { act: Number(id[1]), hp, maxHp: hp, relics: [...relics], ...(jars.length === 0 ? {} : { favors: [...jars] }) });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
  const { piles, enemies } = enc(state), all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].sort((a, b) => a - b);
  Object.assign(piles, { hand: all.slice(0, held.length).map((uid) => ({ uid, paired: false })), window: [], unseen: all.slice(held.length) });
  foes.forEach((n, i) => (enemies[i]!.hp = n));
  return wears(state, shell, might);
}
/** The same moment with so much on her, and energy for anything. */
function wears(s: GameState, shell: number, might = enc(s).player.statuses.grit): GameState {
  const now = structuredClone(s), { player } = enc(now);
  Object.assign(player, { energy: 9, block: shell });
  player.statuses.grit = might;
  return now;
}
/** The same moment with these cards in her hand and no others. */
function holding(s: GameState, words: string): GameState {
  const now = structuredClone(s), cards = words.split(" "), { piles } = enc(now), all = [...piles.hand.map((h) => h.uid), ...piles.unseen, ...piles.discard].slice(0, cards.length);
  all.forEach((uid, i) => { now.run.deck[uid] = { ...now.run.deck[uid]!, card: cards[i] as CardId, tier: 0 }; });
  const others = [...piles.hand.map((h) => h.uid), ...piles.discard].filter((uid) => !all.includes(uid));
  Object.assign(piles, { hand: all.map((uid) => ({ uid, paired: false })), unseen: piles.unseen.filter((uid) => !all.includes(uid)), discard: others });
  return now;
}

const can = (s: GameState, which: (l: Legal) => boolean): boolean => legalActions(game, s).some(which);
function does(s: GameState, which: (l: Legal) => boolean): GameState {
  const ways = legalActions(game, s), found = ways.find(which);
  if (found === undefined) throw new Error(`not to be done; there is ${ways.map((l) => l.key).join(" ")}`);
  const done = step(game, s, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
const plays = (s: GameState, card: string, at?: string) => ({ action: a }: Legal): boolean => a.t === "play" && cardOf(s, a.card) === card && (at === undefined || a.target === foe(s, at).uid);
const play = (s: GameState, card: string, at?: string): GameState => does(s, plays(s, card, at));
const jar = (s: GameState, id: string, at?: string): GameState => play(s, `jar_${id}`, at);
const moult = (s: GameState): GameState => does(s, (l) => l.key === "mech:moult:moult");
const end = (s: GameState): GameState => does(s, (l) => l.action.t === "endTurn");
/** Ends her turns, each in so much Shell, until this foe shows this move. */
function until(s: GameState, id: string, move: string, shell = 0): GameState {
  for (let k = 0; k < 12; k++) { s = wears(s, shell); if (shows(s, id) === move) return s; s = end(s); }
  throw new Error(`${id} never shows ${move}`);
}

const foes = (s: GameState, id: string) => enc(s).enemies.filter((e) => (e.enemy as string) === id);
const foe = (s: GameState, id: string) => { const [e] = foes(s, id); if (e === undefined) throw new Error(`no ${id} stands there`); return e; };
const page = (s: GameState) => { const { screen } = observe(game, s); if (screen.view !== "encounter") throw new Error("no fight on the page"); return screen; };
const seen = (s: GameState, id: string) => page(s).enemies.find((e) => (e.enemy as string) === id);
/** The move the page shows over this foe, or null where it makes none. */
const shows = (s: GameState, id: string): string | null => { const intent = seen(s, id)?.intent ?? null; return intent === null || intent.hesitate ? null : (intent.action as string); };
/** The number of a mark that stands at a foe, or undefined where there is none. */
const mark = (s: GameState, id: string, of: string): number | undefined => seen(s, id)?.traits?.find((t) => t.id === of)?.n;
const view = (s: GameState) => page(s).mech!["moult"] as unknown as MoultView & { readonly beasts: BeastsView };
const might = (s: GameState): number => enc(s).player.statuses.grit;
const shell = (s: GameState): number => enc(s).player.block;
/** What the end of this turn takes off her health. */
const costs = (s: GameState): number => s.run.hp - end(s).run.hp;
const hand = (s: GameState): string[] => enc(s).piles.hand.map((h) => cardOf(s, h.uid));
const pile = (s: GameState, of: "discard" | "exhausted" | "unseen"): string[] => enc(s).piles[of].map((uid) => cardOf(s, uid));
const deck = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card as string).sort();
const sum = (xs: readonly number[]): number => xs.reduce((n, x) => n + x, 0);

// ---- a run ------------------------------------------------------------------------------------------------------------

type Stop = NonNullable<RunState["map"]>["stops"][number];
const run = (on: Difficulty = "hard", n = 11): GameState => newRun(game, { seed: seed(n), difficulty: on });
const stops = (s: GameState, kind: string): readonly Stop[] => s.run.map!.stops.filter((x) => x.kind === kind);
/** The stop she comes to this one from: one that asks nothing more of her once she has been there. */
const before = (s: GameState, stop: Stop): Stop | undefined => s.run.map!.stops.find((x) => x.to.includes(stop.id) && x.kind !== "event" && (x.kind !== "rest" || stop.kind === "last"));
/** Walks into this stop from the one before it, with pearls for anything. */
function into(s: GameState, stop: Stop): GameState {
  const now = structuredClone(s), map = now.run.map!, from = before(s, stop)!;
  Object.assign(now.run, { day: stop.row + 1, gold: 500 });
  Object.assign(map, { at: from.id, taken: [...map.taken, from.id] });
  return does(now, (l) => l.key === `travel:${stop.id}`);
}
const to = (s: GameState, kind: string): GameState => into(s, stops(s, kind)[0]!);
const isAttack = (card: string): boolean => game.content.cards[card as CardId]!.type === "attack";
/** Every foe is at its last, and falls to whatever attack she draws; the turns till then cost her nothing. */
function win(s: GameState): GameState {
  const { hp } = s.run;
  for (let k = 0; k < 40 && inFight(s); k++) {
    const now = wears(s, 0), hits = ({ action: a }: Legal): boolean => a.t === "play" && isAttack(cardOf(now, a.card)), will = can(now, hits);
    for (const e of enc(now).enemies) Object.assign(e, { hp: 1, block: 0 });
    now.run.hp = will ? hp : 9999;
    s = will ? does(now, hits) : end(now);
  }
  return s;
}
/** Leaves what the fight pays lying, up to the map. */
function onward(s: GameState): GameState {
  for (let k = 0; k < 9 && s.screen.screen !== "board"; k++) s = does(s, (l) => /^(skip|leave)/.test(l.key));
  return s;
}
/** The next fight of the run is this one. */
function meets(s: GameState, id: string): GameState {
  const now = structuredClone(s);
  startEncounter({ game, state: now, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
  return now;
}
/** The first run made so in which that is so. */
function first(of: (n: number) => GameState, is: (s: GameState) => boolean): GameState {
  for (let n = 1; n < 100; n++) { const s = of(n); if (is(s)) return s; }
  throw new Error("no run is so");
}
/** A run at an event of the first act, once she has made this choice there. */
function chose(event: string, choice: number): GameState {
  for (let n = 1; n < 200; n++) for (const stop of stops(run("regular", n), "event").filter((x) => before(run("regular", n), x) !== undefined)) {
    const at = into(run("regular", n), stop), key = `mech:moult:event:${event}:${choice}`;
    if (can(at, (l) => l.key === key)) return does(at, (l) => l.key === key);
  }
  throw new Error(`no road leads to ${event}`);
}
const takesOut = (s: GameState): readonly string[] => legalActions(game, s).flatMap(({ action: a }) => (a.t === "removeCard" ? [cardOf(s, a.card)] : []));

export const PROOFS: Proofs = {
  // ---- any fight ------------------------------------------------------------------------------------------------------
  "winds-and-moult": {
    says: "yes", shows: "The Lousy Watchman opens its wing-cases: with no moult nothing comes this turn and the Charge the next; with a moult it Barges at her this turn, and the same Charge comes.",
    run: () => {
      const s = fight("a1_watchman", "", { shell: 20 }), [charge] = blows("watchman", "charge"), [lunge] = blows("watchman", "lunge");
      expect([shows(s, "watchman"), costs(wears(s, 0)), costs(moult(s))]).toEqual(["wings", 0, lunge]);
      for (const next of [end(s), end(moult(s))]) expect([shows(next, "watchman"), costs(wears(next, 0))]).toEqual(["charge", charge]);
    },
  },
  "jar-is-no-card": {
    says: "no", shows: "A jar, a moult and a card in front of one who answers a card (Thumb-splitter), one who eats one (Taster) and one who counts them (Death-watch): only the card does anything to them, but that the last counts the moult too. Straight Off the Stool lands twice after the jar and the moult, and once after a card. Quicklime knocks a body off the Corpse-carrier.",
    run: () => {
      const splitter = until(fight("a2_thumb", "", { jars: ["spirit"] }), "thumb_splitter", "blow", 60), arm = (s: GameState): string | null => shows(s, "thumb_splitter");
      expect([arm(splitter), arm(jar(splitter, "spirit")), arm(moult(splitter)), arm(play(splitter, "cut"))]).toEqual(["blow", "blow", "blow", null]);
      const taster = fight("a3_table", "plate plate", { jars: ["spirit"], shell: 20 }), drunk = moult(jar(taster, "spirit")), eaten = play(drunk, "plate");
      expect([enc(jar(taster, "spirit")).player.energy > enc(taster).player.energy, might(drunk) > 0]).toEqual([true, true]);
      expect([shell(eaten), shell(play(eaten, "plate")) > 0]).toEqual([0, true]);
      const watch = fight("a2_deathwatch", "plate", { jars: ["spirit"], shell: 20 }), count = (s: GameState): number | undefined => mark(s, "death_watch", "count"), { first } = rule("death_watch", "knocks");
      expect([count(watch), count(jar(watch, "spirit")), count(moult(watch)), count(play(watch, "plate"))]).toEqual([first, first, first - 1, first - 1]);
      const stool = fight("a1_watchman", "stool plate", { jars: ["spirit"], shell: 20 }), deals = (s: GameState): number => foe(s, "watchman").hp - foe(play(s, "stool"), "watchman").hp, after = moult(jar(stool, "spirit"));
      expect([deals(after), deals(play(stool, "plate"))]).toEqual([2 * (N.stool + might(after)), N.stool]);
      const heap = fight("a1_heap", "", { jars: ["lime"] }), left = (s: GameState): number | undefined => mark(s, "corpse_carrier", "bodiesLeft"), { n } = rule("corpse_carrier", "bodies");
      expect([left(heap), left(jar(heap, "lime"))]).toEqual([n, n - 1]);
    },
  },
  "nobody-dead-yet": {
    says: "fact", shows: "A Watchman is killed, and the same run goes into another fight with the card in the hand: what stands in front of her has a fifth of his health in it. The same in a run that has nobody written down.",
    run: () => {
      const alone = fight("a1_watchman", "cut", { might: 900 }), { maxHp } = foe(alone, "watchman"), won = play(alone, "cut", "watchman");
      expect([inFight(won), maxHp > 45]).toEqual([false, true]);
      const stands = (s: GameState): number | undefined => her(play(holding(meets(s, "a1_heap"), "drag"), "drag")).stand?.hp;
      expect([stands(won), stands(fight("a1_heap"))]).toEqual([Math.floor(maxHp / 5), 9]);
    },
  },
  "who-waits": {
    says: "no", shows: "Three new runs' maps: no fight and no hard fight on the page of them has a name, and the boss has. Walked into, the first fight has one.",
    run: () => {
      for (const n of [3, 11, 20]) {
        const s = run("hard", n), told = observe(game, s).run.map!.stops, fights = told.filter((x) => x.kind === "fight" || x.kind === "hard");
        expect(fights.length).toBeGreaterThan(5);
        expect(fights.filter((x) => x.name !== undefined)).toEqual([]);
        expect(told.find((x) => x.kind === "last")!.name).toEqual(expect.any(String));
        const at = does(s, (l) => l.key.startsWith("travel:")), here = at.run.map!.at!;
        expect(observe(game, at).run.map!.stops.find((x) => x.id === here)!.name).toBe(game.content.cases[enc(at).caseId]!.name);
      }
    },
  },
  "next-act": {
    says: "fact", shows: "A run with pearls, a jar and two relics beats its boss with 20 health left, on Regular and on Hard: on the next act's map it has all of them, every card, and the health.",
    run: () => {
      for (const on of ["regular", "hard"] as const) {
        const s = to(run(on), "last");
        Object.assign(s.run, { hp: 20, favors: ["slime"], relics: [...s.run.relics, "steel"] });
        const after = onward(win(s)), heals = Math.floor(((s.run.maxHp - 20) * eco.bossHealMissing[on]) / 10000);
        expect([after.run.act, after.run.hp, after.run.relics, deck(after)]).toEqual([2, 20 + heals, s.run.relics, deck(s)]);
        expect(after.run.favors).toEqual(expect.arrayContaining(["slime"]));
        expect(after.run.gold).toBeGreaterThan(s.run.gold);
      }
    },
  },
  "undo-far": {
    says: "fact", shows: "On Regular the way to a fight, all of it, its card and the way to the next stop are taken back, to the first map as it was; a lost run too; but not the last blow at a boss. On Hard the end of a lost run stands.",
    run: async () => {
      const start = run("regular"), s = await onPage(start), seen = JSON.stringify(s.obs());
      depths(s, "travel:");
      let steps = 1;
      for (; steps < 200 && s.obs().screen.view === "encounter"; steps++) depths(s, s.legal().some((l) => l.key.startsWith("play:")) ? "play:" : "endTurn");
      expect(s.obs().screen.view).toBe("reward");
      depths(s, "skipCard", "travel:");
      expect([back(s), JSON.stringify(s.obs()) === seen]).toEqual([steps + 2, true]);
      for (const [on, reach] of [["regular", 1], ["hard", 0]] as const) {
        const dies = await onPage(fight("a1_antlion", "", { on, hp: 1 }));
        expect([depths(dies, "endTurn"), dies.obs().screen.view]).toEqual([[reach], "over"]);
      }
      const boss = holding(first((n) => to(run("regular", n), "last"), (s) => foes(s, "stag").length > 0), "cut cut");
      foe(boss, "stag").hp = 2 * (foe(boss, "stag").hp - foe(play(boss, "cut"), "stag").hp);
      // It has thrown her once: before that it does not fall.
      (her(boss) as unknown as { readonly beasts: { readonly foes: Record<string, { made: Record<string, number> }> } }).beasts.foes[foe(boss, "stag").uid]!.made = { throws: 1 };
      const beaten = await onPage(boss);
      expect([depths(beaten, "play:", "play:"), beaten.obs().screen.view]).toEqual([[1, 0], "reward"]);
    },
  },
  "undo-hard": {
    says: "fact", shows: "On Hard a Cut can be taken back; a card that draws, the end of a turn and the way to the next stop cannot. On Regular each of them can.",
    run: async () => {
      const at = (on: Difficulty): GameState => fight("a1_antlion", "cut comeon", { on, shell: 5 }), key = (card: string): string => legalActions(game, at("hard")).find(plays(at("hard"), card))!.key;
      const after = async (on: Difficulty): Promise<number[][]> => [depths(await onPage(at(on)), key("cut")), depths(await onPage(at(on)), key("comeon")), depths(await onPage(at(on)), key("cut"), "endTurn"), depths(await onPage(run(on)), "travel:")];
      expect(await after("hard")).toEqual([[1], [0], [1, 0], [0]]);
      expect(await after("regular")).toEqual([[1], [1], [1, 2], [1]]);
    },
  },

  // ---- the wood -------------------------------------------------------------------------------------------------------
  "sexton-dies-digging": {
    says: "no", shows: "Two Sextons, one killed: the other buries, and three grubs are there on turn 3. Killed on turn 1 or on turn 2 instead, and the fight is won with no grub in it. A moult on turn 2, and they come a turn later.",
    run: () => {
      const s = play(fight("a1_sextons", "cut cut", { might: 99 }), "cut", "sexton"), at = "sexton_hen", two = holding(end(s), "cut"), grubs = (x: GameState): number => foes(x, "grub").length, { count } = rule("sexton", "buries");
      expect([shows(s, at), grubs(two), grubs(end(two))]).toEqual(["buries", 0, count]);
      for (const x of [s, two]) expect(inFight(play(x, "cut", at))).toBe(false);
      const later = end(moult(wears(two, 10)));
      expect([grubs(later), grubs(end(later))]).toEqual([0, count]);
    },
  },
  "squire-and-standing": {
    says: "yes", shows: "An old shell of 60 left lying is the Hedge Squire's as the turn ends. Stood up it is still hers after three turns, less what it has stopped, and he has none.",
    run: () => {
      const s = moult(fight("a1_seam", "stand", { shell: 60 })), lies = end(s);
      expect([her(s).cast, her(lies).cast, foe(lies, "squire").block]).toEqual([60, 0, 60]);
      let up = play(s, "stand");
      for (let turn = 1, left = 60; turn <= 3; turn++) {
        up = end(up);
        const now = her(up).stand!.hp;
        expect([now < left, foe(up, "squire").block]).toEqual([true, 0]);
        left = now;
      }
    },
  },
  "annis-and-moult": {
    says: "fact", shows: "Each of Annis Thrupp's four turns: in Shell one blow, after a moult the other, with a Plate on again the first, and the one she shows is what falls. The Watchman, who can smell, lunges at such a moult.",
    run: () => {
      const { soft } = rule("annis", "either");
      for (const [inShell, bare] of Object.entries(soft)) {
        const s = holding(until(fight("a1_annis"), "annis", inShell, 20), "plate"), shed = moult(s), clad = play(shed, "plate");
        expect([s, shed, clad].map((x) => shows(x, "annis"))).toEqual([inShell, bare, inShell]);
        for (const x of [shed, clad]) expect(costs(x) > 0, shows(x, "annis")!).toBe(sum(blows("annis", shows(x, "annis")!)) > shell(x));
      }
      expect(shows(moult(fight("a1_watchman", "", { shell: 20 })), "watchman")).toBe("lunge");
    },
  },
  "kill-before-the-door": {
    says: "no", shows: "A Crusher for hundreds stops at half the Wallfish's health and shuts the door on its Shell; the same Crusher again takes the lid off and no health, and a third kills it.",
    run: () => {
      const s = fight("a1_wallfish", "crusher crusher crusher", { might: 200 }), at = "wallfish", shut = play(s, "crusher"), open = play(shut, "crusher");
      expect(foe(shut, at)).toMatchObject({ hp: Math.floor(foe(s, at).maxHp / 2), block: rule(at, "lid").shell });
      expect(foe(open, at)).toMatchObject({ hp: foe(shut, at).hp, block: 0 });
      expect([shows(shut, at), shows(open, at), inFight(play(open, "crusher"))]).toEqual(["shut", "rolls", false]);
    },
  },
  "vinegar-and-lid": {
    says: "yes", shows: "The Wallfish behind its door shoots darts as the turn ends, stays in, and a Cut does not reach its health. With Pickling Vinegar its Shell is gone, a Cut does, it Rolls over her as the turn ends, and next turn it is out.",
    run: () => {
      const at = "wallfish", shut = wears(play(fight("a1_wallfish", "crusher cut", { might: 200, jars: ["vinegar"] }), "crusher"), 0, 0), open = jar(shut, "vinegar", at), hp = foe(shut, at).hp;
      expect([shut, open].map((s) => [foe(s, at).block, shows(s, at), costs(s), foe(play(s, "cut"), at).hp < hp, shows(end(s), at)])).toEqual([
        [rule(at, "lid").shell, "shut", sum(blows(at, "shut")), false, "shut"], [0, "rolls", sum(blows(at, "rolls")), true, "rasps"],
      ]);
    },
  },
  "carried-off": {
    says: "fact", shows: "One limb left, and as it would Sting the Hornet carries her off instead, and the turn before says how hard: bare she takes all of it, in 20 Shell what goes past. After a moult she has four limbs, and it Stings.",
    run: () => {
      const s = fight("a1_hornet", "", { shell: 20 }), first = shows(s, "hornet")!, [stopped, past] = blows("hornet", "carries") as [number, number];
      her(s).lost = TUNING.limbs - 1;
      const winds = end(s), next = end(winds), again = wears(next, 20);
      expect([first, shows(winds, "hornet"), shows(again, "hornet")]).toEqual(["bites", "circles", "carries"]);
      expect(seen(winds, "hornet")!.intent!.text).toContain(`${stopped + past} next turn`);
      expect([costs(wears(next, 0)), costs(again), inFight(end(again)), shows(end(again), "hornet")]).toEqual([stopped + past, past, true, "worries"]);
      const free = moult(again);
      expect([her(free).lost, shows(free, "hornet"), costs(free)]).toEqual([0, "sting", sum(blows("hornet", "sting"))]);
    },
  },
  "leaking-and-legs": {
    says: "no", shows: "Forty-legs with 5 Leaking: the end of a turn costs it 5 health and no leg. A Cut and Quicklime take a pair each.",
    run: () => {
      const s = fight("a1_forty", "cut", { jars: ["lime"], shell: 60 }), at = "forty_legs", legs = (x: GameState): number => mark(x, at, "pairsLeft")!, { n } = rule(at, "pairs");
      foe(s, at).statuses.bleeding = 5;
      expect([foe(s, at).hp - foe(end(s), at).hp, legs(s), legs(end(s))]).toEqual([5, n, n]);
      expect([legs(play(s, "cut")), legs(jar(s, "lime"))]).toEqual([n - 1, n - 1]);
    },
  },

  // ---- Hasp -----------------------------------------------------------------------------------------------------------
  "grub-for-good": {
    says: "no", shows: "The Sabre Wasp's drill leaves one: she draws it and draws it again when the pile comes round, bitten each time. A moult with it in her hand has it out of the fight, and once the fight is won her deck has none.",
    run: () => {
      const bitten = (s: GameState): readonly [GameState, number] => { const on = wears(s, 400), next = end(on); return [next, on.run.hp - next.run.hp]; }, has = (s: GameState): boolean => hand(s).includes("grub_in");
      let [s, bite] = bitten(until(fight("a2_drill"), "sabre_wasp", "drill", 60));
      const drawn = s;
      expect([has(s), bite]).toEqual([true, GRUB_BITES]);
      for (let k = 0; k === 0 || (k < 8 && !has(s)); k++) [s, bite] = bitten(s);
      expect([has(s), bite % GRUB_BITES, bite > 0]).toEqual([true, 0, true]);
      const out = moult(wears(drawn, 10));
      expect([has(out), pile(out, "exhausted")]).toEqual([false, ["grub_in"]]);
      expect([deck(drawn).includes("grub_in"), deck(win(drawn)).includes("grub_in")]).toEqual([true, false]);
    },
  },
  "glue-stays": {
    says: "no", shows: "Three cards glued by the Spitter: they are in her hand next turn and the turn after, none can be played, and with them it is no bigger than any hand. After a moult each can be played.",
    run: () => {
      const spat = holding(until(fight("a2_tank"), "spitter", "spit", 60), "cut cut cut"), uids = enc(spat).piles.hand.map((h) => h.uid), stuck = wears(end(spat), 10), later = wears(end(stuck), 10);
      const playable = (s: GameState): number => uids.filter((uid) => can(s, ({ action: a }) => a.t === "play" && a.card === uid)).length;
      for (const s of [stuck, later]) expect([view(s).beasts.glued, playable(s), hand(s).length, uids.every((uid) => enc(s).piles.hand.some((h) => h.uid === uid))]).toEqual([uids, 0, tuning.draw, true]);
      expect([view(moult(stuck)).beasts.glued, playable(moult(stuck))]).toEqual([[], 3]);
    },
  },
  "last-headless": {
    says: "no", shows: "The last Blackbeetle killed with nobody else left: the fight goes on, no card can be aimed at it, one kick is coming, and with the end of the turn the kick has landed and the fight is won.",
    run: () => {
      const s = fight("a2_cavity", "cut cut cut", { might: 200 }), last = wears(play(play(s, "cut", "earwig"), "cut", "blackbeetle"), 0), kick = blows("blackbeetle", "kicks")[0]!;
      expect([shows(last, "blackbeetle"), page(last).incoming.total, can(last, ({ action: a }) => a.t === "play")]).toEqual(["kicks", kick, false]);
      const over = end(last);
      expect([over.screen.screen, last.run.hp - over.run.hp]).toEqual(["reward", kick - Math.min(kick, eco.healAfterCase.regular)]);
    },
  },
  "earwig-smells": {
    says: "no", shows: "The Earwig alone on its eggs leaves her be. A moult beside it, and it hits her for what its lunge says and is at its eggs again next turn; one that was hit is not.",
    run: () => {
      const s = fight("a2_cavity", "cut", { shell: 20 });
      enc(s).enemies.splice(1);
      const shed = moult(s);
      expect([costs(s), shows(shed, "earwig"), costs(shed), shows(end(shed), "earwig")]).toEqual([0, "lunge", blows("earwig", "lunge")[0], "cleans"]);
      expect(shows(end(play(s, "cut")), "earwig")).toBe("nips");
    },
  },
  "arm-comes-once": {
    says: "no", shows: "The Thumb-splitter's arm is folded back: a Cut brings it down at once, and the end of the turn costs nothing more. With no card played the same blow comes as the turn ends.",
    run: () => {
      const at = "thumb_splitter", s = holding(until(fight("a2_thumb"), at, "blow"), "cut"), down = play(s, "cut"), falls = sum(blows(at, "blow"));
      expect([s.run.hp - down.run.hp, shows(down, at), costs(down), costs(s)]).toEqual([falls, null, 0, falls]);
    },
  },
  "queue-two-at-once": {
    says: "fact", shows: "All four of the Queue at 5 health and one card that does 15 to each: only the first dies, and each of the others is in the next suit with that suit's full health less the 15. With only the last two at 5, the third dies and the fourth takes its place whole.",
    run: () => {
      const { suits } = rule("queue_1", "queues"), whole = enc(fight("a2_queue")).enemies.map((e) => e.hp);
      const hurt = (hp: readonly number[]) => enc(play(fight("a2_queue", "swing", { might: 10, foes: hp }), "swing")).enemies.map((e) => [e.enemy as string, e.maxHp - e.hp]);
      const moved = suits.slice(0, 3).map((suit) => [suit, 15]);
      expect([hurt([5, 5, 5, 5]), hurt([whole[0]!, whole[1]!, 5, 5])]).toEqual([moved, moved]);
    },
  },
  "ceiling-kills": {
    says: "no", shows: "The card that brings the ceiling down takes its number off her and off the Death-watch, and the next time 10 more. With the Death-watch that low it dies and she has won; with both of them that low, she has lost.",
    run: () => {
      const { first, at, falls, more } = rule("death_watch", "knocks"), id = "death_watch", cut = ((x) => foe(x, id).hp - foe(play(x, "cut"), id).hp)(fight("a2_deathwatch", "cut"));
      /** One Cut short of it, with no Shell on. */
      const ready = (s: GameState, due: number): GameState => { for (let n = 1; n < due; n++) s = play(holding(s, "cut"), "cut"); return holding(wears(s, 0), "cut"); };
      const knock = (s: GameState): readonly number[] => { const after = play(s, "cut"); return [mark(s, id, "count")!, s.run.hp - after.run.hp, foe(s, id).hp - foe(after, id).hp]; };
      const once = ready(fight("a2_deathwatch"), first), twice = ready(play(once, "cut"), at), next = falls + more;
      expect([knock(once), knock(twice)]).toEqual([[1, falls, cut + falls], [1, next, cut + next]]);
      const low = structuredClone(once);
      foe(low, id).hp = cut + falls;
      expect(play(low, "cut").screen.screen).toBe("reward");
      low.run.hp = falls;
      expect(play(low, "cut").screen).toMatchObject({ screen: "over", result: "lost" });
    },
  },
  "counted-after-moult": {
    says: "yes", shows: "Number Nine's door shut, three cards played or none: after a moult it comes at her for the same either way, and next turn each hit is 4 more for each of the three, as it is with no moult.",
    run: () => {
      const s = fight("a2_nine", "cut cut cut", { shell: 20 }), at = "number_nine", { each } = rule(at, "door"), three = play(play(play(s, "cut"), "cut"), "cut"), hits = blows(at, "comes");
      expect([costs(moult(s)), costs(moult(three))]).toEqual([sum(blows(at, "lunge")), sum(blows(at, "lunge"))]);
      for (const [x, n] of [[moult(s), 0], [moult(three), 3], [three, 3]] as const) {
        const next = wears(end(x), 0);
        expect([shows(next, at), costs(next)]).toEqual(["comes", sum(hits.map((h) => h + n * each))]);
      }
    },
  },
  "robbed-cards-back": {
    says: "yes", shows: "The Robber takes the last card of two turns and has them in none of her piles; it is killed with them, and her deck is what it was.",
    run: () => {
      const s = fight("a2_robber", "plate cut"), took = end(play(play(s, "cut"), "plate")), more = end(play(took, "cut")), all = (x: GameState): number => hand(x).length + pile(x, "discard").length + pile(x, "unseen").length;
      expect([mark(took, "robber", "took"), [...hand(took), ...pile(took, "discard"), ...pile(took, "unseen")].includes("plate"), all(took)]).toEqual([1, false, all(s) - 1]);
      expect([mark(more, "robber", "took")! > 1, all(more) < all(took)]).toEqual([true, true]);
      expect(deck(win(more))).toEqual(deck(s));
    },
  },
  "measured-first": {
    says: "fact", shows: "The Upholsterer has named an amount: with exactly that on, only what her blow gets through is lost; with 6 more or 6 less, 6 health more, though her blow knocks Shell off each time.",
    run: () => {
      const s = end(fight("a2_upholsterer", "", { shell: 30 })), at = "upholsterer", n = mark(s, at, "named")!, blow = sum(blows(at, shows(s, at)!));
      expect(n).toBeGreaterThan(6);
      for (const off of [0, 6, -6]) expect(costs(wears(s, n + off)), `${off}`).toBe(Math.abs(off) + Math.max(0, blow - (n + off)));
    },
  },
  "porter-relics": {
    says: "yes", shows: "The Porter takes four relics and is killed with one of them taken back: she has all four after the fight, and in the next the fifth limb is there.",
    run: () => {
      const relics = ["wedge", "stone", "steel", "bud"], s = fight("a2_porter", "cut", { relics, might: 60 }), on = (x: GameState): readonly string[] => view(x).beasts.carried!.relics;
      const one = does(play(s, "cut"), (l) => l.key === "mech:moult:back:steel"), over = win(one), next = meets(over, "a2_men");
      expect([on(s), on(one), over.run.relics]).toEqual([relics, ["wedge", "stone", "bud"], relics]);
      expect([view(s).limbs, view(next).limbs, hand(next).length]).toEqual([TUNING.limbs, TUNING.limbs + 1, tuning.draw + 1]);
    },
  },

  // ---- the King -------------------------------------------------------------------------------------------------------
  "sewn-and-moult": {
    says: "yes", shows: "Sewn up as a turn ends in Shell: a moult of 25 gives 5 Might and costs 5 health, and at 5 health it kills. After it she is open, another turn ended in Shell does not sew her up, and the next moult costs none.",
    run: () => {
      const s = fight("a3_stall", "", { shell: 20 });
      // The two Gentlemen beside him would drink of the Might.
      enc(s).enemies.splice(1);
      const sewn = wears(end(s), 25, 0), free = moult(sewn), later = wears(end(wears(free, 25)), 25, 0), gave = might(free);
      expect([gave >= 5, sewn.run.hp - free.run.hp, view(sewn).beasts.sewn, view(free).beasts.sewn]).toEqual([true, gave, true, false]);
      expect([view(later).beasts.sewn, later.run.hp - moult(later).run.hp]).toEqual([false, 0]);
      const weak = structuredClone(sewn);
      weak.run.hp = gave;
      expect(moult(weak).screen).toMatchObject({ screen: "over", result: "lost" });
    },
  },
  "eaten-card": {
    says: "yes", shows: "The Taster eats a Plate: no Shell, its energy gone, the card on the discard pile. Drawn again later in the fight, it gives its Shell.",
    run: () => {
      const s = holding(fight("a3_table"), "plate cut"), ate = play(s, "plate");
      expect([shell(ate), enc(s).player.energy - enc(ate).player.energy, pile(ate, "discard")]).toEqual([0, 1, ["plate"]]);
      let later = ate;
      for (let k = 0; k < 8 && !hand(later).includes("plate"); k++) later = end(wears(later, 200));
      const fed = play(wears(later, 0), "cut");
      expect(shell(play(fed, "plate"))).toBeGreaterThan(0);
    },
  },
  "only-the-sac": {
    says: "yes", shows: "The Sac killed with Sir Aubrey untouched: the fight is won, and it pays a relic, cards to choose from and the pearls of a hard fight, as it does with both of them killed.",
    run: () => {
      const s = fight("a3_aubrey", "cut cut", { might: 400 }), sac = play(s, "cut", "sac"), both = play(play(s, "cut", "sir_aubrey"), "cut", "sac"), { min, max } = eco.gold.elite as { readonly min: number; readonly max: number };
      const pays = (x: GameState): readonly unknown[] => { if (x.screen.screen !== "reward") throw new Error(x.screen.screen); return [...x.screen.queue, ...(x.screen.later ?? [])].map((q) => q.choice); };
      expect(pays(sac)).toEqual(pays(both));
      expect(pays(sac)).toEqual(expect.arrayContaining(["eliteRelic", "card"]));
      expect([sac.run.lastEncounter!.result, sac.run.gold - s.run.gold >= min, sac.run.gold - s.run.gold <= max]).toEqual(["victory", true, true]);
    },
  },
  "dowager-sizes": {
    says: "fact", shows: "The Dowager broken three times: twice there stands a larger one with full health, and the third time the fight is won.",
    run: () => {
      let s = fight("a3_dowager");
      const had: number[] = [], sizes = ["dowager_1", "dowager_2", "dowager_3"];
      for (const [i, size] of sizes.entries()) {
        const { hp, maxHp } = foe(s, size);
        expect(hp).toBe(maxHp);
        had.push(maxHp);
        // In the turn in which it steps out no hit takes it below a quarter, nor the last one before it has struck.
        for (let turn = 0; turn < i; turn++) s = end(wears(s, 200));
        s = holding(wears(s, 200, 900), "cut");
        foe(s, size).block = 0;
        s = play(s, "cut", size);
      }
      expect([had[0]! < had[1]! && had[1]! < had[2]!, s.screen.screen]).toEqual([true, "reward"]);
    },
  },

  // ---- relics ---------------------------------------------------------------------------------------------------------
  "cord-from-now": {
    says: "no", shows: "A hard fight won without the Trophy Cord, an ordinary one and a boss won with it, and a hard one won with it: only after the last does the first moult of the next fight give more, by 2.",
    run: () => {
      const more = (id: string, relics: readonly string[]): number => {
        const next = end(wears(meets(win(fight(id, "", { relics })), "a1_antlion"), 60));
        const gives = (on: readonly string[]): number => { const x = wears(next, shell(next)); x.run.relics = [...on] as never; return might(moult(x)) - might(x); };
        expect(shell(next)).toBeGreaterThan(20);
        return gives(["cord"]) - gives([]);
      };
      expect([more("a1_slater", []), more("a1_watchman", ["cord"]), more("a1_stag", ["cord"]), more("a1_slater", ["cord"])]).toEqual([0, 0, 0, 2]);
    },
  },

  // ---- the road -------------------------------------------------------------------------------------------------------
  "relic-left-behind": {
    says: "yes", shows: "An oyster with three relics, one taken: the other two are in nothing the rest of this act has to give, and on the next act's map they are again. The one she took is in neither.",
    run: () => {
      const s = to(run("regular"), "chest"), three = legalActions(game, s).flatMap(({ action: a }) => (a.t === "takeRelic" ? [a.relic] : []));
      const given = (x: GameState): readonly boolean[] => { const all = relicPool(game, x.run, ["common", "uncommon", "rare", "fence"]); return three.map((r) => all.includes(r)); };
      const took = does(s, (l) => l.key === `takeRelic:${three[0]}`), after = onward(win(to(took, "last")));
      expect([three.length, given(s), given(took), after.run.act, given(after)]).toEqual([3, [true, true, true], [false, false, false], 2, [false, true, true]]);
    },
  },
  "limb-for-good": {
    says: "yes", shows: "The small arm sold at Plate by the Pound: two fights in a row start with a limb and a card short, and a moult in each gives the limb back for that fight.",
    run: () => {
      let s = chose("scales", 1);
      for (const id of ["a1_watchman", "a1_slater"]) {
        s = meets(s, id);
        const whole = end(moult(s));
        expect([her(s).lost, hand(s).length, her(whole).lost, hand(whole).length]).toEqual([1, tuning.draw - 1, 0, tuning.draw]);
        s = win(whole);
      }
    },
  },
  "next-fights": {
    says: "yes", shows: "A stag's shell bought for four fights: it stands in front of her in an ordinary fight, a hard one, the boss and the first fight of the next act, and in the one after that no more.",
    run: () => {
      const { choices } = EVENTS.find((x) => x.id === "weight")!, i = choices.findIndex((c) => c.gets.some((g) => "stands" in g)), gives = choices[i]!.gets.flatMap((g) => ("stands" in g ? [g] : []))[0]!;
      expect(gives.lasts).toBe(FOR_FIGHTS);
      const had: (number | null)[] = [], stood = (s: GameState): GameState => { had.push(her(s).stand?.hp ?? null); return win(s); };
      let s = stood(meets(chose("weight", i), "a1_watchman"));
      s = onward(stood(meets(s, "a1_slater")));
      s = onward(stood(to(s, "last")));
      expect(s.run.act).toBe(2);
      s = stood(does(s, (l) => l.key.startsWith("travel:")));
      stood(meets(s, "a2_men"));
      expect(had).toEqual([gives.stands, gives.stands, gives.stands, gives.stands, null]);
    },
  },
  "one-card-a-shop": {
    says: "no", shows: "One card taken out at a shop, with pearls for more: no other can be. The next shop takes one again for 5 pearls more, and the one after that for 10 more.",
    run: () => {
      const shops = (x: GameState): readonly Stop[] => stops(x, "shop").filter((stop) => before(x, stop) !== undefined);
      let s = first((n) => run("hard", n), (x) => shops(x).length >= 3);
      const prices: number[] = [], three = shops(s).slice(0, 3);
      for (const stop of three) {
        s = into(s, stop);
        if (s.screen.screen !== "fence") throw new Error("no shop");
        prices.push(s.screen.stock.removalPrice);
        const less = does(s, ({ action: a }) => a.t === "removeCard");
        expect([takesOut(s).length > 1, less.run.gold > 100, takesOut(less)]).toEqual([true, true, []]);
        s = does(less, (l) => l.key === "leaveFence");
      }
      expect(prices).toEqual([0, 1, 2].map((n) => eco.removal.base + n * eco.removal.step));
    },
  },
  "undo-shop": {
    says: "yes", shows: "A card and a relic bought and the shop left: on Hard and on Regular all of it is taken back, the pearls with it. Once she has set out, nothing on Hard, and all of it on Regular.",
    run: async () => {
      for (const on of ["hard", "regular"] as const) {
        const s = await onPage(to(run(on), "shop")), had = s.obs().run.gold;
        expect(depths(s, "buyCard", "buyRelic", "leaveFence")).toEqual([1, 2, 3]);
        expect([s.obs().run.gold < had, back(s), s.obs().run.gold]).toEqual([true, 3, had]);
        expect(depths(s, "buyCard", "leaveFence", "travel:")).toEqual([1, 2, on === "hard" ? 0 : 3]);
      }
    },
  },
};
