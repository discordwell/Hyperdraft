// The fall in a player's words: who a creature is, how a play and an act are said and read back from what a player types
// (the text game), and the sentence of each event with what set it off (the log, and what an action would do).
//
// One grammar says and reads. After a card's name and the foe it is aimed at (core's "-> Squid 3"):
//   young | aboard Bosun 1 | on Whisk 2 | with Nip #5 and Krill #6
// An act: "Sea Spider 3 acts on Whisk 2"; "ink with Nip #5 (Glow) and Settle #7"; "stones: Glow and Heat".
// A follower is said with its number on the floor ("Bosun 1"), a card with its own ("Nip #5"), as core says a foe.

import type { CardUid, EncSim, EnemyUid, Game, Json, PlayWay } from "../../../../packages/core/src/index.ts";
import { andList, cardId, cardOnScreen, enemyByUid, enemyDef, relicId } from "../../../../packages/core/src/index.ts";
import type { Refused } from "../how.ts";
import { actText, howText, isRefused, parseAct, parseHow } from "../how.ts";
import type { Cause, Colour, FallAct, FallState, How, Thing, Told, Way, Who } from "../types.ts";
import { COLOUR_WORD, COLOURS, FALL_EV } from "../types.ts";
import { idOf } from "./data.ts";
import { byId, powerOf, sourcesOf, theHunter, topOf, toughnessOf } from "./floor.ts";
import type { FallView } from "./observe.ts";
import { kitName } from "./run.ts";

// ---- names ------------------------------------------------------------------------------------------------------------

const BODIES: Readonly<Record<string, string>> = { fry: "Fry", pup: "Pup", ghost: "Ghost", kin: "Kin" };

/** What a creature of hers is called: by its card, or what it is where no card made it. */
export function creatureName(game: Game, key: string): string {
  return BODIES[key] ?? game.content.cards[cardId(idOf(key))]?.name ?? kitName(game, key);
}

const followerSaid = (es: EncSim, s: FallState, id: number): string => {
  const f = byId(s, id);
  return f === null ? `follower ${id}` : `${creatureName(es.game, f.key)} ${id}`;
};

const cardSaid = (es: EncSim, uid: number): string => {
  const inst = es.run.deck[uid as CardUid];
  const def = inst === undefined ? undefined : es.game.content.cards[inst.card];
  return inst === undefined || def === undefined ? `card #${uid}` : cardOnScreen(es.game, def, inst.tier, uid as CardUid);
};

const foeSaid = (es: EncSim, uid: number): string => {
  const e = enemyByUid(es, uid as EnemyUid);
  return e === null ? `foe ${uid}` : `${e.cast ?? enemyDef(es.game.content, e.enemy).name} ${uid}`;
};

const thingSaid = (es: EncSim, s: FallState, x: Thing): string => (x.t === "f" ? followerSaid(es, s, x.id) : cardSaid(es, x.id));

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
  return [cast, thingsSaid(es, s, how.things)].filter((x) => x !== "").join(" ");
}

/** `Acts.name`: an act, whole. */
export function actWords(es: EncSim, s: FallState, payload: string): string {
  const a = parseAct(payload);
  if (isRefused(a)) return payload;
  if (a.act === "stones") return `stones: ${andList(a.colours.map((c) => COLOUR_WORD[c]))}`;
  if (a.act === "ink") return `ink with ${andList(a.cards.map((c) => `${cardSaid(es, c.card)}${c.colour === undefined ? "" : ` (${COLOUR_WORD[c.colour]})`}`))}`;
  const at = [...(a.target === null ? [] : [`on ${foeSaid(es, a.target)}`]), thingsSaid(es, s, a.things)].filter((x) => x !== "");
  return `${followerSaid(es, s, a.follower)} acts${at.length === 0 ? "" : ` ${at.join(" ")}`}`;
}

// ---- read back from what is typed ---------------------------------------------------------------------------------------------

/**
 * What a typed play or act is read against: the module's own view in the observation it was typed on, and the cards and
 * foes as the screen names them ("Nip #5", "#5", "Nip"; "Squid 3", "Squid"), each null for one that is not there.
 */
export type TypedAt = { readonly view: Json; readonly card: (named: string) => CardUid | null; readonly foe: (named: string) => EnemyUid | null };

const plain = (x: string): string => x.toLowerCase().replace(/\s+/g, " ").trim();

/** Every creature of hers by name and number, guests with their hosts. */
const mineIn = (v: FallView): { readonly id: number; readonly name: string }[] => v.followers.flatMap((f) => [f, ...f.guests]);

type Named = { readonly t: "thing"; readonly thing: Thing } | { readonly t: "foe"; readonly foe: number };

