// The room and his row, as they are drawn: theirs above, at work and grey, and his below, on chairs, where a knee goes faster the
// longer somebody has been waiting. Whoever signs turns to colour, walks over and sits down. Under each stands what they do, as
// signs; over each, what that comes to today. The building beside them shows who is still upstairs, and at its top whose week has to be full.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type Place, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { RARITIES } from "../content/words.ts";
import type { Looks } from "../client/figure/index.tsx";
import { Beside, Money, roomIsPainted } from "../client/figure/index.tsx";
import { Me, One, useDot } from "./crowd.tsx";
import { type Lay, cellOf, isTight } from "./lay.ts";
import { noiseOf, whatOf } from "./noise.ts";
import type { DropOn } from "./cards.ts";
import { sizeOf, thingOn } from "./act4.ts";
import { JOBS } from "./jobs.ts";
import { bridged, factor, larger } from "./act4b.ts";
import { higherIn, seatsOf } from "./joins.ts";
import { BOSS_SAYS, type Does, ME, PEOPLE, type Rung, amid, inSentence, numberOf, grown } from "./people.ts";
import { BOSS_STAYS, Fee, LIFTS, type Lifted, Seats, type Takes, affords, canSeat, pullsAt } from "./seat.tsx";
import { type Turn, gain, moved, power, withThem, yesterday } from "./read.ts";
import { DESKS, DUE, OPENS, TOP, type Fight, type Man, type Side, afterDoug, besides, bites, buildingOf, canGoHome, climbs, fee, feeTo, freeSeats, gateOf, hasSeat, inTrial, isAtIt, isLate, jobIn, laidFor, lastOut, manyOf, names, wentHome, worksFirst, yoursSign, refused } from "./rules.ts";
import { type Bit, aloneOf, hours as hoursOf, jobOf, signsOf } from "./says.ts";

/** A dark edge round what stands over the heads: every city has greys of its own (client/figure/tone.ts), and it has to be read before ice and marble too. Its signs have the same (seat.tsx). */
const EDGE = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].map(([x, y]) => `${x}px ${y}px 0 var(--ink)`).join(", ");
const RUNGS: Readonly<Record<Rung, string>> = { white: RARITIES["common"]!, executive: RARITIES["uncommon"]!, owner: RARITIES["rare"]! };
/** Somebody as a place a card is let go on. */
export const placeOf = (id: number): string => `m:${id}`;
/**
 * A place in his row, for somebody of his who is a card (joins.ts): there is one more of them than people sit in it, and the last takes all that is free
 * beside it (a player by hand, 2026-12-29, let Bryce go just right of the row, and he lay in the hand again). In a full row everybody but Doug is a place.
 */
export const seatOf = (i: number): string => `seat:${i}`;
/**
 * It reaches from the middle of whoever sits before it to the middle of whoever sits after it, so that between two people is between them: a card let go just left of the Senior Partner had
 * landed left of Doug, who sat before her (a player by hand, 2026-12-30).
 */
function between(l: Lay, i: number, sit: number, of: number): Rect {
  const r = cellOf(l, 0, i, of), from = i === 0 ? r.x : r.x - r.w / 2, to = i < sit ? r.x + r.w / 2 : Math.max(r.x + r.w, l.his.w);
  return { ...r, x: from + 1, w: to - from - 2 };
}
/** Everybody is a place of their own, and a card is let go right on them. `held`: the card that is held; on somebody it can do nothing with it goes back to the hand, and they say why. */
export const placesOf = (f: Fight, l: Lay, held: DropOn | null, raises = false, who: string | null = null): readonly Place[] =>
  who !== null && !hasSeat(f, who) ? f.crew.map((m, i): Place => ({
    name: placeOf(m.id), rect: ((r) => ({ ...r, x: r.x + 2, w: r.w - 4 }))(cellOf(l, 0, i, laidFor(f, 0))), says: PEOPLE[m.who]!.name, line: `${inSentence(m.who)} goes home for them.`, exact: true, near: 0,
    shut: m.who === ME ? "he stays" : `takes ${seatsOf(f, who)} seats`,
  })) :
  held === "seat" ? Array.from({ length: f.crew.length + 1 }, (_, i): Place => ({ name: seatOf(i), rect: between(l, i, f.crew.length, Math.max(f.crew.length + 1, laidFor(f, 0))), says: `place ${i + 1}`, exact: true, near: 0 })) :
  ([[f.room, 1], [f.crew, 0]] as const).flatMap(([row, side]) => row.map((m, i): Place => ({
    name: placeOf(m.id), rect: ((r) => ({ ...r, x: r.x + 2, w: r.w - 4 }))(cellOf(l, side, i, laidFor(f, side))), says: PEOPLE[m.who]!.name, exact: true, near: 0,
    ...(held === null || held === "none" ? {} : { shut: side === (held === "foe" ? 0 : 1) ? (side === 0 ? "for one of theirs" : "for one of yours") : raises && m.step >= TOP ? `step ${TOP} is the highest` : side === 1 && gateOf(f) !== null && gateOf(f) !== m ? `${amid(gateOf(f)!.who)} first` : m.asleep ? "asleep" : "not now" }),
  })));

/** Where a key of the fight is let go, for whoever plays it by hand (client/index.tsx `gesture`): the place, and the one before it for a card that takes two. */
export function dropOf(key: string, /** It is somebody who sits down. */ seat = false): { readonly uid: string; readonly at: string; readonly first: string | null } | null {
  const [verb, uid, a, b] = key.split(":");
  if (verb !== "play" || uid === undefined) return null;
  if (seat) return { uid, at: b === undefined ? seatOf(Number(a)) : placeOf(Number(b)), first: null };
  return a === undefined ? { uid, at: TABLE, first: null } : b === undefined ? { uid, at: placeOf(Number(a)), first: null } : { uid, at: placeOf(Number(b)), first: placeOf(Number(a)) };
}

/** His numbers stand on a lawn, and are lighter than it. */
const HOURS = "color-mix(in srgb, var(--game-week) 45%, var(--paper))", THEIRS = "var(--game-red)", HURTS = "color-mix(in srgb, var(--game-red) 45%, var(--paper))";
/** How large the plant beside somebody is, from 1 to 4: a size for each morning they were watered. */
const watered = (m: Man): number => Math.max(1, Math.min(4, Math.round(Math.log(m.times ?? 1) / Math.log(1.5))));
/** What a number was yesterday, crossed out as on the sign at the edge of that town. */
const Old = ({ n, size }: { readonly n: number; readonly size: number }) => (
  <span data-old={n} aria-label={`${n} yesterday`} style={{ position: "relative", fontSize: size * 0.68, color: "var(--paper)", marginRight: size * 0.08 }}>
    {count(n)}<span aria-hidden="true" style={{ position: "absolute", left: "-12%", right: "-12%", top: "46%", height: Math.max(2, size * 0.075), background: "var(--game-red)", rotate: "-14deg" }} />
  </span>
);
export const Bits = ({ of, size }: { readonly of: readonly Bit[]; readonly size: number }) => of.map((b, i) => ("sign" in b ? <Glyph key={i} name={b.sign} size={size * 1.05} /> : <span key={i} style={{ fontWeight: "n" in b ? 700 : 400 }}>{"n" in b ? b.n : b.mark}</span>));

/** Of several bosses of one kind, which one this is: "shift 2". They look alike, and have to be told from each other. */
const nthOf = (f: Fight, m: Man): string | null => ((each) => (each === undefined || m.top !== true ? null : `${each} ${(m.who === "carwash" ? 13 : 1) + [...f.room].filter((x) => x.top === true).findIndex((x) => x.id === m.id)}`))(BOSS_SAYS[m.who]?.each);
/** All the board shows of a moment. */
export type Scene = {
  readonly f: Fight;
  /** How many places his row has while somebody who could sit down on one is held (joins.ts); null: as many as sit there. */
  readonly places: number | null;
  /** The turn as it would go, by END TURN or, with the pointer on it, by OVERTIME; null while something plays. */
  readonly turn: Turn | null;
  /** The same as it stands, where `turn` is of the board with something done to it. */
  readonly plain: Turn | null;
  /** The board as it would be: with the card that is held let go, or with one of theirs at his next desk (`ghost`). */
  readonly then: Fight | null;
  readonly ghost: Man | null;
  /** The evening in which a letter is signed, while it plays: before that somebody could still be handed enough, and "15 would sign" was 14 a second later (a player on Hard, 2026-12-30). */
  readonly signing?: boolean;
  readonly night: boolean;
  readonly playing: boolean;
  /** What the held card has one of his hand over at once: who, and how many hours. */
  readonly now: { readonly id: number; readonly n: number } | null;
  /** What it takes of his patience at once: whoever is set down after him may have him work. */
  readonly tires: number;
  /** While a turn plays: what each of his has handed over in it so far. */
  readonly by: ReadonlyMap<number, number> | null;
  /** Somebody who is a card is held over somebody in a full row (joins.ts): who they are, and who goes home for them. */
  readonly out: { readonly id: number; readonly says: string } | null;
  /** It is won, and whoever has not signed goes home. */
  readonly goes: boolean;
  /** The numbers are those of a whole night. */
  readonly late: boolean;
  /** Whoever a card has been let go on that wants a second one of his, and what it asks for. */
  readonly first: { readonly id: number; readonly asks: string } | null;
  /** Whom a card in his hand that speaks of the highest means now: several may be level. */
  readonly highest: number | null;
  /** Whoever of his is held by hand: `f` is the row then as it would be with them where they are held. */
  readonly held: Lifted | null;
};

