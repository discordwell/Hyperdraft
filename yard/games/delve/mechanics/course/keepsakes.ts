// The course's keepsakes (A3 r1; part P-keepsakes): what each keepsake the course reads by its id does, at the point
// where the course reads it (`atPoint`), its numbers (`KEEP`) and its words (`keepsakeWords`, built from those numbers,
// so the words move when a number does: T10, until ask A3-relic-words lets a module render a keepsake's words).
// content/keepsakes/ writes each keepsake as a core RelicDef from these. The contract seat named the points
// (2026-12-12); P-keepsakes built them.
//
// A point is a place in the course where a number passes through the keepsakes the run holds. The part that owns the
// file the point is in calls `atPoint` there (`POINTS` says what each number is). What core
// can carry acts through core's own passives (content/keepsakes/core.ts: Rooster, Heavy Pack's draw, Sun-Stone's
// Rise, Every Colour of Stone among them), so no point repeats it.
//
// Which keepsakes are held is read from what the point has at hand: the fight (`es`, its run's relics), the run between
// fights (`run`, at the forge), or the list itself (`held`) where neither is, as in the Work, which reads the fight only
// through its port. A point read in a fight with `es` may act on the fight itself (a Cairn set at the fight's start, a
// tick, a ring); one read with `held` alone only changes its number, and rings through `port` when one is given.
//
// This file value-imports nothing that reads the pack's registry (ops/index.ts, data.ts, words.ts): of the course only
// tuning.ts, tiers.ts, standing.ts and the edges' family, whose top levels read nothing of this file, so a family may
// import it without a cycle through the registry.

import type { CardId, CardInstance, CardUid, EncSim, EnemyState, Game, RelicId, RunState, StatusKey } from "../../../../packages/core/src/index.ts";
import { applyStatus, createCard, deckCards, emitMech, gainPlace, loseHp, mechFoeBleeds, starterTier, toExhausted } from "../../../../packages/core/src/index.ts";
import type { KeepsakeKey } from "../../content/pool/skeleton.ts";
import type { Built, CourseCardData, CourseState, LaidCard, NoiseState, Size, WorkPort, WorkRules } from "../types.ts";
import { acts } from "../acts.ts";
import { setOn } from "./age.ts";
import { trodden } from "./foes/steps.ts";
import { fedCount, isCairn, isWall } from "./ops/counts.ts";
import { countedEdges, edgeAt } from "./ops/edges.ts";
import type { WorkCtx } from "./ops/family.ts";
import { temperTiers } from "./standing.ts";
import { COURSE, NOISE } from "../types.ts";
import { noiseOre } from "../noise/index.ts";
import { NOISE_TUNING } from "../noise/tuning.ts";
import { sizeAt } from "./tiers.ts";
import { courseTuning } from "./tuning.ts";
import { levels, sizes } from "./who.ts";

// ---- the numbers ----------------------------------------------------------------------------------------------------

/**
 * 2026-12-23: a keepsake is good by itself in most decks, and what it does with one certain card or kind comes on top.
 * Those that did nothing without their partner have a small use of their own, worth about what Rooster are.
 *
 * Every number a keepsake uses, by its key (content/pool/skeleton.ts `KEEPSAKE_POOL`): the course reads them at its
 * points, core reads the passives content/keepsakes/ builds from them, and each keepsake's words are built from them (and
 * from the noise's numbers for Bottomless Sack's and Night's Bargain's noise side, which the noise reads by id). The numbers are the synthesis's draft (its section 9),
 * erring high, so tuning comes down from strong.
 */
export const KEEP = {
  // Carried by core's passives (content/keepsakes/core.ts).
  crock: { mend: 4 },
  vest: { guard: 10 },
  wedgebag: { cracks: 4 },
  gloves: { rise: 2 },
  coldchisel: { undermined: 1 },
  glowglass: { blinded: 1 },
  saddle: { cards: 1 },
  tooth: { rise: 1 },
  coin: { gold: 10 },
  hobnails: { cards: 1 },
  colours: { undermined: 1, cracks: 2 },
  // Read by the course at its points.
  // 2026-12-22: as much as Ravenous adds to a hit, so with a Hard Hat the caves' dark adds nothing.
  hardhat: { less: 3, every: 1 },
  // 2026-12-22 (the cards round): the first card left in the hand stays; rime is Salt the Ice's to answer.
  saltpouch: { cards: 1 },
  // As asked, 2026-12-24: once a fight, for its first dig. Paid for each dig, it was worth more the longer a won fight went on.
  strap: { loose: 2 },
  oresack: { ore: 1, quiet: 2 },
  file: { less: 1 },
  // 2026-12-22: half of a wolf's or the Great Tor's snap of 6, as before; a hit that reaches past walls loses as much.
  apron: { less: 3 },
  pocketmirror: { turns: 1, less: 3 },
  plumb: { tiers: 1 },
  mossy: {},
  mallet: { rings: 1 },
  crook: {},
  everlit: { rings: 1 },
  splitting: { ticks: 1, rings: 1, cracks: 2 },
  echostone: { tiers: 1 },
  // A4 r2 (2026-12-18; LN449, LN456): the Picks fire a tier higher, where they were worked.
  stamp: { tiers: 1 },
  dovetail: { healthHalves: 3 },
  box: { tiers: 1 },
  masongloves: { rise: 1, hits: 1 },
  oldapron: { times: 2 },
  heavypack: { cards: 2, rubble: 1 },
  masonplumb: { from: 1, rings: 1, tiers: 1 },
  // Their noise side is the noise's (mechanics/noise/tuning.ts `sackLevels`, `bargainLevels`), read by id there.
  bottomless: { times: 2 },
  bargain: { tiers: 1 },
  sunstone: { rise: 1 },
  annex: { blocks: 2, rings: 1 },
  bellows: { fires: 1, rings: 1 },
  doublehook: { fires: 1, rings: 1 },
  heavyhammer: { tiers: 1, priceHalves: 3 },
  frostwedge: { halves: 1, rings: 1, cracks: 3 },
  longhandle: { times: 1 },
  mould: {},
  tortoise: {},
  bale: { guard: 5 },
  supper: { heals: 2 },
  // Held out of the pack until the run or Keld's bench reads them (content/keepsakes/index.ts `WAITING`).
  stick: { bread: 1 },
  luckystone: { rares: 1 },
  ledger: { free: 1 },
  ration: { halves: 3 },
  scale: { quarters: 3 },
  tongs: { cards: 2 },
  goodstone: { tiers: 1 },
} as const satisfies Partial<Record<KeepsakeKey, Readonly<Record<string, number>>>>;

