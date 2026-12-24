// The fall in a player's words: who a creature is, how a play and an act are said and read back from what a player types
// (the text game), and the sentence of each event with what set it off (the log, and what an action would do).
//
// One grammar says and reads. After a card's name and the foe it is aimed at (core's "-> Squid 3"):
//   young | aboard Bosun 1 | on Whisk 2 | with Nip #5 and Krill #6
// An act: "Sea Spider 3 acts on Whisk 2"; "ink with Nip #5 (Glow) and Leftovers #7"; "stones: Glow and Heat".
// A follower is said with its number on the floor ("Bosun 1"), a card with its own ("Nip #5"), as core says a foe.

import type { CardUid, EncSim, EnemyUid, Game, PlayWay, TypedAt } from "../../../../packages/core/src/index.ts";
import { andList, cardId, cardOnScreen, enemyByUid, enemyDef, relicId } from "../../../../packages/core/src/index.ts";
import type { Refused } from "../how.ts";
import { actText, howText, inkOnce, isRefused, parseAct, parseHow } from "../how.ts";
import type { Cause, Colour, FallState, FightDeed, Follower, Gives, How, KeywordName, Thing, Told, Way, Who } from "../types.ts";
import { fallRunOf } from "../state.ts";
import { COLOUR_WORD, COLOURS, FALL_EV } from "../types.ts";
import { cardByUid, faceAt, foeOf, idOf } from "./data.ts";
import { borrowed, byId, foodNeeded, has, hunterOf, isKin, kinPower, powerOf, strikesOf, topOf, toughnessOf } from "./floor.ts";
import type { FallView } from "./observe.ts";
import { CROWD_AT_WIN, TOGETHER, fightDeeds, kitName } from "./run.ts";
import { fallTuning } from "./tuning.ts";
import { lies } from "./verbs/card.ts";
import { PACK, ownAway } from "./own.ts";
import { grownBefore } from "./verbs/join.ts";
import { nth, numberWord } from "./words.ts";

// ---- names ------------------------------------------------------------------------------------------------------------

const BODIES: Readonly<Record<string, string>> = { fry: "Fry", pup: "Pup", ghost: "Ghost", kin: "Kin" };

/**
 * A card's name with a + behind it once it is practised, in the log, on the page and in what a tooltip says. The owner,
 * 2026-12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"
 */
export const withPlus = (name: string, tier = 0): string => `${name}${"+".repeat(tier)}`;

/** What a creature of hers is called: by its card, or what it is where no card made it. */
export function creatureName(game: Game, key: string, tier = 0): string {
  return BODIES[key] ?? withPlus(game.content.cards[cardId(idOf(key))]?.name ?? kitName(game, key), tier);
}

const followerSaid = (es: EncSim, s: FallState, id: number): string => {
  const f = byId(s, id);
  return f === null ? `follower ${id}` : `${creatureName(es.game, f.key, f.tier)} ${id}`;
};

const cardSaid = (es: EncSim, uid: number): string => {
  const inst = es.run.deck[uid as CardUid];
  const def = inst === undefined ? undefined : es.game.content.cards[inst.card];
  return inst === undefined || def === undefined ? `card #${uid}` : cardOnScreen(es.game, def, inst.tier, uid as CardUid);
};

/** A card by its name alone, as a sentence of the log names it. */
const cardName = (es: EncSim, uid: number): string => {
  const inst = es.run.deck[uid as CardUid];
  return inst === undefined ? "a card" : withPlus(es.game.content.cards[inst.card]?.name ?? "a card", inst.tier);
};

const foeSaid = (es: EncSim, uid: number): string => {
  const e = enemyByUid(es, uid as EnemyUid);
  return e === null ? `foe ${uid}` : `${e.cast ?? enemyDef(es.game.content, e.enemy).name} ${uid}`;
};

const thingSaid = (es: EncSim, s: FallState, x: Thing): string => (x.t === "p" ? `place ${x.id}` : x.t === "f" ? followerSaid(es, s, x.id) : cardSaid(es, x.id));

/** "on Whisk 2 and Bosun 1", "with Nip #5": what is named, a follower by "on" and cards by "with"; "" for nothing. */
function thingsSaid(es: EncSim, s: FallState, things: readonly Thing[]): string {
  if (things.length === 0) return "";
  return `${things.some((x) => x.t === "f") ? "on" : "with"} ${andList(things.map((x) => thingSaid(es, s, x)))}`;
}

// ---- a play and an act, said ----------------------------------------------------------------------------------------------

/** `Plays.name`: what a play names beside its card and its foe. */
export function playWords(es: EncSim, s: FallState, _card: CardUid, way: PlayWay): string {
  const how = parseHow(way.how);
  if (isRefused(how)) return way.how;
  const cast = how.way.way === "young" ? "young" : how.way.way === "guest" ? `aboard ${followerSaid(es, s, how.way.host)}` : "";
  const place = how.place === undefined ? "" : `replacing ${followerSaid(es, s, how.place)}`;
  return [cast, place, thingsSaid(es, s, how.things)].filter((x) => x !== "").join(" ");
}

