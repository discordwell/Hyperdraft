/** A match in the dining car: a land is a pane, a spent one has its blind down, and what is still open lights that side's cloth. */
import { useEffect, useRef, useState } from 'react';
import { Anew, COLOURS, type Dress } from '../../magic';
import { introSeen, lessonAt, markIntro } from '../../memory';
import { usePlay } from '../../kit';
import type { MagicBoard } from '../../magic';
import { Cloth, Die, Lamp, Pane, PeopleDefs, Person, isPerson } from './car';
import { EIGHTH, FIGHTS } from './intro';
import './match.css';

const BAYS = 8;
const PEOPLE = ['Ada', 'Bruno', 'Cleo'];
/** Whoever plays a ready deck has a face too, always the same for the same deck. */
export const faceOf = (name: string, deck: string): string => (isPerson(name) ? name : PEOPLE[[...deck].reduce((n, c) => n + c.charCodeAt(0), 0) % PEOPLE.length]);

function Ground() {
  const { zone, card, preview, board } = usePlay<MagicBoard>();
  const then = (preview?.board as MagicBoard | undefined)?.cards;
  const at = (['foe', 'you'] as const).map((who) => zone(`${who}.lands`).map((l) => `${l.id}${card(l.id)?.tapped ? 1 : 0}${then?.[l.id]?.tapped ? 1 : 0}`).join()).join('|');
  return <><PeopleDefs /><Cloth runner at={`${at}${board.combat?.stage ?? ''}${board.combat?.lanes.length ?? 0}`} /><div className="dc-wall" /></>;
}

/** The first time, how it is played and what is won stand across from the first hand. After the tutorial its own lines say so. */
function Tells({ asked }: { asked: boolean }) {
  const { table } = usePlay(), [isNew] = useState(() => !introSeen('draft')), read = useRef(false);
  useEffect(() => {
    if (asked) read.current = true;
    else if (isNew && read.current) markIntro('draft');
  }, [asked, isNew]);
  const { run } = table.page ?? {};
  return isNew && asked && (!run || lessonAt('draft') !== run) ? <p className="mx-opens dc-tells"><span>{FIGHTS}</span>{run && <span>{EIGHTH}</span>}</p> : null;
}

export const diningCar: Dress = {
  name: 'car',
  Face: Anew,
  Ground,
  Tells,
  Land: ({ colour, tapped, pays }) => <Pane of={colour ?? COLOURS[0]} blind={tapped || (pays && 'half')} />,
  Empty: ({ lands }) => <>{Array.from({ length: Math.max(0, BAYS - lands) }, (_, i) => <span key={lands + i} className="dc-bay"><Pane of={null} /></span>)}</>,
  Life: ({ who, now, after, broken }) => <><Die tone={who} broken={broken}>{now}</Die>{after}</>,
  Portrait: ({ who, name, deck, waits }) => (who === 'foe' ? <><span className="dc-foe"><Person name={faceOf(name, deck)} flip /></span>{waits && <Lamp lit says="They begin." />}</> : <Lamp lit={waits} says={waits ? 'The lamp is lit: the match waits for you.' : 'The lamp is lit when the match waits for you.'} />),
};
