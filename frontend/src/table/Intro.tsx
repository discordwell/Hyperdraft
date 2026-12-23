/** Two screens: a picture and few words each. It opens before a browser's first match of a game, and from the strip. */
import { useEffect, useRef, useState } from 'react';
import type { GameModule } from './module';
import { Sheet } from './kit/Sheet';
import { Words } from './kit/Words';

export function Intro({ game, onClose, onLesson }: { game: GameModule; onClose: () => void; onLesson?: () => void }) {
  const [at, setAt] = useState(0);
  // Every visit draws its picture anew, over the one before; the next one is fetched while this one is read.
  const [visits, setVisits] = useState([{ n: 0, at: 0 }]);
  const turn = (to: number) => {
    setAt(to);
    setVisits((was) => [was[was.length - 1], { n: was[was.length - 1].n + 1, at: to }]);
  };
  const main = useRef<HTMLButtonElement>(null);
  const [term, setTerm] = useState<string | null>(null);
  const screen = game.intro[at];
  const terms = game.spoken ?? game.terms ?? {};
  const room = game.intro.reduce((most, { text }) => (text.length > most.length ? text : most), ''); // the buttons stay where they are
  const last = at === game.intro.length - 1;
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    setTerm(null);
  }, [at]);
  return (
    <Sheet title={game.name} onClose={onClose} className="t-intro" opened="intro">
      <div className="t-intro-pictures">
        {visits.map((v) => <div key={v.n} className="t-intro-picture" aria-hidden={v.at === at ? undefined : true}>{game.intro[v.at].picture}</div>)}
        {!last && <div key={`ahead ${at + 1}`} className="t-intro-picture" data-ahead="" aria-hidden>{game.intro[at + 1].picture}</div>}
      </div>
      <h2>{screen.title}</h2>
      <p className="t-intro-text" data-room={room}><span><Words text={screen.text} terms={terms} onTerm={setTerm} /></span></p>
      <p className="t-intro-term" aria-live="polite">{term && <><b>{term}</b> {terms[term]}</>}</p>
      <div className="t-intro-foot">
        <span className="t-dots" aria-label={`${at + 1} of ${game.intro.length}`}>{game.intro.map((_, i) => <i key={i} data-on={i === at ? '' : undefined} />)}</span>
        {onLesson && at === 0 && <button type="button" className="t-button" onClick={onLesson}>Show me on the table</button>}
        {at > 0 && <button type="button" className="t-button" onClick={() => turn(at - 1)}>Back</button>}
        <button ref={main} type="button" className="t-button t-main" onClick={() => (last ? onClose() : turn(at + 1))}>{last ? 'Play' : 'Next'}</button>
      </div>
    </Sheet>
  );
}
