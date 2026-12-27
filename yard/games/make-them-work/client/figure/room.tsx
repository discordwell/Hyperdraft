// The first page and the last are one room. The owner, 2026-12-27: "The ending is a reference to the 4chan pic with the
// guy angry in bed while his boomer neighbor mows the lawn. Instead he's happy, watching reels in bed with his
// girlfriend, and the strivers are mowing his lawn." Drawn in flat greys until somebody draws it.

import { PARTNER } from "../../content/who.ts";
import { TAG } from "../../content/words.ts";
import { PEOPLE } from "../../fight/people.ts";
import type { Looks } from "./him.tsx";
import { FIRST_DAY, Head, Him } from "./him.tsx";

/** Somebody behind a mower. */
const Mower = (props: { readonly h: number }) => (
  <svg aria-hidden="true" viewBox="0 0 90 60" width={props.h * 1.5} height={props.h} style={{ display: "block" }}>
    <circle cx="20" cy="9" r="7" fill="#3a3a3a" />
    <path d="M20 16L24 36L16 56M24 36L32 56M21 22L46 32" fill="none" stroke="#3a3a3a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M46 32L58 50" stroke="#222" strokeWidth="3" />
    <path d="M52 40h28v12H52Z" fill="#6b6b6b" stroke="#222" strokeWidth="1.5" />
    <circle cx="57" cy="54" r="5" fill="#222" /><circle cx="76" cy="54" r="5" fill="#222" />
  </svg>
);

/** A photograph in its frame. */
const Photo = (props: { readonly of: Looks; readonly h: number }) => (
  <div style={{ background: "#e6e6e6", border: `${Math.max(2, props.h * 0.04)}px solid #222`, height: props.h, width: props.h * 0.82, boxSizing: "border-box", overflow: "hidden", display: "grid", placeItems: "end center" }}>
    <Head {...props.of} h={props.h * 0.74} />
  </div>
);

/** At most so many of them are seen on the lawn. */
const SEEN = { desk: 9, phone: 4 } as const;

/** The tag from his shirt, large: his photograph of the first day. */
export const Tag = (props: { readonly h: number }) => (
  <div data-region="tag" style={{ height: props.h, width: props.h * 0.7, boxSizing: "border-box", background: "#f2f2f2", border: "3px solid #1c1c1c", borderRadius: props.h * 0.04, padding: props.h * 0.04, display: "flex", flexDirection: "column", alignItems: "center", gap: props.h * 0.03, color: "#1c1c1c" }}>
    <span style={{ width: props.h * 0.16, height: props.h * 0.035, flex: "none", borderRadius: props.h, background: "#6f6f6f" }} />
    <span style={{ flex: "1 1 0", minHeight: 0, width: "100%", background: "#cfcfcf", overflow: "hidden", display: "grid", placeItems: "end center" }}><Head {...FIRST_DAY} h={props.h * 0.62} /></span>
    <b className="display" style={{ fontSize: props.h * 0.1, lineHeight: 1 }}>{TAG.word}</b>
  </div>
);

/** The window of the night bus, and he behind it. */
export const BusWindow = (props: { readonly w: number; readonly h: number; readonly him: Looks }) => (
  <div style={{ width: props.w, height: props.h, background: "var(--game-glass)", border: "10px solid var(--game-kerb)", borderRadius: 24, overflow: "hidden", display: "grid", justifyItems: "center" }}><Him {...props.him} h={props.h * 1.7} style={{ marginTop: props.h * 0.08 }} /></div>
);

/**
 * His room, `w` by `h`: the window with the lawn, the bed under it, the night table beside. `at` is what the clock says:
 * "7:00" on the first Saturday, he awake and furious; "11:40" on the last, both in bed; "5:00" where he gave in. `mows`:
 * who is out there, by who they are, the last first; nobody named is the one next door.
 */
