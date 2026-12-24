// The wiki's page of what a fight's own page can't say (packages/wiki/src/own.ts `runParts`): what a debt costs in each act
// and what pays it, what is offered only later or only beside something else, the undercity, every spot's trick with its
// pay, and the boards. Its numbers and its sentences are the rules' own; where a stop's offers stand on the plan's page
// (./plan.ts), they are not said here.

import type { ActNo, CaseId, RelicId } from "../../../packages/core/src/index.ts";
import { andList, bossesOf, initialRun, seed } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { gods } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { part, wayOf } from "../content/keys.ts";
import { MAP } from "../content/map.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { debtPrice, moreEach } from "../mechanics/debt/price.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { askWords } from "../mechanics/feats.ts";
import { caseLineOf, lineOffersRelic } from "../mechanics/line/data.ts";
import { rowOf, spotKeys, spotSays } from "../mechanics/line/spots.ts";
import { KIND_WORD, numberWord } from "../mechanics/line/words.ts";
import type { Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { PAGES } from "./questions.ts";

const d = debtTuning(game);
const ACTS = game.content.acts.map((a) => a.act);
const LAST = ACTS.at(-1)!;
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const page = (id: string): readonly string[] => PAGES.find((p) => p.id === id)!.text.split("\n");
const nameOf = (id: string): string => game.content.relics[id as RelicId]!.name;

/** The health of a Bailiff who comes for a debt, from the least to the most an act gives him. */
export function bailiffHealth(): string {
  const all = ACTS.map((act) => debtPrice(game, "grind", act, 0, []).bailiff.hp);
  return `${Math.min(...all)} to ${Math.max(...all)}`;
}

/** A god's Bailiff in the acts before the last, for his own page: what he has and how hard he first hits. */
export const bailiffByAct = (kind: Kind): string[] => ACTS.filter((a) => a !== LAST).map((act) => {
  const { hp, hit } = debtPrice(game, kind, act, 0, []).bailiff;
  return `Act ${act}: ${hp} health, and his first hit is ${hit}.`;
});

/** Who comes for a debt in an act: his health, his first hit, and how many can stand there as the fight starts. */
function bailiff(act: ActNo): string {
  const { hp, hit } = debtPrice(game, "grind", act, 0, []).bailiff;
  const door = d.bailiff.door[act - 1]!;
  return `In Act ${act} a Bailiff has ${hp} health and hits for ${hit}. ${door === 1 ? "One stands there" : `Up to ${numberWord(door)} stand there`} as the fight starts.`;
}

/** What a god takes for a debt, act by act, the acts that ask the same together; the last act's only where an open one asks it too. */
function pays(kind: Kind): string {
  const by = new Map<string, ActNo[]>();
  for (const act of ACTS) by.set(askWords(kind, act), [...(by.get(askWords(kind, act)) ?? []), act]);
  return `${capital(gods[kind].name)}, for ${KIND_WORD[kind].many}. ${[...by].map(([says, acts]) => `${acts.length === 1 ? "Act" : "Acts"} ${acts.join(" and ")}: ${lower(says)}`).join(" ")}`;
}

/** What a part that does nothing alone waits for, by its key: a run without it is never offered the part. */
const WAITS_FOR: Readonly<Record<string, string>> = {
  cracked_deck: "a blessing",
  gods_wheels: "a blessing",
  pro_model: "a Style in your deck",
};

/** What is on offer later than the run's start: the blessings and the parts an act keeps back, those a trick alone gives, and those that wait for something of yours. */
function later(): string[] {
  const fresh = initialRun(game, { seed: seed(1), difficulty: "regular" });
  const waits = Object.keys(game.content.relics).filter((id) => !lineOffersRelic(game, fresh, id as RelicId));
  const by = new Map<string, string[]>();
  for (const id of waits) {
    const what = WAITS_FOR[id];
    if (what === undefined) throw new Error(`the wiki does not say what the part ${id} waits for`);
    by.set(what, [...(by.get(what) ?? []), nameOf(id)]);
  }
  const tricks = spotKeys().flatMap((k) => rowOf(k)!.pays.flatMap((p) => (p.pays === "part" && p.part !== undefined ? [{ key: k, name: nameOf(part(p.part)) }] : [])));
  const caseOf = (key: string) => Object.values(game.content.cases).find((c) => caseLineOf(game, c.id)?.trick === key)!;
  return [
    ...blessingsOf(d).flatMap((b) => (b.from > 1 ? [`${b.name}, a blessing of ${gods[b.god].name}, is offered from Act ${b.from}.`] : [])),
    ...tricks.map(({ key, name }) => `${name} is a part of Act ${caseOf(key).act}: the trick at ${caseOf(key).name} gives it, and nothing else does.`),
    ...[...by].map(([what, names]) => `${andList(names)} ${names.length === 1 ? "is" : "are"} offered only while you have ${what}.`),
  ];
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

export const runParts: readonly OwnPart[] = [
  {
    title: "What a debt costs",
    lines: [
      "Only a blessing puts you in debt: you owe the god who gives it. Until you pay, that god's Bailiff comes to every fight.",
      ...ACTS.filter((a) => a !== LAST).map(bailiff),
      `He hits ${d.bailiff.times === 2 ? "twice" : `${numberWord(d.bailiff.times)} times`} as hard each turn. For each blessing you already had when you took his, he hits for ${moreEach(d)}. Knock him out and he is back in the next fight.`,
    ],
  },
  { title: "What pays a debt", lines: ["Land what the god asks in one line. It counts whether his Bailiff is standing there or not.", ...KINDS.map(pays)] },
  { title: "What comes later", lines: later(), act: 2 },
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
  { title: "Debts in the last act", lines: [bailiff(LAST)], act: LAST },
];
