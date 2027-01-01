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
import { DAEMONS, NAMES, lotsOf } from "../mechanics/debt/daemons.ts";
import { comerAt, comerWords } from "../mechanics/debt/price.ts";
import { FREE, LAST_GATE } from "../mechanics/debt/road.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { askWords } from "../mechanics/feats.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { spotSays } from "../mechanics/line/spots.ts";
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

/** The acts a daemon comes to for a debt: the last has nobody but the boss. */
const COLLECTED = ACTS.filter((a) => a <= LAST_GATE);

/** Everywhere one of the gods' daemons is met, a line each: on the road and beside an act's boss, with what he has there and what he does (Regular's numbers, and Hard's beside them where they are others). */
export function metAt(key: string): string[] {
  return COLLECTED.flatMap((act) => KINDS.flatMap((god) => [
    ...lotsOf(d, god, act, false).flatMap((x, i) => (x.key !== key ? [] : [`Act ${act}, on your road: ${x.n > 1 ? `${numberWord(x.n)} of them` : "one"}${i === 0 ? "" : ", after the others"}.`])),
    ...(comerAt(d, god, act, "gate", false).key !== key ? [] : [`Act ${act}, beside the boss: ${comerAt(d, god, act, "gate", false).hp} health, ${comerAt(d, god, act, "gate", true).hp} on Hard.`]),
  ]));
}

/** What sends each of a god's three home. */
const pays = (kind: Kind): string => `${capital(gods[kind].name)}, for ${KIND_WORD[kind].many}. ${(["small", "middle", "great"] as const).map((size) => `${capital(NAMES[DAEMONS[kind][size]].many)}: ${lower(askWords(kind, size))}`).join(" ")}`;
/** Who comes for a god, act by act, in the words of the offer. */
const comes = (kind: Kind): readonly string[] => COLLECTED.map((act) => `Act ${act}. On your road: ${comerWords(comerAt(d, kind, act, "road", false))} Beside the boss: ${comerWords(comerAt(d, kind, act, "gate", false))}`);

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

export const runParts: readonly OwnPart[] = [
  {
    title: "What a debt costs",
    lines: [
      "Only a blessing puts you in debt: you owe the god who gives it, in the act you took it in.",
      `For ${numberWord(FREE)} stops nobody comes. Then one plain fight in every row is his: his daemon stands at one of them, and his mark hangs over the others. The map shows all of it before you take the gift.`,
      "Beat his daemon there and the debt is gone. Go round him, and he stands beside the act's boss, one size bigger.",
    ],
  },
  ...KINDS.map((k): OwnPart => ({ title: `Who comes for ${gods[k].name}`, lines: comes(k) })),
  { title: "What sends them home", lines: ["Land it in one line, right in front of him. It counts for nobody who isn't there.", ...KINDS.map(pays)] },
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
  { title: "Debts in the last act", lines: [`Nobody stands there for a debt. Whoever collects in the last fight comes out in ${PARK_LEVEL.regular.owed} Block for each one you still owe, ${PARK_LEVEL.hard.owed} on Hard.`], act: LAST },
];
