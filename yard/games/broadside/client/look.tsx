// What opens over any page: the piles, the artifacts and the chart, a tab each.

import { createPortal } from "react-dom";
import { PILE_WORDS } from "../content/words.ts";
import { tongue } from "../content/game.ts";
import type { CardInDeck } from "../../../packages/run/src/types.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { board } from "./board.tsx";
import { Badge, CardFace, useArtifactTip } from "./card.tsx";
import { Chart } from "./chart.tsx";
import type { Model } from "./engine.ts";
import { Grid, grouped } from "./grid.tsx";
import type { Look, Sort } from "./local.ts";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { Empty, type Props, countOf, isPhone, under } from "./parts.tsx";

const PICTURE: Readonly<Record<Look, PictureName>> = { deck: "deck", draw: "stack", gone: "spent", artifacts: "find", chart: "chart" };
const SORTS: readonly Sort[] = ["build", "cost", "name", "taken"];

/** The piles there are now: a fight has two more than the rest of the run. */
function pilesOf(model: Model): Partial<Record<Look, readonly CardInDeck[]>> {
  const { obs } = model;
  if (obs === null) return {};
  const fight = "at" in obs.page && obs.page.at === "fight" ? board.piles(obs.page.fight) : null;
  return { deck: obs.deck, ...(fight === null ? {} : { draw: fight.draw, gone: fight.gone }) };
}

export function Looking(props: Props) {
  const { box, model, send } = props;
  const { look, sort, picked } = model.local;
  const touch = useInputKind() === "touch";
  const { obs } = model;
  if (look === null || obs === null) return null;
  const phone = isPhone(box);
  const piles = pilesOf(model);
  const cards = piles[look];
  const tabs = (["deck", "draw", "gone", "artifacts", "chart"] as const).filter((t) => t === "artifacts" || t === "chart" || piles[t] !== undefined);
  const count = (t: Look): number | null => (t === "artifacts" ? obs.artifacts.length : (piles[t]?.length ?? null));
  const pad = phone ? 12 : 48;
  const room = { w: box.size.w - pad * 2, h: box.size.h - (phone ? 72 : 150) };
  const shown = cards?.find((c) => c.uid === picked);
  const side = touch && cards !== undefined ? (phone ? 262 : 380) : 0;
  return (
    <div className="bs bs-look" data-form={box.form ?? "desk"} data-page="look" data-look={look} style={{ width: box.size.w, height: box.size.h }}>
      {look !== "chart" && createPortal(<div className="bs-under-look" />, under())}
      <nav className="bs-tabs">
        {tabs.map((t) => (
          <UiButton key={t} selected={t === look} label={PILE_WORDS[t]} control={`tab-${t}`} attrs={{ className: "bs-tab" }} onClick={() => send({ kind: "local", msg: { m: "look", look: t } })}>
            <Picture name={PICTURE[t]} size={phone ? 18 : 24} />{(!phone || t === look) && <span>{PILE_WORDS[t]}</span>}{count(t) !== null && <b>{count(t)}</b>}
          </UiButton>
        ))}
        <span className="bs-gap" />
        {cards !== undefined && SORTS.map((s) => <UiButton key={s} selected={s === sort} control={`sort-${s}`} attrs={{ className: "bs-sort" }} onClick={() => send({ kind: "local", msg: { m: "sort", sort: s } })}>{PILE_WORDS.sort[s]}</UiButton>)}
        <UiButton label={PILE_WORDS.close} control="close" attrs={{ className: "bs-open bs-close" }} onClick={() => send({ kind: "cancel" })}><Picture name="close" size={22} /></UiButton>
      </nav>
      {look === "draw" && !phone && <p className="bs-shuffled">{PILE_WORDS.shuffled}</p>}
      {cards !== undefined && (
        <div className="bs-pick">
          <Grid groups={grouped(cards, sort)} w={room.w - side - (side > 0 ? 12 : 0)} h={room.h} most={196} picked={shown?.uid ?? null} {...(touch ? { onPick: (uid: string) => send({ kind: "local", msg: { m: "picked", uid } }) } : {})} />
          {touch && (
            <aside className="bs-side" style={{ width: side }}>
              {shown === undefined ? <p className="bs-empty">{PILE_WORDS.tap}</p> : (
                <div className="bs-change">
                  <CardFace id={shown.id} level={shown.level} w={phone ? 118 : 168} />
                  {tongue.card(shown.id, shown.level).more && <><Picture name="right" size={18} /><CardFace id={shown.id} level={shown.level + 1} w={phone ? 118 : 168} fresh /></>}
                </div>
              )}
            </aside>
          )}
        </div>
      )}
      {look === "artifacts" && (obs.artifacts.length === 0 ? <Empty /> : (
        <ul className="bs-kept">{obs.artifacts.map((held) => <Kept key={held.id} id={held.id} count={countOf(held)} size={phone ? 34 : 56} />)}</ul>
      ))}
      {look === "chart" && <Chart obs={obs} box={box} room={{ x: pad, y: phone ? 60 : 96, ...room }} under={0} live={false} />}
    </div>
  );
}

function Kept(props: { readonly id: string; readonly count: number | undefined; readonly size: number }) {
  return <li {...useArtifactTip(props.id)}><Badge id={props.id} size={props.size} count={props.count} /><span><b>{tongue.name(props.id)}</b><span>{tongue.artifactWords(props.id)}</span></span></li>;
}
