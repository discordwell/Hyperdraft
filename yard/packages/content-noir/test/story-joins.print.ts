// Prints every passage the story can tell, one per paragraph, for a writer to read by eye:
//   node packages/content-noir/test/story-joins.print.ts [act]

import { content } from "../src/index.ts";
import { noirStory } from "../src/story/index.ts";
import { everyJoin, prose } from "../src/story/joins.ts";

const only = process.argv[2] === undefined ? null : Number(process.argv[2]);
const acts = {
  cases: Object.fromEntries(Object.values(content.cases).map((c) => [c.id, c.act])),
  leads: Object.fromEntries(Object.values(content.leads).map((l) => [l.id, l.act])),
};
for (const j of everyJoin(noirStory, acts)) {
  if (only !== null && j.act !== only) continue;
  console.log(`[${j.act}] ${j.label}\n    ${prose(j.passage)}\n`);
}
