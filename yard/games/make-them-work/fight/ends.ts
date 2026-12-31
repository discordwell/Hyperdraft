// What the two buttons that end a turn say, on them and in their notes, for the page (page.tsx) and for whoever plays by a command line (packages/players/src/work).

import { mayCome } from "./along.ts";
import { signedOf } from "./door.ts";
import { chooses } from "./seats.ts";
import { count } from "./board-says.ts";
import { amid, readWho, worksOf } from "./people.ts";
import { GNOME, type Turn, ahead, tomorrow, tomorrowBy, tried } from "./read.ts";
import { type Fight, type Man, NIGHT, bites, buildingOf, isAtIt, manyOf, mostCans, roundsOf, theLast } from "./rules.ts";

export type Which = "end" | "night";
/** What each of them does, whatever the turn comes to. */
export const saysEnd = (which: Which, f: Fight): string => (which === "end" ? "Everybody in your row works once, from left to right. Then theirs do." : `Everybody works once, and then once more for each can. ${f.rules["people"] === undefined ? "" : "Whoever is out of cans is asleep, and nobody can have them work. "}${bites(f) ? ((n) => n === 0 ? "Nobody who works has one today." : mostCans(f) > NIGHT ? `${NIGHT} rounds tonight, and no night has more.` : `${n === 1 ? "One round" : `${n} rounds`} tonight: nobody who works has more than ${n === 1 ? "one can" : `${n} cans`}.`)(roundsOf(f)) : `It has ${NIGHT} rounds at the most.`} ${f.rules["people"] === undefined ? "Whoever signs in the night works along. " : ""}${f.alarm ? "Nobody sleeps tomorrow, for the alarm is set." : "Whoever has no can left sleeps the next day, all but Doug."}`);

/**
 * Whether those who start for nothing have still to sit down. Until then the buttons say nothing of tomorrow: "tomorrow −43: you give in" stood on every first morning before anybody sat, was gone a moment later, and by the second fight nobody
 * believed the number any more, also where it was meant (five of ten players on Hard, 31 December 2026).
 */
const opening = (f: Fight): boolean => f.day === 1 && chooses(f) > 0;
/** What a turn comes to, on its button: the hours it hands over and what is then left of the boss's week; and what it costs, his patience and who sleeps the day after, or what the day after costs. */
export function comesTo(t: Turn, f: Fight, { phone, bossFirst, late }: { readonly phone: boolean; /** It would win if everybody went for the boss first. */ readonly bossFirst: boolean; /** It is a night. */ readonly late: boolean }): { readonly gives: string; readonly left: string; readonly costs: string; readonly sleep: string; readonly won: boolean; /** The evening after it does, if he plays nothing until then. */ readonly soon: boolean } {
  // Written shorter once it is long: 12.5k.
  const few = (n: number): string => (n >= (phone ? 1000 : 10_000) ? `${(Math.round(n / 100) / 10).toLocaleString("en-US")}k` : count(n));
  const won = t.end.over === "won", lost = t.end.over === "lost", less = f.patience - t.end.patience, asleep = t.end.crew.filter((m) => m.asleep && f.crew.find((x) => x.id === m.id)?.asleep !== true).length;
  // It said nothing at all where tomorrow's evening wins: "−5, and nothing more", with the best news on the board behind it (a player on Hard, 2026-12-30).
  const soon = !won && !lost && tomorrowBy(t).wins;
  const gives = `+${few(t.hours)} h`, left = won ? (t.early ? "wins a day early" : t.rounds > 0 ? `wins in round ${t.rounds}` : "wins") : bossFirst ? "boss first: wins" : `boss › ${few(t.top)} h`, costs = lost ? `you give in${phone ? "" : `, −${count([...t.costs.values()].reduce((a, b) => a + b, 0) - t.held + t.tired)}`}` : less > 0 ? `−${count(less)}` : "", sleep = won ? (theLast(f) ? "" : ((n) => (n === 0 ? "" : `${n} could join${phone ? "" : " you"}`))(mayCome(signedOf(t.end)).length)) : lost ? "" : soon ? "wins tomorrow" : asleep > 0 ? (phone ? `${asleep} sleep` : `${asleep} of yours ${asleep === 1 ? "sleeps" : "sleep"}`) : late || opening(f) ? "" : ((n) => (n === 0 ? "" : `tomorrow −${count(n)}${n < t.end.patience ? "" : phone ? "!" : ": you give in"}`))(tomorrow(t));
  return { gives, left, costs, sleep, won, soon };
}

/** What a turn that wins leads to: "7 to pick" was read by two players and understood by neither (2026-12-28), and "4 to pick from" by three more as cards, until the page came (2026-12-30). */
export function leadsTo(t: Turn | undefined, f: Fight): string {
  if (t?.end.over !== "won") return "";
  const [boss] = readWho(buildingOf(f).top[0]);
  // The day after the great turn was played for nothing in 11 of 13 fights (three players on Hard, 2026-12-30).
  const wins = t.early ? `It wins. Tomorrow evening your row would win without another card, so ${amid(boss)} ${worksOf(boss) === "work" ? "sign" : "signs"} tonight already, after theirs have worked.` : "It wins.", n = theLast(f) ? 0 : mayCome(signedOf(t.end)).length;
  return theLast(f) && !t.early ? "" : `\n${wins}${n === 0 ? "" : ` Then one of the ${n} people who could join you goes on your list, or nobody.`}`;
}

/** Of several on one place how many there are by then, and how many of them came only through this turn: an evening of 328 hours ended the fight and one of 104 did not, and it had to be worked out that whoever signed had
 *  brought new Assistants (a player on Hard, 2026-12-30). */
