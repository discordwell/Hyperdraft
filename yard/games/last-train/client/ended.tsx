// A run's last page (game.ts `Views.ending`), on the desk and on a phone, under the run bar (LN294).
//
// Won, the train has come to rest in the last field with everything she put on it, and whoever rode with her is in the
// grass. Lost, her train stands where she fell and the run's own ticket lies before it, punched at each stop she passed and
// torn at the last (punched.tsx), with the Devil in the tear. Both say what the run was, what it did to his wins in a row,
// and his last runs; a lost one can be asked why it was lost (the shell's lookback/). One press starts the next on the
// difficulty just played (2026-12-22), and beside it are the other difficulty by its name, and the title.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useSyncExternalStore } from "react";
import type { DesignBox, Difficulty, Rect, SoundAsk, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";
import { WhyLost } from "../../../packages/shell/src/lookback/WhyLost.tsx";
import { DIFFICULTY_NAME, endLine } from "../../../packages/shell/src/session/past.ts";
import { AgainButton, OtherButton } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { story } from "../bible/story.ts";
import { isRider } from "../content/riders.ts";
import { plateAt } from "./lands.ts";
import { stageScene } from "./scene.tsx";
import { TrainBar, bible } from "./chart.tsx";
import { takenOn } from "./engine.tsx";
import { pastOf } from "./covers.ts";
import { lostLayout, wonLayout } from "./ends.ts";
import { CutTitle, Say, press } from "./kit.tsx";
import { landLay, lostUnder } from "./land.tsx";
import { useStaged } from "./night.tsx";
import { picturesOver, trainBuilt } from "./pages.tsx";
import { sounds } from "./heard-now.ts";
import { FIELD, ROLLS, fieldArts, fieldSoon, fieldUp, hasDrawn } from "./last-field.ts";
import { textW } from "./phone/rect.tsx";
import { FreshTicket, RunTicket } from "./punched.tsx";
import { AGAIN } from "./ran.ts";
import { castName } from "./said.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, pageObs } from "./shape.tsx";
import { Standing, aspectDrawn, moves } from "./staged.tsx";

type Props = ViewProps<Shape>;

/** The last scene (bible/story.ts `a3-end`), whose title is the won page's. */
const WON = story.scenes.find((s) => s.key === "a3-end")?.title ?? "";

/** What a run won was, in a line on its last page. Regression (a player's run, 2026-12-23): the page was the same for every run. */
export const wonSaid = (o: Observation): string => `Won on ${DIFFICULTY_NAME[o.run.difficulty]} with ${o.run.hp} of ${o.run.maxHp} health, ${o.run.deck.length} cards and ${o.run.relics.length} ${o.run.relics.length === 1 ? "fitting" : "fittings"}.`;

/** What the next run plays, under its button's words. */
const onHow = (o: Observation): string => `on ${DIFFICULTY_NAME[o.run.difficulty]}`;

/** How many of his last runs stand in a line `w` wide after their name, each mark as wide as the shell draws it (ui/Past.tsx): none under a button. */
const marksIn = (w: number, phone: boolean): number => (phone ? Math.min(5, Math.floor((w - 66) / PHONE.tap)) : Math.floor((w - 104) / 20));

/** Each way of coming to a place, and how long it takes, ms at Normal. Nothing waits for any of it: a press is taken from the first frame. */
const COMES = {
  word: "lt-end-word 180ms cubic-bezier(.2, .8, .3, 1)",
  press: "lt-end-press 220ms cubic-bezier(.2, .8, .3, 1)",
  ticket: "lt-end-ticket 360ms cubic-bezier(.2, .8, .3, 1)",
  rest: "lt-end-rest 220ms cubic-bezier(.5, 0, .6, 1)",
  devil: "lt-end-devil 260ms ease-out",
} as const;
type Comes = (what: keyof typeof COMES, after: number) => CSSProperties;

const CSS = `
@keyframes lt-end-word { from { scale: .8; opacity: 0 } }
@keyframes lt-end-press { from { translate: 0 40%; opacity: 0 } }
@keyframes lt-end-ticket { from { translate: 104% 0 } }
@keyframes lt-end-rest { from { rotate: 0deg; translate: 20px -34px } }
@keyframes lt-end-devil { from { translate: -40% 0; opacity: 0 } }
[data-fresh] { fill: var(--game-ink-lemon); transition: fill 80ms ease-out }
@media (hover: hover) { :hover > svg > [data-fresh] { fill: color-mix(in srgb, var(--game-ink-lemon) 55%, var(--game-ink-white)) } }
/* The shell's line round a button pointed at goes round its box: it showed at the ticket's bitten corners. */
@media (hover: hover) { [data-ended="lost"] [data-control="again"]:hover:not(:focus-visible) { outline: none } }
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

/** The other difficulty and the title, each in its place. */
function Ways(props: { readonly send: Props["send"]; readonly played: Difficulty; readonly choose: Rect; readonly back: Rect; readonly px: { readonly choose: number; readonly back: number }; readonly won: boolean; readonly style: CSSProperties }) {
  const place = (r: Rect, px: number): CSSProperties => ({ ...at(r), padding: 0, minWidth: 0, minHeight: 0, fontSize: px, whiteSpace: "nowrap", ...props.style });
  return (
    <>
      <OtherButton difficulty={props.played} style={{ ...place(props.choose, props.px.choose), background: undefined, border: undefined, color: undefined }} />
      <TipButton words={{ title: "Title", line: props.won ? "Back to the title. The run is won." : "Back to the title." }} data-control={CONTROL.toTitle} data-move-on="title" {...press("back")} style={place(props.back, props.px.back)} onClick={() => props.send({ kind: "title" })}>
        TITLE
      </TipButton>
    </>
  );
}

/** Her button that keeps the run: on a phone in two short words. */
const keeps = (phone: boolean): { readonly keep: string; readonly open: string } => (phone ? { keep: "KEEP RUN", open: "OPEN RUN" } : { keep: "KEEP THIS RUN", open: "OPEN THIS RUN" });

/** Under words that would stand on the drawing itself: the dark of the buttons, cut as slanted. */
const PLATE = { background: "var(--game-ink-plum-deep)", color: "var(--game-ink-white)", clipPath: "polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)" } as const;

/** What is heard as her train rolls in and stops, and as they come down off it: ms after she sets off, at Normal. */
const ROLLED: readonly (SoundAsk & { readonly after: number })[] = [
  { sound: "train.brake", after: ROLLS.ms - 760, gain: 3 },
  { sound: "train.couple", after: ROLLS.ms - 20, rate: 0.72, gain: -4 },
  { sound: "cow.hooves", after: ROLLS.ms + ROLLS.down },
  { sound: "cow.moo", after: ROLLS.ms + ROLLS.down + 5 * ROLLS.apart },
];

function Won(props: Props & { readonly o: Observation }) {
  const { o } = props;
  const { size } = props.box;
  const form = props.box.form ?? "desk";
  const comes = useComes(props);
  const tx = useTextPx();
  const past = pastOf(props.box);
  const cars = trainBuilt(props.model);
  const l = wonLayout(size, past, form, (pageObs(props.model)?.aboard ?? []).map((a) => a.key).filter(isRider), cars, tx);
  const { cars: c, k, rail } = l;
  const whole = (key: string, r: Rect): ReactNode => (
    <div style={at(r)}>
      <Art artKey={`char/${key}/idle`} w={r.w} h={r.h} fit="fill" alt="" />
    </div>
  );
  const after = c.x + cars.length * (c.each + c.gap);
  // A pale rim, for the clouds and the sky's darker blue behind the line on a desk.
  const rim = "0 0 .2em color-mix(in srgb, var(--game-ink-white) 75%, transparent)";
  // The stage has the field, and her train rolls into it (rail/field.ts). Until it does the page's own painting lies over
  // it, empty where she is about to come; and where no stage draws, or none has yet, everybody stands in it.
  const up = useSyncExternalStore(fieldUp.subscribe, fieldUp.get, (): "no" => "no");
  const pace = speedFactor[props.model.shell.settings.speed];
  const comesIn = hasDrawn() && moves(props.model) && pace > 0;
  useEffect(() => {
    if (up !== "rolls") return;
    for (const a of ROLLED) sounds({ ...a, after: a.after * pace, real: true });
  }, [up]);
  const letters: CSSProperties = { fontSize: l.said.px, fontWeight: 600, lineHeight: 1.3 };
  const ran = useStore().past.last.length > 0;
  const words: CSSProperties = l.past === null ? { ...letters, width: l.said.w, color: "var(--game-ink-plum-deep)", textShadow: `${rim}, ${rim}` } : { ...letters, ...PLATE, boxSizing: "border-box", maxWidth: l.said.w, padding: `${4 * l.d}px ${14 * l.d}px ${3 * l.d}px` };
  return (
    <>
      <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        {up === "no" && (
          <div style={at(l.field)}>
            <Art artKey={FIELD} w={l.field.w} h={l.field.h} fit="fill" alt="" />
          </div>
        )}
        {up === "no" && !comesIn && (
          <>
            {whole("engine", l.engine)}
            {cars.map((art, i) => {
              const x = c.x + i * (c.each + c.gap);
              return x > size.w + past.right ? null : <Standing key={i} art={art} h={c.each / aspectDrawn(art)} style={{ position: "absolute", left: x, top: rail + 2 * k - c.each / aspectDrawn(art), maxWidth: "none" }} />;
            })}
            {after < size.w + past.right && whole("car_caboose", { x: after, y: rail - 259 * k, w: c.caboose, h: (c.caboose * 415) / 776 })}
            {l.herd.map((g, i) => (
              <Standing key={`herd:${i}`} art={g.art} h={g.h} style={{ position: "absolute", left: g.x - (g.h * aspectDrawn(g.art)) / 2, top: g.feet - g.h, maxWidth: "none" }} />
            ))}
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: l.said.x, top: l.said.y, ...words, ...comes("word", 860) }}>
        <p style={{ margin: 0 }}>{wonSaid(o)}</p>
        <EndLine />
        {l.past === null && <LastRuns named />}
      </div>
      <CutTitle as="h1" px={l.title.px} style={{ position: "absolute", left: l.title.x, top: l.title.y, whiteSpace: "nowrap", ...comes("word", 760) }}>
        {WON}
      </CutTitle>
      {l.past !== null && ran && (
        <div style={{ position: "absolute", left: l.past.x, top: l.past.y, height: l.past.h, display: "flex", padding: "0 4px 0 14px", ...letters, color: PLATE.color, ...comes("word", 860) }}>
          <span aria-hidden="true" style={{ ...PLATE, position: "absolute", inset: "9px 0 7px" }} />
          <LastRuns named most={marksIn(l.past.w - 18, true)} style={{ position: "relative" }} />
        </div>
      )}
      <Ways send={props.send} played={o.run.difficulty} choose={l.choose} back={l.back} px={{ choose: l.px.back, back: l.px.back }} won style={comes("press", 420)} />
      {/* On the bright meadow it stands on the dark of TITLE: the shell's bare outline could not be read there. */}
      <KeepRun labels={keeps(form === "phone")} style={{ ...at(l.keep), padding: 0, minWidth: 0, minHeight: 0, fontSize: l.px.keep, lineHeight: 1.05, background: undefined, border: undefined, color: undefined, ...comes("press", 420) }} box={{ ...PLATE, position: "absolute", left: l.keep.x, bottom: size.h - l.choose.y + 8, width: form === "phone" ? 300 : 420 * l.d, padding: 12 }} />
      <AgainButton
        label={AGAIN}
        difficulty={o.run.difficulty}
        send={props.send}
        style={{ ...at(l.again), padding: 0, minWidth: 0, minHeight: 0, fontSize: l.px.again, whiteSpace: "nowrap", ...comes("press", 420) }}
      >
        <span style={{ display: "block", lineHeight: 1 }}>
          {AGAIN}
          <span style={{ display: "block", fontSize: l.px.on, marginTop: ".1em" }}>{onHow(o)}</span>
        </span>
      </AgainButton>
    </>
  );
}

/**
 * Where her answer stands: over her engine's cab, or, where the bar is too near that, in the sky under the bar, its corner
 * at the back of the cab, or at the front where somebody rides the coal. Regression (a look at a lost run's page,
 * 2026-12-23): it stood behind the cab, over whoever rode the first carriage.
 */
function answerAt(m: Props["model"], box: DesignBox, px: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly along: number; readonly toward: "left" | "right" } {
  const { l, up } = landLay(m, box, lostUnder(box));
  const [w, h, tail, wide] = box.form === "phone" ? [(px * 105) / 13.5, (px * 30) / 13.5, 13, 14] : [(px * 198) / 26, (px * 57) / 26, 24, 26];
  const E = l.engine.box;
  const over = E.y - up + 0.13 * E.h - tail - h;
  if (over >= l.bar.h + 6) return { x: l.hero.feet.x, y: over, w, h, along: 18, toward: "left" };
  const y = l.bar.h + (box.form === "phone" ? 4 : 7);
  const behind = { x: E.x + 0.745 * E.w - 8, y, w, h, along: 8, toward: "left" as const };
  const riders = (stageScene(m, box, "ending")?.figures ?? []).filter((f) => f.id.startsWith("rider:")).map((f) => ({ x: f.feet.x - (f.height * aspectDrawn(f.art)) / 2, y: f.feet.y - f.height, w: f.height * aspectDrawn(f.art), h: f.height }));
  const meets = (r: Rect): boolean => riders.some((q) => q.x < r.x + r.w && r.x < q.x + q.w && q.y < r.y + r.h && r.y < q.y + q.h);
  return meets(behind) ? { x: E.x + 0.53 * E.w - w + 8 + wide, y, w, h, along: w - 8 - wide, toward: "right" } : behind;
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
  const l = lostLayout(box.size, form, rail, o.run.act, stop, useTextPx());
  const hers = answerAt(props.model, box, l.says.px);
  const end = useStore().ended()?.end ?? null;
  const line = end === null ? null : endLine(end);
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
          <Art artKey={plateAt(pageObs(props.model)!)} w={box.size.w} h={box.size.h} fit="cover" />
        </div>
      )}
      <RunTicket l={l} went={went} bosses={pageObs(props.model)?.bosses} says={`Act ${o.run.act}, stop ${stop}`} comes={(part) => (part === "ticket" ? comes("ticket", 60) : comes("rest", 380))} />
      <span aria-hidden="true" style={{ position: "absolute", left: D.x - D.h * 0.2, top: D.feet - D.h * 0.018, width: D.h * 0.4, height: D.h * 0.036, borderRadius: "50%", background: "var(--game-ink-plum-deep)", opacity: 0.45, ...comes("devil", 340) }} />
      <div data-region="ending-picture" role="img" aria-label={castName("villain")} style={{ position: "absolute", left: D.x - (D.h * aspectDrawn("villain")) / 2, top: D.feet - D.h, ...comes("devil", 340) }}>
        <Standing art="villain" h={D.h} style={{ maxWidth: "none" }} />
      </div>
      <Say mouth={{ side: l.says.mouth, at: l.says.along }} style={{ position: "absolute", left: l.says.x, top: l.says.y, fontSize: l.says.px, whiteSpace: "nowrap", ...comes("word", 560) }}>
        {said("villain", "loss/line")}
      </Say>
      <Say mouth={{ side: "below", at: hers.along, toward: hers.toward }} style={{ position: "absolute", left: hers.x, top: hers.y, fontSize: l.says.px, whiteSpace: "nowrap", ...comes("word", 820) }}>
        {said("player", "loss/answer")}
      </Say>
      <div style={{ position: "absolute", left: l.beat.x, top: l.beat.y, width: l.beat.w, height: l.beat.foe, lineHeight: 1.05, whiteSpace: "nowrap", ...over, ...comes("word", 460) }}>
        <BeatBy size={l.beat.foe} style={{ fontSize: l.beat.px, minHeight: 0, alignItems: l.beat.on ? "center" : "flex-start" }} />
      </div>
      <div data-region="ending-ran" style={{ position: "absolute", left: l.ran.x, top: l.ran.y, width: l.ran.w, fontSize: l.ran.px, fontWeight: 600, lineHeight: 1.25, ...over, ...comes("word", 460) }}>
        <EndLine />
        {/* On the narrowest phones a line that takes two rows has their room. */}
        {(!phone || line === null || textW(line.length, l.ran.px) <= l.ran.w) && <LastRuns named most={marksIn(l.ran.w, phone)} />}
      </div>
      <Ways send={props.send} played={o.run.difficulty} choose={l.choose} back={l.back} px={{ choose: l.px.choose, back: l.px.choose }} won={false} style={comes("press", 260)} />
      <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={props.send} style={{ ...at(l.fresh), minWidth: 0, minHeight: 0, padding: 0, background: "none", border: 0, color: "var(--game-ink-plum)", ...comes("press", 260) }}>
        <FreshTicket size={l.fresh} label={AGAIN} on={onHow(o)} px={l.px} phone={phone} />
      </AgainButton>
      <KeepRun
        labels={keeps(phone)}
        style={{ ...at(l.keep), minWidth: 0, minHeight: 0, padding: 0, fontSize: l.px.keep, lineHeight: 1.05, ...over, ...comes("press", 260) }}
        box={{ ...PLATE, position: "absolute", right: box.size.w - l.told.right, bottom: box.size.h - l.told.foot, width: Math.min(420, l.told.w), padding: 12 }}
      />
      <WhyLost
        style={{ ...at(l.why), minWidth: 0, minHeight: 0, padding: 0, fontSize: l.px.why, lineHeight: 1.05, ...over, ...comes("press", 260) }}
        box={{ position: "absolute", right: box.size.w - l.told.right, bottom: box.size.h - l.told.foot, width: l.told.w, maxHeight: l.told.h, fontSize: l.told.px }}
      />
    </>
  );
}

export function Ending(props: Props) {
  const o = pageObs(props.model)?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const { left, right } = pastOf(props.box);
  // The last page waits until its pictures have been gone through: nothing of it shows under them as they come in.
  const waits = won && props.model.seamAt < picturesOver(props.model).length;
  useEffect(() => {
    if (waits) fieldSoon(fieldArts(pageObs(props.model)?.aboard ?? []));
  }, [waits]);
  return (
    <>
      <div data-region="ending" data-ended={won ? "won" : "lost"} style={{ position: "absolute", top: 0, bottom: 0, left: -left, right: -right, overflow: "hidden" }}>
        <style>{CSS}</style>
        <div style={{ position: "absolute", top: 0, bottom: 0, left, width: props.box.size.w }}>{o === undefined || waits ? null : won ? <Won {...props} o={o} /> : <Lost {...props} o={o} />}</div>
      </div>
      <TrainBar model={props.model} />
    </>
  );
}
