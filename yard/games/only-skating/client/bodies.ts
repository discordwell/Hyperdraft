// Who of the foes has a body out of a file (skin/figures/<file>.glb) in place of the one drawn in code, by the art key he
// stands under, and how that body goes and falls. Files come one by one: a foe that stands in no row here is drawn as he
// always was. The page asks it who is ahead, before any 3D is here, so nothing of the 3D library's is imported.

import { PAINTED } from "./painted-spans.ts";
import type { HowDone } from "../../../packages/core/src/index.ts";
import type { BlowBy, Falls, GoesBy, HurtBy, IdlesBy, Strikes } from "../../../packages/shell/src/cinema/figure/index.ts";
import { fallBack, liesAfter, riseFrom } from "../../../packages/shell/src/cinema/figure/falls.ts";
import type { Swing } from "../../../packages/shell/src/game.ts";
import { GOES_DOWN } from "../../../packages/shell/src/stage/timing.ts";
import type { SkateSound } from "../audio/patches.ts";
import { game } from "../content/index.ts";
import type { DebtFoeEv } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import type { SpotId } from "./spots.ts";
import { spotOf } from "./spots.ts";
import { BOOT, endsItself } from "./skin/below/names.ts";
import type { Outline } from "./skin/cloth-of.ts";
import { WRECKED } from "./skin/plays.ts";
import type { Downed } from "./skin/tricks.ts";

/** One that moves by itself: by the clips in its file, and by its bones where it has no clip. */
type ByItself = {
  readonly posed?: never;
  /** How it goes down (the shell's cinema/figure/falls.ts) and how it goes on its feet (steps.ts beside it). */
  readonly falls: Falls;
  readonly goes: GoesBy;
  /** Its foot on the stones, as it is heard (audio/patches.ts); null for one whose feet touch none. */
  readonly foot: "foe.step.man" | "foe.step.heavy" | "foe.step.felt" | "foe.step.iron" | "foe.step.many" | null;
  /** What he wears, as it is heard with a blow that strikes him; and what of it is heard last of all as he lies. */
  readonly plate?: "foe.plate" | "foe.scrap";
  readonly lies?: "foe.door" | "foe.heap" | "foe.lid" | "foe.gun" | "foe.rod" | "foe.hammer";
  /** What he does otherwise than `STRIKES` has it, and how far his face is turned to her as he stands, degrees. */
  readonly strikes?: Partial<Strikes>;
  readonly looks?: number;
  /** How he takes a blow where he is not thrown back off it (the shell's cinema/figure/strike.ts `HURTS`). */
  readonly hurt?: HurtBy;
  /** How far his front is turned to the side he goes off to, degrees: little for one whose file is guessed work from the side on. */
  readonly away?: number;
  /** How much of the light behind him is left on him as his blow lands, 0 to 1 (the shell's cinema/figure/cast.ts): little for one in flat plates. */
  readonly rim?: number;
  /** He watches her and does her tricks after her, badly (the shell's cinema/figure/copies.ts). */
  readonly copies?: true;
  /** The move of his own he comes in by where he strikes nobody as he comes (the shell's cinema/figure), out of the dark of the place in place of a walk from the edge, and how long it takes him, ms at Normal. */
  readonly comes?: { readonly pose: string; readonly ms: number };
  /** The one he is out of the fight by with health left, into that dark, in place of a run off the edge; no longer than that run takes (the shell's stage/weight.ts). */
  readonly flees?: { readonly pose: string; readonly ms: number };
  /** What he does once in a while as he only stands there (the shell's cinema/figure/idles.ts). */
  readonly idles?: IdlesBy;
  /** The part that comes to pieces as he lands, by its name in the file. */
  readonly breaks?: string;
  /** How high all of him stands under what hangs over his head, his badge and what he owes, as he breathes: a share of his own height, from sole to crown. Measured off his file. */
  readonly top: number;
  /** He holds something up before his head as he stands, or puts his hand out: where there is no room over that, what he will do stands behind his head. */
  readonly raises?: true;
};
/** One that the figure drawn in code poses, unseen, by the names of its joints (the shell's cinema/figure/follow.ts), as she is through every trick of hers. */
type Posed = { readonly posed: true };
export type Body = (ByItself | Posed) & {
  /** What the file's own colours are taken down by, so that he stands in the same dirt and the same night as the place and she do. */
  readonly tint?: number;
  /** What of him alone is dyed (`Wears.coat`), where his file has cloth, skin and armour in one mesh: that mesh, and the cloth's outline on it (skin/cloth-of.ts). */
  readonly cloth?: { readonly mesh: string; readonly outline: Outline };
  /** He wears a pot on his head (skin/pot.ts). */
  readonly pot?: true;
};

