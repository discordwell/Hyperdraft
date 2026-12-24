import type { TipProps, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../../packages/shell/src/wiki/terms.ts";

/**
 * A thing's words with its term's page as the popout's way on, where the game's terms hold that term (LN496): on a phone
 * a tap opens the popout pinned and its More opens the page. No click of its own: a tap that went straight to the wiki
 * would never show the words.
 */
export function usePhoneTermTip(term: string | null, words: TipWords): TipProps & { readonly "data-term-of"?: string; readonly "data-term"?: string } {
  const terms = useTerms();
  const known = term !== null && terms !== null && terms.byId.has(term);
  const tip = useTip(known ? { ...words, more: { label: "More", go: () => openWiki(termPage(term)) } } : words, { focusable: false, acts: false });
  // Its term as the shell reads one (ui/Tip.tsx `termOf`), so its own explanation leaves its name plain (looker-screen 5).
  return known ? { ...tip, "data-term-of": term, "data-term": term } : tip;
}
