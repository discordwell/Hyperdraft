// The wiki every game is to have (wiki/frame/), as the page holds it: what it is drawn with comes behind the title, the
// frame's own script, what is known of the game and the game's dress (`wikiParts`), and at once when the wiki is opened
// first. Until they are here its ground stands under the page that has stepped back, and says so.
//
// The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
// every game wiki."

import { useEffect } from "react";
import { useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { Later } from "../app/later.ts";
import { later, useLater } from "../app/later.ts";
import { Moving, SKIN_INKS } from "../app/waiting.ts";
import type { GameClient, GameShape, WikiFrame } from "../game.ts";
import type { Form } from "../layout/screens.ts";
import { closes } from "../ui/click.ts";
import { ENTRIES } from "./entries.ts";
import type { LitThing } from "./lit.ts";
import { cardsIn, readLit } from "./lit.ts";
import { hasPage } from "./pages.ts";
import { Z } from "./StepBack.tsx";
import type { WikiState } from "./store.ts";
import { PLAN_PAGE, wiki } from "./store.ts";

/** The frame itself: its pages, its search and its sheet. */
export const FRAME = later(() => import("./frame/Frame.tsx"));

/** All the frame is drawn with in this game, nearest first. */
export const wikiParts = (game: GameClient<GameShape>): readonly Later<unknown>[] => (game.wiki?.frame === undefined ? [] : [FRAME, ENTRIES, game.wiki.frame]);

const COMING = { says: "Opening the wiki", lost: "The wiki did not load.", again: "Try again" } as const;

let lit: readonly LitThing[] = [];
/** What was on the page and has an entry, as the wiki opened over it. */
export const litNow = (): readonly LitThing[] => lit;

/**
 * Where the wiki opens: at the page asked for, else on the page itself with its things lit, else, where nothing on it has an
 * entry (the title), at how the game is played. `run`: the page of a run under it, null where none is; what it observes says
 * which card a number on it is.
 */
export function opensAt(page: string | null, run: { readonly obs: unknown; readonly form: Form } | null): string | null {
  lit = [];
  if (page !== null) return page === PLAN_PAGE ? "/plan" : page;
  const root = run === null ? null : document.querySelector<HTMLElement>('[data-region="app"]');
  lit = root === null || run === null ? [] : readLit(root, run.form, cardsIn(run.obs)).filter((t) => ENTRIES.now().it === null || hasPage(t.to));
  return lit.length === 0 ? "/how" : null;
}

export function FramedLayer(props: { readonly state: WikiState | null; readonly dress: Later<WikiFrame> }) {
  const store = useStore(), form = useForm();
  useEffect(() => {
    wiki.asksFirst((page) => {
      const { shell, shown, obs } = store.getSnapshot();
      return opensAt(page, shell.screen === "game" ? { obs: shown ?? obs, form } : null);
    });
    return () => wiki.asksFirst(null);
  }, [store, form]);
  return props.state === null ? null : <Open state={props.state} dress={props.dress} />;
}

function Open(props: { readonly state: WikiState; readonly dress: Later<WikiFrame> }) {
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
