// What a foe on the stage holds, or does by its own rule, as the page stands (2026-12-22, the foes' round): the shell
// shut, the horn at his lips, the number he calls. It rides in the figure's art key after a `+` (skin/cast.ts draws it),
// so the stage's director changes the picture and nothing else of the figure.

import type { FoeSign } from "../mechanics/types.ts";
import type { CourseView } from "./shape.tsx";
import { POINTS } from "./skin/geode.ts";
import { HOD_FULL } from "./skin/men.ts";
import { boardAs } from "./skin/slate.ts";

type Asking = Pick<CourseView["foes"][number], "uid" | "ask" | "as" | "at" | "from" | "under" | "closed" | "n" | "holds" | "asleep" | "gas">;
type Held = Pick<Asking, "n" | "holds">;
/** What the foes will do with the row as laid, and what they have done so far in the turn being replayed. */
export type Told = { readonly will: readonly FoeSign[]; readonly done: readonly FoeSign[]; /** The foe a light of hers, or his own shield, is on its way to now. */ readonly carries?: number | undefined; /** Its move as the row makes it passes her walls. */ readonly reaches: boolean; /** It sits on another foe's back as the page stands. */ readonly rides?: boolean; /** How often its move as the row makes it strikes. */ readonly blows: number; /** The ore in the fight's seam now, and how much of it the row will take. */ readonly ore: { readonly left: number; readonly goes: number; /** It stands open: nothing was in it as the turn started, or its lid has fallen back since. */ readonly open: boolean }; /** On how many blocks a stone lies as the turn starts. */ readonly stones: number; /** What the King holds as the turn starts: whom he hands it to has that. */ readonly fist?: Held | undefined };

/** How many lights the sack shows; past them it is full. */
const SACK = 6;
/** How many lumps of ore a Digger's creel shows; past them it is full. */
const ORE = 6;

/** The most blocks of gas its sack shows. */
export const GAS_MOST = 5;
/** The blocks the Gas Toad's gas lies over once `done` has happened, from hers to its own. */
export function gasNow(f: Pick<CourseView["foes"][number], "uid" | "gas">, done: readonly FoeSign[]): readonly number[] {
  return done.reduce<readonly number[]>((gas, s) => {
    if (s.foe !== f.uid) return gas;
    if (s.kind === "sparks" || s.kind === "blows") return [];
    if (!("block" in s.on)) return gas;
    const { block } = s.on;
    return s.kind === "burns" ? gas.filter((b) => b !== block) : s.kind === "spreads" ? [...gas, block].sort((a, b) => a - b) : gas;
  }, f.gas ?? []);
}

/** How many steps the Bear gets up by. */
const HEARS = 3;

const hasCard = (h: Held | undefined): boolean => (h?.holds?.length ?? 0) > 0;
const hasBlock = (h: Held | undefined): boolean => (h?.n ?? 0) > 0;
/** How many cards stand in the Toll-taker's box; past them it is full. */
const BOX = 8;
/** What of hers he has in his arms: her card, its block, or both. */
const arms = (card: boolean, block: boolean): string | null => (card && block ? "laden" : card ? "laden-card" : block ? "laden-block" : null);