/** One named thing: a follower ("Bosun 1", "Bosun", "1"), a foe ("Squid 3") or a card ("Nip #5", "#5", "Nip"); null for none of them. */
function thingTyped(typed: string, at: TypedAt): Named | null {
  const v = at.view as unknown as FallView;
  const want = plain(typed);
  const mine = mineIn(v);
  const asCard = (uid: number): Named => ({ t: "thing", thing: { t: v.sources.some((x) => x.card === uid) ? "s" : "c", id: uid } });
  if (want.includes("#")) {
    const uid = at.card(typed);
    return uid === null ? null : asCard(uid);
  }
  const numbered = mine.find((f) => want === String(f.id) || want === plain(`${f.name} ${f.id}`));
  if (numbered !== undefined) return { t: "thing", thing: { t: "f", id: numbered.id } };
  const foe = at.foe(typed);
  const alike = mine.filter((f) => plain(f.name) === want);
  // A name alone is hers where one follower has it, then a foe's, then a card's.
  if (alike.length === 1) return { t: "thing", thing: { t: "f", id: alike[0]!.id } };
  if (foe !== null) return { t: "foe", foe };
  const uid = at.card(typed);
  return uid === null ? null : asCard(uid);
}

/** A list of named things, "Nip #5, Krill #6 and Spawn and Die #7": each the longest run of words that names one. */
function thingsTyped(typed: string, at: TypedAt): Named[] | Refused {
  const words = typed.split(/(\s*(?:,|\+|\band\b)\s*)/);
  const out: Named[] = [];
  for (let i = 0; i < words.length; ) {
    let took: { readonly named: Named; readonly next: number } | null = null;
    for (let j = words.length; j > i; j -= 2) {
      const named = thingTyped(words.slice(i, j).join(""), at);
      if (named === null) continue;
      took = { named, next: j + 1 };
      break;
    }
    if (took === null) return { refused: `"${words[i]!.trim()}" is not on the floor, in your hand, in your spent pile or among your sources` };
    out.push(took.named);
    i = took.next;
  }
  return out;
}

/** What follows "on" or "with", as the one foe aimed at and the things named. */
function aimsTyped(typed: string, at: TypedAt): { readonly target: number | null; readonly things: readonly Thing[] } | Refused {
  if (typed.trim() === "") return { target: null, things: [] };
  const named = thingsTyped(typed, at);
  if (isRefused(named)) return named;
  const foes = named.flatMap((x) => (x.t === "foe" ? [x.foe] : []));
  if (foes.length > 1) return { refused: "a card is aimed at one foe" };
  return { target: foes[0] ?? null, things: named.flatMap((x) => (x.t === "thing" ? [x.thing] : [])) };
}

/** `Plays.read`: what is typed after a card's name ("aboard Bosun 1", "on Squid 3", "young"), as the way it is played; null for no words of a play. */
export function readPlay(typed: string, _card: CardUid, at: TypedAt): PlayWay | Refused | null {
  const m = /^(?:(young)\b)?\s*(?:(?:aboard|on board|onto) (.+?))?\s*(?:(?:->|\b(?:on|at|with|for|naming)\b) (.+))?$/i.exec(typed.trim());
  if (m === null) return null;
  let way: Way = m[1] === undefined ? { way: "whole" } : { way: "young" };
  if (m[2] !== undefined) {
    const host = thingTyped(m[2], at);
    if (host === null || host.t !== "thing" || host.thing.t !== "f") return { refused: `"${m[2]}" is no follower of yours` };
    way = { way: "guest", host: host.thing.id };
  }
  const aims = aimsTyped(m[3] ?? "", at);
  if (isRefused(aims)) return aims;
  const how: How = { way, things: aims.things };
  return { target: aims.target as EnemyUid | null, how: howText(how) };
}

const colourTyped = (typed: string): Colour | undefined => COLOURS.find((c) => typed !== "" && (c.startsWith(plain(typed)) || plain(COLOUR_WORD[c]) === plain(typed)));

