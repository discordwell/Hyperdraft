// The upgrade peek (the owner, 2026-12-06, BRIEF 5.9: "when I right-click on a card, I should be able to see the
// upgraded version or what it would look like upgraded"): any card face, anywhere, shows its upgraded face with what
// the upgrade changes marked on it (the old words and cost struck beside the new), or that it is upgraded already, or
// that Junk has none; with the words its text defines and the card's wiki page. It opens on a right-click (held, it
// closes on release), a 400 ms long-press with a finger or a pen, or U held on a hovered or focused card; Esc or a
// click anywhere off it closes it, and that click does nothing else. One is open at a time; `PeekLayer` draws it.

import type { MouseEvent, PointerEvent } from "react";
import { Fragment, useEffect, useRef, useSyncExternalStore } from "react";
import type { CardFaceView } from "@yard/core";
import { useSnap } from "../app/context.tsx";
import { INPUT_ATTR } from "../app/input.ts";
import { looked, peekLook } from "../app/looks.ts";
import { skin } from "../theme/skin.ts";
import { PHONE, useForm } from "../layout/phone.ts";
import { Card } from "./card/Card.tsx";
import { swallowReleaseClick } from "./click.ts";
import { keywordList, wikiSlug } from "./card/keywords.ts";
import { Sym } from "./Sym.tsx";
import { TIP_PRESS_MS, tips } from "./Tip.tsx";

/** How a peek was opened: a right-click (held: closes on release), a long-press, or U held. */
type How = "mouse" | "touch" | "key";
type Open = { readonly face: CardFaceView; readonly how: How; readonly since: number };

/** A right press held this long before its release closes the peek on release; a shorter one leaves it open. */
export const PEEK_HOLD_MS = 300;

/** The one open peek, as a tiny store React reads; and the card under the pointer, for U. */
class Peeks {
  private open: Open | null = null;
  private readonly listeners = new Set<() => void>();
  /** The face under the mouse, for U held with no card focused. */
  hovered: CardFaceView | null = null;
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): Open | null => this.open;
  show(face: CardFaceView, how: How): void {
    // A tooltip opened by the same press (a ware's, by long-press) gives way to the card, and opens no later in it.
    tips.clear();
    looked(peekLook(face));
    if (how === "touch") tips.takePress();
    this.open = { face, how, since: performance.now() };
    this.emit();
  }
  hide(): void {
    if (this.open === null) return;
    this.open = null;
    this.emit();
  }
  private emit(): void {
    for (const l of this.listeners) l();
  }
}

export const peeks = new Peeks();

/** Each face's element, for U held over or on it. */
const faces = new WeakMap<Element, { face: CardFaceView }>();

/**
 * The card U reads: the card under the mouse, else the focused element's own card (it, around it, or inside it), else
 * the hand's selected card. Focus counts first while the keyboard was the last input; after a press, the mouse's card
 * does: after a hand card was clicked, U over another one showed the clicked one (peek look, defect 6).
 */
function keyTarget(): CardFaceView | null {
  const el = typeof document === "undefined" ? null : document.activeElement;
  const at = el === null || el === document.body ? null : (el.closest("[data-peek]") ?? el.querySelector("[data-peek]"));
  const focused = at === null ? undefined : faces.get(at)?.face;
  // The page's last input before this key (shared/app/input.ts; U's own keydown reaches the window first, so it is not
  // counted yet): `:focus-visible` cannot say, since the key pressed makes any focus visible.
  if (focused !== undefined && document.documentElement.getAttribute(INPUT_ATTR) === "keys") return focused;
  if (peeks.hovered !== null) return peeks.hovered;
  if (focused !== undefined) return focused;
  const selected = typeof document === "undefined" ? null : document.querySelector("[data-selected=true] [data-peek]");
  return selected === null ? null : (faces.get(selected)?.face ?? null);
}

/** The pointer handlers that open a peek: a right-click (the browser's menu never opens), a long-press, and the mouse's card for U. */
export type PeekPress = {
  readonly onContextMenu: (e: MouseEvent<HTMLElement>) => void;
  readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: () => void;
  readonly onPointerCancel: () => void;
  readonly onPointerLeave: () => void;
  readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void;
};

