// Last Train's title page (game.ts `Views.title`; the early slice's art unit, 2026-12-14), drawn as a timetable poster
// of the railway's: the Low Country at dusk, the stolen engine on the line, the title as its logo, and the world's two
// bodies' marks along the poster's foot.
//
// 2026-12-14, LN311, LN312 and LN313 (the owner: "The official title and the title that you show can be "Last
// Train."", "it should look like Caltrain and Caltrans logos"): the title is drawn as the `logo/last_train` picture
// (alt "Last Train"), a transit agency's wordmark in its own lettering and mark, copying no real agency's artwork.
// 2026-12-14, LN304, LN305 and LN308: CowTrain, the railway Daisy stole her engine from, and CowTrans, the authority
// over Cow Hell's roads and rails, each by its own cow-themed logo (`logo/cowtrain`, `logo/cowtrans`), small, where a
// poster of the railway prints its operator's mark and the authority's.
// 2026-12-13, the pitch (BRIEF 5.37), the owner's words, kept: the one line under the logo is the bible's `title/line`,
// "You stole a locomotive from the Devil. He's noticed."
//
// The controls are the shell's own title's (app/Title.tsx): CONTINUE when the slot holds a run this build loads, NEW
// RUN, SETTINGS, CREDITS for a game with credits, each with its tooltip; a save this build cannot load says why in one
// line. No other words.

import type { ReactNode } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { LOGO } from "./art.tsx";
import type { Shape } from "./shape.tsx";
import { SIZES } from "./sizes.tsx";

/** The pitch's line, the bible's `title/line`. */
export const TITLE_LINE: string = story.strings?.find((s) => s.path === "title/line")?.text ?? "";

/** The poster's place: the Low Country, Act 1's line. */
export const TITLE_PLACE = "bg/low_country/line";
/** The engine on the line: its idle final, drawn as a picture. */
export const TITLE_ENGINE = "char/engine/idle";

/** The logos' own sizes (their finals' width over height), so each is drawn whole at its height. */
const LOGO_ASPECT = { title: 2193 / 426, railway: 2055 / 426, authority: 2166 / 426 } as const;

/** What the two marks along the poster's foot say behind a hover: whose marks they are. */
export const MARK_TIPS = {
  railway: { title: "CowTrain", line: "The Devil's railway. Every herd rides it in, and nobody rides it out. Until you." },
  authority: { title: "CowTrans", line: "The Devil's authority over every road and rail in Cow Hell. Its rules are a load of bull." },
} as const;

/** The place's picture in its own pixels (bg.low_country.line), and its rail's row in it (packet section 3: row 0.39). */
const PLACE_PX = { w: 1672, h: 941, rail: 0.39 } as const;

/** Where each part of the poster stands in the design box (W by H): a pure function of the box's size. */
export function titleLayout(W: number, H: number) {
  // The place covers the box from its top, so its rail stands on the picture's row 0.39 at the scale that covers.
  const rail = Math.round(PLACE_PX.rail * PLACE_PX.h * Math.max(W / PLACE_PX.w, H / PLACE_PX.h));
  const logoH = Math.min((W * 0.62) / LOGO_ASPECT.title, H * 0.15);
  const logo = { x: (W - logoH * LOGO_ASPECT.title) / 2, y: Math.round(H * 0.045), w: logoH * LOGO_ASPECT.title, h: logoH };
  const engineSize = SIZES["char.engine.idle"];
  const engineH = H * 0.17;
  const engineW = engineSize === undefined ? engineH * 3 : (engineH * engineSize.w) / engineSize.h;
  // Its wheels on the rail: the picture's foot is its alpha box's, a few px over the file's.
  const foot = engineSize === undefined ? 0 : ((engineSize.h - engineSize.box[3]) / engineSize.h) * engineH;
  const engine = { x: (W - engineW) / 2, y: rail - engineH + foot, w: engineW, h: engineH };
  const markH = Math.max(26, Math.round(H * 0.042));
  const marks = {
    railway: { x: 16, y: H - 16 - markH, w: markH * LOGO_ASPECT.railway, h: markH },
    authority: { x: W - 16 - markH * LOGO_ASPECT.authority, y: H - 16 - markH, w: markH * LOGO_ASPECT.authority, h: markH },
  };
  const board = { x: (W - 400) / 2, y: rail + Math.round(H * 0.05), w: 400 };
  return { rail, logo, engine, marks, board };
}

/** A small mark along the poster's foot, its owner behind a hover. */
function Mark(props: { readonly artKey: string; readonly alt: string; readonly tip: { readonly title: string; readonly line: string }; readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly name: string }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} data-logo={props.name} role="img" aria-label={props.alt} style={{ position: "absolute", left: props.at.x, top: props.at.y, width: props.at.w, height: props.at.h, display: "block" }}>
      <Art artKey={props.artKey} w={props.at.w} h={props.at.h} alt={props.alt} fit="contain" />
    </span>
  );
}

const Abs = (props: { readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly children: ReactNode }) => <div style={{ position: "absolute", left: props.at.x, top: props.at.y, width: props.at.w, height: props.at.h }}>{props.children}</div>;

export function Title(props: ViewProps<Shape>) {
  const { w: W, h: H } = props.box.size;
  const words = useStore().game.words;
  const save = props.model.shell.save;
  const L = titleLayout(W, H);
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Abs at={{ x: 0, y: 0, w: W, h: H }}>
        <Art artKey={TITLE_PLACE} w={W} h={H} fit="cover" style={{ objectPosition: "50% 0%" }} />
      </Abs>
      <Abs at={L.engine}>
        <Art artKey={TITLE_ENGINE} w={L.engine.w} h={L.engine.h} fit="contain" />
      </Abs>
      <h1 data-logo="title" style={{ position: "absolute", left: L.logo.x, top: L.logo.y, width: L.logo.w, height: L.logo.h, margin: 0 }}>
        <Art artKey={LOGO.title} w={L.logo.w} h={L.logo.h} alt={words.title} fit="contain" />
      </h1>
      {/* The timetable board: a flat plum panel on the open ground, the line and the controls on it (packet section 5). */}
      <div data-region="title-board" className="col plate" style={{ position: "absolute", left: L.board.x, top: L.board.y, width: L.board.w, alignItems: "stretch", gap: 10, padding: "14px 24px 18px", borderRadius: "var(--radius)", textAlign: "center" }}>
        {TITLE_LINE !== "" && (
          <p data-words="story" style={{ margin: "0 0 6px", fontSize: "var(--fs-lg)" }}>
            {TITLE_LINE}
          </p>
        )}
        {save.kind === "ok" && (
          <TipButton words={{ title: "Continue", line: "Go back to your saved run, where you left it." }} data-control="continue" data-move-on="continue" onClick={() => props.send({ kind: "continue" })}>
            CONTINUE
          </TipButton>
        )}
        <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" onClick={() => props.send({ kind: "newRunPage" })}>
          NEW RUN
        </TipButton>
        <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
          SETTINGS
        </TipButton>
        {(words.credits ?? []).length > 0 && (
          <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })}>
            CREDITS
          </TipButton>
        )}
        {save.kind === "stale" && (
          <p className="small" data-save-stale="true" style={{ margin: 0 }}>
            Save not loaded: {save.why}.
          </p>
        )}
      </div>
      <Mark artKey={LOGO.railway} alt="CowTrain" tip={MARK_TIPS.railway} at={L.marks.railway} name="cowtrain" />
      <Mark artKey={LOGO.authority} alt="CowTrans" tip={MARK_TIPS.authority} at={L.marks.authority} name="cowtrans" />
    </div>
  );
}
