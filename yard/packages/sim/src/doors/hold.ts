// The door to a fight of HOLD FAST (../fight-door.ts). That game's fight has an engine of its own (games/viviston/fight), which
// lies with the game on its lead's branch: so nothing of it is imported here, and what this door takes of it is named below. A
// position is the engine's own state, and a key is the one its page and its logs have.
//
// What her page hides: the order of her deck, the dice, where the blows go that Conclave keeps back for each act too many, a
// blow that a ship had planned and never showed because it takes something instead, and what a ship does after what it shows.
// The last is in no state: a ship's `plan` goes by the number of the turn. So a dealt position carries its seed (`deal`), and is
// played on with a second pack in which a ship strikes as it does on some turn or other, wherever its line on the page does not
// say when. What else it does (calls, burns, forbids) its line does say, and that stays.

import type { Doorway, Opened } from "../doors.ts";
import type { Body, FightDoor, Key, Over, Seen } from "../fight-door.ts";

export const GAMES = ["viviston"] as const;

// ---------------------------------------------------------------------------
// What is taken of the game.

type Memo = Readonly<Record<string, number | string>>;
type Act = { readonly t: string; readonly rib?: number | null; readonly n?: number; readonly in?: number; readonly if?: string; readonly always?: boolean };
type Card = { readonly id: string; readonly card: string; readonly way: string | null; readonly plus: number; readonly learned: readonly unknown[]; readonly ever: Memo };
type Arm = Card & { readonly on: string | null; readonly also: readonly string[]; readonly acted: boolean; readonly limp: boolean; readonly stuck: string | null; readonly out: number; readonly waits: string | null; readonly grip: number };
type Foe = { readonly id: string; readonly kind: string; readonly slot: number; readonly hull: number; readonly max: number; readonly still: number; readonly acts: readonly Act[]; readonly whole: number; readonly hurt?: true; readonly memo: Memo };
type Thing = { readonly id: string; readonly kind: string; readonly n: number; readonly of: string | null; readonly rib: number | null; readonly home: number | null; readonly land: number | string | null; readonly left: number | null; readonly air: number };
/** The engine's state, as far as this door looks into it. `deal`: this is no true position, and what comes of it hangs on this. */
export type Fight = {
  readonly turn: number; readonly dice: number; readonly blood: number; readonly max: number; readonly lights: number; readonly city: number; readonly over: Over;
  readonly arms: readonly Arm[]; readonly deck: readonly Card[]; readonly gone: readonly Card[]; readonly foes: readonly Foe[]; readonly things: readonly Thing[];
  readonly wounds: readonly { readonly n: number }[]; readonly people: readonly { readonly id: string }[]; 
  readonly did: readonly unknown[]; readonly didLast: readonly unknown[]; readonly letBy: readonly string[];
  readonly group: string; readonly places: readonly string[]; readonly begins: readonly string[]; readonly cubicles?: readonly number[]; readonly beaten?: readonly string[];
  readonly comes?: readonly { readonly kind: string; readonly slot: number; readonly in: number }[];
  readonly deal?: number;
};
type Roll = (below: number) => number;
/** `early`: whoever comes in as this turn ends was awaited for a later one. */
type Asks = { readonly s: Fight; readonly early?: boolean };
type Plan = (f: Foe, turn: number, roll: Roll, n: unknown, c: Asks) => readonly Act[];
type Kind = { readonly plan: Plan; readonly hard?: { readonly plan?: Plan } };
type Pack = { readonly foes: Readonly<Record<string, Kind>>; readonly name: (id: string) => string };
type Known = { readonly book: Pack };
type Playing = { readonly s: Fight; early?: boolean; press(key: Key): void; keys(every: boolean): Key[]; caught(f: Foe): boolean };
type Told = { readonly title: string; readonly words: string; readonly now?: string; readonly next?: string };
/** games/viviston/fight/engine.ts, words.ts and the pack's own door. */
export type Rules = {
  readonly known: Known;
  readonly engine: { know(pack: Pack): Known; copy(s: Fight): Fight; readonly Fight: new (k: Known, s: Fight, mute?: boolean) => Playing };
  readonly words: { tell(k: Known, s: Fight, id: string): Told; actText(k: Known, s: Fight, key: Key): string; nameOf(k: Known, s: Fight, id: string): string };
  health(s: Fight): { readonly you: number; readonly youMax: number; readonly foes: number; readonly foesMax: number };
  /** games/viviston/fight/players.ts. */
  readonly players: { quick(k: Known, s: Fight, d: () => number): readonly Key[]; roller(seed: number): () => number; value(k: Known, s: Fight): number };
};

// ---------------------------------------------------------------------------
// Luck: always asked for by what it is for, so that two lines played from one deal have the same.

