// The title and the page a run starts from: one leaf, on which only the words change. The name climbs out of itself once,
// as the game opens: what is left behind is the outline, a size smaller.

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../../packages/shell/src/app/going-on.ts";
import { RecordNotice, difficultyLine } from "../../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, Rect } from "../../../../packages/shell/src/game.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { Falls } from "../book/Falls.tsx";
import { Brings } from "../book/Painting.tsx";
import { GROUNDS } from "../book/pictures.ts";
import { OPENS, urlsOf } from "../stage/ahead.ts";
import { PICTURES } from "../stage/pictures.ts";
import type { Props } from "./page.tsx";
import { Figures, bossesOf, painted } from "./figures.tsx";
import { PLATES } from "./pictures.ts";
import { Picture, onPhone, sized, unitOf } from "./page.tsx";

/** Where the great picture stands on the first page and on the last. */
export function frontAt(box: Props["box"]): Rect {
  const phone = onPhone(box), u = phone ? 1 : unitOf(box), x = phone ? 0.52 * box.size.w : 850 * u, edge = (phone ? 8 : 26) * u;
  return { x, y: edge, w: box.size.w - x - edge, h: box.size.h - 2 * edge };
}

/** What this page and the first ones after it bring in small: she and the wood here, the story's first picture, whoever stands in the first fight, and the bosses one of whom the first map has in its crown. The order she is painted in is in the script. */
const FIRST: readonly (readonly [url: string, px: number])[] = [
  [GROUNDS["ground/hanger-wood"]!, 300], ...painted("her", "hero/idle").map((f) => [f.url, 200] as const), [PLATES["scene/open-1"]!, 340],
  ...OPENS.flatMap((name) => urlsOf(name).filter((url) => url !== PICTURES[name]!.order).map((url) => [url, 120] as const)),
  ...bossesOf(1).map((f) => [f.url, 72] as const),
];

/** The name has climbed out of itself since the game was opened. */
let climbed = false;

function Front(props: { readonly box: Props["box"]; readonly region: string; readonly children: ReactNode }) {
  const { title } = useStore().game.words, { box } = props, phone = onPhone(box), u = phone ? 1 : unitOf(box);
  const [climbs] = useState(!climbed);
  useEffect(() => { climbed = true; }, []);
  return (
    <div className="m-page m-front" data-form={props.box.form} data-region={props.region} style={sized(props.box)}>
      <Picture figures={painted("her", "hero/idle")} field="gold" ground="ground/hanger-wood" at={frontAt(box)} k={phone ? 0.5 : 1} clear={(phone ? 24 : 120) * u} stand={(of, room) => <Figures of={of} room={room} breathes />} over={(room) => <Falls ground="ground/hanger-wood" free={[[0, 0.2 * room.w], [0.84 * room.w, room.w]]} />} />
      <h1 className="m-name" aria-label={title}>
        <span className="m-name-cast" aria-hidden="true">{title}</span>
        <span className="m-name-new" data-climbs={climbs ? "" : undefined} aria-hidden="true">{title}</span>
      </h1>
      <div className="m-side">{props.children}</div>
      <Brings of={FIRST} />
    </div>
  );
}

const Rules = () => (
  <TipButton words={RULES_TIP} data-control="rules" className="m-way" onClick={() => openWiki()}>
    Rules
  </TipButton>
);

export function Title({ box, model, send }: Props) {
  const { hook } = useStore().game.words;
  const { save } = model.shell;
  const going = goingOn(save), first = going?.first === true;
  const onward = going !== null && (
    <button type="button" data-control="continue" data-move-on="continue" className={first ? "m-way m-main" : "m-way"} onClick={() => send({ kind: "continue" })}>
      {going.words.title}
      <GoesOn going={going} />
    </button>
  );
  return (
    <Front box={box} region="title">
      {hook !== null && <p className="m-hook">{hook}</p>}
      <nav>
        {first && onward}
        <button type="button" data-control="new-run" data-move-on="new-run" className={first ? "m-way" : "m-way m-main"} onClick={() => send({ kind: "newRunPage" })}>
          New run
        </button>
        {!first && onward}
        <TipButton words={SETTINGS_TIP} data-control="settings" className="m-way" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
          Settings
        </TipButton>
        <Rules />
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
    <Front box={box} region="new-run">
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
        <button type="button" data-control="start" data-move-on="start" className="m-way m-main" onClick={() => send({ kind: "newRun", difficulty, variant })}>
          Start
        </button>
        <button type="button" data-control="back" className="m-way" onClick={() => send({ kind: "title" })}>
          Back
        </button>
        <Rules />
        {/* Our word for the shell's own, which this page hides (style.ts `page-rules`): where a run has been played the next does not open with it. */}
        {store.story && (
          <TipButton words={{ title: "The story", line: "Shows how it begins." }} data-control="story" className="m-way" onClick={() => store.openIntro()}>
            The story
          </TipButton>
        )}
      </nav>
      <div className="m-before">
        <StreakLine difficulty={difficulty} />
        {model.shell.save.kind === "ok" && <GivesUp />}
        {store.recordNotice && <RecordNotice />}
      </div>
    </Front>
  );
}
