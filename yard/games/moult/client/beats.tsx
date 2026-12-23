// What each cue of the chassis's log means on the screen, in the shell's words (packages/shell/src/game.ts `Beat`) and in
// this stage's own (`own`, stage/company.ts): a card is a blow of its own at its victims, a beast's move one of its own
// at her; what her shell and the beasts' rules say happened is a thing seen on the figure it happened to. The page cuts
// where the fight starts or ends, the day turns or the run ends. The stage and the replay read these, never the events.
//
// A blow is set on the cue of the block it is struck in, and holds the replay for as long as it takes to land
// (stage/blows.ts `lead`), so the first hit's number comes as the claw does. What comes after it (standing locked, going
// home) runs on under the cues that follow, and is in nobody's way. A hit pops what reached health, and is `blocked` when
// Shell and a module took all of it.

import type { GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, Weight } from "../../../packages/shell/src/game.ts";
import { atOyster } from "./audio/cues.ts";
import type { Shape, Tried } from "./engine.tsx";
import type { Blow } from "./stage/blows.ts";
import { lead } from "./stage/blows.ts";
import { HANGS, HARDENS, HERS, LAST, MOULT, cardBlow, cardWord, comingOf, liesFor, moveBlow, moveWord } from "./stage/told.ts";
import type { Move } from "./stage/told.ts";
import type { Why } from "../mechanics/beasts/own.ts";
import { BY } from "../mechanics/beasts/own.ts";
import { viewOf } from "../mechanics/moult.ts";
import { CAST, OVER, STAGGERS_MS } from "./stage/company.ts";
import { waits } from "./stage/scene.ts";
import { SUIT } from "./stage/suit.ts";
import { HERO, enemyId, weightOf } from "./table.tsx";
import { CUTS, INTO_HAND, SLEEPS, TAKES_MS, UPGRADE_MS, WALK_MS, WRITES_MS } from "./pages/times.ts";
import { tradeMs } from "./pages/trade.ts";

/** After the cut to its page (300) a fight waits till they have walked on; then her paint climbs, and then the hand is dealt. */
const CUT_MS = 330, CLIMBS_MS = 170;
/** How long an oyster's page stays once she has taken one of its things: it shuts (pages/oyster.tsx). */
const SHUTS_MS = 480;

type At = Parameters<CueTable<Shape>["beats"]>[1];
type Within = readonly Block<GameEvent>[];

const ZONE: Readonly<Partial<Record<Zone, string>>> = { hand: "hand", unseen: "draw", window: "draw", discard: "discard", exhausted: "exhausted", deck: "deck" };
const fightOf = (o: At["obs"] | undefined) => (o?.screen.view === "encounter" ? o.screen : null);

/** Who acts in an `enemyAct` block: the k-th enemy of the row as the enemy turn stands (the core runs one a row, left to right). */
function actorOf(block: Block<GameEvent>, within: Within, at: At): number | null {
  const turn = within.at(-1);
  const acts = turn?.children.filter((c): c is Block<GameEvent> => "children" in c && c.block === "enemyAct") ?? [];
  const row = at.view.encounter?.enemies ?? [];
  return (row[Math.max(0, acts.indexOf(block))] ?? row.at(-1))?.uid ?? null;
}
/** How much of her Shell is still on from last turn. */
const oldOf = (o: At["obs"] | undefined): number => (viewOf(fightOf(o) ?? {}) as { readonly old?: number } | null)?.old ?? 0;
const foeAt = (uid: number, at: At) => [at.before, at.obs].flatMap((o) => fightOf(o)?.enemies ?? []).find((e) => e.uid === uid) ?? null;

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : enemyId(u.uid));

/** A figure's weight, read where it stands: the step's first observation, then its last. */
function weightAt(who: FigureId, at: At): Weight {
  for (const o of [at.before, at.obs]) {
    const e = fightOf(o)?.enemies.find((x) => enemyId(x.uid) === who);
    if (e !== undefined) return weightOf(e.enemy);
  }
  return "medium";
}

