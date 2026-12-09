// The wiring check (`screen.wired`): a frame for every encounter of the acts a stage holds built, and every final of
// those acts named in the client's art table and drawn from its own file. Run on the scaffold's pack, the stub's.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../types.ts";
import wired, { type ArtAsked, type WiredCtx, type Wiring, finalAct, wiringFaults } from "../wired.check.ts";
import noFinals from "../../../plants/screen/wired-no-finals.plant.ts";
import noFrame from "../../../plants/screen/wired-no-frame.plant.ts";
import { firstCase, framesOf } from "../../../plants/screen/wired-base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import { game as scaffold } from "../../../scaffold/content/index.ts";
import { encounterTag } from "../../../../packages/shell/src/page.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot("stub")));
afterEach(() => t.remove());

const game = scaffold as unknown as Game;
const first = firstCase(game);
const enemy = game.content.cases[first as keyof typeof game.content.cases]!.enemies[0]!.enemy;
const card = Object.keys(game.content.cards).sort()[0]!;

/** An art table that draws each final from its own file, as a build serves it. */
const tableOf = (files: Readonly<Record<string, string>>, hero?: string): ArtAsked => ({
  picture: (key) => files[key.replaceAll("/", ".")] ?? null,
  figure: (art, pose) => files[`char.${art === "hero" ? hero : art.replace(/^enemy\//, "")}.${pose}`] ?? null,
  ...(hero === undefined ? {} : { hero }),
});

const finals = [`char.${enemy}.idle`, `card.${card}`, "char.player.idle"];
const drawn = { [`char.${enemy}.idle`]: `./assets/char.${enemy}.idle-B1x9_q2Z.webp`, [`card.${card}`]: `./assets/card.${card}-Qx81aZ_0.png`, "char.player.idle": "./assets/char.player.idle-Zz00aa11.webp" };
const wiring = (w: Partial<Wiring> = {}): Wiring => ({ frames: framesOf(game), framesFrom: "test frames", finals: { names: finals, from: "a test art run" }, art: tableOf(drawn, "player"), ...w });
const run = (w: Wiring, stage: string | null = "G4") => wired.run(game, { ...t.ctx, stage, wiring: w } as WiredCtx);

describe("the client template's frames", () => {
  it("tag a frame of an encounter with it, and script one for every encounter of the pack, at that encounter", async () => {
    // Loaded by name: the harness's project compiles no .tsx, and vitest runs the client template's module as it is.
    const facts = new URL("../../../scaffold/client/facts.tsx", import.meta.url).href;
    const templateFrames = ((await import(facts)) as { readonly frames: { scripted(): readonly { readonly id: string; readonly tags: readonly string[]; readonly save: unknown }[] } }).frames;
    const all = templateFrames.scripted();
    for (const c of Object.values(game.content.cases)) {
      const tagged = all.filter((f) => f.tags.includes(encounterTag(c.id)));
      expect(tagged.length, c.id).toBeGreaterThan(0);
      for (const f of tagged) expect((f.save as { screen: { enc: { caseId: string } } }).screen.enc.caseId, f.id).toBe(c.id);
    }
    expect(all.find((f) => f.id === "title")!.tags.some((x) => x.startsWith("case:"))).toBe(false);
    // As the check reads them: no encounter of the pack is without its frame.
    expect(framesOf(game).every((f) => all.some((x) => x.tags.includes(f.tags[1]!)))).toBe(true);
  });
});

