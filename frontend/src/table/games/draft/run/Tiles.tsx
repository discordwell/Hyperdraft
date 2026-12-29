/**
 * The pick on a phone. The whole pack lies there as tiles, each with its picture, name, cost and strength in the colour of its card; beside it, or under it, is what is
 * yours, by name. The card a finger has touched stands there large and whole, and lies over none of the pack. (Until 2026-12-29 it was a row one leafed through:
 * of fifteen cards two and a half could be read, and what one had taken was a speck of 20 px.)
 */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Painting } from '../../../kit';
import { COLOURS, Cost, MagicFace, Pip, drawn, frameOf } from '../../../magic';
import { Tick } from '../../../kit/icons';
import type { PackCard, Picking } from './api';
import { TILE } from './feel';
import { Lines, byCost, lengthOf } from './piles';
import { DeckSign, some } from './signs';
import { asCard, asMeant, useRoom } from './touch';
import type { Told } from './tutorial';
import { countOf } from './Window';
import { WORDS } from './words';

const GAP = 6, SLIM = 0.9; // px; and how much narrower than high a tile may be before its name suffers

/** So many side by side that each tile is as large as it can be. */
export function tiled(n: number, w: number, h: number): { across: number; rows: number } {
  let best = { across: 1, rows: n, size: 0 };
  for (let rows = 1; rows <= n; rows++) {
    const across = Math.ceil(n / rows), size = Math.min((w - GAP * (across - 1)) / across, ((h - GAP * (rows - 1)) / rows) * SLIM);
    if (size > best.size) best = { across, rows, size };
  }
  return best;
}

/** By this a name stands as large as its plate has room for it on one line, or on the two that come out most alike: so many letters has the longer one. */
export function named(name: string): CSSProperties {
  const words = name.split(' '), two = words.slice(1).map((_, i) => Math.max(words.slice(0, i + 1).join(' ').length, words.slice(i + 1).join(' ').length));
  return { '--one': name.length, '--two': Math.min(name.length, ...two) } as CSSProperties;
}

function Tile({ name, card, taken, looked, meant }: { name: string; card: PackCard; taken: boolean; looked: boolean; meant: object }) {
  return (
    <div {...asCard(name, taken ? `${name}, taken` : name)} {...meant} className="dr-tile" data-pack-card="" data-frame={frameOf(card)} data-glide={taken ? undefined : name} data-taken={taken ? '' : undefined} data-looked={looked ? '' : undefined} aria-pressed={taken}>
      <Painting art={drawn(card.art)} width={TILE} />
      <Cost of={card.cost} />
      {card.power !== undefined && <strong>{card.power}/{card.toughness}</strong>}
      <b style={named(name)}>{name}</b>
      {taken && <span className="dr-tick"><Tick /></span>}
      <div className="dr-whole" aria-hidden><MagicFace id={name} card={card} size="large" /></div>
    </div>
  );
}

/** The pack. The places stay as they are while two are taken: nothing jumps under the finger. */
export function Tiles({ run, taken, looked, told }: { run: Picking; taken: readonly string[]; looked: string | null; told: Told | null }) {
  const own = useRef<HTMLDivElement>(null), room = useRoom(own), { across, rows } = tiled(run.pack.length, room.w, room.h);
  return (
    <div ref={own} className="dr-pack dr-tiles" data-pack="" data-drop="pack" style={{ '--across': across, '--rows': rows, '--gap': `${GAP}px` } as CSSProperties}>
      {room.w > 0 && run.pack.map((n) => <Tile key={n} name={n} card={run.cards[n]} taken={taken.includes(n)} looked={n === looked} meant={asMeant(told?.lit ?? [], n, told?.cost ? 'cost' : '')} />)}
    </div>
  );
}

const LINE_PX = [18, 25], BETWEEN = 2;
/** What is yours by name, how many of each colour over it; or, in its place, the card a finger has touched. */
export function Own({ run, names, taken, over, looked, onList, children }: { run: Picking; names: string[]; taken: readonly string[]; over: string | null; looked: string | null; onList: () => void; /** What of it goes together. */ children: ReactNode }) {
  const roll = useRef<HTMLDivElement>(null), room = useRoom(roll), count = countOf(names, run.cards), newest = over ?? taken[taken.length - 1];
  const line = Math.max(LINE_PX[0], Math.min(LINE_PX[1], room.h / Math.max(1, names.length) - BETWEEN));
  // The newest is in sight.
  useLayoutEffect(() => {
    const at = newest && roll.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(newest)}"]`), box = roll.current;
    if (!at || !box) return;
    const top = at.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + at.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 2;
  }, [newest, room.h]);
  const mine = !!looked && names.includes(looked), can = !!looked && run.pack.includes(looked) && !run.guest;
  return (
    <div className="dr-own" data-looks={looked ? '' : undefined}>
      <p className="dr-tallies" role="img" aria-label={COLOURS.filter((c) => count[c]).map((c) => `${count[c]} ${WORDS[c]}`).join(', ') || 'No colours yet'}>
        {COLOURS.map((c) => <span key={c} data-none={count[c] ? undefined : ''} data-say={`${some(count[c], 'card')} of yours ${count[c] === 1 ? 'is' : 'are'} ${WORDS[c]}.`}><Pip of={c} /><b key={count[c]} data-counts="">{count[c]}</b></span>)}
      </p>
      {children}
      <div ref={roll} className="dr-roll" style={{ '--line': `${line}px`, '--between': `${BETWEEN}px` } as CSSProperties}>
        <Lines names={[...names].sort(byCost(run.cards))} cards={run.cards} columns={1} fresh={taken} ghost={over} />
      </div>
      {looked && (
        <div className="dr-looked">
          <div key={looked} {...asCard(looked, can ? (mine ? `Put ${looked} back` : `Take ${looked}`) : looked)} data-large="" style={lengthOf(looked, run.cards[looked])}>
            <MagicFace id={looked} card={run.cards[looked]} size="large" />
            {can && <span className="t-button dr-takes" data-back={mine ? '' : undefined} aria-hidden>{mine ? 'Put back' : 'Take'}</span>}
          </div>
          {names.length > 0 && <button type="button" className="t-button dr-list" aria-label="Your cards" data-say="What you have taken so far." onClick={onList}><DeckSign />{names.length}</button>}
        </div>
      )}
    </div>
  );
}
