// The drift in the new look: nothing is there but a cloud, far away, and she. What she can do with her time is done with her own hands, up out of her back, and each has faintly before it what
// it becomes: one is laid on her flank and stays there while the day goes by, one that has a part of hers is pulled up until that is larger, one that is still small until it is an arm
// (asked for so, 2026-12-23). What can be done, and what it costs, is the old page's (`client/found.tsx`).
import type { PointerEvent as Pointed, ReactNode, RefObject } from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ActionKey } from '../../../packages/shell/src/game.ts';
import type { Can, Observation } from '../rules/observe.ts';
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { calm, her, under } from '../client/her-layer.tsx';
import { Mark } from '../client/marks.tsx';
import type { PageOf, Props } from '../client/parts.tsx';
import { Choice, Go, Page, daysWill, isPhone } from '../client/parts.tsx';
import type { Will } from '../client/point.ts';
import { point, usePoint } from '../client/point.ts';
import { QUIET, WHY, days } from '../client/words.ts';
import { clamp, has, url } from './art.ts';
import type { InHand } from './hands.tsx';
import { Hands } from './hands.tsx';
import { EMPTY } from './holds.ts';
import { partIn } from './parts.ts';
import type { InRow } from './row.ts';
import { rowOf } from './row.ts';
import { standsOf } from './stand.ts';

type Quiet = PageOf<'quiet'>;
const DEEDS = ['heal', 'further', 'grow'] as const;
type Deed = (typeof DEEDS)[number];

/** How large each hand is as it stands there, and when it has become what stands behind it. */
const LARGE = { desk: { further: [0.76, 1], grow: [0.42, 0.92] }, phone: { further: [0.68, 0.88], grow: [0.4, 0.8] } } as const;
/** From where on a pull is meant; how far a press lifts it; and how long, in ms, it takes from there until it is done, and a hand stays on her flank. */
const MEANT = 0.66, LIFTS = 0.34, DONE = 320, STAYS = 1700;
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
/** The hand that is laid on her flank, and faintly where it is to lie. `down`: how far it is, 0 to 1. */
function useStill(down: number, near: boolean, ghost: RefObject<HTMLElement | null>): (t: number) => readonly Reach[] {
  const now = useRef({ down: 0, lit: 0, t: 0 }), wants = useRef({ down, near }); wants.current = { down, near };
  return useCallback((t: number): readonly Reach[] => {
    const at = flankOf(), is = now.current; if (at === null) return [];
    const quick = calm() ? 1 : 1 - Math.exp(-Math.min(0.1, t - is.t) * 12), { wide } = at; is.t = t;
    is.down += (wants.current.down - is.down) * quick; is.lit += ((wants.current.near ? 1 : 0) - is.lit) * quick;
    const moves = calm() ? 0 : Math.sin(t / 1.1) * 0.035 * wide, palm = { x: mix(at.over.x, at.on.x, is.down) + moves * is.down, y: mix(at.over.y, at.on.y, is.down) + moves * (is.down > 0.5 ? 0.25 : 0.6) }, size = 0.24 * wide;
    if (ghost.current !== null) { const s = size / FLAT.wide, el = ghost.current; el.style.transform = `translate(${at.on.x.toFixed(1)}px, ${at.on.y.toFixed(1)}px) rotate(${FLAT.aim}rad) scale(${s.toFixed(4)}, ${(-s).toFixed(4)}) translate(${-FLAT.x}px, ${-FLAT.y}px)`; el.style.opacity = (0.34 * (1 - is.down) ** 2).toFixed(3); }
    // Under the hand that lies there a bay of hers is lit.
    return [{ id: 'still', looks: 'plain', metal: false, root: at.root, out: { x: 0, y: -1 }, palm, on: { ...palm, r: 0.2 * wide, is: 'wound' }, size, shut: 0, tremble: 0, tired: 0, limp: 0, lit: is.lit }];
  }, [ghost]);
}

/** What is done with which hand: pulled so far, lifted by a press, or done. */
type Held = { readonly deed: Deed; readonly far: number; readonly is: 'pulled' | 'lifted' | 'done'; /** What it cost and gave: that stands there until the hand is lifted again. */ readonly was?: { readonly days: number; readonly blood: number } };

