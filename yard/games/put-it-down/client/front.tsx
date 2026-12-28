// The front of the piano, which is the frame of every page but the fight and the map: a picture where the player looks over it, the black
// board with what this page is in gold, and under it the keys, which are what can be done here. What there is to take stands on the board's
// upper edge; a card is a key like the others, risen. What a press does is the page's own.

import { type CSSProperties, type MouseEvent, type ReactNode, useLayoutEffect, useRef } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Alive } from "./alive.tsx";
import { phoneCut } from "./phone.ts";
import { INK, MAKER } from "./skin.tsx";
import { itself, keyNote } from "./sound.ts";

/** Which white keys have a black one at their right, from C on. */
const SHARP = [true, true, false, true, true, true, false] as const;

/** Where a key lies, for the button that is it. */
export type On = { readonly className: string; readonly style: CSSProperties };
/** A key that something is on. `span`: so many white keys are one. `cost`: on a black key at its back, as on a card. `lip`: on its front edge. */
type Worded = { readonly id: string; readonly span?: number; readonly says: ReactNode; readonly cost?: ReactNode; readonly lip?: ReactNode; readonly first?: boolean; readonly button: (on: On, held: ReactNode) => ReactNode };
/** A card: a key risen over the others, drawn by itself. `down`: it can't be taken now and lies under them. `gone`: it was taken, and the place is empty. */
type Risen = { readonly id: string; readonly span: number; readonly down?: boolean; readonly gone?: boolean; readonly card: (size: Size, lip: number) => ReactNode; readonly button: (on: On, held: ReactNode) => ReactNode };
export type Item = Worded | Risen;

/** What a key that sets something is called on the page, for the group it is one of. */
export const idOf = (setting: string): string => `pid-set-${setting}`;
/** A key that sends nothing to the run. `picked`: it lies down, chosen; absent for one that chooses nothing. */
export const press = (p: Pick<Worded, "says" | "span" | "first"> & { readonly control: string; readonly tip: TipWords; readonly go: (e: MouseEvent) => void; readonly moveOn?: string; readonly picked?: boolean; readonly setting?: string }): Item => ({
  id: p.control, says: <>{p.picked !== undefined && <span aria-hidden="true" className="pid-lamp" />}{p.says}</>, ...(p.span === undefined ? {} : { span: p.span }), ...(p.first === undefined ? {} : { first: p.first }),
  button: (on, held) => <TipButton key={p.control} words={p.tip} data-control={p.control} data-move-on={p.moveOn} data-setting={p.setting} id={p.setting === undefined ? undefined : idOf(p.setting)} {...(p.picked === undefined ? {} : { role: "radio", "aria-checked": p.picked, "data-selected": p.picked ? "true" : undefined })} onClick={p.go} {...on}>{held}</TipButton>,
});
type Acts = { readonly at: string; /** What it does, for whoever points at it: its name and a sentence or two. */ readonly tells: TipWords; readonly why?: string | undefined; readonly control?: string; readonly moveOn?: string };
function Act({ p, on, held }: { readonly p: Acts; readonly on: On; readonly held: ReactNode }) {
  const tip = useTip(p.tells);
  return <ActionButton actionKey={p.at} reason={p.why} tip={p.why === undefined ? tip : undefined} control={p.control} moveOn={p.moveOn} attrs={{ "data-at": p.at }} {...on}>{held}</ActionButton>;
}
/** A key that is an act of the run. One that can't be done now lies pressed down; `why` says why. */
export const act = (p: Omit<Worded, "id" | "button"> & Acts): Item => ({ ...p, id: p.at, button: (on, held) => <Act key={p.at} p={p} on={on} held={held} /> });

