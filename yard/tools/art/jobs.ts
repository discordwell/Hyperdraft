// The images the game needs, as jobs `codex_image.py batch` can run: one per
// catalog row that is made rather than derived, each with its file, size,
// transparency, status on disk and a prompt. A prompt is a frame line, the
// subject (the character's description quoted from the story), the style
// packet's blocks word for word, and the packet's background line, following
// PROBE.md's recipe. Model sheets come first, in their own file, because every
// pose passes its character's sheet by path.

import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import type { CardDef, Content, EnemyDef } from "../../packages/core/src/index.ts";
import type { AssetKind, CatalogRow } from "../../packages/client/src/shared/assets/catalog.ts";
import type { PersonId } from "../../packages/client/src/assets/cast.ts";
import type { DistrictId } from "../../packages/client/src/assets/settings.ts";
import { DISTRICT_NAMES, settingOf } from "../../packages/client/src/assets/settings.ts";
import type { Layer, Recipe } from "./packets.ts";
import type { Story } from "./story.ts";

/** Where a row's image stands, read from disk: finished art, a raw generation waiting for its matte, the skin's stand-in, or the code drawing. */
export type Status = "real" | "generated" | "standin" | "drawn";

export type Job = {
  readonly key: string;
  readonly kind: AssetKind | "sheet";
  /** The finished file's name, as sync-art.ts looks for it in the art folder. */
  readonly file: string;
  /** The finished image's size in pixels. The generation's canvas is the nearest the tool makes; the prompt asks for the layout. */
  readonly size: readonly [number, number];
  readonly transparent: boolean;
  readonly status: Status;
  readonly prompt: string;
  /** Where batch writes the raw image, relative to the jobs file. */
  readonly out: string;
  readonly refs?: readonly string[];
};

export type Skipped = { readonly key: string; readonly file: string; readonly status: Status; readonly why: string };

export type ArtPaths = {
  /** The folder the jobs files are written to. */
  readonly jobsDir: string;
  /** Where batch writes raw images. */
  readonly rawDir: string;
  /** Finished art, the folder sync-art.ts copies from. */
  readonly finalDir: string;
  /** The skin's stand-ins (`locked/`, with `recolour/` inside). */
  readonly lockedDir: string;
};

export type ArtCatalog = {
  readonly sheets: readonly Job[];
  readonly jobs: readonly Job[];
  readonly skipped: readonly Skipped[];
  readonly notes: readonly string[];
};