/** A keepsake the course or core reads, by its key: every one of the pool but the noise's (P-noise writes theirs). */
export type CourseKeepsake = keyof typeof KEEP;

/** A keepsake's id in the pack: `delve_<key>`, as the skeleton keys it. */
export const keepsakeId = (key: KeepsakeKey): string => `delve_${key}`;

/**
 * The keepsakes below a boss's whose words hold a price of their own (a noise, a dig lost). They are offered only where
 * they are read before they are taken: after a hard fight and at the trader's. An event or a dug hole gives its keepsake
 * unseen, so it never gives one of these. The owner, 2026-12-22, of every game (BRIEF 5.104): "it would be nice to be able to
 * avoid taking them if we desire".
 */
export const PRICED: readonly CourseKeepsake[] = ["strap", "mallet", "everlit", "splitting", "echostone", "stamp"];

// ---- the points -----------------------------------------------------------------------------------------------------

/** A point where the course reads the keepsakes held. */
export type KeepsakePoint =
  | "fightStart"
  | "workStart"
  | "fires"
  | "workEnd"
  | "turnStart"
  | "firstHand"
  | "draw"
  | "dig"
  | "digs"
  | "seam"
  | "close"
  | "forge"
  | "past"
  | "bench"
  | "snap"
  | "stay"
  | "foeSize"
  | "hit"
  | "reveal"
  | "status"
  | "face"
  | "foldFrom"
  | "count"
  | "temper"
  | "carries"
  | "raise"
  | "guardStays"
  | "empty"
  | "late";

/** What each point's number is, and what `atPoint` gives back for it. */
export const POINTS: Readonly<Record<KeepsakePoint, string>> = {
  fightStart:
    "as a fight opens, with the course laid out (es and c): n is the course's length, given back longer (Stone Annex). With es it also sets what stands with no card (a Cairn on block 1 for Cairn-Builder's Mallet, a Drystone Wall on the first free block for Ready-Made Wall, a Lampstone beside the course for Ever-Lit Stone: S24, each a card made for the fight) and lights the fight (Sun-Stone)",
  workStart: "as a Work starts, for block `block` (-1 beside the course), `data` the card firing there: n is the tiers it gains this Work, given back with the keepsakes' (Stepping Stone on block 1; Mason's Ladder beside a wall, `byWall`; Echo Stone a tier for each mark, from `es` or `port`; Tinker's Box a tier for each different status on the front foe; Night's Bargain; Heavy Hammer on an edge; Stamp on a Pick)",
  fires: "as a Work starts, for block `block`: n is the times it fires (one, and its extra fires), given back with more (Double Hook: block 1 once more)",
  workEnd: "a Work is done, read in the course's turn end with es, c and `row` the cards laid: n is 0, given back as the rings the keepsakes made, each heard (Ever-Lit Stone, Double Hook and Frost Wedge every Work; the Mallet's Cairn while it stands; Stone Annex when the Work built a new thing; Splitting Wedges when a Cracks card was laid; Mason's Ladder once more for each Fold standing)",
  turnStart: "as Wren's turn starts, with es: n is 0, given back as the health the foes lost (Splitting Wedges: every foe with Cracks loses its Cracks in health now, which atPoint does; Frost Wedge: every foe with Cracks gains half its Cracks again first)",
  firstHand: "a fight's first turn: n is the cards drawn, given back unchanged (Rooster draws its card through core's encounterStart, content/keepsakes/core.ts)",
  draw: "each turn: n is the cards drawn, given back unchanged (Heavy Pack's two cards are core's drawPerTurn, which the course's draw already adds)",
  dig: "a card's dig, from any block, its ore in the fight's count already: n is the ore it dug, given back as the ore shaken loose beside it (Pick Strap: by the fight's first dig), which the dig adds as ore beyond the seam's own",
  digs: "a card's digs on the face, `card` the card: n is its digs (a Pick's 1), given back as its digs (Stamp: a Pick's 0)",
  seam: "a fight's seam as it opens: n is its ore, given back as what it holds (Bottomless Sack: twice)",
  close: "a fight won, read in the course's close with es: n is the ore paid, given back with more (Ore Sack: 1, and 2 when nothing arrived). With es it also adds Heavy Pack's Rubble to the deck",
  forge: "a raise at the forge of `card` (with es, or `run` and `game`): n is its price in ore, given back as what it costs (Heavy Hammer half again, then File 1 less for an edge, never under 1)",
  past: "a raise at the forge past the metal of the ore paid (with es, or `run`): n is 0 (refused), given back as the times the price it costs (Old Apron: 2), 0 still refused",
  bench: "Keld's bench: n is the cards it makes a visit, given back unchanged (the bench is core's prize stop: Tongs and Good Stone wait on it, content/keepsakes/index.ts WAITING)",
  snap: "a snap: n is what it deals, given back as what it deals (Leather Apron: less)",
  stay: "a Work is done and the fight goes on: n is 0, given back as how many of the first cards left in the hand stay there for next turn (Deep Pocket: 1)",
  foeSize: "a foe's hit as it lands now, of its move or beside it: n is its number before Rise and the rest, less from any foe and least of all from one in the dark (Hard Hat), on the first turn (Pocket Mirror) and for an attack that reaches past walls (Leather Apron)",
  hit: "a card's hit on a foe, with es and c: n is what it deals before the foe's statuses, given back with more (Stonemason's Gloves: 1, and 1 for each Cairn standing)",
  reveal: "a foe whose move is hidden, with es: n is 0, given back 1 when it shows (Pocket Mirror: on each fight's first turn)",
  status: "a status put on a foe: n is 0, given back unchanged (Every Colour of Stone is core's statusApplied trigger, content/keepsakes/core.ts)",
  face: "the thing on the last block, `data` its course data: n is 1 when it covers the face, given back 0 when the face stays open (Mossy Cairn: a Cairn)",
  foldFrom: "Ring Wall's count, `data` its course data: n is the wall it pays from (its op's `from`, 2), given back as the wall it pays from (Mason's Ladder: the first)",
  count: "a count read: n is the count, given back unchanged (Cairn Mortar is in the walls' data, `keptData`; Mason's Ladder reads `foldFrom`, Stonemason's Gloves `hit`)",
  temper: "an edge a Temper lifts this Work: n is the times it fires, given back with more (Two-Headed Hammer: once more, and each fire more rings through `port`)",
  carries: "a hit of hers that fells its foe, in the Work or outside it: n is how many times as hard what is left of it hits the next one by the card's own words (a Crowbar's 2, else 0), given back as it does (Long Handle: 1 at least)",
  raise: "a raise of a card, wherever it comes from: n is 0, given back 1 when its copies at its level go up with it (Clay Mould; `raisedWith`)",
  guardStays: "her next turn starts: n is the Guard she has left, given back as what stays by a keepsake (Tortoise: all of it, else none)",
  empty: "the Work passes a block with nothing on it: n is 0, given back as the Guard it gives (Straw Bale)",
  late: "a fight is won in the Work with laid cards that have not had their turn: n is 0, given back as what each heals (Early Supper)",
};