/**
 * How a body strikes (the rows of the shell's cinema/figure/blows.ts), by what its act is done with (blows.ts `withOf`), and
 * by how the stage has it done where the act says nothing.
 */
export const STRIKES = {
  blow: "chop", bite: "bite", throw: "throw", shot: "shot", sweep: "sweep",
  club: "chop", hatchet: "chop", knife: "lunge", fist: "punch", hook: "haul", bottle: "throw", water: "throw", gun: "shot", flame: "shot", earth: "sweep", reach: "sweep",
  [BOOT]: "kick", grab: "grab", shake: "grab", whistle: "whistle", order: "order", guard: "guard",
} as const satisfies Readonly<Record<HowDone | Exclude<Swing, "raise">, BlowBy>> & Strikes;

/**
 * What each of those does to her where it is the last blow of her run (skin/tricks.ts `Downed`): whatever is put into her,
 * swung level at her or flies over to her has her over backwards; what comes over the top beats her down; and a crate with
 * all of him behind it has her off her feet. Regression (filmed, 2026-12-25): a point, teeth or a boot had her folded up on her
 * hands and knees first, and she sat up from there to go over on her back: two falls.
 */
const DOWNS = {
  lunge: "back", stars: "back", bite: "back", rope: "back", wipe: "back", cue: "back", grab: "back", hitch: "back", strap: "back", hauled: "back",
  kick: "back", hoof: "back", boot: "back", shoos: "back", stomp: "back", tread: "back", tramps: "back", shove: "back",
  butt: "back", punch: "back", walls: "back", gates: "back", back: "back", scrape: "back", sweep: "back", straighten: "back", frames: "back", pushes: "back", proffers: "back", prods: "back",
  cut: "back", offer: "back", dips: "back", throw: "back", shot: "back", fires: "back", blares: "back", whistle: "back", order: "back", rally: "back", sends: "back", gongs: "back",
  guard: "back", hunch: "back", bow: "back", sharpen: "back", seated: "back",
  chop: "under", great: "under", fells: "under", haul: "under", crook: "under", cues: "under", slap: "under", nail: "under", cleave: "under", clap: "under", tips: "under", drops: "under", snaps: "under",
  heave: "thrown",
} as const satisfies Readonly<Record<BlowBy, Downed>>;
/** The same by who strikes, where it is not what his blow's name says: both his fists at once and all of him behind them; and a sign on its pole, which comes down on her. */
const DOWNS_BY: Readonly<Partial<Record<string, Downed>>> = { prizefighter: "thrown", no_spin: "under", no_grind: "under", no_hands: "under", no_flip: "under" };
/** What a blow of a foe's does to her, by what it is made with (blows.ts `withOf`) and how the stage has it done. */
export function downsHer(foe: string, using: string | undefined, swing: Swing): Downed {
  const wears = whoseBody(foe), row = wears ?? aboardOf(foe), body: Body | null = row && BODIES[row.body];
  const strikes: Partial<Strikes> = { ...STRIKES, ...(body === null || body.posed ? {} : body.strikes), ...wears?.strikes };
  return DOWNS_BY[foe] ?? DOWNS[(using === undefined ? undefined : strikes[using]) ?? strikes[swing] ?? STRIKES.blow];
}

/** The bib of a Greedygut, from the strap over his chest to its torn end at his knees. */
const BIB: Outline = [[0.11, 1.46], [0.19, 1.5], [0.274, 1.42], [0.333, 1.33], [0.352, 1.12], [0.385, 0.83], [0.345, 0.62], [0.305, 0.52], [0.18, 0.45], [0.083, 0.38], [-0.045, 0.39], [-0.16, 0.6], [-0.182, 0.8], [-0.216, 0.874], [-0.21, 1.028], [-0.043, 1.01], [-0.066, 1.152], [0.046, 1.231], [0.096, 1.331]];

