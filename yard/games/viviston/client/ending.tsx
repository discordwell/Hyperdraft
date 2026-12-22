// The last page, won or lost: her as she set out and as she became, one over the other; what arrived, how many lights,
// and who is still aboard. Then once more.

import { tongue } from "../content/game.ts";
import { useWhole } from "./art.ts";
import { nameOf, names } from "./engine.ts";
import { partsOf } from "./her.ts";
import { Face, Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Page, bodyOf, isPhone } from "./parts.tsx";
import { STARTER_BODY } from "./start.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CHART, END } from "./words.ts";

export function EndPage(props: Props) {
  const { box, model, send } = props;
  const { obs } = model;
  const phone = isPhone(box);
  const body = obs === null ? null : bodyOf(obs);
  const [w, h] = [1400, 420];
  const before = useWhole("start", () => partsOf(STARTER_BODY), w, h);
  const after = useWhole(JSON.stringify([obs?.deck.map((c) => [c.uid, c.id, c.way]), obs?.people.map((p) => p.id), obs?.arms, obs?.containers]), () => (body === null ? [] : partsOf(body)), w, h);
  if (obs === null || !("at" in obs.page) || obs.page.at !== "end") return null;
  const { won, arrived } = obs.page;
  const { tally } = obs;
  const home = obs.story.filter((l) => l.what === "home");
  return (
    <Page {...props} at="end" without="her" last foot={<><button type="button" className="hf-plain" data-control="to-title" onClick={() => send({ kind: "title" })}>{END.title}</button><button type="button" className="hf-go" data-control="again" data-move-on="again" onClick={() => send({ kind: "newRun", difficulty: obs.difficulty, variant: null, again: true })}>{END.again}<Mark name="go" size={18} /></button></>}>
      <div className="hf-end" data-won={won}>
        <header><h1>{won ? END.won : END.lost}</h1><p>{won ? END.wonLine : END.lostLine(tally.lostTo === null ? "Nobody" : names((obs.chart.stops.find((s) => s.group === tally.lostTo)?.foes ?? [{ id: tally.lostTo }]).map((f) => f.id)))}</p></header>
        <div className="hf-two">
          {([[END.before, before], [END.after, after]] as const).map(([says, url]) => <figure key={says}><span style={url === null ? undefined : { backgroundImage: `url("${url}")` }} /><figcaption>{says}</figcaption></figure>)}
        </div>
        <ul className="hf-sums">
          <li><b>{won ? arrived : obs.containers}</b><span>{(won ? END.arrived : END.carried)(won ? arrived : obs.containers).replace(/^\d+ /, "")}</span></li>
          <li><b>{obs.lights}</b><span>{END.lights(obs.lights).replace(/^\d+ /, "")}</span></li>
          <li><b>{tally.thrown}</b><span>{END.thrown(tally.thrown).replace(/^\d+ /, "")}</span></li>
          <li><b>{obs.day}</b><span>days, to {CHART.act[obs.act - 1]}</span></li>
          <li className="hf-still-aboard"><span>{END.aboard}</span>{obs.people.length === 0 ? <em>{END.nobody}</em> : obs.people.map((p) => <Still key={p.id} id={p.id} size={phone ? 26 : 52} />)}</li>
          {home.length > 0 && !phone && <li className="hf-went"><span>{END.home}</span><em>{home.map((l) => ("id" in l ? nameOf(l.id) : "")).join(", ")}</em></li>}
        </ul>
      </div>
    </Page>
  );
}
const Still = ({ id, size }: { readonly id: string; readonly size: number }) => <span {...useTip({ title: nameOf(id), line: tongue.personWords(id) })}><Face id={id} size={size} /></span>;
