// What the image prompts promise a painter, read from the jobs the catalog
// writes for style B, the cleared treatment the owner chose: the cleared
// blocks word for word, the detective in his tan coat with one tie, each
// character's facing, one pose rule for bosses, plates laid out for the
// whole-picture stage, objects drawn as objects, card and relic subjects from
// the picture briefs, and no prompt asking for black or for outlines. The
// client's catalog test (packages/client/test/assets/catalog.test.ts) covers
// rows, cast and status.
//
// Run: pnpm exec vitest run --config tools/art/vitest.config.ts (from yard/).

import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "../../packages/content-noir/src/index.ts";
import { buildCatalog } from "../../packages/client/src/shared/assets/catalog.ts";
import type { EnemyDef } from "../../packages/core/src/index.ts";
import { STORY_PATH, SUBJECTS_DIR, packetPath, readSubjects } from "./catalog.ts";
import type { ArtPaths, Job, Subjects } from "./jobs.ts";
import { buildArtCatalog, enemyPose } from "./jobs.ts";
import type { SkinId } from "./packets.ts";
import { SKINS, readPacket } from "./packets.ts";
import { PANEL_SCENES, PLATE_SCENES, sceneText } from "./scenes.ts";
import { readStory } from "./story.ts";

const content = noir.content;
const rows = buildCatalog(content);
const story = readStory(STORY_PATH);
const enemies = Object.values(content.enemies) as readonly EnemyDef[];
const briefs = readSubjects(SUBJECTS_DIR);

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "yard-art-"));
}
function tempPaths(): ArtPaths {
  const root = tempDir();
  const p = { jobsDir: join(root, "catalog"), rawDir: join(root, "raw"), finalDir: join(root, "final"), lockedDir: join(root, "locked") };
  for (const d of Object.values(p)) mkdirSync(d, { recursive: true });
  return p;
}
const catalogOf = (skin: SkinId, subjects?: Subjects) => buildArtCatalog({ content, rows, story, recipe: readPacket(skin, packetPath(skin)), paths: tempPaths(), ...(subjects === undefined ? {} : { subjects }) });
const cat = catalogOf("B", briefs);
const all: readonly Job[] = [...cat.sheets, ...cat.jobs];
const job = (key: string): Job => {
  const j = all.find((x) => x.key === key);
  if (j === undefined) throw new Error(`no job ${key}`);
  return j;
};
const poseLine = (j: Job): string => j.prompt.split("\n").find((l) => l.startsWith("Pose: ")) ?? "";

/** Packet B's fenced block under a heading, as the catalog reads it. */
const packet = readFileSync(packetPath("B"), "utf8");
function block(heading: string): string {
  const m = new RegExp(`^### ${heading.replace(/[()]/g, "\\$&")}[^\\n]*\\n(?:[^\\n]*\\n)*?\`\`\`\\n([^\\n]+)\\n\`\`\``, "m").exec(packet);
  if (m === null) throw new Error(`packet B has no block under "### ${heading}"`);
  return m[1]!;
}
const core = (act: number): string => block(act === 3 ? "Core block, Act 3" : "Core block, Acts 1 and 2");
const plates = cat.jobs.filter((j) => j.kind === "bgCase" || j.kind === "bgDistrict");

