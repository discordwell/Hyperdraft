// The page a new run opens on: the wood she is about to walk into, her at the edge of it, and what the pack has to say
// (content `intro`) on a printed plate. The way on, the keys and the focus are the shell's (app/Intro.tsx).

import type { IntroDrawn } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { PICTURES } from "../stage/pictures.ts";
import { Her, sized } from "./page.tsx";
import { PLATES } from "./pictures.ts";

export const drawOpening = (one: boolean) => ({ screen, box, skip, dots, go }: IntroDrawn) => (
  <div className="m-page m-opening" data-form={box.form} style={sized(box)}>
    <img className="m-ground" src={PLATES[screen.picture] ?? PICTURES[screen.picture]?.url} alt="" draggable={false} />
    <Her />
    <div className="m-plate">
      {screen.lines.map(introLine).map((l, i) => (
        <p key={i} data-words="story">{l.by !== null && <b>{l.by} </b>}{l.text}</p>
      ))}
      <nav>
        {!one && skip}
        {!one && dots}
        {go}
      </nav>
    </div>
  </div>
);
