// The hunts' foes: a hunter for each fight and the kinds of kin, as data the fall reads (`mech.fall`, types.ts
// `FallFoe`) and as core's actions. The rules: docs/yard/pelagic/anew/rules.md 2, 5 and 9.
//
// The numbers here are Hard's. On Regular a hunter has 0.85 of the health and each of its strikes is 1 less (`EASIER`), or
// what its own `easier` says; a kin is a creature, and its body is the same on both. The plain hunts of Act 2 are set to
// cost there a third of what they do on Hard (2026-12-25: they cost a newcomer 2 health of 80, and he won 13 of 20 runs).
// A boss and the plain hunts of Act 3 are harder than that: on Hard they have more than their rows say (`onHard`), and on
// Regular those after Act 1 are as their rows say, with one turn left out (`onRegular`).
//
// A hunter's turn is its place in `turns`: turn 1 it circles, from turn 2 it hunts, and the turn after the last of them it
// frenzies, `frenzy` round and round, every strike `grows` more each turn. So the turn its frenzy begins is written once,
// by how many turns stand before it. Nothing skips a turn of a hunter's.
//
// A hunter may have a rule of its own (`own`): one thing that is true in its hunt and in no other, said whole in one
// sentence of twelve words or fewer, which stands on its plate. Here it is data and its sentence; what a word of it does is
// mechanics/fall/own.ts's.
//
// The hunts are to hurt: most turns bring one strike more than she has guards for, and the game is losing as little as she
// can. What a fight should cost of her 80 health on Hard, to the bold player with the deck a run brings to it
// (players/run-decks.json; players/measure.ts says what it does cost): Act 1 7 to 11, a hard fight 14 to 17, the boss 16 to
// 20; Act 2 8 to 12, 18 to 25, 26 to 32; Act 3 12 to 18, 25 to 30, 35 to 42. In each act a few hunters' heavy strikes have
// no Through, so that a small body given up stops the whole of a big blow.

import type { ActionDef, EnemyDef, Json, Op } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import { OWN_TURNS } from "../mechanics/fall/foes.ts";
import { DOWN_THERE, GOES_UP, IN_DARK, STILL, strikesLeft } from "../mechanics/fall/own.ts";
import { numberWord } from "../mechanics/fall/words.ts";
import type { Family, FallFoe, HitFlag, OwnRule } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { FIGHTS, KIN, hunterOf } from "./keys.ts";

export type Kin = (typeof KIN)[number];
export type FightKey = (typeof FIGHTS)[number]["key"];
export type ActNumber = 1 | 2 | 3;

/** A foe's id in the content tables, from its key. */
export const foeId = (key: string) => enemyId(idOf(key));
/** A kind of kin as it stands in an act: each act has its own body for it. */
export const kinKey = (kin: Kin, act: ActNumber): string => `${kin}-${act}`;

// ---- what a foe does in a turn ----------------------------------------------------------------------------------------

type Strike = { readonly does: "strike"; readonly n: number; readonly flags: readonly HitFlag[] };
type Move = Strike | { readonly does: "eat" | "grow" | "rake" | "stir"; readonly n: number } | { readonly does: "tail" | "swallow" | "air"; readonly n: 0 } | Quiet;
/** A turn in which the hunter does nothing to her, by the plain word for what it does instead ("Dive"). */
type Quiet = { readonly does: "rest"; readonly n: 0; readonly called: string };
type Word = Exclude<HitFlag, "light" | "heavy">;
export type Turn = readonly [Move, ...Move[]];

/** A light strike goes Through; a heavy one stops at a guard unless it says so, or the hunter frenzies (`frenzied`). */
const light = (n: number, ...words: Word[]): Strike => ({ does: "strike", n, flags: ["light", "through", ...words] });
const heavy = (n: number, ...words: Word[]): Strike => ({ does: "strike", n, flags: ["heavy", ...words] });
/** Once a hunter frenzies, no guard stops a strike of its whole: every one goes Through. A body that comes back each turn could else take the heavy one away for good. */
const frenzied = (turn: Turn): Turn => turn.map((m) => (m.does === "strike" && !m.flags.includes("through") ? { ...m, flags: [...m.flags, "through"] } : m)) as unknown as Turn;
const eat = (n: number): Move => ({ does: "eat", n });
const grow = (n: number): Move => ({ does: "grow", n });
const rake = (n: number): Move => ({ does: "rake", n });
/** It stuns each follower that struck this turn, which stays tired through her next. */
const tail: Move = { does: "tail", n: 0 };
/** It noses so much food up out of the mud, once it has struck. */
const stir = (n: number): Move => ({ does: "stir", n });
/** A strike out of one of the Dragonfish's lamps. */
const lamp = (n: number): Strike => light(n, "lamp");
/** A strike the Cold Squid makes for one it ate. */
const eaten = (n: number): Strike => light(n, "eaten");
/** Broadbill's strike with his sword. */
const sword = (n: number): Strike => heavy(n, "through", "sword");
/** It swallows her biggest follower whole. */
const swallow: Move = { does: "swallow", n: 0 };
const rest = (called: string): Move => ({ does: "rest", n: 0, called });
/** After its strikes it goes up to breathe, and the hunt is won: the last turn of one that is out of breath. */
const air: Move = { does: "air", n: 0 };
const rested = (called: string): Turn => [rest(called)];

// ---- the kin ------------------------------------------------------------------------------------------------------------

/** `wave`: it strikes, and then Grows. `brood`: it makes the strikes of the hunter's other bodies harder. */
type KinMove = "strike" | "wait" | { readonly brood: number } | { readonly eat: number } | { readonly grow: number } | { readonly wave: number };
type KinSpec = {
  readonly name: string;
  readonly family: Family;
  /** Power and toughness in Acts 1, 2 and 3. */
  readonly bodies: readonly [Body, Body, Body];
  /** What it does, round and round, from the first turn it may. It strikes for its power. */
  readonly moves: readonly [KinMove, ...KinMove[]];
  /** Another round for one act's body of it. */
  readonly movesIn?: Partial<Readonly<Record<ActNumber, readonly [KinMove, ...KinMove[]]>>>;
  readonly threads?: number;
  readonly shell?: number;
  /** It has no eyes: nothing Dazzles it. */
  readonly blind?: true;
  /** It is one of the hunter's own bodies (mechanics/fall/parts.ts): what it has is counted in the hunter's health too. */
  readonly part?: true;
  readonly how?: ActionDef["how"];
};
type Body = readonly [power: number, toughness: number];

