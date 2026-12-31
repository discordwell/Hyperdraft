// A door to each boss: `?start=<fight>` ("a1-boss") opens a run on its act's map with the road walked and only his stop
// open, a deck and parts such as a run brings there on Hard (the shell's `Engine.starts`). One for every boss the content
// lists, a way Lord Alabaster fights among them, so a new one has his with no line here. For whoever tries one: nothing on
// the page leads to it, and it is nobody's run, never saved or counted. Every other fight has one too (`ROOMS`,
// 2026-12-31): the same run, before the last stop of its kind on the road, and that fight waits there.

import type { ActNo, CaseId, Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, cardId, contentHash, initialRun, legalActions, makeMap, relicId, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { BOSSES, FIGHTS, fight } from "../content/keys.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { BlessingId, DebtRun } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";

/**
 * The debt's run state as a run's stops leave it (types.ts `DebtRun`): the blessings `paid` first, each debt let go by a
 * feat; then those she `owes`, each a debt still owed. Each is taken in the act its place in that order
 * gives, as many an act as the act's cap (`perAct`), so the run bar's places by act fill as a run fills them.
 */
export function owing(g: Game, owes: readonly BlessingId[], paid: readonly BlessingId[] = []): DebtRun {
  const perAct = Math.max(1, debtTuning(g).perAct);
  const blessings = [...paid, ...owes].map((id, i) => ({ id, god: blessingDef(id).god, act: 1 + Math.floor(i / perAct), debt: i + 1 }));
  return {
    blessings,
    owed: blessings.slice(paid.length).map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: b.act, from: "stash" as const })),
    letGo: blessings.slice(0, paid.length).map((b) => b.debt),
    seen: [],
    nextId: blessings.length + 1,
    offer: null,
    offers: [],
  };
}

/** What a run brings to the end of an act: her health, her coin, her cards ("+" for a fixed one), her parts, and the gods' gifts, each paid for. */
type Brought = { readonly hp: number; readonly maxHp: number; readonly gold: number; readonly cards: string; readonly parts: string; readonly gifts: string };

/** What three of the careful player's runs on Hard (players/rows.ts) stood at each act's end with: one built on Hands, one on Grind and one on a bit of everything. */
const BROUGHT: Readonly<Record<ActNo, readonly Brought[]>> = {
  1: [
    { hp: 49, maxHp: 85, gold: 21, cards: "ollie ollie_180 ollie_flip brace brace five_o nose_grab boneless+ pebble fingerflip windmill blur stalefish deja_vu three_sixty body_varial", parts: "worn_in_deck slate_tape can_of_worms wire_pads", gifts: "regrowth again" },
    { hp: 55, maxHp: 70, gold: 170, cards: "ollie ollie_180 ollie_flip brace five_o nose_grab boneless+ pebble long_game white_knuckles+ kickflip vertigo white_knuckles ledge_hog duck", parts: "worn_in_deck slate_tape can_of_worms", gifts: "loophole afterglow" },
    { hp: 56, maxHp: 70, gold: 190, cards: "ollie ollie ollie_180+ ollie_flip brace brace five_o nose_grab boneless+ pebble hung_up dead_weight stunt_double big_spin dead_weight scout slow_grind", parts: "worn_in_deck organ_trucks can_of_worms", gifts: "more again" },
  ],
  2: [
    { hp: 85, maxHp: 85, gold: 198, cards: "ollie_180 ollie_flip brace five_o nose_grab boneless+ pebble stalefish deja_vu long_rail scout long_rail+ sticky_feet manual body_armour+ sticky_feet long_rail+ long_rail", parts: "worn_in_deck slate_tape can_of_worms wire_pads strongbox notched_deck crossed_ledger", gifts: "regrowth again frenzy upTheSleeve" },
    { hp: 64, maxHp: 70, gold: 97, cards: "ollie_flip five_o nose_grab pebble white_knuckles+ kickflip vertigo white_knuckles ledge_hog+ duck deja_vu take_the_hit long_rail+ barricade rail_burn blur", parts: "worn_in_deck slate_tape can_of_worms strongbox bail_money notched_deck", gifts: "loophole afterglow" },
    { hp: 68, maxHp: 70, gold: 39, cards: "ollie ollie_180+ ollie_flip brace five_o nose_grab pebble dead_weight stunt_double dead_weight scout slow_grind chicken come_at_me long_rail double_take+ stomp three_sixty+ come_at_me triple_flip come_at_me look_no_hands", parts: "worn_in_deck organ_trucks can_of_worms strongbox notched_deck", gifts: "more again" },
  ],
  3: [
    { hp: 60, maxHp: 60, gold: 108, cards: "five_o nose_grab pebble deja_vu long_rail+ sticky_feet body_armour+ sticky_feet long_rail+ deja_vu ledge_hog+ rail_ride long_rail+ getting_warmer drop_in stalefish stalefish nosebone+ getting_warmer", parts: "worn_in_deck slate_tape can_of_worms wire_pads strongbox notched_deck crossed_ledger thin_soles shrine_nose organ_trucks shopping_cart", gifts: "regrowth again frenzy upTheSleeve" },
    { hp: 70, maxHp: 70, gold: 129, cards: "ollie_flip nose_grab pebble white_knuckles+ white_knuckles ledge_hog+ duck deja_vu long_rail+ rail_burn hair_trigger stalefish+ stomp everything_is_a_ledge+ look_no_hands slam_section sticky_feet three_sixty", parts: "worn_in_deck slate_tape can_of_worms strongbox bail_money notched_deck double_set organ_trucks", gifts: "loophole afterglow" },
    { hp: 68, maxHp: 70, gold: 320, cards: "ollie_flip brace five_o nose_grab pebble dead_weight+ stunt_double dead_weight+ scout slow_grind+ chicken come_at_me long_rail double_take+ stomp run_it_back curl_up hung_up rail_ride layback", parts: "worn_in_deck organ_trucks can_of_worms strongbox notched_deck double_set bolts all_nighter", gifts: "more again" },
  ],
  4: [
    { hp: 60, maxHp: 60, gold: 228, cards: "five_o nose_grab pebble deja_vu long_rail+ sticky_feet body_armour+ sticky_feet long_rail+ deja_vu ledge_hog+ rail_ride long_rail+ getting_warmer drop_in stalefish+ nosebone+ getting_warmer encore muscle_memory", parts: "worn_in_deck slate_tape can_of_worms wire_pads strongbox notched_deck crossed_ledger thin_soles shrine_nose organ_trucks shopping_cart twin_tail", gifts: "regrowth again frenzy upTheSleeve" },
    { hp: 66, maxHp: 70, gold: 232, cards: "ollie_flip nose_grab pebble white_knuckles+ white_knuckles ledge_hog+ duck deja_vu long_rail+ rail_burn hair_trigger stalefish+ stomp everything_is_a_ledge+ slam_section three_sixty encore+", parts: "worn_in_deck slate_tape can_of_worms strongbox bail_money notched_deck double_set organ_trucks twin_tail", gifts: "loophole afterglow" },
    { hp: 68, maxHp: 70, gold: 425, cards: "ollie_flip five_o nose_grab pebble dead_weight+ stunt_double dead_weight+ scout slow_grind+ chicken come_at_me long_rail+ double_take+ stomp run_it_back+ curl_up hung_up rail_ride", parts: "worn_in_deck organ_trucks can_of_worms strongbox notched_deck double_set bolts all_nighter twin_tail", gifts: "more again" },
  ],
};

