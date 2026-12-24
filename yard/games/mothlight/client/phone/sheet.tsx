// A card offered on a phone, read before it is taken: a tap on it lays it large over the page with what it becomes
// beside it, and only the warm button there takes it, buys it or burns it. A tap anywhere else goes back.

import type { ReactNode } from "react";
import { createContext, useContext, useRef, useState } from "react";
import type { ActionKey, CardFace, DesignBox } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { createPortal } from "react-dom";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { pageTakenBy } from "../../../../packages/shell/src/app/keys.ts";
import type { Model } from "../engine.tsx";
import { paceOf } from "../pace.ts";
import { Corner } from "../string.tsx";
import { upgradesOf } from "../table.tsx";
import { takeAway } from "../taken.ts";
import { TURNS, fadeAway, under } from "../turning.ts";
import { ReadCard } from "./face.tsx";
import { installPhoneCss, scaled } from "../skin/phone.ts";

installPhoneCss();

export type Offer = {
  readonly face: CardFace;
  /** The card as it is now, where `face` is what it would become. */
  readonly now?: CardFace | undefined;
  readonly k: ActionKey | null;
  /** What the warm button says; absent, the card is only read. */
  readonly deed?: ReactNode;
};

const Reading = createContext<((offer: Offer) => void) | null>(null);
/** Lays an offer over the page, on a phone; null on a desk, where a card is large enough where it lies. */
export const useReading = () => useContext(Reading);

/** Where the sheet lies, for a copy of it (skin/phone.ts `.ph-sheet`). */
const SHEET_Z = "calc(var(--z-dialog) + 1)";
/** The card of `text` 210 by 300 at the largest, side by side with its upgrade and the buttons on the narrowest phone. */
const SIZE = { h: 300, w: 0.7, edge: 14 } as const;

function Sheet({ offer, box, close }: { readonly offer: Offer; readonly box: DesignBox; readonly close: () => void }) {
  const h = Math.min(SIZE.h, box.size.h - 2 * SIZE.edge), w = Math.round(h * SIZE.w);
  const [first, second] = offer.now !== undefined ? [offer.now, offer.face] : [offer.face, upgradesOf(offer.face)?.[0] ?? null];
  const card = (face: CardFace) => <ReadCard face={face} w={w} h={h} zone="sheet" />;
  const store = useStore(), pace = paceOf(useSnap()), offered = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null);
  // The map or the deck laid over the page lies over the card too, which is there again after. The corner is drawn anew over the card: a press on the map's button only put the card down (seen 2026-12-24).
  const layer = pageTakenBy(store), on = useRef(layer).current, { obs, shown } = store.getSnapshot().model as unknown as Model, o = shown ?? obs;
  /** The card read goes from here, sewn first where it is made better; what else lies here thins away, and the page behind sends nothing of its own. */
  const goes = () => {
    const page = document.querySelector<HTMLElement>(".shore:not([data-leaving])"), card = offered.current, layer = sheet.current, home = layer?.parentElement;
    if (page === null || card === null || layer === null || home == null || pace === 0) return;
    const sews = page.matches(".shore-study"), nth = [...layer.children].indexOf(card);
    for (const x of page.querySelectorAll("[data-chosen]")) x.removeAttribute("data-chosen");
    page.dataset["sent"] = "";
    const rest = fadeAway(layer, home, TURNS.falls * pace, sews ? TURNS.sews * pace : 0, SHEET_Z);
    takeAway(card, page, pace, { home, sews: sews ? layer.querySelector<HTMLElement>(".card") : null });
    const place = rest?.children[nth], was = rest?.firstElementChild;
    if (rest == null || !(place instanceof HTMLElement)) return;
    place.style.opacity = "0";
    if (!sews) return;
    if (was instanceof HTMLElement) under(was, place, rest, pace);
    // Nothing is left to press while the needle goes.
    for (const more of rest.children) if (more !== was && more !== place) more.animate([{}, { opacity: 0 }], { duration: 200 * pace, fill: "forwards" });
  };
  const shuts = () => {
    const layer = sheet.current;
    if (layer?.parentElement && pace > 0) fadeAway(layer, layer.parentElement, 240 * pace, 0, SHEET_Z, "linear");
    close();
  };
  return createPortal(
    <div ref={sheet} className="ph ph-sheet" data-region="card-sheet" style={{ ...scaled(box), ...(layer === on ? {} : { visibility: "hidden" }) }} onClick={(e) => e.target instanceof Element && e.target.closest("[data-card], button") === null && shuts()}>
      <div ref={first === offer.face ? offered : undefined}>{card(first)}</div>
      {second !== null && (
        <>
          <span className="ph-becomes" aria-label="upgraded" role="img">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
            {offer.now === undefined && <small>Upgraded</small>}
          </span>
          <div ref={second === offer.face ? offered : undefined}>{card(second)}</div>
        </>
      )}
      <div className="ph-deeds">
        <button type="button" className="quiet" data-control="sheet-back" onClick={shuts}>
          Back
        </button>
        {offer.deed !== undefined && (
          <span data-sheet-act="" style={{ display: "contents" }}>
            <ActionButton actionKey={offer.k} className="go" control="sheet-deed" onPressed={() => { goes(); close(); }}>
              <span className="ph-deed">{offer.deed}</span>
            </ActionButton>
          </span>
        )}
      </div>
      {on === null && o !== null && <Corner box={box} o={o} />}
    </div>,
    document.querySelector('[data-region="app"]') ?? document.body,
  );
}

/** Round a page whose cards are read before they are taken. */
export function ReadFirst({ box, children }: { readonly box: DesignBox; readonly children: ReactNode }) {
  const [offer, setOffer] = useState<Offer | null>(null);
  if (box.form !== "phone") return children;
  return (
    <Reading.Provider value={setOffer}>
      {children}
      {offer !== null && <Sheet offer={offer} box={box} close={() => setOffer(null)} />}
    </Reading.Provider>
  );
}