const FACE = `linear-gradient(180deg, ${INK.bone} 0, ${INK.ivory} 14%, ${INK.ivory} 90%, ${INK.bone} 91%, #b9ac93 100%)`;
const CSS = `
.pid-white { position: absolute; bottom: 0; top: 0; border: none !important; border-radius: 0 0 9px 9px !important; margin: 0; padding: 0 4px !important; min-width: 0 !important; display: block; background: ${FACE} !important; box-shadow: inset -2px 0 0 #b9ac93, inset 2px 0 0 #fff6; color: ${INK.lacquer} !important; opacity: 1 !important; transition: transform 70ms ease-out, filter 90ms; }
.pid-says { position: absolute; left: 4px; right: 4px; bottom: calc(var(--pid-lip) + 10px); }
.pid-fits { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; text-wrap: balance; }
.pid-plain { display: flex !important; align-items: flex-end; justify-content: center; padding-bottom: calc(var(--pid-lip) + 12px) !important; }
.pid-lip { position: absolute; left: 0; right: 0; bottom: 0; height: var(--pid-lip); display: flex; align-items: center; justify-content: center; }
.pid-cost { position: absolute; top: 0; left: 50%; transform: translateX(-50%); box-sizing: border-box; width: max-content; min-width: 54%; max-width: 78%; padding: 14px 16px 12px; border-radius: 0 0 7px 7px; background: linear-gradient(180deg, ${INK.lacquer} 0 80%, #3b3942 88%, ${INK.lacquer} 100%); box-shadow: 3px 5px 7px rgb(0 0 0 / 0.45), inset 3px 0 0 #4a4852; color: ${INK.ivory}; text-align: center; }
button.pid-white:not(:disabled, [aria-checked="true"]):hover { filter: brightness(1.06); transform: translateY(5px); }
/* A key with nothing on it is a key all the same: it goes down, and sounds. */
span.pid-white:active { transform: translateY(13px); filter: brightness(0.94); }
button.pid-white:not(:disabled):is(:active, [data-down]) { transform: translateY(13px); filter: brightness(0.94); }
/* What of a pressed key is still to come is pale (press-fill.ts): over the lacquer it was nearly black, and nobody could read which key it is. */
div:has(> [data-press-fills]) { background: ${INK.dust} !important; }
/* And all the other keys step back with those that say something, so that it is the lit one. */
:has(> [data-press-fills]) > .pid-white:not([data-press-fills]) { filter: brightness(0.76) saturate(0.6); }
.pid-sharp { position: absolute; top: 0; border-radius: 0 0 6px 6px; background: linear-gradient(180deg, ${INK.lacquer} 0 80%, #3b3942 86%, ${INK.lacquer} 100%); box-shadow: 3px 5px 7px rgb(0 0 0 / 0.45), inset 3px 0 0 #4a4852; pointer-events: none; }
.pid-first { background: linear-gradient(180deg, ${INK.bone} 0, ${INK.lamp} 14%, ${INK.lamp} 90%, ${INK.ochre} 91%, ${INK.brass} 100%) !important; }
.pid-white:disabled { top: 12px; border-style: none !important; }
.pid-white[aria-checked="true"] { transform: translateY(12px); }
.pid-white[aria-checked="true"]:not(:focus-visible) { outline: none; }
.pid-white[aria-checked="true"], .pid-white:disabled { background: linear-gradient(180deg, ${INK.shade} 0, ${INK.bone} 12%, ${INK.bone} 100%) !important; box-shadow: inset 0 10px 14px -6px ${INK.lacquer}, inset -2px 0 0 #b9ac93; }
.pid-phone .pid-cost { padding: 6px 12px 7px; min-width: 44%; max-width: 92%; }
.pid-phone .pid-says { bottom: calc(var(--pid-lip) + 5px); }
.pid-phone .pid-fits { gap: 3px; }
.pid-phone .pid-plain { padding-bottom: calc(var(--pid-lip) + 6px) !important; }
.pid-lamp { display: block; width: 14px; height: 14px; border-radius: 50%; border: 2px solid ${INK.lacquer}; }
[aria-checked="true"] .pid-lamp { background: ${INK.rust}; }
.pid-risen { position: absolute; bottom: 0; z-index: 1; border: none !important; padding: 0 !important; margin: 0; min-width: 0 !important; background: none !important; text-transform: none !important; opacity: 1 !important; transition: transform 90ms ease-out; }
button.pid-risen:not(:disabled):hover { transform: translateY(9px); }
button.pid-risen:not(:disabled):active { transform: translateY(18px); }
/* Taken: it goes down as far as its front is high, and the page goes on (index.tsx SINKS_MS). It takes no press by then, and may still lie under the pointer. */
button.pid-risen.pid-risen[data-down][data-down] { transform: translateY(46px); }
.pid-stands { border: none !important; background: none !important; padding: 0 !important; min-width: 0 !important; min-height: 0 !important; text-transform: none !important; opacity: 1 !important; color: ${INK.lacquer} !important; letter-spacing: normal !important; transition: transform 90ms ease-out; }
button.pid-stands:not(:disabled):hover { transform: translateY(-6px); }
button.pid-stands:not(:disabled):is(:active, [data-down]) { transform: translateY(4px); }
button.pid-stands:disabled { filter: brightness(0.74) saturate(0.7); }
/* Beside somebody who is in the picture there is less room: the paper is no wider than it must be. */
.pid-found .pid-stands > span > :last-child { width: 236px !important; }
`;

