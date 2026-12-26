// Which Mobile Task Force each of the soldiers is from (2026-12-24), for his hover and his page, and what the lesser-known
// numbers are called beside their number, since nobody knows them by it. The names and the numbers
// are the SCP wiki's own (credits: bible/story.ts). One who is in none has no row: the D-class, the staff and the Site's guards.

import { enemyId } from "../../../packages/core/src/index.ts";

/**
 * Who is met in another act too, at that act's size (2026-12-24): a kind of its own there, by its id, with the figure, the unit, the
 * nickname and the voice of the first. Its rule hangs on its key without the act (mechanics/cage/foes `keyOf`), so that is the same as well.
 */
const FIRST: Readonly<Record<string, string>> = {
  beast_a2_chair: "beast_chair",
  beast_a2_third_chair: "beast_third_chair",
  beast_a2_balloons: "beast_balloons",
  beast_a3_hands: "beast_hands",
  beast_a3_third_chair: "beast_third_chair",
  beast_a3_captain: "beast_captain",
};
/** The kind a thing was met as first: itself, for all but those few. */
export const firstOf = (enemy: string): string => FIRST[enemy] ?? enemy;

export type Unit = { readonly number: string; readonly name: string };

const EPSILON_11: Unit = { number: "Epsilon-11", name: "Nine-Tailed Fox" }, NU_7: Unit = { number: "Nu-7", name: "Hammer Down" };

const UNITS: Readonly<Record<string, Unit>> = {
  beast_hands: EPSILON_11,
  beast_third_chair: EPSILON_11,
  beast_captain: EPSILON_11,
  beast_a3_kennel_dog: EPSILON_11,
  beast_a2_security: { number: "Alpha-1", name: "Red Right Hand" },
  beast_a2_clerk: { number: "Omega-1", name: "Law's Left Hand" },
  beast_a2_typewriter: { number: "Eta-11", name: "Savage Beasts" },
  beast_a2_lab_rat: { number: "Epsilon-7", name: "Forget Me Nots" },
  beast_a2_specimen: { number: "Beta-7", name: "Maz Hatters" },
  beast_a2_masked: { number: "Epsilon-9", name: "Fire Eaters" },
  beast_a3_crawler: { number: "Zeta-9", name: "Mole Rats" },
  beast_a3_big_moth: { number: "Theta-90", name: "Angle Grinders" },
  beast_a3_storm_arm: NU_7,
  beast_a3_gate_guard: NU_7,
};

export const unitOf = (enemy: string): Unit | null => UNITS[firstOf(enemy)] ?? null;

/** Whoever of those a room deals is one of the Foundation's people and no SCP (content/map.ts `PLAN.again`). */
export const PEOPLE_MET = ["moth", "guard", "hands", "a2_chair", "a2_security", "a2_third_chair", "a3_hands", "a3_third_chair", "a3_captain"].map((k) => enemyId(`beast_${k}`));

/** What each of the lesser-known numbers is called (2026-12-24): ours, and no title of an entry of the SCP Wiki. */
const NICKS: Readonly<Record<string, string>> = {
  beast_balloons: "Screaming Balloons",
  beast_hut: "Hen House",
  beast_gorilla: "Sorry Gorilla",
  beast_king: "Bowling King",
  beast_lizard: "Coin Lizard",
  beast_penguin: "Polite Penguin",
  beast_scout: "Pocket Squad",
  beast_a2_gull: "One More Gull",
  beast_a2_suit: "Cat in a Suit",
  beast_a3_scrap: "Flying Scrap",
  beast_squonk: "Puddle Pig",
  beast_a2_robot: "Robot of Doom",
  beast_a2_brass: "Brass Cat",
  beast_a2_ink: "Thirsty Ink",
  beast_a2_grub: "Legal Grub",
  beast_a2_hawk: "Loud Hawk",
  beast_a2_hider: "The Hider",
  beast_a2_snake: "Snake of Doors",
  beast_a3_squid: "Knocking Squid",
  beast_a3_corgi: "Enormous Corgi",
  beast_a3_goat: "Goat Skull",
  beast_a3_gator: "Same Alligator",
  beast_a3_truck: "Night Truck",
  beast_a3_crab: "Boat Crab",
};
export const nickOf = (enemy: string): string | null => NICKS[firstOf(enemy)] ?? null;
/** A thing's name with what belongs to it, as its hover is headed: his unit's number ("Fox Shield, Epsilon-11"), or what a number is called ("SCP-7598, Polite Penguin"). */
export const nameAndUnit = (enemy: string, name: string): string => {
  const more = unitOf(enemy)?.number ?? nickOf(enemy);
  return more === null ? name : `${name}, ${more}`;
};