/** Every event of a block, depth first. */
const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);
type Hit = Extract<GameEvent, { readonly e: "hit" }>;
const hitsIn = (b: Block<GameEvent>): Hit[] => flat(b).filter((e): e is Hit => e.e === "hit");
const reached = (e: Hit): number => e.amount - (e.taken ?? 0) - e.absorbed;
/** Where a blow at this one ends before it is through: its shell gives and somebody else climbs out of it, or it is down to what nothing takes from it that turn. */
const stops = (x: GameEvent, uid: number): boolean => (x.e === "arrived" && x.enemy === uid) || (x.e === "mech" && x.ev === "blowStops" && (x.about as { readonly foe?: number } | undefined)?.foe === uid);
/** What breaks in on a run of blows at one foe: they stop, or it has Shell on that it had not. */
const breaksIn = (x: GameEvent, uid: number): boolean => stops(x, uid) || (x.e === "block" && x.delta > 0 && x.unit.unit === "enemy" && x.unit.uid === uid);
/** The rest of a card that has been stopped: whoever has climbed out of a shell is not struck. */
const stopped = (all: readonly GameEvent[], h: Hit): boolean => h.amount === 0 && h.target.unit === "enemy" && all.slice(0, all.indexOf(h)).some((x) => stops(x, (h.target as { readonly uid: number }).uid));
/** How many of a card's hits land one on another from this one on: until somebody else is hit, or something breaks in. */
function inARow(b: Block<GameEvent>, from: Hit): number {
  const all = flat(b), at = from.target;
  let n = 1;
  for (const x of all.slice(all.indexOf(from) + 1)) {
    if (at.unit === "enemy" && breaksIn(x, at.uid)) break;
    if (x.e !== "hit") continue;
    if (at.unit !== "enemy" || x.target.unit !== "enemy" || x.target.uid !== at.uid) break;
    n += 1;
  }
  return n;
}
/** Something comes between two hits of her card, a blow at her or a door that shuts: she has gone home by then, and draws back again for the rest of it. */
function resumes(e: GameEvent, within: Within, at: At, wait: number): readonly Beat[] {
  const play = within.find((b) => b.block === "play"), card = play === undefined ? null : playedCard(play, at);
  if (play === undefined || card === null || at.level === "off") return [];
  const all = flat(play), i = all.indexOf(e), next = all.slice(i + 1).find((x): x is Hit => x.e === "hit");
  if (next?.target.unit !== "enemy" || stopped(all, next) || !all.slice(0, i).some((x) => x.e === "hit" && x.target.unit === "enemy")) return [];
  return [own(`again:${card}`, HERO, wait + lead(cardBlow(card)), { to: whoOf(next.target), n: inARow(play, next) })];
}
/**
 * The card a play block plays: the card that leaves the hand in it, faced from the step's first observation (a jar from
 * her rack), else the run's deck. Null where neither names it.
 */
function playedCard(block: Block<GameEvent>, at: At): string | null {
  const moved = flat(block).find((e): e is Extract<GameEvent, { readonly e: "cardMoved" }> => e.e === "cardMoved" && e.to === "resolving");
  if (moved === undefined) return null;
  const fight = fightOf(at.before);
  const face = fight?.hand.find((h) => h.uid === moved.card) ?? fight?.rack?.find((r) => r.card.uid === moved.card)?.card ?? (at.before ?? at.obs)?.run.deck.find((c) => c.uid === moved.card);
  return face?.card ?? null;
}

/** The blow a hit was struck with: what the block it is in began. */
function blowOf(within: Within, at: At): Blow | null {
  for (const b of within) {
    if (b.block === "trigger") return null;
    if (b.block === "play") {
      const card = playedCard(b, at);
      return card === null ? null : cardBlow(card);
    }
    if (b.block === "enemyAct") {
      const m = moveIn(b, within.slice(within.indexOf(b) + 1), at);
      return m === null ? null : moveBlow(m.move);
    }
  }
  return null;
}