/**
 * The Work's rules with the keepsakes the run holds, where the rules are made from the fight (course/index.ts turnEnd,
 * forecast.ts): the Work reads the fight only through its port and its rules, so a keepsake it reads comes with them.
 * A thing's course data comes through the keepsakes too (point `foldFrom`: under Mason's Ladder a standing Fold counts
 * from the first wall). The contract's `WorkRules` names no `held` yet: the integrator joins it (types.ts), and until
 * then the field rides on the rules unnamed and `heldInWork` reads it.
 */
export function withHeld(r: WorkRules, held: readonly string[]): WorkRules & { readonly held: readonly string[] } {
  return { ...r, held, data: (card) => keptData(held, r.data(card), card) };
}

/**
 * A card's course data as the keepsakes held change it, `card` its id: a Fold's count from the wall `foldFrom` gives
 * (Mason's Ladder); a card that digs digs as `digs` leaves it (Stamp's Picks: no dig); a wall that is no Cairn by
 * its own words counts as one too (Cairn Mortar, 2026-12-22), for every reader of the Cairns (ops/counts.ts
 * `feedWeight`), and every wall is built with half again its health (2026-12-23).
 */
export function keptData(held: readonly string[], d: CourseCardData, card?: string): CourseCardData {
  let out = d;
  if (out.ops.some((op) => op.op === "foldMend")) out = { ...out, ops: out.ops.map((op) => (op.op === "foldMend" ? { ...op, from: atPoint("foldFrom", { held, c: null, n: op.from }) } : op)) };
  if (out.wall !== undefined && held.includes(keepsakeId("dovetail"))) {
    const more = KEEP.dovetail.healthHalves / 2;
    const bigger = (z: Size): Size => ({ ...z, m: z.m * more, plus: Math.round(z.plus * more) });
    const { health, healthPer } = out.wall;
    out = { ...out, wall: { ...out.wall, health: bigger(health), ...(healthPer === undefined ? {} : { healthPer: { ...healthPer, per: bigger(healthPer.per) } }) }, ...(isWall(out) && out.feeds !== "cairn" ? { alsoCairn: true as const } : {}) };
  }
  // A3 r2 fixer (the referee's F8; L52): under Mossy Cairn a Cairn that stands digs as a Pick does, so one on the last
  // block, which leaves the face open, digs it at every Work. Before it the face was left open where no card could be
  // laid, and the keepsake's words promised nothing a player could use. A wall that Cairn Mortar has count as one is one
  // here too (2026-12-26, BRIEF 5.180).
  if (isCairn(out) && out.digs === undefined && held.includes(keepsakeId("mossy"))) out = { ...out, digs: 1 };
  if (card !== undefined && out.digs !== undefined) {
    const digs = atPoint("digs", { held, c: null, n: out.digs, card, data: out });
    if (digs !== out.digs) {
      const { digs: _gone, ...rest } = out;
      out = digs > 0 ? { ...rest, digs } : rest;
    }
  }
  return out;
}

/** The Work's row as the keepsakes held change each card's data (`keptData`), where the row is laid from the fight. */
export function keptRow(held: readonly string[], row: readonly LaidCard[]): LaidCard[] {
  return row.map((l) => ({ ...l, data: keptData(held, l.data, l.card) }));
}

/** The keepsakes the Work's rules carry (`withHeld`); none on rules made with none. */
export function heldInWork(r: object): readonly string[] {
  const held = (r as { readonly held?: unknown }).held;
  return Array.isArray(held) ? (held as readonly string[]) : [];
}

/** The tiers the keepsakes held give card `s` this Work, in block `block` (point `workStart`; below 0, on no block, where a card is the edge its own words make it). */
export const startTiers = (x: WorkCtx, s: { readonly card: string; readonly data: CourseCardData }, block: number): number =>
  atPoint("workStart", { held: heldInWork(x.r), c: x.c, card: s.card, data: s.data, edge: edgeAt(x, s, block), block, byWall: byWall(x, block), port: x.port, n: 0 });

/** Whether the card in block `block` stands beside a wall this Work: one that stands, or one laid with it. */
function byWall(x: WorkCtx, block: number): boolean {
  if (block < 0) return false;
  const wall = (s: WorkCtx["slots"][number] | undefined): boolean => s !== null && s !== undefined && isWall(s.data) && s.built?.flat !== true;
  return wall(x.slots.find((s, b) => s !== null && b + s.width === block)) || wall(x.slots[block + (x.slots[block]?.width ?? 1)]);
}

/**
 * The points `workStart`, `fires` and `temper` for every block of a Work, as it starts: each block's tiers and extra
 * fires from the keepsakes held, into the Work's own scratch (`gain`, `extra`), which the Work adds to each fire as it
 * adds a Chisel's tier or a Once More's fire. An edge laid to the right of a Temper that lifts it this Work passes
 * `temper` (Two-Headed Hammer), the Temper's lift read as the Work reads it (standing.ts `temperTiers`, edges.ts
 * `countedEdges`); under it the first edge laid fires once more with no Temper too, and rings nothing (2026-12-23). work.ts calls it once, after it lays the row out (CALLERS).
 */