/** The jobs that are worth more by what lies on the table, or by who sits there. */
const COUNTS: ReadonlySet<Does> = new Set<Does>(["perEmail", "perCall", "perShrug", "perHead", "emailsPerCall"]);
/** Who does something with the calls and the emails that lie on a table. */
const TAKERS: Readonly<Partial<Record<Does, readonly Does[]>>> = { calls: ["perCall", "emailsPerCall", "callsToEmails", "callsToWork"], emails: ["perEmail", "emailsPerCall"] };
/** What somebody up there makes, and nobody up there takes today: a Networker had made six calls a day, and a player never found out where they went (2026-12-30). His own lie there for his cards. */
const fornobody = (f: Fight, side: Side, does: Does): boolean => side === 1 && TAKERS[does] !== undefined && ![...f.room, ...f.lift.filter((q) => isAtIt(f, q))].some((q) => TAKERS[does]!.includes(PEOPLE[q.who]!.does));
function tipOf(s: Scene, m: Man, side: Side | "up"): TipWords {
  const { f, turn } = s;
  if (m.who === ME && f.sits) return { title: PEOPLE[ME]!.name, line: "He sits, and does nothing. It costs him nothing either.\nPress him and he gets up again." };
  const who = PEOPLE[m.who]!, lines = [...(m.who === ME ? [] : [`${RUNGS[who.rung]}.`]), jobOf(m.who, m.step, side === 0 ? 0 : 1, f.rules["comfy"] ?? 0, higherIn(f))], works = turn?.works.get(m.id), hours = turn?.by.get(m.id) ?? 0;
  // Whom Retired at Forty helps out for this evening: also of somebody who signs only as the turn ends, as his badge has it.
  const last = lastOut(turn?.end ?? f, side === 0 ? 0 : 1);
  if (m.talks !== undefined && side !== "up") lines.push(`Talks about the bridge too, besides this: ${hoursOf(bridged(side === 0 ? f.crew : f.room, numberOf("bridge", side), m.step))} more each time.`);
  if (who.does === "next" && side !== "up") {
    const job = jobIn(side === 1 ? f.room : f.crew, m, last);
    lines.push(job === null ? "Nobody is there, so nothing comes of it." : `Now: ${jobOf(job, m.step, side, 1, higherIn(f))}`);
  } else if (who.does === "stepsin" && last !== null) lines.push(`This evening, for ${amid(last)}: ${jobOf(jobIn(side === 0 ? f.crew : [...f.room.filter((q) => q !== m), m], m, last) ?? m.who, m.step, side === 0 ? 0 : 1, 1, higherIn(f))}`);
  lines.push(...(JOBS[who.does]?.notes?.(f, m, side === 0 ? 0 : 1) ?? []));
  if (side === 1 && fornobody(f, 1, who.does)) lines.push(`Nobody up there does anything with ${who.does === "calls" ? "calls" : "emails"} today, so nothing comes of them.`);
  const own = side === 0 ? 0 : besides(f, m), alone = side !== 0 && m.top === true && !bites(f) ? aloneOf(m.who, m.step) : null;
  if (own > 0) lines.push(`Hands you ${hoursOf(own)} besides.`);
  if (alone !== null) lines.push(alone);
  if (side !== 0 && climbs(f, m)) lines.push("Goes up a step every morning.");
  if (side === 1 && isLate(f) && aloneOf(m.who, 1) !== null) lines.push("It is late: hands you an hour a step besides.");
  // "Then he is back in the morning" and "fill that week and you have won" stood under one another (a player at a desk, 2026-12-30).
  const letter = PEOPLE[m.who]!.odd === "returns" ? "When nobody signs any more, you have won." : null, fill = letter ?? (m.more > 0 ? `Has ${m.more + 1} weeks, one after the other: fill them all and you have won.` : "Fill that week and you have won.");
  if (side === "up" && isAtIt(f, m)) lines.push(m.top !== true ? "Works from up there already." : `Does it from up there already, as the ${worksFirst(f, m) ? "first" : "last"} in the room.`);
  if (side === "up" && m.top === true) lines.push(buildingOf(f).top[1] > f.day ? `The boss. Comes down on day ${buildingOf(f).top[1]}, or sooner if nobody else is left. ${fill}` : `The boss. Comes down once nobody else is left up here. ${fill}`);
  else if (m.top === true && PEOPLE[m.who]!.odd === "opens") lines.push("The boss here. All of them full, and you have won.");
  else if (m.top === true) lines.push(m.more > 0 ? `The boss here. ${m.more} more ${m.more === 1 ? "week" : "weeks"} after this one, and you have won.` : `The boss here. ${letter ?? "Fill this week and you have won."}`);
  if (m.top === true && m.more > 0) lines.push("The buttons count all of them together.");
  // Somebody on step 5 stood in the room and nothing had said so (a player by hand, 2026-12-30).
  if (m.top === true && m.more > 0 && who.odd !== "fails") lines.push(JOBS[who.does]?.daily === true ? "Two new people come in with each new week, if there is room." : "With each new week he goes up a step, and two new people come in with him, on his step, if there is room.");
  if (side === 1 && m.money !== undefined) lines.push(m.money > 1 ? `He has money for ${m.money} days, today counted.` : "This is the last day of his money: he closes tonight.");
  const opens = side === 0 && !s.late && (works?.get(0) ?? 0) > 1;
  if (opens && works?.size === 1) lines.push("The first to work today, and so twice.");
  else if (works !== undefined && [...works.keys()].some((id) => id > 0)) {
    const name = (id: number): string => ((q) => amid(q?.who ?? "intern"))([...f.crew, ...f.room, ...f.lift].find((x) => x.id === id));
    lines.push(`Works ${[...works.values()].reduce((a, b) => a + b, 0)} times: ${[...works].map(([id, n]) => (id === 0 ? (opens ? "twice as the first today" : "once by themselves") : `${n === 1 ? "once" : `${n} times`} ${id === m.id ? "more in the corner office" : `because of ${name(id)}`}`)).join(", ")}.`);
  }
  if (side === 1 && m.top !== true && !m.full && turn !== null) {
    const x = moved(f, m.id), a = power(f), b = power(x), hands = b.by.get(m.id) ?? 0;
    lines.push(b.hours > a.hours ? `In your row: your turn hands over ${hoursOf(b.hours - a.hours)} more.` : b.shrug > a.shrug ? `In your row: your turn shrugs off ${b.shrug - a.shrug} more.` : /* Twelve Assistants took the Brand Coach's help from somebody else: "adds no hours" said the word, "+96 H" the chair (a player at a desk, 2026-12-30). */ hands > 0 ? `In your row: ${hoursOf(hands)}, and the others ${b.hours === a.hours ? "as many" : hoursOf(hands + a.hours - b.hours)} fewer.` : "In your row: adds no hours today.");
  }
  if (side === 1 && turn?.signs.has(m.id) === true && turn.goes.has(m.id)) lines.push(inTrial(f) ? "Signs this turn, but no seat is free: works once for you and goes home. Send one of yours home first, and this one stays." : `Signs this turn, but all ${DESKS} desks in your row are taken and no Intern is left to give one up: goes home.`);
  if (side === "up") {
    const x = withThem(f, m.id), more = x === null || turn === null ? 0 : turn.end.patience - x.patience;
    lines.push(`${m.top === true && m.more > 0 ? "Each week has" : "A week of"} ${count(m.week)} hours.${f.lift.find((x) => x.top !== true) === m ? " Comes down next." : ""}`);
    if (turn?.end.over === null && x?.over === "lost") lines.push("If this one were down here today, you would give in.");
    else if (more > 0) lines.push(`If this one were down here today, they would cost you ${more} patience more.`);
  }
  if (side === 0) {
    const over = f.crew.filter((q) => q.rivals.includes(m.id)).map((q) => amid(q.who)), by = m.rivals.map((id) => amid(f.crew.find((q) => q.id === id)?.who ?? ME));
    if (over.length > 0) lines.push(`Outdoes ${over.join(" and ")}: works each time they do, but for what this one set off. Whoever is pulled along pulls nobody else along.`);
    // A player by hand, 30 December 2026: with the whole row at it the second of two Side Hustlers outdid Doug, and nothing said why.
    if (over.length > 0 && f.crew[f.crew.indexOf(m) - 1]?.who === m.who) lines.push("Two with the same job never outdo each other, so this one outdoes whoever sits before them both.");
    if (by.length > 0) lines.push(`Is outdone by ${by.join(" and ")}.`);
    if (refused(f)?.id === m.id) lines.push("Is the highest in your row, and The One-Thing Man says no: nothing this one hands over counts today.");
    const takes = turn?.poached.has(m.id) === true ? [...f.room, ...f.lift].find((q) => PEOPLE[q.who]!.does === "poach") : undefined;
    if (takes !== undefined) lines.push(`${inSentence(takes.who)} takes this one back today: whoever is on the highest step in your row, and of those the last.`);
    if (turn?.goes.has(m.id) === true) lines.push("Goes home this turn: every seat is taken, and somebody who signs needs this one.");
    if (hours > 0 && COUNTS.has(who.does)) lines.push("The number is for this one's turn: it counts what the others do before.");
    if (wentHome(m)) lines.push("Has done enough for today, and takes nothing more. The next week begins in the morning.");
    else if (m.asleep && who.does !== "double") lines.push(m.cans > 0 ? "Sleeps today." : "Sleeps today: no can was left after the night.");
    if (who.does === "cans" && bites(f)) lines.push("What is handed out in a night makes it no longer.");
    if (who.does === "interns" && freeSeats(f) < m.step) lines.push(freeSeats(f) < 1 ? "No seat is free, so nobody comes." : `Only ${freeSeats(f) === 1 ? "one seat is" : `${freeSeats(f)} seats are`} free.`);
    if (m.who === ME) lines.push("Press him and he sits down, and works no more.");
    else lines.push(m.cans === 0 ? "No can, so no more rounds in Overtime." : `${m.cans === 1 ? "One can: one more round" : `${m.cans} cans: ${m.cans} more rounds`} in Overtime.`);
  }
  if (side !== "up" && canSeat(f, side, m)) lines.push(m.who === ME ? `Drag him, and he works from another place in the row: ${fee(f)} energy.` : `Open to relocation: drag them to another place in ${side === 0 ? "your row" : "the room"}, ${fee(f)} energy.`);
  else if (side === 1 && m.top === true && pullsAt(f, 1)) lines.push(BOSS_STAYS);
  if (side === 0 && canGoHome(f, m)) lines.push((f.stands.exit ?? 0) > 0 ? `Drag them onto your cards, and they work ${f.stands.exit} times and go home.` : "Drag them onto your cards, and they go home. It costs nothing, and a seat is free.");
  const several = manyOf(m) > 1 ? ` ×${manyOf(m)}` : "";
  if (several !== "") lines.splice(1, 0, side === 0 ? `${manyOf(m)} of them, on one seat.` : `${manyOf(m)} of them stand here. Each has a week of ${count(m.week)} hours, and what is too much for one goes on to the next.`);
  return { title: m.who === ME || m.step === 1 ? `${who.name}${several}` : `${who.name}${several}, step ${m.step}`, line: lines.join("\n") };
}

