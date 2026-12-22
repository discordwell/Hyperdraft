// A thing looked at closer before she pays for it: a card or a part at the cart, a card about to be fixed, a gift of the
// dark gods. A press on it only brings it up large over its page, whole, with what it takes; the button beside it is what
// pays, and Back (Escape, or a press beside it) puts it down with nothing spent. What costs nothing (a card or a part
// after a fight) is taken by one press, as ever. One way for the desk and the phone, whose small faces hold less.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CardFace, Rect } from "../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BAR_H } from "./bar.tsx";

/**
 * The names of its controls (`data-control`): the thing on its page (by the key of the act that takes it), and the button
 * that takes it. A card to take out is picked by one name, here and in the shop's deck (the shell's TakeOut), since the
 * act is one and its gesture cannot know the page.
 */
export const CLOSER = {
  at: (key: string): string => (key.startsWith("removeCard:") ? TAKE_OUT.pick(Number(key.slice("removeCard:".length))) : `closer:${key}`),
  take: "closer-take",
} as const;

/** A thing on its page, the whole of it the control that brings it up (`at`, its name). */
export function LookAt(props: { readonly at: string; readonly label: string; readonly tip: TipWords; /** Its wiki page, on a held explanation. */ readonly page?: string; readonly onLook: (key: string) => void; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip(props.tip, props.page === undefined ? {} : { page: props.page });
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
  readonly show: { readonly cards: readonly CardFace[] } | { readonly picture: ReactNode; readonly name: string; readonly by?: ReactNode; readonly text: string; readonly under?: ReactNode };
  /** A line over the buttons, where the thing's own face does not say it all. */
  readonly says?: string;
  /** The button's words, its price among them. */
  readonly take: ReactNode;
  /** Who made it: the dark gods' things stand in their ink. */
  readonly look?: CSSProperties;
};

/** The letter of a card and a part on their page, where each stands in its own button: here they stand in none. */
export const LETTER: CSSProperties = { fontFamily: "var(--font-display)", letterSpacing: "var(--track-display)" };

/** A card as a page draws it: brought up, it is this same card, larger, its words with it. */
const PAGE_CARD = { w: 152, h: 212 } as const;
const ASPECT = PAGE_CARD.h / PAGE_CARD.w;
const DESK = { card: 440, side: 280, gap: 40, thing: 560 } as const;
const HAND = { card: 320, side: 168, gap: 14, thing: 470 } as const;

export function Closer(props: { readonly up: CloseUp; readonly room: { readonly w: number; readonly h: number }; readonly zone: string; readonly onBack: () => void }) {
  const phone = useForm() === "phone";
  const at = phone ? HAND : DESK;
  const { up, onBack } = props;
  const top = phone ? PHONE.bar : BAR_H;
  const pad = phone ? PHONE.edge : 32;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const shut = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onBack();
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, [onBack]);
  // Brought up by the keys, the next press is on the button that takes it.
  useEffect(() => {
    if (document.activeElement?.matches(":focus-visible") === true || document.activeElement === document.body) box.current?.querySelector<HTMLElement>(`[data-control="${CLOSER.take}"]`)?.focus({ preventScroll: true });
  }, []);
  const back = useTip({ title: "Back", line: "Nothing is spent." });
  const h = props.room.h - top - 2 * pad;
  return (
    <div
      ref={box}
      data-region="closer"
      role="dialog"
      aria-label="A closer look"
      onClick={(e) => {
        if (e.target === e.currentTarget) onBack();
      }}
      style={{ position: "absolute", left: 0, right: 0, bottom: 0, top, zIndex: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: at.gap, padding: pad, boxSizing: "border-box", background: "color-mix(in srgb, var(--back) 80%, transparent)", backdropFilter: "blur(14px)", color: "var(--on-back)", ...LETTER }}
    >
      {"cards" in up.show ? <Cards cards={up.show.cards} room={{ w: props.room.w - 2 * pad - at.side - at.gap, h: Math.min(at.card, h) }} zone={props.zone} arrow={phone ? 18 : 34} /> : <Thing {...up.show} w={at.thing} phone={phone} {...(up.look === undefined ? {} : { look: up.look })} />}
      <div className="col" style={{ flex: `0 0 ${at.side}px`, alignItems: "stretch", justifyContent: "center", gap: phone ? 10 : 16 }}>
        {up.says !== undefined && (
          <p data-words="rules" style={{ margin: 0, fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1.35 }}>
            <RulesText text={up.says} size={phone ? 13 : 16} tips />
          </p>
        )}
        <ActionButton actionKey={up.key} control={CLOSER.take} moveOn="take" onPressed={onBack} style={{ minHeight: phone ? 52 : 64, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, textTransform: "none", whiteSpace: "nowrap", ...(up.key === null ? {} : { background: "var(--hot)", color: "var(--on-hot)", border: "var(--stroke-base) solid var(--ink)" }) }}>
          {up.take}
        </ActionButton>
        <UiButton control={WAY_BACK} tip={back} onClick={onBack} style={{ textTransform: "none", minHeight: PHONE.tap }}>
          Back
        </UiButton>
      </div>
    </div>
  );
}