/** What this foe does now, or null where it stands as ever. */
export function doingOf(f: Asking | undefined, told: Told): string | null {
  if (f?.ask === undefined) return null;
  const said = (list: readonly FoeSign[], kind: FoeSign["kind"]): number => list.filter((s) => s.foe === f.uid && s.kind === kind).length;
  switch (f.ask) {
    // Shut from the first card it stops until the Work is over, or from the start of a turn in which none gets in. A ring for each on it, one less as each breaks.
    case "shell": {
      const broke = said(told.done, "ring"), rings = (f.n ?? 0) - broke;
      const shut = f.closed === true || broke + said(told.done, "stops") > 0;
      return rings > 0 ? `${shut ? "shut" : "rings"}-${rings}` : shut ? "shut" : null;
    }
    case "hornblower": return said(told.will, "calls") > 0 ? "horn" : null;
    // Every stone he drops is one off the tower on his back (2026-12-24, as asked: "takes the stone off his own tower and the tower gets lower").
    case "hod": { const gone = told.stones + said(told.done, "stone"); return gone === 0 ? null : `tower-${Math.max(0, HOD_FULL - gone)}`; }
    // His pick is out of his hand while it lies on her block; as it strikes he has the next out of his fan (2026-12-24, as asked: "the King's Miner takes the next pick out of the fan").
    case "household": return said(told.done, "pick") > 0 ? "drew" : f.at === undefined ? null : "laid";
    // On the Shell-Beast's back it holds on with every hook it has, and its arm goes up while the Work as laid brings it down on her, or lets it reach her from there (2026-12-24).
    case "climber": return told.rides === true ? (told.reaches || said(told.will, "jumps") > said(told.done, "jumps") ? "rides-grab" : "rides") : told.reaches ? "grab" : null;
    case "crawler": return f.at === undefined ? null : "hangs";
    case "foreman": return f.n === undefined || f.n < 1 || f.n > 5 ? null : boardAs(f.n);
    case "hungry": return said(told.will, "eats") > 0 && said(told.done, "eats") === 0 ? "reach" : null;
    // Those he came with are no card of hers, so the sack is counted by its number: fuller once the light he takes is in it, and no fuller for a wall.
    case "thief": return `sack-${Math.max(0, Math.min(SACK, (f.n ?? 0) - said(told.done, "shakes") + said(told.done.filter((s) => "light" in s.on), "takes") - (told.carries === f.uid ? 1 : 0)))}`;
    // His shield is off his arm while it stands behind her blocks (foe-things.tsx `shieldAt`), and until it is back on it.
    case "bearer": {
      const did = told.done.findLast((s) => s.foe === f.uid && (s.kind === "turns" || s.kind === "lowers"));
      return (did === undefined ? f.from !== undefined : did.kind === "turns" || told.carries === f.uid) ? "set" : null;
    }
    // Under the ground from its Heave until it comes up: a heap of earth is all there is to see.
    case "delver": case "delver2": return (f.under === true && said(told.done, "bursts") + said(told.done, "erupts") === 0) || said(told.done, "cracks") > 0 ? "under" : null;
    // His box holds up a card for each he has, and his hand is out while there is one in her hand he will take.
    case "toll": {
      const took = said(told.done, "takes");
      return `box-${Math.min(BOX, (f.holds?.length ?? 0) + took)}${took === 0 && said(told.will, "takes") > 0 ? "-asks" : ""}`;
    }
    // The third card splits it. The one of the row it will keep is seen in it before the press (2026-12-23, as asked: "the card is seen sticking in him").
    case "stone": {
      if (said(told.done, "splits") > 0) return "split";
      const n = Math.min((f.n ?? 0) + said(told.done, "sticks"), 3), comes = said(told.will, "sticks") > said(told.done, "sticks") && n < 3;
      return n === 0 && !comes ? null : `stuck-${n}${comes ? "-comes" : ""}`;
    }
    // Asleep in his hole; and up, his hackles higher and his mouth wider open for each time she has woken him.
    case "badger": {
      const woke = said(told.done, "wakes"), n = (f.n ?? 0) + woke;
      if (said(told.done, "beds") > 0 || (f.asleep !== undefined && woke + said(told.done, "up") === 0)) return SLEEPS;
      return n === 0 ? null : `woken-${n}`;
    }
    // It gets up as it hears her: a step for each blow past its first.
    case "bear": return told.blows > 1 ? `hears-${Math.min(HEARS, told.blows - 1)}` : null;
    // The Den Mother crouches with her teeth bared while a blow of the row is still to come that she will snap at.
    case "dam": return said(told.will, "snaps") > said(told.done, "snaps") ? "bristles" : null;
    // Its teeth are bared for what it will bring down.
    case "gnawer": return said(told.will, "gnaws") > said(told.done, "gnaws") ? "gapes" : null;
    // Cold hangs at its mouth while it has a block to freeze that struck it.
    case "thaw": return said(told.will, "frost") > said(told.done, "frost") ? "cold" : null;
    // The vein in a rock of Bluesilver, a run of blue for each ore in it.
    case "pebble": return f.as === "veined" && (f.n ?? 0) > 0 ? `vein-${f.n}` : null;
    // The ore on its back, a lump each.
    case "noonman": { const n = (f.n ?? 0) + said(told.done, "digs"); return n === 0 ? null : `ore-${Math.min(ORE, n)}`; }
    // The sack under its chin holds a block of gas for each it lies over: out at once as it goes off, and one more as it breathes.
    case "toad": {
      const gas = gasNow(f, told.done).length;
      return gas === 0 ? null : `gas-${Math.min(GAS_MOST, gas)}`;
    }
    // What the King takes lies in his own hand until his next turn; then a Hall Miner has it, or she has it back.
    case "stowe": {
      const opened = said(told.done, "hands") + said(told.done, "gives") > 0;
      const took = (on: "card" | "block"): boolean => told.done.some((s) => s.foe === f.uid && s.kind === "takes" && on in s.on);
      return arms((!opened && hasCard(f)) || took("card"), (!opened && hasBlock(f)) || took("block"));
    }
    case "hallminer": {
      const handed = told.done.some((s) => s.kind === "hands" && "foe" in s.on && s.on.foe === f.uid);
      return arms(hasCard(f) || (handed && hasCard(told.fist)), hasBlock(f) || (handed && hasBlock(told.fist)));
    }
    // A point for each ore in it, those the row will dig or knock out pale (2026-12-24, as asked: "the points of ore on the body and the number are always the same count").
    case "geode": {
      const { left, goes, open } = told.ore;
      return open ? "open" : `ore-${Math.min(POINTS, left)}-${Math.min(POINTS, Math.max(0, left - goes))}`;
    }
    default: return null;
  }
}