/** `Acts.name`: an act, whole. */
export function actWords(es: EncSim, s: FallState, payload: string): string {
  const a = parseAct(payload);
  if (isRefused(a)) return payload;
  if (a.act === "stones") return `stones: ${andList(a.colours.map((c) => COLOUR_WORD[c]))}`;
  if (a.act === "ink") return `ink with ${andList(inkOnce(a.cards).map(({ card, colours }) => [cardSaid(es, card), ...colours.map((c) => `(${COLOUR_WORD[c]})`)].join(" ")))}${(a.places ?? []).length === 0 ? "" : ` replacing ${andList(a.places!.map((id) => followerSaid(es, s, id)))}`}`;
  if (a.act === "rise") return `${followerSaid(es, s, a.follower)} rises`;
  const at = [...(a.target === null ? [] : [`on ${foeSaid(es, a.target)}`]), thingsSaid(es, s, a.things)].filter((x) => x !== "");
  return `${followerSaid(es, s, a.follower)} acts${at.length === 0 ? "" : ` ${at.join(" ")}`}`;
}

// ---- read back from what is typed ---------------------------------------------------------------------------------------------

const plain = (x: string): string => x.toLowerCase().replace(/\s+/g, " ").trim();
/** A name without the + of a practised card: who types "Bosun 1" for "Bosun+ 1" means the same one. */
const bare = (x: string): string => plain(x).replace(/\++(?= |$)/g, "");

type Named = { readonly t: "thing"; readonly thing: Thing } | { readonly t: "foe"; readonly foe: number } | { readonly t: "colour"; readonly colour: Colour } | { readonly t: "word"; readonly word: string };

/** One named thing: a follower ("Bosun 1", "Bosun", "1"), a foe ("Squid 3"), a laid source or a card ("Nip #5", "#5", "Nip"); null for none of them. `before`: what was named already, so that "Nip and Nip" are two. */
function thingTyped(typed: string, at: TypedAt, before: readonly Named[]): Named | null {
  const v = at.view as unknown as FallView;
  const want = plain(typed);
  const mine = v.followers.flatMap((f) => [f, ...f.guests]);
  const thing = (t: Thing["t"], id: number): Named => ({ t: "thing", thing: { t, id } });
  const place = /^place ([1-9])$/.exec(want);
  if (place !== null) return thing("p", Number(place[1]));
  const laid = v.sources.find((x) => want === `#${x.card}` || bare(want.replace(/ \([a-z]+\)/, "")) === bare(`${x.name} #${x.card}`));
  if (laid !== undefined) return thing("s", laid.card);
  if (want.includes("#")) {
    const uid = at.card(typed);
    return uid === null ? null : thing("c", uid);
  }
  const numbered = mine.find((f) => want === String(f.id) || bare(want) === bare(`${f.name} ${f.id}`));
  if (numbered !== undefined) return thing("f", numbered.id);
  // A name alone is hers where one follower has it, then a foe's, then a card's, then a laid source's.
  const exact = mine.filter((f) => plain(f.name) === want);
  const alike = exact.length > 0 ? exact : mine.filter((f) => bare(f.name) === want);
  if (alike.length === 1) return thing("f", alike[0]!.id);
  const foe = at.foe(typed);
  if (foe !== null) return { t: "foe", foe };
  const uid = at.card(typed);
  const again = (id: number): boolean => before.some((x) => x.t === "thing" && x.thing.t === "c" && x.thing.id === id);
  if (uid !== null) return thing("c", again(uid) ? (v.hand.find((h) => plain(h.name) === want && !again(h.card))?.card ?? uid) : uid);
  const source = v.sources.find((x) => bare(x.name) === bare(want));
  return source === undefined ? null : thing("s", source.card);
}

const colourTyped = (typed: string): Colour | undefined => COLOURS.find((c) => plain(COLOUR_WORD[c]) === plain(typed) || (typed.length === 1 && c.startsWith(plain(typed))));

/** The words that join named things and name nothing themselves. */
const JOINING: ReadonlySet<string> = new Set(["and", "on", "at", "with", "for", "as", "naming", "->", "+", ","]);
/** The words that say how: kept, for the reader to see where they stood. */
const HOW: ReadonlySet<string> = new Set(["young", "aboard", "onto", "replacing", "acts", "act"]);

const nowhere = (words: readonly string[]): Refused => ({ refused: `"${words.join(" ")}" is not on the floor, in your hand, in your spent pile or among your sources` });