/** `Acts.read`: an act typed whole, as its payload; null for words that begin none. */
export function readAct(typed: string, at: TypedAt): string | Refused | null {
  const said = typed.replace(/\s+/g, " ").trim();
  const payload = (a: FallAct): string => actText(a);

  const stones = /^stones?(?: are)?:? (.+)$/i.exec(said);
  if (stones !== null) {
    const words = stones[1]!.split(/\s*(?:,|\+|\band\b|\s)\s*/i).filter((x) => x !== "");
    const colours = words.map(colourTyped);
    const wrong = words[colours.indexOf(undefined)];
    return wrong === undefined ? payload({ act: "stones", colours: colours as Colour[] }) : { refused: `"${wrong}" is no colour: Glow, Drift or Heat` };
  }

  const ink = /^ink(?: with)?:? (.+)$/i.exec(said);
  if (ink !== null) {
    const picked: (Colour | undefined)[] = [];
    // Each card's own colour in brackets after it: taken off as the cards are read, and given back in their order.
    const bare = ink[1]!.replace(/(#\d+|[A-Za-z' -]+?) ?\((\w+)\)/g, (_all, card: string, colour: string) => {
      picked.push(colourTyped(colour));
      return `${card}\u0001`;
    });
    const marks = bare.split(/\s*(?:,|\+|\band\b)\s*/i).map((x) => x.endsWith("\u0001"));
    const named = thingsTyped(bare.replaceAll("\u0001", ""), at);
    if (isRefused(named)) return named;
    if (named.some((x) => x.t === "foe" || x.thing.t !== "c")) return { refused: "an ink takes cards from your hand" };
    let k = 0;
    const cards = named.map((x, i) => {
      const colour = marks[i] === true ? picked[k++] : undefined;
      return { card: (x as { readonly thing: Thing }).thing.id, ...(colour === undefined ? {} : { colour }) };
    });
    return payload({ act: "ink", cards });
  }

  const act = /^(?:(.+?) acts?|act(?: with)? (.+?))(?: (?:->|on|at|with) (.+))?$/i.exec(said);
  if (act === null) return null;
  const who = thingTyped(act[1] ?? act[2]!, at);
  if (who === null || who.t !== "thing" || who.thing.t !== "f") return { refused: `"${act[1] ?? act[2]!}" is no follower of yours` };
  const aims = aimsTyped(act[3] ?? "", at);
  if (isRefused(aims)) return aims;
  return payload({ act: "act", follower: who.thing.id, target: aims.target, things: aims.things });
}

// ---- what happened, a sentence each --------------------------------------------------------------------------------------------

/** What set an event off, by name; null for a rule of the game, which needs no saying. */
function causeSaid(es: EncSim, s: FallState, c: Cause): string | null {
  switch (c.by) {
    case "rule":
      return null;
    case "keepsake":
      return es.game.content.relics[relicId(idOf(c.key))]?.name ?? c.key;
    case "foe":
      return c.id === undefined ? "The hunt" : foeSaid(es, c.id);
    case "follower":
      return c.id === undefined ? creatureName(es.game, c.key) : `${creatureName(es.game, c.key)} ${c.id}`;
    case "card":
      return creatureName(es.game, c.key);
  }
}

/** Whom an event is about, by name: one that has gone as it last stood. */
function whoSaid(es: EncSim, s: FallState, t: Told): string {
  const w = t.who;
  if (w === undefined) return "";
  if ("f" in w) return byId(s, w.f) === null && t.was !== undefined ? `${creatureName(es.game, t.was.key)} ${w.f}` : followerSaid(es, s, w.f);
  if ("e" in w) {
    if (enemyByUid(es, w.e as EnemyUid) !== null) return theHunter(es) === w.e ? "The hunter" : foeSaid(es, w.e);
    return t.was === undefined ? `Foe ${w.e}` : `${enemyDef(es.game.content, idOf(t.was.key) as never)?.name ?? "A kin"} ${w.e}`;
  }
  return cardSaid(es, w.c);
}

/** "4/5": a follower's body now, or null for one that has gone. */
function bodyNow(es: EncSim, s: FallState, w: Who | undefined): string | null {
  const f = w !== undefined && "f" in w ? byId(s, w.f) : null;
  return f === null ? null : `${powerOf(es, s, topOf(s, f))}/${toughnessOf(es, s, topOf(s, f)) - topOf(s, f).damage}`;
}

const food = (n: number): string => (n === 0 ? "no food" : `${n} food`);

