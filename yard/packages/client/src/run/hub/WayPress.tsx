// The day's one way on (way-on.ts), pressed: on the office's door, in the case file, and on the map and in its district,
// where it stands at its own place. Regression (a player's log, 2026-12-23): on the boss's day, on Act 2's day 11 and on
// a day with nothing open the map was a picture with a face and a name on it, and no press on it did anything.

import type { ReactNode } from "react";
import type { ActNo, CaseId, LeadId } from "@yard/core";
import { whoItIsAbout } from "@yard/core";
import { useStore } from "../../shared/app/context.tsx";
import { ActionButton } from "../../shared/ui/Button.tsx";
import { EnemyFace } from "../../shared/ui/Face.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { CasePicture, FOLLOW_SAYS } from "../LeadCard.tsx";
import { aheadSentence } from "../rule-ahead.ts";
import type { WayOn } from "./way-on.ts";

/**
 * What the day's one way on says where a press goes: GO OUT to walk the beat, FOLLOW and the case's name for a lead, as on
 * its own card, and the name alone for the case today has of its own, which stands under a face.
 */
export function wayLabel(way: WayOn): string {
  return way.to === "walk" ? "GO OUT" : way.to === "case" ? `FOLLOW: ${way.name}` : way.name;
}

/**
 * The press that takes the day on, wherever it stands. `onCard`: a lead's card is opened by it first, with its days, its pay
 * and its FOLLOW, as every other lead's is. Regression (a stranger on a phone, 2026-12-28): one press on THE READING ROOM at the
 * office's door, to learn what it was, began the case, with three leads and somebody at the door unseen.
 */
export function WayPress(props: { readonly way: WayOn; readonly onCard?: (lead: LeadId) => void; readonly className: string; readonly style: React.CSSProperties; readonly children: ReactNode }) {
  const store = useStore();
  const { way, className, style, children } = props;
  const who = way.to === "own" && way.case !== null ? whoItIsAbout(store.game, way.case) : null;
  const tip = useTip(way.to === "walk" ? { page: "t:street-case", title: "Go out", line: "No lead is open, so you walk the streets until you meet a case. It takes the day.", only: null } : { page: who === null ? "t:lead" : `e:${who.enemy}`, title: way.name, line: `${FOLLOW_SAYS}${way.to === "own" ? aheadSentence(store.game.content, way.case, store.getSnapshot().obs?.run.difficulty) : ""}`, only: null });
  if (way.to === "own")
    return (
      <button type="button" {...tip} className={className} style={style} data-control="day-case" data-move-on="follow" onClick={() => store.toDayCase()}>
        {children}
      </button>
    );
  if (way.to === "case" && props.onCard !== undefined) return <CardPress way={way} className={className} style={style} onPress={props.onCard}>{children}</CardPress>;
  return (
    <ActionButton actionKey={way.key} className={className} moveOn={way.to === "walk" ? "walk" : "follow"} style={style} tip={tip}>
      {children}
    </ActionButton>
  );
}

function CardPress(props: { readonly way: Extract<WayOn, { readonly to: "case" }>; readonly className: string; readonly style: React.CSSProperties; readonly onPress: (lead: LeadId) => void; readonly children: ReactNode }) {
  const { way } = props, tip = useTip({ page: "t:lead", title: way.name, line: "The one lead you can follow today. A press turns up its card.", only: null });
  return (
    <button type="button" {...tip} className={props.className} style={props.style} data-control="way-card" data-move-on="go-out" onClick={() => props.onPress(way.lead)}>
      {props.children}
    </button>
  );
}

/** A case of the calendar's in a disc: the one it is about, or its place where nobody is in it. */
export function CaseFace(props: { readonly caseId: CaseId; readonly act: ActNo; readonly size: number }) {
  const { game } = useStore();
  const who = whoItIsAbout(game, props.caseId);
  if (who !== null) return <EnemyFace enemy={who.enemy} act={props.act} size={props.size} ring="var(--mark)" />;
  return (
    <span style={{ display: "block", width: props.size, height: props.size, borderRadius: "50%", overflow: "hidden", position: "relative" }}>
      <CasePicture content={game.content} caseId={props.caseId} act={props.act} />
    </span>
  );
}

/** The day's one way on at its place on the map: the face of the case's man, or the office's boot for a walk, its name under it. */
export function DayPlace(props: { readonly way: WayOn; readonly act: ActNo; readonly at: { readonly x: number; readonly y: number }; readonly size: number }) {
  const { way, size } = props;
  return (
    <WayPress way={way} className="day-place" style={{ left: props.at.x, top: props.at.y }}>
      <span className="day-place-face" style={{ width: size, height: size }}>
        {way.to === "own" && way.case !== null ? <CaseFace caseId={way.case} act={props.act} size={size} /> : <Sym name="boot" size={size * 0.6} />}
      </span>
      <span className="day-place-name">{wayLabel(way)}</span>
    </WayPress>
  );
}
