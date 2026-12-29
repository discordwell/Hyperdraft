/** The door: whoever leads the chosen deck stands painted on the wall, as large as the window (wall.ts), and comes forward when another is chosen. A
 *  deck that is pointed at fans out the five cards that make it. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { say } from '../../audio';
import { Painting, useCanvasKey } from '../../kit';
import floor from './court.webp';
import DOOR from './door.json';
import { COMES, lightOf } from './element';
import { address, fiveOf, relief } from './leaders';
import { unpacked } from './paintings';
import { paintWall, type Wall } from './wall';

const DENSE = 0.8;

function Leader({ deck }: { deck: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), wall = useRef<Wall | null>(null), seen = useRef(''), { key } = useCanvasKey(canvas), [plain, setPlain] = useState(false), [[, art, attribute] = []] = fiveOf(deck);
  useEffect(() => {
    const own = canvas.current, its = own && paintWall(own);
    wall.current = its;
    if (!own || !its) return setPlain(true);
    const fits = () => its.size(Math.round(own.clientWidth * DENSE), Math.round(own.clientHeight * DENSE), innerWidth <= 700), watch = new ResizeObserver(fits);
    fits();
    watch.observe(own);
    return () => {
      watch.disconnect();
      its.end();
    };
  }, [key]);
  useEffect(() => {
    if (!art) return;
    let live = true;
    const other = seen.current !== '' && seen.current !== deck;
    seen.current = deck;
    if (other) { // as it is heard when it comes down on the court
      say('towers', { gain: -5 });
      if (attribute && COMES[attribute]) say(COMES[attribute], { after: 0.13, gain: -3 });
    }
    void unpacked(address(art)).then((img) => live && wall.current?.show(img, lightOf({ attribute })), () => undefined);
    const rest = setTimeout(() => { for (const id of Object.keys(DOOR)) void unpacked(address(fiveOf(id)[0][1])).catch(() => undefined); }, 1200); // whoever is chosen next is there at once
    return () => {
      live = false;
      clearTimeout(rest);
    };
  }, [deck, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return plain && art ? <img key={art} className="yg-mural" data-plain="" src={address(art)} alt="" /> : <canvas key={key} ref={canvas} className="yg-mural" />;
}

/** Where the painting has burnt its way through the wall it glows on, and small sparks go up from its edge. A few small things, so that a page left alone is no
 *  photograph and no machine has to paint the whole of it anew. */