/** Each of his three moves is told by how he stands: the hammer is up off the floor and leans over to her; he draws himself together; or he has his side to her, for he is slow to come round, and his free arm hangs back to be swung with him. */
const DOOR = { falls: "slams", goes: "stamps", foot: "foe.step.iron", plate: "foe.plate", lies: "foe.hammer", away: 20, rim: 0.12, hurt: "rocks", top: 1.03, strikes: { blow: "fells", club: "fells", wall: "walls", turn: "gates", guard: "walls", [BOOT]: "tramps" } } as const satisfies Body;

export const BODIES = {
  // All he has in his hands is the crate, and he takes hold of her with it.
  brute: { cloth: { mesh: "body", outline: BIB }, pot: true, falls: "tree", goes: "stamps", foot: "foe.step.heavy", breaks: "weapon-crate", looks: 25, top: 1.03, strikes: { blow: "heave", fist: "heave", grab: "heave", [BOOT]: "stomp", guard: "hunch" } },
  // His hands stay on his rifle: the point of it, or the other end; upright before him, out of the way of his boot.
  trooper: { falls: "fold", goes: "runs", foot: "foe.step.man", tint: 0xaab5bb, looks: 20, top: 1.03, strikes: { blow: "lunge", club: "butt", fist: "butt", grab: "hitch", shake: "strap", order: "rally", [BOOT]: "boot" } },
  // His pole lies on his shoulder, hook behind him: over his head with it, down on her, and hauled in. It stays there where all he gives her is his hoof.
  bailiff: { falls: "folds", goes: "stamps", foot: "foe.step.heavy", away: 20, top: 1.03, strikes: { blow: "crook", hook: "crook", [BOOT]: "hoof" } },
  // He stands on felt with his scraper before him, and all he does to her he does with that: his boots never come out from under his coat.
  attendant: { falls: "plank", goes: "shuffles", foot: "foe.step.iron", plate: "foe.plate", top: 1.09, hurt: "folds", strikes: { blow: "scrape", club: "scrape", [BOOT]: "scrape", polish: "wipe", rope: "rope" } },
  // Two boards on a hinge, a hand to each: open and shut on her, flat down on her, or out of the way of a bow.
  mummer: { falls: "heap", goes: "runs", foot: "foe.step.iron", plate: "foe.plate", copies: true, top: 1.02, strikes: { blow: "slap", club: "slap", fist: "slap", cue: "cue", cueRiding: "cues", guard: "bow", [BOOT]: "boot" } },
  // In iron made of torn doors: one sword, and in the bare hand the paper he holds out all the time.
  oathless: { falls: "cupboard", goes: "stamps", foot: "foe.step.iron", plate: "foe.plate", lies: "foe.door", idles: "glances", away: 20, rim: 0.12, top: 1.05, strikes: { blow: "chop", club: "chop", great: "great", back: "back", offer: "offer", [BOOT]: "tread" } },
  // He stands in a frame as high as he is, a mallet in his other hand. Each of his three moves is told by how he has them: it hangs crooked, the mallet stands up, or it is held out at her (the shell's cinema/figure/blows.ts `waits`).
  framer: { falls: "wreck", goes: "stamps", foot: "foe.step.heavy", plate: "foe.scrap", lies: "foe.heap", idles: "frames", away: 20, top: 1.26, strikes: { blow: "nail", club: "nail", reach: "frames", straighten: "straighten", nail: "nail", frames: "frames", guard: "straighten", [BOOT]: "shove" } },
  // A cleaver in one hand and the lid of his pot in the other: the one stands up beside his head as he stands and comes down on her; the other claps down over her, or comes off the pot.
  cook: { falls: "sits", goes: "stamps", foot: "foe.step.heavy", lies: "foe.lid", idles: "minds", away: 20, top: 1.17, raises: true, strikes: { blow: "cleave", knife: "cleave", grab: "clap", flame: "dips", shot: "dips", gong: "gongs", [BOOT]: "stomp", guard: "hunch" } },
  // A quill as large as he is, its nib on the boards before him. He stabs with it, strikes something out with it from where he stands, or is at the point of it with his thumb.
  critic: { falls: "topples", goes: "runs", foot: "foe.step.iron", plate: "foe.plate", lies: "foe.gun", away: 20, top: 1.07, strikes: { blow: "stars", gun: "stars", reach: "cut", guard: "sharpen", [BOOT]: "shoos" } },
  // A door on two legs with a bell for a head, and a hammer made of two more as high as he is; and his captain, who has a second bell set down over the first and a larger hammer.
  knight: DOOR,
  captain: DOOR,
  // Rings on ten feet, and all it has is its teeth (the shell's cinema/figure/crawl.ts). Under the lamp its hide is redder and its plates lighter than they were painted.
  crawler: { tint: 0xdfeae6, falls: "rolls", goes: "scuttles", foot: "foe.step.many", comes: { pose: "surfaces", ms: 780 }, flees: { pose: "sinks", ms: 350 }, top: 1.02 },
  // The one villain: white, stooped, a ruff round his neck and a train over one arm, and in his other hand a rod with a little carved hand to it, which he pushes people off his floor with. He keeps to where he stands: what he has for her hangs over her, and comes down as the rod does. Each of his moves is told by how he has it.
  lord: { falls: "lets", goes: "shuffles", foot: "foe.step.iron", plate: "foe.plate", lies: "foe.rod", idles: "sees", looks: 18, away: 20, top: 1.09, strikes: { blow: "prods", reach: "tips", order: "snaps", carts: "tips", pieces: "drops", [BOOT]: "prods" } },
  // She hangs in the air on her board, one hand in her pocket: it is out of there only where she no longer holds herself up (`hauled`: at 1, what has hold of her has her by the collar). She goes over the floor without a step.
  velvet: { falls: "dropped", goes: "glides", foot: null, top: 1.09, raises: true, strikes: { blow: "pushes", fist: "pushes", reach: "proffers", offer: "proffers", held: "hauled", sit: "seated", [BOOT]: "pushes" } },
  // He stands on his wagon (`ABOARD`) and points: at her, at the men behind him, and everybody goes. His trumpet up at his mouth, and they come; his arm up, and the gun is laid; and whoever rides by with nobody before him is blown at with it.
  grimshaw: { falls: "perches", goes: "stamps", foot: "foe.step.man", idles: "wipes", away: 20, top: 1.06, raises: true, strikes: { blow: "blares", order: "sends", fires: "fires", [BOOT]: "blares" } },
  // Scuff, on a board of her own file's.
  scuff: { posed: true },
} as const satisfies Readonly<Record<string, Body>>;
export type BodyId = keyof typeof BODIES;

