// A trophy's way to its wiki page on a phone (the owner, LN496, 2026-12-19: "hovering over something should bring up a
// tooltip and clicking should bring up the wiki"): each trophy the phone's pages draw (the held chip in the bar, a
// reward's row, the shop's shelf and its sheet) opens its words, and its page `r:<id>` is one press on from them. The
// anchor carries `data-thing` (kit/shell-things' contract), so the shell's own way to a thing's page finds it too once
// that unit is merged. Regression (beast-wiki verify r2, 2026-12-20): every trophy on a phone opened words with no way
// on, so its page could be reached only by typing its name in the wiki's box.

import type { ReactNode } from "react";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { PAGE_MORE, thingAttr, trophyPage } from "../wiki.tsx";
import { TAP } from "./rect.tsx";

/** A trophy as the run's pages carry it: its id, its name and what it does. */
export type Trophy = { readonly relic: string; readonly name: string; readonly text: string };

/** The way from a trophy's words to its page, or none where the wiki holds no page for it. */
export function trophyMore(relic: string): TipWords["more"] {
  const page = trophyPage(relic);
  return page === null ? undefined : { label: PAGE_MORE, go: () => openWiki(page) };
}

/** The attribute that names a trophy's page on its anchor (`data-thing`), or none where the wiki holds none. */
export const trophyThing = (relic: string): Readonly<Record<string, string>> => thingAttr(trophyPage(relic));

/** A trophy's words, its page a press on from them (`more`). `said` replaces the words (a price, a sale's line). */
export function trophyWords(t: Trophy, said?: Pick<TipWords, "title" | "line">): TipWords {
  const words = said ?? { title: t.name, line: t.text };
  const more = trophyMore(t.relic);
  return more === undefined ? words : { ...words, more };
}

/**
 * The held chip's words on a phone: one trophy, its own words with its page a press on; several, each on a row of its
 * own with its way to its page beside it. Regression (beast-wiki verify r2, 2026-12-20): the chip was titled as the
 * desk's "+N" chip is ("1 more trophy (1 in all)" with one held), and no row led to a trophy's page.
 */
export function heldWords(held: readonly Trophy[]): TipWords {
  if (held.length === 1) return trophyWords(held[0]!);
  return { title: `${held.length} trophies`, line: "What each one does:", extra: { key: held.map((t) => t.relic).join(","), node: <HeldRows held={held} /> } };
}

/** Each held trophy a row: its name and words, and More, a finger's size, which opens its page. */
function HeldRows(props: { readonly held: readonly Trophy[] }): ReactNode {
  return (
    <ul data-held-more-list="" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {props.held.map((t) => {
        const page = trophyPage(t.relic);
        return (
          <li key={t.relic} data-held-more-of={t.relic} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <span style={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.3 }}>
              <b className="display">{t.name}</b> <Words text={t.text} />
            </span>
            {page !== null && (
              <button
                type="button"
                data-tip-more=""
                data-trophy-page={page}
                aria-label={`More about ${t.name}`}
                onClick={() => {
                  tips.clear();
                  openWiki(page);
                }}
                style={{ flex: "none", minWidth: TAP, minHeight: TAP, padding: "0 8px" }}
              >
                {PAGE_MORE}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
