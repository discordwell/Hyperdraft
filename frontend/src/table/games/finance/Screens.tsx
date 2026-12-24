/** The pictures of the introduction and the door: the same balloons, slips and weather as on the street. */
import { useEffect, useState, type CSSProperties } from 'react';
import type { Deck } from '../../types';
import { fetchAll, picture } from './art';
import { Coin, Fitted, Slip, Weather, minus } from './signs';

/** The street comes up out of the dusk once it can be drawn; behind the door the first street of the match is fetched already. */
export const Door = () => {
  const [there, setThere] = useState(false);
  useEffect(() => {
    const phone = window.innerWidth <= 700, own = new Image();
    let gone = false;
    own.src = picture(`street-${phone ? 'phone' : 'desk'}3`);
    (own.decode?.() ?? Promise.resolve()).catch(() => {}).then(() => {
      if (gone) return;
      setThere(true);
      for (const r of [1, 2, 0]) new Image().src = picture(`street-${phone ? 'phone' : 'desk'}${r}`);
      fetchAll(['charging-bull']);
      for (const name of ['bell', 'pump', 'handle', 'pin', 'balloon', 'spool']) new Image().src = picture(`${name}.0`);
    });
    return () => {
      gone = true;
    };
  }, []);
  return (
  <div className="fi-door" data-there={there ? '' : undefined} style={{ '--wide': `url(${picture('street-desk3')})`, '--tall': `url(${picture('street-phone3')})` } as CSSProperties}>
    <Fitted name="charging-bull" debt={3} /><Fitted name="bear-cub" /><Fitted name="loan-shark" debt={2} />
  </div>
  );
};

export const DeckBalloon = ({ deck }: { deck: Deck }) => {
  const [there, setThere] = useState(false);
  return <span className="fi-deck" data-there={there ? '' : undefined}><Fitted name={deck.art ?? 'balloon'} debt={1} onLoad={() => setThere(true)} /></span>;
};

export const BorrowScreen = () => (
  <div className="fi-screen" style={{ backgroundImage: `url(${picture('street-desk0')})` }}>
    {[0, 1, 3].map((debt) => (
      <div key={debt} className="fi-stage" data-debt={debt}>
        <Fitted name="charging-bull" debt={debt} />
        <span className="fi-row">
          <span className="fi-pin"><Fitted name="pin" /><b>{5 + debt}</b></span>
          <span className="fi-credit">{[0, 1, 2].map((i) => <Slip key={i} open={i >= debt} />)}</span>
          <span className="fi-patch"><b>5</b></span>
        </span>
        {debt > 0 && <span className="fi-stage-cash"><Coin>+{debt}</Coin></span>}
      </div>
    ))}
  </div>
);

export const BillScreen = () => (
  <div className="fi-screen fi-days" style={{ backgroundImage: `url(${picture('street-desk2')})` }}>
    {[0, 1, 2, 3].map((rate) => (
      <div key={rate} className="fi-flag" data-today={rate === 1 ? '' : undefined}>
        <span className="fi-flag-cloth"><Weather rate={rate} /><b>{rate}</b></span>
        <span className="fi-flag-slips">{rate > 0 && <span className="fi-pays"><Slip>{minus(-3 * rate)}</Slip></span>}</span>
      </div>
    ))}
    <div className="fi-owing"><Fitted name="charging-bull" debt={3} /><span className="fi-credit"><Slip /><Slip /><Slip /></span></div>
  </div>
);
