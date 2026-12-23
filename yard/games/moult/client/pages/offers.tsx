// What a fight or a chest leaves: cards to have one of written into her entry (takes.tsx), or relics, and then what the
// fight paid stands beside the heading.

import { useEffect } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { relicsOffered } from "../../../../packages/core/src/index.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../../content/index.ts";
import { cardFace } from "../pack.tsx";
import { groundOf } from "../stage/scene.ts";
import type { Owned } from "./deck.tsx";
import { foughtIn } from "./killed.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Paid } from "./more.ts";
import { moreOf } from "./more.ts";
import { Falls, Opens, fetchOyster, useOpens } from "./oyster.tsx";
import type { Props } from "./page.tsx";
import { Page, Said, Way, keyOf, onPhone, pageObs, useStill } from "./page.tsx";
import { InOyster, Prize } from "./prize.tsx";
import { Takes } from "./takes.tsx";

export function Reward(props: Props) {
  const { model, box } = props;
  const o = pageObs(model);
  const screen = o?.screen.view === "reward" ? o.screen : null;
  const { legal } = model;
  const choice = screen?.choice ?? null;
  const cards = choice?.choice === "card" ? choice.options : [];
  const relics = choice === null ? [] : relicsOffered(choice);
  const on = legal.filter((l) => l.action.t !== "takeCard" && l.action.t !== "takeRelic" && l.action.t !== "travel");
  const last = o === null ? undefined : o.run.map?.stops.find((s) => s.id === o.run.map!.at);
  const chest = last?.kind === "chest";
  const { fought } = moreOf(o), ground = fought === null ? undefined : groundOf({ enemies: [], case: { id: fought } } as never);
  const fell = chest || fought === null ? [] : foughtIn(fought), oyster = chest && relics.length > 0;
  // The replay holds this page once she has taken one: the run has it already, and the page not yet.
  const has = (of: Observation | null, r: string): boolean => of?.run.relics.some((x) => x.relic === r) ?? false;
  const taken = relics.find((r) => has(model.obs, r.relic) && !has(o, r.relic)) ?? null, still = useStill();
  const opens = useOpens(oyster && !still ? `${o!.run.act} ${last!.id} ${o!.run.day} ${o!.run.gold} ${o!.run.deck.map((c) => c.uid).join()}` : null) && taken === null;
  useEffect(() => { if (chest) fetchOyster(); }, [chest]);
  const ways = on.map((l) => (
    <Way key={l.key} k={l.key} on={l.action.t === "skipCard" ? "skip" : "leave"}>
      {l.action.t === "skipCard" ? "Take none" : l.action.t === "leaveRelic" ? "Leave it" : "Go on"}
    </Way>
  ));
  if (o !== null && cards.length > 0) {
    const held = new Set(o.run.deck.map((c) => c.uid)), took = o === model.obs ? null : (model.obs?.run.deck.find((c) => !held.has(c.uid)) ?? null);
    return (
      <Page {...props} region="reward" ground={ground} fell={fell}>
        <Takes
          box={box} deck={o.run.deck as unknown as readonly Owned[]} relics={o.run.relics.map((r) => r.relic)} took={took?.card ?? null} strip={ground !== undefined && !onPhone(box)} none={took === null && ways} paid={<PaidOut paid={moreOf(o).paid} brief={false} />}
          cards={cards.map((of) => ({ of, k: keyOf(legal, (a) => a.t === "takeCard" && a.card === of.card) }))}
        />
      </Page>
    );
  }
  if (o !== null && relics.length > 0) {
    const offers = { box, act: o.run.act, took: taken?.relic ?? null, none: taken === null && ways, paid: <PaidOut paid={moreOf(o).paid} brief={oyster} />, things: relics.map((r) => ({ id: r.relic, name: r.name, says: r.text, k: keyOf(legal, (a) => a.t === "takeRelic" && a.relic === r.relic) })) };
    return (
      <Page {...props} region="reward">
        {oyster ? <InOyster {...offers} over={still ? undefined : taken !== null ? (room) => <Falls room={room} /> : opens ? (room) => <Opens room={room} /> : undefined} /> : <Prize {...offers} ground={ground ?? null} fell={fell} his={taken === null || !isHis(taken.relic)} />}
      </Page>
    );
  }
  // Nothing there to have.
  return (
    <Page {...props} region="reward" ground={chest ? undefined : ground} fell={fell} className="m-offer">
      <div className="m-top">
        <PaidOut paid={moreOf(o).paid} brief={false} />
      </div>
      <div className="m-foot">
        {ways}
      </div>
    </Page>
  );
}

/** Whether a relic is one that a great foe has on him, and nobody else. */
const isHis = (relic: string): boolean => game.content.relics?.[relic as never]?.place !== undefined;

/** `brief`: a jar stands there as its picture alone, and says itself where it is pointed at. */
function PaidOut(props: { readonly paid: Paid | null; readonly brief: boolean }) {
  if (props.paid === null) return null;
  const { gold, jars } = props.paid;
  return (
    <p className="m-paid" data-region="paid">
      {gold > 0 && <span><Glyph name="gold" size={30} />+{gold}</span>}
      {jars.map((j, i) => {
        const jar = game.content.favors?.[j as never];
        return jar === undefined ? null : <JarFound key={i} id={j} name={jar.name} brief={props.brief} />;
      })}
    </p>
  );
}

function JarFound(props: { readonly id: string; readonly name: string; readonly brief: boolean }) {
  const does = cardFace(`jar_${props.id}`)?.text ?? "";
  const tip = useTipOn({ title: props.name, line: `${does} Used once, on your turn. Costs nothing.`.trim() }, does);
  return (
    <span {...tip}>
      <i className="m-jar"><Art artKey={`jar/${props.id}`} w={58} h={58} fit="contain" /></i>
      {props.brief ? <Said>And a jar: {props.name}</Said> : <span className="m-jar-says"><b>And a jar: {props.name}</b><small>{does}</small></span>}
    </span>
  );
}

export type Screen<V extends Observation["screen"]["view"]> = Extract<Observation["screen"], { view: V }>;
