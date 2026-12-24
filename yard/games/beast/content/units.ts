// Which Mobile Task Force each of the soldiers is from (2026-12-24), for his hover and his page. The names and the numbers
// are the SCP wiki's own (credits: bible/story.ts). One who is in none has no row: the D-class, the staff and the Site's guards.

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

export const unitOf = (enemy: string): Unit | null => UNITS[enemy] ?? null;
/** His name with his unit's number after it, as his hover is headed: "Fox Shield, Epsilon-11". */
export const nameAndUnit = (enemy: string, name: string): string => (unitOf(enemy) === null ? name : `${name}, ${unitOf(enemy)!.number}`);