/** The Hall Miners on her course, by their uids: the block each stands on, whether he came onto it in the turn being replayed, and whether he has been felled in it. */
export function menOn(course: Pick<CourseView, "foes">, signs: readonly FoeSign[]): ReadonlyMap<number, { readonly block: number; readonly came: boolean; readonly gone: boolean }> {
  const men = new Map<number, { readonly block: number; readonly came: boolean; readonly gone: boolean }>(course.foes.flatMap((f) => (f.ask === "hallminer" && f.at !== undefined ? [[f.uid, { block: f.at, came: false, gone: false }] as const] : [])));
  for (const s of signs) {
    if (s.kind === "steps" && "block" in s.on) men.set(s.foe, { block: s.on.block, came: true, gone: false });
    const his = s.kind === "topples" ? men.get(s.foe) : undefined;
    if (his !== undefined) men.set(s.foe, { ...his, gone: true });
  }
  return men;
}

/** A figure's art key with what it does. */
export const doingArt = (art: string, doing: string | null): string => (doing === null ? art : `${art}+${doing}`);

/** The Badger dug in and asleep, as his art says it (skin/badger.ts). */
export const SLEEPS = "sleeps";
/** His own moves: he digs himself in, and lies there; and up out of it, woken. */
export const DIGS_IN = "digs-in";
export const WOKEN_UP = "woken-up";
/** Woken, in his own turn: down into the ground at his place, and up through the block `n` her card woke him from, before he strikes. */
export const TUNNELS = "tunnels";
/** The Geode's own moves: its lid falls open as the last ore goes (skin/geode.ts), it throws what is left in it from where it lies, its lid snaps shut on her, and it is full again (skin/geode-room.ts). */
export const GEODE_OPENS = "geode-opens";
export const GEODE_THROWS = "geode-throws";
export const GEODE_SNAPS = "geode-snaps";
export const GEODE_FILLS = "geode-fills";
/** What a foe's art says while a Mender stands beside it: as it falls it lies there, and is not gone (art.tsx `stage.looks`). It changes nothing else of the figure. */
export const LIES = "lies";
/** The beat a fallen foe gets up on where it lies (beats.tsx, skin/stage.ts). */
export const GETS_UP = "gets-up";
/** The Toll-taker's own move: his hand goes out to hers, and to his box with what was in it (beats.tsx, skin/stage.ts). */
export const TAKES_TOLL = "takes-toll";
/** A blow of hers lands on a foe and takes nothing from it. */
export const STOPPED = "stopped";
/** And what flies off it where the blow breaks something all the same, as hard as one of `n`. */
export const BREAKS_OFF = "breaks-off";
/** A Fieldstone's own move where something stands on its block: it rolls to that block (the beat's `n`, from 0) and into it, and home again. */
export const ROLLS_INTO = "rolls-into";
/** A Digger's own move as its turn starts: to its side of the seam (the block `n`) and its pick into it, before its blow. */
export const DIGS_SEAM = "digs-seam";
/** The Great Digger's own moves: into the ground at its own place, once it has struck; and up through the block `n` it cracked, before it strikes. */
export const GOES_UNDER = "goes-under";
export const COMES_UP = "comes-up";
/** Who the noise woke comes up out of the ground at the front (beats.tsx, skin/stage.ts). */
export const WAKES_UP = "wakes-up";
/** A Root Gnawer's own move where something of hers has stood longest: to that thing (its block `n`), its teeth in it, and it worries it until it comes down. */
export const GNAWS = "gnaws";
/** The Thaw's own move as its turn starts: it draws breath and blows cold down over the course; and the cold on its way to one block, the beat's `n`. */
export const FREEZES = "freezes";
export const COLD_TO = "cold-to";
/** The Gas Toad's gas goes off (2026-12-24): a block of it catches (the beat's `n`), a beat for each in the order they do; and what comes back of it to her lands. */
export const GAS_CATCHES = "gas-catches";
export const GAS_SCORCHES = "gas-scorches";
/** A Standing Stone her hit has just moved goes round behind the others to the back of the ring, and they each come a place nearer. */
export const ROUNDS = "rounds";
/**
 * What a foe does as it falls, its fall and its blow in one (skin/last.ts): a Stair Watch throws his spear.
 */
