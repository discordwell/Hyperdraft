// Somebody in the office of a morning, or in the place he keeps (core BoardView `caller`; content `Callers`), waiting for
// an answer before a lead is picked: who it is and what he says, and his answers, each with what it costs, what it brings and what comes of it
// another day. An answer that cannot be paid for stands there shut. The run's bar over it holds what they are paid with.

import { useRef } from "react";
import type { Action, BoardView, RunView } from "@yard/core";
import { actionKey, favorOnce } from "@yard/core";
import { nameOf } from "@yard/content-noir";
import type { Frame } from "../../shared/layout/screens.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import { CALLER_ART } from "../../shared/assets/hub-art.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { Calls } from "../../shared/ui/Calls.tsx";
import { NameLabel } from "../../shared/ui/NameUnder.tsx";
import { HisThings, favorTip } from "../../shared/ui/His.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { undoPlace, undoThere } from "../../shared/ui/Undo.tsx";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { pageOfCall, printedCard } from "../../shared/wiki/pages.ts";
import { Card } from "../../shared/ui/card/Card.tsx";
import { skin } from "../../shared/theme/skin.ts";
import type { TipExtra } from "../../shared/ui/Tip.tsx";
import { InDeck, cardsWith, givenWith } from "../InDeck.tsx";
import { OfficeStill } from "./Office.tsx";
import { Face } from "./parts.tsx";

/** Whether a heading says who it is already: "Dot at Your Desk" does for Dot Pruitt, and "The Company Doctor's Tonic" for him. */
const holdsName = (heading: string, who: string): boolean => {
  const words: readonly string[] = heading.toLowerCase().match(/[a-z]+/g) ?? [];
  return who.toLowerCase().split(" ").some((w) => w !== "the" && words.includes(w));
};

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The paintings that have him in his place already: no portrait of him stands before one, and the answers lie below him. */
const PAINTED_THERE: ReadonlySet<string> = new Set(["dayoff/counter", "dayoff/counter.nailed", "dayoff/rest.a2", "dayoff/study.a2", "dayoff/shop.a2", "dayoff/shop.a3"]);
/** Those painted for this page: their lower third is dark for the answers already, so what he holds out stays lit. */
const PAINTED_FOR_IT: ReadonlySet<string> = new Set(CALLER_ART);
/** Where a hand comes down at the left, his name and his words stand at the right. */
const HAND_AT_LEFT: ReadonlySet<string> = new Set(["dayoff/precinct"]);

/** Where he sits low in the picture: on a phone, where the answers are tall, it shows its foot and not its top. */
const SITS_LOW: ReadonlySet<string> = new Set(["dayoff/study.a2"]);

/** Whether an action is an answer given to whoever called (core run/callers.ts `callerAct`). */
export const isAnswer = (a: Action): boolean => a.t === "mech" && a.payload.startsWith("caller:");

type Way = NonNullable<BoardView["caller"]>["ways"][number];

/** What an answer costs and brings, in sentences: held, each word of it can be asked in its turn. */
const saidOf = (w: Way): string => [w.pays === "" ? "" : `Costs ${w.pays}.`, w.gets === "" ? "" : `${capital(w.gets)}.`, w.later ?? ""].filter((s) => s !== "").join(" ");

/** The cards an answer puts into his deck, drawn under its words: "(Chalked Palm)" says nothing of what he takes on (the Morning After, 2026-12-28). */
function cardsDrawn(ids: readonly string[], act: number): TipExtra | undefined {
  const faces = ids.map(printedCard).filter((f) => f !== null);
  if (faces.length === 0) return undefined;
  const { w, h } = skin.card.wide;
  return {
    key: ids.join(" "),
    node: (
      <span style={{ display: "flex", gap: 8 }}>
        {faces.map((f) => (
          <span key={f.card} data-takes-card={f.card} style={{ position: "relative", display: "block", width: w, height: h }}>
            <Card face={f} act={act} w={w} h={h} tip={false} />
          </span>
        ))}
      </span>
    ),
  };
}

function Answer(props: { readonly way: Way; readonly given: boolean; /** The page of whoever asks. */ readonly page: string | null; /** Whoever asks, by name. */ readonly from: string; readonly act: number }) {
  const { content } = useStore().game;
  const w = props.way, given = givenWith(content, props.from, w.label);
  const extra = cardsDrawn(cardsWith(content, props.from, w.label), props.act);
  const tip = useTip(w.owes === undefined ? { page: props.page, title: w.label, line: saidOf(w), only: null, ...(extra === undefined ? {} : { extra }) } : { ...favorTip(w.owes), page: props.page });
  return (
    <ActionButton actionKey={w.key} className={props.given ? "caller-way given" : "caller-way"} tip={tip}>
      <b>{w.label}</b>
      {w.pays !== "" && <span data-side="pays">Costs {w.pays}</span>}
      {w.gets !== "" && <span data-side="gets">{capital(w.gets)}</span>}
      {given !== null && <InDeck piece={given} />}
      {w.owes !== undefined && <span data-side="owes">{favorOnce(w.owes.text)}</span>}
      {w.later !== undefined && <i>{w.later}</i>}
    </ActionButton>
  );
}

export function Caller(props: { readonly caller: NonNullable<BoardView["caller"]>; readonly run: Pick<RunView, "act" | "day">; readonly frame: Frame }) {
  const { act, day } = props.run;
  const { name, by, at, says, ways } = props.caller;
  const snap = useSnap();
  const { acting } = snap;
  // Kept while his page leaves, when the answer is no longer under way.
  const given = useRef<string | null>(null);
  if (acting !== null && isAnswer(acting)) given.current = actionKey(acting);
  const who = nameOf(useStore().game.content, by);
  const there = at === undefined ? undefined : PAINTED_FOR_IT.has(at) ? "dark" : PAINTED_THERE.has(at) ? "" : undefined;
  // At the page's foot the answers end where UNDO stands, while it does.
  const clear = there !== undefined && undoThere(snap) ? props.frame.size.w - undoPlace(props.frame).x + 12 : undefined;
  const words = at !== undefined && HAND_AT_LEFT.has(at) ? "right" : undefined;
  return (
    <div className="hub" data-region="caller">
      <Calls by="knock" />
      <div className="caller-room" data-there={there} data-sits={at !== undefined && SITS_LOW.has(at) ? "low" : undefined} aria-hidden="true">
        {at === undefined ? <OfficeStill frame={props.frame} act={act} day={day} /> : <Art assetKey={at} act={act} fit="cover" />}
      </div>
      <HisThings />
      <div className="caller" data-thing={pageOfCall(name) ?? undefined} data-there={there} data-words-at={words}>
        <div className="caller-who">
          {there === undefined && <Face art={by} act={act} className="caller-face" />}
          <h1>{name}</h1>
          {who !== null && !holdsName(name, who) && <NameLabel who={by} name={who} />}
          {says !== undefined && <p data-words="story">{says}</p>}
        </div>
        <div className="caller-ways" style={{ paddingRight: clear === undefined ? undefined : `calc(${clear}px - var(--caller-side))` }}>
          {ways.map((w) => (
            <Answer key={w.label} way={w} from={name} act={act} page={pageOfCall(name)} given={w.key !== null && w.key === given.current} />
          ))}
        </div>
      </div>
    </div>
  );
}
