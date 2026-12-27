// Which arm does she grow: two or three of them have come up out of her back as she carries all of hers, like cranes, each at what it does, with its name and its words over it. The one that is pointed at rises; one is pulled up, or pressed, and stays, and the others sink back into her (asked for so, 2026-12-23).
// What can be had is the old page's (`client/pages.tsx`). Her body and her arms are those of a fight, from where every page has them.
import type { CSSProperties } from 'react';
import { useEffect, useRef } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { nameOf } from '../client/engine.ts';
import { lineOf } from '../client/face.ts';
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import { calm, her, under } from '../client/her-layer.tsx';
import { opening, pace } from '../client/move/pace.ts';
import type { AskOf, Props } from '../client/parts.tsx';
import { Choice, Page, barOf } from '../client/parts.tsx';
import { body } from '../client/ship.ts';
import { Said } from '../client/steps/said.tsx';
import { Named } from '../client/picked.tsx';
import { ARM, PICKS } from '../client/words.ts';
import { drawn, isDrawn, STANDS } from './arm-pic.tsx';
import { clamp, url } from './art.ts';
import { newBody } from './dress.ts';
import { FLANK } from './flank.ts';
import { fitted } from './calls/call.ts';
import type { Deed } from './great.ts';
import { deedOf } from './great.ts';
import { usePull } from './pull.ts';

/** In the pixels of the page it is laid for: where she lies, near to us, for each of these arms stands on a rib of hers; where the words begin and how wide they are at most. */
const HER = { x: 800, y: 740, w: 1480 } as const, WORDS = { y: 176, w: 356 } as const;
/** Half a palm; how far its hand is over her back and beside its root; how far it rises when it is pointed at, and when it is pulled; and how deep it goes back into her. */
const SIZE = 50, HAND = { x: 186, y: 218 } as const, RISES = 26, PULLED = 50, DEEP = 480;
/** They come up one after the other, ms apart, each in so long; so long one stands there that was taken, until the page goes. */
const AFTER = 150, COMES = 760, SINKS = 520, STAYS = 1000;
const ease = (t: number): number => 1 - (1 - clamp(t)) ** 3;
/** Arm `i` of `n` stands on this one of the ribs that carry her arms, and is there so far from her middle, in lengths of hers. */
const RIBS = FLANK.bays?.roots.above ?? [], ribOf = (i: number, n: number): number => Math.round(((i + 0.5) * RIBS.length) / n - 0.5);
const rootAt = (i: number, n: number): number => HER.x + (RIBS.length === 0 ? (i - (n - 1) / 2) * 0.29 : RIBS[ribOf(i, n)]!.x / FLANK.w - 0.5) * HER.w;
/** The middle of its words is over its hand; and so far one is from the next. */
const middle = (i: number, n: number): number => rootAt(i, n) + HAND.x / 2, apart = (n: number): number => (n < 2 ? 436 : rootAt(1, n) - rootAt(0, n));
/** What it has: how wide that is, and where the middle of its upper edge is from the palm, and how it is turned; without that it hangs from the hand. */
const HAS: Readonly<Partial<Record<Deed, { readonly src: string; readonly wide: number; /** How high it is for that. */ readonly high: number; readonly from?: readonly [x: number, y: number, turn: number] }>>> = { lifts: { src: 'box-3', wide: 172, high: 165 / 378 }, closes: { src: 'box-0', wide: 142, high: 165 / 378, from: [16, 12, 0.12] }, squeezes: { src: 'box-knocked', wide: 262, high: 352 / 900, from: [26, -54, -0.12] } };

