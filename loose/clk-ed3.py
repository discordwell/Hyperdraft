p='strike.ts'; s=open(p).read()
a=s.index("export interface Aim {"); b=s.index("/** Who is hit: pressed flat")
new = '''export interface Aim {
  /** 1: it looks to the right. */
  way: 1 | -1;
  /** From where it stands to where it hits, in px. One that shoots goes there first, out of the crowd. */
  go: number;
  goY: number;
  /** One unit of the hall, in px; half of one on a phone. */
  u: number;
  /** So much larger than at home it is at the contact. */
  grown?: number;
  /** Ms before the clock begins that it sets out: one of a row, while others still strike. */
  lead?: number;
}

const SPEEDS_UP = 'cubic-bezier(.6, 0, 1, .7)', LETS_GO = 'cubic-bezier(.1, .8, .3, 1)', SETTLES = 'cubic-bezier(.4, 0, .3, 1)', RUNS = 'cubic-bezier(.35, .1, .75, .8)';

/** What it looks like after so many ms, and how much of its growing is done. */
type Frame = [ms: number, x: number, y: number, turn: number, easing?: string, scale?: string, grows?: number];
/** From ms and what it looks like then to what a browser plays. */
const played = (ends: number, frames: Frame[], grown = 1): Keyframe[] =>
  frames.map(([ms, x, y, turn, easing, scale = '1', grows = 0]) => ({
    offset: Math.min(1, ms / ends), translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, rotate: `${turn.toFixed(1)}deg`,
    scale: grown === 1 ? scale : scale.split(' ').map((k) => (Number(k) * (1 + (grown - 1) * grows)).toFixed(3)).join(' '), easing: easing ?? 'linear',
  }));

/** When a shot leaves: a gun fires as soon as it has drawn back, a mortar's shell is longer in the air. */
export const fires = (style: Style, { winds }: Clock): number => (style === 'lob' ? winds * 0.45 : winds);
export const isShot = (style: Style): boolean => style === 'gun' || style === 'lob';
/** Before everybody else for as long as it is out; the next one that comes goes before one that walks home. */
export const inFront = (row: number): Keyframe[] => [{ zIndex: 990 }, { zIndex: 989, offset: 0.55 }, { zIndex: 980, offset: 0.9 }, { zIndex: row }];

export function strike(style: Style, clock: Clock, { way, go, goY, u, grown = 1, lead = 0 }: Aim): Keyframe[] {
  const hits = clock.hits + lead, gives = clock.gives + lead, ends = clock.ends + lead, back = -way * u, left = ends - gives;
  const winds = lead && !isShot(style) ? Math.min(130, hits * 0.28) : clock.winds + lead, frames = (all: Frame[]) => played(ends, all, grown);
  // Far off, one sees it come: over the line in one long leap, and large already.
  const comes: Frame[] = Math.abs(go) > 300 * u ? [[winds + (hits - winds) * 0.56, go * 0.47, goY * 0.47 - 40 * u, way * 7, RUNS, '.98 1.03', 0.8]] : [], off = comes.length ? RUNS : SPEEDS_UP;
  switch (style) {
    case 'gun': case 'lob': { // out of the crowd, if it stands in one, and home again when it has fired
      const out = lead || Math.min(clock.winds * 0.6, 110), stands: Frame[] = go || goY || grown > 1.02 ? [[0, 0, 0, 0, SETTLES], [out * 0.5, go * 0.5, goY * 0.5 - (go ? 20 : 0) * u, way * 4, SETTLES, '1', 0.6], [out, go, goY, 0, LETS_GO, '1', 1]] : [[0, 0, 0, 0, LETS_GO]];
      return frames(style === 'gun' ? [...stands, // braced, then thrown back by its own shot
        [winds, go + back * 10, goY + 5 * u, -way * 2, LETS_GO, '1 .97', 1], [hits, go + back * 58, goY, -way * 8, SETTLES, '1', 1], [gives + left * 0.3, go + back * 30, goY, -way * 3, SETTLES, '1', 1], [ends, 0, 0, 0]]
        : [...stands, // down on its knees under the shot
          [lead + clock.winds * 0.62, go + back * 8, goY + 6 * u, -way * 6, LETS_GO, '1.03 .92', 1], [winds, go + back * 18, goY + 14 * u, -way * 9, SETTLES, '1.05 .9', 1], [gives, go + back * 6, goY, 0, SETTLES, '1', 1], [ends, 0, 0, 0]]);
    }
    case 'lance': return frames([ // drawn far back, thrust in, held there, torn out
      [0, 0, 0, 0, LETS_GO], [winds, back * 84, 2 * u, way * 3, off, '.96 1.02', 0.16], ...comes, [hits, go * 1.1, goY, way * 5, 'linear', '1.09 .96', 1], [gives + left * 0.22, go * 1.13, goY, way * 6, SETTLES, '1.06 .97', 1], [ends, 0, 0, 0]]);
    case 'saw': return frames([ // leaned on, and shaken by its own blade for as long as it cuts
      [0, 0, 0, 0, LETS_GO], [winds, back * 46, 0, -way * 8, off, '1', 0.16], ...comes, [hits, go, goY, way * 8, 'linear', '1', 1], [gives, go + 5 * way * u, goY, way * 10, 'linear', '1', 1],
      ...[0.08, 0.16, 0.24, 0.32].map((k, i): Frame => [gives + left * k, go + (i % 2 ? 9 : -8) * u, goY + (i % 2 ? -5 : 4) * u, way * (i % 2 ? 11 : 6), i === 3 ? SETTLES : undefined, '1', 1]), [ends, 0, 0, 0]]);
    case 'buzz': return frames([ // crouched, a hop onto the other, and a shiver of current
      [0, 0, 0, 0, LETS_GO], [winds * 0.7, back * 12, 6 * u, 0, LETS_GO, '1.1 .84', 0.1], ...(comes.length ? comes : [[winds, go * 0.4, goY * 0.4 - 90 * u, way * 10, SPEEDS_UP, '.94 1.08', 0.6] as Frame]), [hits, go, goY - 12 * u, way * 4, 'linear', '1.08 .92', 1],
      ...[0.1, 0.18, 0.26, 0.34].map((k, i): Frame => [gives + left * k, go + (i % 2 ? 6 : -6) * u, goY - 10 * u, 0, i === 3 ? SETTLES : undefined, '1', 1]), [ends, 0, 0, 0]]);
    default: return frames([ // back on its heels, then its whole weight, and thrown off by the blow
      [0, 0, 0, 0, LETS_GO], [winds, back * 60, 0, -way * 7, off, '.97 1.02', 0.16], ...comes, [hits, go, goY, way * 8, 'linear', '1.06 .97', 1], [gives, go, goY, way * 8, LETS_GO, '1.06 .97', 1], [gives + left * 0.25, go + back * 46, goY * 0.8 - 12 * u, -way * 4, SETTLES, '1', 0.94], [ends, 0, 0, 0]]);
  }
}

'''
s=s[:a]+new+s[b:]
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""export function recoil(clock: Clock, { way, u, force, from = clock.hits, gives = clock.gives }: { way: 1 | -1; u: number; force: number; from?: number; gives?: number }): Keyframe[] {
  const k = 0.35 + Math.min(1.15, force * 0.075), left = clock.ends - gives;
  return played(clock, [
    [0, 0, 0, 0], [from, 0, 0, 0], [from + 1, way * 9 * k * u, 0, way * 1.5 * k, 'linear', `${(1 - 0.07 * k).toFixed(3)} ${(1 + 0.03 * k).toFixed(3)}`], [gives, way * 9 * k * u, 0, way * 1.5 * k, LETS_GO, `${(1 - 0.07 * k).toFixed(3)} ${(1 + 0.03 * k).toFixed(3)}`],
    [gives + left * 0.2, way * 64 * k * u, -7 * k * u, way * 9 * k, SETTLES], [gives + left * 0.5, way * 46 * k * u, 0, way * 3 * k, SETTLES, '1.02 .98'], [clock.ends, 0, 0, 0]]);
}
""","""export function recoil(clock: Clock, { way, u, force, from = clock.hits, gives = clock.gives, grown = 1, go = 0 }: {
  way: 1 | -1; u: number; force: number; from?: number; gives?: number;
  /** One that stands in the way braces itself before it is hit: so much larger, and so many px from its place. */
  grown?: number; go?: number;
}): Keyframe[] {
  const k = 0.35 + Math.min(1.15, force * 0.075), left = clock.ends - gives, flat = `${(1 - 0.07 * k).toFixed(3)} ${(1 + 0.03 * k).toFixed(3)}`;
  return played(clock.ends, [
    [0, 0, 0, 0, SETTLES], [from * 0.8, go, 0, 0, 'linear', '1', 1], [from, go, 0, 0, 'linear', '1', 1], [from + 1, go + way * 9 * k * u, 0, way * 1.5 * k, 'linear', flat, 1], [gives, go + way * 9 * k * u, 0, way * 1.5 * k, LETS_GO, flat, 1],
    [gives + left * 0.2, go + way * 64 * k * u, -7 * k * u, way * 9 * k, SETTLES, '1', 1], [gives + left * 0.5, go + way * 46 * k * u, 0, way * 3 * k, SETTLES, '1.02 .98', 0.9], [clock.ends, 0, 0, 0]], grown);
}
""")
r("""/** Moves `el` from now on, and not from whenever the browser gets to it. */
export function moves(el: Element | null, frames: Keyframe[], timing: KeyframeAnimationOptions): void {
  const move = el?.animate?.(frames, timing);
  if (move && document.timeline?.currentTime) move.startTime = document.timeline.currentTime;
}
""","""/** Moves `el` from now on, and not from whenever the browser gets to it. */
export function moves(el: Element | null, frames: Keyframe[], timing: KeyframeAnimationOptions): Animation | undefined {
  const move = el?.animate?.(frames, timing);
  if (move && document.timeline?.currentTime) move.startTime = document.timeline.currentTime;
  return move;
}
""")
r("""/** Sent: its motor turns over, it shivers on its springs, and it is off. It is moved meanwhile. */
export function revs(way: 1 | -1, u: number): Keyframe[] {
  const at = (offset: number, x: number, y: number, turn: number, scale: string, easing = 'linear'): Keyframe => ({ offset, translate: `${(x * way * u).toFixed(1)}px ${(y * u).toFixed(1)}px`, rotate: `${turn * way}deg`, scale, easing });
  return [at(0, 0, 0, 0, '1'), at(0.12, -5, 5, -4, '1.05 .92'), at(0.2, -2, 5, -3, '1.05 .93'), at(0.28, -6, 5, -4, '1.05 .92'), at(0.36, -2, 5, -3, '1.04 .94', 'cubic-bezier(.2, .8, .4, 1)'),
    at(0.62, 8, -20, 7, '.97 1.05', 'cubic-bezier(.6, 0, .9, .5)'), at(0.8, 3, 3, 1, '1.05 .94', 'ease-out'), at(1, 0, 0, 0, '1')];
}
""","""/** Sent: its motor turns over, it shivers on its springs, and it is off. It is moved meanwhile, and one of a crowd steps out larger, for one sees who is sent. */
export function revs(way: 1 | -1, u: number, grown = 1): Keyframe[] {
  const at = (part: number, x: number, y: number, turn: number, scale: string, easing = 'linear', grows = 0): Frame => [part, x * way * u, y * u, turn * way, easing, scale, grows];
  return played(1, [at(0, 0, 0, 0, '1'), at(0.12, -5, 5, -4, '1.05 .92', 'linear', 0.5), at(0.2, -2, 5, -3, '1.05 .93', 'linear', 0.8), at(0.28, -6, 5, -4, '1.05 .92', 'linear', 1), at(0.36, -2, 5, -3, '1.04 .94', 'cubic-bezier(.2, .8, .4, 1)', 1),
    at(0.62, 8, -20, 7, '.97 1.05', 'cubic-bezier(.6, 0, .9, .5)', 0.8), at(0.8, 3, 3, 1, '1.05 .94', 'ease-out', 0.2), at(1, 0, 0, 0, '1')], grown);
}
""")
open(p,'w').write(s)
