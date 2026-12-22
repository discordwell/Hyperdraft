// The end of a run (SPEC §7.8), read by eye (screen R4, 2026-12-05). A won run's
// ending plays first, through the cutscene player (Seam.tsx; story v2 K7), each
// line beside its speaker's face. Then the result; the run as a row of days,
// each case its picture with what it cost in HP (the heart and a minus) and what
// its close healed, a lost one struck and marked "You died here." under the
// pointer, each day off its symbol, every word of it in the tooltips; the deck
// as its cards' names and symbols; the relics as emblems. The words build
// (BUILD-WORDS W10, 2026-12-09; chrome.read.md screen 316): no seed, no COPY and
// no CASE CLOSED stamp, and no line saying where Augie went down (the struck tile
// says it). Strand's line closes a won run only on a profile that has lost one,
// and so has sat across from him in Room 9: his portrait squaring the typed
// statement beside it, with no name under it. AGAIN, FROM THE TOP opens the
// new-run screen, the run's variant chosen (story v3 7.5); a won run offers NEW
// RUN, to the same screen. The old account was a table of 164 to 170 words
// (screen look 3).
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (no continue after a loss).

import type { CardView, CaseId, Content } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { AccountLine, CaseLine } from "./account.ts";
import { OFF_DUTY_LABEL, runAccount } from "./account.ts";
import { OFF_DUTY_SYM } from "./Calendar.tsx";
import { CasePicture } from "./LeadCard.tsx";
import { useFrameNow } from "../shared/layout/phone.ts";
import { spare } from "../shared/layout/screens.ts";
import { Fact, RunScreen } from "./parts.tsx";
import { EndCount } from "./Streak.tsx";

/**
 * Strand closing the statement on a won run (run-whole R9; the words table, 2026-12-09): shown only on a profile that
 * has lost a run, whose Room 9 set it up. The count of tellings it once carried is cut.
 */
export function strandLine(profile: { readonly deaths: readonly unknown[] }): string | null {
  return profile.deaths.length === 0 ? null : `That'll do, Mr. Sloane. We'll keep this one.`;
}

/** A line of hobo chalk under Strand's words, the stenographer's shorthand drawn in code (R9). */
function Shorthand() {
  const marks = ["M4 14 l8 -10 l8 10", "M28 4 v10 h10", "M46 9 a5 5 0 1 0 0.1 0", "M60 14 l6 -10 l6 10 l6 -10", "M92 4 l10 10 m0 -10 l-10 10", "M110 9 h14 m-7 -6 v12", "M132 14 q8 -16 16 0"];
  return (
    <svg data-shorthand="true" width={156} height={18} viewBox="0 0 156 18" aria-hidden="true" style={{ display: "block", marginTop: 8 }}>
      {marks.map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--paper)" strokeWidth={1.8} strokeLinecap="round" opacity={0.85} />
      ))}
    </svg>
  );
}

/** HP a case cost: what it was entered with, less what it closed with (before its rewards' heal); null in an old save. */
export function caseCost(l: CaseLine): number | null {
  return l.hpIn === null || l.hpClose === null ? null : Math.max(0, l.hpIn - l.hpClose);
}

/** A day of the run in words, for its tooltip: how each case ended, never on which turn (the owner: "I don't want a timer"). */
function dayWords(l: AccountLine): { readonly title: string; readonly line: string } {
  if (l.kind === "case") {
    const hp = l.hpIn === null || l.hpClose === null ? "" : l.hpIn === l.hpClose ? ` No HP lost${l.healed > 0 ? `, then healed ${l.healed}` : ""}.` : ` HP ${l.hpIn} to ${l.hpClose}${l.healed > 0 ? `, then healed ${l.healed}` : ""}.`;
    const how = l.result === "lost" ? "You died here." : `Closed the case.`;
    return { title: `Day ${l.day}: ${l.name}`, line: `${how}${hp}` };
  }
  const parts: string[] = [];
  if (l.upgraded > 0) parts.push(`${l.upgraded} ${l.upgraded === 1 ? "card" : "cards"} upgraded`);
  if (l.bought > 0) parts.push(`${l.bought} bought`);
  if (l.removed > 0) parts.push(`${l.removed} removed`);
  const name = OFF_DUTY_LABEL[l.kind];
  const hp = l.hpIn !== null && l.hpOut !== null && l.hpOut !== l.hpIn ? `HP ${l.hpIn} to ${l.hpOut}.` : "";
  return { title: `Day ${l.day}: ${name}`, line: [parts.join(", "), hp].filter((x) => x !== "").join(". ") };
}

