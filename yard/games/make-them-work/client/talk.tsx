// What he says in a fight, whichever fight it is: a line as it begins, and at most one more kind of line in it, so that
// he talks as little as somebody who would rather be in bed. The words are content/says.ts.

import { useEffect, useRef, useState } from "react";
import { type MomentId, beginsWith, saidAt } from "../content/says.ts";
import type { Worn } from "../content/gear.ts";
import { Face } from "./figure/index.tsx";

/** All this page has to be told of a fight. The one that is picked says these five, and he speaks in it. */
export type Heard = {
  readonly turn: number;
  readonly patience: number;
  /** The most patience he can have. */
  readonly most: number;
  /** Hours handed out so far. */
  readonly handed: number;
  /** How many have signed. */
  readonly signed: number;
};
/** A hit that takes so much of all his patience is a hard one. */
const HARD = 0.1;
/** How long a question to him stands before his answer, and how long all of it stands, in ms. */
export const ASKS = 2300;
const SPEAKS = 7000;

/** `nth`: which fight of his run this is, from 0. One stands for one fight: it is given a key of its own. */
export function Talk(props: { readonly nth: number; readonly act: number; readonly last: boolean; readonly far: number; readonly gear: Worn; readonly now: Heard; readonly phone: boolean; /** Something is done meanwhile: what he was saying is over, and is not said again. */ readonly hush?: boolean; /** Whoever asks stands on the page and says it there. */ readonly asked?: boolean; /** Told whether somebody thanks him now, who has just signed. */ readonly onThanks?: (on: boolean) => void }) {
  const { now, nth, phone } = props, first = beginsWith(nth, props.act, props.last);
  const [moment, setMoment] = useState<MomentId>(first), was = useRef(now), [quiet, setQuiet] = useState(true), fresh = useRef(now.turn === 1 && now.handed === 0);
  useEffect(() => {
    const before = was.current;
    was.current = now;
    if (before.patience - now.patience >= HARD * now.most) setMoment("hard");
    else if (nth % 3 === 1 && now.signed > before.signed) setMoment("thank");
    else if (nth % 3 === 0 && before.handed === 0 && now.handed > 0) setMoment("hand");
  }, [now.turn, now.patience, now.handed, now.signed]);
  const { asks, says } = saidAt(moment, props.far), [asking, setAsking] = useState(true);
  // What somebody says who has just signed stands on them, and his answer on him.
  const { onThanks } = props, thanks = moment === "thank" && asking;
  useEffect(() => onThanks?.(thanks), [thanks]);
  // First what he is asked, and then what he says to that, with the question over it; each of it once in a fight.
  useEffect(() => {
    // A night takes this off the page and brings it back: what was said is said.
    if (!fresh.current) return void (fresh.current = true);
    setAsking(true);
    setQuiet(false);
    const waits = [setTimeout(() => setAsking(false), ASKS), setTimeout(() => setQuiet(true), SPEAKS)];
    return () => waits.forEach(clearTimeout);
  }, [moment]);
  useEffect(() => void (props.hush === true && setQuiet(true)), [props.hush]);
  return (
    <div data-region="talk" data-words="story" className={phone ? "row" : "col"} style={{ gap: phone ? 4 : 6, flexWrap: "nowrap", alignItems: "center", fontSize: phone ? 13 : 16, lineHeight: 1.15, pointerEvents: "none", opacity: quiet || (props.asked === true && moment === first && asks !== null && asking) ? 0 : 1, transition: "opacity .6s" }}>
      {/* On a phone he speaks from the bar, and is seen there only while he does. */}
      {phone && <span style={{ display: "inline-flex", visibility: asks !== null && asking ? "hidden" : undefined }}><Face h={34} dot={1} far={props.far} gear={props.gear} /></span>}
      {asks !== null && asking ? <span style={{ background: "var(--game-kerb)", color: "var(--paper)", padding: phone ? "3px 8px" : "5px 9px", borderRadius: 10 }}>{asks}</span> : (
        // Whoever looked elsewhere for two seconds heard an answer to nothing (two players by hand, 2026-12-29): what he was asked stays, small.
        <span style={{ display: "grid", justifyItems: "start", gap: phone ? 1 : 3 }}>
          {asks !== null && moment !== "thank" && <span style={{ background: "var(--game-kerb)", color: "var(--paper)", padding: phone ? "0 6px" : "3px 8px", borderRadius: 8, fontSize: phone ? 11 : 13, lineHeight: 1.15 }}>{asks}</span>}
          <span style={{ background: "var(--paper)", color: "var(--ink)", padding: phone ? (asks === null || moment === "thank" ? "3px 8px" : "1px 8px") : "6px 9px", borderRadius: phone ? "10px 10px 10px 0" : 10 }}>{says}</span>
        </span>
      )}
    </div>
  );
}