export function atWorkStart(x: WorkCtx): void {
  const held = heldInWork(x.r);
  if (held.length === 0) return;
  x.slots.forEach((s, block) => {
    if (s === null || s === undefined) return;
    x.w.gain[block]! += startTiers(x, s, block);
    x.w.extra[block]! += atPoint("fires", { held, c: x.c, card: s.card, data: s.data, edge: edgeAt(x, s, block), block, port: x.port, n: 1 }) - 1;
  });
  if (!held.includes(keepsakeId("bellows"))) return;
  const isTemper = (d: CourseCardData): boolean => d.ops.some((op) => op.op === "edgeTier");
  const tempers = [
    ...x.c.built.filter((b) => b.at < 0 && isTemper(x.r.data(b.card))).map((b) => ({ end: -1, beside: true, set: false, stood: b.stood ?? 0, own: b.tier })),
    ...x.slots.flatMap((s, b) => (s === null || s === undefined || !isTemper(s.data) ? [] : [{ end: b + s.width - 1, beside: false, set: s.laid, stood: x.c.built.find((y) => y.uid === s.uid)?.stood ?? 0, own: s.tier }])),
  ];
  const first = Math.min(...x.row.filter((l) => x.edges[l.at] !== 0).map((l) => l.at));
  for (const l of x.row) {
    if (x.edges[l.at] === 0) continue;
    const lifted = tempers.some((tp) => (tp.beside || l.at > tp.end) && temperTiers(x.r.t, countedEdges(x, tp.end), tp.set, tp.stood, tp.own) > 0);
    if (lifted) x.w.extra[l.at]! += atPoint("temper", { held, c: x.c, n: 1, card: l.card, data: l.data, block: l.at, port: x.port }) - 1;
    else if (l.at === first) x.w.extra[l.at]! += KEEP.bellows.fires;
  }
}

/**
 * The face's block in a Work, as the keepsakes held leave it (point `face`): the last block while the seam holds ore and
 * nothing covers it, and under Mossy Cairn while a Cairn stands on it. work.ts's `face` reads it in place of `faceOf`.
 */
export function openFace(c: CourseState, r: WorkRules): number | null {
  const last = c.len - 1;
  if (c.seam.ore <= 0 || last < 0 || trodden(c, last)) return null;
  const on = c.built.find((b) => b.at >= 0 && b.at <= last && last < b.at + b.width);
  if (on === undefined) return last;
  return atPoint("face", { held: heldInWork(r), c, n: 1, card: on.card, data: r.data(on.card) }) === 0 ? last : null;
}

/** What a point reads (each point's line in `POINTS` says which fields it needs). */
type KeepsakeCtx = {
  /** The fight, where the point is read in one: the keepsakes held are its run's. */
  readonly es?: EncSim;
  /** The run, where the point is read between fights (the forge). */
  readonly run?: RunState;
  /** The game, with `run`. */
  readonly game?: Game;
  /** The keepsakes held, where neither `es` nor `run` is at hand (the Work: its rules'). */
  readonly held?: readonly string[];
  /** The course; null outside a fight. */
  readonly c: CourseState | null;
  readonly n: number;
  /** The card the point is about, by its id. */
  readonly card?: string;
  /** That card's course data. */
  readonly data?: CourseCardData;
  /** Whether that card is an edge this Work (ops/edges.ts `edgesOn`), where the point is read in one. */
  readonly edge?: boolean;
  /** The block the point is about, from 0; -1 beside the course. */
  readonly block?: number;
  /** Whether a wall stands beside that block, where the point is read in a Work. */
  readonly byWall?: boolean;
  /** The cards laid this Work (`workEnd`). */
  readonly row?: readonly LaidCard[];
  /** Whether the foe the point is about stands in the dark, and whether its attack reaches past walls (`foeSize`). */
  readonly unlit?: boolean;
  readonly past?: boolean;
  /** What the Work reads of the fight, where the point is read in a Work with no `es`: the marks, the front foe, rings. */
  readonly port?: Pick<WorkPort, "marks" | "statuses" | "foes" | "foesAsk" | "emit">;
};

/** What the keepsakes held add to each of her hits (`hit`: Stonemason's Gloves), as the course stands, or in every fight where there is no course: what a card's face says of its hits (2026-12-23). */
export const hitsMore = (held: readonly string[], course?: { readonly game: Game; readonly c: CourseState }): number => atPoint("hit", { held, n: 0, c: course?.c ?? null, ...(course === undefined ? {} : { game: course.game }) });

/** The cards a raise of `uid` takes a level up: itself, and with it, under a Clay Mould, every copy of it at its level. */
export function raisedWith(run: RunState, uid: CardUid): readonly CardUid[] {
  const { card, tier } = run.deck[uid]!;
  if (atPoint("raise", { run, c: null, n: 0 }) === 0) return [uid];
  return [uid, ...deckCards(run).flatMap((x) => (x.uid !== uid && x.card === card && x.tier === tier ? [x.uid] : []))];
}

/** The keepsakes a point's context holds. */
export function heldOf(x: KeepsakeCtx): readonly string[] {
  return x.held ?? x.es?.run.relics ?? x.run?.relics ?? [];
}

