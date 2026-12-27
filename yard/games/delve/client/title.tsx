// The title: under the name its three things to start, REGULAR, HARD and TUTORIAL, each with a picture of what it leads to
// (skin/ways.ts), and CONTINUE over them while a run is saved (as asked, 2026-12-24: one press begins, and no page with a
// second START stands behind it). Which is lit, what a press does and what it asks first is the shell's (app/Starts.tsx);
// where all of it stands is the sheet's (skin/title-page.ts). What else the title holds stands small at its foot.

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Way as Start } from "../../../packages/shell/src/app/Starts.tsx";
import { StartLine, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { DealOffer, DealWall } from "../../../packages/shell/src/ui/Deals.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { Stressed } from "../../../packages/shell/src/ui/Stressed.tsx";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import type { Over } from "./skin/title-page.ts";
import { Speaker } from "./frame/speaker.tsx";

/** One of the three: its picture, and its word or the question it asks first on the plate. Its face is the picture's (blocks.ts). */
function Block({ way }: { readonly way: Start }) {
  return (
    <button {...way.button} className="display way" style={{ background: "none" }}>
      <i />
      <span aria-live="polite">{way.asking ? way.asks : way.word}</span>
    </button>
  );
}

/** On a phone, where a saved run's button stands in the place of his last runs: the marks that open a run he kept, once there is one. */
function KeptMarks() {
  const { shelf } = useStore(), kept = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs);
  return kept.length === 0 ? null : <LastRuns most={2} />;
}

export function TitlePage(props: { readonly box: DesignBox }) {
  const store = useStore(), { save, drawer } = useSnap().shell, { words } = store.game, phone = props.box.form === "phone";
  const { onward, regular, tutorial, ending, ...starts } = useStarts(), page = useRef<HTMLDivElement>(null);
  const deals = store.dealsNow(), runs = store.past.last.length > 0;
  // Where the wagers are laid out, one press opens their page and nothing is asked: that page says what is given up, and gives nothing up until he takes one.
  const hard: Start = (deals?.offered.length ?? 0) === 0 ? starts.hard : { ...starts.hard, button: { ...starts.hard.button, onClick: () => void store.send({ kind: "newRunPage", difficulty: "hard" }) } };

  // Enter presses the lit one while the keyboard is on nothing.
  useEffect(() => {
    const enter = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || e.defaultPrevented || drawer !== null || (document.activeElement ?? document.body) !== document.body) return;
      const lit = page.current?.querySelector<HTMLElement>("button[data-lit]");
      if (lit != null && lit.closest("[inert]") === null) lit.click();
    };
    addEventListener("keydown", enter);
    return () => removeEventListener("keydown", enter);
  }, [drawer]);

  const stale = save.kind === "stale" ? <SaveRefused save={save} /> : null;
  const past = runs ? (
    <div data-region="past">
      <StreakLine style={phone ? { fontSize: "var(--fs-sm)" } : undefined} />
      <LastRuns />
    </div>
  ) : null;
  const seeEnding = ending !== null && (
    <button {...ending.button} className="less">
      {ending.word}
    </button>
  );
  const over: Over = onward !== null ? "continue" : phone && (stale !== null || ending !== null) ? "small" : phone && runs ? "past" : "hook";
  return (
    <div ref={page} data-region="title" data-over={over} data-tip-clear="">
      <h1>{words.title}</h1>
      {onward !== null ? (
        <button {...onward.button} className="display goes-on">
          {onward.word}
          <StartLine way={onward} />
        </button>
      ) : (
        <div className="over">{over === "small" ? (stale ?? seeEnding) : over === "past" ? past : <p data-words="story"><Stressed line={words.hook ?? ""} /></p>}</div>
      )}
      <Block way={regular} />
      <Block way={hard} />
      {tutorial !== null && <Block way={tutorial} />}
      {/* As asked, 2026-12-24, word for word: what Hard does (words.starts). Under Regular nothing stands: how far UNDO goes is told in the wiki (BRIEF 5.196). */}
      {[regular, hard].map((way) => (
        <p key={way.id} data-does={way.id}>
          {way.rests}
        </p>
      ))}
      <div className="foot">
        <div className="told">
          {!phone && stale}
          {!phone && past}
          <RecordNotice holds style={{ maxWidth: "none", textAlign: "left" }} />
        </div>
        <div className="rest">
          {/* The mark that says what opens the wagers, until he has met one. */}
          {deals !== null && deals.offered.length === 0 && !deals.wall.some((m) => m.seen) && <DealWall />}
          {!phone && seeEnding}
          {phone && over !== "past" && <KeptMarks />}
          <SoundButton row className="less"><Speaker lies="plate" size={26} /></SoundButton>
          <TipButton words={SETTINGS_TIP} className="less" data-control="settings" onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
            SETTINGS
          </TipButton>
          <TipButton words={CREDITS_TIP} className="less" data-control="credits" onClick={() => store.send({ kind: "drawer", open: CREDITS_DRAWER })}>
            CREDITS
          </TipButton>
        </div>
      </div>
    </div>
  );
}

/**
 * The first page of a run on Hard for somebody the wagers are laid out for (game.ts `DealDress.Page`): a press on one, or on
 * the way with none, begins it. Until then a saved run is safe, and BACK and Escape lead to the title.
 */
export function WagersPage(props: { readonly box: DesignBox }) {
  const store = useStore(), phone = props.box.form === "phone", toTitle = () => void store.send({ kind: "title" });
  useEscape(toTitle, useSnap().shell.drawer === null);
  const back = (
    <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={toTitle}>
      BACK
    </TipButton>
  );
  const says = (
    <>
      <StreakLine difficulty="hard" />
      <GivesUp style={phone ? undefined : { fontSize: asText(20) }} />
    </>
  );
  return (
    <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: phone ? 8 : 18, padding: phone ? PHONE.edge : 24, boxSizing: "border-box" }}>
      {phone ? <div className="row" style={{ alignSelf: "stretch", gap: 10, alignItems: "center", flexWrap: "nowrap" }}>{back}{says}</div> : <><h2>{store.game.words.title}</h2>{says}</>}
      <DealOffer send={store.send} style={{ alignSelf: "stretch", ...(phone ? { flex: "0 1 calc(196px + 160px*var(--text-more, 0))", minHeight: 0 } : { minHeight: 280 }) }} />
      {!(phone && props.box.size.h < 330) && <DealWall />}
      {!phone && back}
    </div>
  );
}