/** What a card on the table makes of the place somebody sits on. */
const standsFor = (f: Fight, m: Man): readonly string[] => [...((f.stands.corner ?? 0) > 0 && f.crew.at(-1) === m ? ["corner office"] : []), ...((f.stands.micro ?? 0) > 0 && afterDoug(f) === m ? ["micromanaged"] : [])];
const tag = (l: Lay, background: string, color = "var(--paper)"): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 2, background, color, fontSize: l.text.tag, fontWeight: 700, lineHeight: 1, padding: l.phone ? "1px 4px" : "3px 7px", borderRadius: 3, whiteSpace: "nowrap", /* The numbers beside it have a dark edge, and dark letters with one were a blot (a player on a phone, 2026-12-30). */ textShadow: "none" });

/** What somebody will do as the turn ends, in one sign and one number: the patience they cost him, the hours his own hand over, or what else comes of them. */
function doesNow(f: Fight, m: Man, hours: number, side: Side, /** The fight as the turn leaves it. */ end: Fight = f): readonly Bit[] {
  // A boss who helps the others is seen to do both.
  if (hours > 0) return side === 1 ? [...(besides(f, m) > 0 ? jobNow(f, m, side, end).slice(0, 1) : []), { sign: "health" }, { n: `−${hours}` }] : [{ n: `+${count(hours)} h` }];
  return jobNow(f, m, side, end);
}
/** Whom Retired at Forty helps out for, or null: nobody has left yet, or it is somebody else. */
const standsIn = (f: Fight, m: Man, side: Side): string | null => (PEOPLE[m.who]!.does === "stepsin" && lastOut(f, side) !== null ? jobIn([m], m, lastOut(f, side)) : null);
function jobNow(f: Fight, m: Man, side: Side, end: Fight = f): readonly Bit[] {
  const whose = standsIn(end, m, side) ?? m.who, { does } = PEOPLE[whose]!, all = numberOf(whose, side) * m.step, higher = higherIn(f);
  if (side === 1 && does === "debt" && f.day < DUE) return [{ mark: `day ${DUE}` }, { sign: "health" }, { n: `−${all}` }];
  if (side === 1 && does === "cans") return [{ sign: "draw" }, { n: `−${Math.min(2, m.step)}` }];
  switch (does) {
    case "emails": case "callsToEmails": return [{ sign: "email" }, { n: `+${all}` }];
    case "calls": return [{ sign: "call" }, { n: `+${all}` }];
    case "shrug": return [{ sign: "shrug" }, { n: `+${all}` }];
    case "push": return [{ sign: "hours" }, { n: `+${all}` }];
    case "again": case "again2": case "callsToWork": return [{ sign: "work-again" }];
    case "interns": return [{ sign: "person" }, { n: `+${m.step}` }];
    case "cans": return higher.works && m.did === f.day ? [] : [{ sign: "can" }, { n: `+${grown(higher, "cans", m.step)}` }];
    case "lift": return [{ sign: "step" }, { n: `+${grown(higher, "raises", m.step)}` }];
    default: return JOBS[does]?.now?.(f, m, side, freeSeats(f)) ?? [];
  }
}