describe("screen.wired", () => {
  it("passes a client that draws every final from its own file and a game with a frame for every encounter", async () => {
    const v = await run(wiring());
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/3 of 3 finals of acts 1 to 1 drawn from their own files/);
  });

  it("fails a final drawn as a stand-in, as another picture, or from one plate shared with another", async () => {
    const standIn = await run(wiring({ art: tableOf({ ...drawn, [`card.${card}`]: "data:image/svg+xml,<svg/>" }, "player") }));
    expect(faultsOf(standIn)).toEqual([`screen.wired-final card.${card}`]);
    const plate = "./assets/plate-Ab12Cd34.png";
    const shared = await run(wiring({ finals: { names: finals, from: "x" }, art: tableOf({ ...drawn, [`card.${card}`]: plate }, "player") }));
    expect(faultsOf(shared)).toEqual([`screen.wired-final card.${card}`]);
    // Two finals pointed at one of their files: the second loads the first's picture.
    const twice = await run(wiring({ art: tableOf({ ...drawn, "char.player.idle": drawn[`char.${enemy}.idle`]! }, "player") }));
    expect(faultsOf(twice)).toEqual(["screen.wired-final char.player.idle"]);
    // The hero not named as the table's hero: its final is asked of an enemy's key.
    const noHero = await run(wiring({ art: tableOf(drawn) }));
    expect(faultsOf(noHero)).toEqual(["screen.wired-final char.player.idle"]);
    expect(noHero.faults![0]!.fix).toMatch(/hero/);
  });

  // The HD check (2026-12-09): a final whose name has one part (`logo`) gives no call, and the check skipped it, so a
  // kept picture no page asks for passed.
  it("fails a final whose name gives no call, which no page can ask for", async () => {
    const v = await run(wiring({ finals: { names: [...finals, "logo"], from: "x" } }));
    expect(faultsOf(v)).toEqual(["screen.wired-final logo"]);
    expect(v.faults![0]!.message).toMatch(/gives no call/);
  });

  it("holds the acts the stage holds built: a later act's encounter and enemy are not held at the join, and are at the integration", async () => {
    const c = game.content.cases[first as keyof typeof game.content.cases]!;
    const later = { ...game, content: { ...game.content, cases: { ...game.content.cases, later: { ...c, id: "later", act: 2 } }, enemies: { ...game.content.enemies, ghoul: { ...game.content.enemies[enemy as keyof typeof game.content.enemies]!, id: "ghoul", acts: [2] } } } } as unknown as Game;
    const w = wiring({ finals: { names: [...finals, "char.ghoul.idle"], from: "x" } });
    expect(finalAct("char.ghoul.idle", later)).toBe(2);
    expect(faultsOf(await wired.run(later, { ...t.ctx, stage: "J1", wiring: w } as WiredCtx))).toEqual([]);
    expect(faultsOf(await wired.run(later, { ...t.ctx, stage: "F6", wiring: w } as WiredCtx))).toEqual(["screen.wired-frame later", "screen.wired-final char.ghoul.idle"]);
  });

  it("is undecided when the art run is named and not on disk, and reads frames alone for a game with none", async () => {
    expect((await run(wiring({ finals: { unread: "not on disk" }, art: null }))).state).toBe("undecided");
    const none = await run(wiring({ finals: { none: "no art run" }, art: null }));
    expect(none.state).toBe("pass");
    expect(none.evidence).toMatch(/finals: no art run/);
  });

  // The HD check (2026-12-09): the tag is the wiring seat's word. A reward page tagged with an encounter's case stood
  // for that encounter's frame, and the check passed an encounter that was never drawn.
  it("counts a frame for its encounter only when the frame's own facts draw a fight", async () => {
    const fight = baseFrameV2("fight");
    const between = baseFrameV2("between");
    const frames = Object.values(game.content.cases).map((c) => ({ ...(c.id === first ? between : fight), id: `enc-${c.id}`, tags: ["page:fight", encounterTag(c.id)] }));
    const v = await wired.run(game, { ...plantRoot(t.ctx, "forged-tag", frames), stage: "G4" });
    expect(faultsOf(v)).toEqual([`screen.wired-frame ${first}`]);
  });

  it("is blind with no frame facts", async () => {
    expect((await wired.run(game, { ...t.ctx, stage: "G4" })).state).toBe("blind");
  });

  for (const [plant, codes] of [
    [noFinals, [`screen.wired-final char.${enemy}.idle`, `screen.wired-final card.${card}`]],
    [noFrame, [`screen.wired-frame ${first}`]],
  ] as const)
    it(`fails its plant ${plant.id}`, async () => {
      const made = await plant.make(game, { ...t.ctx, stage: "G4" });
      const v = await wired.run(made.game, made.ctx);
      expect(v.state).toBe("fail");
      expect(faultsOf(v).sort()).toEqual([...codes].sort());
    });

  it("examines each encounter and each held final", async () => {
    const r = await wiringFaults(game, 1, wiring());
    expect(r.examined).toBe(Object.keys(game.content.cases).length + finals.length);
  });
});
