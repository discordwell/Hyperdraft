// What is heard, and when: from what the engine says happened to the sounds the page plays. Laid over the stage's own
// cues (`heard`), so a sound lands with the thing it belongs to and moves with it. Pure.
//
// Two rules keep it quiet. A card of many hits is one phrase: the hits between the first and the last are softer. And
// what a beast is heard to do is heard once a turn from one beast, by turns.

import type { ActionCardDef, CardDef, GameEvent } from "../../../../packages/core/src/index.ts";
import { opsIn } from "../../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, ObsOf, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { lead } from "../stage/blows.ts";
import type { Coming } from "../stage/told.ts";
import { CATCH_MS, COMES, GREAT as COMES_GREAT, HANGS, HERS, LANDS, LANDS_MS, LAST, MOULT as MOULT_MS, cardBlow, comingOf, setsOut, moveBlow, pitOf } from "../stage/told.ts";
import { MOULT, viewOf } from "./view.ts";
import type { Shape } from "../engine.tsx";
import { HUSK, beastOf } from "../stage/beasts.ts";
import { fromAbove } from "../stage/reach.ts";
import { ANSWERED } from "../pages/answered.ts";
import { placeOf } from "../pages/answering.ts";
import { isPaidBySight } from "../pages/paying.ts";
import { CUTS, PAYS_MS, PEARL, TAKES_MS, TRADES, UPGRADES, WALK_MS, WALK_STEPS, WRITES, pearlsSeen } from "../pages/times.ts";
import { isCut, sideMs } from "../pages/more.ts";
import type { CameAt, Told } from "../../mechanics/road.ts";
import type { Fall, Foe } from "./foes.ts";
import { FALLS, GREAT, STUFF, foeOf } from "./foes.ts";
import type { SoundName } from "./table.ts";
import { comersOf, toldMove } from "../stage/comers.ts";

/** A sound asked for by a name the table has. */
export type Ask = SoundAsk & { readonly sound: SoundName };
type At = Parameters<CueTable<Shape>["beats"]>[1];
type Event<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;
type Within = readonly Block<GameEvent>[];

const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);
const semitones = (n: number): number => 2 ** (n / 12);
const held = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const fightOf = (o: ObsOf<Shape> | null | undefined) => (o?.screen.view === "encounter" ? o.screen : null);
/** She stands at a stop of the kind `chest`, which is an oyster. */
export const atOyster = (o: ObsOf<Shape> | null | undefined): boolean => o != null && fightOf(o) === null && o.run.map?.stops.find((s) => s.id === o.run.map!.at)?.kind === "chest";
const inside = (within: Within, kind: Block<GameEvent>["block"]) => within.find((b) => b.block === kind) ?? null;

/** The foe `uid`, by what the step began or ended with. */
const foeAt = (uid: number, at: At) => [at.before, at.obs].flatMap((o) => fightOf(o)?.enemies ?? []).find((e) => e.uid === uid) ?? null;
const share = (n: number, at: At): number => n / Math.max(1, (at.obs ?? at.before)?.run.maxHp ?? 1);

// ---- what a card strikes with ---------------------------------------------------------------------------------------

type Tool = "blow.cut" | "blow.crusher" | "blow.nip" | "blow.joint" | "blow.body" | "blow.arm" | "blow.shards" | "cast.falls";
const BY_NAME: ReadonlyMap<string, CardDef> = new Map((Object.values(game.content.cards) as CardDef[]).map((c) => [c.name, c]));
/** Cards whose words do not say what she does it with. */
const WITH: Readonly<Record<string, Tool>> = {
  shoulder: "blow.body", back: "blow.body", nut: "blow.body", sit: "blow.body", swing: "blow.body", under: "blow.body", backout: "blow.crusher", lot: "blow.crusher", behind: "blow.crusher", grip: "blow.crusher",
  room: "blow.crusher", four: "blow.nip", first: "blow.nip", left: "blow.nip", clout: "blow.arm", claw: "blow.arm", tryon: "blow.crusher", stick: "blow.joint", pickin: "blow.joint", topple: "cast.falls", stool: "blow.crusher",
};
const tools = new Map<string, Tool>();
/** What she strikes with: by the card, or else by what it does. A card written tomorrow has a sound today. */
export function toolOf(name: string): Tool {
  const had = tools.get(name);
  if (had !== undefined) return had;
  const card = BY_NAME.get(name);
  const ops = card === undefined || card.type === "junk" || card.type === "habit" ? [] : opsIn((card as ActionCardDef).base.effect);
  const does = (ev: string): boolean => ops.some((op) => op.op === "mech" && op.ev === ev);
  const hits = ops.find((op) => op.op === "damage");
  const n = hits?.op !== "damage" ? 0 : typeof hits.amount === "number" ? hits.amount : hits.amount.base;
  const many = hits?.op === "damage" && hits.times !== 1;
  const tool: Tool = WITH[card?.id ?? ""] ?? (does("topple") ? "cast.falls" : does("limb") ? "blow.arm" : does("pierce") || does("pierceAll") ? "blow.joint" : hits?.op === "damage" && hits.target.sel === "allEnemies" ? "blow.shards" : many ? "blow.nip" : n >= 12 || (card?.type === "attack" && card.base.cost >= 2) ? "blow.crusher" : "blow.cut");
  tools.set(name, tool);
  return tool;
}

// ---- her blows ------------------------------------------------------------------------------------------------------

/** From how much, past Shell, a hit is felt as well as heard: six weights, with the tap that takes less than `TAP` and the plain blow under the first of these. */
const FELT = [[60, "weight.3"], [34, "weight.2"], [18, "weight.1"], [9, "weight.0"]] as const, TAP = 5, MUCH = 18;
/** When what a blow knocked off is on the ground, ms after it: whoever was struck has been held, and rocks back. */
const FALLEN_MS = 240;
/** What comes down after a blow that took `n`, by what it came off: nothing for a tap, a few bits, or a good deal. */
const fallen = (off: (typeof STUFF)[keyof typeof STUFF]["off"], n: number, rate: number): Ask[] => (n < TAP ? [] : [{ sound: `${n >= MUCH ? "falls" : "chips"}.${off}`, after: FALLEN_MS, rate, gain: n >= 60 ? 3 : 0 }]);

