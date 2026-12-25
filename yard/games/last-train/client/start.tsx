// A fight the game opens by itself (content/starts.ts), from the title or its own address (`?start=slag`). The Slag Run
// has the page it waits on, what the crew say as fire and cows are first met, and the one page after it, won or lost,
// whose main way on is a run. On both the start's own train goes by on its act's line: under it the door is lettered, and
// what came of the fight stands on a board. Nothing of a start is a run of his (the shell's `Engine.starts`), so the run
// he has waits, and the last page leads back to it. The tutorial's fight is made as a start too, and the shell opens it
// (tutorial.tsx).

import type { CSSProperties, ReactNode } from "react";
import type { Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Form } from "../../../packages/shell/src/layout/screens.ts";
import { useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import type { StartId } from "../content/starts.ts";
import { STARTS } from "../content/starts.ts";
import { useEscape } from "./back.ts";
import { bible } from "./chart.tsx";
import { drawnAt } from "./front.ts";
import { CutTitle, OVER } from "./kit.tsx";
import { castName } from "./said.ts";
import type { LtObs, Model, Shape, Started } from "./shape.tsx";
import { ART, PAGED, cardKind, openKey, pageObs } from "./shape.tsx";

type Props = ViewProps<Shape>;

/** A start by its fight's name: "The Slag Run". */
export const startName = (id: StartId): string => game.content.cases[fight(STARTS[id].fight)]!.name;

// 2026-12-24: the line on the title, the words asked for in place of the first ones, which did not say what it is: keep them.
export const START_LINK = "One fight with a finished train";

// ---- the title's quiet line --------------------------------------------------------------------------------------------

/** The Slag Run on the title, under its board: a link, so it can be opened in a page of its own or passed on. */
export function StartLink(props: { readonly send: Props["send"]; readonly style?: CSSProperties }) {
  const tip = useTip({ title: startName("slag"), line: "One fight, with a train that is already built. Your saved run waits." });
  return (
    <a
      {...tip}
      href="?start=slag"
      data-control="start-slag"
      data-move-on="start"
      style={{ color: "inherit", textDecorationThickness: 1, textUnderlineOffset: 4, ...props.style }}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        props.send({ kind: "start", name: "slag" });
      }}
    >
      {START_LINK}
    </a>
  );
}

// ---- its two pages -----------------------------------------------------------------------------------------------------

/** Whether the page is one of a start's own (it waits at its fight, or is past it), and which; null in its fight and in a run. */
export function startPage(m: Pick<Model, "obs" | "shown">): Started | null {
  const s = pageObs(m)?.start;
  return s === undefined || s.at === "fight" || (s.at === "door" && s.id !== PAGED) ? null : s;
}

/** The start's train as its pages show it: what it was given, or what rode at its fight's last whistle. */
export function startTrain(m: Pick<Model, "obs" | "shown" | "before">): readonly string[] {
  const s = pageObs(m)?.start;
  if (s === undefined) return [];
  const { coupled, flatcars } = STARTS[s.id];
  const last = s.at === "door" ? null : (m.before?.fight?.train.flatcars ?? null);
  return Array.from({ length: flatcars }, (_, i) => {
    const uid = last?.find((f) => f.flatcar === i + 1)?.card?.uid;
    const kind = last === null ? (coupled[i] ?? null) : uid === undefined ? null : cardKind(m.before!.inner, uid);
    return kind === null ? ART.empty : ART.car(kind);
  });
}

/** What one of the cast says on the board, the speaker named. */
function Say(props: { readonly by: string; readonly path: string }) {
  return (
    <p data-words="story" style={{ margin: 0 }}>
      <span className="display">{castName(props.by)}: </span>
      {bible(props.path)}
    </p>
  );
}

const PRESS: CSSProperties = { minHeight: 44, flex: "1 1 0" };

/** Where everything of the door stands: BACK and START in the two corners a page goes back and on by, the start's name and its line on the ground under its train. */
export function doorLayout(box: Size, form: Form) {
  const d = drawnAt(form, box);
  const desk = form === "desk";
  const { w: W, h: H } = box;
  const across = W / 844;
  const back: Rect = desk ? { x: 44 * d, y: H - 76 * d, w: 132 * d, h: 52 * d } : { x: 14 * across, y: H - 58, w: 72 * across, h: 44 };
  const start: Rect = desk ? { x: W - 432 * d, y: H - 182 * d, w: 384 * d, h: 144 * d } : { x: W - 204 * across, y: H - 86, w: 184 * across, h: 72 };
  const rail = startRail(box.w, box.h);
  const low = desk ? 1 : box.h / 390;
  const name = desk ? { x: 44 * d, y: rail + 104 * d, px: 96 * d } : { x: 16, y: rail + 34 * low, px: 40 * low };
  const line = { x: name.x + 4 * d, y: name.y + name.px * 1.26, w: desk ? 860 * d : Math.min(560, box.w - 32), px: asText(desk ? Math.max(18, 27 * d) : 14) };
  return { name, line, back, start, px: desk ? { back: 27 * d, start: 104 * d } : { back: asText(17), start: 48 } };
}

