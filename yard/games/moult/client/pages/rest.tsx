// The place she sleeps, sitting up against a tree in the open: sleep there, or work on a card.

import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { useEffect, useRef, useState } from "react";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../../content/index.ts";
import { upgradesAtRest } from "../../mechanics/things.ts";
import { cardFace } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import { FACE, Face, laidFor } from "./face.tsx";
import { seeBetter } from "./deck.tsx";
import type { Props } from "./page.tsx";
import { Beside, Heading, Page, Way, keyOf, onPhone, pageObs, roomOf, unitOf } from "./page.tsx";
import { Rewrite } from "./rewrite.tsx";
import { Sleeper } from "./sleeper.tsx";
import { Spread } from "./spread.tsx";

/** Whether the page stands at a rest stop with its choice open: until its step has cut, though the run is past it already. */
export const atRest = (m: Props["model"]): boolean => pageObs(m)?.legal.some((l) => l.action.t === "offDuty") === true;

export function Rest(props: Props) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "board") return null;
  const { hp, maxHp } = o.run;
  const heals = Math.min(maxHp - hp, o.screen.restHeals);
  const upgrades = upgradesAtRest(game, { relics: o.run.relics.map((r) => r.relic) });
  const does = (what: string): ActionKey | null => keyOf(props.model.legal, (a) => a.t === "offDuty" && a.what === what);
  // The page is held while she sleeps (beats.tsx): what is shown is the evening, and what is so already the morning.
  const { shown, obs } = props.model, asleep = shown != null && obs !== null && shown !== obs && obs.screen.view !== "study";
  return (
    <Page {...props} region="rest" className="m-rest" asleep={asleep}>
      <Beside box={props.box} act={o.run.act} picture="page/rest-1" from={600} fromPhone={256} acted={(url, w) => <Sleeper url={url} w={w} asleep={asleep} act={o.run.act} />} />
      <Heading>Rest</Heading>
      <div className="m-doings">
        <Doing k={does("rest")} held={asleep} on="rest" glyph="health" name="Sleep" big={heals === 0 ? "Not hurt" : `+${heals}`} says={heals === 0 ? "" : `${hp} to ${hp + heals} of ${maxHp} health.`} />
        <Doing k={upgrades === 0 ? null : does("study")} held={asleep && upgrades > 0} on="study" glyph="upgrade" name="Upgrade" big={upgrades === 1 ? "1 card" : `${upgrades} cards`} says={upgrades === 0 ? "Every card you have is upgraded." : "For the rest of the run."} />
      </div>
    </Page>
  );
}

function Doing(props: { readonly k: ActionKey | null; /** It takes no press now, and looks as it did when it took one. */ readonly held: boolean; readonly on: string; readonly glyph: string; readonly name: string; readonly big: string; readonly says: string }) {
  return (
    <ActionButton actionKey={props.k} moveOn={props.on} className="m-doing" attrs={{ "data-does": props.on, ...(props.held ? { "data-held": "" } : {}) }}>
      <span>{props.name}</span>
      <b><Glyph name={props.glyph} size={60} />{props.big}</b>
      {props.says !== "" && <span>{props.says}</span>}
    </ActionButton>
  );
}

/** One of each card of a deck: like cards stand once. */
function eachOnce<C extends { readonly name: string; readonly text: string }>(deck: readonly C[]): readonly C[] {
  return deck.filter((c, i) => deck.findIndex((x) => x.name === c.name && x.text === c.text) === i);
}

/** The card upgraded, what is new on it marked against the card as it is. */
const betterOf = (c: Parameters<typeof faceOf>[0]): CardFace => {
  const now = cardFace(c.card);
  const face = faceOf(c);
  return now === null ? face : { ...face, was: { text: now.text, cost: now.cost } };
};

/** The card as it is. */
const plainOf = (c: Parameters<typeof faceOf>[0]): CardFace => cardFace(c.card) ?? faceOf(c);

/** The one of these she has just made better, while the page is held for it to be seen. */
const madeOf = <C extends { readonly uid: unknown }>(m: Props["model"], of: readonly C[]): C | null => {
  if (m.shown === null || m.obs === null || m.shown === m.obs) return null;
  const was = new Map(m.shown.run.deck.map((c) => [c.uid as unknown, c.tier])), up = m.obs.run.deck.find((c) => c.tier > (was.get(c.uid) ?? c.tier));
  return of.find((c) => c.uid === up?.uid) ?? null;
};

/** The deck as it would be: a press on a card lays it beside what it becomes, and only the button there makes it better. */
export function Study(props: Props) {
  const { box, model } = props;
  const [picked, setPicked] = useState<unknown>(null), ask = useRef<HTMLDivElement>(null);
  const o = pageObs(model), upgrades = o?.screen.view === "study" ? o.screen.upgrades : [];
  const made = madeOf(model, upgrades), on = made ?? upgrades.find((c) => c.uid === picked) ?? null, open = on !== null;
  useEffect(() => {
    if (!open) return;
    ask.current?.querySelector("button")?.focus({ preventScroll: true });
    const shut = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      setPicked(null);
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, [open]);
  if (o?.screen.view !== "study") return null;
  const { left, back } = o.screen;
  const cards = eachOnce(upgrades);
  const finish = keyOf(model.legal, (a) => a.t === "finishStudy");
  const u = unitOf(box);
  const phone = onPhone(box);
  const room = roomOf(box);
  return (
    <Page {...props} region="study" className="m-offer">
      <div className="m-top">
        <Heading>{left === 1 ? "Upgrade a card" : `Upgrade ${left} cards`}</Heading>
        <div className="m-foot">
          {on !== null ? made === null && <button type="button" className="m-way" data-control={WAY_BACK} onClick={() => setPicked(null)}>Back</button>
            : finish !== null && <Way k={finish} on={back === true ? "back" : "done"}>{back === true ? "Back" : "Done"}</Way>}
        </div>
      </div>
      {on !== null ? (
        <Rewrite
          key={on.uid as unknown as number} old={plainOf(on)} next={betterOf(on)} going={made !== null} laid={laidFor(box)}
          scale={phone ? Math.min(0.92, (room.h - 86) / FACE.h) : Math.min(1.95 * u, (room.h - 300 * u) / FACE.h)}
          ask={<div ref={ask}><ActionButton actionKey={keyOf(model.legal, (a) => a.t === "upgrade" && (a.card as unknown) === on.uid)} tip={null} className="m-way m-main">Upgrade</ActionButton></div>}
        />
      ) : (
        <Spread
          cards={cards} keyOf={(c) => c.uid as unknown as number} zone="study" gap={phone ? 12 : 26 * u} most={phone ? 0.95 : 1.4 * u} least={phone ? 0.62 : 0.8 * u}
          room={{ w: room.w - (phone ? 32 : 128 * u), h: room.h - (phone ? 66 : 176 * u) }}
          draw={(c, scale) => <button type="button" className="m-card" data-control={seeBetter(c.uid as unknown as number)} aria-label={`${c.name}: see it upgraded`} onClick={() => setPicked(c.uid)}><Face face={betterOf(c)} scale={scale} zone="study" laid={laidFor(box)} /></button>}
        />
      )}
    </Page>
  );
}
