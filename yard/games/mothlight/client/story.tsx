// The story a run begins with, a screen at a time (intro.ts has its words). It is told over the sea the title stands on:
// the first screen is that sea with Pip on it, each picture after it comes up over the one before, and the last goes off
// the sea again, where the lanterns wait. Where the sea is not drawn its first picture stands in for it.

import type { CSSProperties, ReactElement } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Intro, IntroDrawn } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { INTRO } from "./intro.ts";
import { overWindow, windowIn } from "./phone/edges.ts";
import { useSea } from "./sea.tsx";
import { unitOf } from "./shore.tsx";
import { fadeAway } from "./turning.ts";

const SCREENS = INTRO.screens;
/** How long the last picture takes to go, in ms. */
const GOES_MS = 460;

function Story({ screen, box, level, skip, dots, go }: IntroDrawn): ReactElement {
  const sea = useSea(), at = SCREENS.indexOf(screen), still = level === "off";
  const page = useRef<HTMLDivElement>(null), stays = useRef(still);
  stays.current = still;
  useLayoutEffect(() => {
    const el = page.current;
    return () => {
      // The layer the shell draws this in goes with it.
      const over = el?.closest('[data-region="intro"]')?.parentElement?.parentElement ?? null;
      if (el !== null && over !== null && !stays.current) fadeAway(el, over, GOES_MS);
    };
  }, []);
  const { w, h } = windowIn(box);
  // The next picture is there, unseen, before it is asked for.
  const drawn = SCREENS.map((s, i) => ({ ...s, i })).filter(({ i }) => i <= at + 1 && !(sea && i === 0));
  return (
    <div ref={page} className="story" data-still={still ? "" : undefined} data-long={screen.lines.length > 1 ? "" : undefined} style={{ "--u": `${unitOf(box)}px` } as CSSProperties}>
      <div className="story-sky" style={overWindow(box)}>
        {drawn.map(({ picture, i }) => (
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