/** Who stands in it, and what of him is his own. */
export type Wears = {
  readonly body: BodyId;
  /** How high its crown stands, as a share of the height the foe is drawn at (his weapon may stand over it), so that his plate and his number stay where they are. */
  readonly tall: number;
  /** How far he reaches either side of his feet, as shares of his height, where that is not what his file has (reaches.ts): his pole may lie over whoever stands next to him. */
  readonly reach?: { readonly left: number; readonly right: number };
  /** The parts of the file he goes without, and what his coat is dyed: he has to be told from the others in the same body. */
  readonly without?: readonly string[];
  readonly coat?: number;
  /** Dust on it: its colour, and how much of the cloth it covers, 0 to 1. */
  readonly dust?: { readonly color: number; readonly much: number };
  /** What he does otherwise than others in it, and how he goes and is heard to. */
  readonly strikes?: Partial<Strikes>;
  readonly goes?: GoesBy;
  readonly foot?: NonNullable<ByItself["foot"]>;
  /** How far out its rear rings stand, as a share of what its file has (the shell's cinema/figure/crawl.ts): it has eaten its fill. */
  readonly swells?: number;
  /** How high all of him stands, where that is not what others in it do (`ByItself.top`). */
  readonly top?: number;
};
/** What hangs on a Bailiff's hook, one god's each, by its name in his file: he goes without the others, and the rails' own, who are no god's, with none. */
const SIGNS = { spin: "sign-spin", grind: "sign-grind", hands: "sign-hands", flip: "sign-flip" } as const;
const bailiff = (of: keyof typeof SIGNS | null): Wears => ({ body: "bailiff", tall: 1, reach: { left: 0.4, right: 0.53 }, without: Object.entries(SIGNS).flatMap(([god, sign]) => (god === of ? [] : [sign])) });
/** The Attendants of three acts are one man. His coat is a little cooler than in his file, for beside blue stone the grey of it looks brown. */
const attendant: Wears = { body: "attendant", tall: 1, reach: { left: 0.32, right: 0.21 }, coat: 0xe6edf8 };
/** Whose body each foe has, and she (`player`). */
export const WHOSE: Readonly<Partial<Record<string, Wears>>> = {
  player: { body: "scuff", tall: 1 },
  // His bib is of the red the Cook wears, who feeds him; Nibs goes without.
  brute: { body: "brute", tall: 0.966, coat: 0xcf3d38 },
  trooper: { body: "trooper", tall: 0.98 },
  unpaid: { body: "trooper", tall: 0.98 },
  // He carries nothing on his back; his men do. His coat is the better one.
  sergeant: { body: "trooper", tall: 1.03, without: ["pack"], coat: 0x95767e, strikes: { guard: "rally" } },
  front_trooper: { body: "trooper", tall: 0.98 },
  deep_trooper: { body: "trooper", tall: 0.98 },
  bailiff_spin: bailiff("spin"),
  bailiff_grind: bailiff("grind"),
  bailiff_hands: bailiff("hands"),
  bailiff_flip: bailiff("flip"),
  rails_bailiff: bailiff(null),
  attendant,
  // Out in the Crater all day, and brushed for the galleries.
  crater_attendant: { ...attendant, dust: { color: 0xaba59a, much: 0.3 }, top: 1.09 },
  deep_attendant: { ...attendant, coat: 0x828b9b },
  mummer: { body: "mummer", tall: 1, reach: { left: 0.44, right: 0.4 } },
  // His sword on his shoulder, or trailing behind him: over the ground of the next man, and never off the page. Three of them with all of that to themselves stood at five eighths of his height, and she with them.
  oathless: { body: "oathless", tall: 1, reach: { left: 0.33, right: 0.52 } },
  // His own crown is as high as he was drawn; the frame stands over it.
  framer: { body: "framer", tall: 1 },
  velvet: { body: "velvet", tall: 1 },
  // The largest man of his act: over the height he was drawn at, and the cleaver stands over that.
  cook: { body: "cook", tall: 1.13 },
  // His crown as high as he was drawn; the ruff stands a hand's breadth over that.
  lord: { body: "lord", tall: 0.98 },
  lord_collection: { body: "lord", tall: 0.98 },
  lord_deep: { body: "lord", tall: 0.98 },
  critic: { body: "critic", tall: 1 },
  knight: { body: "knight", tall: 1 },
  // A head taller, and wider under the second bell.
  knight_captain: { body: "captain", tall: 1.14 },
  crawler: { body: "crawler", tall: 1.06 },
  // The same creature that has eaten: more than twice as big, the rings behind its neck pushed apart, pale as what is stretched, and slow.
  swarm_mother: { body: "crawler", tall: 1, swells: 1.6, goes: "hauls", foot: "foe.step.heavy", dust: { color: 0xd9cbbd, much: 0.15 }, top: 1.07 },
};

