/** The two pictures of the introduction, and the cloth behind the door. */
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { Skull } from '../../kit';
import type { Card } from '../../magic';
import { introSeen } from '../../memory';
import { bake, useBaked, type Job } from './cloth/bake';
import { crownOf } from './cloth/plants';
import type { Dye } from './cloth/dye';
import { Ground, plant, Ribs, Sheet, Tree, u } from './Cloth';
import { dyesOf, sizeOf } from './cut';
import { Face } from './Face';
import { Body, figureOf, tuftOf } from './Figure';
import { cluster, layout } from './layout';
import { Blade, Blossom, Standard } from './Signs';

const known = (name: string, cost: string, colors: Card['colors'], power: number, toughness: number): Card =>
  ({ name, cost, colors, power, toughness, line: '', text: '', types: ['Creature'], art: `/api/pic/mtg/art/${encodeURIComponent(name)}`, face: '' });
const ELVES = known('Llanowar Elves', '{G}', ['G'], 1, 1), CUB = known('Badgermole Cub', '{1}{G}', ['G'], 2, 2), CURATOR = known('Keen-Eyed Curator', '{G}{G}', ['G'], 3, 3);

const GREEN: Dye[] = ['G'], BLACK: Dye[] = ['B'];
const ground = (w: number, h: number, theirs: number, mine: number, k: number): Job => ({ what: 'ground', plan: {
  w, h, k, scale: 0.9, theirs: { y: theirs, hang: 10, ripple: [2, 40] }, mine: { y: mine, hang: -10, ripple: [2, 33] }, dyes: { foe: BLACK, you: GREEN }, border: null, beasts: [],
} });

function Scene({ job, children }: { job: Job; children: ReactNode }) {
  return <div className="ty ty-scene"><div className="ty-stage"><Sheet of={useBaked(job)?.on} className="ty-sheet ty-ground" />{children}</div></div>;
}

const LAND = ground(640, 340, -60, -30, 1.5), FIGHT = ground(640, 340, 78, 244, 1.5);

/** Lands: two of five have closed to pay for the card. */
export function LandScene() {
  const heart = 318 - crownOf(290).up, hung = cluster(5, 27);
  return (
    <Scene job={LAND}>
      <Tree x={206} y={318} h={290} dyes={GREEN} seed={31} />
      {hung.map(([x, y], i) => <span key={i} className="ty-land" data-closes={i > 2 ? '' : undefined} style={{ transform: `translate(${u(206 + x - 23)}, ${u(heart + y - 23)}) scale(1.15)` }}><Blossom dyes={GREEN} /></span>)}
      <span className="ty-paid" style={{ left: u(420), top: u(66), width: u(146) } as CSSProperties}><Face id="" card={CUB} size="hand" /></span>
      <Ribs />
    </Scene>
  );
}

function Woven({ card, x, y, k, gone = false }: { card: Card; x: number; y: number; k: number; gone?: boolean }) {
  const { w, h } = sizeOf(card);
  return (
    <>
      <span className="ty-fig" data-doom={gone ? '' : undefined} style={{ width: u(w), height: u(h), transform: `translate(${u(x - w / 2)}, ${u(y - h)}) scale(${k})` }}><span className="ty-lift"><Body card={card} dyes={GREEN} /></span></span>
      <span className="ty-plate" data-doom={gone ? '' : undefined} style={{ transform: `translate(${u(x)}, ${u(y)})`, zIndex: 9 }}><span className="ty-tag"><span className="ty-pt">{gone ? <><s>{card.power}/{card.toughness}</s><Skull /></> : <><b>{card.power}</b><i>/</i><b>{card.toughness}</b></>}</span></span></span>
    </>
  );
}

/** A fight laid out: what will die has come unwoven, what gets through stands on the banner, the life it costs on theirs. */
export function FightScene() {
  const banner = (x: number, through: number) => <div className="ty-banner" style={{ left: u(x), width: u(196), top: u(16), height: u(312) }}><i className="ty-rod" />{through > 0 && <span className="ty-through" data-big=""><Blade />{through}</span>}</div>;
  return (
    <Scene job={FIGHT}>
      {banner(214, 0)}{banner(428, 2)}
      <span className="ty-life" data-who="foe" style={{ left: u(10), top: u(12), width: u(176), height: u(264), '--s': 0.8 } as CSSProperties}><Standard mine={false} short /><span className="ty-num"><s>20</s><b data-way="down">18</b></span></span>
      <Woven card={ELVES} x={312} y={138} k={0.76} gone /><Woven card={CURATOR} x={312} y={282} k={0.7} /><Woven card={CUB} x={526} y={282} k={0.78} />
      <Ribs />
    </Scene>
  );
}

/** Both pictures, woven while the door is looked at: whoever has not seen them yet gets them with the first match. */
const ahead = () => Promise.all([LAND, FIGHT, ...[ELVES, CURATOR, CUB].flatMap((card) => [figureOf(card, GREEN, 2), tuftOf(card, GREEN, 2)])].map((job) => job && bake(job)).concat(plant(290, GREEN, 31) as Promise<null>));

/** The bar over the board of a match. */
const bar = () => (innerWidth < 700 ? 44 : 40);

/** Behind the door: the cloth of the match to come, dyed by both decks, so that it is woven by the time it begins. */
export function Door({ you, foe }: { you: string; foe: string }) {
  const l = layout(innerWidth, innerHeight - bar());
  useEffect(() => {
    if (!introSeen('mtg')) void ahead();
  }, []);
  return <div className="ty-door" style={{ '--u': `${l.u}px` } as CSSProperties}><Ground l={l} dyes={{ you: dyesOf(you), foe: dyesOf(foe) }} /></div>;
}
