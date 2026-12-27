// The rules of Act 1's beasts, Hanger Wood.

import type { EncSim, HabitFace } from "../../../../packages/core/src/index.ts";
import { actionId, addBlock, cloneState, createLog, dealHit, encSim, enemyByUid, enemyDef, faceOf, forecastTurn, loseBlock, mechState, modulesOf, opsIn, planOf, pushEffect, runEffect, showMove } from "../../../../packages/core/src/index.ts";
import { MOULT } from "../kinds.ts";
import { LUNGE, TUNING, holdsRule } from "../moult.ts";
import type { At, DeedOf, Table } from "./own.ts";
import { BALL, NEXT, PLAYER, SELF, comeIn, mends, might, plates, say, shows, soft, spare, unit, yourTurn } from "./own.ts";

export type WoodRule =
  /** Its charge, stopped whole by Shell, puts it on its back. */
  | { readonly is: "topples"; readonly on: string }
  | { readonly is: "springs"; readonly on: string }
  /** The first thing in the wood that takes a limb. */
  | { readonly is: "nips"; readonly on: string }
  /** `each`: what it hits harder by for each it has on it as the last of the others dies. */
  | { readonly is: "bodies"; readonly n: number; readonly each: number }
  | { readonly is: "heats"; readonly on: string; readonly n: number }
  | { readonly is: "buries"; readonly into: string; readonly count: number; readonly bite: number; readonly lunge: number }
  /** What a Sexton does not bury. */
  | { readonly is: "small" }
  | { readonly is: "stays"; readonly n: number }
  | { readonly is: "smells"; readonly n: number }
  | { readonly is: "reaches" }
  | { readonly is: "dresses" }
  | { readonly is: "pit"; readonly from: number; readonly deep: number; readonly more: number; readonly sand: number; readonly bite: number }
  | { readonly is: "halves"; readonly wears: number }
  /** By the move of its order: what comes in its place while she is Soft. */
  | { readonly is: "either"; readonly soft: Readonly<Record<string, string>> }
  | { readonly is: "throws" }
  | { readonly is: "rasps"; readonly on: string }
  | { readonly is: "lid"; readonly shell: number; readonly then: string }
  | { readonly is: "limbs"; /** With less Shell than this on as it is done with her, she is a limb short. */ readonly left: number }
  /**
   * A ball between her and it, `far` damage from the one to the other. It begins `from` short of the beast, comes `back` toward her with
   * each of its moves, and weighs `heavy`, and `more` each time it has come back. `over`: by the move, what that is when the ball gets to her.
   */
  | { readonly is: "ball"; readonly far: number; readonly from: number; readonly back: number; readonly heavy: number; readonly more: number; readonly over: Readonly<Record<string, string>> }
  /** It has so many pairs of legs. Each hit on it takes one off, and every blow of its own lands once for each it has; with none left it makes this quiet move. */
  | { readonly is: "pairs"; readonly n: number; readonly none: string };

type Ball = Extract<WoodRule, { readonly is: "ball" }>;
/** The rule of this kind that this beast has. */
const ruleIn = <K extends WoodRule["is"]>(a: At, is: K): Extract<WoodRule, { readonly is: K }> | null => {
  const data = enemyDef(a.es.game.content, a.e.enemy).mech?.[MOULT] as unknown as { readonly rules: readonly WoodRule[] } | undefined;
  return (data?.rules.find((r) => r.is === is) as Extract<WoodRule, { readonly is: K }> | undefined) ?? null;
};
const ballOf = (a: At): Ball | null => ruleIn(a, "ball"), pairsOf = (a: At) => ruleIn(a, "pairs");
/** What whoever the ball reaches now gets of it. */
export const weighs = (a: At, r: Ball): number => r.heavy + a.mine.more;
/** The ball as the page shows it. */
export function ballIn(a: At): { readonly foe: At["e"]["uid"]; readonly n: number; readonly far: number; readonly weight: number; readonly back: number } | null {
  const r = ballOf(a);
  return r === null ? null : { foe: a.e.uid, n: a.mine.n, far: r.far, weight: weighs(a, r), back: r.back };
}
/** A copy of the fight on which she stands the other way: Soft where she has Shell on, and where she has none with as much on as a fight begins with. */
export function standsOtherwise(es: EncSim): EncSim {
  const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), { piles, player } = at.enc;
  // Nothing of hers answers it: only who stands how is asked, and what then holds.
  piles.habits = piles.habits.filter((uid) => (faceOf(at.game, at.run, uid) as HabitFace).passives.triggers.length === 0);
  player.block = player.block > 0 ? 0 : TUNING.wears;
  for (const m of modulesOf(at.game)) m.hooks.blockGained?.(at, mechState(at, m), 0);
  return at;
}
/**
 * What a beast of two blows does if she ends the turn the other way, `soft` or in Shell, all of it in words, and what of it lands where that is another number;
 * null where it does the same. Regression (Annis Thrupp, 2026-12-26): it was read off the fight as she stood, and said a Wedge of 9 where 11 came.
 */
