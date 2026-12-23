// The drift in the new look: nothing is there but a cloud, far away, and she. What she can do with her time is done with her own hands, up out of her back, and each has faintly before it what
// it becomes: one is laid on her flank and stays there while the day goes by, one that has a part of hers is pulled up until that is larger, one that is still small until it is an arm
// (asked for so, 2026-12-23). What can be done, and what it costs, is the old page's (`client/found.tsx`).
import type { PointerEvent as Pointed, ReactNode, RefObject } from 'react';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Can, Observation } from '../rules/observe.ts';
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { calm, her, under } from '../client/her-layer.tsx';
import { highOf } from '../client/hold-hand.ts';
import { Mark } from '../client/marks.tsx';
import type { PageOf, Props } from '../client/parts.tsx';
import { Choice, Go, Page, barOf, daysWill, isPhone } from '../client/parts.tsx';
import type { Will } from '../client/point.ts';
import { Named } from '../client/picked.tsx';
import { QUIET, WHY, days } from '../client/words.ts';
import { sound } from '../client/sound/mouth.ts';
import { url } from './art.ts';
import type { InHand } from './hands.tsx';
import { Hands } from './hands.tsx';
import { EMPTY } from './holds.ts';
import { besideHome, homeAt } from './home.ts';
import { partIn } from './parts.ts';
import type { Held } from './pull.ts';
import { usePull } from './pull.ts';
import type { InRow } from './row.ts';
import { rowOf } from './row.ts';
import { standsOf } from './stand.ts';
import { type Picture, useThere } from './there.ts';
import { BACK } from './flank.ts';

type Quiet = PageOf<'quiet'>;
const DEEDS = ['heal', 'further', 'grow'] as const;
type Deed = (typeof DEEDS)[number];

/** How large each hand is as it stands there, and when it has become what stands behind it. */
const LARGE = { desk: { further: [0.76, 1], grow: [0.42, 0.92] }, phone: { further: [0.68, 0.88], grow: [0.4, 0.8] } } as const;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The part of hers that she shows, the first that is painted in a hand and has not grown further yet; an empty hand, where none is. */
const shows = (obs: Observation): NonNullable<InHand['whole']> => obs.deck.flatMap((c) => { const own = c.level === 0 ? partIn(c.id) : null; return own === null ? [] : [own]; })[0] ?? EMPTY;

/** The way of the hand that is laid on her flank, all of it measured by how far two of her lanes lie apart. */
function flankOf(): { readonly root: Spot; readonly wide: number; readonly over: Spot; readonly on: Spot } | null {
  const ship = her(), a = ship?.place('rib:4') ?? null, b = ship?.place('rib:3') ?? null, root = a === null || b === null ? null : ship?.under(a.x - 0.1 * (b.x - a.x)) ?? null; if (a === null || b === null || root === null) return null;
  const wide = b.x - a.x; return { root, wide, over: { x: a.x + 0.86 * wide, y: root.y - 0.62 * wide }, on: { x: a.x + 0.62 * wide, y: a.y - 0.22 * wide } };
}
/** `hand-flat` (arms.ts) as it lies there: the middle of its palm in the picture, half its palm, and which way it points. */
const FLAT = { x: 240, y: 170, wide: 84, aim: Math.PI / 2 + 0.6 };
/** Half its palm, for how far two of her lanes lie apart: as large as the hands beside it (asked for so, 2026-12-23). */
const PALM = 0.17;
/** The hand that is laid on her flank, and faintly where it is to lie. `down`: how far it is, 0 to 1. */
function useStill(down: number, near: boolean, ghost: RefObject<HTMLElement | null>): (t: number) => readonly Reach[] {
  const now = useRef({ down: 0, lit: 0, t: 0 }), wants = useRef({ down, near }); wants.current = { down, near };
  return useCallback((t: number): readonly Reach[] => {
    const at = flankOf(), is = now.current; if (at === null) return [];
    const quick = calm() ? 1 : 1 - Math.exp(-Math.min(0.1, t - is.t) * 12), { wide } = at; is.t = t;
    is.down += (wants.current.down - is.down) * quick; is.lit += ((wants.current.near ? 1 : 0) - is.lit) * quick;
    const moves = calm() ? 0 : Math.sin(t / 1.1) * 0.035 * wide, palm = { x: mix(at.over.x, at.on.x, is.down) + moves * is.down, y: mix(at.over.y, at.on.y, is.down) + moves * (is.down > 0.5 ? 0.25 : 0.6) }, size = PALM * wide;
    if (ghost.current !== null) { const s = size / FLAT.wide, el = ghost.current; el.style.transform = `translate(${at.on.x.toFixed(1)}px, ${at.on.y.toFixed(1)}px) rotate(${FLAT.aim}rad) scale(${s.toFixed(4)}, ${(-s).toFixed(4)}) translate(${-FLAT.x}px, ${-FLAT.y}px)`; el.style.opacity = (0.34 * (1 - is.down) ** 2).toFixed(3); }
    // Under the hand that lies there a bay of hers is lit.
    return [{ id: 'still', looks: 'plain', metal: false, root: at.root, out: { x: 0, y: -1 }, palm, on: { ...palm, r: 0.2 * wide, is: 'wound' }, size, shut: 0, tremble: 0, tired: 0, limp: 0, lit: is.lit }];
  }, [ghost]);
}