export function Room(props: { readonly at: "7:00" | "11:40" | "5:00"; readonly w: number; readonly h: number; readonly him: Looks; readonly mows: readonly string[]; readonly phone: boolean }) {
  const angry = props.at !== "11:40", photos = props.at === "5:00";
  const { w, h, phone } = props;
  const pane = { x: w * 0.04, y: h * 0.07, w: w * 0.92, h: h * 0.46 };
  const seen = props.mows.slice(0, SEEN[phone ? "phone" : "desk"]), more = props.mows.length - seen.length, across = phone ? 2 : 3;
  const bed = h * 0.62, head = h * 0.17;
  return (
    <div data-region="bedroom" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", background: "var(--game-wall)" }}>
      <div style={{ position: "absolute", left: pane.x, top: pane.y, width: pane.w, height: pane.h, border: "8px solid #dcdcdc", boxSizing: "border-box", background: "linear-gradient(#c9c9c9 0 22%, #9b9b9b 22% 100%)", display: "grid", gridTemplateColumns: `repeat(${seen.length === 0 ? 1 : across}, 1fr)`, alignContent: "end", justifyItems: "center", padding: phone ? 4 : 10, rowGap: phone ? 2 : 8 }}>
        {seen.length === 0 && (
          <>
            {/* The house on the other side, with one more light on: she is awake too. */}
            <svg aria-hidden="true" viewBox="0 0 100 80" height={pane.h * 0.5} style={{ position: "absolute", right: pane.w * 0.05, top: pane.h * 0.06 }}><path d="M4 34L50 4L96 34V80H4Z" fill="#7a7a7a" /><path d="M38 40H62V60H38Z" fill="#f4efdc" stroke="#444" strokeWidth="2" /><circle cx="50" cy="51" r="4" fill="#3a3a3a" /><path d="M42 60Q50 52 58 60Z" fill="#3a3a3a" /></svg>
            <Mower h={pane.h * 0.42} />
          </>
        )}
        {seen.map((id, i) => (
          <div key={i} data-mows={id} className="col" style={{ alignItems: "center", gap: 2, minWidth: 0 }}>
            <Mower h={phone ? 26 : 52} />
            <span style={{ fontSize: phone ? 12 : 16, lineHeight: 1.1, textAlign: "center", color: "#161616", background: "#c2c2c2", padding: "0 5px" }}>{PEOPLE[id]?.name ?? ""}</span>
          </div>
        ))}
        {more > 0 && <span style={{ gridColumn: "1 / -1", fontSize: phone ? 12 : 16, color: "#161616", background: "#c2c2c2", padding: "0 5px" }}>and {more} more round the back</span>}
      </div>
      {/* The bed, its head at the right, and who lies in it. */}
      <div style={{ position: "absolute", left: w * 0.04, top: bed + head * 0.55, width: w * 0.64, height: h, background: "#7d7d7d", borderTop: "6px solid #595959" }} />
      <div style={{ position: "absolute", left: w * 0.36, top: bed + head * 0.1, width: w * 0.32, height: head * 0.95, background: "#e2e2e2", borderRadius: 10 }} />
      <div style={{ position: "absolute", left: w * 0.53, top: bed - head * 0.3 }}><Head {...props.him} h={head} angry={angry} /></div>
      {!angry && (
        <>
          {/* She is a stub as he is: a head on the same pillow, and the phone the two look at. */}
          <svg aria-label={PARTNER} role="img" viewBox="-24 -29 48 52" height={head} width={(head * 48) / 52} style={{ position: "absolute", left: w * 0.385, top: bed - head * 0.26 }}>
            <path d="M-19 18Q-24 -26 0 -26Q24 -26 19 18Z" fill="#474747" /><path d="M-13 -8Q0 -18 13 -8V8Q0 24 -13 8Z" fill="#c4c4c4" /><circle cx="-5" cy="1" r="1.8" /><circle cx="6" cy="1" r="1.8" /><path d="M-5 9Q0 14 6 9" fill="none" stroke="#1a1a1a" strokeWidth="1.8" />
          </svg>
          <div style={{ position: "absolute", left: w * 0.495, top: bed + head * 0.82, width: head * 0.36, height: head * 0.62, borderRadius: 5, background: "#1b1b1b", border: "2px solid #ededed" }} />
        </>
      )}
      <div style={{ position: "absolute", left: w * 0.73, top: h * 0.8, width: w * 0.24, height: h, background: "#5a5a5a", borderTop: "8px solid #454545" }} />
      {photos && (
        <div className="row" data-region="photos" style={{ position: "absolute", left: w * 0.74, top: h * 0.65, gap: w * 0.012, flexWrap: "nowrap", alignItems: "flex-end" }}>
          <Photo of={FIRST_DAY} h={h * 0.15} />
          <Photo of={props.him} h={h * 0.15} />
        </div>
      )}
    </div>
  );
}
