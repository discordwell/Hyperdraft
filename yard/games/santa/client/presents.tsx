// The presents he carries, in the open sack beside him: white parcels with one big red push button on the lid. The first press takes one up and
// says what it does, the second, on its button, opens it; Escape or a press elsewhere puts it back. One lies at the bottom that cannot be taken up:
// all there is to be seen of it is the tag with the name, over the rim.

import { useEffect, useRef, useState } from "react";
import type { ActionKey, Point } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { HAND, LIMIT } from "../content/limit.ts";
import { type LastSack, nameOf, sackSays } from "../content/last.ts";
import { NAMED, presentsIn } from "../content/signs.ts";
import { say } from "./audio.ts";
import type { Told } from "./engine.tsx";
import { LimitStrip } from "./light.tsx";

const c = (name: string): string => `var(--game-${name})`;

/** A parcel, 100 by 84: its lid, its front and its side in shade, green string, and the button. `named`: with a tag in place of the button; `tagged`: with both, in the last house, and there it is `pressed`. */
export function Parcel({ w, named = false, bare = false, tagged = false, pressed = false }: { readonly w: number; readonly named?: boolean; readonly bare?: boolean; readonly tagged?: boolean; readonly pressed?: boolean }) {
  return (
    <svg width={w} height={w * 0.84} viewBox="0 0 100 84" aria-hidden="true" style={{ display: "block", overflow: "visible" }} strokeLinejoin="round">
      <path d="M5 33L64 40V81L5 72Z" fill={c("snow")} /><path d="M64 40L95 27V65L64 81Z" fill={c("shade")} /><path d="M5 33L38 21L95 27L64 40Z" fill={c("snow")} />
      <path d="M33 36.500V77M33 36.500L65 24M80 33V73" fill="none" stroke={c("fir")} strokeWidth="5" />
      <path d="M5 33L64 40L95 27M64 40V81" fill="none" stroke={c("ink")} strokeWidth="6.500" />
      <path d="M5 33L38 21L95 27V65L64 81L5 72Z" fill="none" stroke={c("ink")} strokeWidth="3.600" />
      {!bare && !named && <g stroke={c("ink")} strokeWidth="3"><path d="M33 30v-4a17 7.500 0 0 1 34 0v4a17 7.500 0 0 1-34 0Z" fill={c("grey")} /><path d={`M37 25v${pressed ? -2 : -8}a13 6.500 0 0 1 26 0v${pressed ? 2 : 8}a13 6.500 0 0 1-26 0Z`} fill={c("red-dark")} /><ellipse cx="50" cy={pressed ? 23 : 17} rx="13" ry="6.500" fill={c("red")} /></g>}
      {(named || tagged) && <g stroke={c("ink")} strokeWidth="2.600"><path d={tagged ? "M68 25C70 16 73 11 78 9" : "M50 28C58 12 68 8 78 9"} fill="none" /><path d="M74 0L108 4L105 22L71 18L67 8Z" fill={c("snow")} /><path d="M78 8L100 10.500M77 13.500L94 15.500" strokeWidth="2.200" /></g>}
    </svg>
  );
}

/** Where the parcels stand in the sack, the nearest last: at the foot of each, from the sack's left, and up from its mouth. Those of `MORE` stand behind, on top of the others: only what comes back for the last fight reaches so high. */
const STAND = [[18, 30], [122, 26], [44, 8], [96, 4], [70, -4]] as const, MORE = [[72, 104], [40, 82], [104, 80], [8, 62], [132, 58], [70, 52]] as const;

