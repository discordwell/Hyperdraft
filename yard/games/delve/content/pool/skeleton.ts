// The decided pool as typed skeletons (A3 r1, the contract seat, 2026-12-12; the run's results/A3/r1/p1/contract.md):
// every card, keepsake and status the pool holds, with its id, its kind, its rarity, its archetype and the decks it is
// for, and its effect shape, the ops it holds; the starter deck; the roads and their scalers; and the split into parts
// that share no file. The pool is results/A3/r1/p0/synthesis.md (sections 5, 6, 8, 9, 10, 12), with LN167's rulings and
// the referee's findings (results/A3/r1/p0/referee.md) taken where they decide a shape.
//
// A skeleton has no body: its numbers are its part's to write, in the part's file (content/pool/<part>.ts for a card,
// content/keepsakes/ for a keepsake, content/statuses.ts for a status), and `decided` says the synthesis's draft for the
// author, in its own notation (M the card's magnitude, D its dig, rise(n) n(n+1)/2). test/pool/contract.test.ts holds every
// written thing to its skeleton, and fails while a skeleton has no written thing. The contract's; no part writes it. A part
// that finds a shape wrong says so in its report, with its evidence, and the integrator changes it here.
//
// Ids are a thing's role or name (A3.contract.md): never the title or the hook (The King Below; the king under the
// ground, the night, the house). A card's id is `delve_<key>`, a keepsake's `delve_<key>`.

import type { ActNo, Rarity, RelicRarity, StatusBehaviour, StatusTicks } from "../../../../packages/core/src/index.ts";
import type { KeepsakePoint } from "../../mechanics/course/keepsakes.ts";
import type { Part } from "../../mechanics/course/ops/family.ts";
import type { Count, CourseKind, DelveArchetype, FeedKind, OpName, StatusWord } from "../../mechanics/types.ts";

/** A card's archetype tag: one of the six, the starter's, or neutral. */
export type PoolTag = DelveArchetype | "starter" | "neutral";

/**
 * A deck a card is for, which the dud census reads it in (LN79): an archetype's, `any` deck, a player `ahead` (a card
 * that pays the run a resource, LN81), an `answer` to one strategy at one block, the `dark`'s, or a deck with `rise`.
 */
export type DeckTag = DelveArchetype | "any" | "ahead" | "answer" | "dark" | "rise";

/** A card field beyond its ops that its shape holds (types.ts `CourseCardData`, `WallData`). */
export type CardField = "feedsAs" | "onBuild" | "deep" | "onFace" | "forgeStep" | "edgesAs" | "comesBack" | "on" | "takes" | "unlaid" | "firstHand" | "fall" | "bites" | "turns" | "guards" | "byWall" | "healthPer";

/** One card of the decided pool. */
export type CardSkeleton = {
  readonly name: string;
  /** The part that writes its body (the split below). */
  readonly part: Part;
  readonly arch: PoolTag;
  /** The starter's six kinds are `starter`, which no reward offers (LN77); every other card is a reward's. */
  readonly rarity: Exclude<Rarity, "special">;
  /** Its width, its only cost (promise 2). */
  readonly width: 1 | 2 | 3;
  readonly kind: CourseKind;
  readonly type: "attack" | "skill";
  /** Its effect shape: the ops it holds, in order (types.ts `OpName`). */
  readonly shape: readonly OpName[];
  /** Ops of its shape its part may leave out on a measured cause, each named in `decided`. */
  readonly may?: readonly OpName[];
  /** Card fields beyond its ops its body holds. */
  readonly fields?: readonly CardField[];
  /** The kind a road counts it as while it stands. */
  readonly feeds?: Exclude<FeedKind, "light">;
  /** It goes beside the course after its Work; "may" where its part chooses on a measure (LN167 R2). */
  readonly beside?: true | "may";
  readonly usedUp?: true;
  /** It digs on the seam's face. */
  readonly digs?: true;
  /** It is a wall. */
  readonly wall?: true;
  /** A spike: one that grows, or one that reads a count. */
  readonly spike?: "grows" | "counts";
  /** A first-morning seed (content/seeds.ts; B10 and ask A3-seeds widen them to three of six by the run's key). */
  readonly seed?: true;
  /** Harness asks it waits on (run/asks.jsonl); the plan counts it, and `unfired` names it until they land. */
  readonly waits?: readonly string[];
  readonly for: readonly DeckTag[];
  readonly decided: string;
  /**
   * ADDENDUM-12 part 2 (2026-12-19; LN538): sold on the trader's second shelf alone, never a fight's reward, an event's
   * or a start deck's (core `CardDef.fenceOnly`; content/pool/trader.ts). Not a reward card: the plan counts it apart.
   */
  readonly fenceOnly?: true;
};

