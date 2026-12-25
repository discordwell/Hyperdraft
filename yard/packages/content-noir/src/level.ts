// How hard Acts 2 and 3 are, in one place. A fight's file says who is in it and prints his numbers; here they are raised,
// by the act and by who he is: one of the ordinary people, a hard case's own man, or the act's boss. Act 1 stays as its
// files print it.
//
//   LEVEL  what Hard makes of a man's health, of each of his hits, and of what a step of his case asks
//   REGULAR  what Regular makes of each of his hits
//   GROWS  the health the days add, for whoever is walked in on late, on both settings (core `CaseDef.grows`)
//   LAST BLOWS  on Hard whoever shows a blow as an ordinary case closes lands it first, and as some hard ones do (core `CaseDef.lastBlows`)
//   STEPS_IN  what whoever comes into a case of Act 3 later does as he comes, on Hard (core `EnemySlot.hardOnIn`)
//   MEANWHILE  what the man of a hard case hits for, on Hard, with a move that only gets him ready (a boss: his own, in MEN)
//   HARD   what else Hard adds, in every act (economy.ts)
//
// Every number a player reads is the raised one: a hit is the move's effect, and on Hard its `hardEffect` (core), so the
// figure over his head, his words and the wiki all come from it. A number that a fight's rule says in its line ("8 for
// each") is the rule's own on both settings, in the fight's file, and is not raised here (MEN).

import type { ActionDef, Amount, CaseDef, Economy, Effect, EnemyDef, Growth, NonEmpty, Op, PatternDef, SymbolsGoal } from "@yard/core";
import { apply, attack, player, takesOff } from "./dsl.ts";

/** Times what is printed: his health, each hit, and the symbols each step asks. */
type Level = { readonly hp: number; readonly hit: number; readonly asks: number };
type Who = "ordinary" | "hard" | "boss";

/**
 * Act 3's ordinary people since 2026-12-25 (docs/yard/four-dollars/hard-round-2.md, "Counted, and the step after it"): a step of
 * theirs asks a symbol more and a blow is heavier, both at once. A heavier blow alone goes past a strong deck, which is through
 * before it lands. The rest stays: more in Act 2 falls on a first run's deck, and more in every hard case of Act 3 bought half a
 * turn and no health.
 */
export const LEVEL: Readonly<Record<2 | 3, Readonly<Record<Who, Level>>>> = {
  2: {
    ordinary: { hp: 1, hit: 1.5, asks: 1.5 },
    hard: { hp: 1.2, hit: 1.4, asks: 1.2 },
    boss: { hp: 1.15, hit: 1.2, asks: 1.15 },
  },
  3: {
    ordinary: { hp: 1.28, hit: 1.92, asks: 1.75 },
    hard: { hp: 1.4, hit: 1.45, asks: 1.25 },
    boss: { hp: 1.3, hit: 1.15, asks: 1.15 },
  },
};

/**
 * Regular's row: times each printed hit of everybody in the act, ordinary, hard and boss, and never above what Hard makes of the
 * same hit (`LEVEL`, `MEN`). His health, what a step asks and the rooms stay as printed there. Since 2026-12-25 (docs/yard/four-dollars/level.md,
 * "Regular, the blows of Acts 2 and 3"): six ordinary cases of ten there cost a first run nothing.
 */
export const REGULAR: Readonly<Record<2 | 3, number>> = { 2: 1.4, 3: 1.5 };

/** A deck is stronger each day, and so is everybody in a case. In a hard case only its own man is; a boss has his day, and no other. */
export const GROWS: Readonly<Record<2 | 3, Readonly<Partial<Record<Who, Growth>>>>> = {
  2: { ordinary: { days: [2, 9], healthBps: [12500, 20000] }, hard: { days: [2, 9], healthBps: [10000, 20000] } },
  3: { ordinary: { days: [2, 9], healthBps: [10000, 14000] }, hard: { days: [2, 9], healthBps: [10000, 14000] } },
};

