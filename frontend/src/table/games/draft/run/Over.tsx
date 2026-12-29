/** The end of a draft: how it went, and all four decks open on the table. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTurning } from '../../../../turning';
import { doorOf, playOf } from '../../../../routes';
import { say } from '../../../audio';
import { YourRecord } from '../../../YourRecord';
import { LogSign } from '../../../kit/icons';
import { MagicFace, Pip } from '../../../magic';
import { draft, nameAt, runOf, type Settled } from './api';
import { Cloth, Disc, Lamp, Num, PeopleDefs, Person, isPerson } from '../car';
import { Curve, Lines, Stacks, byCost } from './piles';
import { cheers, useCovered } from './feel';
import { rowSays } from './Four';
import { LostSign, WonSign } from './signs';
import { Cards, asCard, useGlide, usePhone, useRoom } from './touch';
import { Window, countOf } from './Window';

const WORDS = ['No match won.', 'One match won.', 'Two of three won.', 'All three won. The table is yours.'];
/** Who has won more than anybody else at the table. */
const first = (run: Settled) => { const [a, b] = [...run.table].sort((x, y) => y.won - x.won); return a.won > b.won ? a : null; };

/** ms until a number is on the page, and how long it falls. */
const STAMPS = [420, 780], STAMP_MS = 180;

/** The deck one has made stands over the table like a hand held up for everybody to see. Those it beat take their hats off to it; whoever beat it stands there upright. A lost draft had only a list, three grey boxes and a joke (2026-12-29). */
function Feast({ run, names }: { run: Settled; names: string[] }) {
  const n = names.length;
  return (
    <>
      <div className="dr-fan" style={{ '--n': n } as CSSProperties}>
        {names.map((name, i) => <div key={name} {...asCard(name)} data-glide={name} data-won={run.won.includes(name) ? '' : undefined} style={{ '--i': i - (n - 1) / 2 } as CSSProperties}><MagicFace id={name} card={run.cards[name]} size="large" /></div>)}
      </div>
      <p className="dr-beaten">{run.matches.map((m, i) => (
        <Link key={m.match} to={playOf(m.match)} style={{ '--i': i } as CSSProperties} data-won={m.won ? '' : undefined} aria-label={`${m.won ? 'Beat' : 'Lost to'} ${m.name}`} data-say={`You ${m.won ? 'beat' : 'lost to'} ${m.name}. Press to look at how it went.`}>{isPerson(m.name) && <span className="dr-bust"><Person name={m.name} flip={i > 0} /></span>}<b>{m.won ? <WonSign /> : <LostSign />}{m.name}</b></Link>
      ))}</p>
    </>
  );
}

export function Over({ run }: { run: Settled }) {
  const go = useTurning();
  const phone = usePhone();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(0);
  const [won, lost] = run.record, all = won === run.matches.length && won > 2, [feast, setFeast] = useState(true), took = first(run);
  const again = () => {
    setBusy(true);
    draft.begin(run.level, run.guest !== null).then((next) => go(runOf(next.id)), () => setBusy(false));
  };
  // How it went is stamped on, one number and then the other; and only then it is won or lost.
  const covered = useCovered();
  useEffect(() => {
    if (covered) return;
    say('stamp', { after: STAMPS[0] / 1000, pan: -0.4 });
    say('stamp', { after: STAMPS[1] / 1000, pan: -0.25, gain: 1 });
    say(won > lost ? 'win' : 'loss', { after: 1.1 });
    if (all) cheers(1100);
    // Once, as the page is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [covered]);
  const root = useRef<HTMLDivElement>(null), table = useRef<HTMLDivElement>(null), room = useRoom(table);
  useGlide(root, `${open} ${phone} ${feast}`, () => ({ how: 'down' }), run.cards);
  const list = [...new Set(open === 0 ? [...run.deck.spells, ...run.won] : // what was won shines among them
    run.decks!.find((d) => d.seat === open)!.cards.filter((n) => run.cards[n]?.cost))].sort(byCost(run.cards));
  return (
    <Cards className="dr-over" cards={run.cards}>
      <div ref={root} className="dr-car dr-over-in" data-feast={feast ? (all ? 'won' : won > lost ? 'day' : 'dusk') : undefined}>
        <PeopleDefs />
        <Cloth at="" />
        <Window count={countOf(list, run.cards)} lit={won > 0} />
        <header>
          <p className="dr-over-record" aria-label={`${won} won, ${lost} lost`}><b style={{ animationDelay: `${STAMPS[0] - STAMP_MS}ms` }}><Num of={won} rim="#fff9ec" /></b><i /><b style={{ animationDelay: `${STAMPS[1] - STAMP_MS}ms` }}><Num of={lost} rim="#fff9ec" /></b></p>
          <div className="dr-over-words">
            <h1>{run.guest ? `${run.guest.name ?? 'Your AI'} won ${won} of ${won + lost}.` : `${WORDS[won]}${!all && took && took.seat !== 0 ? ` ${took.name} took the table, ${took.won}–${took.lost}.` : ''}`}</h1>
            {!feast && <p>{run.matches.map((m) => <Link key={m.match} className="t-button" data-won={m.won ? '' : undefined} data-say={`Opens the match against ${m.name} again, to look at how it went.`} to={playOf(m.match)}><LogSign /> {m.won ? 'Beat' : 'Lost to'} {m.name}</Link>)}</p>}
            <button type="button" className="t-button dr-over-decks" onClick={() => setFeast(!feast)}>{feast ? 'All four decks' : 'Your deck'}</button>
            {!run.guest && <YourRecord game="draft" />}
          </div>
          <Link className="t-button dr-over-leave" to={doorOf('draft')}>Leave</Link>
          <button type="button" className="dr-go" data-green="" disabled={busy} onClick={again}><Disc green /><span>Draft again</span></button>
        </header>
        <div ref={table} className={feast ? 'dr-feast' : 'dr-over-table'}>{feast ? <Feast run={run} names={list} /> : <>
          <div className="dr-over-heads" role="tablist" aria-label="The four decks">
            {run.table.map((row) => (
              <button key={row.seat} type="button" role="tab" aria-selected={row.seat === open} data-say={rowSays(run, row)} onClick={() => setOpen(row.seat)}>
                {isPerson(row.name) ? <span className="dr-bust"><Person name={row.name} /></span> : !phone && <span className="dr-bust"><Lamp lit /></span>}
                <b>{nameAt(run, row)}</b><span>{[...row.colours].map((c) => <Pip key={c} of={c} />)}</span><strong>{row.won}–{row.lost}</strong>
              </button>
            ))}
          </div>
          {phone ? <div key={open} className="dr-over-lines"><Curve names={list} cards={run.cards} /><Lines names={list} cards={run.cards} columns={2} fresh={open === 0 ? run.won : []} /></div>
            : <Stacks key={open} names={list} cards={run.cards} fresh={open === 0 ? run.won : []} width={152} height={Math.min(520, room.h)} whole />}
        </>}</div>
      </div>
    </Cards>
  );
}
