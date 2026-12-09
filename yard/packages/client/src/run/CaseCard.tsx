// The card before each case (office-and-city.md §7), replacing the black intro band: the case's place as a framed
// picture, a kicker (HARROW, 1931 · DAY 1 on the run's first case; ON THE BEAT when walked; else the day and the
// district), the case's name (ringed in red pencil for an elite, the boss's name under a boss case), its opening (why
// Augie is here, from the lead he followed), its steps in symbols and what it pays. The run's first case carries Act
// 1's call above it; a later act's call is in its office (rule 186). It holds for the intro beat, the run's first a
// little longer for the call's words; a press skips it, and the picture grows into the stage.

import type { ActNo, BeatView, GoalView } from "@yard/core";
import { noirCity, noirStory, openingFor } from "@yard/content-noir";
import type { Intro } from "../shared/app/store.ts";
import { firstCardCall } from "../shared/app/store.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Fact } from "./parts.tsx";
import { StoryLines } from "./hub/parts.tsx";
import "./style.ts";

function Goal(props: { readonly g: GoalView }) {
  const g = props.g;
  if (g.goal === "defeat") return <Fact sym="fist" tone="paper" size={20} focusable={false} tip={{ title: "Defeat", line: "Beat them to fill it." }} />;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
      {/* The symbol's name capitalized: "key A symbol..." read as a keyboard key to the tooltip's check, and threw on every
          case card with a key step (Act 2's cold open, which the seam's pin opens). */}
      {g.accepts.map((s, i) => (
        <Fact key={i} sym={s} tone="paper" size={20} focusable={false} tip={{ title: `${s.charAt(0).toUpperCase()}${s.slice(1)}`, line: "A symbol this step takes." }} />
      ))}
      <span className="num" style={{ marginLeft: 3 }}>
        {g.count}
      </span>
    </span>
  );
}

/** The case's steps in symbols (§7): each step's ways, "or" between ways, beats in order with an arrow, a beat's steps bracketed. */
export function StepsInSymbols(props: { readonly beats: readonly BeatView[] }) {
  return (
    <div className="steps" data-region="card-steps">
      {props.beats.map((b, i) => (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {i > 0 && <Fact sym="next" tone="paper" size={16} focusable={false} tip={{ title: "Then", line: "The next beat opens when this one is done." }} />}
          <span className={b.steps.length > 1 ? "together" : undefined}>
            {b.steps.map((s) => (
              <span key={s.key} className="step" data-card-step={s.key}>
                {s.goals.map((g, k) => (
                  <span key={k} style={{ display: "inline-flex", alignItems: "center" }}>
                    {k > 0 && <span aria-hidden="true" style={{ margin: "0 3px" }}>/</span>}
                    <Goal g={g} />
                  </span>
                ))}
              </span>
            ))}
          </span>
        </span>
      ))}
    </div>
  );
}

export function CaseCard(props: { readonly intro: Intro }) {
  const i = props.intro;
  const store = useStore();
  const snap = useSnap();
  const content = store.game.content;
  const enc = snap.encounter;
  const session = store.currentSession();
  const walked = session?.walked() ?? false;
  const followed = session?.followed() ?? null;
  const act = (snap.obs?.run.act ?? 1) as ActNo;
  const caseId = enc?.case.id ?? null;
  const def = caseId === null ? undefined : content.cases[caseId];
  const boss = enc?.enemies.find((e) => content.enemies[e.enemy]?.role === "boss") ?? null;
  const district = caseId === null ? null : (noirCity.where[caseId]?.district ?? null);
  const kicker = i.firstOfRun && act === 1 && i.day === 1 ? `${skin.title.place.toUpperCase()} · DAY ${i.day}` : walked ? `ON THE BEAT · DAY ${i.day}` : `DAY ${i.day}${district !== null ? ` · ${noirCity.districts[district].name.toUpperCase()}` : ""}`;
  const opening = caseId === null ? [] : openingFor(noirStory, caseId, followed?.lead ?? null);
  // Act 1 has no office before its cold open, so its call is on this card, the run's first, straight after the intro
  // (story v3 7.1; the owner, 2026-12-08, BRIEF 5.17: Ida asks the witness to read her the carbon that names him). A
  // later act's call is its office's first passage before the cold open's pin (rule 186), not on this card.
  const call = i.firstOfRun ? firstCardCall(act, i.day) : null;
  // The big type is the lead the player followed; the case it opens stands under it (hub look, defect 8: The Cigar Box
  // opened NINTH STREET SHAKEDOWN in the big type, which read as the wrong lead clicked).
  const leadTitle = followed === null ? null : (content.leads[followed.lead]?.title ?? null);
  const title = leadTitle ?? i.caseName;
  const caseUnder = leadTitle !== null && leadTitle.toLowerCase() !== i.caseName.toLowerCase() ? i.caseName : null;
  const picW = 880;
  const elite = def?.tier === "elite";
  return (
    <div data-region="intro" data-cover="true" className="case-card" aria-live="polite">
      <div className="inner" style={{ maxWidth: "calc(100% - 48px)" }}>
        <div className="pic" data-region="card-picture" style={{ width: picW, maxWidth: "52vw", aspectRatio: "16 / 9" }}>
          {def !== undefined && <Art assetKey={def.place.plate} act={act} fit="cover" />}
        </div>
        <div className="side" style={{ width: 460, maxWidth: "40vw" }}>
          <div className="kicker" data-kicker="true" style={{ fontSize: "var(--fs-md)", letterSpacing: "0.3em" }}>
            {kicker}
          </div>
          <h1 data-pencil={elite ? "true" : undefined} data-card-title={title}>
            {title}
            {elite && (
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ position: "absolute", inset: "-10px -14px", width: "calc(100% + 28px)", height: "calc(100% + 20px)", pointerEvents: "none" }} aria-hidden="true">
                <path d="M8 6 C 40 -2, 96 2, 96 20 C 96 38, 20 40, 4 26 C -2 14, 10 6, 30 2" fill="none" stroke="var(--mark)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
              </svg>
            )}
          </h1>
          {caseUnder !== null && (
            <div className="display case-of" data-case-of={caseUnder} style={{ fontSize: "var(--fs-lg)", letterSpacing: "var(--track-display)", opacity: 0.85 }}>
              {caseUnder}
            </div>
          )}
          {boss !== null && (
            <div className="display" style={{ fontSize: "var(--fs-xl)" }}>
              {boss.cast ?? boss.name}
            </div>
          )}
          {call !== null && (
            <p className="call" data-call="true" data-words="story">
              <StoryLines lines={call} />
            </p>
          )}
          {opening.length > 0 && (
            <p className="opening" data-words="story" data-opening="true">
              <StoryLines lines={opening} />
            </p>
          )}
          {enc !== null && <StepsInSymbols beats={enc.beats} />}
          {followed !== null && followed.pays[0] !== undefined && (
            <div className="pays" data-region="card-pays">
              <Fact sym="coin" n={followed.pays[0].gold} tone="paper" size={22} focusable={false} tip={{ title: `${followed.pays[0].gold} gold`, line: "Paid when the case closes." }} />
              {/* An elite's own card joins its take (rule 100, the one tuning, 2026-12-08): still a card to pick. */}
              {(followed.pays[0].card || followed.pays[0].takes.length > 0) && <Fact sym="gift" tone="paper" size={22} focusable={false} tip={{ title: "A card", line: "Pick a card when the case closes." }} />}
              {followed.pays[0].relic && <Fact sym="relic" tone="paper" size={22} focusable={false} tip={{ title: "A relic", line: "The case pays a relic as well." }} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