export function otherwiseIn(a: At): { readonly foe: At["e"]["uid"]; readonly soft: boolean; readonly says: string } | null {
  if (ruleIn(a, "either") === null || shows(a.e) === null) return null;
  const at = standsOtherwise(a.es), e = enemyByUid(at, a.e.uid), turn = forecastTurn(at), { actors, unknown } = planOf(at, turn), move = actors.find((x) => x.uid === a.e.uid)?.intent ?? null;
  if (e === null || move === null || shows(e) === shows(a.e)) return null;
  const deals = move.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0), lands = unknown.length > 0 ? deals : (turn.bySource.find((x) => x.actor === a.e.uid)?.hits ?? 0);
  return { foe: a.e.uid, soft: soft(at), says: `${move.text}${lands === deals ? "" : ` (lands as ${lands})`}` };
}
/** The ball is there, and the beast gets it: once in each of her turns, however hard she goes on. */
function rollsOnIt(a: At, r: Ball): void {
  if (a.mine.n > 0 || a.mine.done || a.e.hp <= 0) return;
  a.mine.done = true;
  const n = weighs(a, r);
  say(a, "ballOnIt", n, "The ball goes over it.");
  dealHit(a.es, SELF.source, PLAYER, unit(a.e), n, false);
}

const has = (a: At, e: At["e"], is: WoodRule["is"]): boolean => {
  const data = enemyDef(a.es.game.content, e.enemy).mech?.[MOULT] as unknown as { readonly rules: readonly { readonly is: string }[] } | undefined;
  return data?.rules.some((r) => r.is === is) === true;
};