describe("the cleared blocks (packet B, owner 2026-12-03: B's vibrancy, less busy)", () => {
  it("are the probe's blocks word for word, but for Act 3's ruled light", () => {
    // art-runs is not in git, so the probe's blocks are pinned here by their opening and closing words.
    expect(core(1)).toMatch(/^Style: a painted 1930s pulp-magazine cover illustration in opaque gouache\. .*broad and unhurried rather than hatched, with dry-brush texture where the hot light falls.*Grey metals such as pewter, steel and lead keep a cool colour.*No ink outlines, no airbrush gradients, no photo-realism, no text\.$/);
    expect(core(3)).toMatch(/^Style: a painted 1930s weird-fiction pulp-magazine cover illustration in gouache with fine ink stipple\. .*an unhealthy light from below\./);
    expect(block("Stage line, Acts 1 and 2")).toContain("The one light source and the other named things sit above the band, in the top 38% of the picture.");
    expect(block("Stage line, Act 3")).not.toContain("The one light source and the other named things sit above the band");
    expect(block("Stage line, Act 3")).toContain("The one light source is low at the left side of the frame and outside the band: just out of frame at the lower left, below the characters' feet");
  });

  it("put the act's core and the layer's closing, joined by one space, in every prompt", () => {
    const closing = { figure: block("Figure closing"), scenery: block("Picture closing"), card: block("Card closing"), icon: block("Object closing") };
    const layerOf = (j: Job): keyof typeof closing => (j.kind === "sheet" || j.kind === "char" || j.kind === "bust" ? "figure" : j.kind === "relic" ? "icon" : j.kind === "card" || j.kind === "panel" ? "card" : "scenery");
    for (const j of all) {
      const act = j.prompt.includes(core(3)) ? 3 : 1;
      expect(j.prompt, j.key).toContain(`${core(act)} ${closing[layerOf(j)]}`);
    }
    expect(job("sheet/chorister").prompt).toContain(core(3));
    expect(job("bg/district/crown_hill").prompt).toContain(core(3));
    expect(job("panel/ball").prompt).toContain(core(3));
    expect(job("sheet/augie").prompt).toContain(core(1));
  });

  it("ends each prompt with its packet line: sheet key, transparent figure or object, or no text", () => {
    for (const j of cat.sheets) expect(j.prompt.split("\n").at(-1), j.key).toBe(block("Background line for model sheets"));
    for (const j of cat.jobs) {
      const last = j.prompt.split("\n").at(-1);
      if (j.kind === "char" || j.kind === "bust") expect(last, j.key).toBe(block("Background line for sprites"));
      else if (j.kind === "relic") expect(last, j.key).toBe(block("Background line for objects"));
      else expect(last, j.key).toBe(block("No-text line for pictures"));
    }
  });

  it("never ask for black or for outlines", () => {
    // The core's own negations, and things the briefs name: black coffee, a chalk outline, a blackjack, a blackboard eraser.
    const allowed = ["No pure black anywhere", "No ink outlines", "black coffee", "chalk outline", "blackjack", "blackboard"];
    for (const j of all) {
      const rest = allowed.reduce((p, a) => p.split(a).join(""), j.prompt);
      expect(rest, j.key).not.toMatch(/black|outline/i);
    }
  });
});

describe("the detective (owner 2026-12-03: the dusty tan coat)", () => {
  it("wears the tan overcoat and Act 1's tie alone in his sheet, poses and bust, with his one-sided details placed", () => {
    for (const j of all.filter((x) => x.key === "sheet/augie" || x.key.startsWith("char/augie/") || x.key === "bust/augie")) {
      expect(j.prompt, j.key).toContain("A dusty tan overcoat a size too big");
      expect(j.prompt, j.key).toContain("The overcoat is trench tan");
      expect(j.prompt, j.key).toContain("A loosened dried-blood red tie.");
      expect(j.prompt, j.key).not.toContain("bottle green");
      expect(j.prompt, j.key).toContain("The knuckles of his left hand are wound in pulp-cream cloth tape; his right hand is bare.");
      expect(j.prompt, j.key).toContain("the mismatched brass police button is the top button in the row of buttons down his right front edge");
    }
  });

  it("gives each act its own tie and refuses an act the story does not colour", () => {
    expect(story.augieLook(2)).toContain("A loosened bottle green tie.");
    expect(story.augieLook(3)).toContain("A loosened lamp gold tie.");
    expect(() => story.augieLook(4)).toThrow(/no colour for Act 4/);
  });

  it("is named, with his look and his sheet, on every card whose brief shows him, however the brief opens", () => {
    // The style B briefs run found "The detective ..." matched no look: the test was case-sensitive.
    const someCard = Object.keys(content.cards)[0]!;
    const opened = catalogOf("B", { card: { [someCard]: "The detective ducks a thrown bottle." }, relic: {} });
    const j = opened.jobs.find((x) => x.key === `card/${someCard}`)!;
    expect(j.prompt).toContain("The detective, Augie Sloane, 41:");
    expect(j.refs?.at(0)).toMatch(/sheet\.augie\.png$/);
    expect(j.prompt.split("\n")[0]).toMatch(/^The reference image is a character model sheet showing one detective/);
    const shown = cat.jobs.filter((x) => x.kind === "card" && /\bthe detective\b/i.test(briefs.card[x.key.slice("card/".length)] ?? ""));
    expect(shown.length).toBeGreaterThan(0);
    for (const c of shown) expect(c.refs?.at(0), c.key).toMatch(/sheet\.augie\.png$/);
  });
});

