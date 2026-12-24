// The engines, measured (docs/yard/only-skating/engines.md): the starter and six cards of one kind, fought through Act 1's
// fights on Hard by the ladder's reference player. For every card added: the fights it was in hand, the fights it was
// played in, its plays, and how often what it does happened (`LINE_EV.fired`, the event the page flashes a Style on). A
// card that never fires is not done. For every deck: fights won, health lost, turns, the share of turns she rode, the
// biggest landing's multiplier. The bare starter stands beside them.
//
//   node games/only-skating/players/engines.ts [--deck spin,hands2] [--seeds 6] [--fights a1-pilgrims,...|act2|bosses] [--eager] [--swing vertigo,wax]
//   `--deck plans`: every deck of `PLANS`, nine cards and two parts each.
//
// One process plays the decks it is given; run one process a kind for a table in minutes.

import { performance } from "node:perf_hooks";
import type { CardUid, Game, GameState, LegalAction, LogEntry } from "../../../packages/core/src/index.ts";
import { SCHEMA, cardId, caseId, contentHash, createLog, defOf, initialRun, legalAction, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { FIGHTS, STARTER, fight, part } from "../content/keys.ts";
import { LINE_EV } from "../mechanics/types.ts";
import { playerFlags } from "./forks.ts";
import { QUICK } from "./rows.ts";

/** Six cards of a kind, twice over so each kind's ten are all played, each deck a plan a person would have by the end of Act 1. */
export const ENGINES: Readonly<Record<string, readonly CardKey[]>> = {
  starter: [],
  spin: ["windmill", "blur", "overrotate", "big_spin", "vertigo", "centrifuge"],
  spin2: ["backspin", "red_mist", "storm_eye", "kinetic", "revert", "blur"],
  grind: ["handrail", "sparks", "not_a_scratch", "slow_grind", "dead_weight", "rot"],
  grind2: ["body_armour", "wax", "wallride", "gravel_rash", "powerslide", "handrail"],
  hands: ["white_knuckles", "take_the_hit", "death_grip", "let_go", "grudge", "ambidextrous"],
  hands2: ["long_game", "yank", "crash_test", "hangtime", "death_grip", "take_the_hit"],
  flip: ["sticky_feet", "switch_up", "quick_feet", "flip_out", "double_take", "deja_vu"],
  flip2: ["clean_catch", "ghost_ride", "kitchen_sink", "everything_at_once", "sticky_feet", "quick_feet"],
};

/** Nine cards and two parts of a plan, as a run that found it holds them at Act 2's boss: each kind of trick, the long ride, and the pool page's own decks (docs/yard/only-skating/pool.md, "Nine decks"). */
export const PLANS: Readonly<Record<string, { readonly cards: readonly CardKey[]; readonly parts: readonly PartKey[] }>> = {
  spins: { cards: ["frontside_180", "three_sixty", "windmill", "blur", "overrotate", "big_spin", "vertigo", "red_mist", "storm_eye"], parts: ["bell_metal_bearings", "marble_bearings"] },
  big: { cards: ["three_sixty", "overrotate", "carve", "kinetic", "cover_shot", "did_you_see_that", "blur", "where_am_i", "backspin"], parts: ["bell_metal_bearings", "marble_bearings"] },
  flips: { cards: ["kickflip", "double_flip", "sticky_feet", "quick_feet", "showboat", "clean_catch", "double_take", "tre_flip", "nightmare_flip"], parts: ["bolts", "brass_kicktail"] },
  grinds: { cards: ["handrail", "darkslide", "caveman", "jersey_barrier", "axle_stall", "layback", "bluntslide", "ledge_hog", "sparks"], parts: ["organ_trucks", "toe_caps"] },
  grips: { cards: ["hang_on", "long_game", "roast_beef", "break_a_leg", "hold_tight", "late_grab", "ambidextrous", "look_no_hands", "death_grip"], parts: ["grip_tape_halo", "slate_tape"] },
  ride: { cards: ["let_it_ride", "any_second_now", "slow_grind", "handrail", "barricade", "hurricane", "chicken", "hangtime", "bomb_the_hill"], parts: ["long_ride_home", "pit_pass"] },
  slam: { cards: ["slam_section", "loose_board", "hospital_flip", "hospital_flip", "drop_in", "disaster", "crash_test", "take_the_hit", "handplant"], parts: ["swellbow", "knee_pads"] },
  purse: { cards: ["energy_drink", "put_money_on_it", "hush_money", "lunch_money", "photo_incentive", "cover_shot", "whiplash_claim", "money_talks", "double_flip"], parts: ["bail_money", "sponsors_sticker"] },
  hand: { cards: ["show_off", "juggling_act", "hold_my_drink", "blindside", "call_it_a_night", "curl_up", "too_cool", "easy_come", "eat_it"], parts: ["cargo_shorts", "thin_soles"] },
  twelve: { cards: ["victory_lap", "muscle_memory", "scout", "long_game", "white_knuckles", "switch_up", "sweep_the_spot", "manual", "overrotate"], parts: ["razor_tail", "worn_in_deck"] },
  quickfire: { cards: ["hair_trigger", "getting_warmer", "stomp", "cannonball", "big_spin", "on_a_roll", "broken_record", "kinetic", "kick_out"], parts: ["cleaver", "double_set"] },
  endless: { cards: ["slow_grind", "hung_up", "no_comply", "backspin", "run_it_back", "broken_record", "bluntslide", "stunt_double", "not_yet"], parts: ["best_trick_medal", "long_ride_home"] },
  burner: { cards: ["push", "shrapnel", "easy_come", "powerslide", "bank_it", "kitchen_sink", "too_easy", "everything_is_a_ledge", "overrotate"], parts: ["sawdust", "worn_in_deck"] },
  never: { cards: ["noise_complaint", "rot", "rail_burn", "axle_stall", "hurricane", "shrapnel", "ledge_hog", "let_it_ride", "hangtime"], parts: ["pit_pass", "training_wheels"] },
  crowd: { cards: ["say_yes", "crowd_surf", "tough_crowd", "barricade", "dominoes", "cannonball", "come_at_me", "duck", "when_in_rome"], parts: ["crossed_ledger", "pit_pass"] },
  blood: { cards: ["seeing_stars", "primo", "break_a_leg", "sleep_when_youre_dead", "take_the_hit", "gravel_rash", "rail_burn", "where_am_i", "full_send"], parts: ["knee_pads", "blood_tape"] },
  styles: { cards: ["steeze", "encore", "impossible", "windmill", "vertigo", "no_pads", "pop_out", "fingerflip", "say_your_prayers"], parts: ["pro_model", "worn_in_deck"] },
};

/** Act 1's fights but its boss. */
const ACT1 = Object.keys(FIGHTS).filter((k) => FIGHTS[k]!.act === 1 && FIGHTS[k]!.tier !== "boss");

type Count = { hand: number; fights: number; plays: number; fired: number; firedFights: number; sum: number };
export type DeckRead = {
  readonly deck: string;
  readonly fights: number;
  readonly won: number;
  readonly lost: number;
  readonly turns: number;
  readonly rode: number;
  readonly plays: number;
  readonly cards: Readonly<Record<string, Count>>;
};

const flat = (es: readonly LogEntry[]): LogEntry[] => es.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** One deck through the fights on `seeds` shuffles. `eager`: she plays a Style (every one, or the one named) the moment she can pay for it; `never`: a card that is a Pebble in her deck, so it is drawn and does nothing. The two beside each other say what a Style is worth and whether the player is right to hold it. */
export function measure(game: Game, name: string, fights: readonly string[], seeds: number, eager: boolean | string = false, never: string | null = null): DeckRead {
  const added = ENGINES[name] ?? PLANS[name]?.cards;
  if (added === undefined) throw new Error(`no deck ${name}: ${[...Object.keys(ENGINES), ...Object.keys(PLANS)].join(", ")}`);
  const bot = makeBot(game, parseFlags(["--game", "only-skating", ...playerFlags("reference"), ...(name in PLANS ? QUICK : [])]).spec);
  const cards: Record<string, Count> = Object.fromEntries(added.map((k) => [k, { hand: 0, fights: 0, plays: 0, fired: 0, firedFights: 0, sum: 0 }]));
  const all = { fights: 0, won: 0, lost: 0, turns: 0, rides: 0, plays: 0 };
  for (const f of fights) {
    for (let k = 1; k <= seeds; k++) {
      const run = initialRun(game, {
        seed: seed(k * 7919 + f.length), difficulty: "hard", forced: {}, hp: game.content.economy.maxHp, gold: 99, relics: (PLANS[name]?.parts ?? []).map(part), flags: [],
        deck: [...STARTER, ...added].map((c) => ({ card: c === never ? game.content.hardJunk! : cardId(c), upgraded: false, tier: 0 })),
      });
      run.act = FIGHTS[f]!.act;
      let state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
      startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(fight(f) as string), soured: false, street: null });
      bot.reset();
      const seen = new Set<string>();
      const played = new Set<string>();
      const did = new Set<string>();
      const keyOf = (uid: CardUid): string | null => {
        const c = state.run.deck[uid]?.card as string | undefined;
        return c !== undefined && cards[c] !== undefined ? c : null;
      };
      for (let i = 0; i < 2000 && state.screen.screen === "encounter"; i++) {
        for (const h of state.screen.enc.piles.hand) {
          const c = keyOf(h.uid);
          if (c !== null) seen.add(c);
        }
        const o = observe(game, state);
        const nameOf = (l: LegalAction): string | null => (l.action.t === "play" ? (defOf(game, state.run, l.action.card).id as string) : null);
        const style = eager === false ? undefined : o.legal.find((l) => l.action.t === "play" && (eager === true ? defOf(game, state.run, l.action.card).type === "habit" : nameOf(l) === eager));
        const legal = style ?? legalAction(game, state, bot.decide(o, publicModel(game, state)).key);
        if (legal === null) throw new Error("the player chose what is not legal");
        const a = legal.action;
        if (a.t === "play") {
          all.plays++;
          const c = keyOf(a.card);
          if (c !== null) {
            cards[c]!.plays++;
            played.add(c);
          }
        }
        if (a.t === "endTurn") {
          all.turns++;
          if (!String(legal.key).includes("land")) all.rides++;
        }
        const r = step(game, state, a, { events: true });
        if (!r.ok) throw new Error("a legal action was rejected");
        for (const e of flat(r.events as unknown as LogEntry[])) {
          if (!("e" in e) || e.e !== "mech" || e.ev !== LINE_EV.fired || e.about?.card === undefined) continue;
          const c = keyOf(e.about.card);
          if (c === null) continue;
          cards[c]!.fired++;
          cards[c]!.sum += e.n;
          did.add(c);
        }
        state = r.state;
      }
      all.fights++;
      if (state.screen.screen !== "over") all.won++;
      all.lost += game.content.economy.maxHp - Math.max(0, state.run.hp);
      for (const c of seen) cards[c]!.hand++;
      for (const c of played) cards[c]!.fights++;
      for (const c of did) cards[c]!.firedFights++;
    }
  }
  return { deck: name, fights: all.fights, won: all.won, lost: all.lost / all.fights, turns: all.turns / all.fights, rode: all.rides / Math.max(1, all.turns), plays: all.plays / Math.max(1, all.turns), cards };
}