// As asked, 2026-12-24: a name and its picture point at what the thing does, for somebody who knows nothing of the trade it comes from.
// prettier-ignore
/** Every card of the decided pool: the starter's six kinds, then the hundred reward cards, archetype by archetype. */
export const POOL = {
  pick: { name: "Pick", part: "P-rules", arch: "starter", rarity: "starter", width: 1, kind: "edge", type: "attack", shape: ["hit"], digs: true, for: ["any"], decided: "hit(front, M); digs 1. As built." },
  mattock: { name: "Mattock", part: "P-rules", arch: "starter", rarity: "starter", width: 2, kind: "edge", type: "attack", shape: ["hit"], digs: true, for: ["any"], decided: "hit(front, 2M+2); digs 2. As built." },
  chisel: { name: "Chisel", part: "P-rules", arch: "starter", rarity: "starter", width: 1, kind: "edge", type: "attack", shape: ["hit", "tier"], for: ["any"], decided: "hit(farthest, M), tier(next, 1). As built; keeps its tier (B14)." },
  brace: { name: "Brace", part: "P-rules", arch: "starter", rarity: "starter", width: 1, kind: "move", type: "skill", shape: ["guard", "guardIfDigs"], for: ["any"], decided: "guard(M+1). 2026-12-22: and guardIfDigs(next, M+1), paid as that card digs ore: the first deck's order to find." },
  wall: { name: "Drystone Wall", part: "P-rules", arch: "mason", rarity: "starter", width: 1, kind: "stands", type: "skill", shape: [], feeds: "wall", wall: true, for: ["mason"], decided: "wall(2M, M); feeds wall. As built; the bench makes it." },
  lamp: { name: "Lampstone", part: "P-rules", arch: "lamplight", rarity: "starter", width: 1, kind: "stands", type: "skill", shape: ["light"], beside: true, fields: ["onBuild"], for: ["lamplight"], decided: "light; beside the course after its Work. As built; the bench makes it. 2026-12-22: as you lay it, status(front, blinded, 0/0/1/2/3)." },
  drive: { name: "Drive Home", part: "P-cairn", arch: "cairn", rarity: "uncommon", width: 1, kind: "move", type: "attack", shape: ["hitStanding"], seed: true, for: ["cairn"], decided: "hitStanding(front, M, cairn, base 1): 1 + rise(c) separate hits of M, each on the front foe as it stands (B2, S22; P-roads builds the separate hits); a first-morning seed." },
  cairn: { name: "Cairn", part: "P-cairn", arch: "cairn", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["tier", "tier"], feeds: "cairn", for: ["cairn"], decided: "tier(right, 1) as built; feeds cairn; the bench makes it. 2026-12-22: and tier(next, LIFT), the tiers a raise gives the next card (tiers.ts)." },
  waymark: { name: "Lamp Cairn", part: "P-cairn", arch: "cairn", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["light"], feeds: "cairn", fields: ["feedsAs"], for: ["cairn", "lamplight"], decided: "light: a Cairn that lights every foe and counts as a light (S10); feeds cairn. 2026-12-22: 1/1/2/2/3 Cairns and 1/1/1/2/2 lights." },
  standing: { name: "Standing Stone", part: "P-cairn", arch: "cairn", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["guard", "halfGuard"], feeds: "cairn", for: ["cairn"], decided: "guard(M) and halfGuard at every Work; feeds cairn (the cards round, 2026-12-22)." },
  // A4 r3 (2026-12-19; LN467, LN479): a bridge of the Cairns and the Cracks.
  wedgecairn: { name: "Wedge Cairn", part: "P-cairn", arch: "cairn", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["status"], feeds: "cairn", for: ["cairn", "quarry"], decided: "A4 r3 (LN467): status(front, cracks, M) at every Work; feeds cairn: a Cairn that cracks the front foe, Standing Stone's shape with Cracks in place of Guard." },
  heaped: { name: "Heaped Cairn", part: "P-cairn", arch: "cairn", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["heap"], feeds: "cairn", fields: ["feedsAs", "takes"], for: ["cairn"], decided: "2026-12-24: heap: takes any card laid on it, one a turn; that card is gone for the fight and it counts as one Cairn more. feedsAs 1/1/2/3/4. Was tier(next, 1/1/2/3/4), two Cairns." },
  guide: { name: "Twin Cairn", part: "P-cairn", arch: "cairn", rarity: "rare", width: 1, kind: "stands", type: "skill", shape: ["twice", "tier"], feeds: "cairn", for: ["cairn"], decided: "twice(next); feeds cairn. 2026-12-22: and tier(next, LIFT)." },
  foot: { name: "Rocking Stone", part: "P-cairn", arch: "cairn", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["balance"], feeds: "cairn", fields: ["onBuild"], for: ["cairn"], decided: "2026-12-24: as you lay it, widen(1), once a fight; balance(every, 2M): it hits every foe at each Work with as many cards left of it as right; feeds cairn. Was hitPer(front, cairn, M)." },
  capstone: { name: "Capstone", part: "P-cairn", arch: "cairn", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["cap"], fields: ["on"], usedUp: true, for: ["cairn"], decided: "2026-12-24: cap(0/0/1/2/3): laid on a Cairn that is no wall, which goes beside the course after the Work, that many levels higher, and counts there still; used up. Was tierPer(right, cairn, 1), tier(next, LIFT)." },
  landslide: { name: "Landslide", part: "P-cairn", arch: "cairn", rarity: "rare", width: 1, kind: "move", type: "attack", shape: ["cairnfall"], for: ["cairn"], decided: "cairnfall(every, 2M): throws down every Cairn standing; every foe takes rise(c) separate hits of 2M; the Cairns go to the discard pile and free their blocks (S23)." },
  behindstones: { name: "Behind the Cairns", part: "P-cairn", arch: "cairn", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["guardRise"], for: ["cairn"], decided: "guardRise(cairn, M, base 1): Guard M x (1 + rise(c))." },
  counting: { name: "Counting Stones", part: "P-cairn", arch: "cairn", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["blockTimes"], feeds: "cairn", for: ["cairn"], decided: "2026-12-24: blockTimes(4, 2/2/2/3/3, up 0/0/1/1/2): what lies on block 4 fires so often each Work, so many tiers higher (a raise that gave a third fire felled a hard fight on turn one); feeds cairn. Was countLaid(every fourth)." },
  readstones: { name: "Read the Stones", part: "P-cairn", arch: "cairn", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["tier", "tierPer", "tier"], for: ["cairn"], decided: "tier(right, 1), tierPer(next, cairn, 1) (A6 r1, LN749: every card to its right a tier first). 2026-12-22: and tier(next, LIFT)." },
  fold: { name: "Ring Wall", part: "P-mason", arch: "mason", rarity: "rare", width: 1, kind: "spike", type: "skill", shape: ["foldMend"], wall: true, spike: "counts", seed: true, for: ["mason"], decided: "as built: foldMend(front, wall, from 2), wall(2M, M), rings; a card laid to the left of a wall mends it, to the right has it hit (2026-12-23); every Fold standing counts (cap 5, P-roads); its numbers stay until its decks are measured (LN140); a first-morning seed." },
  turf: { name: "Turf Wall", part: "P-mason", arch: "mason", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["strikeOff"], feeds: "wall", wall: true, fields: ["fall"], for: ["mason"], decided: "wall(M, M); at no health it lies flat, keeps its block and stands again at its next fire (S16 fall \"flat\"); strikeOff: a card beside it that hits has it hit for its health and lose half; feeds wall." },
  hurdle: { name: "Swinging Gate", part: "P-mason", arch: "mason", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: [], feeds: "wall", wall: true, fields: ["turns"], for: ["mason"], decided: "2026-12-24: wall(M+2, M); a foe whose hit it takes goes to the end of the line (turns); feeds wall. Was bites (Blinded 1) and strikeOff." },
  rampart: { name: "Rampart", part: "P-mason", arch: "mason", rarity: "rare", width: 1, kind: "stands", type: "skill", shape: [], feeds: "wall", wall: true, fields: ["guards", "byWall"], for: ["mason"], decided: "wall(3M, M); Wren gains Guard equal to each of its mends (S16 guards; LN141 reads it), since 2026-12-23 only with another wall next to it (byWall); feeds wall." },
  buttress: { name: "Bounce Back", part: "P-mason", arch: "mason", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["hitBack"], for: ["mason"], decided: "hitBack(right, 2M): each hit a wall to its right takes hits the foe back; not a wall (the cards round, 2026-12-22)." },
  gatepost: { name: "Gatepost", part: "P-mason", arch: "mason", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["mendWalls", "unbatter"], for: ["mason", "answer"], decided: "mendWalls(right, D) at each Work; unbatter(right): batter on the walls to its right is a plain hit, and reach meets them; not a wall (the cards round, 2026-12-22)." },
  topple: { name: "Topple", part: "P-mason", arch: "mason", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["hit", "topple"], for: ["mason"], decided: "hit(front, M), then topple(front, LIFT): throws down every wall to its left, but not the Fold, and each hits for the health of them all (2026-12-22; it was one hit for their sum), the last once more for each step of a raise." },
  rebuild: { name: "Rebuild", part: "P-mason", arch: "mason", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["rebuild"], for: ["mason"], decided: "rebuild(1 at stone): while it stands a wall or Cairn that falls comes back to the hand next turn, higher for the fight; not a wall (the cards round, 2026-12-22)." },
  raisecourse: { name: "Build Higher", part: "P-mason", arch: "mason", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["mendWalls"], for: ["mason"], decided: "mendWalls(all, own): every wall mends its own mend now." },
  behindwall: { name: "Rob the Walls", part: "P-mason", arch: "mason", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["robWalls"], for: ["mason"], decided: "2026-12-22: robWalls(front, M): each wall loses half its health, and one hit for M and all they lost. It was Behind the Wall, guardFrom(frontWall): Guard equal to that health (LN141)." },
  // 2026-12-24: it asks which blow to take on the walls.
  isthatall: { name: "Is That All?", part: "P-mason", arch: "mason", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["packWalls"], for: ["mason", "answer"], decided: "packWalls(1/1/2/3/4): until her next turn a hit on a wall gives it the health it would have taken, that often over." },
  staggered: { name: "Wall on Wall", part: "P-mason", arch: "mason", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["stagger"], for: ["mason"], decided: "stagger(M): left to right, each wall gains the health of the one before it, and M (the cards round, 2026-12-22)." },
  penin: { name: "Pen Them In", part: "P-mason", arch: "mason", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["statusPer", "status"], for: ["mason"], decided: "statusPer(every, blinded, wall, 1): Blinded 1 on every foe for each wall standing. 2026-12-22: and 0/0/1/2/3 more." },
  temper: { name: "Temper", part: "P-edge", arch: "edge", rarity: "rare", width: 1, kind: "spike", type: "skill", shape: ["edgeTier"], spike: "counts", seed: true, for: ["edge"], decided: "B1 (LN167 R1): stands on its block for the fight (no beside); every edge to its right fires temperPer x rise(k) tiers higher, k the edges it counts to its right (A4 r2, LN456: every edge, as `temperBar` decides; no card marks one); no wait (temperSet \"whole\"); every Temper counts (temperCopies \"add\"); rings when set and in each Work it lifts. P-roads builds the rule and its switches; P-edge sets the data. A first-morning seed." },
  hone: { name: "Hone", part: "P-edge", arch: "edge", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["tierKeep", "tier"], for: ["edge", "any"], decided: "2026-12-22: tierKeep(next, 1): the next card gains a tier each time it fires, for the rest of the fight (S15; cap 7: no top); and tier(next, LIFT)." },
  anvil: { name: "Anvil", part: "P-edge", arch: "edge", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["rework"], fields: ["takes"], for: ["edge"], decided: "2026-12-24: rework(1/2/3/4/5): takes a tool laid on it, one a turn; that does nothing now, is back in the hand next turn and keeps so many levels for the fight. Was liftEdges(right, 2), tier(next, LIFT)." },
  mark: { name: "Keld's Mark", part: "P-edge", arch: "edge", rarity: "rare", width: 1, kind: "stands", type: "skill", shape: ["marks"], beside: true, for: ["edge"], decided: "2026-12-24: marks(1/1/2/3/4): each tool laid leaves that many marks on its block for the fight, and a tool gains a level for each mark there; no noise. 2026-12-23: beside the course after its Work, so every block is to its right, and its noise once, as it is laid. 2026-12-22: stands; edgesKeep(right, 1/1/2/2/3): after each Work in which an edge to its right fired, every edge fires that many tiers higher for the rest of the fight; noise(2/2/2/1/0). Was a move, tierKeep(right, 1, edges)." },
  drawedge: { name: "Sharpen", part: "P-edge", arch: "edge", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["asHigh"], for: ["edge", "any"], decided: "2026-12-24: asHigh(next, 1/1/2/3/4 cards): the next cards fire no lower than the card just left of it did. Was asEdge(next)." },
  adze: { name: "Undercut", part: "P-edge", arch: "edge", rarity: "common", width: 1, kind: "edge", type: "attack", shape: ["hit", "status"], digs: true, for: ["edge", "quarry"], decided: "hit(front, M), status(front, undermined, 1); digs 1." },
  hatchet: { name: "Hatchet", part: "P-edge", arch: "edge", rarity: "common", width: 1, kind: "edge", type: "attack", shape: ["hit"], for: ["edge"], decided: "hit(farthest, 2M). 2026-12-22: and it fires again when that fells its foe (refires)." },
  hammer: { name: "Hammer", part: "P-edge", arch: "edge", rarity: "common", width: 1, kind: "edge", type: "attack", shape: ["hit", "hit"], for: ["edge", "rise"], decided: "hit(front, M), hit(front, M): two hits, each lifted by Rise." },
  crowbar: { name: "Crowbar", part: "P-edge", arch: "edge", rarity: "uncommon", width: 2, kind: "edge", type: "attack", shape: ["hit"], for: ["edge", "any"], decided: "hit(front, 3M) with overflow to the next foe (S38; P-roads builds overflow). 2026-12-22: twice as hard." },
  sledge: { name: "Sledgehammer", part: "P-edge", arch: "edge", rarity: "uncommon", width: 3, kind: "edge", type: "attack", shape: ["hit"], fields: ["edgesAs"], for: ["edge", "any"], decided: "2026-12-22: hit(every, 3M); it counts as two edges. Was hit(every, 2M+2)." },
  edgeonedge: { name: "Tool on Tool", part: "P-edge", arch: "edge", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["edgesFromHand", "tier"], for: ["edge"], decided: "edgesFromHand: after this Work the edges left in the hand fire, the widest first, one for each edge in the unbroken row just right of it, each at its own tier (2026-12-22; timesPer(next, edges) until then). And tier(next, LIFT)." },
  heirloom: { name: "Keld's Heirloom", part: "P-edge", arch: "edge", rarity: "rare", width: 1, kind: "edge", type: "attack", shape: ["hit", "tierKeep"], digs: true, fields: ["forgeStep", "comesBack"], for: ["edge"], decided: "hit(front, M); digs 1; when the forge raises it, it rises two tiers (forgeStep 2). A4 r2 (LN456: a new reason to be a rare): tierKeep(self, 1), each time it fires it fires a tier higher for the rest of the fight. Was worked at any tier. 2026-12-22: it comes back to the hand next turn." },
  lightroom: { name: "Light the Room", part: "P-lamplight", arch: "lamplight", rarity: "rare", width: 2, kind: "spike", type: "skill", shape: ["light", "tier", "tierPer"], beside: "may", spike: "counts", seed: true, for: ["lamplight"], decided: "2026-12-23: width 2, a cost in the Work it is laid. B3 (LN167 R2): stands on its block; light, tierPer(right, light, rise, from 2): every card to its right fires rise(L - 1) tiers higher, L the other lights set this fight; rings at every Work; grows by nothing. If its best deck does not win within the interval, the referee's other way (beside the course after its Work, a count that needs no block): beside \"may\". The A3 r1 fixer (2026-12-12; bold.spike-proved): no light itself, so its copies are not its partners; tierPer(right, light, rise, from 2) over the lights the deck sets. A4 r2 (2026-12-18, the owner's LN442): a light again, lit beside the course for the rest of the fight, counted in the lights lit with its copies; light, tierPer(right, light, rise, from 2). 2026-12-22: and tier(next, LIFT); from beside the course the next card is the one on block 1. From 3: the starter's Lampstone lit the second. 2026-12-24: tier(next, 1 + LIFT), so that it gives something from its first Work on." },
  glowworm: { name: "Glowworm Jar", part: "P-lamplight", arch: "lamplight", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["light"], beside: true, fields: ["onBuild"], for: ["lamplight"], decided: "light; beside the course after its Work; draws a card next turn as it is built (onBuild drawNext(1), S34). 2026-12-22: one light more for each foe fallen this fight; and tier(next, LIFT) as it is built." },
  moonstone: { name: "Moonstone", part: "P-lamplight", arch: "lamplight", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["light", "status"], for: ["lamplight"], decided: "light, status(front, blinded, 1) at every Work. A3 r2 (bold R10): it counts as two lights. 2026-12-22: 2/2/3/3/4 lights, Blinded 1/1/1/2/2." },
  // A4 r3 (2026-12-19, LN468, the owner's example as given; LN479): a bridge of the lights and the walls.
  niche: { name: "Lamp Niche", part: "P-lamplight", arch: "lamplight", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["lampWalls"], for: ["lamplight", "mason"], decided: "lampWalls(M): the walls beside it hold a light for as long as they stand, in place of standing itself (LN468), and each gains M a light lit (the cards round, 2026-12-22)." },
  mirror: { name: "Mirror Stone", part: "P-lamplight", arch: "lamplight", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["countDouble", "tier"], for: ["lamplight"], decided: "countDouble(light): every light counts twice; not a light. Say whether a second Mirror doubles again (the referee's finding 9). 2026-12-22: and tier(next, LIFT)." },
  dazzle: { name: "Dazzle", part: "P-lamplight", arch: "lamplight", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["hit"], for: ["lamplight"], decided: "hit(lit, M+1). 2026-12-22: and M more for each Blinded the foe holds (perStatus)." },
  ineyes: { name: "Lamp in the Eyes", part: "P-lamplight", arch: "lamplight", rarity: "common", width: 1, kind: "move", type: "attack", shape: ["hitPer"], for: ["lamplight"], decided: "hitPer(front, light, M) (B5)." },
  // The integrator (2026-12-12): "Bright as Noon" carried a word the story dropped (LN48; test/pack.test.ts DROPPED).
  noon: { name: "Bright as Day", part: "P-lamplight", arch: "lamplight", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["fireHand"], for: ["lamplight"], decided: "fireHand: after this Work the attacks left in the hand fire, the widest first, one for each light lit, 0/0/1/2/3 tiers higher (2026-12-22)." },
  cast: { name: "Cast the Light", part: "P-lamplight", arch: "lamplight", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["spread", "tier"], for: ["lamplight", "cairn"], decided: "spread(next): the next card's hits strike every foe. 2026-12-22: and tier(next, LIFT)." },
  pail: { name: "False Dawn", part: "P-lamplight", arch: "lamplight", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["stone"], usedUp: true, for: ["lamplight"], decided: "stone(night, 2M) (cap 6: sized by M; was 10); used up." },
  eyes: { name: "Night Eyes", part: "P-lamplight", arch: "lamplight", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["reveal", "tier", "tierPer"], for: ["any", "dark"], decided: "reveal: every foe's next move shows for the fight. 2026-12-22: tier(next, 1), tierPer(next, dark, LIFT): and L more for each foe in the dark." },
  burst: { name: "Burst the Vein", part: "P-lode", arch: "lode", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["loose", "hitPer"], seed: true, for: ["lode"], decided: "loose(1), and hitPer(every, oreBeyond, M): one hit on every foe of M for each ore dug beyond the seam's own this fight (LN167 R5; cap 6: per M). 2026-12-22: after this Work, and for each ore dug in it, once each; and it climbs: 0.4 M (2 at stone) for the first ore, and that much more for each than for the one before; and half the ore of its Work, rounded up, goes up in the blast." },
  lode: { name: "Struck Lode", part: "P-lode", arch: "lode", rarity: "rare", width: 1, kind: "spike", type: "skill", shape: ["hitPer", "loose", "oreHits"], spike: "grows", for: ["lode", "ahead"], decided: "as built (LN80)." },
  muffle: { name: "Muffle", part: "P-lode", arch: "lode", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["tier", "muffle"], for: ["lode"], decided: "tier(next, 1), muffle(right): the card to its right fires a tier up and quietly (A6 r1, LN749). 2026-12-22: tier(next, 1/1/2/3/4); ore shaken loose is no dig, so it is still heard (LN563)." },
  auger: { name: "Deep Drill", part: "P-lode", arch: "lode", rarity: "uncommon", width: 1, kind: "edge", type: "attack", shape: ["hit"], digs: true, fields: ["deep"], for: ["lode", "edge"], decided: "hit(front, M); digs 2; deep: on the face it digs from a seam of any metal (S30)." },
  follow: { name: "Follow the Vein", part: "P-lode", arch: "lode", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["faceAt", "tier"], for: ["lode"], decided: "faceAt(next): the next card digs as if on the face. 2026-12-22: and tier(next, LIFT)." },
  gad: { name: "Strip the Seam", part: "P-lode", arch: "lode", rarity: "uncommon", width: 2, kind: "move", type: "skill", shape: ["digAll", "tier"], for: ["lode"], decided: "digAll: digs every ore left in the seam, each heard. 2026-12-22: and tier(next, LIFT); never loose ore, which is not in the seam and would pay at every lay." },
  dowsing: { name: "Behind the Ore", part: "P-lode", arch: "lode", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["guardPer"], for: ["lode"], decided: "2026-12-22: guardPer(oreLeft, D): Guard D for each ore left in the seam (was seamAdd(D))." },
  cart: { name: "Ore Cart", part: "P-lode", arch: "lode", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["oreExtra"], beside: true, for: ["lode"], decided: "oreExtra(1): each seam ore dug puts one more in the pack, unheard and not counted as dug. A3 r2 (bold R9): beside the course after its Work. 2026-12-22: oreExtra(1/1/2/3/4)." },
  motherlode: { name: "Mother Lode", part: "P-lode", arch: "lode", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["oreAgain"], for: ["lode"], decided: "oreAgain(1): each seam ore counts twice for ore dug and ore beyond. Say whether a second doubles again (the referee's finding 9). A3 r2: bold R13's seamAdd at every Work was taken back (a loop with Deep Echo and Staircase). 2026-12-22: oreAgain(1/1/2/3/4)." },
  tailings: { name: "Dirt Heap", part: "P-lode", arch: "lode", rarity: "common", width: 1, kind: "stands", type: "skill", shape: [], wall: true, feeds: "wall", fields: ["healthPer"], for: ["lode", "mason"], decided: "a wall whose health is M an ore dug this fight (healthPer), mend 0. 2026-12-22: it gains it after the Work, and with none it breaks. A3 r2 (the true-text C6): a wall for the count (feeds wall), so Topple, the Fold and Pen Them In read it." },
  echo: { name: "Deep Echo", part: "P-lode", arch: "lode", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["repeat", "tier"], for: ["lode"], decided: "repeat(next, marks): the next card fires once more each time the dark has heard you this fight. 2026-12-22: and tier(next, LIFT)." },
  ambush: { name: "Ambush", part: "P-lode", arch: "lode", rarity: "common", width: 1, kind: "move", type: "attack", shape: ["hit"], for: ["lode", "any"], decided: "hit(arrived, 3M)." },
  hush: { name: "Hush", part: "P-lode", arch: "lode", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["hush", "guard"], for: ["lode", "any"], decided: "hush(3), guard(M + 1) (A6 r1, LN749)." },
  paydirt: { name: "Throw Ore", part: "P-lode", arch: "lode", rarity: "rare", width: 1, kind: "move", type: "skill", shape: ["spendOre"], for: ["lode", "ahead"], decided: "spendOre(2, hit(every, 5M)); with no ore, nothing." },
  shake: { name: "Shake Loose", part: "P-lode", arch: "lode", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["loose", "hits"], for: ["lode"], decided: "loose(2), as Struck Lode's loose ore is: ore beyond the seam's own; hits(every, M) once (A6 r1, LN749)." },
  featherplug: { name: "Crack It Open", part: "P-quarry", arch: "quarry", rarity: "rare", width: 2, kind: "move", type: "skill", shape: ["status", "double", "noise"], seed: true, for: ["quarry"], decided: "double(every, cracks), noise(3): the Cracks on every foe double. 2026-12-22: status(every, cracks, M) first." },
  wedge: { name: "Wedge", part: "P-quarry", arch: "quarry", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["status", "statusByNext"], for: ["quarry", "cairn"], decided: "status(front, cracks, M). 2026-12-22: and each hit of the next card gives its foe M more (statusByNext)." },
  drill: { name: "Rock Drill", part: "P-quarry", arch: "quarry", rarity: "common", width: 1, kind: "edge", type: "attack", shape: ["hit"], digs: true, fields: ["onFace"], for: ["quarry", "lode"], decided: "hit(front, M); digs 1; on the face it digs and every foe gains Cracks (onFace status(every, cracks, ...), S31)." },
  bar: { name: "Rock Breaker", part: "P-quarry", arch: "quarry", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["status", "statusLifts", "tier"], for: ["quarry", "edge"], decided: "2026-12-22: stands; status(front, cracks, D) at each Work; statusLifts(right, cracks, 1): an edge to its right hits for 1 more for each Cracks on its foe; tier(next, LIFT). Was statusOnHits(right, edge, cracks, 2M, from 1). And statusLifts 1/1/2/3/4, so the edges road reaches Act 3 without Temper." },
  brittle: { name: "Brittle Ground", part: "P-quarry", arch: "quarry", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["statusOnHits"], for: ["quarry", "rise"], decided: "statusOnHits(right, hit, cracks, sized by M): each hit a card to its right lands gives its foe Cracks (B6; the referee's finding 1 sizes it by M). A3 r2 (bold R5): 2M, and only on a foe already cracked (from 1)." },
  split: { name: "Split the Stone", part: "P-quarry", arch: "quarry", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["status", "tick"], for: ["quarry"], decided: "status(front, cracks, M), then tick(every, cracks): every foe takes its Cracks now (A6 r1, LN749: the front foe's Cracks first)." },
  shatter: { name: "Shatter", part: "P-quarry", arch: "quarry", rarity: "uncommon", width: 1, kind: "move", type: "attack", shape: ["hitStatus"], for: ["quarry"], decided: "hitStatus(front, cracks, 3/3/4/5/6, clear): one hit for that many times its Cracks; its Cracks go (2026-12-22; was 2)." },
  runcrack: { name: "Cracks Spread", part: "P-quarry", arch: "quarry", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["status", "copyStatus"], for: ["quarry"], decided: "copyStatus(front, every, cracks). 2026-12-22: status(front, cracks, D) first." },
  holdsplit: { name: "Crumbling Blows", part: "P-quarry", arch: "quarry", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["guardPer", "guard"], for: ["quarry"], decided: "guardPer(cracksFront, sized by M): Guard for the front foe's Cracks (the referee's findings 1 and 9: its peers give M). 2026-12-22: Guard 1 a Cracks, and guard(M)." },
  faultline: { name: "Fault Line", part: "P-quarry", arch: "quarry", rarity: "common", width: 1, kind: "stands", type: "skill", shape: ["carryStatus"], beside: true, fields: ["onBuild"], for: ["quarry"], decided: "carryStatus(cracks, front): when a foe with Cracks falls, the front foe gains its Cracks, or the next to come (2026-12-22, and a common, and it leaves its block after its Work); as it is built every foe gains Cracks M (onBuild; A6 r1, LN749)." },
  // A4 r2 (2026-12-18; the owner's LN452, LN453, LN460): starters of Cracks at each rarity, on more than the front foe.
  scoring: { name: "Starter Crack", part: "P-quarry", arch: "quarry", rarity: "common", width: 1, kind: "edge", type: "attack", shape: ["hit", "statusByNext"], for: ["quarry", "edge"], decided: "2026-12-22: hit(front, M); the next card's first hit gives its foe as many Cracks as it deals past Guard (statusByNext dealt). Was hit(farthest, M), status(farthest, cracks, M)." },
  drillline: { name: "Drill the Line", part: "P-quarry", arch: "quarry", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["drill"], for: ["quarry", "edge", "rise"], decided: "2026-12-24: drill(D + 1): the block it lies on is drilled for the fight, and each hit struck from there gives its foe that many Cracks too. Was statusPer(every, cracks, edges, D)." },
  freezethaw: { name: "Freeze and Thaw", part: "P-quarry", arch: "quarry", rarity: "rare", width: 1, kind: "stands", type: "skill", shape: ["freeze"], beside: true, for: ["quarry"], decided: "2026-12-24: freeze(D+1): beside the course; as a Work ends every frozen block thaws and gives every foe that many Cracks, and then the blocks left empty in it freeze for next turn. A4 r2 (LN452): stands; status(every, cracks, M) at every Work: every foe gains Cracks, Work after Work." },
  // A4 r3 (2026-12-19; the owner's LN465, LN478): the common that hits and cracks in one card.
  spalling: { name: "Cracking Hammer", part: "P-quarry", arch: "quarry", rarity: "common", width: 1, kind: "edge", type: "attack", shape: ["status", "hitStatus"], for: ["quarry", "edge"], decided: "A4 r3 (LN465): an edge that hits the front foe and cracks it. 2026-12-22: status(front, cracks, M), then hitStatus(front, cracks, 1), and the Cracks stay." },
  swing: { name: "Once More", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["twice", "tier"], for: ["any"], decided: "as built: twice(next). 2026-12-22: and tier(next, LIFT)." },
  grain: { name: "Staircase", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["climb"], for: ["any"], decided: "climb(right): the second card to the right gains a tier, the third 2, and so on; the last gains 0/0/1/2/3 more (2026-12-22)." },
  shim: { name: "Step Up", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["tier"], for: ["any"], decided: "tier(next, 2). 2026-12-22: tier(next, 2/2/3/4/5)." },
  prop: { name: "Set a Prop", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["widen", "guard", "noise"], usedUp: true, may: ["noise"], for: ["any"], decided: "widen(1), noise(1); used up. The ring may go if it measures weak with the course's top removed (the referee's finding 10). 2026-12-22: and guard(M)." },
  doubleshift: { name: "Double Shift", part: "P-neutral", arch: "neutral", rarity: "rare", width: 2, kind: "move", type: "skill", shape: ["twice", "tier", "noise"], for: ["any"], decided: "twice(right), noise(3). 2026-12-22: and tier(next, LIFT)." },
  longshift: { name: "Long Shift", part: "P-neutral", arch: "neutral", rarity: "rare", width: 1, kind: "move", type: "skill", shape: ["again", "noise"], for: ["any"], decided: "again: after this Work, everything standing fires once more. A3 r2 (bold R11): not used up; noise(2). 2026-12-22: 0/0/0/1/1 tiers higher; noise(2/2/1/1/0)." },
  gap: { name: "Leave a Gap", part: "P-neutral", arch: "neutral", rarity: "rare", width: 1, kind: "move", type: "skill", shape: ["acrossGap"], for: ["any"], decided: "acrossGap: the first card past the empty blocks to its right fires once more for each of them and gains 0/0/1/2/3 tiers (2026-12-22)." },
  kit: { name: "Bit of Everything", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["light", "status"], feeds: "cairn", wall: true, for: ["any"], decided: "2026-12-24: wall(M, M), a light, Cracks D on the front foe at every Work; feeds cairn. Was tierPer(right, kinds)." },
  barrow: { name: "Wheelbarrow", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["returnNext", "guard"], for: ["any"], decided: "returnNext(next); guard(M + 1) (A6 r1, LN749)." },
  aside: { name: "Set Aside", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["keep"], for: ["any"], decided: "keep(1/2/3/4/5): each a tier higher for the rest of the fight (2026-12-22)." },
  wind: { name: "Second Wind", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["guard", "drawNext"], for: ["any"], decided: "guard(M); drawNext(2/2/3/3/4) (2026-12-22)." },
  spit: { name: "Spit on Your Hands", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["status"], for: ["any", "rise"], decided: "status(self, rise, M) for the fight (LN139: a power-up that keeps no place; measured by bold.far-stronger, the referee's finding 13)." },
  hail: { name: "Hail of Stones", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "attack", shape: ["hits"], for: ["any", "rise"], decided: "hits(front, M, times 2): two separate hits, each M. A3 r2 (the sameness judge's M3): on every foe, where on the front foe it was Hammer as a move." },
  digin: { name: "Hunker Down", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["hunker"], for: ["any"], decided: "2026-12-24: hunker(M): each card laid to its right gives Guard M a block in place of firing. Was guard(D), doubleGuard." },
  counterweight: { name: "Drop Your Guard", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["guardHits"], for: ["any"], decided: "2026-12-24: guardHits(+0/0/2/4/8): Guard from the cards to its right hits the front foe in its place. Was guard(M), hitGuard(front)." },
  getbehind: { name: "Get Behind the Wall", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["guard", "reachToWalls"], for: ["any", "answer"], decided: "guard(M), reachToWalls: until her next turn every hit meets the walls before her Guard, reach too (the cards round, 2026-12-22)." },
  // The integrator (2026-12-12): "Salt the Blocks" carried a word the story dropped (LN48; test/pack.test.ts DROPPED).
  salt: { name: "Salt the Ice", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["thaw", "sand"], for: ["any", "answer"], decided: "thaw; sand(2/2/3/4/5): its block and the blocks left empty lift the cards laid there next turn (2026-12-22)." },
  peg: { name: "Take Down a Peg", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "attack", shape: ["strip", "hit"], for: ["any", "answer", "rise"], decided: "strip(front, rise). 2026-12-22: Wren gains it (gain); hit(front, M)." },
  breakguard: { name: "Break Guard", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "attack", shape: ["strip", "hit"], for: ["any", "answer"], decided: "strip(front, guard), hit(front, M)." },
  hook: { name: "Hook", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["pull"], waits: ["A3-move-foe-event"], for: ["any", "answer"], decided: "pull(farthest)." },
  sap: { name: "Collapse", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "attack", shape: ["status", "hitStatus"], for: ["any"], decided: "2026-12-22: status(front, undermined, 2), hitStatus(front, undermined, M): one hit of M for each Undermined it holds. Was status(front, undermined, 3)." },
  findgrain: { name: "Undermine", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["status"], for: ["any"], decided: "status(every, undermined, 1). 2026-12-22: status(every, undermined, 1/1/2/3/4)." },
  weakspot: { name: "Every Weak Spot", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "attack", shape: ["hitLost"], for: ["any"], decided: "2026-12-24: hitLost(front, 50/50/75/100/150 percent): a hit for that part of what the other cards took of the front foe's health this Work. Was hitPerStatuses(front, 2M)." },
  door: { name: "Brace the Door", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["braceDoor"], for: ["any"], decided: "braceDoor(M): Guard M a foe standing and an arrival told, and each told comes a turn later, once (the cards round, 2026-12-22)." },
  cavein: { name: "Cave-In", part: "P-neutral", arch: "neutral", rarity: "rare", width: 3, kind: "move", type: "attack", shape: ["hit", "stone", "noise"], usedUp: true, for: ["any"], decided: "hit(every, 5M), stone(every, 0), noise(3); used up." },
  // The integrator (2026-12-12): P-neutral's `hits` (one hit, noting what it fells), since a plain hit tells its ops nothing.
  luckyfind: { name: "Lucky Find", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "attack", shape: ["hits", "oreOnFall"], for: ["any", "ahead"], decided: "hit(front, M), oreOnFall(1)." },
  commission: { name: "Keld's Favour", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["guard", "forgeFree"], usedUp: true, fields: ["firstHand"], for: ["any", "ahead"], decided: "forgeFree; used up. 2026-12-22: and guard(M); the first raise after this fight, a yes or no, so firing it again gives none more. 2026-12-24: always in the first hand." },
  crust: { name: "Crust of Bread", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "attack", shape: ["mend", "hitPer"], usedUp: true, for: ["any"], decided: "mend(2M), of what she lost last turn, and hit the front foe for what it took from her and her walls; used up (2026-12-22)." },
  clear: { name: "Clear the Rubble", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "attack", shape: ["hitPer", "exhaustJunk"], for: ["any", "answer"], decided: "hitPer(every, hand, D); exhaustJunk (2026-12-22)." },
  // 2026-12-24: three cards that each ask something the row did not ask yet: when to break what stands, which turn to dig in, two copies in one row.
  lastjob: { name: "One Last Job", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["lastJob"], fields: ["on"], for: ["any", "cairn", "mason"], decided: "lastJob(3/3/4/5/7): laid on a thing that stands, which fires that often this Work and is thrown down after it." },
  grease: { name: "Elbow Grease", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["digHits"], fields: ["unlaid"], for: ["any", "lode"], decided: "digHits(1/1/2/3/4): never laid; while it is in the hand a card that digs does its own ops too, that often." },
  bothhands: { name: "Both Hands", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "attack", shape: ["hit", "pair"], for: ["any"], decided: "hit(front, M); pair(1/1/2/3/4): the same card on both sides of it, and both fire that often more, once a Work." },
  // 2026-12-24: ore tonight or Guard now; and which turn, and which block, is worth a block for the rest of the fight.
  putback: { name: "Put It Back", part: "P-neutral", arch: "neutral", rarity: "common", width: 1, kind: "move", type: "skill", shape: ["putBack"], usedUp: true, for: ["any", "lode"], decided: "putBack(M): the ore dug and loosed this fight lies in the seam again, and Guard M for each; used up, since with an Ore Cart and a Muffle it went on for ever." },
  bridge: { name: "Burn That Bridge", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "move", type: "skill", shape: ["burnBlock"], for: ["any", "answer"], decided: "burnBlock(2M): no hit reaches her until her next turn, each foe stopped is hit for 2M once, and its block is gone for the fight; never below three blocks." },
  // 2026-12-24: how long to wait, and what to put in its way.
  runaway: { name: "Runaway Cart", part: "P-neutral", arch: "neutral", rarity: "uncommon", width: 1, kind: "stands", type: "attack", shape: ["roll"], for: ["any", "cairn", "mason"], decided: "roll(2M): after each Work it goes on to the next free block and jumps what is in its way; off the end it hits every foe for 2M a block it has gone, and is gone." },
  // 2026-12-24: whether to wake what sleeps here on purpose.
  bone: { name: "Throw It a Bone", part: "P-neutral", arch: "neutral", rarity: "rare", width: 1, kind: "move", type: "skill", shape: ["bone"], usedUp: true, for: ["any"], decided: "bone(1/1/2/3/4): who sleeps by the seam wakes, or is turned where he is up; from then on what the noise brings stands behind the others, hits the front one of them that often as hard, and leaves once they are down." },
  // 2026-12-24: which foe to meet later, beside whom.
  downstairs: { name: "See You Downstairs", part: "P-neutral", arch: "neutral", rarity: "rare", width: 2, kind: "move", type: "skill", shape: ["drop"], usedUp: true, for: ["any"], decided: "drop(1/1/2/3/4): the front foe leaves this fight and stands in the next one from its first turn, with its full health over that many; never laid in a boss's room." },
  // ADDENDUM-12 part 2 (2026-12-19; LN538, LN541, LN546): Tansy's own cards, the trader's second shelf (content/pool/
  // trader.ts): each joins two roads no card of the pool joined, at a fifth over a card's price.
  throughstone: { name: "Cairn Wall", part: "P-trader", arch: "neutral", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: [], feeds: "cairn", wall: true, fenceOnly: true, for: ["any", "cairn", "mason"], decided: "wall(2M, M), breaks; feeds cairn: a wall that is a Cairn too (the cards round, 2026-12-22)." },
  cairnhammer: { name: "Cairn Hammer", part: "P-trader", arch: "neutral", rarity: "uncommon", width: 1, kind: "edge", type: "attack", shape: ["hit", "hitPer"], fenceOnly: true, for: ["any", "cairn", "edge"], decided: "hit(front, M), hitPer(front, cairn, M): an edge, so Temper lifts it, that hits once more for M for each Cairn standing (one hit of the count, not Drive Home's separate hits)." },
  claimcairn: { name: "Digging Cairn", part: "P-trader", arch: "neutral", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["digSeam"], feeds: "cairn", fenceOnly: true, for: ["any", "cairn", "lode"], decided: "digSeam(D) at every Work; feeds cairn: a Cairn that digs, whatever covers the face (the cards round, 2026-12-22)." },
  walling: { name: "Walling Hammer", part: "P-trader", arch: "neutral", rarity: "uncommon", width: 1, kind: "edge", type: "attack", shape: ["hit", "mendWalls"], fenceOnly: true, for: ["any", "mason", "edge"], decided: "hit(front, M), mendWalls(all, M): an edge, so Temper lifts its mend too." },
  shalewall: { name: "Shale Wall", part: "P-trader", arch: "neutral", rarity: "rare", width: 1, kind: "stands", type: "skill", shape: [], feeds: "wall", wall: true, fields: ["bites"], fenceOnly: true, for: ["any", "mason", "quarry"], decided: "wall(M+2, M), bites(cracks, M): Swinging Gate's way, each foe whose hit it takes gains Cracks M." },
  mallet: { name: "Shiny Mallet", part: "P-trader", arch: "neutral", rarity: "uncommon", width: 1, kind: "edge", type: "attack", shape: ["hit", "status"], fenceOnly: true, for: ["any", "edge", "lamplight"], decided: "hit(front, M), status(lit, blinded, 1): an edge that blinds every lit foe." },
  prospector: { name: "Prospector's Lamp", part: "P-trader", arch: "neutral", rarity: "uncommon", width: 1, kind: "stands", type: "skill", shape: ["light", "digMore"], beside: true, fenceOnly: true, for: ["any", "lamplight", "lode"], decided: "light; beside the course after its Work. 2026-12-22: digMore(D): while it stands every card that digs digs D more (was seamAdd(D) once)." },
  flaws: { name: "Look for Flaws", part: "P-trader", arch: "neutral", rarity: "rare", width: 1, kind: "stands", type: "skill", shape: ["shine"], beside: true, fenceOnly: true, for: ["any", "quarry"], decided: "2026-12-24: shine(1/1/2/3/4): beside the course, and as each of her turns starts light falls on another block, until that many hits from there have each given as many Cracks as the health they took. 2026-12-22: statusPer(every, cracks, light, M): every foe gains Cracks M for each light lit (was M on every lit foe)." },
} as const satisfies Readonly<Record<string, CardSkeleton>>;

