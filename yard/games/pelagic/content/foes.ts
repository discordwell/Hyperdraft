// The hunts' foes: a hunter for each fight and the kinds of kin, as data the fall reads (`mech.fall`, types.ts
// `FallFoe`) and as core's actions. The rules: docs/yard/pelagic/anew/rules.md 2, 5 and 9.
//
// The numbers here are Hard's. On Regular a hunter has 0.85 of the health and each of its strikes is 1 less (`EASIER`); a
// kin is a creature, and its body is the same on both.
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
import { strikesLeft } from "../mechanics/fall/own.ts";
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
type Move = Strike | { readonly does: "eat" | "grow" | "rake"; readonly n: number } | { readonly does: "tail" | "swallow" | "air"; readonly n: 0 } | Quiet;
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
/** It stuns each follower that struck this turn, which stays tapped through her next. */
const tail: Move = { does: "tail", n: 0 };
/** Broadbill's strike with his sword. */
const sword = (n: number): Strike => heavy(n, "through", "sword");
/** It swallows her biggest follower whole. */
const swallow: Move = { does: "swallow", n: 0 };
const rest = (called: string): Move => ({ does: "rest", n: 0, called });
/** After its strikes it goes up to breathe, and the hunt is won. */
const air: Move = { does: "air", n: 0 };
const rested = (called: string): Turn => [rest(called)];

// ---- the kin ------------------------------------------------------------------------------------------------------------

type KinMove = "strike" | "wait" | { readonly eat: number } | { readonly grow: number };
type KinSpec = {
  readonly name: string;
  readonly family: Family;
  /** Power and toughness in Acts 1, 2 and 3. */
  readonly bodies: readonly [Body, Body, Body];
  /** What it does, round and round, from the first turn it may. It strikes for its power. */
  readonly moves: readonly [KinMove, ...KinMove[]];
  readonly threads?: number;
  readonly shell?: number;
  readonly how?: ActionDef["how"];
};
type Body = readonly [power: number, toughness: number];

export const KIN_SPECS: Readonly<Record<Kin, KinSpec>> = {
  "kin-squid": { name: "Squid", family: "flashes", bodies: [[2, 2], [2, 3], [3, 3]], moves: ["strike", "wait", { eat: 2 }], how: "reach" },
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
  // It strikes every turn, so it never blocks, and the smallest guard is worth one of them.
  "kin-cookie": { name: "Cookiecutter", family: "teeth", bodies: [[2, 1], [3, 1], [4, 1]], moves: ["strike", "strike"] },
  // Carmine's own. It strikes every turn, so it never blocks.
  "kin-pack": { name: "Pale Squid", family: "flashes", bodies: [[2, 2], [2, 3], [2, 3]], moves: ["strike", "strike"], how: "reach" },
  // One of hers that the Pram Bug sank. It blocks in her next turn before it strikes in the hunt's.
  "kin-barrel": { name: "Barrel", family: "slime", bodies: [[2, 2], [3, 3], [4, 4]], moves: ["strike", "wait"] },
  // Left alone it is soon the worst of them; on the turn it Grows it does nothing else, and the turn after that it may block.
  "kin-waver": { name: "Waver", family: "legs", bodies: [[1, 2], [1, 3], [1, 4]], moves: [{ grow: 2 }, "strike"] },
  // It never strikes, so it can block every turn.
  "kin-sponge": { name: "Sponge", family: "legs", bodies: [[0, 5], [0, 7], [0, 9]], moves: ["wait", "wait"] },
};

// ---- the hunters ----------------------------------------------------------------------------------------------------------

type HunterSpec = {
  readonly name: string;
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
   * Of a boss: its turns once its own rule has turned the hunt, one after another from the turn after, and the last of them
   * again and again, each stronger than the one before. `frenzy`: it frenzies in them, whatever turn it is.
   */
  readonly turned?: { readonly turns: readonly [Turn, ...Turn[]]; readonly frenzy: boolean };
  readonly how?: ActionDef["how"];
};