/** She draws back, in plate or with none on: at once with a small claw, all of her with a great one, and that is heard to open. Nothing where a card strikes nobody. */
function drawsBack(play: Block<GameEvent>, at: At): Ask[] {
  const id = BY_NAME.get(play.label)?.id;
  if (id === undefined || at.level === "off" || !flat(play).some((x) => x.e === "hit" && x.target.unit === "enemy")) return [];
  const b = cardBlow(id), top = b.wind + b.wait, great = top >= 240, bare = (fightOf(at.before)?.block ?? 0) <= 0;
  return [
    ...(top < 80 ? [] : [{ sound: bare ? "draws.bare" : great ? "draws.suit" : "draws.plate", rate: bare && great ? 0.8 : 1 } as const]),
    ...(great && toolOf(play.label) === "blow.crusher" ? [{ sound: "crusher.opens", after: top - 240 } as const] : []),
  ];
}

/** What a blow at it finds: one that is full is not what it was flat. */
const found = (foe: Foe, uid: number, at: At): SoundName => foe.onAs?.[fightOf(at.before)?.enemies.find((x) => x.uid === uid)?.intent?.action ?? ""] ?? foe.on;

/** A hit of hers: what struck, what it struck, and its weight. The bigger, the lower; the later in a row, the higher. */
function blow(e: Event<"hit">, uid: number, within: Within, at: At): Ask[] {
  const play = inside(within, "play");
  const all = within[0] === undefined ? [e] : flat(play ?? within[0]);
  const answered = all.findIndex((x) => x.e === "triggered");
  const byCard = play !== null && inside(within, "trigger") === null && (answered < 0 || all.indexOf(e) < answered);
  const hits = all.filter((x): x is Event<"hit"> => x.e === "hit" && x.target.unit === "enemy");
  const k = Math.max(0, hits.indexOf(e));
  const last = k === hits.length - 1;
  const foe = foeOf(foeAt(uid, at)?.enemy ?? null);
  if (foe.bare === true) return k === 0 ? [{ sound: foe.hit }] : [];
  const through = e.amount - (e.taken ?? 0) - e.absorbed;
  const size = held(semitones(-2.6 * Math.log2(Math.max(2, e.amount) / 9) + Math.min(5, 0.8 * k)), 0.62, 1.5);
  // Between the first and the last of many, softer; past the twelfth, not at all: nobody hears thirteen.
  const under = last || k === 0 ? 0 : -held(2 + k, 3, 8);
  if (!last && k > 12) return [];
  if (!byCard) return [{ sound: "blow.stray", rate: size * foe.size, gain: -held(1.5 * k, 0, 9) }, ...(k === 0 ? [{ sound: found(foe, uid, at), rate: foe.size, gain: -6 } as const] : [])];
  const tool = toolOf(play.label);
  if (e.amount > 0 && through <= 0) return [{ sound: tool, rate: size, gain: under - 7 }, { sound: "on.held", rate: foe.size, gain: under }];
  // How far the music sinks under it is the kit's to say, by what it takes (the mix's `giveWay`); only the greatest asks for more.
  const felt = FELT.find(([from]) => through >= from), of = found(foe, uid, at);
  const took = hits.filter((x) => x.target.unit === "enemy" && x.target.uid === uid).reduce((n, x) => n + x.amount - (x.taken ?? 0) - x.absorbed, 0), falls = all.some((x) => x.e === "defeated" && x.enemy === uid);
  return [
    ...(tool === "cast.falls" && k > 0 ? [] : [{ sound: tool, rate: size, gain: under - (through < TAP ? 4 : 0) } as const]),
    // What it met answers a moment after what struck, or nobody would hear which it was.
    { sound: of, rate: foe.size * semitones(Math.min(3, 0.5 * k)), gain: under + 1, after: 12 },
    ...(felt !== undefined && last ? [{ sound: felt[1], ...(through >= 60 ? { dip: 8 } : {}) } as const] : []),
    ...(last && !falls ? fallen(STUFF[of as keyof typeof STUFF].off, took, foe.size) : []),
  ];
}

// ---- their blows ----------------------------------------------------------------------------------------------------

/** The foe whose act this is, and the move it makes. */
function actor(within: Within, cue: Block<GameEvent> | null, at: At): { readonly foe: Foe; readonly uid: number; readonly move: string } | null {
  const act = cue?.block === "enemyAct" ? cue : inside(within, "enemyAct");
  const turn = cue?.block === "enemyAct" ? within.at(-1) : inside(within, "enemyTurn");
  if (act === null || turn === null || turn === undefined) return null;
  const k = turn.children.filter((c) => "children" in c && c.block === "enemyAct").indexOf(act);
  const was = fightOf(at.before), row = was === null ? [] : [...was.enemies, ...comersOf(was)];
  const e = row[Math.max(0, k)] ?? row.at(-1);
  return e === undefined ? null : { foe: foeOf(e.enemy), uid: e.uid, move: toldMove(was, e.uid) ?? "" };
}

