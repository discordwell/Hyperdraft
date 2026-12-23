// The rules of Act 2's beasts, Hasp.

import type { CardId, EncSim, EnemyId, EnemyState } from "../../../../packages/core/src/index.ts";
import {
  actionId, dealHit, defeatEnemies, enemyByUid, enemyDef, enemyMaxHp, heldBy, isFavor, loseBlock, pushEffect, raiseFallen, showMove, takeCard, toDiscard,
} from "../../../../packages/core/src/index.ts";
import { MOULT } from "../kinds.ts";
import { LUNGE, holdsNow } from "../moult.ts";
import type { At, DeedOf, Table } from "./own.ts";
import { BANG, PLAYER, SELF, comeIn, nameOf, pick, say, shows, soft, unit, yourTurn } from "./own.ts";

/** The card a Sabre Wasp leaves. */
export const GRUB = "grub_in";

export type HaspRule =
  /** What each turn's sharpening adds to the next cut; the turn on which they stop waiting. */
  | { readonly is: "waits"; readonly n: number; readonly until: number }
  | { readonly is: "lays"; readonly shell: number }
  | { readonly is: "gorges"; readonly most: number; readonly turns: number }
  | { readonly is: "undoes"; readonly n: number }
  | { readonly is: "glues"; readonly on: string }
  | { readonly is: "dodges" }
  | { readonly is: "walks"; readonly turns: number }
  | { readonly is: "sham"; readonly on: string; readonly n: number; readonly tells: number }
  | { readonly is: "broods"; readonly turns: number; readonly into: string; readonly count: number }
  /** Just out of the egg: it gains nothing as a fight drags on. */
  | { readonly is: "young" }
  | { readonly is: "bangs" }
  /** The suits from the front, and which of them this one has on. */
  | { readonly is: "queues"; readonly suits: readonly string[]; readonly at: number }
  | { readonly is: "knocks"; readonly at: number; readonly falls: number; readonly more: number }
  | { readonly is: "door"; readonly on: string; readonly each: number }
  /** `drops`: what it has to lose in a turn to drop them, or null for one that never does. */
  | { readonly is: "robs"; readonly each: number; readonly drops: number | null }
  | { readonly is: "cooks"; readonly at: number; readonly per: number; readonly eats: number };

/** It has lost its head and walks on. */
const headless = (es: EncSim, s: At["s"], e: EnemyState): boolean => ruled(es, e, "walks") && s.beasts.foes[e.uid]?.in === true;
const ruled = (es: EncSim, e: Pick<EnemyState, "enemy">, is: HaspRule["is"]): boolean =>
  ((enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as { readonly rules: readonly { readonly is: string }[] } | undefined)?.rules ?? []).some((r) => r.is === is);
/** Those that stand there and have their heads. */
const whole = (a: At): EnemyState[] => a.es.enc.enemies.filter((e) => !headless(a.es, a.s, e));

/** Whom a headless one walks into this turn: her as often as not. */
function walksInto(a: At): void {
  const others = whole(a).filter((e) => e.uid !== a.e.uid);
  a.mine.at = others.length === 0 || pick(a.es, `walks/${a.e.uid}/${a.es.enc.turn}`, [0, 1]) === 0 ? null : pick(a.es, `into/${a.e.uid}/${a.es.enc.turn}`, others).uid;
}

/** Whose claw it is is settled as it is found out: of a pair, one is a sham. */
function found(a: At): void {
  const { es, s, mine } = a, first = s.beasts.sham;
  mine.done = true;
  mine.in = first === null ? pick(es, "sham", [true, false]) : !first;
  s.beasts.sham ??= mine.in;
  say(a, mine.in ? "sham" : "real", 1, mine.in ? "It rings like a tray. There is nothing in it." : "That claw is real.");
}

/** What she reddens as this turn ends. */
const reddens = (a: At, r: { readonly per: number }): number => 1 + Math.floor(a.es.enc.player.block / r.per) + a.mine.more;