/** So many of those who share a place are drawn, the others behind the first: how far to the side and up, in hundredths of it. How many there are says their number. */
const CROWDED = 4, CLOSE = [[-21, -5], [20, -6], [3, -11]] as const;
const SETS: ReadonlySet<Does> = new Set<Does>(["again", "again2", "callsToWork"]), sets = (does: Does): boolean => SETS.has(does) || JOBS[does]?.sets === true;
/** So long takes the way from one row to the other, in ms. */
const WALKS = 620;
type Manned = { readonly s: Scene; readonly l: Lay; readonly m: Man; readonly side: Side; readonly i: number; readonly of: number; readonly me: ReactNode; readonly pointed: boolean; readonly onPoint: (id: number | null) => void; readonly takes?: ReturnType<Takes> | undefined; readonly ghost?: boolean };
/** Somebody in a row. Over them is one large number, what they will do now; under them their week, or their cans. All else is said when they are pointed at. */
function Somebody({ s, l, m, side, i, of, me, pointed, onPoint, takes, ghost = false }: Manned) {
  const { f, turn, plain } = s, r = cellOf(l, side, i, of), held = !ghost && s.held?.id === m.id ? s.held : null, who = PEOPLE[m.who]!, dot = useDot(l.phone ? 1 : 2), t = l.text, small = isTight(l, r);
  const hours = turn?.by.get(m.id) ?? 0, before = plain?.by.get(m.id) ?? 0, changed = plain !== null && plain !== turn && hours !== before;
  const full = m.week - m.free, left = m.full ? 0 : turn?.signs.has(m.id) || turn?.fails.has(m.id) ? 0 : (turn?.free.get(m.id) ?? m.free), share = (n: number): string => `${Math.min(100, (100 * n) / Math.max(1, m.week))}%`;
  const signs = side === 1 && turn !== null && (turn.signs.has(m.id) || turn.fails.has(m.id)), order = f.aim.indexOf(m.id), more = pointed && side === 1 && turn !== null && m.top !== true && !m.full ? gain(f, m) : null;
  // Pressed, whoever upstairs is not the first becomes it. The first one, pressed again, opens nothing: "I only wanted to be sure he was first" (a player by hand, 2026-12-28).
  const tip = useTip(tipOf(s, m, side), side === 1 && order === 0 && f.room.length > 1 ? {} : { page: `e:${m.who}` });
  const gate = side === 1 ? gateOf(f) : null, key = side === 1 ? (order > 0 && gate === null ? `f:aim:${m.id}` : null) : m.who === ME ? "f:sit" : null;
  const sleeps = side === 0 && turn?.sleeps.has(m.id) === true && turn.end.over === null;
  // What is said of somebody stands right beside their head.
  const narrow = r.w < (l.phone ? 96 : 170), beside = `calc(50% + ${Math.round(l.figure * 0.17)}px)`;
  const row = { display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" } as const, number = small || (m.who === ME && !f.sits && !l.phone) ? t.number * (small && m.who === ME && !f.sits ? 0.66 : 0.8) : t.number;
  // Whoever signs gets up, walks over and only then sits down.
  const [walks, walk] = useState(false), stood = useRef(side);
  useLayoutEffect(() => {
    const from = stood.current;
    stood.current = side;
    if (from === side || side === 1) return;
    walk(true);
    const sits = setTimeout(() => walk(false), WALKS);
    return () => clearTimeout(sits);
  }, [side]);
  // One number is never as wide as to touch the next one.
  const old = yesterday(s.then ?? f, m, hours), now = side === 1 && f.horn?.now === true ? [{ mark: "huh?" }] : doesNow(f, m, side === 0 && s.by !== null ? (s.by.get(m.id) ?? 0) : hours, side, turn?.end ?? f);
  // Beside yesterday's number today's stands without its "h", and both have to go over one person: in a full row they had run into the next one's.
  const says: readonly Bit[] = old === null ? now : now.map((b) => ("n" in b ? { n: b.n.replace(/ h$/, "") } : b)), large = Math.min(number, (r.w * 0.94) / (0.56 * Math.max(1, says.reduce((n, b) => n + ("sign" in b ? 2 : ("n" in b ? b.n : b.mark).length), old === null ? 0 : 0.5 + 0.68 * count(old).length))));
  // Whose job he will do this evening: also of somebody who signs only as the turn ends.
  const helps = standsIn(turn?.end ?? f, m, side);
  /** How often they work today. */
  const often = [...(turn?.works.get(m.id)?.values() ?? [])].reduce((a, b) => a + b, 0);
  // Somebody beside them signs, and a Dean has them cover for that one: it is said on them, for his name alone did not say it (a player by hand, 2026-12-30).
  const covers = [...(turn?.works.get(m.id) ?? [])].reduce((n, [id, k]) => n + (id > 0 && PEOPLE[[...f.room, ...f.lift, ...f.crew].find((x) => x.id === id)?.who ?? ME]!.does === "cover" ? k : 0), 0);
  const under = { alignSelf: "stretch", textAlign: "center", background: THEIRS, color: "var(--paper)", borderRadius: 2, padding: "0 4px" } as const;
  // Whose work it is to set others off sets off nobody today: the sign is there, and pale.
  const idle = hours === 0 && turn !== null && fornobody(f, side, who.does) ? true : hours === 0 && turn !== null && sets(PEOPLE[jobIn(side === 1 ? f.room : f.crew, m, lastOut(f, side)) ?? m.who]!.does) && ![...turn.works.values()].some((by) => by.has(m.id));
  /** As wide as there is page to the left of their head: at the left end a long name ran off it (a player by hand, 2026-12-30). */
  const badge = { maxWidth: Math.min(l.phone ? 104 : 190, r.x + r.w / 2 - l.figure * 0.17 - 3), width: "max-content", whiteSpace: "normal", textAlign: "right" } as const;
  const inner = (
    <>
      <span className="display" data-does="" style={{ ...row, height: l.number, gap: l.phone ? 2 : 4, fontSize: large, lineHeight: 1, color: changed ? "var(--focus)" : side === 1 ? (hours > 0 ? HURTS : "var(--paper)") : HOURS, textShadow: EDGE, position: "relative", zIndex: 1, ...(m.who === ME && !f.sits && !l.phone ? { alignSelf: "stretch", justifyContent: "flex-start", transform: `translate(${-Math.round(l.number * 0.2)}px, ${Math.round(l.number * 0.95)}px)` } : {}) }}>
        {/* Whoever goes home again stands over the last seat, and their numbers lay on one another (a player at a desk, 2026-12-30). */ m.asleep || m.full || signs || s.first?.id === m.id || (m.who === ME && f.sits) || (side === 0 && i === of - 1 && f.crew[of]?.going === true) ? null : <span style={{ ...row, gap: "inherit", opacity: idle ? 0.4 : 1 }}>{old !== null && <Old n={old} size={large} />}<Bits of={says} size={large} /></span>}
        {m.full && <span style={tag(l, HOURS, "var(--ink)")}>full</span>}
      </span>
      <span data-figure="" style={{ position: "relative", width: "100%", height: l.figure, flex: "none", transformOrigin: "50% 100%", ...(m.asleep ? { filter: "brightness(.72) saturate(.7)" } : {}) }}>
        {/* What has grown is seen beside them, and not only read: the plant next to whoever is watered, and behind whoever builds a storey more for each time. */}
        {(m.times ?? 1) > 1 && <span style={{ position: "absolute", left: "50%", bottom: 0, marginLeft: l.figure * 0.08, zIndex: 0 }}><Beside id="sprout" much={watered(m)} h={l.figure} dot={dot} /></span>}
        {who.does === "builds" && side === 1 && <span style={{ position: "absolute", right: "50%", bottom: 0, marginRight: l.figure * 0.02, zIndex: 0 }}><Beside id="storeys" much={Math.min(5, (s.then ?? f).grew ?? 0)} h={l.figure} dot={dot} /></span>}
        {/* The second of two is turned round, and nothing that is written beside him: his number had stood as in a mirror (a player at a desk, 2026-12-30). */}
        <span style={{ position: "absolute", inset: 0, ...(side === 1 && m.top === true && f.room.filter((x) => x.top === true).findIndex((x) => x.id === m.id) % 2 === 1 ? { scale: "-1 1" } : {}) }}>{m.who === ME ? me : Array.from({ length: Math.min(CROWDED, manyOf(m)) }, (_, k) => Math.min(CROWDED, manyOf(m)) - 1 - k).map((k) => <span key={k} style={{ position: "absolute", inset: 0, ...(k === 0 ? {} : { transform: `translate(${CLOSE[k - 1]![0]}%, ${CLOSE[k - 1]![1]}%)`, filter: "brightness(.86)" }) }}><One who={m.who} pose={side === 0 ? (m.asleep ? "sleeps" : walks ? "signed" : "wait") : signs ? "signed" : m.top === true && buildingOf(f).mows === true ? "mows" : "work"} wait={side === 0 ? m.cans / 6 : 0} {...(who.does === "rulesheet" ? { long: Math.min(4, 1 + (m.grown ?? 0)) } : {})} grey={side === 0 ? 0 : m.full ? 0 : Math.max(0.25, left / Math.max(1, m.week))} h={l.figure} dot={dot} seed={m.id + k} still={m.asleep || k > 1} /></span>)}</span>
        {(m.asleep || sleeps) && <b className="display" style={{ position: "absolute", ...(side === 1 && m.top !== true ? { left: "12%" } : { right: "12%" }), top: "12%", fontSize: t.number, color: "var(--paper)", textShadow: "0 0 4px var(--ink), 0 0 3px var(--ink)" }}>z z</b>}
        {(pointed || ghost) && !(m.who === ME && f.sits) && <span style={{ position: "absolute", ...(side === 1 ? { right: 0 } : { left: "50%", transform: "translateX(-50%)" }), /* Over the step they are on, which stands in the same corner, and over "goes first", into which a long one ran. */ bottom: side === 1 && (m.step > 1 || order === 0) ? (l.phone ? 16 : 28) : 0, zIndex: 2, ...row, gap: 2, fontSize: t.foot, lineHeight: 1, background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", borderRadius: 4, padding: l.phone ? "1px 4px" : "3px 7px" }}><Bits of={signsOf(m.who, m.step, side, f.rules["comfy"] ?? 0, higherIn(f))} size={t.foot} /></span>}
      </span>
      {side === 1 ? (
        <Week l={l} m={m} left={turn === null ? m.free : left} w={r.w * 0.92} />
      ) : (
        <span style={{ ...row, height: l.foot, gap: l.phone ? 4 : 8, fontSize: t.foot * 1.1, fontWeight: 700, color: "var(--paper)", textShadow: "0 0 3px var(--ink), 0 0 3px var(--ink)" }}>
          {!ghost && !walks && <Cans n={m.cans} size={t.foot * 1.15} count={f.crew.some((x) => x.cans > 5 || x.cans * t.foot * 0.92 > r.w * (x.step > 1 ? 0.55 : 0.85))} />}
          {m.step > 1 && <span style={{ ...row, gap: 1, color: "var(--focus)" }}><Glyph name="step" size={t.foot * 1.1} />{m.step}</span>}
        </span>
      )}
    </>
  );
  const bare: CSSProperties = { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", padding: 0, margin: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, textTransform: "none", letterSpacing: 0, color: "inherit", fontFamily: "inherit", boxShadow: "none", overflow: "visible" };
  return (
    <div
      data-touched="somebody" {...(side === 0 ? { "data-tip-clear": "others" } : {})} data-man={m.id} data-who={m.who} data-side={side} onPointerEnter={(e) => e.pointerType === "mouse" && onPoint(m.id)} onPointerLeave={() => onPoint(null)} {...takes} {...(takes === undefined || !canSeat(f, side, m) ? {} : { "data-lifts": held !== null ? "held" : affords(f) ? "up" : "" })}
      style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.h, ...(takes === undefined ? {} : { touchAction: "none" }), transform: held !== null ? `translate(${held.x}px,${held.y}px)` : `translate(${r.x + (s.goes && side === 1 ? l.cell * 0.8 : 0)}px,${r.y}px)`, transition: held !== null ? "width .34s" : s.goes && side === 1 ? "transform 1.1s ease-in, opacity .9s" : walks ? `transform ${WALKS}ms cubic-bezier(.4,.1,.5,1), width .34s` : "transform .34s cubic-bezier(.3,.8,.3,1), width .34s", opacity: ghost ? 0.6 : s.goes && side === 1 ? 0 : 1, zIndex: held !== null ? 40 : /* In front of whoever still stands up there: they went down behind them and over their weeks. */ walks ? 5 : 3 }}
    >
      {key !== null && !s.playing && !ghost ? <ActionButton actionKey={key} tip={tip} style={bare}>{inner}</ActionButton> : <div {...tip} style={bare}>{inner}</div>}
      {side === 1 && !s.playing && !m.full && f.room.length > 1 && (order === 0 || (pointed && !signs && gate === null)) && <span style={{ ...tag(l, order === 0 ? "var(--ink)" : "var(--game-kerb)"), position: "absolute", left: 3, top: l.number + l.figure - (l.phone ? 14 : 25) - (order === 0 ? 0 : l.text.foot * 1.9), zIndex: 2, pointerEvents: "none" }}>{order === 0 ? (gate === m && !(l.phone && m.step > 1) ? "nobody gets past" : "goes first") : "press: goes first"}</span>}
      {more !== null && (more.hours > 0 || more.shrug > 0) && <span style={{ ...tag(l, "var(--game-moss)"), position: "absolute", right: 2, top: l.number, pointerEvents: "none" }}>{more.hours > 0 && <><Glyph name="hours" size={t.tag} />+{more.hours}</>}{more.shrug > 0 && <><Glyph name="shrug" size={t.tag} />+{more.shrug}</>}</span>}
      {/* At their feet, as in his own row: beside their head it lay on what the next one's said there. */}
      {side === 1 && m.step > 1 && !signs && <span style={{ ...tag(l, "var(--ink)", "var(--focus)"), position: "absolute", right: 3, top: l.number + l.figure - (l.phone ? 14 : 25), zIndex: 2, pointerEvents: "none" }}><Glyph name="step" size={t.tag} />{m.step}</span>}
      {side === 1 && order === 0 && (s.then ?? f).desk[1].shrug > 0 && !m.full && <span style={{ ...tag(l, "var(--game-slate)"), position: "absolute", right: 3, top: l.number + l.figure - (l.phone ? 28 : 49), zIndex: 2, pointerEvents: "none" }}><Glyph name="shrug" size={t.tag} />{count((s.then ?? f).desk[1].shrug)}{l.phone ? "" : " shrugged off"}</span>}
      {/* On him, and not only beside the number of his patience: he set two people down, was 14 patience shorter and had not seen it coming (a player at a desk, 2026-12-30). */}
      {m.who === ME && side === 0 && s.tires > 0 && <span style={{ ...tag(l, "var(--game-red)"), position: "absolute", left: "50%", top: l.number + l.figure * 0.55, transform: "translateX(-50%)", zIndex: 8, pointerEvents: "none" }}>now <Glyph name="health" size={t.tag} />−{s.tires}</span>}
      {s.now?.id === m.id && s.now.n > 0 && <span style={{ ...tag(l, "var(--focus)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 8, pointerEvents: "none" }}>now +{count(s.now.n)} h</span>}
      {s.first?.id === m.id && <span className="display" style={{ ...tag(l, "var(--focus)", "var(--ink)"), position: "absolute", left: "50%", top: l.number * 0.12, transform: "translateX(-50%)", zIndex: 2, pointerEvents: "none" }}>{s.first.asks}</span>}
      {side === 1 && !signs && !s.late && hours > 0 && m.top !== true && (often > 1 || covers > 0) && JOBS[who.does]?.once !== true && <span style={{ ...tag(l, THEIRS), position: "absolute", ...(narrow ? { left: "50%", top: l.number, transform: "translateX(-50%)" } : { right: beside, top: l.number + l.figure * 0.12 }), zIndex: 2, pointerEvents: "none" }}>{covers > 0 ? (l.phone ? "covers" : `has to cover${covers > 1 ? `, ${covers} times` : ""}`) : <>{l.phone ? "" : "works "}{often} times</>}</span>}
      {/* As large as their place is wide: with six up there "signs, goes home" ran into the next one's (a player on Hard, 2026-12-30). */}
      {signs && ((says) => <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), zIndex: 2, fontSize: Math.min(l.phone ? 12 : t.tag * 1.35, (r.w - (l.phone ? 10 : 18)) / (says.length * 0.56)), position: "absolute", left: "50%", top: l.number * 0.12, transform: "translateX(-50%)", pointerEvents: "none", ...(turn!.fails.has(m.id) && who.odd !== "fails" ? { whiteSpace: "normal", textAlign: "center", width: "max-content", maxWidth: r.w, fontSize: l.phone ? 11 : t.tag } : {}) }}>{says}</span>)(turn!.fails.has(m.id) && !turn!.signs.has(m.id) ? (who.odd === "fails" ? "starts again" : l.phone ? "one week more" : "one week more, and two new ones") : m.top === true && turn!.end.over !== "won" ? (who.odd === "returns" ? "let go" : "full") : manyOf(m) > 1 ? `all ${manyOf(m)} sign` : turn!.goes.has(m.id) ? "signs, goes home" : "signs")}
      {side === 1 && m.top === true && !s.goes && <span style={{ ...tag(l, "var(--focus)", "var(--ink)"), flexDirection: "column", alignItems: "flex-end", position: "absolute", right: beside, top: l.number + l.figure * 0.12, zIndex: 2, pointerEvents: "none", ...badge, ...(who.does === "onething" ? { right: "auto", left: "50%", transform: "translate(-50%, -100%)", top: l.number + l.figure - (order === 0 ? (l.phone ? 30 : 52) : 2), alignItems: "center", maxWidth: "none" } : {}) }}>{l.phone && who.does === "onething" ? null : "BOSS"}{!signs && !bites(f) && hours > 0 && aloneOf(m.who, 1) !== null && f.horn?.now !== true && <span style={under}>alone</span>}{!signs && !s.late && hours > 0 && often > 1 && <span style={under}>{covers > 0 ? `covers${covers > 1 ? ` ${covers} times` : ""}` : `${often} times`}</span>}{nthOf(f, m) !== null && <span>{nthOf(f, m)}</span>}{helps !== null && <span style={{ fontWeight: 400 }}>as {PEOPLE[helps]!.name}</span>}{PEOPLE[m.who]!.odd === "opens" && f.room.findLast((x) => x.top === true) === m && <span style={{ fontWeight: 400 }}>next: day {f.came + OPENS * (Math.floor((f.day - f.came) / OPENS) + 1)}</span>}{m.money !== undefined && !m.full && <span data-money={m.money} style={{ fontWeight: 400, display: "flex", flexDirection: l.phone ? "row" : "column", alignItems: l.phone ? "center" : "flex-end", gap: l.phone ? 3 : 0, textAlign: "right" }}><Money days={m.money} w={l.phone ? 26 : 74} /><span>{turn?.closes.has(m.id) === true ? <>closes tonight:<br />{count(turn.closes.get(m.id)!)} h free again</> : m.money > 1 ? l.phone ? `${m.money} days` : `for ${m.money} days` : "his last day"}</span></span>}{who.does === "onething" && <Things f={f} m={m} l={l} short={l.phone || r.w < 170} />}{who.odd === "returns" && !(s.playing && m.full && s.signing !== true) && ((back) => <span data-names="" style={{ fontWeight: 400, textAlign: "right" }}>{back === undefined ? <>{names(f)} would sign</> : l.phone ? <>{back.names} sign: {count(back.free)} h{back.others > 0 || back.costs > 0 ? <br /> : null}{back.others > 0 ? `+${count(back.others)} come too ` : null}{back.costs > 0 ? <><Glyph name="health" size={l.text.tag} />−{back.costs}</> : null}</> : <>{back.names} sign for him:<br />back with {count(back.free)} h{back.others > 0 ? <><br />and {count(back.others)} who went home</> : null}{back.costs > 0 ? <><br />they cost you <Glyph name="health" size={l.text.tag} />−{back.costs}</> : null}</>}</span>)(turn?.letter.get(m.id))}{m.more > 0 && !(l.phone && who.does === "onething") && <span style={{ fontWeight: 400, whiteSpace: "nowrap" }}>+{m.more} {m.more === 1 ? "week" : "weeks"}</span>}</span>}
      {manyOf(m) > 1 && !ghost && <span className="display" data-many={manyOf(m)} style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", /* Over "press: goes first", which it lay on. */ top: l.number + l.figure * 0.42, fontSize: l.phone ? 21 : t.number, lineHeight: 1, color: "var(--focus)", textShadow: EDGE, zIndex: 3, pointerEvents: "none" }}>×{manyOf(m)}</span>}
      {side === 1 && !signs && (turn?.some.get(m.id) ?? 0) > 0 && <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 3, pointerEvents: "none" }}>{turn!.some.get(m.id)} sign</span>}
      {(side === 1 ? m.top !== true : m.who !== ME && yoursSign(f)) && s.signing === true && f.room.some((x) => x.top === true && x.full && PEOPLE[x.who]!.odd === "returns") && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), position: "absolute", left: "50%", top: l.number + l.figure * 0.5, transform: "translateX(-50%)", zIndex: 6, pointerEvents: "none" }}>{manyOf(m) > 1 ? "sign the letter" : "signs the letter"}</span>}
      {!ghost && ((says) => says !== null && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), position: "absolute", left: "50%", top: l.number + l.figure * 0.3, transform: "translateX(-50%)", zIndex: 6, pointerEvents: "none" }}>{says}</span>)(JOBS[who.does]?.aside?.(f, m, side) ?? null)}
      {side === 0 && !ghost && !s.playing && refused(f)?.id === m.id && <span data-region="no" className="display" style={{ ...tag(l, "var(--game-red)"), position: "absolute", zIndex: 4, pointerEvents: "none", fontSize: l.phone ? 13 : t.tag * 1.35, ...(s.highest === m.id ? { left: 3, top: l.number + l.figure * 0.14 } : { left: "50%", top: l.number * 0.86, transform: "translateX(-50%)" }) }}>NO</span>}
      {side === 0 && s.highest === m.id && <span data-region="highest" style={{ ...tag(l, "var(--focus)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 3, pointerEvents: "none" }}>{l.phone ? "highest" : "the highest"}</span>}
      {side === 0 && s.out?.id === m.id && <span data-out="" style={{ ...tag(l, "var(--game-kerb)"), position: "absolute", left: "50%", top: l.number + l.figure - 1, transform: "translateX(-50%)", zIndex: 8, pointerEvents: "none" }}>{s.out.says}</span>}
      {/* Every number is that of the turn with them here, and nothing had said so (a player at a desk, 2026-12-30). */}
      {ghost && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 2, pointerEvents: "none" }}>if they sat here</span>}
      {side === 0 && !ghost && !s.playing && standsFor(f, m).map((says, i) => <span key={says} style={{ ...tag(l, "var(--game-plum)"), position: "absolute", left: "50%", top: l.number + l.figure - (l.phone ? 13 : 24) * (i + 1), transform: "translateX(-50%)", zIndex: 1, pointerEvents: "none" }}>{says}</span>)}
      {!s.playing && !ghost && <Later f={s.then ?? f} m={m} side={side} l={l} />}
      {held !== null && <Fee l={l} n={feeTo(f, held.to)} pays={affords(f, held.to)} />}
      {side === 0 && (turn?.poached.has(m.id) === true || turn?.goes.has(m.id) === true) && <span style={{ ...tag(l, turn.poached.has(m.id) ? THEIRS : "var(--game-kerb)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 2, pointerEvents: "none" }}>{turn.poached.has(m.id) ? "taken back" : "goes home"}</span>}
    </div>
  );
}
/** Numbers are written one way on this page: 1,437. */
export const count = (n: number): string => n.toLocaleString("en-US");
const DAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;
/** Somebody's week as their calendar has it: seven days, which fill with what is handed to them, and over them the hours that are still free. What the turn will put there lies in it paler. */
function Week({ l, m, left, w }: { readonly l: Lay; readonly m: Man; readonly left: number; readonly w: number }) {
  const { phone } = l, head = phone ? 12 : l.foot * 0.42, days = l.foot - head - (phone ? 3 : 5), in7 = (free: number): number => (7 * (m.week - free)) / Math.max(1, m.week), full = in7(m.free), then = in7(left), t = l.text.foot;
  // Whoever begins again on the day one of these gets full: which one is next.
  const wants = m.top === true && PEOPLE[m.who]!.does === "compounds" ? Math.floor(full + 1e-9) : -1;
  const part = (day: number, to: number): string => `${100 * Math.max(0, Math.min(1, to - day))}%`;
  return (
    <span data-week={m.week - m.free} role="img" aria-label={`${m.free} of ${m.week} hours are free`} style={{ position: "relative", width: w, marginTop: phone ? 2 : 4, flex: "none", display: "flex", flexDirection: "column", border: `${phone ? 1 : 2}px solid ${m.top === true ? "var(--focus)" : "var(--ink)"}`, boxSizing: "border-box", borderRadius: 3, overflow: "hidden", background: "var(--ink)" }}>
      <span style={{ height: head, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, fontSize: t, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", color: "var(--paper)" }}>
        {left < m.free ? `${count(m.free)} › ${count(left)} h` : `${count(m.free)} h`}{(phone && left < m.free) || w < l.cell * (left < m.free ? 0.72 : 0.5) ? "" : " free"}
      </span>
      <span style={{ height: days, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
        {DAYS.map((day, i) => (
          <span key={i} style={{ position: "relative", background: "var(--paper)", ...(i === wants ? { outline: `${phone ? 1 : 2}px solid var(--game-red)`, zIndex: 1 } : {}), color: "var(--ink)", fontSize: t * 0.72, lineHeight: 1.1, textAlign: "center", overflow: "hidden" }}>
            <span style={{ position: "absolute", left: 1, right: 1, top: 0, height: part(i, then), background: "var(--game-week)", opacity: 0.6 }} />
            <span style={{ position: "absolute", left: 1, right: 1, top: 0, height: part(i, full), background: "var(--game-moss)", transition: "height .12s" }} />
            {!phone && <span style={{ position: "relative" }}>{day}</span>}
          </span>
        ))}
      </span>
    </span>
  );
}
/** The cans somebody has saved, one beside the other; as a number for everybody in the row (`count`) once one of them has too many for that. */
function Cans({ n, size, count }: { readonly n: number; readonly size: number; readonly count: boolean }) {
  const all = !count;
  return <span aria-label={`${n} cans`} style={{ display: "inline-flex", alignItems: "center", gap: 0, opacity: n === 0 ? 0.6 : 1 }}>{all && n > 0 ? Array.from({ length: n }, (_, i) => <Glyph key={i} name="can" size={size * 0.95} />) : <><Glyph name="can" size={size * 0.95} />{n}</>}</span>;
}

/** What lies on a side's table. */
const USES = { emails: ["perEmail", "emailsPerCall"], calls: ["perCall", "emailsPerCall", "callsToEmails", "callsToWork"] } as const;
function Tray({ f, side, l }: { readonly f: Fight; readonly side: Side; readonly l: Lay }) {
  const T = f.desk[side], used = (k: "emails" | "calls"): boolean => side === 1 || f.crew.some((m) => (USES[k] as readonly string[]).includes(PEOPLE[m.who]!.does)) || (k === "emails" && f.stands.threes + f.stands.twos > 0);
  const nobody = (k: "emails" | "calls"): string => (used(k) ? "" : "\nNobody in your row uses them.");
  const all = [
    { k: "email", n: T.emails, idle: !used("emails"), tip: { title: `Emails: ${T.emails}`, line: `${side === 0 ? "Yours pile up, because Doug never answers." : "Theirs are gone every evening."}${nobody("emails")}` } },
    { k: "call", n: T.calls, idle: !used("calls"), tip: { title: `Calls: ${T.calls}`, line: `They wait for somebody who takes calls. The first one takes them all.${nobody("calls")}` } },
    { k: "hours", n: T.push, idle: false, plus: true, tip: { title: `${T.push} more`, line: "Whatever this side hands over is so much more, until morning." } },
    { k: "shrug", n: T.shrug, idle: false, tip: { title: `Shrug: ${T.shrug}`, line: `So many hours do not count, until ${side === 0 ? "your next morning" : "their next day"}.` } },
  ];
  // What he shrugs off stands beside his patience (page.tsx `Side`).
  return <div className="col" style={at(((r) => ({ x: l.phone ? 4 : 16, y: r.y, w: l.x0 + 20, h: r.h }))(side === 1 ? l.theirs : l.his), { justifyContent: "center", alignItems: "flex-start", gap: l.phone ? 1 : 5, zIndex: 2 })}>{all.filter((x) => x.n > 0 && !(side === 0 && x.k === "shrug")).map((x) => <Lies key={x.k} {...x} size={l.text.tray} />)}</div>;
}
function Lies(props: { readonly k: string; readonly n: number; readonly idle: boolean; readonly plus?: boolean; readonly tip: TipWords; readonly size: number }) {
  return <span {...useTip(props.tip)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: props.size, lineHeight: 1.1, color: "var(--paper)", opacity: props.idle ? 0.5 : 1 }}><Glyph name={props.k} size={props.size * 1.1} />{props.plus === true ? "+" : ""}{props.n}</span>;
}

/** The three days on The One-Thing Man: what he does on each, as a sign, and how much of it. */
const Things = ({ f, m, l, short = l.phone }: { readonly f: Fight; readonly m: Man; readonly l: Lay; readonly short?: boolean }) => [0, 1, 2].map((i) => ((x) => (
  <span key={i} data-thing={x.word} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontWeight: i === 0 ? 700 : 400, whiteSpace: "nowrap", ...(i === 0 ? { background: "var(--ink)", color: "var(--focus)", borderRadius: 2, padding: "1px 4px" } : {}) }}>
    {!short && <span style={{ fontWeight: 400 }}>{["today", "tomorrow", "in two days"][i]}</span>}{x.word}{x.word === "NO" && !short ? <span style={{ fontWeight: 400 }}>to your highest</span> : <Glyph name={x.sign} size={l.text.tag} />}{x.word === "NO" ? null : x.sign === "work-again" ? `×${x.n}` : count(sizeOf(x, m))}
  </span>
))(thingOn(f, i)));

/** Upstairs: the boss's door with his name on it, and a window for each who is still to come. Of all of them one sees only a shape behind the glass. */
function Building({ s, l, windows }: { readonly s: Scene; readonly l: Lay; readonly windows: number }) {
  const { f } = s, top = f.lift.find((m) => m.top === true) ?? null, rest = f.lift.filter((m) => m.top !== true), [, day] = buildingOf(f).top, b = l.building, { phone } = l, gap = phone ? 4 : 9, sign = phone ? 13 : 24 * (b.h / 260);
  const door = top === null ? 0 : b.h * 0.72, room = { w: b.w - door - gap * (top === null ? 2 : 3), h: b.h - sign - gap * 2 };
  // As many side by side as makes them largest.
  // Who comes down in the morning is no secret: the turn is played ahead, and there they are.
  const end = s.plain?.end ?? s.turn?.end, comes = end === undefined || end.over !== null ? 0 : f.lift.filter((m) => !end.lift.some((x) => x.id === m.id)).length, boss = end !== undefined && end.over === null && top !== null && !end.lift.some((x) => x.id === top.id);
  // While a card plays nobody plays the turn ahead: it says what it said until then, for the whole day.
  const last = useRef({ day: 0, comes: 0 }), told = end === undefined && last.current.day === f.day ? last.current.comes : comes;
  useEffect(() => void (end !== undefined && (last.current = { day: f.day, comes })));
  const size = (c: number): number => ((r) => Math.min(1.35 * ((room.w - gap * (c - 1)) / c), (room.h - gap * (r - 1)) / r - (phone ? 13 : 20)))(Math.ceil(windows / c)), cols = [1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((best, c) => (size(c) > size(best) ? c : best)), rows = Math.max(1, Math.ceil(windows / cols)), cell = (room.h - gap * (rows - 1)) / rows;
  return (
    <div data-region="building" style={at(b, { background: "var(--game-house)", border: `${phone ? 2 : 3}px solid var(--game-kerb)`, boxSizing: "border-box", zIndex: 4 })}>
      <span className="display" style={{ position: "absolute", left: 0, right: 0, top: 0, height: sign, display: "flex", alignItems: "center", padding: `0 ${gap}px`, background: "var(--game-kerb)", color: "var(--paper)", fontSize: phone ? 10 : 16, letterSpacing: phone ? 0.5 : 1 }}>{told > 0 ? "" : "STILL "}UPSTAIRS{told > 0 ? `, ${told} TOMORROW` : ""}</span>
      <div style={{ position: "absolute", left: gap, top: sign + gap, width: room.w - 4, height: room.h, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: `${cell}px`, gap }}>
        {Array.from({ length: windows }, (_, i) => <Glass key={i} m={rest[i] ?? null} s={s} l={l} h={cell} w={(room.w - 4 - gap * (cols - 1)) / cols} word={i === 0 && rest.length > 0 ? "next" : null} />)}
      </div>
      {top !== null && <div style={{ position: "absolute", right: gap, top: sign + gap, width: door, height: room.h }}><Glass m={top} s={s} l={l} h={room.h} word={boss ? "tomorrow" : day > f.day ? `by day ${day}` : "after these"} door /></div>}
    </div>
  );
}
function Glass({ m, s, l, h, w = 200, word, door = false }: { readonly m: Man | null; readonly s: Scene; readonly l: Lay; readonly h: number; /** How wide the window is, for what stands under it. */ readonly w?: number; readonly word: string | null; readonly door?: boolean }) {
  const tip = useTip(m === null ? { title: "Nobody", line: "" } : tipOf(s, m, "up"), m === null ? {} : { page: `e:${m.who}` }), dot = useDot(l.phone ? 1 : 2), { phone } = l, plate = door ? (phone ? 30 : 62 * (l.building.h / 260)) : phone ? 13 : 20, pane = h - plate;
  // Whoever sits at the top is at it from his door, and what it comes to today stands there as it stands over everybody's head.
  const at_it = m !== null && isAtIt(s.f, m), hours = m === null ? 0 : (s.turn?.by.get(m.id) ?? 0), says = !at_it ? [] : s.f.horn?.now === true ? [{ mark: "huh?" }] : doesNow(s.f, m, hours, 1, s.turn?.end ?? s.f), large = phone ? 15 : 32 * (l.building.h / 260);
  return (
    <div {...(m === null ? {} : tip)} {...(m === null ? {} : { "data-upstairs": m.who })} {...(at_it ? { "data-man": m.id } : {})} style={{ position: "relative", height: h, minWidth: 0, boxSizing: "border-box", border: `${phone ? 1 : 3}px solid var(--game-kerb)`, background: door ? "var(--game-door)" : "var(--game-kerb)", overflow: "hidden" }}>
      {m !== null && (
        <span data-figure="" style={{ position: "absolute", left: door ? "10%" : 0, right: door ? "10%" : 0, top: door ? (phone ? 3 : 8) : 0, height: pane - (door ? (phone ? 5 : 14) : 6), overflow: "hidden", background: "linear-gradient(115deg, var(--game-glass) 0 38%, var(--paper) 38% 46%, var(--game-glass) 46% 54%, var(--paper) 54% 57%, var(--game-glass) 57%)" }}>
          <One who={m.who} pose="work" wait={0} grey={1} h={(pane - (door ? 14 : 6)) * 0.94} dot={dot} seed={m.id} still={!door} shape />
        </span>
      )}
      {m !== null && manyOf(m) > 1 && <span className="display" style={{ position: "absolute", right: phone ? 2 : 6, top: phone ? 1 : 4, fontSize: phone ? 13 : 24, lineHeight: 1, color: "var(--focus)", textShadow: EDGE, zIndex: 2, pointerEvents: "none" }}>×{manyOf(m)}</span>}
      {door && m !== null && PEOPLE[m.who]!.does === "onething" && !s.playing && <span style={{ ...tag(l, "var(--focus)", "var(--ink)"), flexDirection: "column", alignItems: "flex-end", position: "absolute", right: phone ? 2 : 6, bottom: plate + (phone ? 2 : 6), zIndex: 2, pointerEvents: "none" }}><Things f={s.f} m={m} l={l} /></span>}
      {at_it && m.step > 1 && <span style={{ ...tag(l, "var(--ink)", "var(--focus)"), position: "absolute", right: "12%", bottom: plate + (phone ? 4 : 10), zIndex: 1, pointerEvents: "none" }}><Glyph name="step" size={l.text.tag} />{m.step}</span>}
      {at_it && says.length > 0 && <span className="display" data-does="" style={{ position: "absolute", left: 0, right: 0, top: door ? (phone ? 4 : 12) : 0, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 4, fontSize: large, lineHeight: 1, whiteSpace: "nowrap", color: hours > 0 ? HURTS : "var(--paper)", textShadow: EDGE, zIndex: 1, pointerEvents: "none" }}><Bits of={says} size={large} /></span>}
      {m !== null && !s.playing && <span style={{ position: "absolute", left: 0, bottom: plate + (phone ? 22 : 90), width: "100%" }}><Later f={s.then ?? s.f} m={m} side={1} l={l} right /></span>}
      {m !== null && !door && (word !== null || m.step > 1) && (
        <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: plate, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 3 : 7, fontSize: Math.min(l.text.tag * (!phone && s.f.lift.length > 4 ? 0.8 : 0.95), word !== null && m.step > 1 ? (w - (phone ? 6 : 12)) / 4 : w / 3), fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", ...(word !== null ? { background: "var(--focus)", color: "var(--ink)" } : { background: "var(--ink)", color: "var(--focus)" }) }}>
          {word}{m.step > 1 && <span style={{ display: "inline-flex", alignItems: "center" }}><Glyph name="step" size={Math.min(l.text.tag, w / 4)} />{m.step}</span>}
        </span>
      )}
      {door && m !== null && (
        <span className="col" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: plate, alignItems: "center", justifyContent: "center", gap: phone ? 0 : 3, textAlign: "center" }}>
          <b className="display" style={{ background: "var(--paper)", color: "var(--ink)", padding: phone ? "0 1px" : "2px 8px", fontSize: phone ? (PEOPLE[m.who]!.name.length > 16 ? 7 : Math.min(9, 105 / PEOPLE[m.who]!.name.length)) : 16, lineHeight: 1.05, letterSpacing: 0, maxWidth: phone ? "100%" : "94%" }}>{PEOPLE[m.who]!.name}</b>
          <span style={{ fontSize: phone ? 8.5 : 14, lineHeight: 1.1, color: "var(--paper)", whiteSpace: "nowrap" }}><b style={{ color: "var(--focus)" }}>Boss</b>{phone ? `, ${word!.replace("comes ", "")}` : `, ${word}`}</span>
        </span>
      )}
    </div>
  );
}

/** The noise of this fight, where it comes from: beside whoever makes it, or over his door. It never lies on what is upstairs, nor on the words over it, nor on what stands at anybody's feet (a player by hand could not read his step, 2026-12-29), and while a turn is played the hours that fly there have the place. */
function Noise({ s, l }: { readonly s: Scene; readonly l: Lay }) {
  const { f } = s, word = noiseOf(f.group), i = f.room.findLastIndex((m) => m.top === true && !m.full), up = i < 0 && f.lift.some((m) => m.top === true);
  // Whoever sleeps makes no noise.
  if (word === null || f.over !== null || (i < 0 && !up) || f.room[i]?.asleep === true) return null;
  const b = l.building, size = up ? (l.phone ? 11 : 20) : l.phone ? 12 : 27, r = up ? null : cellOf(l, 1, i, f.room.length), end = (f.lift.length > 0 ? b.x : l.theirs.w) - 8;
  // Beside whoever makes it, as large as the room to the next one is; upstairs as large as the words over it leave.
  const left = r === null ? 0 : r.x + r.w / 2 + l.figure * (l.phone ? 0.34 : 0.2), room = r === null ? Infinity : (i < f.room.length - 1 ? r.x + r.w * 1.5 - l.figure * 0.36 : end) - left, fits = Math.min(size, room / (word.length * 0.6), up ? (b.w - (l.phone ? 154 : 246)) / (word.length * 0.64) : size);
  return (
    <span aria-hidden="true" data-region="noise" className="display loud" style={{ position: "absolute", ...(r !== null ? { left, top: r.y + l.number + l.figure * (/* On a phone it lay over the board of The One-Thing Man. */ l.phone && PEOPLE[f.room[i]!.who]!.does === "onething" ? 0.02 : 0.3) } : { right: l.theirs.w - b.x - b.w + (l.phone ? 6 : 14), top: b.y + (l.phone ? 1 : 3) }), zIndex: 4, pointerEvents: "none", opacity: s.by === null ? 1 : 0, transition: "opacity .2s", whiteSpace: "nowrap", fontStyle: "italic", fontSize: fits, lineHeight: 1, color: "var(--focus)", WebkitTextStroke: `${l.phone ? 3 : 6}px var(--ink)`, paintOrder: "stroke fill" }}>
      <style>{"@keyframes loud { 0% { transform: rotate(-7deg) translate(0,0) } 25% { transform: rotate(-5deg) translate(2px,-2px) } 50% { transform: rotate(-8deg) translate(-2px,1px) } 75% { transform: rotate(-6deg) translate(1px,2px) } } @media (prefers-reduced-motion: no-preference) { .loud { animation: loud .34s steps(4) infinite } }"}</style>
      {word}
      {/* On the first morning, under it and small, what it is. */}
      {f.day === 1 && r !== null && whatOf(f.group) !== null && <span style={{ display: "block", marginTop: 1, textAlign: "center", fontStyle: "normal", fontSize: Math.max(l.phone ? 10.5 : 15, fits * 0.5), color: "var(--paper)" }}>{whatOf(f.group)}</span>}
    </span>
  );
}

/** A seat nobody has taken yet, of the same wood and steel as those they sit on, in dots of the figures' size: x, y, width, height and colour, from the foot of the figure's box up. */
const SEAT: readonly (readonly [number, number, number, number, string])[] = ((L, wood, light, steel) => [
  [2, 0, 17, 10, L], [3, 1, 15, 8, wood], [3, 1, 15, 2, light], [3, 10, 4, 12, L], [4, 10, 2, 11, steel], [14, 10, 4, 12, L], [15, 10, 2, 11, steel],
  [2, 20, 23, 5, L], [3, 21, 21, 3, wood], [3, 21, 21, 1, light], [3, 25, 4, 13, L], [4, 25, 2, 12, steel], [9, 25, 4, 15, L], [10, 25, 2, 14, steel], [15, 25, 4, 13, L], [16, 25, 2, 12, steel], [21, 25, 4, 15, L], [22, 25, 2, 14, steel],
] as const)("var(--ink)", "#7a4f39", "#99684c", "#3a3f58");
function EmptySeat({ l, r, night }: { readonly l: Lay; readonly r: Rect; readonly night: boolean }) {
  const dot = l.figure / 98, w = 27 * dot, h = 40 * dot, tip = useTip({ title: "A free seat", line: "Whoever signs sits down here, and your own people do. When none is left whoever signs works once and goes home." }, { page: "u:desks" });
  return <span {...tip} data-region="empty-seat" style={{ position: "absolute", left: r.x + (r.w - w) / 2, top: r.y + l.number + l.figure - h, width: w, height: h, zIndex: 2, opacity: night ? 0.45 : 0.9, transition: "opacity .4s" }}><svg viewBox="0 0 27 40" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">{SEAT.map(([x, y, a, b, ink], i) => <rect key={i} x={x} y={y} width={a} height={b} fill={ink} />)}</svg></span>;
}

/** What somebody has for him or for them on a later day: the day and the number, on whoever it comes from (main, 2026-12-30: "no clock whose end one learns only when it has run out"). */
function Later({ f, m, side, l, right = false }: { readonly f: Fight; readonly m: Man; readonly side: Side; readonly l: Lay; readonly right?: boolean }) {
  const all = (f.later ?? []).filter((d) => d.by === m.id && (d.on === true || d.day > f.day)).sort((a, b) => Number(a.on ?? false) - Number(b.on ?? false) || a.day - b.day);
  // What they hand over is so many times as much; and over whoever builds, what everything is worth here on both sides (act4b.ts).
  const times = m.times ?? 1, whole = PEOPLE[m.who]!.does === "builds" ? larger(f) : 1;
  // How much comes off each thing that is handed to their side, and what it was yesterday.
  const off = !m.asleep ? (JOBS[PEOPLE[m.who]!.does]?.less?.(m, numberOf(m.who, side)) ?? 0) : 0;
  if (all.length === 0 && times === 1 && whole === 1 && m.talks === undefined && off === 0) return null;
  const grown = (x: number, says: string) => <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), padding: l.phone ? "0 3px" : "2px 6px", fontWeight: 700 }}>{factor(x)}{says}</span>;
  return (
    <span data-region="later" style={{ position: "absolute", /* The boss is loud to his right, and lay over what stood on the left of whoever stands there (a player by hand, 2026-12-30). */ [right || (side === 1 && m.top !== true) ? "right" : "left"]: l.phone ? 0 : 4, ...(right ? { bottom: 0 } : { top: l.number + l.figure * 0.36 }), zIndex: 3, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: l.phone ? 1 : 3, pointerEvents: "none" }}>
      {whole > 1 && grown(whole, " all")}
      {times > 1 && grown(times, "")}
      {off > 0 && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), border: "1px solid var(--ink)", padding: l.phone ? "0 3px" : "2px 6px", fontWeight: 700 }}>{(m.grown ?? 0) > 0 && <s style={{ fontWeight: 400, opacity: 0.7, marginRight: 4 }}>{off / 2}</s>}−{off} each</span>}
      {m.talks !== undefined && <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), padding: l.phone ? "0 3px" : "2px 6px" }}>bridge</span>}
      {all.map((d) => <span key={`${d.day} ${d.on} ${d.side}`} style={{ ...tag(l, "var(--paper)", "var(--ink)"), border: "1px solid var(--ink)", padding: l.phone ? "0 3px" : "2px 6px" }}>{d.on === true ? (l.phone ? "daily" : "every day") : d.day === f.day + 1 ? (l.phone ? "tmrw" : "tomorrow") : `day ${d.day}`}<b style={{ color: d.side === 1 ? THEIRS : "var(--game-moss)", marginLeft: 3 }}>{d.side === 1 ? "−" : "+"}{count(d.n)}{side === 0 && d.side === 0 ? " h" : ""}</b></span>)}
    </span>
  );
}