/** A hit on her: how it came, then what it did to her. What her shell stops is a knock; what it does not is not. */
function hurt(e: Event<"hit">, within: Within, at: At): Ask[] {
  const act = inside(within, "enemyAct");
  const hits = act === null ? [e] : flat(act).filter((x): x is Event<"hit"> => x.e === "hit" && x.target.unit === "player");
  const k = Math.max(0, hits.indexOf(e));
  const through = e.amount - (e.taken ?? 0) - e.absorbed;
  const who = actor(within, null, at);
  const under = -held(1.5 * k, 0, 6);
  const by = who?.foe.hits[who.move] ?? who?.foe.hit;
  // A cuff beside something greater that it does (a door shut, an arm lifted) is not to be heard over it.
  const cuff = who !== null && hits.length === 1 && e.amount < 16 && who.foe.moves?.[who.move] !== undefined && who.foe.hits[who.move] === undefined ? 6 : 0;
  const how: Ask[] = act === null || who === null || by === undefined ? [] : [{ sound: typeof by === "string" ? by : by[k === hits.length - 1 ? 1 : 0], rate: who.foe.size * semitones(held(3 - e.amount / 7, -3, 3) + 0.6 * k), gain: under - cuff }];
  // Flakes of her blue come down after it; where it breaks all she wore, that says it.
  const gone = act !== null && flat(act).some((x) => x.e === "block" && x.unit.unit === "player" && x.delta < 0 && x.after <= 0);
  if (k === hits.length - 1 && e.absorbed >= TAP && !gone) how.push({ sound: "chips.paint", after: FALLEN_MS, rate: semitones(held(2 - e.absorbed / 6, -4, 2)), gain: e.absorbed >= MUCH ? 3 : 0 });
  if (through <= 0) return e.amount > 0 && e.absorbed > 0 ? [...how, { sound: "shell.held", rate: semitones(held(4 - e.amount / 4, -5, 3)), gain: under }] : how;
  const part = share(through, at);
  if (part >= 0.2) return [...how, { sound: "hurt.3", dip: 9, gain: under }];
  if (part >= 0.08) return [...how, { sound: "hurt.2", rate: semitones(1.5 - 12 * (part - 0.08)), dip: 6, gain: under }];
  return [...how, { sound: act === null ? "hurt.leak" : "hurt.1", rate: semitones(2 - 40 * part), dip: 3, gain: under }];
}

/** Whether foe `uid` is heard as it moves: they take turns at it. */
function speaks(uid: number, at: At): boolean {
  const fight = fightOf(at.before);
  if (fight === null) return false;
  return (fight.turn - 1 + fight.enemies.findIndex((e) => e.uid === uid)) % Math.max(2, fight.enemies.length) === 0;
}

// ---- what is hers ---------------------------------------------------------------------------------------------------

/** Her Shell: a click and a seat as it goes on, the lower the more there is; the crack of all that broke, the lower the more it was. */
function shell(e: Event<"block">, within: Within, at: At): Ask[] {
  const hers = e.unit.unit === "player";
  // What she walks in with is laid on her from the feet up.
  if (e.delta > 0 && hers && fightOf(at.before) === null && at.level !== "off") return [{ sound: "shell.climbs" }];
  if (e.delta > 0) return [{ sound: "shell.on", rate: hers ? semitones(held(4 - e.after / 5, -5, 4)) : 0.8, gain: hers ? 0 : -5, after: hers && at.level !== "off" && inside(within, "endTurn") !== null && (viewOf(fightOf(at.before))?.hung ?? 0) > 0 ? HANGS.down : 0 }];
  // Taken off whole and hung on its nail (stage/told.ts).
  if (hers && e.after === 0 && at.level !== "off" && (viewOf(fightOf(at.obs))?.hung ?? 0) > (viewOf(fightOf(at.before))?.hung ?? 0)) return [{ sound: "cast.stands", after: HANGS.up - 60, gain: -4 }];
  if (e.after > 0 || inside(within, "enemyTurn") === null) return [];
  if (hers) return [{ sound: "shell.breaks", rate: semitones(held(6 - 0.45 * -e.delta, -10, 5)), dip: 5 }];
  return [{ sound: "shell.breaks", rate: 1.2, gain: -6 }];
}

/**
 * The first of a fight is told whole, on the picture's own times (stage/told.ts): the seam goes, she is out, the empty
 * suit comes down behind her, and there is nothing else to hear. After that she is quicker about it.
 */
function moulted(n: number, at: At): Ask[] {
  const rate = semitones(held(4 - n / 6, -4, 4));
  const { first, again } = MOULT_MS;
  if ((viewOf(fightOf(at.before))?.moults ?? 0) > 0) return [{ sound: "moult.quick", rate, dip: 8, alone: 700 }, { sound: "moult.knock", after: again.home + LANDS_MS, rate, gain: n >= 10 ? -3 : -6 }];
  return [
    { sound: "moult.seam", dip: 14, alone: first.home + 700 },
    { sound: "moult.splits", after: first.splits, rate, dip: 10 },
    { sound: "moult.slide", after: first.splits + 10, rate: semitones(held(1 - n / 14, -1, 1)) },
    { sound: "moult.bits", after: first.splits + 240 },
    { sound: "moult.round", after: first.round },
    { sound: "moult.knock", after: first.home + LANDS_MS, rate, dip: 6 },
  ];
}

