/** The two pictures of the introduction, the picture of the door, and the face of a deck: all made of the board's own pieces. */
import { useEffect, type CSSProperties } from 'react';
import type { Deck } from '../../types';
import { cutNamed, hallOf } from './art';
import { Cutout, Machine, type MachineProps } from './Machine';
import { fetchForDoor } from './pictures';
import SAID from './said.json';
import { Sign } from './signs';
import type { Card, Shop } from './types';

const { workshop } = SAID.numbers;
const card = (name: keyof typeof SAID.shown): Card & { power: number; body: number } => ({ name, text: '', printed_cost: 0, ...SAID.shown[name], kind: SAID.shown[name].kind as Card['kind'] });
const FOREMAN = card('Ironclad Foreman'), RAIL = card('Modular Railgun'), PLATE = card('Tungsten Carapace'), BOT = card('Sparkbot'), SAW = card('Tickle-Saw');

/** A figure of the introduction, in hundredths of the picture's height. */
function Stands({ robot, parts, h, left, way, className = '', part }: { robot: Card; parts: Card[]; h: number; left: string; way: 1 | -1; className?: string; part?: MachineProps['part'] }) {
  const cut = cutNamed(robot.art.split('/').pop()!.replace('.png', ''))!, w = (h * cut.w) / cut.h;
  return (
    <span className={`clk-shown ${className}`} style={{ left, width: `${w}cqh`, height: `${h}cqh`, marginLeft: `${-w / 2}cqh` }}>
      <Machine robot={robot} parts={parts.map((c, i) => ({ id: String(i), card: c }))} w={w} h={h} way={way} unit="cqh" part={part} />
    </span>
  );
}

const ground = (who: 'you' | 'foe', shop: Shop) => ({ backgroundImage: `url(${hallOf(false, shop, who)})` }) as CSSProperties;
const at = (left: string, bottom: string, size: number) => ({ left, bottom, fontSize: `${size}cqh` }) as CSSProperties;

/** A gun comes down on the crane and the robot is worth more; a hit comes, and the gun is what it takes. */
export const WeldScreen = () => (
  <div className="clk-screen">
    <i style={ground('you', 'forge')} />
    <Stands robot={FOREMAN} parts={[PLATE, RAIL]} h={62} left="52%" way={-1} part={(id, box, inside) => (
      <span key={id} {...box} className={`${box.className}${id === '1' ? ' clk-1-gun' : ''}`}>{id === '1' && <i className="clk-chain" />}{inside}</span>
    )} />
    <span className="clk-shown clk-1-less" style={at('52%', '9cqh', 7.6)}><Sign kind="blade" n={FOREMAN.power + PLATE.power} /><Sign kind="nut" n={FOREMAN.body + PLATE.body} /></span>
    <span className="clk-shown clk-1-more" style={at('52%', '9cqh', 7.6)}><Sign kind="blade" n={FOREMAN.power + PLATE.power + RAIL.power} /><Sign kind="nut" n={FOREMAN.body + PLATE.body + RAIL.body} /></span>
    <span className="clk-shown clk-1-hit" style={at('43%', '64cqh', 6.4)}><Sign kind="blade" n={RAIL.body} /></span>
    <Star className="clk-1-star" style={{ left: '43%', bottom: '64cqh' }} />
  </div>
);

/** One robot goes at another, breaks it, and what is left of the hit takes the workshop down. */
export const HitScreen = () => {
  const hit = FOREMAN.power + RAIL.power, stops = BOT.body + SAW.body, on = hit - stops;
  return (
    <div className="clk-screen">
      <i style={ground('foe', 'mirth')} /><i style={ground('you', 'forge')} />
      <Stands robot={BOT} parts={[SAW]} h={42} left="36%" way={1} className="clk-2-bot" />
      <span className="clk-shown clk-2-bot" style={at('36%', '9cqh', 7)}><Sign kind="nut" n={stops} /></span>
      <span className="clk-shown clk-2-saw" style={{ left: '37%', bottom: '6cqh', width: '30cqh', height: '20cqh' }}><Cutout card={SAW} flip turn={-24} /></span>
      <Stands robot={FOREMAN} parts={[RAIL]} h={62} left="75%" way={-1} className="clk-2-me" />
      <span className="clk-shown clk-2-me" style={at('75%', '9cqh', 7.6)}><Sign kind="blade" n={hit} /></span>
      <Star className="clk-2-star" style={{ left: '42%', bottom: '34cqh' }} />
      <span className="clk-shown clk-2-on" style={at('12%', '62cqh', 5.6)}><Sign kind="blade" n={on} /></span>
      <span className="clk-shown clk-2-full" style={at('12%', '62cqh', 10)}><Sign kind="nut" n={workshop} /></span>
      <span className="clk-shown clk-2-less" style={at('12%', '62cqh', 10)}><Sign kind="nut" n={workshop - on} /></span>
    </div>
  );
};

/** A hit, in one shape. */
const Star = ({ className, style }: { className: string; style: CSSProperties }) => (
  <svg className={`clk-star ${className}`} style={style} viewBox="-10 -10 20 20" aria-hidden>
    {([['#b8361a', 9.6, 0], ['#ee8527', 7.2, 0.2], ['#ffe9a8', 4.2, 0.5]] as const).map(([ink, r, turn]) => (
      <path key={ink} fill={ink} d={`M${Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2 + turn, l = i % 2 ? r * 0.42 : r * (0.72 + ((i * 7) % 5) * 0.07); return `${(Math.cos(a) * l).toFixed(2)} ${(Math.sin(a) * l).toFixed(2)}`; }).join('L')}Z`} />
    ))}
  </svg>
);

/** The hall of the two that are picked, as the match will show it; and while one looks, all the paintings of the match are fetched. */
export function DoorHall({ you, foe }: { you: string; foe: string }) {
  const [mine, theirs] = [you, foe].map((id) => id as Shop);
  useEffect(() => void fetchForDoor([mine, theirs], window.innerWidth <= 700), [mine, theirs]);
  return <div className="clk-door"><i style={ground('foe', theirs)} /><i style={ground('you', mine)} /></div>;
}

export function DeckFace({ deck }: { deck: Deck }) {
  return <div className="clk-deck" data-shop={deck.id}>{deck.art && <Cutout card={{ name: deck.name, art: deck.art }} />}</div>;
}
