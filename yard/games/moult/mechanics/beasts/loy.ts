// The last fight: Perkin Loy, in one of the ways a run draws (`LOYS`). Each begins with another foe and has a rule of its
// own; out of the last shell of each there is only the man, and he is one and the same (`undone`, `sits`).
// In the shells he has to hand (`wears`, `runs`): the King's; whatever she broke at the end of the second act, and of the
// first; and her own of eleven years ago. Break one and he is out on the floor, running for the next, and what she does to
// him there is done to that one already. Only hers lies to his hand: he is in it at once, and she meets it whole, for one
// blow of his at least.
// Card for card (`follows`): in hers from the start, and what she plays decides what Loy does.
// Her squire (`offers`, `dressed`): Loy takes Shell off her for energy, by a card put into her hand, and has all of it on from turn five, or once a third of his health is gone.

import type { CardId, CardUid, Content, EncSim, FallenFoe, FlagId, FoeTrait, StatusKey } from "../../../../packages/core/src/index.ts";
import { changeEnergy, changeStacks, defOf, defeatEnemies, enemyDef, enemyMaxHp, hasFlag, loseBlock, pushEffect, relicId, setFlag, toExhausted, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { LEFT, LOY as SAYS, brokeFlag } from "../../content/story.ts";
import { FINDS, TUNING, atCast, findsOf } from "../moult.ts";
import { kindOf } from "../shells.ts";
import { hasStruck } from "./king.ts";
import type { At, Beasts, Blow, Coming, DeedOf, S, Table } from "./own.ts";
import { PLAYER, SELF, atDusk, becomes, breaksBy, comesNext, counted, isRest, later, might, notBelow, pick, plates, quarterOf, risesAs, say, shows, unit, whole, yourTurn } from "./own.ts";

/** The first of the shells and the last. Those between them are of the bosses she broke (`shellsOf`). */
export const SHELLS = { king: "loy_king", hers: "loy_her" } as const;
const bossesOf = (content: Content, act: 1 | 2): readonly string[] => Object.values(content.cases).filter((c) => c.act === act && c.tier === "boss").map((c) => c.enemies[0]!.enemy as string);
/** The shells of an act's bosses that he has: a boss `x` whose shell he can wear is a beast `loy_x` too (content/foes/act3.ts). */
export const shellsOf = (content: Content, act: 1 | 2): readonly string[] => bossesOf(content, act).map((id) => `loy_${id}`).filter((id) => id in content.enemies);
export const OPEN = "loy_open", CAST = "loy_cast", MAN = "loy", YOU = "loy_you", SQUIRE = "loy_squire", DRESSED = "loy_dressed";
/** How many hits more than on Regular Loy comes to on Hard, one a turn (../beasts.ts `HITS_MORE`). */
export const MORE_HITS = 4;
/** The card by which she hands Loy her Shell. */
export const OFFER = "offer";
/** The ways the last fight goes, by their cases: a run draws one of them (content/index.ts). */
export const LOYS = ["a3_loy", "a3_loy_you", "a3_loy_squire"] as const;
/** Loy, in whatever, or with nothing on. */
export const isLoy = (foe: string): boolean => foe === MAN || foe.startsWith("loy_");

export type LoyRule =
  /** One of his shells. `far`: the next lies a run away; `stops`: hers is the next; `last`: there is none after it; `light`: it is no more than a cast of hers, and does not come down on her. */
  | { readonly is: "wears"; readonly far?: true; readonly stops?: true; readonly last?: true; readonly light?: true }
  | { readonly is: "runs" }
  | { readonly is: "copies"; readonly on: string; readonly times: number }
  | { readonly is: "mended" }
  /** The first hits of each move of Loy's come to her whatever she has for them but Shell (moult.ts `FINDS`). `but`: a shell that comes down is no blow of Loy's. */
  | { readonly is: "knows"; readonly but?: readonly string[] }
  /** Loy's move hits once more for each attack of hers this turn, and puts Shell on for each other card (`dons`). */
  | { readonly is: "follows" }
  /** Loy puts a card into her hand each turn, by which she hands over Shell for energy, so many times a turn; on turn `on` Loy has it all on (`dressed`). */
  | { readonly is: "offers"; readonly times: number; readonly on: number }
  /** Half of what she handed over comes on top of each of this move's two blows. */
  | { readonly is: "dressed"; readonly all: string }
  /** One long health, that goes by so many `parts`, one a turn, and out of which there comes only the man. */
  | { readonly is: "steps"; readonly parts: number }
  | { readonly is: "sits" };

const maxOf = (a: At, id: string): number => enemyMaxHp(a.es.game, a.es.run, enemyDef(a.es.game.content, id as never));
const nameOfShell = (a: At, id: string): string => enemyDef(a.es.game.content, id as never).name;
/**
 * The shell of the boss she broke in that act, or none where he has not got that one: he never comes in the shell of a boss she did
 * not meet (2026-12-24, the lead). One by chance where the fight stands by itself and she broke nobody.
 */
function brokenIn(a: At, act: 1 | 2): readonly string[] {
  const { content } = a.es.game, has = shellsOf(content, act), boss = bossesOf(content, act).find((id) => hasFlag(a.es.run, brokeFlag(id)));
  return boss === undefined ? [pick(a.es, "loy", has)] : has.filter((id) => id === `loy_${boss}`);
}

/** Where her hits of one turn stop, for one long health: at the next of its parts, or nowhere in the last. */
const stepBelow = (a: Pick<At, "e">, parts: number): number => Array.from({ length: parts - 1 }, (_, i) => Math.ceil((a.e.maxHp * (parts - 1 - i)) / parts)).find((n) => n < a.e.hp) ?? 0;
/** What a Shell handed over costs her in health on turn five, for the players that measure the game. */
const HANDED = 0.5;
/**
 * A third of all his health is gone, and he has it on at the next turn, sooner than turn five. Hand players, 2026-12-24: three good decks
 * were through him in 3 and 5 turns, had the energy for nothing, and lost 3, 0 and 0 health.
 */
const thirdGone = (a: At): boolean => a.e.hp * 3 <= a.e.maxHp * 2;
const theOffer = (a: At): CardUid | undefined => (Object.values(a.es.run.deck).find((c) => (c.card as string) === OFFER))?.uid;
/** Loy puts the card into her hand, wherever it has got to since. */
function offered(a: At): void {
  const { hand, exhausted } = a.es.enc.piles, uid = theOffer(a);
  if (uid === undefined || exhausted.includes(uid)) pushEffect(a.es, [{ op: "addCard", card: OFFER as CardId, upgraded: false, temporary: true }], SELF, null);
  else if (!hand.some((h) => h.uid === uid)) toHandOrDiscard(a.es, uid);
}
/** And takes it back for good. */
function withdrawn(a: At): void {
  const uid = theOffer(a);
  if (uid !== undefined && !a.es.enc.piles.exhausted.includes(uid)) toExhausted(a.es, uid);
}
/** The last shell of any of the ways is broken: there is only the man, on the floor, and she spares him or does not (`sits`). */
function undone(a: At, fallen: FallenFoe): void {
  a.s.broke = { foe: a.e.uid };
  const man = risesAs(a, fallen, MAN, "sits");
  Object.assign(man.mine, { n: a.es.enc.turn, done: true });
  a.s.ate = a.s.ate?.filter((foe) => foe !== man.e.uid) ?? [];
  breaksBy(man);
  say(man, "undone", 1, `Loy undoes it, and sits down on the floor. “${SAYS.floor}”`);
}
/**
 * The shell he is in, or runs for, is broken. The one he was in comes down as that turn ends, and he gets into the next; out of the
 * King's he has a turn to run first, and out of a cast he runs at once. Into hers he does not run: "the last and most important
 * shell is the weakest of all", said the stranger who beat him, with what she had done to him in the open missing from it (2026-12-23).
 */
function out(a: At, fallen: FallenFoe, inCast: boolean): void {
  const loy = a.s.beasts.loy!, running = (a.e.enemy as string) === OPEN;
  // It lies there: to Try His On and And the One Behind Him he is one they have killed. A cast of hers is none, or she would put it on him for ever.
  if (!running && !inCast) a.s.broke = { foe: a.e.uid };
  if (!inCast) loy.at += 1;
  const next = loy.shells[loy.at];
  if (next === undefined) {
    delete loy.falls;
    return undone(a, fallen);
  }
  // One that still comes down as he runs past the next is the only one that does: he had not got that one on.
  if (!running && !inCast) loy.falls = a.e.enemy as string;
  breaksBy(a);
  const broke = running ? "Loy runs past that one." : "It breaks, and Loy falls out of it.";
  if (next === SHELLS.hers) {
    const up = risesAs(a, fallen, next, comesDown(loy) ?? "cuts");
    might(up.es, up.e, up.brings(), "drags");
    say(up, "shellBroken", loy.at, broke);
    say(up, "blowStops", up.e.hp, null);
    return say(up, "pullsOn", loy.at, `Loy gets into your old shell. “${SAYS.hers}”`);
  }
  const up = risesAs(a, fallen, OPEN, comesDown(loy) ?? "runs", inCast ? loy.left : maxOf(a, next));
  up.e.maxHp = maxOf(a, next);
  might(up.es, up.e, up.brings(), "drags");
  say(up, "shellBroken", loy.at, broke);
}
/**
 * The rest of the blow that broke his shell is lost, whatever he is in by then, but for a card that says where it goes; the next card's is not.
 * Nothing goes on into hers: one Crusher with the Chained Collars broke the Wallfish and that one, and he never had a turn in it (2026-12-23, by hand).
 */
const lost = (a: At): boolean => isRest(a) && (a.s.broke?.on !== true || (a.e.enemy as string) === SHELLS.hers);

/** The move of a shell that has still to come down on her. */
const comesDown = (loy: Beasts["loy"]): string | null => (loy?.falls === undefined ? null : loy.falls === SHELLS.king ? "tumbles_king" : "tumbles");
/** In the open: the shell he runs for, whose health is on his plate, and how much of it nothing takes there. */
export const runsFor = (es: EncSim, loy: Beasts["loy"]): { readonly shell: string; readonly keeps: number } | null => {
  const e = es.enc.enemies.find((x) => (x.enemy as string) === OPEN), shell = loy?.shells[loy.at];
  return e === undefined || shell === undefined ? null : { shell, keeps: quarterOf(e) };
};

/** The shells still to come, the next one first: in the open, or in a cast of hers, he has yet to get into the one he is at. */
const toCome = (es: EncSim, loy: Beasts["loy"]): readonly string[] => loy?.shells.slice(loy.at + (es.enc.enemies.some((x) => [OPEN, CAST].includes(x.enemy as string)) ? 0 : 1)) ?? [];
/** The shell he gets into when he is out of the one he is in, or as he runs. */
export const nextOf = (es: EncSim, loy: Beasts["loy"]): string | null => toCome(es, loy)[0] ?? null;
/** How many are still to come, and which. Three of five who met him said that nothing told them (2026-12-24). */
function left(a: At): FoeTrait {
  const all = toCome(a.es, a.s.beasts.loy), named = all.map((x) => nameOfShell(a, x).replace("Loy in ", "")).join(", ");
  return { id: "shellsLeft", name: "Shells still to come", n: all.length, says: all.length === 0 ? "This is the last one." : `${named[0]!.toUpperCase()}${named.slice(1)}.` };
}

/**
 * The cast of hers he would take, and the Shell in it. The one that stands in front of her is the nearer to him: she put 84 Shell before
 * her on the turn he was in the open, dressed behind it, and he did nothing about it (2026-12-23, by hand).
 * Or else the biggest she has left, as long as one lies there, and what is still in it. One she has pushed over,
 * eaten or broken up is not left: a sign said he ran for 66 where 14 lay there, and he would have had them (2026-12-23, by hand).
 */
type Cast = { readonly stands: boolean; readonly n: number };
const castOf = (es: EncSim, { stand, cast, under }: Pick<S, "stand" | "cast" | "under">): Cast | null => (stand !== null && stand.hp > 0 ? { stands: true, n: Math.min(stand.hp, topOf(es)) } : cast > 0 ? { stands: false, n: Math.max(cast, under ?? 0) } : null);
/** Off the Dor's pile Loy gets one shell, and the rest goes on standing before her: with all of it on Loy, whoever had piled the most had the longest fight and no wall. */
const topOf = (es: EncSim): number => ((kind) => (kind.piles ? kind.holds : Infinity))(kindOf(es.game));
/** The one he finds there now. */
const castFor = (a: At): Cast | null => castOf(a.es, a.s);
/** He pulls on the first that is to hand: her cast, or else the next of his own. */
function dresses(a: At): void {
  const { s, e } = a, loy = s.beasts.loy!, cast = castFor(a), into = cast === null ? loy.shells[loy.at]! : CAST;
  if (cast === null) becomes(a.es, e, into, e.hp, null, maxOf(a, into));
  else {
    loy.left = e.hp;
    const stays = cast.stands ? s.stand!.hp - cast.n : 0;
    Object.assign(s, stays > 0 ? { stand: { ...s.stand, hp: stays } } : cast.stands ? { stand: null, roped: 0 } : { cast: 0, under: 0 });
    becomes(a.es, e, into, cast.n, null);
  }
  e.cursor.taken = 0;
  say(a.anew(e), "pullsOn", loy.at, cast === null ? "Loy is in the next one." : kindOf(a.es.game).piles ? "Loy gets into one off your pile." : cast.stands ? "Loy gets into the shell in front of you." : "Loy gets into the shell you left.");
}

/** He makes no move this turn: a shell that has still to come down does so on the next. */
const waits = (a: At): boolean => a.e.intent?.hesitate === true;
/** A blow she put off, as it lands next turn. */
const putOff = (a: At, move: string): readonly Blow[] => a.opens(a.e.enemy as string, move).each.map(({ n, times }) => ({ n: n * 2 ** a.s.waiters.filter((w) => w.foe === a.e.uid).length, times }));
/** How many turns of hers end before he is in the next one, this one with them: a shell that is put off comes a turn later, and out of the King's he has a turn to run. */
const turnsOff = (a: At): number => 1 + Number(waits(a)) + Number(comesDown(a.s.beasts.loy) === "tumbles_king");
/**
 * The cast he will be in as things stand, so many turns from now. As each of them ends her own relics have their share of it first; then a shell
 * that comes down meets the one in front of her, this turn or put off, for his boathook goes past it (`knows`).
 */
function goesFor(a: At, turns = turnsOff(a)): Cast | null {
  const falls = comesDown(a.s.beasts.loy);
  let s: S = a.s;
  for (let k = 0; k < turns; k++) {
    s = atDusk(a.es, s);
    const n = k === 0 ? atCast(a.es, s, a.e) : k === 1 && waits(a) && falls !== null ? putOff(a, falls).reduce((sum, hit) => sum + hit.n * hit.times, 0) : 0;
    if (s.stand !== null) s = { ...s, stand: s.stand.hp > n ? { ...s.stand, hp: s.stand.hp - n } : null };
  }
  return castOf(a.es, s);
}
/** Why he does not get what lies or stands there now (`here`), or not all of it: nothing where he does. */
function lessOf(a: At, here: Cast | null, gets: Cast | null): string {
  if (here === null) return "";
  const has = (id: string): boolean => a.es.run.relics.includes(relicId(id));
  if (gets?.stands !== here.stands) return here.stands ? " The falling shell breaks the old one in front of you first." : has("kettle") ? " The Shell Soup Pot boils your old shell first." : " The Lodger leaves nothing of your old shell.";
  if (gets.n === here.n) return "";
  const who = [...(has("lodger") && !(here.stands && a.s.cast > 0) ? ["the Lodger"] : []), ...(here.stands && comesDown(a.s.beasts.loy) !== null ? ["the falling shell"] : [])];
  return ` Of the ${here.n} in it now, ${who.join(" and ")} ${who.length > 1 ? "take" : "takes"} ${here.n - gets.n} first.`;
}
/**
 * What he comes with next turn, a turn before it: a shell that was put off, or the first blow out of the shell he gets into.
 * Made to wait as he fell out of Number Nine he showed no blow, and the shell that came down after all was told nowhere (2026-12-23, by hand).
 */
function nextTurn(a: At): readonly FoeTrait[] {
  const loy = a.s.beasts.loy!, falls = comesDown(loy);
  if (waits(a)) {
    if (falls === null) return [];
    return [comesNext("The shell comes down on you", putOff(a, falls))];
  }
  if (falls === "tumbles_king" && (a.e.enemy as string) === OPEN) return goesFor(a, 1) !== null ? [comesNext("Boathook", [{ n: a.opens(OPEN, "takes_cast").n, times: 1 }])] : [{ id: "next", name: "Runs next turn", says: "No blow." }];
  const into = (a.e.enemy as string) !== OPEN ? (a.e.enemy as string) : goesFor(a) !== null ? CAST : loy.shells[loy.at]!, { name, each } = a.opens(into);
  return [comesNext(name, each)];
}

/** What the shell he wears comes down for if she breaks it now: "Break the shell and it comes down on you", and nowhere for how much (a player, 2026-12-23). `as`: what he is then. */
function downNow(a: At, as: string): readonly FoeTrait[] {
  const { n, times } = a.turnsTo(as, comesDown({ ...a.s.beasts.loy!, falls: a.e.enemy as string })!), all = n * times;
  return [{ id: "down", name: "Comes down for", n: all, says: `Broken now, it comes down as this turn ends, for ${all}${times > 1 ? `, ${times} times ${n}` : ""}.` }];
}

/** How many of his hits find her. The wiki had Regular's number for it with Hard lit (a player, 2026-12-28). */
/** `piles`: the old shells in front of her take these hits too (shells.ts). */
const knows = (n: number, piles = false): string =>
  ((no) => (n === 1 ? `Loy's first hit each turn cannot miss, and no ${no} takes it for you.` : `Loy's first ${n} hits each turn cannot miss, and no ${no} takes them for you.`))(piles ? "limb" : "limb or old shell");

/** The shells after the one he wears or runs for. */
const rest = (a: At): readonly Coming[] => a.s.beasts.loy!.shells.slice(a.s.beasts.loy!.at + 1).map((id) => whole(a.es, id));

/** What he has to hand, from whichever of them he is met in first (the wiki plays each of them by itself). */
const comes = (a: At): void => void (a.s.beasts.loy ??= { shells: [SHELLS.king, ...brokenIn(a, 2), ...brokenIn(a, 1), SHELLS.hers], at: 0, left: 0 });

export const LOY: Table<LoyRule> = {
  wears: {
    words: { name: "Perkin Loy", says: (r) => (r.last === true ? "Break the shell. There is no next one." : r.light === true ? "Break it and Loy runs for the next one." : `Break the shell and it comes down on you as the turn ends. ${r.far === true ? "Then Loy runs for the next one." : r.stops === true ? "" : "Loy goes straight into the next one."}`.trimEnd()) },
    begins: comes,
    put: (a, r) => (r.last === true ? comesDown(a.s.beasts.loy) : null),
    takes: (a, _r, n) => (lost(a) ? 0 : n),
    acted: (a) => void delete a.s.beasts.loy!.falls,
    marks(a, r) {
      const toHers = r.light !== true && nextOf(a.es, a.s.beasts.loy) === SHELLS.hers;
      return [
        left(a),
        // A player kept Loy from moving to be rid of it, and it came all the same (2026-12-25).
        ...(comesDown(a.s.beasts.loy) !== null ? [...nextTurn(a), ...(waits(a) ? [] : [{ id: "down", name: "Comes down", says: "If you keep Loy from moving, that shell comes down a turn later." }])] : r.last === true || r.light === true || (r.far !== true && !hasStruck(a, {})) ? [] : downNow(a, toHers ? SHELLS.hers : OPEN)),
        // Into hers he does not run, so no other sign says what comes after this one.
        ...(toHers ? [{ id: "toNext", name: "Next: your old shell", says: "Loy goes straight into it as this one breaks, and the blow stops there." }] : []),
      ];
    },
    gone: (a, r, was) => void (was.was.hp <= 0 && out(a, was, r.light === true)),
    toCome: (a) => ((a.e.enemy as string) === CAST ? [{ ...whole(a.es, a.s.beasts.loy!.shells[a.s.beasts.loy!.at]!), hp: a.s.beasts.loy!.left }, ...rest(a)] : rest(a)),
  },
  runs: {
    words: { name: "In the open", says: () => "Health Loy loses here is missing from the next shell. An old shell of yours, standing or lying, comes first." },
    live: true,
    begins: comes,
    // A cast is the nearest, so near that the boathook comes the same turn: a small one left there each turn kept Loy from
    // ever striking (2026-12-23, by hand).
    put: (a) => comesDown(a.s.beasts.loy) ?? (castFor(a) !== null ? "takes_cast" : null),
    takes: (a, _r, n) => (lost(a) ? 0 : n),
    // What is left of a shell when he gets into it, whatever she did to him on the way: so she meets each of them.
    floor: (a) => quarterOf(a.e),
    // Nothing falls on her and none of hers is to hand: he runs, until she leaves him one.
    smells: (a) => !waits(a) && comesDown(a.s.beasts.loy) === null && castFor(a) === null && a.es.enc.player.block > 0,
    gone: (a, _r, was) => void (was.was.hp <= 0 && out(a, was, false)),
    // His health now is the next shell's: it is told as good as gone, for what it will do to her.
    toCome: (a) => [{ ...whole(a.es, a.s.beasts.loy!.shells[a.s.beasts.loy!.at]!), hp: 1 }, ...rest(a)],
    acted(a, _r, move) {
      delete a.s.beasts.loy!.falls;
      // Out of the King's he has a turn to run.
      if (move !== "tumbles_king") dresses(a);
    },
    marks(a) {
      const { loy } = a.s.beasts, next = loy === null ? undefined : loy.shells[loy.at];
      if (next === undefined) return [];
      // Four of five who played him by hand ran into the quarter, and nothing on him said so (2026-12-23).
      // He does not smell her: he sees a shell lying there, and comes past the Horn of the Stag and Squid Ink, which say that nobody smells it.
      const always = [
        left(a),
        notBelow(a, `No hit takes it below ${quarterOf(a.e)}: no shell begins with less than a quarter of its health.${comesDown(loy) === null ? "" : waits(a) ? " The falling shell comes next turn, and Loy stays out here until it has come." : " If you keep Loy from moving, the falling shell comes a turn later, and Loy stays out here until it has come."}`),
      ];
      const wants = { id: "wantsCast", name: "Wants a shell", says: `Leave an old shell while Loy is not attacking, and Loy comes for it: Boathook, ${a.hits("takes_cast").n}.` };
      const when = `Loy gets into it as ${["this turn", "your next turn", "the turn after your next"][turnsOff(a) - 1]!} ends`;
      // A sign and the Shell he will have, the same as over his head; the sentence is its note (the lead, 2026-12-23).
      const here = castFor(a), cast = goesFor(a), less = lessOf(a, here, cast);
      if (cast === null) return [...always, ...(here === null ? [wants] : []), ...nextTurn(a), { id: "toNext", name: `Runs for ${nameOfShell(a, next).replace("Loy in ", "")}`, says: `${when}.${less}` }];
      return [...always, ...nextTurn(a), { id: "toCast", name: `Runs for ${cast.stands ? "the old shell in front of you" : cast.n > a.s.cast ? "the biggest old shell you left" : "your old shell"}`, n: cast.n, says: `${when}, with ${cast.n} Shell in it.${less}` }];
    },
  },
  // What she does, he does: the third of his turns is a moult and a Crusher.
  copies: {
    words: { name: "Does what you do", says: () => "Loy plays the deck you began with, and moults as you do.", more: (r) => `That is 1 Might for every ${TUNING.per} Shell. Might counts ${r.times} times on the Crusher.` },
    size: (a, r, move, n) => (move === r.on ? n + (r.times - 1) * a.e.statuses.grit + r.times * Math.floor(a.e.block / TUNING.per) : n),
  },
  // done: he has been hit this turn.
  mended: {
    words: { name: "Mended on the left", says: () => "The first hit on Loy each turn does half." },
    takes: (a, _r, n) => (a.mine.done ? n : Math.ceil(n / 2)),
    struck: (a) => void (a.mine.done ||= !lost(a)),
    turn: (a) => void (a.mine.done = false),
    marks: (a) => (a.mine.done ? [] : [{ id: "half", name: "First hit", says: "Not hit yet this turn." }]),
  },
  // Hand players, 2026-12-24: five of five beat Loy on Hard with 51 to 72 health left. Every blow of Loy's met a miss, a limb or a cast. The first of a
  // move's hits asks for Shell, and no more than that one: whoever lives by misses gains none at all, and has the rest of the blow to live by.
  // On Hard it is three of them (moult.ts `FINDS`), and the fight's page has the number.
  knows: {
    words: { name: "Knows you", says: () => knows(FINDS.regular), hard: () => knows(FINDS.hard), more: () => "You can still shut Loy in a shell, feed Loy, turn the blow or put it off." },
    over: () => true,
    marks(a, r) {
      const n = findsOf(a.es), move = shows(a.e);
      // Kept from moving, Loy still has the shell to come first (a player, 2026-12-25).
      if (a.e.intent !== null && r.but?.includes(a.e.intent.action as string) === true) return [];
      const more = n > FINDS.regular && a.es.enc.turn <= MORE_HITS ? " Loy hits once more each turn at first." : "", harder = move === null ? 0 : a.grows(move);
      // Loy's shells have no page in the wiki: the Boathook of 20 came the next time as 23, and nothing had said so (a player, 2026-12-25).
      return [{ id: "knows", name: "Knows you", n, says: `${knows(n, kindOf(a.es.game).piles)}${more}${harder > 0 ? ` Each time Loy makes this move it hits ${harder} harder.` : ""}` }];
    },
  },
  // n: her attacks this turn; more: her other cards. A jar is none.
  follows: {
    words: {
      name: "Card for card",
      says: () => "Loy hits you once more for each attack you play. Each other card puts Shell on Loy, and when you moult, Loy moults.",
      more: () => `Loy does it as your turn ends. Jars do not count. Loy's moult takes off all of Loy's Shell, for 1 Might for every ${TUNING.per} of it.`,
    },
    again: (a, _r, _move, times) => times + a.mine.n,
    card(a, _r, card) {
      if (defOf(a.es.game, a.es.run, card).type === "attack") a.mine.n += 1;
      else a.mine.more += 1;
    },
    turn: (a) => void Object.assign(a.mine, { n: 0, more: 0 }),
    moulted: (a) => void (a.e.block > 0 && climbsOut(a, climbGives(a))),
  },
  // n: the Shell she has handed over; more: how often this turn.
  offers: {
    words: {
      name: "Your squire",
      says: () => "Loy gives you energy for your Shell. From turn five, or the turn after a third of Loy's health is gone, each hit gains half the Shell you gave.",
      more: (r) => `The card comes back to your hand when you play it, ${counted(r.times, "time")} a turn at most. Once dressed, Loy takes no more of it.`,
    },
    turn(a, r) {
      a.mine.more = 0;
      if (a.es.enc.turn < r.on && !thirdGone(a)) return offered(a);
      withdrawn(a);
      becomes(a.es, a.e, DRESSED, a.e.hp, null, a.e.maxHp);
      say(a, "pullsOn", a.mine.n, a.mine.n > 0 ? "Loy puts on all you handed over." : null);
      plates(a.es, a.e, a.mine.n, "offers");
    },
    given(a, r, n) {
      if (a.mine.more >= r.times || a.es.enc.player.block < n) return;
      a.s.dropped += loseBlock(a.es, PLAYER, n);
      a.mine.n += n;
      a.mine.more += 1;
      changeEnergy(a.es, 1);
      if (a.mine.more < r.times) a.es.enc.turnState.comesBack = "hand";
    },
    marks(a, r) {
      const turns = thirdGone(a) ? 1 : r.on - a.es.enc.turn, { name, each } = a.opens(DRESSED, undefined, a.mine, turns);
      return [
        { id: "handed", name: "Handed over", n: a.mine.n, says: a.mine.n === 0 ? "Nothing yet." : `Loy has ${a.mine.n} of your Shell.` },
        ...(turns <= 1 ? [comesNext(name, each)] : [later(name, turns, each[0]!)]),
      ];
    },
    worth: (a) => -a.mine.n * HANDED,
  },
  dressed: { words: null, size: (a, r, move, n) => (move === r.all ? n + Math.ceil(a.mine.n / 2) : n) },
  steps: {
    words: null,
    turn: (a, r) => void (a.mine.stop = stepBelow(a, r.parts)),
    floor: (a) => a.mine.stop || null,
    marks: (a, r) => (a.mine.stop ? [{ id: "keeps", name: "Not below", n: a.mine.stop, says: `No hit takes Loy below ${a.mine.stop} this turn. ${((then) => (then > 0 ? `Get that far, and next turn it is ${then}.` : "Get that far, and next turn there is no stop."))(stepBelow({ e: { ...a.e, hp: a.mine.stop } }, r.parts))}` }] : []),
    gone: (a, _r, was) => void (was.was.hp <= 0 && undone(a, was)),
  },
  // n: the turn he sat down in; done: what happens now is not her doing, and does nothing to him.
  // 2026-12-23, the lead: "Nobody spares him without choosing." She has one whole turn with him sitting there, after the one
  // his last shell broke in; if she ends it and has not hit him, he puts the old gauntlet down and goes. On that turn he shows it,
  // as every foe shows its move: a stranger who let him be for a turn took the game for stuck.
  sits: {
    words: null,
    open: (a) => !shutTo(a),
    bears: (a, _r, n) => (shutTo(a) ? 0 : n),
    plays: rested,
    settled: rested,
    begun: rested,
    closing(a) {
      rested(a);
      a.mine.done = true;
    },
    dusk(a) {
      if (a.es.enc.turn <= a.mine.n) return;
      ends(a, LEFT.alive);
      say(a, "left", 1, "Loy takes off the old gauntlet, puts it down, and goes.");
      defeatEnemies(a.es, [a.e.uid], "fled");
    },
    fell: (a) => ends(a, LEFT.dead),
  },
};
/** Nothing reaches him: not the rest of the blow that undid him, nor what comes by itself between her turns. A jar that undid him is over once it is empty. */
const shutTo = (a: At): boolean => a.mine.done && (a.s.beasts.brokenBy === undefined || isRest(a));
/** What was left on him before she could choose is off again before it can act. */
function rested(a: At): void {
  if (!a.mine.done) return;
  a.mine.done = false;
  for (const [id, n] of Object.entries(a.e.statuses)) if (n > 0) changeStacks(a.es, unit(a.e), id as StatusKey, -n);
}
/** How it ended, for the story. */
const ends = (a: At, how: FlagId): void => void setFlag(a.es, how);

/** The Might a moult of Loy's gives, and that moult: all the Shell off, as hers. */
const climbGives = (a: At): number => Math.floor(a.e.block / TUNING.per);
function climbsOut(a: At, gives: number): void {
  loseBlock(a.es, unit(a.e), a.e.block);
  say(a, "sheds", gives, "Loy climbs out, the way you do.");
  might(a.es, a.e, gives, "copies");
}

export const LOY_DEEDS = {
  sheds: { says: (n) => (n > 0 ? `gains ${n} Might` : "gains Might for the Shell shed"), now: climbGives, does: climbsOut },
  /** Shell for each card of hers this turn that was no attack (`follows`). */
  dons: { says: (n) => `gains ${n} Shell`, now: (a, n) => n * a.mine.more, does: (a, now) => plates(a.es, a.e, now, "follows") },
  runs: { says: () => "pulls on the next shell" },
  takes_cast: { says: (n) => (n > 0 ? "pulls on your old shell" : "pulls on the next shell"), now: (a) => castOf(a.es, atDusk(a.es, a.s))?.n ?? 0 },
  // Two of four who had beaten Loy did not know what to expect then, and held a card back or waited a turn (hand players, 2026-12-24).
  sits: { says: () => "Loy is beaten and will not strike again. Next turn you can kill Loy, or let Loy go" },
  departs: { says: () => "Any hit kills Loy. End your turn without one and Loy goes" },
} satisfies Record<string, DeedOf>;
