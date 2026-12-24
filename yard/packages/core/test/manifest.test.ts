// A game's manifest (src/manifest.ts; docs/yard/harness/BUILD.md X1): one read, one error for an unknown id that lists
// the known ones, a missing part named, and a `--game` that is never read as the first game when it names another.

import { describe, expect, it } from "vitest";
import type { Game } from "../src/index.ts";
import { DEFAULT_GAME, ManifestError, clientOf, gameArg, gameIds, needPart, onCore, packUrl, parseManifest, readManifest, withoutGame } from "../node/manifest.ts";

const parse = (raw: unknown, exists: (p: string) => boolean = () => true) => parseManifest(raw, "toy", "yard/games/toy/game.json", "/repo", exists);
const toy = { id: "toy", title: "Toy", pack: { module: "yard/games/toy/content/src/index.ts", export: "toy" } };

describe("the manifests on the trunk", () => {
  it("hold the first game and the probe pack, and the first game is the default", () => {
    // `pnpm yard new` adds a game's manifest beside these: the trunk holds these two and any game started since.
    expect(gameIds()).toEqual(expect.arrayContaining(["four-dollars", "probe"]));
    expect(DEFAULT_GAME).toBe("four-dollars");
  });

  it("leave the first game where it was built: content-noir, docs/yard/noir and its art run", () => {
    const m = readManifest("four-dollars");
    expect(m.pack).toEqual({ module: "yard/packages/content-noir/src/index.ts", export: "noir" });
    expect(m.docs).toBe("docs/yard/noir");
    expect(m.art?.run).toBe("art-runs/yard-noir");
  });

  it("each name a module that exports its game", async () => {
    for (const id of gameIds()) {
      const m = readManifest(id);
      const game = ((await import(packUrl(m))) as Record<string, Game | undefined>)[m.pack.export];
      expect(game, id).toBeTypeOf("object");
      if (m.rules === "own") continue;
      expect(game?.content, id).toBeTypeOf("object");
      expect(game?.rules, id).toBeTypeOf("object");
    }
  });

  it("say which part a game lacks, and the first game has every one", () => {
    expect(() => needPart(readManifest("probe"), "wiki", "pnpm wiki:check")).toThrow("probe has no wiki: yard/games/probe/game.json names none, and pnpm wiki:check needs one");
    expect(() => needPart(readManifest("probe"), "client", "pnpm gfx")).toThrow(/probe has no client/);
    const first = readManifest("four-dollars");
    for (const part of ["story", "docs", "art", "client", "wiki", "trace"] as const) expect(needPart(first, part, "a test")).toBeDefined();
  });
});

describe("readManifest", () => {
  it("refuses an unknown id with one error that lists the known ones", () => {
    // An id no game will take: a game started on the trunk must not turn this test red.
    expect(() => readManifest("no-such-game")).toThrow(ManifestError);
    expect(() => readManifest("no-such-game")).toThrow(`no game 'no-such-game'; the games are ${gameIds().join(", ")}`);
    // Not a path into another folder.
    expect(() => readManifest("../games/four-dollars")).toThrow(/no game/);
  });
});