export function DriftPage(props: Props) {
  const { box, model, send } = props, { obs } = model, page = obs !== null && 'at' in obs.page && obs.page.at === 'quiet' ? (obs.page as Quiet) : null;
  const [held, hold] = useState<Held | null>(null), root = useRef<HTMLDivElement>(null), ghost = useRef<HTMLImageElement>(null), pointed = nearIn(usePoint().el), near = held?.deed ?? pointed, phone = isPhone(box), grown = LARGE[phone ? 'phone' : 'desk'], after = useRef<ReturnType<typeof setTimeout>[]>([]);
  const far = (deed: Deed): number => (held?.deed !== deed ? 0 : held.is === 'done' ? 1 : held.far), still = useStill(far('heal'), near === 'heal', ghost);
  useEffect(() => () => after.current.forEach(clearTimeout), []);
  // A press anywhere else puts back what one press has lifted.
  useEffect(() => { if (held?.is !== 'lifted') return; const back = (e: PointerEvent): void => { if (!(e.target instanceof Element && e.target.closest(`[data-deed="${held.deed}"]`) !== null)) { hold(null); point.leave(); } }; addEventListener('pointerdown', back, true); return () => removeEventListener('pointerdown', back, true); }, [held]);
  if (page === null || obs === null) return null;
  const row = rowOf(box, 3, 3), stand = standsOf(box), part = shows(obs), will = daysWill(obs, page.days, page.after), wills: Readonly<Record<Deed, Will>> = { heal: { ...will, blood: page.heal.to }, further: will, grow: will };
  const said: Readonly<Record<Deed, ReactNode>> = {
    heal: <span className="lk-good"><Mark name="blood" size={phone ? 13 : 20} />{QUIET.heal.gives(held?.deed === 'heal' && held.was !== undefined ? held.was.blood : page.heal.n)}</span>,
    further: SAYS.further, grow: <>{SAYS.grow(page.grow.n)}{page.grow.open && page.grow.overboard && <small className="lk-why">{SAYS.full(obs.containers)}</small>}</>,
  };
  // Where each block ends: over the arm that bends over her back, and over what the others become. And how far down one can press for it.
  const { y, w: long } = stand, back = y - 0.026 * long, lane = 0.1134 * long, tip = (deed: 'further' | 'grow', { hand }: NonNullable<InHand['whole']>): number => { const { thing } = row[1]!, s = (thing.h * 1.5) / hand.h; return thing.y + (hand.wrist.y - hand.pinch.y) * s - hand.wrist.y * s * grown[deed][1]; };
  const tips = Math.min(tip('further', part), tip('grow', EMPTY)) - 4, overs: Readonly<Record<Deed, number>> = { heal: back - 0.9 * lane, further: tips, grow: tips }, downs: Readonly<Record<Deed, number>> = { heal: back + 1.6 * lane, further: back, grow: back };
  const does = (deed: Deed): void => {
    const key = root.current?.querySelector<HTMLElement>(`[data-control="${deed}"]`)?.dataset['actionKey']; if (key === undefined) return;
    hold({ deed, far: 1, is: 'done', was: { days: page.days, blood: page.heal.n } });
    after.current.push(setTimeout(() => { point.leave(); send({ kind: 'act', key: key as ActionKey }); }, calm() ? 0 : DONE), setTimeout(() => hold((was) => (was?.is === 'done' ? null : was)), calm() ? 0 : DONE + STAYS));
  };
  const lifts = (deed: Deed): void => { if (held?.is === 'lifted' && held.deed === deed) return does(deed); if (held?.is === 'done') return; hold({ deed, far: LIFTS, is: 'lifted' }); point.at({ will: wills[deed], el: root.current?.querySelector<HTMLElement>(`[data-deed="${deed}"] .hf-choice`) ?? null }); };
  /** How far a finger goes until the hand under it is what it becomes, on the screen: down for the one, up for the others. */
  const way = (deed: Deed): number => { if (deed !== 'heal') return -(grown[deed][1] - grown[deed][0]) * row[1]!.thing.h * 1.36 * box.scale; const at = flankOf(); return at === null ? 1 : at.on.y - at.over.y; };
  const pulls = (deed: Deed) => (e: Pointed<HTMLElement>): void => {
    if (e.button !== 0 || model.shell.busy || held?.is === 'done' || !page[deed].open) return;
    const el = e.currentTarget, id = e.pointerId, from = { x: e.clientX, y: e.clientY }, begins = far(deed), long = way(deed); let up = false, share = begins;
    const move = (m: PointerEvent): void => {
      if (m.pointerId !== id) return; if (!up && Math.hypot(m.clientX - from.x, m.clientY - from.y) < 9) return;
      if (!up) { up = true; el.setPointerCapture(id); }
      // A captured pointer has left what it was over: what it would leave stays on the bar all the same.
      if (point.get().will !== wills[deed]) point.at({ will: wills[deed], el: el.querySelector<HTMLElement>('.hf-choice') });
      share = clamp(begins + (m.clientY - from.y) / long); hold({ deed, far: Math.round(share * 60) / 60, is: 'pulled' });
    };
    const end = (m: PointerEvent): void => {
      if (m.pointerId !== id) return; for (const [name, f] of ENDS) removeEventListener(name, f); if (!up) return;
      // The press that ends a pull is none of its own.
      addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true));
      if (m.type === 'pointerup' && share >= MEANT) return does(deed); hold(null); point.leave();
    };
    const ENDS = [['pointermove', move], ['pointerup', end], ['pointercancel', end]] as const; for (const [name, f] of ENDS) addEventListener(name, f);
  };
  const hand = (deed: 'further' | 'grow', at: InRow, whole: NonNullable<InHand['whole']>): InHand => { const [a, b] = grown[deed], grows = mix(a, b, far(deed)); return { id: deed, thing: at.thing, arm: at.arm, whole, looks: null, find: null, grows, becomes: b / grows, breathes: deed === 'grow' && held?.deed !== deed }; };
  return (
    <Page {...props} at="quiet" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={<Go k="leave" quiet>{QUIET.leave}</Go>}>
      <Cloud ghost={ghost} />
      <h1 className="lk-unseen">{QUIET.title}</h1>
      <Hands things={[hand('further', row[1]!, part), hand('grow', row[2]!, EMPTY)]} arms={3} box={box} root={root} near={near === 'heal' ? 'still' : near} also={still} />
      <div ref={root} className="hf-hold lk-rise" onClickCapture={(e) => { const deed = nearIn(e.target instanceof Element ? e.target.closest<HTMLElement>('[data-deed]') : null); if (deed === null || !page[deed].open) return; e.preventDefault(); e.stopPropagation(); lifts(deed); }}>
        {DEEDS.map((deed, i) => <Rises key={deed} deed={deed} at={row[i]!} can={page[deed]} will={wills[deed]} days={(held?.deed === deed ? held.was?.days : undefined) ?? page.days} is={held?.deed === deed ? held.is : null} phone={phone} title={SAYS.title[deed]} over={overs[deed]} down={downs[deed]} pulls={pulls(deed)}>{said[deed]}</Rises>)}
      </div>
    </Page>
  );
}
const stop = (e: Event): void => { e.preventDefault(); e.stopPropagation(); };
/** Two folds of dust, one far behind her and all of her hands, one before her, over her belly: they go by very slowly, one against the other (asked for so, 2026-12-23). Until they are painted the picture of the stop is there, small. And before her, faintly, the hand as it is to lie on her. */
function Cloud({ ghost }: { readonly ghost: RefObject<HTMLImageElement | null> }) {
  useLayoutEffect(() => {
    const of = (className: string, src: string): HTMLImageElement => Object.assign(new Image(), { className, src: url(src), draggable: false }), [back, front] = has('drift-back') ? [of('lk-dust', 'drift-back'), has('drift-front') ? of('lk-dust', 'drift-front') : null] : [of('lk-cloud', 'drift'), null], lies = of('lk-laid', 'hand-flat');
    under().hold.prepend(back); if (front !== null) { front.dataset['front'] = ''; under().front.prepend(front); } under().front.append(lies); ghost.current = lies; return () => { for (const x of [back, front, lies]) x?.remove(); ghost.current = null; };
  }, [ghost]);
  return null;
}
/** Which of the hands this is, or has in it. */
const nearIn = (el: HTMLElement | null): Deed | null => { const of = el?.querySelector<HTMLElement>('[data-control]')?.dataset['control']; return DEEDS.find((d) => d === of) ?? null; };
/** These very words, for "Grow further" and "Grow" were not told apart (asked for so, 2026-12-23). */
const SAYS = {
  title: { heal: QUIET.heal.title, further: 'One hand stronger', grow: 'A new hand' },
  further: 'One of the hands we have, in one of two ways.', grow: (n: number): string => `One of ${n} to choose from.`,
  full: (containers: number): string => `No rack is free. One ${containers > 0 ? 'container' : 'part'} is cut loose for it; you say which.`,
} as const;