/** What a card face's element spreads to open its peek. */
export type PeekProps = Partial<PeekPress> & {
  readonly ref: (el: HTMLElement | null) => void;
  readonly "data-peek"?: string;
};

/**
 * The press that opens a peek on the card `faceAt` names under a point (null: no card there): a right-click, or a
 * press held still for TIP_PRESS_MS by a finger or a pen, whose release then clicks nothing (peek look, defect 3: a
 * long-press in the hand also selected the card). A mouse's left press never peeks, and a right one peeks only by its
 * menu, so a held right press is the mouse's peek and closes on release (defect 2).
 */
export function usePeekPress(faceAt: (x: number, y: number) => CardFaceView | null): PeekPress {
  const at = useRef(faceAt);
  at.current = faceAt;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const from = useRef<{ x: number; y: number } | null>(null);
  const pressed = useRef(false);
  const hovering = useRef<CardFaceView | null>(null);
  const stop = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  return {
    onContextMenu: (e) => {
      e.preventDefault();
      e.stopPropagation();
      const face = at.current(e.clientX, e.clientY);
      // A long-press that already opened the peek: the menu a finger's hold also fires adds nothing.
      if (face !== null && !pressed.current) peeks.show(face, "mouse");
    },
    onPointerDown: (e) => {
      stop();
      pressed.current = false;
      if (e.pointerType === "mouse" || e.button !== 0) return;
      const x = e.clientX;
      const y = e.clientY;
      from.current = { x, y };
      timer.current = setTimeout(() => {
        timer.current = null;
        const face = at.current(x, y);
        if (face === null) return;
        pressed.current = true;
        peeks.show(face, "touch");
      }, TIP_PRESS_MS);
    },
    onPointerMove: (e) => {
      const f = from.current;
      if (timer.current !== null && f !== null && Math.hypot(e.clientX - f.x, e.clientY - f.y) > 8) stop();
      if (e.pointerType !== "mouse") return;
      // The mouse's card, for U held with nothing focused from the keyboard.
      const face = at.current(e.clientX, e.clientY);
      if (face !== null) peeks.hovered = face;
      else if (peeks.hovered === hovering.current) peeks.hovered = null;
      hovering.current = face;
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerLeave: () => {
      if (hovering.current !== null && peeks.hovered === hovering.current) peeks.hovered = null;
      hovering.current = null;
    },
    onClickCapture: (e) => {
      if (!pressed.current) return;
      pressed.current = false;
      e.stopPropagation();
      e.preventDefault();
    },
  };
}

/**
 * A card face's peek handlers. `pointer` false registers the face for U only, for a face drawn inside something that
 * peeks it already (the peek's own face, the hand's card, whose holder spreads the press itself).
 */
export function usePeek(face: CardFaceView | null, opts: { readonly pointer?: boolean } = {}): PeekProps {
  const cell = useRef({ face });
  cell.current.face = face;
  const press = usePeekPress(() => cell.current.face);
  const base = {
    ref: (el: HTMLElement | null) => {
      if (el !== null && cell.current.face !== null) faces.set(el, cell.current as { face: CardFaceView });
    },
    ...(face === null ? {} : { "data-peek": face.card }),
  };
  if (opts.pointer === false || face === null) return base;
  return { ...base, ...press };
}

/** A tooltip's props and a peek's on one element: a handler both have runs the tooltip's, then the peek's. */
export function withPeek<T extends object>(tip: T, peek: PeekProps): T & PeekProps {
  const out: Record<string, unknown> = { ...tip, ...peek };
  for (const [k, v] of Object.entries(peek)) {
    const t = (tip as Record<string, unknown>)[k];
    if (k.startsWith("on") && typeof t === "function" && typeof v === "function")
      out[k] = (...args: unknown[]) => {
        (t as (...a: unknown[]) => void)(...args);
        (v as (...a: unknown[]) => void)(...args);
      };
  }
  return out as T & PeekProps;
}

/** A right-click's peek, for a holder that handles its own context menu (the hand's card, the window's chips). */
export function peekByMouse(face: CardFaceView): void {
  peeks.show(face, "mouse");
}

/** A long-press's peek, for a holder that times its own press. */
export function peekByTouch(face: CardFaceView): void {
  peeks.show(face, "touch");
}

/** The faces the peek draws: the card as printed now and upgraded, or the card itself when it has no upgrade. */
export function peekFaces(face: CardFaceView): { readonly up: CardFaceView; readonly was: CardFaceView | undefined; readonly state: "upgrade" | "upgraded" | "none" } {
  const u = face.upgrade;
  if (u === null) return { up: face, was: undefined, state: face.upgraded ? "upgraded" : "none" };
  return {
    up: { ...face, upgraded: true, cost: u.to.cost, text: u.to.text, upgrade: null },
    was: { ...face, upgraded: false, cost: u.from.cost, text: u.from.text },
    state: "upgrade",
  };
}

const wiki = (path: string): string => `${skin.wikiHref.replace(/index\.html$/, "")}${path}`;

/** The peek's cards' scale at most: over a reward's (1.6). */
const PEEK_SCALE = 1.9;

/** The open peek, centred over the screen of `height` design pixels. */
export function PeekLayer(props: { readonly height: number }) {
  const open = useSyncExternalStore(peeks.subscribe, peeks.get, peeks.get);
  const snap = useSnap();
  const panel = useRef<HTMLDivElement>(null);
  const phone = useForm() === "phone";

  // U held opens the peek of the focused or hovered card; its release closes it.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.key !== "u" && e.key !== "U")) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const face = keyTarget();
      if (face === null) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      peeks.show(face, "key");
    };
    const up = (e: KeyboardEvent) => {
      if ((e.key === "u" || e.key === "U") && peeks.get()?.how === "key") peeks.hide();
    };
    window.addEventListener("keydown", down, { capture: true });
    window.addEventListener("keyup", up, { capture: true });
    return () => {
      window.removeEventListener("keydown", down, { capture: true });
      window.removeEventListener("keyup", up, { capture: true });
    };
  }, []);

  // While open: Esc closes it and goes no further; a press off it closes it and its click does nothing; a right press
  // held past PEEK_HOLD_MS closes it on release.
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      peeks.hide();
    };
    const press = (e: globalThis.PointerEvent) => {
      if (panel.current !== null && e.target instanceof Node && panel.current.contains(e.target)) return;
      peeks.hide();
      // The press that closed it does nothing else: its click is swallowed (a right press makes none).
      if (e.button === 0) swallowReleaseClick();
    };
    const release = (e: globalThis.PointerEvent) => {
      if (e.button === 2 && open.how === "mouse" && performance.now() - open.since >= PEEK_HOLD_MS) peeks.hide();
    };
    const menu = (e: globalThis.MouseEvent) => e.preventDefault();
    window.addEventListener("keydown", key, { capture: true });
    window.addEventListener("pointerdown", press, { capture: true });
    window.addEventListener("pointerup", release, { capture: true });
    window.addEventListener("contextmenu", menu, { capture: true });
    return () => {
      window.removeEventListener("keydown", key, { capture: true });
      window.removeEventListener("pointerdown", press, { capture: true });
      window.removeEventListener("pointerup", release, { capture: true });
      window.removeEventListener("contextmenu", menu, { capture: true });
    };
  }, [open]);

  if (open === null) return null;
  const f = open.face;
  const { up, was, state } = peekFaces(f);
  const act = snap.obs?.run.act ?? 1;
  const { w, h } = skin.card.wide;
  // Larger than any card it covers (a reward's is drawn at 1.6), with the card as it is now beside its upgrade, so the
  // two read side by side. Regression (peek look, defect 9): the peek's face was smaller than the reward it hid.
  // On a phone the faces take the height under the head (a tap tall) and the words stand beside them, so the whole peek
  // is on the screen at once; never larger than 1.2.
  const k = phone ? Math.min(1.2, (props.height - 2 * 8 - 2 * 12 - PHONE.tap - 8) / h) : Math.max(1.2, Math.min(PEEK_SCALE, (props.height - 230) / h));
  const words = keywordList(`${f.type === "habit" ? "Habit. " : ""}${up.text}`);
  const title = `${f.name}${state === "none" ? "" : "+"}`;
  const pair = was === undefined ? [up] : [was, up];
  const faces = pair.map((face, i) => (
    <Fragment key={i}>
      {i === 1 && (
        <span aria-hidden="true" className="display" style={{ fontSize: 28, lineHeight: 1 }}>
          ▸
        </span>
      )}
      <div data-peek-face={i === 0 && was !== undefined ? "now" : state} style={{ position: "relative", width: Math.round(w * k), height: Math.round(h * k), flex: "none" }}>
        <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${k})`, transformOrigin: "0 0" }}>
          <Card face={face} was={i === 1 || was === undefined ? was : undefined} act={act} w={w} h={h} tips peek={false} />
        </div>
      </div>
    </Fragment>
  ));
  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={`${title}${state === "upgrade" ? ", upgraded" : state === "upgraded" ? ", upgraded already" : ", no upgrade"}`}
      data-region="peek"
      data-peek-card={f.card}
      data-peek-state={state}
      data-peek-how={open.how}
      className="paper"
      style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", maxWidth: "calc(100% - 16px)", maxHeight: "calc(100% - 16px)", overflowY: "auto", zIndex: "calc(var(--z-dialog) + 1)", padding: 12, border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)", display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}
    >
      <div className="row display" style={{ width: "100%", alignItems: "center", gap: 6, flexWrap: "nowrap", fontSize: "var(--fs-lg)" }}>
        <Sym name={state === "none" ? "remove" : state === "upgraded" ? "tick" : "upgrade"} size={22} />
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title.toUpperCase()}</span>
        <span className="small" data-peek-says={state}>
          {state === "upgrade" ? "UPGRADED" : state === "upgraded" ? "ALREADY UPGRADED" : "NO UPGRADE"}
        </span>
        <button type="button" aria-label="Close" onClick={() => peeks.hide()} style={phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap, padding: 0 } : { minHeight: 0, padding: "0 6px" }}>
          ✕
        </button>
      </div>
      {phone ? (
        <div className="row" style={{ gap: 12, flexWrap: "nowrap", alignItems: "flex-start" }}>
          <div className="row" style={{ gap: 12, flexWrap: "nowrap", alignItems: "center", flex: "none" }}>
            {faces}
          </div>
          <PeekWords words={words} wikiCard={wiki(`cards/${wikiSlug(f.card)}.html`)} />
        </div>
      ) : (
        <div className="row" style={{ gap: 12, flexWrap: "nowrap", alignItems: "center" }}>
          {faces}
        </div>
      )}
      {!phone && words.length > 0 && (
        <div className="col" style={{ gap: 4, width: "100%" }} data-definitions="true">
          {words.map((kw) => (
            <div key={kw.name} style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
              <a className="display" href={wiki(kw.page)} target="_blank" rel="noreferrer" style={{ color: "inherit", fontSize: "var(--fs-md)" }}>
                {kw.name}
              </a>{" "}
              {kw.short}
            </div>
          ))}
        </div>
      )}
      {!phone && (
        <a href={wiki(`cards/${wikiSlug(f.card)}.html`)} target="_blank" rel="noreferrer" className="display small" style={{ alignSelf: "flex-end" }}>
          WIKI
        </a>
      )}
    </div>
  );
}

/**
 * The peek's words on a phone, beside the faces: each keyword's line (its name a link to its page, words in a sentence)
 * and WIKI, the card's page, a tap's size.
 */
function PeekWords(props: { readonly words: ReturnType<typeof keywordList>; readonly wikiCard: string }) {
  return (
    <div className="col" style={{ gap: 4, width: 240, alignSelf: "stretch", justifyContent: "space-between" }} data-definitions="true">
      <div className="col" style={{ gap: 4 }}>
        {props.words.map((kw) => (
          <div key={kw.name} style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
            <a className="display" href={wiki(kw.page)} target="_blank" rel="noreferrer" style={{ color: "inherit", fontSize: "var(--fs-md)" }}>
              {kw.name}
            </a>{" "}
            {kw.short}
          </div>
        ))}
      </div>
      <a href={props.wikiCard} target="_blank" rel="noreferrer" className="display" style={{ alignSelf: "flex-end", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: PHONE.tap, minWidth: PHONE.tap, padding: "0 10px" }}>
        WIKI
      </a>
    </div>
  );
}
