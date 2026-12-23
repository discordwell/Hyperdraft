// The place she sleeps, sitting up against a tree in the open: sleep there, or work on a card.

import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { useState } from "react";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../../content/index.ts";
import { upgradesAtRest } from "../../mechanics/things.ts";
import { cardFace } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import { Face, laidFor } from "./face.tsx";
import type { Props } from "./page.tsx";
import { Beside, Heading, Page, Way, keyOf, onPhone, pageObs, roomOf, unitOf } from "./page.tsx";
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

/** The card as it is now, before the face shown as the upgrade preview. */
const plainOf = (c: Parameters<typeof faceOf>[0]): CardFace => ({ ...(cardFace(c.card) ?? faceOf(c)), uid: Number(c.uid ?? 0) });

function UpgradePair(props: { readonly old: CardFace; readonly next: CardFace; readonly scale: number; readonly laid: number; readonly k: ActionKey | null; readonly moving?: boolean }) {
  const pair = (
    <span className="m-upgrade-pair" data-upgrade-pair="" data-moving={props.moving === true ? "" : undefined}>
      <span className="m-upgrade-side m-upgrade-old"><i>Old</i><Face face={props.old} scale={props.scale} zone="study" laid={props.laid} /></span>
      <span className="m-upgrade-arrow" aria-hidden="true">→</span>
      <span className="m-upgrade-side m-upgrade-new"><i>New</i><Face face={{ ...props.next, was: { text: props.old.text, cost: props.old.cost } }} scale={props.scale} zone="study" laid={props.laid} /></span>
    </span>
  );
  return props.k === null ? <span className="m-upgrade-pick">{pair}</span> : <ActionButton actionKey={props.k} className="m-card m-upgrade-pick">{pair}</ActionButton>;
}

function UpgradePick(props: { readonly card: Parameters<typeof faceOf>[0]; readonly scale: number; readonly onPick: () => void; readonly laid: number }) {
  return <UiButton onClick={props.onPick} label={`See ${props.card.name} upgrade`} attrs={{ "data-pick": "upgrade" }}><span className="m-card m-upgrade-pick"><Face face={betterOf(props.card)} scale={props.scale} zone="study" laid={props.laid} /></span></UiButton>;
}

/** The deck as it would be, to pick the one that is made better. */
export function Study(props: Props) {
  const { box, model } = props;
  const [picked, setPicked] = useState<number | null>(null);
  const o = pageObs(model);
  if (o?.screen.view !== "study") return null;
  const { left, upgrades, back } = o.screen;
  const cards = eachOnce(upgrades);
  const pickedCard = picked === null ? null : cards.find((c) => c.uid === picked) ?? null;
  const previous = model.shown;
  const moving = previous !== null && previous !== model.obs && previous.screen.view === "study";
  const changed = moving && previous !== null ? previous.run.deck.find((before) => model.obs?.run.deck.some((after) => after.uid === before.uid && after.tier > before.tier)) : undefined;
  const changedNow = changed === undefined || previous === null ? null : previous.run.deck.find((c) => c.uid === changed.uid) ?? null;
  const changedAfter = changed === undefined ? null : model.obs?.run.deck.find((c) => c.uid === changed.uid) ?? null;
  const finish = keyOf(model.legal, (a) => a.t === "finishStudy");
  const u = unitOf(box);
  const phone = onPhone(box);
  const room = roomOf(box);
  const confirm = pickedCard === null ? null : keyOf(model.legal, (a) => a.t === "upgrade" && (a.card as unknown) === pickedCard.uid);
  return (
    <Page {...props} region="study" className="m-offer">
      <div className="m-top">
        <Heading>{left === 1 ? "Upgrade a card" : `Upgrade ${left} cards`}</Heading>
        <div className="m-foot">
          {pickedCard === null ? finish !== null && <Way k={finish} on={back === true ? "back" : "done"}>{back === true ? "Back" : "Done"}</Way> : <button type="button" className="m-way" onClick={() => setPicked(null)}>Back</button>}
        </div>
      </div>
      {moving && changedNow !== null && changedAfter !== null ? (
        <div className="m-upgrade-stage" data-upgrading="">
          <UpgradePair old={plainOf(changedNow)} next={faceOf(changedAfter)} scale={phone ? 0.75 : Math.min(1.35, 1.4 * u)} laid={laidFor(box)} k={null} moving />
        </div>
      ) : pickedCard !== null ? (
        <div className="m-upgrade-stage">
          <UpgradePair old={plainOf(pickedCard)} next={betterOf(pickedCard)} scale={phone ? 0.68 : Math.min(1.2, 1.28 * u)} laid={laidFor(box)} k={null} />
          <div className="m-upgrade-confirm"><ActionButton actionKey={confirm} className="m-way m-main" attrs={{ "data-upgrade-confirm": "" }}>Upgrade</ActionButton></div>
        </div>
      ) : (
        <Spread
          cards={cards} keyOf={(c) => c.uid as unknown as number} zone="study" gap={phone ? 12 : 26 * u} most={phone ? 0.95 : 1.4 * u} least={phone ? 0.62 : 0.8 * u}
          room={{ w: room.w - (phone ? 32 : 128 * u), h: room.h - (phone ? 66 : 176 * u) }}
          draw={(c, scale) => <UpgradePick card={c} scale={scale} laid={laidFor(box)} onPick={() => setPicked(c.uid as number)} />}
        />
      )}
    </Page>
  );
}
