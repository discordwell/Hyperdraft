// The builds `matchups.ts` plays: decks a player could hold at a point of the run, by name, in sets that are played against
// the same fights. "+" is an upgraded card.

import { mix, mixString, unit } from "../../../packages/sim/src/index.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { FITTINGS } from "../content/fittings.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { BERTH, CARD_KEYS, FITTING_KEYS, STARTER } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { CORES } from "./cores.ts";

export type Build = { readonly deck: readonly (CardKey | `${CardKey}+`)[]; readonly flatcars: number; readonly fittings?: readonly FittingKey[]; readonly berth?: CardKey };
/** A set's builds: a deck by hand, or one drawn for each seed (`drafted`). */
export type BuildSet = { readonly fights: readonly FightKey[]; readonly hp: number; readonly builds: Readonly<Record<string, Build | ((nth: number) => Build)>> };

const times = (n: number, k: CardKey): CardKey[] => Array.from({ length: n }, () => k);
const ACT3: readonly FightKey[] = ["a3_ties", "a3_outriders", "a3_coyotes", "a3_drovers", "a3_devil"];

/** What a plain fight offers: a rarity's share of the cards. */
const ODDS = { starter: 0, special: 0, common: 0.6, uncommon: 0.35, rare: 0.05 } as const;

/**
 * The deck of somebody who builds toward a kind of deck, drawn for a seed: the starter less `gone`, and `picks` cards at
 * the rarities a fight offers them, three in four from the kind and the others from anywhere; `better` of the picks
 * upgraded. The fittings are drawn too, the same for every kind on a seed. `any` is somebody who builds toward nothing.
 */
const drafted = (kind: string, at: { readonly picks: number; readonly better: number; readonly gone: number; readonly flatcars: number; readonly fittings: number }) => (nth: number): Build => {
  let n = 0;
  const roll = (what: string): number => unit(mix(mixString(`${what} ${n++}`), nth));
  const every = CARD_KEYS.filter((k) => ODDS[KINDS[k].rarity] > 0);
  const its = DECK_KINDS.find((k) => k.id === kind)?.cards.map((c) => c as string as CardKey) ?? every;
  const one = (from: readonly CardKey[]): CardKey => {
    const weight = (k: CardKey): number => ODDS[KINDS[k].rarity] / from.filter((x) => KINDS[x].rarity === KINDS[k].rarity).length;
    let at = roll(kind) * from.reduce((a, k) => a + weight(k), 0);
    return from.find((k) => (at -= weight(k)) < 0) ?? from.at(-1)!;
  };
  const picks = Array.from({ length: at.picks }, (_, i) => `${one(roll(kind) < 0.75 ? its : every)}${i < at.better ? "+" : ""}` as Build["deck"][number]);
  const given = FITTING_KEYS.filter((f) => FITTINGS[f].rarity === "common" || FITTINGS[f].rarity === "uncommon");
  n = 0;
  const fittings = [...given].sort((a, b) => unit(mix(mixString(a), nth)) - unit(mix(mixString(b), nth))).slice(0, at.fittings);
  return { deck: [...STARTER.slice(Math.ceil(at.gone / 2), STARTER.length - Math.floor(at.gone / 2)), ...picks], flatcars: at.flatcars, fittings };
};
const EVERY_KIND = ["any", ...DECK_KINDS.map((k) => k.id)];
const kindsAt = (at: Parameters<typeof drafted>[1]): BuildSet["builds"] => Object.fromEntries(EVERY_KIND.map((k) => [k, drafted(k, at)]));

/** An Ash deck at Act 3, six starters left in it. */
const HOPPER: Build["deck"] = [...times(3, "headbutt"), ...times(3, "brace"), "ash_hopper+", "ash_hopper", "ash_blanket+", "ash_blanket", "clinkers_rake", "blowdown+", "open_her_up", "spark_shower", "steam_hammer+", "rivet_gun", "mail_car+", "cowcatcher+"];
/** A Firebox deck of the same size and as many upgrades. */
const FIREBOX: Build["deck"] = [...times(3, "headbutt"), ...times(3, "brace"), "coal_shovel+", "coal_shovel", "bellows", "steam_hammer+", "steam_hammer", "firebox_blast", "hot_box", "stokers_pride", "scalding_jet+", "well_done", "mail_car+", "cowcatcher+"];

