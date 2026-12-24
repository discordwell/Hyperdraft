// How the game is played: how a turn goes, what makes it hard, how a run goes. Each step has beside it what it speaks of,
// drawn by the game itself and not photographed, so it is never out of date and every card on it leads to its page.

import { useLayoutEffect, useRef } from "react";
import type { Pic as PicKey, Step } from "../../../../../wiki/src/entries.ts";
import { CARD_W, CardBox, Head, Pic, SmallAsks, To, Txt, cls } from "../bits.tsx";
import type { Wiki } from "../made.ts";
import { headOf } from "../made.ts";
import { useFrame } from "../state.ts";

/** How high the panel of a step is within its edges, and how large a thing stands in it that has it for itself. */
const PANEL = { desk: { high: 200, sign: 116, foe: 196 }, phone: { high: 126, sign: 74, foe: 122 }, tall: { high: 146, sign: 84, foe: 142 } } as const;

/** What stands beside a step, of what it names: a card this wiki does not have is not drawn. */
const shownIn = (w: Wiki, s: Step): readonly PicKey[] => (s.shows ?? []).filter((p) => !p.startsWith("c:") || w.at.has(p));

function Shown(props: { readonly pics: readonly PicKey[] }) {
  const { w, form, box, draw } = useFrame();
  const at = PANEL[form], n = props.pics.length;
  // How wide a panel is within its edges is the dress's too: what is wider together stands smaller.
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = row.current!, panel = el.parentElement!, { paddingLeft, paddingRight } = getComputedStyle(panel);
    const room = panel.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    el.style.transform = el.offsetWidth > room ? `scale(${room / el.offsetWidth})` : "";
  }, [box.w, box.h, form, n]);
  const things = props.pics.map((p) => {
    if (p.startsWith("c:")) return <CardBox key={p} id={p.slice(2)} at="step" />;
    const size = p.startsWith("e:") ? at.foe : Math.round(at.sign * (n === 1 ? 1 : n === 2 ? 0.84 : n === 3 ? 0.7 : 0.58));
    const pic = <Pic pic={p} w={p.startsWith("e:") ? Math.round(Math.min(size, CARD_W[form].step / draw.shape)) : size} h={size} />;
    return w.at.has(p) ? (
      <To key={p} to={p}>
        {pic}
      </To>
    ) : (
      <span key={p}>{pic}</span>
    );
  });
  return (
    <div ref={row} className="wk-ph-row">
      {things}
    </div>
  );
}

/** A step: what it speaks of, and its words under that. With nothing to show it is its words alone, and its number stands beside them. */
function StepOf(props: { readonly s: Step; readonly n: number | null }) {
  const { w } = useFrame();
  const pics = shownIn(w, props.s), n = props.n !== null && <em>{props.n}</em>;
  return (
    <figure className={cls("wk-step2", pics.length === 0 && "wk-told-only")}>
      {pics.length > 0 && (
        <div className="wk-ph">
          <Shown pics={pics} />
          {n}
        </div>
      )}
      <figcaption>
        {pics.length === 0 && n}
        <div>
          <b>{props.s.head}</b>
          <p>
            <Txt text={props.s.text} />
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export function HowPage() {
  const { w, form, tutorial } = useFrame();
  const { how, pages, game } = w.e;
  const sign = form !== "desk" ? 44 : 62;
  return (
    <div className="wk-how">
      <Head name={how === null ? game.title : headOf(w, "how")}>
        <p>{how === null ? (game.hook ?? "") : (how.line ?? "Two minutes, and you can start.")}</p>
        {tutorial !== undefined && (
          <button type="button" className="wk-btn wk-tutor" data-wk-tutorial="" title={tutorial.line} onClick={tutorial.open}>
            {tutorial.title}
          </button>
        )}
      </Head>
      {how !== null && (
        <>
          <div className="wk-steps">
            {how.turn.map((s, i) => (
              <StepOf key={s.head} s={s} n={i + 1} />
            ))}
          </div>
          {(how.hard ?? []).length > 0 && (
            <>
              <h2>What makes it hard</h2>
              <div className="wk-hards">
                {how.hard!.map((s) => (
                  <div key={s.head}>
                    {s.shows?.[0] !== undefined && <Pic pic={s.shows[0]} w={sign} h={sign} />}
                    <span>
                      <b>{s.head}</b>
                      <p>
                        <Txt text={s.text} />
                      </p>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
          {(how.run ?? []).length > 0 && (
            <>
              <h2>How a run goes</h2>
              <div className="wk-steps">
                {how.run!.map((s) => (
                  <StepOf key={s.head} s={s} n={null} />
                ))}
              </div>
            </>
          )}
        </>
      )}
      {pages.length > 0 && (
        <>
          <h2>The rest of it</h2>
          <div className="wk-allw">
            {pages.map((p) => (
              <To key={p.id} to={`u:${p.id}`}>
                {p.name}
              </To>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** A page of the game's own. */
export function OwnPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w } = useFrame();
  const p = w.e.pages.find((x) => x.id === props.id);
  if (p === undefined) return null;
  return (
    <div className="wk-prose">
      <Head name={p.name} />
      {p.text.map((t, i) => (
        <p key={i} className={i === 0 ? "wk-big" : undefined}>
          <Txt text={t} />
        </p>
      ))}
      <SmallAsks on={`u:${p.id}`} asked={props.ask} />
    </div>
  );
}
