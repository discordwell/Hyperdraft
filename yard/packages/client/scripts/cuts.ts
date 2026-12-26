// Into which built file each module of the page goes. The site keeps a file in the browser for a year by its name, and a
// name is made of the file's own bytes: so a new build costs a player whoever changed, and nobody else. Three things
// make that true, and all three are here or named from here:
//
//  - files name each other plainly, and a map in the page's head says which file each is (`build.chunkImportMap`,
//    vite.config.ts). With the names' sums in them, one card's text renamed every file above it;
//  - what never changes (React, the two libraries of the stage) lies apart from what does, and of ours what belongs
//    together lies together, about thirty KB a file on the line;
//  - no two files ask for each other: they lie in layers, and a module goes down into the lowest file that asks for it.
//
// Only what the first scene is made of is cut here (PARTS); the rest is cut by the bundler, a file for each `import()`.

import type { Plugin } from "vite";

/** The modules a part of the page begins at (shared/app/parts.ts), in the order a player comes to them. */
const PARTS = {
  title: ["src/main.tsx"],
  game: ["src/game.tsx"],
  picture: ["src/stage/title.tsx"],
  opening: ["src/run/hub/Prologue.tsx"],
  scene: ["src/encounter/fight.ts", "src/stage/app.ts", "src/stage/parts.ts"],
} as const;
type Part = keyof typeof PARTS;