/** A strike that goes through her biggest crowd. */
const charge = (n: number): Strike => heavy(n, "through", "charge");
const thr = (n: number): Strike => heavy(n, "through");
const throwsSay = "She throws every guard she hits back to your hand.";
const crowdSay = "It charges your biggest crowd: strikers, guards or eaters.";
/** Scratch: rivals of boss-1, by the env BB. */
const RIVALS: Readonly<Record<string, HunterSpec>> = {
  t1: { name: "Dolphin", health: 60,
    own: { word: "throws", at: 8, hand: true, says: throwsSay },
    turns: [[grow(1)], [light(3), light(2)], [heavy(7), light(3)], [light(4), light(3), light(3)], [heavy(9), light(4), light(3)], [light(5), light(4), light(4)], [heavy(11), light(4), light(4)]],
    frenzy: [[heavy(9), light(5), light(5)]],
    turned: { turns: [[heavy(7), light(5), light(4)]], frenzy: true } },
  t2: { name: "Dolphin", health: 66,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(3), light(2)], [thr(7), light(3)], [light(5), light(4), light(3)], [thr(10), light(4)], [light(6), light(5), light(4)], [thr(12), light(5)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(8), light(5), light(4)]], frenzy: true } },
  t3: { name: "Dimples", health: 58,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(3), light(2)], [thr(7), light(3)], [light(5), light(4), light(3)], [thr(10), light(4), light(3)], [light(6), light(5), light(4)], [thr(12), light(5), light(4)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(7), light(5), light(4)]], frenzy: true } },
  t4: { name: "Dimples", health: 48,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(3), light(2)], [thr(7), light(3)], [light(5), light(4), light(3)], [thr(10), light(4), light(3)], [light(6), light(5), light(4)], [thr(12), light(5), light(4)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(7), light(5), light(4)]], frenzy: true } },
  t5: { name: "Dimples", health: 48,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(3), light(2)], [thr(7), light(3)], [light(5), light(4), light(3)], [thr(10), light(4), light(3)], [light(6), light(5), light(4)], [thr(12), light(5), light(4)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(6), light(4), light(3)]], frenzy: true } },
  t6: { name: "Dimples", health: 54,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(4), light(3)], [thr(8), light(4)], [light(6), light(5), light(4)], [thr(11), light(5), light(4)], [light(7), light(6), light(5)], [thr(13), light(6), light(5)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[light(4), light(3), light(3)]], frenzy: true } },
  t7: { name: "Dimples", health: 54,
    own: { word: "throws", at: 10, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(4), light(3)], [thr(8), light(4)], [light(6), light(5), light(4)], [thr(11), light(5), light(4)], [light(7), light(6), light(5)], [thr(13), light(6), light(5)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[light(5), light(4), light(3)]], frenzy: true } },
  t8: { name: "Dimples", health: 60,
    own: { word: "throws", at: 10, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(4), light(3)], [thr(8), light(4)], [light(6), light(5), light(4)], [thr(11), light(5), light(4)], [light(7), light(6), light(5)], [thr(13), light(6), light(5)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[light(4), light(3), light(3)]], frenzy: true } },
  t9: { name: "Dimples", health: 54,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(4), light(3)], [thr(8), light(4)], [light(6), light(5), light(4)], [thr(11), light(5), light(4)], [light(7), light(6), light(5)], [thr(13), light(6), light(5)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(8), light(4)]], frenzy: true } },
  t10: { name: "Dimples", health: 48,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(4), light(3)], [thr(8), light(4)], [light(6), light(5), light(4)], [thr(11), light(5), light(4)], [light(7), light(6), light(5)], [thr(13), light(6), light(5)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(8), light(4)]], frenzy: true } },
  t11: { name: "Dimples", health: 48,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(5), light(4)], [thr(9), light(5)], [light(7), light(6), light(5)], [thr(12), light(6), light(5)], [light(8), light(7), light(6)], [thr(14), light(7), light(6)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(8), light(5)]], frenzy: true } },
  t12: { name: "Dimples", health: 50,
    own: { word: "throws", at: 8, says: "She throws every guard she hits: it leaves and joins again." },
    turns: [[grow(1)], [light(4), light(3)], [thr(8), light(4)], [light(6), light(5), light(4)], [thr(11), light(5), light(4)], [light(7), light(6), light(5)], [thr(13), light(6), light(5)]],
    frenzy: [[thr(9), light(6), light(5)]],
    turned: { turns: [[thr(8), light(4)]], frenzy: true } },
  c1: { name: "Devil Ray", health: 60,
    own: { word: "crowd", at: 0, says: crowdSay },
    turns: [[grow(1)], [charge(4), light(2)], [charge(7), light(2)], [charge(9), light(3)], [charge(11), light(3)], [charge(13), light(3)]],
    frenzy: [[charge(12), charge(8), light(4)]] },
};
const RIVAL = RIVALS[process.env["BB"] ?? ""];