/** How deep the keys are, in shares of the page: as they lie on the first page, where a thing is found, at the end of a run (its picture is seen as it was painted, three times as wide as high), with trades on them, with cards among them, with the keys a won fight leaves (the landing is seen over them), with all there is to set on them. */
const DEEP = { plain: 0.27, found: 0.27, end: 0.2, trades: 0.35, cards: 0.43, won: 0.43, settings: 0.36, rules: 0.27 } as const;
/** How high the board is, on a desk. */
const BOARDS = { plain: 0.19, found: 0.19, end: 0.185, trades: 0.17, cards: 0.19, won: 0.125, settings: 0.36, rules: 0.19 } as const satisfies Record<keyof typeof DEEP, number>;
/** How far a card stands up over the other keys, and how high its front is, in shares of the keys. */
const RISES = 0.1, FRONT = 0.12;

/** The board over the keys of a won fight on a phone: as high as UNDO on it. */
const WON_BOARD = 50;
/** On a phone with all there is to set: how high the keys are, in shares of the page, and the strip of the board over them that names them, in px. */
const SETS = { keys: 0.385, strip: 66 } as const;
/** How the page is cut: how high the keys are, and the board over them. */
export const cutOf = (h: number, phone: boolean, keys: keyof typeof DEEP = "plain"): { readonly keys: number; readonly board: number } => phone ? (keys === "settings" ? { keys: Math.round(h * SETS.keys), board: SETS.strip } : keys === "won" ? { ...phoneCut(h, "cards"), board: WON_BOARD } : phoneCut(h, keys === "rules" ? "plain" : keys)) : ({ keys: Math.round(h * DEEP[keys]), board: Math.round(h * BOARDS[keys]) });
/** How large the picture over the board is; it goes a little under the board's edge. */
export const pictureOf = ({ w, h }: Size, phone: boolean, bar: number, keys?: keyof typeof DEEP): Size => ((cut) => ({ w, h: h - bar - cut.keys - cut.board + 8 }))(cutOf(h, phone, keys));
/** Where on the page a place of a picture is seen that fills `box` as a cover does: `x` in px of the picture, which is `of` large. */
export const seenAt = (x: number, of: Size, box: Size): number => ((k) => (box.w - of.w * k) / 2 + x * k)(Math.max(box.w / of.w, box.h / of.h));
/** How many white keys there are, at the least, on a desk. */
const KEYS = 13;
/** The least that is written on keys so narrow. A window as low as a laptop's draws the page a tenth smaller, so 17 is 15 there; where a key has not the room for 17, 15. */
export const smallOf = (each: number): number => (each < 46 ? 12 : each < 52 ? 13 : each < NARROW ? 15 : 17);
export const NARROW = 76;
/** How wide a white key is where so many are laid beside each other on a desk. */
export const eachOf = (w: number, n: number): number => w / Math.max(KEYS, n);