export function DriftPage(props: Props) {
  const { box, model, send } = props, { obs } = model, page = obs !== null && 'at' in obs.page && obs.page.at === 'quiet' ? (obs.page as Quiet) : null;
  const root = useRef<HTMLDivElement>(null), ghost = useRef<HTMLImageElement>(null), phone = isPhone(box), grown = LARGE[phone ? 'phone' : 'desk'];
  // Somebody who is aboard is seen at home there, and she and her hands have the page beside that (asked for so, 2026-12-23).
  const home = useMemo(() => (page === null || obs === null ? null : homeAt(obs)), [page === null, obs?.chart.at, obs?.people.length]), beside = home === null ? null : besideHome(box, home, barOf(box)), room = beside?.page ?? box, down = beside?.down ?? 0;
  const lower = <T extends Spot>(p: T): T => ({ ...p, y: p.y + down }), row = rowOf(room, 3, 3).map((at): InRow => ({ ...at, thing: lower(at.thing), all: lower(at.all) }));
  // What lying still cost and gave stands there until the hand is lifted again.
  const [paid, pays] = useState<{ readonly days: number; readonly blood: number } | null>(null);
  const will = obs === null || page === null ? {} : daysWill(obs, page.days, page.after), wills: Readonly<Record<Deed, Will>> = { heal: { ...will, ...(page === null ? {} : { blood: page.heal.to }) }, further: will, grow: will };
  /** Down for the one, up for the others, by as much as its fingers rise. */
  const way = (deed: Deed) => (): Spot => { if (deed !== 'heal') return { x: 0, y: -(grown[deed][1] - grown[deed][0]) * row[1]!.thing.h * 1.36 * box.scale }; const at = flankOf(); return at === null ? { x: 0, y: 1 } : { x: 0, y: at.on.y - at.over.y }; };
  const pulled = usePull(props, root, Object.fromEntries(DEEDS.map((d) => [d, { open: page?.[d].open === true, way: way(d), /* one sees what there is to choose from: that cannot be taken back */ kept: d === 'grow', tells: { will: wills[d] }, skin: d !== 'heal' }])), { done: (id) => { if (id === 'heal') sound.palm(); pays(page === null ? null : { days: page.days, blood: page.heal.n }); } });
  const { held, near, far, grips } = pulled, still = useStill(far('heal'), near === 'heal', ghost), was = (deed: Deed): typeof paid => (held?.id === deed && held.is === 'done' ? paid : null);
  const part = obs === null ? EMPTY : shows(obs), pictures: Readonly<Record<Deed, Picture>> = { heal: url('hand-flat'), further: part, grow: EMPTY }, there = useThere([...Object.values(pictures), ...(home === null ? [] : [url(home.file)])]);
  if (page === null || obs === null) return null;
  const stand = lower(standsOf(room));
  const said: Readonly<Record<Deed, ReactNode>> = {
    heal: <span className="lk-good"><Mark name="blood" size={phone ? 13 : 20} />{QUIET.heal.gives(was('heal')?.blood ?? page.heal.n)}</span>,
    further: SAYS.further, grow: <>{SAYS.grow(page.grow.n)}{page.grow.open && page.grow.overboard && <small className="lk-why">{full(obs.containers)}</small>}</>,
  };
  // Where each block ends: over the arm that bends over her back, and over what the others become. And how far down one can press for it.
  const { y, w: long } = stand, back = y + BACK * long, lane = 0.1134 * long, tip = (deed: 'further' | 'grow', { hand }: NonNullable<InHand['whole']>): number => { const { thing } = row[1]!, s = (thing.h * 1.5) / highOf(hand); return thing.y + (hand.wrist.y - hand.pinch.y) * s - hand.wrist.y * s * grown[deed][1]; };
  const tips = Math.min(tip('further', part), tip('grow', EMPTY)) - 4, overs: Readonly<Record<Deed, number>> = { heal: back - 1.5 * lane, further: tips, grow: tips }, downs: Readonly<Record<Deed, number>> = { heal: back + 1.6 * lane, further: back, grow: back };
  const hand = (deed: 'further' | 'grow', at: InRow, whole: NonNullable<InHand['whole']>): InHand => { const [a, b] = grown[deed], grows = mix(a, b, far(deed)); return { id: deed, thing: at.thing, arm: at.arm, whole, looks: null, find: null, grows, becomes: b / grows, breathes: deed === 'grow' && held?.id !== deed }; };
  return (
    <Page {...props} at="quiet" made="rise" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={<span style={{ marginRight: beside !== null && beside.picture.y + beside.picture.h / 2 > box.size.h - (phone ? 52 : 80) ? beside.picture.w : 0 }}><Go k="leave" quiet>{QUIET.leave}</Go></span>}>
      <Dust obs={obs} />
      <Lies ghost={ghost} />
      <h1 className="lk-unseen">{QUIET.title}</h1>
      <Hands things={[hand('further', row[1]!, part), hand('grow', row[2]!, EMPTY)].filter(({ whole }) => there([whole!]))} arms={3} box={box} root={root} near={near === 'heal' ? 'still' : near} also={still} />
      <div ref={root} className="hf-hold lk-rise" onClickCapture={pulled.catches}>
        {home !== null && beside !== null && there([url(home.file)]) && <img className="lk-home" src={url(home.file)} alt="" draggable={false} decoding="sync" style={{ left: beside.picture.x - beside.picture.w / 2, top: beside.picture.y - beside.picture.h / 2, width: beside.picture.w, height: beside.picture.h }} />}
        {DEEDS.map((deed, i) => there([pictures[deed]]) && <Rises key={deed} deed={deed} at={row[i]!} can={page[deed]} will={wills[deed]} days={was(deed)?.days ?? page.days} is={held?.id === deed ? held.is : null} phone={phone} title={SAYS.title[deed]} over={overs[deed]} down={downs[deed]} pulls={grips(deed)}>{said[deed]}</Rises>)}
      </div>
    </Page>
  );
}
/** Before her, faintly, the hand as it is to lie on her. */
function Lies({ ghost }: { readonly ghost: RefObject<HTMLImageElement | null> }) {
  useLayoutEffect(() => { const lies = Object.assign(new Image(), { className: 'lk-laid', src: url('hand-flat'), draggable: false }); under().front.append(lies); ghost.current = lies; return () => { lies.remove(); ghost.current = null; }; }, [ghost]);
  return null;
}
/** Two folds of dust, one far behind her and all of her hands, one before her, over her belly: they go by very slowly, one against the other. All that is asked in the drift is asked there (asked for so, 2026-12-23). */
export function Dust({ obs }: { readonly obs: Observation }) {
  const here = obs.chart.stops.find((s) => s.id === obs.chart.at)?.kind === 'quiet';
  useLayoutEffect(() => {
    if (!here) return;
    // On the next page they are where they were on this one.
    const of = (name: string): HTMLImageElement => { const im = Object.assign(new Image(), { className: 'lk-dust', src: url(name), draggable: false }); im.style.animationDelay = `${-performance.now()}ms`; return im; }, back = of('drift-back'), front = of('drift-front');
    front.dataset['front'] = ''; under().hold.prepend(back); under().front.prepend(front); return () => { back.remove(); front.remove(); };
  }, [here]);
  return null;
}
/** These very words (asked for so, 2026-12-23); where no container is left it is a part that goes. */
export const full = (containers: number): string => `No cubicle is free. One ${containers > 0 ? 'container' : 'part'} is cut loose for it; you say which.`;
/** These very words, for "Grow further" and "Grow" were not told apart (asked for so, 2026-12-23). */
const SAYS = {
  title: { heal: QUIET.heal.title, further: 'One hand stronger', grow: 'A new hand' },
  further: 'One of the hands we have, in one of two ways.', grow: (n: number): string => `One of ${n} to choose from.`,
} as const;