/**
 * 2026-12-25 (docs/yard/four-dollars/level.md, Between the fights): a Rest heals the same on both settings (`restHeal` in
 * economy.ts). From Act 2 on a closed case heals nothing, on both too (`healAfterCase` in act2/act.ts and act3/act.ts).
 */
export const HARD: Economy["hard"] = { leadLifespan: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 9, largestStepExtra: 0, waveEarlier: 1 };

/** A hard case has no free turn in it on Hard: he pours, prays or puts his guard up, and hits for this much with it. A move that brings somebody, and one that is a rest, stays what it is. */
const MEANWHILE: Readonly<Record<2 | 3, number>> = { 2: 6, 3: 12 };

/**
 * Whoever comes into a case of Act 3 on Hard does something as he comes, so he has done it however soon he is down. It is
 * never a blow (the owner, 2026-12-06: those who come in "should not attack right away"). The sign of who comes says it
 * the turn before. One a wave (core `EnemySlot.hardOnIn`).
 */
const STEPS_IN: Readonly<Record<string, Effect>> = {
  // A guest has a page of yours with him, and a Mover carries one out. An usher says hush. A lamplighter holds the lamp on you.
  guest_from_below: [takesOff(1)], the_bailiffs_mover: [takesOff(1)], usher: [apply("shaken", 2, player)], lamplighter: [apply("exposed", 2, player)],
};

/** Times what a room does to you by itself: cold water, a fall. Nobody stands in those rooms, so it is all there is. */
const ROOM = 1.3;

type Own = Partial<Pick<Level, "hp" | "hit">> & { readonly meanwhile?: number };
const held = (ids: readonly string[], own: Own): Record<string, Own> => Object.fromEntries(ids.map((id) => [id, own]));

/** People with a level of their own, over their row's. */
export const MEN: Readonly<Record<string, Own>> = {
  // The line that is read before the first card says what he hits for, 8 for each you owe.
  mr_pope: { hit: 1 },
  // He never swings, and pulling a plug is no blow.
  cyril_voss: { meanwhile: 0 },
  // To be kept alive, or not to be hit at all.
  agnes_bloor: { hp: 1, hit: 1 }, ore_car_man: { hp: 1, hit: 1 }, jimmy_zelenko: { hp: 1, hit: 1 }, miss_vera_toole: { hp: 1, hit: 1 }, old_tuesday: { hp: 1, hit: 1 },
  // His health is traded for yours.
  man_in_the_glass: { hp: 1 },
  // Any symbol goes on him too once he has been told, so he stands longer than the rest of his row (dsl.ts `defeatOrLay`).
  soldier_dace: { hp: 1.3, hit: 1.3, meanwhile: 12 },
  // What they gather up as they go, or who comes to them, does the rest.
  lonnie_pike: { hp: 1.3, hit: 1.25 }, mayor_hale_special: { hp: 1.1, hit: 1.65 }, amos_crale: { hp: 1.3, meanwhile: 18 },
  // Beaten, he ends his case, and a strong deck needs no more than that: they stand longer, and what they do lands. Your Block only half stops Lott, so he hits for a little less than his row.
  ezra_lott: { hp: 1.9, hit: 1.4 }, valentine_orr: { hp: 1.8 }, penhallow: { hp: 2.1, hit: 1.4 },
  // Felled together on turn 2 or 3 they left nobody to spend a card on, and the room asked nothing. Now somebody still stands on turn 3, and the steps are as quick a way out.
  usher_at_the_station: { hp: 1.92, hit: 1.6 }, guy_merrill: { hp: 1.92 },
  // She takes your health herself; her men need not.
  orderly: { hp: 1, hit: 1 },
  // The room asks its question on turn 1 or 2, and a man you leave on his feet is worth health to you: so his blow has to be felt.
  deep_shift: { hit: 1.8 },
  // Six asleep, and she is the seventh.
  matron_pruce: { hp: 2, hit: 1.15 },
  // Alone at the end, or slow to start: a deck has time for them.
  benny_lusk: { hp: 1.5, hit: 1.5 }, gus: { hp: 1.4, hit: 1.7, meanwhile: 14 }, mayor_hale: { hp: 1.25, hit: 1.4, meanwhile: 10 }, graves: { hit: 1.6, meanwhile: 18 },
  // Each piece you carried in turns one of his moves into a small one, so the small ones have to count, and so does what he does behind the glass. His was the cheapest of the last three.
  ashworth: { hit: 2, meanwhile: 16 },
  // Who stands beside a boss: the boss is the fight.
  ...held(["caspar_lund_masked", "big_sal_masked", "the_conductor", "gallery_guest", "nell_asleep", "doc_asleep", "rosa_asleep", "tuesday_asleep", "ida_asleep"], { hp: 1.1, hit: 1.4 }),
  // People whose rooms are dear already.
  ...held(["dedrick_loom", "night_sorter", "guest_on_the_stairs"], { hit: 1.4 }),
  // The usher stands at the Croupier's table, in the Reading Room and in the house itself, where runs end already.
  ...held(["usher", "man_in_gray"], { hit: 1.6 }),
  // The windows mend him, so more health is only more turns: he is sharper instead, and so is the man at the top of the Incline, who hits from behind his friends too.
  ashworth_in_court: { hp: 1.1, hit: 1.75 }, ashworth_at_the_top: { hit: 1.75, meanwhile: 18 },
};

