// The story as it is told: a leaf with one picture over the most of it, and its line or two under the picture. The opening
// is told so, and what comes between the acts and at the end of a run. Where a picture is not painted yet, whoever is in it
// stands on the ground it happens on.

import type { ReactNode, SyntheticEvent } from "react";
import { useEffect, useRef } from "react";
import type { IntroDrawn, IntroLine } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import type { PersonId } from "../../content/people.ts";
import { PEOPLE } from "../../content/people.ts";
import { fieldOf } from "../book/Leaf.tsx";
import type { Props } from "./page.tsx";
import type { Stands } from "./figures.tsx";
import { beast, painted, person } from "./figures.tsx";
import { Picture, STAGE, hugged, onPhone, pictureOf, sized, unitOf } from "./page.tsx";
import { ACTED_CSS, Acted } from "./acted.tsx";
import { PAINTED, SHAPES } from "./pictures.ts";

/** How long a page of the story has been up before a press goes on from it, in ms: a stranger's second press on Start took the opening's first picture away before it was read; a key held down went through all four. From one picture to the next a press is only kept from counting twice. */
const STANDS_MS = 450, AGAIN_MS = 180;
/** The words come in over the picture, and are there within half a second of it (the lead, 2026-12-23); the way on is there from the start. */
const WORDS_CSS = "@keyframes m-words { from { opacity: 0; } to { opacity: 1; } } .m-told [data-region=scene] > div { animation: m-words .25s .2s both; }";

/** `foe:` and a beast's id: it stands there as in the fight. */
type Who = PersonId | "her" | "soft" | "cast" | "loy-as-her" | `foe:${string}`;
const FIGURE: Readonly<Partial<Record<Who, readonly [of: string, key: string]>>> = { her: ["her", "hero/idle"], soft: ["her", "hero/soft"], cast: ["cast", "cast/stand"] };
const figure = (who: Who): readonly Stands[] => (who.startsWith("foe:") ? [beast(who.slice(4))] : FIGURE[who] === undefined ? person(who) : painted(...FIGURE[who]));
/** Where a picture happens, by the first name its own begins with; paper where that is not painted either. */
const PLACES: readonly (readonly [picture: string, ground: string])[] = [
  ["open", "hanger-wood"],
  ["sold-stag", "fallen-oak"], ["loy-stag", "fallen-oak"], ["sold-wallfish", "chalk-hole"], ["loy-wallfish", "chalk-hole"], ["sold-hornet", "hollow-beech"], ["loy-hornet", "hollow-beech"],
  ["hasp", "hasp-front"], ["loy", "hasp-street"], ["gone-off", "hasp-street"],
  ["acres", "king-back"], ["door", "king-door"], ["minds", "king-door"], ["king", "king-door"],
];
/** Who is in a picture whose words do not say it, or that has none: he stands there in what he bought. */
const CAST: Readonly<Record<string, readonly Who[]>> = {
  "open-1": ["cast", "soft"], "open-2": ["loy"], "open-3": ["her", "loy-as-her"], "open-4": ["her"],
  "hasp": ["her", "cheale"], "acres": ["walkelin"], "door": ["loy"], "king-out": ["her", "king"], "minds-alone": ["her"],
  "loy-stag": ["foe:loy_stag"], "loy-wallfish": ["foe:loy_wallfish"], "loy-hornet": ["foe:loy_hornet"], "loy-nine": ["foe:loy_number_nine"], "loy-robber": ["foe:loy_robber"], "loy-victualler": ["foe:loy_victualler"],
};
const NAMED = new Map<string, Who>([...Object.entries(PEOPLE).map(([id, p]) => [p.name, id as PersonId] as const)]);

/** Who says a line: one with no name over it is hers. */
const speaker = (by: string | null): Who => (by === null ? "her" : (NAMED.get(by) ?? "her"));

