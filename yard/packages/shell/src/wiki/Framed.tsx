// The wiki every game is to have (wiki/frame/), as the page holds it: what it is drawn with comes behind the title, the
// frame's own script, what is known of the game and the game's dress (`wikiParts`), and at once when the wiki is opened
// first. Until they are here its ground stands under the page that has stepped back, and says so.
//
// The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
// every game wiki."

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useDesignBox, useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { Later } from "../app/later.ts";
import { later, useLater } from "../app/later.ts";
import { Moving, SKIN_INKS } from "../app/waiting.ts";
import type { GameClient, GameShape, WikiFrame } from "../game.ts";
import type { Form } from "../layout/screens.ts";
import { closes } from "../ui/click.ts";
import { useTextFactor } from "../ui/text-px.ts";
import { ENTRIES } from "./entries.ts";
import type { LitThing } from "./lit.ts";
import { cardsIn, moreLit, readLit } from "./lit.ts";
import { hasPage } from "./pages.ts";
import { Z } from "./StepBack.tsx";
import type { WikiState } from "./store.ts";
import { PLAN_PAGE, wiki } from "./store.ts";

/** The frame itself: its pages, its search and its sheet. */
export const FRAME = later(() => import("./frame/Frame.tsx"));

/** All the frame is drawn with in this game, nearest first. */
export const wikiParts = (game: GameClient<GameShape>): readonly Later<unknown>[] => (game.wiki?.frame === undefined ? [] : [FRAME, ENTRIES, game.wiki.frame]);

const COMING = { says: "Opening the wiki", lost: "The wiki did not load.", again: "Try again" } as const;

/** The page of a run that stands under the wiki: what it observes says which card a number on it is. */
type Under = { readonly obs: unknown; readonly form: Form };

let lit: readonly LitThing[] = [];
const told = new Set<() => void>();
/** What is on the page under the wiki and has an entry: as it stood when the wiki opened over it, and what has come to it since. */
export const litNow = (): readonly LitThing[] => lit;
/** Told when more has come to it. */
export function onLit(l: () => void): () => void {
  told.add(l);
  return () => void told.delete(l);
}

function readPage(run: Under): readonly LitThing[] {
  const root = document.querySelector<HTMLElement>('[data-region="app"]');
  return root === null ? [] : readLit(root, run.form, cardsIn(run.obs)).filter((t) => ENTRIES.now().it === null || hasPage(t.to));
}

/** Lights these, and tells whoever draws them, where they are others than before. */
function light(all: readonly LitThing[]): void {
  if (all === lit) return;
  lit = all;
  for (const l of [...told]) l();
}

/**
 * The page has been laid out anew while the wiki stands over it, for another window or a larger text: each thing on it is lit
 * where it stands now. `run`: as in `watchPage`.
 * Regression (one game's lead, 2026-12-24): with the text made larger under the open wiki the light stayed where the things had stood.
 */
export function readAnew(run: Under | null): void {
  if (run !== null) light(readPage(run));
}

/** So long after something on the page has changed it is read again, ms: what comes, comes in several pieces. */
const AGAIN_MS = 150;
/** What says that a thing came to the page, or that a thing on it leads somewhere now. */
const COMES: MutationObserverInit = { childList: true, subtree: true, attributes: true, attributeFilter: ["data-tip", "data-thing", "data-card-uid", "data-term", "hidden"] };
/**
 * The page may change while the wiki stands over it: a part of it that was still being fetched is here, or its turn is over.
 * What has come to it is lit too. `run`: null where no page of a run stands under it. Gives back what ends the watching.
 * Regression (2026-12-24, one game's lead): the page was read once, as the wiki opened, and what came after stayed dark.
 */
export function watchPage(run: () => Under | null): () => void {
  const page = typeof MutationObserver === "undefined" ? null : document.querySelector('[data-region="under"]');
  if (page === null) return () => {};
  let waits: ReturnType<typeof setTimeout> | null = null;
  const look = (): void => {
    waits = null;
    const at = run();
    if (at !== null) light(moreLit(lit, readPage(at)));
  };
  const seen = new MutationObserver(() => (waits ??= setTimeout(look, AGAIN_MS)));
  seen.observe(page, COMES);
  return () => {
    seen.disconnect();
    if (waits !== null) clearTimeout(waits);
  };
}