/** What is typed, as the things it names in order: at each place the longest run of words that names one. */
function scan(typed: string, at: TypedAt): readonly Named[] | Refused {
  // A colour stands in brackets; the + right behind a name is part of it, and any other joins two.
  const words = typed.replace(/\((glow|drift|heat)\)/gi, " $1 ").replace(/(,|->|(?<![a-z!])\+|\+(?=[a-z]))/gi, " $1 ").split(/\s+/).filter((w) => w !== "");
  const out: Named[] = [];
  for (let i = 0; i < words.length; ) {
    let next = 0;
    for (let j = words.length; j > i && next === 0; j--) {
      const named = thingTyped(words.slice(i, j).join(" "), at, out);
      if (named === null) continue;
      // "Bosun 9" where no Bosun is 9 names nobody, not Bosun and then a 9.
      if (/^\d+$/.test(words[j] ?? "")) return nowhere(words.slice(i, j + 1));
      out.push(named);
      next = j;
    }
    if (next === 0) {
      const word = words[i]!.toLowerCase();
      const colour = colourTyped(word);
      if (HOW.has(word)) out.push({ t: "word", word });
      else if (colour !== undefined) out.push({ t: "colour", colour });
      else if (!JOINING.has(word)) {
        // The name as it was meant: up to the next word that joins.
        const end = words.findIndex((w, k) => k > i && (JOINING.has(w.toLowerCase()) || HOW.has(w.toLowerCase())));
        return nowhere(words.slice(i, end < 0 ? words.length : end));
      }
      next = i + 1;
    }
    i = next;
  }
  return out;
}

/** The one foe aimed at and the things named, among what was read. */
function aimsOf(named: readonly Named[]): { readonly target: number | null; readonly things: readonly Thing[] } | Refused {
  const foes = named.flatMap((x) => (x.t === "foe" ? [x.foe] : []));
  if (foes.length > 1) return { refused: "one foe at most is aimed at" };
  return { target: foes[0] ?? null, things: named.flatMap((x) => (x.t === "thing" ? [x.thing] : [])) };
}

/** `Plays.read`: what is typed after a card's name ("aboard Bosun 1", "-> Squid 3", "young"), as the way it is played. */
export function readPlay(typed: string, _card: CardUid, at: TypedAt): PlayWay | Refused | null {
  const named = scan(typed, at);
  if (isRefused(named)) return named;
  let way: Way = { way: "whole" };
  let place: number | undefined;
  const rest: Named[] = [];
  for (let i = 0; i < named.length; i++) {
    const x = named[i]!;
    if (x.t !== "word") rest.push(x);
    else if (x.word === "young") way = { way: "young" };
    else if (x.word === "aboard" || x.word === "onto") {
      const host = named[++i];
      if (host === undefined || host.t !== "thing" || host.thing.t !== "f") return { refused: "a guest goes aboard one of your followers: name it after \"aboard\"" };
      way = { way: "guest", host: host.thing.id };
    } else if (x.word === "replacing") {
      const who = named[++i];
      if (who === undefined || who.t !== "thing" || who.thing.t !== "f") return { refused: "a card takes the place of one of your followers: name it after \"replacing\"" };
      place = who.thing.id;
    }
  }
  const aims = aimsOf(rest);
  if (isRefused(aims)) return aims;
  const how: How = { way, things: aims.things, ...(place === undefined ? {} : { place }) };
  return { target: aims.target as EnemyUid | null, how: howText(how) };
}

/** `Acts.read`: an act typed whole, as its payload; null for words that begin none. */
export function readAct(typed: string, at: TypedAt): string | Refused | null {
  const said = typed.replace(/\s+/g, " ").trim();

  const stones = /^stones?(?: are)?:? (.+)$/i.exec(said);
  if (stones !== null) {
    const words = stones[1]!.split(/[\s,+]+/).filter((x) => x !== "" && x.toLowerCase() !== "and");
    const wrong = words.find((w) => colourTyped(w) === undefined);
    return wrong === undefined ? actText({ act: "stones", colours: words.map((w) => colourTyped(w)!) }) : { refused: `"${wrong}" is no colour: Glow, Drift or Heat` };
  }

  const ink = /^ink(?: with)?:? (.+)$/i.exec(said);
  if (ink !== null) {
    const named = scan(ink[1]!, at);
    if (isRefused(named)) return named;
    const cards: { readonly card: number; readonly colour?: Colour }[] = [];
    const after = named.findIndex((x) => x.t === "word" && x.word === "replacing");
    const places = (after < 0 ? [] : named.slice(after + 1)).map((x) => (x.t === "thing" && x.thing.t === "f" ? x.thing.id : null));
    if (places.includes(null) || (after >= 0 && places.length === 0)) return { refused: "a ghost takes the place of one of your followers: name it after \"replacing\"" };
    for (const x of after < 0 ? named : named.slice(0, after)) {
      const last = cards.at(-1);
      // A colour more is the next of the cards it counts as.
      if (x.t === "colour" && last !== undefined) cards.splice(last.colour === undefined ? -1 : cards.length, 1, { card: last.card, colour: x.colour });
      else if (x.t === "thing" && x.thing.t === "c") cards.push({ card: x.thing.id });
      else return { refused: "an ink takes cards from your hand" };
    }
    return actText({ act: "ink", cards, places: places as number[] });
  }

  const up = /^(.+) rises?$/i.exec(said);
  if (up !== null && !/^end\b/i.test(said)) {
    const named = scan(up[1]!, at);
    if (isRefused(named)) return named;
    const [who] = named;
    return who?.t === "thing" && who.thing.t === "f" ? actText({ act: "rise", follower: who.thing.id }) : { refused: "one of your followers rises: \"Lanternfish 3 rises\"" };
  }
  if (!/\bacts?\b/i.test(said)) return null;
  const named = scan(said, at);
  if (isRefused(named)) return named;
  const things = named.filter((x) => x.t !== "word");
  const [who, ...rest] = things;
  if (who === undefined || who.t !== "thing" || who.thing.t !== "f") return { refused: "an Act is one of your followers': \"Sea Spider 3 acts\"" };
  const aims = aimsOf(rest);
  return isRefused(aims) ? aims : actText({ act: "act", follower: who.thing.id, target: aims.target, things: aims.things });
}