/** How far down a black key reaches, in shares of the white ones: on a desk, on a phone, and there among all there is to set, whose keys have a lamp over their words. */
const REACH = { desk: 0.5, phone: 0.42, sets: 0.36 } as const;
/** The least that is left of the size of a key's words where they have not the room. */
const LEAST = 0.7;
/** Whether a line of what is written in `el` runs in under one of these. */
function runsUnder(el: HTMLElement, blacks: readonly DOMRect[]): boolean {
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let t = texts.nextNode(); t !== null; t = texts.nextNode()) {
    range.selectNodeContents(t);
    for (const r of range.getClientRects()) if (r.width > 0 && blacks.some((b) => r.right > b.left && r.left < b.right && r.top + r.height * 0.15 < b.bottom)) return true;
  }
  return false;
}
/** The words of a key stand under the black keys, whatever they are: too tall or too wide, they are drawn smaller. `under`: what they stay under, in shares of the key; absent, the black key with the price at its own back. */
function Says(props: { readonly under?: number; readonly style?: CSSProperties | undefined; readonly children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null), { under } = props;
  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement, white = box?.parentElement;
    if (el == null || box == null || white == null) return;
    const price = white.querySelector(".pid-cost"), at = white.getBoundingClientRect(), top = under === undefined ? (price?.getBoundingClientRect().bottom ?? at.top) : at.top + at.height * under;
    const blacks = [...(white.parentElement?.querySelectorAll(".pid-sharp") ?? [])].map((b) => b.getBoundingClientRect());
    const stands = (): boolean => !runsUnder(el, blacks) && ((r) => r.top >= top + 2 && el.scrollWidth <= el.clientWidth + 1)(el.getBoundingClientRect());
    el.style.zoom = "1";
    for (let zoom = 0.95; !stands() && zoom >= LEAST; zoom -= 0.05) el.style.zoom = String(zoom);
  });
  return <span className="pid-says" style={props.style}><span ref={ref} className="pid-fits">{props.children}</span></span>;
}

/** On a phone the first page's board stands at the picture's left, as the piano's own cheek does beside its keys: over them it cut both movers at the hips, and nobody was seen carrying anything. */
const CHEEK = 0.31;

/** How far from the page's right edge the last thing that stands on the board is. */
export const STANDS = 32, STANDS_PHONE = 14;

