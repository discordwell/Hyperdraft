import type { CSSProperties, ReactNode } from 'react';
import type { Board, Step } from '../../types';
import { defineGame, type BoardProps, type FaceProps } from '../../module';
import { CardBack, CardFace, Controls, Hand, MoveButton, Painting, Pile, Place, Stat, Thing, usePlay } from '../../kit';
import './hearthstone.css';

interface Card {
  name: string;
  kind: 'minion' | 'spell' | 'weapon' | 'power' | 'hero';
  class: string;
  tribe: string;
  text: string;
  in_play: string;
  ember: string | null;
  glow: string | null;
  trap: string | null;
  cost: number;
  attack?: number;
  health?: number;
  keywords?: string[];
  can_attack?: boolean;
  frozen?: boolean;
  art: string;
  [key: string]: unknown;
}

interface Side {
  class: string;
  hero: string;
  power: string;
  power_used: boolean;
  life: number;
  armor: number;
  mana: number;
  mana_next_turn: number;
  stones: number;
  stones_max: number;
  hearth: string[];
  face_down: string[];
  burns_left: number;
  dim_now: number;
  dim_next: number;
  weapon: string | null;
  hand: string[];
  hand_size: number;
  deck: number;
  next_empty_draw: number;
  minions: string[];
  graveyard: string[];
  [key: string]: unknown;
}

interface HearthstoneBoard extends Board {
  active: 'you' | 'foe';
  phase: 'mulligan' | 'main' | 'over';
  ask: { by: 'you' | 'foe'; from: string; what?: string } | null;
  put_back: string[];
  you: Side;
  foe: Side;
  cards: Record<string, Card>;
}

type Who = 'you' | 'foe';

const TERMS = {
  Hearth: 'The cards you burned. It holds nine, and gives 1 mana a turn for each, and 1 for its own fire.',
  Stone: 'A card in the hearth: 1 mana a turn. With each turn there it costs 1 less, if you take it back.',
  Burn: 'Put a card of your hand into your hearth, once a turn.',
  Ember: 'Happens when you burn the card.',
  Glow: 'Works while the card lies in your hearth.',
  Trap: 'Is burned face down, and springs once, on the enemy’s turn.',
  Melt: 'The stone is gone, and its mana with it.',
  Dim: 'That many of your stones give no mana next turn.',
  Taunt: 'Enemies must attack this first.',
  Rush: 'Can attack minions the turn it comes.',
  Charge: 'Can attack the turn it comes.',
  Shield: 'The first damage it takes does nothing.',
  Lifesteal: 'Its damage heals your hero as much.',
  Poison: 'Destroys any minion it hurts.',
  Stealth: 'Cannot be attacked or chosen until it attacks.',
  Windfury: 'Can attack twice each turn.',
  Freeze: 'It misses its next attack.',
  Armor: 'Is lost before life.',
};

const SIGNS: Record<string, string> = { Taunt: '⛨', Shield: '◎', Stealth: '◌', Windfury: '≋', Charge: '»', Rush: '›', Lifesteal: '♥', Poison: '☣' };
const MARKS = ['ember', 'glow', 'trap'] as const;
const FRAMES: Record<string, string> = { spell: '#3d5a86', weapon: '#6b6f78', minion: '#6b5440', hero: '#38566b', power: '#38566b' };

function Marks({ card }: { card: Card }) {
  return <span className="hs-marks">{MARKS.filter((m) => card[m] !== null).map((m) => <i key={m} data-mark={m} title={m}>{m}</i>)}</span>;
}

/** Whether this card can be known: a preview that turns something up may only say that it is there. */
const known = (card: Card | undefined): card is Card => typeof card?.name === 'string';

function Face({ card, size }: FaceProps<Card>) {
  if (!known(card)) return <CardBack className="hs-card" />;
  const body = size === 'unit' ? false : card.attack !== undefined;
  return (
    <div className="hs-card">
      <CardFace
        name={card.name} art={card.art} width={size === 'large' ? 290 : 140} cost={size === 'unit' || card.trap !== null ? undefined : card.cost}
        left={body ? card.attack : undefined} right={body ? card.health : undefined}
        style={{ '--t-frame': FRAMES[card.kind] } as CSSProperties}
      />
      {size !== 'unit' && <Marks card={card} />}
    </div>
  );
}

