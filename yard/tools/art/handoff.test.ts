// The art handoff (handoff.ts) on its fixture game, `kiln` (test-handoff/repo): every key the content, the art tables
// and the art checks name, and none besides; what each is; where it stands on disk; the finals no key names; and, run
// again on the content after a tuning round, a renamed key as renamed, not as one dropped and one added.
//
// Run: node_modules/.bin/vitest run --config tools/art/vitest.config.ts handoff.test.ts (from yard/). No picture is
// read: the finals are empty files.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { parseManifest } from "../../packages/core/node/manifest.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { fixtureManifest } from "../../harness/test/fixtures/games.ts";
import { parseName } from "./check/batch.ts";
import type { Handoff } from "./handoff.ts";
import { HANDOFF_JSON, HANDOFF_MD, handoffPage, writeHandoff } from "./handoff.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const FIXTURE = join(import.meta.dirname, "test-handoff", "repo");
const made: string[] = [];
afterAll(() => {
  for (const d of made) rmSync(d, { recursive: true, force: true });
});

/** A copy of the fixture's root, with `edit` applied to its files, and empty pictures at the paths given. */
function copy(pictures: readonly string[], edit: Readonly<Record<string, (s: string) => string>> = {}): { readonly root: string; readonly m: Manifest } {
  const top = testDir("yard-handoff-");
  made.push(top);
  const root = join(top, "repo");
  cpSync(FIXTURE, root, { recursive: true });
  for (const [file, f] of Object.entries(edit)) writeFileSync(join(root, file), f(readFileSync(join(root, file), "utf8")));
  for (const p of pictures) {
    mkdirSync(dirname(join(root, p)), { recursive: true });
    writeFileSync(join(root, p), "");
  }
  const shown = "yard/games/kiln/game.json";
  return { root, m: parseManifest(JSON.parse(readFileSync(join(root, shown), "utf8")), "kiln", shown, root, (p) => existsSync(join(root, p))) };
}

const FINALS = "art-runs/yard-kiln/final/glaze";
const RAW = "art-runs/yard-kiln/raw/glaze";
const CONTENT = "yard/games/kiln/content/index.ts";
const TABLES = "yard/games/kiln/art/tables.ts";
const AT = "2026-12-14T12:00:00.000Z";

const files = (h: Handoff): string[] => h.keys.map((k) => k.file);
const key = (h: Handoff, file: string) => h.keys.find((k) => k.file === file)!;

