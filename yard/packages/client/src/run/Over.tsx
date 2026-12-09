// The end of a run (SPEC §7.8), read by eye (screen R4, 2026-12-05): the
// result and one line of story (the Ragman's last words on a win, where Augie
// went down on a loss); the run as a row of days, each case its picture with
// what it cost in HP (the heart and a minus) and what its close healed, a lost
// one struck, each day off its symbol, every word of it in the tooltips; the
// deck as its cards' names and symbols; the relics as emblems; the seed with
// COPY. AGAIN, FROM THE TOP opens the new-run screen on its epigraph, the run's
// variant chosen (story v3 7.5); a won run offers NEW RUN, to the same screen.
// The old account was a table of 164 to 170 words (screen look 3).
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (no continue after a loss).

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import type { CardView, EndingPanel } from "@yard/core";
import { PANEL_MS, READ_MS_PER_WORD } from "../shared/timeline/durations.ts";
import { wordsIn } from "../shared/app/store.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { AccountLine, CaseLine } from "./account.ts";
import { OFF_DUTY_LABEL, runAccount } from "./account.ts";
import { OFF_DUTY_SYM } from "./Calendar.tsx";
import { CasePicture } from "./LeadCard.tsx";
import { Fact, RunScreen } from "./parts.tsx";
import { SetWords } from "./SetWords.tsx";

/** run-whole R9: the stenographer's last line on a won run, the count of tellings the profile holds. */
const NUMBER = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] as const;
export function strandLine(runs: number): string {
  const n = Math.max(1, runs);
  const word = NUMBER[n] ?? String(n);
  return `${word.charAt(0).toUpperCase()}${word.slice(1)} ${n === 1 ? "telling" : "tellings"}, Mr. Sloane. This is the one we'll keep.`;
}