/** What a hand stands for. All that is said of it is one block, right over it, and does not move with it (asked for so, 2026-12-23): what it is, what comes of it, and the days it takes, light by light. */
function Rises({ deed, at, over, down, can, will, days: n, is, phone, title, pulls, children }: { readonly deed: Deed; readonly at: InRow; /** Where its words end, and where all of it ends. */ readonly over: number; readonly down: number; readonly can: Can; readonly will: Will; readonly days: number; readonly is: Held['is'] | null; readonly phone: boolean; readonly title: string; readonly pulls: (e: Pointed<HTMLElement>) => void; readonly children: ReactNode }) {
  const { all } = at, top = all.y - all.h / 2;
  return (
    <span className="hf-thing-at" data-solid="" data-deed={deed} data-can={can.open} {...(is === null ? {} : { 'data-is': is })} style={{ left: all.x - all.w / 2, top, width: all.w, height: down - top }} onPointerDown={pulls} onDragStart={(e) => e.preventDefault()}>
      <Choice k={deed} className="hf-part" control={deed} can={can} quiet will={will} picks={deed !== 'grow' || is === 'lifted'} style={{ height: '100%' }}>
        <span className="hf-hold-told" style={{ fontSize: phone ? 12 : 18, bottom: down - over }}><b><Named>{title}</Named></b><span>{children}</span>{!can.open && can.why !== null && <small className="lk-why" data-why={can.why}>{WHY[can.why]}</small>}
          {can.why !== 'done' && <span className="lk-days">{Array.from({ length: n }, (_, i) => <i key={i} />)}<b>{days(n)}{is === 'lifted' ? '?' : ''}</b></span>}
        </span>
      </Choice>
    </span>
  );
}