describe("parseManifest", () => {
  it("reads a manifest with only its pack", () => {
    const m = parse(toy);
    expect(m).toMatchObject({ id: "toy", title: "Toy", pack: toy.pack, root: "/repo" });
    expect(m.wiki).toBeUndefined();
  });

  it("keeps the hook sentence beside the title, and refuses an empty one (LN12)", () => {
    expect(parse({ ...toy, hook: "A toy wants its box back." }).hook).toBe("A toy wants its box back.");
    expect(parse(toy).hook).toBeUndefined();
    expect(() => parse({ ...toy, hook: "" })).toThrow("hook must be a non-empty string");
  });

  it("keeps the ids a game was served under before and its cover, for the site's shelf (docs/yard/site/DESIGN.md 3.2)", () => {
    expect(parse({ ...toy, formerly: ["old-toy"] }).formerly).toEqual(["old-toy"]);
    expect(() => parse({ ...toy, formerly: ["toy"] })).toThrow("formerly must be a list of other game ids");
    expect(() => parse({ ...toy, formerly: ["Old Toy"] })).toThrow("formerly must be a list of other game ids");
    expect(parse({ ...toy, cover: "yard/games/toy/cover.webp" }).cover).toBe("yard/games/toy/cover.webp");
    expect(() => parse({ ...toy, cover: "yard/games/toy/gone.webp" }, (p) => !p.endsWith("gone.webp"))).toThrow("its cover yard/games/toy/gone.webp does not exist");
  });

  it("keeps the picture that stands for the game in a tab, whether or not this checkout has it, and refuses a square that is none", () => {
    const icon = { picture: "art-runs/toy/head.webp", crop: [10, 20, 300], ground: "#8a2fb0" };
    expect(parse({ ...toy, icon }, (p) => !p.endsWith("head.webp")).icon).toEqual(icon);
    for (const wrong of ["art-runs/toy/head.webp", { ...icon, crop: [10, 20] }, { ...icon, crop: [10, 20, 0] }, { ...icon, ground: "violet" }, { ...icon, size: 32 }]) expect(() => parse({ ...toy, icon: wrong })).toThrow("icon must be { picture, crop?");
    expect(() => parse({ ...toy, icon: { picture: "/etc/head.webp" } })).toThrow("must be a path from the repository's root");
  });

  it("says when a game's rules are its own, and a tool that reads games on core refuses it by name", () => {
    const own = parse({ ...toy, rules: "own" });
    expect(() => onCore(own, "the text game")).toThrow('toy is played by its own rules (yard/games/toy/game.json: "rules": "own"), and the text game reads games on core');
    expect(onCore(parse(toy))).toMatchObject({ id: "toy" });
    expect(() => parse({ ...toy, rules: "core" })).toThrow('rules must be "own"');
  });

  it("refuses a key it does not know, so a misspelt part is never read as missing", () => {
    expect(() => parse({ ...toy, wikki: "yard/x.ts" })).toThrow("unknown key 'wikki'");
  });

  it("refuses an id that is not its folder's", () => {
    expect(() => parse({ ...toy, id: "four-dollars" })).toThrow("its id is \"four-dollars\", but its folder is 'toy'");
  });

  it("refuses a pack module that is not on disk", () => {
    expect(() => parse(toy, () => false)).toThrow("its pack module yard/games/toy/content/src/index.ts does not exist");
  });

  it("holds every path inside the repository: never absolute, never above it", () => {
    expect(() => parse({ ...toy, docs: "/srv/docs" })).toThrow(/docs .* must be a path from the repository's root/);
    expect(() => parse({ ...toy, trace: "yard/../../trace.txt" })).toThrow(/trace .* must be a path/);
  });
});

describe("clientOf", () => {
  it("reads the first game's client as a client with its own build, writing where it always wrote", () => {
    expect(clientOf(readManifest("four-dollars"))).toEqual({ kind: "app", dir: "yard/packages/client", dist: "yard/packages/client/dist" });
  });

  it("reads a module as a client the shell draws, built into the shell's folder for that game alone", () => {
    expect(clientOf(parse({ ...toy, client: "yard/games/toy/client/index.ts" }))).toEqual({ kind: "shell", module: "yard/games/toy/client/index.ts", dist: "yard/packages/shell/dist/toy" });
    expect(clientOf(parse({ ...toy, client: "yard/games/toy/client/index.tsx" }))?.kind).toBe("shell");
  });

  it("is null for a game with no client", () => {
    expect(clientOf(parse(toy))).toBeNull();
    expect(clientOf(readManifest("probe"))).toBeNull();
  });

  // Regression (2026-12-08, the X5 check): a manifest naming a client that is not on disk was read as a game with one.
  it("refuses a client that is not there, as it refuses a pack that is not there", () => {
    const only = (p: string) => p !== "yard/games/toy/client/index.tsx";
    expect(() => parse({ ...toy, client: "yard/games/toy/client/index.tsx" }, only)).toThrow("its client yard/games/toy/client/index.tsx does not exist");
    expect(clientOf(parse({ ...toy, client: "yard/games/toy/client/index.ts" }, only))?.kind).toBe("shell");
  });

  it("refuses a client that is neither a folder nor a TypeScript module", () => {
    expect(() => parse({ ...toy, client: "yard/games/toy/client.json" })).toThrow("client (yard/games/toy/client.json) must be a client's folder, or the .ts or .tsx module of a client the shell draws");
  });
});

describe("gameArg", () => {
  it("is the first game when --game is not given, and the game named when it is", () => {
    expect(gameArg(["--runs", "2"])).toBe("four-dollars");
    expect(gameArg(["--runs", "2", "--game", "probe"])).toBe("probe");
    expect(gameArg(["--game=stub"])).toBe("stub");
  });

  it("refuses --game with no id, and two games, never taking the last one silently", () => {
    expect(() => gameArg(["--game"])).toThrow("--game needs a game's id");
    expect(() => gameArg(["--game", "--runs"])).toThrow("--game needs a game's id");
    expect(() => gameArg(["--game", "stub", "--game=probe"])).toThrow("--game is given twice: stub, probe");
    expect(gameArg(["--game", "stub", "--game", "stub"])).toBe("stub");
  });

  it("leaves the rest of the arguments for a tool that takes no game", () => {
    expect(withoutGame(["--tag", "x", "--game", "probe", "--id", "y", "--game=stub"])).toEqual(["--tag", "x", "--id", "y"]);
  });
});
