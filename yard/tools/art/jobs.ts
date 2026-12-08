// The images the game needs, as jobs `codex_image.py batch` can run: one per
// catalog row that is made rather than derived, each with its file, size,
// transparency, status on disk and a prompt. A prompt is a frame line, the
// subject (the character's description quoted from the story, then the style
// packet's line for how it paints them), the style packet's blocks word for
// word, and the packet's background line, following PROBE.md's recipe. Model
// sheets come first, in their own file, because every pose passes its
// character's sheet by path. Card and relic subjects come from the picture
// briefs in subjects/ where one exists. A packet that clears its pictures (B)
// paints plates for the whole-picture stage from the scenes in scenes.ts, in
// each scene's weather. A bystander (people.ts) is a sprite drawn from its
// portrait bust.

import { existsSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import type { CardDef, Content, EnemyDef } from "../../packages/core/src/index.ts";
import type { CatalogRow } from "../../packages/client/src/shared/assets/catalog.ts";
import { BOSS_POSES, BUSTS, ENEMY_POSES } from "../../packages/client/src/shared/assets/catalog.ts";
import type { PersonId } from "../../packages/client/src/assets/cast.ts";
import type { DistrictId } from "../../packages/client/src/assets/settings.ts";
import { DISTRICT_NAMES, settingOf } from "../../packages/client/src/assets/settings.ts";
import type { ActFigure } from "./acts.ts";
import { ACT_FIGURES, OVERLAYS } from "./acts.ts";
import { DEBTOR_FIGURES, DEBTOR_LINE } from "./debtors.ts";
import type { DebtorFigure } from "./debtors.ts";
import type { Layer, Recipe } from "./packets.ts";
import { BYSTANDER, PEOPLE, VOICES } from "./people.ts";
import type { ArtKind, ArtRow } from "./rows.ts";
import { EXTRA_CARDS, EXTRA_RELICS, RETIRED, artRows } from "./rows.ts";
import { PANEL_CAST, PANEL_SCENES, PLATE_SCENES, sceneText } from "./scenes.ts";
import type { HubCall, HubLayout } from "./hub.ts";
import { HUB, HUB_PARTS } from "./hub.ts";
import type { Story } from "./story.ts";
import type { OwnSkin } from "./skins.ts";
import { EXTRA_POSES, OWN_SKINS } from "./skins.ts";

/** Where a row's image stands, read from disk: finished art, a raw generation waiting for its matte, the skin's stand-in, or the code drawing. */
export type Status = "real" | "generated" | "standin" | "drawn";

export type Job = {
  readonly key: string;
  /** "part": a picture one of the hub's composites is made from (hub.ts HUB_PARTS: a tile), not a finished row. */
  readonly kind: ArtKind | "sheet" | "part";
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
  /**
   * Raw images set aside (redo.py reject), where a plate painted again takes its earlier picture from (scenes.ts
   * `repaint`); when absent, `rejected/<skin>` beside `raw/<skin>`, as catalog.ts lays the folders out.
   */
  readonly rejectedDir?: string;
};

/** The picture briefs (subjects/cards.json, subjects/relics.json): content id to what the picture shows. */
export type Subjects = { readonly card: Readonly<Record<string, string>>; readonly relic: Readonly<Record<string, string>> };

/**
 * A change to one image's prompt (amendments.json), written when a looker
 * rejected what the catalog's own words made, so the prompt of record is the
 * one that worked. `why` is the reject it answers. `pose` replaces a sprite's
 * or a bystander's pose words (facing included); `sheets` passes the model sheets of the cast
 * members a card shows (enemy ids), after the detective's when it shows him;
 * `replace` swaps text in the finished prompt, each `from` found exactly once.
 * A card's or relic's subject is amended in its brief (subjects/), a plate's in
 * its scene (scenes.ts).
 */
export type Amendment = {
  readonly why: string;
  readonly pose?: string;
  readonly sheets?: readonly string[];
  readonly replace?: readonly { readonly from: string; readonly to: string }[];
};
/** One style's amendments, by catalog key. */
export type Amendments = Readonly<Record<string, Amendment>>;

/** For cards and relics: which ids still use the old wording, and which briefs name an id content lacks. */
export type BriefCount = { readonly total: number; readonly missing: readonly string[]; readonly unknown: readonly string[] };

export type ArtCatalog = {
  readonly sheets: readonly Job[];
  readonly jobs: readonly Job[];
  readonly skipped: readonly Skipped[];
  readonly briefs: { readonly card: BriefCount; readonly relic: BriefCount };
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

export const SIZE = {
  portrait: [1024, 1536],
  landscape: [1536, 1024],
  square: [1024, 1024],
  plate: [1672, 941],
  card: [1536, 512],
} as const;

/**
 * The letterbox stage line, for a packet that does not clear its pictures.
 * The stage covers a 1440 by 424 band with a 16:9 plate, so it shows the
 * plate's middle 52% of height, and the feet stand 66% of the way down
 * (layout/encounter.ts: stage y 184 to 608, feet at 528). The style C pilot
 * (notes/art-c.notes.md) found the old line's "back wall plain, flat and lit,
 * with nothing drawn on it" painted a blank cream or green screen across the
 * middle (a quarter of the shown band near black, against the locked alley's
 * half), and "floor two thirds of the way down" put the wall's foot, or a
 * courtroom rail, on the feet line, so the characters stood on the rail. The
 * floor now meets the back wall halfway down and stays open below it.
 */
const STAGE_LINE =
  "The game shows only the middle half of the picture's height, from a quarter of the way down to three quarters, and three characters will stand side by side across the middle of it with their feet two thirds of the way down. Lay the scene out like a theatre stage seen from the stalls: the back wall, or the far end of the street, meets the floor about halfway down the picture, and from there to the bottom edge the floor is an open, empty plane with no rail, bench, step, kerb, table or other object standing on it. Behind the characters the scene stays simple and quiet, large dim planes with soft pools of lamplight and deep shadow and no small busy detail, never a blank screen, billboard or flat bright panel. The setting's lamps, signs and emblems sit just inside the top of the shown band and toward its left and right sides, and the heaviest black masses sit at the top and at the left and right edges.";

/** A plate is at night unless its place names another hour ("Fulton Street at dawn"). */
const PLATE_FRAME = (subject: string): string =>
  `A 2D game battle background, wide 16:9 landscape: ${subject}${/\b(dawn|dusk|morning|noon|afternoon)\b/i.test(subject) ? "" : ", at night"}, seen straight on from eye level like a stage set. No people, no figures, no animals, no signs or writing.`;

const SPRITE_FRAME = (wide: boolean): string =>
  `One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom, centred, filling about 70% of the canvas ${wide ? "width" : "height"}, with clear margins.`;

/**
 * A sheet shows the character in its own stance, with its props: "standing at
 * rest" fought the story's stances ("lead pipe raised high"), and a sheet that
 * drops a prop leaves every pose to invent it.
 */
const SHEET_FRAME = (facing: "left" | "right"): string =>
  `A character model sheet of one character on a wide canvas: the same figure three times side by side at the same scale, from the front, in three-quarter view facing screen-${facing} and in profile facing screen-${facing}. Each view shows the whole figure from the top of the head to the feet, in the character's own stance as described below and holding every prop the description names, with clear space between the views and nothing cut off by the edge of the canvas.`;

/**
 * A bust shows in a square frame (run/Fence.tsx, cover). The style C pilot's
 * Rosa came back waist-up, hands on hips, cut by the canvas's bottom edge with
 * her hair 3 px from the top, so a square crop would take the top of her head:
 * the frame now names where the figure ends and asks for space round all of it.
 */
const BUST_FRAME =
  "A head-and-shoulders portrait of one character, three-quarter view facing screen-right: the head, the neck and the shoulders down to mid-chest, where the figure ends in a straight horizontal cut; anything the character holds is raised to chest height to stay in the picture. The whole portrait sits inside the canvas, centred, filling about 70% of its height, with clear space above the top of the head or hat, at both sides and below the cut.";

/**
 * A card's picture is cut to a window from its centre: skin B's face shows a
 * 2:1 window, skin A's (and B's when long text shrinks it) a 3:1 strip, both
 * object-fit cover, and the tool returns 3:1, 2:1 and 16:9 canvases for the
 * same request. The middle two-thirds of the width and the middle half of the
 * height is what both windows keep on every one of them. Pulp run (2026-12-03):
 * "the middle third of the picture's height" alone lost eight cards' named
 * things to the 2:1 window's sides or the 3:1 strip's top and bottom.
 */
const CARD_FRAME = (subject: string): string =>
  sentence(`A card illustration for a noir detective card game, wide landscape format, with everything that matters in the middle of the picture, inside the middle two-thirds of its width and the middle half of its height, which is all the card shows: ${subject}`);

const ICON_FRAME = (subject: string): string => sentence(`A single object on its own for a game icon, centred, filling about 70% of a square canvas: ${subject}`);

/** A story panel in a packet that clears its pictures: a full picture, its subject in the scene that follows. */
const PANEL_FRAME = "A full-frame story illustration for a game, wide 16:9 landscape, wider than tall.";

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
 * What each enemy is, in words a painter knows, from story §5's faction lists
 * and §10: the story's names are slang ("a nightbird", "a jungle buzzard", "a
 * yard bull") that an image model draws as birds and cattle. `noun` names them
 * in a pose's reference sentence. The story's look follows word for word.
 */
const ENEMY_KIND: Readonly<Record<string, { readonly kind: string; readonly noun: string }>> = {
  sewer_rat: { kind: "an animal, not a person", noun: "rat" },
  pickpocket: { kind: "a young man who picks pockets", noun: "pickpocket" },
  mugger: { kind: "a man who robs people in the street", noun: "mugger" },
  goon: { kind: "a hired tough, a man", noun: "tough" },
  nightbird: { kind: "a woman who works the night streets", noun: "woman" },
  mack: { kind: "a flashy street hustler, a man", noun: "hustler" },
  jungle_buzzard: { kind: "a hobo from the camp under the railway viaduct, a man", noun: "hobo" },
  yard_bull: { kind: "a railroad policeman who guards the freight yards", noun: "railroad policeman" },
  ragpicker: { kind: "an old man who gathers rags for a living", noun: "ragpicker" },
  butler: { kind: "a rich man's butler", noun: "butler" },
  big_sal: { kind: "a loan shark, a huge man", noun: "loan shark" },
  peacoat: { kind: "a giant sailor, half again as tall as a tall man", noun: "sailor" },
  professor: { kind: "an old man who teaches young men to steal", noun: "old man" },
  ragman: { kind: "the crime boss of the slums, who owns the poor through their debts", noun: "crime boss" },
  chorister: { kind: "a choir singer of a secret society of rich men", noun: "choir singer" },
};

/** What a pose facing left says of the light and his one-sided details (packet B: one light from the upper left, no sprite mirrored). */
const LEFT_LIGHT =
  "He faces screen-left, so his left side is toward the viewer: the taped left hand is his near hand, and the brass top button on his right front edge is on the far side of the coat. The light still comes from the upper left of the picture and falls on his face and the front of his coat; this is a new painting facing left, not a mirror image";

/** Augie's poses (story §2) as a painter needs them: the story's words, then what the body does. */
const AUGIE_POSE: Readonly<Record<string, string>> = {
  idle: "standing stooped, cupping a lit match to a cigarette at his mouth in both hands, the flame a small flat shape with no glow",
  boot: "throwing a short, ugly right-hand punch toward screen-right, his right fist driving forward at chin height, his taped left fist held up by his jaw",
  lens: "crouched low on his heels, a struck match held low to the floor in his right hand, peering at the ground ahead of him",
  lips: "leaning in from the waist to talk to someone at screen-right, one open hand out, his face pushed forward",
  key: "bent at the waist, working a long hatpin into a padlock that he holds up in his left hand",
  book: "standing with his head bowed over a small notebook held open in his left hand, a rubber band round its cover, thumbing the pages with his right",
  drink: "head tipped back, drinking from a dented steel hip flask raised in his right hand",
  hurt: "doubled over from a blow to the stomach, one arm across his middle, knees bent, hat still on",
  // Encounter v2 (design-v2/audit.md §5.5): "Augie driving his right shoulder into something at his right, coat flaring behind him, back foot braced", for boot steps on doors, the cab, the hatch, the stairs.
  force: "forcing a stuck door that is not drawn: driving his right shoulder hard into something at screen-right, his body leaning steeply forward into it behind the shoulder, his head tucked down, both hands drawn in at his chest, the open coat flaring out behind him, his back leg stretched out behind him with the foot braced flat and his front knee bent",
  // Top-up 2 (the screen's ask 4, 2026-12-04): facing left, for a step whose subject is at his left; LEFT_LIGHT follows each.
  "lips.left": "leaning in from the waist to talk to someone at screen-left, his taped left hand held out open toward them at waist height, palm up, his face pushed forward, his bare right hand loose at his side",
  "boot.left": "throwing a short, ugly left-hand punch toward screen-left, his taped left fist driving forward at chin height, his bare right fist held up by his jaw",
  "force.left": "forcing a stuck door that is not drawn: driving his left shoulder hard into something at screen-left, his body leaning steeply forward into it behind the shoulder, his head tucked down, both hands drawn in at his chest, the open coat flaring out behind him toward screen-right, his back leg stretched out behind him toward screen-right with the foot braced flat and his front knee bent",
  // Top-up 3 (2026-12-05): the screen's ask 5 (book.left), the crouch facing left, and a standing look for the lens steps that watch people.
  "book.left": "standing with his head bowed over a small notebook held open in his taped left hand, a rubber band round its cover, thumbing the pages with his bare right hand",
  "lens.left": "crouched low on his heels, a struck match held low to the floor in his taped left hand, peering at the ground ahead of him",
  look: "standing still and watching: his weight on one leg, the other knee easy, his hat brim tipped low, his eyes narrowed at something across the room at screen-right, his taped left hand pushed into his coat pocket and his bare right hand raised to his chin, two fingers along his jaw; a man watching people, not searching the floor",
  "look.left": "standing still and watching: his weight on one leg, the other knee easy, his hat brim tipped low, his eyes narrowed at something across the room at screen-left, his bare right hand pushed into his coat pocket and his taped left hand raised to his chin, two fingers along his jaw; a man watching people, not searching the floor",
  // Top-up 4 (2026-12-07; yard-anim motion-design.md §4.12): a guard (forearms up, braced) and a heavy-hit stagger (a knee down).
  guard: "guarding against a blow coming from screen-right, braced: both forearms raised in front of his face and chest with the elbows tucked in, his fists up by his hat brim, the taped left forearm and the bare right forearm side by side like a wall, his chin tucked down behind them, his knees bent and his weight braced forward on his front foot",
  stagger: "knocked down to one knee by a heavy blow from screen-right: one knee on the floor and the other foot planted, his bare right hand flat on the floor to hold himself up, his taped left arm hugged across his middle, his head hanging, his face screwed up in pain, his hat still on, with no blood, cuts or wounds",
  // Top-up 5 (2026-12-07; yard-anim motion-look.md defect 7): the frame between the hurt pose and rest. Try 1, "halfway back to
  // standing ready ... his back half straightened", drew him nearly at rest (head 0.81 of the way, topup5tools/halfway.py);
  // try 2, "half doubled over ... his head pushed forward", the hurt pose again (head -0.36). Try 3 names the angle and
  // both ends.
  recover: "coming up out of a blow to the stomach from screen-right, caught halfway between doubled over and standing ready: his upper body bent forward from the hips about thirty degrees from upright, plainly more upright than a man doubled over and plainly more bent than a man standing, his head up and his eyes on screen-right, his weight back over both feet, his knees a little bent, his taped left forearm still pressed across his middle, his bare right hand off his knee and rising toward his chest, his face tight with pain, his hat still on, with no blood, cuts or wounds",
};

/** What an enemy's body does in its attack moves, by enemy and move name; a move with no line here is named alone. */
const STRIKE: Readonly<Record<string, string>> = {
  "sewer_rat/Bite": "lunging forward low with its jaws open",
  "pickpocket/Jostle": "shouldering forward into someone, his reaching hand darting for a pocket",
  "mugger/Swing": "swinging the lead pipe down overhand with both hands",
  "goon/Punch": "throwing a big right-hand punch, his whole weight behind it",
  "mack/Razor": "slashing the open razor across in a low sideways sweep",
  "jungle_buzzard/Bottle": "jabbing the broken bottle forward",
  "yard_bull/Club": "bringing the club down overhand, the lantern held back behind him",
  "ragpicker/Hook": "reaching out with the hooked pole to snag someone",
  "butler/Feeds the Fire": "turning to tip papers from the tray into a fire that is not drawn",
  "nightbird/Whistle": "two fingers at her lips, whistling for help, her other hand still holding the cigarette",
  "big_sal/Shakedown": "grabbing forward with one huge ringed hand, the camel coat swinging on his shoulders",
  "peacoat/Two Swings": "swinging a huge right fist, his left cocked back for the second swing, laughing",
  "professor/Rap the Knuckles": "rapping the pointer down hard, as on a pupil's knuckles",
  "ragman/Hooked Pole": "swinging the hooked pole round in a wide arc",
  "ragman/Foreclose": "swinging the chained ledger out on its chain like a flail",
  "chorister/Hymnal": "bringing the hymnal down in both hands like a club, still singing",
};

/**
 * The story's people (story §7 and §8): a recurring character by the name §7
 * bolds; a lead character by name, with the phrase that finds their sentence in
 * a lead (checked, so the story still has them), who they are in a painter's
 * words, and the enemy sprite they are cast on.
 */
const PERSON: { readonly [P in Exclude<PersonId, "augie">]: { readonly name: string; readonly anchor?: string; readonly who?: string; readonly sprite?: string } } = {
  dot: { name: "Dot Pruitt" },
  ida: { name: "Ida Pruitt" },
  tuesday: { name: "Old Tuesday" },
  strand: { name: "Lieutenant Abel Strand" },
  rosa: { name: "Rosa Quill" },
  doc: { name: "Doc Lyle Hennessy" },
  benny: { name: "Sergeant Benny Lusk" },
  hale: { name: "Mayor Ambrose Hale" },
  june: { name: "June Lacey", anchor: "June Lacey, who saw Dot run", who: "a young woman of the Flats, a witness at the night court" },
  leon: { name: "Leon Hatch", anchor: "a Mack shown as Leon Hatch", who: "a flashy street hustler", sprite: "mack" },
  lottie: { name: "Lottie Brandt", anchor: "Lottie Brandt boards", who: "a young woman who boards in a Flats tenement, a laundry worker" },
  stanley: { name: "Stanley Kowalczyk", anchor: "Stanley Kowalczyk is nineteen", who: "a nineteen-year-old bantamweight boxer with a glass jaw, gone to the bad" },
  sorkin: { name: "Abe Sorkin", anchor: "Abe Sorkin has kept every pawn ticket", who: "an old pawnbroker who has written down every ticket since 1903" },
  bridget: { name: "Bridget", anchor: "The Ashworths' maid, Bridget", who: "a rich family's housemaid, an adult woman in a maid's uniform" },
  haller: { name: "Fritz Haller", anchor: "A Goon shown as Fritz Haller", who: "a dockside tough who drinks at the Anchor on Pier Nine", sprite: "goon" },
};

/**
 * The story panels (story §12, §13), each with the words the story uses. All
 * three take Act 3's spot: Room 9's walls are green. A panel with people is
 * drawn as a card is (cel figures over a painted backdrop), because the
 * scenery blocks forbid people.
 */
const PANEL: Readonly<Record<string, { readonly subject: string; readonly anchors: readonly string[]; readonly people: boolean }>> = {
  room9: { subject: "Room 9 of the Fourth Precinct, an interrogation room: green walls, a hanging bulb, no clock", anchors: ["green walls, a hanging bulb, no clock"], people: false },
  ball: { subject: "the Civic Improvement Ball at the moment the chandeliers go out, a ballroom of masked guests falling into darkness", anchors: ["The Civic Improvement Ball", "The chandeliers went out"], people: true },
  ending: { subject: "a case file going onto a library shelf in the Athenaeum under a brass lamp", anchors: ["The file goes into the Athenaeum library under a brass lamp"], people: false },
  // Act 3's ending (art-acts, 2026-12-05; act3-staged §3.10): the Ledger, the doorstep both ways, the last image both ways.
  ledger: { subject: "a stack of newspapers on a corner newsstand in the morning", anchors: ["MAYOR HALE DEAD AT 71"], people: false },
  // Story v3 (2026-12-08): what she gives back is Ida's carbon, not four dollars.
  doorstep_home: { subject: "a girl giving her mother back a folded carbon copy on a tenement doorstep", anchors: ["Dot walks home beside Augie"], people: true },
  doorstep_shut: { subject: "a door closing on a girl's back, a man alone on the step", anchors: ["never speaks to him again"], people: true },
  last_image: { subject: "an old hobo handing a harmonica to a man at an oil-drum fire", anchors: ["Old Tuesday hands him a harmonica"], people: true },
  last_image_alone: { subject: "an old hobo alone at an oil-drum fire with a harmonica", anchors: [], people: true },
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

/**
 * Whether a card's brief names the ground its subject stands against, which
 * packet B's card closing promises the picture names ("against a flat painted
 * ground of one clear colour, which the picture names"). The briefs name it;
 * the catalog notes a brief that does not.
 */
const namesGround = (brief: string): boolean => /\bground\b|\bagainst (a|an|the)\b/i.test(brief);

// ---------------------------------------------------------------------------

/** "a mugger", "The Butler", "Big Sal": a common noun gets an article, a proper name or "The X" keeps its form. */
function called(def: EnemyDef): string {
  if (def.name.startsWith("The ")) return def.name;
  return /^[A-Z][a-z]+ [A-Z]/.test(def.name) && !/^(Sewer|Jungle|Yard)/.test(def.name) ? def.name : `a ${def.name.toLowerCase()}`;
}

/** An enemy's moves that strike (op "attack"), in pattern order; with none, all its moves. */
function attackMoves(def: EnemyDef): readonly { readonly name: string; readonly strikes: boolean }[] {
  const all = def.pattern.actions.map((a) => ({ name: a.name, strikes: a.effect.some((op) => op.op === "attack") }));
  const hits = all.filter((m) => m.strikes);
  return hits.length > 0 ? hits : all;
}

/**
 * The one pose rule, shared with the client (shared/assets/catalog.ts): a boss
 * has idle, attack1, attack2, hit and defeat, its two attack poses being its
 * first and second striking moves, which the stage alternates; every other
 * enemy has idle, attack and hit. No boss has an `attack` pose and no other
 * enemy an `attack1`. Every pose faces screen-left, toward the detective.
 * A style packet's own words for the pose (`own`, packet B's Pose words)
 * take the place of these.
 */
export function enemyPose(def: EnemyDef, pose: string, own: string | null = null): string {
  const boss = def.role === "boss";
  const allowed: readonly string[] = boss ? BOSS_POSES : ENEMY_POSES;
  if (!allowed.includes(pose)) throw new Error(`${def.id} has no pose "${pose}": a ${boss ? "boss" : "non-boss"} has ${allowed.join(", ")}`);
  if (own !== null) return own;
  const moves = attackMoves(def);
  const strike = (n: number): string => {
    const m = moves[n] ?? moves[0]!;
    const body = STRIKE[`${def.id}/${m.name}`];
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
      // "Beaten" drew the Ragman bleeding from the cheek, mouth and knuckles (style C pilot); nothing in the game is gory.
      return "knocked down and slumped in a heap, dazed and spent, with no blood, cuts or wounds, still facing screen-left, the figure alone with nothing drawn under it";
    default:
      throw new Error(`no words for pose "${pose}"`);
  }
}

type Character = { readonly who: string; readonly describe: string; readonly accent: string; readonly detective: boolean; readonly act: number; readonly wide: boolean };

/** The detective as the story and the packet give him, in one act's tie. */
function augieText(story: Story, recipe: Recipe, act: number): string {
  return [`The detective, Augie Sloane, 41: ${sentence(story.augieLook(act))}`, recipe.paint("Augie Sloane")].filter((x) => x !== null).join(" ");
}

function character(id: string, content: Content, story: Story, recipe: Recipe): Character {
  if (id === "augie") return { who: "detective", describe: augieText(story, recipe, 1), accent: "", detective: true, act: 1, wide: false };
  const def = content.enemies[id as keyof Content["enemies"]];
  if (def === undefined) throw new Error(`no enemy ${id} in content`);
  const look = story.enemyLook(def.name);
  const kind = ENEMY_KIND[id];
  const paint = recipe.paint(def.name);
  return {
    who: kind?.noun ?? (def.name.startsWith("The ") ? def.name.slice(4).toLowerCase() : called(def).replace(/^a /, "")),
    describe: [`A character from ${story.world.replace(/\.$/, "")}: ${called(def)}${kind === undefined ? "" : `, ${kind.kind}`}. ${sentence(cap(look))}`, paint].filter((x) => x !== null).join(" "),
    accent: ACCENT[id] ?? "one small detail of the figure",
    detective: false,
    act: def.acts[0] ?? 1,
    wide: /wider than tall|low and wide/.test(look),
  };
}

function personText(id: PersonId, content: Content, story: Story, recipe: Recipe): { readonly describe: string; readonly accent: string } {
  if (id === "augie") return { describe: augieText(story, recipe, 1), accent: "" };
  const p = PERSON[id];
  if (p.anchor === undefined) return { describe: [`${p.name}, ${story.personLook(p.name)}`, recipe.paint(p.name)].filter((x) => x !== null).join(" "), accent: story.personProp(p.name) ?? "one small detail of their clothes" };
  // A lead's sentence is evidence the story still has them, not a picture: it names other people ("A Nightbird and a Pickpocket, come for June Lacey").
  story.sentenceWith(p.anchor);
  const sprite = p.sprite === undefined ? undefined : content.enemies[p.sprite as keyof Content["enemies"]];
  const shown = sprite === undefined ? "" : ` On the stage ${p.name} is ${called(sprite)}: ${sentence(story.enemyLook(sprite.name))}${recipe.paint(sprite.name) === null ? "" : ` ${recipe.paint(sprite.name)}`}`;
  return { describe: `${p.name}, ${p.who ?? "a person from the story"}, an adult.${shown}`, accent: "one small detail of their clothes" };
}

const ORDINAL = ["first", "second", "third", "fourth"] as const;

/**
 * A bystander's reference is its portrait bust, passed by path as a pose's model sheet is: the bust fixes the face and
 * the colours, the figure shows the whole person.
 */
const BUST_REFERENCE =
  "The reference image is a head-and-shoulders portrait of this person. Draw the same person, matching the face, hair, hat, clothes and colours exactly, now seen full length from the top of the head to the feet. This is a new image, not an edit of the reference.";

/**
 * A figure painted from a person's portrait for the face alone (people.ts `face`): Dot in each act's dress from her
 * Act 1 portrait in a boy's coat, so the face and the red hair carry over and the clothes are the act's.
 */
const FACE_REFERENCE =
  "The reference image is a head-and-shoulders portrait of this person. Draw the same person, matching the face, hair and build exactly, now seen full length from the top of the head to the feet and dressed as described below, not as in the portrait. This is a new image, not an edit of the reference.";

/**
 * A figure painted again from its earlier picture (people.ts `repaint`, story v2: Dot made one person): the portrait for
 * the face, the earlier figure for the height, stance and scale, the clothes the look's.
 */
const REPAINT_FIGURE_REFERENCE =
  "The reference images are two. The first is a head-and-shoulders portrait of this person: match the face, hair and build exactly. The second is an earlier full-length figure of the same person in other clothes: match its height, stance, proportions and scale. Draw the person full length, from the top of the head to the feet, dressed as described below, not as in either reference. This is a new image, not an edit of the references.";

/** A Debtor figure's attack and hit (debtors.ts), painted from its own idle so the three poses are one person. */
const IDLE_REFERENCE =
  "The reference image is a full-length figure of this person. Paint the same person, matching the face, hair, hat, clothes, colours and proportions exactly, now in the pose below. This is a new image, not an edit of the reference.";

/**
 * Study's tile on the board of leads (top-up 3), framed as the Rest and Fence tiles' pictures are: those are busts
 * (yard-screen run/Board.tsx: `bust/doc`, `bust/rosa`), a subject cut out on a clear square, centred and filling most
 * of it, ended at the bottom by a straight horizontal cut, which the board shows on its paper-coloured tile.
 */
// Top-up 3's look (2026-12-05): "filling about 80% of the canvas's width" came back half again as wide as tall, so on
// the board's square it filled 60% of the height where the busts fill 80 to 90%; the still life is now asked square.
const DUTY_FRAME =
  "One still life for a small square game tile, cut out the way a head-and-shoulders portrait is: seen from the front and a little above, centred, the whole still life about as tall as it is wide, filling about 85% of the canvas's height and width, with a little clear space above it and at both sides; the desk top runs across the picture and ends at the bottom in a straight horizontal cut.";

/** What each off-duty tile's picture shows (rows.ts DUTY_TILES). */
const DUTY: Readonly<Record<string, string>> = {
  study:
    // Top-up 3's look (2026-12-05): the first, on dark walnut with a brass lamp, a cork strip and a yellow pencil, came back
    // red-brown wood, orange-tan cork and brass, 48% of its pixels saturated red or orange (Rosa's bust 50, Doc's 35): a
    // picture led by brown and orange. The cork became Prussian-blue felt, the brass a grey nickel, the pencil black.
    "Augie Sloane's desk at night, the near end of it, with nobody there: a desk top of dark, cool walnut brown, never red or orange, and on it, from left to right, a banker's lamp with a green glass shade on a plain nickel-grey stem and base, lit, its light falling white and pale cream on the desk top, never orange or amber; a small notebook lying open in the lamp's light, a black pencil across its pages and a rubber band pushed back off its cover; a plain white china cup of black coffee gone cold, with no steam. Behind them a board covered in deep Prussian-blue felt stands upright along the back of the desk, rising nearly as high as the lamp's shade, with a row of four white index cards pinned across it with steel pins, each card with a few faint grey pencil lines and no readable writing.",
};

/** A tile's picture is cut out with its desk, which the objects' background line ("no table, surface") would take away. */
export const DUTY_BACKGROUND =
  "Background: fully transparent. Only the desk top, the cork board and the things on them, with no wall, floor, backdrop, cast shadow beyond the desk, reflection or glow.";

/** A bust painted from a bystander's figure that came first (people.ts `bust: "fromFigure"`): the figure fixes the face and colours. */
const FIGURE_REFERENCE =
  "The reference image is a full-length figure of this person. Paint the same person, matching the face, hair, clothes and colours exactly, now as a head-and-shoulders portrait. This is a new image, not an edit of the reference.";

/**
 * A plate painted again from its earlier picture (scenes.ts `repaint`), passed by path, so the place stays the same
 * place: the same viewpoint, walls, colours, light and things where they were, and only the named change.
 */
const REPAINT_REFERENCE = (change: string): string =>
  `The reference image is an earlier painting of this same place. Paint the same place again from the same viewpoint, keeping its walls, colours, light, layout and every thing in it where it is, and change only this: ${sentence(change)} This is a new painting, not an edit of the reference.`;

/** A plate whose painted portrait is a known person's (scenes.ts `likeness`), passed by path. */
const LIKENESS_REFERENCE = (what: string): string =>
  `The reference image is a head-and-shoulders portrait of a man; it is not part of the scene. ${sentence(what)} Nothing else in the picture comes from the reference. This is a new painting, not an edit of the reference.`;

/** The reference sentence for the sheets a picture passes, in order: the packet's own for one, the same words in the plural for several. */
function references(recipe: Recipe, whos: readonly string[]): string {
  if (whos.length <= 1) return whos.length === 0 ? "" : recipe.reference(whos[0]!);
  if (whos.length > ORDINAL.length) throw new Error(`a picture passes ${whos.length} model sheets; the reference sentence names at most ${ORDINAL.length}`);
  const named = whos.map((w, i) => `the ${ORDINAL[i]} shows the ${w}`).join(", ");
  return `The reference images are character model sheets, each showing one character from the front, in three-quarter view and in profile: ${named}. Draw those same characters, each matching that character's face, hair, hat, clothes, props, colours and proportions exactly. This is a new image, not an edit of the references.`;
}

/** Whether a brief puts the detective in the picture ("The detective ..." opens many briefs). */
const showsDetective = (brief: string): boolean => /\b(Augie|the detective)\b/i.test(brief);

/** A brief's closing sentence that names the ground behind its subject ("The ground behind them is a clear signal red."). */
const GROUND_SENTENCE = /\s*The ground behind (?:it|them|him|her) is [^.]*\.\s*$/;

/**
 * A brief that puts the detective in the picture says who he is. His look
 * follows the brief's subject and its ground sentence comes last, as in the
 * probe's haymaker: a ground named before his paragraph was buried in it.
 */
function withDetective(brief: string, story: Story, recipe: Recipe): string {
  if (!showsDetective(brief)) return brief;
  const ground = GROUND_SENTENCE.exec(brief)?.[0].trim();
  const subject = ground === undefined ? brief : brief.replace(GROUND_SENTENCE, "");
  return [sentence(subject), augieText(story, recipe, 1), ...(ground === undefined ? [] : [ground])].join(" ");
}

function cardSubject(def: CardDef, story: Story, recipe: Recipe, brief: string | undefined): string {
  if (brief !== undefined) return withDetective(brief, story, recipe);
  const quote = story.quote(def.name);
  const first = def.type === "junk" ? null : (def.symbols[0] ?? null);
  const scene = JSON.stringify(def).includes('"op":"drink"') ? "a drink poured in a 1931 speakeasy" : first === null ? `what "${def.name}" names` : (SYMBOL_SCENE[first] ?? SYMBOL_SCENE["book"]!);
  return quote === null ? `"${def.name}": ${scene}` : `"${def.name}", the moment of this line: "${quote}"`;
}

function statusOf(row: ArtRow, byKey: ReadonlyMap<string, ArtRow>, paths: ArtPaths): Status {
  const has = (dir: string, file: string): boolean => existsSync(join(dir, `${file}.webp`)) || existsSync(join(dir, `${file}.png`));
  if (has(paths.finalDir, row.file)) return "real";
  const parent = row.parent === null ? undefined : byKey.get(row.parent);
  if (parent !== undefined && has(paths.finalDir, parent.file)) return "real";
  if (has(paths.rawDir, row.file)) return "generated";
  if (row.standin !== null && (has(paths.lockedDir, row.standin) || has(join(paths.lockedDir, "recolour"), row.standin))) return "standin";
  return "drawn";
}

/**
 * The reference sentence of a story panel that shows the story's people (scenes.ts PANEL_CAST): their sheets and
 * portraits passed by path, in order, so the ending's Augie, Dot, Ida and Tuesday are the people of the run.
 */
function castReference(panel: string): string {
  const cast = PANEL_CAST[panel];
  const again = PANEL_SCENES[panel]?.repaint;
  if (cast === undefined && again === undefined) return "";
  const named = (cast ?? []).map((c, i) => `the ${ORDINAL[i]} shows ${c.who}`).join(", ");
  // Story v2: a panel may pass a place (the office, an earlier panel of the same moment) beside its people.
  const places = (cast ?? []).some((c) => c.place === true);
  const people =
    cast === undefined
      ? ""
      : places
        ? `The reference images show who and what is in this picture: ${named}. Draw those same people and places, each person matching that person's face, hair, build, clothes and colours and each place its layout, things and colours, exactly unless the scene below says otherwise.`
        : `The reference images show the people in this picture: ${named}. Draw those same people, each matching that person's face, hair, build, clothes and colours exactly unless the scene below dresses them otherwise.`;
  // Story v2 (A1): a panel painted again from its earlier picture, passed last.
  // Story v3 (2026-12-08): a panel painted again that passes no people has the earlier picture as its one reference.
  const earlier =
    again === undefined
      ? ""
      : ` ${cast === undefined ? "The reference image" : "The last reference image"} is an earlier painting of this same picture: keep its layout, its light, its colours and everyone and everything in it where they are, and change only this: ${sentence(again.change)}`;
  return `${people}${earlier} This is a new image, not an edit of the ${cast === undefined ? "reference" : "references"}.`.trim();
}

const NO_SUBJECTS: Subjects = { card: {}, relic: {} };
const NO_SCENE = "no scene written for it in scenes.ts, which a packet that clears its pictures needs";
const NO_BRIEF = "a card content does not have yet, with no brief in subjects/cards.json to paint it from";
const NO_RELIC_BRIEF = "a relic content does not have yet, with no brief in subjects/relics.json to paint it from";
const RETIRED_WHY = "retired with the old hook (story v3, Her Mark, 2026-12-08): painted no more, its files kept (rows.ts RETIRED)";

/** Every image the catalog's rows need, as batch jobs: the client's rows and what the art paints ahead of them (rows.ts). */
export function buildArtCatalog(o: {
  readonly content: Content;
  /** The client's catalog rows; the art's own rows are made from them. */
  readonly rows: readonly CatalogRow[];
  readonly story: Story;
  readonly recipe: Recipe;
  readonly paths: ArtPaths;
  readonly subjects?: Subjects;
  readonly amendments?: Amendments;
}): ArtCatalog {
  const { content, story, recipe, paths } = o;
  // In a packet that clears its pictures (B), a background with a scene is painted its own, and so is an enemy with a figure
  // of its own (skins.ts OWN_SKINS, written in B's colours, as hub.ts's pictures are B's alone); elsewhere each shows its parent's.
  const rows = artRows(o.rows, (r) => recipe.cleared !== null && (r.kind === "char" || PLATE_SCENES[r.key] !== undefined));
  const subjects = o.subjects ?? NO_SUBJECTS;
  const amends = o.amendments ?? {};
  const amended = (key: string, text: string): string =>
    (amends[key]?.replace ?? []).reduce((p, r) => {
      const n = p.split(r.from).length - 1;
      if (n !== 1) throw new Error(`amendments.json: ${key} replaces "${r.from}", which occurs ${n} times in its prompt, not once`);
      return p.replace(r.from, () => r.to);
    }, text);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const out = (file: string): string => relative(paths.jobsDir, join(paths.rawDir, file));
  const prompt = (parts: readonly string[]): string => parts.filter((p) => p.length > 0).join("\n");
  const style = (layer: Layer, act: number, accent: string, detective = false, raining = false): readonly string[] => recipe.style(layer, act, { detective, accent, raining });
  const sheets: Job[] = [];
  const jobs: Job[] = [];
  const skipped: Skipped[] = [];
  const notes: string[] = [...recipe.notes];
  const sheetMade = new Set<string>();

  const sheetOf = (id: string, facing: "left" | "right"): string => {
    const file = `sheet.${id}`;
    if (!sheetMade.has(id)) {
      sheetMade.add(id);
      const c = character(id, content, story, recipe);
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

  /**
   * A plate's prompt. A packet that clears its pictures paints for the
   * whole-picture stage: its stage line, then the plate's scene (scenes.ts),
   * then the style; null when scenes.ts has no scene for the plate. Otherwise
   * the frame names the place and the letterbox line lays it out.
   */
  const platePrompt = (key: string, act: number, place: string): string | null => {
    if (recipe.cleared === null) return prompt([PLATE_FRAME(place), STAGE_LINE, ...style("scenery", act, PLATE_ACCENT), recipe.framing]);
    const scene = PLATE_SCENES[key];
    if (scene === undefined) return null;
    const raining = scene.raining === true;
    return prompt([scene.repaint === undefined ? "" : REPAINT_REFERENCE(scene.repaint.change), scene.likeness === undefined ? "" : LIKENESS_REFERENCE(scene.likeness.sentence), recipe.cleared.stage(act, raining), sceneText(scene), ...style("scenery", act, PLATE_ACCENT, false, raining), recipe.framing]);
  };
  /** A panel's cast (scenes.ts PANEL_CAST) by path, then the earlier picture a panel painted again passes (story v2). */
  const panelRefs = (id: string): { readonly refs?: readonly string[] } => {
    const rejected = paths.rejectedDir ?? join(dirname(dirname(paths.rawDir)), "rejected", basename(paths.rawDir));
    const again = PANEL_SCENES[id]?.repaint;
    const refs = [...(PANEL_CAST[id] ?? []).map((c) => out(c.file)), ...(again === undefined ? [] : [relative(paths.jobsDir, join(rejected, again.from))])];
    return refs.length > 0 ? { refs } : {};
  };
  /** The earlier picture a plate painted again passes by path. */
  const repaintRefs = (key: string): { readonly refs?: readonly string[] } => {
    const r = recipe.cleared === null ? undefined : PLATE_SCENES[key]?.repaint;
    const l = recipe.cleared === null ? undefined : PLATE_SCENES[key]?.likeness;
    const rejected = paths.rejectedDir ?? join(dirname(dirname(paths.rawDir)), "rejected", basename(paths.rawDir));
    if (r !== undefined && l !== undefined) throw new Error(`scenes.ts ${key}: a plate painted again cannot also take a likeness`);
    return r !== undefined ? { refs: [relative(paths.jobsDir, join(rejected, r.from))] } : l !== undefined ? { refs: [out(l.file)] } : {};
  };

  /**
   * A Debtor painted as a person (debtors.ts): the idle from the person's bust where there is one, the attack and the
   * hit from that idle; the hit in the packet's words, as every enemy's.
   */
  const debtorJob = (row: ArtRow, d: DebtorFigure): Omit<Job, "key" | "kind" | "file" | "status" | "out"> => {
    const pose = row.pose ?? "idle";
    const own = pose === "idle" ? d.idle : pose === "attack" ? d.attack : (recipe.pose(pose) ?? enemyPose(content.enemies["debtor" as keyof Content["enemies"]]!, pose));
    const ref = pose !== "idle" ? out(`char.${row.contentId}.idle.png`) : d.bust === undefined ? null : out(`bust.${d.bust}.png`);
    return {
      size: SIZE.portrait,
      transparent: true,
      prompt: prompt([pose !== "idle" ? IDLE_REFERENCE : ref === null ? "" : BUST_REFERENCE, SPRITE_FRAME(false), `Pose: ${amends[row.key]?.pose ?? own}.`, d.look, DEBTOR_LINE, ...style("figure", 1, "one small detail of their clothes"), recipe.spriteBackground]),
      ...(ref === null ? {} : { refs: [ref] }),
    };
  };

  /**
   * An Act 2 or 3 enemy (acts.ts), as a Debtor figure is painted: the idle from the client's bust where there is one
   * (Benny, Hale), else from its words alone; every other pose from that idle, so the poses are one person.
   */
  const actFigureJob = (row: ArtRow, f: ActFigure | OwnSkin): Omit<Job, "key" | "kind" | "file" | "status" | "out"> => {
    const pose = row.pose ?? "idle";
    // Top-up 4: a pose beyond the figure's own (skins.ts EXTRA_POSES: a contact frame) is painted from its idle as the rest are.
    const words = f.poses[pose] ?? EXTRA_POSES[row.contentId]?.[pose]?.words;
    if (words === undefined) throw new Error(`acts.ts: ${row.contentId} has no words for pose ${pose}`);
    const ref = pose !== "idle" ? out(`char.${row.contentId}.idle.png`) : f.bust === undefined ? null : out(`bust.${f.bust}.png`);
    return {
      size: f.wide === true ? SIZE.landscape : SIZE.portrait,
      transparent: true,
      prompt: prompt([
        pose !== "idle" ? IDLE_REFERENCE : ref === null ? "" : BUST_REFERENCE,
        SPRITE_FRAME(f.wide === true),
        `Pose: ${amends[row.key]?.pose ?? words}.`,
        `A character from ${story.world.replace(/\.$/, "")}: ${f.kind}. ${f.look}`,
        ...style("figure", f.act, "one small detail of the figure"),
        recipe.spriteBackground,
      ]),
      ...(ref === null ? {} : { refs: [ref] }),
    };
  };

  /**
   * A hub picture or part (hub.ts): its lines, then the act's core joined to its closing, then the packet line it ends
   * on; its refs and its out are relative to the raw folder. Painted in a packet that clears its pictures (B) only.
   */
  const hubPrompt = (h: HubCall): string => {
    const cleared = recipe.cleared!;
    const closing = "layer" in h.closing ? recipe.style(h.closing.layer, h.act, { detective: false, accent: "" })[0]! : `${cleared.core(h.act)} ${h.closing.own}`;
    const last = h.last === "noText" ? recipe.framing : h.last === "sprite" ? recipe.spriteBackground : recipe.objectBackground;
    return prompt([...h.lines, closing, last]);
  };
  const hubSize = (h: HubCall, final: HubLayout | null): readonly [number, number] =>
    final !== null && final.kind !== "crop" && final.size[0] > 0 ? final.size : SIZE[h.canvas];
  const hubRaw = (file: string): string => relative(paths.jobsDir, join(paths.rawDir, file));

  // Story v3 (2026-12-08): a client row the art retires (rows.ts RETIRED) is painted no more, and named among the skipped
  // with why, so every client row is still accounted for; its files stay where they are.
  for (const r of o.rows) if (RETIRED.has(r.key)) skipped.push({ key: r.key, file: r.file, status: statusOf(r, byKey, paths), why: RETIRED_WHY });
  for (const row of rows) {
    const status = statusOf(row, byKey, paths);
    const skip = (why: string): void => void skipped.push({ key: row.key, file: row.file, status, why });
    const job = (j: Omit<Job, "key" | "kind" | "file" | "status" | "out">): void =>
      void jobs.push({ key: row.key, kind: row.kind, file: `${row.file}.png`, status, out: out(`${row.file}.png`), ...j, prompt: amended(row.key, j.prompt) });
    const plate = (p: string | null): void => (p === null ? skip(NO_SCENE) : job({ size: SIZE.plate, transparent: false, prompt: p, ...repaintRefs(row.key) }));
    if (row.parent !== null) {
      skip(`shows ${row.parent}'s art (story §10, §13)`);
      continue;
    }
    const hub = HUB[row.key];
    if (hub !== undefined) {
      if (recipe.cleared === null) skip("the screens between cases are painted in style B only (hub.ts)");
      else
        jobs.push({
          key: row.key,
          kind: row.kind,
          file: `${row.file}.png`,
          status,
          out: hubRaw(hub.out ?? `${row.file}.png`),
          size: hubSize(hub, hub.final),
          transparent: hub.transparent,
          prompt: amended(row.key, hubPrompt(hub)),
          ...(hub.refs === undefined ? {} : { refs: hub.refs.map(hubRaw) }),
        });
      continue;
    }
    switch (row.kind) {
      case "char": {
        const debtor = DEBTOR_FIGURES[row.contentId];
        if (debtor !== undefined) {
          job(debtorJob(row, debtor));
          break;
        }
        const actFigure = ACT_FIGURES[row.contentId] ?? OWN_SKINS[row.contentId];
        if (actFigure !== undefined) {
          job(actFigureJob(row, actFigure));
          break;
        }
        const c = character(row.contentId, content, story, recipe);
        const name = row.pose ?? "idle";
        const own = row.contentId === "augie" ? recipe.pose(`detective ${name}`) : null;
        const named = story.augiePoses[name];
        const extra = EXTRA_POSES[row.contentId]?.[name];
        const pose =
          amends[row.key]?.pose ??
          (row.contentId === "augie"
            ? `${own ?? `${named === undefined ? "" : `${named}: `}${AUGIE_POSE[name] ?? "as the story says"}`}, three-quarter view facing screen-${row.facing}${row.facing === "left" ? `. ${LEFT_LIGHT}` : ""}`
            : (extra?.words ?? enemyPose(content.enemies[row.contentId as keyof Content["enemies"]]!, name, recipe.pose(name))));
        const ref = sheetOf(row.contentId, row.facing);
        job({
          size: c.wide ? SIZE.landscape : SIZE.portrait,
          transparent: true,
          prompt: prompt([recipe.reference(c.who), SPRITE_FRAME(c.wide), `Pose: ${pose}.`, c.describe, ...style("figure", c.act, c.accent, c.detective), recipe.spriteBackground]),
          refs: [ref],
        });
        break;
      }
      case "person": {
        const p = PEOPLE[row.contentId];
        if (p === undefined) throw new Error(`no bystander ${row.contentId} in people.ts`);
        // A client bust's person is described as the story has them; one the art paints a bust for first (people.ts) is drawn from that bust too.
        // A person painted from another bust for the face alone (people.ts `face`) is dressed by their look, not the portrait.
        const clientBust = (BUSTS as readonly string[]).includes(row.contentId);
        const bust = p.face === undefined && (clientBust || p.bust === "first");
        const who = p.who !== undefined ? sentence(cap(p.who)) : clientBust ? personText(row.contentId as PersonId, content, story, recipe).describe : sentence(cap(p.name));
        const reference = p.repaint !== undefined ? REPAINT_FIGURE_REFERENCE : p.figure !== undefined ? IDLE_REFERENCE : p.face !== undefined ? FACE_REFERENCE : bust ? BUST_REFERENCE : "";
        const refFile = p.figure !== undefined ? `${p.figure}.png` : (p.face ?? (bust ? row.contentId : undefined)) === undefined ? undefined : `bust.${p.face ?? row.contentId}.png`;
        // Story v2: a figure painted again passes its earlier picture after the face's portrait, from the rejected images.
        const earlier = p.repaint === undefined ? [] : [relative(paths.jobsDir, join(paths.rejectedDir ?? join(dirname(dirname(paths.rawDir)), "rejected", basename(paths.rawDir)), p.repaint))];
        const refs = [...(refFile !== undefined ? [out(refFile)] : []), ...earlier];
        job({
          size: p.canvas === "square" ? SIZE.square : SIZE.portrait,
          transparent: true,
          prompt: prompt([reference, SPRITE_FRAME(false), `Pose: ${amends[row.key]?.pose ?? p.pose}.`, who, p.look, BYSTANDER, ...style("figure", p.act ?? 1, "one small detail of their clothes"), recipe.spriteBackground]),
          ...(refs.length > 0 ? { refs } : {}),
        });
        break;
      }
      case "bust": {
        const id = row.contentId as PersonId;
        const ahead = (BUSTS as readonly string[]).includes(id) ? undefined : (PEOPLE[id] ?? VOICES[id]);
        if (ahead !== undefined) {
          // A bust the art paints ahead of the client (people.ts, and its VOICES): the person in a painter's words, from their figure when it came first.
          const fromFigure = "bust" in ahead && ahead.bust === "fromFigure";
          job({
            size: SIZE.square,
            transparent: true,
            prompt: prompt([fromFigure ? FIGURE_REFERENCE : "", BUST_FRAME, sentence(cap(ahead.who ?? ahead.name)), ahead.look, ...style("figure", ahead.act ?? 1, "one small detail of their clothes"), recipe.spriteBackground]),
            ...(fromFigure ? { refs: [out(`person.${id}.png`)] } : {}),
          });
          break;
        }
        const p = personText(id, content, story, recipe);
        job({
          size: SIZE.square,
          transparent: true,
          prompt: prompt([...(id === "augie" ? [recipe.reference("detective")] : []), BUST_FRAME, p.describe, ...style("figure", 1, p.accent, id === "augie"), recipe.spriteBackground]),
          ...(id === "augie" ? { refs: [sheetOf("augie", "right")] } : {}),
        });
        break;
      }
      case "duty": {
        const scene = DUTY[row.contentId];
        if (scene === undefined) throw new Error(`no picture for the off-duty tile ${row.contentId} in jobs.ts DUTY`);
        job({ size: SIZE.square, transparent: true, prompt: prompt([DUTY_FRAME, scene, ...style("icon", 1, ICON_ACCENT), DUTY_BACKGROUND]) });
        break;
      }
      case "bgDistrict": {
        const d = row.contentId as DistrictId;
        const name = DISTRICT_NAMES[d];
        plate(platePrompt(row.key, DISTRICT_ACT[d], `${name} in Harrow, 1931: ${story.district(name).replace(/\.$/, "")}`));
        break;
      }
      case "bgCase": {
        const s = settingOf(row.contentId, row.act ?? 1);
        const name = DISTRICT_NAMES[s.district];
        const outdoors = s.place === "street" || s.place === "pier" || s.place === "roof";
        const where = outdoors ? `${s.where}, in ${name} of Harrow, 1931 (${story.district(name).replace(/\.$/, "")})` : `${s.where}, in ${name} of Harrow, 1931, indoors`;
        plate(platePrompt(row.key, row.act ?? 1, where));
        break;
      }
      case "bgAct":
        // An act's plate is the client's fallback for a case with no plate of its own (resolve.ts plateKeyOf) and skin A's title; a packet that clears its pictures paints the act's scene.
        if (recipe.cleared === null || PLATE_SCENES[row.key] === undefined) skip("no image of its own: a case without a plate shows its district's");
        else plate(platePrompt(row.key, row.act ?? 1, ""));
        break;
      case "scene":
      case "fx": {
        // Act 3's two overlays (acts.ts OVERLAYS): a cut-out laid over a plate; content's own Scene rows draw nothing.
        const o = OVERLAYS[row.contentId];
        if (o === undefined || o.kind !== row.kind) {
          skip("no Scene in content is drawn (story §13: only the Landlord, painted as an overlay)");
          break;
        }
        job({ size: SIZE.portrait, transparent: true, prompt: prompt([o.frame, o.subject, ...style("figure", 3, "one small detail of the figure"), recipe.spriteBackground]) });
        break;
      }
      case "card": {
        // A card the art paints ahead of content (rows.ts EXTRA_CARDS) has only its brief.
        const def = content.cards[row.contentId as keyof Content["cards"]];
        const brief = subjects.card[row.contentId];
        if (def === undefined && brief === undefined) {
          skip(NO_BRIEF);
          break;
        }
        const subject = def === undefined ? withDetective(brief!, story, recipe) : cardSubject(def, story, recipe, brief);
        // The cleared treatment passes the detective's sheet to a card that shows him, as the probe's haymaker did, and an amendment the sheets of the cast members it shows.
        const cast = [...(recipe.cleared !== null && showsDetective(subject) ? ["augie"] : []), ...(amends[row.key]?.sheets ?? [])];
        job({
          size: SIZE.card,
          transparent: false,
          prompt: prompt([references(recipe, cast.map((id) => character(id, content, story, recipe).who)), CARD_FRAME(subject), ...style("card", 1, CARD_ACCENT), recipe.framing]),
          ...(cast.length > 0 ? { refs: cast.map((id) => sheetOf(id, id === "augie" ? "right" : "left")) } : {}),
        });
        break;
      }
      case "relic": {
        // A relic the art paints ahead of content (rows.ts EXTRA_RELICS, story v3) has only its brief.
        const def = content.relics[row.contentId as keyof Content["relics"]];
        // A relic is drawn on a transparent background (PROBE.md recipe 2), so a brief's ground sentence would contradict its last line.
        const brief = subjects.relic[row.contentId]?.replace(GROUND_SENTENCE, "");
        if (def === undefined && brief === undefined) {
          skip(NO_RELIC_BRIEF);
          break;
        }
        const q = def === undefined ? null : story.quote(def.name);
        const subject = brief ?? `${def!.name}, a thing a detective in Harrow in 1931 would carry${q === null ? "" : `: "${q}"`}`;
        const frame = recipe.cleared === null ? ICON_FRAME(subject) : `${recipe.cleared.objectFrame} Object: ${sentence(cap(subject))}`;
        job({ size: SIZE.square, transparent: true, prompt: prompt([frame, ...style("icon", 1, ICON_ACCENT), recipe.objectBackground]) });
        break;
      }
      case "panel": {
        // Story v2's panels (rows.ts STORY_PANELS) are painted from their scenes alone, in a packet that clears its pictures.
        const p = PANEL[row.contentId];
        if (p === undefined && PANEL_SCENES[row.contentId] === undefined) throw new Error(`no story panel ${row.contentId}`);
        for (const a of p?.anchors ?? []) story.sentenceWith(a);
        const cleared = recipe.cleared === null ? undefined : PANEL_SCENES[row.contentId];
        if (cleared === undefined && (recipe.cleared !== null || p === undefined)) {
          skip(NO_SCENE);
          break;
        }
        job({
          size: SIZE.plate,
          transparent: false,
          prompt:
            cleared === undefined
              ? prompt([`A full-frame story illustration, wide 16:9 landscape: ${p!.subject}.`, ...style(p!.people ? "card" : "scenery", 3, p!.people ? CARD_ACCENT : PLATE_ACCENT), recipe.framing])
              : prompt([castReference(row.contentId), PANEL_FRAME, cleared.scene, ...style("card", cleared.act, CARD_ACCENT), recipe.framing]),
          ...(cleared === undefined ? {} : panelRefs(row.contentId)),
        });
        break;
      }
    }
  }

  // The hub's composites' parts (hub.ts HUB_PARTS), after every row, since each is painted from its whole.
  if (recipe.cleared !== null)
    for (const [key, p] of Object.entries(HUB_PARTS)) {
      const file = p.out!.slice(p.out!.lastIndexOf("/") + 1);
      jobs.push({ key, kind: "part", file, status: existsSync(join(paths.rawDir, p.out!)) ? "generated" : "drawn", out: hubRaw(p.out!), size: SIZE[p.canvas], transparent: false, prompt: hubPrompt(p), refs: (p.refs ?? []).map(hubRaw) });
    }
  const made = new Map(jobs.map((j) => [j.key, j.kind]));
  for (const [key, a] of Object.entries(amends)) {
    const kind = made.get(key);
    // A card painted ahead of content is skipped when no briefs are given (a catalog built without subjects); its amendment waits for it.
    if (kind === undefined && skipped.some((s) => s.key === key && (s.why === NO_BRIEF || s.why === NO_RELIC_BRIEF))) continue;
    if (kind === undefined) throw new Error(`amendments.json: ${key} is no image this catalog makes`);
    if (a.pose !== undefined && kind !== "char" && kind !== "person") throw new Error(`amendments.json: ${key} amends a pose, but it is a ${kind}`);
    if (a.sheets !== undefined && kind !== "card") throw new Error(`amendments.json: ${key} passes sheets, which only a card takes, but it is a ${kind}`);
  }
  const unscened = skipped.filter((s) => s.why === NO_SCENE).map((s) => s.key);
  if (unscened.length > 0) notes.push(`not made until scenes.ts describes them: ${unscened.join(", ")}`);
  const cardIds = [...Object.keys(content.cards), ...EXTRA_CARDS.filter((id) => content.cards[id as keyof Content["cards"]] === undefined)];
  const groundless = recipe.cleared === null ? [] : cardIds.filter((id) => subjects.card[id] !== undefined && !namesGround(subjects.card[id]!));
  if (groundless.length > 0) notes.push(`card briefs that name no ground, which the card closing says the picture names: ${groundless.join(", ")}`);
  // An enemy drawn on another's sprite (a row with a parent: the Runner on the Pickpocket) has no prompt to describe it in.
  const unnamed = Object.keys(content.enemies).filter((id) => id !== "debtor" && sheetMade.has(id) && ENEMY_KIND[id] === undefined);
  if (unnamed.length > 0) notes.push(`no painter's description in jobs.ts ENEMY_KIND for ${unnamed.join(", ")}: their prompts use the story's name alone`);
  const count = (have: Readonly<Record<string, string>>, ids: readonly string[]): BriefCount => ({
    total: ids.length,
    missing: ids.filter((id) => have[id] === undefined),
    unknown: Object.keys(have).filter((id) => !ids.includes(id)),
  });
  // Story v3: the relics content lists, but for a retired one, and those the art paints ahead of it (rows.ts EXTRA_RELICS).
  const relicIds = [...Object.keys(content.relics).filter((id) => !RETIRED.has(`relic/${id}`)), ...EXTRA_RELICS.filter((id) => content.relics[id as keyof Content["relics"]] === undefined)];
  const briefs = { card: count(subjects.card, cardIds), relic: count(subjects.relic, relicIds) };
  return { sheets, jobs, skipped, briefs, notes };
}
