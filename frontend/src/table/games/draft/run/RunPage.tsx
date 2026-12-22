/** One draft from its first pack to its last match. The server's page says where it stands; this shows that part of it. */
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DRAFT, doorOf } from '../../../../routes';
import { BookSign } from '../../../kit/icons';
import { TableError } from '../../../api';
import { draft, keep, unkeep, whereOf, type Run } from './api';
import { Build } from './Build';
import { Over } from './Over';
import { Pick } from './Pick';
import { Spoils } from './Spoils';
import './run.css';

/** What a page of the run gets: the run, and a way to do something to it that shows what came of it. */
export interface PartProps<R extends Run = Run> {
  run: R;
  /** Runs `ask`, shows the page it answers with, and gives it back; null when it did not work, which is said. */
  does: <T extends Run>(ask: Promise<T>) => Promise<T | null>;
  show: (run: Run) => void;
}

export function RunPage({ id, onIntro }: { id: string; onIntro: () => void }) {
  const [run, setRun] = useState<Run | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const show = useCallback((next: Run) => {
    setRun(next);
    keep(next);
    setWrong(null);
  }, []);
  const does = useCallback(async <T extends Run>(ask: Promise<T>): Promise<T | null> => {
    try {
      const next = await ask;
      setWrong(null);
      return next;
    } catch (e) {
      setWrong(e instanceof TableError && e.status < 500 ? e.message : 'The server does not answer. Try again.');
      return null;
    }
  }, []);
  const look = useCallback(() => {
    draft.look(id).then(show, (e) => {
      if (e instanceof TableError && (e.status === 404 || e.status === 410)) {
        unkeep();
        setGone(e.message);
      } else setWrong('The server does not answer. Try again.');
    });
  }, [id, show]);
  useEffect(look, [look]);

  if (gone) return <main className="dr-gone"><h1>{gone}</h1><Link className="t-button t-main" to={doorOf('draft')}>A new draft</Link></main>;
  return (
    <>
      <header className="t-strip">
        <Link className="t-strip-name" to={doorOf('draft')}>Draft</Link>
        <span className="t-strip-turn">{run && whereOf(run)}</span>
        <span className="t-strip-said" role={wrong ? 'alert' : undefined}>{wrong}</span>
        {wrong && !run && <button type="button" className="t-button" onClick={look}>Try again</button>}
        <Link className="t-button dr-wiki" to={`${DRAFT}/draft/wiki`} target="_blank">Wiki</Link>
        <button type="button" className="t-icon" aria-label="How it plays" title="How it plays" onClick={onIntro}><BookSign /></button>
      </header>
      {run === null ? <span className="t-waiting dr-waiting" aria-label="Loading" />
        : run.phase === 'pick' ? <Pick run={run} does={does} show={show} />
          : run.phase === 'spoils' ? <Spoils run={run} does={does} show={show} />
            : run.phase === 'over' ? <Over run={run} />
              : <Build run={run} does={does} show={show} />}
    </>
  );
}
