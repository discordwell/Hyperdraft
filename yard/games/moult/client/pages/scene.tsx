// The story as it is told: one picture the size of the window, and its line or two, where it has any, on a strip low over its
// foot. The opening is told so, and what comes between the acts and at the end of a run.
// Where a picture is not painted yet, whoever is in it stands on the ground it happens on.

import type { ReactNode, SyntheticEvent } from "react";
import { useEffect, useRef } from "react";
import type { IntroDrawn, IntroLine } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import type { PersonId } from "../../content/people.ts";
import { PEOPLE } from "../../content/people.ts";
import { PICTURES } from "../stage/pictures.ts";
import type { Props } from "./page.tsx";
import type { Stands } from "./figures.tsx";
import { Figures, beast, painted, person } from "./figures.tsx";
import { onPhone, sized, unitOf } from "./page.tsx";
import { PLATES } from "./pictures.ts";

/** How long a picture has been up before a press goes on from it, in ms. A stranger's second press on Start took the opening's first picture away before it was read; a key held down went through all four. */
const STANDS_MS = 450;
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
  ["hasp", "hasp-front"], ["yard", "hasp-street"], ["left", "hasp-kitchen"], ["loy", "hasp-street"], ["gone-off", "hasp-street"], ["letters", "hasp-street"],
  ["acres", "king-back"], ["door", "king-door"], ["minds", "king-door"], ["king", "king-door"],
];
/** What a picture of the King's stands on until it is painted: him, from the road, with his door in him. */
const KING = "scene/open-4";
const plateOf = (picture: string | null): string | undefined => {
  if (picture === null) return undefined;
  const place = PLACES.find(([begins]) => picture.startsWith(`scene/${begins}`))?.[1];
  return PLATES[picture] ?? (place?.startsWith("king") === true && PICTURES[`ground/${place}`] === undefined ? PLATES[KING] : undefined);
};
/** Who is in a picture whose words do not say it, or that has none: he stands there in what he bought. */
const CAST: Readonly<Record<string, readonly Who[]>> = {
  "open-1": ["cast", "soft"], "open-2": ["loy"], "open-3": ["her", "loy-as-her"], "open-4": ["her"],
  "loy-stag": ["foe:loy_stag"], "loy-wallfish": ["foe:loy_wallfish"], "loy-hornet": ["foe:loy_hornet"], "loy-nine": ["foe:loy_number_nine"], "loy-robber": ["foe:loy_robber"], "loy-victualler": ["foe:loy_victualler"],
};
const NAMED = new Map<string, Who>([...Object.entries(PEOPLE).map(([id, p]) => [p.name, id as PersonId] as const)]);

/** Who says a line: one with no name over it is hers. */
const speaker = (by: string | null): Who => (by === null ? "her" : (NAMED.get(by) ?? "her"));

function staged(picture: string, lines: readonly IntroLine[]): { readonly ground: string | undefined; readonly figures: readonly Stands[] } {
  const name = picture.replace(/^scene\//, "");
  const place = PLACES.find(([begins]) => name.startsWith(begins))?.[1];
  const who = CAST[name] ?? [...new Set(lines.map(introLine).map((l) => speaker(l.by)))];
  // She looks to the right and they to the left, so she stands to the left of them.
  const order = [...who].sort((a, b) => Number(b in FIGURE) - Number(a in FIGURE));
  const standing = order.flatMap(figure);
  return { ground: place === undefined ? undefined : PICTURES[`ground/${place}`]?.url, figures: standing.length > 0 ? standing : figure("her") };
}

function Told(props: { readonly box: Props["box"]; readonly picture: string | null; readonly lines: readonly IntroLine[]; readonly children: ReactNode }) {
  const { box, picture, lines } = props;
  const plate = plateOf(picture);
  const { ground, figures } = plate !== undefined ? { ground: plate, figures: [] } : staged(picture ?? "", lines);
  const u = unitOf(box), phone = onPhone(box);
  const said = lines.map(introLine);
  // Her own lines have no name over them, unless somebody else speaks beside her.
  const both = said.some((l) => l.by !== null);
  const came = useRef(0);
  useEffect(() => { came.current = performance.now(); }, [picture, said[0]?.text]);
  const drop = (e: SyntheticEvent): void => { e.preventDefault(); e.stopPropagation(); };
  // Without words the picture has the page to itself, and only the way on lies on it, in the corner.
  const bare = said.length === 0;
  return (
    <div className="m-page m-told" onClickCapture={(e) => { if (performance.now() - came.current < STANDS_MS) drop(e); }} onKeyDownCapture={(e) => { if (e.repeat) drop(e); }} data-form={box.form} style={sized(box)}>
      <style>{WORDS_CSS}</style>
      {ground !== undefined && <img key={picture} className="m-ground" data-of={plate === undefined ? undefined : (picture ?? undefined)} src={ground} alt="" draggable={false} />}
      <Figures of={figures} room={phone ? { w: bare ? box.size.w - 60 : 366, h: box.size.h - 26 } : { w: box.size.w - (bare ? 400 : 770) * u, h: box.size.h - 84 * u }} />
      <div className="m-plate" data-region="scene" data-low={plate === undefined && !bare ? undefined : ""} style={bare ? { left: "auto", right: phone ? 16 : 56 * u, width: "auto", padding: phone ? "6px 12px" : `${8 * u}px ${20 * u}px` } : {}}>
        {!bare && <div key={`${picture} ${said[0]!.text}`}>{said.map((l, i) => (
          <p key={i} data-words="story">{both && <b>{l.by ?? "You"}</b>}{l.text}</p>
        ))}</div>}
        <nav>{props.children}</nav>
      </div>
    </div>
  );
}

const Dots = (props: { readonly at: number; readonly of: number }): ReactNode => <span className="m-dots" aria-hidden="true">{Array.from({ length: props.of }, (_, i) => <i key={i} data-on={i === props.at ? "" : undefined} />)}</span>;

/** The opening: the shell's own controls (app/Intro.tsx), on our page. */
export const drawOpening = (one: boolean) => ({ screen, box, skip, dots, go }: IntroDrawn): ReactNode => (
  <Told box={box} picture={screen.picture} lines={screen.lines}>
    {!one && skip}
    {!one && dots}
    {go}
  </Told>
);

export type Shown = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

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
            <TipButton words={{ title: "Skip", line: "On past the rest of the pictures." }} data-control="scene-skip" data-move-on="scene-skip" onClick={(e) => (e.stopPropagation(), onSkip())}>Skip</TipButton>
          </span>
        )}
        {of > 1 && <Dots at={at} of={of} />}
        <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: at < of - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), onGo())}>
          Continue
        </TipButton>
      </Told>
    </div>
  );
}