function Minion({ id, ghost }: { id: string; ghost: boolean }) {
  const card = usePlay<HearthstoneBoard>().card(id);
  return (
    <Thing id={id} ghost={ghost} className="hs-minion" data-taunt={card?.keywords?.includes('Taunt') ? '' : undefined}>
      <Face id={id} card={card} size="unit" />
      <span className="hs-signs">{card?.keywords?.map((k) => <i key={k} title={k}>{SIGNS[k] ?? ''}</i>)}{card?.frozen && <i title="Frozen">❄</i>}</span>
      <Stat of={`${id}.attack`} className="hs-attack" label="Attack" />
      <Stat of={`${id}.health`} className="hs-health" label="Health" />
    </Thing>
  );
}

/** The cards somebody burned, nine places for them. The last ones are dark while they are dimmed. */
function Hearth({ who, side }: { who: Who; side: Side }) {
  const { zone, card: find, preview, board: { phase } } = usePlay<HearthstoneBoard>();
  const card = (id: string) => (known(find(id)) ? find(id) : undefined);
  const stones = zone(`${who}.hearth`);
  const then = (preview?.board as HearthstoneBoard | undefined)?.[who].face_down;
  const down = [...side.face_down, ...(Array.isArray(then) ? then : [])];
  const inside = (
    <>
      <div className="hs-fire" aria-label={`${side.mana} mana left`}>
        <Stat of={`${who}.mana`} floats={false} /><small>of {side.stones + 1 - side.dim_now}</small>
        {who === 'you' && phase === 'main' && side.burns_left > 0 && <em>Burn a card</em>}
        {side.dim_next > 0 && <em>{side.dim_next} dim next turn</em>}
      </div>
      <div className="hs-stones">
        {stones.map((s, i) => (
          <Thing key={s.id} id={s.id} ghost={s.ghost} className="hs-stone" data-down={down.includes(s.id) ? '' : undefined}
            data-dim={i >= stones.length - side.dim_now ? '' : undefined} label={card(s.id)?.name ?? 'A trap, face down'}>
            {down.includes(s.id) && who === 'foe' ? <CardBack>?</CardBack> : <Painting art={card(s.id)?.art} width={70} />}
            {card(s.id) && <Marks card={card(s.id)!} />}
            {card(s.id) && card(s.id)!.trap === null && <Stat of={`${s.id}.cost`} className="hs-price" floats={false} good="down" label="Costs, taken back" />}
          </Thing>
        ))}
        {Array.from({ length: Math.max(0, side.stones_max - stones.length) }, (_, i) => <i key={i} className="hs-gap" />)}
      </div>
    </>
  );
  return who === 'you' ? <Place name="hearth" className="hs-hearth" data-who={who} label="Your hearth">{inside}</Place>
    : <div className="hs-hearth" data-who={who}>{inside}</div>;
}

function Hero({ who, side }: { who: Who; side: Side }) {
  const { card } = usePlay<HearthstoneBoard>();
  const hero = card(side.hero);
  const power = card(side.power);
  const weapon = side.weapon ? card(side.weapon) : undefined;
  return (
    <div className="hs-side" data-who={who}>
      <Thing id={side.hero} className="hs-hero">
        <Painting art={hero?.art} width={150} focus="50% 20%" />
        <span className="hs-name">{hero?.name}</span>
        <Stat of={`${side.hero}.attack`} className="hs-attack" quiet floats={false} label="Attack" />
        <Stat of={`${who}.life`} className="hs-health" label="Life" />
        <Stat of={`${who}.armor`} className="hs-armor" quiet label="Armor" />
      </Thing>
      <Thing id={side.power} className="hs-power" data-used={side.power_used ? '' : undefined}>
        <Painting art={power?.art} width={90} /><b>{String(power?.power_cost ?? '')}</b><span>{power?.name}</span>
      </Thing>
      {side.weapon && weapon && (
        <Thing id={side.weapon} className="hs-power">
          <Painting art={weapon.art} width={90} /><span>{weapon.name} {weapon.attack}/{weapon.health}</span>
        </Thing>
      )}
    </div>
  );
}

