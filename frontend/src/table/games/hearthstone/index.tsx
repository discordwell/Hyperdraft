import type { Board, Step } from '../../types';
import { defineGame, type BoardProps, type FaceProps } from '../../module';
import { CardBack, CardFace, Controls, Hand, Pile, Row, Stat, Thing, usePlay } from '../../kit';
import './hearthstone.css';

interface Card {
  name: string;
  text: string;
  attack: number | null;
  health: number | null;
  cost?: number;
  damage?: number;
  keywords?: string[];
  sick?: boolean;
  frozen?: boolean;
  art?: string;
  [key: string]: unknown;
}

interface Side {
  hero: string | null;
  power: string | null;
  power_used: boolean;
  life: number;
  armor: number;
  mana: number;
  crystals: number;
  weapon: [number, number] | null;
  hand: string[];
  hand_size: number;
  library: number;
  secrets: string[] | number;
  minions: string[];
  graveyard: string[];
  [key: string]: unknown;
}

interface HearthstoneBoard extends Board {
  active: 'you' | 'foe';
  you: Side;
  foe: Side;
  cards: Record<string, Card>;
}

const TERMS = {
  Battlecry: 'Happens when you play it from your hand.',
  Deathrattle: 'Happens when it dies.',
  Taunt: 'Enemies must attack this first.',
  Charge: 'Can attack the turn it comes.',
  'Divine Shield': 'The first damage it takes does nothing.',
  Stealth: 'Cannot be attacked or chosen until it attacks.',
  Windfury: 'Can attack twice each turn.',
  Secret: 'Lies hidden until the other side does what it waits for.',
  Freeze: 'A frozen one misses its next attack.',
  'Spell Damage': 'Your spells deal this much more.',
  Silence: 'Takes away its text and what was put on it.',
  Overload: 'You have this many fewer crystals next turn.',
};

const SIGNS: Record<string, string> = { taunt: '⛨', divine_shield: '◎', stealth: '◌', windfury: '≋', charge: '»', deathrattle: '☠', lifesteal: '♥', poisonous: '☣' };

function Face({ card, size }: FaceProps<Card>) {
  if (!card) return <CardBack className="hs-card">?</CardBack>;
  const kind = size === 'unit' ? 'unit' : card.attack === null ? 'spell' : card.damage === undefined && card.health !== null && !card.cost && card.health >= 30 ? 'hero' : 'unit';
  return (
    <CardFace
      className="hs-card" name={card.name} art={card.art} width={size === 'large' ? 290 : 140} cost={card.cost}
      left={size !== 'unit' && kind === 'unit' ? card.attack : undefined} right={size !== 'unit' ? card.health ?? undefined : undefined}
      style={{ '--t-frame': kind === 'spell' ? '#3f5f8f' : '#6d5138' } as React.CSSProperties}
    >
      <span className="hs-initial">{card.name.charAt(0)}</span>
    </CardFace>
  );
}

function Minion({ id, ghost }: { id: string; ghost: boolean }) {
  const card = usePlay<HearthstoneBoard>().card(id);
  if (!card) return null;
  return (
    <Thing id={id} ghost={ghost} className="hs-minion" data-taunt={card.keywords?.includes('taunt') ? '' : undefined} data-sick={card.sick ? '' : undefined}>
      <Face id={id} card={{ ...card, cost: undefined, name: '' }} size="unit" />
      <span className="hs-name">{card.name}</span>
      <span className="hs-signs">{card.keywords?.map((k) => <i key={k} title={k}>{SIGNS[k] ?? ''}</i>)}{card.frozen && <i>❄</i>}</span>
      <Stat of={`${id}.attack`} className="hs-attack" label="Attack" />
      <Stat of={`${id}.health`} className="hs-health" label="Health" />
    </Thing>
  );
}