describe("the art handoff of a game", async () => {
  const before = copy([`${FINALS}/card.tongs.webp`, `${FINALS}/char.ash_wraith.idle.png`, `${FINALS}/logo.kiln.webp`, `${FINALS}/char.old_wraith.idle.webp`, `${RAW}/card.glaze.png`]);
  const out = join(before.root, "out");
  const first = await writeHandoff(before.m, { out, at: AT, commit: "aaaaaaa" });
  const h = first.handoff;

  it("lists every key the content, the tables and the checks name, and none besides", () => {
    expect(files(h)).toEqual([
      "bg.case.c1", "bg.case.c2", "bg.yard.ground", "bust.aunt",
      "card.bellows", "card.glaze", "card.tongs",
      "char.ash_wraith.attack", "char.ash_wraith.hit", "char.ash_wraith.idle",
      "char.cart_bellows.idle",
      "char.potter.attack", "char.potter.idle",
      "char.slag_king.attack", "char.slag_king.contact", "char.slag_king.hit", "char.slag_king.idle",
      "logo.kiln", "panel.collapse", "panel.dawn", "panel.intro_one", "relic.kiln_brick",
    ]);
    // Every key handed off is a name the art check places (the logo was `other` to it, and failed every part).
    expect(files(h).filter((f) => parseName(f).kind === "other")).toEqual([]);
  });

  it("says what each key is, in the game's own words and names", () => {
    expect(key(h, "relic.kiln_brick")).toMatchObject({ kind: "relic", what: "a keepsake", name: "Kiln Brick", checked: true });
    expect(key(h, "char.slag_king.contact")).toMatchObject({ kind: "pose", what: "a foe's pose (contact)", name: "The Slag King", pose: "contact", checked: true });
    expect(key(h, "char.potter.idle")).toMatchObject({ what: "the hero's pose (idle)", name: "Wren", named: ["tables"], checked: false });
    expect(key(h, "char.cart_bellows.idle")).toMatchObject({ what: "Bellows's piece on the stage (idle)", named: ["content"], checked: true });
    expect(key(h, "panel.intro_one")).toMatchObject({ kind: "panel", what: "the intro's first picture", subject: "a cold kiln in the rain", named: ["content", "tables"] });
    expect(key(h, "panel.dawn").what).toBe("a picture of act 1's closing");
    expect(key(h, "panel.collapse").what).toBe("a picture shown in the fight The Slag Pit");
    expect(key(h, "bg.case.c2")).toMatchObject({ kind: "place", name: "The Slag Pit", checked: true });
    expect(key(h, "logo.kiln")).toMatchObject({ kind: "logo", name: "Kiln", subject: "the word KILN in heavy slab letters over one small flame", clear: true });
  });

  it("gives each key its words or why it has none, and the canvas to paint", () => {
    expect(key(h, "card.tongs")).toMatchObject({ subject: "a pair of iron tongs lifting a glowing pot out of a kiln", waiting: null, size: [1536, 512], clear: false });
    expect(key(h, "card.glaze")).toMatchObject({ subject: null, waiting: "no brief in art/subjects/cards.json" });
    expect(key(h, "char.ash_wraith.hit").subject).toMatch(/^grey smoke in a man's shape, ember eyes\. Pose: /);
    expect(key(h, "char.slag_king.idle").waiting).toBe("no figure for slag_king in the art tables (cast)");
    expect(key(h, "bg.yard.ground")).toMatchObject({ subject: "a clay yard at dusk, kilns along the wall", size: [1672, 941] });
  });

  it("reads where each picture stands, from the repository's root, and the finals no key names", () => {
    expect(key(h, "card.tongs")).toMatchObject({ has: "final", final: `${FINALS}/card.tongs.webp` });
    expect(key(h, "char.ash_wraith.idle")).toMatchObject({ has: "final", final: `${FINALS}/char.ash_wraith.idle.png` });
    expect(key(h, "card.glaze")).toMatchObject({ has: "raw", final: null, raw: `${RAW}/card.glaze.png` });
    expect(key(h, "card.bellows")).toMatchObject({ has: "nothing", final: null, raw: null, standIn: null });
    expect(h.unclaimed).toEqual(["char.old_wraith.idle"]);
    expect(h).toMatchObject({ finals: FINALS, raws: RAW, packet: null, style: "glaze", since: null, scaffold: false });
    // Nothing in either file names the machine's folders.
    for (const f of [first.json, first.md]) expect(readFileSync(f, "utf8")).not.toContain(before.root);
  });

  it("writes a page a painter reads", () => {
    const page = readFileSync(join(out, HANDOFF_MD), "utf8");
    expect(page).toBe(handoffPage(h));
    expect(page).toContain(`A finished picture goes in \`${FINALS}/\``);
    expect(page).toContain("| `char.slag_king.contact` | a foe's pose (contact), checked | The Slag King |");
    expect(page).toContain("`char.old_wraith.idle`");
  });

  it("puts the owner's words about the world first, whole, and says when nobody has written them down", async () => {
    expect(handoffPage(h)).toContain("Ask the game's lead for them before you paint.");
    writeFileSync(join(before.root, "yard/games/kiln/own.md"), "# Kiln\n\n**His words about this world, whole.** Read first:\n\n> A kiln that eats what it bakes.\n>\n> Nothing in it is clean.\n\n**Its one tension:**\n");
    const page = handoffPage((await writeHandoff(before.m, { out: join(before.root, "told"), at: AT, commit: "aaaaaaa" })).handoff);
    expect(page).toContain("> A kiln that eats what it bakes.\n>\n> Nothing in it is clean.\n");
    expect(page.indexOf("A kiln that eats")).toBeLessThan(page.indexOf("## Where things are"));
  });

  it("run again on the same content, changes nothing", async () => {
    const again = await writeHandoff(before.m, { out, at: AT, commit: "aaaaaaa" });
    expect(again.handoff.since).toMatchObject({ added: [], dropped: [], renamed: [], reworded: [], finals: { gained: [], lost: [] } });
    expect(again.handoff.since?.from).toEqual({ file: `out/${HANDOFF_JSON}`, at: AT, commit: "aaaaaaa" });
  });

  it("after a tuning round, says each key renamed, dropped and added, and the finals gained and lost", async () => {
    // The round: Glaze Pot's id and Ash Wraith's change, their names kept; Bellows goes; Kiln Door comes; the yard's
    // place is keyed again with its scene kept; a final is painted for the renamed card; the old wraith's final goes.
    const after = copy([`${FINALS}/card.tongs.webp`, `${FINALS}/card.glaze_pot.webp`, `${FINALS}/char.ash_wraith.idle.png`, `${FINALS}/logo.kiln.webp`], {
      [CONTENT]: (s) =>
        s
          .replace('glaze: { id: "glaze", name: "Glaze Pot" },', 'glaze_pot: { id: "glaze_pot", name: "Glaze Pot" },')
          .replace('bellows: { id: "bellows", name: "Bellows" },', 'kiln_door: { id: "kiln_door", name: "Kiln Door" },')
          .replace('ash_wraith: { id: "ash_wraith"', 'ash_ghost: { id: "ash_ghost"'),
      [TABLES]: (s) => s.replace("ash_wraith: {", "ash_ghost: {").replace('"bg/yard/ground"', '"bg/yard/earth"'),
    });
    const next = await writeHandoff(after.m, { out: join(after.root, "out"), since: first.json, at: "2026-12-15T12:00:00.000Z", commit: "bbbbbbb" });
    const s = next.handoff.since!;
    expect(s.renamed).toEqual([
      { from: "bg.yard.ground", to: "bg.yard.earth", by: "subject" },
      { from: "card.glaze", to: "card.glaze_pot", by: "name" },
      { from: "char.ash_wraith.attack", to: "char.ash_ghost.attack", by: "name" },
      { from: "char.ash_wraith.hit", to: "char.ash_ghost.hit", by: "name" },
      { from: "char.ash_wraith.idle", to: "char.ash_ghost.idle", by: "name" },
    ]);
    expect(s.dropped).toEqual(["card.bellows", "char.cart_bellows.idle"]);
    expect(s.added).toEqual(["card.kiln_door"]);
    // The old wraith's idle is still painted under its old id: a final no key names now, so not gained or lost.
    expect(next.handoff.unclaimed).toEqual(["char.ash_wraith.idle"]);
    expect(s.finals).toEqual({ gained: ["card.glaze_pot"], lost: ["char.old_wraith.idle"] });
    expect(handoffPage(next.handoff)).toContain("`card.glaze` is now `card.glaze_pot` (the same name)");
  });
});

// A checkout that does not hold the art run (a sparse one) read every final as gone: 189 lost on the fourth game.
describe("the art handoff in a checkout without the art run", () => {
  it("is refused, saying where the run should be", async () => {
    const bare = copy([]);
    await expect(writeHandoff(bare.m, { out: join(bare.root, "out"), at: AT, commit: "ddddddd" })).rejects.toThrow(/^art-runs\/yard-kiln is not on disk in this checkout/);
  });
});

describe("the art handoff of a game whose content is the scaffold's", () => {
  it("lists no key, and says why", async () => {
    const top = testDir("yard-handoff-");
    made.push(top);
    const { handoff } = await writeHandoff(fixtureManifest("lamp-lit"), { out: top, at: AT, commit: "ccccccc" });
    expect(handoff).toMatchObject({ scaffold: true, keys: [], unclaimed: [] });
    expect(handoffPage(handoff)).toContain("still the scaffold's stand-in");
  });
});