/** What an event says, without its cause; null for one the chassis's own line says, or that is only a sound. */
function sentenceOf(es: EncSim, s: FallState, t: Told): string | null {
  const who = whoSaid(es, s, t);
  const { n } = t;
  const now = bodyNow(es, s, t.who);
  switch (t.ev) {
    case FALL_EV.join:
      return `${who} joins your floor${now === null ? "" : `, ${now}`}`;
    case FALL_EV.sink:
      return `${who} sinks and leaves ${food(n)}`;
    case FALL_EV.leave:
      return t.was?.card === null ? `${who} is gone` : `${who} goes back to your hand`;
    case FALL_EV.room:
      return `the floor is full, and ${who} makes room`;
    case FALL_EV.eat:
      return `${who} eats ${n}`;
    case FALL_EV.gulp:
      return `${who} gulps ${n}`;
    case FALL_EV.grow:
      return `${who} grows ${n}${now === null ? "" : `, to ${now}`}`;
    case FALL_EV.pump:
      return `${who} has ${n >= 0 ? "+" : ""}${n} power this turn${now === null ? "" : `, ${now}`}`;
    case FALL_EV.drop:
      return `${food(n)} into the fall`;
    case FALL_EV.vent:
      return `${food(n)} burns`;
    case FALL_EV.hit:
      return `${who} takes ${n}`;
    case FALL_EV.hurt:
      return `${who} takes ${n}`;
    case FALL_EV.sting:
      return `${who} is Stung ${n}`;
    case FALL_EV.stung:
      return `${who} takes ${n} from its Sting`;
    case FALL_EV.dazzle:
      return `${who} is Dazzled`;
    case FALL_EV.mana:
      return `${n} mana`;
    case FALL_EV.lay:
      return `${cardSaid(es, n)} is laid`;
    case FALL_EV.unlay:
      return `${cardSaid(es, n)} is no longer laid`;
    case FALL_EV.look:
      return `you look at ${n === 1 ? "the top card" : `the top ${n} cards`} of your deck`;
    case FALL_EV.act:
      return `${who} acts`;
    case FALL_EV.ink:
      return `you ink, the ${ordinal(n)} time this fight`;
    case FALL_EV.cloud:
      return `${cardSaid(es, n)} goes into the ink`;
    case FALL_EV.stones:
      return sourcesOf(s) === 0 ? null : `your stones: ${andList((s.stones.colours ?? []).map((c) => COLOUR_WORD[c]))}`;
    case FALL_EV.arm:
      return `${cardSaid(es, n)} stays in your arms`;
    case FALL_EV.aside:
      return `${cardSaid(es, n)} is set aside`;
    case FALL_EV.grown:
      return `${who} is grown${now === null ? "" : `, ${now}`}`;
    case FALL_EV.sounds:
      return null;
    case FALL_EV.spend:
      return `${cardSaid(es, n)} is given up: your hand is over its limit`;
    case FALL_EV.block:
      return `${t.foe === undefined ? who : foeFrom(es, t.foe)} blocks ${followerSaid(es, s, n)}`;
    case FALL_EV.strike:
      return `${who} strikes the hunter for ${n}`;
    case FALL_EV.blow:
      return `${who} strikes ${t.foe === undefined ? "its blocker" : foeFrom(es, t.foe)} for ${n}`;
    case FALL_EV.guard:
      return `${who} guards and takes ${n}`;
    case FALL_EV.rise:
      return `${who} rises to your hand`;
    case FALL_EV.huntEats:
      return `${foeOfTold(es, t, who)} eats ${n}`;
    case FALL_EV.huntGrows:
      return `${foeOfTold(es, t, who)} Grows ${n}`;
    case FALL_EV.stays:
      return `${foeOfTold(es, t, who)} waits, and can block`;
    case FALL_EV.stage:
      return `the hunter ${STAGE_WORD[n] ?? "goes on"}`;
    case FALL_EV.arrives:
      return `${foeOfTold(es, t, who)} arrives`;
    case FALL_EV.second:
      return `he eats his own and rises again, at ${n}`;
    case FALL_EV.flee:
      return n === 1 ? "a kin flees" : `${n} kin flee`;
  }
}

/** The hunter's stages as the plate says them. */
export const STAGE_WORD: Readonly<Record<number, string>> = { 1: "circles", 2: "hunts", 3: "frenzies" };

const ordinal = (n: number): string => ["", "first", "second", "third", "fourth", "fifth", "sixth"][n] ?? `${n}th`;
const foeFrom = (es: EncSim, w: Who): string => ("e" in w ? foeSaid(es, w.e) : "a foe");
const foeOfTold = (es: EncSim, t: Told, who: string): string => (who !== "" ? who : t.foe === undefined ? "A foe" : foeFrom(es, t.foe));

/** An event in a sentence, led by what set it off where that is something else: "King Crab 4: the hunter takes 3." */
export function saidOf(es: EncSim, s: FallState, t: Told): string | null {
  const said = sentenceOf(es, s, t);
  if (said === null) return null;
  const own = t.who !== undefined && ((t.cause.by === "follower" && "f" in t.who && t.cause.id === t.who.f) || (t.cause.by === "foe" && "e" in t.who && t.cause.id === t.who.e));
  // A card that brings its own follower on to the floor is said once.
  const itself = t.ev === FALL_EV.join && t.cause.by === "card" && t.who !== undefined && "f" in t.who && byId(s, t.who.f)?.key === t.cause.key;
  const cause = own || itself ? null : causeSaid(es, s, t.cause);
  const line = cause === null ? said : `${cause}: ${said.replace(/^The hunter/, "the hunter")}`;
  return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
}