/** The sack, open on the floor, `w` wide: its mouth behind the parcels and its front over them, with their number on it. */
export function Sack(props: { /** In the last fight: what is in it, and whose is the next. */ readonly last: LastSack | null; readonly n: number; readonly open: ActionKey | null; readonly up: boolean; readonly w: number; readonly onTake: () => void }) {
  const { n, w } = props, u = w / 200, shown = Math.min(n - (props.up ? 1 : 0), STAND.length + (props.last === null ? 0 : MORE.length)), back = props.last?.given.length ?? 0, can = props.open !== null;
  const tip = useTip(props.last === null ? presentsIn(n) : sackSays(props.last), { page: "t:present" }), name = useTip(NAMED, { page: "t:present" });
  return (
    <div data-region="sack" style={{ position: "relative", width: w, height: 176 * u }}>
      <svg width={w} height={176 * u} viewBox="0 0 200 176" aria-hidden="true" style={{ position: "absolute", inset: 0 }}><path d="M14 92C10 66 52 58 100 58S190 66 186 92Z" fill={c("ink")} stroke={c("ink")} strokeWidth="6" /></svg>
      <button {...tip} type="button" data-control="present" data-own-touch="" aria-label={`Take up a present, ${n} left`} disabled={!can} onClick={props.onTake} style={{ position: "absolute", left: 0, right: 0, top: 30 * u, bottom: 0, padding: 0, background: "none", border: 0, boxShadow: "none", opacity: 1, minHeight: 0 }}>
        {[...MORE.slice(MORE.length - Math.max(0, shown - STAND.length)), ...STAND.slice(0, Math.max(0, shown))].map(([x, y], i, all) => (
          <span key={i} data-parcel={i === all.length - 1 ? "next" : ""} className="santa-parcel" style={{ position: "absolute", left: (x - 4) * u, top: (40 - y - 14) * u }}><Parcel w={76 * u} tagged={i >= all.length - back} /></span>
        ))}
        <svg width={w} height={146 * u} viewBox="0 30 200 146" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} strokeLinejoin="round">
          <path d="M12 90C30 104 62 98 84 106C112 114 148 98 188 90C198 122 194 156 180 170C130 178 62 177 20 170C4 152 4 118 12 90Z" fill={c("grey")} stroke={c("ink")} strokeWidth="5" />
          <path d="M188 90C198 122 194 156 180 170C150 175 120 176 92 175.500C140 160 158 130 158 97C170 95 180 92 188 90Z" fill="#4d5870" />
          <path d="M30 104C34 122 32 138 26 152M60 104C62 114 61 122 58 130M150 104C150 116 154 126 160 134" fill="none" stroke={c("ink")} strokeWidth="3.500" strokeLinecap="round" />
        </svg>
        <span className="display" aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 80 * u, fontSize: 52 * u, lineHeight: 1, color: c("snow"), textAlign: "center", WebkitTextStroke: `${8 * u}px ${c("ink")}`, paintOrder: "stroke" }}>{n}</span>
      </button>
      {/* Beside the press, not on it: a finger that wants a present has the whole sack. A parcel with a tag among the others was counted with them (a reader, 12-25). */}
      <span {...name} data-control="named-present" role="img" aria-label={`${NAMED.title}. ${NAMED.line}`} style={{ position: "absolute", left: 186 * u, top: 78 * u, cursor: "help" }}>
        <svg width={50 * u} height={62 * u} viewBox="0 0 50 62" aria-hidden="true" stroke={c("ink")} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" style={{ display: "block", overflow: "visible" }}><path d="M-16 12C-6 -2 14 2 21 21" fill="none" stroke={c("ink")} strokeWidth="7" /><path d="M-16 12C-6 -2 14 2 21 21" fill="none" stroke={c("red")} /><path d="M21 14L36 24L32 60L4 57L8 23Z" fill={c("ice")} /><circle cx="21" cy="23" r="2.600" fill={c("ink")} stroke="none" /><path d="M11.500 35L30 37M10.500 44L25 45.500" /></svg>
      </span>
    </div>
  );
}