/** The Ledger's front page is painted blank (art-acts): its masthead and headlines are set here, in its two bands. */
function LedgerType() {
  const band = (top: number, h: number): CSSProperties => ({ position: "absolute", left: "16%", width: "54%", top: `${top}%`, height: `${h}%`, display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-1.2deg)", color: "var(--ink)", textAlign: "center" });
  return (
    <>
      <div className="display" data-ledger="masthead" style={{ ...band(17, 11), fontSize: "clamp(18px, 3.6vw, 52px)", letterSpacing: "0.06em" }}>
        THE HARROW LEDGER
      </div>
      <div className="display" data-ledger="headline" style={{ ...band(30, 10), flexDirection: "column", fontSize: "clamp(12px, 2.1vw, 30px)", lineHeight: 1 }}>
        <span>MAYOR HALE DEAD AT 71</span>
        <span style={{ fontSize: "0.7em" }}>HEART FAILURE</span>
      </div>
      <div className="display" data-ledger="fold" style={{ ...band(41.5, 3), fontSize: "clamp(8px, 1vw, 15px)", opacity: 0.8 }}>
        LEAGUE NAMES NEW CHAIRMAN
      </div>
    </>
  );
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

/**
 * The won run's ending (R9): each picture OverView.ending names, 2.5 s or until a press, the lines it carries under it
 * (Augie's on the court, Ida's and Dot's on the doorstep). The Ledger's type is set over its painted bands.
 */
function EndingPanels(props: { readonly panels: readonly EndingPanel[]; readonly at: number; readonly act: number }) {
  const store = useStore();
  const p = props.panels[props.at]!;
  useEffect(() => {
    if (store.clock.frozen()) return;
    // A picture with words holds as long as they take to read, the intro's pace (the court's 12: 3 s).
    const t = setTimeout(() => store.nextEnding(), Math.max(PANEL_MS, wordsIn(p.lines.map((l) => l.says)) * READ_MS_PER_WORD));
    const key = () => store.nextEnding();
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", key);
    };
  }, [store, props.at]);
  return (
    <RunScreen region="ending">
      <div data-ending-panel={p.panel} onClick={() => store.nextEnding()} style={{ position: "absolute", inset: 0, background: "var(--ink)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, cursor: "pointer" }}>
        <div style={{ position: "relative", width: "min(88%, calc((100vh - 160px) * 16 / 9))", aspectRatio: "16 / 9", border: "var(--stroke) solid var(--paper)" }}>
          <Art assetKey={p.panel.replace(".", "/")} act={props.act} fit="fill" />
          {p.panel === "panel.ledger" && <LedgerType />}
          <SetWords picture={p.panel.replace(".", "/")} fit="fill" />
        </div>
        {/* Up to two speakers on one picture, in order: the doorstep's Ida asks and Dot answers (story v3 7.4). Augie's
            narration (the court's line) reads plain under its picture, as the intro's panels read, with no quotes or name. */}
        {p.lines.length > 0 && (
          <div data-ending-lines={p.lines.length} style={{ display: "flex", gap: 36, alignItems: "flex-start" }}>
            {p.lines.map((l, k) =>
              l.narrated === true ? (
                <p key={k} className="serif" data-words="story" data-narrated="true" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.4 }}>
                  {l.says}
                </p>
              ) : (
                <blockquote key={k} className="serif" data-words="story" style={{ margin: 0, fontStyle: "italic", fontSize: "var(--fs-lg)", lineHeight: 1.4, borderLeft: "var(--stroke) solid var(--spot)", paddingLeft: 14 }}>
                  “{l.says}”
                  <footer className="kicker" style={{ fontStyle: "normal", marginTop: 6 }}>
                    {l.name.toUpperCase()}
                  </footer>
                </blockquote>
              ),
            )}
          </div>
        )}
      </div>
    </RunScreen>
  );
}

/** HP a case cost: what it was entered with, less what it closed with (before its rewards' heal); null in an old save. */
export function caseCost(l: CaseLine): number | null {
  return l.hpIn === null || l.hpClose === null ? null : Math.max(0, l.hpIn - l.hpClose);
}

/** A day of the run in words, for its tooltip: how each case ended, never on which turn (the owner: "I don't want a timer"). */
function dayWords(l: AccountLine): { readonly title: string; readonly line: string } {
  if (l.kind === "case") {
    const hp = l.hpIn === null || l.hpClose === null ? "" : l.hpIn === l.hpClose ? ` HP ${l.hpClose}.` : ` HP ${l.hpIn} to ${l.hpClose}.`;
    const how = l.result === "lost" ? "Augie went down." : `Closed${l.healed > 0 ? `, healed ${l.healed}` : ""}.`;
    return { title: `Day ${l.day}: ${l.beat ? "on the beat, " : ""}${l.name}`, line: `${how}${hp}` };
  }
  const parts: string[] = [];
  if (l.upgraded > 0) parts.push(`${l.upgraded} ${l.upgraded === 1 ? "card" : "cards"} upgraded`);
  if (l.bought > 0) parts.push(`${l.bought} bought`);
  if (l.removed > 0) parts.push(`${l.removed} removed`);
  const name = OFF_DUTY_LABEL[l.kind];
  const hp = l.hpIn !== null && l.hpOut !== null && l.hpOut !== l.hpIn ? `HP ${l.hpIn} to ${l.hpOut}.` : "";
  return { title: `Day ${l.day}: ${name.charAt(0)}${name.slice(1).toLowerCase()}`, line: [parts.join(", "), hp].filter((x) => x !== "").join(". ") || "A day off." };
}

/** One day of the account: a case's picture with its HP cost and heal, or a day off's symbol. */
function DayTile(props: { readonly l: AccountLine; readonly fatal: boolean; readonly act: number }) {
  const store = useStore();
  const l = props.l;
  const w = dayWords(l);
  const tip = useTip(w);
  if (l.kind !== "case") {
    return (
      <span {...tip} className="day-tile day-off" data-day-tile={l.day} data-what={l.kind} role="img" aria-label={`${w.title}. ${w.line}`}>
        <Fact sym={OFF_DUTY_SYM[l.kind]} tone="paper" size={26} focusable={false} tip={w} />
      </span>
    );
  }
  const id = Object.values(store.game.content.cases).find((c) => c.name === l.name)?.id ?? null;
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
  const [copied, setCopied] = useState(false);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "over") return null;
  const won = obs.screen.result === "won";
  const ending = obs.screen.ending;
  if (won && snap.endingShown < ending.length) return <EndingPanels panels={ending} at={snap.endingShown} act={obs.run.act} />;
  const run = obs.run;
  const account = runAccount(snap.journal, { startHp: store.game.content.economy.maxHp, lost: !won });
  const fatal = won ? null : ([...account].reverse().find((l) => l.kind === "case") ?? null);
  const cases = account.filter((l) => l.kind === "case" && l.result === "closed").length;
  // The ending panel shows once it is drawn (real art or a stand-in); its typeset placeholder says nothing the quote does not.
  const endingArt = (resolveAsset("panel/ending", run.act)?.status ?? "drawn") !== "drawn";
  return (
    <RunScreen region="over">
      <div className="over-grid">
        <section className="col" style={{ gap: 14, minHeight: 0 }}>
          {won && endingArt && (
            <div style={{ width: "100%", aspectRatio: "16 / 9", border: "var(--stroke) solid var(--paper)" }}>
              <Art assetKey="panel/ending" act={run.act} />
            </div>
          )}
          {won && !endingArt && (
            <span className="stamp-big spot" style={{ fontSize: "calc(var(--fs-xl) * 1.6)", marginBottom: 8 }}>
              CASE CLOSED
            </span>
          )}
          <h1 style={{ fontSize: "calc(var(--fs-title) * 0.9)", lineHeight: 0.95 }}>{won ? "The run is won." : "The run is lost."}</h1>
          {fatal !== null && fatal.kind === "case" && (
            <p className="serif" data-region="fatal" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.35 }}>
              Augie went down in {fatal.name} on day {fatal.day}.
            </p>
          )}
          {/* Room 9's win (R9): Strand's line and the count of tellings; Fenn's line is Act 2's card now. */}
          {won && (
            <blockquote className="serif" data-region="strand" style={{ margin: 0, fontStyle: "italic", fontSize: "var(--fs-lg)", lineHeight: 1.4, borderLeft: "var(--stroke) solid var(--spot)", paddingLeft: 14 }}>
              “{strandLine(snap.profile.runsPlayed)}”
              <footer className="kicker" style={{ fontStyle: "normal", marginTop: 6 }}>
                LT. ABEL STRAND
              </footer>
              <Shorthand />
            </blockquote>
          )}
          <div className="col" style={{ gap: 10, marginTop: "auto" }}>
            {snap.seed !== null && (
              <div className="row" style={{ alignItems: "center", gap: 10 }}>
                <span className="num" style={{ fontSize: "var(--fs-lg)" }} data-seed={snap.seed}>
                  SEED {snap.seed}
                </span>
                <button
                  type="button"
                  data-control="copy-seed"
                  onClick={() => {
                    void navigator.clipboard?.writeText(String(snap.seed)).then(() => setCopied(true), () => setCopied(false));
                  }}
                >
                  {copied ? "COPIED" : "COPY"}
                </button>
              </div>
            )}
            <button type="button" data-control="again" data-move-on="again" className="spot-fill btn-big" style={{ borderColor: "var(--spot)" }} onClick={() => store.fromTheTop(run.tuning?.name ?? null)}>
              {/* The owner, 2026-12-08 (BRIEF 5.17): the refrain begins again from the top, as Strand's statement does (story v3 7.5). */}
              {won ? "NEW RUN" : "AGAIN, FROM THE TOP"}
            </button>
            <button type="button" data-control="title" data-move-on="title" onClick={() => store.toTitle()}>
              TITLE
            </button>
          </div>
        </section>
        <section className="col over-right" style={{ gap: 18, minHeight: 0 }}>
          <div data-region="account" className="over-days" aria-label={`${cases} ${cases === 1 ? "case" : "cases"} closed`}>
            {account.map((l, i) => (
              <DayTile key={i} l={l} fatal={l === fatal} act={run.act} />
            ))}
          </div>
          <div className="over-deck" data-region="over-deck">
            <Fact sym="deck" n={run.deck.length} tone="paper" size={22} tip={{ title: `Your deck, ${run.deck.length} cards`, line: "As it stood at the end." }} />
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
