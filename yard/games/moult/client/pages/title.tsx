// The title, and all there is to start on it (the owner, 2026-12-24: "every game should have a "Regular" and a "Hard"
// difficulty options, as well as a tutorial that you can click on"): one press begins the run. Where one is saved
// Continue comes first, and the two ask for a second press. The name climbs out of itself once, as the game opens: what
// is left behind is the outline, a size smaller.

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { RecordNotice } from "../../../../packages/shell/src/app/NewRun.tsx";
import type { Way } from "../../../../packages/shell/src/app/Starts.tsx";
import { StartLine, useStarts } from "../../../../packages/shell/src/app/Starts.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { SETTINGS_TIP, WIKI_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { Falls } from "../book/Falls.tsx";
import { Brings } from "../book/Painting.tsx";
import { GROUNDS } from "../book/pictures.ts";
import { wornNow } from "../pack.tsx";
import { shellWaiting } from "../shells.ts";
import { OPENS, urlsOf } from "../stage/ahead.ts";
import { PICTURES } from "../stage/pictures.ts";
import { Paraph } from "./choice.tsx";
import { Slip } from "./entry.tsx";
import type { Props } from "./page.tsx";
import { Figures, bossesOf, painted } from "./figures.tsx";
import { PLATES } from "./pictures.ts";
import { Picture, onPhone, sized, unitOf } from "./page.tsx";
import { OnTitle, dyeOn, herIn } from "./shells.tsx";
import { Trumpet } from "./trumpet.tsx";

/** Where the great picture stands. `noted`: with a line of words beneath it. */
function frontAt(box: Props["box"], noted: boolean): Rect {
  const phone = onPhone(box), u = phone ? 1 : unitOf(box), x = phone ? 0.52 * box.size.w : 850 * u, edge = (phone ? 8 : 26) * u;
  return { x, y: edge, w: box.size.w - x - edge, h: box.size.h - 2 * edge - (noted ? 19 : 0) };
}

/** What this page and the first ones after it bring in small: she and the wood here, the story's first picture, whoever stands in the first fight, and the bosses one of whom the first map has in its crown. The order she is painted in is in the script. These two stand there large for as long as the script takes, eight seconds on a slow line: at a third of this she was 67 dots wide and in squares (2026-12-24). */
const FIRST: readonly (readonly [url: string, px: number])[] = [
  [GROUNDS["ground/hanger-wood"]!, 900], ...painted("her", "hero/idle").map((f) => [f.url, 560] as const), [PLATES["scene/open-1"]!, 340],
  ...OPENS.flatMap((name) => urlsOf(name).filter((url) => url !== PICTURES[name]!.order).map((url) => [url, 120] as const)),
  ...bossesOf(1).map((f) => [f.url, 72] as const),
];

/** The name has climbed out of itself since the game was opened. */
let climbed = false;

/** `noted`: the line about recording runs along the foot of the page. `on`: the shell she has on in the run that waits, or null for her own. */
function Front(props: { readonly box: Props["box"]; readonly noted: boolean; readonly on: string | null; readonly children: ReactNode }) {
  const store = useStore(), { title } = store.game.words, hung = (store.dealsNow()?.offered ?? []).filter((d) => d.id !== props.on), { box } = props, phone = onPhone(box), u = phone ? 1 : unitOf(box);
  const [climbs] = useState(!climbed);
  useEffect(() => { climbed = true; }, []);
  return (
    <div className="m-page m-front" data-form={props.box.form} data-region="title" style={{ ...sized(props.box), ...dyeOn(props.on) }}>
      <Picture figures={herIn(props.on)} field="gold" ground="ground/hanger-wood" at={frontAt(box, props.noted)} k={phone ? 0.5 : 1} clear={(phone ? 24 : 120) * u} stand={(of, room) => <Figures of={of} room={room} breathes />} over={(room) => <><Falls ground="ground/hanger-wood" free={[[0, 0.2 * room.w], [0.84 * room.w, room.w]]} /><OnTitle shell={hung.at(-1)?.id ?? null} /></>} />
      <h1 className="m-name" aria-label={title}>
        <span className="m-name-cast" aria-hidden="true">{title}</span>
        <span className="m-name-new" data-climbs={climbs ? "" : undefined} aria-hidden="true">{title}</span>
      </h1>
      <div className="m-side">{props.children}</div>
      {props.noted && <div className="m-noted"><RecordNotice style={{ maxWidth: "none", textAlign: "left" }} /></div>}
      <Brings of={FIRST} />
    </div>
  );
}