export type PoolKey = keyof typeof POOL;

/** The starter (LN109; synthesis 6): three Picks, a Mattock, a Chisel, three Braces, a Drystone Wall and a Lampstone, all stone. */
export const STARTER_DECK: readonly PoolKey[] = ["pick", "pick", "pick", "mattock", "chisel", "brace", "brace", "brace", "wall", "lamp"];

/**
 * Where a keepsake acts: one of core's passives (`core:<trigger or economy>`), or the point where a module reads it by
 * its id (`course@<point>` in mechanics/course/keepsakes.ts, `noise@<point>` in mechanics/noise/, `run@<point>` where the
 * run's chassis reads it, waiting on its ask).
 */
export type KeepsakeHook =
  | `core:${"encounterStart" | "caseClosed" | "enemyDefeated" | "economy"}`
  | `course@${KeepsakePoint}`
  | `noise@${"mark" | "arrivalFelled" | "actCount" | "told" | "ring"}`
  | `run@${"actOpen" | "offer" | "door" | "rest" | "fence"}`;

/** One keepsake of the decided pool. Its words come from data (T10): a test plays it and reads them (ask A3-relic-words). */
export type KeepsakeSkeleton = {
  readonly name: string;
  readonly part: Part;
  /** `fence` is Tansy's counter. */
  readonly rarity: RelicRarity;
  readonly hook: KeepsakeHook;
  /** B11: it lifts this road's rule, with a price. */
  readonly road?: DelveArchetype;
  /** B1.4-risk-relics: it raises the noise's upside or softens its cost. */
  readonly risk?: true;
  /** L28: it pushes one status. */
  readonly pushes?: StatusWord;
  /** The acts that may offer it, where not all: its half of a pair that ends fights by itself is met there and the other earlier (2026-12-23). */
  readonly acts?: readonly ActNo[];
  /** L28: it pays for variety. */
  readonly variety?: true;
  readonly waits?: readonly string[];
  readonly decided: string;
};

