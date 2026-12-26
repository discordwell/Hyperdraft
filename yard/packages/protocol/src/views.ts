// What a game's module holds for the page alone, read out of its view of the fight (core EncounterView.mech): the marks on
// a foe, and the sentences a page has under the pointer. A reader of text has nothing to point at, so they are told.

import type { EncounterView } from "@yard/core";
import type { Act, Thing } from "./page.ts";

/**
 * What a module marks a foe with as the fight stands, where its view has the marks by the foe's uid ({ foes: { "2": [...] } },
 * as Mothlight's does): the page draws them in the place of the bare trait. Regression (test players of Mothlight's,
 * 2026-12-25): "Hits half as hard if you end your turn with energy left" beside a blow of 9 was read as 4; its mark has
 * "With none: Snuff 18. With any: Snuff 9."
 */
type Mark = { readonly id: string; readonly title: string; readonly n: number | null; readonly says: string };

const isRecord = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);
const isMark = (x: unknown): x is Mark => isRecord(x) && "id" in x && "title" in x && typeof x["says"] === "string";

function marksOf(v: EncounterView, uid: number): readonly Mark[] {
  return Object.values(v.mech ?? {}).flatMap((view) => {
    const foes = isRecord(view) ? view["foes"] : undefined, marks = isRecord(foes) ? foes[String(uid)] : undefined;
    return Array.isArray(marks) ? marks.filter(isMark) : [];
  });
}

/**
 * How far a turn is to a wild for its different symbols, where a module's view has it ({ wild: { now, of, line } }, as the
 * first game's case has), and the sentence that says how one comes. Regression (the page of Harrow beside its text,
 * 2026-12-26): in 23 fights of 34 nothing said that four different symbols in one turn give a wild.
 */
export function wildIn(v: EncounterView): { readonly count: { readonly now: number; readonly of: number }; readonly line: string } | undefined {
  for (const view of Object.values(v.mech ?? {})) {
    const wild = isRecord(view) ? view["wild"] : undefined;
    if (isRecord(wild) && typeof wild["now"] === "number" && typeof wild["of"] === "number" && typeof wild["line"] === "string") return { count: { now: wild["now"], of: wild["of"] }, line: wild["line"] };
  }
  return undefined;
}

const markName = (m: Mark): string => (m.n === null ? m.title : `${m.title} ${m.n}`);

/** The lines a module has of its marks for the log's readers ("#2: Fears light"), which `rulesSaid` tells whole. */
export const marksLines = (v: EncounterView): ReadonlySet<string> => new Set(v.enemies.map((e) => `#${e.uid}: ${marksOf(v, e.uid).map(markName).join(", ")}`));

/**
 * A foe's traits, each as its mark has it now where it has one, and the marks that are no trait of its; not that it is just
 * in, which its move says. A blow that a module counts down to (a trait with `turns`) says how far off it is. Regression
 * (test players of Moult, 2026-12-25): "Your old claw: 40 damage, 5 times" stood on Loy from turn 1 with no word of when.
 */
export function rulesSaid(v: EncounterView, e: EncounterView["enemies"][number]): Thing[] {
  const traits = e.traits ?? [], marks = marksOf(v, e.uid);
  const plain = (t: (typeof traits)[number]): Thing => {
    const turns = "turns" in t && typeof t.turns === "number" ? t.turns : null;
    return turns === null ? { name: t.name, says: t.says } : { name: `${t.name}, in ${turns} ${turns === 1 ? "turn" : "turns"}`, says: t.says.replace(`${t.name}: `, "") };
  };
  return [
    ...traits.map((t) => ((m) => (m === undefined ? plain(t) : { name: markName(m), says: m.says }))(marks.find((m) => m.id === t.id))),
    ...marks.filter((m) => !traits.some((t) => t.id === m.id) && !(e.justIn && m.title === "Just in")).map((m) => ({ name: markName(m), says: m.says })),
  ];
}

/**
 * The sentences in the modules' views that no line of the text has: under an action's key those that say what it takes or
 * does, and the rest of how the fight stands. While a question is asked only its answers' are told. Regression (test
 * players of Only Skating and Moult, 2026-12-25): the Receiver's four prices were offered by their names alone, which cost
 * all three most of their health, and a foe due as turn 3 ends was told on turn 3.
 *
 * Left out, for it would be read as true now: what stands under a `payload`, which is what one play would do and is said in
 * its row; under a `state`, a thing that may be done with or gone, which the game's lines tell while it holds; beside a
 * `why`, a part of a card's own text that does nothing now; and what is no whole sentence.
 */
export type SaidInViews = { readonly stands: readonly string[]; readonly answers: ReadonlyMap<string, NonNullable<Act["takes"]>> };

const WHOLE = /^[\p{Lu}\d“].*[.!?]”?$/su;

export function saidInViews(v: EncounterView, text: string): SaidInViews {
  const stands = new Set<string>(), answers = new Map<string, NonNullable<Act["takes"]>>();
  const read = (x: unknown): void => {
    if (Array.isArray(x)) return x.forEach(read);
    if (!isRecord(x)) return;
    const { says, key, n, why, fatal, name } = x;
    if (x["payload"] !== undefined || typeof x["state"] === "string") return;
    if (typeof says === "string" && WHOLE.test(says) && why === undefined && !isMark(x)) {
      if (typeof key === "string" && key.includes(":")) answers.set(key, { says: `${says}${fatal === true ? " It is all the health you have." : ""}`, ...(typeof n === "number" && !new RegExp(`\\b${n}\\b`).test(says) ? { n } : {}) });
      else if (!text.includes(says.replace(/\.$/, ""))) stands.add(typeof name === "string" ? `${name}: ${says}` : says);
    }
    Object.values(x).forEach(read);
  };
  Object.values(v.mech ?? {}).forEach(read);
  return { stands: answers.size > 0 ? [] : [...stands], answers };
}
