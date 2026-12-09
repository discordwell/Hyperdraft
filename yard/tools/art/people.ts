// The cast and the people, as a game's tables give them (DESIGN 7.1): each figure the stage shows, one picture a pose,
// and each person one face. A figure is painted one of two ways, both the image tool's strengths (one figure a call,
// against a reference passed by path): from a model sheet made first, every pose from the sheet; or idle first (from its
// words, or from the person's portrait bust), every other pose from that idle, so the poses are one person. A person is
// one face, a head-and-shoulders bust, and a full figure where the game stands them in a picture, painted from the bust.
// The words here are the reused prompt grammar; what a figure looks like is the game's.

import type { EnemyDef } from "../../packages/core/src/index.ts";
import type { Recipe } from "./packets.ts";
import type { Picture, Ref } from "./jobs.ts";
import { SIZE, sentence } from "./jobs.ts";

export type Facing = "left" | "right";

/**
 * The one pose rule a game gets unless its tables say more (L39, "one picture a pose; the pose list comes from the
 * content"): a boss has idle, attack1, attack2, hit and defeat, its two attack poses being its first and second
 * striking moves; every other enemy has idle, attack and hit. The stage's pose names (the client's shell reads them).
 */
export const ENEMY_POSES = ["idle", "attack", "hit"] as const;
export const BOSS_POSES = ["idle", "attack1", "attack2", "hit", "defeat"] as const;
export const posesFor = (role: string): readonly string[] => (role === "boss" ? BOSS_POSES : ENEMY_POSES);

export const SPRITE_FRAME = (wide: boolean): string =>
  `One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom, centred, filling about 70% of the canvas ${wide ? "width" : "height"}, with clear margins.`;

/**
 * A sheet shows the character in its own stance, with its props: "standing at rest" fought the story's stances ("lead
 * pipe raised high"), and a sheet that drops a prop leaves every pose to invent it.
 */
export const SHEET_FRAME = (facing: Facing): string =>
  `A character model sheet of one character on a wide canvas: the same figure three times side by side at the same scale, from the front, in three-quarter view facing screen-${facing} and in profile facing screen-${facing}. Each view shows the whole figure from the top of the head to the feet, in the character's own stance as described below and holding every prop the description names, with clear space between the views and nothing cut off by the edge of the canvas.`;

/**
 * A bust shows in a square frame. A first pilot's bust came back waist-up, cut by the canvas's bottom edge with the
 * hair 3 px from the top, so a square crop took the top of the head: the frame names where the figure ends and asks for
 * space round all of it.
 */
export const BUST_FRAME =
  "A head-and-shoulders portrait of one character, three-quarter view facing screen-right: the head, the neck and the shoulders down to mid-chest, where the figure ends in a straight horizontal cut; anything the character holds is raised to chest height to stay in the picture. The whole portrait sits inside the canvas, centred, filling about 70% of its height, with clear space above the top of the head or hat, at both sides and below the cut.";

/** A figure's reference is a person's portrait bust, passed by path as a pose's model sheet is: the bust fixes the face and the colours. */
export const BUST_REFERENCE =
  "The reference image is a head-and-shoulders portrait of this person. Draw the same person, matching the face, hair, hat, clothes and colours exactly, now seen full length from the top of the head to the feet. This is a new image, not an edit of the reference.";

/** A figure painted from a person's portrait for the face alone: the face and hair carry over, the clothes are the figure's own. */
export const FACE_REFERENCE =
  "The reference image is a head-and-shoulders portrait of this person. Draw the same person, matching the face, hair and build exactly, now seen full length from the top of the head to the feet and dressed as described below, not as in the portrait. This is a new image, not an edit of the reference.";

/** A figure painted again from its earlier picture: the portrait for the face, the earlier figure for the height, stance and scale. */
export const REPAINT_FIGURE_REFERENCE =
  "The reference images are two. The first is a head-and-shoulders portrait of this person: match the face, hair and build exactly. The second is an earlier full-length figure of the same person in other clothes: match its height, stance, proportions and scale. Draw the person full length, from the top of the head to the feet, dressed as described below, not as in either reference. This is a new image, not an edit of the references.";

