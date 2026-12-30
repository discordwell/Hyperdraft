// What somebody up there would be in his row, for their note (board-says.ts) and for the wiki (wiki/pages.ts): first whom it is for, then the hours it comes to today, and of none nothing is said. "In your row: adds no
// hours today" stood on the Networker and the Newsletter Editor, who were the two best people of the act (a player on Hard, 2026-12-30).

import { higherIn } from "./joins.ts";
import { type Does, ME, PEOPLE, amid, numberOf } from "./people.ts";
import { power } from "./read.ts";
import { type Fight, type Man, clone, makesRoom } from "./rules.ts";
import { PASSES } from "./act3.ts";
import { jobOf } from "./says.ts";

/** Who does something with the calls and the emails that lie on a table, and with what is shrugged off. */
export const TAKERS: Readonly<Record<"calls" | "emails" | "shrug", readonly Does[]>> = { calls: ["perCall", "emailsPerCall", "callsToEmails", "callsToWork"], emails: ["perEmail", "emailsPerCall"], shrug: ["perShrug"] };
/** What somebody makes for the others. */
const MAKES: Readonly<Partial<Record<Does, "calls" | "emails">>> = { emails: "emails", callsToEmails: "emails", mails: "emails", replies: "emails", calls: "calls" };
const FOR = { emails: "whoever works with emails", calls: "whoever takes calls" } as const;
/** Whose work is about whoever sits after them. */
const AFTER: ReadonlySet<Does> = new Set<Does>(["push", "waters", "cut", "next"]);
const LAST = "needs somebody after this one. Whoever signs sits down last, so relocate this one further left";

const list = (names: readonly string[]): string => names.join(", ").replace(/, ([^,]*)$/, " and $1");
const count = (n: number): string => n.toLocaleString("en-US");
const many = (n: number): string => `${count(n)} hour${n === 1 ? "" : "s"}`;
const low = (s: string): string => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
const does = (who: string): Does => PEOPLE[who]!.does;

/** For the wiki: whom somebody's work is for, whoever is in his row. */
export function forWhom(who: string): string | null {
  const what = MAKES[does(who)], takers = (k: keyof typeof TAKERS): string => list(Object.keys(PEOPLE).filter((id) => id !== who && TAKERS[k].includes(does(id))).map(amid));
  if (AFTER.has(does(who))) return `${LAST.charAt(0).toUpperCase()}${LAST.slice(1)}.`;
  return what !== undefined ? `For ${FOR[what]}: ${takers(what)}.` : does(who) === "shrug" ? `What is shrugged off is worth hours to ${takers("shrug")}.` : null;
}

/** For the note of one of theirs, as his row is now with them on its last seat. */
export function inYourRow(f: Fight, m: Man): string {
  const out = makesRoom(f, m.who), stay = f.crew.filter((q) => out?.includes(q) !== true), job = does(m.who), what = MAKES[job], number = numberOf(m.who, 0) * m.step;
  const a = power(f), b = power({ ...clone(f), crew: [...stay, { ...m, free: m.week, cans: 0, rivals: [], asleep: false }] }), more = b.hours - a.hours, own = b.by.get(m.id) ?? 0;
  const names = (row: readonly Man[]): string[] => [...new Set(row.map((q) => amid(q.who)))], takers = (k: keyof typeof TAKERS): Man[] => stay.filter((q) => TAKERS[k].includes(does(q.who)));
  const set = stay.filter((q) => b.sets.get(m.id)?.has(q.id) === true), before = stay.at(-1), says: string[] = [];
  if (AFTER.has(job)) says.push(LAST);
  else if (what !== undefined) {
    // The first who takes calls takes them all.
    const n = b.makes.get(m.id)?.[what] ?? number, all = takers(what), some = what === "emails" || (f.stands.hold ?? 0) > 0 ? all : all.slice(0, 1);
    const whom = what === "emails" && f.stands.threes + f.stands.twos > 0 ? ["everybody who hands over hours"] : names(some), today = out === null || all.some((q) => (b.by.get(q.id) ?? 0) > (a.by.get(q.id) ?? 0));
    says.push(`${what === "calls" ? "makes" : "writes"} ${count(n)} ${what.slice(0, -1)}${n === 1 ? "" : "s"}, for ${whom.length === 0 ? `${FOR[what]}. Nobody there does yet` : `${list(whom)}${today ? "" : ", from tomorrow on"}`}`);
  } else if (job === "shrug") says.push(`shrugs off ${count(number)} more today${takers("shrug").length === 0 ? "" : `, and that is worth hours to ${list(names(takers("shrug")))}`}`);
  else if (set.length > 0) says.push(`has ${set.length > 3 ? `${set.length} of yours` : list(names(set))} ${job === "lift" ? "go up a step and work" : "work again"}`);
  else if (job === "copies" && before !== undefined && before.who !== ME) says.push(`${m.step > 1 ? `${m.step} more` : "one more"} of ${amid(before.who)} every morning`);
  // Whoever hands over none themselves: what they do, as they do it for him. With a Thought Leader there anybody comes to an hour or two, and that was all that a reader who did not know the game had of the Head of No.
  if (says.length === 0 && own <= 0) says.push(low(jobOf(m.who, m.step, 0, 0, higherIn(f)).replace(PASSES, "").replace(/^"[^"]*" /, "").replace(/\.$/, "")));
  if (out === null) says.push("No seat is free for this one now");
  // Twelve Assistants took the Brand Coach's help from somebody else: "adds no hours" said the word, "+96 H" the chair (a player at a desk, 2026-12-30).
  else if (more > 0) says.push(`${many(more)} more today`);
  else if (own > 0) says.push(`hands over ${many(own)} today, but your others hand over ${more === 0 ? "as many" : many(own - more)} less because of it`);
  if (out !== null && out.length > 0) says.push(out.length === 1 ? "An Intern goes home for this one" : `${out.length} Interns go home for this one`);
  return `In your row: ${low(says.join(". "))}.`;
}
