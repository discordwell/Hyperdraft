// Study (SPEC §7.5): each card Study can upgrade, as a pair, its face now and
// its upgraded face from `upgrades`, with the upgraded text's changed words
// underlined in the spot (a word diff, SPEC §3.2 rule 1) and UPGRADE under
// it. A card upgraded this visit takes a "+" stamp. DONE STUDYING sends
// finishStudy, and says how many upgrades go unused.

import type { CardView } from "@yard/core";
import { actionKey } from "@yard/core";
import type { JournalEntry } from "../shared/session/journal.ts";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import { changedWords } from "./account.ts";
import { RunScreen } from "./parts.tsx";

/** The uids upgraded since the visit began: upgrade entries after the journal's last Study. */
export function upgradedThisVisit(journal: readonly JournalEntry[], deck: readonly CardView[]): readonly CardView[] {
  const start = journal.findLastIndex((e) => e.key === actionKey({ t: "offDuty", what: "study" }));
  if (start < 0) return [];
  const keys = new Set(journal.slice(start + 1).map((e) => e.key));
  return deck.filter((c) => keys.has(actionKey({ t: "upgrade", card: c.uid })));
}

function Diff(props: { readonly now: CardView; readonly up: CardView }) {
  const words = changedWords(props.now.text, props.up.text);
  return (
    <div className="diff" aria-label={`Upgraded: ${props.up.text}`}>
      {props.now.cost !== props.up.cost && (
        <span className="changed display" style={{ marginRight: 8 }}>
          COST {props.up.cost}
        </span>
      )}
      {words.map((w, i) => (
        <span key={i}>
          {w.changed ? <u>{w.word}</u> : w.word}{" "}
        </span>
      ))}
    </div>
  );
}

export function Study() {
  const snap = useSnap();
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "study") return null;
  const s = obs.screen;
  const act = obs.run.act;
  const deck = new Map<number, CardView>(obs.run.deck.map((c) => [c.uid, c]));
  const done = upgradedThisVisit(snap.journal, obs.run.deck);
  return (
    <RunScreen region="study">
      <div className="col" style={{ position: "absolute", inset: 0, gap: 0 }}>
        <header className="row" style={{ alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: "var(--stroke-hair) solid var(--paper)", flexWrap: "nowrap" }}>
          <div className="row" style={{ alignItems: "baseline", gap: 18 }}>
            <h1 style={{ fontSize: "calc(var(--fs-xl) * 1.5)" }}>STUDY</h1>
            <span className="num spot" style={{ fontSize: "var(--fs-xl)" }} data-left={s.left}>
              {s.left} {s.left === 1 ? "UPGRADE" : "UPGRADES"} LEFT
            </span>
            <span className="serif" style={{ fontStyle: "italic" }}>
              Each pair is a card now and the same card upgraded.
            </span>
          </div>
          <ActionButton actionKey={keyOf(obs, "finishStudy")} className="btn-big">
            {s.left > 0 ? `DONE. ${s.left} UPGRADE${s.left === 1 ? "" : "S"} UNUSED.` : "DONE STUDYING"}
          </ActionButton>
        </header>
        <div className="study-grid">
          {done.map((c) => (
            <div key={`done${c.uid}`} className="pair" data-card-uid={c.uid} data-done="true">
              <div className="pair-faces" style={{ position: "relative", alignSelf: "center" }}>
                <CardFace face={c} act={act} size="compact" />
                <span className="plus-stamp" aria-label="Upgraded">
                  +
                </span>
              </div>
              <div className="kicker" style={{ textAlign: "center" }}>
                UPGRADED THIS VISIT
              </div>
            </div>
          ))}
          {s.upgrades.map((up) => {
            const now = deck.get(up.uid);
            if (now === undefined) return null;
            return (
              <div key={up.uid} className="pair" data-card-uid={up.uid}>
                <div className="pair-faces">
                  <CardFace face={now} act={act} size="compact" />
                  <span className="pair-arrow" aria-hidden="true">
                    ›
                  </span>
                  <CardFace face={up} act={act} size="compact" />
                </div>
                <Diff now={now} up={up} />
                <ActionButton actionKey={keyOf(obs, "upgrade", (a) => a.card === up.uid)}>UPGRADE {now.name.toUpperCase()}</ActionButton>
              </div>
            );
          })}
        </div>
      </div>
    </RunScreen>
  );
}