/** A bust painted again from its earlier picture (words-art 3, 2026-12-09): the face, hat and turn carry over, the clothes are the description's. */
export const REPAINT_BUST_REFERENCE =
  "The reference image is an earlier head-and-shoulders portrait of this same person. Paint the same person again, matching the face, hair, hat, build and the turn of the head exactly, dressed as described below, not as in the reference. This is a new image, not an edit of the reference.";

/** A pose painted from the figure's own idle, so the poses are one person. */
export const IDLE_REFERENCE =
  "The reference image is a full-length figure of this person. Paint the same person, matching the face, hair, hat, clothes, colours and proportions exactly, now in the pose below. This is a new image, not an edit of the reference.";

/** A bust painted from a figure that came first: the figure fixes the face and colours. */
export const FIGURE_REFERENCE =
  "The reference image is a full-length figure of this person. Paint the same person, matching the face, hair, clothes and colours exactly, now as a head-and-shoulders portrait. This is a new image, not an edit of the reference.";

/** A bust painted again from the person's own portrait (2026-12-09): one face, in a new moment the description gives. */
export const PORTRAIT_REFERENCE =
  "The reference image is a head-and-shoulders portrait of this person. Paint the same person, matching the face, hair, hat, build and colours exactly, now as described below. This is a new image, not an edit of the reference.";

/** A bust painted from a half-length figure of the same person seen from the front (2026-12-09), so the face is one. */
export const HALF_FIGURE_REFERENCE =
  "The reference image is a half-length figure of this person, seen from the front. Paint the same person, matching the face, hair, hat, clothes and colours exactly, now as a head-and-shoulders portrait turned three-quarters toward screen-right. This is a new image, not an edit of the reference.";

/** The sentence every person's figure carries, so nothing in it reads as a fighter. */
export const BYSTANDER =
  "This person is a bystander to a fight, not part of it: no weapon, no raised fists, no fighting stance, nothing thrown or swung, the body still and drawn in.";

// ---------------------------------------------------------------------------
// The pose rule's own words, for a pose a game's tables give no words for.

/** An enemy's moves that strike (op "attack"), in pattern order; with none, all its moves. */
export function attackMoves(def: EnemyDef): readonly { readonly name: string; readonly strikes: boolean }[] {
  const all = def.pattern.actions.map((a) => ({ name: a.name, strikes: a.effect.some((op) => op.op === "attack") }));
  const hits = all.filter((m) => m.strikes);
  return hits.length > 0 ? hits : all;
}

/**
 * What a pose of the rule shows, facing screen-left toward the hero. `own` (a packet's Pose words) takes the place of
 * these; `strikes` gives a game's words for what the body does in a move, by `<enemy id>/<move name>`.
 */
export function enemyPose(def: EnemyDef, pose: string, own: string | null = null, strikes: Readonly<Record<string, string>> = {}): string {
  const allowed = posesFor(def.role);
  if (!allowed.includes(pose)) throw new Error(`${def.id} has no pose "${pose}": a ${def.role === "boss" ? "boss" : "non-boss"} has ${allowed.join(", ")}`);
  const words = poseWords(def, pose, own, strikes);
  if (words === null) throw new Error(`no words for pose "${pose}"`);
  return words;
}

/**
 * The words of a pose the rule knows (idle, attack, attack1, attack2, hit, defeat), whatever the enemy's role, for a
 * game whose pose plan paints it (style/poses.json); null for a pose the rule has no words for (a contact frame), whose
 * words the game's tables give.
 */