export const HURLS = "hurls";
/** The blow that fells a foe with no last act has landed: it goes down under it in one movement (2026-12-23), and its `defeat` beat, which comes later, only takes it off the stage. */
export const FELLED = "felled";
/** The blow that takes Wren's last health throws her down, and she lies where it did (2026-12-23; skin/struck.ts `fallenBody`). */
export const WREN_FALLS = "wren-falls";
/** The last block of a row of two or more fires (2026-12-23, as asked: "the last deep, with dust off all blocks"). Its beat's `who` is Wren, whose row it is. */
export const ROW_LANDS = "row-lands";
/**
 * A foe whose every blow of this turn falls into the gap of a burnt block (Burn That Bridge, 2026-12-24): he runs out over
 * that block (the beat's `n`) at her and stands there on nothing; he goes down; he is up in it again, for his next blow, and
 * down once more. And the course closes up over it, as her next turn starts: that beat's `who` is Wren, whose course it is.
 */
export const RUNS_OUT = "runs-out", FALLS_IN = "falls-in", FALLS_AGAIN = "falls-again", CLOSES_UP = "closes-up";
/** The floor opens under a foe and he drops through it, as he stands (See You Downstairs, 2026-12-24); and in the next fight he drops in from over it. The ways out and in of a "defeat" and an "arrive". */
export const GOES_DOWN = "goes-down", DROPS_IN = "drops-in";
/** How long (ms) he hangs over the hole before he falls (`FALLS_FOR`); how long he falls into the next fight, and stands there bent from it. */
export const HANGS_OVER = 150, DROPS = { falls: 300, bends: 260 } as const;
/** A cart of hers is off her boot, on to the block `n` (Runaway Cart, 2026-12-24): the course shows it there from then on. Its beat's `who` is Wren, whose it is. */
export const CART_ROLLS = "cart-rolls";
/** How long (ms) he is on his way down, from when he drops to when he lands. */
export const FALLS_FOR = 170;
/** What her One Last Job lies on has gone its last times (2026-12-24): it leans at them, breaks and is gone. Its beat's `who` is Wren, whose it was. */
export const JOB_DONE = "job-done";
/** The Foreman calls another number as her turn starts, `n` of its beat (skin/slate.ts). */
export const CALLS_ANEW = "calls-anew";
/** The blow that fells the last foe of a fight, and that he is down and the fight won, `n` ms on (2026-12-23). */
export const LAST_BLOW = "last-blow";
export const FIGHT_WON = "fight-won";
/**
 * How a board of the lesson is won, ms at Normal: the first of the next board sets out so long after the last blow, as whom it
 * felled comes down on the ground (skin/stage.ts `callsNext`), each other so much after him; and the mark at the top fills so
 * long after the chime, so that the next board opens as he stands.
 */
