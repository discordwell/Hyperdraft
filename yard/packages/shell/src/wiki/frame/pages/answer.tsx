// The answer to a question that was typed whole, and why a thing could not be done: the wiki's own words at once, and on the
// site, where something answers questions (wiki/ask.ts), its answer in their place when it comes.

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { find } from "../../../../../wiki/src/find.ts";
import type { ModelAnswer, WhyBody } from "../../ask-site.ts";
import { askModel, cutQuestion, hostedPage } from "../../ask-site.ts";
import { Head, Plain, Row, To } from "../bits.tsx";
import { shutBy, untold } from "../made.ts";
import { Answered, askedAt } from "../Found.tsx";
import type { LitPage } from "../state.ts";
import { useFrame, useReading } from "../state.ts";

/** What was answered on this page: going back to a question asks nothing twice. */
const answered = new Map<string, Promise<ModelAnswer | null>>();

type Asked = { readonly said: ModelAnswer | null; readonly waits: boolean };
function useModel(q: string, act: number, why: WhyBody | null): Asked {
  const key = `${why === null ? "ask" : "why"}:${q}`;
  const [got, setGot] = useState<{ readonly key: string; readonly said: ModelAnswer | null } | null>(null);
  const on = hostedPage();
  useEffect(() => {
    if (!on) return;
    let live = true;
    let ask = answered.get(key);
    if (ask === undefined) {
      ask = askModel(q, { act, ...(why === null ? {} : { kind: "why" as const, state: why }) });
      answered.set(key, ask);
      void ask.then((said) => said === null && answered.delete(key));
    }
    void ask.then((said) => live && setGot({ key, said }));
    return () => void (live = false);
  }, [key, on]);
  const here = got?.key === key ? got : null;
  return { said: here?.said ?? null, waits: on && here === null };
}

/** The site's answer, in the wiki's letters: its own paragraphs, and the pages it was read from. */
function Said(props: { readonly said: ModelAnswer }) {
  const { w, reached } = useFrame();
  const from = props.said.pages.filter((p) => w.at.has(p) && !untold(w.at.get(p), reached)).slice(0, 4);
  return (
    <>
      {props.said.answer.split(/\n+/).filter((l) => l.trim() !== "").map((l, i) => (
        <p key={i} className="wk-big">
          <Plain text={l} />
        </p>
      ))}
      {from.length > 0 && (
        <div className="wk-pages">
          {from.map((p) => (
            <Row key={p} to={p} />
          ))}
        </div>
      )}
    </>
  );
}

export function QuestionPage(props: { readonly q: string; readonly lit: LitPage }) {
  const { w, reached } = useFrame(), { opened } = useReading();
  const q = cutQuestion(props.q);
  const { said, waits } = useModel(q, reached.act, null);
  const own = useMemo(() => {
    const found = find(w.index(), q);
    const open = (to: string): boolean => shutBy(w.at.get(to)?.it, reached, opened, to) === null;
    return { asks: (found?.asks ?? []).filter((a) => open(a.ask.on)), hits: (found?.hits ?? []).filter((h) => !untold(w.at.get(h.doc.to), reached)).slice(0, 6) };
  }, [w, q, reached, opened]);
  const best = own.asks[0];
  let answer: ReactNode;
  if (said !== null && (said.held || best === undefined)) answer = <Said said={said} />;
  else if (best !== undefined) answer = <Answered ask={best.ask} lit={props.lit} />;
  else answer = waits ? null : <p className="wk-big">The wiki has no answer to that. These may help.</p>;
  return (
    <div className="wk-prose">
      <Head name={q} />
      <div className="wk-shown wk-alone" role="status">
        {answer}
        {waits && <p className="wk-quiet">{best === undefined ? "Looking it up …" : "Looking further …"}</p>}
      </div>
      {own.asks.length > 1 && (
        <section className="wk-smalls">
          <h3>Asked before</h3>
          {own.asks.slice(best === undefined || said?.held === true ? 0 : 1, 5).map((a) => (
            <p key={a.ask.id}>
              <To to={askedAt(a.ask)} className="wk-k">
                {a.ask.q}
              </To>
            </p>
          ))}
        </section>
      )}
      {own.hits.length > 0 && (
        <div className="wk-pages">
          {own.hits.map((h) => (
            <Row key={h.doc.to} to={h.doc.to} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Why something could not be done: the rule's own reason, which is always there, and further what the site says to it. */
export function WhyPage(props: { readonly reason: string; readonly state: WhyBody }) {
  const { reached } = useFrame();
  const { said, waits } = useModel(props.reason, reached.act, props.state);
  return (
    <div className="wk-prose">
      <Head name="Why not?" />
      <p className="wk-big">
        <Plain text={props.reason} />
      </p>
      {said !== null && <Said said={said} />}
      {waits && (
        <p className="wk-quiet" role="status">
          Looking further …
        </p>
      )}
    </div>
  );
}