/** The files, the lowest layer first, each with the modules that wish to lie there: a wish holds for the part that reaches the module first. */
const FILES: readonly (readonly [name: string, part: Part | "lib", wish: RegExp])[] = [
  ["react", "lib", /\/node_modules\/(?:react|react-dom|scheduler)\/|^\0/],
  ["three", "lib", /\/node_modules\/three\//],
  ["pixi", "lib", /\/node_modules\//],
  ["signs", "title", /\/shared\/(?:theme\/(?:symbols|glyphs|skin)|ui\/(?:Sym|Tip)\b)/],
  ["front", "title", /./],
  ["rules-base", "game", /\/core\/src\/(?:mechanic|vocab|rng|view|run\/(?:economy|kit|deal|difficulty))\.ts$/],
  ["rules", "game", /\/core\/src\/(?!observe|tunings|parts|plan|deals|index|examples|engine\/step|run\/new-run)/],
  ["rules-told", "game", /\/(?:core|protocol)\/src\//],
  ["rooms", "game", /\/mechanics\/src\//],
  ["cards", "game", /\/content-noir\/src\/(?:cards|relics)\//],
  ["act1", "game", /\/content-noir\/src\/act1\//],
  ["act2", "game", /\/content-noir\/src\/act2\//],
  ["act3", "game", /\/content-noir\/src\/act3\//],
  ["city", "game", /\/(?:content-noir|wiki)\/src\/|\/games\//],
  ["pictures", "game", /\/client\/src\/(?:shared\/)?(?:assets|layout|theme)\//],
  ["sounds", "game", /\/audio\//],
  ["page", "game", /\/shared\/ui\//],
  ["run", "game", /./],
  // Two small things the wiki shares with the title's picture and the fight lie apart from both, or it waits for the 300 KB of them.
  ["lent", "picture", /\/shell\/src\/app\/held\.ts$/],
  ["lent", "scene", /\/wiki\/src\/meant\.ts$/],
  ["figures", "picture", /./],
  // What the opening shares with the fight under it lies apart from the fight, or its words wait for all of that.
  ["opening", "opening", /./],
  ["blows", "scene", /\/encounter\/fx\//],
  ["hand", "scene", /\/encounter\/(?:\w*[Hh]and|[Dd]rag|plan|target|[Aa]im|keys)/],
  ["fight", "scene", /\/encounter\//],
  ["stage", "scene", /./],
];
/**
 * What an index hands on and only a later part takes: the wiki's own pages, the examples, and of the drawing library what
 * hears and reads for a browser (its `browserAll`) and its two other ways to draw, on a canvas and by WebGPU, but for the
 * few of their modules that the way the stage draws shares. The bundler puts them where they are used.
 */
const LATER = new RegExp([
  /\/content-noir\/src\/(?:wiki|examples)\/|\/core\/src\/examples\/(?!run\.ts)|\/wiki\/src\/roles\.ts$/,
  /\/pixi\.js\/lib\/(?:events|accessibility|dom|utils\/browser\/is(?:Mobile|WebKit))\b|\/ismobilejs\//,
  /\/(?:renderers|batcher|graphics)\/canvas\/(?!.*(?:canUseNew|canvasUtils|GraphicsContextSystem|GraphicsPipe))|\/Canvas\w*MaskPipe\.mjs$/,
  /\/(?:renderers|batcher|graphics|mesh)\/gpu\/(?!.*(?:shader\/(?:BindGroup|GpuProgram|utils\/(?:extract|remove|generate(?:Gpu)?Layout))|StencilModes|calculateProjection|colorToUniform|getTextureBatch))/,
].map((r) => r.source).join("|"));
const NAMES = FILES.map(([name]) => name);

/** What the cut needs to know of a module: what it asks for at once. */
export type Asks = ReadonlyMap<string, readonly string[]>;

const begins = (id: string, ends: readonly string[]): boolean => ends.some((e) => id.endsWith(`/client/${e}`));

function reached(asks: Asks, ends: readonly string[]): ReadonlySet<string> {
  const all = new Set<string>();
  const todo = [...asks.keys()].filter((id) => begins(id, ends));
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) if (!all.has(id)) { all.add(id); todo.push(...(asks.get(id) ?? [])); }
  return all;
}

/** Each module's file. The module a part begins at has none, nor has one that no part reaches: each part's own script is the bundler's, and the first one says its own name (src/main.tsx). */
export function cut(asks: Asks): ReadonlyMap<string, string> {
  const [title, game, picture, opening, scene] = (["title", "game", "picture", "opening", "scene"] as const).map((p) => reached(asks, PARTS[p])) as [ReadonlySet<string>, ReadonlySet<string>, ReadonlySet<string>, ReadonlySet<string>, ReadonlySet<string>];
  const partOf = (id: string): Part | null => (title.has(id) ? "title" : game.has(id) ? "game" : !scene.has(id) ? null : picture.has(id) ? "picture" : opening.has(id) ? "opening" : "scene");
  const layer = new Map<string, number>();
  for (const id of asks.keys()) {
    const part = partOf(id);
    if (part !== null && !LATER.test(id)) layer.set(id, FILES.findIndex(([, of, wish]) => (of === "lib" || of === part) && wish.test(id)));
  }
  for (let moved = true; moved; ) {
    moved = false;
    for (const [id, at] of layer) for (const dep of asks.get(id) ?? []) if ((layer.get(dep) ?? -1) > layer.get(id)!) { layer.set(dep, at); moved = true; }
  }
  return new Map([...layer].filter(([id]) => !begins(id, Object.values(PARTS).flat())).map(([id, at]) => [id, NAMES[at]!]));
}

/** Files that ask for each other, round and round. */
export function rounds(asks: Asks): readonly (readonly string[])[] {
  const under = (from: string): ReadonlySet<string> => {
    const all = new Set<string>();
    const todo = [...(asks.get(from) ?? [])];
    for (let id = todo.pop(); id !== undefined; id = todo.pop()) if (!all.has(id)) { all.add(id); todo.push(...(asks.get(id) ?? [])); }
    return all;
  };
  const below = new Map([...asks.keys()].map((id) => [id, under(id)]));
  const seen = new Set<string>();
  return [...below].flatMap(([id, all]) => {
    if (!all.has(id) || seen.has(id)) return [];
    const round = [...all].filter((x) => below.get(x)?.has(id) === true);
    round.forEach((x) => seen.add(x));
    return [round];
  });
}

/** The bundler's part: which file a module goes into (`fileOf`, for the output's groups). The first script's name says that anything changed at all (the shell's node/build-file.ts). */
export function cuts(): Plugin & { readonly fileOf: (id: string) => string | null } {
  let files: ReadonlyMap<string, string> = new Map();
  return {
    name: "yard-cuts",
    apply: "build",
    fileOf: (id) => files.get(id) ?? null,
    buildEnd() {
      const asks = new Map<string, readonly string[]>();
      for (const id of this.getModuleIds()) asks.set(id, this.getModuleInfo(id)?.importedIds ?? []);
      files = cut(asks);
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        // The map lies in the page's head.
        delete bundle["importmap.json"];
        const asks = new Map(Object.values(bundle).flatMap((f) => (f.type === "chunk" ? [[f.fileName, f.imports] as const] : [])));
        for (const round of rounds(asks)) this.warn(`These files ask for each other, and one of them runs before what it needs: ${round.join(", ")}. A module of LATER may be in use in the first scene.`);
      },
    },
  };
}
