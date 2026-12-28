// How the game is played: how a turn goes, what makes it hard, how a run goes. Each step has beside it what it speaks of,
// drawn by the game itself and not photographed, so it is never out of date and every card on it leads to its page.

import { Fragment, useLayoutEffect, useRef } from "react";
import type { PageEntry, Pic as PicKey, Step } from "../../../../../wiki/src/entries.ts";
import { bare } from "../../../../../wiki/src/entries.ts";
import { CARD_W, CardBox, Head, Pic, Plain, SmallAsks, To, Txt, Wide, cls } from "../bits.tsx";
import type { Wiki } from "../made.ts";
import { headOf, once, untold } from "../made.ts";
import { useFrame } from "../state.ts";

/** How high the panel of a step is within its edges, and how large a thing stands in it that has it for itself. */
const PANEL = { desk: { high: 200, sign: 116, foe: 196 }, phone: { high: 126, sign: 74, foe: 122 }, tall: { high: 146, sign: 84, foe: 142 } } as const;

/** What stands beside a step, of what it names: a card this wiki does not have is not drawn. */
const shownIn = (w: Wiki, s: Step): readonly PicKey[] => (s.shows ?? []).filter((p) => !p.startsWith("c:") || w.at.has(p));

function Shown(props: { readonly pics: readonly PicKey[] }) {
  const { w, form, box, draw } = useFrame();
  const at = PANEL[form], n = props.pics.length;
  // How large a panel is within its edges is the window's and the dress's too: what is wider together, or higher, stands smaller.
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = row.current!, panel = el.parentElement!, { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(panel);
    const wide = panel.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight), high = panel.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
    const fits = Math.min(1, wide / el.offsetWidth, high / el.offsetHeight);
    el.style.transform = fits < 1 ? `scale(${fits})` : "";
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

/** Where a page of the game's own is listed that says nothing else. */
const REST = "The rest of it";
/** Up to so many under one head stand each with its first line, as the first words do; more are a list of names. */
const FEW = 6;

/**
 * The game's own pages under one head, at the end. Regression (two new players, 2026-12-27): of one page there stood its bare
 * name, with no line under it and nothing that said it could be pressed.
 */
function Listed(props: { readonly pages: readonly PageEntry[]; readonly sign: number }) {
  const { pages, sign } = props;
  if (pages.length > FEW)
    return (
      <div className="wk-allw">
        {pages.map((p) => (
          <To key={p.id} to={`u:${p.id}`}>
            {p.pic !== undefined && <Pic pic={p.pic} w={sign} h={sign} />}
            <span className="wk-k">{p.name}</span>
          </To>
        ))}
      </div>
    );
  return (
    <div className="wk-firsts wk-owns">
      {pages.map((p) => (
        <To key={p.id} to={`u:${p.id}`} className="wk-first">
          <Pic pic={p.pic ?? null} w={sign} h={sign} />
          <b>
            <span className="wk-k">{p.name}</span>
          </b>
          <p>
            <Plain text={bare(p.text[0] ?? "")} />
          </p>
        </To>
      ))}
    </div>
  );
}

/** A step: what it speaks of, and its words under that. With nothing to show it is its words alone, and its number stands beside them. */
function StepOf(props: { readonly s: Step; readonly n: number | null }) {
  const { w } = useFrame();
  const { scene } = props.s, pics = scene === undefined ? shownIn(w, props.s) : [], told = scene === undefined && pics.length === 0;
  const n = props.n !== null && <em>{props.n}</em>;
  return (
    <figure className={cls("wk-step2", told && "wk-told-only")}>
      {scene !== undefined && (
        <div className="wk-ph wk-ph-scene">
          <Wide pic={scene} alt="" />
          {n}
        </div>
      )}
      {pics.length > 0 && (
        <div className="wk-ph">
          <Shown pics={pics} />
          {n}
        </div>
      )}
      <figcaption>
        {told && n}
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
  const { w, form, tutorial, reached } = useFrame();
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
          {(how.harder ?? []).length > 0 && (
            <>
              <h2>After a win on Hard</h2>
              <p>Win on Hard, and it gets one more rule, in this order. The ones before it stay. The minus and the plus under Hard on the title take them off and put them back, but only a win with all the rules you have opened opens the next one.</p>
              <div className="wk-hards" data-region="harder">
                {how.harder!.map((s, i) => (
                  <div key={s.head} style={{ alignItems: "flex-start" }}>
                    <span>
                      {/* As the shell calls it (session/past.ts `levelName`), which this frame takes nothing from. */}
                      <b>{`Hard +${i + 1}`}</b>
                      <p>
                        {s.head} <Txt text={s.text} />
                      </p>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {once(pages.map((p) => p.under ?? REST)).map((head) => {
        const under = pages.filter((p) => (p.under ?? REST) === head && !untold(w.at.get(`u:${p.id}`), reached));
        return under.length === 0 ? null : (
          <Fragment key={head}>
            <h2>{head}</h2>
            <Listed pages={under} sign={sign} />
          </Fragment>
        );
      })}
    </div>
  );
}

/** A page of the game's own. */
export function OwnPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w, form } = useFrame();
  const p = w.e.pages.find((x) => x.id === props.id);
  if (p === undefined) return null;
  const high = form !== "desk" ? 220 : 420;
  return (
    <div className={cls("wk-prose", p.pic !== undefined && "wk-pictured")}>
      {p.pic !== undefined && <Pic pic={p.pic} w={high} h={high} />}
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