/** 32 bits by three numbers. */
function bits(a: number, b: number, c: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13) ^ b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16) ^ c, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return (h ^ (h >>> 13)) >>> 0;
}
const luck = (deal: number, turn: number, what: number): Roll => {
  let i = 0;
  return (below) => bits(deal, turn, what + 256 * ++i) % below;
};
/** What a roll is for, besides a ship's place in the row (from 0 on). */
const FOR = { which: 64, dice: 128, kept: 192 } as const;

// ---------------------------------------------------------------------------
// What a ship may do after what it shows.

const BAYS = 5;
/** Turns after which every ship's blows have come round (its rounds are of 2, 3 and 4 turns). */
const ROUND = 12;

/**
 * What a ship's line on the page says of when it strikes: whether the turn that begins may be like turn `u` of the fight. null: it says all of
 * it, and this turn is as the rules have it. A ship that is not here says nothing of it: any of its blows may come in any turn.
 */
type Says = (f: Foe, turn: number, s: Fight, hard: boolean) => ((u: number) => boolean) | null;
const all: Says = () => null;
const SAYS: Readonly<Record<string, Says>> = {
  picket: all, tagalong: all, bouncer: all, sentence: all,
  /** It rams in the turn after it has torn itself loose, and in no other. */
  usualChannels: (f, turn) => { const rams = Number(f.memo["torn"] ?? -1) + 1; return turn === rams ? null : (u) => u !== rams; },
  /** On Hard: every bay for as long as its tether is out, which its first turn is written as. */
  properDistance: (_f, _turn, s, hard) => (!hard ? () => true : s.foes.some((x) => x.kind === "cable") ? null : (u) => u > 1),
  /** Over her in every second turn. On Hard the line tells its blows as well. */
  wipeYourFeet: (_f, turn, _s, hard) => (hard ? null : (u) => u % 2 === turn % 2),
  /** On Hard: every bay as it forbids squeezing, in every third turn. */
  weDontDoThatHere: (_f, turn) => (u) => (u % 3 === 0) === (turn % 3 === 0),
};

/** What strikes, or says that it will. All else a ship does its line speaks of, and so it does of the missiles of those who throw some. */
const strikes = (a: Act): boolean => a.t === "shot" || a.t === "blast" || (a.t === "load" && a.n !== undefined);
const loads = (acts: readonly Act[]): boolean => { const a = acts[acts.length - 1]; return a?.t === "load" && a.n !== undefined && a.in === 1; };
const none: Roll = () => 0;

/** A ship's plan as somebody at the page may expect it: `hard`, it is the one it has on Hard alone. */
function mayPlan(kind: string, plan: Plan, hard: boolean): Plan {
  return (f, turn, _roll, n, c) => {
    const deal = c.s.deal ?? 0, own = plan(f, turn, luck(deal, turn, f.slot), n, c);
    // One that does the job of another strikes as that one does. The Glasshouse begins anew when its glass has fallen.
    const as = SAYS[String(f.memo["job"] ?? kind)], may = as === undefined ? () => true : as(f, turn, c.s, hard), from = kind === "glasshouse" ? Number(f.memo["fell"] ?? 0) : 0;
    if (may === null) return own;
    // It has just come in, and while she waited for it its line said what it does first (`late` in words.ts), for the turn it was to come in.
    if (f.whole === 0 && f.hurt === undefined && c.early !== true) return own;
    // It has said on the page that it strikes now.
    const due = loads(f.acts), like: number[] = [];
    for (let u = from + 1; u <= from + ROUND; u++) if (may(u) && (!due || (u > from + 1 && loads(plan(f, u - 1, none, n, c))))) like.push(u);
    if (like.length === 0) return own;
    const u = like[bits(deal, turn, FOR.which + f.slot) % like.length]!, at = own.findIndex(strikes), blows = plan(f, u, luck(deal, turn, f.slot), n, c).filter(strikes);
    const rest = (acts: readonly Act[]): readonly Act[] => acts.filter((a) => !strikes(a));
    return at < 0 ? [...own, ...blows] : [...rest(own.slice(0, at)), ...blows, ...rest(own.slice(at))];
  };
}
const mayDo = (pack: Pack): Pack => ({
  ...pack,
  foes: Object.fromEntries(Object.entries(pack.foes).map(([id, k]): [string, Kind] => [id, { ...k, plan: mayPlan(id, k.plan, false), ...(k.hard === undefined ? {} : { hard: { ...k.hard, ...(k.hard.plan === undefined ? {} : { plan: mayPlan(id, k.hard.plan, true) }) } }) }])),
});

// ---------------------------------------------------------------------------
// The deal.