/** The best either can be: a short deck of its own cards, all made better, and every fitting that helps it. */
const HOPPER_BEST: Build["deck"] = ["headbutt", "headbutt", "brace", "brace", "ash_hopper+", "ash_hopper+", "open_her_up+", "open_her_up+", "blowdown+", "blowdown+", "mail_car+", "mail_car+", "ash_blanket+", "double_shift+"];
const FIREBOX_BEST: Build["deck"] = ["headbutt", "headbutt", "brace", "brace", "steam_hammer+", "steam_hammer+", "coal_shovel+", "coal_shovel+", "firebox_blast+", "runaway_boiler", "mail_car+", "mail_car+", "hot_box+", "double_shift+"];

/**
 * A strong deck half-way through the run, one for each kind of thing a fitting reads: eight starters, a build's core and four
 * more. What a pair of fittings is tried on; a deck of its best cards alone, all upgraded, ends a boss by turn 3 with no
 * fitting at all, and says nothing of them. `stands`: the seven a player would have coupled, from the front (pairs.ts).
 */
export const STRONG: Readonly<Record<string, { readonly deck: Build["deck"]; readonly stands: readonly CardKey[] }>> = {
  heat: {
    deck: [...times(4, "headbutt"), ...times(4, "brace"), "coal_shovel+", "bellows", "steam_hammer+", "hot_box", "well_done", "firebox_blast", "coal_shovel", "steam_hammer", "salvage_crew+", "mail_car+"],
    stands: ["coal_shovel", "coal_shovel", "hot_box", "bellows", "steam_hammer", "steam_hammer", "firebox_blast"],
  },
  repeats: {
    deck: [...times(4, "headbutt"), ...times(4, "brace"), "trip_hammer+", "double_shift+", "flywheel", "coupling_rod", "rivet_gun", "open_her_up", "trip_hammer", "steam_hammer", "salvage_crew+", "mail_car+"],
    stands: ["trip_hammer", "double_shift", "rivet_gun", "trip_hammer", "coupling_rod", "flywheel", "mail_car"],
  },
  wrecks: {
    deck: [...times(4, "headbutt"), ...times(4, "brace"), "powder_car+", "kerosene", "cut_loose", "cowhand+", "cowhand", "buckshot", "ash_hopper+", "ash_blanket", "salvage_crew+", "mail_car+"],
    stands: ["cowhand", "cowhand", "buckshot", "ash_hopper", "powder_car", "kerosene", "mail_car"],
  },
};
/** Every fitting beside every other, on a train: no pair may end a boss by turn 3. The Berth holds the card named. */
const paired = (deck: Build["deck"], berth: CardKey): BuildSet["builds"] =>
  Object.fromEntries([["none", { deck, flatcars: 7 }], ...FITTING_KEYS.flatMap((a, i) => FITTING_KEYS.slice(i).map((b): [string, Build] => [a === b ? a : `${a} ${b}`, { deck, flatcars: 7, fittings: a === b ? [a] : [a, b], ...([a, b].includes(BERTH) ? { berth } : {}) }]))]);

/** The cards that multiply, or pay for a turn's worth at once, and the fittings that do most for any train. */
const BURSTS: readonly CardKey[] = ["till_the_cows_come_home", "rolling_blaze", "all_change", "firebox_blast", "ram", "crankshaft", "iron_hide", "pressure_cooker", "stokers_pride", "runaway_boiler", "blowdown", "raise_the_steaks", "udder_destruction", "stampede", "golden_calf", "yardmaster", "perpetual_mootion", "coupling_rod", "double_shift", "double_header", "trip_hammer", "overtime", "calving_season", "herd_instinct", "round_up", "cattle_car", "meltdown", "ashes_to_ashes", "deja_moo", "look_no_hooves", "youre_hired", "dead_ringers", "cowpower"];
const GOOD_FITTINGS: readonly FittingKey[] = ["company_time", "open_gate", "express_ticket", "straight_through_firebox", "salt_lick", "loose_screw", "brass_bell"];
/** Each two of those cards, upgraded, and each of them with one of those fittings, added to a deck of no kind as an act holds it. */
const bursts = (act: "act2" | "act3"): Record<string, Build> => {
  const { deck, flatcars, fittings } = CORES.plain[act];
  const two = BURSTS.flatMap((a, i) => BURSTS.slice(i + 1).map((b): [string, Build] => [`${a} ${b}`, { deck: [...deck, `${a}+`, `${b}+`], flatcars, fittings }]));
  const fitted = BURSTS.flatMap((a) => GOOD_FITTINGS.map((f): [string, Build] => [`${a} ${f}`, { deck: [...deck, `${a}+`], flatcars, fittings: [...new Set([...fittings, f])] }]));
  return Object.fromEntries([...two, ...fitted]);
};

