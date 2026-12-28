// The presents he carries, in the open sack beside him: small cream boxes with a dark green ribbon tied in a bow. The first press takes one up
// and says what it does, the second, on OPEN, opens it; Escape or a press elsewhere puts it back. One lies at the bottom that cannot be taken up:
// all there is to be seen of it is the tag with the name, over the rim, until the others are gone.

import { useEffect, useRef, useState } from "react";
import type { ActionKey, Point } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { HAND, LIMIT } from "../content/limit.ts";
import { NAMED, presentsIn } from "../content/signs.ts";
import { say } from "./audio.ts";
import type { Told } from "./engine.tsx";
import { LimitStrip } from "./light.tsx";

const c = (name: string): string => `var(--game-${name})`;

/** A parcel, 100 by 84: its lid, its front and its side in shade, the ribbon round it and the bow (the owner, 2026-12-25). */
export function Parcel({ w }: { readonly w: number }) {
  return (
    <svg width={w} height={w * 0.84} viewBox="0 0 100 84" aria-hidden="true" style={{ display: "block", overflow: "visible" }} strokeLinejoin="round">
      <path d="M5 33L64 40V81L5 72Z" fill={c("cream")} /><path d="M64 40L95 27V65L64 81Z" fill={c("cream-dark")} /><path d="M5 33L38 21L95 27L64 40Z" fill={c("cream")} />
      <path d="M34 36.500V77M34 36.500L66 24M80 33V73M80 33L21 27" fill="none" stroke={c("ribbon")} strokeWidth="6.500" />
      <path d="M5 33L64 40L95 27M64 40V81" fill="none" stroke={c("ink")} strokeWidth="2.600" />
      <path d="M5 33L38 21L95 27V65L64 81L5 72Z" fill="none" stroke={c("ink")} strokeWidth="3.600" />
      <g fill={c("ribbon")} stroke={c("ink")} strokeWidth="2.600">
        <path d="M46 30L30 43L40 44L52 33ZM54 30L66 43L73 37L58 28Z" />
        <path d="M50 29C40 9 19 4 16 16C14 27 36 32 50 29ZM50 29C58 7 80 1 84 13C87 25 65 32 50 29Z" /><path d="M44 27C36 20 29 17 24 18M56 26C63 18 70 14 76 15" fill="none" strokeWidth="2" />
        <ellipse cx="50" cy="28" rx="6.500" ry="5.500" />
      </g>
    </svg>
  );
}

/** The tag of the present that has a name on it, on its red string: `w` for 50 by 62. It is on that one wherever it is seen: over the sack's rim, at the last desk, beside him at dawn. */
export const Tag = ({ w }: { readonly w: number }) => (
  <svg width={w} height={w * 1.24} viewBox="0 0 50 62" aria-hidden="true" stroke={c("ink")} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" style={{ display: "block", overflow: "visible" }}><path d="M-16 12C-6 -2 14 2 21 21" fill="none" stroke={c("ink")} strokeWidth="7" /><path d="M-16 12C-6 -2 14 2 21 21" fill="none" stroke={c("red")} /><path d="M21 14L36 24L32 60L4 57L8 23Z" fill={c("ice")} /><circle cx="21" cy="23" r="2.600" fill={c("ink")} stroke="none" /><path d="M11.500 35L30 37M10.500 44L25 45.500" /></svg>
);
/** Where that one lies in an empty sack, 200 wide: against the rim, under its tag. Regression (a reader of the breaks, 2026-12-27): the sack said 0, and on the last pages there was a present all the same. */
export const NAMED_IN = { x: 104, y: 34, w: 78 } as const;

/** Where the parcels stand in the sack, the nearest last: at the foot of each, from the sack's left, and up from its mouth. */
const STAND = [[18, 30], [122, 26], [44, 8], [96, 4], [70, -4]] as const;