export const KIN_SPECS: Readonly<Record<Kin, KinSpec>> = {
  // Those of Act 2 bite first and eat after: one left alone is a nuisance that grows.
  "kin-squid": { name: "Squid", family: "flashes", bodies: [[2, 2], [2, 3], [3, 3]], moves: ["strike", "wait", { eat: 2 }], movesIn: { 2: ["strike", { eat: 2 }] }, how: "reach" },
  // What it hits, or what hits it, is Stung 2.
  "kin-thread": { name: "Thread", family: "threads", bodies: [[1, 3], [2, 3], [3, 4]], moves: ["wait", "strike"], threads: FALL_TUNING.threads, how: "reach" },
  "kin-light": { name: "Little Light", family: "lure", bodies: [[1, 2], [2, 3], [3, 3]], moves: ["strike", "wait"] },
  // It strikes every turn, so it never blocks.
  "kin-drawn": { name: "Lightfish", family: "lure", bodies: [[1, 1], [2, 2], [3, 2]], moves: ["strike", "strike"] },
  "kin-hagfish": { name: "Hagfish", family: "slime", bodies: [[2, 2], [2, 3], [3, 4]], moves: ["strike", { eat: 1 }] },
  // Each hit on it is 1 smaller.
  "kin-isopod": { name: "Isopod", family: "legs", bodies: [[1, 4], [2, 5], [2, 6]], moves: ["wait", "strike"], shell: 1 },
  // It strikes every turn, so it never blocks.
  "kin-gannet": { name: "Gannet", family: "teeth", bodies: [[3, 1], [3, 2], [4, 2]], moves: ["strike", "strike"] },
  // It strikes every turn, so it never blocks, and the smallest guard is worth one of them. What it bites off is gone until the bitten one leaves the floor.
  "kin-cookie": { name: "Cookiecutter", family: "teeth", bodies: [[1, 1], [2, 4], [3, 2]], moves: ["strike", "strike"] },
  // Carmine's own. It strikes every turn, so it never blocks.
  "kin-pack": { name: "Pale Squid", family: "flashes", bodies: [[2, 2], [2, 3], [2, 3]], moves: ["strike", "strike"], how: "reach" },
  // Its pack's: whom it bites is the hunter's rule. It strikes every turn, so it never blocks.
  "kin-silky": { name: "Silky", family: "teeth", bodies: [[2, 2], [2, 3], [3, 3]], moves: ["strike", "strike"] },
  // One of hers that the Pram Bug sank. It blocks in her next turn before it strikes in the hunt's.
  "kin-barrel": { name: "Pram", family: "slime", bodies: [[2, 2], [3, 3], [4, 4]], moves: ["strike", "wait"] },
  // It strikes every turn, so it never blocks, and left alone it is soon the worst of them. Whoever guards against it may bite it first.
  "kin-waver": { name: "Waver", family: "legs", bodies: [[1, 3], [2, 3], [2, 5]], moves: [{ wave: 1 }, { wave: 1 }] },
  // It never strikes, so it can block every turn, and no light puts it off.
  "kin-sponge": { name: "Sponge", family: "legs", bodies: [[0, 5], [0, 7], [0, 9]], moves: ["wait", "wait"], blind: true },
  // Three of the four that are the Man o' War; the fourth, its sail, is the hunter. Each strikes every turn, but for the brood, which makes the others worse.
  "kin-mouth": { name: "Mouth", family: "threads", bodies: [[10, 14], [10, 14], [10, 14]], moves: ["strike", "strike"], part: true },
  "kin-tentacle": { name: "Tentacle", family: "threads", bodies: [[5, 12], [5, 12], [5, 12]], moves: ["strike", "strike"], threads: FALL_TUNING.threads, part: true, how: "reach" },
  // The back half of the Fire Body, once it is broken: it has the health that was left as it broke.
  "kin-half": { name: "Back Half", family: "lure", bodies: [[14, 1], [14, 1], [14, 1]], moves: ["strike", "strike"], part: true, how: "reach" },
  "kin-brood": { name: "Brood", family: "threads", bodies: [[0, 12], [0, 12], [0, 12]], moves: [{ brood: 1 }, { brood: 1 }], part: true },
};

// ---- the hunters ----------------------------------------------------------------------------------------------------------

type HunterSpec = {
  readonly name: string;
  /** The name is of several: the text says that they hit, and are hit. */
  readonly several?: true;
  readonly health: number;
  /** Its strikes' numbers show only while the floor glows. */
  readonly dark?: true;
  /** Its own rule. One that is `fewer` writes each strike of a turn once here: how often it is made is the rule's. */
  readonly own?: OwnRule;
  readonly turns: readonly [Turn, ...Turn[]];
  /** Of one that `sleeps`: what it does from the turn it wakes, round and round until its frenzy. Its `turns` are its sleep. */
  readonly awake?: readonly [Turn, ...Turn[]];
  /** What it does round and round once it frenzies; every strike of it goes Through, said or not. */
  readonly frenzy: readonly [Turn, ...Turn[]];
  /** How much stronger each strike is with each frenzied turn: 1 where nothing is said. */
  readonly grows?: number;
  /** The body it rises in when it falls: its health, and what each kin still standing adds as it eats them. */
  readonly second?: { readonly health: number; readonly each: number };
  /**
   * Of a boss: its turns once its own rule has turned the hunt, from the turn after on, round and round, each stronger than
   * the one before. `frenzy`: it frenzies in them, whatever turn it is. `answers`: of one whose light goes out, what it does
   * beside the turn that happens in, every strike of it Through.
   */
  readonly turned?: { readonly turns: readonly [Turn, ...Turn[]]; readonly frenzy: boolean; readonly answers?: Turn };
  readonly how?: ActionDef["how"];
  /** What Regular takes off this one, where it is not what it takes off all the others (`easierOf`). */
  readonly easier?: Easier;
};

/** The Phantom Jelly's four arms, in the order they come down. */
const RIBBONS: Turn = [light(10), light(9, "beckon"), heavy(7), heavy(9, "gape")];
/** Squeezes with all her arms: no guard stops it. */
const squeeze = (n: number): Strike => ({ does: "strike", n, flags: ["heavy", "through", "squeeze"] });

/**
 * A hunt of Act 1 goes round its last two turns once more before it frenzies. One who knows the game ends it by turn 6 and
 * never sees them; more than half of the health a beginner paid here went on turn 9 and later, to a frenzy from turn 8 on
 * (forty runs on Hard, 2026-12-25).
 */
const again = (turns: readonly [Turn, ...Turn[]]): readonly [Turn, ...Turn[]] => [...turns, ...turns.slice(-2)];

