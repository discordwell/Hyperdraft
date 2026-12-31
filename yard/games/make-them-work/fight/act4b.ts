// Careful, one of the three places of The Frontier (act 4). What it asks: everything here is larger tomorrow, mine too; on which day am I ahead?
// Nobody here grows alone: they grow by whoever stands beside them, by the order they stand in, or all of them at once, and nearly all of it can be used on both sides.
// Only types are imported from the other files of the fight: people.ts takes this one in while it loads itself.

import type { Hands, Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";
import type { Fight, Man } from "./rules.ts";
import type { Bit } from "./says.ts";
import type { Question } from "./survey.ts";

export type DoesInAct4B = "agrees" | "bridge" | "rulesheet" | "waters" | "builds";

const hours = (n: number): string => `${n} hour${n === 1 ? "" : "s"}`;
const g = (sign: Extract<Bit, { sign: string }>["sign"]): Bit => ({ sign }), t = (n: number | string): Bit => ({ n: String(n) }), o = (mark: string): Bit => ({ mark });
/** For so many hours of whoever did the most a Yes-Man up there hands over one, and so many at the most: where a week a day holds a row up, he alone took 66 (31 December 2026). */
const PRAISE = 60, PRAISED = 15;
const agreedWith = (most: number, k: number): number => k * Math.min(PRAISED, Math.floor(most / PRAISE));
/** What a factor looks like: ×1.5, ×2.3, ×3. */
export const factor = (x: number): string => `×${Math.round(x * 10) / 10}`;

/** What whoever is watered hands over more every morning. */
const WATERS = 1.5;
/** What everything is worth on both sides, by how often it has grown: he is worried about each of them. */
const GROWS = [1, 1.5, 2, 3, 4, 6, 8, 12] as const;
export const larger = (f: Pick<Fight, "grew">): number => GROWS[Math.min(GROWS.length - 1, f.grew ?? 0)]!;
/** How often each of his may work on the first day while a Rule Keeper is up there, and how often today: one time less every morning, and once at the least. */
const ALLOWED = 5;
export const allowed = (m: Pick<Man, "grown">): number => Math.max(1, ALLOWED - (m.grown ?? 0));
/** How many rules the Rule Keeper has by now. */
const rulesOf = (m: Pick<Man, "grown" | "step">, n: number): number => n * m.step * 2 ** (m.grown ?? 0);
/** Whom the Gardener waters: whoever stands after her, on a higher step more of them. A Yes-Man has nothing of his own that could grow: he repeats what has grown already. */
const watered = (row: readonly Man[], m: Man): readonly Man[] => ((i) => (i < 0 ? [] : row.slice(i + 1, i + 1 + m.step).filter((q) => q.top !== true && q.who !== "yesman")))(row.indexOf(m));

/** What somebody hands over by talking about it: so much for each of them who does. */
export const bridged = (row: readonly Man[], n: number, k: number): number => n * k * talking(row).length;
/** Everybody in a row who talks about the bridge. */
const talking = (row: readonly Man[]): readonly Man[] => row.filter((q) => q.who === "bridge" || q.talks !== undefined);

/** What his worry takes: it grows with everything else, and is twice as much in each new week of his (rules.ts `nextWeek`). */
const worry = (f: Fight, m: Man, n: number): number => Math.round(n * (m.times ?? 1) * larger(f));

export const ACT4B_JOBS: Readonly<Record<DoesInAct4B, Job>> = {
  // Two of them add up and do not multiply, as with those who have others work (rules.ts `repeats`): on step 5 each made five times as much of what the other had made of it, and a night came to 25,000 hours (30 December 2026).
  agrees: {
    hands: true, counts: true,
    // Up there he agrees with whoever does the most in the other row: what one person alone carries comes back, and a row of several is hardly told anything. With the two before him he had agreed about hours that were shrugged off anyway.
    run: ({ side, m, k, row, same, hand, best }) => side === 1 ? hand(agreedWith(best(), k)) : same(k * row.slice(0, row.indexOf(m)).filter((q) => q.who !== m.who).slice(-2).reduce((n, q) => n + (q.gave ?? 0), 0)),
    says: ({ hand, k, side }) => side === 1 ? `"You're absolutely right." Agrees with whoever in your row hands over the most: hands you ${hours(k)} for every ${PRAISE} of that one's that day, ${k * PRAISED} at the most.` : `"You're absolutely right." ${hand} as much as the two before this one together have just handed over${k > 1 ? `, ${k} times` : ""}. Never agrees with another Yes-Man.`,
    brief: ({ k }) => `As much as the two before together${k > 1 ? `, ${k} times` : ""}.`,
    signs: ({ k, side }) => (side === 1 ? [g("hours"), t(k), o(`per ${PRAISE} of your best`)] : [g("hours"), o("= the 2 before"), ...(k > 1 ? [o(`×${k}`)] : [])]),
  },
  // Whoever stands beside somebody who talks about it does so too from the next morning on, besides what they do anyway (rules.ts `once`): one, three, five of them.
  bridge: {
    hands: true,
    run: ({ n, k, row, hand }) => hand(bridged(row, n, k)),
    morning({ f, m, row, side }) {
      if (side === 1) return;
      const i = row.indexOf(m);
      if ((m.talks ?? 0) < f.day) for (const q of [row[i - 1], row[i + 1]]) if (q !== undefined && q.top !== true && q.id !== 1 && q.who !== "bridge") q.talks ??= f.day;
    },
    says: ({ n, side, row, hand }) => `Can only talk about one bridge. ${hand} ${hours(n)} for everybody in ${row} who talks about it. ${side === 1 ? "Every evening he tells whoever is highest in your row, and that one does nothing but listen. Nobody has to hear it twice." : "By the next morning whoever sits beside this one talks about it too, besides their own job."}`,
    brief: ({ n }) => `${hours(n)} for everybody who talks about the bridge. By morning the two beside this one do too, besides their own job.`,
    signs: ({ n }) => [g("hours"), t(`${n}×`), g("person"), o("bridge")],
    notes: (f, m, side) => ((all) => (all > 1 ? [`${all} of them talk about it now.`] : []))(talking(side === 0 ? f.crew : f.room).length),
  },
  rulesheet: {
    hands: true, clock: true, counts: true,
    run: ({ n, k, hand }) => hand(n * k),
    morning: ({ m }) => void (m.grown = (m.grown ?? 0) + 1),
    // Up there his rules are for whoever is made to work again and again, and there is one less they may every morning. An hour off each thing was a wall for whoever hands over little at a time, and nothing to the one person who hands over
    // everything (fifteen players on Hard, 30 December 2026: the room cost none of them anything).
    less: (m, n, side) => (side === 1 ? 0 : rulesOf(m, n)),
    fines: ({ f, m, hurts }, who) => void ((f.tally?.[who.id]?.[1] ?? 0) > allowed(m) && hurts(1)),
    says: ({ n, one, side, hand }) => (side === 1 ? `${hand} ${hours(n)}. Has a rule: nobody in your row works more than ${ALLOWED} times a day, and one time less every morning. Each time more costs you a patience, and no shrug helps.` : `${hand} ${hours(n)}. Has a list of rules, and it is twice as long every morning: ${one}, ${2 * one}, ${4 * one}. Each rule takes an hour off everything they hand you, each time, but not while the Rule Keeper sleeps.`),
    brief: ({ n }) => `${hours(n)}. Takes ${n} off everything they hand you, each time, and twice as much every morning.`,
    signs: ({ n, side }) => (side === 1 ? [g("work-again"), o(`> ${ALLOWED}:`), g("health"), t("−1")] : [g("hours"), t(`−${n}`), o("each · ×2 a day")]),
    now: (_f, m, side) => (side === 1 ? [g("work-again"), o(`> ${allowed(m)}:`), g("health"), t("−1")] : [g("shrug"), t(`−${rulesOf(m, ACT4B_PEOPLE["rulekeeper"]!.n)} each`)]),
    notes: (_f, m, side) => (m.asleep ? ["Asleep, so none of the rules counts now."] : side === 1 ? [`Today nobody in your row works more than ${allowed(m) === 1 ? "once" : `${allowed(m)} times`} for nothing.`] : []),
  },
  waters: {
    hands: true, clock: true,
    // The first time she works on a day, and so on the day she is set down too: a fight in this place lasts three, and whoever only begins to grow the next morning was hardly worth a seat.
    run({ f, m, n, k, row, hand }) {
      hand(n * k);
      if (m.marks === f.day) return;
      m.marks = f.day;
      watered(row, m).forEach((q) => ((q.before ??= q.times ?? 1), (q.times = (q.times ?? 1) * WATERS)));
    },
    says: ({ n, k, side, hand }) => `${hand} ${hours(n)}. Waters ${k > 1 ? `the ${k}` : "whoever"} ${side === 1 ? (k > 1 ? "who stand" : "stands") : k > 1 ? "who sit" : "sits"} after this one, once a day: ${k > 1 ? "they hand" : "that one hands"} over half as much again from then on.`,
    brief: ({ n, k }) => `${hours(n)}. ${k > 1 ? `The ${k} after this one hand` : "Whoever sits after this one hands"} over half as much again each day.`,
    signs: ({ n }) => [g("hours"), t(n), o("+"), g("after"), o("×1.5 a day")],
  },
  // A player by hand beat both his weeks in one night, and was asked once (30 December 2026): so there is a morning between them, and the question of the morning is the fight. With a week a day he
  // still cost a player on Hard nothing: "his growth never mattered, both answers won". So he asks on the first morning too, before anything stands there, and works on a day on which his week is full as on any other.
  // On that first morning no answer is a yes, and a no from then on.
  // A week a day kept one great evening from ending him, and then the stairs were empty and days 3 and 4 were END TURN without a card (a player on Hard, the same day). So each new week is twice the one before, in hours and in
  // people (`brings`), and the last morning is the hardest.
  builds: {
    hands: true, clock: true, daily: true, doubles: true,
    // In the room it is his worry, and that is catching: a hit that could be shrugged off cost nobody anything who had a Morning Person or a Receptionist by the second day (30 December 2026).
    run: ({ f, side, m, n, k, hand, hurts }) => (side === 0 ? hand(n * k) : hurts(worry(f, m, n * k))),
    dawn({ f, side, m, k, ask }) {
      if (side === 1) ask({ by: m.id, q: "stop", k, silent: f.day > 1 ? 1 : 0 });
    },
    says: ({ n, side, hand }) => `${side === 0 ? `${hand} ${hours(n)}.` : `He worries, and it is catching: ${n} patience every evening while everything is at ×1, and no shrug helps.`} Everything on both sides is larger every morning, if you don't stop him for a day: ${GROWS.slice(0, 5).map(factor).join(", ")}. He takes a week a day, and works all the same when it is full. Each new week is twice the last one: twice the hours, twice the worry and twice the people. They come the evening before and start at once, and the next morning everything begins at ×1 again.`,
    brief: ({ n }) => `${hours(n)}. Everything is larger every morning, on both sides.`,
    signs: ({ n, side }) => [g(side === 0 ? "hours" : "health"), t(side === 0 ? n : `−${n}`), o("+"), o("everything ×")],
    // While he asks, the row counts as if he had been told No already, and the note was a day behind it (a player on Hard, 2026-12-30).
    notes: (f, _m, side) => (side === 0 ? [] : [((now, then) => ((f.asks ?? []).some((x) => x.q === "stop") ? `Everything is ${now}, and ${then} from now on if you say No. Until you answer the numbers you see count ${(f.asks ?? []).some((x) => x.q === "stop" && x.silent === 1) ? "a No" : "a Yes"}.` : `Everything is ${now} today.`))(factor(larger(f)), factor(larger({ grew: (f.grew ?? 0) + 1 })))]),
  },
};

/** What he asks every morning. The words are the stories' (30 December 2026). */
export const BUILDS: Readonly<Record<string, Question>> = {
  stop: {
    asks: "I'm terribly worried. Shall we stop for a day?",
    answers: [{ word: "Yes: nothing grows today", then: "Thank you. I've slept so badly.", does: () => {} }, { word: "No: everything is larger today, yours too", then: "I was afraid of that. We start at five.", does: ({ f }: Hands) => void ((f.before ??= larger(f)), (f.grew = (f.grew ?? 0) + 1)) }],
  },
};

const at = (name: string, rung: Person["rung"], week: number, does: DoesInAct4B, n: number, is: string, job: string, more: Partial<Person> = {}): Person => ({ name, rung, week, does, n, at: is, job, ...more });
export const ACT4B_PEOPLE: Readonly<Record<string, Person>> = {
  yesman: at("Yes-Man", "white", 20, "agrees", 0, "Agreeing with somebody who hasn't said anything yet.", "Agrees that it needs mowing"),
  bridge: at("Man With the Bridge", "white", 18, "bridge", 3, "Telling the coffee machine about a bridge.", "Builds one over your flower bed"),
  rulekeeper: at("Rule Keeper", "executive", 44, "rulesheet", 2, "Adding a rule about adding rules.", "Has a rule for which way the grass lies"),
  gardener: at("Gardener", "executive", 40, "waters", 4, "Watering somebody at a desk.", "Waters whoever is mowing"),
  worried: at("The Worried Builder", "owner", 1, "builds", 4, "Worrying, and carrying up the next beam.", "Measures the lawn every hour, and it worries him"),
};
export const ACT4B_BOSS_SAYS: Readonly<Record<string, { readonly comes: string; readonly signs: string }>> = {
  worried: { comes: "I'm terribly worried about it. We're building it as fast as we can.", signs: "It grows by itself? I'm terribly worried about your lawn." },
};

type Lay = Pick<Building, "who" | "top"> & Partial<Building>;
const of = (rank: Building["rank"], weeks: Building["weeks"]) => (lay: Lay): Building => ({ act: 4, rank, weeks, first: 3, least: 5, city: "careful", ...lay });
const office = of("fight", [3.9, 7.2]), flat = of("hard", [4.4, 7.5]), last = of("boss", [3.6, 6.9, 12.6]);
export const ACT4B_BUILDINGS: Readonly<Record<string, Building>> = {
  offchart: office({ soft: true, who: [["banker*2", "rulekeeper", "yesman"], ["hustles", "lawyer*2", "yesman"]], top: ["gardener", 2, 1800] }),
  longlist: office({ who: [["poster*2", "intern", "yesman"], ["growth", "lawyer*2", "banker*2"]], top: ["rulekeeper", 2, 1900] }),
  onebridge: office({ who: [["bridge", "intern", "consultant"], ["banker", "bridge", "hustles*2", "partner"]], top: ["chief", 2, 2000] }),
  cubes: office({ who: [["rulekeeper", "intern", "banker*2"], ["gardener", "yesman", "lawyer"]], top: ["brand", 2, 2000] }),
  roundhouse: flat({ who: [["gardener", "podcast*2", "intern*3"], ["yesman", "morning*2", "lawyer*2"]], top: ["rulekeeper", 2, 2200] }),
  greenhouse: flat({ who: [["gardener", "rulekeeper", "yesman"], ["triathlon*2", "podcast", "recovery*2"]], top: ["night", 2, 2200] }),
  bigtree: last({ who: [["poster", "yesman", "intern*2"], ["gardener", "lawyer*2", "banker*2", "yesman"], ["rulekeeper", "chief"]], top: ["worried", 1, 800], hardWeek: 1300, again: 2, brings: [["lawyer", "intern"], ["gardener", "lawyer", "intern*2", "intern*2"]] }),
};