const times = (n: number, k: number): number => (n <= 0 ? n : Math.max(1, Math.round(n * k)));

const whoOf = (e: EnemyDef): Who => (e.role === "boss" ? "boss" : e.role === "elite" ? "hard" : "ordinary");

/** A plain hit is raised. One that counts something ("10, and 6 for every man you've beaten") is the fight's own. */
const raised = (amount: Amount, k: number): Amount => (typeof amount === "number" ? times(amount, k) : amount);

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** What a move does at a level: its hits raised, and the Block it puts up as his health is. */
function harder(effect: Effect, hit: number, hp: number): Effect {
  return effect.map((o): Op => {
    if (o.op === "attack") return { ...o, amount: raised(o.amount, hit) };
    if (o.op === "damage" && o.target.sel === "player") return { ...o, amount: raised(o.amount, hit) };
    if (o.op === "gainBlock") return { ...o, amount: times(o.amount, hp) };
    if (o.op === "if") return { ...o, then: harder(o.then, hit, hp), else: harder(o.else, hit, hp) };
    return o;
  });
}

/** A move that hits nobody: it makes somebody on his side stronger, or your deck or your case worse. */
const onlyGetsReady = (effect: Effect): boolean =>
  effect.length > 0 && effect.every((o) => o.op === "advance" || o.op === "rewriteStep" || o.op === "gainBlock" || o.op === "addJunk" || (o.op === "applyStatus" && o.status === "grit"));

function harderMoves(pattern: PatternDef, hit: number, hp: number, meanwhile = 0, regular = 1): PatternDef {
  // What he is at as you walk in is on turn 1, and nobody swings on it.
  const walkedInOn = pattern.atIt !== true ? null : pattern.opener[0] ?? (pattern.then.kind === "cycle" ? pattern.then.order[0] : null);
  // Nor on one that is no part of his order: he is at it as you walk in on Hard (core `EnemySlot.hardAtIt`), or his room calls for it.
  const inOrder = new Set([...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action)), ...pattern.swaps.map((s) => s.to)]);
  const actions = pattern.actions.map((a): ActionDef => {
    // A move with numbers of its own for Hard keeps them, and what it does on Regular (dsl.ts `onHard`): its fight's line gives them.
    const raisedMove = harder(a.effect, hit, hp);
    const effect = a.hardEffect ?? (meanwhile > 0 && a.id !== walkedInOn && inOrder.has(a.id) && onlyGetsReady(a.effect) ? [attack(meanwhile), ...raisedMove] : raisedMove);
    if (same(effect, a.effect)) return a;
    const onRegular = a.hardEffect === undefined ? harder(a.effect, Math.min(regular, hit), 1) : a.effect;
    return { ...a, effect: onRegular, hardEffect: effect };
  }) as unknown as NonEmpty<ActionDef>;
  return { ...pattern, actions };
}