export function Front(props: {
  readonly size: Size; readonly picture: string; /** What is seen in the picture's place, up to the page's top: the landing they have not left yet. The board comes up before it. */ readonly scene?: ReactNode; readonly title: string; readonly says?: ReactNode;
  /** How much of the page's top the bar takes: the picture begins under it, so that its middle is the middle of what is seen. */
  readonly bar?: number;
  /** From left to right; null is a key with nothing on it. What is left of the keyboard lies at both sides. */
  readonly items: readonly (Item | null)[];
  readonly keys?: keyof typeof DEEP;
  /** The name of the keyboard as a part of the page (`data-region`). */
  readonly region?: string;
  /** At the right end of the board. */
  readonly corner?: ReactNode;
  /** What stands on the board's upper edge, at its right: whoever is in the picture is at its left. */
  readonly stands?: ReactNode;
  /** What is on the board under its name, laid out by itself: the name stands at the board's top then. With `beside` on a phone it is on a strip of the board of its own, between the picture and the keys. */ readonly plates?: ReactNode;
  /** So much of the picture's foot goes under the board, and so much more is seen of its top: on a phone, where whoever stands on the piano had no head. */ readonly sinks?: number;
  /** The first page, and what lies behind its keys. On a phone its board stands at the picture's left (`CHEEK`), and the picture is seen from the page's top to the keys. On a desk what it says takes a line each: in two they did not fit, and all of it shrank as the page's script came (a marker, 12-24). */ readonly beside?: true;
  /** What stands in the picture. */ readonly children?: ReactNode;
}) {
  const { w, h } = props.size;
  const { items, bar = 0 } = props;
  // A line more under the name (how many were won in a row, which run is given up) went under the red felt on a phone: all of it is drawn smaller until it stands on the board.
  const said = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = said.current;
    if (el === null) return;
    el.style.zoom = "1";
    const room = el.parentElement!, has = room.clientHeight - Number.parseFloat(getComputedStyle(room).paddingBottom) - Number.parseFloat(getComputedStyle(room).paddingTop) - 6;
    for (let zoom = 0.95; el.offsetHeight * Number(el.style.zoom) > has && zoom > 0.6; zoom -= 0.05) el.style.zoom = String(zoom);
  });
  const phone = useForm() === "phone";
  const { keys: deep, board } = cutOf(h, phone, props.keys), cheek = phone && props.beside === true ? Math.max(262, Math.round(w * CHEEK)) : 0, strip = cheek > 0 && props.plates !== undefined ? board : 0;
  const spans = items.map((x) => x?.span ?? 1);
  const wide = spans.reduce((a, b) => a + b, 0);
  const cards = props.keys === "cards" || props.keys === "won";
  const keys = Math.max(!phone ? KEYS : cards || props.keys === "trades" ? 9 : 7, wide);
  const each = w / keys;
  const rises = cards ? Math.round(deep * (phone ? 0.06 : RISES)) : 0;
  const front = Math.round(deep * FRONT) + 6;
  const type = props.keys === "settings" || props.keys === "rules" ? smallOf(each) : Math.min(phone ? 17 : 21, Math.max(phone ? 13 : 15, Math.round(each * 0.17)));
  const reach = !phone ? REACH.desk : props.keys === "settings" ? REACH.sets : REACH.phone;
  let at = Math.floor((keys - wide) / 2);
  const laid = items.map((item, i) => ((from) => ({ item, from, span: spans[i]! }))((at += spans[i]!) - spans[i]!));
  /** Where two white keys meet: a black one lies there if the scale has one, and never on a key that is one of several. */
  const inside = new Set(laid.flatMap(({ from, span }) => Array.from({ length: span - 1 }, (_, i) => from + i + 1)));
  const blank = (i: number) => !laid.some(({ item, from, span }) => item !== null && i >= from && i < from + span);
  const name = cheek > 0 ? Math.round(cheek / (strip > 0 ? 10 : 7.4)) : phone ? (cards ? 24 : props.keys === "trades" || props.keys === "found" ? 28 : 34) : Math.min(78, Math.round(h * (props.keys === "won" ? 0.066 : 0.086)));
  const cut = cheek > 0 ? { w: w - cheek, h: h - bar - deep - strip } : pictureOf(props.size, phone, bar, props.keys), seen = { ...cut, h: cut.h + (props.sinks ?? 0) }, found = phone && props.keys === "found";
  return (
    <>
      <style>{CSS}</style>
      {props.scene ?? <div aria-hidden="true" style={{ position: "absolute", left: cheek, top: bar, width: seen.w, height: seen.h, overflow: "hidden" }}><Art artKey={props.picture} w={seen.w} h={seen.h} /><Alive picture={props.picture} w={seen.w} h={seen.h} /></div>}
      {props.children !== undefined && <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: deep + board, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>{props.children}</div>}
      <div className={props.scene === undefined ? undefined : "pid-bed-rises"} style={{ position: "absolute", left: 0, right: 0, bottom: deep + strip, height: board, boxSizing: "border-box", paddingBottom: rises, background: `linear-gradient(180deg, #34323c 0, ${INK.lacquer} 9%, #221f29 60%, ${INK.lacquer} 100%)`, borderTop: `3px solid #4a4852`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 3 : 10, textAlign: "center", ...(props.plates === undefined || strip > 0 ? {} : { justifyContent: "flex-start", paddingTop: 16 }), ...(phone && cards ? { alignItems: "flex-start", paddingLeft: 14, gap: 1, ...(props.stands === undefined ? { alignItems: "center", paddingLeft: 0 } : {}) } : {}), ...(cheek > 0 ? { right: undefined, width: cheek, height: h - bar - deep - strip, padding: strip > 0 ? "6px 14px" : "10px 14px", gap: strip > 0 ? 3 : 9, borderTop: "none", borderRight: "3px solid #4a4852", background: `linear-gradient(90deg, ${INK.lacquer} 0, #221f29 55%, ${INK.lacquer} 93%, #34323c 100%)` } : {}) }}>
        <div ref={said} style={{ display: "flex", flexDirection: "column", alignItems: "inherit", gap: "inherit", flex: "none" }}>
        <h1 className="display" style={{ margin: 0, fontFamily: MAKER, fontWeight: 900, fontSize: name, lineHeight: 1, letterSpacing: "0.03em", textTransform: "none", color: INK.lamp }}>{props.title}</h1>
        {props.says !== undefined && props.says !== null && <div data-words="story" style={{ maxWidth: phone ? 560 : props.beside === true ? 1140 : 900, fontSize: cheek > 0 ? 15 : phone ? 14 : 20, lineHeight: 1.25, color: INK.bone, textWrap: "balance" }}>{props.says}</div>}
        </div>
        {strip === 0 && props.plates}
      </div>
      {strip > 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: deep, height: strip, boxSizing: "border-box", background: `linear-gradient(180deg, #34323c 0, ${INK.lacquer} 9%, #221f29 60%, ${INK.lacquer} 100%)`, borderTop: "3px solid #4a4852" }}>{props.plates}</div>}
      {props.stands !== undefined && <div className={found ? "pid-found" : props.scene === undefined ? undefined : "pid-bed-rises"} style={{ position: "absolute", left: 0, right: 0, bottom: deep + board - 3, display: "flex", alignItems: "flex-end", justifyContent: phone ? "center" : "flex-end", gap: phone ? 14 : 36, ...(phone ? {} : { paddingRight: STANDS }), ...(found ? { justifyContent: "flex-end", paddingRight: STANDS_PHONE } : {}), ...(phone && cards ? { left: undefined, right: 76, bottom: deep + rises } : {}) }}>{props.stands}</div>}
      {props.corner !== undefined && <div className={props.scene === undefined ? undefined : "pid-bed-rises"} style={{ position: "absolute", right: phone ? 10 : 24, bottom: deep + rises, height: board - rises, display: "flex", alignItems: "center" }}>{props.corner}</div>}
      <div data-region={props.region} className={[phone ? "pid-phone" : "", props.scene === undefined ? "" : "pid-bed-rises"].join(" ")} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: deep, borderTop: `5px solid ${INK.rust}`, background: INK.lacquer, ["--pid-lip" as string]: `${Math.round(deep * 0.1)}px`, ...(phone ? { ["--pid-price" as string]: "14px" } : {}) }}>
        {Array.from({ length: keys }, (_, i) => blank(i) && <span key={i} aria-hidden="true" className="pid-white" onPointerDown={() => itself(keyNote(i, -3))} style={{ left: i * each, width: each + 0.5, touchAction: "manipulation" }} />)}
        {laid.map(({ item, from, span }) => {
          if (item === null) return null;
          const place = { left: from * each, width: span * each + 0.5, ["--pid-nth" as string]: from } as const;
          if ("card" in item) {
            // The gap left by a card that was taken: what lies under the keys.
            if (item.gone === true) return <span key={item.id} aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, ...place, background: `linear-gradient(180deg, ${INK.hole} 0, ${INK.lacquer} 70%, #2b2932 100%)`, boxShadow: "inset 8px 0 12px -4px #000, inset -8px 0 12px -4px #000" }} />;
            const size = { w: Math.floor(place.width) - 4, h: item.down === true ? deep - 16 : deep + rises };
            return item.button({ className: "pid-risen", style: { left: place.left + 2, width: size.w, height: size.h } }, item.card(size, front));
          }
          return item.button({ className: `pid-white${item.first === true ? " pid-first" : ""}`, style: { ...place, fontSize: type, lineHeight: 1.15 } }, (
            <>
              {item.cost !== undefined && <span className="pid-cost">{item.cost}</span>}
              <Says {...(span > 1 ? { style: { left: each * (phone ? 0.12 : 0.32), right: each * (phone ? 0.12 : 0.32) } } : { under: reach })}>{item.says}</Says>
              {item.lip !== undefined && <span className="pid-lip">{item.lip}</span>}
            </>
          ));
        })}
        {Array.from({ length: keys - 1 }, (_, i) => SHARP[i % 7] && !inside.has(i + 1) && <span key={i} aria-hidden="true" className="pid-sharp" style={{ left: (i + 1) * each - each * 0.3, width: each * 0.6, height: `${100 * reach}%` }} />)}
      </div>
    </>
  );
}