// prettier-ignore
/** Every keepsake of the decided pool (synthesis 9): 17 common, 16 uncommon, 9 rare, 11 boss (A3 r2 fixer: Frost Wedge), 2 at Tansy's counter. */
export const KEEPSAKE_POOL = {
  feltboots: { name: "Felt Boots", part: "P-noise", rarity: "common", hook: "noise@mark", risk: true, decided: "one mark more in each fight before anything wakes (a cost softened once a fight, B13; 2026-12-22: it was that the fight's first mark wakes nothing, and in the later acts that one only stirs)" },
  crock: { name: "Bread Crock", part: "P-keepsakes", rarity: "common", hook: "core:caseClosed", decided: "mend 4 as each fight closes" },
  vest: { name: "Sheepskin Vest", part: "P-keepsakes", rarity: "common", hook: "core:encounterStart", decided: "Guard 10 as each fight opens" },
  hardhat: { name: "Hard Hat", part: "P-keepsakes", rarity: "common", hook: "course@foeSize", decided: "an unlit foe's hits deal 3 less (2026-12-22: in every act; it was the meadow's alone, then took Ravenous off the caves' night things too) 2026-12-23: and every other hit 1 less. 2026-12-24: Guard meets every foe's hit, so it gives that no more" },
  saltpouch: { name: "Deep Pocket", part: "P-keepsakes", rarity: "common", hook: "course@stay", decided: "after each Work the first card left in the hand stays there for next turn (2026-12-22)" },
  wedgebag: { name: "Bag of Wedges", part: "P-keepsakes", rarity: "common", hook: "core:encounterStart", pushes: "cracks", decided: "every foe gains Cracks 4 as each fight opens. A4 r3 (LN466, LN476): and each foe that comes in later, as it comes in (core enemyArrived)." },
  gloves: { name: "Heavy Gloves", part: "P-keepsakes", rarity: "common", hook: "core:encounterStart", pushes: "rise", decided: "Wren gains Rise 2 as each fight opens" },
  strap: { name: "Pick Strap", part: "P-keepsakes", rarity: "common", hook: "course@dig", decided: "2026-12-24: a fight's first dig also shakes 2 ore loose. Was each dig on the face, 1." },
  oresack: { name: "Ore Sack", part: "P-keepsakes", rarity: "common", hook: "course@close", risk: true, decided: "a fight won with nothing arrived pays 2 ore more 2026-12-23: and any fight won pays 1" },
  file: { name: "Keld's File", part: "P-keepsakes", rarity: "common", hook: "course@forge", decided: "raising an edge costs 1 ore less" },
  goodstone: { name: "Keld's Good Stone", part: "P-keepsakes", rarity: "common", hook: "course@bench", waits: ["A3-bench-keepsakes"], decided: "the bench's card comes a tier up" },
  apron: { name: "Leather Apron", part: "P-keepsakes", rarity: "common", hook: "course@snap", decided: "a snap deals 3 less, and so does each hit that reaches past walls (2026-12-22: a snap dealt half, and only Act 1's foes snap)" },
  stick: { name: "Notched Stick", part: "P-keepsakes", rarity: "common", hook: "run@actOpen", waits: ["A1-bread"], decided: "one bread more as each act opens" },
  pocketmirror: { name: "Pocket Mirror", part: "P-keepsakes", rarity: "common", hook: "course@reveal", decided: "the first foe each fight whose move is hidden shows it (a cost softened once a fight, B13) 2026-12-23: every foe's, on the first turn, whose hits deal 3 less" },
  coldchisel: { name: "Loose Floorboard", part: "P-keepsakes", rarity: "common", hook: "core:encounterStart", pushes: "undermined", decided: "every foe is Undermined 1 as each fight opens. A4 r3 (LN466, LN476): and each foe that comes in later, as it comes in (core enemyArrived)." },
  hobnails: { name: "Rooster", part: "P-keepsakes", rarity: "common", hook: "course@firstHand", decided: "one card more on each fight's first turn" },
  luckystone: { name: "Lucky Stone", part: "P-keepsakes", rarity: "common", hook: "run@offer", waits: ["A3-run-keepsakes"], decided: "the first card offer after a harder fight holds a rare" },
  ropebell: { name: "Rope and Bell", part: "P-noise", rarity: "uncommon", hook: "noise@arrivalFelled", risk: true, decided: "1 ore of the place's metal for each arrival felled" },
  cloth: { name: "Sacking Cloth", part: "P-noise", rarity: "uncommon", hook: "noise@actCount", risk: true, decided: "a spike's ring is not carried to the act's count 2026-12-23: and dug ore's noise at half" },
  loudhammer: { name: "Loud Hammer", part: "P-noise", rarity: "uncommon", hook: "noise@mark", risk: true, decided: "Guard 10 each time the dark hears you" },
  crackedbell: { name: "Cracked Bell", part: "P-noise", rarity: "uncommon", hook: "noise@mark", risk: true, pushes: "cracks", decided: "every foe gains Cracks 5 each time the dark hears you" },
  glowglass: { name: "Glass of Glowworms", part: "P-keepsakes", rarity: "uncommon", hook: "core:encounterStart", pushes: "blinded", decided: "every foe is Blinded 1 as each fight opens. A4 r3 (LN466, LN476): and each foe that comes in later, as it comes in (core enemyArrived)." },
  colours: { name: "Every Colour of Stone", part: "P-keepsakes", rarity: "uncommon", hook: "course@status", variety: true, decided: "a foe holding Cracks and Blinded is Undermined too 2026-12-23: every foe comes in with Cracks 2" },
  saddle: { name: "Pack Saddle", part: "P-keepsakes", rarity: "uncommon", hook: "core:economy", decided: "an offer shows one card more (offerSize +1)" },
  ledger: { name: "Tansy's Ledger", part: "P-keepsakes", rarity: "uncommon", hook: "run@door", waits: ["A3-run-keepsakes"], decided: "one removal an act costs nothing" },
  tongs: { name: "Keld's Tongs", part: "P-keepsakes", rarity: "uncommon", hook: "course@bench", waits: ["A3-bench-keepsakes"], decided: "the bench makes two cards a visit" },
  ration: { name: "Iron Ration", part: "P-keepsakes", rarity: "uncommon", hook: "run@rest", waits: ["A3-run-keepsakes"], decided: "a rest mends half again" },
  plumb: { name: "Stepping Stone", part: "P-keepsakes", rarity: "uncommon", hook: "course@workStart", decided: "the card on block 1 fires a tier higher" },
  mossy: { name: "Mossy Cairn", part: "P-keepsakes", rarity: "uncommon", hook: "course@face", decided: "a Cairn on the last block leaves the face open and digs it at every Work, as a Pick does (A3 r2 fixer, F8) 2026-12-23: and a fight's first dig is silent" },
  tooth: { name: "Trophy Tooth", part: "P-keepsakes", rarity: "uncommon", hook: "core:enemyDefeated", pushes: "rise", decided: "Wren gains Rise 1 each time a foe falls" },
  listening: { name: "Listening Stick", part: "P-noise", rarity: "uncommon", hook: "noise@told", risk: true, decided: "the rim shows the next two arrivals, each a level lower 2026-12-23: one at the first level too, with 30% less health" },
  toll: { name: "Toll Jar", part: "P-noise", rarity: "uncommon", hook: "noise@arrivalFelled", risk: true, decided: "4 gold for each level an arrival felled carried" },
  felt: { name: "Rings of Felt", part: "P-noise", rarity: "uncommon", hook: "noise@ring", risk: true, decided: "in a Work with a Muffle laid, no spike's ring is heard 2026-12-23: and each Work makes 1 noise less" },
  mallet: { name: "Cairn-Builder's Mallet", part: "P-keepsakes", rarity: "rare", hook: "course@fightStart", road: "cairn", decided: "a Cairn stands on block 1 and holds it from each fight's start (S24; B11). Its price is weak (the referee's finding 11): name one" },
  crook: { name: "Ready-Made Wall", part: "P-keepsakes", rarity: "rare", hook: "course@fightStart", decided: "a Drystone Wall stands on block 1 from each fight's start (S24)" },
  everlit: { name: "Ever-Lit Stone", part: "P-keepsakes", rarity: "rare", hook: "course@fightStart", road: "lamplight", decided: "a light stands beside the course and counts from each fight's start; it rings at every Work (B11)" },
  splitting: { name: "Splitting Wedges", part: "P-keepsakes", rarity: "rare", hook: "course@turnStart", road: "quarry", decided: "every foe with Cracks loses its Cracks in health as your turn starts too; each Work with a Cracks card laid rings once (B11) 2026-12-23: every foe comes in with Cracks 2" },
  echostone: { name: "Echo Stone", part: "P-keepsakes", rarity: "rare", hook: "course@workStart", risk: true, decided: "every card fires a tier higher for each time the dark has heard you this fight. 2026-12-22: and each Work that passes a mark wakes one more foe, from the first mark, in every act (the noise's side)" },
  stamp: { name: "Keld's Stamp", part: "P-keepsakes", rarity: "rare", hook: "course@workStart", road: "edge", decided: "your Picks are worked and no longer dig (B11). A4 r2 (LN449, LN456): your Picks fire a tier higher and no longer dig." },
  dovetail: { name: "Cairn Mortar", part: "P-keepsakes", rarity: "rare", hook: "course@count", decided: "every wall counts as a Cairn too (the cards round, 2026-12-22) 2026-12-23: and is built with half again the health" },
  box: { name: "Tinker's Box", part: "P-keepsakes", rarity: "rare", hook: "course@workStart", variety: true, acts: [2, 3], decided: "every card fires a tier higher for each different status on the front foe (L28; a bounded count, a limit that stays) 2026-12-23: from Act 2, since with Bag of Wedges, Loose Floorboard or Glass of Glowworms it lifts every card from the first turn" },
  masongloves: { name: "Stonemason's Gloves", part: "P-keepsakes", rarity: "rare", hook: "course@count", decided: "Wren has Rise 1 more for each Cairn standing 2026-12-23: and Rise 1 with none" },
  oldapron: { name: "Keld's Old Apron", part: "P-keepsakes", rarity: "boss", hook: "course@forge", decided: "the forge raises a card past its ore's metal, at twice the price" },
  heavypack: { name: "Heavy Pack", part: "P-keepsakes", rarity: "boss", hook: "course@draw", decided: "two cards more each turn; a Rubble joins the deck after each fight won" },
  masonplumb: { name: "Mason's Ladder", part: "P-keepsakes", rarity: "boss", hook: "course@count", road: "mason", decided: "Ring Wall counts from the first wall; each Fold rings twice (B11) 2026-12-23: and a card beside a wall fires a tier higher" },
  bottomless: { name: "Bottomless Sack", part: "P-keepsakes", rarity: "boss", hook: "course@seam", road: "lode", decided: "every seam holds twice its ore; every fight opens a noise level higher (B11; the noise's side: P-noise reads it by id)" },
  bargain: { name: "Night's Bargain", part: "P-keepsakes", rarity: "boss", hook: "course@workStart", decided: "every card fires a tier higher; every arrival comes two levels higher (the noise's side: P-noise reads it by id)" },
  sunstone: { name: "Sun-Stone", part: "P-keepsakes", rarity: "boss", hook: "course@fightStart", decided: "every foe is lit in every fight; every foe starts each fight with Rise 1. A4 r3 (LN466, LN476): the Rise reaches each foe that comes in later too, as it comes in (core enemyArrived); the light is the fight's, so a later foe is lit." },
  annex: { name: "Stone Annex", part: "P-keepsakes", rarity: "boss", hook: "course@fightStart", decided: "the course is two blocks longer in every fight; each Work that builds a new thing rings once" },
  bellows: { name: "Two-Headed Hammer", part: "P-keepsakes", rarity: "boss", hook: "course@temper", decided: "each Work a Temper lifts a worked edge, that edge fires again; each repeat rings. A4 r2 (LN456: it follows Temper): each edge a Temper lifts fires once more, and rings each time. 2026-12-23: and the first edge of each Work fires once more" },
  doublehook: { name: "Double Hook", part: "P-keepsakes", rarity: "boss", hook: "course@workStart", decided: "block 1 fires twice; every Work makes 1 noise" },
  heavyhammer: { name: "Heavy Hammer", part: "P-keepsakes", rarity: "boss", hook: "course@forge", decided: "every edge fires a tier higher; the forge's prices are half again" },
  // A3 r2 fixer (the referee's F7; LN362, LN340): the eleventh boss keepsake, so no boss keepsake can be counted on; the
  // quarry's road had none. It lifts the quarry's rule (B11): Cracks grow by themselves, with a ring at every Work.
  frostwedge: { name: "Frost Wedge", part: "P-keepsakes", rarity: "boss", hook: "course@turnStart", road: "quarry", decided: "as your turn starts, every foe with Cracks gains half its Cracks again; every Work rings once 2026-12-23: every foe comes in with Cracks 3" },
  scale: { name: "Pedlar's Scale", part: "P-keepsakes", rarity: "fence", hook: "run@fence", waits: ["A3-run-keepsakes"], decided: "Tansy's prices are a quarter less" },
  coin: { name: "Lucky Coin", part: "P-keepsakes", rarity: "fence", hook: "core:caseClosed", decided: "each fight won pays 10 gold more" },
} as const satisfies Readonly<Record<string, KeepsakeSkeleton>>;

