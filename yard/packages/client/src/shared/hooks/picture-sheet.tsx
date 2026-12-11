// A test hook's picture sheet (`__yard.picture`): one painting with the words set on it (set-words.ts, BUILD-WORDS
// W11), drawn by the client's own Art and SetWords at the width a screen shows it, over the page, so the graphics loop
// can measure every set word in its blank and at its size without playing to the screen that shows it (a close, an
// office paper opened large, a lead card's corner). Nothing here is a rule or a layout of its own.

import { createRoot } from "react-dom/client";
import type { Store } from "../app/store.ts";
import { StoreContext } from "../app/context.tsx";
import { Art } from "../ui/Art.tsx";
import { LEDGER_PAGES, LedgerType, ledgerKey } from "../../run/Ledger.tsx";
import type { LedgerPageId } from "../../run/Ledger.tsx";
import { SetWords } from "../../run/SetWords.tsx";
import { SET_WORDS, artOf } from "../../run/set-words.ts";

const ID = "yard-picture-sheet";

/** The Ledger's front page a words key names (`panel/ledger@2-closing`), or null. */
const ledgerPage = (key: string): LedgerPageId | null => (Object.keys(LEDGER_PAGES) as LedgerPageId[]).find((p) => ledgerKey(p) === key) ?? null;

/**
 * Draws `key` (a key of SET_WORDS, or a Ledger page's) `width` px wide at the page's top left with its set words; null
 * takes the sheet away.
 */
export function mountPicture(store: Store, key: string | null, width = 0): void {
  document.getElementById(ID)?.remove();
  if (key === null) return;
  const ledger = ledgerPage(key);
  const set = ledger !== null ? { size: [1672, 941] as const } : SET_WORDS[key];
  if (set === undefined) throw new Error(`picture sheet: no words are set on ${key}`);
  const [W, H] = set.size;
  const host = document.createElement("div");
  host.id = ID;
  host.style.cssText = "position:absolute;left:0;top:0;z-index:1000;background:var(--ground);";
  document.body.appendChild(host);
  createRoot(host).render(
    <StoreContext.Provider value={store}>
      <div data-picture-sheet={key} style={{ position: "relative", width, height: (width * H) / W }}>
        <Art assetKey={artOf(key)} act={1} fit="fill" />
        {ledger !== null ? <LedgerType page={ledger} /> : <SetWords picture={key} fit="fill" />}
      </div>
    </StoreContext.Provider>,
  );
}
