// A game's 3D (scene.tsx, stage.tsx, still.ts, and the figures it stands there) as a part that comes behind the title
// (app/later.ts): the library it draws with and a cast of figures are a second and more of the owner's line, and no word
// or control of the title needs them (2026-12-22). A game that draws with it puts all of it in one module and reads it
// through these: its stage, its pages' small pictures of a figure, and what a page lays over its own picture.
//
// This file takes nothing of the 3D library's, so a game's first script may import it (test/first-script.test.ts).

import type { ComponentType, CSSProperties } from "react";
import type { Later } from "../app/later.ts";
import { soon, useLater } from "../app/later.ts";
import type { StageProps, Theatre } from "../game.ts";
import { levelOf } from "../stage/level.ts";
import { StageBox } from "../stage/Stage.tsx";
import { StageUnder } from "../stage/fallback.tsx";
import { unavailable } from "./available.ts";
import type { Stills } from "./use-still.ts";

/** The game's own stage out of its part (game.ts `StageTable.renderer`). Until it is here the scene is drawn as the page draws it. */
export function laterTheatre<M>(part: Later<M>, pick: (module: M) => Theatre): Theatre {
  function Coming(props: StageProps) {
    const { it } = useLater(part);
    if (it !== null) {
      const Here = pick(it);
      return <Here {...props} />;
    }
    return (
      <StageBox scene={props.scene} bleed={props.bleed}>
        <StageUnder scene={props.scene} table={props.table} art={props.art} tokens={props.tokens} figures={levelOf(props.motion()) === "off"} {...props.bleed} />
      </StageBox>
    );
  }
  // Nothing is made ahead before the part itself is here.
  const ahead: NonNullable<Theatre["ahead"]> = (next) => {
    const { it } = part.now();
    return (it === null ? undefined : pick(it).ahead?.(next)) ?? Promise.resolve();
  };
  return Object.assign(Coming, { part, ahead });
}

/** The cast's small pictures (still.ts) out of the part: `waiting` until it is here. */
export function laterStills<M>(part: Later<M>, pick: (module: M) => Stills): Stills {
  return {
    of(key) {
      const { it, lost } = part.now();
      if (unavailable() || (it === null && lost)) return "none";
      return it === null ? "waiting" : pick(it).of(key);
    },
    ask(key, told) {
      const { it } = part.now();
      if (unavailable()) return () => {};
      if (it !== null) return pick(it).ask(key, told);
      let stop = part.subscribe(() => {
        const here = part.now().it;
        told();
        if (here === null) return;
        stop();
        stop = pick(here).ask(key, told);
      });
      soon(part);
      return () => stop();
    },
  };
}

const OVER: CSSProperties = { position: "absolute", inset: 0, animation: "yard-comes 600ms ease-out" };

/** A drawing out of the part, laid over a page's own picture: nothing until it is here, and then it comes up over it. */
export function laterPicture<M, P extends object>(part: Later<M>, pick: (module: M) => ComponentType<P>): ComponentType<P> {
  return function Picture(props: P) {
    const { it } = useLater(part);
    if (it === null) return null;
    const Here = pick(it);
    return (
      <div style={OVER}>
        <Here {...props} />
      </div>
    );
  };
}