export type KeepsakeKey = keyof typeof KEEPSAKE_POOL;

/** One status of the decided pool (synthesis 5): its id in the game's table and what puts it on and reads it. */
export type StatusSkeleton = {
  /** Its id in the game's table (content/statuses.ts): delve's own, or core's classic one whose behaviour it takes. */
  readonly id: string;
  readonly name: string;
  readonly behaviour: StatusBehaviour;
  readonly ticks: StatusTicks;
  readonly sparesFresh?: true;
  readonly on: "foes" | "foes and Wren";
  /** What puts it on: cards and keepsakes of the pool, and `rule`, a rule of the course that does where no card does. */
  readonly appliedBy: { readonly cards: readonly PoolKey[]; readonly keepsakes: readonly KeepsakeKey[]; readonly rule?: string };
  readonly readBy: readonly (PoolKey | KeepsakeKey)[];
  readonly decided: string;
};

/** The five statuses (synthesis 5). No status ends with the turn it is put on (L116). */
export const STATUS_POOL = {
  rise: {
    id: "rise", name: "Rise", behaviour: "hitBonus", ticks: "never", on: "foes and Wren",
    appliedBy: { cards: ["spit", "peg"], keepsakes: ["gloves", "tooth", "masongloves", "sunstone"], rule: "foes' own moves, and an arrival's level (the noise)" },
    readBy: ["drive", "landslide", "hammer", "hail", "fold", "peg"],
    decided: "kept: each hit of its owner deals 1 more a stack, for the fight; Wren's from Spit on Your Hands (core gainGrit gives the first status that adds to hits)",
  },
  ravenous: {
    id: "ravenous", name: "Ravenous", behaviour: "hitBonus", ticks: "never", on: "foes",
    appliedBy: { cards: [], keepsakes: [], rule: "the caves' dark, on an unlit night thing (the course sets and clears it; synthesis 2.11)" },
    readBy: ["lamp", "lightroom", "waymark", "glowworm", "moonstone", "niche"],
    decided: "kept as built: a foe's, which no card puts on; every light takes it off",
  },
  cracks: {
    id: "cracks", name: "Cracks", behaviour: "overTime", ticks: "never", on: "foes",
    // A4 r2 (LN452): Starter Crack, Drill the Line and Freeze and Thaw start Cracks too. A4 r3 (LN465): Cracking Hammer;
    // (LN467) Wedge Cairn, the bridge of the Cairns and the Cracks. ADDENDUM-12 (2026-12-19; LN538): the trader's Look
    // for Flaws and Shale Wall.
    appliedBy: { cards: ["wedge", "drill", "scoring", "drillline", "freezethaw", "spalling", "wedgecairn", "brittle", "faultline", "flaws", "shalewall", "split", "featherplug", "runcrack", "bar", "kit"], keepsakes: ["wedgebag", "crackedbell"] },
    readBy: ["featherplug", "split", "shatter", "runcrack", "bar", "holdsplit", "splitting", "colours"],
    decided: "its owner loses its Cracks in health as its turn starts; Guard does not stop it; it never falls by itself (L122: a damage-over-time status that carries a build). Priced at the leaf by family status, since the classic price stops at the foe's life",
  },
  undermined: {
    id: "exposed", name: "Undermined", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, on: "foes",
    appliedBy: { cards: ["adze", "sap", "findgrain"], keepsakes: ["coldchisel", "colours"] },
    readBy: ["sap", "box"],
    decided: "hits on it deal half again, for as many of its turns as its stacks; spares a fresh stack (L116); core's classic exposed, which the leaf reads",
  },
  blinded: {
    id: "shaken", name: "Blinded", behaviour: "dealsLess", ticks: "sideEnd", sparesFresh: true, on: "foes",
    // ADDENDUM-12 (2026-12-19; LN538): the trader's Shiny Mallet.
    appliedBy: { cards: ["moonstone", "noon", "penin", "mallet"], keepsakes: ["glowglass"] },
    readBy: ["dazzle", "box", "colours"],
    decided: "its hits deal a third less, for as many of its turns as its stacks; spares a fresh stack (L116); core's classic shaken, which the leaf reads",
  },
} as const satisfies Readonly<Record<StatusWord | "ravenous", StatusSkeleton>>;

