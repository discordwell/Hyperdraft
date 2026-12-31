// What is said of somebody in a fight: the note one reads as one points at them, the number over their head and the words on them. The page draws it (board.tsx), and whoever plays by a
// command line reads it (packages/players/src/work), so that both are told the same.

import { RARITIES } from "../content/words.ts";
import { FOLLOW, sizeOf, thingOn } from "./act4.ts";
import { allowed, bridged, larger } from "./act4b.ts";
import { JOBS } from "./jobs.ts";
import { higherIn, inWords } from "./joins.ts";
import { TAKERS, picksUp } from "./lying.ts";
export { writes } from "./lying.ts";
import { BOSS_STAYS, canSeat, pullsAt } from "./moving.ts";
import { BOSS_SAYS, type Does, ME, PEOPLE, type Rung, amid, grown, inSentence, numberOf, readWho } from "./people.ts";
import { type Turn, withThem } from "./read.ts";
import { DESKS, DUE, TOP, type Due, type Fight, LATE, type Man, OPENS, type Side, afterDoug, besides, bites, buildingOf, canGoHome, climbs, comeWith, fee, freeSeats, inTrial, isAfar, isAtIt, isLate, jobIn, lastJobs, lastOut, lastWords, manyOf, mostOfOne, names, refused, repeats, rests, wentHome, worksFirst, yoursSign } from "./rules.ts";
import { PASSES } from "./act3.ts";
import { type Bit, aloneOf, hours as hoursOf, jobOf } from "./says.ts";
import { inYourRow } from "./yours.ts";