/** What the foe of an `enemyAct` block does in it. */
function moveIn(block: Block<GameEvent>, within: Within, at: At): { readonly uid: number; readonly move: Move } | null {
  const uid = actorOf(block, within, at);
  const e = uid === null ? null : foeAt(uid, at);
  if (uid === null || e === null) return null;
  const hits = hitsIn(block).filter((h) => h.target.unit === "player" && h.attack);
  return { uid, move: { foe: e.enemy as string, move: (e.intent?.action as string | undefined) ?? "", hits: hits.length, most: hits.reduce((n, h) => Math.max(n, h.amount), 0), through: hits.some((h) => reached(h) > 0) } };
}

/** What she has hung up until her turn ends, a share of what her shell holds. */
const hungOf = (o: At["obs"] | undefined): number => { const v = viewOf(fightOf(o) ?? {}); return v === null ? 0 : (v.hung ?? 0) / Math.max(1, v.holds); };
const own = (move: string, who: FigureId, ms = 0, more: { readonly to?: FigureId; readonly n?: number } = {}): Beat => ({ beat: "own", move, who, ms, ...more });

/** What it gets up as, where one that goes down in this step gets up as another: the shell he is in breaks, and he is out of it. */
function risesIn(uid: number, e: GameEvent, within: Within): string | null {
  const all = within[0] === undefined ? [] : flat(within[0]), i = all.indexOf(e);
  const up = all.slice(i + 1).find((x): x is Extract<GameEvent, { readonly e: "arrived" }> => x.e === "arrived" && x.enemy === uid);
  return up === undefined ? null : (up.def as string);
}
/** Whether it gets into the next of its shells after this. */
function putsOn(uid: number, e: GameEvent, within: Within): boolean {
  const all = within[0] === undefined ? [] : flat(within[0]);
  return all.slice(all.indexOf(e) + 1).some((x) => x.e === "mech" && x.ev === "pullsOn" && x.about?.foe === uid);
}

/**
 * What a beast's rule did that changes something for her and that nothing else on the page says: its words stand on a small
 * plate over the beast. Not what is seen anyway: a door that shuts, a beast on its back, young that come out, an order's
 * own plate, a number and the title over it (`titled`).
 */