/** What each kind of deck takes for one of its own, in place of another: the card that goes, and the one that comes. */
const NEWER: Readonly<Partial<Record<keyof typeof CORES, readonly (readonly [Build["deck"][number], Build["deck"][number]])[]>>> = {
  firebox: [["runaway_boiler", "blast_pipe"]],
  works: [["crankshaft", "asleep_at_the_switch"], ["overtime", "look_no_hooves"]],
  dining: [["mail_car", "on_the_fly"]],
  ash: [["spark_shower", "clinkers_rake"], ["smoke_signals+", "dead_ringers"]],
  bullbar: [["ram", "sleeping_car"]],
  wreckers: [["scrap_heap+", "twice_cooked"], ["ghost_car", "meltdown"]],
  herd: [["round_up", "cow_chips"], ["branding_iron", "cowpower"]],
};
/** Each kind's deck as Act 2 ends, on that act's carriages: the core's, and with those of its cards that are newer than the core. */
const ENGINES: Record<string, Build> = Object.fromEntries(
  (["plain", "firebox", "works", "dining", "ash", "bullbar", "wreckers", "herd"] as const).flatMap((k): [string, Build][] => {
    const { deck, fittings } = CORES[k].act3;
    const was: Build = { deck, flatcars: 6, fittings: fittings.slice(0, 4) };
    const more = NEWER[k];
    return more === undefined ? [[k, was]] : [[k, was], [`${k} new`, { ...was, deck: more.reduce<Build["deck"]>((d, [out, one]) => d.toSpliced(d.lastIndexOf(out), 1, one), deck) }]];
  }),
);

/**
 * What makes Cinders a weapon, one thing and together, in an Ash deck of Act 3: the Gloves, the Cinder Pan and a Slingshot,
 * the last in a Smoke Signals' place. Beside it a deck of no kind with the two fittings, and other kinds with two good ones
 * in their place; and a train made for it alone, all of it better, with a free Highball every turn.
 */
const COALS: Record<string, Build> = (() => {
  const { ash, plain, firebox, works, herd, wreckers } = CORES;
  const slung = ash.act3.deck.map((k) => (k === "smoke_signals+" ? "slingshot+" : k));
  const made: Build["deck"] = ["headbutt", "headbutt", "brace", "brace", "slingshot+", "hot_hooves+", "ash_hopper+", "ash_blanket+", "slag_shot+", "slag_shot+", "shake_the_grate+", "blowdown+", "mail_car+", "milk_run+", "cowcatcher+", "bull_bar+"];
  const on = (deck: Build["deck"], ...fittings: readonly FittingKey[]): Build => ({ deck, flatcars: 7, fittings: [...ACT3_FITTINGS, ...fittings] });
  const ACT3_FITTINGS = ash.act3.fittings;
  return {
    "ash": on(ash.act3.deck), "ash gloves": on(ash.act3.deck, "asbestos_gloves"), "ash pan": on(ash.act3.deck, "ash_pan"), "ash both": on(ash.act3.deck, "asbestos_gloves", "ash_pan"),
    "sling": on(slung), "sling gloves": on(slung, "asbestos_gloves"), "sling pan": on(slung, "ash_pan"), "sling both": on(slung, "asbestos_gloves", "ash_pan"),
    "plain": on(plain.act3.deck), "plain sling": on(plain.act3.deck.map((k) => (k === "semaphore" ? "slingshot+" : k))), "plain sling both": on(plain.act3.deck.map((k) => (k === "semaphore" ? "slingshot+" : k)), "asbestos_gloves", "ash_pan"), "plain gloves": on(plain.act3.deck, "asbestos_gloves"), "plain pan": on(plain.act3.deck, "ash_pan"), "plain both": on(plain.act3.deck, "asbestos_gloves", "ash_pan"),
    "ash other": on(ash.act3.deck, "salt_lick", "mailbag"), "plain other": on(plain.act3.deck, "salt_lick", "mailbag"), "firebox other": on(firebox.act3.deck, "salt_lick", "mailbag"), "works other": on(works.act3.deck, "salt_lick", "mailbag"), "herd other": on(herd.act3.deck, "salt_lick", "mailbag"), "wreckers other": on(wreckers.act3.deck, "salt_lick", "mailbag"),
    "made both": on(made, "asbestos_gloves", "ash_pan", "bigger_whistle"), "made other": on(made, "salt_lick", "mailbag", "bigger_whistle"),
  };
})();