/** The number at a point, as the keepsakes the run holds change it; with `es`, what the point does to the fight besides. */
export function atPoint(point: KeepsakePoint, x: KeepsakeCtx): number {
  const held = heldOf(x);
  const has = (key: CourseKeepsake): boolean => held.includes(keepsakeId(key));
  const game = x.es?.game ?? x.game;
  switch (point) {
    case "fightStart":
      if (x.es !== undefined && x.c !== null) standAtStart(x.es, x.c, has);
      return x.n + (has("annex") ? KEEP.annex.blocks : 0);
    case "workStart": {
      let n = x.n;
      if (has("plumb") && x.block === 0) n += KEEP.plumb.tiers;
      if (has("echostone")) n += KEEP.echostone.tiers * marksOf(x);
      if (has("box")) n += KEEP.box.tiers * frontStatuses(x);
      if (has("bargain")) n += KEEP.bargain.tiers;
      if (has("heavyhammer") && x.edge === true) n += KEEP.heavyhammer.tiers;
      if (has("stamp") && isPick(x.card)) n += KEEP.stamp.tiers;
      if (has("masonplumb") && x.byWall === true) n += KEEP.masonplumb.tiers;
      return n;
    }
    case "fires":
      return x.n + (has("doublehook") && x.block === 0 ? KEEP.doublehook.fires : 0);
    case "workEnd":
      return x.n + (x.es !== undefined && x.c !== null ? ringAfterWork(x.es, x.c, x.row ?? [], has) : 0);
    case "turnStart":
      if (x.es !== undefined && has("frostwedge")) frostCracks(x.es);
      return x.n + (x.es !== undefined && has("splitting") ? splitCracks(x.es) : 0);
    case "dig":
      return has("strap") && x.n > 0 && x.c?.dug === x.n ? KEEP.strap.loose : 0;
    case "digs":
      return has("stamp") && isPick(x.card) ? 0 : x.n;
    case "seam":
      return has("bottomless") ? x.n * KEEP.bottomless.times : x.n;
    case "close":
      if (x.es !== undefined && has("heavypack")) addRubble(x.es);
      // The integrator (2026-12-12; P-noise's join): Rope and Bell's ore for each arrival felled, which the noise counts
      // (`noiseOre`) and the course pays, since the noise writes none of the course's run state.
      return x.n + (has("oresack") && x.es !== undefined ? (nothingArrived(x.es) ? KEEP.oresack.quiet : KEEP.oresack.ore) : 0) + (x.es === undefined ? 0 : noiseOre(x.es));
    case "forge": {
      let price = x.n;
      if (has("heavyhammer")) price = Math.ceil((price * KEEP.heavyhammer.priceHalves) / 2);
      if (has("file") && game !== undefined && x.card !== undefined && kindOf(game, x.card) === "edge") price -= KEEP.file.less;
      return Math.max(1, price);
    }
    case "past":
      return has("oldapron") ? Math.max(x.n, KEEP.oldapron.times) : x.n;
    case "snap":
      return has("apron") ? Math.max(0, x.n - KEEP.apron.less) : x.n;
    case "stay":
      return has("saltpouch") ? x.n + KEEP.saltpouch.cards : x.n;
    // Its Rise comes after, so this may be below nothing (foes/household.ts); the hit itself never is (core `computeHit`).
    case "foeSize":
      return (
        x.n -
        (has("hardhat") ? (x.unlit === true ? KEEP.hardhat.less : KEEP.hardhat.every) : 0) -
        (has("apron") && x.past === true ? KEEP.apron.less : 0) -
        (has("pocketmirror") && x.es !== undefined && x.es.enc.turn <= KEEP.pocketmirror.turns ? KEEP.pocketmirror.less : 0)
      );
    case "hit":
      return x.n + (has("masongloves") ? KEEP.masongloves.hits + (x.c !== null && game !== undefined ? KEEP.masongloves.rise * cairnsStanding(game, x.c, held) : 0) : 0);
    case "reveal":
      return has("pocketmirror") && x.es !== undefined && x.es.enc.turn <= KEEP.pocketmirror.turns ? 1 : x.n;
    case "face":
      return has("mossy") && x.data !== undefined && isCairn(x.data) ? 0 : x.n;
    case "foldFrom":
      return has("masonplumb") ? Math.min(x.n, KEEP.masonplumb.from) : x.n;
    case "temper": {
      if (!has("bellows")) return x.n;
      for (let i = 0; i < KEEP.bellows.rings; i++) x.port?.emit("rang", 1, x.block === undefined || x.block < 0 ? {} : { block: x.block });
      return x.n + KEEP.bellows.fires;
    }
    case "carries":
      return has("longhandle") ? Math.max(x.n, KEEP.longhandle.times) : x.n;
    case "raise":
      return has("mould") ? 1 : x.n;
    case "guardStays":
      return has("tortoise") ? x.n : 0;
    case "empty":
      return has("bale") ? x.n + KEEP.bale.guard : x.n;
    case "late":
      return has("supper") ? x.n + KEEP.supper.heals : x.n;
    case "firstHand":
    case "draw":
    case "bench":
    case "status":
    case "count":
      return x.n;
  }
}

// ---- what the points read -------------------------------------------------------------------------------------------

/** The starter's Pick, which Stamp lifts a tier and stops digging. */
const PICK = "delve_pick";
const isPick = (card: string | undefined): boolean => card === PICK;

/**
 * The tiers the keepsakes held fire a card at above its own wherever it is laid: point `workStart` asked about no block,
 * so a face in the hand, an offer's and the forge's say the tier and the numbers the Work fires at. `now`: the fight and
 * its course, for the keepsakes that read them (Echo Stone, Tinker's Box); with none, only what holds in every fight.
 * What one block alone adds (Stepping Stone, on block 1) is the preview's, on that block.
 *
 * Regression (a fresh player, 2026-12-22): this knew Stamp alone (L52, LN449), so under Night's Bargain a card in
 * the hand said its old tier and numbers, and the same card laid said the next tier's.
 */
export const faceTiers = (held: readonly string[], card: string, data: CourseCardData, now?: { readonly es: EncSim; readonly c: CourseState }): number =>
  atPoint("workStart", { held, c: null, ...now, card, data, edge: data.kind === "edge", block: -1, n: 0 });

/** What point `workStart` reads of the fight through the Work's port, for a dry run of the Work (work.ts `tierAt`). */
export function startReads(es: EncSim, c: CourseState): Pick<WorkPort, "marks" | "foes" | "statuses"> {
  const front = frontFoe(es, c);
  const n = { marks: marksOf({ es, c, n: 0 }), statuses: frontStatuses({ es, c, n: 0 }) };
  return { marks: () => n.marks, foes: () => (front === undefined ? [] : [front.uid]), statuses: () => n.statuses };
}

/** The cards the keepsakes make for a fight (S24): a Cairn, a Drystone Wall, a Lampstone; and Heavy Pack's Rubble. */
export const MADE = { cairn: "delve_cairn", wall: "delve_wall", lamp: "delve_lamp", rubble: "delve_rubble" } as const;

/** A card's course data as the pack holds it, read where the course's parser is not at hand (data.ts validates it). */
function courseOf(game: Game, card: string): Partial<CourseCardData> | null {
  const def = game.content.cards[card as CardId];
  return def === undefined || def.type === "junk" ? null : ((def.mech?.["course"] ?? null) as Partial<CourseCardData> | null);
}

const kindOf = (game: Game, card: string): string | undefined => courseOf(game, card)?.kind;

