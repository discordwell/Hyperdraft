// How many strands of his fur a page draws: what its device begins with, and less where the page then turns out slow. It only
// ever goes down, is settled within the first seconds he is seen, and holds from then on for as long as the page is open.

/** So many strands, from all of them to none, where his skin's own painted fur stands alone. */
export const STEPS = [80_000, 30_000, 10_000, 0] as const;

/** A page is slow where the middle one of so many of its frames took longer than that, ms, so many times over. */
const FRAMES = 30, SLOW = 21, TIMES = 2;
/** After so many windows of frames that were quick it is asked no more. */
const SETTLED = 4;
/**
 * A frame as long as that, ms, is none to measure by: the page was away, or something was read in. So many of them with no
 * other between are a device that can't draw him so at all, and it goes to none at once. Regression (2026-12-24): such
 * frames were left out, so where every one of them took 4 s he kept all his strands for as long as the page was open.
 */
const STUCK = 400, STUCK_TIMES = 3;

export type Pace = {
  readonly many: number;
  /** One more frame of the page took so long, ms, with him drawn in it; whether it wants to hear of more. */
  readonly saw: (ms: number) => boolean;
};
export function paceOf(from = 0): Pace {
  let step = from, slow = 0, quick = 0, stuck = 0, frames: number[] = [];
  return {
    get many() { return STEPS[step]!; },
    saw(ms) {
      if (step === STEPS.length - 1 || quick >= SETTLED) return false;
      if (ms >= STUCK) {
        if (++stuck < STUCK_TIMES) return true;
        step = STEPS.length - 1;
        return false;
      }
      stuck = 0;
      frames.push(ms);
      if (frames.length < FRAMES) return true;
      const middle = frames.sort((a, b) => a - b)[FRAMES >> 1]!;
      frames = [];
      if (middle <= SLOW) { slow = 0; quick++; return quick < SETTLED; }
      quick = 0;
      if (++slow < TIMES) return true;
      slow = 0;
      step++;
      return step < STEPS.length - 1;
    },
  };
}

/** What a picture that is drawn once and stands still gets, the same on a hand's screen, which shows it small, and where the device is `poor`. */
const FINEST = { desk: 110_000, hand: 40_000, poor: 10_000 } as const;
/**
 * Two such pictures running that took a second or more each are a device without a graphics card: those to come get fewer
 * strands, and in a fight he begins with none. Regression (2026-12-24): each took 3.5 s there, some hundred of them from the
 * title on, and the page stood still for as long.
 */
const POOR = 1000, POOR_TIMES = 2;
/**
 * For whoever looks at him in a browser without a graphics card: `?fur=all` keeps all of it, `?fur=none` begins with none. And
 * a held page (`&frozen=1`) keeps what it begins with, so that a picture of it is the same whenever it is taken.
 */
const asked = new URLSearchParams(globalThis.location?.search ?? ""), KEEPS = asked.has("fur") || asked.has("frozen");
let took = 0, poor = asked.get("fur") === "none";
const onHand = (): boolean => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
let page: Pace | null = null, last = 0, drawn = 0, more = !KEEPS;
export const finest = (): number => (poor ? FINEST.poor : onHand() ? FINEST.hand : FINEST.desk);
/** A picture of him that stands still was so long in the drawing, ms, once those before it were done. */
export function pictureTook(ms: number): void {
  took = ms >= POOR ? took + 1 : 0;
  if (took >= POOR_TIMES && !KEEPS) poor = true;
}
/** How many strands this device begins with: as many are laid out, and fewer are the first of them. */
export const beginsWith = (): number => STEPS[onHand() ? 1 : 0];
/** How many this page draws by now. */
export const manyNow = (): number => (page ??= paceOf(poor ? STEPS.length - 1 : onHand() ? 1 : 0)).many;
/** A stage at rest draws him in every second or third frame. After so many without him nobody looks at the frames any more. */
const RESTS = 6;
/** He was drawn once more: has the page's frames looked at until it is settled how many strands it can draw. */
export function sawHim(): void {
  const waits = drawn === 0;
  drawn = RESTS;
  if (!waits || !more || typeof requestAnimationFrame !== "function") return;
  last = 0;
  requestAnimationFrame(look);
}
function look(now: number): void {
  const long = now - last;
  // Only frames in which he was drawn say what he costs.
  if (last > 0 && drawn >= RESTS - 1 && !document.hidden) { manyNow(); more = page!.saw(long); }
  last = now;
  drawn = more ? drawn - 1 : 0;
  if (drawn > 0) requestAnimationFrame(look);
}