/** Each fight's hunter. Above each, what it asks of her deck. */
export const HUNTER_SPECS: Readonly<Record<FightKey, HunterSpec>> = {
  // ---- Act 1, the Blue. Turn 2 is soft, for one who has never played; the bite is from turn 3 on, one strike more than a new
  // floor has guards for, and the frenzy waits until turn 10, a hard hunt's until 11. A new player guards more than it strikes
  // and dies of frenzied turns; one who knows ends the hunt before them, and pays on the turns with three strikes.
  // Bodies to stop many small strikes.
  "a1-first-stragglers": { name: "Pack Squid", health: 20, how: "reach",
    turns: again([[grow(1)], [light(2), light(2)], [heavy(7), light(4)], [light(5), light(4), light(3)], [heavy(8), light(4), light(3)], [light(5), light(4), light(3)], [heavy(8), light(4)]]),
    frenzy: [[light(6), heavy(9)]] },
  // One strong striker: many small ones are stung.
  "a1-first-threads": { name: "Jelly", health: 20, how: "reach",
    turns: again([[grow(1)], [light(2), light(2)], [heavy(7), light(3)], [light(4, "sting"), light(3), light(3)], [heavy(8), light(3), light(3)], [light(4, "sting"), light(3), light(3)], [heavy(8), light(3)]]),
    frenzy: [[light(5), heavy(9)]] },
  // Who is to go down its throat, and who is to strike it out again: one big bite a turn, which any body stops.
  "a1-first-fangs": { name: "Lancetfish", health: 24,
    own: { word: "keeps", each: 6, most: 3, says: "It swallows whole what it sinks, and every 6 damage frees one." },
    turns: again([[grow(1)], [light(5)], [heavy(8), light(4)], [light(7), light(5), light(3)], [heavy(10), light(5), light(3)], [light(8), light(5)], [heavy(10), light(5)]]),
    frenzy: [[light(9), heavy(12)]] },
  // Strike before you guard: what she takes off it is a strike that never comes. (Nothing grows on turn 1.)
  "a1-barracudinas": { name: "Barracudinas", several: true, health: 24,
    own: { word: "fewer", each: 4, says: "They strike once for every 4 health left, or part of 4." },
    turns: again([[rest("Circle")], [light(1)], [light(2)], [light(3)], [light(3)], [light(4)], [light(4)]]),
    frenzy: [[light(4)]] },
  // Whose the food is: fed, it is gone sooner and strikes harder, so it never strikes three times. A beginner is in here for
  // eight turns, so its own strikes hardly grow: what it has eaten does that. It needs a floor that can spare food (content/map.ts).
  "a1-tiger": { name: "Tiger Shark", health: 34,
    own: { word: "leaves", at: 7, says: "When it has eaten 7 food, it swims away and you win." },
    turns: again([[grow(1)], [eat(2), light(3)], [eat(2), heavy(7), light(3)], [eat(2), light(5), light(3)], [eat(2), heavy(7), light(3)], [eat(2), light(6), light(4)], [eat(2), heavy(8), light(4)]]),
    frenzy: [[eat(2), light(6), heavy(8)]] },
  // Guards with a bite: a bird a turn, and each dies of whatever it meets. One not met is there again the turn after, beside the next.
  "a1-gannets": { name: "Gannets", several: true, health: 22,
    own: { word: "told", says: "A gannet dives in every turn." },
    turns: again([[grow(1)], [light(1)], [light(4), light(3)], [light(5), light(4)], [light(5), light(4), light(3)], [light(6), light(4), light(3)], [light(6), light(5)]]),
    frenzy: [[light(7), heavy(9)]] },
  // Everyone out one turn, everyone home the next. (Nothing grows on turn 1.)
  "a1-mackerel": { name: "Snake Mackerel", health: 30,
    own: { word: "told", says: "Every other turn it dives: it can't strike you, you can strike it." },
    turns: again([[rest("Dive")], [light(4), light(3)], [rest("Dive")], [heavy(14), light(6), light(5), light(5)], [rest("Dive")], [heavy(16), light(7), light(6), light(5)], [rest("Dive")]]),
    frenzy: [[heavy(16), light(7), light(6), light(6)], [rest("Dive")]] },
  // A way past guards that sting.
  "a1-long": { name: "The Long One", health: 30, how: "reach",
    turns: again([[grow(1)], [light(2, "sting"), light(1)], [heavy(9), light(3), light(2)], [light(6, "sting"), light(4), light(3)], [heavy(11), light(4), light(3), light(2)], [light(7, "sting"), light(5), light(4)], [heavy(12), light(5), light(3)], [light(8, "sting"), light(5), light(4)]]),
    frenzy: [[light(7, "sting"), heavy(11), light(4)]] },
  // Eat the food before it does.
  "a1-shark": { name: "Blue Shark", health: 32,
    own: { word: "told", says: "If food lies on the sand as turn 4 starts, it eats up to 2 and strikes harder for each." },
    turns: again([[grow(1)], [light(3), light(1)], [heavy(10), light(4), light(2)], [eat(2), light(5), light(4), light(3)], [heavy(12), light(5), light(3), light(2)], [light(8), light(5), light(4)], [heavy(13), light(5), light(4)], [light(9), light(6), light(4)]]),
    frenzy: [[light(8), heavy(12), light(4)]] },
  // An answer to a full pack.
  "a1-biggest": { name: "Carmine's Biggest", health: 30, how: "reach",
    turns: again([[grow(1)], [light(2), light(1)], [heavy(10), light(4), light(3)], [light(6), light(5), light(4)], [heavy(12), light(5), light(4)], [light(7), heavy(8), light(5)], [heavy(13), light(5), light(4)], [light(8), heavy(9), light(5)]]),
    frenzy: [[light(9), heavy(13), light(5)]] },
  // Who strikes under its tail strikes nothing and guards nothing in the turn of its worst bite: everyone home while it is up, everyone out while it is not.
  "a1-thresher": { name: "Thresher", health: 30,
    own: { word: "told", says: "When its tail is up, your strikers stay tired next turn." },
    turns: again([[grow(1)], [heavy(5)], [tail, light(8), light(4)], [heavy(12), light(6), light(4)], [tail, light(9), light(5), light(3)], [heavy(14), light(6), light(5)], [tail, light(10), light(6), light(4)], [heavy(14), light(7), light(4)]]),
    frenzy: [[tail, light(9), heavy(12), light(4)]] },
  // A few bodies worth most, fed: one too many sinks the smallest.
  "a1-humpback": { name: "Humpback", health: 26,
    own: { word: "ring", least: 3, says: "Each turn its ring takes one of your places, down to three." },
    turns: again([[grow(1)], [heavy(4)], [heavy(9), light(5)], [heavy(9), heavy(8), light(3)], [heavy(10), heavy(8), light(4)], [heavy(10), heavy(7), light(4)], [heavy(10), light(6), light(4)], [heavy(11), light(6)]]),
    frenzy: [[heavy(11), light(7), light(6)]] },
  // Which guard is to live through his sword, and on which turn: it is 3 heavier each turn, and so is what the guard gets, so
  // the turn after pays as well as this one. Then small guards for his slashes one turn, and a thick one for his ram the next.
  "boss-1": { name: "Broadbill", health: 70,
    own: { word: "sword", says: "A guard that lives through his sword strikes with it from then on, and he frenzies." },
    turns: [[grow(1)], [light(5), light(4)], [sword(10), light(5)], [sword(13), light(6), light(3)], [sword(16), light(6), light(4)], [sword(19), light(7), light(4)]],
    frenzy: [[sword(21), light(7), light(4)]],
    turned: { turns: [[light(7), light(6), light(6)], [heavy(10), light(6), light(5)]], frenzy: true } },
  // Who bleeds this turn, she or he: a strike of hers sets his pack on him, and a strike of his that gets past her guards sets it
  // on her. So she strikes with what she can and keeps every drop, or holds still a turn and they bite nobody. He strikes
  // three times, from turn 2 on: with two strikes the two ghosts of one ink stopped all he had, nobody ever bled of him, and
  // his pack bit only him (4.3 health a hunt before 19 decks, 2026-12-24). So one is let through, or a guard more stands in its way. Once he cannot
  // stop bleeding the pack has him every turn, and her only if she bled: a clean turn is worth all of them, and so is a pack left alive.
  "boss-1b": { name: "Gloves", health: 58,
    own: { word: "blood", at: 32, kin: kinKey("kin-silky", 1), more: 2, says: "His pack bites whoever bled this turn, even him." },
    turns: [[grow(1)], [light(4), light(4), light(3)], [heavy(9), light(5), light(3)], [light(6), light(4), light(3)], [heavy(12, "through"), light(4), light(3)], [light(8), light(5), light(3)], [heavy(14, "through"), light(5), light(3)]],
    frenzy: [[heavy(13), light(7), light(4)]],
    turned: { turns: [[heavy(12, "through"), light(5), light(4)]], frenzy: true } },
  // What to leave in her hand: he takes the dearest card she has not played, so she plays the dear one now, or keeps one dearer
  // than the one she cannot do without, or inks what he would have. All he took comes back at half his health and costs
  // nothing, so that is best done early in a turn of hers, with a trick or a Vent, and not as it ends. He stands alone, and
  // his strikes are light ones in number: small guards stop them, and small guards are what a hand he robs still has.
  "boss-1c": { name: "Bull Sea Lion", health: 68,
    own: { word: "steals", at: 34, says: "Each turn he takes the most expensive card left in your hand." },
    turns: [[grow(1)], [light(6), light(4)], [heavy(11), light(6)], [light(8), light(6), light(4)], [heavy(14), light(7), light(4)], [light(9), light(7), light(6)], [heavy(16), light(8), light(5)]],
    frenzy: [[heavy(17), light(9), light(6)]],
    turned: { turns: [[light(9), light(8), light(7)], [heavy(14), light(8), light(7)]], frenzy: true } },
  // In which order: the sail's strikes are many and go through her guards, the mouth's is the hardest, the tentacle stings whatever touches it, and the brood
  // makes all of them harder every turn. The health is all four together, 22 of it the sail's own. It has no turn that turns
  // the fight, for each that falls does.
  "boss-1d": { name: "Man o' War", health: 60,
    own: { word: "parts", each: 2, says: "When one of the four falls, the others strike 2 harder." },
    turns: [rested("Drift"), [light(8), light(6)], [light(8), light(6)], [light(7), light(6)], [light(7), light(6)], [light(7), light(6), light(4)], [light(7), light(6), light(4)]],
    frenzy: [[light(8), light(7), light(5)]] },
  // ---- Act 2, the Sparks
  // What to ink with, and when: each cloud is a strike in the turn after, so the last ink before the end is free and every other one is owed.
  "a2-first-lamp": { name: "Dragonfish", health: 58,
    own: { word: "lamps", each: 3, most: 8, says: "Each cloud you ink lights a lamp that strikes you next turn." },
    turns: [[grow(1)], [heavy(9, "beckon"), light(5)], [light(7), heavy(6)], [heavy(11), light(5), light(3)], [light(8), light(5), light(3)]],
    frenzy: [[light(7), light(3), heavy(10, "beckon")]] },
  // How many to send: two are cut by 2 and six by 6, and what lives through it is told before END TURN.
  "a2-first-teeth": { name: "Daggertooth", health: 58,
    own: { word: "cuts", says: "If 2 strike it, each takes 2. If 3 do, each takes 3." },
    turns: [[grow(1)], [heavy(14, "gape"), light(6), light(4)], [light(9), light(7), light(4)], [heavy(15, "gape"), light(8), light(4)], [light(10), light(7), light(5)]],
    frenzy: [[light(10), light(7), heavy(14, "gape")]] },
  // Whom to let live: a living one strikes for 2 now and then and any light stops it, and a dead one is a strike of the hunter's every turn, for good.
  "a2-first-cold": { name: "Cold Squid", health: 49, how: "reach",
    own: { word: "cannibal", each: 4, most: 8, says: "It eats its own dead, and strikes once more for each." },
    turns: [[grow(1)], [light(7), light(4)], [heavy(10), light(6), light(4)], [light(8), light(6), light(4)], [heavy(11), light(7), light(5)]],
    frenzy: [[light(8), light(6), heavy(11)]] },
  // When to wake it: her floor grows while it sleeps, and so does the seal. (Its strikes grow not at all on turn 1.)
  "a2-seal": { name: "Hooded Seal", health: 54,
    own: { word: "sleeps", from: 3, until: 5, turns: 4, fat: 15, harder: 2, says: "Each turn it sleeps, it gains 15 health and strikes 2 harder." },
    turns: [rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep")],
    awake: [[heavy(13), light(6), light(5)], [light(9), light(6), light(5)], [heavy(14), light(8), light(5)], [light(10), light(7), light(6)]],
    frenzy: [[light(10), heavy(13), light(5)]], easier: { health: 85, strike: 2 } },
  // Many hits, of any size: eleven of 4 end it.
  "a2-oarfish": { name: "Oarfish", health: 44,
    own: { word: "cap", most: 4, says: "Each hit on it takes 4 health at most." },
    turns: [[grow(1)], [light(9), light(5)], [heavy(12), light(7), light(4)], [light(9), light(8), light(4)], [heavy(13), light(8), light(5)], [light(10), light(9), light(5)]],
    frenzy: [[light(10), heavy(13), light(4)]] },
  // Whom to stand in front of: they leave her alone and go for the best thing she has, every turn, until something small is in their way.
  "a2-cookies": { name: "Cookiecutters", several: true, health: 52,
    own: { word: "bites", says: "The small ones bite your biggest, and it stays that much smaller until it leaves your floor." },
    turns: [[grow(1)], [light(7), light(5)], [heavy(11), light(6), light(4)], [light(8), light(6), light(5)], [heavy(12), light(6), light(5)]],
    frenzy: [[light(9), heavy(11), light(4)]] },
  // Whether to pay now or later: it strikes hardest first, and again on turn 5, so the turns between are hers to strike in. (Nothing grows on turn 1.)
  "a2-blackfish": { name: "Blackfish", health: 62,
    own: { word: "tires", says: "It strikes weaker each turn, and on turn 5 at full strength again." },
    turns: [[rest("Circle")], [light(16), light(8)], [light(12), light(7), light(3)], [light(7), light(4)], [light(18), light(10), light(4)], [light(14), light(7), light(3)], [light(8), light(5)]],
    frenzy: [[light(18), light(10), light(4)]] },
  // How many she can afford to have there: each body more makes every one of its strikes stronger, on whoever guards and on her.
  "a2-fangtooth": { name: "Fangtooth", health: 72,
    own: { word: "crowds", says: "Its strikes are 1 stronger for each of your followers." },
    turns: [[grow(1)], [light(5), light(4)], [heavy(8), light(3)], [light(5), light(4), light(2)], [heavy(9), light(4)], [light(6), light(5), light(2)]],
    frenzy: [[light(6), heavy(8)]] },
  // Its lights first: while two of them shine nobody finds it, so somebody who bites has to stand before them every turn.
  "a2-red": { name: "Stoplight Loosejaw", health: 75,
    own: { word: "lights", from: 2, says: "While two Lightfish shine, nothing you do can find it." },
    turns: [[grow(1)], [light(8), light(6), light(4)], [light(11), light(7), light(4)], [heavy(15), light(8), light(5)], [light(11), light(9), light(5)], [heavy(15), light(9), light(6)]],
    frenzy: [[light(11), heavy(15), light(5)]] },
  // Just enough of a strike and no more: who is over guards its many arms.
  "a2-giant": { name: "The Long Arms", several: true, health: 70, how: "reach",
    own: { word: "jets", most: 20, says: "It takes 20 damage a turn at most, then jets away." },
    turns: [[grow(1)], [light(6), light(5), light(3)], [heavy(12), light(5), light(4)], [light(7), light(6), light(4), light(2)], [heavy(13), light(6), light(5), light(2)], [light(8), light(6), light(5), light(3)]],
    frenzy: [[heavy(11), light(6), light(5), light(4)]] },
  // Who is to be the biggest when it comes: it takes one and guards with it are gone, and three big ones send it away.
  "a2-swallower": { name: "Swallower", health: 76,
    own: { word: "holds", at: 15, says: "It swallows your biggest, and once it holds 15 toughness, you win." },
    turns: [[grow(1)], [light(11), light(8), light(4)], [swallow, heavy(17), light(8), light(4)], [light(12), light(9), light(6)], [swallow, heavy(17), light(9), light(5)], [light(14), heavy(15), light(5)]],
    frenzy: [[swallow, light(14), heavy(15), light(5)]], easier: { health: 85, strike: 4 } },
  // Who is her smallest as the turn ends: whoever that is stands opposite, and a third comes only when one of two is gone.
  "a2-phronima": { name: "Pram Bug", health: 74,
    own: { word: "barrels", kin: kinKey("kin-barrel", 2), most: 2, says: "Each turn it takes your smallest to fight for it, until it has two." },
    turns: [[grow(1)], [light(6), light(5), light(2)], [light(10), light(5), light(3)], [light(8), light(6), light(4)], [light(11), light(6), light(4)], [light(9), light(7), light(4)]],
    frenzy: [[light(10), heavy(10), light(3)]] },
  // Whom to spare for her, and when to strike with all at once: a floor that strikes early guards nothing until her light is
  // out. Then she is at her worst, and all of them are back. Most of her health lies behind her light: with half of it there,
  // her second half was over in a turn.
  "boss-2": { name: "Auntie Glim", health: 136,
    own: { word: "mouth", at: 104, answers: 3, holds: "goatfish", says: "Whoever strikes her stays in her mouth till her light goes out." },
    turns: [[grow(1)], [light(8), light(5)], [heavy(14, "gape"), light(6), light(4)], [light(9), heavy(11, "beckon"), light(5)], [heavy(15, "gape"), light(7), light(5)], [light(10), light(7), light(5)], [heavy(16, "gape"), light(7), light(5)]],
    frenzy: [[light(9), heavy(13, "gape"), light(6)]],
    turned: { turns: [[light(11), heavy(13), light(7)], [heavy(16), light(9), light(7)], [light(11), heavy(15), light(8)]], frenzy: true, answers: [light(9), heavy(10), light(6)] } },
  // What she lets in, and what she keeps out: an arm round Maren is +1 for everybody. Many small bodies, and a time for the fifth arm.
  // From then on she squeezes beside her strikes, and a squeeze is an arm more: a sixth, a seventh and an eighth are hers unasked.
  // Three of her turns before that squeeze too: without, a deck that stopped her first small strikes stopped all of them, and
  // never had an arm of hers on it (2026-12-24). Bigger strikes did not mend that.
  "boss-2b": { name: "Mother Holdfast", health: 160, how: "reach",
    own: { word: "clasp", at: 5, most: 8, holds: "goatfish", says: "Each strike that reaches you holds on, and everyone strikes 1 harder." },
    turns: [[grow(1)], [light(5), light(4)], [squeeze(8), light(5), light(3)], [heavy(13), light(5), light(3)], [squeeze(6), light(6), light(5)], [heavy(15), light(6), light(5)], [squeeze(9), light(7), light(6)]],
    frenzy: [[light(10), heavy(16), light(8)]],
    turned: { turns: [[squeeze(4), light(5), light(4)], [squeeze(5), light(6), light(5)], [squeeze(7), light(7), light(6)], [squeeze(9), light(8), light(7)]], frenzy: true } },
  // What to spend her mana on: as much on one colour as on another and none goes dark, or all on one now and all on the other
  // next turn. Once both her lamps are open the first way is shut, and whoever spends on two colours has neither next turn.
  "boss-2c": { name: "The Flasher", health: 100, how: "reach",
    own: { word: "blinds", at: 52, says: "The colour whose cards cost you most gives you no mana next turn." },
    turns: [[grow(1)], [light(10), light(8), light(5)], [heavy(15), light(9), light(7)], [light(12), light(10), light(8)], [heavy(17), light(10), light(8)], [light(13), light(11), light(9)], [heavy(19), light(11), light(9)]],
    frenzy: [[light(14), heavy(18), light(10)]],
    turned: { turns: [[light(13), light(11), light(9)], [heavy(18), light(11), light(9)]], frenzy: true } },
  // When to strike: it is weak in no turn, and every one in which she waits it strikes harder; but what a turn of hers leaves
  // it with as it breaks is there twice, so 20 more in that turn are 40 less to do. A deck that takes off a little every turn
  // brings it just under the mark and has all of it before it again.
  "boss-2d": { name: "The Fire Body", health: 120, how: "reach",
    own: { word: "splits", at: 60, kin: kinKey("kin-half", 2), says: "At half its health it breaks in two. Each half has all that is left." },
    turns: [[grow(1)], [light(10), light(8), light(6)], [heavy(15), light(9), light(7)], [light(13), light(10), light(8)], [heavy(18), light(11), light(8)], [light(14), light(12), light(9)], [heavy(20), light(12), light(9)]],
    frenzy: [[light(14), heavy(18), light(10)]],
    turned: { turns: [[light(13), light(10)], [heavy(18), light(10)]], frenzy: true } },
  // ---- Act 3, the Bottom
  // Who strikes, who guards and who eats, turn about: whoever met it last turn is worth half of what a fresh one is until it
  // has eaten. Its guards are slimed too since 2026-12-23: a deck that held back until one great turn never felt the rule.
  "a3-first-slime": { name: "Hagfish Knot", health: 88,
    own: { word: "slimes", says: "Your strikers and guards come back slimed: half power until they eat." },
    turns: [[grow(1)], [light(11), light(7)], [eat(2), heavy(17), light(9), light(5)], [light(12), light(9), light(7)], [heavy(17, "through"), light(10), light(5)]],
    frenzy: [[light(11), heavy(15), light(8)]], grows: 2, easier: { health: 85, strike: 3 } },
  // No small strikes: all of them in one turn, and the next one all on guard or at the food. Vents and tricks go on.
  "a3-first-shells": { name: "Giant Isopod", health: 74,
    own: { word: "curls", says: "Strike it, and nothing hurts it in your next turn." },
    turns: [[grow(1)], [heavy(13, "through"), light(9)], [heavy(17), light(11), light(7)], [heavy(15, "through"), light(11), light(8)], [heavy(18), light(12), light(8)]],
    frenzy: [[heavy(18), light(12), light(8)]], grows: 2, easier: { health: 85, strike: 4 } },
  // Guards you can do without next turn: a thin one that sinks, where a thick one is what any other hunt wants there.
  "a3-first-frozen": { name: "Frozen Squid", health: 84, how: "reach",
    own: { word: "hooks", says: "Whoever guards against it stays tired in your next turn." },
    turns: [[grow(1)], [heavy(13), light(11), light(6)], [heavy(17), light(12), light(9)], [light(14), heavy(14), light(11)], [heavy(18), light(13), light(11)]],
    frenzy: [[light(15), heavy(17), light(11)]], grows: 2, easier: { health: 85, strike: 5 } },
  // Eat, to guard yourself: a heap of food is a danger for once.
  "a3-rattails": { name: "Rattails", several: true, health: 115,
    own: { word: "smells", says: "Their strikes are 1 stronger for each food on the sand." },
    turns: [[grow(1)], [light(7), light(5), stir(4)], [heavy(11), light(6), stir(3)], [light(9), light(6), stir(3)], [heavy(12), light(6), stir(3)]],
    // Two strikes and not three: each food is on every one of them.
    frenzy: [[light(9), heavy(12), stir(3)]], grows: 2, easier: { health: 85, strike: 2 } },
  // Guards that bite, each for what it is worth: your strikers stir up mud. Tricks, Vent and Sting find it.
  "a3-lizardfish": { name: "Deep-Sea Lizardfish", health: 70,
    own: { word: "buried", says: "Your strikers cannot find it, but each guard that its strike reaches hits it back." },
    turns: [[grow(1)], [light(17), light(12), light(7)], [heavy(23), light(16), light(10)], [light(20), light(15), light(11)], [heavy(24), light(18), light(12)]],
    frenzy: [[light(20), light(17), heavy(23)]], grows: 2, easier: { health: 85, strike: 6 } },
  // The kin first, by guards that bite, tricks and ink: with three of them there a small striker does nothing at all.
  "a3-wavers": { name: "Hairy Crab", health: 86,
    own: { word: "wards", each: 2, kin: kinKey("kin-waver", 3), says: "Each Waver that stands takes 2 off every hit on it." },
    turns: [[grow(1)], [light(13), light(8)], [heavy(15), light(10), light(5)], [light(11), light(9), light(6)], [heavy(14), light(10), light(7)]],
    frenzy: [[light(11), heavy(14), light(8)]], grows: 2, easier: { health: 85, strike: 4 } },
  // Two turns at a time: one to be rid of the sponge, whoever is sent at it, and the next for all she has.
  "a3-carrier": { name: "Carrier Crab", health: 86,
    own: { word: "carries", kin: kinKey("kin-sponge", 3), says: "It holds its Sponge out before your biggest striker, whoever that is." },
    turns: [[grow(1)], [heavy(15), light(11)], [light(14), light(11), light(8)], [heavy(18), light(12), light(8)], [light(14), heavy(15), light(10)]],
    frenzy: [[light(14), heavy(16), light(10)]], grows: 2, easier: { health: 85, strike: 4 } },
  // Let nobody sink: guards thick enough to live, or none, where a thin one is what any other hunt wants there.
  "a3-unfed": { name: "The One That Hasn't Eaten", health: 100,
    own: { word: "feeds", each: 8, says: "Each of yours it sinks gives it 8 health." },
    turns: [[grow(1)], [heavy(10, "gape"), light(8), light(7)], [heavy(13, "gape"), light(9), light(8)], [heavy(11, "gape"), heavy(10, "gape"), light(9)], [heavy(14, "gape"), light(10), light(8)], [heavy(12, "gape"), heavy(11, "gape"), light(9)]],
    frenzy: [[heavy(15, "gape"), light(10), light(8)]], grows: 2 },
  // A race: who grows as fast as it does, and who goes with whom, since a crowd with Shoal reaches as high as one great one.
  "a3-spider": { name: "Long Legs", health: 104, how: "reach",
    own: { word: "tall", at: 3, each: 1, says: "It stands taller each turn, and only strong strikes reach it." },
    turns: [[grow(1)], [light(9), light(7), light(5)], [heavy(14), light(8), light(6)], [light(10), light(9), light(7), light(5)], [heavy(15), light(10), light(8), light(4)], [light(11), light(10), light(8), light(6)]],
    frenzy: [[heavy(14), light(10), light(8), light(6)]], grows: 2 },
  // Strike with those worth an arm, and guard with the rest.
  "a3-brisinga": { name: "Brisinga", health: 116, how: "reach",
    own: { word: "arms", each: 6, most: 9, says: "It strikes once more for each of yours that strikes." },
    turns: [[grow(1)], [light(12), light(9)], [heavy(18), light(10), light(6)], [light(14), light(12), light(6)], [heavy(19), light(12), light(7)], [light(16), light(13), light(7)]],
    frenzy: [[light(16), light(13), light(7)], [heavy(19), light(12), light(7)]], grows: 2 },
  // How to stand seven turns, not how to win: few decks can take so much health off it in the time. It frenzies on its last
  // two, short of breath.
  "a3-goosebeak": { name: "Goosebeak", health: 240,
    own: { word: "breath", at: 7, says: "You win once it is out of breath. A guard that lives through the first strike of a turn costs it one." },
    turns: [[grow(1)], [light(18), light(16)], [heavy(24), light(19)], [light(19), light(16), light(14)], [heavy(25), light(18), light(15)]],
    // Out of breath it strikes with all it has: a strike more on each, and the last turn is the worst there is.
    frenzy: [[heavy(22), light(16), light(15), light(13)], [heavy(25), light(17), light(16), light(14)]], easier: { health: 85, strike: 5 } },
  // Which body for which arm: the first goes on past a thin one, the second takes her smallest by itself, any will do for
  // the third, and the last eats what it sinks. Three hang from the start: with two, a deck that inked every turn met two
  // strikes for the whole hunt.
  "a3-phantom": { name: "Phantom Jelly", health: 136, how: "reach",
    own: { word: "ribbons", of: 4, from: 3, says: "Each turn one more arm comes down, unless you ink." },
    turns: [[grow(1)], RIBBONS, RIBBONS, RIBBONS, RIBBONS, RIBBONS],
    frenzy: [RIBBONS] },
  // A small body each turn that she can spare, and small ones of his left alive for him, until he falls. Then none of his, two
  // of hers a turn and more, and three guards: thick ones for his light strikes one turn, any at all for his heavy ones the next.
  "boss-3": { name: "Carmine", health: 100, how: "reach",
    own: { word: "smallest", risen: 2, jets: 45, says: "Each turn he eats the smallest creature and strikes with its power." },
    turns: [[grow(1)], [light(9), light(7)], [heavy(16), light(10), light(4)], [light(12), light(10), light(5)], [heavy(17), light(10), light(8)], [light(12), heavy(13), light(9)], [heavy(18), light(11), light(8)]],
    frenzy: [[light(13), heavy(15), light(9)]], second: { health: 115, each: 10 },
    turned: { turns: [[light(12), light(11), light(10)], [heavy(15), heavy(14), heavy(13)]], frenzy: false } },
  // Eight arms at the whale, and one of hers that eats empties two of them. A share of three was gone each turn before he
  // came to it, for a deck that wins a run has two that eat to spare on any turn; one of six in three turns of four.
  "boss-3b": { name: "Carmine", health: 420, how: "reach",
    own: { word: "whale", each: 8, per: 2, says: "Each turn he eats 8 of the whale, and every 2 make each strike of his 1 stronger for the rest of the fight. What your animals eat this turn comes off his 8." },
    turns: [[rest("Feed")], [light(12), light(11), light(5)], [heavy(20), light(12), light(10)], [light(16), light(14), light(11)], [heavy(22), light(15), light(12)], [light(17), light(16), light(13)], [heavy(24), light(16), light(14)]],
    frenzy: [[light(19), light(17), light(14)], [heavy(26), light(17), light(15)]],
    turned: { turns: [[light(19), light(17), light(14)], [heavy(26), light(17), light(15)]], frenzy: true } },
  // A thin deck comes to the end of its draw pile two turns sooner than a thick one, and misses each card of it more. Who
  // hits him hard loses none: so every turn she weighs the two cards that lie open against a guard more.
  "boss-3c": { name: "Carmine", health: 350, how: "reach",
    own: { word: "inks", cards: 2, each: 30, says: "Each turn his ink covers the next two cards of your draw pile, and they are gone for this fight. Each 30 damage he takes that turn clears one." },
    turns: [[rest("Darken")], [light(12), light(11), light(7)], [heavy(21), light(14), light(10)], [light(16), light(15), light(12)], [heavy(24), light(16), light(14)], [light(18), heavy(19), light(14)], [heavy(26), light(17), light(15)]],
    frenzy: [[light(20), light(18), light(15)], [heavy(28), light(19), light(17)]],
    turned: { turns: [[light(20), light(18), light(15)], [heavy(28), light(19), light(17)]], frenzy: true } },
};

// ---- as core holds them -----------------------------------------------------------------------------------------------

/** What Regular takes off Hard's numbers: a hunter's health in hundredths, and each of its strikes. */
export type Easier = { readonly health: number; readonly strike: number };
export const EASIER = { health: 85, strike: 1 } as const satisfies Easier;
/** As a fight begun before 28 December 2026, evening, goes on. */
const easierBefore = (key: FightKey): Easier => HUNTER_SPECS[key]?.easier ?? EASIER;
export const easierOf = (key: FightKey): Easier => (hasMoreOnRegular(key) ? MORE_ON_REGULAR : easierBefore(key));

/**
 * What a boss, and a plain hunt of Act 3, has on Hard on top of its row, a little of three things at once (the owner's agent, 28 December 2026: since the
 * whale's stop a first run on Hard was won 11 times of 19, and about one in five is meant; docs/yard/BRIEF.md 5.199: never
 * health alone). Its health and each strike of its own in hundredths of the row's; and the row's turn `without` is not there,
 * so that from then on it strikes each turn as the row has it a turn later, and its frenzy is a turn sooner too. Turn 2 is as
 * soft as ever: it is the turn that says what this hunt is. Mother Holdfast keeps her first squeeze,
 * and the Hagfish Knot its only meal.
 */
export const MORE_ON_HARD = { health: 110, strike: 110, without: 3 } as const;
/**
 * What the same have on Regular from Act 2's bosses on, in place of `EASIER`: the row's own numbers, and the row's turn
 * `MORE_ON_HARD.without` is not there either (the owner's agent, 28 December 2026: since the whale's stop a first run on
 * Regular was won 14 times of 17, and 40 to 50 of 100 is meant). Act 1 stays as easy as it was. Act 3's plain hunts have it
 * too, so that Carmine is no wall after a walk.
 */
export const MORE_ON_REGULAR = { health: 100, strike: 0 } as const satisfies Easier;
export const hasMoreOnRegular = (key: FightKey): boolean => hasMore(key) && !key.startsWith("boss-1");
const WITHOUT: Partial<Readonly<Record<FightKey, number>>> = { "boss-2b": 4, "a3-first-slime": 4 };
/** Its turns without the one of the row that is not there. */
const sooner = (key: FightKey): readonly [Turn, ...Turn[]] => HUNTER_SPECS[key]!.turns.filter((_, i) => i + 1 !== (WITHOUT[key] ?? MORE_ON_HARD.without)) as unknown as readonly [Turn, ...Turn[]];
const raised = (n: number, by: number): number => Math.round((n * by) / 100);
export const hasMore = (key: FightKey): boolean => FIGHTS.some((f) => f.key === key && (f.tier === "boss" || (f.act === 3 && f.tier === "normal")));
/** A fight's hunter as it is on Hard. Its rule's marks on its health stay as they are written (mechanics/fall/foes.ts `onHealth`). */
export function onHard(key: FightKey): HunterSpec {
  const h = HUNTER_SPECS[key]!;
  if (!hasMore(key)) return h;
  const { health, strike } = MORE_ON_HARD;
  const harder = (t: Turn): Turn => t.map((m) => (m.does === "strike" ? { ...m, n: raised(m.n, strike) } : m)) as unknown as Turn;
  const each = (ts: readonly [Turn, ...Turn[]]): readonly [Turn, ...Turn[]] => ts.map(harder) as unknown as readonly [Turn, ...Turn[]];
  const { turned } = h;
  return {
    ...h, health: raised(h.health, health),
    turns: each(sooner(key)),
    frenzy: each(h.frenzy),
    ...(turned === undefined ? {} : { turned: { ...turned, turns: each(turned.turns), ...(turned.answers === undefined ? {} : { answers: harder(turned.answers) }) } }),
  };
}
/** The same as it is on Regular, before `easierOf` takes anything off. */
export const onRegular = (key: FightKey): HunterSpec => (hasMoreOnRegular(key) ? { ...HUNTER_SPECS[key]!, turns: sooner(key) } : HUNTER_SPECS[key]!);

const opOf = (m: Move, less: number): Op =>
  m.does === "strike" ? { op: "attack", amount: Math.max(1, m.n - less), times: 1, flags: [...m.flags] } : { op: "mech", id: FALL, ev: m.does, n: m.n };

const NAME = { eat: "Eat", grow: "Grow", rake: "Rake", tail: "Tail", swallow: "Swallow", air: "Up for air", stir: "Stir" } as const;

function nameOf(turn: readonly Move[]): string {
  const strikes = turn.filter((m) => m.does === "strike").length;
  const others = turn.flatMap((m) => (m.does === "strike" ? [] : [m.does === "rest" ? m.called : NAME[m.does]]));
  const parts = [...others, ...(strikes === 0 ? [] : [strikes === 1 ? "Strike" : `${numberWord(strikes)} strikes`])].map((p) => p.toLowerCase()).join(" and ");
  return parts.charAt(0).toUpperCase() + parts.slice(1);
}

function actionOf(id: string, turn: readonly Move[], { strike }: Easier, how: ActionDef["how"] = "bite"): ActionDef {
  const strikes = turn.some((m) => m.does === "strike");
  return {
    id: actionId(id),
    name: nameOf(turn),
    effect: turn.map((m) => opOf(m, strike)),
    ...(strikes ? { hardEffect: turn.map((m) => opOf(m, 0)), how } : {}),
  };
}

/** What a hunter's strikes come to on a turn it hunts and strikes, on Hard: their mean, rounded. The search reads it as its power. */
export function strikePowerOf(turns: readonly Turn[]): number {
  const sums = turns.flatMap((t) => {
    const strikes = t.flatMap((m) => (m.does === "strike" ? [m.n] : []));
    return strikes.length === 0 ? [] : [strikes.reduce((a, b) => a + b, 0)];
  });
  return sums.length === 0 ? 0 : Math.round(sums.reduce((a, b) => a + b, 0) / sums.length);
}

const ROLE = { normal: "regular", elite: "elite", boss: "boss" } as const satisfies Readonly<Record<(typeof FIGHTS)[number]["tier"], EnemyDef["role"]>>;

/** A turn with each of its strikes made so many times over. */
const made = (t: Turn, times: number): Turn => t.flatMap((m): readonly Move[] => (m.does === "strike" ? Array.from({ length: times }, () => m) : [m])) as unknown as Turn;

/** Every turn a hunter may take, in every form its own rule may ask for: those before its frenzy, its frenzy, the forms, and those once its hunt has turned. */
function actionsOf(h: HunterSpec, easier: Easier) {
  const { own } = h;
  const raging = h.frenzy.map(frenzied);
  // One that strikes once for so much health it has: each turn as it is at full health, and a form of it for every number of strikes it may be left with.
  const most = own?.word === "fewer" ? strikesLeft(h.health, own.each) : 1;
  const opener = h.turns.map((t, i) => actionOf(`turn_${i + 1}`, made(t, most), easier, h.how));
  const frenzy = raging.map((t, i) => actionOf(`frenzy_${i + 1}`, made(t, most), easier, h.how));
  const written = [...h.turns.map((t, i) => [`turn_${i + 1}`, t] as const), ...raging.map((t, i) => [`frenzy_${i + 1}`, t] as const)];
  // One that strikes once more for each that struck, for each cloud she inked or for each it ate: a form of each turn for every number of them.
  const more = own?.word === "arms" || own?.word === "lamps" || own?.word === "cannibal" ? own : null;
  const armed = more === null ? [] : written.flatMap(([id, t]) => (t.some((m) => m.does === "strike") ? Array.from({ length: more.most }, (_, i) => actionOf(`${id}_x${i + 1}`, [...t, ...made([{ arms: light, lamps: lamp, cannibal: eaten }[more.word](more.each)], i + 1)] as unknown as Turn, easier, h.how)) : []));
  // One whose arms come down one a turn: each turn with fewer of them down. One that holds its breath: each turn as its last.
  const strikes = (t: Turn): number => t.filter((m) => m.does === "strike").length;
  const fewer = own?.word !== "ribbons" ? [] : written.flatMap(([id, t]) => Array.from({ length: Math.max(0, strikes(t) - own.from) }, (_, i) => actionOf(`${id}_x${own.from + i}`, t.slice(0, own.from + i) as unknown as Turn, easier, h.how)));
  const last = own?.word !== "breath" ? [] : written.flatMap(([id, t]) => (strikes(t) === 0 ? [] : [actionOf(`${id}_${GOES_UP}`, [...t, air] as unknown as Turn, easier, h.how)]));
  // One of several bodies: each turn as it is once its own is gone and the others go on.
  const several = own?.word === "parts" ? written.map(([id]) => id) : own?.word === "splits" ? (h.turned?.turns ?? []).map((_, i) => `turned_${i + 1}`) : [];
  const down = several.map((id) => actionOf(`${id}_${DOWN_THERE}`, rested("Down"), easier, h.how));
  // One that sleeps: whichever turn it wakes on, the turns it has awake.
  const woken = h.turns.flatMap((_, i) => (i === 0 ? [] : (h.awake ?? []).map((t, k) => actionOf(`turn_${i + 1}_w${k + 1}`, t, easier, h.how))));
  // One that swallows: each turn it does that on, without it, for when her card hushes it.
  const still = own?.word !== "holds" ? [] : written.flatMap(([id, t]) => (t.some((m) => m.does === "swallow") ? [actionOf(`${id}_${STILL}`, t.filter((m) => m.does !== "swallow") as unknown as Turn, easier, h.how)] : []));
  const { answers } = h.turned ?? {};
  const answered = answers === undefined ? [] : written.flatMap(([id, t]) => (t.some((m) => m.does === "strike") ? [actionOf(`${id}_${IN_DARK}`, [...t, ...frenzied(answers)] as unknown as Turn, easier, h.how)] : []));
  const forms = most === 1 ? [...armed, ...fewer, ...last, ...down, ...woken, ...still, ...answered] : written.flatMap(([id, t]) => (t.some((m) => m.does === "strike") ? Array.from({ length: most }, (_, i) => actionOf(`${id}_x${i + 1}`, made(t, i + 1), easier, h.how)) : []));
  // A turn that eats and strikes, over an empty fall: the strike alone.
  const dry = written.flatMap(([id, t]) => {
    const left = t.filter((m) => m.does !== "eat");
    return left.length === t.length || left.length === 0 ? [] : [actionOf(`${id}_dry`, left, easier, h.how)];
  });
  const turned = (h.turned?.turns ?? []).map((t, i) => actionOf(`turned_${i + 1}`, h.turned!.frenzy ? frenzied(t) : t, easier, h.how));
  return { opener, frenzy, forms: [...dry, ...forms], turned };
}
const NO_LESS: Easier = { health: 100, strike: 0 };
/** The turns one has of its own at a difficulty, by the same names after `OWN_TURNS`. */
const ownActions = (as: string, h: HunterSpec, easier: Easier): readonly ActionDef[] => {
  const { opener, frenzy, forms, turned } = actionsOf(h, easier);
  return [...opener, ...frenzy, ...forms, ...turned].map(({ hardEffect: _same, ...a }) => ({ ...a, id: actionId(`${as}${a.id}`) }));
};

/** A fight's hunter as core holds it, made from its row above. */
export function hunterFoe(fight: (typeof FIGHTS)[number]): EnemyDef {
  const h = HUNTER_SPECS[fight.key];
  if (h === undefined) throw new Error(`no hunter for the fight ${fight.key}`);
  const { own } = h;
  const [easier, before] = [easierOf(fight.key), easierBefore(fight.key)];
  const { opener, frenzy, forms, turned } = actionsOf(h, before);
  const [first, ...others] = [
    ...opener, ...frenzy, ...forms, ...turned,
    ...(hasMore(fight.key) ? ownActions(OWN_TURNS.hard, onHard(fight.key), NO_LESS) : []),
    ...(hasMoreOnRegular(fight.key) ? ownActions(OWN_TURNS.regular, onRegular(fight.key), easier) : []),
  ];
  const [round, ...rounds] = frenzy.map((a) => a.id);
  const data: FallFoe = {
    role: "hunter",
    family: fight.family,
    power: strikePowerOf((h.awake ?? h.turns).map((t) => made(t, own?.word === "fewer" ? strikesLeft(h.health, own.each) : 1))),
    ...(h.dark === true ? { dark: true } : {}),
    ...(h.second === undefined ? {} : { second: h.second }),
    ...(own === undefined ? {} : { own }),
    ...(h.turned === undefined ? {} : { turned: { turns: turned.length, frenzy: h.turned.frenzy, grow: h.grows ?? 1 } }),
    stages: { hunts: own?.word === "sleeps" ? own.until : 2, frenzies: h.turns.length + 1, grow: h.grows ?? 1 },
    ...(hasMore(fight.key) ? { written: h.health } : {}),
    ...(hasMoreOnRegular(fight.key) ? { before: raised(h.health, before.health) } : {}),
  };
  return {
    id: foeId(hunterOf(fight.key)),
    name: h.name,
    ...(h.several === undefined ? {} : { several: h.several }),
    acts: [fight.act],
    role: ROLE[fight.tier],
    hp: raised(h.health, easier.health),
    hardBaseHp: onHard(fight.key).health,
    pattern: { actions: [first!, ...others], opener: opener.map((a) => a.id), then: { kind: "cycle", order: [round!, ...rounds] }, swaps: [] },
    triggers: [],
    mech: { [FALL]: data as unknown as Json },
  };
}

/** `n`: 1 for one that never blocks, whatever it does. */
const wait = (n: 0 | 1): ActionDef => ({ id: actionId("wait"), name: "Wait", effect: [{ op: "mech", id: FALL, ev: "wait", n }] });
const WAIT = wait(0);

/** A kin's action. Its Wait stands among its actions even where its round has none: it is what it shows on turn 1. */
function kinAction(m: KinMove, power: number, how: ActionDef["how"] = "bite"): ActionDef {
  if (m === "wait") return WAIT;
  if (m === "strike") return { id: actionId("strike"), name: "Strike", effect: [{ op: "attack", amount: power, times: 1 }], how };
  if ("wave" in m) return { id: actionId("wave"), name: "Wave", effect: [{ op: "attack", amount: power, times: 1 }, { op: "mech", id: FALL, ev: "grow", n: m.wave }], how };
  if ("brood" in m) return { id: actionId("brood"), name: "Brood", effect: [{ op: "mech", id: FALL, ev: "brood", n: m.brood }] };
  if ("grow" in m) return { id: actionId("grow"), name: "Grow", effect: [{ op: "mech", id: FALL, ev: "grow", n: m.grow }] };
  return { id: actionId("eat"), name: "Eat", effect: [{ op: "mech", id: FALL, ev: "eat", n: m.eat }] };
}

/** A kin's round in an act. */
export const kinMoves = (kin: Kin, act: ActNumber): readonly [KinMove, ...KinMove[]] => KIN_SPECS[kin].movesIn?.[act] ?? KIN_SPECS[kin].moves;

function kinFoe(kin: Kin, act: ActNumber): EnemyDef {
  const k = KIN_SPECS[kin];
  const [power, toughness] = k.bodies[act - 1]!;
  const [first, ...more] = kinMoves(kin, act).map((m) => kinAction(m, power, k.how));
  const others = [...more, k.part === true ? wait(1) : WAIT].filter((a, i, all) => a.id !== first!.id && all.findIndex((b) => b.id === a.id) === i);
  const data: FallFoe = { role: "kin", family: k.family, power, ...(k.threads === undefined ? {} : { threads: k.threads }), ...(k.shell === undefined ? {} : { shell: k.shell }), ...(k.blind === true ? { blind: true as const } : {}), ...(k.part === true ? { part: true as const } : {}) };
  return {
    id: foeId(kinKey(kin, act)),
    name: k.name,
    acts: [act],
    role: "regular",
    hp: toughness,
    pattern: { actions: [first!, ...others], opener: [], then: { kind: "cycle", order: [first!.id, ...more.map((a) => a.id)] }, swaps: [] },
    triggers: [],
    mech: { [FALL]: data as unknown as Json },
  };
}

/** Every foe: a hunter for each fight, then each kind of kin in each act's body. */
export const FOE_DEFS: readonly EnemyDef[] = [...FIGHTS.map(hunterFoe), ...KIN.flatMap((k) => ([1, 2, 3] as const).map((a) => kinFoe(k, a)))];
