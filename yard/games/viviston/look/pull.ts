// What her hands do on a quiet page: each is pulled to what it becomes, or a press does it. What the mouse or a key is on is picked already, and its name is the button (`client/picked.tsx`); a finger picks it
// with its first press, which lifts it a little, and does it with the second. So does the mouse where the page came under it as it stood still, and where Undo cannot bring back what it does. A press anywhere else puts it back (asked for so, 2026-12-23).
import type { MouseEvent, PointerEvent as Pointed, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { ActionKey } from '../../../packages/shell/src/game.ts';
import { WAITS } from '../../../packages/shell/src/app/turn.ts';
import { tips } from '../../../packages/shell/src/ui/Tip.tsx';
import type { Spot } from '../client/fight/arms-types.ts';
import { calm } from '../client/her-layer.tsx';
import type { Props } from '../client/parts.tsx';
import type { Pointing } from '../client/point.ts';
import { point, usePoint, waits } from '../client/point.ts';
import { sound } from '../client/sound/mouth.ts';
import { shut } from '../client/steps/open.ts';
import { does as did } from '../client/move/did.ts';
import { clamp } from './art.ts';

/** `far`: how far it is on its way, 0 to 1. `by`: while it is pulled, how far the pointer has gone with it on the screen. */
export type Held = { readonly id: string; readonly far: number; readonly is: 'pulled' | 'lifted' | 'done'; readonly by?: Spot };
/** One that can be pulled: how far and which way on the screen until it is what it becomes, and what is told of it while it is pulled. */
export type Pulled = { readonly open: boolean; /** Undo cannot bring back what it does: one press only picks it, a mouse's too. */ readonly kept?: boolean; /** She becomes more by it: her skin is heard to give. */ readonly skin?: boolean; readonly way: () => Spot; /** Let go of here it is done as well, however far it has come: the place that takes it (asked for so, 2026-12-24). */ readonly into?: (p: Spot) => boolean; readonly tells: Partial<Pointing> };

/** So far on the way it is done when it is let go of. */
export const meant = (held: Held | null): boolean => held !== null && (held.is === 'done' || (held.is === 'pulled' && held.far >= MEANT));
/** From where on a pull is meant; how far a press lifts it; and how long, in ms, it takes from there until it is done, and it stays as it became if the page does. `LOOKS`: so often it is seen whether the page still waits. */
const MEANT = 0.66, LIFTS = 0.34, DONE = 320, STAYS = 1700, LOOKS = 100;
const stop = (e: Event): void => { e.preventDefault(); e.stopPropagation(); };

/** What was taken is at rest again after so many ms, but not while the page waits for what the next one needs, nor right after it: there it looked as if nobody had taken it (asked for so, 2026-12-24). Returns what stops it. */
export function rests(ms: number, free: () => void): () => void {
  const looks = (): void => { ms = document.documentElement.hasAttribute(WAITS) ? STAYS : ms - LOOKS; if (ms > 0) t = setTimeout(looks, LOOKS); else free(); };
  let t = setTimeout(looks, Math.min(ms, LOOKS)); return () => clearTimeout(t);
}

/** Whether this lies in a list that is longer than its room. */
const rolls = (el: HTMLElement): boolean => { const list = el.closest('.lk-list'); return list !== null && list.scrollHeight > list.clientHeight + 4; };

/** `root`: the page's own element, in which each has an element with its id as `data-deed`, and in that the button that does it. */
export function usePull({ model, send }: Pick<Props, 'model' | 'send'>, root: RefObject<HTMLElement | null>, all: Readonly<Record<string, Pulled>>, { done, takes = () => DONE }: { /** It is done, and not sent yet. */ readonly done?: (id: string) => void; /** So long, in ms, it goes on until it is sent. A press meanwhile passes over that. */ readonly takes?: (id: string) => number } = {}) {
  const [held, hold] = useState<Held | null>(null), later = useRef<(() => void)[]>([]), el = usePoint().el;
  const pointed = el?.closest<HTMLElement>('[data-deed]')?.dataset['deed'] ?? null, near = held?.id ?? (pointed !== null && pointed in all ? pointed : null);
  const far = (id: string): number => (held?.id !== id ? 0 : held.is === 'done' ? 1 : held.far), its = (id: string): HTMLElement | null => root.current?.querySelector<HTMLElement>(`[data-deed="${CSS.escape(id)}"]`) ?? null;
  const tells = (id: string): void => point.at({ ...all[id]?.tells, el: its(id)?.querySelector<HTMLElement>('.hf-choice') ?? null });
  useEffect(() => () => later.current.forEach((stop) => stop()), []);
  useEffect(() => {
    if (held?.is !== 'lifted') return;
    const down = (): void => { gives(held.id, null); sound.skin(); hold(null); point.leave(); }, free = waits(down);
    const back = (e: PointerEvent): void => { if (e.target instanceof Element && (e.target.closest<HTMLElement>('[data-deed]')?.dataset['deed'] === held.id || /* that puts it down itself, and does no more */ e.target.closest('[data-control="undo"]') !== null)) return; down(); };
    addEventListener('pointerdown', back, true); return () => { free(); removeEventListener('pointerdown', back, true); };
  }, [held]);
  const gives = (id: string, far: number | null): void => { if (all[id]?.skin === true) sound.pulls('skin', far); }, taken = (): void => sound.arm({ gain: -11 });
  const does = (id: string): void => {
    const key = its(id)?.querySelector<HTMLElement>('[data-action-key]')?.dataset['actionKey']; if (key === undefined) return;
    if (model.obs !== null) did(key, model.obs); gives(id, 1); gives(id, null); done?.(id); hold({ id, far: 1, is: 'done' });
    const ms = calm() ? 0 : takes(id), goes = (): void => { if (sent) return; sent = true; removeEventListener('pointerdown', goes, true); removeEventListener('keydown', goes, true); clearTimeout(t); point.leave(); send({ kind: 'act', key: key as ActionKey }); }; let sent = false;
    const t = setTimeout(goes, ms); addEventListener('pointerdown', goes, true); addEventListener('keydown', goes, true);
    later.current.push(() => clearTimeout(t), rests(calm() ? 0 : ms + STAYS, () => hold((was) => (was?.is === 'done' ? null : was))));
  };
  const press = (id: string, key: boolean): void => { if (held?.is === 'done') return; const seen = point.get().el?.closest<HTMLElement>('[data-deed]')?.dataset['deed'] === id; if ((held?.is === 'lifted' && held.id === id) || (all[id]?.kept !== true && (key || seen))) return does(id); taken(); gives(id, LIFTS); hold({ id, far: LIFTS, is: 'lifted' }); tells(id); };
  return {
    held, near, far,
    /** For the element of one: it is pulled from there. Where one hand can go two ways it is the one it is pulled to. */
    grips: (...ids: readonly string[]) => (e: Pointed<HTMLElement>): void => {
      const ways = ids.flatMap((id) => { const one = all[id]; return one?.open === true ? [{ id, begins: far(id), ...one.way() }] : []; }); if (e.button !== 0 || model.shell.busy || held?.is === 'done' || ways[0] === undefined) return;
      const el = e.currentTarget, finger = e.pointerId, from = { x: e.clientX, y: e.clientY }; let up = false, share = 0, id = ways[0].id;
      const move = (m: PointerEvent): void => {
        const by = { x: m.clientX - from.x, y: m.clientY - from.y }; if (m.pointerId !== finger || (!up && Math.hypot(by.x, by.y) < 9)) return;
        // A finger that goes up or down on a list that rolls rolls it: whoever wanted to see the rest had a part chosen (a player on a phone, 2026-12-28).
        if (!up && m.pointerType === 'touch' && Math.abs(by.y) > Math.abs(by.x) && rolls(el)) { for (const [name, f] of ENDS) removeEventListener(name, f); point.leave(); return; }
        if (!up) { up = true; tips.lifted(finger); shut(); taken(); el.setPointerCapture(finger); } /* what is told of a word would lie over it */
        const was = id; share = -1; for (const w of ways) { const s = w.begins + (by.x * w.x + by.y * w.y) / (w.x * w.x + w.y * w.y); if (s > share) { share = s; id = w.id; } } const place = ways.find((w) => all[w.id]?.into?.({ x: m.clientX, y: m.clientY }) === true); if (place !== undefined) { id = place.id; share = 1; } share = clamp(share);
        // A captured pointer has left what it was over: what it would come to stays on the bar all the same.
        if (was !== id || point.get().el === null) tells(id);
        gives(id, share); hold({ id, far: Math.round(share * 60) / 60, is: 'pulled', by });
      };
      const end = (m: PointerEvent): void => {
        if (m.pointerId !== finger) return; for (const [name, f] of ENDS) removeEventListener(name, f); if (!up) return;
        // The press that ends a pull is none of its own.
        addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true));
        if (m.type === 'pointerup' && share >= MEANT) return does(id); gives(id, null); sound.skin(); hold(null); point.leave();
      };
      const ENDS = [['pointermove', move], ['pointerup', end], ['pointercancel', end]] as const; for (const [name, f] of ENDS) addEventListener(name, f);
    },
    /** What a press on the one that is picked does. */ goes: (id: string): void => press(id, true),
    /** One is pointed at at another place than its own: her hand that has it. */ points: tells,
    /** For the page's own element, and whatever else stands for one: a click on it picks it, or does it. The second click of a double one would fall on what comes next. */
    catches: (e: MouseEvent): void => { const id = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-deed]')?.dataset['deed'] : undefined; if (id === undefined || all[id]?.open !== true) return; e.preventDefault(); e.stopPropagation(); if (e.detail < 2) press(id, e.detail === 0); },
  };
}