const RUNGS: Readonly<Record<Rung, string>> = { white: RARITIES["common"]!, executive: RARITIES["uncommon"]!, owner: RARITIES["rare"]! };
/** Numbers are written one way on this page: 1,437. */
export const count = (n: number): string => n.toLocaleString("en-US");
/** Of several bosses of one kind, which one this is: "shift 2". They look alike, and have to be told from each other. */
export const nthOf = (f: Fight, m: Man): string | null => ((each) => (each === undefined || m.top !== true ? null : `${each} ${(m.who === "carwash" ? 13 : 1) + [...f.room].filter((x) => x.top === true).findIndex((x) => x.id === m.id)}`))(BOSS_SAYS[m.who]?.each);
/** The jobs that are worth more by what lies on the table, or by who sits there. */
const COUNTS: ReadonlySet<Does> = new Set<Does>(["perEmail", "perCall", "perShrug", "perHead", "emailsPerCall"]);
/** What somebody up there makes, and nobody up there uses today: a Networker had made six calls a day, and a player never found out where they went (2026-12-30). His own lie there for his cards. */
export const fornobody = (f: Fight, side: Side, does: Does): boolean => side === 1 && (does === "calls" || does === "emails") && ![...f.room, ...f.lift.filter((q) => isAtIt(f, q))].some((q) => TAKERS[does].includes(PEOPLE[q.who]!.does));
/** Whoever has those right before them work again: of somebody they leave out they go on to the next (rules.ts `once`). */
const ONE_BY_ONE: ReadonlySet<Does> = new Set<Does>(["again", "again2"]);
/** Whom one of those passes over in this row, by name, and nothing where there is nobody like that. */
export function passesNow(f: Pick<Fight, "left" | "rules">, row: readonly Man[], side: Side, own?: Man): string {
  const some = [...new Set(row.filter((q) => q !== own && repeats(f, side, row, q)).map((q) => PEOPLE[q.who]!.name))];
  return some.length === 0 ? "" : ` Leaves out the ${some.join(" and the ").replaceAll("the The", "The")}, who ${some.length > 1 ? "have" : "has"} others work again too${own !== undefined && ONE_BY_ONE.has(PEOPLE[own.who]!.does) ? ", and goes on to whoever is before them" : ""}.`;
}
/** A note: its name and its lines, as the shell has them (ui/Tip.tsx `TipWords`). */
export type Note = { readonly title: string; readonly line: string };
/** What a note about somebody goes by: the fight, and the turn as it would go; `late`: that turn is a night. */
export type Told = { readonly f: Fight; readonly turn: Turn | null; readonly late: boolean };
export function tipOf(s: Told, m: Man, side: Side | "up"): Note {
  const { f, turn } = s;
  if (m.who === ME && rests(f)) return { title: PEOPLE[ME]!.name, line: f.sits ? "He sits, and does nothing. It costs him nothing either.\nPress him and he gets up again." : "This is the last of his patience, and he keeps it: he does nothing himself." };
  const who = PEOPLE[m.who]!, lines = [...(m.who === ME ? [] : [`${RUNGS[who.rung]}.`]), jobOf(m.who, m.step, side === 0 ? 0 : 1, f.rules["comfy"] ?? 0, higherIn(f)).replace(PASSES, passesNow(f, side === 0 ? f.crew : f.room, side === 0 ? 0 : 1, m))], works = turn?.works.get(m.id), hours = turn?.by.get(m.id) ?? 0;
  // Whom Retired at Forty helps out for this evening: also of somebody who signs only as the turn ends, as his badge has it.
  const last = lastOut(turn?.end ?? f, side === 0 ? 0 : 1);
  if (m.talks !== undefined && side !== "up") lines.push(`Talks about the bridge too, besides this: ${hoursOf(bridged(side === 0 ? f.crew : f.room, numberOf("bridge", side), m.step))} more each time.`);
  if (who.does === "next" && side !== "up") {
    const job = jobIn(side === 1 ? f.room : f.crew, m, last);
    lines.push(job === null ? "Nobody is there, so nothing comes of it." : `Now: ${jobOf(job, m.step, side, 1, higherIn(f))}`);
  } else if (who.does === "stepsin" && last !== null) lines.push(`This evening, for ${amid(last)}: ${jobOf(jobIn(side === 0 ? f.crew : [...f.room.filter((q) => q !== m), m], m, last) ?? m.who, m.step, side === 0 ? 0 : 1, 1, higherIn(f))}`);
  lines.push(...(JOBS[who.does]?.notes?.(f, m, side === 0 ? 0 : 1) ?? []));
  if (side === 1 && fornobody(f, 1, who.does)) lines.push(`Nobody up there ${who.does === "calls" ? "picks up" : "reads them"} today, so nothing comes of them.`);
  const own = side === 0 ? 0 : besides(f, m), alone = side !== 0 && m.top === true && !bites(f) ? aloneOf(m.who, m.step) : null;
  if (own > 0) lines.push(`Hands you ${hoursOf(own)} besides.`);
  if (alone !== null) lines.push(alone);
  if (side !== 0 && climbs(f, m)) lines.push("Goes up a step every morning.");
  if (side === 1 && isLate(f) && aloneOf(m.who, 1) !== null) lines.push("It is late: hands you an hour a step besides.");
  // "Then he is back in the morning" and "fill that week and you have won" stood under one another (a player at a desk, 2026-12-30).
  const letter = PEOPLE[m.who]!.odd === "returns" ? "When nobody signs any more, you have won." : null, fill = letter ?? (m.more > 0 ? `Has ${m.more + 1} weeks, one after the other: fill them all and you have won.` : "Fill that week and you have won.");
  if (side !== 0 && letter !== null) lines.push(whoSigns(f));
  if (side === "up" && isAfar(f, m)) lines.push("Does it from up there already.");
  else if (side === "up" && isAtIt(f, m)) lines.push(m.top !== true ? "Works from up there already." : `Works from up there already, ${worksFirst(f, m) ? "before" : "after"} everybody in the room.`);
  if (side === "up" && m.top === true) lines.push(buildingOf(f).top[1] > f.day ? `The boss. Comes down on day ${buildingOf(f).top[1]}, or sooner if nobody else is left. ${fill}` : `The boss. Comes down once nobody else is left up here. ${fill}`);
  else if (m.top === true && PEOPLE[m.who]!.odd === "opens") lines.push("The boss here. All of them full, and you have won.");
  else if (m.top === true) lines.push(m.more > 0 ? `The boss here. ${m.more} more ${m.more === 1 ? "week" : "weeks"} after this one, and you have won.` : `The boss here. ${letter ?? "Fill this week and you have won."}`);
  if (m.top === true && m.more > 0) lines.push("The buttons count all of them together.");
  // Somebody on step 5 stood in the room and nothing had said so (a player by hand, 2026-12-30).
  if (m.top === true && m.more > 0 && who.odd !== "fails") lines.push(withNext(f, m));
  if (side === 1 && m.money !== undefined) lines.push(m.money > 1 ? `He has money for ${m.money} days, today counted.` : "This is the last day of his money: he closes tonight.");
  // Who begins is known by the rule and not by the count: with Block Party out Bryce worked sixteen times, because others signed, and his note said "the first to work today, and so twice" (a player on Hard, 2026-12-30).
  const opens = side === 0 && !s.late && (f.rules["opens"] ?? 0) > 0 && f.works === 0 && turn?.works.keys().next().value === m.id;
  // Of a day's end: whatever is more than their own turn comes of what lies out. How much of a night does nobody can tell from the count.
  const cards = side === 0 && !s.late ? Math.max(0, (works?.get(0) ?? 0) - 1 - (opens ? f.rules["opens"]! : 0)) : 0, times = (n: number): string => (n === 1 ? "once" : `${n} times`);
  if (opens && works?.size === 1 && cards === 0) lines.push("The first to work today, and so twice.");
  else if (works !== undefined && (cards > 0 || [...works.keys()].some((id) => id > 0))) {
    const name = (id: number): string => ((q) => amid(q?.who ?? "intern"))([...f.crew, ...f.room, ...f.lift].find((x) => x.id === id));
    // "5 times because of the Chief of Staff, once because of the Chief of Staff": there were two of them (a player on Hard, 2026-12-30).
    const twins = new Map<number, number>([...works].map(([id, n]) => [id, n])), first_ = new Map<string, number>();
    for (const [id, n] of works) if (id > 0 && id !== m.id) ((had) => (had === undefined ? first_.set(name(id), id) : (twins.set(had, twins.get(had)! + n), twins.delete(id))))(first_.get(name(id)));
    const all = [...twins].flatMap(([id, n]) => (id === 0 ? [opens ? "twice as the first today" : "once by themselves", ...(cards > 0 ? [`${times(cards)} because of what you have out`] : [])] : [`${times(n)} ${id === m.id ? "more in the corner office" : `because of ${name(id)}`}`]));
    const sum = [...works.values()].reduce((n, k) => n + k, 0);
    lines.push(sum === 1 ? `Works ${all.join(", ")}.` : `Works ${sum} times: ${all.join(", ")}.`);
  }
  if (side === 1 && m.top !== true && !m.full && m.met !== true && turn !== null) lines.push(inYourRow(f, m));
  if (side === 1 && turn?.signs.has(m.id) === true && turn.goes.has(m.id)) lines.push(inTrial(f) ? "Signs this turn, but no seat is free: works once for you and goes home. Send one of yours home first, and this one stays." : `Signs this turn, but all ${DESKS} desks in your row are taken and no Intern is left to give one up: goes home.`);
  if (side === "up") {
    const x = withThem(f, m.id), more = x === null || turn === null ? 0 : turn.end.patience - x.patience;
    lines.push(`${m.top === true && m.more > 0 ? "Each week has" : "A week of"} ${count(m.week)} hours.${f.lift.find((x) => x.top !== true) === m ? " Comes down next." : ""}`);
    if (turn?.end.over === null && x?.over === "lost") lines.push("If this one were down here today, you would give in.");
    else if (more > 0) lines.push(`If this one were down here today, they would cost you ${more} patience more.`);
  }
  if (side === 0) {
    const over = f.crew.filter((q) => q.rivals.includes(m.id)).map((q) => amid(q.who)), by = m.rivals.map((id) => amid(f.crew.find((q) => q.id === id)?.who ?? ME));
    if (over.length > 0) lines.push(outdoesSays(f, m, over));
    // A player by hand, 30 December 2026: with the whole row at it the second of two Side Hustlers outdid Doug, and nothing said why.
    if (over.length > 0 && f.crew[f.crew.indexOf(m) - 1]?.who === m.who) lines.push("Two with the same job never outdo each other, so this one outdoes whoever sits before them both.");
    if (by.length > 0) lines.push(`Is outdone by ${by.join(" and ")}.`);
    if (refusedNow(f, turn)?.id === m.id) lines.push(`Hands over the most today, and The One-Thing Man says no: ${hoursOf(refusedNow(f, turn)!.n)} of this one's don't count. If somebody else hands over more, the NO goes to them, and these count.`);
    const takes = turn?.poached.has(m.id) === true ? [...f.room, ...f.lift].find((q) => PEOPLE[q.who]!.does === "poach") : undefined;
    if (takes !== undefined) lines.push(`${inSentence(takes.who)} takes this one back today: whoever is on the highest step in your row, and of those the last.`);
    if (turn?.goes.has(m.id) === true) lines.push("Goes home this turn: every seat is taken, and somebody who signs needs this one.");
    ((k) => k !== null && lines.push(k.line))(keptBy(f, turn, m));
    if (hours > 0 && COUNTS.has(who.does)) lines.push("The number is for this one's turn: it counts what the others do before.");
    if (wentHome(m)) lines.push("Has done enough for today, and takes nothing more. The next week begins in the morning.");
    else if (m.asleep && who.does !== "double") lines.push(m.cans > 0 ? "Sleeps today." : "Sleeps today: no can was left after the night.");
    if (who.does === "cans" && bites(f)) lines.push("Cans handed out during Overtime don't make it longer: its rounds are counted when you press the button.");
    if (who.does === "lift" && !f.crew.some((q) => q !== m && q.step < TOP && !(q.who === ME && rests(f)) && !repeats(f, 0, f.crew, q))) lines.push("Nobody is left who could go up, so nothing comes of it.");
    if (who.does === "interns" && freeSeats(f) < m.step) lines.push(freeSeats(f) < 1 ? "No seat is free, so nobody comes." : `Only ${freeSeats(f) === 1 ? "one seat is" : `${freeSeats(f)} seats are`} free.`);
    if (m.who === ME) lines.push("Press him and he sits down, and works no more.");
    else lines.push(m.cans === 0 ? "No can, so no more rounds in Overtime." : `${m.cans === 1 ? "One can: one more round" : `${m.cans} cans: ${m.cans} more rounds`} in Overtime.`);
  }
  lines.push(...byHand(f, m, side));
  const several = manyOf(m) > 1 ? ` ×${manyOf(m)}` : "";
  if (several !== "") lines.splice(1, 0, side === 0 ? `${manyOf(m)} of them, on one seat.` : `${manyOf(m)} of them stand here. Each has a week of ${count(m.week)} hours, and what is too much for one goes on to the next.`);
  return { title: m.who === ME || m.step === 1 ? `${who.name}${several}` : `${who.name}${several}, step ${m.step}`, line: lines.join("\n") };
}
/** Who would put a name under the letter as things are, and that of a crowd each one does: it was found out in the fight, with thirty Assistants on one seat (two players on Hard, 2026-12-30). */
function whoSigns(f: Fight): string {
  const all = new Map<string, number>(), row = [...f.room, ...f.lift, ...(yoursSign(f) ? f.crew.filter((q) => q.who !== ME) : [])].filter((q) => q.top !== true);
  for (const q of row) all.set(q.who, (all.get(q.who) ?? 0) + manyOf(q));
  const some = [...all].sort((a, b) => b[1] - a[1]), crowd = row.some((q) => manyOf(q) > 1), n = names(f);
  return n === 0 ? "As things are nobody would sign." : `As things are ${n === 1 ? "one" : count(n)} would sign${crowd ? `: ${some.slice(0, 3).map(([who, k]) => `${PEOPLE[who]!.name}${k > 1 ? ` ×${k}` : ""}`).join(", ")}${some.length > 3 ? `, and ${count(some.slice(3).reduce((s_, x) => s_ + x[1], 0))} others` : ""}. Everybody in a crowd is a name` : ""}.`;
}
/** Who comes in with the next week of whoever sits at the top, by name where that is known: it is seen before it happens. */
function withNext(f: Fight, m: Man): string {
  const some = comeWith(f, m)?.map((who) => ((id, step) => `${amid(id)}${step > 1 ? ` on step ${step}` : ""}`)(...readWho(who))), names_ = some === undefined ? "" : some.join(", ").replace(/, ([^,]*)$/, " and $1");
  if (some === undefined) return "With each new week he goes up a step, and two new people come in with him, on his step, if there is room.";
  if (JOBS[PEOPLE[m.who]!.does]?.daily === true) return `The evening this week is full ${names_} come${some.length === 1 ? "s" : ""} in for the next one and start${some.length === 1 ? "s" : ""} at once. It has ${count(2 * m.week)} hours.`;
  return `With his next week he goes up a step, and ${names_} come${some.length === 1 ? "s" : ""} in the same moment.`;
}
/** That somebody works whenever another one does, and where it ends, said only of whom it can happen to: "works each time they do, but for what this one set off. Whoever is pulled along pulls nobody else along" two of three
 *  players could not use, and read the numbers instead (on Hard, 2026-12-30). */