/**
 * Who stands on a foe that is no body itself: whose blows he gives the order for, and who goes down with it. That one goes,
 * is heard and falls as it always did. `tall`: how high he is and `stands` how high his feet are, as shares of the height
 * the foe is drawn at.
 */
export type Rider = Pick<Wears, "body" | "tall"> & { readonly stands: number };
export const ABOARD: Readonly<Partial<Record<string, Rider>>> = {
  pay_wagon: { body: "grimshaw", tall: 0.87, stands: 0.715 },
};
const nameOf = (key: string): string => key.slice(key.lastIndexOf("/") + 1).split("~")[0]!;
/** Who stands on whoever is drawn under a key, or null. */
export const aboardOf = (key: string): Rider | null => ABOARD[nameOf(key)] ?? null;

/** The row of whoever is drawn under a key (`enemy/brute`, `player~spin`), or null. */
export const whoseBody = (key: string): Wears | null => WHOSE[nameOf(key)] ?? null;

/** What a foot of his is heard as where it comes down; `grows`: each one louder than the last by so much, dB. */
export type Tread = { readonly sound: SkateSound; readonly rate?: number; readonly gain?: number; readonly grows?: number };
/** Those that are drawn in code: an officer's heels ring a little higher than his men's, a nun has felt on, and a cathedral comes down with all of its weight. */
const TREADS: Readonly<Partial<Record<string, Tread>>> = {
  provost: { sound: "foe.step.man", rate: 1.12 }, marshal: { sound: "foe.step.man", rate: 1.06 }, sister: { sound: "foe.step.felt" }, wright: { sound: "foe.step.man", rate: 0.9 },
  privateer: { sound: "foe.step.man" }, huntsman: { sound: "foe.step.man", rate: 0.94 }, seer: { sound: "foe.step.iron", rate: 1.2 },
  prizefighter: { sound: "foe.step.heavy" }, brother: { sound: "foe.step.heavy", rate: 1.1 },
  shrine_walker: { sound: "case.floor", rate: 0.6, gain: -5, grows: 3 },
};
/** How whoever is drawn under a key is heard to walk, or null for one on no feet of his own: he is heard to come (heard.ts). */
export function treadOf(key: string): Tread | null {
  const row = whoseBody(key), foot = row === null ? null : (row.foot ?? (BODIES[row.body] as ByItself).foot ?? null);
  return foot !== null ? { sound: foot } : (TREADS[nameOf(key)] ?? null);
}