/**
 * Each archetype's road (synthesis 10.1; L124, B5.24-routes): its scaler, the count it reads, which the player lays (Temper the turns it stands, 2026-12-23), and
 * the partners of its kind its best deck holds. `scales.ts` `SCALES[count]` is the word the scaler's `scales` names.
 */
export type RoadSkeleton = { readonly scaler: PoolKey; readonly count: Exclude<Count, "own"> | "turns"; readonly partners: readonly PoolKey[] };

export const ROAD_POOL = {
  // A4 r3 (LN467): Wedge Cairn, a Cairn that cracks, is a partner of Drive Home and of Crack It Open.
  cairn: { scaler: "drive", count: "cairn", partners: ["cairn", "waymark", "standing", "wedgecairn", "heaped", "foot"] },
  mason: { scaler: "fold", count: "wall", partners: ["wall", "turf", "hurdle", "rampart"] },
  // A3 r2 fixer (the referee's F11): the Anvil, a maker that stands (bold R2), is a partner of Temper's.
  edge: { scaler: "temper", count: "turns", partners: ["hone", "mark", "drawedge", "edgeonedge", "heirloom", "anvil"] },
  lamplight: { scaler: "lightroom", count: "light", partners: ["lamp", "glowworm", "moonstone", "niche", "waymark"] },
  // LN167 R5: the ore dug beyond the seam's own; 2026-12-22: and each ore dug in its Work, so a Deep Drill on the face feeds
  // it. A3 r2 fixer (F11): Ore Cart's ore is no count's (ops/dig.ts `extra`), so it is no partner of Burst the Vein's.
  lode: { scaler: "burst", count: "oreBeyond", partners: ["follow", "gad", "auger", "lode", "motherlode"] },
  // A4 r2 (LN452): the new starters of Cracks are Crack It Open's partners too.
  quarry: { scaler: "featherplug", count: "cracksFront", partners: ["wedge", "drill", "scoring", "drillline", "freezethaw", "wedgecairn", "brittle"] },
} as const satisfies Readonly<Record<DelveArchetype, RoadSkeleton>>;

