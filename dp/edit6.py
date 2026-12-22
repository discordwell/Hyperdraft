exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
D='frontend/src/table/games/depths/'
sub(D+'signs.tsx', [
('''backgroundImage: plate(is, seed, foe && is === 'power', max && n !== null ? 1 - n / max : 0, spent) }}''','''backgroundImage: plate(is, seed, foe && is === 'power', max && n !== null ? 1 - n / max : 0, spent || !!maybe) }}'''),
])
sub(D+'Board.tsx', [
('''import { Controls, Hand, Painting, Pile, Place, Stat, Thing, usePlay, type Play } from '../../kit';
''','''import { Controls, Hand, Painting, Pile, Place, Skull, Stat, Thing, usePlay, type Play } from '../../kit';
'''),
('''import { DEPTHS, DEPTH_NAMES, isBoat, sideOf, type Card, type DepthsBoard, type Shot, type Side } from './board';
''','''import { DEPTHS, DEPTH_NAMES, isBoat, sideOf, type Aim, type Card, type DepthsBoard, type Shot, type Side } from './board';
'''),
('''const covers = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y - b.y));
/** Open water for the numbers of a shot from `a` to `b`: beside its line, and off the plates of every boat. */
function beside(stage: Stage, boats: Berth[], m: Metrics, a: XY, b: XY, along: number[], was: React.MutableRefObject<number>): XY {
  const s = m.phone ? 42 : 63;
  const box = { w: s * 3.1, h: s * 1.35 };
  const taken = boats.flatMap((o) => {
    const c = stage.where(o.id);
    return c && o.seen !== 'dark' ? [{ x: c.x, y: c.y + clamp(o.high * 0.31, m.phone ? 17 : 26, m.pitch * 0.47) - 4, w: Math.max(o.long * 0.95, s * 2), h: s * 0.95 }] : [];
  });
''','''/** What a boat may lose if somebody steps into the torpedo's way, and what the one that steps in fires back. */
interface Risk {
  /** Its hull then; null when only a dark shape could tell. */
  left: number | null;
  /** A dark shape lies in the way as well: it may be worse. */
  open: boolean;
  back?: number;
}

/** What is not sure yet: of a shot of mine, what each of their boats that may guard would take and give back, and the worst
 * that comes to me; of one of theirs, the same of my own boats. */
function risks(board: DepthsBoard, held: Held | null, mark: Aim | undefined, shot: Shot | null): Map<string, Risk> {
  const may = new Map<string, Risk>();
  const guards = Object.entries(shot?.guards ?? mark?.guards ?? {});
  for (const [id, answer] of guards) {
    if (answer) may.set(id, { left: Math.max(0, (board.cards[id]?.left ?? 0) - answer.takes), back: answer.back, open: false });
  }
  if (mark && held && guards.length) {
    const open = guards.some(([, answer]) => !answer);
    const worst = Math.max(0, ...guards.map(([, answer]) => answer?.back ?? 0));
    if (worst || open) may.set(held.id, { left: worst ? Math.max(0, (held.card.left ?? 0) - worst) : null, open });
  }
  return may;
}

interface Box { x: number; y: number; w: number; h: number }
const covers = (a: Box, b: Box) => Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y - b.y));

/** No boat's numbers lie on another's. Each keeps its own by its boat, and gives way where a neighbour's lie already: first
 * those the moment is about. What comes out is where they lie, from the middle of their boat. */
function useSpread(play: P, stage: React.RefObject<Stage>, boats: Berth[], m: Metrics, focus: ReadonlySet<string> | null): React.RefObject<Map<string, Box>> {
  const lie = useRef(new Map<string, Box>());
  useLayoutEffect(() => {
    lie.current.clear();
    const laid: Box[] = [];
    const rank = (b: Berth) => (b.id === play.hold?.source ? 0 : focus?.has(b.id) ? 1 : 2);
    for (const b of [...boats].sort((x, y) => rank(x) - rank(y))) {
      const thing = play.el(`thing:${b.id}`);
      const tags = thing?.querySelector<HTMLElement>('.dp-tags');
      const at = stage.current?.berth(b.id);
      if (!thing || !tags || !at) continue;
      const [w, h] = [tags.offsetWidth, tags.offsetHeight];
      const own = b.seen === 'hull' ? { x: (b.who === 'you' ? 0.04 : -0.04) * thing.offsetWidth, y: thing.offsetHeight / 2 - h * 0.12 } : { x: 0, y: 0 };
      const box = (dx: number, dy: number): Box => ({ x: at.x + own.x + dx, y: at.y + own.y + dy, w: w + 6, h });
      const side = clamp(at.x + own.x, w / 2 + 4, m.W - w / 2 - 4) - at.x - own.x;
      let best = { dx: side, dy: 0, cost: Infinity };
      for (const [dy, sx] of SHIFTS) {
        const dx = side + sx * w;
        const here = box(dx, dy * h);
        if (Math.abs(here.x - m.W / 2) > m.W / 2 - w / 2 + 1) continue;
        const cost = laid.reduce((n, o) => n + covers(here, o), 0) + (Math.abs(dy * h) + Math.abs(sx * w) * 0.6) * h * 0.22;
        if (cost < best.cost) best = { dx, dy: dy * h, cost };
      }
      const here = box(best.dx, best.dy);
      laid.push(here);
      lie.current.set(b.id, { ...here, x: here.x - at.x, y: here.y - at.y });
      tags.style.setProperty('--dx', `${Math.round(best.dx)}px`);
      tags.style.setProperty('--dy', `${Math.round(best.dy)}px`);
    }
  });
  return lie;
}
/** Up or down by so many heights, aside by so many widths. */
const SHIFTS = [0, -0.5, 0.5, -1.05, 1.05, -1.6, -2.1].flatMap((dy) => [0, -0.25, 0.25, -0.5, 0.5].map((dx): [number, number] => [dy, dx]));

/** Open water for the numbers of a shot from `a` to `b`: beside its line, and off the plates of every boat. */
function beside(stage: Stage, lie: Map<string, Box>, m: Metrics, a: XY, b: XY, along: number[], was: React.MutableRefObject<number>): XY {
  const s = m.phone ? 42 : 63;
  const box = { w: s * 3.1, h: s * 1.35 };
  const taken = [...lie].flatMap(([id, o]) => {
    const c = stage.where(id);
    return c ? [{ ...o, x: c.x + o.x, y: c.y + o.y }] : [];
  });
'''),
('''    if (held?.target) return new Set([held.id, held.target, ...(mark?.guards ?? [])]);
''','''    if (held?.target) return new Set([held.id, held.target, ...Object.keys(mark?.guards ?? {})]);
'''),
('''  const then = forecast(play, held, shot);
  const hint = !table.yours ? null
    : lens.armed ? `${m.phone ? 'Tap' : 'Click'} it again to look`
    : shot ? (guards.length ? 'Pull a marked boat into its way, or let it hit' : 'No boat of yours can step in')
''','''  const then = forecast(play, held, shot);
  const may = risks(board, held, mark, shot);
  const lie = useSpread(play, stage, boats, m, focus);
  /** Where what is held would come to: whoever listens there finds it at once. */
  const comes = held && held.depth !== null && held.depth !== held.card.depth && held.card.kind === 'boat' ? held.depth : null;
  const finder = comes === null ? undefined : boats.find((b) => b.who === 'foe' && b.depth === comes && b.card.finds_visitors);
  const hint = !table.yours ? null
    : lens.armed ? `${m.phone ? 'Tap' : 'Click'} it again to look`
    : finder ? `${finder.card.name} finds it there`
    : shot ? (guards.length ? 'Pull a marked boat into its way: it takes the hit and fires back' : 'No boat of yours can step in')
'''),
('''  const unsure = new Set(mark?.guards ?? []);
''',''),
('''          key={b.id} b={b} m={m} stage={stage} then={then.get(b.id)} quiet={!!focus && !focus.has(b.id)} able={guards.includes(b.id)}
          maybe={unsure.has(b.id)} lensed=''','''          key={b.id} b={b} m={m} stage={stage} then={then.get(b.id)} may={may.get(b.id)} quiet={!!focus && !focus.has(b.id)}
          guards={guards.includes(b.id) || (!!mark && b.id in mark.guards)} finds={b === finder} lensed='''),
('''          return a && b && beside(x, boats, m, a, b, [-0.1, 0.2, 0.45], aside);
''','''          return a && b && beside(x, lie.current!, m, a, b, [-0.1, 0.2, 0.45], aside);
'''),
('''            <Plate is="power" foe={sideOf(board, shot.from) === 'foe'}>{aim === 'place:shot' && held && shot.guards[held.id] ? shot.guards[held.id].takes : shot.damage}</Plate>
            {shot.power > shot.damage && aim !== 'place:shot' && <Loss n={shot.power - shot.damage} />}
''','''            {shot.power > comesTo && <Loss n={shot.power - comesTo} />}
            <Plate is="power" foe={sideOf(board, shot.from) === 'foe'}>{comesTo}</Plate>
'''),
('''          return a && b && beside(x, boats, m, { x''','''          return a && b && beside(x, lie.current!, m, { x'''),
('''  const mine = !!held && isBoat(held.card);
''','''  const mine = !!held && isBoat(held.card);
  const comesTo = shot ? (aim === 'place:shot' && held && shot.guards[held.id] ? shot.guards[held.id].takes : shot.damage) : 0;
'''),
('''function Boat({ b, m, stage, then, quiet, able, maybe, lensed, usable, look }: {
  b: Berth; m: Metrics; stage: React.RefObject<Stage>; then?: number; quiet: boolean; able: boolean; maybe: boolean; lensed: boolean; usable: boolean; look: boolean;
}) {
  const { bind, el, hold, open, table } = usePlay<DepthsBoard>();
''','''function Boat({ b, m, stage, then, may, quiet, guards, finds, lensed, usable, look }: {
  b: Berth; m: Metrics; stage: React.RefObject<Stage>;
  /** Its hull if you let go now, and what may come of it beside. */
  then?: number; may?: Risk;
  quiet: boolean;
  /** It can step into the torpedo's way, or may be able to. */
  guards: boolean;
  /** It would find what is held. */
  finds: boolean;
  lensed: boolean; usable: boolean; look: boolean;
}) {
  const { bind, el, hold, open, table, preview } = usePlay<DepthsBoard>();
'''),
('''  const lit = b.depth <= (table.board?.light ?? 0);
''','''  const lit = b.depth <= (table.board?.light ?? 0);
  const seen = mine ? preview?.change(`${id}.seen`)?.to : undefined; // what the move in the hand would make of it
  const perhaps = !changes && may && (may.open || may.left !== card.left) ? may : undefined;
'''),
('''        {(able || maybe) && <Guard unsure={maybe && !card.known} />}
''','''        {guards && <Guard unsure={!card.known} />}
        {!guards && perhaps && <Guard unsure={perhaps.open} />}
'''),
('''            <Plate is="hull" max={card.hull} then={changes}>{changes ? then : card.left}</Plate>
          </span>
        )}
        {numbers && card.kind === 'boat' && <Plate is="power" foe={!mine} spent={card.loaded === false}>{card.power ?? 0}</Plate>}
        {mine && !lit && <Eye shut={!card.seen} />}
''','''            <Plate is="hull" max={card.hull} then={changes}>{changes ? then : card.left}</Plate>
            {perhaps && <><To /><Plate is="hull" maybe>{perhaps.left === 0 ? <Skull /> : perhaps.left ?? '?'}</Plate></>}
          </span>
        )}
        {numbers && card.kind === 'boat' && <Plate is="power" foe={!mine} spent={card.loaded === false}>{may?.back ?? card.power ?? 0}</Plate>}
        {mine && (!lit || seen !== undefined) && <Eye shut={!(seen ?? card.seen)} then={seen !== undefined} />}
        {finds && <Eye then />}
'''),
])
sub(D+'scene/stage.ts', [
('''  /** The torpedo that is being pulled, or the one that hangs. */
''','''  /** The middle of a boat once it lies still in its place. */
  berth(id: string): XY | null {
    const b = this.bodies.get(id);
    const pose = this.view?.poses.get(id);
    if (!b || !pose) return null;
    const at = this.home(pose);
    if (pose.ahead) at.x += this.ahead(b);
    return { x: at.x, y: at.y + (b.hull.mid - this.anchor({ ...b, y: at.y })) * this.high(b) };
  }

  /** How far a boat that can step in comes forward. */
  private ahead = (b: Body): number => (b.who === 'you' ? 1 : -1) * (this.view!.m.phone ? 10 : 24);

  /** The torpedo that is being pulled, or the one that hangs. */
'''),
('''      } else if (pose?.ahead) at.x += dir * (m.phone ? 10 : 24);
''','''      } else if (pose?.ahead) at.x += this.ahead(b);
'''),
])
sub(D+'scene/layout.ts', [
('''        row.forEach((b, i) => { b.y = ((i % files) - (files - 1) / 2) * (files === 3 ? 0.31 : 0.46) * m.pitch; });
''','''        // At Crush the last file keeps to the middle line: below it lies the hand.
        row.forEach((b, i) => { b.y = ((i % files) - (d === 4 ? files - 1 : (files - 1) / 2)) * (files === 3 ? 0.31 : 0.46) * m.pitch; });
'''),
])
sub(D+'depths.css', [
('''.dp-plate[data-was] {''','''.dp-plate[data-maybe] b { color: #ffb39a; }
.dp-plate[data-maybe] svg { height: .8em; width: auto; }
.dp-plate[data-was] {'''),
('''.dp-to { height''','''.dp-eye[data-then] { height: calc(var(--s) * .86); animation: t-in .15s; }
.dp-to { height'''),
('''gap: 6px; transition: opacity .2s; white-space: nowrap; }''','''gap: 6px; transform: translate(var(--dx, 0px), var(--dy, 0px)); transition: opacity .2s, transform .18s; white-space: nowrap; }'''),
('''.t-play[data-watching] .dp-hand { transform: translateY(26px); }
''','''.t-play[data-watching] .dp-hand { transform: translateY(26px); }
.dp:is([data-held=boat], [data-shot]) .dp-hand { transform: translateY(58px); } /* it is not needed now, and the water below is */
'''),
('''  .dp-orders { top: 46px; left: 8px; gap: 6px; }
''','''  .dp-orders { top: 78px; left: 8px; gap: 6px; }
  .dp:is([data-held=boat], [data-shot]) .dp-hand { transform: none; }
'''),
])