/** How high whoever is drawn under a key stands under what hangs over his head, with who stands on him, in heights of his from sole to crown, or null for one drawn in code. */
export function topOf(key: string): number | null {
  const rider = aboardOf(key);
  if (rider !== null) return rider.stands + rider.tall * (BODIES[rider.body] as ByItself).top;
  const row = whoseBody(key), body: Body | null = row && BODIES[row.body];
  return row === null || body === null || body.posed ? null : row.tall * (row.top ?? body.top);
}

/** Who is a painted figure in every fight (skin/cutouts/): no body of his is fetched or waited for, and what is said of it here is only how he is heard. */
const isPainted = (name: string): boolean => PAINTED[name] !== undefined;

/** The bodies of all these and of who stands on them, by their keys, each once: of those who are not painted. */
export const bodiesOf = (keys: Iterable<string>): readonly BodyId[] => [...new Set([...keys].filter((key) => !isPainted(nameOf(key))).flatMap((key) => (whoseBody(key) ?? aboardOf(key))?.body ?? []))];

/** The bodies the fight on the stage stands its foes in: those that are here. */
let standing: ReadonlySet<BodyId> = new Set();
export const standsIn = (now: Iterable<BodyId>): void => void (standing = new Set(now));
/** Whether a foe of this fight stands in a body out of a file, so that it goes on legs of its own. */
export const hasLegs = (foe: string): boolean => {
  const body = WHOSE[foe]?.body;
  return body !== undefined && standing.has(body);
};

/** The move a foe of this fight comes in by, or null for one that walks in. */
export const comesBy = (foe: string): { readonly pose: string; readonly ms: number } | null => {
  const row: Body | null = hasLegs(foe) ? BODIES[WHOSE[foe]!.body] : null;
  return row === null || row.posed ? null : (row.comes ?? null);
};
/** And the one he flees by, or null for one that runs off. */
export const fleesBy = (foe: string): { readonly pose: string; readonly ms: number } | null => {
  const row: Body | null = hasLegs(foe) ? BODIES[WHOSE[foe]!.body] : null;
  return row === null || row.posed ? null : (row.flees ?? null);
};

/** From the end of the blow that fells a foe until he lies on the stones, ms at Normal: as long as his body takes for it, or whoever is drawn here (skin/plays.ts `WRECKED`). `back`: where he will be up again from it by himself. */
export const fallsFor = (foe: string, back = false): number => {
  if (isPainted(foe)) return GOES_DOWN.fall;
  const row: Body | null = hasLegs(foe) ? BODIES[WHOSE[foe]!.body] : null;
  if (foe in FOES && whoseBody(foe) === null && !endsItself(foe)) return WRECKED.knocks[1];
  return row === null || row.posed ? GOES_DOWN.fall : liesAfter(back ? fallBack(row.falls) : row.falls);
};

