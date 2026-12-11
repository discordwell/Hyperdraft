// Four Dollars' art tables: what `pnpm art:catalog --game four-dollars` paints (tools/art/catalog.ts reads this module
// through the game's manifest). The rows are the client's catalog and what the art paints ahead of it (rows.ts); each
// row's picture is said here in the tool's prompt grammar (tools/art/people.ts, scenes.ts, jobs.ts), from the story's
// descriptions (docs/yard/noir/bible/02-story.md, story.ts), the style packet and this folder's tables: the figures of
// Acts 2 and 3 (acts.ts), the Debtors as people (debtors.ts), the own skins and extra poses (skins.ts), the bystanders
// and voices (people.ts), the plates' and panels' scenes (scenes.ts), the screens between cases (hub.ts). A packet that
// paints whole pictures (B) paints plates from those scenes, in each scene's weather; the older packets (A, C, D) keep
// the letterbox plates and the first panels they were tried with.

import { join } from "node:path";
import type { CardDef, Content, EnemyDef } from "../../../packages/core/src/index.ts";
import { BUSTS, buildCatalog } from "../../../packages/client/src/shared/assets/catalog.ts";
import type { CatalogRow } from "../../../packages/client/src/shared/assets/catalog.ts";
import type { PersonId } from "../../../packages/client/src/assets/cast.ts";
import type { DistrictId } from "../../../packages/client/src/assets/settings.ts";
import { DISTRICT_NAMES, settingOf } from "../../../packages/client/src/assets/settings.ts";
import type { TableCtx } from "../../../tools/art/catalog.ts";
import type { Amendments, ArtPaths, ArtTables, Need, Picture, Skip, Subjects } from "../../../tools/art/jobs.ts";
import { CARD_ACCENT, ICON_ACCENT, NO_SUBJECTS, SIZE, cap, cardPicture, countBriefs, relicPicture, sentence } from "../../../tools/art/jobs.ts";
import type { Layer, Recipe } from "../../../tools/art/packets.ts";
import type { FigureFrom, FigureSpec } from "../../../tools/art/people.ts";
import { FIGURE_REFERENCE, HALF_FIGURE_REFERENCE, PORTRAIT_REFERENCE, REPAINT_BUST_REFERENCE, enemyPose as poseOfRule, figurePose, figureSheet, personBust, personFigure } from "../../../tools/art/people.ts";
import { panelPicture, placePicture } from "../../../tools/art/scenes.ts";
import type { ActFigure } from "./acts.ts";
import { ACT_FIGURES, OVERLAYS } from "./acts.ts";
import type { DebtorFigure } from "./debtors.ts";
import { DEBTOR_FIGURES, DEBTOR_LINE } from "./debtors.ts";
import type { HubCall, HubKind, HubLayout } from "./hub.ts";
import { HUB, HUB_PARTS, hubFile } from "./hub.ts";
import { hubSpec } from "./hubspots.ts";
import { packet } from "./packets.ts";
import type { VoiceFrom } from "./people.ts";
import { PEOPLE, VOICES } from "./people.ts";
import type { ArtRow } from "./rows.ts";
import { EXTRA_CARDS, RETIRED, artRows } from "./rows.ts";
import { PANEL_CAST, PANEL_SCENES, PLATE_SCENES, sceneText } from "./scenes.ts";
import type { OwnSkin } from "./skins.ts";
import { EXTRA_POSES, OWN_SKINS } from "./skins.ts";
import { WORDS } from "./words.ts";
import type { Story } from "./story.ts";
import { readStory } from "./story.ts";

export { packet };

/** What a card's frame says the game is. */
const GAME = "a noir detective card game";

/**
 * The letterbox stage line, for a packet that does not clear its pictures. The stage covers a 1440 by 424 band with a
 * 16:9 plate, so it shows the plate's middle 52% of height, and the feet stand 66% of the way down (layout/encounter.ts:
 * stage y 184 to 608, feet at 528). The style C pilot (notes/art-c.notes.md) found the old line's "back wall plain, flat
 * and lit, with nothing drawn on it" painted a blank cream or green screen across the middle (a quarter of the shown
 * band near black, against the locked alley's half), and "floor two thirds of the way down" put the wall's foot, or a
 * courtroom rail, on the feet line, so the characters stood on the rail. The floor now meets the back wall halfway down
 * and stays open below it.
 */