/**
 * The run's rules the pool sets (synthesis 6; P-rules builds them): the first morning's list of the six roads' scalers,
 * of which the run draws three (B10; ask A3-seeds, A3 r2), each with one of its partners, Keld's bench, and the offers' draft. Odds are basis points of 10000, as core's economy holds them.
 */
export const RUN_POOL = {
  seeds: ["drive", "fold", "temper", "lightroom", "burst", "featherplug"],
  seedsDraw: 3,
  // 2026-12-22 (BRIEF 5.95): the cards that feed each scaler, one of which the run lays out with it.
  partners: {
    drive: ["foot", "wedgecairn", "cairn"],
    fold: ["turf", "hurdle", "gatepost"],
    temper: ["drill", "drawedge", "adze"],
    lightroom: ["glowworm", "moonstone", "niche"],
    burst: ["auger", "follow", "motherlode"],
    featherplug: ["wedge", "drill", "scoring"],
  },
  bench: ["cairn", "wall", "lamp"],
  offers: {
    normal: { common: 5500, uncommon: 3700, rare: 800 },
    elite: { common: 3000, uncommon: 5000, rare: 2000 },
    eliteRelicOffer: 2,
    bossRaresOnly: true,
    rarePity: { start: 0, perCommon: 100 },
    upgradedOfferByAct: [0, 2500, 5000],
    // ADDENDUM-12 part 2 (2026-12-19; LN538, LN541): Spire's shop, five cards and three keepsakes (content/index.ts).
    fence: { cards: 4, relics: 3 },
  },
} as const;

/** One part of the author round: the paths it alone writes, and what it builds. */
export type PartSkeleton = { readonly paths: readonly string[]; readonly builds: string };

/**
 * The split (A3.contract.md): parts that share no file, one an archetype or a kind. Paths are from the repository root;
 * a folder ends in `/**`. Every path no part names is the contract's or another stage's: the integrator alone changes
 * it. test/pool/contract.test.ts holds that no two parts share a path and that every card's and keepsake's part is here.
 */
