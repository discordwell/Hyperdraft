// The title and the page a run starts from. The name climbs out of itself once, as the page opens: what is left behind is
// the outline, a size smaller.

import type { ReactNode } from "react";
import { useState } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { RecordNotice, difficultyLine } from "../../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty } from "../../../../packages/shell/src/game.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { PICTURES } from "../stage/pictures.ts";
import type { Props } from "./page.tsx";
import { sized } from "./page.tsx";

const HER = PICTURES["hero/idle"]?.url;

function Front(props: { readonly box: Props["box"]; readonly region: string; readonly small?: boolean; readonly children: ReactNode }) {
  const { title } = useStore().game.words;
  return (
    <div className="m-page m-front" data-form={props.box.form} data-region={props.region} data-small={props.small === true ? "" : undefined} style={sized(props.box)}>
      {HER !== undefined && (
        <div className="m-her" aria-hidden="true">
          <img className="m-shade" src={HER} alt="" draggable={false} />
          <img src={HER} alt="" draggable={false} />
        </div>
      )}
      <h1 className="m-name" aria-label={title}>
        <span className="m-name-cast" aria-hidden="true">{title}</span>
        <span className="m-name-new" aria-hidden="true">{title}</span>
      </h1>
      <div className="m-side">{props.children}</div>
    </div>
  );
}

export function Title({ box, model, send }: Props) {
  const { hook } = useStore().game.words;
  const { save } = model.shell;
  const go = save.kind === "ok";
  return (
    <Front box={box} region="title">
      {hook !== null && <p className="m-hook">{hook}</p>}
      <nav>
        {go && (
          <TipButton words={{ title: "Continue", line: "Go back to your run, where you left it." }} data-control="continue" data-move-on="continue" className="m-way m-main" onClick={() => send({ kind: "continue" })}>
            Continue
          </TipButton>
        )}
        <TipButton words={{ title: "New run", line: "Choose how hard, then start." }} data-control="new-run" data-move-on="new-run" className={go ? "m-way" : "m-way m-main"} onClick={() => send({ kind: "newRunPage" })}>
          New run
        </TipButton>
        <TipButton words={SETTINGS_TIP} data-control="settings" className="m-way" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
          Settings
        </TipButton>
        <TipButton words={RULES_TIP} data-control="rules" className="m-way" onClick={() => openWiki()}>
          Rules
        </TipButton>
      </nav>
      <div className="m-before">
        <StreakLine />
        <LastRuns />
      </div>
      {save.kind === "stale" && <SaveRefused save={save} />}
    </Front>
  );
}

function Pick(props: { readonly name: string; readonly line: string; readonly on: boolean; readonly setting: string; readonly onPick: () => void }) {
  const tip = useTip({ title: props.name, line: props.line }, { focusable: false });
  return (
    <button type="button" {...tip} role="radio" aria-checked={props.on} aria-label={`${props.name}: ${props.line}`} data-setting={props.setting} data-on={props.on ? "" : undefined} className="m-pick" onClick={props.onPick}>
      <b>{props.name}</b>
      <span>{props.line}</span>
    </button>
  );
}

const WAYS: readonly { readonly v: Difficulty; readonly name: string }[] = [{ v: "regular", name: "Regular" }, { v: "hard", name: "Hard" }];

export function NewRun({ box, model, send }: Props) {
  const store = useStore();
  const { variants } = store.game.engine;
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(model.shell.variant);
  return (
    <Front box={box} region="new-run" small>
      <div role="radiogroup" aria-label="Difficulty" className="m-picks">
        {WAYS.map((d) => (
          <Pick key={d.v} name={d.name} line={difficultyLine(store.game.words, d.v)} on={difficulty === d.v} setting={`difficulty-${d.v}`} onPick={() => setDifficulty(d.v)} />
        ))}
      </div>
      {store.inTuning && variants.length > 1 && (
        <div role="radiogroup" aria-label="Tuning" className="m-picks">
          {variants.map((v) => (
            <Pick key={v.name} name={v.title} line="The game as it is tuned this way." on={variant === v.name} setting={`variant-${v.name}`} onPick={() => setVariant(v.name)} />
          ))}
        </div>
      )}
      <nav>
        <TipButton words={{ title: "Start", line: `A new run on ${difficulty === "hard" ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" className="m-way m-main" onClick={() => send({ kind: "newRun", difficulty, variant })}>
          Start
        </TipButton>
        <TipButton words={{ title: "Back", line: "Back to the title." }} data-control="back" className="m-way" onClick={() => send({ kind: "title" })}>
          Back
        </TipButton>
      </nav>
      <div className="m-before">
        <StreakLine difficulty={difficulty} />
        {model.shell.save.kind === "ok" && <GivesUp />}
        {store.recordNotice && <RecordNotice />}
      </div>
    </Front>
  );
}