/**
 * The case a day's line names: the journal names a case by the title of the lead followed to it (session caseTitle),
 * which is the case's own name only for some leads. The look (2026-12-12) found four black tiles in a lost run's
 * account (A Wedding Band, The Cook Won't Go Down, Mr. Ashworth's Letter, The Brakeman's Tab): their leads' titles are
 * not their cases' names, and the tile looked up only the case's name.
 */
export function caseOfDay(content: Content, name: string): CaseId | null {
  const byName = Object.values(content.cases).find((c) => c.name === name);
  if (byName !== undefined) return byName.id;
  const lead = Object.values(content.leads).find((d) => d.title === name);
  if (lead === undefined) return null;
  return lead.target.kind === "case" ? lead.target.case : (lead.target.routes[0]?.case ?? null);
}

/** One day of the account: a case's picture with its HP cost and heal, or a day off's symbol. */
function DayTile(props: { readonly l: AccountLine; readonly fatal: boolean; readonly act: number }) {
  const store = useStore();
  const l = props.l;
  const w = dayWords(l);
  const tip = useTip(w);
  if (l.kind !== "case") {
    return (
      <span {...tip} className="day-tile day-off" data-day-tile={l.day} data-what={l.kind} role="img" aria-label={w.line === "" ? w.title : `${w.title}. ${w.line}`}>
        <Fact sym={OFF_DUTY_SYM[l.kind]} tone="paper" size={26} focusable={false} tip={w} />
      </span>
    );
  }
  const id = caseOfDay(store.game.content, l.name);
  const cost = caseCost(l);
  return (
    <span {...tip} className="day-tile day-case" data-day-tile={l.day} data-fatal={props.fatal ? "true" : undefined} data-cost={cost ?? undefined} role="img" aria-label={`${w.title}. ${w.line}`}>
      <span className="day-pic">{id !== null && <CasePicture content={store.game.content} caseId={id} act={props.act} />}</span>
      <span className="day-hp">
        <Fact sym="heart" n={cost === null ? "" : cost === 0 ? "0" : `−${cost}`} tone={cost !== null && cost > 0 ? "hot" : "paper"} size={16} focusable={false} tip={w} />
        {l.healed > 0 && <Fact sym="heal" n={`+${l.healed}`} tone="spot" size={16} focusable={false} tip={w} />}
      </span>
    </span>
  );
}

/** The deck as it stood: one row per card and upgrade, with a count. */
function grouped(deck: readonly CardView[]): { readonly card: CardView; readonly n: number }[] {
  const out = new Map<string, { card: CardView; n: number }>();
  for (const c of deck) {
    const k = `${c.card}${c.upgraded ? "+" : ""}`;
    const g = out.get(k);
    if (g === undefined) out.set(k, { card: c, n: 1 });
    else g.n++;
  }
  return [...out.values()].sort((a, b) => (a.card.type < b.card.type ? -1 : a.card.type > b.card.type ? 1 : a.card.name < b.card.name ? -1 : 1));
}

/** A relic as its emblem, its name and text the tooltip. */
function Emblem(props: { readonly relic: string; readonly name: string; readonly text: string; readonly act: number }) {
  const tip = useTip({ title: props.name, line: props.text });
  return (
    <span {...tip} className="over-relic" data-relic-id={props.relic} role="img" aria-label={`${props.name}: ${props.text}`}>
      <Art assetKey={`relic/${props.relic}`} act={props.act} fit="contain" />
    </span>
  );
}