function Table({ board, table }: BoardProps<HearthstoneBoard>) {
  const { zone, card } = usePlay<HearthstoneBoard>();
  const unknown = board.foe.hand_size - board.foe.hand.length;
  const none = table.moves.find((m) => m.kind === 'pick' && m.targets.length === 0);
  const said: ReactNode = board.phase === 'mulligan' ? 'Tap what you want to put back' : board.ask?.by === 'you' ? board.ask.what : null;
  return (
    <div className="hs">
      <div className="hs-far">
        <div className="hs-backs" aria-label={`${board.foe.hand_size} cards in hand`}>
          {Array.from({ length: unknown }, (_, i) => <CardBack key={i} className="hs-card" />)}
          {board.foe.hand.map((id) => <Thing key={id} id={id}><Face id={id} card={card(id)} size="tiny" /></Thing>)}
        </div>
        <Hero who="foe" side={board.foe} />
        <div className="hs-piles"><Pile of="foe.deck" label="Its deck" /><Pile of="foe.graveyard" label="Its graveyard" /></div>
      </div>
      <div className="hs-row" data-who="foe">{zone('foe.minions').map((m) => <Minion key={m.id} {...m} />)}</div>
      <Place name="table" className="hs-row" data-who="you" label="Your side">
        {zone('you.minions').map((m) => <Minion key={m.id} {...m} />)}
        {said && <div className="hs-said">{said}{none && <MoveButton move={none} />}</div>}
      </Place>
      <Hearth who="foe" side={board.foe} />
      <Hearth who="you" side={board.you} />
      <div className="hs-near">
        <Hero who="you" side={board.you} />
        <Place name="hand" className="hs-hand" label="Your hand">
          <Hand>{(c) => <div data-back={board.put_back.includes(c.id) ? '' : undefined}><Face id={c.id} card={card(c.id)} size="hand" /></div>}</Hand>
        </Place>
        <div className="hs-right">
          <Controls />
          <div className="hs-piles"><Pile of="you.deck" label="Your deck" /><Pile of="you.graveyard" label="Your graveyard" /></div>
        </div>
      </div>
    </div>
  );
}

function tell(step: Step<HearthstoneBoard>, before: HearthstoneBoard) {
  const card = (id: string | null | undefined) => (id ? step.board.cards[id] ?? before.cards[id] : undefined)?.name ?? 'a card';
  const at = step.targets.length ? card(step.targets[0]) : null;
  const on = at ? ` on ${at}` : '';
  switch (step.kind) {
    case 'play': return `plays ${card(step.source)}${on}`;
    case 'burn': return `burns ${card(step.source)}${on}`;
    case 'take': return `takes ${card(step.source)} back`;
    case 'attack': return `attacks ${at} with ${card(step.source)}`;
    case 'power': return `uses ${card(step.source)}${on}`;
    case 'pick': return `chooses ${at ?? 'no more'}`;
    case 'toss': return 'looks through the hand';
    case 'done': return `${step.label.charAt(0).toLowerCase()}${step.label.slice(1)}`.replace(/^keep/, 'keeps').replace(/^put/, 'puts');
    case 'end': return 'ends the turn';
    default: return step.label;
  }
}

export default defineGame<HearthstoneBoard>({
  id: 'hearthstone',
  name: 'Hearthstone',
  line: 'Burn your cards to pay for the others.',
  theme: {
    '--t-ground': '#cfd9dc', '--t-ink': '#1d2b33', '--t-panel': '#f4f3ee', '--t-panel-ink': '#22282b', '--t-accent': '#2d5f8a',
    '--t-accent-ink': '#fff', '--t-can': '#17835a', '--t-aim': '#c4303c', '--t-display': "'Fraunces', Georgia, serif",
  },
  Board: Table,
  Face,
  terms: TERMS,
  about: (card) => ({
    text: card.text,
    line: [card.class, card.tribe || card.kind.charAt(0).toUpperCase() + card.kind.slice(1)].join(' · '),
    terms: card.keywords ?? [],
  }),
  intro: [
    { title: 'Burn a card for mana', text: 'Once a turn, drag a card into your hearth. It gives 1 mana every turn, and gets cheaper there. Take it back when you want it.', picture: <div className="hs-intro"><i /><i /><i /></div> },
    { title: 'Bring the hero to 0', text: 'Play minions, and drag them onto what they should attack. Both deal their Attack to each other.', picture: <div className="hs-intro"><b className="hs-attack">4</b><b className="hs-health">3</b></div> },
  ],
  tell,
  endWord: (move) => (move.kind === 'done' ? move.label : 'End turn'),
  cause: (over) => {
    if (over.cause === 'the hero fell') return over.won ? 'Their hero fell' : 'Your hero fell';
    if (over.cause === 'the deck ran out') return over.won ? 'Their deck ran out' : 'Your deck ran out';
    return over.cause;
  },
  dies: (from, to) => /minions|weapon/.test(from) && (to === null || /graveyard/.test(to)),
});
