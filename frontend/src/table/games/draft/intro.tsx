/** The two screens that say what it is: the packs going round, and a fight laid out. Each is a small moving picture. */
import type { CSSProperties, ReactNode } from 'react';
import type { Screen } from '../../module';
import { Painting } from '../../kit';
import { Rip } from '../../magic/rip';
import { Cloth, Die, Pane, PeopleDefs, Person, Tag } from './car';
import './intro.css';

const PACK = [
  'ea23111b-ccc1-4d5c-a9d2-9db14c728820', '44f19fe3-7a17-4c45-adfa-590f73dfebfa', '1b2ecf55-c1cc-4b28-b7ce-e1b25305155e', '28667c8b-d02c-4e57-a050-1549207b65d1',
  'a97cfefa-ade7-49f6-b2aa-1118b9db4935', '3277ad99-5682-4baa-b106-de15721876a6', '62090c97-7e3e-4854-bc44-c4a900133ec5',
];
const TAKEN = [2, 5];

const VIEW = ['W', 'W', 'U', 'U', 'B', 'B', 'R', 'G', 'G'] as const;
const Passing = () => (
  <div className="di di-pass" aria-hidden>
    <PeopleDefs />
    <Cloth at="" />
    <div className="dr-window" data-window=""><span className="di-ada"><Person name="Ada" flip /></span><div className="dr-panes" data-panes="">{VIEW.map((c, i) => <Pane key={i} of={c} />)}</div></div>
    <div className="di-pack">
      {PACK.map((id, i) => {
        const k = TAKEN.indexOf(i);
        return <span key={id} data-taken={k < 0 ? undefined : k} style={{ '--k': i - 3 } as CSSProperties}><Painting art={`cube/face/${id}`} width={190} /></span>;
      })}
    </div>
    <span className="di-cleo"><Person name="Cleo" /></span>
  </div>
);

function Unit({ art, name, of, pt, falls }: { art: string; name: string; of: string; pt: [number, number]; falls?: boolean }) {
  return (
    <span className="mx-unit" data-frame={of} data-doom={falls ? '' : undefined}>
      <span className="mx-unit-in"><Painting art={`cube/art/${art}`} width={320} /><span className="mx-name">{name}</span><span className="mx-pt">{pt[0]}<i>/</i>{pt[1]}</span></span>
      {falls && <Rip />}
    </span>
  );
}

const THEIRS = ['W', 'W', 'G', 'G', 'G', 'W'] as const;
const Fight = (): ReactNode => (
  <div className="di di-fight" aria-hidden>
    <PeopleDefs />
    <Cloth at="" runner />
    <div className="dr-window" data-window="">
      <span className="di-ada"><Person name="Bruno" flip /></span>
      <span className="di-life"><Die tone="foe">13</Die><Tag tone="bad">8</Tag></span>
      <div className="dr-panes" data-panes="">{THEIRS.map((c, i) => <Pane key={i} of={c} blind={i > 3} />)}</div>
    </div>
    <div className="di-lanes">
      <div className="mx-lane" data-by="you">
        <span className="mx-through"><i /><b>5</b></span>
        <Unit art="28667c8b-d02c-4e57-a050-1549207b65d1" name="Thragtusk" of="G" pt={[5, 3]} />
      </div>
      <div className="mx-lane" data-by="you">
        <Unit art="639b48f0-3426-46cf-b857-4611f7de4826" name="Cemetery Reaper" of="B" pt={[2, 2]} falls />
        <span className="mx-tie"><i /></span>
        <Unit art="92e78cec-aaf9-4fe8-887b-b7e356d63315" name="Siege-Gang" of="R" pt={[2, 2]} falls />
      </div>
    </div>
  </div>
);

/** What both pages say, and what stands on the cloth the first time: the one over the first packet, the others across from the first hand. */
export const PASSES = 'All four of you open a pack, take two cards and pass the rest on, until it is empty. After three packs you build a deck out of what you took.';
export const FIGHTS = 'Drag your creatures to the middle to attack, or onto an attacker to block it. You see who would die before you agree.';
export const EIGHTH = 'When you win a match, you start the next one with an extra card, taken from the deck you beat.';

export const intro: readonly [Screen, Screen] = [
  { title: 'Take two, pass the rest', text: PASSES, picture: <Passing /> },
  { title: 'Then play against all three', text: `${FIGHTS} ${EIGHTH}`, picture: <Fight /> },
];