/** What a hand stands for. All that is said of it is one block, right over it, and does not move with it (asked for so, 2026-12-23): what it is, what comes of it, and the days it takes, light by light. */
function Rises({ deed, at, over, down, can, will, days: n, is, phone, title, pulls, children }: { readonly deed: Deed; readonly at: InRow; /** Where its words end, and where all of it ends. */ readonly over: number; readonly down: number; readonly can: Can; readonly will: Will; readonly days: number; readonly is: Held['is'] | null; readonly phone: boolean; readonly title: string; readonly pulls: (e: Pointed<HTMLElement>) => void; readonly children: ReactNode }) {
  const { all } = at, top = all.y - all.h / 2;
  return (
    <span className="hf-thing-at" data-solid="" data-deed={deed} data-can={can.open} {...(is === null ? {} : { 'data-is': is })} style={{ left: all.x - all.w / 2, top, width: all.w, height: down - top }} onPointerDown={pulls} onDragStart={(e) => e.preventDefault()}>
      <Choice k={deed} className="hf-part" control={deed} can={can} quiet will={will} style={{ height: '100%' }}>
        <span className="hf-hold-told" style={{ fontSize: phone ? 12 : 18, bottom: down - over }}><b>{title}</b><span>{children}</span>{!can.open && can.why !== null && <small className="lk-why" data-why={can.why}>{WHY[can.why]}</small>}
          {can.why !== 'done' && <span className="lk-days">{Array.from({ length: n }, (_, i) => <i key={i} />)}<b>{days(n)}{is === 'lifted' ? '?' : ''}</b></span>}
        </span>
      </Choice>
    </span>
  );
}
