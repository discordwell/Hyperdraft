// The bar over every page of a run: her health and gold at the left with what she keeps, her jars, deck and map at the
// right. Three places for jars are always there, empty or not.

import type { FavorView, Observation } from "../../../../packages/core/src/index.ts";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { BarItem, RunBar } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Shape } from "../engine.tsx";
import { BAR_H, HERO } from "../table.tsx";

/** How many jars she has places for. */
const PLACES = 3;

export function Bar(props: Pick<ViewProps<Shape>, "box" | "model" | "send">) {
  const o = props.model.shown ?? props.model.obs;
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  const { run } = o;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H }}
      left={
        <>
          <BarItem glyph="health" n={`${hp}/${run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${run.maxHp}`} tip={{ title: `Health ${hp} of ${run.maxHp}`, line: "At 0 the run is over. It does not come back between fights." }} />
          <BarItem glyph="gold" n={run.gold} valueOf="gold" label={`Gold ${run.gold}`} tip={{ title: `${run.gold} gold`, line: "Spent at a shop." }} />
          <Kept run={run} />
        </>
      }
      right={
        <>
          <Jars jars={run.favors ?? []} />
          <BarItem glyph="deck" n={run.deck.length} valueOf="deck" label={`Deck ${run.deck.length}`} control="deck" onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${run.deck.length} cards`, line: "Every card you own." }} />
          {run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => props.send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: "Every stop of the act and the ways between them." }} />}
        </>
      }
      variant={run.tuning?.name ?? null}
    />
  );
}

function Kept(props: { readonly run: Observation["run"] }) {
  if (props.run.relics.length === 0) return null;
  return (
    <span data-region="relics" className="m-kept">
      {props.run.relics.map((r) => (
        <Thing key={r.relic} art={`relic/${r.relic}`} name={r.name} says={r.text} page={`r:${r.relic}`} />
      ))}
    </span>
  );
}

function Jars(props: { readonly jars: readonly FavorView[] }) {
  const empty = Math.max(0, PLACES - props.jars.length);
  return (
    <span data-region="jars" className="m-kept">
      {props.jars.map((j, i) => (
        <Thing key={`${j.favor}:${i}`} art={`jar/${j.favor}`} name={j.name} says={j.text} />
      ))}
      {Array.from({ length: empty }, (_, i) => (
        <NoJar key={i} />
      ))}
    </span>
  );
}

function Thing(props: { readonly art: string; readonly name: string; readonly says: string; readonly page?: string }) {
  const tip = useTip({ title: props.name, line: props.says }, props.page === undefined ? {} : { page: props.page });
  return (
    <span {...tip} role="img" aria-label={`${props.name}: ${props.says}`} className="m-thing">
      <Art artKey={props.art} w={30} h={30} fit="contain" />
    </span>
  );
}

function NoJar() {
  const tip = useTip({ title: "Room for a jar", line: "A jar is used once, on your turn, and costs nothing. Shops sell them, and beasts leave them." });
  return <span {...tip} role="img" aria-label="Room for a jar" className="m-thing" data-empty="" />;
}
