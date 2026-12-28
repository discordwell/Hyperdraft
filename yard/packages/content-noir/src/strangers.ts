// What the people of Harrow are called in a run that has not stood before them. The last night brings five of them back, in the
// courtroom or at the top of the Incline (act3/fights/five.ts), and a run may come there having met none but Ida.

import type { CaseDef, PersonDef, PersonId } from "@yard/core";
import { DOC, SORKIN_PERSON, TUESDAY } from "./act1/people.ts";
import { NELL, ROSA } from "./act2/people.ts";
import { packs } from "./acts.ts";
import { dayOffBuilding } from "./city/index.ts";
import { noirStory } from "./story/index.ts";

const WHAT_HE_IS: Readonly<Record<PersonId, string>> = {
  [NELL]: "a miner's wife",
  [DOC]: "a doctor",
  [ROSA]: "a barkeeper",
  [SORKIN_PERSON]: "a pawnbroker",
  [TUESDAY]: "an old hobo",
};

/** Whoever stands behind each shop's counter. */
const KEEPER: Readonly<Record<string, PersonId>> = { pawnshop: SORKIN_PERSON, gilded_bell: ROSA };

/** The last cases are what the names are for: nobody is met there. */
const last = packs.at(-1)!.act.act;
const cases: readonly CaseDef[] = packs.flatMap((p) => p.cases).filter((c) => !(c.act === last && c.tier === "boss"));
const standsIn = (c: CaseDef, who: PersonId): boolean =>
  [...c.people, ...c.beats.flatMap((b) => b.people ?? [])].some((p) => p.who === who) || noirStory.cases.some((s) => s.case === c.id && s.speaker === `bust/${who}`);

/** Everybody a picture may show, and what he is called until this run has stood before him: in a case, at the office, or in his shop. */
export const people: readonly PersonDef[] = packs.flatMap((p) => p.people).map((p) => {
  const as = WHAT_HE_IS[p.id];
  if (as === undefined) return p;
  const callers = packs.flatMap((x) => x.callers ?? []).filter((c) => c.by === `bust/${p.id}`);
  return { ...p, unmet: { as, cases: cases.filter((c) => standsIn(c, p.id)).map((c) => c.id), callers: callers.map((c) => c.id), keeps: packs.map((x) => x.act.act).filter((a) => KEEPER[dayOffBuilding(a, "fence")] === p.id) } };
});