const PLATES: ReadonlySet<string> = new Set([
  "springs", "again", "takesLimb", "staysOn", "shedOff", "climbs", "trips",
  "stops", "disobeys", "sham", "real", "drinks", "whirls", "headless", "roused", "breaks", "cracksYou", "ceiling", "robbed", "drops", "cools", "lays", "undoes", "glues", "blunders",
  "seen", "looksAway", "tasted", "trims", "sews", "seam", "goesOff", "hair", "bursts", "fastens", "cutsOther", "tears", "bare", "sits", "takesRoot", "climbsOut",
]);
/** And what one of her own things did, over her. */
const OVER_HER: ReadonlySet<string> = new Set(["paysOwner"]);
/** What Moult's own rules and the beasts' say has happened, as the stage shows it: and whoever speaks in it is heard. */
function told(e: Extract<GameEvent, { readonly e: "mech" }>, at: At): readonly Beat[] {
  if (e.by !== "moult") return [];
  if (e.ev.startsWith(BY)) return titled(e.ev.slice(BY.length), (e.about as { readonly foe: number }).foe, at);
  const foe = (e.about as { readonly foe?: number } | undefined)?.foe, words = e.told ?? null, said = /“([^”]+)”/.exec(words ?? "")?.[1];
  const aloud = words === null ? [] : OVER_HER.has(e.ev) ? [own(`did:${words}`, HERO, 0)] : foe === undefined ? [] : said !== undefined ? [own(`says:${said}`, enemyId(foe), 0)] : PLATES.has(e.ev) ? [own(`did:${words}`, enemyId(foe), 0)] : [];
  return [...happened(e, at), ...aloud];
}
/** A foe is about to rise by a rule, its own or another foe's: the rule's title goes over the number that says by how much. What comes to every foe as a fight goes on is no beast's own rule, and has its title here. */
function titled(rule: string, foe: number, at: At): readonly Beat[] {
  if (rule === ("drags" satisfies Why)) return [own("by:A long fight", enemyId(foe))];
  const rules = [foeAt(foe, at), ...[at.before, at.obs].flatMap((o) => fightOf(o)?.enemies ?? [])].flatMap((x) => x?.traits ?? []), title = rules.find((r) => r.id === rule)?.name;
  return title === undefined ? [] : [own(`by:${title}`, enemyId(foe))];
}
/** The move a beast makes at once by a rule of its own. */
const AT_ONCE: Readonly<Record<string, string>> = { springs: "jaws", disobeys: "guards", hair: "blow", goesOff: "fires" };
/** A beast takes the shape a rule has put it in, as it stands once the step is over. */
function poses(uid: number | undefined, at: At, ms: number): readonly Beat[] {
  const now = uid === undefined ? undefined : fightOf(at.obs)?.enemies.find((e) => e.uid === uid), was = uid === undefined ? undefined : fightOf(at.before)?.enemies.find((e) => e.uid === uid);
  if (uid === undefined || now === undefined) return [];
  const pose = waits(now);
  return [own(was === undefined || waits(was) === pose ? "stir" : `poses:${pose}`, enemyId(uid), at.level === "off" ? 0 : ms)];
}
/** The same, and nothing where it stands as it stood. */
const turns = (uid: number | undefined, at: At, ms: number): readonly Beat[] => poses(uid, at, ms).filter((b) => b.beat !== "own" || b.move !== "stir");
function happened(e: Extract<GameEvent, { readonly e: "mech" }>, at: At): readonly Beat[] {
  const uid = (e.about as { readonly foe?: number } | undefined)?.foe;
  const foe = uid === undefined ? null : enemyId(uid);
  const still = at.level === "off";
  switch (e.ev) {
    case "moult": {
      const again = (viewOf(fightOf(at.before) ?? {})?.moults ?? 0) > 0;
      return [own(again ? "moult" : "moult.first", HERO, still ? 0 : (again ? MOULT.again : MOULT.first).holds, { n: e.n })];
    }
    case "smelt": return foe === null ? [] : [own("smelt", foe, 0)];
    case "limb": case "pinch": return e.ev === "limb" ? [own("limb", HERO, 0)] : [];
    // With what still lies behind her.
    case "stood": return [own("stood", HERO, still ? 0 : 200, { n: viewOf(fightOf(at.obs) ?? {})?.cast ?? 0 })];
    // One a foe is shut in is not the one that stands before her.
    case "castHit": return foe !== null ? [own("stir", foe, 0)] : [{ beat: "hit", who: CAST, amount: e.n, blocked: false, by: null }];
    case "castBroken": return foe !== null ? [own("out", foe, 0)] : [own("castBroken", HERO, 0)];
    case "toppled": return [own("toppled", HERO, still ? 0 : 290, foe === null ? {} : { to: foe })];
    case "busy": return foe === null ? [] : [own("eats", foe, still ? 0 : 240)];
    case "shutIn": return foe === null ? [] : [own("shut", foe, still ? 0 : 160)];
    case "missed": return [own("missed", HERO, 0)];
    // The same blow once more, though no block of its own says so.
    case "again": {
      const it = uid === undefined ? null : foeAt(uid, at);
      if (foe === null || it === null) return [];
      const move: Move = { foe: it.enemy as string, move: (it.intent?.action as string | undefined) ?? "", hits: 1, most: e.n, through: false };
      return [own(moveWord(move), foe, still ? 0 : lead(moveBlow(move)), { to: HERO })];
    }
    case "ate": return [own("ate", HERO, still ? 0 : 300)];
    case "bodyOff": return foe === null ? [] : [own("body", foe, 0), ...turns(uid, at, 0)];
    case "body": return turns(uid, at, 160);
    // It is seen as it happens, and not when all of the turn is told: what the rule leaves it as.
    case "topples": return poses(uid, at, OVER.ms);
    // He is there and back in it before anybody strikes.
    case "dresses": return poses(uid, at, 800);
    case "shuts": case "opens": case "climbs": case "halfCast": case "staysOn": case "shedOff": case "headless": return poses(uid, at, 160);
    // The jaws go off in the middle of her turn, the guards are on her, an arm comes down or a gun goes off: no block of the foe's own says that it strikes.
    case "springs": case "disobeys": case "hair": case "goesOff": {
      const it = uid === undefined ? null : foeAt(uid, at);
      if (foe === null || it === null || e.n === 0) return [];
      const move: Move = { foe: it.enemy as string, move: AT_ONCE[e.ev]!, hits: 1, most: e.n, through: false };
      return [...(e.ev === "springs" ? poses(uid, at, 0) : []), own(moveWord(move), foe, still ? 0 : lead(moveBlow(move)), { to: HERO })];
    }
    case "eatsShell": return foe === null ? [] : [own("eats", foe, still ? 0 : 760)];
    case "pullsOn": {
      const into = uid === undefined ? null : ((fightOf(at.obs)?.enemies ?? []).find((x) => x.uid === uid)?.enemy ?? null);
      return foe === null || into === null ? [] : [own(`puts:${into as string}`, foe, still ? 0 : 860, (into as string) === "loy_cast" ? { to: CAST } : {})];
    }
    case "takesCast": case "eatsCast": return foe === null ? [] : [own(e.ev, foe)];
    case "sheds": return foe === null ? [] : [own("sheds", foe, still ? 0 : 420)];
    case "squirts": return foe === null ? [] : [own("squirts", foe, still ? 0 : 200)];
    default: return [];
  }
}