/** The page a start waits at, lettered over its train's own land (a look at it, 2026-12-23: it was a board of another make). */
function Door(props: Props & { readonly start: Started }) {
  const { start, send } = props;
  const l = doorLayout(props.box.size, props.box.form ?? "desk");
  const begin = useTip({ title: startName(start.id), line: "The Ladles are on the line ahead." });
  const page = useEscape(() => send({ kind: "title" }));
  const place = (r: Rect, px: number | string): CSSProperties => ({ ...at(r), padding: 0, minWidth: 0, minHeight: 0, fontSize: px });
  return (
    <div ref={page} data-region="start" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <CutTitle as="h1" px={l.name.px} style={{ position: "absolute", left: l.name.x, top: l.name.y, whiteSpace: "nowrap" }}>
        {startName(start.id)}
      </CutTitle>
      <p data-words="story" style={{ position: "absolute", left: l.line.x, top: l.line.y, width: l.line.w, margin: 0, fontSize: l.line.px, fontWeight: 600, lineHeight: 1.3, textWrap: "balance", ...OVER }}>
        {bible(`start/${start.id}/who`)}
      </p>
      <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" style={place(l.back, l.px.back)} onClick={() => send({ kind: "title" })}>
        BACK
      </TipButton>
      <ActionButton actionKey={openKey(start.id)} tip={begin} control="start" moveOn="start" style={place(l.start, l.px.start)}>
        START
      </ActionButton>
    </div>
  );
}

/** The page after a start's fight. */
function Past(props: Props & { readonly start: Started }) {
  const { start, send } = props;
  const phone = props.box.form === "phone";
  const { w: W, h: H } = props.box.size;
  const { onward, regular, hard } = useStarts();
  const again = () => {
    send({ kind: "start", name: start.id });
    send({ kind: "act", key: openKey(start.id) });
  };
  const heading = start.at === "won" ? `${startName(start.id)}: beaten` : `${startName(start.id)}: lost`;
  const says: ReactNode =
    start.at === "won" ? null : (
      // On a phone in one row: it has the width for both and not the height.
      <div className={phone ? "row" : "col"} style={{ gap: phone ? 20 : 12, justifyContent: "center", flexWrap: "nowrap" }}>
        <Say by="villain" path="loss/line" />
        <Say by="player" path="loss/answer" />
      </div>
    );
  const w = phone ? Math.min(W - 32, 560) : 660;
  // Under the rail the page's train runs on (scene.tsx `startScene`).
  const top = startRail(W, H) + (phone ? 8 : Math.round(H * 0.05));
  return (
    <div data-region="ending" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div data-region="title-board" className="col plate" style={{ position: "absolute", left: (W - w) / 2, top, width: w, boxSizing: "border-box", alignItems: "stretch", gap: phone ? 8 : 12, padding: phone ? "10px 16px 12px" : "18px 26px 20px", borderRadius: "var(--radius)", textAlign: "center", fontSize: phone ? asText(14) : "var(--fs-lg)", lineHeight: 1.35, textWrap: "balance" }}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 20 : 44, whiteSpace: "nowrap" }}>{heading}</h1>
        {says}
        <p style={{ margin: 0 }}>{bible(`start/${start.id}/run`)}</p>
        <div className="row" style={{ gap: 10, flexWrap: "nowrap", marginTop: 4 }}>
          <TipButton words={{ title: "Again", line: `${startName(start.id)}, from its first turn.` }} data-control="again" data-move-on="start" style={{ ...QUIET, ...PRESS, flex: "0 0 30%" }} onClick={again}>
            AGAIN
          </TipButton>
          {onward !== null ? (
            <TipButton words={{ title: "Your run", line: "Go back to your saved run, where you left it." }} data-control="continue" data-move-on="continue" style={PRESS} onClick={() => send({ kind: "continue" })}>
              BACK TO YOUR RUN
            </TipButton>
          ) : (
            <>
              {[regular, hard].map((way) => (
                <button key={way.id} {...way.button} style={PRESS}>
                  {way.word.toUpperCase()}
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** The page the Slag Run waits on, and the one after its fight. */
export const StartPage = (props: Props & { readonly start: Started }): ReactNode => (props.start.at === "door" ? <Door {...props} /> : <Past {...props} />);

/** The most a start's board is tall on a phone, with the room round it. */
const PHONE_BOARD = 195;
/** The rail's row on a start's pages: high enough on the shortest phone for the board's controls to stand whole under it. */
export const startRail = (_W: number, H: number): number => Math.round(Math.min(0.42 * H, H - PHONE_BOARD));

// ---- what the crew say in its fight --------------------------------------------------------------------------------------

/**
 * What the crew say as something new is there to see, a line a turn: a carriage alight on the first; on the next, with the
 * whole train still aboard, what the lever's last pull does, while she can pull it; then what the cows aboard do. Null in
 * any other fight, and where there is nothing new. Regression (played, 2026-12-22): "Pull that lever all the way" was said on turn
 * 3, to a player who had just pulled it and could not again.
 */
export function crewSays(o: LtObs | null): { readonly by: string; readonly text: string } | null {
  if (o?.start?.id !== "slag" || o.start.at !== "fight" || o.inner.screen.view !== "encounter") return null;
  const { turn } = o.inner.screen;
  const wide = o.inner.legal.some((l) => l.action.t === "endTurn" && l.action.payload.endsWith(":wo"));
  const cows = o.fight?.train.flatcars.some((f) => (f.cows ?? 0) > 0) === true;
  const line = turn === 1 ? (["stoker", "fire"] as const) : turn === 2 && wide ? (["stoker", "wide"] as const) : turn === 3 && cows ? (["ox", "cows"] as const) : null;
  return line === null ? null : { by: castName(line[0]), text: bible(`start/${o.start.id}/${line[1]}`) };
}
