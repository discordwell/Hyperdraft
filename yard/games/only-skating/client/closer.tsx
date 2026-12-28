// A thing looked at closer before it is hers: a card or a part at the cart, a card about to be fixed, doubled or taken out,
// what a Stash holds, a sleep, a gift of the dark gods. A press on it only brings it up large over its page, whole, with what
// it takes, and there it lies under the pointer or the thumb that pressed it: a second press on it takes it, as the button
// beside it does, and Back (Escape, or a press beside it) puts it down with nothing spent. So it is with what is lifted in
// its own place (raise.tsx: a card or a part after a fight). One way for all of them, on the desk and the phone.
// Regression (played by thumb, 2026-12-24): at the cart the second tap put the card back, or did nothing, where at the
// reward and the fix it took it.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { CardFace, Rect } from "../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CLOSER } from "./closer-names.ts";
import { useEscape } from "./escape.ts";
import { useGoneOn } from "./gone-on.ts";
import { kerbH } from "./kerb.tsx";
import { useLiesOver } from "./over-page.ts";
import { PAGE_CARD } from "./page-card.ts";
import { CURVE, PACE, paceOf, usePaceVars } from "./pace.ts";
import { OverEdge, PageCard } from "./pick.tsx";
import { Strip } from "./cost.tsx";
import { ZONE } from "./shape.tsx";
import { ROUND, Slip } from "./slip.tsx";
import { copyOf } from "./takings.tsx";
import { cornerSizes, underCorner } from "./margins.ts";
import { u, unit, unitOf } from "./unit.ts";
import { OnPaper, OnTail, OverTail, Tail, tailW } from "./way-on.tsx";