/** Whether what she loses of her Might goes to a foe: it has it next. */
function isDrunk(e: GameEvent, within: Within): boolean {
  const all = within[0] === undefined ? [] : flat(within[0]), next = all[all.indexOf(e) + 1];
  return next?.e === "mech" && next.ev === `${BY}drinks`;
}

/** Whether this hit is the one it falls to: nothing hits it again before it goes down. */
function kills(e: GameEvent, uid: number, within: Within): boolean {
  const all = within[0] === undefined ? [] : flat(within[0]), next = all.slice(all.indexOf(e) + 1).find((x) => (x.e === "hit" && x.target.unit === "enemy" && x.target.uid === uid) || (x.e === "defeated" && x.enemy === uid));
  return next?.e === "defeated" && next.how === "killed";
}

/** Whether this hit is the one that is stopped, and it stands. */
function stopsAt(e: Hit, uid: number, within: Within): boolean {
  const all = within[0] === undefined ? [] : flat(within[0]), next = all.slice(all.indexOf(e) + 1).find((x) => x.e === "hit" || x.e === "defeated" || stops(x, uid));
  return next?.e === "mech";
}

/** Whether she has died in the step by then: nothing more is told of it but the end. */
function gone(e: GameEvent, within: Within, at: At): boolean {
  if (!lost(at) || within[0] === undefined) return false;
  const all = flat(within[0]);
  return all.slice(0, all.indexOf(e)).some((x) => x.e === "hp" && x.unit.unit === "player" && x.after <= 0);
}
const lost = (at: At): boolean => at.obs?.screen.view === "over" && at.obs.screen.result === "lost";
/** She goes down: at the hit that ends her, or where she loses the last of her health without one. */
const dies = (at: At): readonly Beat[] => [own("dies", HERO, 0), { beat: "hold", ms: at.level === "off" ? HERS.lies : HERS.holds + HERS.down + HERS.lies, press: "ends" }];
function endsHer(e: Hit, within: Within, at: At): boolean {
  if (!lost(at) || e.target.unit !== "player" || within[0] === undefined) return false;
  const all = flat(within[0]), next = all.slice(all.indexOf(e) + 1).find((x) => (x.e === "hit" && x.target.unit === "player") || (x.e === "hp" && x.unit.unit === "player"));
  return next?.e === "hp" && next.after <= 0;
}