export const HASP: Table<HaspRule> = {
  // n: turns he has sharpened.
  waits: {
    words: { name: "Waits for you", says: (r) => `It leaves you alone while you have Shell on, and sharpens. Go Soft and it cuts. From turn ${r.until} it cuts anyway.` },
    live: true,
    put: (a, r) => (a.es.enc.turn + (yourTurn(a.es) ? 0 : 1) >= r.until ? "opens" : soft(a.es) ? (LUNGE as string) : null),
    size: (a, r, move, n) => (move === (LUNGE as string) ? n + r.n * a.mine.n : n),
    acted(a, _r, move) {
      if (move === "sharpens") a.mine.n += 1;
      if (move === (LUNGE as string)) a.mine.n = 0;
    },
    marks: (a, r) => (a.mine.n > 0 ? [{ id: "edge", name: "Sharpened", n: r.n * a.mine.n, says: `Its next cut does ${r.n * a.mine.n} more.` }] : []),
    worth: (a, r) => -0.6 * r.n * a.mine.n,
  },
  lays: { words: { name: "Feels for a way in", says: (r) => `If its drill finds less than ${r.shell} Shell on you, it leaves a Grub in your deck.` } },
  // n: turns it still lies up full.
  gorges: {
    words: { name: "Flat until it drinks", says: (r) => `While it is flat, no hit does more than ${r.most} to it. Once it has drunk, every hit does double, for ${r.turns} turns.` },
    put: (a) => (a.mine.n > 0 ? "full" : null),
    takes: (a, r, n) => (a.mine.n > 0 ? 2 * n : Math.min(r.most, n)),
    landed(a, r, hit) {
      if ((hit.lost ?? 0) <= 0 || a.mine.n > 0) return;
      a.mine.n = r.turns;
      a.mine.flat = true;
      say(a, "drinks", r.turns, "It fills, and goes tight.");
    },
    // The bite that filled it is no turn of lying up.
    acted: (a) => void (a.mine.flat ? (a.mine.flat = false) : a.mine.n > 0 && (a.mine.n -= 1)),
    marks: ({ mine }, r) => (mine.n > 0 ? [{ id: "full", name: "Full", n: mine.n, says: "Every hit on it does double." }] : [{ id: "flat", name: "Flat", says: `${r.most} a hit and no more.` }]),
    worth: (a) => 7 * a.mine.n,
  },
  undoes: { words: { name: "Undoes your straps", says: (r) => `For each strap it undoes, your shell holds ${r.n} less until you moult.` } },
  glues: {
    words: { name: "Spits glue", says: () => "When it spits, the cards left in your hand are glued there until you moult." },
    keepsHand: (a, r) => shows(a.e) === r.on,
  },
  // n: hits it has been thrown.
  dodges: {
    words: { name: "Whirls", says: () => "Every second hit on it misses." },
    takes: (a, _r, n) => (a.mine.n % 2 === 1 ? 0 : n),
    struck(a) {
      a.mine.n += 1;
      if (a.mine.n % 2 === 0) say(a, "whirls", 1, "It spins, and you hit nothing.");
    },
    instead: (a) => (a.mine.n % 2 === 1 ? "This hit will miss." : null),
    marks: ({ mine }) => [mine.n % 2 === 1 ? { id: "misses", name: "Next hit misses", says: "It is spinning." } : { id: "lands", name: "Next hit lands", says: "The one after it will miss." }],
    worth: (a) => (a.mine.n % 2 === 1 ? -2 : 0),
  },
  // in: it has lost its head; n: turns it still walks; at: whom it walks into.
  walks: {
    words: { name: "Goes on without its head", says: (r) => `Killed, it walks on for ${r.turns} turns and kicks whoever it walks into, you or another foe. Nothing hurts it then.` },
    live: true,
    put: (a) => (!a.mine.in ? null : a.mine.at === null || enemyByUid(a.es, a.mine.at) === null ? "kicks" : "blunders"),
    open: (a) => !a.mine.in,
    gone(a, r, was) {
      if (was.was.hp > 0 || a.mine.in || whole(a).length === 0) return;
      const mine = yourTurn(a.es);
      raiseFallen(a.es, was, { hp: 1, ...(mine ? { acts: true } : {}) });
      const e = enemyByUid(a.es, was.was.uid);
      if (e === null) return;
      Object.assign(a.mine, { in: true, n: r.turns });
      const up: At = { ...a, e };
      walksInto(up);
      say(up, "headless", r.turns, "Its head is off. It gets up.");
      if (mine) showMove(a.es, e.uid, actionId(a.mine.at === null ? "kicks" : "blunders"));
    },
    turn: (a) => void (a.mine.in && walksInto(a)),
    acted(a) {
      if (!a.mine.in) return;
      a.mine.n -= 1;
      if (a.mine.n <= 0) defeatEnemies(a.es, [a.e.uid], "fled");
    },
    // Headless ones alone keep no fight going.
    mourns: (a) => void (a.mine.in && whole(a).length === 0 && defeatEnemies(a.es, a.es.enc.enemies.map((e) => e.uid), "fled")),
    marks: (a) => {
      if (!a.mine.in) return [];
      const to = a.mine.at === null ? null : enemyByUid(a.es, a.mine.at);
      return [{ id: "headless", name: "Headless", n: a.mine.n, says: `It walks into ${to === null ? "you" : nameOf(a.es, to)} this turn. Nothing hurts it.` }];
    },
    worth: (a) => (a.mine.in ? -4 * a.mine.n : 0),
  },
  // done: she knows; in: it is a sham.
  sham: {
    words: { name: "One big claw", says: (r) => `Either the claw is real, or it grew back with nothing in it and does ${r.n}. One hit of ${r.tells} or more tells you which.` },
    size: (a, r, move, n) => (move === r.on && a.mine.done && a.mine.in ? r.n : n),
    // The forecast is told no more than she is: it reads the whole blow.
    acts: (a, r) => void (shows(a.e) === r.on && !a.mine.done && a.es.run.ahead !== true && found(a)),
    hurt: (a, r, hit) => void (hit !== null && hit.amount >= r.tells && !a.mine.done && found(a)),
    marks: ({ mine }, r) => (mine.done ? [mine.in ? { id: "shamClaw", name: "A sham", says: `There is nothing in it. It does ${r.n}.` } : { id: "realClaw", name: "Real", says: "There is something in it." }] : []),
    worth: (a) => (a.mine.done ? 2 : 0),
  },
  // in: she is roused; n: blows since; done: the eggs are hatched.
  broods: {
    words: { name: "Minds its eggs", says: (r) => `It leaves you alone until you hit it. At the end of turn ${r.turns} the eggs hatch.` },
    live: true,
    put: (a) => (!a.mine.in ? null : a.mine.n % 2 === 0 ? "pincers" : "nips"),
    struck(a) {
      if (a.mine.in || a.e.hp <= 0) return;
      a.mine.in = true;
      a.s.smelt = a.s.smelt.filter((uid) => uid !== a.e.uid);
      say(a, "roused", 1, "It leaves the eggs and comes for you.");
      if (yourTurn(a.es)) a.show();
    },
    acted(a, r, move) {
      if (move === "pincers" || move === "nips") a.mine.n += 1;
      hatch(a, r);
    },
    turn: (a, r) => void (a.es.enc.turn > r.turns && hatch(a, r)),
    marks: (a, r) => (a.mine.done ? [] : [{ id: "eggs", name: "Eggs", n: Math.max(1, r.turns + 1 - a.es.enc.turn), says: `${young(a, r)} young come out. Kill it first and they never will.` }]),
    worth: (a, r) => (a.mine.done ? 0 : -2.5 * Math.min(r.turns, a.es.enc.turn)),
  },
  young: { words: null },
  // done: this move's fist has landed; flat: it broke her Shell.
  bangs: {
    words: { name: "Fist, then bang", says: () => "The fist lands, then the bang. If the fist breaks your Shell, the bang is double and goes to health." },
    size(a, _r, move, n, as) {
      if (as === null || !as.flags.includes(BANG)) return n;
      if (a.mine.done) return a.mine.flat ? 2 * n : n;
      const fist = a.hits(move).n, shell = a.es.enc.player.block;
      return shell > 0 && shell <= fist && a.s.stand === null && a.s.slip === 0 ? 2 * n : n;
    },
    landed(a, _r, hit) {
      if (hit.flags.includes(BANG)) return;
      Object.assign(a.mine, { done: true, flat: (hit.absorbed ?? 0) > 0 && soft(a.es) });
      if (a.mine.flat) say(a, "breaks", 1, "The fist breaks the shell.");
    },
    acted: (a) => void Object.assign(a.mine, { done: false, flat: false }),
  },
  queues: {
    words: { name: "They queue", says: () => "Kill one, and every smaller one moves up a suit, with full health." },
    fell(a, r) {
      for (const e of a.es.enc.enemies) {
        const at = r.suits.indexOf(e.enemy);
        if (at <= r.at) continue;
        const suit = r.suits[at - 1]! as EnemyId, hp = enemyMaxHp(a.es.game, a.es.run, enemyDef(a.es.game.content, suit));
        Object.assign(e, { enemy: suit, hp, maxHp: hp });
        say({ es: a.es, e }, "movesUp", at - 1, "The next one gets into the suit.");
      }
    },
  },
  // n: knocks since the last fall; more: falls so far; in: it listens, and each card is two.
  knocks: {
    words: { name: "Answers knocks", says: (r) => `Each card you play is a knock. Every ${ordinal(r.at)} knock brings the ceiling down on everybody, you and all foes, for ${r.falls}, and ${r.more} more each time.` },
    card(a, r) {
      const { es, mine } = a;
      mine.n += mine.in ? 2 : 1;
      if (mine.n < r.at) return;
      const n = r.falls + r.more * mine.more;
      Object.assign(mine, { n: 0, more: mine.more + 1 });
      say(a, "ceiling", n, "The ceiling comes down.");
      dealHit(es, SELF.source, null, PLAYER, n, false);
      for (const e of [...es.enc.enemies]) dealHit(es, SELF.source, null, unit(e), n, false);
    },
    acted: (a, _r, move) => void (a.mine.in = move === "listens"),
    marks: ({ mine }, r) => [{ id: "count", name: "Knocks", n: mine.n, says: `${r.at - mine.n} more and the ceiling comes down: ${r.falls + r.more * mine.more} on everybody.${mine.in ? " Each card is two knocks this turn." : ""}` }],
  },
  // n: cards it has counted.
  door: {
    words: { name: "Behind a door", says: (r) => `While the door is shut you cannot hurt it, and it counts your cards. Then it comes out, and hits ${r.each} harder for each.` },
    takes: (a, r, n) => (shows(a.e) === r.on ? 0 : n),
    instead: (a, r) => (shows(a.e) === r.on ? "The door is shut: it does nothing." : null),
    size: (a, r, move, n) => (move === "comes" ? n + r.each * a.mine.n : n),
    card: (a, r) => void (shows(a.e) === r.on && (a.mine.n += 1)),
    acted: (a, _r, move) => void (move === "comes" && (a.mine.n = 0)),
    marks: (a, r) => (shows(a.e) === r.on || a.mine.n > 0 ? [{ id: "counted", name: "Cards counted", n: a.mine.n, says: `${r.each * a.mine.n} more when it comes out.` }] : []),
  },
  // n: health it has lost this turn; more: cards it has the use of that lie elsewhere.
  robs: {
    words: { name: "Robs you", says: (r) => `It takes the last card you play each turn, and hits ${r.each} harder for each it has. ${r.drops === null ? "They come back when the shell breaks." : `Take ${r.drops} health off it in one turn and it drops them all.`}` },
    size: (a, r, _move, n) => n + r.each * (heldBy(a.es, a.e.uid).length + a.mine.more),
    turn: (a) => void (a.mine.n = 0),
    hurt(a, r, hit) {
      if (hit === null) return;
      a.mine.n += hit.lost;
      const has = heldBy(a.es, a.e.uid), n = has.length + a.mine.more;
      if (r.drops === null || a.mine.n < r.drops || n === 0) return;
      a.mine.more = 0;
      for (const card of has) toDiscard(a.es, card);
      say(a, "drops", n, "It drops the lot.");
    },
    dusk(a) {
      const { last } = a.s.beasts, { discard } = a.es.enc.piles;
      if (last === null || isFavor(a.es.run, last)) return;
      // One that stays in force, or is used up, only counts.
      if (discard.includes(last)) takeCard(a.es, last, a.e.uid);
      else a.mine.more += 1;
      say(a, "robbed", 1, "It has the last card you played.");
    },
    marks(a, r) {
      const n = heldBy(a.es, a.e.uid).length + a.mine.more;
      return [{ id: "took", name: "Cards it has", n, says: n === 0 ? "It has none yet." : `Its hits do ${r.each * n} more.${r.drops === null ? "" : ` ${Math.max(0, r.drops - a.mine.n)} more health off it this turn and it drops them.`}` }];
    },
    worth: (a) => -5 * (heldBy(a.es, a.e.uid).length + a.mine.more),
  },
  // n: how red she is; more: how much hotter the water is; flat: this turn's red is on her.
  cooks: {
    words: { name: "Cooks you", says: (r) => `You redden 1 a turn, and 1 more for every ${r.per} Shell you wear. At ${r.at} it eats: ${r.eats}, past Shell. A moult takes the red off, and makes the water 1 hotter.` },
    live: true,
    put: (a, r) => (a.mine.n + (a.mine.flat ? 0 : reddens(a, r)) >= r.at ? "eats" : null),
    turn: (a) => void (a.mine.flat = false),
    dusk: (a, r) => void Object.assign(a.mine, { n: a.mine.n + reddens(a, r), flat: true }),
    moulted(a) {
      Object.assign(a.mine, { n: 0, more: a.mine.more + 1 });
      say(a, "cools", a.mine.more, "The red stays in the old shell. More wood goes on the fire.");
    },
    acted: (a, _r, move) => void (move === "eats" && (a.mine.n = 0)),
    marks: (a, r) => [{ id: "red", name: "Red", n: a.mine.n, says: `${reddens(a, r)} more as this turn ends.` }],
    worth: (a) => -1.2 * a.mine.n - 3 * a.mine.more,
  },
};