/** What Moult's own rules and the beasts' say has happened. */
function own(e: Event<"mech">, within: Within, at: At): Ask[] {
  if (e.by !== MOULT) return [];
  const uid = (e.about as { readonly foe?: number } | undefined)?.foe ?? null;
  const foe = uid === null ? null : foeOf(foeAt(uid, at)?.enemy ?? null);
  switch (e.ev) {
    case "moult": return moulted(e.n, at);
    // Once, however many smell it.
    case "smelt": return flat(within[0] ?? ({ children: [] } as never)).find((x) => x.e === "mech" && x.ev === "smelt") === e ? [{ sound: "smelt" }] : [];
    case "limb": return [{ sound: "limb.off", dip: 3 }];
    case "stood": return [{ sound: "cast.stands" }];
    case "toppled": return [{ sound: "cast.falls", rate: semitones(held(3 - e.n / 8, -5, 3)), dip: 7 }];
    case "ate": return [{ sound: "cast.eaten" }];
    case "castHit": return e.n > 0 ? [{ sound: "cast.held", rate: semitones(held(3 - e.n / 6, -4, 3)) }] : [];
    case "castBroken": return [{ sound: "cast.breaks", dip: 5 }];
    case "missed": return [{ sound: "misses" }];
    // The relic she starts with: a hurdle now, whatever its id says (2026-12-23). The iron wedge is Annis's (foes.ts).
    case "wedge": return [{ sound: "hurdle", after: 140 }];
    case "decoy": return [{ sound: "cast.held" }];
    case "barely": return [{ sound: "shell.held", rate: 1.2, gain: -4 }];
    case "pinch": return [{ sound: "limb.pinch" }];
    // The jaws go off in the middle of her turn, and are shut when they are on her.
    case "springs": return [{ sound: "jaw.shut", rate: foe?.size ?? 1, after: at.level === "off" ? 0 : lead(moveBlow({ foe: "trapjaw", move: "jaws", hits: 1, most: e.n, through: false })) }];
    case "disobeys": return [{ sound: "guards" }, ...(e.n === 0 ? [] : [{ sound: "guards.strike" as const, after: at.level === "off" ? 0 : lead(moveBlow({ foe: "kings_tongue", move: "guards", hits: 1, most: e.n, through: false })) }])];
    case "hair": return [{ sound: "splitter.fist", rate: foe?.size ?? 1, after: at.level === "off" ? 0 : lead(moveBlow({ foe: "thumb_splitter", move: "blow", hits: 1, most: e.n, through: false })) }];
    case "goesOff": return [{ sound: "gun.fires", rate: foe?.size ?? 1, after: at.level === "off" ? 0 : lead(moveBlow({ foe: "master_gunner", move: "fires", hits: 1, most: e.n, through: false })) }];
    case "undone": return [{ sound: "loy.undoes", dip: 6 }, { sound: "loy.sits", after: 1300, real: true }];
    default: {
      // Several that do the same thing at once are heard doing it once.
      const said = foe?.says?.[e.ev], alike = (within.at(-1)?.children ?? []).find((x) => "e" in x && x.e === "mech" && x.ev === e.ev);
      return said === undefined || (alike !== undefined && alike !== e) ? [] : [{ sound: said, rate: foe!.size }];
    }
  }
}

function status(e: Event<"status">): Ask[] {
  if (e.delta <= 0) return [];
  if (e.status === "grit") return [{ sound: "might", rate: semitones(e.unit.unit === "player" ? held(3 - e.after / 3, -5, 3) : -5), gain: e.unit.unit === "player" ? 0 : -5 }];
  const gain = e.unit.unit === "player" ? 0 : -3;
  if (e.status === "exposed") return [{ sound: "mark.cracked", gain }];
  if (e.status === "shaken") return [{ sound: "mark.numb", gain }];
  return e.status === "bleeding" ? [{ sound: "mark.leaking", gain }] : [];
}

// ---- cards, money, the road -----------------------------------------------------------------------------------------

/** Which of the cards that go the same way this one is. */
const dealt = (e: Event<"cardMoved">, within: Within): number => Math.max(0, (within.at(-1)?.children ?? []).filter((x) => "e" in x && x.e === "cardMoved" && x.from === e.from && x.to === e.to).indexOf(e));
function moved(e: Event<"cardMoved">, within: Within): Ask[] {
  const k = dealt(e, within);
  if (e.to === "exhausted") return [{ sound: "card.gone", gain: -Math.min(6, 2 * k), after: Math.min(240, 60 * k) }];
  if (e.to === "habits") return [{ sound: "power" }];
  if (e.to === "hand" && e.from !== "resolving") return k > 9 ? [] : [{ sound: "card.draw", rate: semitones(k % 5), gain: -Math.min(4, k / 2) }];
  if (e.from === "hand" && e.to === "discard") return k > 3 ? [] : [{ sound: "card.drop", rate: semitones(-k), gain: -k, after: 38 * k }];
  return [];
}

/** How long after it begins to fall it is seen to meet the ground (stage/beasts.ts `falls`). */
function landing(id: string | null): number {
  const f = id === null || (foeOf(id).oneMan === true && id !== "loy_open") ? HUSK : beastOf(id).falls;
  return f.ms * f.lands;
}
/** How long after that its fall begins to be heard, so that it is heard to land then. */
const comesDown = (id: string | null, falls: Fall, rate: number): number => Math.max(0, Math.round(landing(id) - FALLS[falls] / rate));
/** Whether what goes down here stands up again as something else in the same step (beats.tsx `becomes`). */
const rises = (uid: number, within: Within): boolean => {
  const all = within[0] === undefined ? [] : flat(within[0]), down = all.findIndex((x) => x.e === "defeated" && x.enemy === uid);
  return down >= 0 && all.slice(down).some((x) => x.e === "arrived" && x.enemy === uid);
};
/** The blow it falls to is the cue of its fall (beats.tsx `ends`), if nobody else is struck by the same card after it: both stand still on it, and then it goes. Else its own `defeated` is. */
function fellTo(uid: number, within: Within, at: At): Event<"hit"> | null {
  if (at.level === "off" || within[0] === undefined || rises(uid, within)) return null;
  const all = flat(within[0]), down = all.findIndex((x) => x.e === "defeated" && x.enemy === uid && x.how === "killed");
  const hit = down < 0 ? undefined : all.slice(0, down).findLast((x): x is Event<"hit"> => x.e === "hit" && x.target.unit === "enemy" && x.target.uid === uid);
  const play = inside(within, "play"), rest = play === null || hit === undefined ? [] : flat(play);
  return hit === undefined || rest.slice(rest.indexOf(hit) + 1).some((x) => x.e === "hit" && x.target.unit === "enemy") ? null : hit;
}
/** Whether it is the last of them that goes, and the fight is won with it; a boss's fight has an end of its own. */
const lastOf = (uid: number, within: Within, at: At): boolean =>
  fightOf(at.obs) === null && (at.obs?.run.hp ?? 0) > 0 && tierOf(at) !== "boss" && within[0] !== undefined && flat(within[0]).findLast((x): x is Event<"defeated"> => x.e === "defeated")?.enemy === uid;
/**
 * It falls `from` ms after the cue, is heard to land, and is scraped off the page: company.ts SCRAPES_MS, from a moment after it is
 * down. Of several at once, the first two. Over the last of them she draws herself up, once she is `home` (company.ts `falls`).
 */
