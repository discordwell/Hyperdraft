// The title, and all there is to start on it (the owner, 2026-12-24: "every game should have a "Regular" and a "Hard"
// difficulty options, as well as a tutorial that you can click on"): one press begins the run. Where one is saved
// Continue comes first, and the two ask for a second press. The name climbs out of itself once, as the game opens: what
// is left behind is the outline, a size smaller.

import type { MouseEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../../packages/shell/src/app/going-on.ts";
import { RecordNotice, Tunings, difficultyLine } from "../../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, Rect } from "../../../../packages/shell/src/game.ts";
import type { GivenUp } from "../../../../packages/shell/src/session/past.ts";
import { DIFFICULTY_NAME } from "../../../../packages/shell/src/session/past.ts";
import { playedBefore } from "../../../../packages/shell/src/session/save.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import type { PressAt } from "../../../../packages/shell/src/ui/again.ts";
import { isAgain } from "../../../../packages/shell/src/ui/again.ts";
import { LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { Falls } from "../book/Falls.tsx";
import { Brings } from "../book/Painting.tsx";
import { GROUNDS } from "../book/pictures.ts";
import { begin } from "../lesson/way.ts";
import { OPENS, urlsOf } from "../stage/ahead.ts";
import { PICTURES } from "../stage/pictures.ts";
import { Paraph } from "./choice.tsx";
import { Slip } from "./entry.tsx";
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

function Front(props: { readonly box: Props["box"]; readonly children: ReactNode }) {
  const { title } = useStore().game.words, { box } = props, phone = onPhone(box), u = phone ? 1 : unitOf(box);
  const [climbs] = useState(!climbed);
  useEffect(() => { climbed = true; }, []);
  return (
    <div className="m-page m-front" data-form={props.box.form} data-region="title" style={sized(props.box)}>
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

/** A press on Regular or Hard over a saved run asks first, in its own place. A press anywhere else, or Escape, takes the question back. */
function useAsks() {
  const [asked, ask] = useState<{ readonly of: Difficulty; readonly by: PressAt } | null>(null);
  useEffect(() => {
    if (asked === null) return;
    const press = (e: Event): void => { if (!(e.target instanceof Element && e.target.closest(`[data-control="${asked.of}"]`) !== null)) ask(null); };
    const key = (e: KeyboardEvent): void => { if (e.key === "Escape") { e.stopPropagation(); ask(null); } };
    // A key's press makes a click and no pointer.
    for (const does of ["pointerdown", "click"]) window.addEventListener(does, press, true);
    window.addEventListener("keydown", key, true);
    return () => {
      for (const does of ["pointerdown", "click"]) window.removeEventListener(does, press, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [asked]);
  return [asked, ask] as const;
}

/** What a second press gives up: the run, where it stands, and the wins in a row that end with it. */
export function asksFor({ where, ends }: Pick<GivenUp, "where" | "ends">): string {
  const apart = where !== null && !where.startsWith("in ");
  return `Press again to give up your run${where === null ? "" : `${apart ? "," : ""} ${where}`}${ends >= 2 ? `${apart ? "," : ""} and your ${ends} wins in a row` : ""}.${ends === 1 ? " It counts as a loss." : ""}`;
}

type Starts = { /** As the shell's own title names them (docs/yard/shell/starts.md): the checks that play a page press them by it. */ readonly control: `new-${Difficulty}` | "lesson"; readonly name: string; /** What it is, in a line. */ readonly line?: string; /** It asks for a second press. */ readonly asks?: string | undefined; readonly lit: boolean; readonly onPress: (e: MouseEvent) => void };
const Start = ({ control, name, line, asks, lit, onPress }: Starts) => (
  // Held down, a key presses again and again: only the first counts.
  <button type="button" className="m-start" data-control={control} data-move-on={control} data-lit={lit ? "" : undefined} data-asks={asks === undefined ? undefined : ""} aria-label={name} aria-describedby={line === undefined ? undefined : `m-start-${control}`} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }} onClick={onPress}>
    <span className="m-start-name"><Paraph /><b>{name}</b></span>
    {line !== undefined && <span className="m-start-line" id={`m-start-${control}`} aria-live="polite">{asks === undefined ? line : <><Slip /><span>{asks}</span></>}</span>}
    {/* Behind them all, and last: a button whose first piece is unseen is taken for one that cannot be pressed (packages/shell/gfx/touch-page.ts). */}
    <Slip />
  </button>
);

const WAYS: readonly Difficulty[] = ["regular", "hard"];

/** The shell's page for a new run is this one too (views.tsx): the story is read over it. */
export function Title({ box, model, send }: Props) {
  const store = useStore(), { words } = store.game, { save } = model.shell;
  const [variant, setVariant] = useState<string | null>(model.shell.variant), [asked, ask] = useAsks();
  const going = goingOn(save), first = going?.first === true, gives = store.givesUp(), kept = store.deviceStore();
  // Nobody has played here yet: the tutorial is the lit one (the owner's rule for every title, 2026-12-24).
  const lit = first ? null : kept === null || !playedBefore(kept, store.game.ns) ? "tutorial" : store.lastDifficulty;
  const start = (of: Difficulty) => (e: MouseEvent): void => {
    const by = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    if (gives !== null && asked?.of !== of) return ask({ of, by });
    // The second of a double click has read nothing.
    if (asked !== null && isAgain(asked.by, by)) return;
    send({ kind: "newRun", difficulty: of, variant });
  };
  const onward = going !== null && (
    <button type="button" data-control="continue" data-move-on="continue" className={first ? "m-way m-main" : "m-way"} onClick={() => send({ kind: "continue" })}>
      {going.words.title}
      <GoesOn going={going} />
    </button>
  );
  return (
    <Front box={box}>
      {words.hook !== null && <p className="m-hook">{words.hook}</p>}
      <nav data-saved={first ? "" : undefined} data-played={store.past.last.length > 0 ? "" : undefined}>
        {first && onward}
        <div className="m-starts">
          {WAYS.map((d) => <Start key={d} control={`new-${d}`} name={DIFFICULTY_NAME[d]} line={difficultyLine(words, d)} asks={asked?.of === d && gives !== null ? asksFor(gives) : undefined} lit={lit === d} onPress={start(d)} />)}
          <Start control="lesson" name="Tutorial" lit={lit === "tutorial"} onPress={() => begin(store)} />
        </div>
        <Tunings variant={variant} onPick={setVariant} />
        <div className="m-smalls">
          {!first && onward}
          <TipButton words={SETTINGS_TIP} data-control="settings" className="m-way" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
            Settings
          </TipButton>
          <TipButton words={RULES_TIP} data-control="rules" className="m-way" onClick={() => openWiki()}>
            Rules
          </TipButton>
          {/* Where a run has been played the next does not open with it. The shell shows it over its page for a new run alone. */}
          {store.story && (
            <TipButton words={{ title: "The story", line: "Shows how it begins." }} data-control="story" className="m-way" onClick={() => { send({ kind: "newRunPage" }); store.openIntro(); }}>
              The story
            </TipButton>
          )}
        </div>
      </nav>
      <div className="m-before">
        <StreakLine />
        <LastRuns />
        {store.recordNotice && <RecordNotice />}
      </div>
      {save.kind === "stale" && <SaveRefused save={save} />}
    </Front>
  );
}
