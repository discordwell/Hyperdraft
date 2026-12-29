/**
 * "Again" is answered at the press: what the last page says goes, and the table is cleared, yours to your side and theirs to theirs, while the next match is asked for. So the page that is
 * turned then is the bare table, and the next one is laid on it: they do not shine through each other (all twelve games, 2026-12-29). A game that clears its table itself hangs
 * something of its own over it in the same press (`turnsBehind`), and nothing is done here. What a board draws beside its things goes by its own CSS: `.t-table[data-clears]`.
 */
import { goesFirst, isHung } from '../../turning';
import { say } from '../audio';
import { still } from './motion';

const SAID_MS = 190, GOES_MS = 330, APART_MS = 14, MOST_MS = 130;
/** Larger than so much of the window it is the room and no thing in it. */
const ROOM = 0.18;

/** Gives back what lays all of it down again: no match has come. */
export function clearsTable(end: HTMLElement | null): () => void {
  const page = end?.closest<HTMLElement>('.t-table');
  if (!end || !page || isHung() || still() || document.hidden || typeof end.animate !== 'function') return () => {};
  const { innerHeight: high, innerWidth: wide } = window, all: Animation[] = [];
  all.push(end.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SAID_MS, easing: 'ease-out', fill: 'forwards' }));
  const things = [...page.querySelectorAll<HTMLElement>('.t-board :is([data-thing], [data-look])')].filter((el) => !el.parentElement?.closest('.t-board :is([data-thing], [data-look])') && !/^(you|foe)$/.test(el.dataset.thing ?? el.dataset.look!)) /* a plate with a creature's numbers may stand beside it */.map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.bottom > 0 && r.top < high && r.width * r.height < high * wide * ROOM).sort((a, b) => a.r.left - b.r.left);
  things.forEach(({ el, r }, i) => {
    const mine = r.top + r.height / 2 > high / 2, y = mine ? high - r.top + 30 : -r.bottom - 30;
    all.push(el.animate([{ translate: '0 0' }, { translate: `0 ${y}px` }], { duration: GOES_MS, delay: Math.min(MOST_MS, i * APART_MS), easing: 'cubic-bezier(.35, .1, .8, .6)', fill: 'forwards', composite: 'add' }));
  });
  if (things.length) say('back', { gain: 3 });
  page.dataset.clears = '';
  goesFirst(Promise.allSettled(all.map((a) => a.finished)));
  return () => {
    delete page.dataset.clears;
    for (const a of all) a.cancel();
  };
}
