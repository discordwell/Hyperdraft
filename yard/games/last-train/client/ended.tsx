// A run's last page (game.ts `Views.ending`), on the desk and on a phone, under the run bar (LN294).
//
// Won, the train has come to rest in the last field with everything she put on it, and whoever rode with her is in the
// grass. Lost, her train stands where she fell and the run's own ticket lies before it, punched at each stop she passed and
// torn at the last (punched.tsx), with the Devil in the tear. Both say what the run was, what it did to his wins in a row,
// and his last runs; one press starts the next on the difficulty just played (2026-12-22), and beside it are the way to
// the page that says how hard, and the title.

import type { CSSProperties, ReactNode } from "react";
import type { DesignBox, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { DIFFICULTY_NAME } from "../../../packages/shell/src/session/past.ts";
import { AgainButton, ChooseButton } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { story } from "../bible/story.ts";
import { isRider } from "../content/riders.ts";
import { backdropOf } from "./scene.tsx";
import { TrainBar, bible } from "./chart.tsx";
import { takenOn } from "./engine.tsx";
import { pastOf } from "./covers.ts";
import { lostLayout, wonLayout } from "./ends.ts";
import { CutTitle, Say, press } from "./kit.tsx";
import { landLay, lostUnder } from "./land.tsx";
import { useStaged } from "./night.tsx";
import { picturesOver, trainBuilt } from "./pages.tsx";
import { FreshTicket, RunTicket } from "./punched.tsx";
import { AGAIN } from "./ran.ts";
import { castName } from "./said.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, pageObs } from "./shape.tsx";
import { Standing, aspectDrawn } from "./staged.tsx";

type Props = ViewProps<Shape>;

/** The last scene (bible/story.ts `a3-end`), whose title is the won page's. */
const WON = story.scenes.find((s) => s.key === "a3-end")?.title ?? "";

/** What a run won was, in a line on its last page. Regression (a player's run, 2026-12-23): the page was the same for every run. */
export const wonSaid = (o: Observation): string => `Won on ${DIFFICULTY_NAME[o.run.difficulty]} with ${o.run.hp} of ${o.run.maxHp} health, ${o.run.deck.length} cards and ${o.run.relics.length} ${o.run.relics.length === 1 ? "fitting" : "fittings"}.`;

/** What the next run plays, under its button's words. */
const onHow = (o: Observation): string => `on ${DIFFICULTY_NAME[o.run.difficulty]}`;

/** How many of his last runs stand in a line `w` wide after their name, each mark as wide as the shell draws it (ui/Past.tsx): none under a button. */
const marksIn = (w: number, phone: boolean): number => (phone ? Math.min(5, Math.floor((w - 66) / PHONE.tap)) : Math.floor((w - 82) / 20));

/** Each way of coming to a place, and how long it takes, ms at Normal. Nothing waits for any of it: a press is taken from the first frame. */
const COMES = {
  train: "lt-end-train 900ms cubic-bezier(.15, .75, .3, 1)",
  herd: "lt-end-herd 260ms cubic-bezier(.3, 0, .4, 1)",
  word: "lt-end-word 180ms cubic-bezier(.2, .8, .3, 1)",
  press: "lt-end-press 220ms cubic-bezier(.2, .8, .3, 1)",
  ticket: "lt-end-ticket 360ms cubic-bezier(.2, .8, .3, 1)",
  rest: "lt-end-rest 220ms cubic-bezier(.5, 0, .6, 1)",
  devil: "lt-end-devil 260ms ease-out",
} as const;
type Comes = (what: keyof typeof COMES, after: number) => CSSProperties;

const CSS = `
@keyframes lt-end-train { from { translate: 105vw 0 } }
@keyframes lt-end-herd { from { translate: 0 -34%; opacity: 0 } }
@keyframes lt-end-word { from { scale: .8; opacity: 0 } }
@keyframes lt-end-press { from { translate: 0 40%; opacity: 0 } }
@keyframes lt-end-ticket { from { translate: 104% 0 } }
@keyframes lt-end-rest { from { rotate: 0deg; translate: 20px -34px } }
@keyframes lt-end-devil { from { translate: -40% 0; opacity: 0 } }
[data-fresh] { fill: var(--game-ink-lemon); transition: fill 80ms ease-out }
@media (hover: hover) { :hover > svg > [data-fresh] { fill: color-mix(in srgb, var(--game-ink-lemon) 55%, var(--game-ink-white)) } }
[data-ended="lost"] [data-control="again"]:focus-visible { outline: 3px solid var(--focus); outline-offset: 6px }
`;

/** How things come on this page as its player has set it. */
function useComes(props: Props): Comes {
  const { settings } = useSnap().shell;
  const k = levelOf(props.model.shell.settings.motion) === "off" ? 0 : speedFactor[settings.speed];
  return (what, after) => {
    if (k === 0) return {};
    const [name, ms, ...how] = COMES[what].split(" ");
    return { animation: `${name} ${parseInt(ms!) * k}ms ${how.join(" ")} ${after * k}ms both` };
  };
}

/** The title and the page that says how hard, each in its place. */
function Ways(props: { readonly send: Props["send"]; readonly choose: Rect; readonly back: Rect; readonly px: { readonly choose: number; readonly back: number }; readonly won: boolean; readonly style: CSSProperties }) {
  const place = (r: Rect, px: number): CSSProperties => ({ ...at(r), padding: 0, minWidth: 0, minHeight: 0, fontSize: px, whiteSpace: "nowrap", ...props.style });
  return (
    <>
      <ChooseButton send={props.send} style={{ ...place(props.choose, props.px.choose), background: undefined, border: undefined, color: undefined }} />
      <TipButton words={{ title: "Title", line: props.won ? "Back to the title. The run is won." : "Back to the title." }} data-control={CONTROL.toTitle} data-move-on="title" {...press("back")} style={place(props.back, props.px.back)} onClick={() => props.send({ kind: "title" })}>
        TITLE
      </TipButton>
    </>
  );
}

function Won(props: Props & { readonly o: Observation }) {
  const { o } = props;
  const { size } = props.box;
  const form = props.box.form ?? "desk";
  const comes = useComes(props);
  const past = pastOf(props.box);
  const l = wonLayout(size, past, form, (pageObs(props.model)?.aboard ?? []).map((a) => a.key).filter(isRider));
  const cars = trainBuilt(props.model);
  const { cars: c, k, rail } = l;
  const whole = (key: string, r: Rect): ReactNode => (
    <div style={at(r)}>
      <Art artKey={`char/${key}/idle`} w={r.w} h={r.h} fit="fill" alt="" />
    </div>
  );
  const after = c.x + cars.length * (c.each + c.gap);
  // A pale rim, for the trees that stand behind the line's end on a phone.
  const rim = "0 0 .2em color-mix(in srgb, var(--game-ink-white) 75%, transparent)";
  const words: CSSProperties = { color: "var(--game-ink-plum-deep)", textShadow: `${rim}, ${rim}`, fontSize: l.said.px, fontWeight: 600, lineHeight: 1.3 };
  return (
    <>
      <div aria-hidden="true" style={at(l.field)}>
        <Art artKey="panel/last_field" w={l.field.w} h={l.field.h} fit="fill" alt="" />
      </div>
      <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", inset: 0, ...comes("train", 0) }}>
        {whole("engine", l.engine)}
        {cars.map((art, i) => {
          const x = c.x + i * (c.each + c.gap);
          return x > size.w + past.right ? null : <Standing key={i} art={art} h={c.each / aspectDrawn(art)} style={{ position: "absolute", left: x, top: rail + 2 * k - c.each / aspectDrawn(art), maxWidth: "none" }} />;
        })}
        {after < size.w + past.right && whole("car_caboose", { x: after, y: rail - 259 * k, w: c.caboose, h: (c.caboose * 415) / 776 })}
      </div>
      {l.herd.map((g, i) => {
        const w = g.h * aspectDrawn(g.art);
        return (
          <div key={i} style={{ position: "absolute", left: g.x - w / 2, top: g.feet - g.h, ...comes("herd", 620 + i * 60) }}>
            <Standing art={g.art} h={g.h} style={{ maxWidth: "none" }} />
          </div>
        );
      })}
      <CutTitle as="h1" px={l.title.px} style={{ position: "absolute", left: l.title.x, top: l.title.y, whiteSpace: "nowrap", ...comes("word", 760) }}>
        {WON}
      </CutTitle>
      <div style={{ position: "absolute", left: l.said.x, top: l.said.y, width: l.said.w, ...words, ...comes("word", 860) }}>
        <p style={{ margin: 0 }}>{wonSaid(o)}</p>
        <EndLine />
        {l.past === null && <LastRuns named />}
      </div>
      {l.past !== null && (
        <div style={{ position: "absolute", left: l.past.x, top: l.past.y, ...words, ...comes("word", 860) }}>
          <LastRuns named />
        </div>
      )}
      <Ways send={props.send} choose={l.choose} back={l.back} px={{ choose: l.px.back, back: l.px.back }} won style={comes("press", 900)} />
      <AgainButton
        label={AGAIN}
        difficulty={o.run.difficulty}
        send={props.send}
        style={{ ...at(l.again), padding: 0, minWidth: 0, minHeight: 0, fontSize: l.px.again, whiteSpace: "nowrap", ...comes("press", 900) }}
      >
        <span style={{ display: "block", lineHeight: 1 }}>
          {AGAIN}
          <span style={{ display: "block", fontSize: l.px.on, marginTop: ".1em" }}>{onHow(o)}</span>
        </span>
      </AgainButton>
    </>
  );
}

/** Over her engine's cab, or, where the bar is too near it, behind it: where her answer stands. */
function answerAt(m: Props["model"], box: DesignBox, px: number): { readonly side: "below" | "left"; readonly x: number; readonly y: number; readonly h: number } {
  const { l, up } = landLay(m, box, lostUnder(box));
  const k = px / 26;
  const h = box.form === "phone" ? 30 : 57 * k;
  const E = l.engine.box;
  const roof = E.y - up + 0.13 * E.h;
  const over = roof - (box.form === "phone" ? 13 : 24) - h;
  return over >= l.bar.h + 6 ? { side: "below", x: l.hero.feet.x, y: over, h } : { side: "left", x: E.x + 0.71 * E.w, y: l.hero.feet.y - up - l.hero.height * 0.75 - h / 2, h };
}

function Lost(props: Props & { readonly o: Observation }) {
  const { o, box } = props;
  const form = box.form ?? "desk";
  const phone = form === "phone";
  const comes = useComes(props);
  const staged = useStaged();
  const now = takenOn(o.run.map);
  // A run lost before her first stop has been nowhere: its ticket is torn at the first.
  const went = [...Array.from({ length: o.run.act - 1 }, (_, i) => pageObs(props.model)?.went?.[i] ?? []), now];
  const stop = Math.max(1, now.length);
  const rail = landLay(props.model, box, lostUnder(box)).rail;
  const l = lostLayout(box.size, form, rail, o.run.act, stop);
  const hers = answerAt(props.model, box, l.says.px);
  const said = (who: "villain" | "player", path: string): ReactNode => (
    <>
      <span className="sr-only">{`${castName(who)}: `}</span>
      <span data-words="story">{bible(path)}</span>
    </>
  );
  const over: CSSProperties = { color: "var(--paper)", textShadow: "0 1px 0 var(--game-ink-plum-deep), 0 0 4px var(--game-ink-plum-deep), 0 0 9px var(--game-ink-plum-deep)" };
  const D = l.devil;
  return (
    <>
      {!staged && (
        <div data-region="ending-place" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Art artKey={backdropOf(o.run.act)} w={box.size.w} h={box.size.h} fit="cover" />
        </div>
      )}
      <RunTicket l={l} went={went} phone={phone} says={`Act ${o.run.act}, stop ${stop}`} comes={(part) => (part === "ticket" ? comes("ticket", 60) : comes("rest", 380))} />
      <span aria-hidden="true" style={{ position: "absolute", left: D.x - D.h * 0.2, top: D.feet - D.h * 0.018, width: D.h * 0.4, height: D.h * 0.036, borderRadius: "50%", background: "var(--game-ink-plum-deep)", opacity: 0.45, ...comes("devil", 340) }} />
      <div data-region="ending-picture" role="img" aria-label={castName("villain")} style={{ position: "absolute", left: D.x - (D.h * aspectDrawn("villain")) / 2, top: D.feet - D.h, ...comes("devil", 340) }}>
        <Standing art="villain" h={D.h} style={{ maxWidth: "none" }} />
      </div>
      <Say mouth={{ side: l.says.mouth, at: l.says.along }} style={{ position: "absolute", left: l.says.x, top: l.says.y, fontSize: l.says.px, whiteSpace: "nowrap", ...comes("word", 560) }}>
        {said("villain", "loss/line")}
      </Say>
      <Say mouth={hers.side === "below" ? { side: "below", at: 18 } : { side: "left", at: hers.h / 2 }} style={{ position: "absolute", left: hers.x + (hers.side === "left" ? 13 : 0), top: hers.y, fontSize: l.says.px, whiteSpace: "nowrap", ...comes("word", 820) }}>
        {said("player", "loss/answer")}
      </Say>
      <div style={{ position: "absolute", left: l.beat.x, top: l.beat.y, width: l.beat.w, height: l.beat.foe, display: "flex", justifyContent: l.beat.x > l.devil.x ? "flex-end" : "flex-start", lineHeight: 1.05, ...over, ...comes("word", 460) }}>
        <BeatBy size={l.beat.foe} style={{ fontSize: l.beat.px, minHeight: 0 }} />
      </div>
      <div data-region="ending-ran" style={{ position: "absolute", left: l.ran.x, top: l.ran.y, width: l.ran.w, fontSize: l.ran.px, fontWeight: 600, lineHeight: 1.25, ...over, ...comes("word", 460) }}>
        <EndLine />
        <LastRuns named most={marksIn(l.ran.w, phone)} />
      </div>
      <Ways send={props.send} choose={l.choose} back={l.back} px={{ choose: l.px.choose, back: l.px.choose }} won={false} style={comes("press", 260)} />
      <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={props.send} style={{ ...at(l.fresh), minWidth: 0, minHeight: 0, padding: 0, background: "none", border: 0, color: "var(--game-ink-plum)", ...comes("press", 260) }}>
        <FreshTicket size={l.fresh} label={AGAIN} on={onHow(o)} px={l.px} phone={phone} />
      </AgainButton>
    </>
  );
}

export function Ending(props: Props) {
  const o = pageObs(props.model)?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const { left, right } = pastOf(props.box);
  // The last page waits until its pictures have been gone through: nothing of it shows under them as they come in.
  const waits = won && props.model.seamAt < picturesOver(props.model).length;
  return (
    <>
      <div data-region="ending" data-ended={won ? "won" : "lost"} style={{ position: "absolute", top: 0, bottom: 0, left: -left, right: -right, overflow: "hidden" }}>
        <style>{CSS}</style>
        <div style={{ position: "absolute", top: 0, bottom: 0, left, width: props.box.size.w }}>{o === undefined || waits ? null : won ? <Won {...props} o={o} /> : <Lost {...props} o={o} />}</div>
      </div>
      <TrainBar model={props.model} send={props.send} />
    </>
  );
}