export const SETS: Readonly<Record<string, BuildSet>> = {
  coals: { fights: ["a2_gang", "a2_town", "a3_coyotes", "a3_drovers"], hp: 72, builds: COALS },
  // Each engine as Act 2 ends, in two of its rooms and at the Town.
  engines: { fights: ["a2_repo", "a2_committee", "a2_town"], hp: 72, builds: ENGINES },
  // Which two end a boss by turn 3: `--cap 3 --top 20`.
  "bursts-town": { fights: ["a2_town"], hp: 72, builds: bursts("act2") },
  "bursts-devil": { fights: ["a3_devil"], hp: 72, builds: bursts("act3") },
  "pairs-heat": { fights: ["a2_town"], hp: 72, builds: paired(STRONG["heat"]!.deck, "steam_hammer") },
  "pairs-repeats": { fights: ["a2_town"], hp: 72, builds: paired(STRONG["repeats"]!.deck, "trip_hammer") },
  "pairs-wrecks": { fights: ["a2_town"], hp: 72, builds: paired(STRONG["wrecks"]!.deck, "powder_car") },
  // An Ash Hopper in the First-Class Berth with Bigger Whistle, and the same train without each.
  hopper: {
    fights: ACT3,
    hp: 72,
    builds: {
      "berth and whistle": { deck: HOPPER, flatcars: 8, fittings: ["bigger_whistle"], berth: "ash_hopper" },
      "berth": { deck: HOPPER, flatcars: 8, fittings: ["ash_pan"], berth: "ash_hopper" },
      "whistle": { deck: HOPPER, flatcars: 8, fittings: ["bigger_whistle"] },
      "neither": { deck: HOPPER, flatcars: 8 },
      "firebox berth": { deck: FIREBOX, flatcars: 8, fittings: ["bigger_whistle"], berth: "steam_hammer" },
      "firebox": { deck: FIREBOX, flatcars: 8 },
    },
  },
  "hopper-best": {
    fights: ACT3,
    hp: 72,
    builds: {
      "berth and whistle": { deck: HOPPER_BEST, flatcars: 8, fittings: ["bigger_whistle", "brass_bell"], berth: "ash_hopper" },
      "berth and whistle and rakes": { deck: [...HOPPER_BEST.slice(2), "clinkers_rake+", "clinkers_rake+"], flatcars: 8, fittings: ["bigger_whistle", "brass_bell"], berth: "ash_hopper" },
      "berth": { deck: HOPPER_BEST, flatcars: 8, fittings: ["brass_bell"], berth: "ash_hopper" },
      "whistle": { deck: HOPPER_BEST, flatcars: 8, fittings: ["bigger_whistle", "brass_bell"] },
      "firebox both": { deck: FIREBOX_BEST, flatcars: 8, fittings: ["bigger_whistle", "brass_bell"], berth: "steam_hammer" },
      "firebox whistle": { deck: FIREBOX_BEST, flatcars: 8, fittings: ["bigger_whistle", "brass_bell"] },
    },
  },
  // A boiler of commons and what lets it off: two of a spender, and one beside a Steam Hammer.
  boiler: {
    fights: ["a1_hangman", "a2_gang", "a2_committee", "a2_repo"],
    hp: 72,
    builds: Object.fromEntries(
      ([["well_done", "well_done"], ["steam_hammer", "steam_hammer"], ["firebox_blast", "firebox_blast"], ["steam_hammer", "well_done"], ["steam_hammer", "scalding_jet"], ["steam_hammer", "rivet_gun"]] as const).map((two) => [
        two.join(" "),
        { deck: [...times(4, "headbutt"), ...times(4, "brace"), "coal_shovel+", "coal_shovel", "bellows", "hot_box", "runaway_boiler", ...two], flatcars: 5 },
      ]),
    ),
  },
  // Each kind of deck as it stands at the end of Act 1, at the Hangman and in the act's other hard fights.
  act1: { fights: ["a1_gate", "a1_rustlers", "a1_inspector", "a1_hangman"], hp: 64, builds: kindsAt({ picks: 6, better: 1, gone: 0, flatcars: 4, fittings: 1 }) },
  // And at the end of Act 3.
  act3: { fights: ["a3_ties", "a3_coyotes", "a3_drovers", "a3_devil"], hp: 72, builds: kindsAt({ picks: 14, better: 5, gone: 3, flatcars: 7, fittings: 3 }) },
};