type Told = { readonly kinds: readonly string[]; readonly laid: DesignBox; readonly near: string | null; readonly taken: string | null; readonly far: (id: string) => number };
/** All of them, sixty times a second. Those that come and go are behind her, and those that stand grow out of her. */
function grown(told: { readonly current: Told }): () => void {
  const host = (into: HTMLElement): HTMLDivElement => { const el = Object.assign(document.createElement('div'), { className: 'hf-hold-layer' }); into.append(el); return el; };
  const [deep, high] = [host(under().hold), host(under().front)] as const, [below, over] = [deep, high].map((h) => body.arms(h)) as [Arms, Arms], still = calm(), comes = opening(), began = performance.now();
  const things = new Map<string, HTMLImageElement>(), stood = new Map<string, number>(); let size = '', frame = 0, last = began, left: number | null = null;
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); const ship = her(), { kinds, laid, near, taken, far } = told.current, k = laid.scale, dt = Math.min(0.1, (now - last) / 1000); last = now; if (ship == null) return;
    if (size !== `${innerWidth}x${innerHeight}`) { size = `${innerWidth}x${innerHeight}`; for (const a of [below, over]) a.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio)); }
    if (taken !== null) left ??= now;
    const all = kinds.flatMap((kind, i) => {
      const root = (RIBS.length === 0 ? null : ship.place(`arm:${ribOf(i, kinds.length)}/${RIBS.length}`)) ?? ship.under(rootAt(i, kinds.length) * k + laid.offset.x); if (root === null) return [];
      const up = still ? 1 : ease((now - began - i * AFTER * comes) / Math.max(1, COMES * comes)), gone = left === null || taken === kind ? 0 : still ? 1 : clamp((now - left) / Math.max(1, SINKS * pace())) ** 2, wants = (near === kind ? RISES : 0) + PULLED * far(kind), was = stood.get(kind) ?? 0, rises = still ? wants : was + (wants - was) * (1 - Math.exp(-dt * 11)); stood.set(kind, rises);
      const hidden = Math.max(1 - up, gone) * DEEP * k, deed = deedOf(kind), sway = still ? 0 : Math.sin(now / 1500 + i * 2.1) * 3 * k, from = { x: root.x, y: root.y + hidden };
      const palm: Spot = { x: from.x + (HAND.x - (deed === 'lifts' ? 44 : 0)) * k, y: from.y - (HAND.y + rises + (deed === 'lifts' ? 34 : 0)) * k + sway }, has = HAS[deed];
      const on: Reach['on'] = has === undefined ? null : deed === 'lifts' ? { x: palm.x, y: palm.y + 40 * k, r: 36 * k, is: 'thing', hull: 'box' } : null;
      // One that crushes closes once more, a moment after the first time.
      const beat = still ? 0 : ((now / 1000 + i) % 2.6) / 2.6, shuts = deed === 'squeezes' && (near !== kind || beat < 0.2 || (beat > 0.34 && beat < 0.86));
      return [{ kind, hidden, has, reach: { id: `new-${kind}`, looks: 'plain', metal: false, arm: kind, root: from, out: { x: 0, y: -1 }, palm, on, size: SIZE * k, shut: 0, tremble: 0, tired: 0, limp: 0, lit: near === kind || taken === kind ? 1 : 0, ...(shuts ? { fist: true } : {}) } satisfies Reach }];
    });
    below.draw(all.filter((a) => a.hidden > 0.5 && a.hidden < DEEP * k - 0.5).map((a) => a.reach), now / 1000, still); over.draw(all.filter((a) => a.hidden <= 0.5).map((a) => a.reach), now / 1000, still);
    for (const { kind, hidden, has, reach } of all) {
      if (has === undefined) continue; const room = hidden > 0.5 ? deep : high, arms = hidden > 0.5 ? below : over, web = reach.on === null ? null : (arms.web?.(reach.id) ?? null);
      let el = things.get(kind); if (el === undefined) { el = Object.assign(new Image(), { src: url(has.src), alt: '', className: 'lk-new-has' }); things.set(kind, el); } if (el.parentElement !== room) room.prepend(el);
      const w = has.wide * k, h = w * has.high; if (reach.on !== null && web === null) { el.style.visibility = 'hidden'; continue; }
      const at = web ?? { x: reach.palm.x + (has.from?.[0] ?? 0) * k, y: reach.palm.y + (has.from?.[1] ?? 0) * k, turn: has.from?.[2] ?? 0 }; el.style.cssText = `width:${w}px;height:${h}px;transform:translate(${at.x - w / 2}px, ${at.y}px) rotate(${at.turn}rad)`;
    }
  };
  frame = requestAnimationFrame(draw);
  return () => { cancelAnimationFrame(frame); for (const a of [below, over]) a.dispose(); deep.remove(); high.remove(); };
}

