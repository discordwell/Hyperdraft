/** The two pictures of the introduction, the picture of the door, and the face of a deck: all made of the board's own pieces. */
import type { CSSProperties } from 'react';
import type { Deck } from '../../types';
import { hallOf } from './art';
import { Cutout, Machine, Tags } from './Machine';
import { Sign } from './signs';
import { cutNamed } from './art';
import type { Card } from './types';

const pic = (file: string) => `/api/pic/clankers/CLAN/${file}.png`;
const piece = (name: string, file: string, kind: Card['kind'], power?: number, body?: number): Card => ({ name, kind, text: '', art: pic(file), printed_cost: 0, power, body });

const FOREMAN = piece('Ironclad Foreman', 'ironclad_foreman', 'chassis');
const RAIL = piece('Modular Railgun', 'modular_railgun', 'weapon');
const PLATE = piece('Tungsten Carapace', 'tungsten_carapace', 'armour');
const ALPHA = piece('Hum-Swarm Alpha', 'hum_swarm_alpha', 'chassis');
const SAW = piece('Tickle-Saw', 'tickle_saw', 'weapon');

const size = (file: string, h: number) => {
  const cut = cutNamed(file)!;
  return { w: (h * cut.w) / cut.h, h };
};

/** A figure of the introduction, in hundredths of the picture's height. */
function Stands({ robot, parts, file, h, left, way, className = '' }: { robot: Card; parts: Card[]; file: string; h: number; left: string; way: 1 | -1; className?: string }) {
  const { w } = size(file, h), all = parts.map((card, i) => ({ id: String(i), card }));
  return (
    <span className={`clk-shown ${className}`} style={{ left, width: `${w}cqh`, height: `${h}cqh`, marginLeft: `${-w / 2}cqh` }}>
      <Machine robot={robot} parts={all} w={w} h={h} way={way} unit="cqh" />
      <Tags robot={robot} parts={all} w={w} h={h} way={way} unit="cqh" tag={0} />
    </span>
  );
}

const ground = (who: 'you' | 'foe', shop: 'forge' | 'mirth') => ({ backgroundImage: `url(${hallOf(false, shop, who)})` }) as CSSProperties;

/** A part on the crane, coming down onto a robot. */
export const WeldScreen = () => (
  <div className="clk-screen">
    <i style={ground('you', 'forge')} />
    <span className="clk-shown clk-comes" style={{ left: '50%', width: '58cqh', height: '30cqh', marginLeft: '-36cqh' }}>
      <i className="clk-chain" /><Cutout card={RAIL} flip turn={18} />
    </span>
    <Stands robot={FOREMAN} parts={[PLATE]} file="ironclad_foreman" h={62} left="54%" way={-1} />
  </div>
);

/** A hit takes off the outermost part, and the rest flies on. */
export const HitScreen = () => (
  <div className="clk-screen">
    <i style={ground('foe', 'mirth')} /><i style={ground('you', 'forge')} />
    <Stands robot={ALPHA} parts={[]} file="hum_swarm_alpha" h={58} left="29%" way={1} />
    <span className="clk-shown clk-flies" style={{ left: '30%', width: '40cqh', height: '26cqh' }}><Cutout card={SAW} flip turn={-24} /></span>
    <Stands robot={FOREMAN} parts={[RAIL]} file="ironclad_foreman" h={62} left="74%" way={-1} />
    <svg className="clk-chalk" viewBox="0 0 100 50" preserveAspectRatio="none"><g strokeWidth="1"><path d="M58 41H44M20 41H8L6 30" strokeDasharray="4 2.4" vectorEffect="non-scaling-stroke" /></g></svg>
    <Sign kind="nut" n={29} next={25} className="clk-shown" style={{ left: '7%', bottom: '58cqh', fontSize: '8cqh' }} side={1} />
  </div>
);

export const DoorHall = () => (
  <div className="clk-door"><i style={ground('foe', 'mirth')} /><i style={ground('you', 'forge')} /></div>
);

export function DeckFace({ deck }: { deck: Deck }) {
  return <div className="clk-deck" data-shop={deck.id}>{deck.art && <Cutout card={{ name: deck.name, art: deck.art }} />}</div>;
}