/** Whether the same card strikes somebody else after this: the blow goes on, and does not wait for the one that falls. */
function goesOn(e: GameEvent, within: Within): boolean {
  const play = within.find((b) => b.block === "play"), all = play === undefined ? [] : flat(play);
  return all.slice(all.indexOf(e) + 1).some((x) => x.e === "hit" && x.target.unit === "enemy" && !stopped(all, x));
}

/** At a rest: what a night does, up to the next day. */
const sleeps = (within: Within): boolean => within.some((b) => b.block === "day" && b.label === "offDuty");
function eventBeats(e: GameEvent, within: Within, at: At): readonly Beat[] {
  if (gone(e, within, at)) return [];
  switch (e.e) {
    case "hit": {
      if (within.length > 0 && stopped(flat(within.at(-1)!), e)) return [];
      const again = e.target.unit === "player" ? resumes(e, within, at, STAGGERS_MS) : [];
      // All of it taken by Shell and a module's share is a blocked hit (core's `absorbed` is at most the amount).
      const through = reached(e), blow = blowOf(within, at), force = blow?.force ?? 0, on = e.target.unit === "enemy" && goesOn(e, within);
      // What her cast had all of is said there.
      if (e.target.unit === "player" && through <= 0 && (e.taken ?? 0) >= e.amount && within.some((b) => flat(b).some((x) => x.e === "mech" && x.ev === "castHit" && (x.about as { readonly foe?: number } | undefined)?.foe === undefined))) return again;
      const hit: Beat = { beat: "hit", who: whoOf(e.target), amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: on || force < 0.35 ? null : force >= 0.7 ? "heavy" : "medium", ...(!on && force >= 0.75 ? { force: (force - 0.7) * 1.6 } : {}) };
      if (endsHer(e, within, at)) return [hit, ...dies(at)];
      if (e.target.unit === "enemy" && at.level !== "off" && stopsAt(e, e.target.uid, within)) return [hit, own("stops", enemyId(e.target.uid), LAST.breaks, { n: LAST.breaks })];
      if (e.target.unit !== "enemy" || at.level === "off" || on || !kills(e, e.target.uid, within)) return [hit, ...again];
      const up = risesIn(e.target.uid, e, within) !== null, held = up ? LAST.breaks : weightAt(enemyId(e.target.uid), at) === "boss" ? LAST.boss : LAST.else;
      return [hit, own(up ? "last" : "ends", enemyId(e.target.uid), held, { n: held })];
    }
    case "block":
      // Taken off, and put on again as her turn ends: nothing of it is broken.
      if (e.unit.unit === "player" && e.delta < 0 && e.after === 0 && hungOf(at.obs) > hungOf(at.before)) return [own("hangs", HERO, 0, { n: hungOf(at.obs) })];
      if (e.unit.unit === "player" && e.delta > 0 && at.level !== "off" && within[0]?.block === "endTurn" && hungOf(at.before) > 0) return [own("unhangs", HERO, HANGS.down), { beat: "guard", who: HERO, amount: e.delta }];
      if (e.delta > 0) return [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }, ...(e.unit.unit === "enemy" ? [...turns(e.unit.uid as unknown as number, at, 0), ...resumes(e, within, at, 0)] : []), ...(e.unit.unit === "player" && fightOf(at.before) === null && at.level !== "off" ? [{ beat: "hold", ms: 180 + CLIMBS_MS } as const] : [])];
      // The last of it knocked off: she is bare from here, or its own is broken.
      // What she climbs out of goes with the moult, which has a picture of its own.
      return e.after > 0 || !within.some((b) => b.block === "enemyTurn" || b.block === "play") || (e.unit.unit === "player" && within.some((b) => flat(b).some((x) => x.e === "mech" && x.ev === "moult"))) ? [] : [own(e.unit.unit === "player" ? "bare" : "broken", whoOf(e.unit))];
    case "status":
      if (e.unit.unit === "player" && e.status === "grit" && e.delta < 0 && isDrunk(e, within)) return [own("might", HERO, 0, { n: e.delta })];
      // A foe's is a number over it: the shell's own sign for it came down over that.
      if (e.unit.unit === "enemy" && e.status === "grit" && e.delta > 0) return [own("might", whoOf(e.unit), 0, { n: e.delta })];
      return [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
    case "hp":
      if (e.unit.unit === "player" && e.after <= 0 && lost(at)) return within[0] !== undefined && hitsIn(within[0]).some((h) => endsHer(h, within, at)) ? [] : dies(at);
      // Whoever gets into another shell has neither healed nor been hurt: that one's health is its own. It is told with his getting in and
      // not before: with no beat it ran down from 242 to 54 as he still ran (filmed 2026-12-23).
      if (e.unit.unit === "enemy" && putsOn(e.unit.uid, e, within)) return [{ beat: "hold", ms: 0 }];
      // What a night heals is counted up while she sleeps (pages/rest.tsx), not told by itself.
      return e.cause === "heal" && e.delta > 0 && !sleeps(within) ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived": {
      // The fight opens: they come on together, each shows what it means to do, and the hand is dealt as they draw back from it.
      const start = within.find((b) => b.block === "encounterStart"), opens = start === undefined ? [] : flat(start).filter((x) => x.e === "arrived");
      if (opens.length > 0 && at.level !== "off") {
        const { deals } = comingOf(opens.map((x) => weightOf(x.def as string)));
        return e === opens.at(-1) ? [own("opens", enemyId(e.enemy)), { beat: "hold", ms: deals - CUT_MS, press: "ends" }] : [];
      }
      if (flat(within[0] ?? { t: "none" } as never).some((x) => x.e === "defeated" && x.enemy === e.enemy)) return [];
      return [{ beat: "arrive", who: enemyId(e.enemy), from: "right" }];
    }
    case "defeated": {
      const up = risesIn(e.enemy, e, within);
      // Out of one shell and into another in the same step: he is on the floor between them.
      if (up !== null) return [own(`becomes:${putsOn(e.enemy, e, within) ? "loy_open" : up}`, enemyId(e.enemy), at.level === "off" ? 0 : 900)];
      if (e.how !== "fled" && goesOn(e, within)) return [own("falls", enemyId(e.enemy), at.level === "off" ? 0 : 90)];
      const weight = weightAt(enemyId(e.enemy), at), falls: Beat = { beat: "defeat", who: enemyId(e.enemy), how: e.how === "fled" && foeAt(e.enemy, at)?.enemy !== SUIT ? "flee" : "fall", weight };
      // The last of them is left lying there before the page turns, as long as the stage has it (company.ts `going`); a press turns it at once.
      if (e.how === "fled" || at.level === "off" || fightOf(at.obs) !== null || flat(within[0]!).findLast((x) => x.e === "defeated") !== e) return [falls];
      return [falls, { beat: "hold", ms: liesFor(foeAt(e.enemy, at)?.enemy ?? "", weight), press: "over" }];
    }
    case "cardMoved": {
      const from = ZONE[e.from];
      const to = ZONE[e.to];
      if (from === undefined || to === undefined || from === to) return [];
      // One that comes into her hand is written there (hand/Entry.tsx), the next close behind it.
      if (to === "hand") return at.level === "off" ? [] : [{ beat: "hold", ms: INTO_HAND.apart }];
      return [{ beat: "card", uid: e.card, from, to }];
    }
    case "mech":
      return told(e, at);
    // What it meant to do till now it does not do: that sign goes there and then.
    case "intent":
      return e.actor === null || at.level === "off" || !within.some((b) => b.block === "play") ? [] : [own("means", enemyId(e.actor))];
    case "turnStarted":
      if (e.turn === 1) return [];
      return [{ beat: "turn", who: HERO }, ...(at.level === "off" ? [] : oldOf(at.obs) > oldOf(at.before) ? [own("hardens", HERO, HARDENS.ms - 40)] : oldOf(at.obs) === 0 && oldOf(at.before) > 0 && (fightOf(at.obs)?.block ?? 0) > 0 ? [own("dulls", HERO, HARDENS.ms - 40)] : [])];
    // What she takes or buys goes to the bar (pages/goes.tsx), and an oyster shuts on it.
    case "relic": case "cardGained": case "favor":
      if (at.level === "off" || !["fence", "reward"].includes(within[0]?.block ?? "")) return [];
      // One taken after a fight is written into her entry (pages/hers.tsx).
      if (e.e === "cardGained" && at.before?.screen.view === "reward" && at.before.screen.choice.choice === "card") return [{ beat: "hold", ms: WRITES_MS, press: "ends" }];
      return [{ beat: "hold", ms: atOyster(at.before) ? SHUTS_MS : TAKES_MS.goes + TAKES_MS.lands }];
    // One she works on herself is seen being written anew (pages/rewrite.tsx).
    case "cardUpgraded":
      return at.level === "off" || at.before?.screen.view !== "study" ? [] : [{ beat: "hold", ms: UPGRADE_MS, press: "ends" }];
    case "cardRemoved":
      return at.level === "off" || at.before?.screen.view !== "fence" ? [] : [{ beat: "hold", ms: CUTS.cut + CUTS.falls, press: "ends" }];
    case "encounterStarted":
    case "encounterEnded":
    case "day":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue: Cue<GameEvent>, at) => {
    if (cue.t === "event") return eventBeats(cue.event, cue.within, at);
    if (cue.t !== "block" || cue.edge !== "start") return [];
    const b = cue.block, still = at.level === "off";
    // She walks there on the map (pages/walker.tsx) before the page turns.
    if (b.block === "day" && b.label === "travel") return still ? [] : [{ beat: "hold", ms: WALK_MS, press: "ends" }];
    // She sleeps before the day turns (pages/rest.tsx).
    if (b.block === "day" && sleeps(cue.within)) return still ? [] : [{ beat: "hold", ms: SLEEPS.ms, press: "ends" }];
    // What her answer at an event takes and gives goes where it goes (pages/trade.ts).
    const trade = b.block === "day" && b.label === "mech" ? ((at.obs as Tried | null)?.came ?? null) : null;
    if (trade !== null) return still ? [] : [{ beat: "hold", ms: tradeMs(trade), press: "ends" }];
    if (b.block === "play") {
      const card = playedCard(b, at);
      if (card === null) return [];
      const first = hitsIn(b).find((h) => h.target.unit === "enemy");
      const blow = cardBlow(card);
      // Whom it is done to, where nobody is hit: who eats what she throws, and who is shut in.
      const given = first === undefined ? flat(b).flatMap((x) => (x.e === "mech" && (x.ev === "busy" || x.ev === "shutIn") ? [(x.about as { readonly foe?: number } | undefined)?.foe] : []))[0] : undefined;
      const wet = blow.flies !== "jar" ? undefined : flat(b).flatMap((x) => ("unit" in x && x.unit?.unit === "enemy" ? [whoOf(x.unit)] : []))[0];
      const to = first !== undefined ? whoOf(first.target) : given === undefined ? wet : enemyId(given);
      return [own(cardWord(card), HERO, still ? 0 : blow.mark === "none" || first !== undefined ? lead(blow) : 0, { ...(to === undefined ? {} : { to }), ...(first === undefined ? {} : { n: inARow(b, first) }) })];
    }
    if (b.block === "enemyAct") {
      const m = moveIn(b, cue.within, at);
      if (m === null) return [];
      return [{ beat: "turn", who: enemyId(m.uid) }, own(moveWord(m.move), enemyId(m.uid), still ? 0 : lead(moveBlow(m.move)), { to: HERO, n: m.move.hits })];
    }
    return [];
  },
  panels: () => [],
};