function falls(uid: number, within: Within, at: At, from: number, home = 0): Ask[] {
  const id = foeAt(uid, at)?.enemy ?? null, foe = foeOf(id), dead = (within[0] === undefined ? [] : flat(within[0])).filter((x) => x.e === "defeated" && x.how === "killed").findIndex((x) => x.e === "defeated" && x.enemy === uid);
  const scraped: Ask[] = dead < 2 ? [{ sound: "scraped", after: from + Math.round(landing(id)) + 140 + 70 * dead, gain: -4 * dead }] : [];
  if (lastOf(uid, within, at)) scraped.push({ sound: "fight.won", after: Math.round(Math.max(home, from + landing(id) + 100)) });
  if (GREAT.has(foe.falls)) return [{ sound: foe.falls, after: from + comesDown(id, foe.falls, 1), dip: 12, alone: 4200 }, ...scraped];
  return [...scraped, { sound: foe.falls, rate: foe.size, after: from + comesDown(id, foe.falls, foe.size) }, ...(foe.oneMan === true ? [] : [{ sound: foe.voice, rate: foe.size * 0.86, gain: -9, after: from } as const])];
}

const isJunk = (id: string): boolean => (game.content.cards as Readonly<Record<string, CardDef | undefined>>)[id]?.type === "junk";
const roleOf = (id: string): string | undefined => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[id]?.role;
const tierOf = (at: At): string | null => {
  const roles = (fightOf(at.obs) ?? fightOf(at.before))?.enemies.map((x) => roleOf(x.enemy)) ?? [];
  return roles.includes("boss") ? "boss" : roles.includes("elite") ? "elite" : null;
};

/** From the page's turning, as a fight ends, to what the run is told it has won, ms (beats.tsx: the cut, and the shell's own hold on it). */
const TURNED_MS = 300;
/**
 * Pearls go one after another, each that is seen by itself (pages/goes.tsx), and what is over those in a handful after them.
 * What a won fight pays is heard as each comes to the purse, and what she pays the dealer as each drops in with him.
 */
function pearls(delta: number, won: boolean, paid: boolean): Ask[] {
  const n = pearlsSeen(delta), rest = Math.abs(delta) - n, first = won ? PEARL.after + PEARL.goes - TURNED_MS : paid ? PAYS_MS : 0;
  const out = Array.from({ length: n }, (_, k): Ask => ({ sound: delta > 0 ? "pearl.in" : "pearl.paid", after: first + PEARL.apart * k, rate: semitones((k * 5) % 7 / 3), gain: -0.6 * k }));
  // One or two more are hardly a handful.
  return rest > 0 ? [...out, { sound: "pearl.handful", after: first + PEARL.apart * n, gain: (delta > 0 ? 0 : -4) - (rest < 3 ? 5 : 0) }] : out;
}
/** What she takes off a page is seen to go where it is kept (pages/goes.tsx, beats.tsx `TAKES_MS`), and is heard there. */
const kept = (within: Within, at: At): boolean => at.level !== "off" && ["fence", "reward"].includes(within[0]?.block ?? "") && fightOf(at.before) === null;
/** The knife through a card (pages/cut.ts), and the leaf that falls. */
const DROPS: Ask = { sound: "card.drop", after: CUTS.cut + 40, gain: 5 }, cutOff = (after: number): Ask[] => [{ sound: "card.cut", after }, { ...DROPS, after: after + DROPS.after! }];
/**
 * An answer at an event is seen being paid (pages/trade.ts), and each thing of it is heard as it is there: `into` ms into its
 * sound. What falls and is gone is heard as it falls.
 */
type Traded = { readonly sound: SoundName; readonly into?: number; readonly rate?: number; readonly gain?: number };
const TRADED: Readonly<Record<Exclude<Told["glyph"], "gold">, { readonly pays: Traded; readonly gets: Traded }>> = {
  health: { pays: { sound: "hurt.2", gain: -3 }, gets: { sound: "heal", into: 120 } },
  most: { pays: { sound: "hurt.2", rate: 0.8, gain: -3 }, gets: { sound: "heal", into: 150, rate: 0.8 } },
  shell: { pays: { sound: "shell.over", into: 45, gain: 5 }, gets: { sound: "shell.on", into: 52 } },
  holds: { pays: { sound: "shell.over", into: 45, rate: 0.8, gain: 5 }, gets: { sound: "shell.on", into: 70, rate: 0.75 } },
  limb: { pays: { sound: "limb.off", into: 46, gain: -4 }, gets: { sound: "shell.on", into: 52, rate: 1.2 } },
  might: { pays: { sound: "might", rate: 0.75, gain: -3 }, gets: { sound: "might" } },
  cast: { pays: { sound: "cast.held" }, gets: { sound: "cast.stands", into: 80 } },
  cracked: { pays: { sound: "mark.cracked" }, gets: { sound: "mark.cracked" } },
  leaking: { pays: { sound: "mark.leaking", into: 122 }, gets: { sound: "mark.leaking", into: 122 } },
  upgrade: { pays: { sound: "card.better", into: 370 }, gets: { sound: "card.better", into: 370 } },
  remove: { pays: { sound: "card.gone", into: TRADES.pays - 40 }, gets: { sound: "card.gone", into: TRADES.gets - 40 } },
  card: { pays: { sound: "card.gone", into: TRADES.pays - 40 }, gets: { sound: "card.gain", into: 152 } },
  relic: { pays: { sound: "relic", into: 174, rate: 0.85 }, gets: { sound: "relic", into: 174 } },
  jar: { pays: { sound: "jar.opens" }, gets: { sound: "jar.kept" } },
};
/** What her answer just did, while its page is still held; null anywhere else. */
const tradeIn = (day: Block<GameEvent> | null, at: At): CameAt | null => (day?.label !== "mech" || at.level === "off" || died(at) ? null : ((at.obs as { readonly came?: CameAt | null } | null)?.came ?? null));
function traded({ id, label, pays, gets }: CameAt): Ask[] {
  const paid = sideMs({ pays }, "pays");
  const one = (x: Told, side: "pays" | "gets", there: number): Ask[] => {
    if (x.glyph === "gold") {
      const n = x.n ?? 0, sound = side === "pays" ? "pearl.paid" : "pearl.in";
      return n <= 0 ? [] : [{ sound, after: there }, ...(n > 7 ? [{ sound: "pearl.handful", after: there + 20, gain: side === "pays" ? -4 : 0 } as const] : n > 2 ? [{ sound, after: there + 55, rate: 1.15, gain: -1 } as const] : [])];
    }
    // There was nothing of the kind to take or give.
    if (["upgrade", "remove", "card", "relic", "jar"].includes(x.glyph) && x.card === undefined && x.cards === undefined && x.relic === undefined && x.jar === undefined) return [];
    // A card that is no good goes into her deck, whichever side it stands on.
    if (isCut(x, side === "pays")) return cutOff(side === "pays" ? 0 : paid);
    const { sound, into = 0, rate = 1, gain = 0 }: Traded = x.glyph === "card" && x.card !== undefined && isJunk(x.card.id) ? { sound: "card.bad", into: 148 } : TRADED[x.glyph][side];
    return [{ sound, after: Math.max(0, Math.round(there - into / rate)), rate, gain }];
  };
  // And what it does to whoever and whatever is painted there.
  const does = ANSWERED[id]?.answers[placeOf({ id, label })]?.heard ?? [];
  return [...pays.flatMap((x) => one(x, "pays", TRADES.pays)), ...gets.flatMap((x) => one(x, "gets", paid + TRADES.gets)), ...does];
}
/** At a rest: what a night does, up to the next day. */
const sleeps = (within: Within): boolean => within.some((b) => b.block === "day" && b.label === "offDuty");