/** Each fight's hunter. Above each, what it asks of her deck. */
export const HUNTER_SPECS: Readonly<Record<FightKey, HunterSpec>> = {
  // ---- Act 1, the Blue. The bite is on turns 4 and 5 (a hard hunt's on 6 too), one strike more than a new floor has guards
  // for, and the frenzy waits until turn 8, a hard hunt's until 9. A new player guards more than it strikes and dies of frenzied turns; one who knows
  // ends the hunt before them, and pays on the turns with three strikes.
  // Bodies to stop many small strikes.
  "a1-first-stragglers": { name: "Pack Squid", health: 20, how: "reach",
    turns: [[grow(1)], [light(2), light(2)], [heavy(5)], [light(3), light(2), light(2)], [heavy(5), light(2), light(2)], [light(3), light(2)], [heavy(5), light(2)]],
    frenzy: [[light(4), heavy(5)]] },
  // One strong striker: many small ones are stung.
  "a1-first-threads": { name: "Jelly", health: 20, how: "reach",
    turns: [[grow(1)], [light(2), light(2)], [heavy(6)], [light(3, "sting"), light(2), light(2)], [heavy(6), light(2), light(2)], [light(3, "sting"), light(2)], [heavy(6)]],
    frenzy: [[light(4), heavy(6)]] },
  // Who is to go down its throat, and who is to strike it out again: one big bite a turn, which any body stops.
  "a1-first-fangs": { name: "Lancetfish", health: 24,
    own: { word: "keeps", each: 6, most: 3, says: "It swallows whole what it sinks, and every 6 damage frees one." },
    turns: [[grow(1)], [light(5)], [heavy(6), light(3)], [light(6), light(3)], [heavy(8), light(4)], [light(7), light(4)], [heavy(9), light(5)]],
    frenzy: [[light(6), heavy(9)]] },
  // Strike before you guard: what she takes off it is a strike that never comes. (Nothing grows on turn 1.)
  "a1-barracudinas": { name: "Barracudinas", health: 24,
    own: { word: "fewer", each: 4, says: "It strikes once for every 4 health left, or part of 4." },
    turns: [[rest("Circle")], [light(1)], [light(1)], [light(2)], [light(3)], [light(3)], [light(3)]],
    frenzy: [[light(3)]] },
  // Whose the food is: fed, it is gone sooner and strikes harder, so it never strikes three times. It needs a floor that can
  // spare food (content/map.ts).
  "a1-tiger": { name: "Tiger Shark", health: 34,
    own: { word: "leaves", at: 9, says: "When it has eaten 9 food, it swims away and you win." },
    turns: [[grow(1)], [eat(2), light(3)], [eat(2), heavy(5)], [eat(2), light(3), light(2)], [eat(2), heavy(6), light(2)], [eat(2), light(4), light(2)], [eat(2), heavy(6), light(2)]],
    frenzy: [[eat(2), light(4), heavy(6)]] },
  // Guards with a bite: a bird a turn, and each dies of whatever it meets. One not met is there again the turn after, beside the next.
  "a1-gannets": { name: "Gannets", health: 22,
    own: { word: "told", says: "A gannet dives in every turn." },
    turns: [[grow(1)], [light(1)], [light(2)], [light(3)], [light(3), light(2)], [light(3), light(2)], [light(4), light(2)]],
    frenzy: [[light(4), heavy(5)]] },
  // Everyone out one turn, everyone home the next. (Nothing grows on turn 1.)
  "a1-mackerel": { name: "Snake Mackerel", health: 30,
    own: { word: "told", says: "Every other turn it dives, and nothing strikes you." },
    turns: [[rest("Dive")], [light(4), light(3)], [rest("Dive")], [heavy(8), light(3), light(3), light(2)], [rest("Dive")], [heavy(9), light(4), light(3), light(2)], [rest("Dive")]],
    frenzy: [[heavy(9), light(4), light(4), light(3)], [rest("Dive")]] },
  // A way past guards that sting.
  "a1-long": { name: "The Long One", health: 34, how: "reach",
    turns: [[grow(1)], [light(3, "sting"), light(2)], [heavy(7)], [light(4, "sting"), light(2), light(2)], [heavy(8), light(2), light(2)], [light(4, "sting"), light(3), light(2)], [heavy(8)], [light(4, "sting"), light(2)]],
    frenzy: [[light(4, "sting"), heavy(8)]] },
  // Eat the food before it does.
  "a1-shark": { name: "Blue Shark", health: 36,
    own: { word: "told", says: "It eats 2 food on turn 4, and strikes harder for each." },
    turns: [[grow(1)], [light(4), light(2)], [heavy(7)], [eat(2), light(3), light(2), light(2)], [heavy(8), light(2), light(2)], [light(5), light(2), light(2)], [heavy(8)], [light(5), light(2)]],
    frenzy: [[light(5), heavy(7)]] },
  // An answer to a full pack.
  "a1-biggest": { name: "Carmine's Biggest", health: 34, how: "reach",
    turns: [[grow(1)], [light(3), light(2)], [heavy(8)], [light(3), light(2), light(2)], [heavy(9), light(2), light(2)], [light(4), heavy(5), light(2)], [heavy(9)], [light(4), heavy(5)]],
    frenzy: [[light(5), heavy(8)]] },
  // Who strikes under its tail strikes nothing and guards nothing in the turn of its worst bite: everyone home while it is up, everyone out while it is not.
  "a1-thresher": { name: "Thresher", health: 34,
    own: { word: "told", says: "When its tail is up, your strikers stay tapped next turn." },
    turns: [[grow(1)], [heavy(6)], [tail, light(5)], [heavy(8), light(3), light(2)], [tail, light(5), light(2)], [heavy(9), light(3), light(3)], [tail, light(5), light(3)], [heavy(9), light(4)]],
    frenzy: [[tail, light(5), heavy(8), light(2)]] },
  // A few bodies worth most, fed: one too many sinks the smallest.
  "a1-humpback": { name: "Humpback", health: 30,
    own: { word: "ring", least: 3, says: "Each turn its ring takes one of your places, down to three." },
    turns: [[grow(1)], [heavy(5)], [heavy(6), light(2)], [heavy(6), heavy(5), light(2)], [heavy(7), heavy(5), light(2)], [heavy(6), heavy(4)], [heavy(6), light(2)], [heavy(7)]],
    frenzy: [[heavy(7), light(4), light(3)]] },
  // Which guard is to live through his sword, and on which turn: it is 2 heavier each turn, and so is what the guard gets.
  // Then many small guards, or an end to him.
  "boss-1": RIVAL ?? { name: "Broadbill", health: 66,
    own: { word: "sword", says: "A guard that lives through his sword keeps it, and he frenzies." },
    turns: [[grow(1)], [light(3), light(2)], [sword(7)], [sword(9), light(2)], [sword(11), light(2)], [sword(13), light(2)]],
    frenzy: [[sword(15), light(3)]],
    turned: { turns: [[light(2), light(2), light(2)]], frenzy: true } },
  // ---- Act 2, the Sparks
  // A small body you can spare: it calls the smallest in front of it.
  "a2-first-lamp": { name: "Dragonfish", health: 52, dark: true,
    turns: [[grow(1)], [heavy(8, "beckon"), light(3)], [light(5), heavy(5)], [heavy(11), light(2)], [light(6), light(2)]],
    frenzy: [[light(5), light(2), heavy(9, "beckon")]] },
  // Do not count on your dead: they leave nothing.
  "a2-first-teeth": { name: "Daggertooth", health: 58,
    turns: [[grow(1)], [light(5), light(2)], [heavy(11, "gape"), light(2)], [light(6), light(2)], [heavy(12, "gape"), light(2)]],
    frenzy: [[light(6), heavy(11, "gape")]] },
  // An answer to a pack that eats what you drop.
  "a2-first-cold": { name: "Cold Squid", health: 51, how: "reach",
    turns: [[grow(1)], [light(4), light(3)], [heavy(9), light(2)], [light(5), light(3)], [heavy(10), light(2)]],
    frenzy: [[light(4), light(2), heavy(8)]] },
  // When to wake it: her floor grows while it sleeps, and so does the light round it. (Nothing grows on turn 1.)
  "a2-seal": { name: "Hooded Seal", health: 68,
    own: { word: "sleeps", until: 5, turns: 4, says: "It sleeps until something hurts it, or until turn 5." },
    turns: [rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep"), rested("Sleep")],
    awake: [[heavy(13), light(6)], [light(8), light(6), light(4)], [heavy(14), light(6)], [light(9), light(7), light(4)]],
    frenzy: [[light(8), heavy(12), light(4)]] },
  // Many hits, of any size: nine of 4 end it.
  "a2-oarfish": { name: "Oarfish", health: 36,
    own: { word: "cap", most: 4, says: "Each hit on it takes 4 health at most." },
    turns: [[grow(1)], [light(6), light(4)], [heavy(11), light(4)], [light(7), light(5)], [heavy(12), light(5)]],
    frenzy: [[light(8), heavy(11)]] },
  // Three at once on turn 3 and three on turn 5, each gone if the smallest guard hits it: a floor of her own by then, and one kept for the second time.
  "a2-cookies": { name: "Cookiecutters", health: 50,
    turns: [[grow(1)], [light(5)], [light(4)], [heavy(9), light(3)], [light(5), light(3)]],
    frenzy: [[light(6), heavy(9)]] },
  // Whether to pay now or later: it strikes hardest first. Its frenzy is the same run again, once it has its breath back. (Nothing grows on turn 1.)
  "a2-blackfish": { name: "Blackfish", health: 54,
    own: { word: "tires", says: "It tires: each turn its strikes are weaker." },
    turns: [[rest("Circle")], [light(13), light(6)], [light(11), light(5)], [light(9), light(4)], [light(7), light(3)], [light(5), light(2)], [light(3), light(2)], [light(2)], [light(1)]],
    frenzy: [[light(13), light(6)]] },
  // Bodies with more than 2 toughness, and speed: it frenzies on turn 5.
  "a2-fangtooth": { name: "Fangtooth", health: 75,
    turns: [[grow(1)], [light(5), light(3)], [heavy(11)], [rake(2), light(5), light(2)]],
    frenzy: [[light(6), heavy(8)], [rake(2), heavy(11), light(2)]] },
  // Guards you can afford to lose.
  "a2-red": { name: "Stoplight Loosejaw", health: 75, dark: true,
    turns: [[grow(1)], [heavy(9, "beckon"), light(3)], [light(6), light(2)], [heavy(12), light(2)], [light(6), heavy(8, "beckon")], [heavy(13, "through"), light(2)]],
    frenzy: [[light(7), heavy(12)]] },
  // Many guards: one wall is not enough.
  "a2-giant": { name: "The Long Arms", health: 80, dark: true, how: "reach",
    turns: [[grow(1)], [light(4), light(3), light(2)], [light(4), light(3), light(2)], [heavy(11), light(2)], [light(4), light(4), light(2)], [heavy(12), light(2)]],
    frenzy: [[light(4), light(4), light(3), light(3)]] },
  // Who is to be the biggest when it comes: it takes one and guards with it are gone, and three big ones send it away.
  "a2-swallower": { name: "Swallower", health: 80,
    own: { word: "holds", at: 15, says: "It swallows your biggest, and floats away once it holds 15 toughness." },
    turns: [[grow(1)], [light(6), light(4)], [swallow, heavy(11), light(4)], [light(7), light(5)], [swallow, heavy(12), light(5)], [light(8), heavy(9)]],
    frenzy: [[swallow, light(8), heavy(10)]] },
  // Guards that live: each that dies comes back on the wrong side.
  "a2-phronima": { name: "Pram Bug", health: 68,
    own: { word: "barrels", kin: kinKey("kin-barrel", 2), says: "What it sinks joins it as a 3/3 Barrel." },
    turns: [[grow(1)], [light(4), light(2)], [heavy(9), light(2)], [light(5), light(2)], [heavy(10), light(2)], [light(5), heavy(7)]],
    frenzy: [[light(5), heavy(9)]] },
  // Whom to spare for her, and when to strike with all at once: a floor that strikes early guards nothing until her light is
  // out. Then she is at her worst, and all of them are back.
  "boss-2": { name: "Auntie Glim", health: 96,
    own: { word: "mouth", at: 70, holds: "goatfish", says: "Whoever strikes her stays in her mouth till her light goes out." },
    turns: [[grow(1)], [light(5), light(3)], [heavy(11, "gape"), light(3)], [light(6), heavy(8, "beckon")], [heavy(12, "gape"), light(4)], [light(7), light(4), light(3)], [heavy(13, "gape"), light(4)]],
    frenzy: [[light(7), heavy(11, "gape"), light(3)]],
    turned: { turns: [[light(7), heavy(9), light(3)], [heavy(12), light(5), light(3)], [light(7), heavy(11), light(4)]], frenzy: true } },
  // ---- Act 3, the Bottom
  // Use your food at once: it is soon gone.
  "a3-first-slime": { name: "Hagfish Knot", health: 78,
    turns: [[grow(1)], [light(6), light(2)], [eat(2), heavy(11), light(2)], [light(6), light(3)], [heavy(12), light(2)]],
    frenzy: [[light(6), heavy(10), light(2)]], grows: 2 },
  // One big hit, not many small ones.
  "a3-first-shells": { name: "Giant Isopod", health: 82,
    turns: [[grow(1)], [heavy(10), light(2)], [light(6), light(2)], [heavy(12), light(2)], [light(6), heavy(6), light(2)]],
    frenzy: [[light(6), heavy(8), light(2)]], grows: 2 },
  // An answer to a pack from the first turn.
  "a3-first-frozen": { name: "Frozen Squid", health: 80, how: "reach",
    turns: [[grow(1)], [light(6), light(2)], [heavy(12), light(2)], [light(6), heavy(6)], [heavy(12), light(2)]],
    frenzy: [[light(6), heavy(10), light(2)]], grows: 2 },
  // Eat, to guard yourself: a heap of food is a danger for once.
  "a3-rattails": { name: "Rattails", health: 88,
    own: { word: "smells", says: "Its strikes are 1 stronger for each food in the fall." },
    turns: [[grow(1)], [light(3), light(2)], [heavy(5), light(2)], [light(3), light(2)], [heavy(7), light(2)]],
    // Two strikes and not three: each food is on every one of them.
    frenzy: [[light(5), heavy(8)]], grows: 2 },
  // Guards that bite, each for what it is worth: your strikers stir up mud. Tricks, Vent and Sting find it.
  "a3-lizardfish": { name: "Deep-Sea Lizardfish", health: 60,
    own: { word: "buried", says: "Your strikers cannot find it, but your guards hit it back." },
    turns: [[grow(1)], [light(7), light(3)], [heavy(12), light(5)], [light(9), light(6), light(3)], [heavy(13), light(7)]],
    frenzy: [[light(9), light(6), heavy(12)]], grows: 2 },
  // The kin first, and at once, while a wave is all they do.
  "a3-wavers": { name: "Hairy Crab", health: 78,
    turns: [[grow(1)], [light(5)], [heavy(9), light(2)], [light(6)], [heavy(10), light(2)]],
    frenzy: [[light(5), heavy(8), light(2)]], grows: 2 },
  // Many of one size, or one that has grown past the sponge.
  "a3-carrier": { name: "Carrier Crab", health: 84,
    own: { word: "told", says: "Its Sponge blocks your biggest striker that cannot sink it." },
    turns: [[grow(1)], [heavy(9), light(2)], [light(6), light(3)], [heavy(12), light(2)], [light(7), heavy(8)]],
    frenzy: [[light(6), heavy(9), light(2)]], grows: 2 },
  // A finish before it has fed.
  "a3-unfed": { name: "The One That Hasn't Eaten", health: 114,
    turns: [[grow(1)], [light(7), light(2)], [heavy(14, "gape"), light(2)], [eat(3), light(7), light(2)], [heavy(14, "gape", "through"), light(2)], [light(8), light(3)]],
    frenzy: [[light(7), heavy(11, "gape"), light(2)]], grows: 2 },
  // Many guards, or thick ones.
  "a3-spider": { name: "Long Legs", health: 102, how: "reach",
    turns: [[grow(1)], [light(5), light(3), light(2)], [heavy(12), light(2)], [light(5), light(4), light(2)], [heavy(12, "through"), light(3)], [light(5), light(4), light(3)]],
    frenzy: [[light(5), light(4), heavy(7), light(2)]], grows: 2 },
  // Strike with those worth an arm, and guard with the rest.
  "a3-brisinga": { name: "Brisinga", health: 80, how: "reach",
    own: { word: "arms", each: 4, most: 9, says: "It strikes once more for each of yours that strikes." },
    turns: [[grow(1)], [light(5), light(2)], [heavy(11), light(2)], [light(7), light(3)], [heavy(13), light(4)], [light(8), light(4)]],
    frenzy: [[light(7), light(4)], [heavy(13), light(5)]], grows: 2 },
  // How to stand seven turns, not how to win: few decks can take so much health off it in the time. It frenzies on its last
  // two, short of breath.
  "a3-goosebeak": { name: "Goosebeak", health: 160,
    own: { word: "breath", at: 7, says: "After turn 7 it must go up for air, and you win." },
    turns: [[grow(1)], [light(8), light(5)], [heavy(15), light(6)], [light(9), light(6), light(4)], [heavy(16), light(7), light(4)]],
    frenzy: [[light(10), light(7), light(5)], [heavy(18), light(9), light(5), air]] },
  // Bodies, not size: each arm wants one guard, and any guard will do.
  "a3-phantom": { name: "Phantom Jelly", health: 92, how: "reach",
    own: { word: "ribbons", of: 4, says: "Each turn one more of its four arms comes down." },
    turns: [[grow(1)], [heavy(7)], [heavy(7), heavy(7)], [heavy(7), heavy(7), heavy(7)], [heavy(7), heavy(7), heavy(7), heavy(7)], [heavy(7), heavy(7), heavy(7), heavy(7)]],
    frenzy: [[heavy(7), heavy(7), heavy(7), heavy(7)]] },
  // A small body each turn that she can spare, and small ones of his left alive for him, until he falls: then none of either.
  "boss-3": { name: "Carmine", health: 100, how: "reach",
    own: { word: "smallest", risen: 2, says: "Each turn he eats the smallest creature and strikes with its power." },
    turns: [[grow(1)], [light(5), light(3)], [heavy(10), light(3)], [light(6), light(3)], [heavy(11), light(3)], [light(5), heavy(7), light(3)], [heavy(12), light(3)]],
    frenzy: [[light(5), heavy(8), light(3)]], second: { health: 115, each: 10 },
    turned: { turns: [[heavy(5), heavy(5), heavy(5)]], frenzy: false } },
};

// ---- as core holds them -----------------------------------------------------------------------------------------------

/** What Regular takes off Hard's numbers: a hunter's health in hundredths, and each of its strikes. */
export const EASIER = { health: 85, strike: 1 } as const;

const opOf = (m: Move, less: number): Op =>
  m.does === "strike" ? { op: "attack", amount: Math.max(1, m.n - less), times: 1, flags: [...m.flags] } : { op: "mech", id: FALL, ev: m.does, n: m.n };

const NAME = { eat: "Eat", grow: "Grow", rake: "Rake", tail: "Tail", swallow: "Swallow", air: "Up for air" } as const;

function nameOf(turn: readonly Move[]): string {
  const strikes = turn.filter((m) => m.does === "strike").length;
  const others = turn.flatMap((m) => (m.does === "strike" ? [] : [m.does === "rest" ? m.called : NAME[m.does]]));
  const parts = [...others, ...(strikes === 0 ? [] : [strikes === 1 ? "Strike" : `${numberWord(strikes)} strikes`])].map((p) => p.toLowerCase()).join(" and ");
  return parts.charAt(0).toUpperCase() + parts.slice(1);
}

function actionOf(id: string, turn: readonly Move[], how: ActionDef["how"] = "bite"): ActionDef {
  const strikes = turn.some((m) => m.does === "strike");
  return {
    id: actionId(id),
    name: nameOf(turn),
    effect: turn.map((m) => opOf(m, EASIER.strike)),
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

function hunterFoe(fight: (typeof FIGHTS)[number]): EnemyDef {
  const h = HUNTER_SPECS[fight.key];
  if (h === undefined) throw new Error(`no hunter for the fight ${fight.key}`);
  const { own } = h;
  const raging = h.frenzy.map(frenzied);
  // One that strikes once for so much health it has: each turn as it is at full health, and a form of it for every number of strikes it may be left with.
  const most = own?.word === "fewer" ? strikesLeft(h.health, own.each) : 1;
  const opener = h.turns.map((t, i) => actionOf(`turn_${i + 1}`, made(t, most), h.how));
  const frenzy = raging.map((t, i) => actionOf(`frenzy_${i + 1}`, made(t, most), h.how));
  const written = [...h.turns.map((t, i) => [`turn_${i + 1}`, t] as const), ...raging.map((t, i) => [`frenzy_${i + 1}`, t] as const)];
  // One that strikes once more for each that struck: a form of each turn for every number of them.
  const more = own?.word === "arms" ? own : null;
  const armed = more === null ? [] : written.flatMap(([id, t]) => (t.some((m) => m.does === "strike") ? Array.from({ length: more.most }, (_, i) => actionOf(`${id}_x${i + 1}`, [...t, ...made([light(more.each)], i + 1)] as unknown as Turn, h.how)) : []));
  // One that sleeps: whichever turn it wakes on, the turns it has awake.
  const woken = h.turns.flatMap((_, i) => (i === 0 ? [] : (h.awake ?? []).map((t, k) => actionOf(`turn_${i + 1}_w${k + 1}`, t, h.how))));
  const forms = most === 1 ? [...armed, ...woken] : written.flatMap(([id, t]) => (t.some((m) => m.does === "strike") ? Array.from({ length: most }, (_, i) => actionOf(`${id}_x${i + 1}`, made(t, i + 1), h.how)) : []));
  // A turn that eats and strikes, over an empty fall: the strike alone.
  const dry = written.flatMap(([id, t]) => {
    const left = t.filter((m) => m.does !== "eat");
    return left.length === t.length || left.length === 0 ? [] : [actionOf(`${id}_dry`, left, h.how)];
  });
  const turned = (h.turned?.turns ?? []).map((t, i) => actionOf(`turned_${i + 1}`, h.turned!.frenzy ? frenzied(t) : t, h.how));
  const [first, ...others] = [...opener, ...frenzy, ...dry, ...forms, ...turned];
  const [round, ...rounds] = frenzy.map((a) => a.id);
  const data: FallFoe = {
    role: "hunter",
    family: fight.family,
    power: strikePowerOf((h.awake ?? h.turns).map((t) => made(t, most))),
    ...(h.dark === true ? { dark: true } : {}),
    ...(h.second === undefined ? {} : { second: h.second }),
    ...(own === undefined ? {} : { own }),
    ...(h.turned === undefined ? {} : { turned: { turns: turned.length, frenzy: h.turned.frenzy, grow: h.grows ?? 1 } }),
    stages: { hunts: own?.word === "sleeps" ? own.until : 2, frenzies: h.turns.length + 1, grow: h.grows ?? 1 },
  };
  return {
    id: foeId(hunterOf(fight.key)),
    name: h.name,
    acts: [fight.act],
    role: ROLE[fight.tier],
    hp: Math.round((h.health * EASIER.health) / 100),
    hardBaseHp: h.health,
    pattern: { actions: [first!, ...others], opener: opener.map((a) => a.id), then: { kind: "cycle", order: [round!, ...rounds] }, swaps: [] },
    triggers: [],
    mech: { [FALL]: data as unknown as Json },
  };
}

const WAIT: ActionDef = { id: actionId("wait"), name: "Wait", effect: [{ op: "mech", id: FALL, ev: "wait", n: 0 }] };

/** A kin's action. Its Wait stands among its actions even where its round has none: it is what it shows on turn 1. */
function kinAction(m: KinMove, power: number, how: ActionDef["how"] = "bite"): ActionDef {
  if (m === "wait") return WAIT;
  if (m === "strike") return { id: actionId("strike"), name: "Strike", effect: [{ op: "attack", amount: power, times: 1 }], how };
  if ("grow" in m) return { id: actionId("grow"), name: "Grow", effect: [{ op: "mech", id: FALL, ev: "grow", n: m.grow }] };
  return { id: actionId("eat"), name: "Eat", effect: [{ op: "mech", id: FALL, ev: "eat", n: m.eat }] };
}

function kinFoe(kin: Kin, act: ActNumber): EnemyDef {
  const k = KIN_SPECS[kin];
  const [power, toughness] = k.bodies[act - 1]!;
  const [first, ...more] = k.moves.map((m) => kinAction(m, power, k.how));
  const others = [...more, WAIT].filter((a, i, all) => a.id !== first!.id && all.findIndex((b) => b.id === a.id) === i);
  const data: FallFoe = { role: "kin", family: k.family, power, ...(k.threads === undefined ? {} : { threads: k.threads }), ...(k.shell === undefined ? {} : { shell: k.shell }) };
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