const grown = (m: Man, end: Fight): string => ((n) => (n < 2 ? "" : ` ×${n}${n > manyOf(m) ? `, ${n - manyOf(m)} of them new` : ""}:`))(manyOf([...end.room, ...end.lift].find((x) => x.id === m.id) ?? m));
/**
 * Who hands over most of it, and that somebody of them only signs in the course of it: END TURN went from 7,939 hours to 15.2k and a win as a seat became free, and nothing said that the First-Year Lawyer sits down on it and
 * works 25 times (a player on Hard, 2026-12-30).
 */
export function doneBy(t: Turn | undefined, f: Fight): string {
  if (t === undefined || t.hours <= 0) return "";
  const most = [...t.by].filter(([id, n]) => id > 0 && n > 0 && !t.costs.has(id)).sort((a, b) => b[1] - a[1]).slice(0, 3), all = [...f.crew, ...f.room, ...f.lift, ...t.end.crew, ...t.end.room];
  const says = most.flatMap(([id, n]) => ((m, often) => (m === undefined ? [] : [`${amid(m.who)} ${count(n)}${often > 1 ? ` by working ${often} times` : ""}${f.crew.some((q) => q.id === id) ? "" : ", who signs tonight and works along"}`]))(all.find((q) => q.id === id), [...(t.works.get(id)?.values() ?? [])].reduce((a, b) => a + b, 0)));
  return says.length < 2 ? "" : `\nMost of the hours: ${says.join("; ")}.`;
}
/** Whose hours of it arrive only tomorrow: the button had 1,000 of 2,300, and nothing on it said where the others were. */
function lateOf(t: Turn | undefined, f: Fight): string {
  const some = [...(t?.late ?? [])].flatMap(([id, n]) => ((m) => (m === undefined ? [] : [`${count(n)} of ${amid(m.who)}'s`]))([...f.crew, ...f.room, ...f.lift, ...t!.end.crew].find((m) => m.id === id)));
  return some.length === 0 ? "" : `\nPut off until tomorrow evening: ${some.join(", ")}.`;
}
/** What a turn costs him, by whom, for the note on its button. */
export function costOf(t: Turn | undefined, f: Fight): string {
  if (t === undefined || (t.end.over !== "lost" && t.end.patience >= f.patience)) return "";
  const all = [...f.room, ...f.lift, ...t.end.room, ...t.end.lift];
  const by = [...t.costs].flatMap(([id, n]) => (id === GNOME ? [{ n, says: `the gnome ${count(n)}, for he answers if you don't` }] : ((m) => (m === undefined || n === 0 ? [] : [{ n, says: `${amid(m.who)}${grown(m, t.end)} ${count(n)}${f.room.includes(m) ? "" : t.end.lift.some((x) => x.id === id) || isAtIt(f, m) ? ", from upstairs" : f.lift.includes(m) ? ", who comes down in the night" : t.letter.size > 0 ? ", who had gone home and comes back with him" : t.fails.size > 0 ? ", who comes for his next week" : ", who comes in tonight"}` }]))(all.find((x) => x.id === id)))).sort((a, b) => b.n - a.n);
  return `${by.length === 0 ? "" : `\nWhat they do to you: ${by.slice(0, 4).map((x) => x.says).join("; ")}${by.length > 4 ? `; the others ${count(by.slice(4).reduce((n, x) => n + x.n, 0))}` : ""}.${t.held > 0 ? ` You shrug off ${count(t.held)} of it.` : ""}`}${t.tired > 0 ? `\nDoug's own work: ${t.tired}, and no shrug helps.${f.sits ? "" : " Press him and he sits, and it costs nothing."}` : ""}`;
}

/** What the evening after it costs, and who makes it so, for the same note. Whoever he can't know of yet is somebody new. */
export function nextOf(t: Turn | undefined, f: Fight): string {
  if (opening(f)) return "\nWhat tomorrow costs is said once those who start have sat down.";
  const next = t === undefined ? undefined : tomorrowBy(t);
  if (next?.wins === true) return "\nTomorrow evening wins, if you play nothing until then.";
  if (next === undefined || next.n === 0) return "";
  const known = [...f.room, ...f.lift, ...f.crew], some = [...t!.end.room, ...t!.end.lift];
  const by = [...next.by].map(([id, k]) => ({ n: k, says: `${id === GNOME ? "the gnome" : ((m) => (m === undefined ? "somebody new" : `${amid(m.who)}${grown(m, t!.end)}`))(known.find((x) => x.id === id) ?? (some.some((x) => x.id === id && known.some((q) => q.who === x.who)) ? some.find((x) => x.id === id) : undefined))} ${count(k)}` })).sort((a, b) => b.n - a.n);
  return `\nTomorrow evening costs you ${count(next.n)}, if you play nothing until then${by.length === 0 ? "" : `: ${by.slice(0, 3).map((x) => x.says).join("; ")}${by.length > 3 ? `; the others ${count(by.slice(3).reduce((s, x) => s + x.n, 0))}` : ""}`}.${next.held > 0 ? ` You shrug off ${count(next.held)} of it.` : ""}${next.n < t!.end.patience ? "" : ` You will have ${count(t!.end.patience)} by then, so you would give in.`}`;
}

/** Whether this turn would win if everybody went for the boss first: it is one press away, and he is told. */
export function firstWins(f: Fight, which: Which): boolean {
  const boss = f.room.filter((m) => m.top === true && !m.full);
  return boss.length === 1 && !f.lift.some((m) => m.top === true) && f.aim[0] !== boss[0]!.id && ahead(tried(f, `aim:${boss[0]!.id}`))?.[which].end.over === "won";
}

/** All that a button's note says of the turn as it stands. */
export const endNote = (t: Turn | undefined, f: Fight): string => leadsTo(t, f) + doneBy(t, f) + lateOf(t, f) + costOf(t, f) + nextOf(t, f);