export const NEXT_COMES = { after: 290, apart: 90, seen: 160 } as const;
/** A stone of a wall of Wren's hits the beat's `who`: it flies out of the block `n`, where the wall stands, and lands as the hit does. */
export const STONE_FROM = "stone-from";
/** How hard that stone hits (`n`): more and larger ones fly as the blow grows, in three sizes (2026-12-24, as asked), each from where a number's own digits step up (numbers.tsx `TALL`). */
export const STONE_HITS = "stone-hits";
export const thrownFor = (amount: number): 0 | 1 | 2 => (amount >= 80 ? 2 : amount >= 30 ? 1 : 0);
/**
 * A boss's own moves (2026-12-22, the coordinator, of The King: "make each of his five moves a thing of its own that is read
 * without words"; of the other two: "Each of their moves a thing of its own that reads without a word"). Each beat only
 * names what he is about: his blows and what comes of them have beats of their own. The last is his fall.
 */
export const BOSS_FALLS = "boss-falls";
/** How long (ms) after a cue's beats the hand goes down since they win the fight, or null where they don't: as the last foe lies there, or a while into a boss's own fall (2026-12-23: under the Great Tor's fall it lay there to the end). */
export function handSinksAfter(beats: readonly { readonly beat: string; readonly move?: string; readonly n?: number }[]): number | null {
  const won = beats.find((b) => b.beat === "own" && (b.move === FIGHT_WON || b.move === BOSS_FALLS));
  return won === undefined ? null : won.move === BOSS_FALLS ? 700 : (won.n ?? 0);
}
export const KING_CALLS = "king-calls";
export const KING_DARKENS = "king-darkens";
export const KING_STRIKES = "king-strikes";
export const KING_CRASHES = "king-crashes";
/**
 * His staff (2026-12-23, as asked: "something he DOES each turn that a strong deck has to answer, seen on the stage a turn
 * before it lands"): he drives its foot into the floor, and the blow runs under it to the block it cracked (the beat's `n`)
 * and up through it at her, or under what of hers holds it there; and as his act ends it comes down once more and cracks the next.
 */
/**
 * He comes out of his own gate (2026-12-23, as asked: "It opens, he stands in it, his name, then his words. That is his entrance, and no slide."):
 * it is open, his staff is down on the sill, he sets out, and he is in his place (ms after his cue starts), a step of his in between every `step`.
 */
export const KING_COMES = "king-comes";
/**
 * The Adder comes up at the left end of her row and over it to its place (skin/adder-comes.ts): its head is there, it turns to
 * her between two times, and it is still (ms after its cue starts). The turn goes on after `waits` of it, as while any foe walks in.
 */
export const ADDER_COMES = "adder-comes";
export const SLIDES = { there: 620, turns: [540, 720], ms: 800, waits: 350 } as const;
/**
 * What goes before a boss (2026-12-23, as asked: "Find your own length"; under the ground quiet is no silence, it is a drip and
 * grit that trickles, and then even that stops): the act's music goes, water drips, small stones run down where he will stand, the last
 * one alone, and nothing (ms after the fight's page is there). Longer in every act: before the Great Tor, the Mason and the King.
 * The nothing is a breath, no wait (2026-12-24: played by mouse, the floor lay empty for half a second and more before he set out).
 */