export const WOOD: Table<WoodRule> = {
  // flat: it is on its back.
  topples: {
    words: { name: "Comes in hard", says: () => "If your Shell stops all of its charge, it lands on its back and loses its next turn." },
    rests: (a, r) => shows(a.e) !== r.on,
    put: (a) => (a.mine.flat ? "back" : null),
    landed(a, r, hit, move) {
      if (move !== r.on || (hit.lost ?? 0) > 0 || a.s.beasts.missed) return;
      a.mine.flat = true;
      say(a, "topples", 1, "It goes over on its back.");
    },
    acted: (a, _r, move) => void (move === "back" && (a.mine.flat = false)),
    worth: (a) => (a.mine.flat ? 9 : 0),
  },
  springs: {
    words: { name: "Trigger hairs", says: () => "While it shows Jaws, your first hit on it springs them: it bites then, and not at the end of the turn." },
    rests: (a, r) => shows(a.e) !== r.on,
    struck(a, r) {
      const { es, e, mine } = a;
      if (shows(e) !== r.on || !yourTurn(es) || e.justIn || e.hp <= 0) return;
      const op = opsIn(enemyDef(es.game.content, e.enemy).pattern.actions.find((x) => (x.id as string) === r.on)!.effect).find((o) => o.op === "attack");
      if (op === undefined || op.op !== "attack" || typeof op.amount !== "number") return;
      const bite = op.amount + a.grows(r.on) * (mine.made[r.on] ?? 0);
      mine.made[r.on] = (mine.made[r.on] ?? 0) + 1;
      showMove(es, e.uid, actionId("spent"));
      say(a, "springs", bite, "The jaws go off.");
      dealHit(es, { src: "enemy", enemy: e.uid }, unit(e), PLAYER, bite, true);
    },
  },
  nips: {
    words: { name: "Takes a limb", says: () => "If its jaws reach your health, they take a limb." },
    rests: (a, r) => shows(a.e) !== r.on,
    // Sprung, it shows itself spent before the bite lands.
    landed(a, r, hit, move) {
      if ((move !== r.on && move !== "spent") || (hit.lost ?? 0) <= 0 || !spare(a)) return;
      say(a, "takesLimb", 1, "Takes a limb.");
      pushEffect(a.es, [{ op: "mech", id: MOULT, ev: "limb", n: 1 }], SELF, null);
    },
  },
  // n: bodies on its back; done: it has dropped them, as the bug does that a spider has got hold of.
  // 2026-12-24: alone, it was knocked bare for five turns more, in rooms that took ten turns where others took five.
  bodies: {
    words: { name: "Carries its dead", says: (r) => `Each hit only knocks one body off it. With the others dead, it drops them all and hits ${r.each} harder for each.` },
    from: (r) => r.n,
    rests: (a) => a.mine.done,
    live: true,
    put: (a, _r, picked) => (picked === "sticks" && a.mine.done ? "without" : null),
    mourns(a, r) {
      if (a.mine.done || a.es.enc.enemies.some((e) => e.uid !== a.e.uid && e.hp > 0)) return;
      const n = a.mine.n;
      Object.assign(a.mine, { done: true, n: 0 });
      say(a, "dropsAll", n, "It drops its bodies.");
      might(a.es, a.e, n * r.each, r.is);
      if (yourTurn(a.es)) a.show();
    },
    takes: (a, _r, n) => (a.mine.n > 0 ? 0 : n),
    struck(a) {
      if (a.mine.n <= 0) return;
      a.mine.n -= 1;
      say(a, "bodyOff", 1, "A body comes off.");
    },
    marks: ({ mine }) => (mine.n > 0 ? [{ id: "bodiesLeft", name: "Bodies", n: mine.n, says: mine.n === 1 ? "One more hit does nothing to it." : `${mine.n} more hits do nothing to it.` }] : []),
    instead: (a) => (a.mine.n > 0 ? "Knocks off a body." : null),
    worth: (a) => -5 * a.mine.n,
  },
  // n: hits that have heated it.
  heats: {
    words: { name: "Boils", says: (r) => `While it shows Spray, each hit on it adds ${r.n} to the spray.` },
    rests: (a, r) => shows(a.e) !== r.on,
    size: (a, r, move, n) => (move === r.on ? n + r.n * a.mine.n : n),
    struck: (a, r) => void (shows(a.e) === r.on && (a.mine.n += 1)),
    acted: (a) => void (a.mine.n = 0),
  },
  // in: it is burying; n: turns the grave has been dug; done: it has young.
  buries: {
    words: { name: "Buries the dead", says: () => "When another foe dies, a Sexton buries it: two turns later three grubs come up." },
    rests: (a) => !a.mine.in && a.es.enc.enemies.every((e) => e.uid === a.e.uid || has(a, e, "small")),
    live: true,
    put: (a) => (a.mine.in ? "buries" : null),
    size: (a, r, move, n) => (move === "bite" && a.mine.done ? r.bite : move === (LUNGE as string) && a.mine.in ? r.lunge : n),
    mourns(a, _r, fallen) {
      if (has(a, fallen, "small") || a.es.enc.enemies.some((e) => has(a, e, "buries") && a.s.beasts.foes[e.uid]?.in === true)) return;
      Object.assign(a.mine, { in: true, n: 0 });
      if (yourTurn(a.es)) a.show();
    },
    acted(a, r, move) {
      if (move !== "buries") return;
      a.mine.n += 1;
      if (a.mine.n < 2) return;
      Object.assign(a.mine, { in: false, n: 0, done: true });
      say(a, "grubs", r.count, "The grubs come up.");
      for (let i = 0; i < r.count; i++) comeIn(a.es, r.into);
    },
    marks: ({ mine }) => (mine.in ? [{ id: "grave", name: "Grave", n: 2 - mine.n, says: "A moult stops the burying for this turn." }] : []),
    worth: ({ mine }) => (mine.in ? -8 - 8 * mine.n : 0),
  },
  small: { words: null },
  // in: it is on her.
  stays: {
    words: { name: "Stays on", says: (r) => `If its bite reaches your health it sheds its wings and stays on: ${r.n} a turn, past Shell, until you moult.` },
    live: true,
    put: (a) => (a.mine.in ? "drinks" : null),
    landed(a, r, hit, move) {
      if (move !== "bite" || (hit.lost ?? 0) <= 0) return;
      a.mine.in = true;
      say(a, "staysOn", r.n, "Clings to you.");
    },
    moulted(a) {
      if (!a.mine.in) return;
      say(a, "shedOff", 1, "Left on the old shell.");
      return true;
    },
    marks: ({ mine }, r) => (mine.in ? [{ id: "on", name: "On you", n: r.n, says: "A moult takes it off for good." }] : []),
    worth: (a, r) => (a.mine.in ? -2 * r.n : 0),
  },
  smells: {
    words: { name: "One nest", says: (r) => `When one dies, the others smell it and hit ${r.n} harder.` },
    rests: (a) => a.es.enc.enemies.every((e) => e.uid === a.e.uid || e.enemy !== a.e.enemy),
    fell(a, r) { for (const e of a.es.enc.enemies) if (e.enemy === a.e.enemy) might(a.es, e, r.n, r.is); },
  },
  reaches: { words: { name: "Narrow head", says: () => "When it reaches in, that goes past Shell. If you moult while it squeaks, it snaps at you, and still reaches in next turn." }, rests: (a) => shows(a.e) !== "squeaks" },
  // in: he is in a cast; n: the Shell it had.
  dresses: {
    words: { name: "Wants a shell", says: () => "If your old shell is lying there when your turn ends, it gets in and wears its Shell." },
    put: (a) => (a.mine.in ? "swings" : null),
    dusk(a, r) {
      const { es, s, e, mine } = a;
      if (s.cast <= 0 || e.justIn || (mine.in && s.cast <= mine.n)) return;
      const left = loseBlock(es, unit(e), e.block), cast = s.cast;
      Object.assign(mine, { in: true, n: cast });
      s.cast = left;
      plates(es, e, cast, r.is);
      say(a, "dresses", cast, "Gets into your old shell.");
    },
    fell: (a) => void (a.mine.in && a.e.block > 0 && (a.s.cast = a.e.block)),
    marks: ({ mine }) => (mine.in ? [{ id: "cast", name: "In your old shell", says: "Kill it to have the old shell back, with what is left." }] : []),
    worth: (a) => (a.mine.in ? -6 : 0),
  },
  // n: steps down; more: what its sand has grown by; done: the sand has taken health this turn.
  pit: {
    words: { name: "The pit", says: (r) => `You slide a step each turn, two if the sand hurts you: ${r.more} more on your hits for each, and ${r.deep} down it bites for ${r.bite}. A moult puts you back at the top.` },
    from: (r) => r.from,
    live: true,
    put: (a, r) => (a.mine.n >= r.deep ? "jaws" : null),
    size: (a, _r, move, n) => (move === "sand" ? n + a.mine.more : n),
    more: (a, r) => r.more * a.mine.n,
    moulted(a, r) {
      if (a.mine.n === 0) return;
      a.mine.n = 0;
      a.mine.more += r.sand;
      say(a, "climbs", 0, "Back at the lip.");
    },
    landed: (a, _r, hit, move) => void (move === "sand" && (hit.lost ?? 0) > 0 && (a.mine.done = true)),
    acted(a, r, move) {
      if (move === "sand") a.mine.n = Math.min(r.deep, a.mine.n + (a.mine.done ? 2 : 1));
      if (move === "jaws") Object.assign(a.mine, { n: 0, more: a.mine.more + r.sand });
      a.mine.done = false;
    },
    marks: ({ mine }, r) => [{ id: "steps", name: "Steps down", n: mine.n, says: mine.n === 0 ? "You are at the lip." : `Now ${r.more * mine.n} more.` }],
    worth: (a, r) => (a.mine.n >= r.deep ? -6 : 0),
  },
  halves: {
    // n: the Shell it had on as its last turn ended, which counts double as hers does. By hand, 2026-12-24: five meetings, nobody more than 2 health poorer.
    // It lay there growing plate one turn in four, and what it shed was worth 3 Might.
    words: { name: "Sheds in halves", says: () => `It sheds as you do, half by half: 1 Might for every ${TUNING.per} Shell, 2 if it was on last turn. Then it eats your old shell too, and heals.` },
    begins: (a, r) => plates(a.es, a.e, r.wears, r.is),
    acted: (a) => void (a.mine.n = a.e.block),
  },
  either: {
    words: { name: "Two blows", says: () => "One if you end your turn in Shell, the other if you end it Soft." },
    live: true,
    put: (a, r, picked) => (soft(a.es) ? (r.soft[picked] ?? null) : null),
    // The two grow as one.
    acted(a, r, move) {
      const twin = r.soft[move] ?? Object.keys(r.soft).find((k) => r.soft[k] === move);
      if (twin !== undefined) a.mine.made[twin] = (a.mine.made[twin] ?? 0) + 1;
    },
    marks(a, r) {
      // What it does to her, as the sign over its head has it: the hurdle takes half of the first blow she ends a turn Soft for. A stranger read 4 up there and 9 here (2026-12-24).
      const hurdle = a.s.wedge === 0 && holdsRule(a.es, "wedge");
      const said = (move: string, half = false): string => {
        const def = enemyDef(a.es.game.content, a.e.enemy).pattern.actions.find((x) => (x.id as string) === move)!, blow = a.hits(move), { times } = blow, n = half ? Math.floor(blow.n / 2) : blow.n;
        return n === 0 ? def.name : `${def.name} ${n}${times > 1 ? `, ${times} times` : ""}`;
      };
      const picked = a.order();
      return [{ id: "ways", name: "This turn", says: `In Shell: ${said(picked)}. Soft: ${said(r.soft[picked] ?? picked, hurdle)}.` }];
    },
  },
  // n: the Shell in the old shell it has on its horns.
  throws: {
    words: {
      name: "The fall",
      says: () => "When it throws you, you lose health equal to the Shell you are wearing, plus its Might.",
    },
    live: true,
    // A moult in the turn it throws is the answer. For a day that left it her old shell to throw at her (2026-12-24): somebody new, who had just
    // found out, was hit all the same, and it ended 6 of 8 of them when every other boss here had grown kinder (players, 2026-12-25).
    size: (a, _r, move, n) => (move === "throws" ? a.es.enc.player.block : n),
  },
  rasps: {
    // "It puts on the Shell it rasps off you": its Dart took 31, and it put on none (the sixth newcomer, 2026-12-24).
    words: { name: "Wants lime", says: () => "It puts on the Shell that its Rasp takes off you." },
    rests: (a, r) => shows(a.e) !== r.on,
    landed: (a, r, hit, move) => void (move === r.on && plates(a.es, a.e, hit.absorbed ?? 0, r.is)),
  },
  // in: it is behind its lid; done: it has had it; n: turns it has shot from in there.
  // Sixteen of 23 decks lost nothing to it (players, 2026-12-24): it healed behind its door and struck nobody, and whoever wanted Might
  // stood before it and made some. Now the door is the hard part, and how long that lasts is hers to say.
  lid: {
    words: { name: "Shuts its door", says: (r) => `At half its health it shuts itself in with ${r.shell} Shell and shoots more darts each turn. The hit that breaks the lid goes no further.`, more: () => "It does so once, and the hit that sends it in takes it no lower than half. In there it cannot smell you." },
    over: (a) => a.mine.done && !a.mine.in,
    put: (a) => (a.mine.in ? "shut" : null),
    // The blow that would have carried it past half meets the door, and the one that breaks the lid ends there: one card, twice
    // for 204, went through both and had it dead on turn 4 of a first run (player 10, 2026-12-24).
    takes: ({ e, mine }, _r, n) => (mine.in && e.block > 0 ? Math.min(n, e.block) : mine.done ? n : Math.min(n, e.block + Math.max(0, e.hp - Math.floor(e.maxHp / 2)))),
    again: (a, _r, move, times) => (move === "shut" ? times + a.mine.n : times),
    hurt(a, r) {
      const { es, s, e, mine } = a;
      if (e.hp <= 0 || e.hp * 2 > e.maxHp || mine.done) return;
      Object.assign(mine, { in: true, done: true, n: 0 });
      plates(es, e, r.shell, r.is);
      say(a, "shuts", r.shell, "It goes in and shuts the door.");
      s.smelt = s.smelt.filter((uid) => uid !== e.uid);
      showMove(es, e.uid, actionId("shut"));
    },
    acted: (a, _r, move) => { if (move === "shut") a.mine.n++; },
    // The lid gone, it comes out at her. A hit that goes past Shell lifts the Shell off for as long as it lands.
    between(a, r) {
      const { then } = enemyDef(a.es.game.content, a.e.enemy).pattern;
      if (then.kind !== "cycle" || a.e.block > 0 || !a.mine.in) return;
      a.mine.in = false;
      say(a, "opens", 1, "The lid is off.");
      showMove(a.es, a.e.uid, actionId(r.then));
      a.e.cursor.taken = then.order.length + then.order.indexOf(actionId(r.then)) + 1;
    },
  },
  // done: a hit of its move has landed on her.
  limbs: {
    words: { name: "Takes limbs", says: (r) => `If it hits you and leaves you less than ${r.left} Shell, it takes a limb. With none to spare its Sting carries you off, until you moult.` },
    live: true,
    // 2026-12-25: it carried her off every turn once she had no limb to spare, and ended 26 of 41 decks of somebody new. In place of
    // its Sting, which it circles before, it ends 13.
    put: carries, ahead: carries,
    landed: (a) => void (a.mine.done = true),
    acted(a, r) {
      const hit = a.mine.done;
      a.mine.done = false;
      if (!hit || a.es.enc.player.block >= r.left || !spare(a)) return;
      say(a, "takesLimb", 1, "Takes a limb.");
      // At once: what is only put by after its move waits for whoever moves next, and End turn said she would wake with the limb (2026-12-25).
      runEffect(a.es, [{ op: "mech", id: MOULT, ev: "limb", n: 1 }], SELF, null);
    },
  },
  // n: the damage that is still to be done before the ball is there; more: what it has gained in weight; done: it has been there this turn.
  ball: {
    words: {
      name: "The ball", says: () => "Your damage rolls the ball toward it, and every turn it rolls it back. Whoever it reaches gets all of it.",
      more: (r) => `The ball starts ${r.from} damage away from it and ${r.far - r.from} away from you. It comes ${r.back} toward you each turn and weighs ${r.more} more each time. Shell stops it like any other blow.`,
    },
    from: (r) => r.from,
    live: true,
    put: (a, r, picked) => (a.mine.n + r.back >= r.far ? (r.over[picked] ?? null) : null),
    size: (a, r, _move, n, as) => (as?.flags?.includes(BALL) === true ? weighs(a, r) : n),
    hurt(a, _r, hit) { if (hit !== null && !a.mine.done) a.mine.n = Math.max(0, a.mine.n - hit.amount); },
    settled: rollsOnIt,
    dusk: rollsOnIt,
    acted(a, r) {
      Object.assign(a.mine, { n: Math.min(r.far, a.mine.n + r.back), more: a.mine.more + r.more, done: false });
    },
    marks: (a, r) => (a.mine.n === 0 ? [] : [{ id: "ballTo", name: "The ball", n: a.mine.n, says: `${a.mine.n} more damage and it gets ${weighs(a, r)}.` }]),
    // Near her it is a blow to come, near the beast one that it gets.
    worth: (a, r) => (weighs(a, r) * (r.far / 2 - a.mine.n)) / r.far,
  },
  // n: the pairs it has.
  pairs: {
    // The lead's sentence, word for word (2026-12-24).
    words: { name: "Its legs", says: () => "Every hit takes off one pair of legs, no matter how hard it was. It attacks once for each pair it still has.", more: (r) => `It has ${r.n} pairs. With none left it cannot attack until some have grown back.` },
    from: (r) => r.n,
    live: true,
    put: (a, r) => (a.mine.n === 0 ? r.none : null),
    again: (a) => a.mine.n,
    struck(a) {
      if (a.mine.n <= 0) return;
      a.mine.n -= 1;
      say(a, "legsOff", a.mine.n, "A pair of legs comes off.");
    },
    marks: ({ mine }) => [{ id: "pairsLeft", name: "Pairs of legs", n: mine.n, says: `It has ${mine.n} ${mine.n === 1 ? "pair" : "pairs"} left.` }],
    worth: (a) => 3 * a.mine.n,
  },
};