// ---- what happened, a sentence each --------------------------------------------------------------------------------------------

/** A foe in a sentence of the log: the hunter by what it is, a kin by its name and number. `key`: what it was, for one that has sunk since. */
function foeNamed(es: EncSim, uid: number, key?: string): string {
  const e = enemyByUid(es, uid as EnemyUid);
  if (e !== null) return isKin(es, e) ? foeSaid(es, uid) : "The hunter";
  const def = key === undefined ? undefined : es.game.content.enemies[idOf(key) as never] as { readonly name: string } | undefined;
  return `${def?.name ?? "Kin"} ${uid}`;
}
/** What a foe of this event was, as far as the event says: by what is told of it as it last stood, or by its cause. */
const foeKey = (t: Told, uid: number): string | undefined => (t.who !== undefined && "e" in t.who && t.who.e === uid && t.was !== undefined ? t.was.key : t.cause.by === "foe" && t.cause.id === uid ? t.cause.key : undefined);

/** What set an event off, by name; null for a rule of the game, which needs no saying. */
function causeSaid(es: EncSim, s: FallState, c: Cause): string | null {
  switch (c.by) {
    case "rule":
      return null;
    case "keepsake":
      return es.game.content.relics[relicId(idOf(c.key))]?.name ?? c.key;
    case "foe":
      return c.id === undefined ? "The hunt" : foeNamed(es, c.id, c.key);
    case "follower":
      return c.id === undefined ? creatureName(es.game, c.key) : byId(s, c.id)?.key === c.key ? followerSaid(es, s, c.id) : `${creatureName(es.game, c.key)} ${c.id}`;
    case "card":
      return creatureName(es.game, c.key, es.run.deck[c.id as CardUid]?.tier);
  }
}

/** Whom an event is about, by name: one that has gone as it last stood. */
function whoSaid(es: EncSim, s: FallState, t: Told): string {
  const w = t.who;
  if (w === undefined) return "";
  if ("f" in w) return byId(s, w.f) === null && t.was !== undefined ? `${creatureName(es.game, t.was.key, t.was.tier)} ${w.f}` : followerSaid(es, s, w.f);
  if ("e" in w) return foeNamed(es, w.e, foeKey(t, w.e));
  return cardSaid(es, w.c);
}

/** "4/5": a creature's body now, or the one a card in her hand would join with; null for one that has gone, and for the hunter, which has none. */
function bodyNow(es: EncSim, s: FallState, w: Who | undefined): string | null {
  if (w !== undefined && "c" in w) {
    const card = cardByUid(es, w.c);
    const body = card === null ? undefined : faceAt(card.data, card.tier).body;
    const grown = grownBefore(es.run, s, w.c);
    return body === undefined ? null : `${body.power + grown}/${body.toughness + grown} in your hand`;
  }
  if (w !== undefined && "e" in w) {
    const e = enemyByUid(es, w.e as EnemyUid);
    return e === null || !isKin(es, e) ? null : `${kinPower(es, s, e)}/${e.hp}`;
  }
  const f = w !== undefined && "f" in w ? byId(s, w.f) : null;
  return f === null ? null : `${powerOf(es, s, topOf(s, f))}/${toughnessOf(es, s, topOf(s, f)) - topOf(s, f).damage}`;
}

/** A keyword as a card prints it. */
export const KEYWORD_WORD: Readonly<Record<KeywordName, string>> = { shoal: "Shoal", through: "Through", quick: "Quick", rise: "Rise", guest: "Guest", gulp: "Gulp", young: "Young" };

/** What a young one must still eat to be grown; "" for one that is, or has just had the last of it. */
function needed(es: EncSim, s: FallState, f: Follower): string {
  const food = foodNeeded(es, s, f) ?? 0;
  return food === 0 ? "" : `, and is young until it has eaten ${food} more food`;
}

/** A held trick that happens more than once is held as often (Eight Arms). */
const heldTimes = (n: number): string => (n < 2 ? "" : `, and all it does happens ${n === 2 ? "twice" : `${n} times`}`);