/** The Cairns standing on the course, as every card counts them (ops/counts.ts `fedCount`), under the keepsakes held. */
const cairnsStanding = (game: Game, c: CourseState, held: readonly string[]): number =>
  fedCount(c, (card) => keptData(held, { kind: "stands", ops: [], ...courseOf(game, card) }, card), "cairn");

/** The times the dark has heard Wren this fight: through the Work's port, or the noise's state. */
function marksOf(x: KeepsakeCtx): number {
  if (x.port !== undefined) return x.port.marks();
  const s = x.es?.enc.mech?.[NOISE] as NoiseState | undefined;
  return s?.marks ?? 0;
}

/** The front foe of the fight: the first that does not hang. */
const frontFoe = (es: EncSim, c: CourseState | null) => es.enc.enemies.find((e) => c?.foes?.[e.uid]?.hangs !== true);

/** The different statuses on the front foe: through the Work's port, or the fight. */
function frontStatuses(x: KeepsakeCtx): number {
  if (x.port !== undefined) {
    const front = (x.port.foesAsk?.line("front", -1, -1) ?? x.port.foes())[0];
    return front === undefined ? 0 : x.port.statuses(front);
  }
  const front = x.es === undefined ? undefined : frontFoe(x.es, x.c);
  return front === undefined ? 0 : Object.values(front.statuses as Readonly<Record<string, number>>).filter((s) => s > 0).length;
}

/** Whether no arrival came this fight (the noise's record): Ore Sack's condition. */
function nothingArrived(es: EncSim): boolean {
  const s = es.enc.mech?.[NOISE] as NoiseState | undefined;
  return (s?.arrived ?? 0) === 0;
}

/** A keepsake's name as the pack holds it, for the narration. */
const nameOf = (es: EncSim, key: CourseKeepsake): string => es.game.content.relics[keepsakeId(key) as never]?.name ?? key;

/** The first block of the course nothing stands on, or null. */
function firstFree(c: CourseState): number | null {
  for (let x = 0; x < c.len; x++) if (!c.built.some((b) => b.at >= 0 && b.at <= x && x < b.at + b.width)) return x;
  return null;
}

/**
 * S24: a thing stands with no card at a fight's start: a card made for the fight (core `createCard`, lifetime
 * "encounter", so it leaves the deck as the fight ends), waiting in the exhausted pile while it stands as every built
 * thing's card does, on block `at` or beside the course (-1). A wall stands with its health, as one built in a Work.
 */
function stand(es: EncSim, c: CourseState, key: CourseKeepsake, card: string, at: number): void {
  const uid = standMade(es, c, card, at);
  const what = es.game.content.cards[card as CardId]?.name ?? card;
  emitMech(es, COURSE, "built", 1, () => `${nameOf(es, key)}: a ${what} stands ${at < 0 ? "beside the blocks" : `on block ${at + 1}`}.`, at < 0 ? { card: uid } : { card: uid, block: at });
}

/**
 * Makes the card for `stand` and stands it, with no line of its own: a light out of the Lamp-thief's sack too (course/foes/thief.ts).
 * `whose.foes`: what stands there is a foe's and no card of hers (a piece of the King's house, course/foes/kinghouse.ts).
 */
export function standMade(es: EncSim, c: CourseState, card: string, at: number, whose: Pick<CardInstance, "foes"> = {}): CardUid {
  const tier = starterTier(es.game);
  const uid = createCard(es.run, card as CardId, tier, "encounter", gainPlace(es.state));
  es.run.deck[uid] = { ...es.run.deck[uid]!, ...whose };
  es.log.emit({ e: "cardGained", card: uid, def: card as CardId, tier, lifetime: "encounter", ...whose });
  toExhausted(es, uid);
  const own = courseOf(es.game, card);
  const wall = own === null ? undefined : keptData(es.run.relics, { kind: "stands", ops: [], ...own }, card).wall;
  const health = wall === undefined ? 0 : sizeAt(courseTuning(es.game), wall.health, tier);
  const thing: Built = { uid, card, tier, at, width: at < 0 ? 0 : 1, health, flat: false, n: 0 };
  const i = c.built.findIndex((b) => b.at > at);
  c.built.splice(i === -1 ? c.built.length : i, 0, thing);
  setOn(c, uid);
  return uid;
}

/** The things the keepsakes set at a fight's start, and the lit fight (Sun-Stone). */
function standAtStart(es: EncSim, c: CourseState, has: (key: CourseKeepsake) => boolean): void {
  if (has("sunstone")) (c as { litAlways: boolean }).litAlways = true;
  const stands = (key: "mallet" | "crook" | "everlit", card: string, at: number | null): void => {
    if (at === null) return;
    acts(es, keepsakeId(key), "encounterStart");
    stand(es, c, key, card, at);
  };
  if (has("mallet")) stands("mallet", MADE.cairn, firstFree(c));
  if (has("crook")) stands("crook", MADE.wall, firstFree(c));
  if (has("everlit")) stands("everlit", MADE.lamp, -1);
}

/** Whether a thing standing is one a keepsake made for this fight: a card of lifetime "encounter" of that kind. */
const madeFor = (es: EncSim, b: Built, card: string): boolean => b.card === card && es.run.deck[b.uid as CardUid]?.lifetime === "encounter";

/** The statuses a card's ops name, its `onFace` and a wall's bite among them (a Cracks card names Cracks). */
function namesStatus(d: CourseCardData, status: string): boolean {
  const ops = [...d.ops, ...(d.onBuild ?? []), ...(d.onFace ?? [])];
  return ops.some((op) => "status" in op && op.status === status) || d.wall?.bites?.status === status;
}

/** One ring a keepsake makes, heard as a spike's is (the noise hears the course's `rang` in a turn end). */
function ring(es: EncSim, key: CourseKeepsake): void {
  emitMech(es, COURSE, "rang", 1, () => `${nameOf(es, key)} rings.`, { relic: keepsakeId(key) as RelicId });
}