function outdoesSays(f: Fight, m: Man, over: readonly string[]): string {
  const does = PEOPLE[jobIn(f.crew, m, lastOut(f, 0)) ?? m.who]!.does, them = f.crew.filter((q) => q.rivals.includes(m.id));
  const others = f.crew.filter((p) => them.some((q) => p.rivals.includes(q.id))).map((p) => amid(p.who));
  const not = [...(others.length > 0 ? [`when they are only joining in with ${others.join(" or ")}`] : []), ...(sets(does) || does === "crunch" ? ["when this one made them work"] : [])];
  return `Outdoes ${over.join(" and ")}: joins in and works too whenever they work${not.length === 0 ? "" : `, but not ${not.join(", or ")}`}.`;
}
/** What it is to send somebody home as things are, and with Exit Interview out what they do before it. */
function goingSays(f: Fight, m: Man): string {
  const last = lastJobs(f, m);
  if (last > 0) return `Drag them onto your cards, and they work ${last === 1 ? "once" : `${last} times`} and go home.${(f.stands.farewell ?? 0) > 0 ? ` After this evening it is ${last + f.stands.farewell!}.` : ""}`;
  return `Drag them onto your cards, and they go home. ${lastWords(f) ? `They came today, so they do nothing first; after this evening they work ${f.stands.farewell} times.` : "It costs nothing, and a seat is free."}`;
}
/** What can be done with somebody by hand, as their note says it. */
export function byHand(f: Fight, m: Man, side: Side | "up"): readonly string[] {
  const lines: string[] = [];
  if (side !== "up" && canSeat(f, side, m)) lines.push(m.who === ME ? `Drag him, and he works from another place in the row: ${fee(f)} energy.` : `Open to relocation: drag them to another place in ${side === 0 ? "your row" : "the room"}, ${fee(f)} energy.`);
  else if (side === 1 && m.top === true && pullsAt(f, 1)) lines.push(BOSS_STAYS);
  if (side === 0 && canGoHome(f, m)) lines.push(goingSays(f, m));
  return lines;
}
/** What is done to somebody of his by whoever is up there, this evening or all night: on a tag, and as their note says it. Null where nobody does anything. */
export function keptBy(f: Fight, turn: Turn | null, m: Man): { readonly tag: string; readonly line: string } | null {
  const who = (id: number | undefined): Man | undefined => (id === undefined ? undefined : f.room.find((q) => q.id === id)), by = who(turn?.kept.get(m.id)), host = who(turn?.guest.get(m.id));
  if (by !== undefined) return PEOPLE[by.who]!.does === "assists" ? { tag: "followed around", line: `The ${manyOf(by)} Assistants follow this one around, and nothing gets done this evening. With fewer than ${FOLLOW} of them up there, or with somebody else highest in your row, this one works.` } : { tag: "hears about the bridge", line: "Has to hear all about the bridge this evening, and does nothing else. Only once: tomorrow it is somebody else, if he is still up there." };
  const late = turn?.late.get(m.id) ?? 0;
  if (late > 0 && host === undefined) return { tag: `${count(late)} h tomorrow`, line: `The Press Secretary takes ${count(mostOfOne(f))} hours a day from any one person. ${count(late)} more arrive tomorrow evening, whoever goes first then.` };
  return host === undefined ? null : { tag: "guest tonight", line: `Hands over the most today, and is ${amid(host.who).replace(/^the /, "the ")}'s guest until morning: sleeps tomorrow.` };
}
/** Whom The One-Thing Man says no to: whom the turn as it stands would make it, and without one whoever it is so far. */
export const refusedNow = (f: Fight, turn: Turn | null): Turn["no"] => (turn !== null ? turn.no : ((id) => (id === null ? null : { id, n: f.heaps![id]! }))(refused(f)));
/** What a card on the table makes of the place somebody sits on. */
export const standsFor = (f: Fight, m: Man): readonly string[] => [...((f.stands.corner ?? 0) > 0 && f.crew.at(-1) === m ? ["corner office"] : []), ...((f.stands.micro ?? 0) > 0 && afterDoug(f) === m ? ["micromanaged"] : [])];
/** What somebody will do as the turn ends, in one sign and one number: the patience they cost him, the hours his own hand over, or what else comes of them. */
export function doesNow(f: Fight, m: Man, hours: number, side: Side, /** The fight as the turn leaves it. */ end: Fight = f, /** What they write for all the phones they pick up (lying.ts `writes`). */ written = 0): readonly Bit[] {
  if (written > 0) return [{ sign: "email" }, { n: `+${count(written)}` }];
  // A boss who helps the others is seen to do both.
  if (hours > 0) return side === 1 ? [...(besides(f, m) > 0 ? jobNow(f, m, side, end).slice(0, 1) : []), { sign: "health" }, { n: `−${hours}` }] : [{ n: `+${count(hours)} h` }];
  return jobNow(f, m, side, end);
}
/** Whom Retired at Forty helps out for, or null: nobody has left yet, or it is somebody else. */
export const standsIn = (f: Fight, m: Man, side: Side): string | null => (PEOPLE[m.who]!.does === "stepsin" && lastOut(f, side) !== null ? jobIn([m], m, lastOut(f, side)) : null);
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

