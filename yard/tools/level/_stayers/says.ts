// says.ts : what the wiki writes of what these cases do as they close.
import { noir } from "../../../packages/content-noir/src/index.ts";
import { caseFacts } from "../../../packages/wiki/src/cases.ts";
for (const c of (caseFacts as any)(noir)) if (["the_funhouse", "around_the_block", "knock_three_times", "five_chairs"].includes(c.def.id)) console.log(c.def.id, "|", c.onClose, "|", JSON.stringify(c.scene ?? null).slice(0, 700));
