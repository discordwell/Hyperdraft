// What an end of the turn takes of her, cause by cause, as the page says it: over each foe what his blows come to, on the
// button what else comes, and nothing twice (docs/yard/only-skating/frame.md, "What a turn costs her"). So anybody can add it up:
//
//   what an end takes = the blows over the foes + the other parts − her Block.
//
// Each stands before her Block. What her Block does not stop is a part of its own (`through`), and where her Block holds all
// that it does stop, those splashes lie pale: what still shines is what she loses. turn.tsx reads a bill off the end's own step.

import type { EnemyUid } from "../../../packages/core/src/index.ts";
import type { Kind, Towed, Wants } from "../mechanics/types.ts";

/**
 * What takes of her beside the blows of their turn, or gives her something back: they close in, she falls off, a Grip keeps
 * her on, what Dead Hang held comes down, the place's price, a hit back at once by the place or by the man she lands on, the hit of one who steps in as he comes, what
 * a card or a part of hers asks, health she gets back, Block that only comes with the end itself, and Block it costs her first;
 * the points of her line that go before her health does (Crumple Zone); a card that is better for good by it (One of These
 * Days); a hit that whoever hangs on her Tow Rope takes for her; the least the Receiver asks of her as her next turn starts; and the energy that turn begins with, where that is less than she has every turn. `hits`: the blow of one who has
 * another over him, on LAND alone (costs.ts); in a bill it is one of its `blows`. `blow`: so is this, the one that riding
 * brings where every LAND has the number of the one that comes after it, on RIDE ON alone.
 */
export type PartWhy = "blow" | "hits" | "closes" | "falls" | "grip" | "hangs" | "place" | "strikes" | "enters" | "asks" | "mends" | "block" | "bares" | "line" | "tows" | "learns" | "wants" | "energy";
/** `n` of it, before her Block. `through`: her Block does not stop it. `usual`: of energy, what every turn begins with. `spares`: how much of their hits the points of her line keep off her. `name` and `art`: the card or the part of hers that asks; `god`: its god's sign stands for a gift, as on the kerb; `fixed`: a fixed card, whose picture bears its +; `foe`: one of theirs who has his price; `says`: a hit back that is the place's own rule, in its sentence, which stands in bone, as what somebody does. */
export type BillPart = { readonly why: PartWhy; readonly n: number; readonly through?: true; readonly usual?: number; readonly spares?: number; readonly name?: string; /** The foe who takes it for her, whose head is its sign. */ readonly head?: string; readonly art?: string; readonly god?: Kind; readonly fixed?: true; readonly foe?: true; /** What the only one who stands does as the others would close in (mechanics/line/in-place.ts `closes`). */ readonly by?: string; readonly says?: string; /** It is all she would have then. */ readonly fatal?: true; /** So it is, and Bail Money has her stand up at so much. */ readonly stands?: number };
/** One foe's blows of the turn together, null where his move is hidden. */
export type Blow = { readonly uid: number; readonly n: number | null };
export type Bill = { readonly blows: readonly Blow[]; readonly parts: readonly BillPart[] };

/** Those that give, or keep: a number of these is hers, and takes nothing. */
export const GIVES: ReadonlySet<PartWhy> = new Set(["grip", "mends", "block", "line", "tows"]);
/** Those that are Block, and no health. */
const BLOCK: ReadonlySet<PartWhy> = new Set(["block", "bares"]);

/** Neither health nor Block, or none of this turn's: no sum of a bill counts it. */
const counts = (p: BillPart): boolean => p.why !== "energy" && p.why !== "learns" && p.why !== "wants";

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const of = (b: Bill, what: (p: BillPart) => boolean): number => sum(b.parts.filter((p) => counts(p) && what(p)).map((p) => p.n));
/** All that her Block meets. */
export const metByBlock = (b: Bill): number => sum(b.blows.map((x) => x.n ?? 0)) + of(b, (p) => !GIVES.has(p.why) && !BLOCK.has(p.why) && p.through !== true);
/** The Block that stands against it, of so much now. */
export const stands = (b: Bill, block: number): number => Math.max(0, block + of(b, (p) => p.why === "block") - of(b, (p) => p.why === "bares"));
/** What her line takes of it in her place, past her Block. */
export const spared = (b: Bill): number => sum(b.parts.map((p) => p.spares ?? 0));
/** What an end comes to with so much Block: what she loses, or below 0 what she gets back. */
export const comesTo = (b: Bill, block: number): number => Math.max(0, metByBlock(b) - stands(b, block) - spared(b)) + of(b, (p) => p.through === true) - of(b, (p) => p.why === "mends");
/** Whether her Block, and her line behind it, hold all that they meet: those splashes lie pale then. */
export const heldByBlock = (b: Bill, block: number): boolean => metByBlock(b) > 0 && metByBlock(b) <= stands(b, block) + spared(b);

