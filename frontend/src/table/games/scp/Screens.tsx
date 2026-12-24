/** The two pictures of the introduction, and the pictures of the game's door. */
import { useEffect, useRef } from 'react';
import { useCovered } from '../../../turning';
import { say } from '../../audio';
import type { Deck } from '../../types';
import { Painting } from '../../kit';
import { Life, Sign } from './marks';
import { Cloth } from './Reveal';
import { SMALL, personOf } from './Face';
import { deckAhead, paintingAhead, useHouseAhead } from './ahead';
import { closeFore, leaveFore, openFore, sewFore } from './fore';

const art = (name: string) => `scp/${name}.png`;

export function HouseScreen() {
  return (
    <div className="scp-intro"><div className="scp-intro-in scp-intro-house">
      <span className="scp-intro-cell"><Painting art={art('core/the-concrete-saint')} width={320} focus="50% 25%" /><i className="scp-intro-cloth"><Cloth power={1.2} folds={4} seed={1} small={90} /></i><b><Sign is="open" />Stolen</b></span>
      <span className="scp-intro-cell"><Cloth power={0.9} folds={9} seed={3} small={200} /><b className="scp-intro-q">?</b></span>
      <span className="scp-intro-cell"><Painting art={art('szb/szb-answer-box-anomaly')} width={320} /><i className="scp-intro-cloth"><Cloth power={1.2} folds={4} seed={2} small={90} /></i><b data-bad=""><Sign is="burn" />A lie<Life cards={5} burning={3} /></b></span>
    </div></div>
  );
}

export function BreakScreen() {
  const venn = personOf('goi-hero-captain-crowbar-venn.png');
  return (
    <div className="scp-intro"><div className="scp-intro-in scp-intro-break">
      <span className="scp-intro-door"><Painting art={art('core/containment-door-zero')} width={640} /></span>
      {venn && <img src={venn} alt="" />}
      <span className="scp-intro-ways"><b><Sign is="crowbar" />Break it<i>−2<Sign is="coin" /></i></b><b><Sign is="back" />Turn back</b></span>
    </div></div>
  );
}

const SAINT = art('core/the-concrete-saint');
if (typeof window !== 'undefined' && !/^\/play\//.test(window.location.pathname)) paintingAhead(SAINT, 1280); // on the way to the door: she stands there with its first picture

/** The saint is of concrete and never moves. Now and then the light goes for a moment, and then she stands nearer (2026-12-24). When a match is asked for, the curtain closes. */
export function DoorPicture({ going = false }: { going?: boolean }) {
  const went = useRef(false), covered = useCovered(); // the light goes for the first time before the eyes of whoever has come, and not behind the page before
  useHouseAhead();
  useEffect(() => {
    const timer = setTimeout(sewFore, 900); // after what the page needs itself
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (going) closeFore();
    else if (went.current && document.querySelector('.t-door [role=alert]')) openFore(); // the match did not come, and the door says so
    else if (went.current) leaveFore();
    went.current = going;
  }, [going]);
  return (
    <div className="scp-front" data-seen={covered ? undefined : ''}>
      <Painting art={SAINT} width={1280} focus="50% 30%" />
      <i className="scp-front-l"><Cloth power={1.3} folds={6} seed={1} small={160} /></i><i className="scp-front-r"><Cloth power={1.1} folds={6} seed={4} small={160} /></i>
      <i className="scp-front-top"><Cloth power={1.25} folds={15} seed={2} small={260} /></i>
    </div>
  );
}

/** What one hears of each leader at the table, by the end of their painting's name. */
const HEARD: [who: RegExp, voice: string, gain: number][] = [
  [/vela-cross/, 'door-set', 0], [/ana-vale/, 'trap', -9], [/nora-rem/, 'heat', 2], [/inez-salt/, 'coin', 0],
  [/felicity-graves/, 'taken', -3], [/sister-redline/, 'rite', 0], [/ferro-kane/, 'pry', 0], [/speaker-ilya/, 'rush', 0],
];

/** Of the deck that is chosen the leader steps forward: the guards' under a lamp that comes on, the thieves' in the light of a match. */
export function DeckPicture({ deck }: { deck: Deck }) {
  const own = useRef<HTMLDivElement>(null), was = useRef(deck.id), chosen = useRef('');
  if (was.current !== deck.id) chosen.current = deck.id;
  useEffect(() => { if (deck.art) paintingAhead(deck.art, 320); }, [deck.art]);
  useEffect(() => { // whoever stays with it a moment will play it, or against it
    if (!own.current?.closest('.t-seat-face')) return;
    const timer = setTimeout(() => deckAhead(deck.id, [SMALL]), 1200);
    return () => clearTimeout(timer);
  }, [deck.id]);
  useEffect(() => {
    if (was.current === deck.id) return;
    was.current = deck.id;
    if (!own.current?.closest('.t-seat-face')) return;
    const [, voice, gain] = HEARD.find(([who]) => who.test(deck.art ?? '')) ?? [null, 'play', 0];
    say(deck.side === 'thieves' ? 'strike' : 'lamp', { gain: -3 });
    say(voice, { gain, after: 0.1 });
  }, [deck]);
  return <div key={deck.id} ref={own} className="scp-deckface" data-side={deck.side ?? undefined} data-steps={chosen.current === deck.id ? '' : undefined}><Painting art={deck.art} width={320} focus="50% 20%" /></div>;
}