/** What a source gives as it is laid. */
function laidGives(s: FallState, card: number): string {
  const x = s.sources.find((l) => l.card === card);
  if (x === undefined) return "";
  if (x.rested) return ", and gives no mana this turn";
  return ` and gives 1 ${x.colours.length > 2 ? "mana of any colour" : `${x.colours.map((c) => COLOUR_WORD[c]).join(" or ")} mana`}`;
}

/** Whether it is out of their reach, and not out of their sight. */
const tall = (es: EncSim): boolean => foeOf(es.game, hunterOf(es)!.enemy)?.own?.word === "tall";

/** What an event says, without its cause; "" for one that is only a sound. */
function sentenceOf(es: EncSim, s: FallState, t: Told): string {
  const who = whoSaid(es, s, t);
  const { n } = t;
  const now = bodyNow(es, s, t.who);
  const f = t.who !== undefined && "f" in t.who ? byId(s, t.who.f) : null;
  const young = f === null ? "" : needed(es, s, f);
  switch (t.ev) {
    case FALL_EV.join:
      return `${who} joins your floor${now === null ? "" : `, ${now}`}${young}`;
    case FALL_EV.sink:
      // The food it leaves is an event of its own, right after.
      return n === 0 ? `${who} sinks and leaves no food` : `${who} sinks`;
    case FALL_EV.leave:
      // One that leaves to join again (Beaked Whale) has its card with it.
      return t.was?.card == null ? `${who} is gone` : lies(es, t.was.card, s) === "hand" ? `${who} goes back to your hand` : `${who} leaves your floor`;
    case FALL_EV.room:
      return `the floor is full, and ${who} makes room`;
    case FALL_EV.eat:
      return `${who} eats ${n}${young}`;
    case FALL_EV.gulp:
      return `${who} gulps ${n}${young}`;
    case FALL_EV.grow:
      return `${who} grows ${n}${now === null ? "" : `, to ${now}`}`;
    case FALL_EV.pump:
      return `${who === "" ? "each of your followers" : who} has ${n >= 0 ? "+" : ""}${n} power this turn${now === null ? "" : `, ${now}`}`;
    case FALL_EV.drop:
      return `${n} food drops on to the sand`;
    case FALL_EV.paid:
      return `${n} food ${n === 1 ? "is" : "are"} paid`;
    case FALL_EV.vent:
      return `${n} food burns`;
    case FALL_EV.hit:
      return `${who} takes ${n}`;
    case FALL_EV.hurt:
      return `${who} takes ${n}`;
    case FALL_EV.stuns:
      return `${t.cause.by === "rule" ? "its hooks hold" : "its tail stuns"} ${who}, which stays tired next turn`;
    case FALL_EV.sting:
      return `${who} is Stung ${n}`;
    case FALL_EV.stung:
      return `${who} takes ${n} from its Sting`;
    case FALL_EV.dazzle:
      return `${who} is Dazzled`;
    case FALL_EV.mana:
      return `you gain ${n} mana`;
    case FALL_EV.lay:
      return `${cardName(es, n)} is laid${laidGives(s, n)}`;
    case FALL_EV.unlay:
      return `${cardName(es, n)} is no longer laid`;
    case FALL_EV.look:
      return n === 0 ? "your deck is empty: there is nothing to look at" : `you look at ${n === 1 ? "the top card" : `the top ${n} cards`} of your deck`;
    case FALL_EV.act:
      return `${who} acts`;
    case FALL_EV.ink:
      return `you ink, the ${nth(n)} time this fight`;
    case FALL_EV.cloud:
      return `${cardName(es, n)} goes into the ink${t.colour === undefined ? "" : ` as ${COLOUR_WORD[t.colour]}`}`;
    case FALL_EV.stones:
      return `your stones: ${andList((s.stones.colours ?? []).map((c) => COLOUR_WORD[c]))}`;
    case FALL_EV.arm:
      return `${cardName(es, n)} stays in your arms${heldTimes(s.kept.filter((x) => x.card === n).length)}`;
    case FALL_EV.aside:
      return `${cardName(es, n)} is set aside`;
    case FALL_EV.grown:
      return `${who} is grown${now === null ? "" : `, ${now}`}`;
    case FALL_EV.most:
      return n === 0 ? "so much has happened at once that nothing more answers it" : `${who === "" ? "this" : who} has done this ${n} times, the most in one turn`;
    case FALL_EV.becomes: {
      const then = t.was === undefined ? who : creatureName(es.game, t.was.key, t.was.tier);
      return who.startsWith(then) ? `${who} is ${now ?? "another"} now` : `${then} ${t.who !== undefined && "f" in t.who ? `${t.who.f} ` : ""}becomes ${who}${now === null ? "" : `, ${now}`}${young}`;
    }
    case FALL_EV.fused: {
      if (f === null) return "";
      const strikes = strikesOf(es, s, f);
      return `${andList([f, ...f.guests].map((x) => followerSaid(es, s, x.id)))} become one: ${now}${strikes === 1 ? "" : `, strikes ${strikes} times`}`;
    }
    case FALL_EV.borrows: {
      const words = f === null ? [] : [...borrowed(es, s, f)].map((k) => KEYWORD_WORD[k]);
      return `${who} has ${words.length === 0 ? "no keyword" : andList(words)} from the others now, ${now}`;
    }
    case FALL_EV.swallows:
      return `${who} swallows ${t.foe === undefined ? "a kin" : foeFrom(es, t, t.foe)}`;
    case FALL_EV.back:
      // A kin she took is a card now: what it had grown is gone.
      return t.foe === undefined ? `${who} comes to your hand` : `${who} comes to your hand as a card, ${now ?? "as it is printed"}`;
    case FALL_EV.given:
      return t.gives === undefined ? "" : t.gives === "run" ? grownForRun(es, f, who, n) : givenSaid(es, s, t.gives, who, n);
    case FALL_EV.heals:
      return `you heal ${n}, to ${es.run.hp}`;
    case FALL_EV.sounds:
      return "";
    case FALL_EV.spend:
      return `${cardName(es, n)} is given up: your hand is over its limit`;
    case FALL_EV.block:
      return t.foe !== undefined && t.cause.by === "rule" && t.cause.key === "own" ? `the hunter holds ${foeFrom(es, t, t.foe)} out before ${followerSaid(es, s, n)}` : `${t.foe === undefined ? who : foeFrom(es, t, t.foe)} blocks ${followerSaid(es, s, n)}`;
    case FALL_EV.strike:
      return `${who} strikes the hunter for ${n}`;
    case FALL_EV.blow:
      // A guard bites what struck it: a kin, or a hunter whose rule lets it (`buried`).
      return t.foe !== undefined && foeFrom(es, t, t.foe) === "The hunter" ? `${who} hits the hunter back for ${n}` : `${who} strikes ${t.foe === undefined ? "its blocker" : foeFrom(es, t, t.foe)} for ${n}`;
    case FALL_EV.guard:
      return `${who} guards and takes ${n}`;
    case FALL_EV.bitten:
      return `${t.foe === undefined ? "a kin" : foeFrom(es, t, t.foe)} bites ${n} power and ${n} toughness off ${who}`;
    case FALL_EV.trades:
      return `${foeOfTold(es, t, who)}'s strike of ${t.strike?.n ?? 0} comes for ${n} this round`;
    case FALL_EV.gives:
      return `you give an arm, and ${n} health with it`;
    case FALL_EV.missed:
      return `${who}'s strike misses`;
    case FALL_EV.reaches:
      return `${foeOfTold(es, t, who)}'s strike reaches you for ${n}`;
    case FALL_EV.rise:
      return `${who} rises to your hand, and costs ${n === 0 ? "nothing" : `${n} mana`} now`;
    case FALL_EV.huntEats:
      return `${foeOfTold(es, t, who)} eats ${n}${now === null ? "" : ` and is ${now}`}`;
    case FALL_EV.noEats:
      return `${foeOfTold(es, t, who)} eats nothing this turn`;
    case FALL_EV.huntGrows:
      return `${foeOfTold(es, t, who)} Grows ${n}${now === null ? "" : ` and is ${now}`}`;
    case FALL_EV.stays:
      return `${foeOfTold(es, t, who)} waits, and can block`;
    case FALL_EV.rests:
      return `${foeOfTold(es, t, who)} strikes nothing this turn`;
    case FALL_EV.fewer:
      return `the hunter has health for ${n === 1 ? "one strike" : `${numberWord(n)} strikes`} now`;
    case FALL_EV.away:
      return ownAway(es, n);
    case FALL_EV.swallowed:
      return `${foeOfTold(es, t, "")} swallows ${who}`;
    case FALL_EV.frees:
      return `${foeOfTold(es, t, "")} lets ${who} go${n === 0 ? "" : `, and still holds ${numberWord(n)}`}`;
    case FALL_EV.crowds:
      return `the hunter sees ${n} of yours, and strikes ${n} harder this turn`;
    case FALL_EV.smells:
      return `the hunter smells ${n} food, and strikes ${n} harder this turn`;
    case FALL_EV.arms:
      return `${n === 1 ? "one of yours" : `${numberWord(n)} of yours`} struck, and the hunter strikes ${n === 1 ? "once" : `${numberWord(n)} times`} more`;
    case FALL_EV.unfound:
      return `${who} strikes, and does not ${tall(es) ? "reach" : "find"} ${t.foe === undefined ? "the hunter" : foeFrom(es, t, t.foe)}`;
    case FALL_EV.air:
      return "the hunter is out of breath, and goes up for air";
    case FALL_EV.breath:
      return `${who} lives through its first strike, and that costs it a breath${n === 0 ? "" : `: ${numberWord(n)} left`}`;
    case FALL_EV.armStays:
      return "its next arm stays up in the ink";
    case FALL_EV.signs:
      return `place ${n} is closed, for this fight and the next`;
    case FALL_EV.ring:
      return `the ring closes a place: your floor has ${numberWord(n)}`;
    case FALL_EV.feeds:
      return `the hunter eats ${who}`;
    case FALL_EV.slimes:
      return `${who} is slimed, and has ${n} power until it eats`;
    case FALL_EV.lamps:
      return `the hunter has ${n === 1 ? "one lamp" : `${numberWord(n)} lamps`} lit: ${n === 1 ? "one strike" : `${numberWord(n)} strikes`} more next turn`;
    case FALL_EV.cannibal:
      return `the hunter eats ${who}, and strikes once more each turn`;
    case FALL_EV.fattens:
      return "the hunter sleeps on, and puts on fat";
    case FALL_EV.curls:
      return "the hunter curls up, and nothing hurts it in your next turn";
    case FALL_EV.hushes:
      return n > es.enc.turn ? "the hunter's own rule does not count, this round and the next" : "the hunter's own rule does not count this round";
    case FALL_EV.jets:
      return "the hunter jets away, out of reach until your next turn";
    case FALL_EV.wakes:
      return n > es.enc.turn ? `the hunter wakes, and strikes from turn ${n}` : "the hunter wakes";
    case FALL_EV.blood:
      return `${who} bites ${hunterName(es)} for ${n}`;
    case FALL_EV.mad:
      return "he cannot stop bleeding: more of his pack smell it";
    case FALL_EV.circles:
      return `${foeOfTold(es, t, "")} circles: neither of you bled`;
    case FALL_EV.clasp:
      return `one of her arms has hold of you: from the next turn all strikes are ${n} stronger`;
    case FALL_EV.letsGo:
      return "she lets go of Whisk: she wants that arm for you";
    case FALL_EV.sword:
      return `his sword breaks off in ${who}, who keeps it: +${n} power${now === null ? "" : `, ${now}`}`;
    case FALL_EV.mouth:
      return t.who !== undefined && "c" in t.who ? `${hunterName(es)} has ${cardName(es, t.who.c)} in her mouth` : `${hunterName(es)} closes her mouth on ${who}`;
    case FALL_EV.lightOut:
      return `her light goes out${n === 0 ? "" : `, and ${n === 1 ? "one of yours swims" : `${numberWord(n)} of yours swim`} out of her mouth`}`;
    case FALL_EV.steals:
      return `${hunterName(es)} takes ${who} out of your hand`;
    case FALL_EV.drops:
      return n === 0 ? `${hunterName(es)} has nothing to drop, and takes no more` : `${hunterName(es)} drops all he took: ${n === 1 ? "it costs" : `${numberWord(n)} cards that cost`} you nothing`;
    case FALL_EV.partFell:
      if (n === 0) return "one half is down, and the other goes on alone";
      return `${t.who !== undefined && "e" in t.who && t.was === undefined ? "its sail" : who} is down, and every strike of the others is ${n} harder by now`;
    case FALL_EV.splits:
      return `${hunterName(es)} breaks in two, and each half has the ${n} health that was left`;
    case FALL_EV.broods:
      return `the brood makes every strike of the others harder: ${n} by now`;
    case FALL_EV.blinds:
      return `${hunterName(es)} blinds you to ${t.colour === undefined ? "a colour" : COLOUR_WORD[t.colour]}: ${n === 0 ? "none of your sources gives it" : `${numberWord(n)} of your sources ${n === 1 ? "gives" : "give"} no mana next turn`}`;
    case FALL_EV.secondLamp:
      return "her second lamp opens, and from the next turn she blinds you to two colours at once";
    case FALL_EV.meal: {
      const more = n === 0 ? "nothing more on his strikes" : `+${n} on each of his strikes this turn`;
      return who === "" ? `what ${hunterName(es)} ate as he fell is ${more}` : `${hunterName(es)} eats ${who}${t.was === undefined ? "" : `, ${t.was.power}/${t.was.toughness}`}: ${more}`;
    }
    case FALL_EV.bare:
      return "nothing is left of the whale, and he frenzies from the next turn";
    case FALL_EV.covers:
      return `${who} is gone under his ink, for this fight`;
    case FALL_EV.clears:
      return `his ink comes off ${who}, which stays on your draw pile`;
    case FALL_EV.dry:
      return "your draw pile has run out, and he frenzies from the next turn";
    case FALL_EV.stage:
      return `the hunter ${STAGE_WORD[n] ?? "goes on"}`;
    case FALL_EV.arrives:
      if (t.was !== undefined && t.foe !== undefined && "f" in t.foe) return `${creatureName(es.game, t.was.key, t.was.tier)} ${t.foe.f} is with the hunt now, as ${who}${now === null ? "" : `, ${now}`}`;
      return `${foeOfTold(es, t, who)} arrives${now === null ? "" : `, ${now}`}`;
    case FALL_EV.second:
      return `he ${(s.flags[PACK] ?? 0) > 0 ? "eats his pack and " : ""}rises again, at ${n}`;
    case FALL_EV.flee:
      return n === 1 ? "a kin flees" : `${n} kin flee`;
    case FALL_EV.deed: {
      const deed = fightDeeds(es)[n];
      return deed === undefined ? "" : `${deedSaid(es.game, deed)}: ${fallTuning(es.game).deedPays} catch more`;
    }
  }
}