/** A bill as the numbers of a page that a card can change (would.ts `EndNumbers`): each cause by its own name, so that two ways it could go are met cause by cause. */
export type BillNumbers = { readonly blows: Readonly<Record<string, number | null>>; readonly parts: Readonly<Record<string, BillPart>> };
export const partKey = (p: BillPart): string => `${p.why}:${p.name ?? ""}`;
export const billNumbers = (b: Bill): BillNumbers => ({ blows: Object.fromEntries(b.blows.map((x) => [x.uid, x.n])), parts: Object.fromEntries(b.parts.map((p) => [partKey(p), p])) });

/** What the step of an end counted while it was read (turn.tsx). */
export class Counted {
  readonly parts: BillPart[] = [];
  /** All hits that met her Block, and what the end gave her of it before their turn was over. */
  private met = 0;
  private gave = 0;
  private stopped = 0;
  private went = 0;

  add(p: BillPart): void {
    const at = this.parts.findIndex((x) => x.why === p.why && x.name === p.name && x.through === p.through);
    if (at < 0) this.parts.push(p);
    else this.parts[at] = { ...this.parts[at]!, n: this.parts[at]!.n + p.n, ...(p.spares === undefined ? {} : { spares: (this.parts[at]!.spares ?? 0) + p.spares }) };
  }
  /** A hit on her: `theirs`, one of the blows that stand over the foes. */
  hit(why: PartWhy | "theirs", amount: number, absorbed: number): void {
    this.met += amount;
    this.stopped += absorbed;
    if (why !== "theirs" && amount > 0) this.add({ why, n: amount });
  }
  /** Of the hit just counted, as much as her line took in her place, and the points that went for it. */
  line(why: PartWhy | "theirs", spares: number, n: number): void {
    this.hit(why, spares, 0);
    this.add({ why: "line", n, spares });
  }
  /** A hit somebody else took whole, before it met her Block. */
  tows(why: PartWhy | "theirs", n: number, by: Towed): void {
    if (why !== "theirs") this.add({ why, n });
    this.add({ why: "tows", n, spares: n, name: by.name, head: by.enemy });
  }
  /** Her Block goes up, or down (by a hit too). */
  block(n: number): void {
    if (n > 0) this.gave += n;
    else this.went -= n;
  }
  /**
   * The bill, for so much Block as the page shows now. What the end itself does to her Block is on it where that changes
   * what she loses: all of it where that adds up, else as much as makes the difference (it came after a blow).
   */
  bill(blows: readonly Blow[], block: number): Bill {
    const more = this.stopped - Math.min(block, this.met), bared = this.went - this.stopped;
    const adds = (n: number): boolean => Math.max(0, this.met - Math.max(0, block + n)) === this.met - this.stopped;
    const does: readonly BillPart[] = more === 0 ? [] : more > 0 ? [{ why: "block", n: adds(this.gave) ? this.gave : more }] : [{ why: "bares", n: adds(-bared) ? bared : block - this.stopped }];
    return { blows, parts: [...this.parts, ...does] };
  }
}

/** The same with the Grip a ride costs her in a wipe-out's place. */
export const withGrip = (b: Bill, grip: number): Bill => (grip === 0 ? b : { ...b, parts: [...b.parts, { why: "grip", n: grip }] });

/** The same with a fall in it that takes no health. */
export const withFall = (b: Bill, falls: boolean): Bill => (!falls || b.parts.some((p) => p.why === "falls") ? b : { ...b, parts: [...b.parts, { why: "falls", n: 0, through: true }] });

/** The same with the energy her next turn begins with, whatever takes of it, where that is less than usual. */
export const withEnergy = (b: Bill, begins: number, usual: number): Bill => (begins >= usual ? b : { ...b, parts: [...b.parts, { why: "energy", n: begins, usual, through: true }] });

/** The same with what the Receiver asks for as her next turn starts. */
export const withWants = (b: Bill, wants: Wants | undefined): Bill => (wants === undefined ? b : { ...b, parts: [...b.parts, { why: "wants", n: wants.n, through: true, ...(wants.fatal ? { fatal: true as const } : {}), ...(wants.stands === undefined ? {} : { stands: wants.stands }) }] });

/** The blows of a plan's foes, by uid, in the order they act. */
export const blowsOf = (actors: readonly { readonly uid: EnemyUid | null; readonly hits: number; readonly unknown: boolean; readonly justIn: boolean }[]): readonly Blow[] =>
  actors.flatMap((a) => (a.uid === null || a.justIn || (a.hits === 0 && !a.unknown) ? [] : [{ uid: a.uid as number, n: a.unknown ? null : a.hits }]));
