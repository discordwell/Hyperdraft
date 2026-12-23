// The page where a run begins: the shell's own (packages/shell/src/app/NewRun.tsx) in its order, with what each setting does
// written under it. (A critic of ten games, 2026-12-23: what Hard does is said in a line of its own, not only to one who
// points at it.) No deals and no wall: Pelagic has none.

import { useState } from "react";
import type { Difficulty } from "../../../packages/shell/src/game.ts";
import { HowHard, RecordNotice, Tunings, difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { GivesUp, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Picture } from "./scenes.tsx";
import { ART } from "./shape.tsx";

const SETTINGS: readonly Difficulty[] = ["regular", "hard"];

/** How wide the story's bubble is, by form, and its rim. */
const RIM = 3;
const BUBBLE = { desk: 112, phone: 62 } as const;

/** What the story opens from: its first picture in a bubble, alive there as in the story. It stands in place of the shell's own button for it, which the page then does not draw (title.tsx). */
function Story(props: { readonly form: keyof typeof BUBBLE }) {
  const store = useStore();
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const d = BUBBLE[props.form], inside = d - 2 * RIM;
  return (
    <TipButton words={{ title: "The story", line: "Shows how it begins." }} data-control="story" onClick={() => store.openIntro()}>
      <span data-bubble="" aria-hidden="true" style={{ width: d, height: d, borderWidth: RIM }}>
        <Picture picture={ART.intro(1)} w={inside} h={inside} high={0.5} still={still} />
      </span>
      THE STORY
    </TipButton>
  );
}

export function Begin() {
  const store = useStore();
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(useSnap().shell.variant);
  const phone = useForm() === "phone";
  const high = useDesignBox()?.size.h ?? 0;
  return (
    <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: !phone ? 18 : high < 360 ? 6 : 12, padding: phone ? PHONE.edge : 24, boxSizing: "border-box" }}>
      <h2 style={{ fontSize: "var(--fs-xl)" }}>{store.game.words.title}</h2>
      <HowHard difficulty={difficulty} onPick={setDifficulty} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: phone ? 14 : 28, width: phone ? 360 : 470, maxWidth: "100%" }}>
        {SETTINGS.map((d) => (
          <p key={d} data-says={d} onClick={() => setDifficulty(d)} style={{ margin: 0, textAlign: d === "regular" ? "right" : "left", textWrap: "balance", fontSize: phone ? "var(--fs-sm)" : 17, lineHeight: 1.35, color: "var(--paper)", opacity: d === difficulty ? 1 : 0.62 }}>
            {difficultyLine(store.game.words, d)}
          </p>
        ))}
      </div>
      <StreakLine difficulty={difficulty} />
      <Tunings variant={variant} onPick={setVariant} />
      <RecordNotice style={phone ? undefined : { fontSize: 16, maxWidth: 480 }} />
      <GivesUp />
      <div data-tip-clear="" className="row" style={{ gap: 10, position: "relative" }}>
        <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => store.send({ kind: "title" })}>
          BACK
        </TipButton>
        <TipButton words={{ title: "Start", line: `Begin the run on ${difficulty === "hard" ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" onClick={() => store.send({ kind: "newRun", difficulty, variant })}>
          START
        </TipButton>
        {store.story && <Story form={phone ? "phone" : "desk"} />}
      </div>
    </div>
  );
}