/** Cards side by side, as large as the room holds them, an arrow between a card and what it becomes. */
function Cards(props: { readonly cards: readonly CardFace[]; readonly room: { readonly w: number; readonly h: number }; readonly zone: string; readonly arrow: number }) {
  const n = props.cards.length;
  const gaps = (n - 1) * props.arrow * 2;
  const h = Math.floor(Math.min(props.room.h, ((props.room.w - gaps) / n) * ASPECT));
  const w = Math.floor(h / ASPECT);
  return (
    <div data-region="closer-cards" style={{ display: "flex", alignItems: "center", flex: "none" }}>
      {props.cards.map((c, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", ...(i < n - 1 ? { opacity: 0.72 } : {}) }}>
          {i > 0 && (
            <svg aria-hidden="true" width={props.arrow * 2} height={props.arrow * 2} viewBox="0 0 24 24" style={{ flex: "none" }}>
              <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="var(--hot)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          <span style={{ display: "block", width: w, height: h, flex: "none" }}>
            <span style={{ display: "block", width: PAGE_CARD.w, height: PAGE_CARD.h, transformOrigin: "0 0", transform: `scale(${w / PAGE_CARD.w})` }}>
              <Card face={c} w={PAGE_CARD.w} h={PAGE_CARD.h} zone={`${props.zone}-closer`} tips kindWord={false} />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}

/** A thing with a picture: a board part, a gift. */
function Thing(props: { readonly picture: ReactNode; readonly name: string; readonly by?: ReactNode; readonly text: string; readonly under?: ReactNode; readonly w: number; readonly phone: boolean; readonly look?: CSSProperties }) {
  const { phone } = props;
  return (
    <div data-region="closer-thing" style={{ flex: `0 1 ${props.w}px`, minWidth: 0, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: phone ? 8 : 16, padding: phone ? 14 : 28, borderRadius: "var(--radius)", background: "var(--btn)", color: "var(--on-btn)", border: "var(--stroke) solid var(--btn-frame)", ...props.look }}>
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
  const px = useForm() === "phone" ? 110 : 190;
  return (
    <span aria-hidden="true" style={{ width: px, height: px, flex: "none", borderRadius: "var(--radius)", overflow: "hidden" }}>
      <Art artKey={props.art} w={px} h={px} fit="contain" />
    </span>
  );
}

/**
 * A page whose things are looked at closer: `page` draws it with what brings one up, by its name (`CLOSER.at`), and
 * `find` says what that name shows now. While one is up the page under it is out of reach.
 */
export function WithCloser(props: { readonly room: Pick<Rect, "w" | "h">; readonly zone: string; readonly find: (key: string) => CloseUp | null; readonly page: (look: (key: string) => void) => ReactNode }) {
  const [key, setKey] = useState<string | null>(null);
  const back = useCallback(() => setKey(null), []);
  const up = key === null ? null : props.find(key);
  return (
    <>
      <div inert={up !== null} style={{ display: "contents" }}>
        {props.page(setKey)}
      </div>
      {up !== null && <Closer up={up} room={props.room} zone={props.zone} onBack={back} />}
    </>
  );
}