/** The rings the keepsakes make after a Work that laid `row`, keepsake by keepsake. */
function ringsAfterWork(es: EncSim, c: CourseState, row: readonly LaidCard[], has: (key: CourseKeepsake) => boolean): readonly (readonly [CourseKeepsake, number])[] {
  const rings: [CourseKeepsake, number][] = [];
  const add = (key: CourseKeepsake, n: number): void => void rings.push([key, n]);
  if (has("everlit")) add("everlit", KEEP.everlit.rings);
  if (has("doublehook")) add("doublehook", KEEP.doublehook.rings);
  if (has("frostwedge")) add("frostwedge", KEEP.frostwedge.rings);
  if (has("mallet") && c.built.some((b) => b.at >= 0 && madeFor(es, b, MADE.cairn))) add("mallet", KEEP.mallet.rings);
  if (has("annex") && row.some((l) => c.built.some((b) => b.uid === l.uid))) add("annex", KEEP.annex.rings);
  if (has("splitting") && row.some((l) => namesStatus(l.data, CRACKS))) add("splitting", KEEP.splitting.rings);
  if (has("masonplumb")) {
    const folds = c.built.filter((b) => b.at >= 0 && !b.flat && (courseOf(es.game, b.card)?.ops ?? []).some((op) => op.op === "foldMend")).length;
    add("masonplumb", KEEP.masonplumb.rings * folds);
  }
  return rings;
}

/** Makes them: each heard by the noise, as it is emitted in the course's turn end. */
function ringAfterWork(es: EncSim, c: CourseState, row: readonly LaidCard[], has: (key: CourseKeepsake) => boolean): number {
  const rings = ringsAfterWork(es, c, row, has).flatMap(([key, n]) => Array.from({ length: n }, () => key));
  for (const key of rings) ring(es, key);
  return rings.length;
}

/** The rings her keepsakes will make in a Work with nothing laid, as the course stands. */
export const ringsAnyway = (es: EncSim, c: CourseState): number => ringsAfterWork(es, c, [], (key) => es.run.relics.includes(keepsakeId(key) as RelicId)).reduce((sum, [, n]) => sum + n, 0);

/** Cracks's id in the game's status table (content/statuses.ts). */
const CRACKS: StatusKey = "cracks";

const cracksOf = (e: EnemyState): number => (e.statuses as Readonly<Record<string, number>>)[CRACKS] ?? 0;

/** Splitting Wedges: every foe with Cracks loses its Cracks in health now (past Guard, as Cracks's own tick). */
function splitCracks(es: EncSim): number {
  let lost = 0;
  const by = { src: "relic" as const, relic: keepsakeId("splitting") as RelicId };
  if (es.enc.enemies.some((e) => cracksOf(e) * KEEP.splitting.ticks > 0)) acts(es, by.relic, "turnStart");
  for (const e of [...es.enc.enemies]) {
    const k = mechFoeBleeds(es, e.uid, cracksOf(e) * KEEP.splitting.ticks);
    if (k <= 0) continue;
    loseHp(es, { unit: "enemy", uid: e.uid }, k, by);
    lost += k;
    if (es.enc.outcome !== null) break;
  }
  return lost;
}

/**
 * Frost Wedge (A3 r2 fixer, F7): as Wren's turn starts, every foe with Cracks gains half its Cracks again, rounded down,
 * from the keepsake (core `applyStatus`, so the screen says it and a keepsake that reads a status put on sees it).
 */
function frostCracks(es: EncSim): void {
  const ctx = { source: { src: "relic" as const, relic: keepsakeId("frostwedge") as RelicId }, target: null, subject: null, paired: false } as const;
  const more = (e: EnemyState): number => Math.floor((cracksOf(e) * KEEP.frostwedge.halves) / 2);
  if (es.enc.enemies.some((e) => more(e) > 0)) acts(es, ctx.source.relic, "turnStart");
  for (const e of [...es.enc.enemies]) {
    const k = more(e);
    if (k > 0) applyStatus(es, { unit: "enemy", uid: e.uid }, CRACKS, k, ctx);
  }
}

/** Heavy Pack: a Rubble joins the deck for the run. */
function addRubble(es: EncSim): void {
  // Each card made is said (core `cardGained`), as a reward's is, so the run's events add up to its deck (the fire
  // census's Tier 0: "events do not add up", the integrator, 2026-12-12).
  for (let i = 0; i < KEEP.heavypack.rubble; i++) {
    const uid = createCard(es.run, MADE.rubble as CardId, 0, "run", gainPlace(es.state));
    es.log.emit({ e: "cardGained", card: uid, def: MADE.rubble as CardId, tier: 0, lifetime: "run" });
  }
}

// ---- the words ------------------------------------------------------------------------------------------------------

const SMALL = ["no", "one", "two", "three", "four", "five", "six"];
/** A small number as a person says it. */
const said = (n: number): string => SMALL[n] ?? String(n);
/** "once", "twice" or "3 times". */
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
/** A fraction of halves or quarters as a person says it: 3 halves is "half again". */
const halves = (n: number): string => (n === 3 ? "half again" : n === 4 ? "twice" : `${n} halves`);

/**
 * Each keepsake's words, from its numbers (T10): what it does, in the words a card of this game uses. content/keepsakes/
 * gives them as each RelicDef's `says`.
 */
