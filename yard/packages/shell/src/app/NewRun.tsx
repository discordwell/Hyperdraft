// The new-run page a game still has behind its title's NEW RUN (game.ts `Views.newRun`), and the parts one is made of:
// Regular or Hard, opened on the one the player started last (Store.lastDifficulty, 2026-12-22), and START. A title that
// begins its runs itself has none (starts.ts). A game shows one tuning (the maintainer's ruling for every game,
// 2026-12-08, from the owner's "we shouldn't have two selectors", BRIEF 5.19): only a game whose manifest says it is still
// in tuning (`inTuning`) offers its named tunings here; otherwise a variant is played by the page's address (`?variant=`).
// A browser that never started a recorded run of the game is told, once, that runs are recorded.
// Hard shows the game's deals (ui/Deals.tsx, 2026-12-22) on their wall, and to a player who has won on Hard lays three of
// them out in START's place: a press on one starts the run with it, and the way on with none stands beside them.
// A game with a page of its own puts the same parts on it: `HowHard`, `Tunings`, `RecordNotice` here, and ui/Past.tsx's and
// ui/Deals.tsx's.

import type { CSSProperties } from "react";
import { useState } from "react";
import { RECORD_NOTICE } from "../../../protocol/src/runlog/words.ts";
import type { Difficulty } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "../ui/Button.tsx";
import { DealOffer, DealWall } from "../ui/Deals.tsx";
import { levelName } from "../session/past.ts";
import { HardRules, HardSteps } from "../ui/Harder.tsx";
import { GivesUp, StreakLine } from "../ui/Past.tsx";
import { useTip } from "../ui/Tip.tsx";
import { useDesignBox, useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";
import { beside } from "./starts.ts";

export { HARD_LINE, REGULAR_LINE } from "./starts.ts";

const DIFFICULTY = [
  { v: "regular", label: "REGULAR", title: "Regular" },
  { v: "hard", label: "HARD", title: "Hard" },
] as const;

/** A difficulty's button, its words a tooltip like every other control (ask T7-title-pages). */
function DifficultyButton(props: { readonly d: { readonly v: Difficulty; readonly label: string; readonly title: string; readonly line: string }; readonly on: boolean; readonly onPick: () => void; readonly style?: CSSProperties | undefined }) {
  const d = props.d;
  const tip = useTip({ title: d.title, line: d.line });
  return (
    <button type="button" {...tip} role="radio" aria-checked={props.on} aria-label={`${d.label}: ${d.line}`} data-selected={props.on ? "true" : undefined} data-setting={`difficulty-${d.v}`} onClick={props.onPick} style={props.style}>
      {d.label}
    </button>
  );
}

/**
 * Regular or Hard, side by side: a press picks. `look`: a button's own style, picked and not, where the page has another
 * ground than the skin's. No tooltip of the page stands on them. Regression (a first player, 2026-12-22): that of a mark
 * on the wall under them did. `says`: a line to stand under each, or under the one it is given for, read without pointing at anything.
 */
export function HowHard(props: { readonly difficulty: Difficulty; readonly onPick: (difficulty: Difficulty) => void; readonly look?: (picked: boolean) => CSSProperties; readonly says?: Readonly<Partial<Record<Difficulty, string>>> | undefined }) {
  const store = useStore(), { words } = store.game, harder = levelName("hard", store.hard()?.at);
  return (
    <div data-tip-clear="" className="row" role="radiogroup" aria-label="Difficulty" style={{ gap: 10 }}>
      {DIFFICULTY.map((d) => {
        const button = <DifficultyButton key={d.v} d={{ ...d, ...(d.v === "hard" ? { label: harder.toUpperCase(), title: harder } : {}), line: beside(words, d.v) }} on={props.difficulty === d.v} onPick={() => props.onPick(d.v)} style={props.look?.(props.difficulty === d.v)} />;
        return props.says === undefined ? button : (
          <div key={d.v} data-does={d.v}>
            {button}
            {props.says[d.v] !== undefined && <p>{props.says[d.v]}</p>}
          </div>
        );
      })}
    </div>
  );
}

/** The game's named tunings, while its manifest says it is in tuning; nothing for any other. */
export function Tunings(props: { readonly variant: string | null; readonly onPick: (variant: string) => void }) {
  const store = useStore();
  const { variants } = store.game.engine;
  if (!store.inTuning || variants.length < 2) return null;
  return (
    <div className="row" role="radiogroup" aria-label="Tuning" style={{ gap: 10 }}>
      {variants.map((v) => (
        <TipButton key={v.name} words={{ title: v.title, line: "Play the game as it is tuned this way." }} role="radio" aria-checked={props.variant === v.name} data-selected={props.variant === v.name ? "true" : undefined} data-setting={`variant-${v.name}`} onClick={() => props.onPick(v.name)}>
          {v.title.toUpperCase()}
        </TipButton>
      ))}
    </div>
  );
}

/** Once, before this browser's first recorded run of the game, where the page records (docs/yard/site/DESIGN.md 4.4). `holds`: its room is kept once it is gone, for a title that stands before the script too (early.ts), which must not move. */
export function RecordNotice(props: { readonly style?: CSSProperties | undefined; readonly holds?: boolean }) {
  const { recordNotice: due, records } = useStore();
  if (!due && !(props.holds === true && records)) return null;
  return (
    <p className="small" data-region="record-notice" {...(due ? {} : { "aria-hidden": true })} style={{ ...(due ? {} : { visibility: "hidden" }), margin: 0, maxWidth: "36em", textAlign: "center", textWrap: "balance", ...props.style }}>
      {RECORD_NOTICE}
    </p>
  );
}

/** `onHard`: what Hard does, in the game's words, said by the two settings whichever is picked. `says`: what each of the two does, written under it (`HowHard`). */
export function NewRun(props: { readonly onHard?: string; readonly says?: Readonly<Partial<Record<Difficulty, string>>> }) {
  const store = useStore();
  const snap = useSnap();
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(snap.shell.variant);
  // On a phone the page is a few hundred px high: the same column, closer.
  const phone = useForm() === "phone";
  const high = useDesignBox()?.size.h ?? 0;
  const hard = difficulty === "hard";
  const laid = hard && (store.dealsNow()?.offered.length ?? 0) > 0;
  const back = (
    <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => store.send({ kind: "title" })}>
      BACK
    </TipButton>
  );
  const how = <HowHard difficulty={difficulty} onPick={setDifficulty} says={props.says} />;
  const onHard = props.onHard === undefined ? null : <p className="small" data-on-hard="" style={{ margin: 0, textAlign: "center" }}>{props.onHard}</p>;
  return (
    <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: !phone ? 18 : high < 360 ? 6 : 12, padding: phone ? PHONE.edge : 24, boxSizing: "border-box" }}>
      {/* A phone has no room for the title over the deals: the way back stands beside how hard. */}
      {laid && phone ? (
        <div className="row" style={{ gap: 10, alignSelf: "stretch" }}>
          {back}
          {how}
        </div>
      ) : (
        <>
          <h2 style={{ fontSize: "var(--fs-xl)" }}>{store.game.words.title}</h2>
          {how}
        </>
      )}
      {onHard}
      {/* On Regular too they keep their room, for what stands under them. */}
      {store.hard() !== null && (
        <div aria-hidden={!hard} className="col" style={{ gap: 6, alignItems: "center", maxWidth: 440, ...(hard ? {} : { visibility: "hidden" }) }}>
          <HardSteps style={{ width: 160 }} />
          <HardRules most={phone ? 1 : undefined} />
        </div>
      )}
      {!(laid && phone) && <StreakLine difficulty={difficulty} />}
      <Tunings variant={variant} onPick={setVariant} />
      <RecordNotice />
      {/* A new run takes the saved run's place (ask T7-title-pages), and ends his wins in a row: said before START, not after. */}
      <GivesUp />
      {laid && <DealOffer send={store.send} style={{ alignSelf: "stretch", ...(phone ? { flex: "0 1 196px", minHeight: 0 } : { minHeight: 280 }) }} />}
      {/* The deals lie over the wall's room on the lowest phones. The wall is Hard's; Regular keeps its room, so START stands
          still under the pointer that picks. Regression (a first player, 2026-12-22): HARD moved it 38 px, and the next click missed. */}
      {!(laid && phone && high < 330) && <DealWall shown={hard} />}
      {!(laid && phone) && (
        <div data-tip-clear="" className="row" style={{ gap: 10 }}>
          {back}
          {!laid && (
            <TipButton words={{ title: "Start", line: `Begin the run on ${hard ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" onClick={() => store.send({ kind: "newRun", difficulty, variant })}>
              START
            </TipButton>
          )}
        </div>
      )}
    </div>
  );
}
