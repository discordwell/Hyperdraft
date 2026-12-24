// The story between cases (docs/yard/noir/bible/hub/office-and-city.md section 11), kept outside `game.content` so
// the content hash, every seed and trace, and saved games are unchanged. The client and the text game read `noirStory`
// through `tell` and `arrivalShow`.

import type { CaseId, LeadId } from "@yard/core";
import { packs } from "../acts.ts";
import { act1Cases, act1DaysOff, act1Leads, act1Story } from "./act1.ts";
import { act2Cases, act2DaysOff, act2Leads, act2Story } from "./act2.ts";
import { act3Cases, act3DaysOff, act3Leads, act3Story } from "./act3.ts";
import { channels, intro, opening } from "./channels.ts";
import type { Story } from "./types.ts";

const targets: Partial<Record<LeadId, readonly CaseId[]>> = {};
// From the acts' list, not ../index.ts, so the package index can re-export this module without an import cycle.
for (const lead of packs.flatMap((p) => p.leads)) {
  targets[lead.id] = lead.target.kind === "case" ? [lead.target.case] : lead.target.routes.map((r) => r.case);
}

export const noirStory: Story = {
  cases: [...act1Cases, ...act2Cases, ...act3Cases],
  leads: [...act1Leads, ...act2Leads, ...act3Leads],
  channels,
  daysOff: [...act1DaysOff, ...act2DaysOff, ...act3DaysOff],
  acts: [act1Story, act2Story, act3Story],
  opening,
  intro,
  targets,
};

export { INTRO_VERSION } from "./channels.ts";
export { tell, arrivalShow, howOf, pictureOf, canTell, caseStory, leadStory } from "./tell.ts";
export { cardWords, leadFace, sceneThatTold } from "./card.ts";
export type { CardWords } from "./card.ts";
export { found, foundIn, heard } from "./found.ts";
export { nameOf } from "./names.ts";
export type * from "./types.ts";
