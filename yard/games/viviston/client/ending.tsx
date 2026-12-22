// The last page, won or lost: what the story says of it, her as she left and as she became, what arrived, how many lights,
// and who is still aboard. Then once more.

import { PICTURES } from "../story/seams.ts";
import { painted, useWhole } from "./art.ts";
import { nameOf, names } from "./engine.ts";
import { lineOf } from "./face.ts";
import { partsOf } from "./her.ts";
import { Face, Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Page, bodyOf, isPhone } from "./parts.tsx";
import { endOf } from "./say.ts";
import { STARTER_BODY } from "./start.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CHART, END } from "./words.ts";

export function EndPage(props: Props) {
  const { box, model, send } = props;
  const { obs } = model;
  const phone = isPhone(box);
  const body = obs === null ? null : bodyOf(obs);
  const before = useWhole("start", () => partsOf(STARTER_BODY), 900, 300);
  const after = useWhole(JSON.stringify([obs?.deck.map((c) => [c.uid, c.id, c.way]), obs?.people.map((p) => p.id), obs?.arms, obs?.containers]), () => (body === null ? [] : partsOf(body)), 1500, 480);
  if (obs === null || !("at" in obs.page) || obs.page.at !== "end") return null;
  const { won, arrived } = obs.page;
  const { tally } = obs;
  const home = obs.story.filter((l) => l.what === "home");
  const told = endOf(obs, won);
  const scene = painted(told.slot);
  const by = tally.lostTo === null ? null : names((obs.chart.stops.find((s) => s.group === tally.lostTo)?.foes ?? [{ id: tally.lostTo }]).map((f) => f.id));
  return (
    <Page {...props} at="end" place={won ? "arrived" : "end"} without="her" last foot={<><button type="button" className="hf-plain" data-control="to-title" onClick={() => send({ kind: "title" })}>{END.title}</button><button type="button" className="hf-go" data-control="again" data-move-on="again" onClick={() => send({ kind: "newRun", difficulty: obs.difficulty, variant: null, again: true })}>{END.again}<Mark name="go" size={18} /></button></>}>
      <div className="hf-end" data-won={won}>
        <article className="hf-told">
          {scene !== null && <figure className="hf-scene" style={{ backgroundImage: `url("${scene}")` }} role="img" aria-label={told.picture} />}
          <div>
            <h1>{won ? END.won : END.lost}{by !== null && <small>{END.lostLine(by)}</small>}</h1>
            {told.says.map((line) => <p key={line}>{line}</p>)}
          </div>
        </article>
        <div className="hf-two">
          <Whole url={before} says={PICTURES.before} name="before" />
          <Whole url={after} says={won ? PICTURES.won : PICTURES.lost} name="after" />
        </div>
        <ul className="hf-sums">
          <li><b>{won ? arrived : obs.containers}</b><span>{(won ? END.arrived : END.carried)(won ? arrived : obs.containers).replace(/^\d+ /, "")}</span></li>
          <li><b>{obs.lights}</b><span>{END.lights(obs.lights).replace(/^\d+ /, "")}</span></li>
          <li><b>{tally.thrown}</b><span>{END.thrown(tally.thrown).replace(/^\d+ /, "")}</span></li>
          <li><b>{obs.day}</b><span>{END.days(obs.day, CHART.act[obs.act - 1] ?? "")}</span></li>
          <li className="hf-still-aboard"><span>{END.aboard}</span>{obs.people.length === 0 ? <em>{END.nobody}</em> : obs.people.map((p) => <Still key={p.id} id={p.id} size={phone ? 26 : 52} />)}</li>
          {home.length > 0 && !phone && <li className="hf-went"><span>{END.home}</span><em>{home.map((l) => ("id" in l ? nameOf(l.id) : "")).join(", ")}</em></li>}
        </ul>
      </div>
    </Page>
  );
}
const Whole = ({ url, says, name }: { readonly url: string | null; readonly says: string; readonly name: string }) => <figure data-whole={name}><span style={url === null ? undefined : { backgroundImage: `url("${url}")` }} /><figcaption>{says}</figcaption></figure>;
const Still = ({ id, size }: { readonly id: string; readonly size: number }) => <span {...useTip({ title: nameOf(id), line: lineOf(id) })}><Face id={id} size={size} /></span>;
