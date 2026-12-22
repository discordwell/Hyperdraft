// What the image prompts promise a painter, read from the jobs the catalog
// writes for style B, pulp in the cleared layout (the owner, 2026-12-03: B's
// vibrancy, less busy, less orange, an authentic pulp cover, rain only
// sometimes): the pulp blocks word for word, the detective in his golden tan
// coat with one tie, each character's facing, one pose rule for bosses, plates
// laid out for the whole-picture stage with a ground and a band colour each and
// rain only where it rains, every character's legs and shoes clear of every
// band it can stand on, bystanders drawn from their busts as no part of the
// fight, the art the client does not list yet (rows.ts), objects drawn as objects, card and relic subjects from
// the picture briefs, per-image amendments where a looker rejected the
// catalog's own words, and no prompt asking for an orange light, a violet
// shadow or outlines. The client's catalog test
// (packages/client/test/assets/catalog.test.ts) covers rows, cast and status.
//
// Run: pnpm exec vitest run --config games/four-dollars/art/vitest.config.ts (from yard/).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { ART_OF, BUSTS, buildCatalog } from "../../../packages/client/src/shared/assets/catalog.ts";
import type { EnemyDef } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { packetPath as packetOf, readAmendments, readSubjects } from "../../../tools/art/catalog.ts";
import type { Amendments, ArtPaths, Job, Subjects } from "../../../tools/art/jobs.ts";
import { buildArtCatalog } from "../../../tools/art/jobs.ts";
import { BYSTANDER, THING, THING_FRAME } from "../../../tools/art/people.ts";
/** The manifest's group of strangers' figures for the Debtor (client resolve.ts STRANGERS). */
const STRANGERS = "a yard man";
import { DUTY_BACKGROUND, enemyPose, noirTables, storyPath } from "./tables.ts";
import { DEBTOR_FIGURES, DEBTOR_LINE } from "./debtors.ts";
import type { StyleId as SkinId } from "./packets.ts";
import { STYLES as SKINS, packet as readPacket } from "./packets.ts";
import { ACT_CASES, ACT_FIGURES, ACT_PLATES, ACT_REUSED_PLATES, OVERLAYS, posesOf } from "./acts.ts";
import { PEOPLE, PLATE_FACES, VOICES } from "./people.ts";
import { ACT_PANELS, EXTRA_CARDS, RETIRED, STORY_PANELS, artRows } from "./rows.ts";
import { PANEL_CAST, PANEL_SCENES, PLATE_SCENES, sceneText } from "./scenes.ts";
import { readStory } from "./story.ts";
import { ENEMY_NAMES, EXTRA_POSES, OWN_SKINS } from "./skins.ts";
import { WORDS } from "./words.ts";
import { COMPOSED, HUB, HUB_PARTS, MAP_CLOSING, ROOM_CLOSING, TILES, hubFile } from "./hub.ts";
import { HUB_SPOTS, hubSpec, readDesign } from "./hubspots.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

/** The first game, read through its manifest as the art catalog reads it (tools/art/catalog.ts). */
const M = readManifest("four-dollars");
const STORY_PATH = storyPath(M.root, M.docs!);
const SUBJECTS_DIR = join(import.meta.dirname, "subjects");
const AMENDMENTS_PATH = join(import.meta.dirname, "amendments.json");
const packetPath = (skin: string): string => packetOf(M, skin)!;

const content = noir.content;
const rows = buildCatalog(content);
const story = readStory(STORY_PATH);
const enemies = Object.values(content.enemies) as readonly EnemyDef[];
/**
 * The enemies painted from a model sheet: their own art in the art's rows (an enemy drawn on another's sprite has none),
 * and not a figure painted idle first (acts.ts, skins.ts OWN_SKINS). M2 (2026-12-07): the trunk's content lists Acts 2
 * and 3's enemies too, and its client lists Benny Lusk with no parent, so this reads the art's rows, not the client's.
 */
const artChars = artRows(rows, (r) => r.kind === "char");
const drawn = enemies.filter((d) => artChars.some((r) => r.key === `char/${d.id}/idle` && r.parent === null) && ACT_FIGURES[d.id] === undefined && OWN_SKINS[d.id] === undefined);
/**
 * The sprite an enemy is drawn on: its own, or for one drawn on another's that one's; the Debtor is handled apart. Since
 * top-up 4 the Runner has a figure of its own (skins.ts OWN_SKINS), and Benny Lusk is Benny's (skins.ts ENEMY_NAMES).
 */
const shownAs = (id: string): string => (id === "debtor" || drawn.some((d) => d.id === id) || OWN_SKINS[id] !== undefined ? id : (artChars.find((r) => r.key === `char/${id}/idle`)?.parent?.split("/")[1] ?? id));
/** Cards content has, and the ones the art paints ahead of it. */
const extraCards = EXTRA_CARDS.filter((id) => content.cards[id as keyof typeof content.cards] === undefined);
const briefs = readSubjects(SUBJECTS_DIR);

function tempPaths(): ArtPaths {
  const root = testDir("yard-art-");
  const p = { jobsDir: join(root, "catalog"), rawDir: join(root, "raw"), finalDir: join(root, "final"), lockedDir: join(root, "locked"), rejectedDir: join(root, "rejected") };
  for (const d of Object.values(p)) mkdirSync(d, { recursive: true });
  return p;
}
const catalogOf = (skin: SkinId, subjects?: Subjects, amendments: Amendments = readAmendments(AMENDMENTS_PATH, skin)) => {
  const paths = tempPaths();
  const tables = noirTables({ content, rows, story, recipe: readPacket(skin, packetPath(skin)), paths, style: skin, amendments, ...(subjects === undefined ? {} : { subjects }) });
  return buildArtCatalog({ tables, paths, amendments });
};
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
/** The rows of the packet's markdown table under a `##` heading, as cells. */
function table(heading: string): readonly (readonly string[])[] {
  const at = packet.search(new RegExp(`^## ${heading}\\s*$`, "m"));
  if (at < 0) throw new Error(`packet B has no "## ${heading}"`);
  const lines = packet.slice(at).split("\n");
  const head = lines.findIndex((l) => l.startsWith("|"));
  const out: string[][] = [];
  for (const l of lines.slice(head + 2)) {
    if (!l.startsWith("|")) break;
    out.push(l.slice(1, -1).split("|").map((c) => c.trim().replace(/^`|`$/g, "")));
  }
  return out;
}
const core = (act: number): string => block(act === 3 ? "Core block, Act 3" : "Core block, Acts 1 and 2");
const plates = cat.jobs.filter((j) => j.kind === "bgCase" || j.kind === "bgDistrict" || j.kind === "bgAct");
/** The art's rows as a packet that clears its pictures makes them: a case with a scene of its own is painted, not staged on its district. */
const art = artRows(rows, (r) => PLATE_SCENES[r.key] !== undefined);
const raining = (key: string): boolean => PLATE_SCENES[key]?.raining === true;
/** A plate's prompt lines from its stage line on: a plate painted again opens with the reference sentence for its earlier picture (scenes.ts `repaint`). */
const plateLines = (j: Job): readonly string[] => j.prompt.split("\n").slice(PLATE_SCENES[j.key]?.repaint === undefined && PLATE_SCENES[j.key]?.likeness === undefined ? 0 : 1);
// Top-up 4 (2026-12-07; notes/art-hub-asks.md §1): the Narrows' district plate rains, as its Act 1 cases there do.
const RAINING = ["bg/case/a_truck_off_pier_nine_act1", "bg/case/the_paddy_wagon_act1", "bg/case/the_roofs", "bg/case/two_drunks_swinging_act1", "bg/district/narrows"];

describe("the pulp blocks (packet B, owner 2026-12-03: less orange, an authentic pulp cover)", () => {
  it("are the probe's last round, with the band ruled deeper and Act 3's light pale", () => {
    // art-runs is not in git, so the probe's blocks are pinned here by their words.
    expect(core(1)).toMatch(/^Style: a painted early-1930s detective pulp-magazine cover illustration in oil paint, with the strong, clean colour of a freshly printed cover\. One strong, clear light from the upper left, warm white to pale cream where it falls, never orange or amber: .*never black, grey, slate or brown-black; .*only what the description calls brass or gold is painted brass or gold\. .*No ink outlines, no airbrush gradients, no photo-realism, no text\.$/);
    expect(core(3)).toMatch(/^Style: a painted 1930s weird-fiction pulp-magazine cover illustration in gouache with fine ink stipple\. .*an unhealthy light from below, itself pale, a cold white, never orange or amber/);
    expect(core(3)).not.toMatch(/violet|sick light/);
    for (const h of ["Stage line, Acts 1 and 2 (backgrounds), dry", "Stage line, Acts 1 and 2 (backgrounds), raining", "Stage line, Act 3 (backgrounds)"]) {
      expect(block(h), h).toContain("The band from 38% to 82% is in shadow, deeper than the lit figures, in the place's band colour: the rich, saturated colour of this place that the scene names");
      expect(block(h), h).not.toContain("cooler");
    }
    expect(block("Stage line, Acts 1 and 2 (backgrounds), dry")).toContain("The one light source and the other named things sit above the band, in the top 38% of the picture.");
    expect(block("Stage line, Acts 1 and 2 (backgrounds), raining")).toBe(
      block("Stage line, Acts 1 and 2 (backgrounds), dry").replace(
        " No people,",
        " It is raining: thin, straight, slanted streaks of rain fall across the whole picture, pale where they cross the light and faint where they cross the band, and the floor is wet, with long soft reflections of the light running down into it, but no bright pool where the characters stand. No people,",
      ),
    );
    expect(block("Stage line, Act 3 (backgrounds)")).not.toContain("The one light source and the other named things sit above the band");
    expect(block("Stage line, Act 3 (backgrounds)")).toContain("just out of frame at the lower left, below the characters' feet, so the source itself is not seen and its pale light rakes upward");
    expect(block("Picture closing (backgrounds), raining")).toBe(block("Picture closing (backgrounds), dry").replace("No painted rain, no steam", "No steam"));
  });

  it("put the act's core and the layer's closing, joined by one space, in every prompt", () => {
    const closing = { figure: block("Figure closing"), card: block("Card closing"), icon: block("Object closing") };
    const layerOf = (j: Job): string => {
      const hub = HUB[j.key] ?? HUB_PARTS[j.key];
      if (hub !== undefined) return "own" in hub.closing ? hub.closing.own : closing[hub.closing.layer === "icon" ? "icon" : hub.closing.layer];
      if (j.kind === "sheet" || j.kind === "char" || j.kind === "person" || j.kind === "bust" || j.kind === "fx" || j.kind === "scene") return closing.figure;
      if (j.kind === "relic" || j.kind === "duty") return closing.icon;
      if (j.kind === "card" || j.kind === "panel") return closing.card;
      return block(raining(j.key) ? "Picture closing (backgrounds), raining" : "Picture closing (backgrounds), dry");
    };
    for (const j of all) {
      const act = j.prompt.includes(core(3)) ? 3 : 1;
      expect(j.prompt, j.key).toContain(`${core(act)} ${layerOf(j)}`);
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
      const hub = HUB[j.key] ?? HUB_PARTS[j.key];
      if (hub !== undefined) expect(last, j.key).toBe(block(hub.last === "sprite" ? "Background line for sprites" : hub.last === "object" ? "Background line for objects" : "No-text line for pictures"));
      else if (j.kind === "char" || j.kind === "person" || j.kind === "bust" || j.kind === "fx" || j.kind === "scene") expect(last, j.key).toBe(block("Background line for sprites"));
      else if (j.kind === "relic") expect(last, j.key).toBe(block("Background line for objects"));
      else if (j.kind === "duty") expect(last, j.key).toBe(DUTY_BACKGROUND);
      else expect(last, j.key).toBe(block("No-text line for pictures"));
    }
  });

  it("never ask for an orange or amber light, a violet shadow or outlines", () => {
    // The packet's own negations, the one orange thing a scene names (Smoke over Tar Street's fire), a brief's chalk outline of a body, and Study's desk (top-up 3).
    // Top-up 4: the Deep Shift's shirt is violet and his trousers dark (story v2 art-list A5), no violet shade; Hale's Shadow is his outline.
    const negations = ["never orange or amber", "never tinted orange or violet by the light", "never beige, orange or brown", "No ink outlines", "the one orange ground in the act", "chalk outline", "never red or orange", "the outline of the hair, hat and shoulders", "of a strong dull violet", "the outline of Mayor Hale"];
    for (const j of all) {
      const rest = negations.reduce((p, a) => p.split(a).join(""), j.prompt);
      for (const sentence of rest.split(/(?<=[.;:])\s/)) {
        expect(sentence, j.key).not.toMatch(/\b(orange|amber)\b.*\b(light|glow|lamp|shine)\b|\b(light|glow)\b.*\b(orange|amber)\b/i);
        expect(sentence, j.key).not.toMatch(/violet.*\b(shadows?|shade|darks?)\b|\b(shadows?|shade)\b.*violet/i);
        expect(sentence, j.key).not.toMatch(/outline/i);
      }
    }
  });

  it("ask for rain in a raining plate's prompt and in no other", () => {
    // The owner, 2026-12-03: "we just don't want rain all the time! Occasionally is good!"
    const asksForRain = (p: string): boolean => /It is raining|, in the rain\b|streaks of rain/.test(p);
    expect(plates.filter((j) => raining(j.key)).map((j) => j.key).sort()).toEqual(RAINING);
    // The hub's pictures are no stage; which of them shows rain is the hub's own test below (Act 2's window and the Bell's street).
    for (const j of all) if (HUB[j.key] === undefined && HUB_PARTS[j.key] === undefined) expect(asksForRain(j.prompt), j.key).toBe(raining(j.key));
    for (const j of plates) {
      expect(plateLines(j)[0], j.key).toBe(block(j.prompt.includes(core(3)) ? "Stage line, Act 3 (backgrounds)" : raining(j.key) ? "Stage line, Acts 1 and 2 (backgrounds), raining" : "Stage line, Acts 1 and 2 (backgrounds), dry"));
      expect(j.prompt.includes("No painted rain"), j.key).toBe(!raining(j.key));
    }
    expect(() => readPacket("B", packetPath("B")).cleared!.stage(3, true)).toThrow(/no raining stage line for Act 3/);
  });
});