/** One of an act's people at the act's level on Hard; on Regular his hits alone are raised. */
export function levelled(e: EnemyDef, act: 2 | 3): EnemyDef {
  const who = whoOf(e);
  const { hp, hit, meanwhile } = { ...LEVEL[act][who], meanwhile: who === "hard" ? MEANWHILE[act] : 0, ...MEN[e.id] };
  // HARD gives a hard case's man and a boss a tenth more; the table's figure is the whole of it.
  const whole = who === "ordinary" ? times(e.hp, hp) : Math.max(1, Math.round((e.hp * hp * 10000) / HARD.eliteBossHp));
  return { ...e, hardBaseHp: whole, pattern: harderMoves(e.pattern, hit, hp, meanwhile, REGULAR[act]) };
}

/**
 * Every step in it, and every one that a move of somebody's puts in its place, asks more on Hard. One that asks a single
 * symbol is a single thing (a knock, a voter), and one that pays men off is paid by the man.
 */
function askingMore<T>(x: T, k: number): T {
  if (Array.isArray(x)) return x.map((y) => askingMore(y as unknown, k)) as T;
  if (typeof x !== "object" || x === null || "payroll" in x) return x;
  const goal = x as Partial<SymbolsGoal>;
  if (goal.goal === "symbols") {
    const hardCount = goal.count! > 1 ? times(goal.count!, k) : goal.count!;
    return hardCount === goal.count ? x : { ...x, hardCount };
  }
  return Object.fromEntries(Object.entries(x).map(([key, y]) => [key, askingMore(y as unknown, k)])) as T;
}

const from = (least: number, most: number): Growth => ({ days: [2, 9], healthBps: [least, most] });