function staged(picture: string, lines: readonly IntroLine[]): { readonly ground: string | null; readonly figures: readonly Stands[]; readonly withHer: boolean } {
  const name = picture.replace(/^scene\//, ""), place = PLACES.find(([begins]) => name.startsWith(begins))?.[1];
  const who = CAST[name] ?? [...new Set(lines.map(introLine).map((l) => speaker(l.by)))];
  // She looks to the right and they to the left, so she stands to the left of them.
  const standing = [...who].sort((a, b) => Number(b in FIGURE) - Number(a in FIGURE)).flatMap(figure);
  return { ground: place === undefined ? null : `ground/${place}`, figures: standing.length > 0 ? standing : figure("her"), withHer: who.includes("her") && who.some((w) => w in PEOPLE) };
}

function Told(props: { readonly box: Props["box"]; readonly picture: string | null; readonly lines: readonly IntroLine[]; /** The picture after this one. */ readonly next?: string | null | undefined; readonly children: ReactNode }) {
  const { box, picture, lines } = props;
  const { ground, figures, withHer } = staged(picture ?? "", lines), phone = onPhone(box), u = phone ? 1 : unitOf(box), edge = (phone ? 8 : 26) * u;
  const said = lines.map(introLine);
  // Her own lines have no name over them, unless somebody stands there with her who could be the one that says it.
  const both = withHer || said.some((l) => l.by !== null);
  const from = useRef(0), first = useRef(true);
  useEffect(() => { from.current = performance.now() + (first.current ? STANDS_MS : AGAIN_MS); first.current = false; }, [picture, said[0]?.text]);
  const drop = (e: SyntheticEvent): void => { e.preventDefault(); e.stopPropagation(); };
  // Without words the picture has the page to itself, and only the way on lies on it, in the corner.
  const bare = said.length === 0;
  const at = { x: edge, y: edge, w: box.size.w - 2 * edge, h: box.size.h - 2 * edge - (phone ? (bare ? 60 : 92) : bare ? 112 : 236) * u };
  // With somebody else in the picture each line stands under whoever says it: she is on the left of them. (The lead, 2026-12-23: "You" was read as the innkeeper's.)
  const two = withHer && !bare ? { left: hugged(at, SHAPES[picture ?? ""] ?? STAGE, 0).x } : undefined;
  return (
    <div className="m-page m-told" onClickCapture={(e) => { if (performance.now() < from.current) drop(e); }} onKeyDownCapture={(e) => { if (e.repeat) drop(e); }} data-form={box.form} style={sized(box)}>
      <style>{WORDS_CSS + ACTED_CSS}</style>
      {/* One painted picture after another keeps the frame, and changes what is in it. */}
      <Picture key={picture !== null && PAINTED.has(picture) ? `painted ${SHAPES[picture]}` : picture} acted={picture === null ? undefined : (url, w) => <Acted of={picture} url={url} w={w} next={pictureOf(props.next ?? "")} />} picture={picture ?? undefined} figures={figures} field={fieldOf(ground)} ground={ground} at={at} k={phone ? 0.5 : 1} clear={(phone ? 16 : 90) * u} whole />
      <div className="m-plate" data-region="scene" data-bare={bare ? "" : undefined} data-two={two === undefined ? undefined : ""} style={two}>
        {!bare && <div key={`${picture} ${said[0]!.text}`}>{said.map((l, i) => (
          <p key={i} data-words="story" data-by={l.by === null ? "her" : "them"}>{both && <b>{l.by ?? "You"}</b>}{l.text}</p>
        ))}</div>}
        <nav>{props.children}</nav>
      </div>
    </div>
  );
}

const Dots = (props: { readonly at: number; readonly of: number }): ReactNode => <span className="m-dots" aria-hidden="true">{Array.from({ length: props.of }, (_, i) => <i key={i} data-on={i === props.at ? "" : undefined} />)}</span>;

/** The opening: the shell's own controls (app/Intro.tsx), on our page. */
export const drawOpening = (one: boolean, pictures: readonly (string | null)[]) => ({ screen, box, skip, dots, go }: IntroDrawn): ReactNode => (
  <Told box={box} picture={screen.picture} lines={screen.lines} next={pictures[pictures.indexOf(screen.picture) + 1]}>
    {!one && skip}
    {!one && dots}
    {go}
  </Told>
);

export type Shown = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/** Whether there is anything to see: a picture without a word that is not painted yet, with nobody in it but her, is passed over until it is. */
export const tells = ({ picture, lines }: Shown): boolean => lines.length > 0 || pictureOf(picture ?? "") !== undefined || staged(picture ?? "", []).figures.some((f) => f.of !== "her");

/** One picture of a scene the run plays, over the page it left; a press anywhere goes on, and one on Skip leaves the rest. */
export function Scene(props: { readonly box: Props["box"]; readonly shown: Shown; readonly at: number; readonly of: number; readonly onGo: () => void; readonly onSkip: () => void }) {
  const { shown, at, of, onGo, onSkip } = props;
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [at]);
  return (
    <div data-region="scene-over" onClick={onGo} style={{ position: "absolute", inset: 0 }}>
      <Told box={props.box} picture={shown.picture} lines={shown.lines.map((l) => (l.by === null ? l.text : { by: l.by, text: l.text }))}>
        {/* On the last picture Skip keeps its place, unseen, so that nothing beside it moves. */}
        {of > 1 && (
          <span style={at < of - 1 ? { display: "contents" } : { visibility: "hidden" }}>
            <button type="button" data-control="scene-skip" data-move-on="scene-skip" onClick={(e) => (e.stopPropagation(), onSkip())}>Skip</button>
          </span>
        )}
        {of > 1 && <Dots at={at} of={of} />}
        <button type="button" ref={go} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), onGo())}>
          Continue
        </button>
      </Told>
    </div>
  );
}
