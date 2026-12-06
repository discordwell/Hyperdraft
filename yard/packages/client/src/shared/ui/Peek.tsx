// The upgrade peek (the owner, 2026-12-06, BRIEF 5.9: "when I right-click on a card, I should be able to see the
// upgraded version or what it would look like upgraded"): any card face, anywhere, shows its upgraded face with what
// the upgrade changes marked on it (the old words and cost struck beside the new), or that it is upgraded already, or
// that Junk has none; with the words its text defines and the card's wiki page. It opens on a right-click (held, it
// closes on release), a 400 ms long-press with a finger or a pen, or U held on a hovered or focused card; Esc or a
// click anywhere off it closes it, and that click does nothing else. One is open at a time; `PeekLayer` draws it.

import type { MouseEvent, PointerEvent } from "react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { CardFaceView } from "@yard/core";
import { useSnap } from "../app/context.tsx";
import { skin } from "../theme/skin.ts";
import { Card } from "./card/Card.tsx";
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
    // A tooltip opened by the same press (a ware's, by long-press) gives way to the card.
    tips.clear();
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

/** The card U reads: the focused element's own card (it, around it, or inside it), else the one under the mouse, else the hand's selected card. */
function keyTarget(): CardFaceView | null {
  const el = typeof document === "undefined" ? null : document.activeElement;
  const at = el === null || el === document.body ? null : (el.closest("[data-peek]") ?? el.querySelector("[data-peek]"));
  const focused = at === null ? undefined : faces.get(at)?.face;
  if (focused !== undefined) return focused;
  if (peeks.hovered !== null) return peeks.hovered;
  const selected = typeof document === "undefined" ? null : document.querySelector("[data-selected=true] [data-peek]");
  return selected === null ? null : (faces.get(selected)?.face ?? null);
}

/** What a card face's element spreads to open its peek. */
export type PeekProps = {
  readonly ref: (el: HTMLElement | null) => void;
  readonly "data-peek": string;
  readonly onContextMenu?: (e: MouseEvent<HTMLElement>) => void;
  readonly onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove?: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp?: () => void;
  readonly onPointerCancel?: () => void;
  readonly onPointerEnter?: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerLeave?: (e: PointerEvent<HTMLElement>) => void;
  readonly onClickCapture?: (e: MouseEvent<HTMLElement>) => void;
};

/**
 * A card face's peek handlers. `pointer` false registers the face for U only, for a face whose holder handles the
 * right-click and the long-press itself (the hand's card, whose press also starts a drag).
 */
export function usePeek(face: CardFaceView, opts: { readonly pointer?: boolean } = {}): PeekProps {
  const cell = useRef({ face });
  cell.current.face = face;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const from = useRef<{ x: number; y: number } | null>(null);
  const pressed = useRef(false);
  const stop = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  const base = {
    ref: (el: HTMLElement | null) => {
      if (el !== null) faces.set(el, cell.current);
    },
    "data-peek": face.card,
  };
  if (opts.pointer === false) return base;
  return {
    ...base,
    onContextMenu: (e) => {
      e.preventDefault();
      e.stopPropagation();
      peekByMouse(cell.current.face);
    },
    onPointerDown: (e) => {
      if (e.pointerType === "mouse") return;
      stop();
      pressed.current = false;
      from.current = { x: e.clientX, y: e.clientY };
      timer.current = setTimeout(() => {
        pressed.current = true;
        peeks.show(cell.current.face, "touch");
      }, TIP_PRESS_MS);
    },
    onPointerMove: (e) => {
      const f = from.current;
      if (timer.current !== null && f !== null && Math.hypot(e.clientX - f.x, e.clientY - f.y) > 8) stop();
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerEnter: (e) => {
      if (e.pointerType === "mouse") peeks.hovered = cell.current.face;
    },
    onPointerLeave: () => {
      if (peeks.hovered === cell.current.face) peeks.hovered = null;
    },
    // A long-press that opened the peek is not also a tap: the click its release makes goes nowhere.
    onClickCapture: (e) => {
      if (!pressed.current) return;
      pressed.current = false;
      e.stopPropagation();
      e.preventDefault();
    },
  };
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

/** Swallows the click the press that closed a peek makes, and only that one (gone after a second if none comes). */
function swallowNextClick(): void {
  const click = (e: globalThis.MouseEvent) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    done();
  };
  const done = () => {
    window.removeEventListener("click", click, { capture: true });
    clearTimeout(timer);
  };
  const timer = setTimeout(done, 1000);
  window.addEventListener("click", click, { capture: true });
}

const wiki = (path: string): string => `${skin.wikiHref.replace(/index\.html$/, "")}${path}`;

/** The open peek, centred over the screen. */
export function PeekLayer() {
  const open = useSyncExternalStore(peeks.subscribe, peeks.get, peeks.get);
  const snap = useSnap();
  const panel = useRef<HTMLDivElement>(null);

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
      if (e.button === 0) swallowNextClick();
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
  const k = 1.6;
  const words = keywordList(`${f.type === "habit" ? "Habit. " : ""}${up.text}`);
  const title = `${f.name}${state === "none" ? "" : "+"}`;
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
      style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: Math.round(w * k) + 32, maxHeight: "calc(100% - 16px)", overflowY: "auto", zIndex: "calc(var(--z-dialog) + 1)", padding: 12, border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)", display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}
    >
      <div className="row display" style={{ width: "100%", alignItems: "center", gap: 6, flexWrap: "nowrap", fontSize: "var(--fs-lg)" }}>
        <Sym name={state === "none" ? "remove" : state === "upgraded" ? "tick" : "upgrade"} size={22} />
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title.toUpperCase()}</span>
        <span className="small" data-peek-says={state}>
          {state === "upgrade" ? "UPGRADED" : state === "upgraded" ? "ALREADY" : "NO UPGRADE"}
        </span>
        <button type="button" aria-label="Close" onClick={() => peeks.hide()} style={{ minHeight: 0, padding: "0 6px" }}>
          ✕
        </button>
      </div>
      <div data-peek-face={state} style={{ width: Math.round(w * k), height: Math.round(h * k) }}>
        <Card face={up} was={was} act={act} w={Math.round(w * k)} h={Math.round(h * k)} tips peek={false} />
      </div>
      {words.length > 0 && (
        <div className="col" style={{ gap: 4, width: "100%" }} data-definitions="true">
          {words.map((kw) => (
            <div key={kw.name} style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
              <a className="display" href={wiki(kw.page)} target="_blank" rel="noreferrer" style={{ color: "inherit", fontSize: "var(--fs-md)" }}>
                {kw.name}
              </a>{" "}
              {kw.rules.map((r) => r.text).join(" ")}
            </div>
          ))}
        </div>
      )}
      <a href={wiki(`cards/${wikiSlug(f.card)}.html`)} target="_blank" rel="noreferrer" className="display small" style={{ alignSelf: "flex-end" }}>
        WIKI
      </a>
    </div>
  );
}