/** The sack, open on the floor, `w` wide: its mouth behind the parcels and its front over them, with their number on it. */
export function Sack(props: { readonly n: number; readonly opened: Told["sack"] | undefined; readonly open: ActionKey | null; readonly up: boolean; /** No card in the hand can be paid any more, and there is one to open. */ readonly dry: boolean; readonly w: number; readonly onTake: () => void }) {
  const { n, w } = props, u = w / 200, shown = Math.min(n - (props.up ? 1 : 0), STAND.length), can = props.open !== null;
  const tip = useTip(presentsIn(n, props.opened ?? { gives: LIMIT, cards: HAND }), { page: "t:present" }), name = useTip(NAMED, { page: "t:present" });
  return (
    <div data-region="sack" style={{ position: "relative", width: w, height: 176 * u }}>
      <svg width={w} height={176 * u} viewBox="0 0 200 176" aria-hidden="true" style={{ position: "absolute", inset: 0 }}><path d="M14 92C10 66 52 58 100 58S190 66 186 92Z" fill={c("ink")} stroke={c("ink")} strokeWidth="6" /></svg>
      <button {...tip} type="button" data-control="present" data-own-touch="" aria-label={`Take up a present, ${n} left`} disabled={!can} onClick={props.onTake} style={{ position: "absolute", left: 0, right: 0, top: 30 * u, bottom: 12 * u - Math.max(20, 28 * u), padding: 0, background: "none", border: 0, boxShadow: "none", opacity: 1, minHeight: 0 }}>
        {n === 0 && <span style={{ position: "absolute", left: NAMED_IN.x * u, top: (NAMED_IN.y - 30) * u }}><Parcel w={NAMED_IN.w * u} /></span>}
        {STAND.slice(0, Math.max(0, shown)).map(([x, y], i, all) => (
          <span key={i} data-parcel={i === all.length - 1 ? "next" : ""} className="santa-parcel" style={{ position: "absolute", left: (x - 4) * u, top: (40 - y - 14) * u }}><Parcel w={76 * u} /></span>
        ))}
        <svg width={w} height={146 * u} viewBox="0 30 200 146" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} strokeLinejoin="round">
          <path d="M12 90C30 104 62 98 84 106C112 114 148 98 188 90C198 122 194 156 180 170C130 178 62 177 20 170C4 152 4 118 12 90Z" fill={c("cloth")} stroke={c("ink")} strokeWidth="5" />
          <path d="M188 90C198 122 194 156 180 170C150 175 120 176 92 175.500C140 160 158 130 158 97C170 95 180 92 188 90Z" fill={c("cloth-dark")} />
          <path d="M30 104C34 122 32 138 26 152M60 104C62 114 61 122 58 130M150 104C150 116 154 126 160 134" fill="none" stroke={c("ink")} strokeWidth="3.500" strokeLinecap="round" />
        </svg>
        <span className="display" aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 80 * u, fontSize: 52 * u, lineHeight: 1, color: c("snow"), textAlign: "center", WebkitTextStroke: `${8 * u}px ${c("ink")}`, paintOrder: "stroke" }}>{n}</span>
        {/* The words are the Mac's for the owner (2026-12-25): a stranger took the sack for scenery. The whole sack is the press. */}
        {shown > 0 && <span className="display santa-open" data-region="open-a-present" data-dry={props.dry ? "" : undefined} aria-hidden="true" style={{ position: "absolute", left: "50%", top: 134 * u, height: Math.max(20, 28 * u), padding: `0 ${Math.max(4, 8 * u)}px`, fontSize: Math.max(15, 20 * u), lineHeight: `${Math.max(20, 28 * u)}px` }}>OPEN A PRESENT</span>}
      </button>
      {/* Beside the press, not on it: a finger that wants a present has the whole sack. A parcel with a tag among the others was counted with them (a reader, 12-25). */}
      <span {...name} data-control="named-present" role="img" aria-label={`${NAMED.title}. ${NAMED.line}`} style={{ position: "absolute", left: 186 * u, top: 78 * u, cursor: "help" }}>
        <Tag w={50 * u} />
      </span>
    </div>
  );
}

/** A present taken up: large, with OPEN on it, and what that does beside it. */
export function TakenUp(props: { /** In the last fight there is nobody left to give one to. */ readonly last: boolean; readonly open: ActionKey; /** What it gives as things stand (engine.tsx `Told`). */ readonly gives: Told["present"]; readonly n: number; readonly at: Point & { readonly w: number }; readonly phone: boolean; readonly onOpen: () => void; readonly onBack: () => void }) {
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
    <div ref={me} data-region="present-up" data-over-page="" style={{ position: "absolute", left: props.at.x, top: props.at.y, zIndex: "var(--z-live)", display: "grid", justifyItems: "start", alignItems: "start", gap: 14, ...(props.phone ? { gridAutoFlow: "column" } : {}) }}>
      <div className="santa-up" style={{ position: "relative", flex: "none", filter: "drop-shadow(5px 6px 0 var(--ink))" }}>
        <Parcel w={w} />
        <ActionButton actionKey={props.open} control="open-present" onPressed={props.onOpen} style={{ position: "absolute", left: w * 0.1, top: w * 0.45, width: w * 0.5, height: Math.max(props.phone ? 40 : 44, w * 0.24), minHeight: 0, padding: 0, transform: "skewY(6.8deg)", background: c("red"), color: c("snow"), fontSize: props.phone ? 19 : 26, lineHeight: 1 }}>OPEN</ActionButton>
      </div>
      <div className="santa-in tip" style={{ padding: props.phone ? "8px 12px" : "12px 16px", fontSize: props.phone ? 15 : 17, fontWeight: 600, whiteSpace: "nowrap" }}>
        <div style={line}><LimitStrip left={gives} h={gives > 12 ? 12 : 16} /><span>You have <b className="display" style={{ fontSize: "1.35em" }}>{gives}</b> tokens.</span></div>
        <div style={line}><span>You {stays ? "keep" : "discard"} your hand and draw <b className="display" style={{ fontSize: "1.35em" }}>{cards}</b> {stays ? "more" : "new"} cards.</span></div>
        <div style={{ ...line, borderTop: `2px solid ${c("ink")}`, marginTop: 6, paddingTop: 4 }}><span>{!props.last ? `Then you have ${props.n - 1 === 0 ? "none" : props.n - 1} left to give away after your fights.` : `Then ${props.n - 1 === 0 ? "none is" : props.n - 1 === 1 ? "1 is" : `${props.n - 1} are`} left in your sack.`}</span></div>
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