const words = (s: string): readonly string[] => s.split(" ");

/** The act's map with a road walked to its end, off the undercity, or to the last stop of the `kind` a fight stands at (`waits`): that stop alone is open. */
function walked(run: RunState, waits?: { readonly kind: string; readonly case: CaseId }): NonNullable<RunState["map"]> {
  const made = makeMap(game, run), found = waits === undefined ? undefined : made.stops.findLast((s) => (s.kind as string) === waits.kind && made.stops.some((x) => x.to.includes(s.id)));
  const map = found === undefined ? made : { ...made, stops: made.stops.map((s) => (s === found ? { ...s, case: waits!.case } : s.to.includes(found.id) ? { ...s, to: [found.id] } : s)) };
  const last = map.stops.find((s) => (found === undefined ? s.kind === LAST_STOP : s.id === found.id))!;
  const road: (typeof map.stops)[number][] = [];
  for (let to = last; ; to = road[0]!) {
    const from = map.stops.filter((s) => s.to.includes(to.id)).sort((a, b) => Number(a.detour === true) - Number(b.detour === true))[0];
    if (from === undefined) break;
    road.unshift(from);
  }
  const taken = road.map((s) => s.id);
  return { ...map, at: taken.at(-1) ?? null, taken, passed: map.stops.filter((s) => s !== last && !taken.includes(s.id)).map((s) => s.id) };
}

/** A run that stands before a fight: a boss's at the act's end, any other's at the last stop of its kind. */
export function atDoor(key: string, of: number): GameState {
  const { act, tier } = FIGHTS[key]!, boss = BOSSES[key] !== undefined, all = BROUGHT[act], brought = all[of % all.length]!;
  const run = initialRun(game, {
    seed: seed(of),
    difficulty: "hard",
    ...(boss ? { deal: { places: { [act]: { boss: fight(key) } }, last: [] } } : {}),
    deck: words(brought.cards).map((c) => ({ card: cardId(c.replace("+", "")), upgraded: c.endsWith("+"), tier: c.endsWith("+") ? 1 : 0 })),
    relics: words(brought.parts).map(relicId),
    hp: brought.hp,
    gold: brought.gold,
  });
  run.act = act;
  run.maxHp = brought.maxHp;
  run.mech = { ...run.mech, [DEBT]: owing(game, [], words(brought.gifts) as readonly BlessingId[]) as never };
  run.map = boss ? walked(run) : walked(run, { kind: tier === "elite" ? "hard" : "fight", case: fight(key) });
  run.day = Math.max(...run.map.taken.map((id) => run.map!.stops.find((s) => s.id === id)!.row)) + 2;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  // What the gods offer at the Rest before him is walked past: she has her gifts.
  const past = legalActions(game, state).find((l) => l.action.t === "mech" && l.action.payload === "walk");
  const out = past === undefined ? null : step(game, state, past.action);
  return out?.ok === true ? out.state : state;
}

export const DOORS: Readonly<Record<string, (of: number) => GameState>> = Object.fromEntries(Object.keys(BOSSES).map((key) => [key, (of: number) => atDoor(key, of)]));
export const ROOMS: typeof DOORS = Object.fromEntries(Object.keys(FIGHTS).filter((key) => BOSSES[key] === undefined).map((key) => [key, (of: number) => atDoor(key, of)]));