export function poseWords(def: EnemyDef, pose: string, own: string | null = null, strikes: Readonly<Record<string, string>> = {}): string | null {
  if (own !== null) return own;
  const moves = attackMoves(def);
  const strike = (n: number): string => {
    const m = moves[n] ?? moves[0]!;
    const body = strikes[`${def.id}/${m.name}`];
    const lead = m.strikes ? `striking toward screen-left with the move called "${m.name}"` : `doing the move called "${m.name}", turned toward screen-left`;
    return `${lead}${body === undefined ? "" : `: ${body}`}${m.strikes ? ", weight thrown toward screen-left" : ""}, three-quarter view facing screen-left`;
  };
  switch (pose) {
    case "idle":
      return "standing in the stance the description gives, ready, three-quarter view facing screen-left";
    case "attack":
    case "attack1":
      return strike(0);
    case "attack2":
      return `${strike(1)}, a different action from the first attack`;
    case "hit":
      return "recoiling from a blow that came from screen-left, thrown back toward screen-right and off balance, still facing screen-left";
    case "defeat":
      // "Beaten" drew a figure bleeding from the cheek, mouth and knuckles in a pilot; nothing in these games is gory.
      return "knocked down and slumped in a heap, dazed and spent, with no blood, cuts or wounds, still facing screen-left, the figure alone with nothing drawn under it";
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Figures

/** A figure as the builders paint it: its description lines, and how its poses are made. */
export type FigureSpec = {
  readonly id: string;
  /** The lines that describe the figure in every picture of it, after the pose. */
  readonly describe: readonly string[];
  /** What the reference sentence calls it ("one <noun>") when its poses pass its model sheet. */
  readonly noun: string;
  /** The act whose core block paints it. */
  readonly act: number;
  /** Where the packet's one accent falls on it (a packet that has accents). */
  readonly accent: string;
  /** The hero: the packet's lines for the hero, where it has some. */
  readonly hero: boolean;
  /** Wider than tall: a landscape canvas. */
  readonly wide: boolean;
  /** "sheet": a model sheet first, every pose from it. "idle": the idle first, from its words or `bust`, every other pose from the idle. */
  readonly from: "sheet" | "idle";
  /** An idle-first figure painted from a person's portrait: that bust's file, without extension. */
  readonly bust?: string;
};

/** The model sheet of a figure painted from one. */
export function figureSheet(f: FigureSpec, facing: Facing, recipe: Recipe): Picture {
  return {
    key: `sheet/${f.id}`,
    kind: "sheet",
    need: "sheet",
    file: `sheet.${f.id}`,
    size: SIZE.landscape,
    transparent: false,
    from: "raw",
    head: [SHEET_FRAME(facing)],
    body: [...f.describe, ...recipe.style("figure", f.act, { hero: f.hero, accent: f.accent }), recipe.sheetBackground],
  };
}

/** One pose of a figure: a model sheet's figure passes its sheet, an idle-first figure its idle (or, for the idle, its bust). */
export function figurePose(f: FigureSpec, p: { readonly key: string; readonly pose: string; readonly file: string; readonly words: string; readonly sheetFacing?: Facing }, recipe: Recipe): Picture {
  const idle = p.pose === "idle";
  const base = { key: p.key, kind: "char", need: "figure" as const, file: p.file, size: f.wide ? SIZE.landscape : SIZE.portrait, transparent: true, pose: p.words };
  const body = [...f.describe, ...recipe.style("figure", f.act, { hero: f.hero, accent: f.accent }), recipe.spriteBackground];
  if (f.from === "sheet") return { ...base, head: [recipe.reference(f.noun), SPRITE_FRAME(f.wide)], body, refs: [{ raw: `sheet.${f.id}.png` }] };
  const ref = !idle ? `char.${f.id}.idle.png` : f.bust === undefined ? null : `bust.${f.bust}.png`;
  return { ...base, head: [!idle ? IDLE_REFERENCE : ref === null ? "" : BUST_REFERENCE, SPRITE_FRAME(f.wide)], body, ...(ref === null ? {} : { refs: [{ raw: ref }] }) };
}

/** A figure's description line as a game's data gives it: who it is in the world, its look, and the packet's line for it. */
export function describeFigure(world: string, who: string, look: string, paint: string | null): string {
  return [`A character from ${world}: ${who}. ${sentence(look)}`, paint].filter((x) => x !== null).join(" ");
}

// ---------------------------------------------------------------------------
// People

/**
 * Words-art 2 (2026-12-09): a thing a fight scene stands in the picture on its own, staged as a bystander is (its feet on
 * a baseline, its height a share of the hero's) with no person in it: a candle on its stand, a portrait on an
 * easel, a wagon's tail. Its frame and sentence replace the sprite's and the bystander's; `ref` passes the picture a
 * likeness in it comes from (a portrait's sitter), with the sentence that says so.
 */
export type Thing = { readonly ref?: { readonly file: string; readonly sentence: string } };

/** A thing's frame, in place of the sprite's. */
export const THING_FRAME =
  "One object for a game screen, the whole of it in frame from top to bottom, standing upright on its own base, legs or wheels, centred, filling about 70% of the canvas height, with clear margins.";

/** A thing's sentence, in place of the bystander's. */
export const THING = "This is a thing standing in the picture on its own: no person, face or hand is in it but what the description names.";

/**
 * How a person's full figure is painted: from their bust, from another's portrait for the face, from a figure, or again
 * from an earlier picture (`portrait`, the head-and-shoulders picture the face comes from, in the raw folder: a bust, or
 * a crop of a story picture the person must match; `earlier`, among the style's rejected images).
 */
export type FigureFrom = { readonly bust: string } | { readonly face: string } | { readonly figure: string } | { readonly repaint: { readonly portrait: string; readonly earlier: string } } | null;

/** A person's full figure, standing in a picture and taking no part in a fight. */
export function personFigure(
  p: { readonly key: string; readonly file: string; readonly who: string; readonly look: string; readonly pose: string; readonly act: number; readonly square: boolean; readonly from: FigureFrom; readonly bystander?: string; readonly thing?: Thing },
  recipe: Recipe,
): Picture {
  const f = p.from;
  if (p.thing !== undefined && f !== null) throw new Error(`${p.key}: a thing is painted from no person's picture`);
  const reference = p.thing !== undefined ? (p.thing.ref?.sentence ?? "") : f === null ? "" : "repaint" in f ? REPAINT_FIGURE_REFERENCE : "figure" in f ? IDLE_REFERENCE : "face" in f ? FACE_REFERENCE : BUST_REFERENCE;
  const refs =
    p.thing !== undefined
      ? p.thing.ref === undefined
        ? []
        : [{ raw: p.thing.ref.file }]
      : f === null
        ? []
        : "repaint" in f
          ? [{ raw: f.repaint.portrait }, { rejected: f.repaint.earlier }]
          : "figure" in f
            ? [{ raw: `${f.figure}.png` }]
            : "face" in f
              ? [{ raw: `bust.${f.face}.png` }]
              : [{ raw: `bust.${f.bust}.png` }];
  return {
    key: p.key,
    kind: "person",
    need: "figure",
    file: p.file,
    size: p.square ? SIZE.square : SIZE.portrait,
    transparent: true,
    head: [reference, p.thing === undefined ? SPRITE_FRAME(false) : THING_FRAME],
    pose: p.pose,
    body: [p.who, p.look, p.thing === undefined ? (p.bystander ?? BYSTANDER) : THING, ...recipe.style("figure", p.act, { hero: false, accent: p.thing === undefined ? "one small detail of their clothes" : "one small detail of it" }), recipe.spriteBackground],
    ...(refs.length > 0 ? { refs } : {}),
  };
}

/**
 * A person's one face: a head-and-shoulders bust, from words, or from their figure or the hero's model sheet when one came
 * first, or again from their earlier bust among the style's rejected images (`ref.from`).
 */
export function personBust(
  p: { readonly key: string; readonly file: string; readonly lines: readonly string[]; readonly act: number; readonly accent: string; readonly hero?: boolean; readonly ref?: { readonly sentence: string; readonly from: Ref } },
  recipe: Recipe,
): Picture {
  return {
    key: p.key,
    kind: "bust",
    need: "face",
    file: p.file,
    size: SIZE.square,
    transparent: true,
    head: [p.ref?.sentence ?? "", BUST_FRAME],
    body: [...p.lines, ...recipe.style("figure", p.act, { hero: p.hero === true, accent: p.accent }), recipe.spriteBackground],
    ...(p.ref === undefined ? {} : { refs: [p.ref.from] }),
  };
}
