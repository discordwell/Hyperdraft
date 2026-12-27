// The room as it is drawn, a stand-in as its rules are (door.ts), and all the page asks of it (client/fight.tsx): where a
// card can be let go, and what the turn's end would leave.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { type Place, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { type Fight, type Foe, type Shown, door, hitOf, turnOver } from "./door.ts";
import { PEOPLE } from "./people.ts";

/** Each of them has a piece of the room as wide as the others': `room` is what is left of the page for them. */
export const placeOf = (f: Fight, room: Rect, i: number): Rect => ((w) => ({ x: room.x + (room.w - w * f.foes.length) / 2 + i * w + 8, y: room.y, w: w - 16, h: room.h }))(Math.min(330, room.w / f.foes.length));

/** Them, as the hand knows them: whoever works for him takes no more cards. */
export const placesOf = (f: Fight, room: Rect): readonly Place[] => f.foes.flatMap((x, i) => (x.health > 0 ? [{ name: x.uid, rect: placeOf(f, room, i), says: PEOPLE[x.id]!.name }] : []));

/** The card a key of the fight plays, and the place it is let go on; null for a key that plays none. */
export function playOf(key: string): { readonly uid: string; readonly at: string } | null {
  const [, uid, who] = /^play:([^@]+)@?(\w*)$/.exec(key) ?? [];
  return uid === undefined ? null : { uid, at: who === "" || who === undefined ? TABLE : who };
}

/** The fight with the held card played (its key, or null for none), and what the turn's end would then leave. */
export type Then = { readonly fight: Fight; readonly end: Fight };
export function tried(f: Fight, key: string | null): Then {
  const act = key === null ? null : door.read(f, key);
  const fight = act === null ? f : door.step(f, act).state;
  return { fight, end: turnOver(fight).end };
}

/** Their week: it fills with the hours handed to them, and when it is full they work for him. What the held card adds stands in it paler. */
function Week(props: { readonly name: string; readonly max: number; readonly full: number; readonly then: number; readonly low: boolean }) {
  const { max, full, then, low } = props, share = (n: number): string => `${(Math.min(n, max) / max) * 100}%`;
  return (
    <span role="img" aria-label={`${props.name}: ${full} of ${max} hours of the week are full`} data-week={full} style={{ position: "relative", width: "100%", height: low ? 20 : 28, flex: "none", background: "var(--paper)", border: "2px solid var(--ink)", boxSizing: "border-box", overflow: "hidden" }}>
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(then), background: "var(--focus)" }} />
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(full), background: "var(--game-week)" }} />
      <b style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "var(--ink)", fontSize: low ? 13 : 17, lineHeight: 1 }}>{then === full ? full : `${full} to ${then}`} / {max} hours</b>
    </span>
  );
}

function Someone(props: { readonly f: Fight; readonly foe: Foe; readonly left: number; readonly rect: Rect; readonly hit: boolean; readonly over: boolean }) {
  const { f, foe, left, rect } = props, who = PEOPLE[foe.id]!, n = hitOf(f, foe), signed = foe.health <= 0, low = rect.h < 190;
  const tip = useTip({ title: who.name, line: signed ? `Works for you now: ${who.job}.` : `${foe.max - foe.health} of the ${foe.max} hours in their week are full. ${n === 0 ? "Does nothing this turn." : `Costs you ${n} patience when you end your turn.`}` }, { page: `e:${foe.id}` });
  const text = low ? 13 : 16;
  return (
    <div data-body={foe.uid} data-foe={foe.id} {...tip} style={at(rect, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: low ? 3 : 8, boxSizing: "border-box", padding: low ? 4 : 10, background: props.hit ? "var(--hot)" : "var(--game-land)", border: `3px solid ${props.over ? "var(--focus)" : "var(--game-kerb)"}`, opacity: signed && !props.hit ? 0.6 : 1 })}>
      <span className="display" style={{ fontSize: low ? 15 : "var(--fs-lg)", background: signed || n === 0 ? "var(--game-kerb)" : "var(--ink)", color: "var(--paper)", padding: "3px 10px" }}>{signed ? "Works for you" : n === 0 ? "Waits" : `Your patience -${n}`}</span>
      <svg aria-hidden="true" viewBox="0 0 80 100" style={{ flex: "1 1 0", minHeight: 0 }}>
        <circle cx="40" cy="20" r="15" fill="#bdbdbd" /><path d="M25 16Q26 2 40 3Q56 2 55 16Q40 8 25 16Z" fill="#3b3b3b" /><path d="M12 100V58Q14 40 40 40Q66 40 68 58V100Z" fill="#4f4f4f" /><path d="M32 40H48L40 58Z" fill="#ededed" /><path d="M40 44L44 50L41 76H39L36 50Z" fill={who.rung === "white" ? "#8d8d8d" : who.rung === "executive" ? "#222" : "#f5f5f5"} />
      </svg>
      <b style={{ fontSize: text, lineHeight: 1.1, textAlign: "center" }}>{who.name}</b>
      {signed ? <span style={{ fontSize: text, textAlign: "center" }}>{who.job}</span> : (
        <>
          {!low && <span style={{ fontSize: 16, lineHeight: 1.15, textAlign: "center" }}>{who.at}</span>}
          <Week name={who.name} max={foe.max} full={foe.max - foe.health} then={foe.max - left} low={low} />
        </>
      )}
    </div>
  );
}

export function Board(props: { readonly shown: Shown; /** `tried`, while the player can act. */ readonly then: Then | null; readonly rect: Rect; /** Whom the held card is over. */ readonly over: string | null }) {
  const { fight, hits } = props.shown, then = props.then?.fight ?? fight;
  return <div data-region="board">{fight.foes.map((foe, i) => <Someone key={foe.uid} f={fight} foe={foe} left={then.foes[i]!.health} rect={placeOf(fight, props.rect, i)} hit={hits.includes(foe.uid) && !hits.includes("you")} over={props.over === foe.uid} />)}</div>;
}