describe("the detective (owner 2026-12-03; maintainer's ruling 1: a golden tan, plainly not yellow)", () => {
  it("wears the golden tan overcoat and Act 1's tie alone in his sheet, poses and bust, with his one-sided details placed", () => {
    for (const j of all.filter((x) => x.key === "sheet/augie" || x.key.startsWith("char/augie/") || x.key === "bust/augie")) {
      expect(j.prompt, j.key).toContain("A dusty tan overcoat a size too big");
      expect(j.prompt, j.key).toContain("The overcoat is a warm golden tan, dusty and soft like a well-worn trench coat, the pale tawny colour of a lion's hide: plainly a colour, but gentler than the strong colours around it, and plainly not yellow");
      expect(j.prompt, j.key).toContain("A loosened dried-blood red tie.");
      expect(j.prompt, j.key).not.toContain("bottle green tie");
      expect(j.prompt, j.key).toContain("The knuckles of his left hand are wound in white cloth tape; his right hand is bare.");
      expect(j.prompt, j.key).toContain("the mismatched brass police button is the top button in the row of buttons down his right front edge");
    }
  });

  it("stands ready in his idle with both hands in view, in the packet's words, not cupping a match", () => {
    // The probe's mock screens read the story's "cupping a match" as coughing.
    expect(poseLine(job("char/augie/idle"))).toBe(`Pose: ${readPacket("B", packetPath("B")).pose("detective idle")}, three-quarter view facing screen-right.`);
    expect(poseLine(job("char/augie/idle"))).toContain("both hands in full view: the taped left fist and the bare right fist");
    expect(poseLine(job("char/augie/boot"))).toContain("a short ugly right");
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
    // Poses painted facing left (rows.ts EXTRA_AUGIE_POSES) say so, keep the light at the upper left, and are never a mirror.
    for (const j of cat.jobs.filter((x) => x.key.startsWith("char/augie/"))) {
      if (!j.key.endsWith(".left")) expect(poseLine(j), j.key).toMatch(/facing screen-right\.$/);
      else {
        expect(poseLine(j), j.key).toMatch(/, three-quarter view facing screen-left\. He faces screen-left, so his left side is toward the viewer: the taped left hand is his near hand.* The light still comes from the upper left .*not a mirror image\.$/);
        expect(poseLine(j), j.key).not.toMatch(/facing screen-right|at screen-right|right-hand punch|right shoulder/);
      }
    }
    for (const def of drawn) {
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
    for (const def of drawn) {
      const has = (pose: string): boolean => cat.jobs.some((j) => j.key === `char/${def.id}/${pose}`);
      if (def.role === "boss") {
        expect([has("attack"), has("attack1"), has("attack2"), has("defeat")], def.id).toEqual([false, true, true, true]);
        const move = (pose: string): string => /the move called "([^"]+)"/.exec(poseLine(job(`char/${def.id}/${pose}`)))![1]!;
        expect(move("attack1"), def.id).not.toBe(move("attack2"));
      } else {
        // Top-up 4 (skins.ts EXTRA_POSES): Big Sal and the Peacoat fall in a defeat painting, as a boss does.
        expect([has("attack"), has("attack1"), has("attack2"), has("defeat")], def.id).toEqual([true, false, false, EXTRA_POSES[def.id]?.["defeat"] !== undefined]);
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
    // Acts 2 and 3's figures (acts.ts) say what their hit does to their own props, after the packet's words.
    const hits = cat.jobs.filter((j) => j.key.endsWith("/hit") && ACT_FIGURES[j.key.split("/")[1]!] === undefined && OWN_SKINS[j.key.split("/")[1]!] === undefined);
    expect(hits.length).toBeGreaterThan(10);
    for (const j of hits) expect(poseLine(j), j.key).toBe(`Pose: ${own}.`);
    expect(poseLine(job("char/nightbird/idle"))).toContain("standing in the stance the description gives");
    const c = catalogOf("C", briefs).jobs.find((j) => j.key === "char/nightbird/hit")!;
    expect(poseLine(c)).toBe("Pose: recoiling from a blow that came from screen-left, thrown back toward screen-right and off balance, still facing screen-left.");
  });

  it("shows a striking move in an attack pose, not the first move in the pattern", () => {
    // The Mugger strikes with Swing (he opened with Size Up until tune-attrition, 2026-12-05); the Ragman opens by calling
    // a Debtor.
    expect(poseLine(job("char/mugger/attack"))).toContain('"Swing"');
    expect(poseLine(job("char/ragman/attack1"))).toContain('"Hooked Pole"');
    // His second strike by the words table's name (2026-12-09): Foreclose is Collect.
    expect(poseLine(job("char/ragman/attack2"))).toContain('"Collect"');
  });
});

describe("a character as a painter reads it", () => {
  it("says what each enemy is in plain words and how style B paints them, after the story's look", () => {
    expect(job("sheet/nightbird").prompt).toContain("a nightbird, a woman who works the night streets.");
    expect(job("sheet/jungle_buzzard").prompt).toContain("a hobo");
    expect(job("sheet/yard_bull").prompt).toContain("a railroad policeman");
    // M2 (2026-12-07): an amendment for a card content dropped waits, listed, and is the only note.
    const waiting = cat.notes.filter((n) => n.startsWith("amendments for pictures this catalog does not make"));
    expect(cat.notes.filter((n) => !waiting.includes(n))).toEqual([]);
    for (const key of waiting.flatMap((n) => n.slice(n.indexOf(": ") + 2).split(", "))) {
      expect(cat.jobs.some((j) => j.key === key), key).toBe(false);
      expect(content.cards[key.replace("card/", "") as keyof typeof content.cards], key).toBeUndefined();
    }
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

  it("dresses no enemy's main garment in yellow, mustard or tan but Big Sal's pale camel coat (ruling 1)", () => {
    // A main garment is the coat, jacket, gown, slicker or suit a line names; a cap, tie, scarf or tassel may be yellow.
    const recipe = readPacket("B", packetPath("B"));
    for (const def of drawn) {
      const line = recipe.paint(def.name)!;
      for (const piece of line.split(/(?<=[.;])\s/)) {
        if (!/\b(over)?coat|jacket|gown|slicker|suit\b/.test(piece) || /\bcap\b|\btie\b|\bscarf\b|tassel/.test(piece)) continue;
        if (def.id === "big_sal" && /camel-hair overcoat, nearly cream/.test(piece)) continue;
        if (def.id === "ragman") continue; // a heap of fifty coats, every colour
        expect(piece.replace("never olive or yellow-green", ""), def.id).not.toMatch(/\b(yellow|mustard|tan|khaki|ochre|gold)\b/i);
      }
    }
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
  it("open with the stage line's fractions, then a scene with one light source, one focal thing, a ground and a band", () => {
    // 35 of Act 1, the districts and the acts; 15 of Acts 2 and 3 (art-acts).
    expect(plates.length).toBe(35 + Object.keys(ACT_PLATES).length);
    for (const j of plates) {
      const [stage, scene] = plateLines(j);
      expect(stage, j.key).toContain("their heads at about 40% and their feet at about 82%");
      expect(stage, j.key).toContain("The band from 38% to 82% is in shadow");
      expect(stage, j.key).toContain("The bottom 18% is a plain floor running straight across the whole width");
      expect(scene, j.key).toMatch(/^Scene: /);
      expect(scene, j.key).toMatch(/the one light source/i);
      expect(scene, j.key).toMatch(/(it is|they are) the focal point/);
      expect(scene, j.key).toMatch(/The ground colour is (a|the) [^:]+: /);
      expect(scene, j.key).toContain(`The band below is a rich, saturated ${PLATE_SCENES[j.key]!.band.name} at middle depth, plainly ${PLATE_SCENES[j.key]!.band.family}, never near black.`);
      // The letterbox line for the client's old crop is not B's.
      expect(j.prompt, j.key).not.toContain("The game shows only the middle half");
    }
  });

  it("puts each plate's light where B's key is: the upper left in Acts 1 and 2, out of frame at the lower left in Act 3, and pale", () => {
    for (const j of plates) {
      const scene = PLATE_SCENES[j.key]!;
      const act3 = j.prompt.includes(core(3));
      expect(scene.light, j.key).toMatch(act3 ? /just out of frame at the lower left/ : /upper left/);
      // The darkroom's safelight (art-acts; act2-staged §10.1: "the only red-lit plate in the act") is the one coloured light.
      if (j.key === "bg/case/glass_plates") expect(scene.light).toMatch(/clear, dim ruby-red light .*; nothing else in the picture is red/);
      else expect(scene.light, j.key).toMatch(/\b(clear|pale)\b[^.]*\b(cream|white|warm|cold)\b/);
      expect(scene.light, j.key).not.toMatch(/\bhot\b|orange|amber|bile|sick/);
    }
  });

  it("gives each plate the packet's ground and band, and no two plates next to each other in the story the same ground or band", () => {
    const rowsOf = table("Grounds and bands");
    expect(rowsOf.map((r) => r[0]).sort()).toEqual(Object.keys(PLATE_SCENES).sort());
    expect(plates.map((j) => j.key).sort()).toEqual(Object.keys(PLATE_SCENES).sort());
    for (const [key, , , band, hex, rain] of rowsOf) {
      const s = PLATE_SCENES[key!]!;
      expect([band, hex, rain === "raining"], key).toEqual([s.band.name, s.band.hex, s.raining === true]);
    }
    const ground = (key: string): string => /^The ground colour is (?:a|the) ([^:,]+)/.exec(PLATE_SCENES[key]!.ground)![1]!.replace(/^(?:(?:strong|pale|warm|fire's) )+/, "");
    const next: readonly (readonly [string, string])[] = [
      // the cold opens and the wine cellar (A1-1), the wine cellar and its split follow-up (A1-2)
      ["somebodys_been_in_her_room", "wine_cellar"], ["night_court", "wine_cellar"], ["fulton_street_at_dawn", "wine_cellar"],
      ["wine_cellar", "closing_time_at_the_anchor"], ["wine_cellar", "ashworth_study"],
      // the water-tower chain (A1-3, A1-4, A1-5), and the jungle (day 4) beside Tuesday's chalk lead and beside the street case in the same jungle
      ["chalk_on_the_water_tower", "the_gray_homburg"], ["the_gray_homburg", "a_clean_pair_of_hands"],
      ["the_jungle_under_the_viaduct", "chalk_on_the_water_tower"], ["the_jungle_under_the_viaduct", "coffee_in_the_jungle_act1"],
      // Sorkin (A1-8) and the boss it opens; each boss and Act 2's Lantern Row; Act 2's districts; the Cut and Act 3
      ["sorkin_writes_everything_down", "sorkins_vault"], ["sorkin_writes_everything_down", "the_roofs"],
      ["the_roofs", "district/lantern_row"], ["sorkins_vault", "district/lantern_row"], ["the_ledger_cage", "district/lantern_row"],
      ["district/lantern_row", "district/narrows"], ["district/narrows", "district/cut"], ["district/lantern_row", "district/cut"], ["district/cut", "district/crown_hill"],
      // Acts 2 and 3 (art-acts): each act's cold open, midpoint and boss; the Bell's floor and its back room; the boss and the act after it
      ["last_call_at_the_gilded_bell", "union_hall_thursday_night"], ["union_hall_thursday_night", "sluice_gate_nine"], ["last_call_at_the_gilded_bell", "rosa_hears_things"],
      ["sluice_gate_nine", "the_civic_improvement_ball"], ["the_civic_improvement_ball", "the_reading_room"], ["the_reading_room", "under_crown_hill"],
      ["the_civic_improvement_ball", "under_crown_hill"], ["section_four", "sluice_gate_nine"], ["glass_plates", "sluice_gate_nine"],
    ];
    const key = (k: string): string => (k.startsWith("district/") ? `bg/${k}` : `bg/case/${k}`);
    for (const [a, b] of next) {
      expect(ground(key(a)), `${a} beside ${b}`).not.toBe(ground(key(b)));
      // Top-up (2026-12-03): no two cases a player often meets back to back share a band.
      expect(PLATE_SCENES[key(a)]!.band.name, `${a} beside ${b}`).not.toBe(PLATE_SCENES[key(b)]!.band.name);
    }
  });

  it("paints its own plate for a case the client stages on its district once scenes.ts describes it, and each act's plate, only in a packet that clears its pictures", () => {
    // Encounter v2 §6, §7: the water tower, the jungle, Coffee in the Jungle, Twelve Dollars and Ninth Street; resolve.ts plateKeyOf falls back to bg/act/<n>.
    // Since the screen's foundation (2026-12-04, notes/screen-c0.notes.md) the client lists these five as each case's own picture, no longer on the Flats plate.
    const own = ["bg/case/chalk_on_the_water_tower", "bg/case/coffee_in_the_jungle_act1", "bg/case/the_jungle_under_the_viaduct", "bg/case/ninth_street_shakedown", "bg/case/twelve_dollars_and_a_watch"];
    for (const key of own) expect([rows.find((r) => r.key === key)?.parent, PLATE_SCENES[key] !== undefined], key).toEqual([null, true]);
    // A plate painted again opens with its earlier picture's reference sentence (plateLines skips it; words-art: the water tower's boots).
    for (const key of [...own, "bg/act/1", "bg/act/2", "bg/act/3"]) expect(plateLines(job(key))[1], key).toMatch(/^Scene: /);
    expect(job("bg/act/3").prompt).toContain(core(3));
    expect(job("bg/act/2").prompt).toContain(core(1));
    const c = catalogOf("C", briefs);
    expect(c.jobs.some((j) => j.key === "bg/act/1"), "C bg/act/1").toBe(false);
  });

  it("lights only the part above the band of a thing that stands on the floor, and stands a tall one between the characters", () => {
    // Style B pilot (2026-12-03): "the paddy wagon ... lit on its left" came back lit pale all the way down, behind the enemies' heads;
    // Sorkin's vault door "on the back wall to the right" put its lit wheel behind an enemy's head; a coal chute slanting from the upper left crossed behind the detective's.
    const lit = ["the_paddy_wagon_act1", "sorkins_vault", "rats_in_the_coal_cellar_act1", "night_court", "sorkin_writes_everything_down", "the_gray_homburg", "wine_cellar", "ashworth_study", "dips_on_the_trolley_act1", "the_ledger_cage"];
    for (const id of lit) {
      const s = PLATE_SCENES[`bg/case/${id}`]!;
      expect(sceneText(s), id).toContain(`unlit, in the band's rich ${s.band.name} shade`);
    }
    expect(PLATE_SCENES["bg/case/sorkins_vault"]!.focal).toMatch(/^In the middle of the back wall, between where the characters stand/);
    expect(sceneText(PLATE_SCENES["bg/case/rats_in_the_coal_cellar_act1"]!)).not.toContain("chute");
    for (const [key, s] of Object.entries(PLATE_SCENES)) expect(sceneText(s), key).not.toMatch(/\b(drawers|crates|shelves) stays\b/);
  });

  it("paints a cream ground as fresh paper, and lights no plate with a lantern's flame", () => {
    // Pulp pilot (2026-12-03): the wine cellar's oil lantern and "warm cream" vault came back apricot, the plate led by orange (hue.py 30%).
    for (const [key, s] of Object.entries(PLATE_SCENES)) {
      if (/\bcream\b/.test(/^The ground colour is [^:]+/.exec(s.ground)![0])) expect(s.ground, key).toMatch(/^The ground colour is a pale cream like fresh paper: .*, never peach or apricot\.$/);
      expect(s.ground, key).not.toMatch(/\bwarm cream\b/);
      expect(s.light, key).not.toMatch(/\b(lanterns?|oil lamps?|candles?)\b/i);
    }
  });

  it("names no people, steam, mist, smoke or writing in a scene, and rain only in a raining one", () => {
    // The designs paint people into four plates (art-acts): the union hall's seated men, the ballroom's band, the choir on
    // its risers, the trapped sandhog's arm; each asked small and far off, or in part. No other scene names people.
    const peopled = ["bg/case/union_hall_thursday_night", "bg/case/the_civic_improvement_ball", "bg/case/the_athenaeum_choir", "bg/case/section_four"];
    for (const [key, s] of Object.entries(PLATE_SCENES)) {
      const text = sceneText(s);
      expect(text, key).not.toMatch(peopled.includes(key) ? /\b(steam|mist|fog|haze|smoke|letters?|words?|outlines?)\b/i : /\b(men|women|people|person|crowd|figures?|steam|mist|fog|haze|smoke|letters?|words?|outlines?)\b/i);
      expect(/\b(rain|wet)\b/i.test(text), key).toBe(s.raining === true);
    }
  });

  it("paints a plate again from its earlier picture, passed by path from the rejected images, so the place stays the same place", () => {
    // Top-up 2 (2026-12-04): Dot's room gains the doorway the landlady stands in; the truck goes off the end of Pier Nine; the Flats gain the school's cellar door.
    const again = Object.entries(PLATE_SCENES).filter(([, s]) => s.repaint !== undefined);
    // Top-up 4 (2026-12-07; notes/art-hub-asks.md §1): the five districts painted to the bottom edge; the Flats and the Cut from their second pictures.
    // Top-up 4's independent look (2026-12-07): Down Number Nine painted again with its chalked doors large enough to see.
    // Words-art (2026-12-09; BUILD-WORDS §4 Act 1): the Anchor's hat on the bar, Sorkin's silver with its tickets, the school's empty coats.
    const words: Readonly<Record<string, number>> = { "bg/case/closing_time_at_the_anchor": 2, "bg/case/sorkin_writes_everything_down": 2, "bg/case/the_school_on_cable_street": 3, "bg/case/chalk_on_the_water_tower": 1 };
    expect(again.map(([k]) => k).sort()).toEqual(["bg/case/a_truck_off_pier_nine_act1", "bg/case/down_number_nine", "bg/case/somebodys_been_in_her_room", "bg/district/crown_hill", "bg/district/cut", "bg/district/flats", "bg/district/lantern_row", "bg/district/narrows", ...Object.keys(words)].sort());
    for (const [key, s] of again) {
      const j = job(key);
      expect(j.refs, key).toEqual([expect.stringMatching(new RegExp(`/rejected/${s.repaint!.from.replace(/\./g, "\\.")}$`))]);
      expect(s.repaint!.from, key).toBe(`${j.file.replace(/\.png$/, "")}.a${words[key] ?? (key === "bg/district/flats" || key === "bg/district/cut" ? 2 : 1)}.png`);
      const first = j.prompt.split("\n")[0]!;
      expect(first, key).toMatch(/^The reference image is an earlier painting of this same place\. .*change only this: .* This is a new painting, not an edit of the reference\.$/);
      expect(first, key).toContain(s.repaint!.change);
    }
    // A plate whose portraits are a known man's passes his bust (art-acts: the union hall's three Hales); every other plate passes nothing.
    expect(job("bg/case/union_hall_thursday_night").refs).toEqual([expect.stringMatching(/\/bust\.hale\.png$/)]);
    expect(job("bg/case/union_hall_thursday_night").prompt.split("\n")[0]).toMatch(/^The reference image is a head-and-shoulders portrait of a man; it is not part of the scene\. Each of the three gilt-framed portraits/);
    for (const j of plates.filter((x) => PLATE_SCENES[x.key]?.repaint === undefined && PLATE_SCENES[x.key]?.likeness === undefined)) expect(j.refs, j.key).toBeUndefined();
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

describe("bystanders (encounter v2 §2.6, §7: people a step names, in the picture and plainly not in the fight)", () => {
  it("draws each from its portrait bust, full length on a clear ground, facing as its case stands it, as no fighter", () => {
    const people = cat.jobs.filter((j) => j.kind === "person");
    // Every person the art paints, but a figure retired as one person's second look (rows.ts RETIRED; Her Mark 4d).
    expect(people.map((j) => j.key).sort()).toEqual(Object.keys(PEOPLE).map((id) => `person/${id}`).filter((k) => RETIRED[k] === undefined).sort());
    for (const j of people) {
      const id = j.key.slice("person/".length);
      const p = PEOPLE[id]!;
      // From a bust: the client's portrait, or one the art paints first (people.ts `bust: "first"`).
      // Or for the face alone from another's bust (people.ts `face`: Dot in each act's dress, the inspector from bust.ostrow).
      const bust = p.face ?? ((BUSTS as readonly string[]).includes(id) || p.bust === "first" ? id : undefined);
      expect(j.transparent, id).toBe(true);
      expect(j.file, id).toBe(`person.${id}.png`);
      // Or painted again from its earlier figure, after the face's portrait (people.ts `repaint`: story v2's Dot).
      // Words-art 3 (2026-12-09): the face's picture is the bust, or a crop of a story picture (people.ts `portrait`).
      if (p.repaint !== undefined) {
        const portrait = p.portrait ?? `bust.${bust}.png`;
        expect(j.refs, id).toEqual([expect.stringMatching(new RegExp(`/raw/${portrait.replace(/\./g, "\\.")}$`)), expect.stringMatching(new RegExp(`/rejected/${p.repaint.replace(/\./g, "\\.")}$`))]);
        expect(j.prompt.startsWith("The reference images are two. The first is a head-and-shoulders portrait of this person"), id).toBe(true);
        continue;
      }
      // Words-art 2 (2026-12-09): or a thing staged as a bystander (people.ts `thing`), painted from its words with no person
      // in it, and a sitter's portrait passed only for the likeness a thing shows (Hale's on its easel).
      if (p.thing !== undefined) {
        expect(j.refs ?? [], id).toEqual(p.thing.ref === undefined ? [] : [expect.stringMatching(new RegExp(`/${p.thing.ref.file.replace(/\./g, "\\.")}$`))]);
        expect(j.prompt, id).toContain(THING_FRAME);
        expect(j.prompt, id).toContain(THING);
        expect(j.prompt, id).not.toContain(BYSTANDER);
        expect(j.prompt, id).toContain(p.look);
        continue;
      }
      // Or from a full-length figure of the same person (people.ts `figure`: Hale at the ball from his boss idle).
      if (p.figure !== undefined) {
        expect(j.refs, id).toEqual([expect.stringMatching(new RegExp(`/${p.figure.replace(/\./g, "\\.")}\\.png$`))]);
        expect(j.prompt.startsWith("The reference image is a full-length figure of this person."), id).toBe(true);
        continue;
      }
      expect(j.refs ?? [], id).toEqual(bust !== undefined ? [expect.stringMatching(new RegExp(`/bust\\.${bust}\\.png$`))] : []);
      expect(j.prompt.startsWith("The reference image is a head-and-shoulders portrait of this person."), id).toBe(bust !== undefined);
      if (p.face !== undefined) expect(j.prompt, id).toContain("dressed as described below, not as in the portrait");
      expect(poseLine(j), id).toMatch(new RegExp(`facing screen-${p.facing}`));
      expect(poseLine(j), id).not.toMatch(new RegExp(`facing screen-${p.facing === "left" ? "right" : "left"}`));
      expect(j.prompt, id).toContain(BYSTANDER);
      expect(j.prompt, id).toContain(p.look);
      expect(`${p.look} ${p.pose}`, id).not.toMatch(/\b(pipe|razor|club|knife|gun|pistol|fists? raised|punch)/i);
    }
    // No bust exists for the landlady, so her figure sets her face; nothing may make her Ida Pruitt (audit §5.5).
    expect(job("person/landlady").prompt).not.toMatch(/Ida|cardigan|slate blue/);
  });

  it("stands each on the plates of the cases that name them", () => {
    for (const [id, p] of Object.entries(PEOPLE)) {
      expect(p.cases.length, id).toBeGreaterThan(0);
      for (const c of p.cases) {
        // An Act 2 or 3 case content does not have yet stands on the plate its design names (acts.ts ACT_CASES).
        const staged = ACT_CASES[c];
        if (staged !== undefined) {
          expect(staged.people.some((x) => x.id === id), `${id}: ${c}`).toBe(true);
          expect(PLATE_SCENES[staged.plate], `${id}: ${c}`).toBeDefined();
          continue;
        }
        expect(content.cases[c as keyof typeof content.cases], `${id}: ${c}`).toBeDefined();
        const r = art.find((x) => x.key === `bg/case/${c}`)!;
        expect(PLATE_SCENES[r.parent ?? r.key], `${id}: ${c}`).toBeDefined();
      }
    }
  });

  it("gives the detective a force pose from his sheet, beside his eight", () => {
    // Audit §5.5: "Augie driving his right shoulder into something at his right, coat flaring behind him, back foot braced".
    const force = job("char/augie/force");
    expect(force.refs).toEqual([expect.stringMatching(/sheet\.augie\.png$/)]);
    expect(poseLine(force)).toMatch(/^Pose: forcing a stuck door .*driving his right shoulder .*coat flaring .*braced.*, three-quarter view facing screen-right\.$/);
    expect(force.size).toEqual(job("char/augie/boot").size);
    expect(cat.jobs.filter((j) => j.key.startsWith("char/augie/")).map((j) => j.key.slice("char/augie/".length))).toEqual(["idle", "boot", "lens", "lips", "key", "book", "drink", "hurt", "force", "look", "lips.left", "force.left", "boot.left", "book.left", "lens.left", "look.left", "guard", "stagger", "recover"]);
  });

  it("paints a bust for every person whose line shows a face and the client has none: first and the figure from it, or from the figure that came first", () => {
    // Top-up 2 (2026-12-04): the screen draws a speaker's face from `bust.<id>` (PersonFace); the voices and the landlady and the drifter speak.
    const ahead = Object.entries(PEOPLE).filter(([, p]) => p.bust !== undefined);
    // Harrow art (2026-12-20): Dunne and Ashworth speak and their figures came first, so their busts are painted from them.
    expect(ahead.map(([id]) => id).sort()).toEqual(["ashworth", "brakeman", "chairman", "desk_sergeant", "drifter", "dunne", "housekeeper", "landlady", "motorman", "nell", "super", "vendor"]);
    // The voices with a bust and no figure (art-acts): each painted from its words alone, or (words-art) from the picture of the same person it names.
    for (const [id, v] of Object.entries(VOICES)) {
      const b = job(`bust/${id}`);
      const where = v.from?.as === "earlier" ? "rejected" : "raw";
      expect([b.transparent, b.refs], id).toEqual([true, v.from === undefined ? undefined : [expect.stringMatching(new RegExp(`/${where}/${v.from.file.replace(/[.]/g, "\\.")}$`))]]);
      expect(b.prompt, id).toContain(v.look);
    }
    for (const [id, p] of ahead) {
      expect(BUSTS as readonly string[], id).not.toContain(id);
      const b = job(`bust/${id}`);
      expect(b.file, id).toBe(`bust.${id}.png`);
      expect(b.transparent, id).toBe(true);
      expect(b.prompt, id).toContain("A head-and-shoulders portrait of one character, three-quarter view facing screen-right");
      expect(b.prompt, id).toContain(p.look);
      expect(b.prompt, id).not.toContain(BYSTANDER);
      if (p.bust === "fromFigure") {
        expect(b.refs, id).toEqual([expect.stringMatching(new RegExp(`/person\\.${id}\\.png$`))]);
        expect(b.prompt.startsWith("The reference image is a full-length figure of this person."), id).toBe(true);
        // The figure is painted from words, or from the full figure it names (Dunne's from his idle); a retired one has no job.
        if (RETIRED[`person/${id}`] === undefined) expect(job(`person/${id}`).refs ?? [], id).toEqual(p.figure === undefined ? [] : [expect.stringMatching(new RegExp(`/${p.figure.replace(/[.]/g, "\\.")}\\.png$`))]);
      } else {
        expect(b.refs ?? [], id).toEqual([]);
        // Matt Gorski's own figure is retired (Her Mark 4d): his bust stays his face, his seat the figure he stands as.
        if (RETIRED[`person/${id}`] === undefined) expect(job(`person/${id}`).refs, id).toEqual([expect.stringMatching(new RegExp(`/bust\\.${id}\\.png$`))]);
      }
    }
  });
});

describe("top-up 3 (2026-12-05): the detective facing left and watching, the Debtors as people, Study's tile", () => {
  it("paints book and lens facing left, and a standing look both ways, for the lens steps that watch people", () => {
    // Ten of the 27 first turns drew the crouch (yard-screen shots/v2/m3): spot the dips, watch the shells, the payday crowd among them.
    for (const pose of ["book.left", "lens.left", "look", "look.left"]) expect(job(`char/augie/${pose}`).refs, pose).toEqual([expect.stringMatching(/sheet\.augie\.png$/)]);
    expect(poseLine(job("char/augie/book.left"))).toMatch(/notebook held open in his taped left hand/);
    expect(poseLine(job("char/augie/lens.left"))).toMatch(/^Pose: crouched low .*match held low to the floor in his taped left hand/);
    for (const [pose, side] of [["look", "right"], ["look.left", "left"]] as const) {
      const line = poseLine(job(`char/augie/${pose}`));
      expect(line, pose).toMatch(new RegExp(`^Pose: standing still and watching: his weight on one leg.*hat brim tipped low.*eyes narrowed at something across the room at screen-${side}.*coat pocket.*to his chin.*not searching the floor, three-quarter view facing screen-${side}\\.`));
      expect(line, pose).not.toMatch(/crouch|match|floor ahead/);
    }
  });

  // The words build (BUILD-WORDS W7, 2026-12-09): content casts no Debtor, and the client draws a nameless Debtor as one of
  // the strangers ("a yard man"), each standing one his own, so as many strangers are painted as Debtors can stand at once.
  it("paints as many strangers as Debtors can stand at once, and a figure for every name it was cast as, no two alike", () => {
    const figures = Object.entries(DEBTOR_FIGURES);
    const debtorSlots = Object.values(content.cases).flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]).filter((s) => s.enemy === "debtor");
    expect(debtorSlots.length).toBeGreaterThan(0);
    for (const s of debtorSlots) expect(s.cast).toBeNull();
    const slots = Math.max(...Object.values(content.cases).map((c) => c.enemies.filter((s) => s.enemy === "debtor").length));
    expect(figures.filter(([, f]) => f.cast === STRANGERS).length).toBeGreaterThanOrEqual(Math.max(3, slots));
    for (const name of ["June Lacey", "Leon Hatch", "Fritz Haller", "Stanley Kowalczyk"]) expect(figures.filter(([, f]) => f.cast === name).length, name).toBe(1);
    expect(new Set(figures.map(([, f]) => f.look)).size).toBe(figures.length);
    // A named woman is drawn as a woman, and there are men and a woman.
    expect(DEBTOR_FIGURES["debtor_june"]!.look).toMatch(/\byoung woman\b/);
    expect(figures.filter(([, f]) => /\b(man|clerk)\b/.test(f.look)).length).toBe(figures.length - 1);
  });

  it("draws each Debtor as a person facing screen-left in three poses: the idle from the bust, the attack and hit from the idle, never the Mugger", () => {
    const amends = readAmendments(AMENDMENTS_PATH, "B");
    for (const [id, f] of Object.entries(DEBTOR_FIGURES)) {
      const idle = job(`char/${id}/idle`);
      expect(idle.refs ?? [], id).toEqual(f.bust === undefined ? [] : [expect.stringMatching(new RegExp(`/bust\\.${f.bust}\\.png$`))]);
      expect(idle.prompt.startsWith("The reference image is a head-and-shoulders portrait of this person."), id).toBe(f.bust !== undefined);
      for (const pose of ["attack", "hit"]) {
        const j = job(`char/${id}/${pose}`);
        expect(j.refs, `${id} ${pose}`).toEqual([expect.stringMatching(new RegExp(`/char\\.${id}\\.idle\\.png$`))]);
        expect(j.prompt.startsWith("The reference image is a full-length figure of this person."), `${id} ${pose}`).toBe(true);
      }
      for (const pose of ["idle", "attack", "hit"]) {
        const j = job(`char/${id}/${pose}`);
        expect(j.transparent && j.size, `${id} ${pose}`).toEqual(job("char/mugger/idle").size);
        // An amendment's `replace` (a looker's reject, amendments.json) may change the look's words in one pose.
        expect(j.prompt, `${id} ${pose}`).toContain((amends[`char/${id}/${pose}`]?.replace ?? []).reduce((l, r) => l.replace(r.from, r.to), f.look));
        expect(j.prompt, `${id} ${pose}`).toContain(DEBTOR_LINE);
        expect(poseLine(j), `${id} ${pose}`).toMatch(/facing screen-left/);
        expect(j.prompt, `${id} ${pose}`).not.toMatch(/lead pipe|crimson|mustard knit cap|razor held|straight razor, its/);
      }
      expect(poseLine(job(`char/${id}/attack`)), id).toMatch(/shove|push/);
    }
    // Top-up 4 (BRIEF 5.14, "Every new monster needs a new skin"): the Debtor's own rows paint a figure of its own, not the Mugger.
    expect(cat.skipped.some((s) => s.key === "char/debtor/idle")).toBe(false);
    expect(job("char/debtor/idle").prompt).toContain(OWN_SKINS["debtor"]!.look);
  });

  it("paints Study's tile as Rest's and the Fence's are framed: a square cut-out, a desk at night under a green lamp with no orange light", () => {
    const j = job("duty/study");
    expect(j.file).toBe("duty.study.png");
    expect([j.transparent, j.size]).toEqual([true, job("bust/doc").size]);
    expect(j.prompt).toMatch(/cut out the way a head-and-shoulders portrait is.*straight horizontal cut/);
    for (const thing of ["green glass shade", "notebook lying open", "index cards pinned", "coffee gone cold, with no steam", "never orange or amber"]) expect(j.prompt).toContain(thing);
  });
});

describe("top-up 4 (2026-12-07): the motion study's poses, every enemy its own skin, story v2 ahead of its build", () => {
  it("paints each contact frame and fall from what painted that character's other poses, facing as they face, after its rows", () => {
    // yard-anim motion-design.md §4.12: seven raises get a frame where the blow lands, Big Sal and the Peacoat a fall.
    for (const [id, poses] of Object.entries(EXTRA_POSES)) {
      for (const [pose, x] of Object.entries(poses)) {
        const j = job(`char/${id}/${pose}`);
        expect(poseLine(j), `${id} ${pose}`).toBe(`Pose: ${x.words}.`);
        expect(poseLine(j), `${id} ${pose}`).toMatch(/facing screen-left/);
        expect(j.refs, `${id} ${pose}`).toEqual([expect.stringMatching(ACT_FIGURES[id] !== undefined ? new RegExp(`/char\\.${id}\\.idle\\.png$`) : new RegExp(`/sheet\\.${id}\\.png$`))]);
        if (pose === "contact") expect(x.words, id).toMatch(/at the end of its swing, not raised|struck home high and nearly level, not raised overhead and not swung low|the bottle already gone/);
        if (pose === "defeat") expect(x.words, id).toContain("with no blood, cuts or wounds");
      }
    }
    // Top-up 5 (2026-12-07) adds the five raises found by looking at every attack painting: bookkeeper to professor.
    expect(Object.keys(EXTRA_POSES).filter((id) => EXTRA_POSES[id]!["contact"] !== undefined).sort()).toEqual(["benny", "bookkeeper", "bootlegger", "chorister", "deep_shift", "dunne", "flatfoot", "hale", "penhallow", "picket_captain", "professor", "sandhog", "yard_bull"]);
    // Top-up 4's independent look (2026-12-07): the three that landed lowest strike at the other man's chin, jaw or chest.
    for (const [id, at] of [["yard_bull", "chin"], ["benny", "jaw"], ["sandhog", "chest"]] as const) expect(EXTRA_POSES[id]!["contact"]!.words, id).toContain(`at the height of the other man's ${at}`);
    for (const pose of ["guard", "stagger"]) {
      expect(job(`char/augie/${pose}`).refs, pose).toEqual([expect.stringMatching(/sheet\.augie\.png$/)]);
      expect(poseLine(job(`char/augie/${pose}`)), pose).toMatch(/facing screen-right\.$/);
    }
    expect(poseLine(job("char/augie/guard"))).toMatch(/forearms raised/);
    expect(poseLine(job("char/augie/stagger"))).toMatch(/one knee on the floor/);
  });

  it("top-up 5 (2026-12-07): a recover pose for the four figures hit most, a contact for every raise, a fall for every heavy", () => {
    // yard-anim motion-look.md defect 7: a cut from the hurt or hit painting back to rest moves a head 30 to 80 px in one frame.
    const recovers = ["augie", "goon", "mugger", "pickpocket"];
    expect(cat.jobs.filter((j) => j.key.endsWith("/recover")).map((j) => j.key.split("/")[1]).sort()).toEqual(recovers);
    for (const id of recovers) {
      const j = job(`char/${id}/recover`);
      expect(j.refs, id).toEqual([expect.stringMatching(new RegExp(`/sheet\\.${id}\\.png$`))]);
      // A recover is the frame between: half the hit's lean is left (try 2's words, after try 1 came back at rest).
      expect(poseLine(j), id).toMatch(id === "augie" ? /caught halfway between doubled over and standing ready.*facing screen-right\.$/ : /halfway (between reeling back and standing ready|through recovering).*facing screen-left\.$/);
      expect(poseLine(j), id).toContain("with no blood, cuts or wounds");
    }
    // Every contact strikes high: at the other man's chin, jaw, face, head or chest, or (top-up 4's first pass) at a man's shoulder.
    for (const [id, poses] of Object.entries(EXTRA_POSES)) {
      const c = poses["contact"];
      if (c !== undefined && id !== "bootlegger") expect(c.words, id).toMatch(/at the height of (the other man's (chin|jaw|face|head|chest)|a man's (shoulder|chest))/);
    }
    // motion-design.md §4.2's heavies, each with a fall; the bosses have theirs in their own poses.
    for (const id of ["big_sal", "bouncer", "gus", "peacoat", "penhallow", "picket_captain", "sandhog"]) expect(cat.jobs.some((j) => j.key === `char/${id}/defeat`), id).toBe(true);
  });

  it("paints the Runner and the Debtor a figure of their own in place of the Pickpocket's and the Mugger's", () => {
    // BRIEF 5.14 (owner): "Every new monster needs a new skin." The client's rows draw them on another's (a parent).
    for (const [id, f] of Object.entries(OWN_SKINS)) {
      expect(rows.find((r) => r.key === `char/${id}/idle`)?.parent, id).not.toBeNull();
      // The catalog's rule (jobs.ts): an enemy with a figure of its own is painted, so its rows lose the parent.
      expect(artRows(rows, (r) => r.kind === "char").find((r) => r.key === `char/${id}/idle`)?.parent, id).toBeNull();
      for (const pose of posesOf(f as never)) {
        const j = job(`char/${id}/${pose}`);
        expect(j.prompt, `${id} ${pose}`).toContain(f.look);
        expect(j.refs ?? [], `${id} ${pose}`).toEqual(pose === "idle" ? [] : [expect.stringMatching(new RegExp(`/char\\.${id}\\.idle\\.png$`))]);
      }
    }
    expect(OWN_SKINS["runner"]!.look).not.toMatch(/\bcap\b(?! and no)|jade/);
    expect(OWN_SKINS["debtor"]!.look).toContain(DEBTOR_LINE);
  });

  it("paints story v2's panels, pieces and plate under the list's keys, a panel passing its cast and any place by path", () => {
    for (const id of STORY_PANELS) {
      const j = job(`panel/${id}`);
      expect(j.prompt, id).toContain(core(PANEL_SCENES[id]!.act === 3 ? 3 : 1));
      // Story v3: a panel painted again passes its earlier picture last, from the rejected images.
      const again = PANEL_SCENES[id]!.repaint;
      expect(j.refs ?? [], id).toEqual([
        ...(PANEL_CAST[id] ?? []).map((c) => expect.stringMatching(new RegExp(`/${c.file.replace(/\./g, "\\.")}$`))),
        ...(again === undefined ? [] : [expect.stringMatching(new RegExp(`/rejected/${again.from.replace(/\./g, "\\.")}$`))]),
      ]);
      if ((PANEL_CAST[id] ?? []).some((c) => c.place === true)) expect(j.prompt.startsWith("The reference images show who and what is in this picture"), id).toBe(true);
    }
    for (const id of ["book", "bell", "candle", "chant", "chalk"]) {
      const j = job(`piece/${id}`);
      expect([j.transparent, j.file], id).toEqual([true, `piece.${id}.png`]);
      expect(j.prompt, id).toContain(core(3));
    }
    expect(job("bg/case/down_number_nine").prompt).toContain("great wall of glossy black glass");
    expect(job("person/old_miner").refs).toEqual([expect.stringMatching(/\/person\.old_sandhog\.png$/)]);
  });
});

describe("story v3 (Her Mark, 2026-12-08): the four dollars leave every picture, and Ida's carbon is one paper", () => {
  /** A picture's own words: its scene or object line, not the reference sentence that names what an earlier picture held. */
  const subject = (key: string): string => job(key).prompt.split("\n").find((l) => /^(Scene|Object): /.test(l)) ?? "";
  const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const REPAINTED = ["a1.pages", "a1.hill", "a3.clerk", "a2.home", "end.court", "doorstep_home"];

  it("paints the list's ten pictures, each repaint passing its earlier picture last and changing what the list names", () => {
    expect(job("panel/intro/stove").refs).toEqual([expect.stringMatching(/\/raw\/char\.ashworth\.idle\.png$/)]);
    expect(subject("panel/intro/stove")).toMatch(/dove-grey kid glove holds a black fountain pen .* a patrolman's dark blue wool tunic .* No face is in the picture\./);
    const desk = job("panel/intro/desk");
    expect(desk.refs).toEqual([expect.stringMatching(/\/raw\/bust\.ida\.png$/), expect.stringMatching(/\/raw\/panel\.intro\.four_dollars\.png$/)]);
    expect(desk.prompt.split("\n")[0]).toMatch(/^The reference images are two\. The first .* The last reference image is an earlier painting of this same picture: .* change only this: the dollar bills .* are gone/);
    for (const id of REPAINTED) {
      const again = PANEL_SCENES[id]!.repaint!;
      expect(job(`panel/${id}`).refs!.at(-1), id).toMatch(new RegExp(`/rejected/${escape(again.from)}$`));
      expect(job(`panel/${id}`).prompt, id).toContain(`change only this: ${again.change}`);
    }
    // The one reference of a panel that passes no people is its earlier picture, named so.
    expect(job("panel/a1.pages").prompt.split("\n")[0]).toMatch(/^The reference image is an earlier painting of this same picture: .* not an edit of the reference\.$/);
    expect(job("panel/a3.clerk").refs).toContainEqual(expect.stringMatching(/\/raw\/bust\.dot\.png$/));
    expect(subject("panel/a3.clerk")).toMatch(/grey herringbone tweed sleeve/);
    expect(subject("panel/a1.hill")).toMatch(/dove-grey kid glove resting on the frame/);
    expect([job("office/prop/blotter").transparent, job("relic/float").transparent]).toEqual([true, true]);
    // Words-art (2026-12-09; chrome.pictures.md): the relic is now Head Start, a case file already half filled in.
    expect(job("relic/float").prompt).toMatch(/Object: A buff manila case file folder lying open, its first sheet half filled in/);
  });

  it("names the same carbon in every picture that shows it, with no bills and no coin-sized knot, and paints only blanks for the client's words", () => {
    for (const key of ["panel/intro/desk", "panel/a3.clerk", "panel/a2.home", "panel/end.court", "panel/doorstep_home", "office/prop/blotter"]) {
      expect(subject(key), key).toMatch(/a thin lilac-grey carbon copy of a printed form,? folded in thirds/);
      expect(subject(key), key).not.toMatch(/dollar|\bbills?\b|coin/);
      expect(subject(key), key).toMatch(/no letters, words,? (or )?numbers/);
    }
    expect(subject("panel/a2.home")).not.toMatch(/knotted white handkerchief in his/);
    for (const key of ["panel/intro/desk", "panel/intro/stove"]) expect(subject(key), key).toMatch(/a broad plain empty band across/);
    expect(subject("panel/a1.pages")).toMatch(/an empty space of clean paper to its right beside every row/);
  });

  it("retires the old hook's pictures and one person's second look with why and renames the office's spot, keeping the files", () => {
    const keys = new Set(cat.jobs.map((j) => j.key));
    expect(Object.keys(RETIRED).sort()).toEqual(["office/prop/dollars", "panel/intro/four_dollars", "panel/intro/stairs", "person/ashworth", "person/chairman", "person/old_sandhog", "relic/four_dollars"]);
    for (const [key, r] of Object.entries(RETIRED)) {
      expect(keys.has(key), key).toBe(false);
      expect(keys.has(r.by), r.by).toBe(true);
      // Painted no more, and named among the skipped with why, so its file in the finals is accounted for.
      const why = key.startsWith("person/") ? "as one person's second look" : "with the old hook";
      expect(cat.skipped.find((x) => x.key === key)?.why, key).toMatch(new RegExp(`^retired ${escape(why)} .*: ${escape(r.by)} took its place; painted no more, its files kept$`));
    }
    // Her Mark 4d (story v2 C12): the art paints no figure of its own for a person who stands only on a pose of it.
    for (const key of ["person/ashworth", "person/chairman", "person/old_sandhog"]) expect(artRows(rows, () => false).some((r) => r.key === key), key).toBe(false);
    // A client that still lists a retired row is not asked to paint it.
    expect(artRows([...rows, { ...rows.find((r) => r.kind === "relic")!, key: "relic/four_dollars", contentId: "four_dollars", file: "relic.four_dollars" }], () => false).some((r) => RETIRED[r.key] !== undefined)).toBe(false);
    expect(briefs.relic["float"]).toBeDefined();
    expect(briefs.relic["four_dollars"]).toBeUndefined();
    const office = HUB_SPOTS["B"]!["office/base"]!;
    expect(Object.keys(office.hotspots)).toContain("blotter");
    expect(Object.keys(office.hotspots)).not.toContain("four_dollars");
    expect(Object.keys(office.props)).toEqual(["note", "tag", "paper", "chalk", "blotter"]);
    expect(Object.keys(readDesign()["office/base"].hotspots)).toContain("blotter");
  });
});

describe("words-art (2026-12-09): the faces the new words put beside a line (BUILD-WORDS.md §4, Portraits)", () => {
  const PORTRAITS = ["augie_paper", "big_sal", "ragman", "peacoat", "professor", "daly", "kowalczyk", "neighbor", "cobbler", "road_kid", "fulton_kid", "harbor_cop", "sal_boy", "miner", "pour_man", "night_man", "stevedore", "pit_miner", "foreman", "graves", "vail", "yard_man", "truck_driver", "strand_statement"];

  it("paints every portrait §4 lists under its key, in the busts' frame, on a clear ground", () => {
    for (const id of PORTRAITS) {
      const b = job(`bust/${id}`);
      expect([b.file, b.kind, b.transparent, b.size], id).toEqual([`bust.${id}.png`, "bust", true, [1024, 1024]]);
      expect(b.prompt, id).toContain("A head-and-shoulders portrait of one character, three-quarter view facing screen-right");
    }
  });

  it("paints a person the stage or the office already shows from that picture, so the face beside a line is one face", () => {
    const from: Readonly<Record<string, string>> = {
      big_sal: "char.big_sal.idle.png", ragman: "char.ragman.idle.png", peacoat: "char.peacoat.idle.png", professor: "char.professor.idle.png",
      graves: "char.butler.idle.png", vail: "char.vail.idle.png", miner: "person.old_miner.png", foreman: "person.foreman.png", truck_driver: "person.laundry_driver.png",
      cobbler: "parts/office.glass.cobbler.png", kowalczyk: "parts/office.glass.kowalczyk.png", augie_paper: "bust.augie.png", strand_statement: "bust.strand.png",
    };
    // Words-art 3 (2026-12-09): a portrait painted again passes its own earlier picture from the rejected images.
    const again: Readonly<Record<string, string>> = { stevedore: "bust.stevedore.a1.png" };
    for (const id of PORTRAITS) {
      const b = job(`bust/${id}`);
      if (again[id] !== undefined) expect(b.refs, id).toEqual([expect.stringMatching(new RegExp(`/rejected/${again[id]!.replace(/[.]/g, "\\.")}$`))]);
      else if (from[id] === undefined) expect(b.refs, id).toBeUndefined();
      else expect(b.refs, id).toEqual([expect.stringMatching(new RegExp(`/raw/${from[id]!.replace(/[.]/g, "\\.")}$`))]);
    }
    // A bystander who now speaks has the voice's bust, not the figure's words.
    expect(job("bust/foreman").prompt).toContain(VOICES["foreman"]!.look);
  });

  it("calls the youths youths in their late teens, never children, and paints no words on a paper", () => {
    for (const id of ["road_kid", "fulton_kid"]) expect(job(`bust/${id}`).prompt, id).toMatch(/in his late teens and plainly not a child/);
    for (const id of PORTRAITS) expect(job(`bust/${id}`).prompt.replaceAll("plainly not a child", ""), id).not.toMatch(/\b(boy|boys|child|children)\b/i);
    for (const id of ["augie_paper", "cobbler", "strand_statement"]) expect(job(`bust/${id}`).prompt, id).toMatch(/no letters, words or numbers/);
    expect(job("bust/augie_paper").prompt).toMatch(/a thin lilac-grey carbon copy of a printed form folded in thirds/);
  });
});

describe("words-art 2 (2026-12-09): what the W13 check sent back and the painter's not-reached list (yard/notes/words-art-2.md)", () => {
  it("paints each close the check sent back again from its earlier picture, set aside, changing only what it named", () => {
    const again: Readonly<Record<string, RegExp>> = {
      "close/dots_room": /under one single row of the second column only/,
      "close/sal": /about twice as tall as a ruled row.*the page's full width.*no finger or thumb is over the band/,
      "close/anchor": /battered dark brown felt hat.*nothing on it is grey, it has no black ribbon/,
      "close/numbers_man": /the two crouching men in suits are gone/,
      "close/last_call": /a small plain street lamp inside it; no eagle/,
      "close/hill_account": /about four ruled rows tall/,
      "close/stewards_report": /about a quarter of the picture's width and a quarter of its height, .*untilted/,
      "lead/fish_trucks": /nobody is seen inside it, no driver, no hat, no coat and no tie/,
      // Words-art 3 (2026-12-09; words-art-check-2.md): the stencil panels nearer, flat, inside a 1024-wide close's window.
      "close/down_number_nine": /crates stacked one on the other, each turned with its long side flat and square toward us.*inside the middle half of the picture's width/,
    };
    for (const [key, change] of Object.entries(again)) {
      const j = job(key);
      const w = WORDS[key]!;
      expect(w.repaint, key).toBeDefined();
      expect(j.refs!.at(-1), key).toMatch(new RegExp(`/rejected/${w.repaint!.from.replace(/\./g, "\\.")}$`));
      expect(j.prompt, key).toMatch(change);
      expect(j.prompt, key).toContain("is an earlier painting of this same picture");
    }
    expect(Object.entries(WORDS).filter(([, w]) => w.repaint !== undefined).map(([k]) => k).sort()).toEqual(Object.keys(again).sort());
    // Cheap Wine (Sneaky Pete) lies on its side inside the card's band; the Anchor's plate keeps a working man's hat.
    expect(job("card/sneaky_pete").prompt).toMatch(/lying on its side along a wet stone ledge/);
    expect(job("bg/case/closing_time_at_the_anchor").prompt).not.toMatch(/grey felt hat/);
  });

  it("gives the chalk boy a head no one could take for the jungle's road kid, and paints the jungle's kinds what their names mean", () => {
    const boy = job("bust/road_kid").prompt;
    expect(boy).toMatch(/bare-headed with no cap or hat/);
    expect(boy).not.toMatch(/newsboy cap|grey cap/);
    expect(job("office/glass/road_kid").prompt).not.toMatch(/newsboy cap/);
    const named: Readonly<Record<string, RegExp>> = {
      jungle_buzzard: /bottle/, mack: /straight razor/, yard_bull: /railroad lantern.*badge|badge.*railroad lantern/, nightbird: /whistling.*street lamp/,
      torpedo: /gun/, flatfoot: /banknote.*breast pocket/, precinct_dick: /shield badge/, sandhog: /lamp on its front/,
    };
    expect(Object.keys(PLATE_FACES).sort()).toEqual(Object.keys(named).sort());
    for (const [id, what] of Object.entries(named)) {
      const b = job(`bust/${id}`);
      expect(content.enemies[id as keyof typeof content.enemies], id).toBeDefined();
      expect(b.refs, id).toEqual([expect.stringMatching(new RegExp(`/raw/char\\.${id}\\.idle\\.png$`))]);
      expect(b.prompt, id).toMatch(what);
    }
  });
});

describe("words-art 3 (2026-12-09): the four the second check sent back (yard/notes/words-art-check-2.md)", () => {
  it("paints the marked man with the Last Car close's face and its rough chalk, from a crop of the close", () => {
    const j = job("person/marked_man");
    expect(j.refs).toEqual([expect.stringMatching(/\/raw\/parts\/close\.last_car\.marked_man\.png$/), expect.stringMatching(/\/rejected\/person\.marked_man\.a1\.png$/)]);
    expect(j.prompt).toMatch(/gaunt man in his fifties with a long face, hollow cheeks.*clean-shaven with no moustache/);
    expect(j.prompt).toMatch(/a rough smear of lemon-yellow chalk/);
    expect(j.prompt).not.toMatch(/clipped brown moustache|a short stroke with a small cross/);
  });

  it("puts nothing grey on Strand's head or in his hand: the gentleman in gray's mark is the gentleman's alone", () => {
    const j = job("person/strand");
    expect(j.refs).toEqual([expect.stringMatching(/\/raw\/bust\.strand\.png$/), expect.stringMatching(/\/rejected\/person\.strand\.a1\.png$/)]);
    expect(j.prompt).toMatch(/no hat at all, neither on his head nor in his hand/);
    expect(j.prompt).not.toMatch(/fedora|homburg|grey felt|gr[ae]y gloves/i);
  });

  it("dresses the stevedore unlike the Miner's plate bust: a jersey and pea jacket, the hook at his belt", () => {
    const j = job("bust/stevedore");
    expect(j.prompt.startsWith("The reference image is an earlier head-and-shoulders portrait of this same person.")).toBe(true);
    expect(j.prompt).toMatch(/navy-blue knit jersey.*pea jacket/);
    expect(j.prompt).toMatch(/hangs from his broad leather belt at his hip, not over his shoulder/);
    expect(j.prompt).not.toMatch(/red flannel|canvas work vest|hooked over one shoulder/);
  });
});

// ---------------------------------------------------------------------------
// Legs and shoes against the bands (the probe's bandcheck.py, carried here):
// round 3's greyed bands cost dark-legged figures 15 to 25% of their outline,
// and cleared's detective lost 9 to 15% where his navy trousers met the band.

/** sRGB hex to CIELAB (D65), as the probe's hue.py measures. */
function lab(hex: string): readonly [number, number, number] {
  const lin = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const [r, g, b] = lin as [number, number, number];
  const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
  const [fx, fy, fz] = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116)) as [number, number, number];
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
const deltaE = (a: string, b: string): number => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]!));

/**
 * The Debtor is drawn on other Act 1 sprites (story §10): Leon on Mack, Haller on the Goon, the yard man on the Mugger,
 * likely Stanley on the Pickpocket and June on the Nightbird; and, since top-up 3, as people of its own (debtors.ts).
 */
const DEBTOR_SPRITES = ["mack", "goon", "mugger", "pickpocket", "nightbird", "debtor", ...Object.keys(DEBTOR_FIGURES).map((id) => `debtor:${id}`)];
/** The district plates of each act (story §3). */
const ACT_DISTRICTS: Readonly<Record<number, readonly string[]>> = { 1: ["flats", "narrows"], 2: ["lantern_row", "narrows", "cut"], 3: ["crown_hill"] };

/** Who can stand on which plate: (plate key, enemy id, "augie" or "person:<id>" for a bystander, why). */
function standings(): readonly (readonly [string, string, string])[] {
  const known = new Set(Object.keys(content.enemies));
  const named = (x: unknown): string[] => (x === undefined ? [] : [...JSON.stringify(x).matchAll(/"enemy":"([a-z_]+)"/g)].map((m) => m[1]!).filter((id) => known.has(id)));
  const plateOf = (caseId: string): string => {
    const staged = ACT_CASES[caseId];
    if (staged !== undefined) return staged.plate;
    const r = art.find((x) => x.key === `bg/case/${caseId}`);
    if (r === undefined) throw new Error(`no plate row for case ${caseId}`);
    return r.parent ?? r.key;
  };
  const out: [string, string, string][] = [];
  for (const key of Object.keys(PLATE_SCENES)) out.push([key, "augie", "the detective stands on every plate"]);
  const regular = (def: EnemyDef, act: number): boolean => def.acts.includes(act as never) && !["elite", "boss", "rival"].includes(def.role) && def.id !== "debtor";
  for (const c of Object.values(content.cases)) {
    const seen = new Set<string>();
    const queue = named(c);
    while (queue.length > 0) {
      const id = queue.pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push(...named(content.enemies[id as keyof typeof content.enemies]));
    }
    const plate = plateOf(c.id);
    for (const id of seen) for (const who of id === "debtor" ? DEBTOR_SPRITES : [shownAs(id)]) out.push([plate, who, `case ${c.id}`]);
    // A street case's enemies are tuning's to change, so it is checked against every regular enemy of its act.
    if (c.street) for (const def of enemies.filter((d) => regular(d, c.act))) out.push([plate, def.id, `street case ${c.id}`]);
  }
  for (const [id, p] of Object.entries(PEOPLE)) for (const c of p.cases) out.push([plateOf(c), `person:${id}`, `bystander in ${c}`]);
  // A station's contact stands on its district's view (art-hub: the hub design §3.4).
  for (const [id, p] of Object.entries(PEOPLE)) for (const d of p.stations ?? []) out.push([`bg/district/${d}`, `person:${id}`, `station in ${d}`]);
  // An act's plate is the fallback for any case of its act (resolve.ts plateKeyOf), so every enemy of the act can stand on it.
  for (const act of [1, 2, 3])
    for (const def of enemies.filter((d) => (d.acts as readonly number[]).includes(act))) for (const who of def.id === "debtor" ? DEBTOR_SPRITES : [shownAs(def.id)]) out.push([`bg/act/${act}`, who, `Act ${act}'s plate`]);
  const acts = new Set(Object.values(content.cases).map((c) => c.act as number));
  for (const def of enemies.filter((d) => d.id !== "debtor"))
    for (const act of def.acts as readonly number[]) if (!acts.has(act)) for (const d of ACT_DISTRICTS[act] ?? []) out.push([`bg/district/${d}`, def.id, `Act ${act} has no cases in content yet`]);
  // Acts 2 and 3 as their designs stage them (acts.ts): every case's people on its plate, and every regular of the act
  // (content's Goon, Rat and Chorister among them) on every plate its street and reused cases stand on.
  for (const [id, c] of Object.entries(ACT_CASES)) {
    for (const who of c.enemies) out.push([c.plate, who, `case ${id}`]);
    for (const x of c.people) out.push([c.plate, x.enemy === true ? x.id : `person:${x.id}`, `in the picture in ${id}`]);
  }
  for (const act of [2, 3] as const) {
    const regulars = [...Object.entries(ACT_FIGURES).filter(([, f]) => f.act === act && f.role === "regular").map(([id]) => id), ...enemies.filter((d) => regular(d, act)).map((d) => d.id)];
    for (const plate of ACT_REUSED_PLATES[act]) for (const who of regulars) out.push([plate, who, `Act ${act}'s street and reused cases`]);
  }
  return out;
}

describe("legs and shoes against every band a character can stand on (packet B, Legs and shoes)", () => {
  const legs = new Map(table("Legs and shoes").map((r) => [r[0]!, { legs: r[2]!, shoes: r[4]! }]));
  const nameOf = (id: string): string =>
    id === "augie"
      ? "Augie Sloane"
      : id.startsWith("person:")
        ? PEOPLE[id.slice("person:".length)]!.name
        : id.startsWith("debtor:")
          ? DEBTOR_FIGURES[id.slice("debtor:".length)]!.name
          : (ACT_FIGURES[id]?.name ?? content.enemies[id as keyof typeof content.enemies]!.name);

  it("lists legs and shoes for every character with a sheet, every bystander and every Debtor figure, and nobody else", () => {
    // Hale is both the Act 3 boss and a person at the ball, under one name and one row.
    expect([...legs.keys()].sort()).toEqual(
      [
        ...new Set([
          ...cat.sheets.map((s) => nameOf(s.key.slice("sheet/".length))),
          ...Object.keys(PEOPLE).map((id) => nameOf(`person:${id}`)),
          ...Object.keys(DEBTOR_FIGURES).map((id) => nameOf(`debtor:${id}`)),
          ...Object.keys(ACT_FIGURES).map((id) => nameOf(id)),
          ...Object.keys(OWN_SKINS).map((id) => nameOf(id)),
        ]),
      ].sort(),
    );
    for (const [name, l] of legs) for (const hex of [l.legs, l.shoes]) expect(hex, name).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("keeps every pairing the story and the case-to-plate map make at a CIELAB ΔE of 20 or more", () => {
    const pairs = standings();
    expect(pairs.some(([p, w]) => p === "bg/case/night_court" && w === "nightbird")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/district/crown_hill" && w === "chorister")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/case/the_roofs" && w === "mack")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/case/coffee_in_the_jungle_act1" && w === "person:tuesday")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/act/1" && w === "big_sal")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/case/the_ledger_cage" && w === "debtor:debtor_june")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/case/sluice_gate_nine" && w === "dunne")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/case/the_paddy_wagon_act1" && w === "usher")).toBe(true);
    expect(pairs.some(([p, w]) => p === "bg/case/under_crown_hill" && w === "person:dot_league")).toBe(true);
    const low: string[] = [];
    for (const [plate, who, why] of pairs) {
      const band = PLATE_SCENES[plate]!.band;
      // A man who borrows another's paintings (the client's ART_OF) stands in that man's legs and shoes.
      const l = legs.get(nameOf(who)) ?? legs.get(nameOf(ART_OF[who] ?? who));
      if (l === undefined) throw new Error(`packet B gives no legs and shoes for ${nameOf(who)} (${why})`);
      for (const [part, hex] of [["legs", l.legs], ["shoes", l.shoes]] as const) {
        const d = deltaE(hex, band.hex);
        if (d < 20) low.push(`${nameOf(who)}'s ${part} ${hex} on ${plate} (${band.name} ${band.hex}): ΔE ${d.toFixed(1)}, ${why}`);
      }
    }
    expect(low).toEqual([]);
  });

  it("dresses the enemies a case puts on screen together in different colour families", () => {
    // The pulp sheets (2026-12-03): the Pickpocket's jade coat, the Mugger's teal jacket and the Yard Bull's sea-green slicker read as one
    // blue-green family on Fulton Street and at the paddy wagon. A Debtor is a copy of another sprite, and the Ragman's coat is every colour.
    const main = new Map(table("Legs and shoes").map((r) => [r[0]!, r[5]!]));
    const known = new Set(Object.keys(content.enemies));
    const named = (x: unknown): string[] => (x === undefined ? [] : [...JSON.stringify(x).matchAll(/"enemy":"([a-z_]+)"/g)].map((m) => m[1]!).filter((id) => known.has(id)));
    const clashes: string[] = [];
    // Benny and the Flatfoots share the police blue the story puts them all in (§7, §10); M2 (2026-12-07): content now holds
    // Act 2's cases too (bennys_envelope), so the content's cases are read with the same exception as acts.ts's.
    const sameUniform = new Set(["Flatfoot on the Take", "Sergeant Benny Lusk"]);
    for (const c of Object.values(content.cases)) {
      const seen = new Set<string>();
      const queue = named(c);
      while (queue.length > 0) {
        const id = queue.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        queue.push(...named(content.enemies[id as keyof typeof content.enemies]));
      }
      const by = new Map<string, string>();
      for (const id of new Set([...seen].filter((e) => e !== "debtor" && e !== "ragman").map(shownAs))) {
        const family = main.get(nameOf(id));
        if (family === undefined) throw new Error(`packet B gives ${nameOf(id)} no Main colour`);
        const other = by.get(family);
        if (other !== undefined && !(sameUniform.has(other) && sameUniform.has(nameOf(id)))) clashes.push(`${c.id}: ${other} and ${nameOf(id)} are both ${family}`);
        by.set(family, nameOf(id));
      }
    }
    // Acts 2 and 3 (acts.ts ACT_CASES), with the same exception.
    for (const [id, c] of Object.entries(ACT_CASES)) {
      const by = new Map<string, string>();
      for (const who of c.enemies) {
        const name = nameOf(who);
        const family = main.get(name);
        if (family === undefined) throw new Error(`packet B gives ${name} no Main colour`);
        const other = by.get(family);
        if (other !== undefined && !(sameUniform.has(other) && sameUniform.has(name))) clashes.push(`${id}: ${other} and ${name} are both ${family}`);
        by.set(family, name);
      }
    }
    // Known, Act 1's and not this run's (art-acts, 2026-12-05): the yard-screen merge (fe383356) stages the Mugger in Night
    // Court beside the Nightbird, both red since the pulp sheets; a repaint or a restaging is Act 1's owner's call.
    expect(clashes).toEqual(["night_court: Mugger and Nightbird are both red"]);
    expect(main.get("Augie Sloane")).not.toBe(main.get("Big Sal"));
    for (const [name, family] of main) if (name !== "Augie Sloane") expect(family, name).not.toBe(main.get("Augie Sloane"));
  });

  it("measures as the probe did: its tightest pair and a near-black band that fails", () => {
    // bandcheck.txt: Mack's slate-blue trousers on the Flats' Prussian blue, ΔE 21.6; the Nightbird's heels on round 3's slate band failed.
    expect(deltaE("#5D7190", "#1C4470")).toBeCloseTo(21.6, 1);
    expect(deltaE("#161414", "#2B2D33")).toBeLessThan(20);
  });
});

describe("cards, objects and panels", () => {
  it("names the ground of every card, as its brief does, and notes a brief that does not", () => {
    // Packet B's card closing: "against a flat painted ground of one clear colour, which the picture names".
    const cards = cat.jobs.filter((j) => j.kind === "card");
    // Every card in content, and those the art paints ahead of it (rows.ts EXTRA_CARDS).
    expect(cards.length).toBe(Object.keys(content.cards).length + extraCards.length);
    for (const j of cards) expect(j.prompt, j.key).toMatch(/\bground\b[^.]* is |\bagainst (a|an|the)\b/);
    const someCard = Object.keys(content.cards)[0]!;
    expect(catalogOf("B", { card: { [someCard]: "a cracked tumbler on a wet bar" }, relic: {} }).notes.join(" ")).toContain(`card briefs that name no ground, which the card closing says the picture names: ${someCard}`);
  });

  it("asks every card for what both card windows keep: the middle two-thirds of the width and the middle half of the height", () => {
    // Pulp lookers (2026-12-03): skin B's 2:1 window cut eureka's burst notebook, night_shift's lantern and pick_the_lock's keyhole
    // from a 3:1 picture, and the 3:1 strip cut duck's bottle and rough_up's face from a 2:1 one.
    const cards = cat.jobs.filter((j) => j.kind === "card");
    for (const j of cards) expect(j.prompt, j.key).toContain("inside the middle two-thirds of its width and the middle half of its height, which is all the card shows: ");
  });

  it("puts a card's ground after the detective's look, where the brief's subject ends", () => {
    // The probe's haymaker named its ground after his paragraph; a ground sentence before it was buried.
    const someCard = Object.keys(content.cards)[0]!;
    const c = catalogOf("B", { card: { [someCard]: "The detective ducks a thrown bottle. The ground behind him is a strong cobalt blue." }, relic: {} });
    const line = c.jobs.find((x) => x.key === `card/${someCard}`)!.prompt.split("\n").find((l) => l.startsWith("A card illustration"))!;
    expect(line).toMatch(/which is all the card shows: The detective ducks a thrown bottle\. The detective, Augie Sloane, 41: .* grey stubble along the jaw and cheeks\. The ground behind him is a strong cobalt blue\.$/);
  });

  it("draws a relic with the relic frame, the object closing and the object background, never the figure closing or a ground", () => {
    const relics = cat.jobs.filter((j) => j.kind === "relic");
    expect(relics.map((j) => j.key).sort()).toEqual(Object.keys(content.relics).map((id) => `relic/${id}`).sort());
    const someRelic = Object.keys(content.relics)[0]!;
    const grounded = catalogOf("B", { card: {}, relic: { [someRelic]: "A battered brass lighter. The ground behind it is a clear red." } });
    expect(grounded.jobs.find((x) => x.key === `relic/${someRelic}`)!.prompt).toContain("Object: A battered brass lighter.\n");
    for (const j of relics) {
      expect(j.prompt, j.key).not.toMatch(/\bground behind/);
      expect(j.prompt.split("\n")[0], j.key).toMatch(new RegExp(`^${block("Frame line for relics").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} Object: `));
      expect(j.prompt, j.key).not.toContain(block("Figure closing"));
      expect(j.transparent, j.key).toBe(true);
    }
  });

  it("draws each story panel as one close subject in its act's core, with its ground named and no stage", () => {
    // Room 9's hanging bulb is a light from above, so it is not painted in Act 3's light from below.
    expect(job("panel/room9").prompt).toContain(core(1));
    expect(job("panel/ball").prompt).toContain(core(3));
    // An amendment's `replace` (a looker's reject, amendments.json) may change a scene's words in its prompt of record.
    const amends = readAmendments(AMENDMENTS_PATH, "B");
    for (const [id, p] of Object.entries(PANEL_SCENES)) {
      const j = job(`panel/${id}`);
      expect(j.prompt, id).toContain((amends[`panel/${id}`]?.replace ?? []).reduce((t, r) => t.replace(r.from, r.to), p.scene));
      expect(p.scene, id).toMatch(/The ground is /);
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
    expect(briefed.briefs.card.total).toBe(Object.keys(content.cards).length + extraCards.length);
    expect(briefed.briefs.card.missing.length).toBe(Object.keys(content.cards).length + extraCards.length - 1);
    expect(briefed.briefs.card.missing).not.toContain(someCard);
    expect(briefed.briefs.card.unknown).toEqual(["nonesuch"]);
    expect(briefed.briefs.relic.missing.length).toBe(Object.keys(content.relics).length - 1);
    expect(bare.briefs.card.missing.length).toBe(Object.keys(content.cards).length + extraCards.length);
    // A card the art paints ahead of content is painted from its brief, and skipped, with its amendment, when there is none.
    for (const id of extraCards) {
      expect(content.cards[id as keyof typeof content.cards], id).toBeUndefined();
      expect(job(`card/${id}`).prompt, id).toContain(briefs.card[id]!.replace(/\s*The ground behind [^.]*\.$/, ""));
      expect(bare.skipped.map((x) => x.key), id).toContain(`card/${id}`);
    }
  });

  it("dresses a cast member a brief shows in the colour of its approved sheet", () => {
    // The pulp pilot (2026-12-03): jab's yard bull was still in the sea-green slicker, rough_up's mugger in the teal jacket and
    // gumshoe's pickpocket in bottle green, after the pulp sheets had made them black, crimson and jade (packet B, Character colours).
    const recipe = readPacket("B", packetPath("B"));
    const flat = (s: string): string => s.toLowerCase().replace(/-/g, " ");
    const cast: readonly { readonly id: string; readonly shown: RegExp; readonly colour: string }[] = [
      { id: "mugger", shown: /\bmugger\b/i, colour: "crimson" },
      { id: "yard_bull", shown: /\b(railroad|yard) bull\b/i, colour: "black" },
      { id: "pickpocket", shown: /\bpickpocket\b/i, colour: "jade green" },
      { id: "mack", shown: /\ba mack\b/i, colour: "slate blue" },
      { id: "goon", shown: /\bgoon\b/i, colour: "white undershirt" },
      { id: "big_sal", shown: /\bloan shark\b/i, colour: "wine red" },
      { id: "peacoat", shown: /\bsailor\b/i, colour: "cobalt blue" },
      { id: "ragpicker", shown: /\bragpicker\b/i, colour: "denim blue" },
      { id: "professor", shown: /\bmortarboard\b/i, colour: "dusty violet" },
    ];
    const stale: string[] = [];
    for (const c of cast) {
      expect(flat(recipe.paint(content.enemies[c.id as keyof typeof content.enemies]!.name)!), c.id).toContain(c.colour);
      for (const [id, brief] of [...Object.entries(briefs.card), ...Object.entries(briefs.relic)]) {
        if (c.shown.test(brief) && !flat(brief).includes(c.colour)) stale.push(`${id} shows the ${c.id} without "${c.colour}"`);
      }
    }
    expect(stale).toEqual([]);
  });

  it("reads the briefs files, missing files as none, and refuses a brief that is not text", () => {
    const dir = testDir("yard-art-");
    expect(readSubjects(dir)).toEqual({ card: {}, relic: {} });
    writeFileSync(join(dir, "cards.json"), JSON.stringify({ [someCard]: "  a brief  " }));
    expect(readSubjects(dir).card).toEqual({ [someCard]: "a brief" });
    writeFileSync(join(dir, "relics.json"), JSON.stringify({ [someRelic]: 3 }));
    expect(() => readSubjects(dir)).toThrow(/not a non-empty string/);
    writeFileSync(join(dir, "relics.json"), JSON.stringify(["a list"]));
    expect(() => readSubjects(dir)).toThrow(/not a JSON object/);
  });
});

describe("per-image amendments (amendments.json: a looker's reject answered in the prompt of record)", () => {
  const sheetsOf = (j: Job): readonly string[] => (j.refs ?? []).map((r) => r.split("/").at(-1)!);
  const tryWith = (amendments: Amendments) => () => catalogOf("B", briefs, amendments);

  it("replaces one pose's words and drops the character line's fixed pose from that pose alone", () => {
    // Pulp looker (2026-12-03): the Pickpocket's Jostle came back as his idle from the waist up; the line's watch and pocket beat the attack words.
    const watch = "its hand holding a lifted brass pocket watch on its chain";
    expect(poseLine(job("char/pickpocket/attack"))).toContain("neither hand is in a pocket");
    expect(job("char/pickpocket/attack").prompt).not.toContain(watch);
    expect(job("char/pickpocket/idle").prompt).toContain(watch);
    expect(job("char/mugger/attack").prompt).not.toContain("raised high");
    expect(job("char/mugger/idle").prompt).toContain("A lead pipe raised high in one hand.");
    const drink = readAmendments(AMENDMENTS_PATH, "B")["char/augie/drink"]!.pose!;
    expect(poseLine(job("char/augie/drink"))).toBe(`Pose: ${drink}.`);
    expect(poseLine(catalogOf("B", briefs, {}).jobs.find((j) => j.key === "char/augie/drink")!)).not.toContain(drink);
  });

  it("passes the sheets of the cast members a card shows, after the detective's, and names each in the reference sentence", () => {
    // Pulp lookers (2026-12-03): seven cards drew a cast member off his sheet (the Ragman, the Professor, Big Sal, the Peacoat ...).
    const both = job("card/closing_in");
    expect(sheetsOf(both)).toEqual(["sheet.augie.png", "sheet.ragman.png"]);
    expect(both.prompt.split("\n")[0]).toMatch(/^The reference images are character model sheets, .*: the first shows the detective, the second shows the crime boss\. /);
    // M2 (2026-12-07): Elementary, this test's card alone, left content in the retune; Get Under His Skin shows Big Sal alone.
    const alone = job("card/get_under_his_skin");
    expect(sheetsOf(alone)).toEqual(["sheet.big_sal.png"]);
    expect(alone.prompt.split("\n")[0]).toMatch(/^The reference image is a character model sheet showing one loan shark /);
    expect(sheetsOf(catalogOf("B", briefs, {}).jobs.find((j) => j.key === "card/get_under_his_skin")!)).toEqual([]);
  });

  it("lists an amendment for a picture it does not make, and refuses one that does not apply: a pose off a sprite, sheets off a card, text not found exactly once", () => {
    // An amendment for a picture not made here waits and is listed (M2, 2026-12-07: the retune dropped six cards from
    // content, and the one amendment among them stopped the whole catalog before it wrote anything).
    expect(tryWith({ "card/nonesuch": { why: "x" } })().notes.at(-1)).toBe("amendments for pictures this catalog does not make, kept for when it does: card/nonesuch");
    expect(tryWith({ "card/closing_in": { why: "x", pose: "y" } })).toThrow(/amends a pose, but it is a card/);
    expect(tryWith({ "char/mugger/attack": { why: "x", sheets: ["ragman"] } })).toThrow(/only a card takes/);
    expect(tryWith({ "char/mugger/attack": { why: "x", replace: [{ from: "words no prompt has", to: "" }] } })).toThrow(/occurs 0 times/);
    expect(tryWith({ "char/mugger/attack": { why: "x", replace: [{ from: " the ", to: " a " }] } })).toThrow(/occurs \d+ times in its prompt, not once/);
    expect(tryWith({ "card/closing_in": { why: "x", sheets: ["nonesuch"] } })).toThrow(/no enemy nonesuch/);
  });

  it("reads one skin's amendments, none when the file or the skin is absent, and refuses one without a why or with a field it does not know", () => {
    const path = join(testDir("yard-art-"), "amendments.json");
    expect(readAmendments(path, "B")).toEqual({});
    writeFileSync(path, JSON.stringify({ C: { "card/x": { why: "y" } } }));
    expect(readAmendments(path, "B")).toEqual({});
    expect(readAmendments(path, "C")).toEqual({ "card/x": { why: "y" } });
    writeFileSync(path, JSON.stringify({ B: { "card/x": { pose: "y" } } }));
    expect(() => readAmendments(path, "B")).toThrow(/needs a why/);
    writeFileSync(path, JSON.stringify({ B: { "card/x": { why: "y", sheet: ["ragman"] } } }));
    expect(() => readAmendments(path, "B")).toThrow(/unknown fields sheet/);
    writeFileSync(path, JSON.stringify({ B: { "card/x": { why: "y", replace: [{ from: "a" }] } } }));
    expect(() => readAmendments(path, "B")).toThrow(/replace is not a list/);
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
    const c = catalogOf("C", briefs);
    const letterbox = c.jobs.filter((j) => j.kind === "bgCase" || j.kind === "bgDistrict" || j.kind === "bgAct");
    // 22 cases, the five once staged on their district among them (2026-12-04), and five districts.
    expect(letterbox.length).toBe(32 + Object.keys(ACT_PLATES).length);
    for (const j of letterbox) {
      expect(j.prompt, j.key).toContain("meets the floor about halfway down the picture");
      expect(j.prompt, j.key).not.toContain("Stage layout");
    }
    expect(c.jobs.find((j) => j.key === "bg/case/fulton_street_at_dawn")!.prompt).not.toContain("at night");
  });
});

describe("Acts 2 and 3 (art-acts, 2026-12-05: painted ahead of content from the staged designs)", () => {
  const recipe = readPacket("B", packetPath("B"));

  it("paints every enemy, elite and boss of the two acts in its poses, facing screen-left, the idle first and every other pose from it", () => {
    // 22 of art-acts, and top-up 4's Hale's Shadow and story v2's Deep Shift and Diver.
    expect(Object.keys(ACT_FIGURES).length).toBe(25);
    for (const [id, f] of Object.entries(ACT_FIGURES)) {
      expect(posesOf(f), id).toEqual(f.role === "boss" ? ["idle", "attack1", "attack2", "hit", "defeat"] : ["idle", "attack", "hit"]);
      for (const pose of posesOf(f)) {
        const j = job(`char/${id}/${pose}`);
        expect([j.transparent, j.size], `${id} ${pose}`).toEqual([true, f.wide === true ? [1536, 1024] : [1024, 1536]]);
        expect(j.prompt, `${id} ${pose}`).toContain(core(f.act));
        expect(j.prompt, `${id} ${pose}`).toContain(f.look);
        if (f.wide !== true) expect(poseLine(j), `${id} ${pose}`).toMatch(/facing screen-left/);
        expect(poseLine(j), `${id} ${pose}`).not.toMatch(/facing screen-right/);
        if (pose === "idle") {
          expect(j.refs ?? [], id).toEqual(f.bust === undefined ? [] : [expect.stringMatching(new RegExp(`/bust\\.${f.bust}\\.png$`))]);
          expect(j.prompt.startsWith("The reference image is a head-and-shoulders portrait of this person."), id).toBe(f.bust !== undefined);
        } else {
          expect(j.refs, `${id} ${pose}`).toEqual([expect.stringMatching(new RegExp(`/char\\.${id}\\.idle\\.png$`))]);
          expect(j.prompt.startsWith("The reference image is a full-length figure of this person."), `${id} ${pose}`).toBe(true);
        }
      }
      if (f.poses["defeat"] !== undefined) expect(f.poses["defeat"], id).toContain("with no blood, cuts or wounds");
      if (f.poses["hit"] !== undefined) expect(f.poses["hit"], id).toMatch(/no blood|cuts or wounds/);
      // Ruling 1: no yellow, mustard or tan main garment; braid, chalk and a watch chain may be.
      for (const piece of f.look.split(/(?<=[.;])\s/)) {
        if (!/\b(over)?coat|jacket|gown|slicker|suit|coveralls|overalls|livery\b/.test(piece)) continue;
        expect(piece.replace(/sick-ochre braid|ochre band|gold watch chain|chalked bright lemon yellow/g, ""), id).not.toMatch(/\b(yellow|mustard|tan|khaki|ochre|gold)\b/i);
      }
    }
    // The Tenants are shadow with one lit window; the League's servants carry light (story §5).
    for (const id of ["guest_from_below"]) expect(ACT_FIGURES[id]!.look, id).toMatch(/plum-black dark.*one small lit window/);
    expect(ACT_FIGURES["lamplighter"]!.look).toMatch(/flame .*the brightest thing on him/);
    expect(OVERLAYS["mirror_door"]!.subject).toMatch(/one small lit window/);
    expect(OVERLAYS["landlord"]!.subject).toMatch(/one tall lit window/);
  });

  it("paints Dot in each act's dress from her portrait's face, and every person of the two acts in its act's core", () => {
    // Story v2 (art-list.md A1): Dot is one person in one look, painted again from the coat-check figure; the League figure stays as it was.
    const dot = job("person/dot");
    expect(dot.refs?.[0]).toMatch(/\/bust\.dot\.png$/);
    expect(dot.prompt).toContain("dressed as described below, not as in either reference");
    expect(dot.prompt).toMatch(/self-hacked short hair, a strong clear red, with no wig or hat.*boy's grey tweed coat.*cigarette tin of lockpicks/);
    expect(dot.prompt).toContain(core(1));
    const league = job("person/dot_league");
    expect(league.refs, "dot_league").toEqual([expect.stringMatching(/\/bust\.dot\.png$/)]);
    expect(league.prompt).toContain("dressed as described below, not as in the portrait");
    expect(job("person/dot_league").prompt).toMatch(/pallid lilac.*much too big for her.*cigarette tin of lockpicks.*not bound/);
    for (const [id, p] of Object.entries(PEOPLE)) if (p.act !== undefined && RETIRED[`person/${id}`] === undefined) expect(job(`person/${id}`).prompt, id).toContain(core(p.act));
    expect(job("person/inspector").refs).toEqual([expect.stringMatching(/\/bust\.ostrow\.png$/)]);
  });

  it("paints the two acts' plates, overlays and ending panels, each in its act's core, the panels passing the run's people by path", () => {
    for (const [id, act] of Object.entries(ACT_PLATES)) {
      const j = job(`bg/case/${id}`);
      expect(j.prompt, id).toContain(core(act));
      expect(j.prompt, id).toContain(recipe.cleared!.stage(act, false));
      expect(PLATE_SCENES[`bg/case/${id}`]!.raining, id).toBeUndefined();
    }
    for (const [id, o] of Object.entries(OVERLAYS)) {
      const j = job(`${o.kind}/${id}`);
      expect([j.transparent, j.file], id).toEqual([true, `${o.kind}.${id}.png`]);
      expect(j.prompt, id).toContain(core(o.act ?? 3));
      expect(j.prompt.split("\n").at(-1), id).toMatch(/^Background: fully transparent/);
    }
    for (const id of ACT_PANELS) {
      const j = job(`panel/${id}`);
      expect(j.prompt, id).toContain(core(1));
      // Story v2 (A1): the doorstep painted again from its earlier picture, passed last.
      const again = PANEL_SCENES[id]!.repaint;
      expect(j.refs ?? [], id).toEqual([...(PANEL_CAST[id] ?? []).map((c) => expect.stringMatching(new RegExp(`/${c.file.replace(/\./g, "\\.")}$`))), ...(again === undefined ? [] : [expect.stringMatching(new RegExp(`/rejected/${again.from.replace(/\./g, "\\.")}$`))])]);
      if (PANEL_CAST[id] !== undefined) expect(j.prompt.startsWith("The reference images show the people in this picture"), id).toBe(true);
      expect(PANEL_SCENES[id]!.scene, id).not.toMatch(/\b(MAYOR|HEART)\b/);
    }
  });

  it("stages every case of the two acts with enemies and people the art paints", () => {
    for (const [id, c] of Object.entries(ACT_CASES)) {
      expect(PLATE_SCENES[c.plate], `${id}: ${c.plate}`).toBeDefined();
      for (const e of c.enemies) expect(ACT_FIGURES[e] !== undefined || content.enemies[e as keyof typeof content.enemies] !== undefined, `${id}: ${e}`).toBe(true);
      for (const x of c.people) expect(x.enemy === true ? ACT_FIGURES[x.id] : PEOPLE[x.id], `${id}: ${x.id}`).toBeDefined();
    }
    for (const [id, act] of Object.entries(ACT_PLATES)) expect(Object.values(ACT_CASES).some((c) => c.plate === `bg/case/${id}` && c.act === act), id).toBe(true);
  });
});

describe("the screens between cases (art-hub, 2026-12-06: the hub design §10)", () => {
  const hubJobs = cat.jobs.filter((j) => HUB[j.key] !== undefined);
  it("paints every picture the design lists, each under its key with dots for slashes", () => {
    // §10.1's list: the map and three lights, the office and its three windows, four props, four visitors, four panels, two shops, the library.
    const want = [
      "map/harrow", "map/lights.1", "map/lights.2", "map/lights.3",
      "office/base", "office/window.1", "office/window.2", "office/window.3",
      "office/prop/note", "office/prop/tag", "office/prop/paper", "office/prop/chalk",
      "office/glass/ida", "office/glass/tuesday", "office/glass/cobbler", "office/glass/kowalczyk",
      "panel/intro/city", "panel/intro/desk", "panel/intro/dot", "panel/intro/stove",
      "shop/pawnshop", "shop/gilded_bell", "dayoff/library",
    ];
    // And Ida's carbon on the blotter (story v3), which the office painting leaves bare for Act 3; and story v2's five ritual pieces (top-up 4).
    // Words-art (2026-12-09): Sal's card in the door, Act 1 day 9's chalked cage and the road kid at the glass.
    // And Act 2's glove and handbill, Act 3's pawn ticket, and four finds' pieces (taper, tallow, trolley bell, Tuesday's chalk).
    const words = ["office/prop/sal_card", "office/prop/chalk_cage", "office/glass/road_kid", "office/prop/glove", "office/prop/handbill", "office/prop/pawn_ticket", "piece/taper", "piece/tallow", "piece/trolley_bell", "piece/tuesday_chalk", "piece/page_one", "office/glass/super", "office/glass/motorman", "office/prop/landing_lamp", "office/window.3.lamps"];
    // Harrow art (2026-12-20): Act 2's Nell Pacek at the glass and Pour Night's note.
    words.push("office/glass/nell", "office/prop/note.pour_night");
    expect(hubJobs.map((j) => j.key).sort()).toEqual([...want, "office/prop/blotter", "piece/bell", "piece/book", "piece/candle", "piece/chalk", "piece/chant", ...words].sort());
    for (const j of hubJobs) expect(j.file, j.key).toBe(`${hubFile(j.key)}.png`);
    for (const id of ["doc", "ida", "vendor"]) expect(job(`person/${id}`).prompt, id).toContain(BYSTANDER);
    expect(job("bust/vendor").prompt).toMatch(/Great War ribbon/);
  });

  it("asks for no lettering on the map, a pictorial map at dusk laid out by its guide, each district in its own colour family", () => {
    const m = job("map/harrow");
    expect(m.refs).toEqual([expect.stringMatching(/raw\/parts\/map\.harrow\.guide\.png$/)]);
    expect(m.prompt.split("\n")[0]).toMatch(/^The reference image is a flat colour layout plan, not a painting/);
    for (const words of ["dried-blood red", "coal-blue", "bottle green and fog grey", "crimson and brass", "ochre", "indigo", "lilac", "pale green"]) expect(m.prompt, words).toContain(words);
    expect(m.prompt).toContain(MAP_CLOSING);
    expect(m.prompt).toMatch(/no lamp or window is lit/);
    expect(m.prompt).not.toMatch(/\b(rain|raining)\b/);
    // Each act's lights from the same map at night, nothing else lit.
    for (const act of [1, 2, 3]) {
      const l = job(`map/lights.${act}`);
      expect(l.refs, `${act}`).toEqual([expect.stringMatching(/parts\/map\.harrow\.whole\.png$/)]);
      expect(l.prompt, `${act}`).toMatch(/Every other window and lamp in the city stays dark/);
    }
  });

  it("paints the map and the office again in four overlapping 3:2 tiles from their own enlarged parts", () => {
    for (const [x, y, w, h] of TILES) {
      expect(x + w).toBeLessThanOrEqual(1);
      expect(y + h).toBeLessThanOrEqual(1);
      expect((w * 16) / (h * 10)).toBeCloseTo(1.5, 2);
    }
    // Every point of the picture is in some tile.
    for (let i = 0; i <= 20; i++) for (let k = 0; k <= 20; k++) expect(TILES.some(([x, y, w, h]) => i / 20 >= x && i / 20 <= x + w && k / 20 >= y && k / 20 <= y + h)).toBe(true);
    const parts = cat.jobs.filter((j) => j.kind === "part");
    expect(parts.map((j) => j.key).sort()).toEqual(Object.keys(HUB_PARTS).sort());
    for (const p of parts) {
      expect(p.refs, p.key).toEqual([expect.stringMatching(/raw\/parts\/(map\.harrow|office\.base)\.tileref\.[1-4]\.png$/)]);
      expect(p.prompt.split("\n")[0], p.key).toMatch(/^The reference image is one part of a painted .*, enlarged from the whole picture\./);
    }
    expect(job("office/base#tile.1").prompt).toContain(ROOM_CLOSING);
    expect(job("map/harrow#tile.1").prompt).toContain(MAP_CLOSING);
  });

  it("leaves the office's window panes a flat magenta to key, and passes the painted map for its wall map", () => {
    const o = job("office/base");
    expect(o.refs).toEqual([expect.stringMatching(/parts\/office\.base\.guide\.png$/), expect.stringMatching(/parts\/map\.harrow\.whole\.png$/)]);
    expect(o.prompt).toMatch(/glass panes are a perfectly flat solid magenta \(#FF00FF\)/);
    expect(o.prompt).toMatch(/frosted glass .*plain, pale and blank/);
    expect(o.prompt).toMatch(/green felt blotter, bare/);
    // Rain only where it rains (§3.2, §10): Act 2's window and the Bell's street, and nothing else of the hub.
    for (const j of hubJobs) expect(/streaks of rain|in the rain\b/.test(j.prompt), j.key).toBe(j.key === "office/window.2" || j.key === "shop/gilded_bell");
  });

  it("builds every composite from parts the catalog paints, and writes hub.json for hub.py", () => {
    const spec = hubSpec() as { composites: Record<string, { kind: string; whole?: string; night?: string; part?: string; tiles?: string[] }> };
    expect(Object.keys(spec.composites).sort()).toEqual([...COMPOSED].sort());
    const outs = new Set([...cat.jobs.map((j) => j.out.split("raw/").at(-1)!)]);
    for (const [k, c] of Object.entries(spec.composites)) for (const p of [c.whole, c.night, c.part, ...(c.tiles ?? [])].filter((x) => x !== undefined)) expect(outs.has(p!), `${k}: ${p}`).toBe(true);
    // The design's pins stand inside their districts (gen.py asserts it); the measured ones are checked where they are measured.
    const design = readDesign();
    expect(Object.keys(design["where/act1"]).length).toBe(27);
    expect(HUB_SPOTS["B"]).toBeDefined();
  });

  it("measures every Act 1 pin, building and landmark inside its own painted district and no other, and Act 1's gate inside the Hill", () => {
    // Ray casting, as the screens' hit tests would: a point in a polygon of [x, y] shares.
    const inside = ([x, y]: readonly [number, number], p: readonly (readonly [number, number])[]): boolean => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i]!;
        const [xj, yj] = p[j]!;
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    const map = HUB_SPOTS["B"]!["map/harrow"]!;
    const districtsOf = (pt: readonly [number, number]): string[] => Object.entries(map.districts).filter(([, p]) => inside(pt, p)).map(([d]) => d);
    const design = readDesign();
    expect(Object.keys(map.where).sort()).toEqual(Object.keys(design["where/act1"]).sort());
    for (const [c, w] of Object.entries(map.where)) {
      expect(districtsOf(w.spot), c).toEqual([w.district]);
      expect(w.district, c).toBe(design["where/act1"][c]!.district);
      if (w.district === "crown_hill") expect(inside(w.spot, map.partial["act1_crown_hill_gate"]!), c).toBe(true);
    }
    for (const pt of map.partial["act1_crown_hill_gate"]!) expect(districtsOf(pt)).toEqual(["crown_hill"]);
    const centre = (p: readonly (readonly [number, number])[]): readonly [number, number] => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
    const home: Readonly<Record<string, string>> = { office: "flats", pawnshop: "flats", morgue: "narrows", gilded_bell: "lantern_row", library: "lantern_row", athenaeum: "crown_hill" };
    for (const [b, p] of Object.entries(map.buildings)) expect(districtsOf(centre(p)), b).toEqual([home[b]]);
    expect(Object.keys(map.buildings).sort()).toEqual(Object.keys(home).sort());
    // The run bar's band and the day strip's (the design's `safe`) hold no pin.
    for (const [c, w] of Object.entries(map.where)) expect(w.spot[1] > 0.054 && !(w.spot[0] > 0.7 && w.spot[1] > 0.9), c).toBe(true);
    // The office's twelve things, each inside the picture; the window views fill the keyed panes' box.
    const office = HUB_SPOTS["B"]!["office/base"]!;
    expect(Object.keys(office.hotspots).sort()).toEqual(Object.keys(design["office/base"].hotspots).sort());
    for (const p of Object.values(office.hotspots)) for (const [x, y] of p) expect(x >= 0 && x <= 1 && y >= 0 && y <= 1).toBe(true);
  });
});

// Moved here from the client's catalog test (packages/client/test/assets/catalog.test.ts, "the image jobs"; M2,
// 2026-12-07): they build this game's art catalog, which the client no longer imports.
describe("the image jobs, in every style", () => {
  const catalogAt = (skin: SkinId, paths: ArtPaths) =>
    buildArtCatalog({ tables: noirTables({ content, rows, story, recipe: readPacket(skin, packetPath(skin)), paths, style: skin }), paths });

  it("builds a prompt for every image from each style packet and the story", () => {
    const marks = { A: "Style: stark graphic-novel ink illustration.", B: "pulp-magazine cover illustration", C: "1940s theatrical cel animation", D: "Style: shadow theatre." } as const;
    for (const skin of SKINS) {
      const recipe = readPacket(skin, packetPath(skin));
      const c = catalogAt(skin, tempPaths());
      const every = [...c.sheets, ...c.jobs];
      expect(new Set(every.map((j) => j.out)).size, skin).toBe(every.length);
      for (const j of every) expect(j.prompt, `${skin} ${j.key}`).toContain(marks[skin]);
      for (const def of enemies) {
        // A derived enemy wears another's art (the Debtor and the Runner, in a style that paints no own skins), and an
        // enemy painted under a person's id wears that person's (skins.ts ENEMY_NAMES: Benny Lusk).
        if (def.id === "debtor" || def.id === "runner" || ENEMY_NAMES[def.id] !== undefined) continue;
        const idle = c.jobs.find((j) => j.key === `char/${def.id}/idle`);
        // One who borrows another's paintings has no job of his own until somebody paints him.
        if (idle === undefined && ART_OF[def.id] !== undefined) continue;
        expect(idle, `${skin} ${def.id}`).toBeDefined();
        // Acts 2 and 3's figures and the own skins were painted from their own looks (acts.ts, skins.ts), ahead of content; Act 1's from the story's.
        const look = ACT_FIGURES[def.id]?.look ?? OWN_SKINS[def.id]?.look ?? story.enemyLook(def.name);
        expect(idle!.prompt.toLowerCase(), `${skin} ${def.id}`).toContain(look.toLowerCase());
        expect(idle!.transparent).toBe(true);
        // A figure painted idle first comes from its portrait bust or its words, not a character sheet (tables.ts).
        if (ACT_FIGURES[def.id] === undefined && OWN_SKINS[def.id] === undefined) expect(idle!.refs).toEqual([c.sheets.find((s) => s.key === `sheet/${def.id}`)!.out]);
      }
      // A packet may give its own words for one of the detective's poses (B stands him upright for idle); the story's hold otherwise.
      for (const pose of Object.keys(story.augiePoses)) expect(c.jobs.find((j) => j.key === `char/augie/${pose}`)!.prompt).toContain(recipe.pose(`detective ${pose}`) ?? story.augiePoses[pose]!);
      for (const j of c.jobs.filter((x) => x.kind === "bgCase" || x.kind === "bgDistrict")) expect([j.size, j.transparent]).toEqual([[1672, 941], false]);
      // Made rows and skipped rows together hold the whole client catalog, once each. The art may paint ahead of the client
      // (rows.ts: bystanders, the detective's force pose), so the art catalog can be longer, never shorter.
      const artKeys = [...c.jobs, ...c.skipped].map((j) => j.key);
      expect(new Set(artKeys).size, skin).toBe(artKeys.length);
      for (const r of rows) expect(artKeys.includes(r.key), `${skin} ${r.key}`).toBe(true);
    }
  });

  it("reads each image's status from the files on disk", () => {
    const paths = tempPaths();
    writeFileSync(join(paths.finalDir, "char.mugger.idle.webp"), "x");
    writeFileSync(join(paths.rawDir, "char.goon.idle.png"), "x");
    writeFileSync(join(paths.lockedDir, "hoodlum_attack.png"), "x");
    const c = catalogAt("A", paths);
    const status = (key: string): string | undefined => [...c.jobs, ...c.skipped].find((j) => j.key === key)?.status;
    expect(status("char/mugger/idle")).toBe("real");
    expect(status("char/goon/idle")).toBe("generated");
    expect(status("char/mugger/attack")).toBe("standin");
    expect(status("char/goon/hit")).toBe("drawn");
    // The Debtor shows the Mugger's art (story §10) in a style that paints no own skins, so it is never made there and
    // stands where the Mugger stands.
    expect(c.jobs.some((j) => j.key.startsWith("char/debtor/"))).toBe(false);
    expect(status("char/debtor/idle")).toBe("real");
  });
});

// M2 (2026-12-07): the art's own decisions hold against a client that lags it (the trunk's, before it takes top-up 4).
describe("the art's rows over a client that lags the art", () => {
  it("never asks for a second face for Benny Lusk, paints the two sandhogs as the people they are, and keeps the hub's kinds", () => {
    const made = new Set(cat.jobs.map((j) => j.key));
    for (const pose of ["idle", "attack", "hit"]) {
      expect(made.has(`char/benny_lusk/${pose}`), pose).toBe(false);
      expect(made.has(`char/benny/${pose}`), pose).toBe(true);
    }
    expect(cat.sheets.some((s) => s.key === "sheet/benny_lusk")).toBe(false);
    expect(cat.skipped.find((s) => s.key === "char/benny_lusk/idle")?.why).toBe("shows char/benny/idle's art (story §10, §13)");
    // The trapped sandhog as himself; the old sandhog's painting is the reference the old miner was painted from, and the
    // old miner's own figure since Her Mark 4d (rows.ts RETIRED).
    expect(job("person/trapped_sandhog").prompt).toContain(PEOPLE["trapped_sandhog"]!.look);
    expect(job("person/old_miner").refs).toEqual([expect.stringMatching(/\/person\.old_sandhog\.png$/)]);
    for (const [key, h] of Object.entries(HUB)) expect(job(key).kind, key).toBe(h.kind);
  });
});
