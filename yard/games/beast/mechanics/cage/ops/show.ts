// The Show family (synthesis 5.4, 7, 8.3, 12.2; A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-4-p-show.md): the
// pool's `show` words (types.ts `POOL_WORDS.show`), each with its act, its words, its worth and what it grows with and On
// Camera's count. Star Power's, Go Viral's and The Crowd Goes Wild's rules (B1, B4) are the
// probe's words, P-rules' in rules.ts.
//
// - On Camera, a name no player reads since 2026-12-24 (three cards used it, and a first-time player could not say what it
//   did): the cards say what it does, and so does its sign. `onCamera n` on its thing, `onCameraLoose n` on every loose
//   thing: each adds n On Camera to a thing (the fixer's F1). The first time a card's Fright or Loud reaches a thing On
//   Camera, that card gives him 1 Hype for each On Camera on it, at once, so a reader later in the same card reads it. Once a card: a card that reaches it twice pays
//   once, and each hit of a card that hits more than once is a card aimed at it (`again`). Only a card's Fright pays (a port made for a card); a door that shuts on the thing ends it.
// - `stream n` (Live Stream, a power): at each turn's start, n Hype for each loose thing. `hypeTurn n`, its better face's, a
//   power: at each turn's start, n Hype. 2026-12-24: it read On Camera, so its words named a mark.
// - `trend n` (Trending, 2026-12-24): n Hype, or twice what the last one of this fight gave where that is more, so a better
//   one and a plain one carry one another on.
// - `hypeByHits n` (Reaction Shot, 2026-12-24): until his next turn, each hit that reaches him gives n Hype once it has landed,
//   whatever his Block stops of it. One the bars take whole does not reach him. Copies add.
// - `hypeHolds n` (Crowd Barrier, 2026-12-24): this turn, 1 Hype holds n bars of a door that is short, before his health holds
//   any (rules.ts `hypeHeld`). Copies do not add: the best one counts.
// - `hypeByNoise n` (Going Live): Hype equal to n percent of this turn's Loud, rounded down.
// - `hypeByLoose n` (Hype Man, and Like and Subscribe's better face): n Hype for each loose thing (2026-12-22).
// - `hypeBlock n` (Bodyguards, a power; B10): each time he gains Hype, whatever gives it, he gains as much Block, and n
//   more once a card. Copies add. 2026-12-22 (the cards round): it spent all his Hype into Block at each turn's start, so
//   the Show's guard took the Show's count.
// - `hypeLoud n` (Superfan, a power): each card that gives Hype is Loud n more for each Hype it gives. The Hype a card
//   gives is what its own operations raised his Hype by when its Loud step begins (his Hype then, less his Hype as it
//   began), so the Loud is fixed before the noise lands. `hypeMore n`, its better face's, a power: a card that gives Hype
//   gives n more, with the first Hype it gives.
// - `premiere n` (Premiere Night, aimed; the fixer's F1: not used up): all his Hype is spent, n Fright on its thing for
//   each Hype spent.
// - Running Commentary (boss trophy): a card that gave Hype and frightened a thing draws him a card after it; its price,
//   each card that gives Hype is Loud 2 more.
//
// Every power adds per copy (the fixer's F4): a second copy adds its n. Every number is a draft number.
//
// The family's state is plain JSON (`ShowState`). A card's own bookkeeping (what it paid for, whether it frightened, his
// Hype as it began) is set back at its end (`played`) and at each turn's start, so a card that does nothing leaves the
// state as it found it (index.ts `spentForNothing` compares the cage before and after a dry play).