/** Cases with a level of their own, over their row's; `grows` too. One symbol more is often one turn more, and in a full room that is the fight. */
export const CASES: Readonly<Record<string, Partial<Pick<Level, "asks">> & { readonly grows?: Growth; /** Whether somebody has a last blow here as it closes; an ordinary case has, a hard one has not. */ readonly lastBlows?: boolean; /** False: whoever comes in later only comes in. */ readonly stepsIn?: false }>> = {
  // Dear enough as they stand; a wake, whose mourners are no foes once it is held; and a dinner that ends on one man's shot.
  the_women_at_the_gate: { lastBlows: false }, air: { asks: 1.35, lastBlows: false }, air_to_the_strongroom: { asks: 1.35, lastBlows: false }, the_wake_for_augie_sloane: { lastBlows: false }, everybody_sit_down: { lastBlows: false },
  // All in one turn, with a watchman on his rounds. Out of ten cards.
  the_old_mans_last_box: { asks: 1.17 }, ten_cards: { asks: 1.08, lastBlows: false },
  // A line that lasts one turn. The number is in the line that is read before the first card. At the Night Exchange nobody
  // has a last blow: what still rings on the last turn is the room's own, and its rule holds the case open for it.
  the_night_exchange: { asks: 1, lastBlows: false }, the_judges_private_bottle: { asks: 1 },
  // Full rooms: a turn more in them costs a third of your health.
  rosa_hears_things: { asks: 1.1 }, the_breakwater_light: { asks: 1, grows: from(10000, 15000) }, knock_three_times: { asks: 1.35 }, nobody_move: { asks: 1.15 },
  down_number_nine: { asks: 1, grows: from(7000, 10000) }, the_wire_chief: { asks: 1.15 },
  crates_off_the_molly_b: { asks: 1.1 }, the_leagues_free_clinic: { asks: 1 }, forty_men_at_the_pay_window: { asks: 1 },
  // A strong deck is through these before anybody has swung twice.
  the_last_car_up_the_hill_act3: { grows: from(11500, 15500) },
  // The store hands you two energy a turn, so its men stand that much longer.
  on_the_book: { asks: 1.35, grows: from(13000, 20000) },
  // Dear as they stand, or an act's first case.
  the_policy_writer_act2: { asks: 1.35 }, the_steward_in_the_footing: { asks: 1.35 }, going_up: { asks: 1.35 }, the_roxy: { asks: 1.35 }, section_four: { asks: 1.35 },
  five_chairs: { asks: 1.35 }, the_civic_improvement_ball: { asks: 1.35 }, dead_letter_office: { asks: 1.5 }, lot_thirty_one: { asks: 1.5, lastBlows: false },
  the_dead_cart_act3: { grows: from(11500, 15500) }, grudge_night: { grows: from(11500, 15500) },
  coffee_on_the_picket_line_act2: { grows: from(15000, 23000) },
  the_powder_shed: { asks: 1.2 }, one_of_each: { asks: 1.25 }, the_funhouse: { grows: from(11500, 15500) }, around_the_block: { asks: 1.4 }, the_croupier: { asks: 1.4 },
  // The paper brings them in, one for each man you hit; a filled step brings him in, and nothing stands on the next.
  stop_press: { stepsIn: false }, the_athenaeum_choir: { stepsIn: false },
  // Five witnesses are turns enough; five sleepers of three symbols each are not.
  pruitt_against_the_ashworth_trust: { asks: 1.35 }, the_midnight_incline: { asks: 1.5 },
  // The three hard cases a strong deck went through for next to nothing two times in three. Benny stands to the end, so a symbol more is a turn more of him.
  bennys_envelope: { asks: 1.5 }, the_undertaker: { asks: 1.5 }, the_bailiff_calls: { asks: 1.5 },
  // Counsel gets his question in before a long answer closes the case.
  yes_or_no: { lastBlows: true },
  // A step more on Hard (core `CaseDef.hardBeats`), so the two before it ask less.
  the_midnight_reading: { asks: 1.1 },
  // The last fight before each boss comes by itself, to whoever is left: less than its row, so that the boss is met with a hand to play.
  // The Reading Room is full from turn 1: with the lamp of the one who comes in on you, everybody in it hit half harder the turn after.
  union_hall_the_last_rally: { asks: 1.35, grows: from(11000, 15000) }, the_reading_room: { asks: 1, grows: from(7500, 7500), stepsIn: false, lastBlows: false },
};

/** One of an act's cases at the act's level: what its steps ask on Hard, and the days' growth unless it names its own. */
export function levelledCase(c: CaseDef, act: 2 | 3): CaseDef {
  const who: Who = c.tier === "boss" ? "boss" : c.tier === "elite" ? "hard" : "ordinary";
  const { grows, asks, lastBlows, stepsIn } = { ...LEVEL[act][who], grows: GROWS[act][who], lastBlows: who === "ordinary", stepsIn: act === 3 && who !== "boss", ...CASES[c.id] };
  const scene = c.scene.pattern === null ? c.scene : { ...c.scene, pattern: harderMoves(c.scene.pattern, ROOM, 1) };
  const waves = !stepsIn ? c.waves : c.waves.map((w) => ({ ...w, enemies: w.enemies.map((e) => (STEPS_IN[e.enemy] === undefined || e.hardAtIt !== undefined ? e : { hardOnIn: STEPS_IN[e.enemy]!, ...e })) as unknown as typeof w.enemies }));
  const more = { ...c, scene, waves, beats: askingMore(c.beats, asks), ...(lastBlows ? { lastBlows: true as const } : {}) };
  return grows === undefined ? more : { grows, ...more };
}
