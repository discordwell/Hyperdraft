// The last page, won or lost: what the story says of it, her as she left and as she became, what arrived, how many lights,
// and who is still aboard. Then once more.

import { PICTURES } from "../story/seams.ts";
import { painted } from "./art.ts";
import { groupName, nameOf } from "./engine.ts";
import { lineOf } from "./face.ts";
import { Face, Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Page, isPhone } from "./parts.tsx";
import { bledOf, endOf } from "./say.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CHART, END } from "./words.ts";

export function EndPage(props: Props) {
  const { box, model, send } = props;
  const { obs } = model;
  if (obs === null || !("at" in obs.page) || obs.page.at !== "end") return null;
  const phone = isPhone(box);
  const { w, h } = box.size;
  const before = painted("ship/start");
  const { won, arrived } = obs.page;
  const { tally } = obs;
  const gone = obs.story.flatMap((l) => (l.what === "home" && "id" in l ? [nameOf(l.id)] : []));
  const home = [...new Set(gone)].map((name) => { const n = gone.filter((x) => x === name).length; return n > 1 ? `${name} \u00d7${n}` : name; });
  const told = endOf(obs, won);
  const scene = painted(told.slot);
  const last = obs.story.findLast((l) => l.what === "won");
  const how = (won ? [last !== undefined && "id" in last ? END.beat(groupName(last.id), obs.blood) : ""] : [tally.lostTo === null ? "" : END.lostLine(groupName(tally.lostTo), model.local.played?.step.near ?? null), bledOf(model.local.played?.step.events ?? [])]).filter((line) => line !== "");
  // She lies as she has become on the right; how she left is a small picture over her.
  const band = [h * (phone ? 0.34 : 0.33), h * (phone ? 0.76 : 0.77)] as const;
  return (
    <Page {...props} at="end" place={!won ? "end" : obs.lights > 0 ? "arrived" : "dark"} last stand={{ x: w * 0.735, y: (band[0] + band[1]) / 2, w: w * 0.5, band, near: 0.5 }} foot={<><button type="button" className="hf-plain" data-control="to-title" onClick={() => send({ kind: "title" })}>{END.title}</button><button type="button" className="hf-go" data-control="again" data-move-on="again" onClick={() => send({ kind: "newRun", difficulty: obs.difficulty, variant: null, again: true })}>{END.again(obs.difficulty === "hard")}<Mark name="go" size={18} /></button></>}>
      <div className="hf-end" data-won={won}>
        <article className="hf-told">
          <h1>{won ? END.won : END.lost}{how.map((line) => <small key={line}>{line}</small>)}</h1>
          {scene !== null && <figure className="hf-scene" style={{ backgroundImage: `url("${scene}")` }} role="img" aria-label={told.picture} />}
          {told.says.map((line) => <p key={line}>{line}</p>)}
        </article>
        <figure className="hf-before"><figcaption>{PICTURES.before}</figcaption><span style={before === null ? undefined : { backgroundImage: `url("${before}")` }} /></figure>
        <p className="hf-after">{won ? PICTURES.won : PICTURES.lost}</p>
        <ul className="hf-sums">
          <li><b>{won ? arrived : obs.containers}</b><span>{(won ? END.arrived : END.carried)(won ? arrived : obs.containers).replace(/^\d+ /, "")}</span></li>
          <li><b>{obs.lights}</b><span>{END.lights(obs.lights).replace(/^\d+ /, "")}</span></li>
          <li><b>{tally.thrown}</b><span>{END.thrown(tally.thrown).replace(/^\d+ /, "")}</span></li>
          <li><b>{obs.day}</b><span>{END.days(obs.day, won ? null : (CHART.act[obs.act - 1] ?? "").replace(/^The /, "the "))}</span></li>
          <li className="hf-still-aboard"><span>{END.aboard}</span>{obs.people.length === 0 ? <em>{END.nobody}</em> : obs.people.map((p) => <Still key={p.id} id={p.id} size={phone ? 26 : 52} />)}</li>
          {home.length > 0 && !phone && <li className="hf-went"><span>{END.home}</span><em>{home.join(", ")}</em></li>}
        </ul>
      </div>
    </Page>
  );
}
const Still = ({ id, size }: { readonly id: string; readonly size: number }) => <span {...useTip({ title: nameOf(id), line: lineOf(id) })}><Face id={id} size={size} /></span>;