describe("which way every character faces (light in screen space: no sprite is ever mirrored)", () => {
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
    for (const j of cat.jobs.filter((x) => x.kind === "bust")) expect(j.prompt, j.key).toContain("three-quarter view facing screen-right");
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
    // Style C pilot 3: "beaten and collapsed" drew the Ragman bleeding from the cheek, mouth and knuckles.
    const defeats = cat.jobs.filter((j) => j.key.endsWith("/defeat"));
    expect(defeats.length).toBeGreaterThan(0);
    for (const j of defeats) {
      expect(poseLine(j), j.key).toContain("with no blood, cuts or wounds");
      expect(poseLine(j), j.key).not.toMatch(/\bbeaten\b/);
    }
  });

  it("draws a hit in style B with the packet's Pose words, and in a packet without them with the catalog's", () => {
    // Style B pilot (2026-12-03): the catalog's hit drew the Nightbird mid-stride with a calm face.
    const own = readPacket("B", packetPath("B")).pose("hit");
    expect(own).toMatch(/the eyes squeezed shut and the mouth open in pain/);
    const hits = cat.jobs.filter((j) => j.key.endsWith("/hit"));
    expect(hits.length).toBeGreaterThan(10);
    for (const j of hits) expect(poseLine(j), j.key).toBe(`Pose: ${own}.`);
    expect(poseLine(job("char/nightbird/idle"))).toContain("standing in the stance the description gives");
    const c = catalogOf("C", briefs).jobs.find((j) => j.key === "char/nightbird/hit")!;
    expect(poseLine(c)).toBe("Pose: recoiling from a blow that came from screen-left, thrown back toward screen-right and off balance, still facing screen-left.");
  });

  it("shows a striking move in an attack pose, not the first move in the pattern", () => {
    // The Mugger opens with Size Up (Grit) and strikes with Swing; the Ragman opens by calling a Debtor.
    expect(poseLine(job("char/mugger/attack"))).toContain('"Swing"');
    expect(poseLine(job("char/ragman/attack1"))).toContain('"Hooked Pole"');
    expect(poseLine(job("char/ragman/attack2"))).toContain('"Foreclose"');
  });
});

describe("a character as a painter reads it", () => {
  it("says what each enemy is in plain words and how style B paints them, after the story's look", () => {
    expect(job("sheet/nightbird").prompt).toContain("a nightbird, a woman who works the night streets.");
    expect(job("sheet/jungle_buzzard").prompt).toContain("a hobo");
    expect(job("sheet/yard_bull").prompt).toContain("a railroad policeman");
    expect(cat.notes).toEqual([]);
    const recipe = readPacket("B", packetPath("B"));
    for (const s of cat.sheets) {
      const id = s.key.slice("sheet/".length);
      const name = id === "augie" ? "Augie Sloane" : content.enemies[id as keyof typeof content.enemies]!.name;
      const line = recipe.paint(name);
      expect(line, `packet B has no Character colours line for ${name}`).not.toBeNull();
      const look = id === "augie" ? story.augieLook(1) : story.enemyLook(name);
      expect(s.prompt.indexOf(line!), id).toBeGreaterThan(s.prompt.toLowerCase().indexOf(look.toLowerCase()));
    }
    expect(cat.sheets.length).toBe(16);
  });

  it("draws a portrait as the person is first met, with no other figures named, ending at mid-chest inside the canvas", () => {
    // Style C pilot 1: Rosa came back waist-up, cut by the canvas, her hair 3 px from the top.
    const dot = job("bust/dot").prompt;
    expect(dot).toContain("a boy's tweed coat");
    expect(dot).not.toContain("coat-check");
    expect(job("bust/hale").prompt).not.toContain("until Act 3");
    expect(job("bust/june").prompt).not.toMatch(/Nightbird|Pickpocket/);
    for (const j of cat.jobs.filter((x) => x.kind === "bust")) {
      expect(j.prompt, j.key).toMatch(/down to mid-chest, where the figure ends in a straight horizontal cut[^\n]*clear space above the top of the head/);
    }
  });
});

