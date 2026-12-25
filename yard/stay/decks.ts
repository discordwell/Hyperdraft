// Decks for the trials of decide:stay: told ones, those brought to each act's end (client/doors.ts), and the strongest player's boards at Act 3's first fight.
import { existsSync, readFileSync } from "node:fs";
import { deck } from "./lib.ts";
const S = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const w = (s: string) => s.split(" ");
const T = (name: string, act: number, cards: string, parts: string, hp: number, maxHp: number, coin: number) => ({ name, act, cards: w(cards), parts: parts === "" ? [] : w(parts), hp, maxHp, coin });
export const ACT1 = [
  { name: "start", act: 1, cards: S, hp: 62, maxHp: 70, coin: 90 },
  { name: "start+2", act: 1, cards: [...S, "kickflip", "three_sixty"], hp: 62, maxHp: 70, coin: 90 },
  { name: "start+4", act: 1, cards: [...S, "kickflip", "three_sixty", "rail_ride", "stalefish"], hp: 58, maxHp: 70, coin: 90 },
];
export const ACT2 = [
  T("hands", 2, "ollie ollie_180 ollie_flip brace brace five_o nose_grab boneless+ pebble fingerflip windmill blur stalefish deja_vu three_sixty body_varial", "worn_in_deck slate_tape can_of_worms wire_pads", 77, 85, 21),
  T("grind", 2, "ollie ollie_180 ollie_flip brace five_o nose_grab boneless+ pebble long_game white_knuckles+ kickflip vertigo white_knuckles ledge_hog duck", "worn_in_deck slate_tape can_of_worms", 66, 70, 170),
  T("mix", 2, "ollie ollie ollie_180+ ollie_flip brace brace five_o nose_grab boneless+ pebble hung_up dead_weight stunt_double big_spin dead_weight scout slow_grind", "worn_in_deck organ_trucks can_of_worms", 66, 70, 190),
  T("told", 2, "ollie ollie_180+ ollie_flip brace brace five_o nose_grab boneless+ pebble long_rail kickflip rail_ride three_sixty+ mixtape hang_on", "", 62, 70, 90),
];
export const ACT3 = [
  T("hands3", 3, "ollie_180 ollie_flip brace five_o nose_grab boneless+ pebble stalefish deja_vu long_rail scout long_rail+ sticky_feet manual body_armour+ sticky_feet long_rail+ long_rail", "worn_in_deck slate_tape can_of_worms wire_pads strongbox crossed_ledger", 80, 85, 198),
  T("grind3", 3, "ollie_flip five_o nose_grab pebble white_knuckles+ kickflip vertigo white_knuckles ledge_hog+ duck deja_vu take_the_hit long_rail+ barricade rail_burn blur", "worn_in_deck slate_tape can_of_worms strongbox bail_money", 64, 70, 97),
  T("mix3", 3, "ollie ollie_180+ ollie_flip brace five_o nose_grab pebble dead_weight stunt_double dead_weight scout slow_grind chicken come_at_me long_rail double_take+ stomp three_sixty+ come_at_me triple_flip come_at_me look_no_hands", "worn_in_deck organ_trucks can_of_worms strongbox", 68, 70, 39),
];
/** The strongest player's own boards at the first fight of Act 3. */
export function boards3(file = process.env["BOARDS3"] ?? "stay/first3.json"): any[] {
  if (!existsSync(file)) return [];
  return JSON.parse(readFileSync(file, "utf8")).map((b: any) => ({ name: b.id, act: 3, cards: b.deck, parts: b.relics, hp: Math.max(b.hp, 55), maxHp: 70, coin: 120, mech: b.mech }));
}
export function runOf(t: any, extra: { cards?: string[]; parts?: string[]; drop?: string[] } = {}): any {
  const parts = [...(t.parts ?? []).filter((p: string) => !(extra.drop ?? []).includes(p)), ...(extra.parts ?? []).filter((p) => !(t.parts ?? []).includes(p))];
  const run: any = deck({ name: t.name, act: t.act, cards: [...t.cards, ...(extra.cards ?? [])], parts, hp: t.hp, maxHp: t.maxHp, coin: t.coin });
  if (t.mech?.debt) run.mech.debt = structuredClone(t.mech.debt);
  if (t.mech?.line) { const l = structuredClone(t.mech.line); l.notches = {}; run.mech.line = l; }
  return run;
}
export const FIGHTS_OF: Record<number, string[]> = { 1: ["a1-pilgrims", "a1-hung", "a1-again", "a1-label"], 2: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees", "a2-seal"], 3: ["a3-first-brooms", "a3-first-play", "a3-next", "a3-seen"] };
