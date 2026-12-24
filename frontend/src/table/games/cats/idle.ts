/**
 * Cats sit still, and now and then one of them stirs: its tail, its head, a slow blink. One at a time, wherever it is.
 * It is how cats are, and it keeps the page quiet: what moves in two corners at once has the whole room drawn again. While
 * somebody is carried, jumps or fights, nobody else stirs: a slow machine has all its pictures for that. Nor while the last
 * points are counted: everybody holds their breath.
 */
import { useEffect, type RefObject } from 'react';

const STIRS = 2400; // ms one of them takes; as long as the movements in cats.css

export function useStirring(room: RefObject<HTMLElement>): void {
  useEffect(() => {
    let last: Element | null = null, timer: ReturnType<typeof setTimeout>;
    const next = () => {
      last?.removeAttribute('data-stirs');
      const all = [...(room.current?.querySelectorAll('[data-may-stir]') ?? [])].filter((e) => e !== last);
      last = document.hidden || document.querySelector('.t-held, .cats-thing:is([data-bout], [data-air]), .cats-tally:not([data-act=falls])') ? null : all[Math.floor(Math.random() * all.length)] ?? null;
      last?.setAttribute('data-stirs', '');
      timer = setTimeout(next, last ? STIRS + 300 + 1300 * Math.random() : 900);
    };
    timer = setTimeout(next, 900);
    return () => clearTimeout(timer);
  }, [room]);
}