/** The table a person reads. */
export function tableOf(r: DeckRead): string {
  const head = `${r.deck}: ${r.fights} fights, ${r.won} won, ${r.lost.toFixed(1)} health lost, ${r.turns.toFixed(1)} turns, rode ${Math.round(100 * r.rode)}%, ${r.plays.toFixed(1)} plays a turn`;
  const rows = Object.entries(r.cards).map(([k, c]) => `  ${k.padEnd(20)} in hand ${String(c.hand).padStart(3)}  played in ${String(c.fights).padStart(3)}  plays ${String(c.plays).padStart(4)}  fired ${String(c.fired).padStart(4)} in ${String(c.firedFights).padStart(3)}  by ${c.sum}`);
  return [head, ...rows].join("\n");
}

if (process.argv[1]?.endsWith("players/engines.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  const named = arg("--deck");
  const decks = named === "plans" ? Object.keys(PLANS) : (named?.split(",") ?? Object.keys(ENGINES));
  const seeds = Number(arg("--seeds") ?? 6);
  const swing = arg("--swing")?.split(",");
  const at = arg("--fights");
  const fights = at === undefined ? ACT1 : at === "bosses" ? Object.keys(FIGHTS).filter((k) => FIGHTS[k]!.tier === "boss" && FIGHTS[k]!.act !== 4) : /^act\d$/.test(at) ? Object.keys(FIGHTS).filter((k) => `act${FIGHTS[k]!.act}` === at) : at.split(",");
  // Each card named: the same fights with it played at once, never, and as the player would.
  for (const k of swing ?? []) {
    const has = (d: string): boolean => (ENGINES[d] ?? PLANS[d]!.cards).includes(k as CardKey);
    const deck = decks.find(has) ?? [...Object.keys(ENGINES), ...Object.keys(PLANS)].find(has)!;
    const [now, no, own] = [measure(pack, deck, fights, seeds, k), measure(pack, deck, fights, seeds, false, k), measure(pack, deck, fights, seeds)];
    const read = (r: DeckRead): string => `${r.won}/${r.fights} won, ${r.lost.toFixed(1)} lost, ${r.turns.toFixed(1)} turns`;
    console.log(`${k.padEnd(14)} in ${deck.padEnd(7)} at once ${read(now)} | never ${read(no)} | hers ${read(own)}, played in ${own.cards[k]!.fights} of ${own.cards[k]!.hand}`);
  }
  for (const d of swing === undefined ? decks : []) {
    const t0 = performance.now();
    console.log(`${tableOf(measure(pack, d, fights, seeds, process.argv.includes("--eager")))}\n  (${Math.round((performance.now() - t0) / 1000)} s)`);
  }
}
