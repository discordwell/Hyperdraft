// What the image prompts promise a painter, read from the jobs the catalog
// writes: the detective in the owner's tan coat with one tie, each character's
// facing, one pose rule for bosses, objects drawn as objects, and card and
// relic subjects taken from the picture briefs. The client's catalog test
// (packages/client/test/assets/catalog.test.ts) covers rows, cast and status.
//
// Run: pnpm exec vitest run --config tools/art/vitest.config.ts (from yard/).

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "../../packages/content-noir/src/index.ts";
import { buildCatalog } from "../../packages/client/src/shared/assets/catalog.ts";
import type { EnemyDef } from "../../packages/core/src/index.ts";
import { STORY_PATH, packetPath, readSubjects } from "./catalog.ts";
import type { ArtPaths, Job, Subjects } from "./jobs.ts";
import { buildArtCatalog, enemyPose } from "./jobs.ts";
import { SKINS, readPacket } from "./packets.ts";
import { readStory } from "./story.ts";

const content = noir.content;
const rows = buildCatalog(content);
const story = readStory(STORY_PATH);
const enemies = Object.values(content.enemies) as readonly EnemyDef[];

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "yard-art-c-"));
}
function tempPaths(): ArtPaths {
  const root = tempDir();
  const p = { jobsDir: join(root, "catalog"), rawDir: join(root, "raw"), finalDir: join(root, "final"), lockedDir: join(root, "locked") };
  for (const d of Object.values(p)) mkdirSync(d, { recursive: true });
  return p;
}
const catalogC = (subjects?: Subjects) => buildArtCatalog({ content, rows, story, recipe: readPacket("C", packetPath("C")), paths: tempPaths(), ...(subjects === undefined ? {} : { subjects }) });
const cat = catalogC();
const all: readonly Job[] = [...cat.sheets, ...cat.jobs];
const job = (key: string): Job => {
  const j = all.find((x) => x.key === key);
  if (j === undefined) throw new Error(`no job ${key}`);
  return j;
};
const poseLine = (j: Job): string => j.prompt.split("\n").find((l) => l.startsWith("Pose: ")) ?? "";

describe("the detective (owner 2026-12-03: style C's dusty tan coat)", () => {
  it("wears the tan overcoat and Act 1's tie alone in his sheet, poses and bust", () => {
    for (const j of all.filter((x) => x.key === "sheet/augie" || x.key.startsWith("char/augie/") || x.key === "bust/augie")) {
      expect(j.prompt, j.key).toContain("A dusty tan overcoat a size too big");
      expect(j.prompt, j.key).not.toMatch(/charcoal (over)?coat/i);
      expect(j.prompt, j.key).toContain("A loosened dried-blood red tie.");
      expect(j.prompt, j.key).not.toContain("bottle green");
      // The small asymmetric details the story names, placed for the painter.
      expect(j.prompt, j.key).toContain("left hand only; his right hand is bare");
      expect(j.prompt, j.key).toContain("mismatched brass police button is the top button in the row of buttons down his right front edge");
    }
  });

  it("gives each act its own tie and refuses an act the story does not colour", () => {
    expect(story.augieLook(2)).toContain("A loosened bottle green tie.");
    expect(story.augieLook(3)).toContain("A loosened lamp gold tie.");
    expect(() => story.augieLook(4)).toThrow(/no colour for Act 4/);
  });
});

describe("which way every character faces", () => {
  it("draws the detective facing screen-right and every enemy facing screen-left, sheets and poses alike", () => {
    expect(job("sheet/augie").prompt).toContain("in profile facing screen-right");
    for (const j of cat.jobs.filter((x) => x.key.startsWith("char/augie/"))) expect(poseLine(j), j.key).toMatch(/facing screen-right\.$/);
    for (const def of enemies.filter((d) => d.id !== "debtor")) {
      expect(job(`sheet/${def.id}`).prompt, def.id).toContain("in profile facing screen-left");
      const poses = cat.jobs.filter((x) => x.key.startsWith(`char/${def.id}/`));
      expect(poses.length, def.id).toBeGreaterThan(0);
      for (const j of poses) {
        expect(poseLine(j), j.key).toMatch(/facing screen-left/);
        expect(poseLine(j), j.key).not.toMatch(/facing screen-right/);
      }
    }
  });
});