function Hero({ who, side }: { who: 'you' | 'foe'; side: Side }) {
  const play = usePlay<HearthstoneBoard>();
  const power = side.power ? play.card(side.power) : undefined;
  const hero = side.hero ? play.card(side.hero) : undefined;
  return (
    <div className="hs-side" data-who={who}>
      <div className="hs-mana" aria-label={`${side.mana} of ${side.crystals} mana`}>
        <Stat of={`${who}.mana`} floats={false} />
        <span>{Array.from({ length: Math.max(side.crystals, side.mana) }, (_, i) => <i key={i} data-full={i < side.mana ? '' : undefined} />)}</span>
      </div>
      {side.hero && (
        <Thing id={side.hero} className="hs-hero">
          <span className="hs-initial">{hero?.name.charAt(0)}</span>
          <span className="hs-name">{hero?.name}</span>
          {side.weapon && <span className="hs-attack">{side.weapon[0]}</span>}
          <Stat of={`${who}.life`} className="hs-health" label="Life" />
          <Stat of={`${who}.armor`} className="hs-armor" quiet label="Armor" />
        </Thing>
      )}
      {side.power && <Thing id={side.power} className="hs-power" data-used={side.power_used ? '' : undefined}><span>{power?.name}</span></Thing>}
      {typeof side.secrets === 'number' ? side.secrets > 0 && <span className="hs-secret">? {side.secrets}</span>
        : side.secrets.map((s) => <Thing key={s} id={s} className="hs-secret">? {play.card(s)?.name}</Thing>)}
    </div>
  );
}

function Table({ board }: BoardProps<HearthstoneBoard>) {
  const { zone } = usePlay();
  return (
    <div className="hs">
      <div className="hs-far">
        <div className="hs-backs" aria-label={`${board.foe.hand_size} cards in hand`}>
          {Array.from({ length: board.foe.hand_size }, (_, i) => <CardBack key={i} className="hs-card" />)}
        </div>
        <Hero who="foe" side={board.foe} />
        <div className="hs-piles"><Pile of="foe.library" label="Its deck" /><Pile of="foe.graveyard" label="Its graveyard" /></div>
      </div>
      <Row prefix="foe" className="hs-row" data-who="foe">{zone('foe.minions').map((m) => <Minion key={m.id} {...m} />)}</Row>
      <Row className="hs-row" data-who="you">{zone('you.minions').map((m) => <Minion key={m.id} {...m} />)}</Row>
      <div className="hs-near">
        <Hero who="you" side={board.you} />
        <Hand />
        <div className="hs-right">
          <Controls />
          <div className="hs-piles"><Pile of="you.library" label="Your deck" /><Pile of="you.graveyard" label="Your graveyard" /></div>
        </div>
      </div>
    </div>
  );
}

function tell(step: Step<HearthstoneBoard>, before: HearthstoneBoard) {
  const card = (id: string | null | undefined) => (id ? step.board.cards[id] ?? before.cards[id] : undefined)?.name ?? 'a card';
  const at = step.targets.length ? step.targets.map((t) => card(t)).join(' and ') : null;
  switch (step.kind) {
    case 'play_card': return `${step.by === 'you' ? 'play' : 'plays'} ${card(step.source)}${at ? ` on ${at}` : ''}`;
    case 'attack': return `${step.by === 'you' ? 'attack' : 'attacks'} ${at} with ${card(step.source)}`;
    case 'hero_power': return `${step.by === 'you' ? 'use' : 'uses'} ${card(step.source)}${at ? ` on ${at}` : ''}`;
    case 'end_turn': return step.by === 'you' ? 'end your turn' : 'ends its turn';
    default: return step.label;
  }
}

export default defineGame<HearthstoneBoard>({
  id: 'hearthstone',
  name: 'Hearthstone',
  line: 'Minions, spells and a hero power. Bring the other hero to nothing.',
  theme: {
    '--t-ground': '#c9d6d8', '--t-ink': '#1d2b33', '--t-panel': '#f6f3ea', '--t-panel-ink': '#22282b', '--t-accent': '#2d5f8a',
    '--t-accent-ink': '#fff', '--t-can': '#1f9d63', '--t-aim': '#c4303c', '--t-display': "'Fraunces', Georgia, serif",
  },
  Board: Table,
  Face,
  terms: TERMS,
  about: (card) => ({
    text: card.text,
    line: card.attack === null ? 'Spell' : undefined,
    terms: (card.keywords ?? []).map((k) => Object.keys(TERMS).find((t) => t.toLowerCase() === k.replace('_', ' ')) ?? ''),
  }),
  intro: [
    { title: 'Spend your crystals', text: 'Every card costs mana, and you have one crystal more each turn. Drag a card onto the table to play it.', picture: <div className="hs-intro"><i /><i /><i /></div> },
    { title: 'Bring the hero to 0', text: 'Drag a minion onto what it should attack. Both deal their attack to each other. Taunt must be attacked first.', picture: <div className="hs-intro"><b className="hs-attack">4</b><b className="hs-health">3</b></div> },
  ],
  tell,
  cause: (over) => (over.cause === 'hero at 0' ? (over.won ? 'Their hero fell' : 'Your hero fell') : over.cause),
});
