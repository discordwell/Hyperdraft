/** The two pictures of the introduction, and the pictures of the game's door. */
import type { Deck } from '../../types';
import { Painting } from '../../kit';
import { Life, Sign } from './marks';
import { Cloth } from './Reveal';
import { personOf } from './Face';
import { useHouseAhead } from './ahead';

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

export function DoorPicture() {
  useHouseAhead();
  return (
    <div className="scp-front">
      <Painting art={art('core/the-concrete-saint')} width={1280} focus="50% 30%" />
      <i className="scp-front-l"><Cloth power={1.3} folds={6} seed={1} small={160} /></i><i className="scp-front-r"><Cloth power={1.1} folds={6} seed={4} small={160} /></i>
    </div>
  );
}

export function DeckPicture({ deck }: { deck: Deck }) {
  return <div className="scp-deckface" data-side={deck.side ?? undefined}><Painting art={deck.art} width={320} focus="50% 20%" /></div>;
}