/** The hunter by its own name, for a boss's own rule: also as it falls, for what felled it may be the rule itself. */
function hunterName(es: EncSim): string {
  const e = es.enc.enemies.find((x) => !isKin(es, x));
  return e === undefined ? "The hunter" : enemyDef(es.game.content, e.enemy).name;
}

/** What a card has grown for the rest of the run, and the body it joins with from now on. */
function grownForRun(es: EncSim, f: Follower | null, who: string, n: number): string {
  const card = f === null || f.card === null ? null : cardByUid(es, f.card);
  const body = card === null ? undefined : faceAt(card.data, card.tier).body;
  if (body === undefined) return `${who} grows ${n} for the rest of the run`;
  const grown = n + (fallRunOf(es.run).grown?.[String(f!.card)] ?? 0);
  return `${who} grows ${n} for the rest of the run, and joins as ${body.power + grown}/${body.toughness + grown}`;
}

/** What is given, to the one it is given to. */
function givenSaid(es: EncSim, s: FallState, gives: Exclude<Gives, "run">, who: string, n: number): string {
  switch (gives) {
    case "strikes":
      return `${who} strikes ${n === 1 ? "once" : `${n} times`} more this turn`;
    case "guards":
      return `${who === "" ? "your followers" : who} can strike and still guard this turn`;
    case "allrise":
      return `${andList(s.followers.filter((f) => has(es, s, f, "rise")).map((f) => followerSaid(es, s, f.id)))} can rise now`;
    case "toughness":
      return `${who} has +${n} toughness this turn`;
    case "next":
      return `${who} keeps ${n} of what it has grown for the next fight it joins`;
    case "costs":
      return `${who} costs ${n === 0 ? "nothing" : `${n} mana`} now`;
    case "free":
      return "the next trick you play that costs mana costs nothing";
    case "lays":
      return `you may lay ${n === 1 ? "one more source" : `${n} more sources`} this turn`;
    case "dry":
      return "your sources skip their next turn";
    case "misses":
      return `the next ${n === 1 ? "strike" : `${n} strikes`} at you this turn will miss`;
    case "again":
      return `your next trick this turn happens ${n === 1 ? "once" : `${n} times`} more`;
    case "saves":
      return "the next of your followers to sink joins again";
    case "coils":
      return `${who} waited, and strikes twice next turn`;
    case "weaker":
      return `${who}'s strikes are weaker by its Sting`;
  }
}

