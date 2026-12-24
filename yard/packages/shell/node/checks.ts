// What only a page under test reads of a game's client: its scripted frames and its facts (src/hooks/checks.ts). A client
// imports them from the `facts.tsx` beside it as it does every other part. In a build that import gets a function for
// each instead, which fetches the file as a page opens with its hooks: in a game's first script they were 9 KB and more,
// and the owner's line brings 60 to 90 a second (2026-12-22). Node and the dev server read the file itself.

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { Plugin } from "vite";

const LATE = "\0yard-checks";

/** What a client's entry takes from the `facts.tsx` beside it, by name; none where it has no such import. */
const taken = (entry: string): readonly string[] => /^import \{([^}]*)\} from "\.\/facts\.tsx";/m.exec(entry)?.[1]!.split(",").map((n) => n.trim()).filter((n) => n !== "") ?? [];

/** Whether an entry's import of the file can be made a late one: it takes the two and nothing beside them. */
export const canBeLate = (entry: string): boolean => {
  const names = taken(entry);
  return names.length > 0 && names.every((n) => n === "facts" || n === "frames");
};

export function yardChecks(clientModule: string): Plugin {
  const file = join(dirname(clientModule), "facts.tsx");
  return {
    name: "yard-checks",
    enforce: "pre",
    apply: "build",
    resolveId: (id, importer) => {
      if (importer !== clientModule || resolve(dirname(importer), id) !== file) return null;
      if (canBeLate(readFileSync(clientModule, "utf8"))) return LATE;
      console.warn(`${clientModule} takes more than its facts and its frames from ./facts.tsx, so every player's page has them`);
      return null;
    },
    load: (id) => (id === LATE ? ["facts", "frames"].map((n) => `export const ${n} = () => import(${JSON.stringify(file)}).then((m) => m.${n});`).join("\n") : null),
  };
}