export const KEEPSAKE_WORDS: Readonly<Record<CourseKeepsake, string>> = {
  crock: `After each fight you win, heal ${KEEP.crock.mend}.`,
  vest: `Start each fight with ${KEEP.vest.guard} Guard.`,
  // 2026-12-19 (LN466, LN476): a foe that comes in after the fight opened gains it too (content/keepsakes/core.ts
  // `everyFoe`), so the words say "as it comes into a fight", the game's words for an arrival.
  wedgebag: `Every foe comes into a fight with ${KEEP.wedgebag.cracks} Cracks.`,
  gloves: `Start each fight with ${KEEP.gloves.rise} Rise: your hits do ${KEEP.gloves.rise} more.`,
  coldchisel: `Every foe comes into a fight with ${KEEP.coldchisel.undermined} Undermined.`,
  glowglass: `Every foe comes into a fight with ${KEEP.glowglass.blinded} Blinded.`,
  saddle: `Each card reward shows ${said(KEEP.saddle.cards)} card more.`,
  tooth: `Gain ${KEEP.tooth.rise} Rise each time a foe falls on your turn.`,
  coin: `Each fight you win pays ${KEEP.coin.gold} gold more.`,
  hobnails: `Draw ${said(KEEP.hobnails.cards)} card more on each fight's first turn.`,
  colours: `Every foe comes in with ${KEEP.colours.cracks} Cracks. Giving Cracks or Blinded to one with both also gives ${KEEP.colours.undermined} Undermined.`,
  // 2026-12-22: it was the meadow's alone, then every place's but the King's Country's; it works wherever a foe stands in the dark.
  hardhat: `Foes' hits do ${KEEP.hardhat.every} less. From the dark they do ${KEEP.hardhat.less} less.`,
  saltpouch: `Each turn, the first ${KEEP.saltpouch.cards === 1 ? "card left in your hand stays" : `${said(KEEP.saltpouch.cards)} cards left in your hand stay`} there for next turn.`,
  // A3 r2 (the true-text C5): its loose ore rings as Struck Lode's does.
  strap: `The first dig of each fight also shakes ${KEEP.strap.loose} ore loose, for 1 noise.`,
  oresack: `Each fight you win pays ${KEEP.oresack.ore} ore more, or ${KEEP.oresack.quiet} if no foe joined it.`,
  file: `Raising a tool at the forge costs ${KEEP.file.less} ore less.`,
  // 2026-12-22: only Act 1's foes snap, so it is the hits no wall meets, which every act has.
  apron: `Snaps and hits that reach past your walls do ${KEEP.apron.less} less.`,
  pocketmirror: `On each fight's first turn, foes' hits do ${KEEP.pocketmirror.less} less and you see every foe's move.`,
  plumb: `The card on block 1 gains ${levels(KEEP.plumb.tiers)}.`,
  mossy: "Each fight's first dig is silent. A Cairn on the last block digs each turn, as a Pick does.",
  mallet: `Each fight starts with a Cairn on block 1. While it stands, it makes ${KEEP.mallet.rings} noise each turn.`,
  crook: "Each fight starts with a Drystone Wall on the first free block.",
  everlit: `Each fight starts with a Lampstone beside the blocks. It makes ${KEEP.everlit.rings} noise each turn.`,
  splitting: `Every foe comes in with ${KEEP.splitting.cracks} Cracks. Cracks hurt as your turn starts too. Giving Cracks makes ${KEEP.splitting.rings} noise.`,
  echostone: `All cards gain ${levels(KEEP.echostone.tiers)} each time the dark hears you this fight. Each such turn, one more thing wakes.`,
  stamp: `Your Picks gain ${levels(KEEP.stamp.tiers)} and no longer dig.`,
  // 2026-12-22 (the cards round): it had Set the Foot count as two Cairns.
  dovetail: `Your walls have ${halves(KEEP.dovetail.healthHalves)} the health. Each is also a Cairn.`,
  box: `Every card gains ${levels(KEEP.box.tiers)} for each different status on the front foe.`,
  masongloves: `Your hits do ${KEEP.masongloves.hits} more. Each Cairn standing adds ${KEEP.masongloves.rise} more.`,
  oldapron: `For ${halves(2 * KEEP.oldapron.times)} the price, the forge can raise a card past the level your ore stops at.`,
  heavypack: `Draw ${said(KEEP.heavypack.cards)} cards more each turn. After each fight you win, ${KEEP.heavypack.rubble === 1 ? "a Rubble joins" : `${said(KEEP.heavypack.rubble)} Rubbles join`} your deck.`,
  masonplumb: `Cards beside a wall gain ${levels(KEEP.masonplumb.tiers)}. Ring Wall needs one wall fewer to grow. It makes ${KEEP.masonplumb.rings} more noise.`,
  bottomless: `Every seam holds ${halves(2 * KEEP.bottomless.times)} its ore. What your noise wakes comes ${sizes(NOISE_TUNING.sackLevels)} bigger.`,
  bargain: `Every card gains ${levels(KEEP.bargain.tiers)}. What your noise wakes comes ${sizes(NOISE_TUNING.bargainLevels)} bigger.`,
  // A4 r2 (2026-12-18, LN444): its light is one of the lights lit (ops/counts.ts `lightsLit`), so its words say so.
  sunstone: `Each fight starts with a light that stays lit. Every foe comes in with ${KEEP.sunstone.rise} Rise.`,
  annex: `You have ${said(KEEP.annex.blocks)} more blocks in every fight. A turn that builds something new makes ${KEEP.annex.rings} noise.`,
  bellows: `The first tool each turn activates ${times(KEEP.bellows.fires)} more. With Temper, so does each tool it lifts, for 1 noise.`,
  doublehook: `Block 1 activates ${times(KEEP.doublehook.fires)} more. Each turn makes ${KEEP.doublehook.rings} noise.`,
  // A3 r2 (the true-text K4): "half again" needs its "as high".
  heavyhammer: `Every tool gains ${levels(KEEP.heavyhammer.tiers)}. The forge's prices are ${halves(KEEP.heavyhammer.priceHalves)} as high.`,
  frostwedge: `Every foe comes in with ${KEEP.frostwedge.cracks} Cracks and gains ${KEEP.frostwedge.halves === 1 ? "half" : halves(KEEP.frostwedge.halves)} its Cracks again each turn. Each turn makes ${KEEP.frostwedge.rings} noise.`,
  // As asked, 28 December 2026: each of these five says one plain thing, names no kind of card and leaves its use unsaid.
  longhandle: "What is left of a hit when a foe falls hits the next one.",
  mould: "Raising a card raises every copy of it.",
  tortoise: "Guard you have left stays for next turn.",
  bale: `Each empty block gives ${KEEP.bale.guard} Guard as the Work passes it.`,
  supper: `When you win a fight, each card you laid that is still waiting heals ${KEEP.supper.heals}.`,
  stick: `Gain ${said(KEEP.stick.bread)} bread as each act opens.`,
  luckystone: "The first card reward after a hard fight holds a rare.",
  ledger: `${said(KEEP.ledger.free).replace(/^./, (s) => s.toUpperCase())} card removal an act at the trader costs nothing.`,
  ration: `A rest heals ${halves(KEEP.ration.halves)} as much.`,
  scale: `The trader's prices are ${KEEP.scale.quarters === 3 ? "a quarter" : `${4 - KEEP.scale.quarters} quarters`} less.`,
  tongs: `Keld's bench makes ${said(KEEP.tongs.cards)} cards a visit.`,
  goodstone: `The card Keld's bench makes comes ${levels(KEEP.goodstone.tiers)} higher.`,
};
