// The research checks (asks T1-tools and T1-entries-check, 2026-12-10): T1's gate over a game's research folder, and
// the game's words held to its list of what belongs to one work and to its entries file. On the fixture research
// folder (plants/research/fixture) and the stub game's words: no test here reads a live game. The tools' own tests,
// yard/tools/research/test_tools.py, run here too, so `pnpm game` runs them.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadRegistry } from "../checks/registry.ts";
import entries from "../checks/research/entries.check.ts";
import entriesList from "../checks/research/entries-list.check.ts";
import names from "../checks/research/names.check.ts";
import namesList from "../checks/research/names-list.check.ts";
import { FIXTURE, type ResearchCtx, asMeasured, gameNames, gameWords } from "../checks/research/run.ts";
import tags from "../checks/research/tags.check.ts";
import type { Ctx, Game, Plant } from "../checks/types.ts";
import type { LedgerRow } from "../ledger/schema.ts";
import listedName from "../plants/research/listed-name.plant.ts";
import shortReferences from "../plants/research/short-references.plant.ts";
import titledName from "../plants/research/titled-name.plant.ts";
import unknownEntry from "../plants/research/unknown-entry.plant.ts";
import unresolvedCitation from "../plants/research/unresolved-citation.plant.ts";
import unknownReader from "../plants/research/unknown-reader.plant.ts";
import missingCitedFile from "../plants/research/missing-cited-file.plant.ts";
import unsettledEntry from "../plants/research/unsettled-entry.plant.ts";
import untaggedClaim from "../plants/research/untagged-claim.plant.ts";
import referencesEdited from "../plants/research/references-edited.plant.ts";
import addressInSources from "../plants/research/address-in-sources.plant.ts";
import addressInData from "../plants/research/address-in-data.plant.ts";
import bareTag from "../plants/research/bare-tag.plant.ts";
import commonWordMatch from "../plants/research/common-word-match.plant.ts";
import ownerOffForm from "../plants/research/owner-off-form.plant.ts";
import carriedCitation from "../plants/research/carried-citation.plant.ts";
import unjudgedName from "../plants/research/unjudged-name.plant.ts";
import unsearchedName from "../plants/research/unsearched-name.plant.ts";
import unheldQuestion from "../plants/research/unheld-question.plant.ts";
import namesSearched from "../checks/research/names-searched.check.ts";

const YARD = resolve(import.meta.dirname, "..", "..");
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "x", contentHash: "x", commit: "x", load: 0 };
const NO_GAME = {} as Game;
/** The stub game: a fixed game with no documents, so a plant starts from the fixture research folder. */
const base: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: YARD, stamp, workers: 1, plant: null };
const withResearch = (research: NonNullable<ResearchCtx["research"]>): ResearchCtx => ({ ...base, research });

const made: string[] = [];
afterAll(() => {
  for (const d of made) rmSync(d, { recursive: true, force: true });
});
/** A copy of the fixture research folder, to change. */
function fixtureCopy(): string {
  const dir = join(mkdtempSync(join(tmpdir(), "yard-research-test-")), "research");
  made.push(resolve(dir, ".."));
  cpSync(FIXTURE, dir, { recursive: true });
  return dir;
}
const planted = async (p: Plant) => {
  const { ctx } = await p.make(NO_GAME, base);
  const dir = (ctx as ResearchCtx).research?.dir;
  if (dir !== undefined && dir !== FIXTURE) made.push(resolve(dir, ".."));
  return ctx;
};

