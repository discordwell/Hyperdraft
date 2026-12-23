def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('strike.ts',[
("const out = lead || Math.min(clock.winds * 0.6, 110),","const out = lead || clock.winds * (style === 'lob' ? 0.42 : 0.6),"),
("[lead + clock.winds * 0.62, go + back * 8","[lead + fires(style, clock), go + back * 8"),
])
edit('beat.ts',[
("""/** Over the line and up to the other workshop is far for one that goes by hand: it is given the time to be seen on its way. */
const farther = (c: Clock): Clock => {
  const more = c.ends * 0.14;
  return { ...c, hits: c.hits + more, gives: c.gives + more, arrives: c.arrives + more };
};
""","""/** Over the line and up to the other workshop is far for one that goes by hand, and one that shoots out of a crowd steps out of it first: they are given the time to be seen. */
const farther = (c: Clock, shoots: boolean): Clock => {
  const more = c.ends * 0.14;
  return { ...c, winds: c.winds + (shoots ? more : 0), hits: c.hits + more, gives: c.gives + more, arrives: c.arrives + more };
};
"""),
("""walks = b.kind === 'blow' && !!b.source && sideOf(board, b.source) !== null && !isShot(styleOf(board, b.source));
  const clock = walks && (!b.volley || ownClock(b.volley)) ? farther(plain) : plain;
""","""shoots = !!b.source && isShot(styleOf(board, b.source));
  const clock = b.kind === 'blow' && b.source && sideOf(board, b.source) && (b.volley ? ownClock(b.volley) : !shoots) ? farther(plain, shoots) : plain;
"""),
])
edit('Floor.tsx',[
("import { across, inPack, sizeOf, type Hall, type Lying, type Spot, type Way } from './layout';","import type { SetsOut } from './beat';\nimport { across, grownFor, inPack, sizeOf, type Hall, type Lying, type Meets, type Spot, type Way } from './layout';"),
("import { isShot, moves, recoil, revs, settles, strike, thrown, walks } from './strike';","import { inFront, isShot, moves, recoil, revs, settles, strike, thrown, walks } from './strike';"),
("""export function RobotAt({ id, board, spot, hall, seen, ghost, who, struck, goes, home }: {""","""export function RobotAt({ id, board, spot, hall, seen, ghost, who, struck, meets, sets, home }: {"""),
("""  /** It goes at somebody: from where it stands to there, and how wide that one is, in the hall's units. */
  goes?: { x: number; y: number; wide: number } | null;
""","""  /** It strikes, or stands in the way of who does: where it is at the contact, and how large. */
  meets?: Meets;
  /** It is one of a crowd, and sets out for its blow while others still strike. */
  sets?: SetsOut;
"""),
("""  const fig = useRef<HTMLSpanElement>(null), u = (hall.phone ? 0.5 : 1) * hall.s;
  // It goes at the other one in the manner of its weapon, or gives way under the blow.
  useLayoutEffect(() => {
    const el = fig.current;
    if (!beat || !struck || !el?.animate) return;
    const { clock } = struck;
    if (acts && goes) {
      const near = Math.max((hall.phone ? 9 : 26) * hall.s, (Math.abs(goes.x) - goes.wide * 0.42) * hall.s) * (Math.sign(goes.x) || 1);
      moves(el, strike(style!, clock, { way: who === 'you' ? -1 : 1, go: near, goY: goes.y * hall.s, u }), { duration: clock.ends });
    } else if (beat.thrown === id) moves(el, strike('gun', clock, { way: who === 'you' ? -1 : 1, go: 0, goY: 0, u: u * 0.6 }), { duration: clock.ends });
    else if (isHit) moves(el, recoil(clock, { way: who === 'you' ? 1 : -1, u, force: beat.hit ?? 0 }), { duration: clock.ends });
    // Once for each beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
""","""  const fig = useRef<HTMLSpanElement>(null), u = (hall.phone ? 0.5 : 1) * hall.s, under = useRef<{ all: (Animation | undefined)[]; lead: number } | null>(null);
  // It goes at the other one in the manner of its weapon, or gives way under the blow.
  useLayoutEffect(() => {
    const el = fig.current, on = under.current, looks = who === 'you' ? -1 : 1;
    /** Out of its place, before everybody else, and home. What it is worth stays unsaid until it is back there. */
    const out = (frames: Keyframe[], ends: number, wait = 0) => {
      const numbers = [{ opacity: 1 }, { opacity: 0, offset: Math.min(0.2, 70 / ends) }, { opacity: 0, offset: 0.88 }, { opacity: 1 }];
      return [moves(el, frames, { duration: ends, delay: wait }), moves(el, inFront(Math.round(spot.y)), { duration: ends, delay: wait }), ...[...el!.parentElement!.querySelectorAll('.clk-marks')].map((m) => moves(m, numbers, { duration: ends, delay: wait }))];
    };
    const goes = meets && { go: (meets.x - spot.x) * hall.s, goY: (meets.y - spot.y) * hall.s, grown: meets.grown };
    if (on && beat && acts) { // it is there: its own beat has begun
      under.current = null;
      for (const move of on.all) if (move && Number(move.currentTime) > on.lead + 40) move.currentTime = on.lead + 20; // the page was late, and the blow falls by the beat
      return;
    }
    if (on && !sets) {
      for (const move of on.all) move?.cancel();
      under.current = null;
    }
    if (!beat || !struck || !el?.animate) return;
    const { clock } = struck;
    if (acts && goes) out(strike(style!, clock, { way: looks, ...goes, u }), clock.ends);
    else if (sets && goes) {
      if (on) return;
      const its = clockOf(sets.takes), ends = Math.max(sets.takes, 430);
      under.current = { all: out(strike(styleOf(board, id), { ...its, ends }, { way: looks, ...goes, u, lead: sets.lead }), ends + sets.lead, sets.wait), lead: sets.wait + sets.lead };
    } else if (beat.thrown === id) moves(el, strike('gun', clock, { way: looks, go: 0, goY: 0, u: u * 0.6, grown: grownFor(hall, robot!, spot) }), { duration: clock.ends });
    else if (isHit) {
      moves(el, recoil(clock, { way: looks === -1 ? 1 : -1, u, force: beat.hit ?? 0, go: goes?.go, grown: goes?.grown }), { duration: clock.ends });
      if (goes) moves(el, inFront(Math.round(spot.y)).map((f) => ({ ...f, zIndex: Number(f.zIndex) - 1 })), { duration: clock.ends });
    }
    // Once for each beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
"""),
("""if (goes_ && !ghost && !still()) fig.current?.animate?.(revs(who === 'you' ? -1 : 1, u), { duration: 400 });""","""if (goes_ && !ghost && !still()) fig.current?.animate?.(revs(who === 'you' ? -1 : 1, u, 1 + (grownFor(hall, robot!, spot) - 1) * 0.45), { duration: 400 });"""),
])