const sentence = (s: string): string => {
  const t = s.trim();
  return /[.!?"]$/.test(t) ? t : `${t}.`;
};
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------------------------
// Sizes: the tool's portrait, landscape and square canvases; a plate at the
// tool's 16:9 (packet A's backgrounds came back 1672 by 941); a card strip at
// the face's 3:1 art window.

const SIZE = {
  portrait: [1024, 1536],
  landscape: [1536, 1024],
  square: [1024, 1024],
  plate: [1672, 941],
  card: [1536, 512],
} as const;

/**
 * The stage covers a 1440 by 424 band with a 16:9 plate, so it shows the
 * plate's middle 52% of height, and the feet stand 66% of the way down
 * (layout/encounter.ts: stage y 184 to 608, feet at 528).
 */
const STAGE_LINE =
  "The game shows only the middle half of the picture's height, from a quarter of the way down to three quarters: put the floor where the characters stand about two thirds of the way down, keep the back wall behind the middle band plain, flat and lit, with nothing drawn on it, where three characters will stand side by side, keep every lamp, sign and emblem just inside the top of the shown band, and put the heaviest black masses at the top and the left and right edges.";

const PLATE_FRAME = (subject: string): string =>
  `A 2D game battle background, wide 16:9 landscape: ${subject}, at night, seen straight on from eye level like a stage set. No people, no figures, no animals, no signs or writing.`;

const SPRITE_FRAME = (wide: boolean): string =>
  `One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom, centred, filling about 70% of the canvas ${wide ? "width" : "height"}, with clear margins.`;

const SHEET_FRAME = (facing: "left" | "right"): string =>
  `A character model sheet of one character on a wide canvas: the same figure three times side by side at the same scale, from the front, in three-quarter view facing screen-${facing} and in profile facing screen-${facing}, each full body from top to bottom, standing at rest, with clear space between them.`;

const BUST_FRAME = "A head-and-shoulders portrait of one character, three-quarter view facing screen-right, centred, filling about 70% of the canvas height, with clear margins.";

const CARD_FRAME = (subject: string): string =>
  sentence(`A card illustration for a noir detective card game, wide landscape format, with everything that matters inside the middle third of the picture's height, which is all the card shows: ${subject}`);

const ICON_FRAME = (subject: string): string => sentence(`A single object on its own for a game icon, centred, filling about 70% of a square canvas: ${subject}`);

// ---------------------------------------------------------------------------
// Who carries the act's one spot (packet A rule 3: one small accent on each
// enemy; the detective carries none). The drawn stand-ins (assets/figures.ts)
// put the spot on the same thing.

const ACCENT: Readonly<Record<string, string>> = {
  sewer_rat: "its eyes",
  pickpocket: "the lifted pocket watch on its chain",
  mugger: "his knotted neckerchief",
  goon: "the band of his cap",
  nightbird: "the ember of her cigarette",
  mack: "his razor's blade",
  jungle_buzzard: "the broken bottle's glass",
  yard_bull: "the lantern's light",
  ragpicker: "one patch on the sack",
  butler: "one burning page on the tray",
  debtor: "the debt tag round his neck",
  big_sal: "his tie",
  peacoat: "his knit watch cap",
  professor: "the tassel of his mortarboard",
  ragman: "the ledger chained to his wrist",
  chorister: "the sigil on the hymnal",
};
const PLATE_ACCENT = "the lamp's light, the lit back wall and the lamp's reflections";
const CARD_ACCENT = "one small detail at the centre of the picture";
const ICON_ACCENT = "one small detail of the object";

/**
 * The story's people (story §7 and §8): a recurring character by the name §7
 * bolds; a lead character by name, with the phrase that finds their sentence in
 * a lead and the enemy sprite they are cast on.
 */
const PERSON: { readonly [P in Exclude<PersonId, "augie">]: { readonly name: string; readonly anchor?: string; readonly sprite?: string } } = {
  dot: { name: "Dot Pruitt" },
  ida: { name: "Ida Pruitt" },
  tuesday: { name: "Old Tuesday" },
  strand: { name: "Lieutenant Abel Strand" },
  rosa: { name: "Rosa Quill" },
  doc: { name: "Doc Lyle Hennessy" },
  benny: { name: "Sergeant Benny Lusk" },
  hale: { name: "Mayor Ambrose Hale" },
  june: { name: "June Lacey", anchor: "June Lacey, who saw Dot run" },
  leon: { name: "Leon Hatch", anchor: "a Mack shown as Leon Hatch", sprite: "mack" },
  lottie: { name: "Lottie Brandt", anchor: "Lottie Brandt boards" },
  stanley: { name: "Stanley Kowalczyk", anchor: "Stanley Kowalczyk is nineteen" },
  sorkin: { name: "Abe Sorkin", anchor: "Abe Sorkin has kept every pawn ticket" },
  bridget: { name: "Bridget", anchor: "The Ashworths' maid, Bridget" },
  haller: { name: "Fritz Haller", anchor: "A Goon shown as Fritz Haller", sprite: "goon" },
};

/** The story panels (story §12, §13), each with the words the story uses. All three take Act 3's spot: Room 9's walls are green. */
const PANEL: Readonly<Record<string, { readonly subject: string; readonly anchors: readonly string[] }>> = {
  room9: { subject: "Room 9 of the Fourth Precinct, an interrogation room: green walls, a hanging bulb, no clock", anchors: ["green walls, a hanging bulb, no clock"] },
  ball: { subject: "the Civic Improvement Ball at the moment the chandeliers go out, a ballroom of masked guests falling into darkness", anchors: ["The Civic Improvement Ball", "The chandeliers went out"] },
  ending: { subject: "a case file going onto a library shelf in the Athenaeum under a brass lamp", anchors: ["The file goes into the Athenaeum library under a brass lamp"] },
};

/** The act a district is first played in (story §3), which picks its spot. */
const DISTRICT_ACT: { readonly [D in DistrictId]: number } = { flats: 1, narrows: 1, lantern_row: 2, cut: 2, crown_hill: 3 };

/** What a card's first symbol has Augie doing (story §2: boot, lens, lips, key, book). */
const SYMBOL_SCENE: Readonly<Record<string, string>> = {
  boot: "a street fight in the rain, a fist or a shoulder landing",
  lens: "a clue found by the light of a struck match",
  lips: "a hard conversation across a table, one man leaning in",
  key: "a lock giving way to a hatpin in a dark doorway",
  book: "a detective's notebook and case files spread under a lamp",
  wild: "a glass of bootleg liquor on a bar",
};

// ---------------------------------------------------------------------------

/** "a mugger", "The Butler", "Big Sal": a common noun gets an article, a proper name or "The X" keeps its form. */
function called(def: EnemyDef): string {
  if (def.name.startsWith("The ")) return def.name;
  return /^[A-Z][a-z]+ [A-Z]/.test(def.name) && !/^(Sewer|Jungle|Yard)/.test(def.name) ? def.name : `a ${def.name.toLowerCase()}`;
}

function attackNames(def: EnemyDef): readonly string[] {
  const hits = def.pattern.actions.filter((a) => JSON.stringify(a.effect).includes('"op":"damage"')).map((a) => a.name);
  return hits.length > 0 ? hits : def.pattern.actions.map((a) => a.name);
}

function enemyPose(def: EnemyDef, pose: string): string {
  const moves = attackNames(def);
  switch (pose) {
    case "idle":
      return "standing at rest but ready, three-quarter view facing screen-left";
    case "attack":
    case "attack1":
      return `in the middle of the move called "${moves[0]}", lunging toward screen-left, weight thrown forward`;
    case "attack2":
      return `in the middle of the move called "${moves[1] ?? moves[0]}", toward screen-left, a different action from the first attack`;
    case "hit":
      return "recoiling from a blow that came from screen-left, knocked back off balance";
    default:
      return "collapsed on the ground in defeat, still facing screen-left";
  }
}

type Character = { readonly who: string; readonly describe: string; readonly accent: string; readonly detective: boolean; readonly act: number; readonly wide: boolean };

function character(id: string, content: Content, story: Story): Character {
  if (id === "augie") return { who: "detective", describe: `The detective, Augie Sloane, 41: ${sentence(story.augieLook)}`, accent: "", detective: true, act: 1, wide: false };
  const def = content.enemies[id as keyof Content["enemies"]];
  if (def === undefined) throw new Error(`no enemy ${id} in content`);
  const look = story.enemyLook(def.name);
  return {
    who: def.name.startsWith("The ") ? def.name.slice(4).toLowerCase() : called(def).replace(/^a /, ""),
    describe: `A character from ${story.world.replace(/\.$/, "")}: ${called(def)}. ${sentence(cap(look))}`,
    accent: ACCENT[id] ?? "one small detail of the figure",
    detective: false,
    act: def.acts[0] ?? 1,
    wide: /wider than tall|low and wide/.test(look),
  };
}

function personText(id: PersonId, content: Content, story: Story): { readonly describe: string; readonly accent: string } {
  if (id === "augie") return { describe: `The detective, Augie Sloane, 41: ${sentence(story.augieLook)}`, accent: "" };
  const p = PERSON[id];
  if (p.anchor === undefined) return { describe: `${p.name}, ${story.personLook(p.name)}`, accent: story.personProp(p.name) ?? "one small detail of their clothes" };
  const sprite = p.sprite === undefined ? undefined : content.enemies[p.sprite as keyof Content["enemies"]];
  const shown = sprite === undefined ? "" : ` On the stage ${p.name} is ${called(sprite)}: ${sentence(story.enemyLook(sprite.name))}`;
  return { describe: `${p.name}, from the story: "${story.sentenceWith(p.anchor)}"${shown}`, accent: "one small detail of their clothes" };
}

function cardSubject(def: CardDef, story: Story): string {
  const quote = story.quote(def.name);
  const first = def.type === "junk" ? null : (def.symbols[0] ?? null);
  const scene = JSON.stringify(def).includes('"op":"drink"') ? "a drink poured in a 1931 speakeasy" : first === null ? `what "${def.name}" names` : (SYMBOL_SCENE[first] ?? SYMBOL_SCENE["book"]!);
  return quote === null ? `"${def.name}": ${scene}` : `"${def.name}", the moment of this line: "${quote}"`;
}

function statusOf(row: CatalogRow, byKey: ReadonlyMap<string, CatalogRow>, paths: ArtPaths): Status {
  const has = (dir: string, file: string): boolean => existsSync(join(dir, `${file}.webp`)) || existsSync(join(dir, `${file}.png`));
  if (has(paths.finalDir, row.file)) return "real";
  const parent = row.parent === null ? undefined : byKey.get(row.parent);
  if (parent !== undefined && has(paths.finalDir, parent.file)) return "real";
  if (has(paths.rawDir, row.file)) return "generated";
  if (row.standin !== null && (has(paths.lockedDir, row.standin) || has(join(paths.lockedDir, "recolour"), row.standin))) return "standin";
  return "drawn";
}

/** Every image the catalog's rows need, as batch jobs. */
export function buildArtCatalog(o: { readonly content: Content; readonly rows: readonly CatalogRow[]; readonly story: Story; readonly recipe: Recipe; readonly paths: ArtPaths }): ArtCatalog {
  const { content, rows, story, recipe, paths } = o;
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const out = (file: string): string => relative(paths.jobsDir, join(paths.rawDir, file));
  const prompt = (parts: readonly string[]): string => parts.filter((p) => p.length > 0).join("\n");
  const style = (layer: Layer, act: number, accent: string, detective = false): readonly string[] => recipe.style(layer, act, { detective, accent });
  const sheets: Job[] = [];
  const jobs: Job[] = [];
  const skipped: Skipped[] = [];
  const sheetMade = new Set<string>();

  const sheetOf = (id: string, facing: "left" | "right"): string => {
    const file = `sheet.${id}`;
    if (!sheetMade.has(id)) {
      sheetMade.add(id);
      const c = character(id, content, story);
      const has = existsSync(join(paths.rawDir, `${file}.png`));
      sheets.push({
        key: `sheet/${id}`,
        kind: "sheet",
        file: `${file}.png`,
        size: SIZE.landscape,
        transparent: false,
        status: has ? "generated" : "drawn",
        prompt: prompt([SHEET_FRAME(facing), c.describe, ...style("figure", c.act, c.accent, c.detective), recipe.sheetBackground]),
        out: out(`${file}.png`),
      });
    }
    return out(`${file}.png`);
  };

  for (const row of rows) {
    const status = statusOf(row, byKey, paths);
    const skip = (why: string): void => void skipped.push({ key: row.key, file: row.file, status, why });
    const job = (j: Omit<Job, "key" | "kind" | "file" | "status" | "out">): void =>
      void jobs.push({ key: row.key, kind: row.kind, file: `${row.file}.png`, status, out: out(`${row.file}.png`), ...j });
    if (row.parent !== null) {
      skip(`shows ${row.parent}'s art (story §10, §13)`);
      continue;
    }
    switch (row.kind) {
      case "char": {
        const c = character(row.contentId, content, story);
        const facing = row.facing;
        const pose =
          row.contentId === "augie"
            ? `${story.augiePoses[row.pose ?? "idle"] ?? row.pose}, three-quarter view facing screen-right`
            : enemyPose(content.enemies[row.contentId as keyof Content["enemies"]]!, row.pose ?? "idle");
        const ref = sheetOf(row.contentId, facing);
        job({
          size: c.wide ? SIZE.landscape : SIZE.portrait,
          transparent: true,
          prompt: prompt([recipe.reference(c.who), SPRITE_FRAME(c.wide), `Pose: ${pose}.`, c.describe, ...style("figure", c.act, c.accent, c.detective), recipe.spriteBackground]),
          refs: [ref],
        });
        break;
      }
      case "bust": {
        const id = row.contentId as PersonId;
        const p = personText(id, content, story);
        job({
          size: SIZE.square,
          transparent: true,
          prompt: prompt([...(id === "augie" ? [recipe.reference("detective")] : []), BUST_FRAME, p.describe, ...style("figure", 1, p.accent, id === "augie"), recipe.spriteBackground]),
          ...(id === "augie" ? { refs: [sheetOf("augie", "right")] } : {}),
        });
        break;
      }
      case "bgDistrict": {
        const d = row.contentId as DistrictId;
        const name = DISTRICT_NAMES[d];
        job({ size: SIZE.plate, transparent: false, prompt: prompt([PLATE_FRAME(`${name} in Harrow, 1931: ${story.district(name).replace(/\.$/, "")}`), STAGE_LINE, ...style("scenery", DISTRICT_ACT[d], PLATE_ACCENT), recipe.framing]) });
        break;
      }
      case "bgCase": {
        const s = settingOf(row.contentId, row.act ?? 1);
        const name = DISTRICT_NAMES[s.district];
        const outdoors = s.place === "street" || s.place === "pier" || s.place === "roof";
        const where = outdoors ? `${s.where}, in ${name} of Harrow, 1931 (${story.district(name).replace(/\.$/, "")})` : `${s.where}, in ${name} of Harrow, 1931, indoors`;
        job({ size: SIZE.plate, transparent: false, prompt: prompt([PLATE_FRAME(where), STAGE_LINE, ...style("scenery", row.act ?? 1, PLATE_ACCENT), recipe.framing]) });
        break;
      }
      case "bgAct":
        skip("no image of its own: a case without a plate shows its district's");
        break;
      case "scene":
        skip("no Scene in content is drawn (story §13: only the Landlord, in Act 2)");
        break;
      case "card": {
        const def = content.cards[row.contentId as keyof Content["cards"]]!;
        job({ size: SIZE.card, transparent: false, prompt: prompt([CARD_FRAME(cardSubject(def, story)), ...style("card", 1, CARD_ACCENT), recipe.framing]) });
        break;
      }
      case "relic": {
        const def = content.relics[row.contentId as keyof Content["relics"]]!;
        const q = story.quote(def.name);
        job({ size: SIZE.square, transparent: true, prompt: prompt([ICON_FRAME(`${def.name}, a thing a detective in Harrow in 1931 would carry${q === null ? "" : `: "${q}"`}`), ...style("icon", 1, ICON_ACCENT), recipe.spriteBackground]) });
        break;
      }
      case "panel": {
        const p = PANEL[row.contentId];
        if (p === undefined) throw new Error(`no story panel ${row.contentId}`);
        for (const a of p.anchors) story.sentenceWith(a);
        job({ size: SIZE.plate, transparent: false, prompt: prompt([`A full-frame story illustration, wide 16:9 landscape: ${p.subject}.`, ...style("scenery", 3, PLATE_ACCENT), recipe.framing]) });
        break;
      }
    }
  }
  return { sheets, jobs, skipped, notes: recipe.notes };
}
