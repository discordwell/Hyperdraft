/** Pictures outside a match: the two of the introduction, the door, and the windows of its decks. They are made of the board's own parts. */
import { useEffect, useRef } from 'react';
import type { Deck } from '../../types';
import { useBaked } from './bake';
import { Gem } from './Gem';
import { Fire } from './Hearth';
import { Lit, Pane, Picture, Scale } from './Pane';
import { beds } from './layout';
import { makeAhead } from './stage';

const K = 1.4;
const pictureOf = (name: string) => `/api/pic/card/beyond/${name.includes('/') ? name : `kamigawa/${name}`}.png`;
const CARD = 'jugan_the_rising_star', TROUGH = { x: 0, y: 0, w: 330, h: 78, bed: [68, 76] as [number, number], across: 4 };

/** A card goes into the fire, and shines as a stone; one more mana. Then the same again. */
export function BurnScreen() {
  const brick = useBaked({ what: 'kiln', w: 200, h: 206, k: K }), places = beds(TROUGH, 4);
  return (
    <Scale.Provider value={K}>
      <div className="hs-screen hs-burn" data-lit="">
        <span className="hs-burn-kiln" data-fire="burns">{brick !== undefined && <span className="hs-mouth"><Fire /></span>}<Picture of={brick?.on} className="hs-kiln-brick" /></span>
        <span className="hs-burn-card"><Pane art={pictureOf(CARD)} shape="pane" /></span>
        <span className="hs-burn-trough">
          <Lit className="hs-trough-glass" job={{ what: 'trough', whose: 'you', w: TROUGH.w, h: TROUGH.h, k: K, beds: places, bed: TROUGH.bed }} />
          {['ninja_grandmaster_sasuke', 'lightning_bolt', CARD].map((art, i) => (
            <span key={art} className="hs-burn-stone" data-new={i === 2 ? '' : undefined} style={{ left: `${(places[i][0] / TROUGH.w) * 100}%` }}><Pane art={pictureOf(art)} shape="stone" /></span>
          ))}
        </span>
        <span className="hs-burn-mana"><Gem kind="mana" n={3} className="hs-burn-was" /><Gem kind="mana" n={4} className="hs-burn-is" /></span>
      </div>
    </Scale.Provider>
  );
}

/** A minion strikes the other window: a crack, and less life. */
export function FightScreen() {
  const crack = useBaked({ what: 'cracks', w: 224, h: 292, seed: 2, much: 2 });
  return (
    <Scale.Provider value={K}>
      <div className="hs-screen hs-fight">
        <span className="hs-fight-mine" data-lit=""><Pane art={pictureOf('ravnica/watchwolf')} shape="pane" /><Gem kind="attack" n={3} className="hs-attack" /><Gem kind="health" n={3} className="hs-health" /></span>
        <span className="hs-fight-hero" data-lit=""><Pane art={pictureOf('cloud_cuckoo_land')} shape="hero" edge="cool" size={[190, 283]} /><Picture of={crack?.on} className="hs-fight-crack" />
          <span className="hs-fight-life"><Gem kind="health" n={3} className="hs-burn-was" /><Gem kind="health" n={0} className="hs-burn-is" /></span>
        </span>
      </div>
    </Scale.Provider>
  );
}

/** The door: the wall, in the light of an afternoon. The windows of the decks stand in it. */
export function DoorWindow({ you, foe }: { you: string; foe: string }) {
  const own = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const table = own.current?.closest('.t-table');
    if (table) makeAhead(parseFloat(getComputedStyle(table).getPropertyValue('--t-strip')) || 40, { you: heroes.get(you), foe: heroes.get(foe) });
  }, [you, foe]);
  const wall = useBaked({ what: 'room', w: 1728, h: 934, k: 1, openings: [], table: 934 * 0.86, phone: false });
  return <span ref={own} className="hs-door" data-ready={wall ? '' : undefined}><Picture of={wall?.on} /></span>;
}

/** The paintings of the heroes, by their deck: what the door has shown, it can make ready for the table. */
const heroes = new Map<string, string>();
export function DeckWindow({ deck }: { deck: Deck }) {
  if (deck.art) heroes.set(deck.id, deck.art);
  return <span className="hs-deck-window" data-lit="">{deck.art ? <Pane art={deck.art} shape="hero" size={[190, 283]} /> : deck.name}</span>;
}
