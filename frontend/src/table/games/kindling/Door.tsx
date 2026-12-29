/** The door: the room of the match in the evening. Of each deck a small creature stands on the table, and behind it, on the
 * wall, the shadow of the largest it can become. */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { say } from '../../audio';
import type { Deck } from '../../types';
import { measure, paper, shadow } from './figures';
import { isNarrow } from './layout';
import { roomFor } from './Room';
import { Candle, Flame } from './signs';
import { warm } from './warm';
import dusk from './room/desk.dusk.webp';

/** The largest of each deck once more, small, for the pictures one chooses by: 260 px high of the 982 of `figures/`, 10 to 20 KB instead of 150 to 220 (all six were fetched before the door stood,
 * 2026-12-29). Made from those: a figure painted anew is made small again. */
const SMALL = import.meta.glob<string>('./door/*.webp', { eager: true, query: '?url', import: 'default' });
/** Who stands there, whose shadow it throws, and the shadow's colour. */
const PUPPETS: Record<string, readonly [small: string, vast: string, tint: string]> = {
  storm: ['sizzle', 'monsoon', '#27519f'],
  orchard: ['twiglet', 'threesister', '#3a7a45'],
  fen: ['mossling', 'fenking', '#5a6a22'],
  thieves: ['flitter', 'hush', '#5b3f94'],
  tent: ['cackle', 'finale', '#a5332c'],
  dawn: ['downy', 'twinblade', '#b07a18'],
};

/** Where the table begins in the picture of the room, as a share of its height, and that picture's width by its height. */
const EDGE = 0.634, ROOM = 1728 / 934;

/** The wall and the table, laid so that the puppets' feet are at the table's edge, wherever the page has put them. */
export function DoorPicture() {
  const room = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const door = room.current?.closest('.t-door');
    if (!door) return;
    const lay = () => {
      const feet = door.querySelector('.t-seat-face')?.getBoundingClientRect().bottom ?? innerHeight * EDGE;
      const height = Math.max(feet / EDGE, (innerHeight - feet) / (1 - EDGE), innerWidth / ROOM);
      room.current?.style.setProperty('--feet', `${feet}px`);
      room.current?.style.setProperty('--room', `${height}px`);
    };
    lay();
    const later = setTimeout(() => warm(roomFor(!isNarrow())), 400);
    const seen = new ResizeObserver(lay);
    for (const it of [door, ...door.querySelectorAll('.t-door-head, .t-seat-now')]) seen.observe(it); // what stands over the feet grows as its typeface comes, and the page does not: the candles stood 40 px over the table
    addEventListener('resize', lay);
    addEventListener('scroll', lay, true);
    return () => { clearTimeout(later); seen.disconnect(); removeEventListener('resize', lay); removeEventListener('scroll', lay, true); };
  }, []);
  return (
    <div className="kin-door" ref={room}>
      <img src={dusk} alt="" />
      <i className="kin-door-night" />
      <div className="kin-door-candles">
        {[118, 176, 142].map((h, i) => (
          <span key={i} className="kin-candle" data-state="burns" style={{ left: `${50 + (i - 1) * 32}%`, height: h + 16, width: 32, '--i': i } as CSSProperties}>
            <Candle h={h} w={16} i={i} cold={false} /><i className="kin-halo" /><Flame />
          </span>
        ))}
      </div>
    </div>
  );
}

export function DeckFace({ deck }: { deck: Deck }) {
  const own = useRef<HTMLSpanElement>(null), was = useRef(deck.id);
  useLayoutEffect(() => { // another one stands up there: heard as it is on the table
    if (was.current === deck.id) return;
    was.current = deck.id;
    say('lay', { after: 0.08, gain: -2, pan: own.current!.closest('.t-seat:last-child') ? 0.35 : -0.35 });
  }, [deck.id]);
  const [small, vast, tint] = PUPPETS[deck.id] ?? PUPPETS.storm;
  const cast = measure(vast).shadow;
  return (
    <span ref={own} key={deck.id} className="kin-puppet" style={{ '--tint': tint } as CSSProperties}>
      <i className="kin-puppet-shade" data-looks={measure(vast).looks} style={{ aspectRatio: String(cast?.r ?? 1), WebkitMaskImage: `url(${shadow(vast)})`, maskImage: `url(${shadow(vast)})` }} />
      <img className="kin-puppet-small" data-looks={measure(small).looks} src={paper(small)} alt="" draggable={false} />
      <img className="kin-puppet-vast" data-looks={measure(vast).looks} src={SMALL[`./door/${vast}.webp`] ?? paper(vast)} alt="" draggable={false} loading="lazy" />
    </span>
  );
}