/**
 * Where the wiki opens: at the page asked for, else on the page itself with its things lit, else, where nothing on it has an
 * entry (the title), at how the game is played. `run`: the page of a run under it, null where none is.
 */
export function opensAt(page: string | null, run: Under | null): string | null {
  lit = [];
  if (page !== null) return page === PLAN_PAGE ? "/plan" : page;
  lit = run === null ? [] : readPage(run);
  return lit.length === 0 ? "/how" : null;
}

export function FramedLayer(props: { readonly state: WikiState | null; readonly dress: Later<WikiFrame> }) {
  const store = useStore(), form = useForm(), open = props.state !== null;
  const run = useCallback((): Under | null => {
    const { shell, shown, obs } = store.getSnapshot();
    return shell.screen === "game" ? { obs: shown ?? obs, form } : null;
  }, [store, form]);
  useEffect(() => {
    wiki.asksFirst((page) => opensAt(page, run()));
    return () => wiki.asksFirst(null);
  }, [run]);
  useEffect(() => (open ? watchPage(run) : undefined), [open, run]);
  return props.state === null ? null : <Open state={props.state} dress={props.dress} run={run} />;
}

function Open(props: { readonly state: WikiState; readonly dress: Later<WikiFrame>; readonly run: () => Under | null }) {
  const box = useDesignBox(), text = useTextFactor(), laid = useRef({ box, text });
  useLayoutEffect(() => {
    if (laid.current.box === box && laid.current.text === text) return;
    laid.current = { box, text };
    const look = (): void => readAnew(props.run());
    look();
    // What is measured before it is drawn, a card's words, may settle after.
    const again = setTimeout(look, AGAIN_MS);
    return () => clearTimeout(again);
  }, [box, text]);
  const frame = useLater(FRAME), entries = useLater(ENTRIES), dress = useLater(props.dress);
  const parts = [FRAME, ENTRIES, props.dress];
  const want = (): void => parts.forEach((p) => void p.want());
  useEffect(() => {
    want();
    return () => wiki.focusBack();
  }, []);
  const here = frame.it !== null && entries.it !== null && dress.it !== null;
  // Escape shuts it from the first moment on; once the frame is here its keys are its own.
  useEffect(() => {
    if (here) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      wiki.close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [here]);
  return (
    <>
      {/* Its own ground, under the page: a press on it, beside what is lit, shuts the wiki. */}
      <div data-wiki-ground="" className="wk" data-at-once="" aria-hidden="true" onClick={closes(() => wiki.close())} style={{ position: "absolute", inset: 0, zIndex: Z.ground, background: "var(--w-leaf, var(--ground))", boxShadow: "0 0 0 100vmax var(--w-leaf, var(--ground))" }} />
      {here ? <frame.it.WikiFrameView state={props.state} entries={entries.it} dress={dress.it} /> : <Coming lost={frame.lost || entries.lost || dress.lost} again={want} />}
    </>
  );
}

function Coming(props: { readonly lost: boolean; readonly again: () => void }) {
  const tap = useForm() === "phone" ? 44 : 32;
  return (
    <div data-region="wiki" role="dialog" aria-modal="true" aria-label="Wiki" data-at-once="" style={{ position: "absolute", inset: 0, zIndex: Z.frame, display: "grid", placeItems: "center", pointerEvents: "none" }}>
      <div role="status" className="ink" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 20, borderRadius: "var(--radius)", pointerEvents: "auto" }}>
        {props.lost ? (
          <>
            <p style={{ margin: 0 }}>{COMING.lost}</p>
            <button type="button" data-wiki-again="" onClick={props.again} style={{ minHeight: tap }}>{COMING.again.toUpperCase()}</button>
          </>
        ) : (
          <>
            <Moving hot={SKIN_INKS.hot} />
            <p style={{ margin: 0 }}>{COMING.says}</p>
          </>
        )}
      </div>
    </div>
  );
}