const SPARKS = Array.from({ length: 18 }, (_, i) => {
  const any = (k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1, right = i % 6 === 5; // the same each time, and in no row
  return { left: `${right ? 95 + any(1) * 4 : 6 + any(1) * 13}%`, top: `${12 + any(2) * 86}%`, '--wide': `${4 + any(3) ** 2 * 8}px`, '--goes': `${(any(4) - 0.35) * 90}px`, '--up': `${-70 - any(5) * 150}px`, animationDuration: `${5.2 + any(6) * 5}s`, animationDelay: `${-any(7) * 10}s` } as CSSProperties;
});
function Sparks({ deck }: { deck: string }) {
  return <span className="yg-sparks" aria-hidden style={{ '--el': lightOf({ attribute: fiveOf(deck)[0]?.[2] }) } as CSSProperties}>{SPARKS.map((style, i) => <i key={i} style={style} />)}</span>;
}

interface Fanned { deck: string; x: number; y: number; from: [number, number]; w: number }
/** The leader in the middle, the others to either side. */
const SPOT = [0, -1, 1, -2, 2], POINTS = 110, STAYS = 1700;

/** Beside the decks where the wall is free, over the head of the page on a phone. */
function placeOf(tile: Element, deck: string): Fanned {
  const r = tile.getBoundingClientRect(), seat = tile.closest('.t-seat')!.getBoundingClientRect(), seats = tile.closest('.t-door-seats')!.getBoundingClientRect(), wide = innerWidth - seat.right > 560;
  const w = wide ? 148 : Math.min(120, innerWidth * 0.21), x = wide ? seat.right + 60 + w * 1.7 : innerWidth / 2, high = w * 1.28;
  const y = wide ? Math.min(innerHeight - high * 0.75 - 20, Math.max(high * 0.75, r.top + r.height / 2)) : Math.max(high * 0.7, seats.top - high * 0.55);
  return { deck, x, y, w, from: [r.left + r.width / 2 - x, r.top + r.height / 2 - y] };
}

function Fan({ at }: { at: HTMLElement }) {
  const [fan, setFan] = useState<Fanned | null>(null);
  useEffect(() => {
    let soon = 0;
    const tileOf = (e: Event) => (e.target as Element).closest?.('.t-seat-deck') ?? null, deckOf = (tile: Element) => tile.querySelector<HTMLElement>('[data-deck]')?.dataset.deck;
    const show = (tile: Element, after: number) => {
      const deck = deckOf(tile);
      clearTimeout(soon);
      if (deck && fiveOf(deck).length) soon = window.setTimeout(() => setFan(placeOf(tile, deck)), after);
    };
    const shut = () => {
      clearTimeout(soon);
      setFan(null);
    };
    const over = (e: PointerEvent) => {
      const tile = e.pointerType === 'mouse' ? tileOf(e) : null;
      if (tile && !tile.contains(e.relatedTarget as Node | null)) show(tile, POINTS);
    };
    const out = (e: PointerEvent) => {
      const tile = e.pointerType === 'mouse' ? tileOf(e) : null;
      if (tile && !tile.contains(e.relatedTarget as Node | null)) shut();
    };
    const focus = (e: FocusEvent) => { if ((e.target as Element).matches?.('.t-seat-deck:focus-visible')) show(e.target as Element, 0); };
    const chosen = (e: MouseEvent) => { // the wall is free for whoever comes; a finger has only now shown which it means
      const tile = tileOf(e);
      if (!tile) return;
      shut();
      if ((e as PointerEvent).pointerType !== 'touch') return;
      show(tile, 0);
      setTimeout(() => setFan((had) => (had?.deck === deckOf(tile) ? null : had)), STAYS);
    };
    at.addEventListener('pointerover', over);
    at.addEventListener('pointerout', out);
    at.addEventListener('focusin', focus);
    at.addEventListener('focusout', shut);
    at.addEventListener('click', chosen);
    return () => {
      clearTimeout(soon);
      at.removeEventListener('pointerover', over);
      at.removeEventListener('pointerout', out);
      at.removeEventListener('focusin', focus);
      at.removeEventListener('focusout', shut);
      at.removeEventListener('click', chosen);
    };
  }, [at]);
  return fan && createPortal(
    <div key={fan.deck + fan.from} className="yg-fan" aria-hidden style={{ left: fan.x, top: fan.y, '--w': `${fan.w}px`, '--fx': `${fan.from[0]}px`, '--fy': `${fan.from[1]}px` } as CSSProperties}>
      {fiveOf(fan.deck).map(([name, art], i) => <span key={art} className="yg-deck-stone" style={{ '--i': SPOT[i], '--far': Math.abs(SPOT[i]), zIndex: 3 - Math.abs(SPOT[i]) } as CSSProperties}><span className="yg-paint"><Painting art={`ygo/${art}.jpg`} alt={name} width={160} /></span></span>)}
    </div>, at);
}

/** The court at noon, and the wall over it. Whoever stands on it steps forward when a match is asked for. */
export function Mural({ you, foe, going }: { you: string; foe: string; going?: boolean }) {
  const own = useRef<HTMLSpanElement>(null), [page, setPage] = useState<HTMLElement | null>(null);
  useEffect(() => setPage(own.current?.closest<HTMLElement>('.t-table') ?? null), []);
  useEffect(() => { for (const deck of [you, foe]) void relief(deck); }, [you, foe]); // they are in the floor of the match that is asked for next
  return <span className="yg-door" ref={own} data-going={going || undefined}><img className="yg-door-floor" src={floor} alt="" /><Leader deck={you} /><Sparks deck={you} />{page && <Fan at={page} />}</span>;
}
