// The Harrow Ledger's front page (`panel.ledger`), painted blank (art-acts): its masthead and headlines are set here in
// its two bands, by the cutscene that shows it (story v3 7.3 and 7.4): Act 2's closing sets the masthead and STORY's
// headline alone, with no fold line; the ending keeps the page stage 1 built. Words on a picture count apart from the
// screen's (`data-words="rules"`, as SetWords' do).

import type { CSSProperties } from "react";

/** What the front page says: its headline (a line and an optional smaller second) and an optional fold line. */
export type LedgerPage = { readonly headline: readonly [string] | readonly [string, string]; readonly fold: string | null };

/** The pages by cutscene: Act 2's closing (story v3 7.3) and the ending (as built; K7 moves it later). */
export const LEDGER_PAGES = {
  "2-closing": { headline: ["MAYOR LOST IN MINE FLOOD", "GORSKI ELECTED"], fold: null },
  ending: { headline: ["MAYOR HALE DEAD AT 71", "HEART FAILURE"], fold: "LEAGUE NAMES NEW CHAIRMAN" },
} as const satisfies Readonly<Record<string, LedgerPage>>;

export function LedgerType(props: { readonly page: LedgerPage }) {
  const band = (top: number, h: number): CSSProperties => ({ position: "absolute", left: "16%", width: "54%", top: `${top}%`, height: `${h}%`, display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-1.2deg)", color: "var(--ink)", textAlign: "center" });
  const [first, second] = props.page.headline;
  return (
    <>
      <div className="display" data-ledger="masthead" data-words="rules" style={{ ...band(17, 11), fontSize: "clamp(18px, 3.6vw, 52px)", letterSpacing: "0.06em" }}>
        THE HARROW LEDGER
      </div>
      <div className="display" data-ledger="headline" data-words="rules" style={{ ...band(30, 10), flexDirection: "column", fontSize: "clamp(12px, 2.1vw, 30px)", lineHeight: 1 }}>
        <span>{first}</span>
        {second !== undefined && <span style={{ fontSize: "0.7em" }}>{second}</span>}
      </div>
      {props.page.fold !== null && (
        <div className="display" data-ledger="fold" data-words="rules" style={{ ...band(41.5, 3), fontSize: "clamp(8px, 1vw, 15px)", opacity: 0.8 }}>
          {props.page.fold}
        </div>
      )}
    </>
  );
}