/** A thing on its page, the whole of it the control that brings it up (`at`, its name). */
export function LookAt(props: { readonly at: string; readonly label: string; readonly tip: TipWords; /** Its wiki page, on a held explanation. */ readonly page?: string; /** False: the page shows it large as soon as it is pointed at, and its words open held only. */ readonly hovers?: boolean; readonly onLook: (key: string) => void; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip(props.tip, { hovers: props.hovers !== false, ...(props.page === undefined ? {} : { page: props.page }) });
  return (
    <UiButton control={CLOSER.at(props.at)} label={props.label} tip={tip} onClick={() => props.onLook(props.at)} {...(props.attrs === undefined ? {} : { attrs: props.attrs })} style={{ minWidth: 0, minHeight: 0, textTransform: "none", ...props.style }}>
      {props.children}
    </UiButton>
  );
}
/** A card is its own button: nothing drawn round it. */
export const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent" };

export type CloseUp = {
  /** The act that takes it, or null where she cannot (her coin does not reach): it can still be looked at. */
  readonly key: string | null;
  /** What is looked at: cards side by side (a fix: as it is, then as it becomes), or a thing with a picture, a name and words. */
  readonly show: { readonly cards: readonly CardFace[]; /** On the last of them, over its upper edge. */ readonly over?: ReactNode } | { readonly picture: ReactNode; readonly name: string; readonly by?: ReactNode; readonly text: string; readonly under?: ReactNode };
  /** A line over the buttons, where the thing's own face does not say it all. */
  readonly says?: string;
  /** What stands on the tail that takes it, and what that costs under it. */
  readonly take: { readonly word: string; readonly costs?: ReactNode };
  /** Who made it: the dark gods' things stand in their ink. */
  readonly look?: CSSProperties;
  /** It stays up once taken, until the page turns (ways.ts keeps the page for as long as that is to be seen): `turns`, the card turns over into the better one. */
  readonly stays?: "turns" | "stands";
  /** The hammock, which comes forward itself and has no box. */
  readonly rest?: RestUp;
};
/** The hammock as it hangs on its page, her health and what it becomes, and how long the page stands for it. */
export type RestUp = { readonly art: string; readonly hang: { readonly x: number; readonly top: number; readonly px: number }; readonly hp: number; readonly to: number; readonly max: number; readonly stands: number; readonly attrs?: Readonly<Record<string, string>> };

/** The letter of a card and a part on their page, where each stands in its own button: here they stand in none. */
export const LETTER: CSSProperties = { fontFamily: "var(--font-display)", letterSpacing: "var(--track-display)" };

const ASPECT = PAGE_CARD.h / PAGE_CARD.w;
/** How high a card stands, how wide a gift of the gods' is, and the strip of paper under them that says what neither does. */
const DESK = { card: 440, thing: 560, says: 46, gap: 18 } as const;
const HAND = { card: 320, thing: 600, says: 30, gap: 8 } as const;

/** What is seen of it: its picture, or its card. */
const PICTURE = "[data-card], [data-art]";
const HIDDEN = [{ opacity: 0 }, { opacity: 0 }];

/**
 * It comes up out of its own place on the page: its picture grows from there to its place in the look while the page behind
 * goes dark, and put down it goes back the same way, the page live already. Taken, takings.tsx has it from here to where it
 * belongs. Nothing lies in its place on the page as long as it is up.
 */
function useComesUp(box: { readonly current: HTMLElement | null }, name: string, leaves: Leaves | null, pace: number): void {
  useLayoutEffect(() => {
    const over = box.current, there = over?.querySelector<HTMLElement>(`:is([data-region="closer-cards"], [data-region="closer-thing"]) :is(${PICTURE})`) ?? null;
    const from = document.querySelector<HTMLElement>(`[data-control="${CSS.escape(name)}"]`)?.querySelector<HTMLElement>(PICTURE) ?? null;
    if (over === null || there === null || from === null || pace === 0) return;
    const ms = (leaves === null ? PACE.way : PACE.letGo) * pace;
    const moves = [from.animate(HIDDEN, { duration: 1, fill: "forwards" }), there.animate(HIDDEN, { duration: ms, fill: leaves === null ? "none" : "forwards" })];
    if (leaves === "taken") return () => moves.forEach((x) => x.cancel());
    const a = designRect(from), b = designRect(there), home = designRect(over), copy = copyOf(there);
    Object.assign(copy.style, { position: "absolute", margin: "0", left: `${b.x - home.x}px`, top: `${b.y - home.y}px`, width: `${b.w}px`, height: `${b.h}px`, transformOrigin: "50% 50%", pointerEvents: "none" });
    over.append(copy);
    const lies = { transform: `translate(${a.x + a.w / 2 - b.x - b.w / 2}px, ${a.y + a.h / 2 - b.y - b.h / 2}px) scale(${Math.min(a.w / b.w, a.h / b.h)})` }, up = { transform: "none" };
    const goes = copy.animate(leaves === null ? [lies, up] : [up, lies], { duration: ms, easing: CURVE.ride, fill: "both" });
    if (leaves === null) goes.onfinish = () => copy.remove();
    return () => {
      for (const x of [...moves, goes]) x.cancel();
      copy.remove();
    };
  }, [box, name, leaves, pace]);
}

type Span = { readonly from: number; readonly to: number };
/** How far what has come up is moved to lie over all of what was tapped, no farther than its room lets it. */
export function overIt(up: Span, tapped: Span, room: Span): number {
  const by = tapped.from < up.from ? tapped.from - up.from : tapped.to > up.to ? tapped.to - up.to : 0;
  return Math.max(room.from - up.from, Math.min(room.to - up.to, by));
}

/**
 * What a second press takes lies under the pointer or the thumb that has just pressed it, clear of the buttons at the page's
 * right end. Regression (played by thumb at 844 by 390, 2026-12-24): it came up in the page's middle, and the second tap on
 * the same card, beside it now, put it back with nothing fixed.
 */
function useUnderThumb(box: { readonly current: HTMLElement | null }, name: string, on: boolean, /** What the tail takes of the page's right end. */ kept: number, /** Where its room begins. */ head: number): void {
  useLayoutEffect(() => {
    const over = box.current, row = over?.querySelector<HTMLElement>('[data-region="closer-row"]'), from = document.querySelector<HTMLElement>(`[data-control="${CSS.escape(name)}"]`);
    if (!on || over === null || row == null || from === null) return;
    const all = [...row.children].map(designRect), home = designRect(over), tapped = designRect(from), pad = PHONE.edge;
    const x = overIt({ from: Math.min(...all.map((r) => r.x)), to: Math.max(...all.map((r) => r.x + r.w)) }, { from: tapped.x, to: tapped.x + tapped.w }, { from: home.x + pad, to: home.x + home.w - kept - 2 * pad });
    const y = overIt({ from: Math.min(...all.map((r) => r.y)), to: Math.max(...all.map((r) => r.y + r.h)) }, { from: tapped.y, to: tapped.y + tapped.h }, { from: home.y + head, to: home.y + home.h - pad });
    row.style.translate = `${x}px ${y}px`;
  }, [box, head, kept, name, on]);
}

/** Where on the page what was tapped ends, across; 0 where nothing of that name is on it. */
function endsAt(name: string): number {
  const it = typeof document === "undefined" ? null : document.querySelector(`[data-control="${CSS.escape(name)}"]`);
  return it === null ? 0 : (({ x, w }) => x + w)(designRect(it));
}

/** How it goes: put down, or taken. */
type Leaves = "back" | "taken";

/** The places where things lie to be taken or bought (`WithCloser`'s zone). */
const OFFERS: ReadonlySet<string> = new Set([ZONE.reward, ZONE.shop, "offer"]);

/** What has come up: a press on it is one on the button that takes it. `offered`: a finger's tap on an underlined word of it is the word's (the shell's ui/asked.ts). */
function Again(props: { readonly box: { readonly current: HTMLElement | null }; readonly offered?: boolean; readonly style: CSSProperties; readonly children: ReactNode }) {
  return (
    <div data-control={CLOSER.again} {...{ [TAP_WHOLE]: "" }} {...(props.offered === true ? { "data-offer": "" } : {})} onClick={() => props.box.current?.querySelector<HTMLElement>(`[data-control="${CLOSER.take}"]`)?.click()} style={{ cursor: "pointer", ...props.style }}>
      {props.children}
    </div>
  );
}

export function Closer(props: { readonly up: CloseUp; /** Its control on its page (`CLOSER.at`). */ readonly name: string; readonly room: { readonly w: number; readonly h: number }; readonly zone: string; readonly leaves: Leaves | null; readonly onLeave: (how: Leaves) => void }) {
  const phone = useForm() === "phone";
  const at = phone ? HAND : DESK;
  const { up, onLeave, leaves } = props;
  const [taken, setTaken] = useState(false);
  const page = useDesignBox(), foot = page === null ? 0 : kerbH(page), k = page === null ? 1 : unitOf(page);
  // On a phone it stands beside the tail, clear of UNDO at the corner too.
  const pad = phone ? PHONE.edge : 32, beyond = phone && page !== null ? tailW(page) : 0;
  const box = useRef<HTMLDivElement>(null);
  const again = up.key !== null;
  // On a phone the five signs of the page's corner lie over its right end: what comes up there, over what was tapped, begins
  // under them. Regression (played by thumb, 2026-12-28): a gift's frame ran through the deck's sign and the map's.
  const [under] = useState(() => (phone && again && page !== null && endsAt(props.name) > cornerSizes(page.size.w, true).x ? underCorner(page.size.w, true) : 0)), head = Math.max(pad, under);
  useUnderThumb(box, props.name, again, page === null ? 0 : tailW(page), head);
  useComesUp(box, props.name, leaves, paceOf(useSnap().shell.settings));
  // What stays up once it is taken does so until the page turns.
  const back = useCallback(() => (taken || leaves !== null ? undefined : onLeave("back")), [leaves, onLeave, taken]);
  useEscape(leaves === null, back);
  // Brought up by the keys, the next press is on the button that takes it.
  useEffect(() => {
    if (document.activeElement?.matches(":focus-visible") === true || document.activeElement === document.body) box.current?.querySelector<HTMLElement>(`[data-control="${CLOSER.take}"]`)?.focus({ preventScroll: true });
  }, []);
  const take = useCallback(() => (up.stays === undefined && up.rest === undefined ? onLeave("taken") : setTaken(true)), [onLeave, up.rest, up.stays]);
  const tip = useTip({ title: "Back", line: "Nothing is spent." });
  const h = props.room.h - foot - head - pad - (up.says === undefined ? 0 : (at.says + at.gap) * k), room = { w: props.room.w - 2 * pad - beyond, h: Math.min(at.card, h) };
  const over: CSSProperties = { position: "absolute", left: 0, right: 0, top: 0, bottom: foot, zIndex: 3, color: "var(--on-back)", ...LETTER, pointerEvents: leaves === null ? "auto" : "none" };
  // What stands round its picture comes and goes with the dark over the page.
  const fades: CSSProperties = { animation: "closer-comes var(--way) linear", ...(leaves === null ? {} : { opacity: 0, transition: "opacity var(--let-go) linear" }) };
  const beside = (e: { readonly target: EventTarget; readonly currentTarget: EventTarget }): void => {
    if (e.target === e.currentTarget) back();
  };
  const shown = !("cards" in up.show) ? <Thing {...up.show} w={at.thing} phone={phone} {...(up.look === undefined ? {} : { look: up.look })} /> : up.stays === "turns" ? <FixCards cards={up.show.cards} room={room} zone={props.zone} arrow={phone ? 18 : 34} taken={taken} /> : <Cards cards={up.show.cards} over={up.show.over} room={room} zone={props.zone} arrow={phone ? 18 : 34} />;
  // What takes it lies over the page's own way on, where every way on is (way-on.tsx), and the way back on a strip of paper over that.
  const ways = !taken && leaves === null && (
    <>
      <Tail foot={foot}>
        {/* All it does is said beside it: the engine's name for it is the whole of a god's price over again. */}
        <ActionButton actionKey={up.key} control={CLOSER.take} moveOn="take" tip={null} onPressed={take} {...(up.rest?.attrs === undefined ? {} : { attrs: up.rest.attrs })}>
          <OnTail word={up.take.word} under={up.take.costs} cannot={up.key === null} />
        </ActionButton>
      </Tail>
      <OverTail foot={foot}>
        <UiButton control={WAY_BACK} tip={tip} onClick={back}>
          <OnPaper>Back</OnPaper>
        </UiButton>
      </OverTail>
    </>
  );
  if (up.rest !== undefined)
    return (
      <div ref={box} data-region="closer" role="dialog" aria-label="A closer look" onClick={beside} style={over}>
        <RestCloser rest={up.rest} box={box} room={{ w: props.room.w, h: props.room.h - foot }} phone={phone} taken={taken} leaving={leaves !== null} />
        {ways}
      </div>
    );
  return (
    <div ref={box} data-region="closer" role="dialog" aria-label="A closer look" onClick={beside} style={over}>
      <style>{`@keyframes closer-comes { from { opacity: 0; } }`}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "color-mix(in srgb, var(--back) 80%, transparent)", backdropFilter: "blur(14px)", ...fades }} />
      <div data-region="closer-row" onClick={beside} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: u(at.gap), padding: pad, paddingTop: head, paddingRight: pad + beyond, boxSizing: "border-box", ...unit(k), ...fades }}>
        {!again ? shown : (
          <Again box={box} offered={OFFERS.has(props.zone)} style={{ display: "flex", minWidth: 0, maxHeight: "100%" }}>{shown}</Again>
        )}
        {up.says !== undefined && (
          <p data-words="rules" style={{ flex: "none", margin: 0, transition: "opacity var(--grab) linear", ...(taken ? { opacity: 0 } : {}) }}>
            <Strip h={at.says} f={at.says * 0.56} pad={`0 ${u(at.says * 0.5)}`} torn>
              <span style={{ textTransform: "none" }}><RulesText text={up.says} size={at.says * 0.56 * k} tips /></span>
            </Strip>
          </p>
        )}
      </div>
      {ways}
    </div>
  );
}

