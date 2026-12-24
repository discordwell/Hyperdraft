// The place she sleeps, lying by her fire: sleep there, or work on a card (study.tsx). Each is a paragraph beside the
// picture, as a choice at an event is one (choice.tsx): a sign and its number, and the words where it is pointed at.

import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import type { ReactNode } from "react";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../../content/index.ts";
import { upgradesAtRest } from "../../mechanics/things.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { Paraph } from "./choice.tsx";
import { Slip } from "./entry.tsx";
import { grown, grownOnPhone } from "./grown.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { Beside, Heading, Page, keyOf, pageObs } from "./page.tsx";
import { Sleeper } from "./sleeper.tsx";

/** Whether the page stands at a rest stop with its choice open: until its step has cut, though the run is past it already. */
export const atRest = (m: Props["model"]): boolean => pageObs(m)?.legal.some((l) => l.action.t === "offDuty") === true;

export function Rest(props: Props) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "board") return null;
  const { hp, maxHp } = o.run;
  const heals = Math.min(maxHp - hp, o.screen.restHeals);
  // The rule lets her open an empty page of upgrades; this page does not.
  const upgrades = o.run.deck.some((c) => !c.upgraded && c.type !== "junk") ? upgradesAtRest(game, { relics: o.run.relics.map((r) => r.relic) }) : 0;
  const does = (what: string): ActionKey | null => keyOf(props.model.legal, (a) => a.t === "offDuty" && a.what === what);
  // The page is held while she sleeps (beats.tsx): what is shown is the evening, and what is so already the morning.
  const { shown, obs } = props.model, asleep = shown != null && obs !== null && shown !== obs && obs.screen.view !== "study";
  return (
    <Page {...props} region="rest" className="m-rest" asleep={asleep}>
      <Beside box={props.box} act={o.run.act} picture="page/rest-1" from={600} fromPhone={256} acted={(url, w) => <Sleeper url={url} w={w} asleep={asleep} act={o.run.act} />} />
      <Heading>Rest</Heading>
      <div className="m-doings">
        <Doing k={does("rest")} held={asleep} on="rest" name="Sleep" line={heals === 0 ? "" : `From ${hp} to ${hp + heals} of your ${maxHp} health.`}>
          {heals === 0 ? <span>You are not hurt.</span> : <em><Glyph name="health" size={48} />+{heals}</em>}
        </Doing>
        <Doing k={upgrades === 0 ? null : does("study")} held={asleep && upgrades > 0} on="study" name={upgrades > 1 ? `Upgrade ${upgrades} cards` : "Upgrade a card"} line={upgrades === 0 ? "" : `Choose ${upgrades > 1 ? "them" : "it"} from your deck. ${upgrades > 1 ? "They stay" : "It stays"} upgraded for the rest of the run.`}>
          {upgrades === 0 && <span className="m-not">Every card you have is upgraded.</span>}
        </Doing>
      </div>
    </Page>
  );
}

function Doing(props: { readonly k: ActionKey | null; /** It takes no press now, and looks as it did when it took one. */ readonly held: boolean; readonly on: string; readonly name: string; /** What it does, where it is pointed at; none where the page says why it cannot be done. */ readonly line: string; readonly children: ReactNode }) {
  const tip = useTipOn({ title: props.name, line: props.line }, props.line);
  return (
    <ActionButton actionKey={props.k} moveOn={props.on} tip={props.line === "" ? null : tip} className="m-doing" attrs={{ "data-tip-clear": "others", "data-does": props.on, ...(props.held ? { "data-held": "" } : props.k === null ? { "data-shut": "" } : {}) }}>
      <Slip />
      <Paraph />
      <span className="m-doing-says"><b>{props.name}</b>{props.children}</span>
    </ActionButton>
  );
}

const { fillet } = MANNER.book, P = '[data-form="phone"]', u = (n: number): string => `calc(${n} * var(--u))`;
export const REST_CSS = `
.m-doings { position: absolute; left: ${u(96)}; top: ${u(196)}; width: ${u(470)}; display: flex; flex-direction: column; gap: ${u(56)}; }
.m-doing.m-doing.m-doing { position: relative; display: grid; grid-template-columns: ${u(44)} 1fr; column-gap: ${u(18)}; align-items: start; width: 100%; margin: 0; padding: ${u(8)} 0; background: none !important; border: none; color: ${INK.iron}; text-align: left; white-space: normal; opacity: 1; }
.m-doing.m-doing.m-doing:disabled { cursor: default; }
.m-doing > :not(.m-slip) { position: relative; } .m-doing > .m-paraph { width: ${u(42)}; height: ${u(45)}; margin-top: ${u(3)}; }
.m-doing > .m-slip.m-slip { left: ${u(-20)}; top: ${u(-8)}; width: calc(100% + ${u(32)}); height: calc(100% + ${u(16)}); transition: opacity .1s; }
.m-doing:not(:disabled):hover > .m-slip, .m-doing:focus-visible > .m-slip { opacity: 1; }
.m-doing.m-doing:focus-visible { outline: none; box-shadow: none; } .m-doing.m-doing:is(:active, [data-down]):not(:disabled) { translate: none; filter: none; } .m-doing:is(:active, [data-down], :focus-visible) > .m-slip path { stroke-width: 2.8; }
.m-doing-says { display: flex; flex-direction: column; align-items: flex-start; font-family: var(--font-body); font-weight: 500; font-size: ${grown(`max(15px, ${u(27)})`)}; line-height: 1.2; }
.m-doing-says > b { font-family: var(--font-display); font-weight: 600; font-size: max(20px, ${u(46)}); line-height: 1.1; margin-bottom: ${u(14)}; text-decoration: underline ${fillet.gold} 2.4px; text-underline-offset: .18em; }
.m-doing:hover:not(:disabled) b { text-decoration-thickness: 4px; } [data-shut] > .m-doing-says > b { text-decoration: none; }
.m-doing-says > em { display: flex; align-items: center; gap: ${u(14)}; margin: ${u(2)} 0 ${u(8)}; font-family: var(--font-display); font-style: normal; font-weight: 700; font-size: max(30px, ${u(76)}); line-height: 1; color: ${INK.verdigris}; } .m-doing-says > em svg { width: .8em; height: .8em; }

${P} .m-doings { left: 16px; top: 62px; width: 230px; gap: 14px; }
${P} .m-doing.m-doing.m-doing { grid-template-columns: 20px 1fr; column-gap: 9px; padding: 4px 0; min-height: 48px; } ${P} .m-doing > .m-paraph { width: 20px; height: 22px; margin-top: 1px; }
${P} .m-doing > .m-slip.m-slip { left: -8px; top: -3px; width: calc(100% + 12px); height: calc(100% + 6px); }
${P} .m-doing-says { font-size: ${grownOnPhone("16px")}; } ${P} .m-doing-says > b { font-size: 22px; margin-bottom: 7px; } ${P} .m-doing-says > em { font-size: 34px; gap: 8px; }
`;
