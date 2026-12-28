// The hand of a station after its thing was taken: it goes back into its collar, empty or with what it was given; and somebody who came along is not there any more (asked for so, 2026-12-23).
import type { Spot } from '../client/fight/arms-types.ts';
import type { looseIn } from './loose.ts';

const GOES_IN = 420, FADES = 360;
const numbers = (s: string | undefined): readonly number[] => (s ?? '').split(',').map(Number);
export type Station = { /** The middle of what it holds, in the window, and how high its hand is there. */ readonly at: Spot; readonly high: number; /** Where a tool of its own lies in it (`loose.ts`), and how long that is there. */ tool(it: NonNullable<ReturnType<typeof looseIn>>): Spot & { readonly long: number }; /** Its thing is out of it. */ bare(): void; /** It has this now. */ given(src: string, high: number): void; goes(): void; fades(): void; ends(): void };

/** `held`: the hand as it stood on the page (`Held` in `station.tsx`). It is seen in this room only, for under that is the station: `room` in the window's pixels, `scale` pixels of the window for one of the page. */
export function stationHand(host: HTMLElement, held: HTMLElement, room: DOMRect, wristAt: number, scale: number, pace: number): Station {
  const el = Object.assign(document.createElement('div'), { className: 'lk-bay' }), wrist = { x: room.left + wristAt * scale, y: room.bottom }, lay = (down: number): string => `translate(${wrist.x - room.left + room.width}px,${wrist.y - room.top + room.height + down}px) scale(${scale})`;
  Object.assign(el.style, { left: `${room.left - room.width}px`, top: `${room.top - room.height}px`, width: `${3 * room.width}px`, height: `${1.94 * room.height}px` }); held.style.transform = lay(0); el.append(held); host.prepend(el);
  const [px = 0, py = 0] = numbers(held.dataset['pinch']), thing = held.querySelector<HTMLElement>('.lk-thing'), [x = px, y = py, w = 0, h = 0, ox = 0, oy = 0] = numbers(thing?.dataset['lies']), ends = (): void => el.remove();
  return {
    at: { x: wrist.x + (x + ox) * scale, y: wrist.y + (thing === null ? py : y + oy) * scale + 0.2 * room.height }, high: room.height,
    tool: (it) => ({ x: wrist.x + (x + it.x * w) * scale, y: wrist.y + (y + it.y * h) * scale, long: it.long * w * scale }),
    bare() { held.dataset['bare'] = 'true'; thing?.remove(); },
    given(src, high) { const im = Object.assign(new Image(), { src, draggable: false }); Object.assign(im.style, { left: `${px}px`, top: `${py}px`, height: `${high / scale}px`, translate: '-50% -18%' }); held.append(im); },
    goes() { held.animate([{ transform: lay(0) }, { transform: lay(1.1 * room.height) }], { duration: GOES_IN * pace, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' }).finished.then(ends, ends); },
    fades() { held.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADES * pace, easing: 'ease-in', fill: 'forwards' }).finished.then(ends, ends); },
    ends,
  };
}