/** What her foot comes down on, by the act. */
const footOf = (act: number | null | undefined): SoundName => (act === 2 ? "foot.stone" : act === 3 ? "foot.shell" : "foot.wood");
/** How the foes of this fight come on (stage/told.ts `comingOf`). */
const comingIn = (at: At): Coming => comingOf([{ boss: "boss", elite: "heavy" }[tierOf(at) ?? ""] ?? ""]);
/** A fight opens: she walks in, and they do (company.ts `walksOn`), each step heard as it is set down. Whoever has a sound of his own coming in has it at `arrived`. */
function walkOn(at: At): Ask[] {
  if (at.level === "off") return [];
  const tier = tierOf(at), coming = comingIn(at), foot = footOf(at.obs?.run.act), step = COMES.ms / COMES.steps;
  // All goes quiet as she walks in on a great one, and his music waits till his name is written.
  const hush = tier === "boss" ? { dip: 14 } : tier === "elite" ? { dip: 8 } : {}, waits = COMES_GREAT.named + NAMED.from + NAMED.ms - COMES.from - step;
  const her = Array.from({ length: COMES.steps }, (_, k): Ask => ({ sound: foot, after: Math.round(COMES.from + step * (k + 1)), rate: k % 2 === 0 ? 1 : 0.94, gain: -2 * (k % 2), ...hush, ...(tier === "boss" && k === 0 ? { alone: Math.round(waits) } : {}) }));
  const down = (n: number, late: number): number[] => Array.from({ length: n }, (_, k) => Math.round(late + coming.from + coming.ms * LANDS(k, n, coming.heavy)));
  const theirs = (fightOf(at.obs)?.enemies ?? []).filter((e) => foeOf(e.enemy).comes === undefined && !fromAbove(e.enemy) && beastOf(e.enemy).hangs === undefined).slice(0, 2).flatMap((e, i, all): Ask[] => {
    const late = setsOut(i, all.slice(0, i).filter((x) => x.enemy === e.enemy).length), soft = STUFF[foeOf(e.enemy).on].sets === "sets.soft", gain = -4 * i;
    if (roleOf(e.enemy) === "boss") return down(coming.steps ?? 2, late).map((t, k) => ({ sound: "boss.step", after: t - STEP_MS, rate: 1 - 0.06 * k, gain, dip: 14 }));
    if (soft) return [{ sound: "sets.soft", after: coming.from + late + 200, gain }];
    if (roleOf(e.enemy) === "elite") return down(coming.steps ?? 3, late).map((t, k) => ({ sound: foot, after: t, rate: 0.76 - 0.03 * (k % 2), gain }));
    return [{ sound: "patters", after: coming.from + late + 130, rate: foeOf(e.enemy).size, gain }];
  });
  return [...her, ...theirs, ...(tier === "boss" ? [{ sound: "boss.named", after: COMES_GREAT.named + NAMED.from, dip: 8 } as const] : [])];
}
/** How long into `boss.step` the foot is down, and when, after its band has begun to open, a great one's name is under the pen (stage/company.ts). */
const STEP_MS = 90, NAMED = { from: 160, ms: 420 } as const;

/** She has died by then in this step: nothing more is told of it (beats.tsx `gone`), and nothing more is heard. */
const died = (at: At): boolean => at.obs?.screen.view === "over" && at.obs.screen.result === "lost" && at.obs.run.hp <= 0;
const gone = (e: GameEvent, within: Within, at: At): boolean => {
  if (!died(at) || within[0] === undefined) return false;
  const all = flat(within[0]);
  return all.slice(0, all.indexOf(e)).some((x) => x.e === "hp" && x.unit.unit === "player" && x.after <= 0);
};
/** She goes to her knees and down her whole length, `FLOOR_MS` into the sound: laid on the picture's own floor (stage/told.ts HERS). */
const FLOOR_MS = 520;
const goesDown = (at: At): Ask => ({ sound: "run.lost", after: at.level === "off" ? 0 : HERS.holds + HERS.down - FLOOR_MS, dip: 14, alone: 4200 });

/** He sits on the floor with nothing on: nothing is played over what comes of it. */
const overHim = (at: At): boolean => (fightOf(at.before)?.enemies ?? []).some((x) => foeOf(x.enemy).bare === true);