/** It lies on top of the deck, and she saw it go there. */
const onTop = (c: Card): boolean => c.ever["soon"] === 1;
/** Her deck in another order: each card has its place by itself, so that two like decks come out alike. */
function dealt(deck: readonly Card[], deal: number): Card[] {
  const at = new Map(deck.map((c) => [c, bits(deal, FOR.kept, Number(c.id.slice(1)))]));
  return [...deck.filter((c) => !onTop(c)).sort((a, b) => at.get(a)! - at.get(b)! || (a.id < b.id ? -1 : 1)), ...deck.filter(onTop)];
}
/** What a ship keeps back and does not show, with other bays. */
function hides(f: Foe, deal: number, turn: number): Foe {
  const { ribs, blows } = f.memo, roll = luck(deal, turn, FOR.kept + f.slot);
  // Conclave: a bay for each act too many. Those that have come of it already are on the page. Talok notes under the same name, as a list, where he aims, and that the page shows.
  if (typeof ribs === "string" && /^\d+$/.test(ribs)) {
    const out = Math.max(0, f.acts.filter((a) => a.t === "shot").length - 1);
    return { ...f, memo: { ...f.memo, ribs: ribs.slice(0, out) + Array.from({ length: Math.max(0, ribs.length - out) }, () => roll(BAYS)).join("") } };
  }
  // The Bailiff and the Wrecker: what each will strike instead if there is nothing to take after all, side by side as it was.
  if (typeof blows === "string" && f.acts[0]?.t === "seize") {
    const acts = JSON.parse(blows) as Act[], own = acts.filter((a) => a.if === undefined).length, from = roll(BAYS + 1 - own);
    return { ...f, memo: { ...f.memo, blows: JSON.stringify(acts.map((a, i) => ({ ...a, rib: a.if === undefined ? from + i : roll(BAYS) }))) } };
  }
  return f;
}

// ---------------------------------------------------------------------------
// The door.

const counted = (names: readonly string[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const x of [...names].sort()) out[x] = (out[x] ?? 0) + 1;
  return out;
};
const sum = (of: readonly number[]): number => of.reduce((n, x) => n + x, 0);

/** A card that lies, in short. */
const lies = (c: Card): string => `${c.id} ${c.card} ${c.way} ${c.plus}${c.learned.length > 0 ? JSON.stringify(c.learned) : ""}${Object.keys(c.ever).length > 0 ? JSON.stringify(c.ever) : ""}`;
/** All that anything can hang on. In what order she did the same things this turn is nothing: no rule asks for it, only for how many of each. */
function alike(s: Fight): string {
  const { deck, gone, did, didLast, letBy, group: _g, places: _p, begins: _b, cubicles: _c, beaten: _w, ...rest } = s;
  const some = (of: readonly unknown[]): string[] => of.map((x) => JSON.stringify(x)).sort();
  return JSON.stringify([rest, deck.map(lies), gone.map(lies), some(did), some(didLast), some(letBy)]);
}