const SETS: ReadonlySet<Does> = new Set<Does>(["again", "again2", "callsToWork"]);
export const sets = (does: Does): boolean => SETS.has(does) || JOBS[does]?.sets === true;

/** How often somebody works in this turn, and how often of that a Dean has them cover for whoever has signed: that is said on them, for his name alone did not say it (a player by hand, 2026-12-30). */
export const oftenOf = (f: Fight, turn: Turn | null, m: Man): { readonly often: number; readonly covers: number } => ({
  often: [...(turn?.works.get(m.id)?.values() ?? [])].reduce((a, b) => a + b, 0),
  covers: [...(turn?.works.get(m.id) ?? [])].reduce((n, [id, k]) => n + (id > 0 && PEOPLE[[...f.room, ...f.lift, ...f.crew].find((x) => x.id === id)?.who ?? ME]!.does === "cover" ? k : 0), 0),
});
/** What stands over whoever gets a full week in this turn. */
export function signsAs(turn: Turn, m: Man, phone: boolean): string {
  const { odd } = PEOPLE[m.who]!;
  if (turn.fails.has(m.id) && !turn.signs.has(m.id)) return odd === "fails" ? "starts again" : phone ? "one week more" : `one week more, and ${((n) => (n === 1 ? "a new one" : `${inWords(n)} new ones`))(comeWith(turn.end, m)?.length ?? 2)}`;
  return m.top === true && turn.end.over !== "won" ? (odd === "returns" ? "let go" : "full") : manyOf(m) > 1 ? `all ${manyOf(m)} sign` : turn.goes.has(m.id) ? "signs, goes home" : "signs";
}
/** On whoever is let go and comes back, line by line: how many would sign for him, or how many do and what he is back with. */
export const letterSays = (f: Fight, turn: Turn | null, m: Man, phone: boolean): readonly string[] => ((back) => (back === undefined ? [`${names(f)} would sign`] : phone ? [`${back.names} sign: ${count(back.free)} h`, ...(back.costs > 0 ? [`−${back.costs} patience`] : back.others > 0 ? [`+${count(back.others)} come too`] : [])] : [`${back.names} sign for him:`, `back with ${count(back.free)} h`, ...(back.others > 0 ? [`and ${count(back.others)} who went home`] : []), ...(back.costs > 0 ? [`they take ${back.costs} patience`] : [])]))(turn?.letter.get(m.id));
/** On whoever has money for so many days, line by line. */
export const moneySays = (turn: Turn | null, m: Man, phone: boolean): readonly string[] => (turn?.closes.has(m.id) === true ? ["closes tonight:", `${count(turn.closes.get(m.id)!)} h free again`] : [m.money! > 1 ? (phone ? `${m.money} days` : `for ${m.money} days`) : "his last day"]);
/** On the last of several bosses of one kind: the day on which another one comes. */
export const nextOne = (f: Fight, m: Man): string | null => (PEOPLE[m.who]!.odd === "opens" && f.room.findLast((x) => x.top === true) === m ? `next: day ${f.came + OPENS * (Math.floor((f.day - f.came) / OPENS) + 1)}` : null);
/** The three days on The One-Thing Man: when, what he does then, its sign, and how much of it. */
export const thingsOf = (f: Fight, m: Man) => [0, 1, 2].map((i) => ((x) => ({ when: ["today", "tomorrow", "in two days"][i]!, word: x.word, sign: x.sign, much: x.word === "NO" ? "to your best one" : count(sizeOf(x, m)) }))(thingOn(f, i)));

