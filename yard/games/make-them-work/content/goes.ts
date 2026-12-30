// Which of a run's cards, clothes and people have to do with each other: what the small number on whatever is offered counts (the
// shell's ui/WorksWith.tsx). Read off the words it came out wrong ("Write 6 emails" brought nothing), and the verbs know it
// (fight/cards.ts `makes` and `reads`), but they say more than the cards do. The owner, 28 December (BRIEF 5.237): "I do like my
// "unstated combos" where you kind of have to figure it out." So what a verb makes or counts is told here only where the sentence of
// that verb names it; where it does not (Referral Bonus, the five plain pieces of clothing, that whoever has no can sleeps), the page
// says nothing, and nobody has to remember to leave it out.

import type { Asked, Beside } from "../../../packages/shell/src/kept/look.ts";
import type { Observation, Use } from "../../../packages/run/src/index.ts";
import type { Does } from "../fight/people.ts";
import { PEOPLE, amid } from "../fight/people.ts";
import { whoOf } from "../fight/joins.ts";
import { jobOf } from "../fight/says.ts";
import { GEAR } from "./gear.ts";
import type { Mine } from "./index.ts";
import { words } from "./words.ts";

/** `row`: somebody more in it, `signs`: somebody who signs; `steps`: the highest is higher, `ups`: anybody goes up; `hours`, `shrugs`: a card of his hands some over, or shrugs; `moves`: somebody of his is relocated, `leaves`: goes home; `again`: one of his works because of another. */
type What = "emails" | "calls" | "cans" | "rivals" | "steps" | "ups" | "doug" | "row" | "signs" | "work" | "sleeps" | "drinks" | "hours" | "shrugs" | "moves" | "leaves" | "again";
type Any = Use & { readonly v: string; readonly n?: number };
type Said = readonly (readonly [says: RegExp, ...what: What[]])[];

const word = (says: RegExp, what: What): { readonly makes: Said; readonly reads: Said } => ({ makes: [[says, what]], reads: [[says, what]] });
/** By what words a sentence names what the verbs call so. */
const TOLD: Readonly<Record<string, { readonly makes: Said; readonly reads: Said }>> = {
  emails: word(/emails?\b/, "emails"), calls: word(/\bcalls?\b/, "calls"), cans: word(/\bcans?\b/, "cans"), rivals: word(/\boutdo/, "rivals"),
  steps: { makes: [[/goes up|step up/, "steps", "ups"]], reads: [[/highest|each step/, "steps"]] },
  people: { makes: [[/\bsigns\b/, "signs", "row"], [/Intern/, "row"]], reads: [[/\bsign(?:s|ed)\b/, "signs"], [/(?:[Ee]verybody|each|every \d+|each step) (?:now )?in your row|Everybody (?:works|on)/, "row"]] },
};
const told = (kinds: readonly string[], of: "makes" | "reads", text: string): What[] => kinds.flatMap((k) => (TOLD[k]?.[of] ?? []).flatMap(([says, ...what]) => (says.test(text) ? what : [])));

