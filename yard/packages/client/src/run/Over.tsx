// The end of a run (SPEC §7.8), read by eye (screen R4, 2026-12-05): the
// result and one line of story (the Ragman's last words on a win, where Augie
// went down on a loss); the run as a row of days, each case its picture with
// what it cost in HP (the heart and a minus) and what its close healed, a lost
// one struck, each day off its symbol, every word of it in the tooltips; the
// deck as its cards' names and symbols; the relics as emblems; the seed with
// COPY. AGAIN, FROM THE FOUR DOLLARS starts a new run at the same difficulty;
// a won run offers NEW RUN. The old account was a table of 164 to 170 words
// (screen look 3).
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (no continue after a loss).

import { useState } from "react";
import type { CardView } from "@yard/core";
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

/** Story bible part 2 §5, Act 1's twist: Silas Fenn's last words, the Act 1 win's closing line. */
const FENN = "That book ain't worth what they paid. Somebody up the Hill wants it back bad.";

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
          {won && run.act === 1 && (
            <blockquote className="serif" style={{ margin: 0, fontStyle: "italic", fontSize: "var(--fs-lg)", lineHeight: 1.4, borderLeft: "var(--stroke) solid var(--spot)", paddingLeft: 14 }}>
              “{FENN}”
              <footer className="kicker" style={{ fontStyle: "normal", marginTop: 6 }}>
                SILAS FENN, THE RAGMAN
              </footer>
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
            <button type="button" data-control="again" className="spot-fill btn-big" style={{ borderColor: "var(--spot)" }} onClick={() => store.newRun(run.difficulty)}>
              {won ? "NEW RUN" : "AGAIN, FROM THE FOUR DOLLARS"}
            </button>
            <button type="button" data-control="title" onClick={() => store.toTitle()}>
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