/** A deed as it stands when it is done. */
export function deedSaid(game: Game, deed: FightDeed): string {
  switch (deed) {
    case "together":
      return `${andList(TOGETHER.map((key) => creatureName(game, key)))} ${TOGETHER.length === 1 ? "stands" : "stand"} on your floor`;
    case "untouched":
      return "you have lost no health this fight";
    case "crowd":
      return `${CROWD_AT_WIN} or more followers stand on your floor`;
  }
}

/** The hunter's stages as the plate says them. */
export const STAGE_WORD: Readonly<Record<number, string>> = { 1: "circles", 2: "hunts", 3: "frenzies" };

const foeFrom = (es: EncSim, t: Told, w: Who): string => ("e" in w ? foeNamed(es, w.e, foeKey(t, w.e)) : "a foe");
const foeOfTold = (es: EncSim, t: Told, who: string): string => (who !== "" ? who : t.foe === undefined ? "A foe" : foeFrom(es, t, t.foe));

/** An event in a sentence, led by what set it off where that is something else: "King Crab 4: the hunter takes 3."; "" for one with nothing to say, which core leaves out. */
export function saidOf(es: EncSim, s: FallState, t: Told): string {
  const said = sentenceOf(es, s, t);
  if (said === "") return "";
  const cause = causeSaid(es, s, t.cause);
  // A cause the sentence names already is said once: "Whisk 8 joins your floor", never "Whisk: Whisk 8 joins".
  const named = cause !== null && said.toLowerCase().split(cause.toLowerCase()).slice(1).some((after) => !/^\d/.test(after));
  const line = cause === null || named ? said : `${cause}: ${said.replace(/^The hunter/, "the hunter")}`;
  const by = t.keepsake === undefined ? "" : ` (${es.game.content.relics[relicId(idOf(t.keepsake.key))]?.name ?? t.keepsake.key}${t.keepsake.n === undefined ? "" : ` +${t.keepsake.n}`})`;
  return `${line.charAt(0).toUpperCase()}${line.slice(1)}${by}.`;
}