export function holdDoor({ known, engine, words, health, players }: Rules): FightDoor<Fight> {
  const { Fight: Playing, copy } = engine, guessed = engine.know(mayDo(known.book));
  const on = (s: Fight): Known => (s.deal === undefined ? known : guessed);
  const name = (s: Fight, id: string): string => words.nameOf(known, s, id);
  return {
    game: "viviston",
    might(s, n) {
      const deal = n >>> 0;
      return { ...s, deal, dice: bits(deal, s.turn, FOR.dice), deck: dealt(s.deck, deal), foes: s.foes.map((f) => hides(f, deal, s.turn)) };
    },
    legal: (s) => new Playing(on(s), s, true).keys(true),
    play(s, key) {
      const next = copy(s);
      // However many dice this turn threw, the next one's are the same.
      // Its events are kept, though nobody reads them here: a Throwing Iron counted its hits by them until the game's lead takes the change of 2026-12-25.
      const f = new Playing(on(s), s.deal !== undefined && key === "end" ? { ...next, dice: bits(s.deal, s.turn + 1, FOR.dice) } : next);
      if (s.comes !== undefined && s.comes.length > 0 && !s.comes.some((x) => x.in <= 1)) f.early = true;
      f.press(key);
      return f.s;
    },
    quick(s, n) {
      const keys = players.quick(on(s), s, players.roller(n));
      let at = s;
      for (const key of keys) at = this.play(at, key);
      // The dice have moved where a card was drawn or one was thrown.
      return at.dice === s.dice && at.over === null ? [...keys, "end"] : keys;
    },
    worth: (s) => players.value(on(s), s),
    ends: (key) => key === "end",
    over: (s) => s.over,
    health,
    foes(s) {
      const named = s.foes.map((f) => ({ id: f.id, name: name(s, f.id), health: f.hull }));
      return named.map((f) => (named.some((x) => x !== f && x.name === f.name) ? { ...f, name: `${f.name} ${f.id}` } : f));
    },
    alike: (s) => alike(s),
    says: (s, key) => words.actText(known, s, key),
    seen(s) {
      const f = new Playing(on(s), s, true), goes = (id: string): boolean => s.foes.some((x) => x.id === id && !f.caught(x));
      // What hangs on another ship is not done while that one is caught (the second blows under an Adjutant), and the page leaves it out.
      const board = { ...s, foes: s.foes.map((x) => ({ ...x, acts: x.acts.filter((a) => a.if === undefined || goes(a.if)) })) }, told = (id: string): Told => words.tell(known, board, id);
      const line = (id: string): string => { const { title, words: says, now } = told(id); return [`${title}.`, says, now ?? ""].filter((x) => x !== "").join(" "); };
      const free = s.arms.filter((a) => !a.acted && !a.limp && a.stuck === null && a.out <= 0 && a.waits === null);
      return {
        turn: s.turn,
        you: { id: "you", name: "you", health: s.blood, most: s.max, guard: sum(s.things.filter((x) => x.rib !== null).map((x) => x.n)) },
        foes: board.foes.map((x) => {
          const { words: rule, now = "", next } = told(x.id), comes = x.still > 0 ? [] : f.caught(x) ? x.acts.filter((a) => a.always === true) : x.acts;
          return { id: x.id, name: name(s, x.id), health: x.hull, most: x.max, guard: 0, does: now, hits: sum(comes.map((a) => (HITS.has(a.t) && (a.in ?? 0) <= 0 ? (a.n ?? 0) : 0))), moves: [rule, ...(next === undefined ? [] : [`Next turn: ${next}`])] };
        }),
        acts: { left: free.length, of: s.arms.length },
        hand: s.arms.map((a) => `${name(s, a.id)}, grip ${a.grip}${a.on === null ? "" : `, on ${[a.on, ...a.also].map((id) => name(s, id)).join(" and ")}`}`),
        pile: counted(s.deck.map((c) => name(s, c.id))),
        spent: counted(s.gone.map((c) => name(s, c.id))),
        more: [
          ...s.wounds.flatMap((w, r) => (w.n > 0 ? [line(`w${r}`)] : [])),
          ...s.things.filter((x) => x.home === null).map((x) => line(x.id)),
          `Containers and wrecks in her: ${s.things.filter((x) => x.home !== null).length}.`,
          ...(s.comes ?? []).map((x) => line(`late${x.slot}`)),
          ...s.people.map((p) => line(`q${p.id}`)),
          ...s.deck.filter(onTop).map((c) => `${name(s, c.id)} is the next to come.`),
          `${s.lights} lights in the city.${s.city > 0 ? ` It fires for ${s.city} as each turn ends.` : ""}`,
        ],
      };
    },
  };
}
/** The acts of a ship whose number is a blow at her, or a burn. */
const HITS: ReadonlySet<string> = new Set(["shot", "lob", "blast", "graze"]);

// ---------------------------------------------------------------------------
// The game's own files, and the fights of a run for measures and tests (../doors.ts).

type Place = { readonly at: string; readonly fight: Fight; readonly group: string };
type Run = { readonly act: number; readonly place: Place; readonly blood: number; readonly bloodMax: number };
type Runs = { newRun(o: { readonly seed: number; readonly difficulty: string }): Run; ended(s: Run): string | null; step(s: Run, key: string): { readonly ok: boolean; readonly why?: string; readonly state: Run } };

const MOST = 20_000;
/** A run on Hard, played by the game's own quick player. Each fight is given with all her blood; she plays it on with more than anybody can take, so that every act is seen. */
function* fightsOf(run: Runs, pilot: (s: Run) => string, seed: number): Iterable<Opened<Fight>> {
  let s = run.newRun({ seed, difficulty: "hard" }), was = false;
  for (let i = 0; i < MOST && run.ended(s) === null; i++) {
    const { place } = s, now = place.at === "fight" && place.fight !== null;
    if (now && !was) {
      yield { act: s.act, s: { ...place.fight, blood: place.fight.max } };
      s = { ...s, place: { ...place, fight: { ...place.fight, blood: 100 * place.fight.max } } };
    }
    was = now;
    const r = run.step(s, pilot(s));
    if (!r.ok) throw new Error(r.why);
    s = r.state;
    if (!was) s = { ...s, blood: Math.min(s.blood, s.bloodMax) };
  }
}

export async function openDoor(): Promise<Doorway<Fight>> {
  const at = (file: string): Promise<any> => import(new URL(`../../../../games/viviston/${file}`, import.meta.url).href);
  const [{ book, run }, engine, words, { pilot }, players] = await Promise.all([at("content/index.ts"), at("fight/engine.ts"), at("fight/words.ts"), at("players/run.ts"), at("fight/players.ts")]);
  return { door: holdDoor({ known: book.door.known, engine, words, health: book.door.health, players }), fights: (seed) => fightsOf(run, pilot(undefined, "QUICK", seed), seed) };
}