/** One way to begin, whose word, line, question and press are the shell's (docs/yard/shell/starts.md). */
const Start = ({ way: w }: { readonly way: Way }) => (
  // Held down, a key presses again and again: only the first counts.
  <button {...w.button} className="m-start" aria-label={w.word} aria-describedby={w.line === null ? undefined : `m-start-${w.id}`} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }}>
    <span className="m-start-name"><Paraph /><b>{w.word}</b></span>
    {w.line !== null && <span className="m-start-line" id={`m-start-${w.id}`} aria-live="polite">{w.asking ? <><Slip /><span>{w.line}</span></> : w.line}</span>}
    {/* Behind them all, and last: a button whose first piece is unseen is taken for one that cannot be pressed (packages/shell/gfx/touch-page.ts). */}
    <Slip />
  </button>
);

/** The run that waits. */
const Goes = ({ way: w }: { readonly way: Way }) => (
  <button {...w.button} className="m-way m-main">{w.word}{w.line !== null && <StartLine way={w} />}</button>
);
/** The last page of a run that is over, seen again. "SEE THE ENDING" was taken for the end of the story where the run was lost, and pushed its row over the picture on a phone (2026-12-28). */
function LastRun({ way: w }: { readonly way: Way }) {
  const tip = useTip({ title: "Your last run", line: "Shows how it ended." });
  return <button {...w.button} {...tip} className="m-way">Your last run</button>;
}

export function Title({ box, model, send }: Props) {
  wornNow(null);
  const store = useStore(), { words } = store.game, { save } = model.shell;
  const { onward, regular, hard, tutorial, ending } = useStarts();
  // Beneath all else in the column its last line was under the window's edge on every phone (2026-12-24). Only for who is new: whoever has played has no such line, and the title before the script cannot tell.
  const noted = onPhone(box) && store.recordNotice && onward === null && store.past.last.length === 0;
  return (
    <Front box={box} noted={noted} on={shellWaiting(save)?.id ?? null}>
      {words.hook !== null && <p className="m-hook">{words.hook}</p>}
      <nav data-saved={onward === null ? undefined : ""} data-played={store.past.last.length > 0 ? "" : undefined}>
        {onward !== null && <Goes way={onward} />}
        <div className="m-starts">
          <Start way={regular} />
          <Start way={hard} />
          {tutorial !== null && <Start way={tutorial} />}
        </div>
        <div className="m-smalls">
          <Trumpet className="m-way" />
          <TipButton words={SETTINGS_TIP} data-control="settings" className="m-way" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
            Settings
          </TipButton>
          <TipButton words={WIKI_TIP} data-control="rules" className="m-way" onClick={() => openWiki()}>
            Wiki
          </TipButton>
          {/* Where a run has been played the next does not open with it. */}
          {store.story && (
            <TipButton words={{ title: "The story", line: "Shows how it begins." }} data-control="story" className="m-way" onClick={() => store.readStory()}>
              The story
            </TipButton>
          )}
          {ending !== null && <LastRun way={ending} />}
        </div>
      </nav>
      <div className="m-before">
        <StreakLine />
        <LastRuns named />
        {store.recordNotice && !noted && <RecordNotice />}
      </div>
      {save.kind === "stale" && <SaveRefused save={save} />}
    </Front>
  );
}
