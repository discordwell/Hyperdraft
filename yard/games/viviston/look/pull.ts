// What her hands do on a quiet page: each is pulled to what it becomes (asked for so, 2026-12-23). A click and a key do the same in two steps: the first lifts it a little, and nothing is
// paid by that; the second does it. A press anywhere else puts it back.
import type { MouseEvent, PointerEvent as Pointed, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { ActionKey } from '../../../packages/shell/src/game.ts';
import { tips } from '../../../packages/shell/src/ui/Tip.tsx';
import type { Spot } from '../client/fight/arms-types.ts';
import { calm } from '../client/her-layer.tsx';
import type { Props } from '../client/parts.tsx';
import type { Pointing } from '../client/point.ts';
import { point, usePoint } from '../client/point.ts';
import { sound } from '../client/sound/mouth.ts';
import { shut } from '../client/steps/open.ts';
import { clamp } from './art.ts';

/** `far`: how far it is on its way, 0 to 1. `by`: while it is pulled, how far the pointer has gone with it on the screen. */
export type Held = { readonly id: string; readonly far: number; readonly is: 'pulled' | 'lifted' | 'done'; readonly by?: Spot };
/** One that can be pulled: how far and which way on the screen until it is what it becomes, and what is told of it while it is pulled. */
export type Pulled = { readonly open: boolean; /** Nothing is paid by it and it can be taken back: one click does it. */ readonly free?: boolean; /** She becomes more by it: her skin is heard to give. */ readonly skin?: boolean; readonly way: () => Spot; readonly tells: Partial<Pointing> };

/** From where on a pull is meant; how far a press lifts it; and how long, in ms, it takes from there until it is done, and it stays as it became if the page does. */
const MEANT = 0.66, LIFTS = 0.34, DONE = 320, STAYS = 1700;
const stop = (e: Event): void => { e.preventDefault(); e.stopPropagation(); };

/** `root`: the page's own element, in which each has an element with its id as `data-deed`, and in that the button that does it. */
export function usePull({ model, send }: Pick<Props, 'model' | 'send'>, root: RefObject<HTMLElement | null>, all: Readonly<Record<string, Pulled>>, { done, takes = () => DONE }: { /** It is done, and not sent yet. */ readonly done?: (id: string) => void; /** So long, in ms, it goes on until it is sent. A press meanwhile passes over that. */ readonly takes?: (id: string) => number } = {}) {
  const [held, hold] = useState<Held | null>(null), later = useRef<ReturnType<typeof setTimeout>[]>([]), el = usePoint().el;
  const pointed = el?.closest<HTMLElement>('[data-deed]')?.dataset['deed'] ?? null, near = held?.id ?? (pointed !== null && pointed in all ? pointed : null);
  const far = (id: string): number => (held?.id !== id ? 0 : held.is === 'done' ? 1 : held.far), its = (id: string): HTMLElement | null => root.current?.querySelector<HTMLElement>(`[data-deed="${CSS.escape(id)}"]`) ?? null;
  const tells = (id: string): void => point.at({ ...all[id]?.tells, el: its(id)?.querySelector<HTMLElement>('.hf-choice') ?? null });
  useEffect(() => () => later.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (held?.is !== 'lifted') return;
    const back = (e: PointerEvent): void => { if (e.target instanceof Element && e.target.closest<HTMLElement>('[data-deed]')?.dataset['deed'] === held.id) return; gives(held.id, null); sound.skin(); hold(null); point.leave(); };
    addEventListener('pointerdown', back, true); return () => removeEventListener('pointerdown', back, true);
  }, [held]);
  const gives = (id: string, far: number | null): void => { if (all[id]?.skin === true) sound.pulls('skin', far); }, taken = (): void => sound.arm({ gain: -11 });
  const does = (id: string): void => {
    const key = its(id)?.querySelector<HTMLElement>('[data-action-key]')?.dataset['actionKey']; if (key === undefined) return;
    gives(id, 1); gives(id, null); done?.(id); hold({ id, far: 1, is: 'done' });
    const ms = calm() ? 0 : takes(id), goes = (): void => { if (sent) return; sent = true; removeEventListener('pointerdown', goes, true); removeEventListener('keydown', goes, true); clearTimeout(t); point.leave(); send({ kind: 'act', key: key as ActionKey }); }; let sent = false;
    const t = setTimeout(goes, ms); addEventListener('pointerdown', goes, true); addEventListener('keydown', goes, true);
    later.current.push(t, setTimeout(() => hold((was) => (was?.is === 'done' ? null : was)), calm() ? 0 : ms + STAYS));
  };
  const lifts = (id: string): void => { if (held?.is === 'done') return; if (all[id]?.free === true || (held?.is === 'lifted' && held.id === id)) return does(id); taken(); gives(id, LIFTS); hold({ id, far: LIFTS, is: 'lifted' }); tells(id); };
  return {
    held, near, far,
    /** For the element of one: it is pulled from there. Where one hand can go two ways it is the one it is pulled to. */
    grips: (...ids: readonly string[]) => (e: Pointed<HTMLElement>): void => {
      const ways = ids.flatMap((id) => { const one = all[id]; return one?.open === true ? [{ id, begins: far(id), ...one.way() }] : []; }); if (e.button !== 0 || model.shell.busy || held?.is === 'done' || ways[0] === undefined) return;
      const el = e.currentTarget, finger = e.pointerId, from = { x: e.clientX, y: e.clientY }; let up = false, share = 0, id = ways[0].id;
      const move = (m: PointerEvent): void => {
        const by = { x: m.clientX - from.x, y: m.clientY - from.y }; if (m.pointerId !== finger || (!up && Math.hypot(by.x, by.y) < 9)) return;
        if (!up) { up = true; tips.lifted(finger); shut(); taken(); el.setPointerCapture(finger); } /* what is told of a word would lie over it */
        const was = id; share = -1; for (const w of ways) { const s = w.begins + (by.x * w.x + by.y * w.y) / (w.x * w.x + w.y * w.y); if (s > share) { share = s; id = w.id; } } share = clamp(share);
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
    /** For the page's own element: a click on one lifts it, or does it. */
    catches: (e: MouseEvent): void => { const id = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-deed]')?.dataset['deed'] : undefined; if (id === undefined || all[id]?.open !== true) return; e.preventDefault(); e.stopPropagation(); lifts(id); },
  };
}