/** Whether a foe, or who stands on it, holds something up before his head as he stands (`ByItself`). */
export const raisesOf = (foe: string): boolean => {
  const row = whoseBody(foe) ?? aboardOf(foe), body: Body | null = row && BODIES[row.body];
  return body !== null && !body.posed && body.raises === true;
};

/** Whether a foe hangs in the air as it stands, so that it needs nothing under its feet. */
export const hangsInAir = (foe: string): boolean => {
  const row = whoseBody(foe), body: Body | null = row && BODIES[row.body];
  return body !== null && !body.posed && body.goes === "glides";
};

/** What a foe wears, as it is heard where he is struck and as he lies (`ByItself`); nothing for one who stands in no body of his own. */
export const wornBy = (foe: string): Pick<ByItself, "plate" | "lies"> => {
  const row: Body | null = WHOSE[foe] !== undefined && (hasLegs(foe) || isPainted(foe)) ? BODIES[WHOSE[foe].body] : null;
  return row === null || row.posed ? {} : { ...(row.plate === undefined ? {} : { plate: row.plate }), ...(row.lies === undefined ? {} : { lies: row.lies }) };
};

/** What is heard of one who gets up again by himself, and when, ms at Normal: his hand and his knee on the stones; and how long he takes for it. Null for one the stage tips up. */
export const risesFor = (foe: string): { readonly foot: NonNullable<ByItself["foot"]>; readonly sets: readonly number[]; readonly ms: number } | null => {
  const row: Body | null = hasLegs(foe) ? BODIES[WHOSE[foe]!.body] : null, rise = row === null || row.posed ? undefined : riseFrom(row.falls);
  return row === null || row.posed || rise === undefined || row.foot === null ? null : { foot: row.foot, sets: rise.keys.slice(1, 3).map((key) => key.at * rise.ms), ms: rise.ms };
};

type Fights = Readonly<Record<string, { readonly act: number; readonly tier: string; readonly name: string }>>;
const CASES = game.content.cases as Fights;
/** What an Oathless does as he offers her the pen (content/act3.ts). */
const SIGN: DebtFoeEv = "sign";
const FOES = game.content.enemies as Readonly<Record<string, unknown>>;

/** Who may step into any fight, whatever its room holds: the Bailiff of a debt she owes. */
export const COMES_IN: readonly BodyId[] = ["bailiff"];

/** Every foe named in it: those who stand there as it begins, who come in later, and whom one of them calls. `signs`: one of them hands her the paper that has a Bailiff walk in. */
function foesOf(fight: string): { readonly met: ReadonlySet<string>; readonly signs: boolean } {
  const met = new Set<string>();
  let signs = false;
  const read = (node: unknown): void => {
    if (Array.isArray(node)) node.forEach(read);
    if (node === null || typeof node !== "object") return;
    if ("ev" in node && node.ev === SIGN && "id" in node && node.id === DEBT) signs = true;
    for (const [key, value] of Object.entries(node)) {
      if (key !== "enemy" || typeof value !== "string" || !(value in FOES)) read(value);
      else if (!met.has(value)) {
        met.add(value);
        read(FOES[value]);
      }
    }
  };
  read(CASES[fight]);
  return { met, signs };
}

const KNOWN = new Map<string, readonly BodyId[]>();
/** The files a fight stands her and its foes in, each once: whoever stands there first, first. */
export function bodiesIn(fight: string): readonly BodyId[] {
  const known = KNOWN.get(fight);
  if (known !== undefined) return known;
  const { met, signs } = foesOf(fight), all = [...new Set([...bodiesOf(["player", ...met]), ...(signs ? COMES_IN : [])])];
  KNOWN.set(fight, all);
  return all;
}

/** Those of the fights at a spot. */
export const bodiesAt = (spot: SpotId): readonly BodyId[] => [...new Set(spotOf(spot).fights.flatMap((f) => bodiesIn(f.replace(/-/g, "_"))))];

/** Those of a whole act, in the order its fights are written. */
export const bodiesInAct = (act: number): readonly BodyId[] => [...new Set(Object.keys(CASES).filter((c) => CASES[c]!.act === act).flatMap(bodiesIn))];
