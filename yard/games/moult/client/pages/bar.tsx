// The bar over every page of a run: her health and pearls at the left with what she keeps, her jars, deck and map at the
// right. Three places for jars are there, empty or not, as long as nothing is cut for them.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { FavorView, Observation } from "../../../../packages/core/src/index.ts";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem, RunBar } from "../../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Shape } from "../engine.tsx";
import { BAR_H, HERO } from "../table.tsx";
import { grownOf } from "./kept.tsx";
import { useCounted } from "./goes.tsx";
import { useTipOn } from "./meaning.tsx";
import { moreOf } from "./more.ts";
import { onPhone } from "./page.tsx";
import { PEARL, SLEEPS, TRADES } from "./times.ts";
import { tradeOf, tradedAt } from "./trade.ts";
import { game } from "../../content/index.ts";
import { pearls } from "../../mechanics/kinds.ts";
import { Waiting, marksOf } from "./waiting.tsx";

/** How many jars she has places for. */
const PLACES = 3;

/** `jars` false: a page that has them at hand already (the fight). `map`: the page is the map itself. */
export function Bar(props: Pick<ViewProps<Shape>, "box" | "model" | "send"> & { readonly jars?: boolean; readonly map?: boolean; /** She sleeps: her health goes up to what it will be. */ readonly asleep?: boolean }) {
  const o = props.model.shown ?? props.model.obs;
  // Pearls are paid at once, whatever is still on its way for them; what a won fight paid comes in as its page opens.
  const purse = (o?.screen.view === "encounter" ? o : (props.model.obs ?? o))?.run.gold ?? 0, paid = moreOf(o).paid?.gold ?? 0;
  const trade = tradeOf(props.model), gold = useCounted(purse, purse - paid, PEARL.after + PEARL.goes, tradedAt(trade, "gold"));
  const has = props.model.view?.hp ?? o?.run.hp ?? 0, moves = props.asleep === true || trade !== null;
  const mends = useCounted(moves ? (props.model.obs?.run.hp ?? has) : has, has, 0, trade === null ? SLEEPS.heals : tradedAt(trade, "health"), trade === null ? SLEEPS.healing : TRADES.gets);
  if (o === null) return null;
  const hp = moves ? mends : has;
  const { run } = o, back = game.content.economy.healAfterCase[run.difficulty];
  // A phone's bar has room for some seven pictures a finger can tell apart: with more, one press opens them all.
  // What healed her is said by her health, where the number changes: the fight she won, on the page after it, and a rest on the map (there it had been read as what a road pays; players, 2026-12-23).
  const healed = props.map === true ? (props.model.rest?.heal ?? 0) : (moreOf(o).paid?.healed ?? 0);
  const gathers = onPhone(props.box) && run.relics.length + 2 * marksOf(moreOf(o).owed).length > 7;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H }}
      left={
        <>
          <BarItem glyph="health" n={`${hp}/${run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${run.maxHp}`} tip={{ title: `Health ${hp} of ${run.maxHp}`, line: `At 0 the run is over. ${back === 0 ? "A won fight gives none back." : `A won fight gives ${back} back.`}` }} />
          {healed > 0 && <b className="m-healed" role="status" aria-label={`Healed ${healed}`}>+{healed}</b>}
          <BarItem glyph="gold" n={gold} valueOf="gold" label={`Pearls ${run.gold}`} tip={{ title: pearls(run.gold), line: "Spent at a shop." }} />
          <Strip>
            {gathers ? <Opens glyph="relic" word="Relics" n={run.relics.length} control="relics" onClick={() => props.send({ kind: "drawer", open: "relics" })} tip={{ title: `Your relics, ${run.relics.length}`, line: "" }} /> : <Kept run={run} />}
            <Waiting of={o} />
          </Strip>
        </>
      }
      right={
        <>
          {props.jars !== false && <Jars jars={run.favors ?? []} />}
          <Opens glyph="deck" word="Deck" n={run.deck.length} control="deck" onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${run.deck.length} cards`, line: "" }} />
          {run.map !== undefined && <Opens glyph="map" word="Map" control="map" here={props.map === true} onClick={() => props.send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: "" }} />}
        </>
      }
      variant={run.tuning?.name ?? null}
    />
  );
}

/** A press on the bar that opens a page over this one, with its name on it. */
export function Opens(props: { readonly glyph: string; readonly word: string; readonly n?: number; readonly control: string; readonly tip: TipWords; /** What it opens is the page she is on. */ readonly here?: boolean; readonly onClick: () => void }) {
  const tip = useTip(props.tip);
  return (
    <button type="button" {...tip} className="m-opens" data-control={props.control} aria-label={props.n === undefined ? props.word : `${props.word}, ${props.n}`} {...(props.here === true ? { "aria-pressed": true } : { onClick: props.onClick })}>
      <Glyph name={props.glyph} size={18} />
      <span>{props.word}</span>
      {props.n !== undefined && <b data-value-of={props.control}>{props.n}</b>}
    </button>
  );
}

/** What she keeps and what waits for her. The relics draw together, one over the edge of the next, until all are in sight; then the empty places for jars make way; past that it turns with the wheel or a finger. */
function Strip(props: { readonly children: ReactNode }) {
  const at = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const strip = at.current!, bar = strip.parentElement!;
    bar.removeAttribute("data-tight");
    if (strip.scrollWidth > strip.clientWidth) bar.setAttribute("data-tight", "");
  });
  return <span ref={at} className="m-strip" onWheel={(e) => { e.currentTarget.scrollLeft += e.deltaY; }}>{props.children}</span>;
}

function Kept(props: { readonly run: Observation["run"] }) {
  if (props.run.relics.length === 0) return null;
  return (
    <span data-region="relics" className="m-kept">
      {props.run.relics.map((r) => (
        <Thing key={r.relic} art={`relic/${r.relic}`} name={r.name} says={r.text} page={`r:${r.relic}`} n={grownOf(props.run, r.relic)} />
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

function Thing(props: { readonly art: string; readonly name: string; readonly says: string; readonly page?: string; readonly n?: string | undefined }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, props.page === undefined ? {} : { page: props.page });
  return (
    <span {...tip} role="img" aria-label={`${props.name}${props.n === undefined ? "" : `, ${props.n}`}: ${props.says}`} className="m-thing">
      <Art artKey={props.art} w={30} h={30} fit="contain" />
      {props.n !== undefined && <b>{props.n}</b>}
    </span>
  );
}

function NoJar() {
  const tip = useTip({ title: "Room for a jar", line: "A jar is used once, on your turn, and costs nothing. Shops sell them, and beasts leave them." });
  return <span {...tip} role="img" aria-label="Room for a jar" className="m-thing" data-empty=""><Glyph name="potion" size={26} /></span>;
}
