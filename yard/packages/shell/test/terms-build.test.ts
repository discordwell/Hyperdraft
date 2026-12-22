// What a built client carries of its game's terms (node/terms.ts): the words that mark a sentence and fill a tooltip, and
// none of what only the wiki says, which the build writes beside the page (2026-12-22).

import { describe, expect, it } from "vitest";
import type { GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../wiki/src/registry.ts";
import type { TermsModule } from "../node/terms.ts";
import { yardTerms } from "../node/terms.ts";

const TERMS: GameTerms = {
  game: "tiny",
  names: ["Mud Pie"],
  terms: [{ id: "mud", name: "Mud", kind: "status", forms: ["Mud", "Muddy"], short: "Slows the next step.", page: ["Each step wears off one Mud."], rules: ["mud.wear"], makes: [{ kind: "card", id: "ditch" }], reads: [] }],
  questions: { "t:mud": [{ id: "clears", q: "What clears Mud?", a: "Rain does." }] },
  asks: { "t:mud": ["slowed"] },
};
const FILE = "/game/wiki/terms.ts";
const module: TermsModule = { file: FILE, exports: ["terms", "reading"], terms: TERMS };

type Hook = (id: string, importer?: string) => unknown;
const hooks = (file: string | null) => {
  const p = yardTerms(file, () => Promise.resolve(module));
  return { resolve: p.resolveId as unknown as Hook, load: p.load as unknown as (id: string) => Promise<string | null> };
};

describe("a game's terms in its built client", () => {
  it("are their words alone: the same marks and tooltips, and no line only the wiki says", async () => {
    const { resolve, load } = hooks(FILE);
    const id = resolve("../wiki/terms.ts", "/game/client/index.tsx") as string;
    const code = (await load(id))!;
    const light = JSON.parse(/^export const terms = (.*);$/m.exec(code)![1]!) as GameTerms;
    const marks = (t: GameTerms) => findTerms(compileTerms(t, "Tiny"), "Muddy boots, a Mud Pie and Mud.").map((h) => [h.start, h.end, h.term.name, h.term.short]);
    expect(marks(light)).toHaveLength(2);
    expect(marks(light)).toEqual(marks(TERMS));
    for (const said of ["Each step wears off", "What clears Mud", "slowed", "ditch", "mud.wear"]) expect(code).not.toContain(said);
  });

  it("leave the module's other exports to whoever takes one", async () => {
    const { resolve, load } = hooks(FILE);
    const id = resolve("../wiki/terms.ts", "/game/client/index.tsx") as string;
    expect(await load(id)).toContain(`export { reading } from "${FILE}";`);
    expect(resolve(FILE, id)).toEqual({ id: FILE, moduleSideEffects: false });
  });

  it("touch no other file, and nothing of a game without terms", async () => {
    const { resolve, load } = hooks(FILE);
    expect(resolve("./table.tsx", "/game/client/index.tsx")).toBeNull();
    expect(await load(FILE)).toBeNull();
    expect(hooks(null).resolve("../wiki/terms.ts", "/game/client/index.tsx")).toBeNull();
  });
});