/** In ink each is one picture, drawn once with the one thing it does on it, for two and two of them were alike (2026-12-26): so wide, in the pixels of the page it is laid for, and so much of its post is seen under it. It stands behind her, where the turrets are. */
const PICTURE = 400, POST = 222, FOOT = 126;
function stood(told: { readonly current: Told }): () => void {
  const deep = Object.assign(document.createElement('div'), { className: 'hf-hold-layer' }); under().hold.append(deep);
  const still = calm(), comes = opening(), began = performance.now(), all = new Map<string, { readonly c: HTMLCanvasElement; rises: number; k: number }>(); let frame = 0, last = began, left: number | null = null;
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); const ship = her(), { kinds, laid, near, taken, far } = told.current, k = laid.scale, dt = Math.min(0.1, (now - last) / 1000); last = now; if (ship == null) return; if (taken !== null) left ??= now;
    kinds.forEach((kind, i) => {
      const root = (RIBS.length === 0 ? null : ship.place(`arm:${ribOf(i, kinds.length)}/${RIBS.length}`)) ?? ship.under(rootAt(i, kinds.length) * k + laid.offset.x); if (root === null) return;
      let it = all.get(kind); if (it === undefined) { const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:0;top:0'; c.setAttribute('aria-hidden', 'true'); deep.append(c); all.set(kind, (it = { c, rises: 0, k: 0 })); }
      const w = PICTURE * k, h = w * STANDS.high, post = POST * k; if (it.k !== k) { it.k = k; it.c.style.width = `${w}px`; it.c.style.height = `${h + post}px`; drawn(it.c, kind, w, h, undefined, post).catch((e: unknown) => console.warn('an arm was not drawn', e)); }
      const up = still ? 1 : ease((now - began - i * AFTER * comes) / Math.max(1, COMES * comes)), gone = left === null || taken === kind ? 0 : still ? 1 : clamp((now - left) / Math.max(1, SINKS * pace())) ** 2, wants = (near === kind || taken === kind ? RISES : 0) + PULLED * far(kind); it.rises = still ? wants : it.rises + (wants - it.rises) * (1 - Math.exp(-dt * 11));
      it.c.style.transform = `translate(${root.x - STANDS.foot * w}px, ${root.y + (FOOT - it.rises) * k - h - post + Math.max(1 - up, gone) * DEEP * k}px)`;
    });
  };
  frame = requestAnimationFrame(draw); return () => { cancelAnimationFrame(frame); deep.remove(); };
}

/** Where the heading begins and ends, in the scene's own pixels (`new-arm-css.ts`). */
const HEAD = { left: 52, low: 62 + 35 + 4 + 24 } as const;
export function NewArmPage(props: Props) {
  const { box, model } = props, { obs } = model, page = obs !== null && 'ask' in obs.page && obs.page.ask === 'arm' ? (obs.page as AskOf<'arm'>) : null, root = useRef<HTMLDivElement>(null), kinds = page?.kinds ?? [], scene = fitted(box, { her: () => HER }), { k, box: laid } = scene;
  const pulled = usePull(props, root, Object.fromEntries(kinds.map((kind) => [kind, { open: true, skin: true, way: () => ({ x: 0, y: -PULLED * 1.3 * laid.scale }), tells: { will: {} } }])), { takes: () => STAYS * pace() }), { held, near, far } = pulled, taken = held?.is === 'done' ? held.id : null;
  const told = useRef<Told>({ kinds, laid, near, taken, far }); told.current = { kinds, laid, near, taken, far };
  useEffect(() => (newBody && told.current.kinds.every(isDrawn) ? stood(told) : grown(told)), []);
  if (page === null || obs === null) return null;
  return (
    <Page {...props} at="arm" made="arm" bare stand={scene.stand} rest={barOf(box)} without="touch">
      <div ref={root} className="lk-new-arm" data-near={near !== null} style={{ left: scene.x, top: scene.y - barOf(box), width: laid.size.w, height: laid.size.h, scale: `${k}` } as CSSProperties} onClickCapture={pulled.catches}>
        {/* Undo is under these words, however large the window makes them: at 1728 by 1000 it lay on them (found by two players, 2026-12-26). */ <style>{`.hf[data-page="arm"] { --under: ${(scene.y + HEAD.low * k + 2).toFixed(1)}px; --beside: ${Math.max(6, scene.x + HEAD.left * k - 14).toFixed(1)}px; }`}</style>}
        <header><h1>{ARM.title}</h1><p>{ARM.under(obs.arms.length + 1, true)}</p></header>
        {/* She is not told of an arm that is pointed at: it stands here itself, and on her it would only light a ring at its root. */}
        {kinds.map((kind, i) => (
          <div key={kind} data-deed={kind} data-solid="" {...(near === kind ? { 'data-near': '' } : {})} {...(taken !== null && taken !== kind ? { 'data-gone': '' } : {})} style={{ left: middle(i, kinds.length) - apart(kinds.length) / 2, top: WORDS.y, width: apart(kinds.length), height: 640 - WORDS.y }} onPointerDown={pulled.grips(kind)} onDragStart={(e) => e.preventDefault()}>
            <Choice k={`arm:${kind}`} className="hf-part" control="arm" quiet will={{}} style={{ height: '100%' }}><span className="lk-new-says" style={{ width: Math.min(WORDS.w, apart(kinds.length) - 28) }}><b><Named {...PICKS.grow(nameOf(kind))}>{nameOf(kind)}</Named></b><span><Said text={lineOf(kind)} /></span></span></Choice>
          </div>
        ))}
      </div>
    </Page>
  );
}