export const PARTS: Readonly<Record<Part, PartSkeleton>> = {
  "P-roads": {
    paths: [
      "yard/games/delve/mechanics/course/work.ts",
      "yard/games/delve/mechanics/course/standing.ts",
      "yard/games/delve/mechanics/course/value.ts",
      "yard/games/delve/mechanics/course/words.ts",
      "yard/games/delve/mechanics/course/scales.ts",
      "yard/games/delve/mechanics/course/tuning.ts",
      "yard/games/delve/mechanics/course/data.ts",
      "yard/games/delve/mechanics/course/tiers.ts",
      "yard/games/delve/client/*.tsx",
      "yard/games/delve/client/intro.ts",
      "yard/games/delve/client/test/beats.test.tsx",
      "yard/games/delve/client/test/engine.test.tsx",
      "yard/games/delve/client/test/facts.test.tsx",
      "yard/games/delve/client/test/fight.test.tsx",
      "yard/games/delve/client/test/first-fight.tsx",
      "yard/games/delve/client/test/light-leaves.test.tsx",
      "yard/games/delve/client/test/look.test.tsx",
      "yard/games/delve/client/test/map-run.test.tsx",
      "yard/games/delve/client/test/one-way.test.tsx",
      "yard/games/delve/client/test/pages.test.tsx",
      "yard/games/delve/client/test/rendered.test.tsx",
      "yard/games/delve/client/test/run-page.test.tsx",
      "yard/games/delve/client/test/tips.test.tsx",
      "yard/games/delve/client/test/tsconfig.json",
      "yard/games/delve/client/test/words.test.tsx",
      "yard/games/delve/test/work.test.ts",
      "yard/games/delve/test/course.test.ts",
      "yard/games/delve/test/course-check.test.ts",
      "yard/games/delve/test/value.test.ts",
      "yard/games/delve/test/words.test.ts",
      "yard/games/delve/test/scales.test.ts",
      "yard/games/delve/test/row.test.ts",
      "yard/games/delve/test/first-minute.test.ts",
      "yard/games/delve/test/first-minute.soak.test.ts",
      "yard/games/delve/test/pair.test.ts",
      "yard/games/delve/test/forks.test.ts",
      "yard/games/delve/test/variants.test.ts",
      "yard/games/delve/test/probes-findings.test.ts",
      "yard/games/delve/test/probes-r2.test.ts",
      "yard/games/delve/test/probes-r3.test.ts",
      "yard/games/delve/test/probes-r6.test.ts",
      "yard/games/delve/test/probes-r8.test.ts",
      "yard/games/delve/test/probes-r9.test.ts",
      "yard/games/delve/test/probes-r10.test.ts",
      "yard/games/delve/test/helpers/**",
      "yard/games/delve/test/fixtures/**",
      "yard/games/delve/test/pool/roads.test.ts",
    ],
    builds:
      "the Work's own rules the pool changes, on the ops the course fired before it: B1 Temper (stands on its block, lifts to its right, no wait, every Temper counting, LN167 R1's switches and arms), B2 Drive Home's separate hits, caps 1 (no top to the course: work.ts's widen, data.ts's width check, the client's layout), 3, 4 and 5 (temperCopies, foldCopies), 8 (the leaf's EDGES_A_WORK and WORKED_A_ROW), S16 (WallData fall, bites, guards, healthPer in a wall's fire), S38 (a hit's overflow), the leaf's road terms and words for each, and every existing card's line on the client",
  },
  "P-rules": {
    paths: [
      "yard/games/delve/mechanics/course/index.ts",
      "yard/games/delve/mechanics/course/forecast.ts",
      "yard/games/delve/mechanics/course/forge.ts",
      "yard/games/delve/mechanics/course/row.ts",
      "yard/games/delve/mechanics/course/port.ts",
      "yard/games/delve/content/index.ts",
      "yard/games/delve/content/seeds.ts",
      "yard/games/delve/content/map.ts",
      "yard/games/delve/content/words.ts",
      "yard/games/delve/content/pool/starter.ts",
      "yard/games/delve/examples/**",
      "yard/games/delve/players/**",
      "yard/games/delve/variants/**",
      "yard/games/delve/test/game.test.ts",
      "yard/games/delve/test/game.soak.test.ts",
      "yard/games/delve/test/map.test.ts",
      "yard/games/delve/test/runs.test.ts",
      "yard/games/delve/test/pack.test.ts",
      "yard/games/delve/test/kit.test.ts",
      "yard/games/delve/test/plain-pay.test.ts",
      "yard/games/delve/test/ends.test.ts",
      "yard/games/delve/test/pilot.test.ts",
      "yard/games/delve/test/story.test.ts",
      "yard/games/delve/test/threads.test.ts",
      "yard/games/delve/test/rules.test.ts",
      "yard/games/delve/test/examples.test.ts",
      "yard/games/delve/test/promises.test.ts",
      "yard/games/delve/test/probes-r4.test.ts",
      "yard/games/delve/test/pool/rules.test.ts",
    ],
    builds:
      "the run's rules the pool sets: the starter's kinds at rarity starter (LN77), caps 2 and 9 (the hand's ten, plays a turn), B12's distinct-reward draw (drawPerFound), the offers, the rare's pity and a boss's rares (B5.14-rarity-boss), Keld's bench, the seeds until ask A3-seeds, Pack Saddle's offerSize, the keepsakes wired into the content (relics) and the course's call of each keepsake hook (../keepsakes.ts), a Rubble's draw, the forge's forgeStep and forgeFree, and the players' fit and decks for the pool (LN166)",
  },
  "P-counts": {
    paths: ["yard/games/delve/mechanics/course/ops/counts.ts", "yard/games/delve/client/ops/counts.tsx", "yard/games/delve/test/pool/counts.test.ts"],
    builds: "every count the pool reads (S10 lights set this fight, on the course and beside it; feedsAs; S12 countDouble; oreBeyond, marks, foes, statuses, kinds, cracksFront) and the ops tierPer, countDouble, guardPer, guardRise",
  },
  "P-cairn": {
    paths: ["yard/games/delve/content/pool/cairn.ts", "yard/games/delve/mechanics/course/ops/stones.ts", "yard/games/delve/client/ops/stones.tsx", "yard/games/delve/test/pool/cairn.test.ts"],
    builds: "the cairn road's cards and Landslide's cairnfall (S23)",
  },
  "P-mason": {
    paths: ["yard/games/delve/content/pool/mason.ts", "yard/games/delve/mechanics/course/ops/walls.ts", "yard/games/delve/client/ops/walls.tsx", "yard/games/delve/test/pool/mason.test.ts"],
    builds: "the mason road's cards and the ops mendWalls, robWalls, unbatter, hitBack, strikeOff, rebuild, stagger and packWalls (S17 to S19; the cards round of 2026-12-22)",
  },
  "P-edge": {
    paths: ["yard/games/delve/content/pool/edge.ts", "yard/games/delve/mechanics/course/ops/edges.ts", "yard/games/delve/client/ops/edges.tsx", "yard/games/delve/test/pool/edge.test.ts"],
    builds: "the smith's cards (Temper's data as B1 decides), the ops tierKeep, edgesFromHand, asHigh (S15; A4 r2, LN456; 2026-12-22), edgesOn, countEdges and keptTiers, and Keld's Heirloom's forgeStep",
  },
  "P-lamplight": {
    paths: ["yard/games/delve/content/pool/lamplight.ts", "yard/games/delve/mechanics/course/ops/lights.ts", "yard/games/delve/client/ops/lights.tsx", "yard/games/delve/test/pool/lamplight.test.ts"],
    builds: "the lamplight road's cards (Light the Room as B3 decides, LN167 R2) and the ops spread and reveal (S35, S39), with the port's reveal",
  },
  "P-lode": {
    paths: ["yard/games/delve/content/pool/lode.ts", "yard/games/delve/mechanics/course/ops/dig.ts", "yard/games/delve/client/ops/dig.tsx", "yard/games/delve/test/pool/lode.test.ts"],
    builds: "the lode road's cards, the dig and the ops faceAt, digAll, seamAdd, oreExtra, oreAgain (S25 to S31: deep, onFace), and the ore beyond the seam's own (LN167 R5)",
  },
  "P-quarry": {
    paths: ["yard/games/delve/content/pool/quarry.ts", "yard/games/delve/content/statuses.ts", "yard/games/delve/mechanics/course/ops/status.ts", "yard/games/delve/client/ops/status.tsx", "yard/games/delve/mechanics/course/ops/blocks.ts", "yard/games/delve/client/ops/blocks.tsx", "yard/games/delve/test/pool/quarry.test.ts"],
    builds: "the quarry road's cards, the five statuses' table (Cracks, Undermined, Blinded with Rise and Ravenous), the status ops S1 to S8 with the port's status verbs, and what a block can carry (ops marks, drill, shine, freeze; 2026-12-24)",
  },
  "P-neutral": {
    paths: ["yard/games/delve/content/pool/neutral.ts", "yard/games/delve/mechanics/course/ops/row.ts", "yard/games/delve/client/ops/row.tsx", "yard/games/delve/test/pool/neutral.test.ts"],
    builds: "the neutral cards and the ops on the row and the run (S32 to S34, S37, S39's pull, S40, S41, S45), with the port's row verbs and Long Shift's second fire",
  },
  "P-noise": {
    paths: ["yard/games/delve/mechanics/noise/**", "yard/games/delve/mechanics/course/ops/noise.ts", "yard/games/delve/client/ops/noise.tsx", "yard/games/delve/test/noise.test.ts", "yard/games/delve/test/pool/noise.test.ts"],
    builds: "the ops repeat, noise, hush (S36, S42, S43), the port's marks, hush and arrived, the noise keepsakes' hooks, and the noise's side of Bottomless Sack and Night's Bargain",
  },
  // ADDENDUM-12 part 2 (2026-12-19; LN538): Tansy's own cards, the trader's second shelf, out of the course's own ops.
  "P-trader": {
    paths: ["yard/games/delve/content/pool/trader.ts", "yard/games/delve/test/pool/trader.test.ts"],
    builds: "the trader's second shelf: eight cards no fight offers, each joining two roads no card of the pool joined",
  },
  "P-keepsakes": {
    paths: ["yard/games/delve/content/keepsakes/**", "yard/games/delve/mechanics/course/keepsakes.ts", "yard/games/delve/test/pool/keepsakes.test.ts"],
    builds: "every keepsake but the noise's as a RelicDef with words from data (T10), and the course's keepsake hooks (S24's things standing at a fight's start among them)",
  },
};