function ofEvent(e: GameEvent, within: Within, at: At): Ask[] {
  switch (e.e) {
    case "hit": {
      if (e.target.unit !== "enemy") return hurt(e, within, at);
      const { uid } = e.target, foe = foeOf(foeAt(uid, at)?.enemy ?? null);
      const play = inside(within, "play"), card = play === null ? undefined : BY_NAME.get(play.label)?.id, her = card === undefined ? null : cardBlow(card);
      const down = foe.bare === true || fellTo(uid, within, at) !== e ? [] : falls(uid, within, at, CATCH_MS + (roleOf(foeAt(uid, at)?.enemy ?? "") === "boss" ? LAST.boss : LAST.else), her === null ? 0 : her.stop + her.stay + her.back * 0.7);
      return [...blow(e, uid, within, at), ...down];
    }
    case "hp":
      if (sleeps(within)) return [];
      if (e.cause === "heal") return e.delta > 0 ? [{ sound: "heal", gain: e.unit.unit === "player" ? 0 : -6 }] : [];
      return e.cause === "bleeding" ? [{ sound: "hurt.leak" }] : fightOf(at.before) === null && e.delta < 0 ? [{ sound: "hurt.2", gain: -3 }] : [];
    case "block": return shell(e, within, at);
    case "status": return status(e);
    case "cardMoved": return moved(e, within);
    case "shuffled": return [{ sound: "card.shuffle", gain: e.from === "deck" ? -5 : 0 }];
    case "cardGained": {
      if (!kept(within, at)) return [{ sound: isJunk(e.def) ? "card.bad" : "card.gain" }];
      // Taken after a fight: the pen writes it into her entry, and gold is laid in the initial of a rare one.
      const s = at.before?.screen, of = s?.view === "reward" && s.choice.choice === "card" ? s.choice.options.find((x) => x.card === e.def) : undefined;
      return of === undefined ? [{ sound: "card.up" }, { sound: "card.gain", after: TAKES_MS.goes - 150 }] : [{ sound: "pen", rate: 1.08 }, ...(of.rarity === "rare" ? [{ sound: "gilt", after: WRITES.pen } as const] : [])];
    }
    // One out of a fight's litter is heard as it comes to its place on the page after it (pages/goes.tsx `useJars`).
    case "favor": return e.how === "owed" && at.level !== "off" && fightOf(at.before) !== null && at.obs?.screen.view === "reward" ? [] : e.how === "owed" ? [{ sound: "jar.kept", after: kept(within, at) ? TAKES_MS.goes : 0 }] : e.how === "used" ? [{ sound: "jar.opens" }] : [];
    case "cardUpgraded": return [{ sound: "card.better" }];
    case "cardRemoved": return at.before?.screen.view === "fence" ? [{ sound: "pen.strikes" }, DROPS] : fightOf(at.before) === null ? [{ sound: "card.gone" }] : [];
    case "relic": return atOyster(at.before) ? [{ sound: "oyster.shuts" }] : [{ sound: "relic", after: kept(within, at) ? TAKES_MS.goes - 170 : 0 }];
    case "gold": return overHim(at) ? [] : pearls(e.delta, inside(within, "encounterEnd") !== null, e.delta < 0 && kept(within, at) && isPaidBySight());
    case "mech": return own(e, within, at);
    case "arrived": {
      const foe = foeOf(e.def);
      if (foe.oneMan === true || rises(e.enemy, within)) return [];
      const kin = within[0] === undefined ? [] : flat(within[0]).filter((x) => x.e === "arrived" && x.def === e.def);
      const k = kin.indexOf(e);
      return k > (foe.comes === undefined ? 1 : 2) ? [] : [{ sound: foe.comes ?? foe.voice, rate: foe.size * semitones(1.5 * k), gain: -1 - 3 * k, after: 130 * Math.max(0, k) + (at.level !== "off" && within.some((b) => b.block === "encounterStart") ? comingIn(at).from - COMES.from : 0) }];
    }
    case "defeated": {
      const id = foeAt(e.enemy, at)?.enemy ?? null, foe = foeOf(id);
      if (foe.bare === true) return [];
      // The shell he was in breaks, and stands there, leaning, till she has ended her turn: it comes down with him (`tumbles`).
      if (foe.oneMan === true && id !== "loy_open" && rises(e.enemy, within)) return [{ sound: "shell.breaks", rate: foe.size * 0.85 }];
      if (foe.oneMan !== true && rises(e.enemy, within)) return foe.rises === undefined ? [] : [{ sound: foe.rises, rate: foe.size, dip: 8 }];
      if (e.how === "fled") return [...(lastOf(e.enemy, within, at) ? [{ sound: "fight.won", after: 480 } as const] : []), ...(foe.goes === undefined ? [] : [{ sound: foe.goes, rate: foe.size, gain: -3, after: foe.goes in FALLS ? comesDown(id, foe.goes as Fall, foe.size) : 0 }])];
      return fellTo(e.enemy, within, at) === null ? falls(e.enemy, within, at, 0) : [];
    }
    // In the Ant-lion's pit she goes down with the sand as her turn begins (stage/told.ts `inPit`).
    case "turnStarted": return at.level !== "off" && (pitOf(fightOf(at.obs)?.enemies ?? []) ?? 0) > (pitOf(fightOf(at.before)?.enemies ?? []) ?? 0) ? [{ sound: "sand.slips" }] : [];
    case "encounterStarted": return [...(tierOf(at) === "boss" && at.level !== "off" ? [] : [{ sound: tierOf(at) === null ? "fight.begins" : "fight.hard", dip: 4 } as const]), ...walkOn(at)];
    // The last of it is a man on a floor, and then pictures; and if she died, that has been heard.
    case "runEnded": return (e.result === "won" ? overHim(at) : died(at)) ? [] : [e.result === "won" ? { sound: "run.won", after: 1200, dip: 12, alone: 4200 } : { sound: "run.lost", dip: 14, alone: 5200 }];
    default: return [];
  }
}