const STAGE_LINE =
  "The game shows only the middle half of the picture's height, from a quarter of the way down to three quarters, and three characters will stand side by side across the middle of it with their feet two thirds of the way down. Lay the scene out like a theatre stage seen from the stalls: the back wall, or the far end of the street, meets the floor about halfway down the picture, and from there to the bottom edge the floor is an open, empty plane with no rail, bench, step, kerb, table or other object standing on it. Behind the characters the scene stays simple and quiet, large dim planes with soft pools of lamplight and deep shadow and no small busy detail, never a blank screen, billboard or flat bright panel. The setting's lamps, signs and emblems sit just inside the top of the shown band and toward its left and right sides, and the heaviest black masses sit at the top and at the left and right edges.";

/** A plate is at night unless its place names another hour ("Fulton Street at dawn"). */
const PLATE_FRAME = (subject: string): string =>
  `A 2D game battle background, wide 16:9 landscape: ${subject}${/\b(dawn|dusk|morning|noon|afternoon)\b/i.test(subject) ? "" : ", at night"}, seen straight on from eye level like a stage set. No people, no figures, no animals, no signs or writing.`;

// ---------------------------------------------------------------------------
// Who carries the act's one spot (packet A rule 3: one small accent on each enemy; the detective carries none). The
// drawn stand-ins (assets/figures.ts) put the spot on the same thing.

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

/**
 * What each enemy is, in words a painter knows, from story §5's faction lists and §10: the story's names are slang ("a
 * nightbird", "a jungle buzzard", "a yard bull") that an image model draws as birds and cattle. `noun` names them in a
 * pose's reference sentence. The story's look follows word for word.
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

/** The one pose rule (tools/art/people.ts) in this game's words for its enemies' strikes. */
export const enemyPose = (def: EnemyDef, pose: string, own: string | null = null): string => poseOfRule(def, pose, own, STRIKE);

/**
 * The story's people (story §7 and §8): a recurring character by the name §7 bolds; a lead character by name, with the
 * phrase that finds their sentence in a lead (checked, so the story still has them), who they are in a painter's words,
 * and the enemy sprite they are cast on.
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
 * The story panels (story §12, §13), each with the words the story uses. All three take Act 3's spot: Room 9's walls are
 * green. A panel with people is drawn as a card is (cel figures over a painted backdrop), because the scenery blocks
 * forbid people.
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
 * Whether a card's brief names the ground its subject stands against, which packet B's card closing promises the
 * picture names ("against a flat painted ground of one clear colour, which the picture names").
 */
const namesGround = (brief: string): boolean => /\bground\b|\bagainst (a|an|the)\b/i.test(brief);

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

/** Whether a brief puts the detective in the picture ("The detective ..." opens many briefs). */
const showsDetective = (brief: string): boolean => /\b(Augie|the detective)\b/i.test(brief);

/** A brief's closing sentence that names the ground behind its subject. */
const GROUND_SENTENCE = /\s*The ground behind (?:it|them|him|her) is [^.]*\.\s*$/;

const NO_SCENE = "no scene written for it in scenes.ts, which a packet that clears its pictures needs";
const NO_BRIEF = "a card content does not have yet, with no brief in subjects/cards.json to paint it from";

// ---------------------------------------------------------------------------