/** Who outdoes whom: a line over their heads from the one to the other, its point at whoever works along. */
function Lines({ f, l, side: of }: { readonly f: Fight; readonly l: Lay; readonly side: Side }) {
  const row = of === 0 ? f.crew : f.room, y0 = (of === 0 ? l.his : l.theirs).y, n = laidFor(f, of), w = l.phone ? 2.5 : 5, ink = "color-mix(in srgb, var(--game-plum) 70%, var(--paper))", over = (i: number): number => y0 + l.number + l.figure * (row[i]!.who === ME && !f.sits ? 0.02 : of === 1 ? 0.06 : 0.2);
  return (
    // Behind everybody: it had run through the hours over their heads and through "goes home" (a player on Hard, 2026-12-30).
    <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}>
      {row.flatMap((m, i) => m.rivals.map((id) => {
        const j = row.findIndex((q) => q.id === id), side = j > i ? 1 : -1;
        if (j < 0) return null;
        const [a, b] = [i, j].map((x) => ((r) => r.x + r.w / 2)(cellOf(l, of, x, n))) as [number, number], [y, z] = [over(i), over(j)], up = Math.min(y, z) - (l.phone ? 7 : 20) - 3 * Math.abs(j - i), head = w * 2;
        const [from, to] = [a + side * w * 2, b - side * w * 2];
        return <g key={`${m.id} ${id}`}><path d={`M${from} ${y}C${from} ${up} ${to} ${up} ${to} ${z - head}`} fill="none" stroke={ink} strokeWidth={w} /><path d={`M${to} ${z + 2}l${-head} ${-head * 1.6}h${head * 2}z`} fill={ink} /></g>;
      }))}
    </svg>
  );
}