describe("research.tags, T1's gate", () => {
  it("passes a research folder whose every claim is tagged and whose 40 references are measured", async () => {
    const v = await tags.run(NO_GAME, withResearch({ dir: FIXTURE }));
    expect(v.faults ?? []).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toBe("3 files (research.md and the readers its table names): 9 blocks, 3 citations, nothing listed; 7 data files searched for addresses; 40 references measured (40 pictures, 0 failed), against 40");
  });

  it("fails each of its plants: an untagged claim, an unresolved citation, 39 references, an edited record, an address in a data file, a bare tag, a list's common word and off-form owner", async () => {
    for (const [p, codes] of [
      [untaggedClaim, ["research.untagged"]],
      [unresolvedCitation, ["research.unresolved"]],
      [unknownReader, ["research.unresolved"]],
      [missingCitedFile, ["research.unresolved"]],
      [shortReferences, ["research.references-short"]],
      [referencesEdited, ["research.references-edited"]],
      [addressInSources, ["research.address", "research.address"]],
      [addressInData, ["research.address", "research.address"]],
      [bareTag, ["research.bare-tag"]],
      [commonWordMatch, ["research.belongs-lint"]],
      [ownerOffForm, ["research.belongs-lint"]],
      [carriedCitation, ["research.unresolved"]],
      [unjudgedName, ["research.names-unsearched"]],
      [unheldQuestion, ["research.question"]],
    ] as const) {
      const v = await tags.run(NO_GAME, await planted(p));
      expect(v.state, p.id).toBe("fail");
      expect(v.faults?.map((f) => f.code), p.id).toEqual(codes);
    }
    const edited = await tags.run(NO_GAME, await planted(referencesEdited));
    expect(edited.faults![0]!.message).toMatch(/its seal does not match/);
    const sources = await tags.run(NO_GAME, await planted(addressInSources));
    // In the list, and in the record measured from it.
    expect(sources.faults!.map((f) => [f.path.replace(/^.*\/research\//, "").replace(/:\d+$/, ""), f.message])).toEqual([
      ["references/references.json", "address: commons.wikimedia.org"],
      ["references/sources.json", "address: commons.wikimedia.org"],
    ]);
    const data = await tags.run(NO_GAME, await planted(addressInData));
    expect(data.faults!.map((f) => f.path.replace(/^.*\/research\//, "").replace(/:\d+$/, ""))).toEqual(["belongs/planted.json", "engine/deep/census.json"]);
    expect((await tags.run(NO_GAME, await planted(commonWordMatch))).faults![0]!.message).toMatch(/match 'train' is a common word alone/);
    expect((await tags.run(NO_GAME, await planted(ownerOffForm))).faults![0]!.message).toMatch(/owner 'Games Workshop' is in none of shape B's forms/);
    const short = await tags.run(NO_GAME, await planted(shortReferences));
    expect(short.faults![0]!.message).toBe("39 references measured; the research stage measures 40 (the limit research.references)");
  });

  it("fails a claim after a block's last tag, an address, a reader file research.md names that is not there, and no research.md", async () => {
    const dir = fixtureCopy();
    const genre = join(dir, "genre.md");
    writeFileSync(genre, readFileSync(genre, "utf8").replace("with a throw [read R1].", "with a throw [read R1]. So do most others.").replace("| English Wikipedia |", "| en.wikipedia.org |"));
    writeFileSync(join(dir, "research.md"), readFileSync(join(dir, "research.md"), "utf8").replace("| belongs |", "| comedy | `comedy.md` | Comedy |\n| belongs |"));
    const v = await tags.run(NO_GAME, withResearch({ dir }));
    expect(v.faults?.map((f) => `${f.code} ${f.message}`)).toEqual([
      "research.untagged-tail untagged tail: So do most others.",
      "research.address address: en.wikipedia.org",
      "research.missing missing: a reader file research.md names",
    ]);
    writeFileSync(join(dir, "research.md"), readFileSync(join(dir, "research.md"), "utf8").replace("| Short name | File | Subject |", "| Name | Where | Subject |"));
    expect((await tags.run(NO_GAME, withResearch({ dir }))).faults?.map((f) => f.code)).toEqual(["research.unresolved", "research.unresolved", "research.no-readers"]);
    rmSync(join(dir, "research.md"));
    expect((await tags.run(NO_GAME, withResearch({ dir }))).faults?.map((f) => f.code)).toEqual(["research.no-research"]);
  });

  it("fails a picture its source list names that was not measured, and a folder with no measured references", async () => {
    const dir = fixtureCopy();
    const file = join(dir, "references", "references.json");
    const m = JSON.parse(readFileSync(file, "utf8")) as { failed: unknown[] };
    writeFileSync(file, JSON.stringify({ ...m, failed: [{ ref: "fixture-41", source: "File:Gone.jpg", error: "404" }] }));
    expect((await tags.run(NO_GAME, withResearch({ dir }))).faults?.map((f) => f.code)).toEqual(["research.picture-failed", "research.references-edited"]);
    asMeasured(dir);
    expect((await tags.run(NO_GAME, withResearch({ dir }))).faults?.map((f) => f.code)).toEqual(["research.picture-failed"]);
    rmSync(file);
    expect((await tags.run(NO_GAME, withResearch({ dir }))).faults?.map((f) => f.code)).toEqual(["research.no-references"]);
  });
});

// Gap HW-7 (2026-12-13): the fourth game's story named a hand "Bob Wire" and the sixth's a cook "Gristle the Cook",
// names of existing works only a referee reading by hand found.
describe("research.names-searched, T2's gate", () => {
  it("passes names the research searched and judged, and the game's own word", async () => {
    const names = [
      { where: "yard/games/planted/game.json title", text: "Orbit Keeper" },
      { where: "yard/games/planted/bible/story.ts places[0].name", text: "Snare Hall" },
      { where: "yard/games/planted/bible/story.ts cast[0].name", text: "the keeper" },
    ];
    const v = await namesSearched.run(NO_GAME, withResearch({ dir: FIXTURE, names }));
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    expect(v.evidence).toMatch(/^3 names the story proposes \(the title and the bible's\), held to 2 searched names of .*names\/searched\.json: every one searched and judged$/);
  });

  it("fails its plant, a name in no row, with the command that searches it", async () => {
    const v = await namesSearched.run(NO_GAME, await planted(unsearchedName));
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => [f.code, f.path, f.message])).toEqual([["research.name-unsearched", "yard/games/planted/bible/story.ts cast[2].name", "Bob Wire: not searched against existing works"]]);
    expect(v.faults![0]!.fix).toMatch(/names\.py search --dir .* "Bob Wire"/);
  });

  it("reads the stub game's title, and fails it while the fixture holds no row for it", async () => {
    const v = await namesSearched.run(NO_GAME, { ...base, research: { dir: FIXTURE } } as ResearchCtx);
    expect(v.faults?.map((f) => [f.code, f.path])).toEqual([["research.name-unsearched", "yard/games/stub/game.json title"]]);
  });
});

describe("the names and entries checks, over a game's words", () => {
  it("read the stub's bible, pack and client words, its string literals and JSX text and never a comment", async () => {
    const { items, places } = await gameWords(base);
    // The stub's terms live where every game's do, yard/games/stub/wiki/terms.ts (the YARD kit's registry).
    expect(places).toEqual(["yard/harness/scaffold/content", "yard/games/stub/wiki", "yard/harness/scaffold/client"]);
    expect(items.length).toBeGreaterThan(20);
    expect(items.every((i) => /^yard\/(harness\/scaffold\/(content|client)|games\/stub\/wiki)\/[^:]+:\d+$/.test(i.where))).toBe(true);
    // The pack's head comment is the code's: no run of words holds it.
    const comment = readFileSync(join(YARD, "harness/scaffold/content/index.ts"), "utf8").split("\n")[0]!.replace(/^\/\/\s*/, "").slice(0, 40);
    expect(comment.length).toBeGreaterThan(20);
    expect(items.some((i) => i.text.includes(comment))).toBe(false);
  });

  // Regression (asks T2-names-parity-row, the fourth and sixth games, 2026-12-13): a parity table's name for a line,
  // which bible/screens.json's mark must spell as the table does ("Neow (run start)", "Create-A-Skater"), was listed
  // against the research's rows as if the game had chosen it.
  it("read a screen list's marks for their why and never their table's name for the line", async () => {
    const root = join(mkdtempSync(join(tmpdir(), "yard-research-marks-")), "repo");
    made.push(resolve(root, ".."));
    cpSync(join(YARD, "harness/scaffold"), join(root, "yard/harness/scaffold"), { recursive: true });
    mkdirSync(join(root, "yard/games/stub/bible"), { recursive: true });
    const marks = { marks: [{ table: "yard/harness/reference/parity.json", screen: "Neow (run start)", mark: "changed", why: "a keeper greets the run" }] };
    writeFileSync(join(root, "yard/games/stub/bible/screens.json"), JSON.stringify(marks));
    const { items } = await gameWords({ ...base, root: join(root, "yard") });
    expect(items.filter((i) => i.where.startsWith("yard/games/stub/bible/screens.json"))).toEqual([{ where: "yard/games/stub/bible/screens.json marks[0].why", text: "a keeper greets the run" }]);
  });

  it("pass the stub's own words against the fixture's list and entries file", async () => {
    for (const c of [names, namesList, entries, entriesList]) {
      const v = await c.run(NO_GAME, withResearch({ dir: FIXTURE }));
      expect(v.state, c.id).toBe("pass");
      expect(v.entries ?? [], c.id).toEqual([]);
      expect(v.examined, c.id).toBeGreaterThan(20);
    }
  });

  it("list a name on the list with its use instead before the integration, fail it there, and pass the hero's own word", async () => {
    const ctx = await planted(listedName);
    const list = await namesList.run(NO_GAME, ctx);
    expect(list.state).toBe("pass");
    expect(list.entries).toEqual([{ path: "yard/games/planted/bible/story.ts:4: Wurm Games (a company (Wurm Inc), capture-2); use instead: the hero's own show" }]);
    const gate = await names.run(NO_GAME, ctx);
    expect(gate.state).toBe("fail");
    expect(gate.faults?.map((f) => [f.code, f.path, f.message])).toEqual([["research.name-on-the-list", "yard/games/planted/bible/story.ts:4", "Wurm Games (a company (Wurm Inc), capture-2); use instead: the hero's own show"]]);
  });

  it("list an unsettled entry and an entry the file lacks, fail both at the integration, and pass a usable one", async () => {
    for (const [p, said] of [
      [unsettledEntry, "yard/games/planted/bible/story.ts:7: XQ-173: unsettled: [read: the record] one picture of unknown licence"],
      [unknownEntry, "yard/games/planted/bible/story.ts:9: XQ-5000: not in the entries file"],
    ] as const) {
      const ctx = await planted(p);
      expect((await entriesList.run(NO_GAME, ctx)).entries?.map((e) => e.path), p.id).toEqual([said]);
      const gate = await entries.run(NO_GAME, ctx);
      expect(gate.state, p.id).toBe("fail");
      expect(gate.faults?.map((f) => `${f.path}: ${f.message}`), p.id).toEqual([said]);
    }
  });

  // Regression (ask T2-entry-titles, the third game's story stage, 2026-12-10): a villain named "the Doorman", the title
  // of an entry of the wiki the game draws on, passed both the names and the entries checks.
  it("list a name that is a title on the research's list before the integration, fail it there, and pass a name that holds only a title's word", async () => {
    const ctx = await planted(titledName);
    const said = 'the Doorman is the title "The Doorman" (XQ-303; the fixture\'s wiki, its series index page "Series I", read 2026-12-10)';
    const list = await namesList.run(NO_GAME, ctx);
    expect(list.state).toBe("pass");
    expect(list.entries).toEqual([{ path: `yard/games/planted/bible/story.ts cast[1].name: ${said}` }]);
    const gate = await names.run(NO_GAME, ctx);
    expect(gate.state).toBe("fail");
    expect(gate.faults?.map((f) => [f.code, f.path, f.message])).toEqual([["research.name-is-a-title", "yard/games/planted/bible/story.ts cast[1].name", said]]);
  });

  it("read a game's names from its manifest, its pack's names and titles and its client's name and title properties", async () => {
    const { items, places, blind } = await gameNames(null, base);
    expect(blind).toEqual([]);
    expect(places).toEqual(["yard/games/stub/game.json", "yard/harness/scaffold/content/index.ts", "yard/harness/scaffold/client"]);
    expect(items[0]).toEqual({ where: "yard/games/stub/game.json title", text: "Stub" });
    expect(items.some((i) => /^yard\/harness\/scaffold\/content\/index\.ts content\.enemies\.[^.]+\.name$/.test(i.where))).toBe(true);
    expect(items.some((i) => /^yard\/harness\/scaffold\/client\/[^:]+:\d+$/.test(i.where))).toBe(true);
    // A sentence of the story is not a name: only `name` and `title` strings are read.
    expect(items.every((i) => i.text.length <= 80)).toBe(true);
  });

  it("ask nothing of a game that keeps no list and no entries file", async () => {
    const dir = fixtureCopy();
    rmSync(join(dir, "belongs"), { recursive: true });
    rmSync(join(dir, "entries"), { recursive: true });
    rmSync(join(dir, "titles"), { recursive: true });
    const words = [{ where: "x:1", text: "Wurm Games and XQ-5000" }];
    for (const c of [names, entries]) {
      const v = await c.run(NO_GAME, withResearch({ dir, words }));
      expect([v.state, v.examined], c.id).toEqual(["pass", 0]);
      expect(v.evidence, c.id).toMatch(/keeps no/);
    }
  });
});

describe("a check that holds a game's rows", () => {
  const row = (id: string, holder: LedgerRow["holder"], scope: LedgerRow["scope"] = "game:orbit"): LedgerRow => ({ id, date: "2026-12-10", quote: "", rule: "A rule of one sentence for a test.", mark: "instruction", binding: "kept", scope, holder, proposed: [] });

  it("takes every row of a game's own that names it as holder, and no every-game row or another check's", async () => {
    const rows = [row("LN1-a", { kind: "check", id: "research.names" }), row("LN1-b", { kind: "check", id: "research.entries" }), row("P1", { kind: "check", id: "research.names" }, "every-game")];
    const r = await loadRegistry({ dir: resolve(YARD, "harness"), rows, targets: {} });
    expect(r.checks.get("research.names")?.rows).toEqual(["LN1-a"]);
    expect(r.checks.get("research.entries")?.rows).toEqual(["LN1-b"]);
    expect(r.checks.get("research.tags")).toBeUndefined(); // its own rows, L80 and L32, are not in this toy ledger
  });
});

describe("the research tools' own tests", () => {
  for (const file of ["test_tools.py", "test_refs.py", "test_names.py"])
    it(`pass (yard/tools/research/${file})`, () => {
      const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-B", join(YARD, "tools", "research", file)], { encoding: "utf8" });
      expect(r.status, r.stderr.split("\n").slice(-30).join("\n")).toBe(0);
      expect(r.stderr).toMatch(/Ran \d+ tests/);
    });
});
