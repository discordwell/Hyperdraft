// The story a run begins with, a screen at a time (intro.ts has its words). It is played in one piece over the sea the
// title stands on (telling.tsx), and at its end Pip flies down to that sea, where the lanterns wait. Where it can't be
// played each screen has its picture: that comes up over the one before, and the last goes off the sea again.

import type { CSSProperties, ReactElement } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import { useHere } from "../../../packages/shell/src/art/use-coming.ts";
import type { Intro, IntroDrawn } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { INTRO } from "./intro.ts";
import { overWindow, windowIn } from "./phone/edges.ts";
import { DIVE_MS, FADES } from "./opening.ts";
import { unitOf } from "./shore.tsx";
import type { Telling } from "./telling.tsx";
import { Told, useTelling } from "./telling.tsx";
import { fadeAway } from "./turning.ts";

const SCREENS = INTRO.screens;
/** How long the last picture takes to go, and the words over the played one, in ms. */
const GOES_MS = 460, SAID_MS = 180;

function Story({ screen, box, level, skip, dots, go }: IntroDrawn): ReactElement {
  const at = SCREENS.indexOf(screen), still = level === "off";
  const page = useRef<HTMLDivElement>(null), stays = useRef(still);
  stays.current = still;
  // It is played from its beginning or not at all: one that comes late would begin again before somebody who has read half of it.
  const ready = useTelling(), [played] = useState(ready), telling = useRef<Telling>(null);
  useLayoutEffect(() => {
    const el = page.current;
    return () => {
      // The layer the shell draws this in goes with it.
      const over = el?.closest('[data-region="intro"]')?.parentElement?.parentElement ?? null;
      if (el === null || over === null || stays.current) return;
      if (telling.current === null) return void fadeAway(el, over, GOES_MS);
      // Over the controls of the page it goes to, too.
      const copy = fadeAway(el, over, FADES.ms, FADES.from, "var(--z-dialog)");
      if (copy === null) return;
      for (const x of copy.querySelectorAll(".story-foot, .story-shade")) x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SAID_MS, fill: "forwards" });
      telling.current.leaves(copy, DIVE_MS + 60);
    };
  }, []);
  const { w, h } = windowIn(box);
  // The next picture is there, unseen, before it is asked for, once it has come: the shell fetches it behind the one he
  // looks at. Regression (measured on the owner's line, 2026-12-24): drawn at once the two shared the line, 370 KB, and the
  // story's first page came three seconds later than it could.
  const { game } = useStore(), next = SCREENS[at + 1];
  const last = useHere(next === undefined ? [] : filesOf(game.art, next.picture)) ? at + 1 : at;
  const drawn = SCREENS.map((s, i) => ({ ...s, i })).filter(({ i }) => i <= last);
  return (
    <div ref={page} className="story" data-still={still ? "" : undefined} style={{ "--u": `${unitOf(box)}px` } as CSSProperties}>
      <div className="story-sky" style={overWindow(box)}>
        {played ? <div className="story-picture"><Told page={at} still={still} telling={telling} /></div> : drawn.map(({ picture, i }) => (
          <div key={picture} className="story-picture" {...(i === at ? { "data-region": "intro-picture" } : i > at ? { "data-next": "" } : {})}>
            <Art artKey={picture} w={w} h={h} fit="cover" />
          </div>
        ))}
        <div className="story-shade" />
      </div>
      <div className="story-foot">
        <div key={at} className="story-words">
          {screen.lines.map(introLine).map((l) => <p key={l.text} data-words="story">{l.text}</p>)}
        </div>
        <div className="story-row">{skip}{dots}{go}</div>
      </div>
    </div>
  );
}

export const STORY: Intro = { ...INTRO, draw: (drawn) => <Story {...drawn} /> };
