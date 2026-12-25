// An event's page as the client reads it (A4 r3, the author of act three, 2026-12-19; LN469, LN480): what the run
// stands at on the board between fights (mechanics/course/events.ts), its choices with their prices and what each
// gives, and once one is taken, what it did. The page itself is views.tsx `EventPage`; this file reads the state.

import { shortOf as purseLacks } from "../../../packages/shell/src/ui/short.ts";
import type { Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import type { Find, Hears } from "../content/digs.ts";
import type { Amount, Change as Gets, EventChoice } from "../content/events.ts";
import { betOf, givesOf, walksOn } from "../content/events.ts";
import { type Made, actMetal, getWord, hpOf, lossOf, madeTier, pickedOut } from "../mechanics/course/changes.ts";
import type { Dig, Kind, Shown } from "../mechanics/course/digsite.ts";
import { awake, eitherWay, eyes, nextRoom, openAt, outPayload, reach, shows, stirs, swingAt, swingPayload, wayOut } from "../mechanics/course/digsite.ts";
import type { EventHere } from "../mechanics/course/events.ts";
import { choicePayload, digOf, eventHere, getsWords, gotAt, priceWords, saidAt, shortfall } from "../mechanics/course/events.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { ActCount } from "../mechanics/noise/act.ts";
import { actCount, hearInAct } from "../mechanics/noise/act.ts";
import type { ArrivalView } from "../mechanics/noise/index.ts";
import { downNext, waitsView } from "../mechanics/noise/index.ts";
import type { Drew } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { firstBlock, standsAt } from "./digwalk.ts";

/** What a press would do to the deck: the cards it puts in, by their ids, and those it takes out, by their uids (found.tsx `changes`). */
export type Change = { readonly adds?: readonly string[]; readonly drops?: readonly number[] };

/**
 * One thing an event gave, as the run holds it now: a keepsake by its id, a card by its uid, so much ore of a metal or
 * gold, or raises the forge owes. Health is told by what the run got back of it (slice.tsx `healedOf`), since no more is
 * healed than is missing.
 */
export type Gave =
  | { readonly k: "keepsake"; readonly relic: string }
  | { readonly k: "card"; readonly uid: number }
  | { readonly k: "ore"; readonly n: number; readonly metal: number }
  | { readonly k: "gold" | "raise" | "hp"; readonly n: number };

/**
 * One thing a choice takes or gives, as a sign can say it: so much of what is counted, below 0 where it is taken; a card by
 * its id and its level; one of hers that goes, null while she has none to give; a keepsake.
 */
export type Sign =
  | { readonly k: "hp" | "gold" | "raise" | "noise"; readonly n: number }
  | { readonly k: "ore"; readonly n: number; readonly metal: number }
  | { readonly k: "card"; readonly card: string; readonly tier: number }
  | { readonly k: "goes"; readonly card: { readonly id: string; readonly tier: number } | null }
  | { readonly k: "keepsake"; readonly rare: boolean };

/** One way a choice falls: how many of its chances are this one, and what it gives or takes then. */
export type Way = { readonly chances: number; readonly gets: readonly Sign[] };

/** One choice of an event as its page draws it: its words, what it costs and gives, why it cannot be taken now. */
export type EventChoiceView = {
  readonly label: string;
  /** The course's act it is (`mech:course:<payload>` among the legal actions). */
  readonly payload: string;
  readonly price: string;
  /** What it gives, a gamble's every way with its odds; null for Walk on. */
  readonly gives: string | null;
  /** Why the run cannot take it now (null: it can). */
  readonly short: string | null;
  /** The same in a word or two, said where it is pressed: the gold it lacks, else `short`. */
  readonly lacks: string | null;
  readonly walk: boolean;
  /** A gamble: `gives` names its every way. */
  readonly bet: boolean;
  /** Its price, and every way it falls: one where it is no gamble, none for Walk on. */
  readonly pays: readonly Sign[];
  readonly ways: readonly Way[];
  /** The cards it puts in the deck and takes out of it, where it deals in cards (found.tsx). */
  readonly deck?: Change;
};

/** What of a choice its signs say (choice-signs.tsx). */
export type Signed = Pick<EventChoiceView, "walk" | "bet" | "pays" | "ways">;

/** A block of an event that is dug, as its page draws it. */
export type DigBlock = {
  readonly kind: Kind;
  /** Nothing stands here: it was open, she broke it, or who slept here has gone. */
  readonly open: boolean;
  /**
   * The swing at it, while one reaches it: the course's act, its noise, how many it stirs and wakes, the loose stones it
   * brings down, the health it takes at once, and whether it opens a den. At an arrow nobody has told her of it is what
   * the swing does for certain, and `either` the rest.
   */
  readonly swing: { readonly payload: string; readonly noise: number; readonly stirs: number; readonly wakes: number; readonly falls: readonly number[]; readonly hp: number; readonly den: boolean } | null;
  /** What it holds as she can tell, and in words ("11 gold", "a Lampstone"); null for plain stone. */
  readonly holds: Shown;
  readonly words: string | null;
  /** What it is, where it is one of the site's own finds. */
  readonly is: Find["is"] | null;
  /** At an arrow while nobody has told her who drew it, two things as likely: what lies under a true one, and the health a den takes. */
  readonly either: { readonly gives: Amount; readonly words: string; readonly hp: number } | null;
  /** What the swing at it takes of her at once and what it gives, or such an arrow's two ways; null where no swing reaches it and where there is neither. */
  readonly signs: Signed | null;
};

/** One asleep in the rock, or awake: his block, how many of the swings that wake him he has heard, how many wake him, and whether an eye of his is open. */
export type DigSleeper = { readonly at: number; readonly heard: number; readonly of: number; readonly stirs: boolean; readonly awake: boolean };

/** The site of an event that is dug (mechanics/course/digsite.ts), as its page draws it. */
export type DigView = {
  readonly key: Dig["key"];
  readonly w: number;
  readonly h: number;
  readonly blocks: readonly DigBlock[];
  readonly dug: readonly number[];
  readonly sleepers: readonly DigSleeper[];
  readonly hears: Hears;
  /** Whether it has an arrow, and who drew it once she knows, with the block that told her. */
  readonly arrow: { readonly drew: Drew | null } | null;
  /** The keepsake its chest held, once it is open. */
  readonly got: string | null;
  /** Where Wren stands, and before the first swing the block that stands out. */
  readonly her: number;
  readonly first: number | null;
  /** The act's count of noise. */
  readonly noise: ActCount;
  /** Who waits in the next fight, or null. */
  readonly next: ArrivalView | null;
  /** Whom she dropped down a hole in the last fight, who stand in the next one too (See You Downstairs, 2026-12-24). */
  readonly down: readonly ArrivalView[];
  /** The way out: its act, what it costs now, the same as signs, and the act's count once she is out. */
  readonly out: { readonly payload: string; readonly climb: boolean; readonly noise: number; readonly hp: number; readonly pays: readonly Sign[]; readonly after: ActCount };
  /** What one that wakes does: he goes ahead (`who`: he who waits in the next room once one more has woken), or bites for so much. */
  readonly woken: { readonly k: "waits"; readonly who: ArrivalView } | { readonly k: "bites"; readonly hp: number };
};

/** An event the run stands at: its name, what is there, its choices, and once one is taken what it did. */
export type EventPage = {
  readonly id: string;
  readonly name: string;
  /** What is there, in a sentence; null where the page's picture shows it. */
  readonly opening: string | null;
  readonly choices: readonly EventChoiceView[];
  /** The choice taken, from 0; null while it waits on one. */
  readonly chose: number | null;
  /** What was said as the choice taken fell; null while it waits on one, and where the page shows what it gave. */
  readonly said: string | null;
  /** What the choice taken gave; at a site, the keepsake, the card and the raises dug out of it so far. */
  readonly gave: readonly Gave[];
  /** The site, at an event that is dug: it has no choices. */
  readonly dig?: DigView;
};

function digView(game: Game, run: RunState, d: Dig, event: string, got: string | undefined): DigView {
  const near = new Set(reach(d));
  const up = new Set(awake(d));
  const first = d.dug.length === 0 ? firstBlock(d.site, [...near]) : null;
  const words = (x: Shown): string | null => (x === null ? null : x.k === "between" ? `${x.from} to ${x.to} gold` : getWord(game, run, x, { stop: d.stop, k: { n: 0 } }));
  const { woken } = d.def;
  const who = nextRoom(game, run, d);
  const n = (xs: readonly number[]) => xs.length;
  const lost = (hp: number): readonly Sign[] => (hp > 0 ? [{ k: "hp", n: -hp }] : []);
  const gets = (x: Gets): readonly Sign[] => [signOf(game, run, x, { stop: d.stop, k: { n: 0 } })];
  const signs = (pays: readonly Sign[], ...ways: readonly (readonly Sign[])[]): Signed => ({ walk: false, bet: ways.length > 1, pays, ways: ways.map((x) => ({ chances: 1, gets: x })) });
  const { noise: climb, hp: bites } = wayOut(run, d), way = { noise: climb, hp: lossOf(run, bites) };
  const left = { ...run };
  hearInAct(game, left, way.noise);
  return {
    key: d.key,
    w: d.site.w,
    h: d.site.h,
    blocks: d.site.kinds.map((kind, at): DigBlock => {
      const open = openAt(d, at, d.dug);
      const maybe = eitherWay(game, run, d, at);
      const s = !near.has(at) ? null : maybe === null ? swingAt(game, run, d, at) : { ...maybe.true, hp: 0 };
      const under = open ? null : shows(game, run, d, at), holds = under?.k === "hp" ? { ...under, n: hpOf(run, under.n) } : under;
      const sure = under === null || under.k === "between" ? [] : gets(under);
      return {
        kind, open, holds, words: words(holds),
        is: kind === "past" && d.drew?.is !== "den" ? null : (d.site.finds.get(at)?.is ?? null),
        either: maybe === null ? null : { gives: d.def.arrow!.gives, words: getWord(game, run, d.def.arrow!.gives, { stop: d.stop, k: { n: 0 } }), hp: maybe.den.hp },
        signs: s === null ? null : maybe !== null ? signs([], gets(d.def.arrow!.gives), lost(maybe.den.hp)) : s.hp + sure.length === 0 ? null : signs(lost(s.hp), sure),
        swing: s === null ? null : { payload: swingPayload(event, at), noise: s.noise, stirs: n(s.stirs), wakes: n(s.wakes), falls: s.falls, hp: s.hp, den: s.den },
      };
    }),
    dug: d.dug,
    got: got ?? null,
    hears: d.def.hears,
    arrow: d.def.arrow === undefined ? null : { drew: d.drew ?? null },
    sleepers: d.site.sleepers.map((s, i) => ({ at: s.at, heard: eyes(s, d.dug), of: s.wakes, stirs: stirs(s, d.dug), awake: up.has(i) })),
    her: standsAt(d.site, (at, dug) => openAt(d, at, dug), firstBlock(d.site, reach(d, [])), d.dug),
    first,
    noise: actCount(game, run),
    next: waitsView(game, run, "next"),
    down: downNext(game, run),
    out: { payload: outPayload(event), climb: d.def.climb && d.dug.length > 0, ...way, pays: [...(way.noise > 0 ? [{ k: "noise", n: way.noise } as const] : []), ...lost(way.hp)], after: actCount(game, left) },
    woken: woken.k === "bites" || who === null ? { k: "bites", hp: woken.k === "bites" ? woken.hp[run.act - 1]! : 0 } : { k: "waits", who },
  };
}

/**
 * Why a run cannot take a choice, as a person says it: the part of its price it cannot pay, or what its gamble may take
 * or give that cannot be had (mechanics/course/events.ts `shortfall`, the reason `canTake` reads). A4 r3 fixer
 * (2026-12-19; LN443): this read the price's words, so a gamble with no price that may take more health than the run had
 * said "Nothing is left to find.", and a gold price whose keepsake was gone said "You have 300 gold."
 */
function shortOf(run: RunState, short: ReturnType<typeof shortfall>): string | null {
  if (short === null) return null;
  switch (short.change.k) {
    case "gold":
      return `You have ${run.gold} gold.`;
    case "hp":
      return short.risked ? "You haven't the health to risk it." : "You haven't the health to spare.";
    case "ore":
      return "You haven't the ore.";
    case "picked":
      return "Every card you have is one you started with.";
    default:
      return "Nothing is left to find.";
  }
}

/** What a choice lacks, as it is said where it is pressed. */
const lacksOf = (run: RunState, short: ReturnType<typeof shortfall>): string | null => (short?.change.k === "gold" ? purseLacks(-short.change.n, run.gold) : null) ?? shortOf(run, short);

/** The cards a choice of an event makes, and those of the deck it takes (`Change` card, picked). */
function deckOf(game: Game, run: RunState, c: EventChoice): { readonly deck?: Change } {
  const adds = givesOf(c).flatMap((x) => (x.k === "card" ? [kindId(x.kind) as string] : []));
  const drops = c.pays.flatMap((x) => {
    const mine = x.k === "picked" ? pickedOut(game, run) : undefined;
    return mine === undefined ? [] : [mine.uid as unknown as number];
  });
  return adds.length + drops.length === 0 ? {} : { deck: { adds, drops } };
}

/** A change as its sign: health as much as the run would get or lose by it, since no more is healed than is missing. */
function signOf(game: Game, run: RunState, x: Gets, made: Made): Sign {
  switch (x.k) {
    case "hp":
      return { k: x.k, n: hpOf(run, x.n) };
    case "gold":
    case "raise":
      return { k: x.k, n: x.n };
    case "ore":
      return { k: x.k, n: x.n, metal: actMetal(game, run) };
    case "card":
      return { k: x.k, card: kindId(x.kind), tier: madeTier(game, run, x, made) };
    case "picked": {
      const mine = pickedOut(game, run);
      return { k: "goes", card: mine === undefined ? null : { id: mine.card, tier: mine.tier } };
    }
    case "keepsake":
      return { k: x.k, rare: x.rare === true };
  }
}

/** What a choice takes, and its every way of falling. */
function signsOf(game: Game, run: RunState, c: EventChoice, stop: string): Pick<EventChoiceView, "pays" | "ways"> {
  const all = (xs: readonly Gets[]): readonly Sign[] => {
    const made = { stop, k: { n: 0 } };
    return xs.map((x) => signOf(game, run, x, made));
  };
  const bet = betOf(c) ?? (walksOn(c) ? [] : [{ weight: 1, gets: givesOf(c) }]);
  return { pays: all(c.pays), ways: bet.map((o) => ({ chances: o.weight, gets: all(o.gets) })) };
}

/** What an event gave (`gotAt`), or the swings at its site, as the run holds it: a keepsake and a card given are the last that came to it. */
function gaveBy(game: Game, run: RunState, here: EventHere, site: Dig | null): readonly Gave[] {
  const gets: readonly Gets[] = site === null ? gotAt(here) : site.dug.flatMap((at) => site.site.finds.get(at)?.gives ?? []).filter((x) => x.k === "keepsake" || x.k === "card" || x.k === "raise");
  return gets.flatMap((x): Gave[] => {
    switch (x.k) {
      case "keepsake": {
        const relic = site === null ? run.relics.at(-1) : here.met?.got;
        return relic === undefined ? [] : [{ k: x.k, relic }];
      }
      case "card": {
        const uids = Object.values(run.deck).flatMap((c) => (c.card === kindId(x.kind) ? [c.uid as unknown as number] : []));
        return uids.length === 0 ? [] : [{ k: x.k, uid: Math.max(...uids) }];
      }
      case "ore":
        return x.n > 0 ? [{ k: x.k, n: x.n, metal: actMetal(game, run) }] : [];
      case "gold":
      case "raise":
        return x.n > 0 ? [{ k: x.k, n: x.n }] : [];
      default:
        return [];
    }
  });
}

/** The event the run stands at on the board, as its page reads it; null on any other screen, or where none stands. */
export function eventPage(game: Game, inner: GameState): EventPage | null {
  if (inner.screen.screen !== "board") return null;
  const run = inner.run;
  const r = run.mech?.[COURSE] ?? null;
  const here = eventHere(game, run, r);
  if (here === null || here.met?.on === true) return null;
  const d = here.def;
  const site = digOf(run, here);
  return {
    id: d.id,
    name: d.name,
    opening: d.opening ?? null,
    choices: d.choices.map((c, i) => {
      const price = priceWords(game, run, c), short = shortfall(game, run, r, c);
      return { label: c.label, payload: choicePayload(d, i), price, gives: walksOn(c) ? null : getsWords(game, run, c, here.stop), short: shortOf(run, short), lacks: lacksOf(run, short), walk: walksOn(c), bet: betOf(c) !== null, ...signsOf(game, run, c, here.stop), ...deckOf(game, run, c) };
    }),
    chose: here.met?.choice ?? null,
    said: saidAt(here),
    gave: gaveBy(game, run, here, site),
    ...(site === null ? {} : { dig: digView(game, run, site, d.id, here.met?.got) }),
  };
}