import type { CountDef, EncSim } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, RuleCtx, ScalesCount } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { makersOf } from "../../../content/statuses.ts";
import { SHOW_KINDS } from "../pool/show.ts";
import { BAR, BLOCK, FOE_HP } from "../value.ts";
import type { CardFight } from "../value.ts";
import { CAGE_TUNING } from "../tuning.ts";
import { wouldSpend } from "../now.ts";
import type { Said, Who } from "../words.ts";
import type { Family, PointCtx, Points, Quantity, WordAct, WordNow } from "./family.ts";
import { famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.show`). */
export type ShowState = {
  /** On Camera on each thing, by uid as text: what every card that reaches it pays in Hype. */
  cam: Record<string, number>;
  /** The things On Camera that have paid for the card being played: each pays once a card. */
  paid: number[];
  /** His Hype as the card being played began. */
  before: number;
  /** What Superfan adds to the card's Loud, set as its Loud step begins. */
  liftFan: number;
  /** Live Stream's Hype a turn for each loose thing, every copy's n added. */
  stream: number;
  /** The Bodyguards down. */
  front: number;
  /** Superfan's Loud for each Hype a card gives, every copy's n added. */
  fan: number;
  // The better faces' (2026-12-22), each absent where there is none, as in a fight saved before them.
  /** The card being played has given Hype: what a power adds to a card's Hype comes with the first of it. */
  gave?: true;
  /** Live Stream's Hype a turn whatever is loose, Bodyguards' Block more once a card, Superfan's Hype more a card. */
  turn?: number;
  frontMore?: number;
  more?: number;
  /** What the last Trending gave (2026-12-24). */
  trend?: number;
  /** Until his next turn: the Hype each hit on him gives, every Reaction Shot's n added, and the bars a Hype holds at a short door. */
  shots?: number;
  holds?: number;
};

const fresh = (): ShowState => ({ cam: {}, paid: [], before: 0, liftFan: 0, stream: 0, front: 0, fan: 0 });

/** The family's state, made where the fight has none: for a word that writes it. */
const stateOf = (s: CageState): ShowState => famOf(s, "show");
/** The family's state where the fight has one, made nowhere: for a point every card meets. */
const peek = (s: CageState): ShowState | undefined => s.fam?.show;

/** The mark's name, where one is needed: over its sign's words, and in the list of the marks. */
export const GIVES_HYPE = "Gives Hype";
/** What n of the mark do on one thing, for its sign's words. */
export const onCameraNow = (n: number): string => `Each card that frightens it gives ${n} Hype, until a door shuts on it.`;

/** A thing's On Camera, for the page's chip (0: none). */
const onCameraOf = (s: CageState, uid: number): number => peek(s)?.cam[key(uid)] ?? 0;

/** n percent of x, rounded down; a third is exactly a third. */
const share = (x: number, n: number): number => (n === 33 || n === 34 ? Math.floor(x / 3) : Math.floor((x * n) / 100));

/** A share in percent before a noun, as a person says it: "half this turn's Loud". */
function shareOf(n: number, noun: string): string {
  switch (n) {
    case 25:
      return `¼ of ${noun}`;
    case 33:
    case 34:
      return `⅓ of ${noun}`;
    case 50:
      return `half ${noun}`;
    case 75:
      return `¾ of ${noun}`;
    case 100:
      return noun;
    case 150:
      return `1½ times ${noun}`;
    case 200:
      return `twice ${noun}`;
    default:
      return `${n}% of ${noun}`;
  }
}

/** The On Camera on the things not in the cage, added. */
function looseCamera(s: CageState, st: ShowState, uids: readonly number[]): number {
  return uids.filter((u) => !s.inCage.includes(u)).reduce((n, u) => n + (st.cam[key(u)] ?? 0), 0);
}

/** What Superfan adds to the Loud of a card that gave the Hype he has now past what he had before it. */
const liftOf = (st: ShowState, s: CageState): number => st.fan * Math.max(0, s.hype - st.before);

/** The cage as a card's Loud is about to land on it, for the Loud it would have (now.ts): nothing is changed. */
export function beforeItsLoud(s: CageState): CageState {
  const st = peek(s);
  return st === undefined ? s : { ...s, fam: { ...s.fam, show: { ...st, liftFan: liftOf(st, s) } } };
}

/** A card's own bookkeeping, set back: nothing paid, his Hype now as the next card's start. */
function nextCard(st: ShowState, s: CageState): void {
  st.paid = [];
  st.before = s.hype;
  st.liftFan = 0;
  delete st.gave;
}

/** A hit has reached him: what Reaction Shot gives for it, told as `FILMED` with whose hit it was. */
export function filmed({ s, kit }: PointCtx, by: number): void {
  kit.addHype(peek(s)?.shots ?? 0, FILMED, by);
}
export const FILMED = "show:filmed";

/** What a Trending gives now: twice what the last one gave, and its own number at least. */
const trending = (s: CageState, n: number): number => Math.max(n, 2 * (peek(s)?.trend ?? 0));

// ---- the acts --------------------------------------------------------------------------------------------------------

/** Adds n to what the copies before it have down. */
function add(st: ShowState, k: "turn" | "frontMore" | "more" | "shots", n: number): void {
  if (n > 0) st[k] = (st[k] ?? 0) + n;
}

function putOn(w: WordAct, uids: readonly number[]): void {
  if (w.n <= 0) return;
  const st = stateOf(w.s);
  for (const uid of uids) {
    const now = (st.cam[key(uid)] ?? 0) + w.n;
    st.cam[key(uid)] = now;
    w.port.emit("show:on", now, uid);
  }
}

function apply(ev: PoolCardEv, w: WordAct): void {
  switch (ev) {
    case "onCamera":
      if (w.aim !== undefined) putOn(w, [w.aim.uid]);
      return;
    case "onCameraLoose":
      putOn(w, w.kit.reached().map((th) => th.uid));
      return;
    case "stream":
      stateOf(w.s).stream += w.n;
      w.port.emit("power", w.n);
      return;
    case "hypeTurn":
      add(stateOf(w.s), "turn", w.n);
      w.port.emit("power", w.n);
      return;
    case "hypeByNoise":
      w.kit.addHype(share(w.s.noise, w.n));
      return;
    case "hypeByLoose":
      w.kit.addHype(w.n * w.kit.loose().length);
      return;
    case "hypeBlock": {
      const st = stateOf(w.s);
      st.front += 1;
      add(st, "frontMore", w.n);
      w.port.emit("power", w.n);
      return;
    }
    case "hypeLoud":
      stateOf(w.s).fan += w.n;
      w.port.emit("power", w.n);
      return;
    case "hypeMore":
      add(stateOf(w.s), "more", w.n);
      w.port.emit("power", w.n);
      return;
    case "trend": {
      const n = trending(w.s, w.n);
      stateOf(w.s).trend = n;
      w.kit.addHype(n);
      return;
    }
    case "hypeByHits":
      add(stateOf(w.s), "shots", w.n);
      w.port.emit("show:shooting", w.n);
      return;
    case "hypeHolds": {
      const st = stateOf(w.s);
      st.holds = Math.max(st.holds ?? 0, w.n);
      w.port.emit("show:holds", w.n);
      return;
    }
    case "premiere": {
      if (w.aim === undefined) return;
      const spent = w.kit.spendHype();
      w.kit.frighten(w.aim.uid, w.n * spent);
      return;
    }
    default:
      throw new Error(`the Show builds no word ${ev}`);
  }
}

// ---- the words -------------------------------------------------------------------------------------------------------

function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  switch (ev) {
    case "onCamera":
      return `each card that frightens ${who === "it" ? "it" : "a thing"} gives ${num} Hype`;
    case "onCameraLoose":
      return `every loose thing gives ${num} Hype each time a card frightens it`;
    case "stream":
      return `this fight, each loose thing gives ${num} Hype a turn`;
    // A3 r2 (judge-bold B18): all of it at 100, so the words say the count as the plan's scales words read it.
    case "hypeByNoise":
      return `gain Hype equal to ${shareOf(k, "this turn's Loud")}`;
    case "hypeTurn":
      return `this fight, gain ${num} Hype a turn`;
    case "hypeByLoose":
      return `gain ${num} Hype for each loose thing`;
    case "hypeBlock":
      return `this fight, when you gain Hype, gain as much ${said.block}${k > 0 ? `, +${num} for each card` : ""}`;
    case "hypeLoud":
      return `this fight, cards that give Hype are ${num} louder for each Hype they give`;
    case "hypeMore":
      return `this fight, cards that give Hype give ${num} more`;
    case "trend":
      return `gain ${num} Hype. This fight, each Trending gives twice as much as the last`;
    case "hypeByHits":
      return `until your next turn, each hit on you gives ${num} Hype, blocked or not`;
    case "hypeHolds":
      return k === 1 ? "this turn, each bar your door is short costs 1 Hype, not health" : `this turn, every ${num} bars your door is short cost 1 Hype, not health`;
    case "premiere":
      return `${said.held.has("confetti") ? "spend half your Hype" : "spend all your Hype"}: frighten ${who} ${num} for each`;
    default:
      return ev;
  }
}

function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "It";
  switch (ev) {
    case "show:on":
      return `${it} gives you ${n} Hype each time a card frightens it.`;
    case "show:camera":
      return `${it} gives you ${n} Hype.`;
    case FILMED:
      return `${SHOW_KINDS.reaction_shot.name}: the hit gives you ${n} Hype.`;
    case "show:shooting":
      return `Until your next turn, each hit on you gives ${n} Hype.`;
    case "show:holds":
      return `This turn, ${n === 1 ? "each bar" : `every ${n} bars`} your door is short ${n === 1 ? "costs" : "cost"} 1 Hype, not health.`;
    case "show:stream":
      return `${SHOW_KINDS.live_stream.name}: you gain ${n} Hype.`;
    case "show:front":
      return `${SHOW_KINDS.front_row.name}: you gain ${n} Block.`;
    case "show:fan":
      return `${SHOW_KINDS.superfan.name}: this card is Loud ${n} more.`;
    case "show:more":
      return `${SHOW_KINDS.superfan.name}: this card gives ${n} more Hype.`;
    default:
      return null;
  }
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  switch (ev) {
    case "hypeByNoise":
      return share(fight.s.noise, n);
    case "hypeByLoose":
      return n * fight.kit.loose().length;
    case "trend":
      return trending(fight.s, n);
    case "premiere":
      return n * wouldSpend(fight);
    default:
      return null;
  }
}

// ---- the worth -------------------------------------------------------------------------------------------------------

/**
 * The fight a word is priced on, as value.ts `A_FIGHT` sizes the probe's (its own numbers, never a win rate's): a point of
 * Hype at the best reader's Fright (Worth the Hype's 3) in the half of hands that draw it and the half of decks that hold
 * one; the cards of a hand after this one that carry a Loud (the starter's six of ten, four cards after it); the loose
 * things a card meets and the things in the cage; a fight's turns and those left after a power goes down; the hits a turn
 * brings; a card drawn (the starter's Surprise!); the Hype a Show card gives, and the cards a turn that give it; how many hits
 * reach him in a turn; the bars a door is short, and the share of turns he holds one.
 */
const F = { perHype: 3, drawn: 0.5, reader: 0.5, reach: 2.4, loose: 1.5, caged: 0.5, turns: 3, turnsAfter: 2, hits: 7.5, card: 5, given: 3, givers: 1.5, hitsOn: 2, short: 3, holds: 0.5 } as const;

/** n Hype, in health. */
const hype = (n: number): number => n * F.perHype * FOE_HP * F.drawn * F.reader;

/** One play of a word, in health, on the fight a card meets (value.ts `opWorth`). */
function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  switch (ev) {
    // Hype from the cards that reach it after this one, this turn.
    case "onCamera":
      return hype(n * F.reach);
    case "onCameraLoose":
      return hype(n * F.reach) * F.loose;
    // Paid for what is loose at each turn's start left.
    case "stream":
      return hype(n * F.loose * F.turnsAfter);
    case "hypeTurn":
      return hype(n * F.turnsAfter);
    case "hypeByNoise":
      return hype((k.noise * n) / 100);
    case "hypeByLoose":
      return hype(n * F.loose);
    // The Hype a turn's Show cards give, as Block each turn left, and the better face's n more a card, up to a turn's hits.
    case "hypeBlock":
      return BLOCK * Math.min(F.givers * (F.given + n), F.hits) * F.turnsAfter;
    case "hypeMore":
      return hype(n * F.givers * F.turnsAfter);
    // One copy, played twice in a fight: its number, and twice that.
    case "trend":
      return hype(n * 1.5);
    case "hypeByHits":
      return hype(n * F.hitsOn);
    // What a short door asks (value.ts's fight holds one 3 short), as far as his Hype reaches, in the health it saves.
    case "hypeHolds":
      return Math.min(k.hype * n, F.short) * CAGE_TUNING.doorPrice * F.holds;
    // The Hype cards' Loud on what is loose, less the panic it puts on the cage.
    case "hypeLoud":
      return n * F.given * F.givers * F.turnsAfter * (FOE_HP * F.loose - BAR * k.caged);
    case "premiere":
      return FOE_HP * Math.min(n * k.hype, k.nerve);
    default:
      return 0;
  }
}

/** The family's state at a search's leaf, in health: what its stacks and powers pay from the next turn on. */
function value(es: EncSim, s: CageState, _ctx: RuleCtx): number {
  const st = peek(s);
  if (st === undefined) return 0;
  const uids = es.enc.enemies.map((e) => e.uid as number);
  if (uids.every((u) => s.inCage.includes(u))) return 0;
  const cam = looseCamera(s, st, uids);
  const loose = uids.filter((u) => !s.inCage.includes(u)).length;
  return (
    // Every On Camera on a loose thing pays the next hand's cards that reach it, and Live Stream every loose thing at the next turn's start.
    hype(cam * F.reach + st.stream * loose + (st.turn ?? 0)) +
    // What the next Trending gives over its own number.
    hype((st.trend ?? 0) * F.drawn) +
    // Bodyguards' Block on the next turn's Hype.
    BLOCK * Math.min(st.front * (F.givers * F.given + (st.turn ?? 0) + st.stream * loose) + (st.frontMore ?? 0) * F.givers, F.hits) +
    // Superfan's Loud on the next turn's Hype cards, and the Hype it adds to them.
    st.fan * F.given * F.givers * (FOE_HP * F.loose - BAR * F.caged) +
    hype((st.more ?? 0) * F.givers)
  );
}

// ---- the points ------------------------------------------------------------------------------------------------------

const at: Points = {
  init: ({ s }) => {
    stateOf(s).before = s.hype;
  },
  turnStart: ({ s, port, kit }) => {
    const st = peek(s);
    if (st === undefined) return;
    delete st.shots;
    delete st.holds;
    kit.addHype((st.turn ?? 0) + st.stream * kit.loose().length, "show:stream");
    nextCard(st, s);
  },
  // Superfan's better face: what a card gives, and once a card the more of it.
  hypeGiven: ({ s, card, n }) => {
    const st = peek(s);
    return st === undefined || card === null || st.gave ? n : n + (st.more ?? 0);
  },
  // Bodyguards, on every Hype gained; a turn's start and end are no card's, so they add no more.
  hyped: ({ s, port, n }) => {
    const st = peek(s);
    if (st === undefined) return;
    const first = !st.gave && port.card() !== null;
    if (first) {
      st.gave = true;
      if (st.more !== undefined) port.emit("show:more", st.more);
    }
    const block = st.front * n + (first ? (st.frontMore ?? 0) : 0);
    if (block <= 0) return;
    port.emit("show:front", block);
    port.block(block);
  },
  // What the card gave before its Loud lands sets Superfan's Loud, said before the noise.
  beforeLoud: ({ s }) => {
    const st = peek(s);
    if (st !== undefined) st.liftFan = liftOf(st, s);
  },
  lifted: ({ s, port }) => {
    const lift = peek(s)?.liftFan ?? 0;
    if (lift > 0) port.emit("show:fan", lift);
  },
  loud: ({ s, n }) => n + (peek(s)?.liftFan ?? 0),
  // Each hit of a card that hits more than once counts as a card aimed at its thing, so On Camera pays for each.
  again: ({ s, th }) => {
    const st = peek(s);
    if (st !== undefined) st.paid = st.paid.filter((u) => u !== th.uid);
  },
  frightened: ({ s, port, kit, th, n }) => {
    if (n <= 0) return;
    const st = peek(s);
    if (st === undefined) return;
    const cam = st.paid.includes(th.uid) ? 0 : (st.cam[key(th.uid)] ?? 0);
    if (cam <= 0 || port.card() === null) return;
    st.paid.push(th.uid);
    kit.addHype(cam, "show:camera", th.uid);
  },
  played: ({ s }) => {
    const st = peek(s);
    if (st !== undefined) nextCard(st, s);
  },
  // A thing a door shut in is out of the fight, and its On Camera with it.
  door: ({ s, port }) => {
    const st = peek(s);
    if (st === undefined) return;
    const on = new Set(port.things().map((th) => key(th.uid)));
    for (const k of Object.keys(st.cam)) if (!on.has(k)) delete st.cam[k];
  },
};

// ---- the count on the screen (LN172, LN174, LN229; the fixer's F1) ----------------------------------------------------

const whole = (n: number): number => Math.max(0, Math.round(n));

function counts(): readonly CountDef[] {
  return [
    {
      id: "onCamera",
      name: "Gives Hype",
      on: "foe",
      // Every thing on the board, 0 where it has none, as Special Guest reads: the sim sets and compares a count on each
      // foe only on the foes its read names (sim counts.ts `withCount`, share.ts `riseOf`), so read where it stood above
      // 0 alone, no probe could raise it, and content.counts-explained found no card that makes it (A3 r1's integrator).
      read: (es, s) => {
        const st = peek(s as unknown as CageState);
        const out: Record<number, number> = {};
        for (const e of es.enc.enemies) out[e.uid] = st?.cam[key(e.uid)] ?? 0;
        return out;
      },
      set: (es, s, n, foe) => {
        const st = stateOf(s as unknown as CageState);
        for (const e of es.enc.enemies) {
          if (foe !== undefined && e.uid !== foe) continue;
          if (whole(n) > 0) st.cam[key(e.uid)] = whole(n);
          else delete st.cam[key(e.uid)];
        }
      },
      // The fixer's F1 sentence.
      // A3 r2 (TT-7): its makers named from the pack.
      says: `${makersOf(["onCamera", "onCameraLoose"], { one: "puts", many: "put" })} this on it. Each card of mine that frightens it gives me that much Hype, and my cards that read Hype turn it into Fright or Block.`,
      // Raised by Thumbnail Face and Like and Subscribe; it goes only with the thing, into a cell. Taken away, the cards
      // that reach it give no Hype. A card that reads Hype after its own Fright frightens by it (Worth the Hype), and under
      // Bodyguards it is Block too, as the sentence says.
      claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "count", when: "card" }, { move: "hurts", when: "card" }, { move: "guards", when: "card" }] },
      mechanic: "the show",
    },
  ];
}

// ---- the family ------------------------------------------------------------------------------------------------------

const GROWS: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  stream: "loose things",
  hypeByNoise: "this turn's Loud",
  hypeByLoose: "loose things",
  hypeBlock: "Hype you gain",
  hypeLoud: "Hype a card gives",
  trend: "each Trending before it",
  premiere: "your Hype",
  hypeHolds: "your Hype",
};

export const show: Family = {
  id: "show",
  part: "P-show",
  words: POOL_WORDS.show,
  fresh,
  apply,
  text,
  worth,
  now,
  grows: GROWS,
  line,
  counts,
  value,
  at,
  trophies: {},
  shown: (s, _ctx, say) => {
    const st = peek(s);
    if (st === undefined) return { fight: [], turn: [] };
    const down = (ev: PoolCardEv, n = 0): string[] => (n > 0 ? [say(ev, n)] : []);
    // Each Bodyguards down is its own line: as much Block, and the more of its better faces.
    const front = Array.from({ length: st.front }, (_, i) => say("hypeBlock", i === 0 ? (st.frontMore ?? 0) : 0));
    return { fight: [...down("hypeTurn", st.turn), ...down("stream", st.stream), ...front, ...down("hypeMore", st.more), ...down("hypeLoud", st.fan)], turn: [...down("hypeByHits", st.shots), ...down("hypeHolds", st.holds)] };
  },
  // What a point of Hype is worth to a word that reads it (value.ts `hypeRate`): Premiere Night's Fright on one thing.
  hypeWorth: (ev, n) => (ev === "premiere" ? n * FOE_HP : 0),
  // On Camera, for One More Thing's and Prop Box's list (TT-0.4).
  marks: { names: [GIVES_HYPE], on: (s, th) => (onCameraOf(s, th.uid) > 0 ? [GIVES_HYPE] : []) },
};