/** The Hornet's Sting, once she has no limb to spare. */
function carries(a: At, _r: unknown, picked: string): string | null { return picked !== "sting" || spare(a) ? null : "carries"; }
/** The Might in so much Shell that the Slater sheds: what it still had on from its last turn counts double. */
const shedGives = (a: At, sheds: number): number => Math.floor((sheds + Math.min(sheds, a.mine.n)) / TUNING.per);

export const WOOD_DEEDS = {
  winds: NEXT,
  // The same with a reason of its own: it stops to see, it sits behind its door, he takes hold of what moves the claw.
  looks: NEXT, behind: NEXT, ropes: NEXT,
  lies: { says: () => "does nothing" },
  spent: { says: () => "does nothing more this turn" },
  regrows: {
    says: (n) => (n === 1 ? "a pair of legs grows back" : `${n} pairs of legs grow back`),
    now: (a, n) => Math.min(n, (pairsOf(a)?.n ?? 0) - a.mine.n),
    does(a, now) { a.mine.n += now; say(a, "regrows", now, null); },
  },
  rolls: { says: (n) => (n > 0 ? `rolls the ball ${n} toward you` : "rolls the ball toward you"), now: (a) => ballOf(a)?.back ?? 0 },
  body: {
    says: (n) => (n === 1 ? "one more hit does nothing to it" : `${n} more hits do nothing to it`),
    now: (a, n) => (a.mine.done ? 0 : n),
    does(a, now) { a.mine.n += now; say(a, "body", now, null); },
  },
  buries: { says: (n) => (n <= 1 ? "the grubs come up after this" : "the grubs come up next turn"), now: (a) => 2 - a.mine.n },
  watches: { says: () => "gets into your old shell if one lies there" },
  back: {
    says: (n) => (n > 0 ? `gains ${n} Might` : "gains Might for the Shell it sheds"),
    now: (a) => shedGives(a, Math.floor(a.e.block / 2)),
    does(a, now) {
      loseBlock(a.es, unit(a.e), Math.floor(a.e.block / 2));
      say(a, "halfCast", now, "The back half comes off.");
      might(a.es, a.e, now, "halves");
    },
  },
  front: {
    says: (n) => (n > 0 ? `gains ${n} Might` : "gains Might for the Shell it sheds"),
    now: (a) => shedGives(a, a.e.block),
    does(a, now) {
      say(a, "halfCast", now, "The front half comes off, and it eats it.");
      might(a.es, a.e, now, "halves");
    },
  },
  // What the front half was worth is counted before this eats it: it stands after `front` in the move.
  feeds: {
    says: (n) => `eats the half and your old shell${n > 0 ? `, and heals ${n}` : ""}`,
    now: (a) => Math.min(a.e.maxHp - a.e.hp, a.e.block + Math.floor(a.s.cast / 2)),
    does(a) {
      const { cast } = a.s, eats = loseBlock(a.es, unit(a.e), a.e.block) + Math.floor(cast / 2);
      a.s.cast = 0;
      if (cast > 0) say(a, "eatsCast", cast, null);
      mends(a.es, a.e, eats, "halves");
    },
  },
  strips: {
    says: (n) => `takes ${n} of your Shell to wear`,
    now: (a, n) => Math.min(n, a.es.enc.player.block),
    does: (a, now) => addBlock(a.es, unit(a.e), loseBlock(a.es, PLAYER, now)),
  },
  trips: { says: () => "you draw 1 card fewer", does(a) { a.s.beasts.fewer = 1; say(a, "trips", 1, "You draw one fewer."); } },
  // Until 2026-12-24 it took a turn to come out: a run saved in that turn still has it.
  out: NEXT,
} satisfies Record<string, DeedOf>;
