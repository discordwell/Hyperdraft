/** Two screens: a picture and few words each. It opens before a browser's first match of a game, and from the strip. */
import { useEffect, useRef, useState } from 'react';
import type { GameModule } from './module';
import { Sheet } from './kit/Sheet';
import { Words } from './kit/Words';

export function Intro({ game, onClose, onLesson }: { game: GameModule; onClose: () => void; onLesson?: () => void }) {
  const [at, setAt] = useState(0);
  const main = useRef<HTMLButtonElement>(null);
  const [term, setTerm] = useState<string | null>(null);
  const screen = game.intro[at];
  const terms = game.spoken ?? game.terms ?? {};
  const last = at === game.intro.length - 1;
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    setTerm(null);
  }, [at]);
  return (
    <Sheet title={game.name} onClose={onClose} className="t-intro">
      <div className="t-intro-picture" key={at}>{screen.picture}</div>
      <h2>{screen.title}</h2>
      <p><Words text={screen.text} terms={terms} onTerm={setTerm} /></p>
      <p className="t-intro-term" aria-live="polite">{term && <><b>{term}</b> {terms[term]}</>}</p>
      <div className="t-intro-foot">
        <span className="t-dots" aria-label={`${at + 1} of ${game.intro.length}`}>{game.intro.map((_, i) => <i key={i} data-on={i === at ? '' : undefined} />)}</span>
        {onLesson && at === 0 && <button type="button" className="t-button" onClick={onLesson}>Show me on the table</button>}
        {at > 0 && <button type="button" className="t-button" onClick={() => setAt(at - 1)}>Back</button>}
        <button ref={main} type="button" className="t-button t-main" onClick={() => (last ? onClose() : setAt(at + 1))}>{last ? 'Play' : 'Next'}</button>
      </div>
    </Sheet>
  );
}