/** A present taken up: large, with its button to press, and what that does beside it. */
export function TakenUp(props: { /** Who gives it back, in the last fight; null for one of his own there. */ readonly from?: string | null; readonly open: ActionKey; /** What it gives as things stand (engine.tsx `Told`). */ readonly gives: Told["present"]; readonly n: number; readonly at: Point & { readonly w: number }; readonly phone: boolean; readonly onOpen: () => void; readonly onBack: () => void }) {
  const me = useRef<HTMLDivElement>(null), back = useRef(props.onBack), { w } = props.at, { gives, cards, stays } = props.gives ?? { gives: LIMIT, cards: HAND, stays: false };
  back.current = props.onBack;
  const away = (): void => { say({ sound: "parcel.back" }); back.current(); };
  useEscape(away);
  useEffect(() => {
    const off = (e: PointerEvent) => { if (!(e.target instanceof Node && me.current?.contains(e.target))) away(); };
    addEventListener("pointerdown", off, true);
    return () => removeEventListener("pointerdown", off, true);
  }, []);
  const line = { display: "flex", alignItems: "center", gap: 10, minHeight: props.phone ? 26 : 34 } as const;
  return (
    <div ref={me} data-region="present-up" style={{ position: "absolute", left: props.at.x, top: props.at.y, zIndex: "var(--z-live)", display: "grid", justifyItems: "start", alignItems: "start", gap: 14, ...(props.phone ? { gridAutoFlow: "column" } : {}) }}>
      <div className="santa-up" style={{ position: "relative", flex: "none", filter: "drop-shadow(5px 6px 0 var(--ink))" }}>
        <Parcel w={w} bare />
        <ActionButton actionKey={props.open} control="open-present" onPressed={props.onOpen} style={{ position: "absolute", left: w * 0.29, top: -w * 0.03, width: w * 0.44, height: w * 0.25, minHeight: 0, padding: 0, borderRadius: "50%", background: c("red"), color: c("snow"), fontSize: props.phone ? 19 : 26, lineHeight: 1, boxShadow: `0 ${w * 0.045}px 0 ${c("red-dark")}, 0 ${w * 0.045}px 0 2.5px ${c("ink")}, 0 ${w * 0.07}px 0 7px ${c("grey")}, 0 ${w * 0.07}px 0 10px ${c("ink")}` }}>OPEN</ActionButton>
      </div>
      <div className="santa-in tip" style={{ padding: props.phone ? "8px 12px" : "12px 16px", fontSize: props.phone ? 15 : 17, fontWeight: 600, whiteSpace: "nowrap" }}>
        {props.from !== undefined && <div data-region="from" className="display" style={{ ...line, fontSize: "1.25em", borderBottom: `2px solid ${c("ink")}`, marginBottom: 4 }}>{props.from === null ? "One you kept" : `From ${nameOf(props.from)}`}</div>}
        <div style={line}><LimitStrip left={gives} h={gives > 12 ? 12 : 16} /><span>Your limit is whole: <b className="display" style={{ fontSize: "1.35em" }}>{gives}</b></span></div>
        <div style={line}><span><b className="display" style={{ fontSize: "1.35em" }}>{cards}</b> new cards. The hand you hold {stays ? "stays" : "goes"}.</span></div>
        <div style={{ ...line, borderTop: `2px solid ${c("ink")}`, marginTop: 6, paddingTop: 4 }}><span>{props.from === undefined ? `Then you have ${props.n - 1 === 0 ? "none" : props.n - 1} left to give away.` : `Then ${props.n - 1 === 0 ? "none is" : props.n - 1 === 1 ? "1 is" : `${props.n - 1} are`} left in the sack.`}</span></div>
      </div>
    </div>
  );
}

/** Whether a present is taken up, and only while one can be opened. */
export function useTaken(open: ActionKey | null): readonly [boolean, (up: boolean) => void] {
  const [up, setUp] = useState(false);
  useEffect(() => { if (open === null) setUp(false); }, [open]);
  return [up && open !== null, setUp];
}