export type Nears = { readonly drips: readonly number[]; /** Each stone as it strikes; the grit is heard with the first. */ readonly runs: readonly number[]; readonly last: number; readonly ms: number };
export const NEARS: readonly Nears[] = [
  { drips: [], runs: [60, 150, 240, 370], last: 600, ms: 840 },
  { drips: [0], runs: [420, 510, 600, 740], last: 1000, ms: 1280 },
  { drips: [0, 480], runs: [800, 890, 980, 1120], last: 1400, ms: 1720 },
];
export const COMES = { open: 460, stands: 640, goes: 1240, step: 400, home: 2440, ms: 2600 } as const;
/** One of his men who will step onto her course for a notch just passed looks up, at the notch and not when he steps (2026-12-23, as asked: "the one it calls is seen to answer it"). */
export const KING_NOTCH = "king-notch";
export const KING_HEAVES = "king-heaves";
export const KING_HELD = "king-held";
export const KING_SETS = "king-sets";
/** The Great Tor falls on her with both fists, gathers boulders out of the ground, rams her shoulder first, and hurls rocks up that come down on the whole course. */
export const TOR_SLAMS = "tor-slams";
export const TOR_GATHERS = "tor-gathers";
export const TOR_RAMS = "tor-rams";
export const TOR_HAILS = "tor-hails";
/** It strikes back at a card of hers that struck it. */
export const TOR_SNAPS = "tor-snaps";
/** It comes to its fight up out of the ground, in three heaves, and stands (2026-12-23). */
export const TOR_RISES = "tor-rises";
/** Who comes so, by content id: named once it stands there (fight.tsx). */
export const HEAVES_UP: ReadonlySet<string> = new Set(["delve_tor"]);
/** The Badger, the Toad and the Geode come to their fight each by a way of its own (skin/boss-comes.ts, 2026-12-24, as asked): the turn goes on, and the plate is there, as they were when they walked in. */
export const BOSS_COMES = "boss-comes";
export const COMES_ITS_WAY: ReadonlySet<string> = new Set(["delve_badger", "delve_toad", "delve_geode"]);
/** The three heaves, as shares of its rising: when each begins, and when its whole weight is on its feet. */
export const HEAVES = { first: 0, second: .32, third: .58, stands: .88 } as const;
/** The Mason drags the course to him, then he swings his maul up from the floor, thrusts his long bar past her walls, strikes and rings for the Watch, pokes and takes his stand, or brings the maul round and down. */
export const MASON_HAULS = "mason-hauls";
export const MASON_STEPS = "mason-steps";
export const MASON_SPEARS = "mason-spears";
export const MASON_CALLS = "mason-calls";
export const MASON_RINGS = "mason-rings";
export const MASON_STANDS = "mason-stands";
export const MASON_BREAKS = "mason-breaks";
/**
 * A slab of the hall's floor heaves up under him for each 4 points of Rise, and he stands on what he has called up ("the rise
 * that makes his next blow heavier is seen on his body and stays seen"). In shares of the height the page keeps for him: how
 * tall he is himself, and a slab. A phone keeps one height for every foe and has room over their heads, so there he is all of
 * his; on a desk his marks are on the page by a hair on the most slabs.
 */
export const KING_STANDS = { body: { desk: .88, phone: 1 }, slab: .038, most: 4, each: 4 } as const;
export const slabsUnder = (rise: number): number => Math.min(KING_STANDS.most, Math.ceil(Math.max(0, rise)/KING_STANDS.each));
/** How far the head of a King so tall (`body`) is over the height the page keeps for him, as a share of it, on so many slabs. */
export const kingOver = (body: number, slabs: number): number => body+slabs*KING_STANDS.slab-1;
/** A Hall Miner goes over backward onto the King behind him. */
export const TOPPLES = "topples";
/** What a felled Digger carried, `n` ore, tumbles out of its creel and goes to her. */
export const SPILLS = "spills";
/** The Cracks of one that fell run on along the ground to another (Fault Line): the beat's `who` is the fallen one, its `n` the uid of the one that has them now. */
export const CRACKS_ON = "cracks-on";
/** A foe's Cracks open as its turn starts, and take `n` (2026-12-23, as asked: "the cracks on his body run on and gape, the number comes out of them with its own sound, then his health falls"). They gape so long (ms) after they start to run, the more they take the longer. */
export const CRACKS_OPEN = "cracks-open";
export const gapesAfter = (n: number): number => Math.round(150+110*Math.min(1, n/40));
