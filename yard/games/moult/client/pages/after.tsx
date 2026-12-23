// What a choice at an event did: the same place and whoever stands in it, the last word said there, and each thing that
// went and came as it is now: a number counts from what it was, a better card lies beside the one it was. The run is on
// its map already (mechanics/road.ts `cameAt`); the button only closes the page.

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../../content/index.ts";
import type { CameAt, Told } from "../../mechanics/road.ts";
import type { Model, Tried } from "../engine.tsx";
import { GLYPH, Thing, figureIn, placeOf, whoLine } from "../event.tsx";
import { cardFace, upgradesOf } from "../pack.tsx";
import { Face } from "./face.tsx";
import { Figures } from "./figures.tsx";
import type { Props } from "./page.tsx";
import { Heading, Page, onPhone, pageObs, unitOf } from "./page.tsx";

/** What the choice just made did, while its page is open. */
export const cameOf = (m: Model): CameAt | null => (m.came === null ? null : ((pageObs(m) as Tried | null)?.came ?? null));

const useStill = (): boolean => levelOf(useSnap().shell.settings.motion) === "off";

const COUNT_MS = 700, WAIT_MS = 250;
/** A number on its way from what it was to what it is. */
function Count({ from, to }: { readonly from: number; readonly to: number }) {
  const still = useStill();
  const [n, setN] = useState(still ? to : from);
  useEffect(() => {
    if (still || from === to) return setN(to);
    const t0 = performance.now() + WAIT_MS;
    let at = requestAnimationFrame(function go(now) {
      const k = Math.min(1, Math.max(0, (now - t0) / COUNT_MS));
      setN(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
      if (k < 1) at = requestAnimationFrame(go);
    });
    return () => cancelAnimationFrame(at);
  }, [from, to, still]);
  return <>{n}</>;
}

const faceAt = (id: string, tier: number) => { const plain = cardFace(id); return plain !== null && tier > 0 ? (upgradesOf(plain)?.[0] ?? plain) : plain; };

/** One thing that went or came. */
function Did(props: { readonly of: Told; readonly paid: boolean; readonly purse: NonNullable<Model["came"]>; readonly scale: number; readonly phone: boolean }): ReactNode {
  const { of, paid, purse, scale, phone } = props;
  const words = <span className="m-did-says">{of.done}</span>;
  if (of.cards !== undefined) {
    return (
      <span className="m-did" data-of="cards">
        <span className="m-did-faces">{of.cards.map((c, i) => {
          const was = faceAt(c.id, c.from), is = faceAt(c.id, c.to);
          return was !== null && is !== null && (
            <span key={i} className="m-did-better">
              {/* A phone has room for one: what is new on it is green. */}
              {!phone && <Face face={was} scale={scale * 0.8} zone="event" />}
              {!phone && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10H13V4.6L22 12L13 19.4V14H2Z" fill="currentColor" /></svg>}
              <Face face={{ ...is, was: { text: was.text, cost: was.cost } }} scale={scale} zone="event" />
            </span>
          );
        })}</span>
        {words}
      </span>
    );
  }
  if (of.card !== undefined) {
    const face = faceAt(of.card.id, of.card.tier);
    // What is paid in cards goes, but for the bad ones, which come.
    const goes = of.glyph === "remove" || (paid && game.content.cards[of.card.id]?.type !== "junk");
    return <span className="m-did" data-of="card" data-goes={goes ? "" : undefined}>{face !== null && <Face face={face} scale={scale} zone="event" />}{words}</span>;
  }
  if (of.relic !== undefined || of.jar !== undefined) return <span className="m-did" data-of="thing"><Thing of={of} scale={scale} phone={phone} /></span>;
  const from = of.glyph === "gold" ? "gold" : of.glyph === "health" ? "hp" : of.glyph === "most" ? "maxHp" : null;
  if (from !== null) return <span className="m-did" data-of="count"><b><Glyph name={GLYPH[of.glyph]} size={34} /><Count from={purse.was[from]} to={purse.is[from]} /></b>{words}</span>;
  return <span className="m-did" data-of="waits"><Glyph name={GLYPH[of.glyph]} size={34} />{words}</span>;
}

export function After(props: Props) {
  const at = cameOf(props.model), purse = props.model.came, still = useStill();
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), []);
  if (at === null || purse === null) return null;
  const phone = onPhone(props.box), u = unitOf(props.box);
  const pairs = [...at.pays, ...at.gets].reduce((n, x) => n + (x.cards?.length ?? 0), 0);
  const scale = phone ? 0.6 : Math.min(1, pairs < 2 ? 1 : 1.7 / pairs) * u;
  const who = whoLine(at);
  const did = (xs: readonly Told[], paid: boolean): ReactNode => xs.map((x) => <Did key={x.done} of={x} paid={paid} purse={purse} scale={scale} phone={phone} />);
  return (
    <Page {...props} region="came" picture={placeOf(at.id)} className="m-event m-came">
      <Figures of={figureIn(at)} room={phone ? { w: 190, h: 310 } : { w: 540 * u, h: 850 * u }} />
      <Heading line={who === null && at.after === null ? undefined : <>{who}{at.after !== null && <span data-words="story">{at.after}</span>}</>}>{at.name}</Heading>
      <section className="m-done" data-still={still ? "" : undefined}>
        <b>{at.label}</b>
        <div data-side="pays">{did(at.pays, true)}</div>
        <div data-side="gets">{did(at.gets, false)}</div>
      </section>
      <div className="m-foot">
        <TipButton buttonRef={go} focusOpens={false} words={{ title: "Go on", line: "Back to the road." }} className="m-way" data-control="go-on" data-move-on="event" onClick={() => props.send({ kind: "local", msg: { t: "walkedOn" } })}>
          Go on
        </TipButton>
      </div>
    </Page>
  );
}
