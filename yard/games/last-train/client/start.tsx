// A fight the game opens by itself (content/starts.ts; the Slag Run is the one there is), from the title's quiet line or
// its own address (`?start=slag`): the page it waits on, what the crew say as fire and cows are first met, and the one
// page after it, won or lost, whose main way on is a run. Both pages are the title's poster over again: the start's own
// train going by on its act's line, and a board under it. Nothing of a start is a run of his (the shell's
// `Engine.starts`), so the run he has waits, and the last page leads back to it.

import type { CSSProperties, ReactNode } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import type { StartId } from "../content/starts.ts";
import { STARTS } from "../content/starts.ts";
import { bible } from "./chart.tsx";
import { castName } from "./said.ts";
import type { LtObs, Model, Shape, Started } from "./shape.tsx";
import { ART, CONTROL, cardKind, openKey, pageObs } from "./shape.tsx";

type Props = ViewProps<Shape>;

/** A start by its fight's name: "The Slag Run". */
export const startName = (id: StartId): string => game.content.cases[fight(STARTS[id].fight)]!.name;

// 2026-12-22: the line on the title, the words asked for: keep them.
export const START_LINK = "The Slag Run: ten minutes with the lever";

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
  return s === undefined || s.at === "fight" ? null : s;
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

/** The page a start waits on, and the one after its fight. */
export function StartPage(props: Props & { readonly start: Started }) {
  const { start, model, send } = props;
  const phone = props.box.form === "phone";
  const { w: W, h: H } = props.box.size;
  const saved = model.shell.save.kind === "ok";
  const open = openKey(start.id);
  const begin = useTip({ title: startName(start.id), line: "The Ladles are on the line ahead." });
  const again = () => {
    send({ kind: "start", name: start.id });
    send({ kind: "act", key: open });
  };
  const heading = start.at === "door" ? startName(start.id) : start.at === "won" ? `${startName(start.id)}: beaten` : `${startName(start.id)}: lost`;
  const says: ReactNode =
    start.at === "door" ? (
      <p data-words="story" style={{ margin: 0 }}>{bible(`start/${start.id}/who`)}</p>
    ) : start.at === "won" ? (
      <Say by="stoker" path={`start/${start.id}/won`} />
    ) : (
      // On a phone in one row: it has the width for both and not the height.
      <div className={phone ? "row" : "col"} style={{ gap: phone ? 20 : 12, justifyContent: "center", flexWrap: "nowrap" }}>
        <Say by="villain" path="loss/line" />
        <Say by="player" path="loss/answer" />
      </div>
    );
  const w = phone ? Math.min(W - 32, 560) : start.at === "door" ? 560 : 660;
  // Under the rail the page's train runs on (scene.tsx `startScene`).
  const top = startRail(W, H) + (phone ? 8 : Math.round(H * 0.05));
  return (
    <div data-region={start.at === "door" ? "start" : "ending"} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div data-region="title-board" className="col plate" style={{ position: "absolute", left: (W - w) / 2, top, width: w, boxSizing: "border-box", alignItems: "stretch", gap: phone ? 8 : 12, padding: phone ? "10px 16px 12px" : "18px 26px 20px", borderRadius: "var(--radius)", textAlign: "center", fontSize: phone ? 14 : "var(--fs-lg)", lineHeight: 1.35, textWrap: "balance" }}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 20 : start.at === "door" ? "var(--fs-title)" : 44, whiteSpace: "nowrap" }}>{heading}</h1>
        {says}
        {start.at !== "door" && <p style={{ margin: 0 }}>{bible(`start/${start.id}/run`)}</p>}
        <div className="row" style={{ gap: 10, flexWrap: "nowrap", marginTop: 4 }}>
          {start.at === "door" ? (
            <>
              <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" style={{ ...PRESS, flex: "0 0 30%" }} onClick={() => send({ kind: "title" })}>
                BACK
              </TipButton>
              <ActionButton actionKey={open} tip={begin} control="start" moveOn="start" style={PRESS}>
                START
              </ActionButton>
            </>
          ) : (
            <>
              <TipButton words={{ title: "Again", line: `${startName(start.id)}, from its first turn.` }} data-control="again" data-move-on="start" style={{ ...QUIET, ...PRESS, flex: "0 0 30%" }} onClick={again}>
                AGAIN
              </TipButton>
              {saved ? (
                <TipButton words={{ title: "Your run", line: "Go back to your saved run, where you left it." }} data-control="continue" data-move-on="continue" style={PRESS} onClick={() => send({ kind: "continue" })}>
                  BACK TO YOUR RUN
                </TipButton>
              ) : (
                <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control={CONTROL.newRun} data-move-on="new-run" style={PRESS} onClick={() => send({ kind: "newRunPage" })}>
                  START A RUN
                </TipButton>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** The most a start's board is tall on a phone, with the room round it. */
const PHONE_BOARD = 195;
/** The rail's row on a start's pages: high enough on the shortest phone for the board's controls to stand whole under it. */
export const startRail = (_W: number, H: number): number => Math.round(Math.min(0.42 * H, H - PHONE_BOARD));

// ---- what the crew say in its fight --------------------------------------------------------------------------------------

/**
 * What the crew say as something new is there to see, a line a turn: a carriage alight on the first; on the next, with the
 * whole train still aboard, what the lever's last pull does, while she can pull it; then what the cows aboard do. Null in
 * a run, and where there is nothing new. Regression (played, 2026-12-22): "Pull that lever all the way" was said on turn
 * 3, to a player who had just pulled it and could not again.
 */
export function crewSays(o: LtObs | null): { readonly by: string; readonly text: string } | null {
  if (o?.start?.at !== "fight" || o.inner.screen.view !== "encounter") return null;
  const { turn } = o.inner.screen;
  const wide = o.inner.legal.some((l) => l.action.t === "endTurn" && l.action.payload.endsWith(":wo"));
  const cows = o.fight?.train.flatcars.some((f) => (f.cows ?? 0) > 0) === true;
  const line = turn === 1 ? (["stoker", "fire"] as const) : turn === 2 && wide ? (["stoker", "wide"] as const) : turn === 3 && cows ? (["ox", "cows"] as const) : null;
  return line === null ? null : { by: castName(line[0]), text: bible(`start/${o.start.id}/${line[1]}`) };
}