/** How large each of `n` cards stands side by side in a room, with an arrow `arrow` px high between two. */
export function largeIn(room: { readonly w: number; readonly h: number }, n: number, arrow: number): { readonly w: number; readonly h: number } {
  const h = Math.floor(Math.min(room.h, ((room.w - (n - 1) * arrow * 2) / n) * ASPECT));
  return { w: Math.floor(h / ASPECT), h };
}

/** Cards side by side, as large as the room holds them, an arrow between a card and what it becomes. */
export function Cards(props: { readonly cards: readonly CardFace[]; readonly over?: ReactNode; readonly room: { readonly w: number; readonly h: number }; readonly zone: string; readonly arrow: number }) {
  const n = props.cards.length, { w, h } = largeIn(props.room, n, props.arrow);
  return (
    <div data-region="closer-cards" style={{ display: "flex", alignItems: "center", flex: "none" }}>
      {props.cards.map((c, i) => (
        <span key={i} style={{ position: "relative", display: "flex", alignItems: "center", ...(i < n - 1 ? { opacity: 0.72 } : {}) }}>
          {i > 0 && (
            <svg aria-hidden="true" width={props.arrow * 2} height={props.arrow * 2} viewBox="0 0 24 24" style={{ flex: "none" }}>
              <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="var(--hot)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          <PageCard face={c} size={{ w, h }} zone={`${props.zone}-closer`} />
          {i === n - 1 && props.over !== undefined && <OverEdge h={h} cost={c.cost}>{props.over}</OverEdge>}
        </span>
      ))}
    </div>
  );
}

/** The fix, from the press on: what is not the card goes at once, the card comes to the middle, turns over into the better one and a light runs over it. */
const FIX_MOTION = `
@keyframes closer-fix-goes { to { opacity: 0; } }
@keyframes closer-fix-mid { from { transform: none; } }
@keyframes closer-fix-turn { from { transform: rotateY(0deg); animation-timing-function: cubic-bezier(.45,0,.6,1); } 78% { transform: rotateY(191deg); } to { transform: rotateY(180deg); } }
@keyframes closer-fix-light { from { transform: translateX(-160%) skewX(-14deg); } to { transform: translateX(520%) skewX(-14deg); } }`;

/** A card and what a fix makes of it; once it is taken (`taken`) the one becomes the other. The page stands for all of it (ways.ts `cardUpgraded`). */
function FixCards(props: { readonly cards: readonly CardFace[]; readonly room: { readonly w: number; readonly h: number }; readonly zone: string; readonly arrow: number; readonly taken: boolean }) {
  const pace = paceOf(useSnap().shell.settings);
  const zone = `${props.zone}-closer`, gap = props.arrow * 2;
  const h = Math.floor(Math.min(props.room.h, ((props.room.w - gap) / 2) * ASPECT)), w = Math.floor(h / ASPECT);
  const [old, better] = props.cards;
  if (old === undefined || better === undefined) return <Cards cards={props.cards} room={props.room} zone={props.zone} arrow={props.arrow} />;
  const goes: CSSProperties = props.taken ? { animation: "closer-fix-goes var(--grab) linear forwards" } : {};
  const face: CSSProperties = { position: "absolute", inset: 0, backfaceVisibility: "hidden" };
  return (
    <div data-region="closer-cards" data-taken={props.taken} style={{ position: "relative", display: "flex", alignItems: "center", flex: "none", height: h }}>
      <style>{FIX_MOTION}</style>
      <div style={{ position: "relative", zIndex: 1, width: w, height: h, flex: "none", perspective: 1600, ...(props.taken ? { transform: `translate(${(w + gap) / 2}px, -14px)`, animation: "closer-fix-mid var(--short) var(--ride-ease)" } : {}) }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", ...(props.taken ? { animation: "closer-fix-turn var(--flip) var(--short) both" } : {}) }}>
          <div style={face}>
            <PageCard face={old} size={{ w, h }} zone={zone} />
          </div>
          {props.taken && (
            <div aria-hidden="true" style={{ ...face, transform: "rotateY(180deg)", overflow: "hidden", borderRadius: 12 }}>
              <PageCard face={better} size={{ w, h }} zone={`${zone}-turned`} />
              {pace > 0 && <span style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "24%", background: "linear-gradient(90deg, transparent, color-mix(in srgb, var(--game-bone) 60%, transparent), transparent)", transform: "translateX(-160%)", animation: "closer-fix-light var(--spin) ease-in-out calc(var(--short) + var(--flip)) both" }} />}
            </div>
          )}
        </div>
      </div>
      <svg aria-hidden="true" width={gap} height={gap} viewBox="0 0 24 24" style={{ flex: "none", ...goes }}>
        <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="var(--hot)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ width: w, height: h, flex: "none", ...goes }}>
        <PageCard face={better} size={{ w, h }} zone={zone} />
      </div>
    </div>
  );
}

/** The share of its picture's height at which the hammock's rings are: what it hangs, grows and sags from. */
const RINGS = 0.065;
/** How long the light goes down and her health fills, of the time the page stands (ways.ts, a heal at a Rest). */
const FILLS = 500;
/** The hammock comes forward on the pipe it hangs from; it takes her weight, gives once and sways out. */
const REST_MOTION = `
@keyframes closer-hangs { from { transform: none; } }
@keyframes closer-comes { from { opacity: 0; } }
@keyframes closer-beside { from { opacity: 0; transform: translateX(28px); } }
@keyframes closer-sinks {
  from { transform: none; animation-timing-function: var(--fall-ease); }
  44% { transform: scale(.955, 1.065); animation-timing-function: ease-out; }
  52% { transform: scale(.965, 1.052); animation-timing-function: ease-in-out; }
  60% { transform: scale(.96, 1.06); animation-timing-function: ease-in-out; }
  78% { transform: scale(.96, 1.06) rotate(1.2deg); animation-timing-function: ease-in-out; }
  to { transform: scale(.96, 1.06) rotate(-.4deg); }
}`;

/** The hammock itself, brought forward along its pipe with the lamp behind it, and beside it what it gives. Taken, it sinks under her, the light goes down and her health fills where the number stood. */
function RestCloser(props: { readonly rest: RestUp; readonly box: { readonly current: HTMLElement | null }; readonly room: { readonly w: number; readonly h: number }; readonly phone: boolean; readonly taken: boolean; readonly leaving: boolean }) {
  const { rest, phone, taken, leaving, room } = props;
  const pace = paceOf(useSnap().shell.settings), hp = useFills(rest.hp, rest.to, taken, FILLS * pace);
  const side = phone ? 190 : 280, gap = phone ? 18 : 56;
  const { hang } = rest, big = Math.min(760, room.h / 0.78, room.w / 2);
  // As far to the left as it was pressed.
  const middle = Math.min(room.w * (phone ? 0.33 : 0.39), hang.x + (big - hang.px) / 2), line = hang.top + hang.px * RINGS, grow = big / hang.px;
  const goes = (ms: string): CSSProperties => (leaving ? { opacity: 0, transition: `opacity ${ms} linear` } : {});
  return (
    <div data-region="closer-rest" data-taken={taken} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <style>{REST_MOTION}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "var(--back)", opacity: taken ? 0.86 : phone ? 0.78 : 0.6, transition: `opacity ${FILLS * pace}ms ease-out`, animation: "closer-comes var(--way) linear", ...goes("var(--let-go)") }} />
      {/* What else is offered here goes back into the dark under it, and the number and the way back are read there. */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(${phone ? "90deg, transparent 54%, var(--back) 63%" : "transparent 58%, var(--back) 80%"})`, opacity: 0.9, animation: "closer-comes var(--way) linear", ...goes("var(--let-go)") }} />
      <div aria-hidden="true" style={{ position: "absolute", left: middle - big * 0.85, top: line - big * 0.12, width: big * 1.7, height: big * 1.15, background: "radial-gradient(closest-side, color-mix(in srgb, var(--game-spin) 34%, transparent), transparent)", opacity: taken ? 0.5 : 1, transform: taken ? "scale(.6)" : "none", transition: `opacity ${FILLS * pace}ms ease-out, transform ${FILLS * pace}ms ease-out`, animation: "closer-comes var(--way) linear", ...goes("var(--let-go)") }} />
      <div aria-hidden="true" style={{ position: "absolute", left: hang.x - hang.px / 2, top: hang.top, width: hang.px, height: hang.px, transformOrigin: `50% ${100 * RINGS}%`, transform: leaving ? "none" : `translateX(${middle - hang.x}px) scale(${grow})`, transition: "transform var(--let-go) var(--ride-ease)", animation: "closer-hangs var(--way) var(--ride-ease)" }}>
        <Again box={props.box} style={{ width: "100%", height: "100%", pointerEvents: taken || leaving ? "none" : "auto", transformOrigin: `50% ${100 * RINGS}%`, ...(taken && pace > 0 ? { animation: `closer-sinks ${rest.stands * pace}ms both` } : {}) }}>
          <Art artKey={rest.art} w={hang.px} h={hang.px} fit="contain" style={{ objectPosition: "50% 0%" }} />
        </Again>
      </div>
      <div style={{ position: "absolute", left: middle + big / 2 + gap, width: side, top: line + big * 0.36, transform: "translateY(-50%)", pointerEvents: taken || leaving ? "none" : "auto", ...goes("var(--grab)") }}>
        <div className="col" style={{ alignItems: "stretch", gap: phone ? 10 : 18, animation: "closer-beside var(--way) var(--ride-ease)" }}>
          <span className="display" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 8 : 14, fontSize: phone ? 56 : 96, lineHeight: 1, color: "var(--game-bone)" }}>
            <Glyph name="health" size={phone ? 34 : 60} />
            <span data-counts="own">{taken ? hp : `+${rest.to - rest.hp}`}</span>
          </span>
          <div data-region="rest-fills" role="img" aria-label={`Health ${hp} of ${rest.max}`} aria-hidden={!taken} style={{ position: "relative", height: phone ? 14 : 18, borderRadius: 9, overflow: "hidden", background: "var(--hp-trough)", border: "var(--stroke-hair) solid var(--game-bone)", opacity: taken ? 1 : 0, transition: "opacity var(--grab) linear" }}>
            <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(100 * hp) / Math.max(1, rest.max)}%`, background: "var(--hot)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A number that fills from `from` to `to` in `ms` once it is `on`. */
function useFills(from: number, to: number, on: boolean, ms: number): number {
  const [n, setN] = useState(from);
  useEffect(() => {
    if (!on || ms <= 0 || from === to) {
      setN(on ? to : from);
      return;
    }
    const began = performance.now();
    let frame = requestAnimationFrame(function draw(now) {
      const f = Math.min(1, Math.max(0, (now - began) / ms));
      setN(Math.round(from + (to - from) * (1 - (1 - f) ** 2)));
      if (f < 1) frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [from, to, on, ms]);
  return n;
}

/** How a part looked at closer is written, in px of the page as drawn (unit.ts). */
const SLIP = { desk: { w: 372, name: 38, words: 22, gap: 26 }, phone: { w: 262, name: 25, words: 15.5, gap: 12 } } as const;

/** How much larger a gift of the gods' lies on a desk than its words are written. */
const GODS_LARGE = 1.3;

/** A thing with a picture: a board part, with its slip of paper beside it as at the cart; or a gift of the dark gods', all of it on their own ground (`look`). */
function Thing(props: { readonly picture: ReactNode; readonly name: string; readonly by?: ReactNode; readonly text: string; readonly under?: ReactNode; readonly w: number; readonly phone: boolean; readonly look?: CSSProperties }) {
  const { phone } = props, box = useDesignBox(), k = box === null ? 1 : unitOf(box), z = SLIP[phone ? "phone" : "desk"];
  if (props.look === undefined)
    return (
      <div data-region="closer-thing" style={{ flex: "0 1 auto", minWidth: 0, display: "flex", alignItems: "center", gap: u(z.gap), ...unit(k) }}>
        {props.picture}
        <Slip name={props.name} w={z.w} f={z.name} words={z.words}>
          <span data-words="rules">
            <RulesText text={props.text} size={z.words * k} tips />
          </span>
          {props.under}
        </Slip>
      </div>
    );
  return (
    <div data-region="closer-thing" style={{ flex: "0 1 auto", width: props.w, zoom: phone ? 1 : GODS_LARGE * k, minWidth: 0, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: phone ? 6 : 16, padding: phone ? 12 : 28, ...props.look }}>
      <div style={{ display: "flex", alignItems: "center", gap: phone ? 14 : 24 }}>
        {props.picture}
        <div style={{ display: "flex", flexDirection: "column", gap: phone ? 4 : 8, minWidth: 0 }}>
          <h2 style={{ fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1 }}>{props.name}</h2>
          {props.by}
          <span data-words="rules" style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.35 }}>
            <RulesText text={props.text} size={phone ? 15 : 18} tips />
          </span>
        </div>
      </div>
      {props.under}
    </div>
  );
}

/** A part's picture for a closer look. */
export function PartPicture(props: { readonly art: string }) {
  const px = useForm() === "phone" ? 132 : 280;
  return (
    <span aria-hidden="true" style={{ width: px, height: px, flex: "none" }}>
      <Art artKey={props.art} w={px} h={px} fit="contain" style={ROUND} />
    </span>
  );
}

/**
 * A page whose things are looked at closer: `page` draws it with what brings one up, by its name (`CLOSER.at`), and
 * `find` says what that name shows now. While one is up the page under it is out of reach.
 */
export function WithCloser(props: { readonly room: Pick<Rect, "w" | "h">; readonly zone: string; readonly find: (key: string) => CloseUp | null; readonly page: (look: (key: string) => void, /** What is up now, by its name. */ up: string | null) => ReactNode }) {
  usePaceVars();
  const { shown, shell } = useSnap();
  const goes = PACE.letGo * paceOf(shell.settings);
  // It is up on the page it was brought up on: the next page has it down. Leaving, it is only a picture over a live page.
  const [at, setAt] = useState<{ readonly key: string; readonly shown: typeof shown; readonly leaves: Leaves | null } | null>(null);
  const look = (key: string): void => setAt({ key, shown, leaves: null });
  const leave = useCallback((leaves: Leaves) => setAt((was) => (was === null || goes === 0 ? null : { ...was, leaves })), [goes]);
  const leaving = at !== null && at.leaves !== null;
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setAt(null), goes);
    return () => clearTimeout(t);
  }, [goes, leaving]);
  const past = useGoneOn(at === null ? null : at.shown, useCallback(() => setAt(null), []));
  const up = at === null || past ? null : props.find(at.key), lies = up !== null && !leaving;
  useLiesOver(lies);
  return (
    <>
      <div inert={lies} style={{ display: "contents" }}>
        {props.page(look, up === null ? null : at!.key)}
      </div>
      {up !== null && <Closer key={at!.key} up={up} name={CLOSER.at(at!.key)} room={props.room} zone={props.zone} leaves={at!.leaves} onLeave={leave} />}
    </>
  );
}