/** Who comes down in the morning, as the turn leaves the building: how many, and whether the boss is one of them. */
export const comesDown = (f: Fight, end: Fight | undefined): { readonly comes: number; readonly boss: boolean } => ((went) => ({ comes: went.length, boss: went.some((m) => m.top === true) }))(end === undefined || end.over !== null ? [] : f.lift.filter((m) => !end.lift.some((x) => x.id === m.id)));
/** What stands on the boss's door: when he comes down. */
export const doorSays = (f: Fight, tomorrow: boolean): string => ((day) => (tomorrow ? "tomorrow" : day > f.day ? `by day ${day}` : "after these"))(buildingOf(f).top[1]);
/** Over the windows of those who are still upstairs. */
export const upstairsSays = (tomorrow: number): string => `${tomorrow > 0 ? "" : "STILL "}UPSTAIRS${tomorrow > 0 ? `, ${tomorrow} TOMORROW` : ""}`;

/** What stands on somebody of another day, or of what has grown: what is due and when, how many times as much they hand over, what everything is worth here by whoever builds, and what comes off each thing handed to their side. */
export function laterOf(f: Fight, m: Man, side: Side): { readonly due: readonly Due[]; readonly times: number; readonly whole: number; readonly off: number; /** By a Rule Keeper up there: how often each of his may work today for nothing. */ readonly limit: number | null } {
  return {
    // What whoever has gone home, or a card, has still to come stands on Doug.
    due: (f.later ?? []).filter((d) => (d.by === m.id || (d.by === 0 && m.who === ME)) && (d.on === true || d.day > f.day)).sort((a, b) => Number(a.on ?? false) - Number(b.on ?? false) || a.day - b.day),
    times: m.times ?? 1, whole: PEOPLE[m.who]!.does === "builds" ? larger(f) : 1, off: !m.asleep ? (JOBS[PEOPLE[m.who]!.does]?.less?.(m, numberOf(m.who, side), side) ?? 0) : 0,
    limit: side === 1 && !m.asleep && !m.full && PEOPLE[m.who]!.does === "rulesheet" ? allowed(m) : null,
  };
}
/** On a Rule Keeper: what each of his may do today for nothing. */
export const limitSays = (n: number): string => (n === 1 ? "yours: once a day" : `yours: ${n} times a day`);
/** Of what somebody hands over so many times as much: of the Worried Builder it is his worry, for beside "everything is ×1" his ×2 was taken for the size of his week (a player on Hard, 2026-12-30). */
export const timesOf = (m: Man): string => (m.top === true && PEOPLE[m.who]!.does === "builds" ? " worry" : "");
export const whenDue = (f: Fight, d: Due, phone: boolean): string => (d.on === true ? (phone ? "daily" : "every day") : d.day === f.day + 1 ? (phone ? "tmrw" : "tomorrow") : `day ${d.day}`);
export const muchDue = (d: Due, side: Side): string => `${d.side === 1 ? "−" : "+"}${count(d.n)}${side === 0 && d.side === 0 ? " h" : ""}`;

