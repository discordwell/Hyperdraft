// The end of a run (SPEC §7.8): the result, then a short account from the
// journal: the act and day reached and, for a loss, the case and turn that
// ended it; each day's case with the turn it closed on and the HP it was
// entered and left with, and each off-duty day; the deck and the relics as
// they stood; the seed with COPY. AGAIN, FROM THE FOUR DOLLARS starts a new
// run at the same difficulty; a won run offers NEW RUN.
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (no continue after a loss).

import { useState } from "react";
import type { CardView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import type { AccountLine } from "./account.ts";
import { OFF_DUTY_LABEL, runAccount } from "./account.ts";
import { RunScreen } from "./parts.tsx";

/** Story bible part 2 §5, Act 1's twist: Silas Fenn's last words, the Act 1 win's closing line. */
const FENN = "That book ain't worth what they paid. Somebody up the Hill wants it back bad.";

/** HP in and out: a case's out is the HP it closed with, before its rewards' heal. */
function hpText(l: AccountLine): string {
  const out = l.kind === "case" ? l.hpClose : l.hpOut;
  if (l.hpIn === null || out === null) return "";
  return l.hpIn === out ? `HP ${out}` : `HP ${l.hpIn} to ${out}`;
}

function whatText(l: AccountLine): { readonly name: string; readonly result: string } {
  if (l.kind === "case") {
    const turn = l.turn === null ? "" : ` on turn ${l.turn}`;
    const healed = l.healed > 0 ? `, healed ${l.healed}` : "";
    return { name: `${l.beat ? "On the beat: " : ""}${l.name}`, result: l.result === "lost" ? `went down${turn}` : `closed${turn}${healed}` };
  }
  const parts: string[] = [];
  if (l.upgraded > 0) parts.push(`${l.upgraded} ${l.upgraded === 1 ? "card" : "cards"} upgraded`);
  if (l.bought > 0) parts.push(`${l.bought} bought`);
  if (l.removed > 0) parts.push(`${l.removed} removed`);
  const name = OFF_DUTY_LABEL[l.kind];
  return { name: name.charAt(0) + name.slice(1).toLowerCase(), result: parts.join(", ") };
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
  const actName = store.game.content.acts.find((a) => a.act === run.act)?.name ?? "";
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
          <div className="num" style={{ fontSize: "var(--fs-xl)" }}>
            {won ? `ACT ${run.act} COMPLETE.` : `ACT ${run.act}, ${actName.toUpperCase()}. DAY ${run.day}.`}
          </div>
          {fatal !== null && fatal.kind === "case" && (
            <p className="serif" data-region="fatal" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.35 }}>
              Augie went down in {fatal.name}
              {fatal.turn === null ? "" : `, on turn ${fatal.turn}`}.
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
          <div className="kicker">
            {cases} {cases === 1 ? "CASE" : "CASES"} CLOSED · {run.difficulty === "hard" ? "HARD" : "REGULAR"}
          </div>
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
        <section className="col" style={{ gap: 16, minHeight: 0 }}>
          <div className="report" data-region="account" style={{ flex: "0 1 auto", overflowY: "auto" }}>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <h2 style={{ fontSize: "var(--fs-xl)" }}>THE ACCOUNT</h2>
              <span className="kicker">AS AUGIE TELLS IT</span>
            </div>
            <table>
              <tbody>
                {account.map((l, i) => {
                  const w = whatText(l);
                  return (
                    <tr key={i} data-fatal={l === fatal ? "true" : undefined}>
                      <td className="k">DAY {l.day}</td>
                      <td>{w.name}</td>
                      <td>{w.result}</td>
                      <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>{hpText(l)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="over-bottom">
            <div className="col" style={{ gap: 6, minWidth: 0 }}>
              <h3>
                DECK {run.deck.length}
              </h3>
              <ul className="deck-list" style={{ margin: 0, padding: 0 }}>
                {grouped(run.deck).map((g) => (
                  <li key={`${g.card.card}${g.card.upgraded}`}>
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
            <div className="col" style={{ gap: 6, minWidth: 0 }}>
              <h3>RELICS {run.relics.length}</h3>
              {run.relics.length === 0 ? (
                <span className="serif">None.</span>
              ) : (
                run.relics.map((r) => (
                  <div key={r.relic} className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }} data-relic-id={r.relic}>
                    <span style={{ width: 28, height: 28, flex: "none" }}>
                      <Art assetKey={`relic/${r.relic}`} act={run.act} fit="contain" />
                    </span>
                    <span className="serif" style={{ fontSize: "var(--fs-sm)" }}>
                      <b>{r.name}.</b> {r.text}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </RunScreen>
  );
}