export function Board(props: { readonly s: Scene; readonly l: Lay; readonly windows: number; readonly looks: Looks; readonly pose: string; readonly act: string; readonly pointed: number | null; readonly onPoint: (id: number | null) => void; readonly takes: Takes }) {
  const { s, l, pointed, onPoint, takes } = props, { f } = s, dot = useDot(l.phone ? 1 : 2);
  const band = (r: Rect, day: string): CSSProperties => at(r, { background: s.night ? "color-mix(in srgb, var(--ink) 70%, transparent)" : day, borderBottom: "3px solid var(--game-kerb)", boxSizing: "border-box", transition: "background .5s" });
  // A painted room has two floors of its own, and is left to be seen.
  const tint = roomIsPainted(f.group) ? { theirs: 10, his: 15 } : { theirs: 34, his: 58 }, desks = Math.max(s.places ?? 0, laidFor(f, 0));
  const me = <Me looks={props.looks} h={l.figure * (l.phone && !f.sits ? 0.96 : 1)} dot={dot} sits={f.sits} pose={props.pose} act={props.act} sign={!l.phone} />;
  // Both rows in one list, so that whoever signs is the same somebody who walks over.
  const all = [...f.room.map((m, i) => ({ m, i, side: 1 as const, of: f.room.length })), ...f.crew.map((m, i) => ({ m, i, side: 0 as const, of: desks }))].sort((a, b) => a.m.id - b.m.id);
  return (
    <div data-region="board">
      <style>{LIFTS}</style>
      <div style={band(l.theirs, `color-mix(in srgb, var(--ink) ${tint.theirs}%, transparent)`)} />
      <div style={band(l.his, `color-mix(in srgb, color-mix(in srgb, var(--game-week) 42%, var(--game-kerb)) ${tint.his}%, transparent)`)} />
      {s.late && !s.night && !s.playing && <span className="display" style={{ ...tag(l, "var(--game-dusk)"), position: "absolute", left: l.phone ? 2 : 8, top: l.phone ? l.his.y + l.his.h - 15 : l.his.y + 8, zIndex: 5, fontSize: l.phone ? 9 : 13 }}>all night</span>}
      <Tray f={s.then ?? f} side={1} l={l} />
      <Tray f={s.then ?? f} side={0} l={l} />
      {/* Once the Twelve Founders are won all twelve stand along the whole room, and there is no upstairs any more (a player on Hard, 2026-12-30). */}
      {f.lift.length > 0 && !(s.goes && f.crew.some((m) => m.who === "twelve")) && <Building s={s} l={l} windows={props.windows} />}
      <Noise s={s} l={l} />
      <Lines f={s.then ?? f} l={l} side={0} />
      <Lines f={s.then ?? f} l={l} side={1} />
      {((sit) => Array.from({ length: Math.max(0, desks - sit) }, (_, i) => <EmptySeat key={i} l={l} r={cellOf(l, 0, sit + i, desks)} night={s.night} />))(f.crew.filter((m) => m.going !== true).length)}
      {([0, 1] as const).map((side) => <Seats key={side} l={l} side={side} n={side === 0 ? f.crew.length : f.room.length} of={side === 0 ? desks : f.room.length} held={s.held?.side === side && (s.then !== null || affords(f)) ? s.held : null} />)}
      {all.map(({ m, i, side, of }) => <Somebody key={m.id} s={s} l={l} m={m} side={side} i={i} of={of} me={me} pointed={pointed === m.id && !s.playing} onPoint={onPoint} takes={!s.playing && pullsAt(f, side) ? takes(m.id, side) : undefined} />)}
      {s.ghost !== null && (f.crew.length < desks || cellOf(l, 0, desks, desks).x >= cellOf(l, 0, desks - 1, desks).x + cellOf(l, 0, 0, desks).w * 0.9) && <Somebody key="ghost" s={s} l={l} m={{ ...s.ghost, cans: 0 }} side={0} i={f.crew.length} of={desks} me={null} pointed={false} onPoint={() => {}} ghost />}
    </div>
  );
}