/** What stands in the sentences besides, and the verbs do not say. */
const MAKES: Readonly<Record<string, readonly What[]>> = {
  works: ["work"], urgent: ["work"], last: ["work", "moves"], swap: ["work", "moves"], package: ["work"], carries: ["moves"], letGo: ["leaves"], exit: ["work", "leaves"], parachute: ["leaves"], micro: ["work", "again"], fomo: ["work"], rival: ["again"], mutual: ["again"], openplan: ["again"], seating: ["again"], sip: ["work", "drinks"], cake: ["drinks"], highest: ["work"], everybody: ["work"], standup: ["work"], voicemail: ["work"], sleepwalk: ["work"], intern: ["work"], options: ["work"], party: ["work"], bySteps: ["work"],
  call: ["work", "calls"], same: ["ups"], titles: ["doug"], dayOff: ["sleeps"], cooler: ["cans"], welcome: ["cans"], ready: ["shrugs"], tees: ["again"],
  hand: ["hours"], hands: ["hours"], perEmail: ["hours"], handCans: ["hours"], handSteps: ["hours"], allhands: ["hours"], receipts: ["hours"], shrug: ["shrugs"], outOfOffice: ["shrugs"], shrugSteps: ["shrugs"], shrugRivals: ["shrugs"], shrugSleep: ["shrugs"],
};
const READS: Readonly<Record<string, readonly What[]>> = {
  package: ["moves"], corner: ["moves"], exit: ["leaves"], fomo: ["again"], returns: ["shrugs"], copier: ["work"], openbar: ["drinks"], options: ["ups"], bySteps: ["ups"], emailSteps: ["ups"], shrugSleep: ["sleeps"], sleepwalk: ["sleeps"], wake: ["sleeps"], welcome: ["signs"], outOfOffice: ["shrugs"], trophy: ["again"], comfy: ["doug"], louder: ["hours"], thicker: ["shrugs"],
};
/** What somebody in his row makes and counts each time they work, as their sentence says it (fight/says.ts `jobOf`). */
const JOBS: Readonly<Partial<Record<Does, readonly [makes: readonly What[], reads: readonly What[]]>>> = {
  emails: [["emails"], []], calls: [["calls"], []], shrug: [["shrugs"], []], cans: [["cans"], []], interns: [["row"], []], lift: [["ups"], []], again: [["work", "again"], []], again2: [["work", "again"], []],
  perEmail: [[], ["emails"]], perCall: [[], ["calls"]], perShrug: [[], ["shrugs"]], perHead: [[], ["row"]], rent: [[], ["row"]],
  introduces: [["rivals", "again"], []], fullboat: [["work", "again"], ["row"]], levels: [[], ["steps"]], episodes: [[], ["work"]], books: [[], ["work"]],
  emailsPerCall: [[], ["emails", "calls"]], callsToEmails: [["emails"], ["calls"]], callsToWork: [["work", "again"], ["calls"]],
  replies: [["emails"], []], mails: [["emails"], []], assists: [[], ["row"]], recruits: [["row"], ["leaves"]],
};

type Ways = { readonly makes: ReadonlySet<What>; readonly reads: ReadonlySet<What> };
const known = new Map<string, Ways>(), WHO = "who:";
function waysOf(x: Asked): Ways {
  // Somebody of his who is a card is who they are (fight/joins.ts).
  const key = "card" in x ? (whoOf(x.card) === null ? `${x.card}+${x.tier}` : x.card) : x.thing, had = known.get(key);
  if (had !== undefined) return had;
  const job = key.startsWith(WHO) ? JOBS[PEOPLE[key.slice(WHO.length)]!.does] : undefined;
  const uses = (key.startsWith(WHO) ? [] : "card" in x ? words.face(x.card, x.tier).does : (GEAR[x.thing]?.always ?? [])) as readonly Any[];
  const each = uses.map((u) => ({ u, text: words.words([u]) }));
  const ways: Ways = {
    makes: new Set([...(job?.[0] ?? []), ...each.flatMap(({ u, text }) => [...told(words.makes([u]), "makes", text), ...(MAKES[u.v] ?? []), ...(u.v === "step" && (u.n ?? 0) > 0 ? ["doug" as const] : [])])]),
    reads: new Set([...(job?.[1] ?? []), ...each.flatMap(({ u, text }) => [...told(words.reads([u]), "reads", text), ...(READS[u.v] ?? [])])]),
  };
  known.set(key, ways);
  return ways;
}
const feeds = (a: Ways, b: Ways): boolean => [...a.makes].some((w) => b.reads.has(w));

export const together = (a: Asked, b: Asked): boolean => ((x, y) => feeds(x, y) || feeds(y, x))(waysOf(a), waysOf(b));
/** "Your cards hand over 3 more hours": none of them is worth saying too. */
export const names = (a: Asked): boolean => ((r) => r.has("hours") || ("thing" in a && r.has("shrugs") && !a.thing.startsWith(WHO)))(waysOf(a).reads);

/** Somebody on offer or on a chair, as the shell is told of a thing. */
export const person = (who: string): Beside & { readonly picture: string } => ({ relic: `${WHO}${who}`, name: amid(who), text: jobOf(who, 1, 0), art: `enemy/${who}`, picture: `relic/${WHO}${who}` });
/** What counts with his cards at this moment: what he wears, and not what is in his bag, and whoever sits on his chairs. */
export const beside = (o: Observation<Mine>): readonly Beside[] => [...o.artifacts.map(({ id }) => ({ relic: id, name: words.name(id), text: words.artifactWords(id) })), ...[...new Set(o.own.along)].map(person)];