/** "a mugger", "The Butler", "Big Sal": a common noun gets an article, a proper name or "The X" keeps its form. */
function called(def: EnemyDef): string {
  if (def.name.startsWith("The ")) return def.name;
  return /^[A-Z][a-z]+ [A-Z]/.test(def.name) && !/^(Sewer|Jungle|Yard)/.test(def.name) ? def.name : `a ${def.name.toLowerCase()}`;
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

/**
 * A brief that puts the detective in the picture says who he is. His look follows the brief's subject and its ground
 * sentence comes last, as in the probe's haymaker: a ground named before his paragraph was buried in it.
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

/** Words-art (2026-12-09): the reference sentence of a bust painted from another picture of the same person (people.ts VoiceFrom). */
const VOICE_REFERENCE: { readonly [K in VoiceFrom["as"]]: string } = { figure: FIGURE_REFERENCE, portrait: PORTRAIT_REFERENCE, half: HALF_FIGURE_REFERENCE, earlier: REPAINT_BUST_REFERENCE };

/** What a hub picture is for, in the art plan's needs. */
const HUB_NEED: { readonly [K in HubKind]: Need } = { map: "place", office: "place", shop: "place", dayoff: "place", panel: "panel", piece: "other" };

/** The first game's story, as the art reads it. */
export const storyPath = (root: string, docs: string): string => join(root, docs, "bible/02-story.md");

/** Four Dollars' tables for one style, from its content, story, packet and the client's rows. */
export function noirTables(o: {
  readonly content: Content;
  readonly story: Story;
  readonly recipe: Recipe;
  readonly paths: ArtPaths;
  readonly style: string;
  readonly subjects?: Subjects;
  readonly amendments?: Amendments;
  /** The client's catalog rows; built from content when absent. */
  readonly rows?: readonly CatalogRow[];
}): ArtTables {
  const { content, story, recipe } = o;
  const subjects = o.subjects ?? NO_SUBJECTS;
  const amends = o.amendments ?? {};
  // In a packet that clears its pictures (B), a background with a scene is painted its own, and so is an enemy with a figure
  // of its own (skins.ts OWN_SKINS, written in B's colours, as hub.ts's pictures are B's alone); elsewhere each shows its parent's.
  const rows = artRows(o.rows ?? buildCatalog(content), (r) => recipe.cleared !== null && (r.kind === "char" || PLATE_SCENES[r.key] !== undefined));
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const style = (layer: Layer, act: number, accent: string, detective = false, raining = false): readonly string[] => recipe.style(layer, act, { hero: detective, accent, raining });
  const sheets: Picture[] = [];
  const pictures: (Picture | Skip)[] = [];
  const notes: string[] = [...recipe.notes];
  const sheetMade = new Set<string>();

  /** A character's model sheet, made once, the first time a picture passes it; returns its raw file. */
  const sheetOf = (id: string, facing: "left" | "right"): string => {
    if (!sheetMade.has(id)) {
      sheetMade.add(id);
      const c = character(id, content, story, recipe);
      sheets.push(figureSheet(specOf(id, c), facing, recipe));
    }
    return `sheet.${id}.png`;
  };
  const specOf = (id: string, c: Character): FigureSpec => ({ id, describe: [c.describe], noun: c.who, act: c.act, accent: c.accent, hero: c.detective, wide: c.wide, from: "sheet" });

  /** A plate's picture: the letterbox frame in a packet that does not clear its pictures, else the scene (scenes.ts), or null without one. */
  const plate = (row: ArtRow, act: number, place: string): Picture | null => {
    const base = { key: row.key, kind: row.kind, file: row.file, standin: row.standin };
    if (recipe.cleared === null) return { ...base, need: "place", size: SIZE.plate, transparent: false, head: [PLATE_FRAME(place), STAGE_LINE], body: [...style("scenery", act, PLATE_ACCENT), recipe.framing] };
    const scene = PLATE_SCENES[row.key];
    if (scene === undefined) return null;
    return {
      ...placePicture({ key: row.key, kind: row.kind, file: row.file, act, scene: sceneText(scene), accent: PLATE_ACCENT, ...(scene.raining === undefined ? {} : { raining: scene.raining }), ...(scene.repaint === undefined ? {} : { repaint: scene.repaint }), ...(scene.likeness === undefined ? {} : { likeness: scene.likeness }) }, recipe),
      standin: row.standin,
    };
  };

  /** A Debtor painted as a person (debtors.ts), or an Act 2 or 3 figure or own skin (acts.ts, skins.ts): the idle first, every other pose from it. */
  const idleFirst = (row: ArtRow, describe: readonly string[], act: number, accent: string, wide: boolean, bust: string | undefined, words: string): Picture => ({
    ...figurePose({ id: row.contentId, describe, noun: row.contentId, act, accent, hero: false, wide, from: "idle", ...(bust === undefined ? {} : { bust }) }, { key: row.key, pose: row.pose ?? "idle", file: row.file, words }, recipe),
    standin: row.standin,
  });
  const debtorPicture = (row: ArtRow, d: DebtorFigure): Picture => {
    const pose = row.pose ?? "idle";
    const words = pose === "idle" ? d.idle : pose === "attack" ? d.attack : (recipe.pose(pose) ?? enemyPose(content.enemies["debtor" as keyof Content["enemies"]]!, pose));
    return idleFirst(row, [d.look, DEBTOR_LINE], 1, "one small detail of their clothes", false, d.bust, words);
  };
  const actFigurePicture = (row: ArtRow, f: ActFigure | OwnSkin): Picture => {
    const pose = row.pose ?? "idle";
    // Top-up 4: a pose beyond the figure's own (skins.ts EXTRA_POSES: a contact frame) is painted from its idle as the rest are.
    const words = f.poses[pose] ?? EXTRA_POSES[row.contentId]?.[pose]?.words;
    if (words === undefined) throw new Error(`acts.ts: ${row.contentId} has no words for pose ${pose}`);
    return idleFirst(row, [`A character from ${story.world.replace(/\.$/, "")}: ${f.kind}. ${f.look}`], f.act, "one small detail of the figure", f.wide === true, f.bust, words);
  };

  /** A hub picture or part (hub.ts): its lines, then the act's core joined to its closing, then the packet line it ends on. */
  const hubLines = (h: HubCall): { readonly head: readonly string[]; readonly body: readonly string[] } => {
    const cleared = recipe.cleared!;
    const closing = "layer" in h.closing ? recipe.style(h.closing.layer, h.act, { hero: false, accent: "" })[0]! : `${cleared.core(h.act)} ${h.closing.own}`;
    const last = h.last === "noText" ? recipe.framing : h.last === "sprite" ? recipe.spriteBackground : recipe.objectBackground;
    return { head: h.lines, body: [closing, last] };
  };
  const hubSize = (h: HubCall, final: HubLayout | null): readonly [number, number] => (final !== null && final.kind !== "crop" && final.size[0] > 0 ? final.size : SIZE[h.canvas]);

  for (const row of rows) {
    const skip = (why: string, as: Skip["as"] = "waiting", need: Need = "other"): void => void pictures.push({ key: row.key, kind: row.kind, need, file: row.file, skip: why, as, standin: row.standin });
    const job = (p: Omit<Picture, "key" | "kind" | "file">): void => void pictures.push({ ...p, key: row.key, kind: row.kind, file: row.file, standin: row.standin });
    if (row.parent !== null) {
      pictures.push({ key: row.key, kind: row.kind, need: "other", file: row.file, skip: `shows ${row.parent}'s art (story §10, §13)`, as: "shown", parentFile: byKey.get(row.parent)?.file ?? null, standin: row.standin });
      continue;
    }
    // Words-art (2026-12-09; words.ts): a close, a lead card's picture or a day off's close, painted as a story panel.
    const words = WORDS[row.key];
    if (words !== undefined) {
      if (recipe.cleared === null) skip("the words' pictures are painted in style B only (words.ts)", "none", "panel");
      else pictures.push({ ...panelPicture({ key: row.key, file: row.file, act: words.act, scene: words.scene, ...(words.cast === undefined ? {} : { cast: words.cast }), ...(words.repaint === undefined ? {} : { repaint: words.repaint }) }, recipe), standin: row.standin });
      continue;
    }
    const hub = HUB[row.key];
    if (hub !== undefined) {
      if (recipe.cleared === null) skip("the screens between cases are painted in style B only (hub.ts)", "none");
      else job({ need: HUB_NEED[hub.kind], size: hubSize(hub, hub.final), transparent: hub.transparent, ...hubLines(hub), out: hub.out ?? `${row.file}.png`, ...(hub.refs === undefined ? {} : { refs: hub.refs.map((r) => ({ raw: r })) }) });
      continue;
    }
    switch (row.kind) {
      case "char": {
        const debtor = DEBTOR_FIGURES[row.contentId];
        if (debtor !== undefined) {
          pictures.push(debtorPicture(row, debtor));
          break;
        }
        const actFigure = ACT_FIGURES[row.contentId] ?? OWN_SKINS[row.contentId];
        if (actFigure !== undefined) {
          pictures.push(actFigurePicture(row, actFigure));
          break;
        }
        const c = character(row.contentId, content, story, recipe);
        const name = row.pose ?? "idle";
        const own = row.contentId === "augie" ? recipe.pose(`detective ${name}`) : null;
        const named = story.augiePoses[name];
        const extra = EXTRA_POSES[row.contentId]?.[name];
        const words =
          row.contentId === "augie"
            ? `${own ?? `${named === undefined ? "" : `${named}: `}${AUGIE_POSE[name] ?? "as the story says"}`}, three-quarter view facing screen-${row.facing}${row.facing === "left" ? `. ${LEFT_LIGHT}` : ""}`
            : (extra?.words ?? enemyPose(content.enemies[row.contentId as keyof Content["enemies"]]!, name, recipe.pose(name)));
        sheetOf(row.contentId, row.facing);
        pictures.push({ ...figurePose(specOf(row.contentId, c), { key: row.key, pose: name, file: row.file, words }, recipe), standin: row.standin });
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
        const face = p.face ?? (bust ? row.contentId : undefined);
        // Story v2: a figure painted again passes its earlier picture after the face's portrait, from the rejected images.
        // Words-art 3 (2026-12-09): the face's picture is the person's bust, or (people.ts `portrait`) a crop of a story picture.
        const portrait = p.portrait ?? (face === undefined ? undefined : `bust.${face}.png`);
        if (p.repaint !== undefined && (p.figure !== undefined || portrait === undefined)) throw new Error(`people.ts ${row.contentId}: a figure painted again needs a portrait for its face`);
        if (p.portrait !== undefined && p.repaint === undefined) throw new Error(`people.ts ${row.contentId}: a portrait crop is passed only with a figure painted again`);
        const from: FigureFrom =
          p.thing !== undefined ? null : p.repaint !== undefined ? { repaint: { portrait: portrait!, earlier: p.repaint } } : p.figure !== undefined ? { figure: p.figure } : p.face !== undefined ? { face: p.face } : bust ? { bust: row.contentId } : null;
        // Words-art 2 (2026-12-09): a thing staged as a bystander (people.ts `thing`) is painted from its words, with no person in it.
        pictures.push({ ...personFigure({ key: row.key, file: row.file, who, look: p.look, pose: p.pose, act: p.act ?? 1, square: p.canvas === "square", from, ...(p.thing === undefined ? {} : { thing: p.thing }) }, recipe), standin: row.standin });
        break;
      }
      case "bust": {
        const id = row.contentId as PersonId;
        // Words-art (2026-12-09): a voice comes first, so a bystander who now speaks (the night foreman) has the voice's bust.
        const ahead = (BUSTS as readonly string[]).includes(id) ? undefined : (VOICES[id] ?? PEOPLE[id]);
        if (ahead !== undefined) {
          // A bust the art paints ahead of the client (people.ts, and its VOICES): the person in a painter's words, from their figure when it came first,
          // or (words-art) from the picture a voice names: a figure, their own earlier portrait, or a door-glass visitor's half figure.
          const fromFigure = "bust" in ahead && ahead.bust === "fromFigure";
          const from = "from" in ahead ? ahead.from : undefined;
          // Words-art 3 (2026-12-09): a bust painted again (`earlier`) passes its earlier picture from the rejected images.
          const ref =
            from !== undefined
              ? { sentence: VOICE_REFERENCE[from.as], from: from.as === "earlier" ? { rejected: from.file } : { raw: from.file } }
              : fromFigure
                ? { sentence: FIGURE_REFERENCE, from: { raw: `person.${id}.png` } }
                : undefined;
          pictures.push({
            ...personBust({ key: row.key, file: row.file, lines: [sentence(cap(ahead.who ?? ahead.name)), ahead.look], act: ahead.act ?? 1, accent: "one small detail of their clothes", ...(ref === undefined ? {} : { ref }) }, recipe),
            standin: row.standin,
          });
          break;
        }
        const p = personText(id, content, story, recipe);
        const augie = id === "augie";
        if (augie) sheetOf("augie", "right");
        pictures.push({
          ...personBust({ key: row.key, file: row.file, lines: [p.describe], act: 1, accent: p.accent, hero: augie, ...(augie ? { ref: { sentence: recipe.reference("detective"), from: { raw: "sheet.augie.png" } } } : {}) }, recipe),
          standin: row.standin,
        });
        break;
      }
      case "duty": {
        const scene = DUTY[row.contentId];
        if (scene === undefined) throw new Error(`no picture for the off-duty tile ${row.contentId} in tables.ts DUTY`);
        job({ need: "other", size: SIZE.square, transparent: true, head: [DUTY_FRAME, scene], body: [...style("icon", 1, ICON_ACCENT), DUTY_BACKGROUND] });
        break;
      }
      case "bgDistrict": {
        const d = row.contentId as DistrictId;
        const name = DISTRICT_NAMES[d];
        const p = plate(row, DISTRICT_ACT[d], `${name} in Harrow, 1931: ${story.district(name).replace(/\.$/, "")}`);
        if (p === null) skip(NO_SCENE, "waiting", "place");
        else pictures.push(p);
        break;
      }
      case "bgCase": {
        const s = settingOf(row.contentId, row.act ?? 1);
        const name = DISTRICT_NAMES[s.district];
        const outdoors = s.place === "street" || s.place === "pier" || s.place === "roof";
        const where = outdoors ? `${s.where}, in ${name} of Harrow, 1931 (${story.district(name).replace(/\.$/, "")})` : `${s.where}, in ${name} of Harrow, 1931, indoors`;
        const p = plate(row, row.act ?? 1, where);
        if (p === null) skip(NO_SCENE, "waiting", "place");
        else pictures.push(p);
        break;
      }
      case "bgAct": {
        // An act's plate is the client's fallback for a case with no plate of its own (resolve.ts plateKeyOf) and skin A's title; a packet that clears its pictures paints the act's scene.
        const p = recipe.cleared === null || PLATE_SCENES[row.key] === undefined ? null : plate(row, row.act ?? 1, "");
        if (p === null) skip("no image of its own: a case without a plate shows its district's", "none", "place");
        else pictures.push(p);
        break;
      }
      case "scene":
      case "fx": {
        // The overlays (acts.ts OVERLAYS): a cut-out laid over a plate, in its act's core (Act 3's two; Dunne's hat, Act
        // 2's); content's own Scene rows draw nothing.
        const ov = OVERLAYS[row.contentId];
        if (ov === undefined || ov.kind !== row.kind) {
          skip("no Scene in content is drawn (story §13: only the Landlord, painted as an overlay)", "none");
          break;
        }
        job({ need: "other", size: SIZE.portrait, transparent: true, head: [ov.frame, ov.subject], body: [...style("figure", ov.act ?? 3, "one small detail of the figure"), recipe.spriteBackground] });
        break;
      }
      case "card": {
        // A card the art paints ahead of content (rows.ts EXTRA_CARDS) has only its brief.
        const def = content.cards[row.contentId as keyof Content["cards"]];
        const brief = subjects.card[row.contentId];
        if (def === undefined && brief === undefined) {
          skip(NO_BRIEF, "waiting", "card");
          break;
        }
        const subject = def === undefined ? withDetective(brief!, story, recipe) : cardSubject(def, story, recipe, brief);
        // The cleared treatment passes the detective's sheet to a card that shows him, as the probe's haymaker did, and an amendment the sheets of the cast members it shows.
        const cast = [...(recipe.cleared !== null && showsDetective(subject) ? ["augie"] : []), ...(amends[row.key]?.sheets ?? [])];
        const sheetsOf = cast.map((id) => ({ who: character(id, content, story, recipe).who, file: sheetOf(id, id === "augie" ? "right" : "left") }));
        pictures.push({ ...cardPicture({ key: row.key, file: row.file, subject, game: GAME, sheets: sheetsOf }, recipe), standin: row.standin });
        break;
      }
      case "relic": {
        const def = content.relics[row.contentId as keyof Content["relics"]]!;
        const brief = subjects.relic[def.id];
        const q = story.quote(def.name);
        const subject = brief ?? `${def.name}, a thing a detective in Harrow in 1931 would carry${q === null ? "" : `: "${q}"`}`;
        pictures.push({ ...relicPicture({ key: row.key, file: row.file, subject }, recipe), standin: row.standin });
        break;
      }
      case "panel": {
        // Story v2's panels (rows.ts STORY_PANELS) are painted from their scenes alone, in a packet that clears its pictures.
        const p = PANEL[row.contentId];
        if (p === undefined && PANEL_SCENES[row.contentId] === undefined) throw new Error(`no story panel ${row.contentId}`);
        for (const a of p?.anchors ?? []) story.sentenceWith(a);
        const cleared = recipe.cleared === null ? undefined : PANEL_SCENES[row.contentId];
        if (cleared === undefined && (recipe.cleared !== null || p === undefined)) {
          skip(NO_SCENE, "waiting", "panel");
          break;
        }
        if (cleared === undefined)
          job({ need: "panel", size: SIZE.plate, transparent: false, head: [`A full-frame story illustration, wide 16:9 landscape: ${p!.subject}.`], body: [...style(p!.people ? "card" : "scenery", 3, p!.people ? CARD_ACCENT : PLATE_ACCENT), recipe.framing] });
        else {
          const cast = PANEL_CAST[row.contentId];
          pictures.push({ ...panelPicture({ key: row.key, file: row.file, act: cleared.act, scene: cleared.scene, ...(cast === undefined ? {} : { cast }), ...(cleared.repaint === undefined ? {} : { repaint: cleared.repaint }) }, recipe), standin: row.standin });
        }
        break;
      }
      case "hub":
        // A picture between cases hub.ts does not list is painted from office-and-city.md §10.1's table, by hand.
        skip("painted from office-and-city.md section 10.1", "none");
        break;
      default:
        skip(`no picture of kind ${row.kind} in tables.ts`, "none");
    }
  }

  // Story v3 (2026-12-08) and Her Mark 4d: the pictures painted no more (rows.ts RETIRED), named with why; their files
  // stay where they are.
  for (const [key, r] of Object.entries(RETIRED))
    pictures.push({ key, kind: r.kind, need: "other", file: hubFile(key), skip: `retired ${r.why}: ${r.by} took its place; painted no more, its files kept`, as: "none" });

  // The hub's composites' parts (hub.ts HUB_PARTS), after every row, since each is painted from its whole.
  if (recipe.cleared !== null)
    for (const [key, p] of Object.entries(HUB_PARTS)) {
      const name = p.out!.slice(p.out!.lastIndexOf("/") + 1);
      if (!name.endsWith(".png")) throw new Error(`hub.ts ${key}: a part's out must be a .png, not ${p.out}`);
      pictures.push({ key, kind: "part", need: "other", file: name.slice(0, -4), out: p.out!, from: "raw", size: SIZE[p.canvas], transparent: false, ...hubLines(p), refs: (p.refs ?? []).map((r) => ({ raw: r })) });
    }

  const unscened = pictures.filter((s) => "skip" in s && s.skip === NO_SCENE).map((s) => s.key);
  if (unscened.length > 0) notes.push(`not made until scenes.ts describes them: ${unscened.join(", ")}`);
  const cardIds = [...Object.keys(content.cards), ...EXTRA_CARDS.filter((id) => content.cards[id as keyof Content["cards"]] === undefined)];
  const groundless = recipe.cleared === null ? [] : cardIds.filter((id) => subjects.card[id] !== undefined && !namesGround(subjects.card[id]!));
  if (groundless.length > 0) notes.push(`card briefs that name no ground, which the card closing says the picture names: ${groundless.join(", ")}`);
  // An enemy drawn on another's sprite (a row with a parent: the Runner on the Pickpocket) has no prompt to describe it in.
  const unnamed = Object.keys(content.enemies).filter((id) => id !== "debtor" && sheetMade.has(id) && ENEMY_KIND[id] === undefined);
  if (unnamed.length > 0) notes.push(`no painter's description in tables.ts ENEMY_KIND for ${unnamed.join(", ")}: their prompts use the story's name alone`);
  return {
    sheets,
    pictures,
    briefs: { card: countBriefs(subjects.card, cardIds), relic: countBriefs(subjects.relic, Object.keys(content.relics)) },
    notes,
    drawn: [],
    ...(o.style === "B" ? { files: { "hub.json": hubSpec() } } : {}),
  };
}

/** The tables `pnpm art:catalog --game four-dollars` reads. */
export function artTables(ctx: TableCtx): ArtTables {
  const docs = ctx.manifest.docs;
  if (docs === undefined) throw new Error("four-dollars: the manifest names no docs, where the story is");
  return noirTables({ content: ctx.content, story: readStory(storyPath(ctx.manifest.root, docs)), recipe: ctx.recipe, paths: ctx.paths, style: ctx.style, subjects: ctx.subjects, amendments: ctx.amendments });
}