describe("the pose rule a boss and every other enemy share with the stage", () => {
  it("gives a boss attack1 and attack2 from two different striking moves and no attack, and every other enemy one attack", () => {
    for (const def of enemies.filter((d) => d.id !== "debtor")) {
      const has = (pose: string): boolean => cat.jobs.some((j) => j.key === `char/${def.id}/${pose}`);
      if (def.role === "boss") {
        expect([has("attack"), has("attack1"), has("attack2"), has("defeat")], def.id).toEqual([false, true, true, true]);
        const move = (pose: string): string => /the move called "([^"]+)"/.exec(poseLine(job(`char/${def.id}/${pose}`)))![1]!;
        expect(move("attack1"), def.id).not.toBe(move("attack2"));
      } else {
        expect([has("attack"), has("attack1"), has("attack2"), has("defeat")], def.id).toEqual([true, false, false, false]);
      }
    }
    expect(() => enemyPose(content.enemies["ragman" as keyof typeof content.enemies] as EnemyDef, "attack")).toThrow(/no pose "attack"/);
    expect(() => enemyPose(content.enemies["goon" as keyof typeof content.enemies] as EnemyDef, "attack1")).toThrow(/no pose "attack1"/);
  });

  it("draws a boss's defeat without blood", () => {
    // Pilot 3: "beaten and collapsed" drew the Ragman bleeding from the cheek, mouth and knuckles.
    const defeats = cat.jobs.filter((j) => j.key.endsWith("/defeat"));
    expect(defeats.length).toBeGreaterThan(0);
    for (const j of defeats) {
      expect(poseLine(j), j.key).toContain("with no blood, cuts or wounds");
      expect(poseLine(j), j.key).not.toMatch(/\bbeaten\b/);
    }
  });

  it("shows a striking move in an attack pose, not the first move in the pattern", () => {
    // The Mugger opens with Size Up (Grit) and strikes with Swing; the Ragman opens by calling a Debtor.
    expect(poseLine(job("char/mugger/attack"))).toContain('"Swing"');
    expect(poseLine(job("char/ragman/attack1"))).toContain('"Hooked Pole"');
    expect(poseLine(job("char/ragman/attack2"))).toContain('"Foreclose"');
  });
});

describe("a character as a painter reads it", () => {
  it("says what each enemy is in plain words and how style C paints them, after the story's look", () => {
    expect(job("sheet/nightbird").prompt).toContain("a nightbird, a woman who works the night streets.");
    expect(job("sheet/jungle_buzzard").prompt).toContain("a hobo");
    expect(job("sheet/yard_bull").prompt).toContain("a railroad policeman");
    expect(cat.notes.filter((n) => n.includes("ENEMY_KIND"))).toEqual([]);
    const packet = readPacket("C", packetPath("C"));
    for (const s of cat.sheets) {
      const id = s.key.slice("sheet/".length);
      const name = id === "augie" ? "Augie Sloane" : content.enemies[id as keyof typeof content.enemies]!.name;
      const line = packet.paint(name);
      expect(line, `packet C has no Character colours line for ${name}`).not.toBeNull();
      const look = id === "augie" ? story.augieLook(1) : story.enemyLook(name);
      expect(s.prompt.indexOf(line!), id).toBeGreaterThan(s.prompt.toLowerCase().indexOf(look.toLowerCase()));
    }
  });

  it("draws a portrait as the person is first met, with no other figures named", () => {
    const dot = job("bust/dot").prompt;
    expect(dot).toContain("a boy's tweed coat");
    expect(dot).not.toContain("coat-check");
    expect(job("bust/hale").prompt).not.toContain("until Act 3");
    expect(job("bust/june").prompt).not.toMatch(/Nightbird|Pickpocket/);
  });
});

describe("objects, panels and plates", () => {
  it("draws a relic with the object block and the object background, never the figure block", () => {
    const relics = cat.jobs.filter((j) => j.kind === "relic");
    expect(relics.length).toBe(Object.keys(content.relics).length);
    for (const j of relics) {
      expect(j.prompt, j.key).toContain("Style: a prop drawing from 1940s theatrical cel animation");
      expect(j.prompt, j.key).not.toMatch(/shoulders|jaw|hat brim/);
      expect(j.prompt, j.key).toMatch(/Only the object/);
      expect(j.transparent, j.key).toBe(true);
    }
  });

  it("draws the ball's guests with the card block, since the scenery blocks forbid people", () => {
    expect(job("panel/ball").prompt).toContain("Style: a single frame from 1940s theatrical cel animation.");
    expect(job("panel/ball").prompt).not.toContain("No people");
    expect(job("panel/room9").prompt).toContain("turned Expressionist");
  });

  it("lays a plate out as a stage: the floor open from halfway down, the middle never a blank panel", () => {
    // Pilot 1: "plain, flat and lit, with nothing drawn on it" came back as a blank screen, and a rail on the feet line.
    const plates = cat.jobs.filter((j) => j.kind === "bgCase" || j.kind === "bgDistrict");
    expect(plates.length).toBeGreaterThan(0);
    for (const j of plates) {
      expect(j.prompt, j.key).toContain("meets the floor about halfway down the picture");
      expect(j.prompt, j.key).toContain("no rail, bench, step, kerb, table or other object standing on it");
      expect(j.prompt, j.key).toContain("never a blank screen, billboard or flat bright panel");
      expect(j.prompt, j.key).not.toMatch(/plain, flat and lit|nothing drawn on it/);
    }
  });

  it("ends a portrait at mid-chest inside the canvas, with space above the head", () => {
    // Pilot 1: Rosa came back waist-up, cut by the canvas, her hair 3 px from the top.
    for (const j of cat.jobs.filter((x) => x.kind === "bust")) {
      expect(j.prompt, j.key).toMatch(/down to mid-chest, where the figure ends in a straight horizontal cut[^\n]*clear space above the top of the head/);
    }
  });

  it("keeps a card's backdrop to the people its subject names, without photographic texture", () => {
    // Pilot 1: Absinthe's close-up of a glass grew a pin-up woman and a smoking man in the backdrop.
    for (const j of cat.jobs.filter((x) => x.kind === "card")) {
      expect(j.prompt, j.key).toContain("The only people in the picture are the ones the subject names");
      expect(j.prompt, j.key).toContain("no photographic detail");
    }
  });

  it("puts a plate at night unless its place names another hour", () => {
    expect(job("bg/case/fulton_street_at_dawn").prompt).not.toContain("at night");
    expect(job("bg/district/flats").prompt).toContain(", at night, seen straight on");
  });

  it("takes every prompt line from packet C itself", () => {
    expect(cat.notes).toEqual([]);
    for (const s of cat.sheets) expect(s.prompt.split("\n").at(-1), s.key).toMatch(/^Background: a perfectly flat solid light grey/);
  });
});

