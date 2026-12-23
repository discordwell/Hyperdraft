// NEW RUN, then REGULAR or HARD (SPEC §7.9). The seed is the client's to pick;
// the test hooks take seeds (§14). With a run in progress, the screen says the
// new run replaces it (the save has one slot, §3.5). The words build (BUILD-WORDS
// W10, 2026-12-09; first-run.new.md screen 2): no heading and no quotation, since
// the title's NEW RUN was just pressed; what a run starts with is a heart, a coin
// and the deck with their numbers, each named by its tooltip's title; under HARD,
// a line of what it does (hard-does.ts), for nobody points at a button to learn
// that; the record notice shows before a profile's first run only.
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (Room 9 after a death says so; the heart's tooltip on the
// run bar did, and the words table cut it with the screen's other lines).
//
// The variant (BUILD.md V1; owner 2026-12-06, BRIEF 5.11: "let me play both the loose and the extra loose ones"): the
// game's variants side by side above REGULAR and HARD, loose first, each its title with its sentence as a tooltip; the
// page's `?variant=` preselects one. The run's start numbers are the chosen variant's. A game with one tuning shows no
// choice: the first game since 2026-12-08 (the owner, BRIEF 5.19: "we shouldn't have two selectors for 'sort of more
// powerful' and 'even more powerful' ... I like the regular and hard selections").

import type { CSSProperties, ReactNode } from "react";
import type { Difficulty, TuningName } from "@yard/core";
import { variantsOf, withNamedTuning } from "@yard/core";
import { RECORD_NOTICE } from "@yard/protocol";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { givesUpWords } from "../shared/session/past.ts";
import { slotEnvelope } from "../shared/session/save.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { openWiki } from "../shared/wiki/store.ts";
import { Fact } from "./parts.tsx";
import { hardDoes } from "./hard-does.ts";
import { Tally } from "./Streak.tsx";
import { Folder } from "./Bench.tsx";
import { frontChoice } from "./TitlePage.tsx";
import { useForm } from "../shared/layout/phone.ts";

/** One variant on the new-run screen: its title, its sentence as a tooltip, lit when chosen. */
function VariantOption(props: { readonly name: TuningName; readonly title: string; readonly about: string; readonly chosen: boolean; readonly onChoose: () => void }) {
  const tip = useTip({ page: null, title: props.title, line: props.about });
  return (
    <button
      type="button"
      role="radio"
      aria-checked={props.chosen}
      {...tip}
      data-control={`variant-${props.name}`}
      data-variant={props.name}
      data-chosen={props.chosen ? "true" : undefined}
      onClick={props.onChoose}
      // Chosen is paper on the ink, apart from the spot fill of the difficulty he played last.
      style={{ flex: 1, padding: "8px 12px", fontSize: "var(--fs-lg)", whiteSpace: "nowrap", ...(props.chosen ? { background: "var(--paper)", color: "var(--on-paper)", borderColor: "var(--paper)" } : {}) }}
    >
      {props.title.toUpperCase()}
    </button>
  );
}

/** What pressing REGULAR or HARD loses: the run in the save's one slot. */
function Replaces(props: { readonly children: ReactNode }) {
  return (
    <p className="serif" data-region="replaces" style={{ margin: 0, fontSize: "var(--fs-sm)", borderLeft: "var(--stroke) solid var(--spot)", paddingLeft: 10 }}>
      {props.children}
    </p>
  );
}

/** What NEW RUN offers, on the title's page under its name (Title.tsx). */
export function NewRunMenu() {
  const phone = useForm() === "phone";
  const store = useStore();
  const snap = useSnap();
  const slot = slotEnvelope(snap.save);
  const env = slot !== null && slot.state.screen.screen !== "over" ? slot : null;
  const gone = store.givesUp();
  const costs = gone === null ? null : givesUpWords(gone.difficulty, gone.ends);
  const variants = variantsOf(store.pageGame);
  // The start's numbers as the chosen variant sets them.
  const game = snap.variant === null ? store.pageGame : withNamedTuning(store.pageGame, snap.variant);
  const economy = game.content.economy;
  const deck = game.content.starterDeck.length;
  const does = hardDoes(game.content);
  const hard = useTip({ page: "t:hard", title: "Hard", line: does.rest, below: true });
  // The lit one is what he played last (two runs by hand, 2026-12-22, F47).
  const last = snap.past.last[0]?.difficulty ?? "regular";
  const option = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "12px 18px", textAlign: "left", fontSize: "calc(var(--fs-xl) * 1.3)" } as const;
  const choice = (d: Difficulty, more: CSSProperties = {}) => (phone ? { className: d === last ? "spot-fill" : undefined, style: { ...option, ...more, ...(d === last ? { borderColor: "var(--spot)" } : {}) } } : frontChoice(d === last));
  const record = store.recordNotice && (
    <p className="serif" data-region="record-notice" style={{ margin: 0, fontSize: phone ? "var(--fs-sm)" : undefined }}>
      {RECORD_NOTICE}
    </p>
  );
  return (
    <div {...(phone ? { className: "col", style: { gap: 14, marginTop: "auto", maxWidth: 400 } } : { className: "front-menu" })}>
      {/* Once, before this profile's first run, where the page records (docs/yard/site/DESIGN.md 4.4; BUILD-WORDS W10): over
          the choices at a desk, which stand from the foot up, so they are where they were on a later visit. */}
      {!phone && record}
      {env !== null && (
        <Replaces>
          <Words text={`A new run throws away the one you're on: Act ${env.state.run.act}, day ${env.state.run.day}, HP ${env.state.run.hp} of ${env.state.run.maxHp}.${costs === null ? "" : ` ${costs}`}`} />
        </Replaces>
      )}
      {/* A saved run this build can't open is still in the slot, and the new run takes its place (the hosted phone build,
          2026-12-20: NEW RUN over one gave no warning). */}
      {snap.save.kind === "stale" && <Replaces>A new run throws away your saved one, which this version can't open.</Replaces>}
      {/* What the run starts with, over the choice that starts it. */}
      <div className="row new-run-start" style={{ gap: 18, alignItems: "center" }}>
        <Fact sym="heart" n={economy.maxHp} tone="paper" size={24} tip={{ page: "t:hp", title: `${economy.maxHp} HP`, line: "" }} />
        <Fact sym="coin" n={economy.startGold} tone="paper" size={24} tip={{ title: `${economy.startGold} gold`, line: "" }} />
        <Fact sym="deck" n={deck} tone="paper" size={24} tip={{ page: "t:deck", title: `${deck} cards`, line: "" }} />
      </div>
      {variants.length > 1 && (
        <div role="radiogroup" aria-label="Game version" data-region="variants" className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
          {variants.map((v) => (
            <VariantOption key={v.name} name={v.name} title={v.title} about={v.about} chosen={snap.variant === v.name} onChoose={() => store.chooseVariant(v.name)} />
          ))}
        </div>
      )}
      <button type="button" data-control="regular" {...choice("regular")} onClick={() => store.startRun("regular")}>
        REGULAR
        <Tally n={snap.past.streaks.regular.now} />
      </button>
      <div className="row" style={{ gap: 10, alignItems: "stretch", flexWrap: "nowrap" }}>
        <button type="button" {...hard} data-control="hard" {...choice("hard", { flex: 1 })} onClick={() => store.startRun("hard")}>
          HARD
          <Tally n={snap.past.streaks.hard.now} />
        </button>
        {/* "?" and not RULES: the variants' two buttons took NEW RUN to 41 words, over its 40 (words.ts RUN_TARGETS). */}
        <button type="button" data-control="hard-rules" aria-label="What Hard changes" onClick={() => openWiki("t:hard")} {...(phone ? { style: { flex: "none" } } : frontChoice(false, true))}>
          ?
        </button>
      </div>
      <p className="serif hard-does" data-region="hard-does" style={{ margin: 0, ...(phone ? { fontSize: "var(--fs-sm)" } : {}) }}>
        <Words text={does.line} />
      </p>
      <Folder />
      {/* On a phone its room is kept on later visits, hidden, so the buttons stand where they stood: the words build's screen
          look (2026-12-09) found every button 60 px higher on the second visit, the same click landing on the start row. */}
      {phone && (record || <div aria-hidden="true" data-record-room="true" className="serif" style={{ margin: 0, fontSize: "var(--fs-sm)", height: "2.9em" }} />)}
      <button type="button" data-control="back" onClick={() => store.toTitle()} {...(phone ? { style: { alignSelf: "flex-start" } } : frontChoice(false, true))}>
        BACK
      </button>
    </div>
  );
}
