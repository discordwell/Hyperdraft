// The probe apply.ts runs in a child process, from a copy of the content in which each candidate string carries a tag
// (⟦n⟧): the census's own walk of the content (content.ts), printed as [key, text, kind] triples, so the parent reads
// which literal each key's text came from. Run only by apply.ts, from the probe's folder; it never reads the real content.

import { noir, noirStory } from "../../packages/content-noir/src/index.ts";
import { walkContent, walkNames, walkWiki } from "./content.ts";
import { Rows } from "./rows.ts";

const ctx = { rows: new Rows(), game: noir, story: noirStory, pics: { of: () => null, person: (id: string) => id } };
walkContent(ctx);
walkNames(ctx);
walkWiki(ctx);
process.stdout.write(JSON.stringify(ctx.rows.all.map((r) => [r.key, r.text, r.kind])));