describe("the picture briefs", () => {
  const someCard = Object.keys(content.cards)[0]!;
  const otherCard = Object.keys(content.cards)[1]!;
  const someRelic = Object.keys(content.relics)[0]!;
  const briefed = catalogC({
    card: { [someCard]: "a cracked tumbler on a wet bar, one ice cube", nonesuch: "a card content does not have" },
    relic: { [someRelic]: "a battered brass lighter with its lid open" },
  });
  const promptOf = (key: string): string => briefed.jobs.find((j) => j.key === key)!.prompt;

  it("takes a card's or relic's subject from its brief, and keeps the old wording where none is written", () => {
    expect(promptOf(`card/${someCard}`)).toContain("which is all the card shows: a cracked tumbler on a wet bar, one ice cube.");
    expect(promptOf(`card/${someCard}`)).not.toContain(`"${content.cards[someCard as keyof typeof content.cards]!.name}"`);
    expect(promptOf(`card/${otherCard}`)).toBe(cat.jobs.find((j) => j.key === `card/${otherCard}`)!.prompt);
    expect(promptOf(`relic/${someRelic}`)).toContain("filling about 70% of a square canvas: a battered brass lighter with its lid open.");
  });

  it("counts the missing briefs and the briefs for ids content lacks", () => {
    expect(briefed.briefs.card.total).toBe(Object.keys(content.cards).length);
    expect(briefed.briefs.card.missing.length).toBe(Object.keys(content.cards).length - 1);
    expect(briefed.briefs.card.missing).not.toContain(someCard);
    expect(briefed.briefs.card.unknown).toEqual(["nonesuch"]);
    expect(briefed.briefs.relic.missing.length).toBe(Object.keys(content.relics).length - 1);
    expect(cat.briefs.card.missing.length).toBe(Object.keys(content.cards).length);
  });

  it("says who the detective is when a brief puts him in the picture", () => {
    const withAugie = catalogC({ card: { [someCard]: "Augie ducks a bottle in a speakeasy" }, relic: {} });
    expect(withAugie.jobs.find((j) => j.key === `card/${someCard}`)!.prompt).toContain("A dusty tan overcoat a size too big");
  });

  it("reads the briefs files, missing files as none, and refuses a brief that is not text", () => {
    const dir = tempDir();
    expect(readSubjects(dir)).toEqual({ card: {}, relic: {} });
    writeFileSync(join(dir, "cards.json"), JSON.stringify({ [someCard]: "  a brief  " }));
    expect(readSubjects(dir).card).toEqual({ [someCard]: "a brief" });
    writeFileSync(join(dir, "relics.json"), JSON.stringify({ [someRelic]: 3 }));
    expect(() => readSubjects(dir)).toThrow(/not a non-empty string/);
    writeFileSync(join(dir, "relics.json"), JSON.stringify(["a list"]));
    expect(() => readSubjects(dir)).toThrow(/not a JSON object/);
  });
});

describe("every packet still yields a catalog", () => {
  it("ends every skin's sprites, sheets and relics with a background line, the relics' for an object", () => {
    // Packet B's sprite bullet quotes `--transparent` before its line, which once ended every B sprite prompt.
    for (const skin of SKINS) {
      const c = buildArtCatalog({ content, rows, story, recipe: readPacket(skin, packetPath(skin)), paths: tempPaths() });
      for (const j of [...c.sheets, ...c.jobs].filter((x) => x.transparent || x.kind === "sheet")) expect(j.prompt.split("\n").at(-1), `${skin} ${j.key}`).toMatch(/^Background: /);
      for (const j of c.jobs.filter((x) => x.kind === "relic")) expect(j.prompt.split("\n").at(-1), `${skin} ${j.key}`).toMatch(/Only the object/);
    }
  });
});
