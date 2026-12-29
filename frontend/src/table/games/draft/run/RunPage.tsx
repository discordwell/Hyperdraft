/** One draft from its first pack to its last match. The server's page says where it stands; this shows that part of it. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTurning } from '../../../../turning';
import { doorOf, playOf } from '../../../../routes';
import { useWikiHere, useWikiSoon } from '../../../../wiki/here';
import { CallBack, Connect, drafterWords, quietWords, Said } from '../../../Guest';
import { codeOf, endLesson, lessonAt } from '../../../memory';
import { BookSign } from '../../../kit/icons';
import { MuteHere } from '../../../SoundSwitch';
import { TableError } from '../../../api';
import { LEVEL_WORDS } from '../../../types';
import { draft, handed, keep, unkeep, type Run } from './api';
import { Build } from './Build';
import { Over } from './Over';
import { Pick } from './Pick';
import { Where } from './signs';
import { Spoils } from './Spoils';
import './run.css';
import './pick.css'; // after it: the phone's pick lays the same parts out anew

/** What a page of the run gets: the run, and a way to do something to it that shows what came of it. */
export interface PartProps<R extends Run = Run> {
  run: R;
  /** Runs `ask`, shows the page it answers with, and gives it back; null when it did not work, which is said. */
  does: <T extends Run>(ask: Promise<T>) => Promise<T | null>;
  show: (run: Run) => void;
  /** Where the person's AI has brought the run since, when one plays in their place: what it did here is shown first. */
  coming?: Run | null;
  /** Ends the tutorial. Not there: this is none, or it has been ended. */
  onSkip?: () => void;
}

const LOOK_MS = 2000;
/** What a remark's `at` counts here: picks and matches. An old one is not said again at every visit. */
const stepsOf = (run: Run): number => run.picks.made + (run.phase === 'pick' ? 0 : run.matches.length);

export function RunPage({ id, onIntro }: { id: string; onIntro: () => void }) {
  const go = useTurning(), wiki = useWikiHere();
  useWikiSoon();
  const [run, setRun] = useState(() => handed(id));
  const first = useRef(run);
  const [coming, setComing] = useState<Run | null>(null);
  const [calling, setCalling] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const [taught, setTaught] = useState(() => lessonAt('draft') === id);
  const onSkip = taught ? () => {
    endLesson('draft');
    setTaught(false);
  } : undefined;
  const show = useCallback((next: Run) => {
    setRun(next);
    setComing(null);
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
        unkeep(id);
        setGone(e.message);
      } else setWrong('The server does not answer. Try again.');
    });
  }, [id, show]);
  useEffect(() => {
    if (first.current) keep(first.current);
    else look();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look]);

  // An AI drafts here and the person watches: look again and again at where it is.
  const shown = useRef(run);
  shown.current = run;
  const watch = !!run?.guest;
  const going = watch && run.phase !== 'over';
  useEffect(() => {
    if (!going) return;
    let asked = false;
    const timer = setInterval(() => {
      if (asked || document.hidden) return;
      asked = true;
      draft.look(id).then((next) => {
        const was = shown.current!;
        setWrong(null);
        if (was.phase === 'pick' && next.picks.made > was.picks.made) setComing(next);
        else if (JSON.stringify(next) !== JSON.stringify(was)) show(next);
      }, () => setWrong('The server does not answer. Trying again.')).finally(() => { asked = false; });
    }, LOOK_MS);
    return () => clearInterval(timer);
  }, [going, id, show]);

  if (gone) return <main className="dr-gone"><h1>{gone}</h1><Link className="t-button t-main" to={doorOf('draft')}>A new draft</Link></main>;
  if (watch && run.phase === 'play') return <Navigate replace to={playOf(run.matches[run.matches.length - 1].match)} />;
  const guest = run?.guest;
  const quiet = going && !!guest?.name && !guest.here;
  const code = quiet ? codeOf(id) : undefined;
  return (
    <>
      <header className="t-strip" data-said={wrong || quiet ? '' : undefined}>
        <Link className="t-strip-name" to={doorOf('draft')}>Draft</Link>
        <span className="t-strip-turn">{guest?.name && `${guest.name} `}{run && <Where run={run} />}</span>
        <span className="t-strip-said" role={wrong ? 'alert' : undefined}>{wrong ?? (quiet ? quietWords(guest!.name!, !!code) : null)}</span>
        {code && <button type="button" className="t-button t-main" onClick={() => setCalling(true)}>Call it back</button>}
        {wrong && !run && <button type="button" className="t-button" onClick={look}>Try again</button>}
        {run && <span className="t-strip-decks">{LEVEL_WORDS[run.level]}</span>}
        <button type="button" className="t-button dr-wiki" onClick={onIntro}>How it plays</button>
        <MuteHere game="draft" />
        <button type="button" className="t-icon" aria-label="Wiki" title="Wiki" data-opens="wiki" onPointerEnter={wiki.ready} onClick={() => wiki.open()}><BookSign /></button>
      </header>
      {run === null ? <span className="t-waiting dr-waiting" data-arriving="" aria-label="Loading" />
        : run.phase === 'pick' ? <Pick run={run} does={does} show={show} coming={coming} onSkip={onSkip} />
          : run.phase === 'spoils' ? <Spoils run={run} does={does} show={show} />
            : run.phase === 'over' ? <Over run={run} />
              : <Build run={run} does={does} show={show} onSkip={onSkip} />}
      {guest?.name && guest.said && guest.said.at + 1 >= stepsOf(run!) && <Said guest={guest} watch />}
      {calling && code && <CallBack name={guest!.name!} words={drafterWords(code)} onClose={() => setCalling(false)} />}
      {guest && guest.name === null && <Connect words={drafterWords(guest.code!)} onLeave={() => go(doorOf('draft'))} />}
    </>
  );
}