describe("plates on the whole-picture stage (maintainer's ruling 2026-12-03)", () => {
  it("open with the stage line's fractions, then a scene with one light source and one focal thing", () => {
    expect(plates.length).toBe(27);
    for (const j of plates) {
      const [stage, scene] = j.prompt.split("\n");
      expect(stage, j.key).toContain("their heads at about 40% and their feet at about 82%");
      expect(stage, j.key).toContain("The band from 38% to 82% is in shadow");
      expect(stage, j.key).toContain("The bottom 18% is a plain floor running straight across the whole width");
      expect(scene, j.key).toMatch(/^Scene: /);
      expect(scene, j.key).toMatch(/the one light source/i);
      expect(scene, j.key).toMatch(/(it is|they are) the focal point/);
      // The letterbox line for the client's old crop is not B's.
      expect(j.prompt, j.key).not.toContain("The game shows only the middle half");
    }
  });

  it("puts each plate's light where B's key is: the upper left in Acts 1 and 2, out of frame at the lower left in Act 3", () => {
    for (const j of plates) {
      const scene = PLATE_SCENES[j.key]!;
      const act3 = j.prompt.includes(core(3));
      expect(scene.light, j.key).toMatch(act3 ? /just out of frame at the lower left/ : /upper left/);
      expect(j.prompt.split("\n")[0], j.key).toBe(block(act3 ? "Stage line, Act 3" : "Stage line, Acts 1 and 2"));
    }
  });

  it("lights only the part above the band of a thing that stands on the floor, and stands a tall one between the characters", () => {
    // Style B pilot (2026-12-03): "the paddy wagon ... lit on its left" came back lit pale all the way down, behind the enemies' heads;
    // Sorkin's vault door "on the back wall to the right" put its lit wheel behind an enemy's head; a coal chute slanting from the upper left crossed behind the detective's.
    const lit = ["the_paddy_wagon_act1", "sorkins_vault", "rats_in_the_coal_cellar_act1", "night_court", "sorkin_writes_everything_down", "the_gray_homburg", "wine_cellar", "ashworth_study", "dips_on_the_trolley_act1"];
    for (const id of lit) expect(sceneText(PLATE_SCENES[`bg/case/${id}`]!), id).toMatch(/\bstays? unlit, in the band's deep ultramarine and violet shadow/);
    expect(PLATE_SCENES["bg/case/sorkins_vault"]!.focal).toMatch(/^In the middle of the back wall, between where the characters stand/);
    expect(sceneText(PLATE_SCENES["bg/case/rats_in_the_coal_cellar_act1"]!)).not.toContain("chute");
    for (const [key, s] of Object.entries(PLATE_SCENES)) expect(sceneText(s), key).not.toMatch(/\b(drawers|crates|shelves) stays\b/);
  });

  it("names no people, weather or writing in a scene", () => {
    for (const [key, s] of Object.entries(PLATE_SCENES)) expect(sceneText(s), key).not.toMatch(/\b(men|women|people|person|crowd|figures?|rain|steam|mist|fog|smoke|letters?|words?|black|gr[ae]y|outlines?)\b/i);
  });

  it("skips a plate scenes.ts has not described, and says so", () => {
    const scenes = PLATE_SCENES as Record<string, unknown>;
    const saved = scenes["bg/case/night_court"];
    delete scenes["bg/case/night_court"];
    try {
      const c = catalogOf("B", briefs);
      expect(c.jobs.some((j) => j.key === "bg/case/night_court")).toBe(false);
      expect(c.skipped.find((s) => s.key === "bg/case/night_court")?.why).toMatch(/no scene/);
      expect(c.notes.join(" ")).toContain("bg/case/night_court");
    } finally {
      scenes["bg/case/night_court"] = saved;
    }
  });
});

describe("objects and panels", () => {
  it("draws a relic with the relic frame, the object closing and the object background, never the figure closing", () => {
    const relics = cat.jobs.filter((j) => j.kind === "relic");
    expect(relics.length).toBe(Object.keys(content.relics).length);
    for (const j of relics) {
      expect(j.prompt.split("\n")[0], j.key).toMatch(new RegExp(`^${block("Frame line for relics").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} Object: `));
      expect(j.prompt, j.key).not.toContain(block("Figure closing"));
      expect(j.transparent, j.key).toBe(true);
    }
  });

  it("draws each story panel as one close subject in its act's core, with no stage", () => {
    // Room 9's hanging bulb is a light from above, so it is not painted in Act 3's light from below.
    expect(job("panel/room9").prompt).toContain(core(1));
    expect(job("panel/ball").prompt).toContain(core(3));
    for (const [id, p] of Object.entries(PANEL_SCENES)) {
      const j = job(`panel/${id}`);
      expect(j.prompt, id).toContain(p.scene);
      expect(j.prompt, id).toContain(block("Card closing"));
      expect(j.prompt, id).not.toContain("Stage layout");
    }
  });
});

describe("the picture briefs", () => {
  const someCard = Object.keys(content.cards)[0]!;
  const otherCard = Object.keys(content.cards)[1]!;
  const someRelic = Object.keys(content.relics)[0]!;
  const briefed = catalogOf("B", {
    card: { [someCard]: "a cracked tumbler on a wet bar, one ice cube", nonesuch: "a card content does not have" },
    relic: { [someRelic]: "a battered brass lighter with its lid open" },
  });
  const bare = catalogOf("B");
  const promptOf = (key: string): string => briefed.jobs.find((j) => j.key === key)!.prompt;

  it("takes a card's or relic's subject from its brief, and keeps the old wording where none is written", () => {
    expect(promptOf(`card/${someCard}`)).toContain("which is all the card shows: a cracked tumbler on a wet bar, one ice cube.");
    expect(promptOf(`card/${someCard}`)).not.toContain(`"${content.cards[someCard as keyof typeof content.cards]!.name}"`);
    expect(promptOf(`card/${otherCard}`)).toBe(bare.jobs.find((j) => j.key === `card/${otherCard}`)!.prompt);
    expect(promptOf(`relic/${someRelic}`)).toContain("with clear margins. Object: A battered brass lighter with its lid open.");
  });

  it("counts the missing briefs and the briefs for ids content lacks", () => {
    expect(briefed.briefs.card.total).toBe(Object.keys(content.cards).length);
    expect(briefed.briefs.card.missing.length).toBe(Object.keys(content.cards).length - 1);
    expect(briefed.briefs.card.missing).not.toContain(someCard);
    expect(briefed.briefs.card.unknown).toEqual(["nonesuch"]);
    expect(briefed.briefs.relic.missing.length).toBe(Object.keys(content.relics).length - 1);
    expect(bare.briefs.card.missing.length).toBe(Object.keys(content.cards).length);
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
    // Packet B's old sprite bullet quoted `--transparent` before its line, which once ended every B sprite prompt.
    for (const skin of SKINS) {
      const c = catalogOf(skin);
      for (const j of [...c.sheets, ...c.jobs].filter((x) => x.transparent || x.kind === "sheet")) expect(j.prompt.split("\n").at(-1), `${skin} ${j.key}`).toMatch(/^Background: /);
      for (const j of c.jobs.filter((x) => x.kind === "relic")) expect(j.prompt.split("\n").at(-1), `${skin} ${j.key}`).toMatch(/Only the object/);
    }
  });

  it("keeps the letterbox plate for a packet that does not clear its pictures", () => {
    // Style C pilot 1: "plain, flat and lit, with nothing drawn on it" came back as a blank screen, and a rail on the feet line.
    const c = catalogOf("C");
    const letterbox = c.jobs.filter((j) => j.kind === "bgCase" || j.kind === "bgDistrict");
    expect(letterbox.length).toBe(27);
    for (const j of letterbox) {
      expect(j.prompt, j.key).toContain("meets the floor about halfway down the picture");
      expect(j.prompt, j.key).not.toContain("Stage layout");
    }
    expect(c.jobs.find((j) => j.key === "bg/case/fulton_street_at_dawn")!.prompt).not.toContain("at night");
  });
});
