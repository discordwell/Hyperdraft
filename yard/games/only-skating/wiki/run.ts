// The wiki's page of what a fight's own page can't say (packages/wiki/src/own.ts `runParts`): what a debt costs in each act
// and what pays it, a boss's parts that lie on the road, the undercity, every spot's trick with its
// pay, and the boards. Its numbers and its sentences are the rules' own; where a stop's offers stand on the plan's page
// (./plan.ts), they are not said here.

import type { ActNo, CaseId, RelicId } from "../../../packages/core/src/index.ts";
import { andList, bossesOf, orList } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { gods } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { wayOf } from "../content/keys.ts";
import { MAP } from "../content/map.ts";
import { PARK_LEVEL } from "../content/park-level.ts";
import { DAEMONS, NAMES, SIZES } from "../mechanics/debt/daemons.ts";
import { GROWS, comerAt, turnFirst } from "../mechanics/debt/price.ts";
import { FREE } from "../mechanics/debt/road.ts";
import { share } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { askWords } from "../mechanics/feats.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { spotSays } from "../mechanics/line/spots.ts";
import { KIND_WORD, numberWord } from "../mechanics/line/words.ts";
import type { Size } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { PAGES } from "./questions.ts";

const d = debtTuning(game);
const ACTS = game.content.acts.map((a) => a.act);
const LAST = ACTS.at(-1)!;
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const page = (id: string): readonly string[] => PAGES.find((p) => p.id === id)!.text.split("\n");
const nameOf = (id: string): string => game.content.relics[id as RelicId]!.name;

/** One of the gods' own on his page: where he is met, with what health and blow, and what sends him home. */
export function daemonParts(foe: string): readonly OwnPart[] {
  const god = KINDS.find((k) => SIZES.some((s) => DAEMONS[k][s] === foe)), act = (a: number): string => `Act ${a}`;
  if (god === undefined) return [];
  const met = ([1, 2, 3] as const).flatMap((a) => (["road", "gate"] as const).flatMap((where) => {
    const [plain, hard] = [comerAt(d, god, a, where, false), comerAt(d, god, a, where, true)];
    return plain.key !== foe ? [] : [`${act(a)}, ${where === "road" ? "at his own stop" : "beside the boss"}: ${plain.hp} health${plain.n > 1 && plain.key !== "weeper" ? " each" : ""} (${hard.hp} on Hard). ${plain.blow}${hard.blow === plain.blow ? "" : ` On Hard: ${hard.blow}`}`];
  }));
  const size = SIZES.find((s) => DAEMONS[god][s] === foe)!;
  return [{ title: "Where he is met", lines: [...met, `That is for a first blessing. ${GROWS(d)}`] }, { title: "What sends him home", lines: [`${askWords(god, size)} Right in front of him, whatever health he has left. ${turnFirst(size === "small")}`] }];
}

/** A boss's parts that a hard fight can have too, one an act at most. */
function finds(): readonly string[] {
  const names = Object.values(game.content.relics).filter((r) => r.found === true).map((r) => r.name);
  return ["Now and then a hard fight has a part that otherwise only a boss gives: one an act at most.", `It can be ${orList(names)}.`];
}

/** What a spot's trick pays, after what to do for it: some pay a thing, some what happens. */
export const paysSaid = (pays: string): string => `Pays: ${pays}.`;

/** An act's spots with a trick of their own, a line each: what to do there, and what it pays. */
function tricks(act: ActNo): readonly string[] {
  return Object.values(game.content.cases).flatMap((c) => {
    const key = c.act === act ? caseLineOf(game, c.id as CaseId)?.trick : undefined;
    const says = key === undefined ? null : spotSays(key, false);
    return says === null ? [] : [`${c.name}: ${says.says}${says.pays === "" ? "" : ` ${paysSaid(says.pays)}`}`];
  });
}

/** Whoever may end an act, a line each: his name, and what his place's sign says, which tells two ways of one man apart. */
const bosses = (act: ActNo): readonly string[] => bossesOf(game.content.acts[act - 1]!).map((b) => {
  const key = caseLineOf(game, b.fallback)?.trick, says = key === undefined ? null : spotSays(key, false);
  const way = wayOf(b.fallback);
  return `${game.content.cases[b.fallback]!.name}${way === null ? "" : `, ${way}`}${says === null ? "" : `: ${says.says}`}`;
});

const [under] = MAP.detours!;

/** The three ranks and what each wants to see, said of all four gods at once. */
const SIZE_SAID: Readonly<Record<Size, string>> = { small: "The small ones:", middle: "The middle ones:", great: "The great ones:" };
const SIZE_WANTS: Readonly<Record<Size, string>> = { small: "Four of their god's kind in one line, or one of it and two other kinds.", middle: "Four of his god's kind and one of each other kind.", great: "Four of every kind." };

export const runParts: readonly OwnPart[] = [
  {
    title: "What a debt costs",
    lines: [
      "Only a blessing puts you in debt: you owe the god who gives it, in the act you take it in.",
      `For ${numberWord(FREE)} stops nobody comes for it. After that one fight in every row of the map is his. At one he stands himself, and his mark hangs over the others.`,
      "One road always goes round all of it, and one comes to him past no mark. The map shows it before you take the gift.",
      "Beat him at his stop, and you're quits: his marks go, and the blessing stays yours.",
      "Go round him, and he stands beside the act's boss, one size bigger. The fight isn't won until both are down.",
    ],
  },
  { title: "What sends him home", lines: ["Land the trick he wants to see right in front of him, and he goes, whatever health he has left. He gets one turn first. Anywhere else it pays nothing.", ...SIZES.map((size) => `${SIZE_SAID[size]} ${KINDS.map((k) => NAMES[DAEMONS[k][size]].many).join(", ")}. ${SIZE_WANTS[size]}`)] },
  { title: "A boss's part on the road", lines: finds() },
  ...ACTS.flatMap((act): OwnPart[] => {
    const names = bosses(act);
    return names.length < 2 ? [] : [{ title: `Who waits at the end of Act ${act}`, lines: [`One of ${numberWord(names.length)}, dealt as the run starts: whoever you have not met for longest. The map says who from the first step.`, ...names], act }];
  }),
  { title: PAGES.find((p) => p.id === "undercity")!.title, lines: [...page("undercity"), `It is one of ${andList(under!.holds!.map((h) => nameOf(h.relic)))}, and not the same one every run.`] },
  ...ACTS.flatMap((act): OwnPart[] => {
    const lines = tricks(act);
    return lines.length === 0 ? [] : [{ title: `The tricks of Act ${act}'s spots`, lines, act }];
  }),
  { title: PAGES.find((p) => p.id === "deals")!.title, lines: page("deals") },
  { title: "Debts in the last act", lines: [`A gift from the last Rest is collected in the last fight: whoever collects there stands on ${PARK_LEVEL.regular.owed} Block for each, ${PARK_LEVEL.hard.owed} on Hard, and ${share(d.perHeld)} more of that for each blessing you held as you took it.`], act: LAST },
];