const ordinal = (n: number): string => (n === 12 ? "twelfth" : n === 10 ? "tenth" : `${n}th`);

/** As many as there is ground for: a page shows five foes side by side. */
const young = (a: At, r: Extract<HaspRule, { readonly is: "broods" }>): number => Math.min(r.count, 5 - a.es.enc.enemies.length);
/** The eggs hatch, once, and she has nothing left to sit on. */
function hatch(a: At, r: Extract<HaspRule, { readonly is: "broods" }>): void {
  if (a.mine.done || a.es.enc.turn < r.turns) return;
  Object.assign(a.mine, { done: true, in: true });
  const n = young(a, r);
  say(a, "hatch", n, "The eggs hatch.");
  for (let i = 0; i < n; i++) comeIn(a.es, r.into);
}

export const HASP_DEEDS = {
  sharpens: { says: (n) => `${n} more on its next cut` },
  cleans: { says: () => "leaves you alone" },
  feelers: { says: () => "does nothing" },
  lies_up: { says: (n) => (n > 1 ? `does nothing for ${n} turns` : "does nothing, then is hungry again"), now: (a) => (a.mine.n > 1 ? a.mine.n : 0) },
  // `n`: the Shell that keeps a grub out.
  lays: {
    says: (n) => (n > 0 ? "leaves a Grub in your deck" : "no Grub: you are thick enough"),
    now: (a, n) => ((yourTurn(a.es) ? a.es.enc.player.block : a.s.beasts.missed ? 99 : a.s.beasts.found) < n ? 1 : 0),
    does(a, now) {
      if (now === 0) return say(a, "noGrub", 1, null);
      say(a, "lays", 1, "It leaves a grub in there.");
      pushEffect(a.es, [{ op: "addJunk", card: GRUB as CardId, to: "discard" }], SELF, null);
    },
  },
  undoes: {
    says: (n) => `your shell holds ${n}`,
    now: (a, n) => Math.max(0, holdsNow(a.s) - n),
    does(a, _now, n) {
      const { es, s } = a, less = Math.min(n, s.holds);
      s.holds -= less;
      s.beasts.undone += less;
      say(a, "undoes", n, "A strap goes.");
      const over = es.enc.player.block - holdsNow(s);
      if (over > 0) loseBlock(es, PLAYER, over);
    },
  },
  glues: {
    says: (n) => (n === 0 ? "glues what is left in your hand" : n === 1 ? "glues the card left in your hand" : `glues the ${n} cards left in your hand`),
    now: (a) => a.es.enc.piles.hand.length,
    does(a, now) {
      a.s.beasts.glued = a.es.enc.piles.hand.map((h) => h.uid);
      say(a, "glues", now, now === 0 ? null : "Your hand is glued to you.");
    },
  },
  blunders: {
    says: (n) => `kicks another foe for ${n}`,
    does(a, now) {
      const to = a.mine.at === null ? null : enemyByUid(a.es, a.mine.at);
      if (to === null) return;
      say(a, "blunders", now, `It walks into ${nameOf(a.es, to)}.`);
      dealHit(a.es, { src: "enemy", enemy: a.e.uid }, unit(a.e), unit(to), now, false);
    },
  },
  steps: { says: (n) => `${n} next turn`, now: (a) => a.hits("hits").all },
  listens: { says: () => "next turn each card is two knocks" },
  rakes: { says: (n) => `you redden ${n} more`, does(a, now) { a.mine.n += now; say(a, "rakes", now, null); } },
} satisfies Record<string, DeedOf>;