/** What lies under their turn, once for every three of them; nothing where nobody has anything to do, and nothing under him who sits there. */
function theirs(turn: Block<GameEvent>, at: At, gain: number): Ask[] {
  const act = (at.before ?? at.obs)?.run.act;
  return overHim(at) || !turn.children.some((c) => "children" in c && c.block === "enemyAct") ? [] : [{ sound: act === 2 ? "their.house" : act === 3 ? "their.king" : "their.wood", gain }];
}

/** An upgrade held on the page (pages/rewrite.tsx): the knife, the pen, the gold on the frame, and the card into the deck. */
const WROTE = UPGRADES.scrape + UPGRADES.write;
const REWRITTEN: readonly Ask[] = [{ sound: "knife" }, { sound: "pen", after: UPGRADES.scrape }, { sound: "gilt", after: WROTE }, { sound: "card.gain", after: WROTE + UPGRADES.gild + UPGRADES.stands + TAKES_MS.goes - 150 }];

/** The sounds of one cue; `seen` is what the stage shows for it. */
export function soundsFor(cue: Cue<GameEvent>, at: At, seen: readonly Beat[]): readonly Ask[] {
  if (cue.t === "event") {
    const e = cue.event, gold: readonly Ask[] = e.e === "hit" && seen.some((b) => b.beat === "hit" && b.by === "heavy") ? [{ sound: "flakes", after: 30 }] : [];
    if (gone(e, cue.within, at) || tradeIn(inside(cue.within, "day"), at) !== null) return [];
    // The rest of a card stops in the shell it has broken (beats.tsx): of that nothing is seen.
    if (e.e === "hit" && seen.length === 0) return [];
    const own = (move: string): boolean => seen.some((b) => b.beat === "own" && b.move === move);
    // The blow that ends her is the worst there is, however little she had left.
    const ends = own("dies"), told = ofEvent(e, cue.within, at);
    // Her shell is dry as her turn begins, or it was sprayed and the vinegar has had its wax.
    const dries: readonly Ask[] = own("hardens") ? [{ sound: "shell.dries", rate: semitones(held(3 - (fightOf(at.obs)?.block ?? 0) / 8, -3, 3)) }] : own("dulls") ? [{ sound: "sours", rate: 0.85, gain: 3 }] : [];
    if (e.e === "cardUpgraded" && seen.some((b) => b.beat === "hold")) return REWRITTEN;
    const asks: readonly Ask[] = [...dries, ...(ends ? [...told.filter((a) => !a.sound.startsWith("hurt.")), { sound: "hurt.3", dip: 9 } as const, goesDown(at)] : told), ...gold];
    // Cards that come back all at once, and are not dealt, are heard one after another all the same.
    return e.e === "cardMoved" && e.to === "hand" && !seen.some((b) => b.beat === "hold") ? asks.map((a) => ({ ...a, after: 70 * dealt(e, cue.within) })) : asks;
  }
  if (cue.t !== "block") return [];
  // From a boss's prize to the cards he leaves a leaf turns too.
  const [was, is] = [at.before?.screen, at.obs?.screen];
  if (cue.edge === "end" && cue.block.block === "reward" && was?.view === "reward" && is?.view === "reward" && was.choice.choice !== is.choice.choice) return [{ sound: "page" }];
  if (cue.edge !== "start") return [];
  const { block } = cue.block;
  if (block === "play") {
    // A play that waits on a choice goes on in a second block of its own; the card is laid once.
    if (!flat(cue.block).some((e) => e.e === "cardMoved" && e.to === "resolving")) return [];
    return [{ sound: "card.lay" }, ...drawsBack(cue.block, at)];
  }
  // She walks there on the map (pages/walker.tsx), on what the act is made of. The road to an oyster ends with its page, and there it is pulled open.
  if (block === "day") {
    if (sleeps(cue.within)) return [{ sound: "sleeps", dip: 10 }];
    const trade = tradeIn(cue.block, at);
    if (trade !== null) return traded(trade);
    if (cue.block.label !== "travel" || at.level === "off") return [];
    const foot = footOf((at.before ?? at.obs)?.run.act);
    return [
      ...Array.from({ length: WALK_STEPS }, (_, k): Ask => ({ sound: foot, after: Math.round((WALK_MS * (k + 1)) / WALK_STEPS), rate: k % 2 === 0 ? 1 : 0.94, gain: k % 2 === 0 ? 0 : -2 })),
      ...(atOyster(at.obs) ? [{ sound: "oyster.opens", after: WALK_MS + 180 } as const] : []),
    ];
  }
  if (block === "endTurn") return [{ sound: "turn.over" }];
  if (block === "enemyTurn") return theirs(cue.block, at, 0);
  if (block !== "enemyAct") return [];
  const who = actor(cue.within, cue.block, at);
  if (who === null) return [];
  const move = who.foe.moves?.[who.move], turn = inside(cue.within, "enemyTurn") ?? cue.within.at(-1), k = turn === undefined ? 0 : turn.children.filter((c) => "children" in c && c.block === "enemyAct").indexOf(cue.block);
  const low = k > 0 && k % 3 === 0 && turn !== undefined ? theirs(turn, at, -2) : [];
  if (move !== undefined) return [...low, { sound: move, rate: who.foe.size }];
  // He draws back for it, by what he is made of.
  const sets: readonly Ask[] = at.level === "off" || who.foe.bare === true || !flat(cue.block).some((x) => x.e === "hit" && x.target.unit === "player") ? [] : [{ sound: STUFF[who.foe.on].sets, rate: who.foe.size }];
  return speaks(who.uid, at) ? [...low, ...sets, { sound: who.foe.voice, rate: who.foe.size, gain: -8 }] : [...low, ...sets];
}

/** The stage's cue table with its sounds. */
export const heard = (table: CueTable<Shape>): CueTable<Shape> => ({
  ...table,
  beats: (cue, at) => {
    const seen = table.beats(cue, at);
    return [...seen, ...soundsFor(cue, at, seen).map((s): Beat => ({ beat: "sound", ...s }))];
  },
});