/** What lies on a side's table: what of it there is, whether nobody of his uses it, and what its note says. */
export function tableOf(f: Fight, side: Side): readonly { readonly k: string; readonly n: number; readonly idle: boolean; readonly plus?: boolean; readonly tip: Note }[] {
  const T = f.desk[side], used = (k: "emails" | "calls"): boolean => side === 1 || f.crew.some((m) => TAKERS[k].includes(PEOPLE[m.who]!.does)) || (k === "emails" && f.stands.threes + f.stands.twos + (f.stands.ones ?? 0) + f.stands.receipts > 0);
  const next = side === 0 ? picksUp(f) : undefined, reads = f.crew.filter((m) => TAKERS.emails.includes(PEOPLE[m.who]!.does)).map((m) => amid(m.who));
  return [
    { k: "email", n: T.emails, idle: !used("emails"), tip: { title: `Emails: ${T.emails}`, line: side === 1 ? "Theirs are gone every evening." : `Yours pile up, because Doug never answers.${reads.length > 0 ? `\nRead by ${[...new Set(reads)].join(" and ")}.` : used("emails") ? "" : "\nNobody in your row reads them."}` } },
    { k: "call", n: T.calls, idle: !used("calls"), tip: { title: `Calls: ${T.calls}`, line: side === 1 ? "The first one up there who picks up picks up every phone. In the evening they stop ringing." : `They ring until somebody picks up, overnight too. The first one in your row who does picks up every phone.\n${next === undefined ? "Nobody in your row picks up." : `Now that is ${amid(next.who)}.`}` } },
    { k: "hours", n: T.push, idle: false, plus: true, tip: { title: `${T.push} more`, line: "Whatever this side hands over is so much more, until morning." } },
    { k: "shrug", n: T.shrug, idle: false, tip: { title: `Shrug: ${T.shrug}`, line: `So many hours do not count, until ${side === 0 ? "your next morning" : "their next day"}.` } },
  ].filter((x) => x.n > 0);
}

/** Of his patience, of the energy, and of the day over the page. */
export const patienceNote = (f: Fight): Note => ({ title: `Patience ${f.patience} of ${f.most}`, line: `At 0 he gives in, and the run is over.${isLate(f) ? "" : ` From day ${LATE} on everybody up there goes up a step every morning.`}` });
export const LATE_NOW = "They all go up a step every morning now";
export const hornNote = (f: Fight): string => (f.horn?.now === true ? "She is leaning on it: they have forgotten what they were about to do." : f.horn?.left === true ? "Everybody up there forgets what they were about to do, and costs you nothing this turn. Once in this fight." : "She has done it once in this fight.");