export function Over() {
  const store = useStore();
  const snap = useSnap();
  const frame = useFrameNow();
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "over") return null;
  const won = obs.screen.result === "won";
  const run = obs.run;
  const account = runAccount(snap.journal, { startHp: store.game.content.economy.maxHp, lost: !won });
  const fatal = won ? null : ([...account].reverse().find((l) => l.kind === "case") ?? null);
  const cases = account.filter((l) => l.kind === "case" && l.result === "closed").length;
  // The ending panel shows once it is drawn (real art or a stand-in); its typeset placeholder says nothing the quote does not.
  const endingArt = (resolveAsset("panel/ending", run.act)?.status ?? "drawn") !== "drawn";
  const strand = strandLine(snap.profile);
  // A page wider than 1440 would stand mostly empty after a short run: the place the run ended in is behind it.
  const wide = frame !== null && spare(frame) > 0;
  return (
    <RunScreen region="over" room={wide && snap.room !== null ? { art: snap.room, act: run.act } : undefined}>
      <div className="over-grid" style={wide ? { gridTemplateColumns: "31% 1fr", gap: 36, padding: "0 36px 0 0" } : undefined}>
        {/* Over a painted place the result stands on an ink cover, as the title's menu does. */}
        <section className="col" style={{ gap: 14, minHeight: 0, ...(wide ? { padding: "32px 36px", background: "var(--panel)", borderRight: "var(--stroke) solid var(--line)" } : {}) }}>
          {won && endingArt && (
            <div className="over-ending" style={{ width: "100%", aspectRatio: "16 / 9", border: "var(--stroke) solid var(--paper)" }}>
              <Art assetKey="panel/ending" act={run.act} />
            </div>
          )}
          <h1 style={{ fontSize: "calc(var(--fs-title) * 0.9)", lineHeight: 0.95 }}>{won ? "You won." : "You lost."}</h1>
          <EndCount end={snap.runEnd} />
          {/* Room 9's win (R9): Strand beside his portrait squaring the statement, no name under it (BUILD-WORDS W10). */}
          {won && strand !== null && (
            <div data-region="strand" className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap" }}>
              <span data-portrait="strand_statement" style={{ flex: "none", width: 132, height: 132, border: "var(--stroke) solid var(--paper)", background: "var(--ink)", overflow: "hidden" }}>
                <Art assetKey="bust/strand_statement" act={run.act} fit="contain" />
              </span>
              <blockquote className="serif" data-words="story" style={{ margin: 0, fontStyle: "italic", fontSize: "var(--fs-lg)", lineHeight: 1.4 }}>
                “{strand}”
                <Shorthand />
              </blockquote>
            </div>
          )}
          <div className="col" style={{ gap: 10, marginTop: "auto" }}>
            <button type="button" data-control="again" data-move-on="again" className="spot-fill btn-big" style={{ borderColor: "var(--spot)" }} onClick={() => store.fromTheTop(run.tuning?.name ?? null)}>
              {/* The owner, 2026-12-08 (BRIEF 5.17): the refrain begins again from the top, as Strand's statement does (story v3 7.5). */}
              {won ? "NEW RUN" : "AGAIN, FROM THE TOP"}
            </button>
            <button type="button" data-control="title" data-move-on="title" onClick={() => store.toTitle()}>
              TITLE
            </button>
          </div>
        </section>
        <section className="col over-right" style={{ gap: 18, minHeight: 0, ...(wide ? { padding: "32px 0" } : {}) }}>
          <div data-region="account" className="over-days" aria-label={`${cases} ${cases === 1 ? "case" : "cases"} closed`}>
            {account.map((l, i) => (
              <DayTile key={i} l={l} fatal={l === fatal} act={run.act} />
            ))}
          </div>
          <div className="over-deck" data-region="over-deck">
            <Fact sym="deck" n={run.deck.length} tone="paper" size={22} tip={{ title: `Your deck, ${run.deck.length} cards`, line: "" }} />
            <ul className="deck-list">
              {grouped(run.deck).map((g) => (
                <li key={`${g.card.card}${g.card.upgraded}`} data-card={g.card.card}>
                  <span>
                    {g.card.name}
                    {g.card.upgraded ? "+" : ""}
                    {g.n > 1 ? ` ×${g.n}` : ""}
                  </span>
                  <Symbols symbols={g.card.symbols} size={14} />
                </li>
              ))}
            </ul>
          </div>
          <div className="over-relics" data-region="over-relics">
            <Fact sym="relic" n={run.relics.length} tone="paper" size={22} tip={{ title: `${run.relics.length} ${run.relics.length === 1 ? "relic" : "relics"}`, line: "Point at one for what it does." }} />
            {run.relics.map((r) => (
              <Emblem key={r.relic} relic={r.relic} name={r.name} text={r.text} act={run.act} />
            ))}
          </div>
        </section>
      </div>
    </RunScreen>
  );
}
