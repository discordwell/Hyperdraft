// "Show me" (the owner, 2026-12-24: "A button beside it, "Show me": the turn as it was and then the other one, on the
// stage"): the turn that decided is laid on the page as it began, with the run waiting under it (store.ts `lay`), and its
// keys are pressed one after another, first as they were and then the other way, on the cards as they really lay.
//
// Nothing on the page is the turn's but its box. UNDO, RULES and the corner's signs belong to the run that waits, and are not
// drawn (theme/css.ts `[data-shown]`), their keys do nothing (app/keys.ts), and a turn that ends its fight stays on the
// fight's last board: the page after it has buttons of the run's too (AGAIN, the title).

import type { Store } from "../app/store.ts";
import type { GameShape } from "../game.ts";
import type { Shown } from "./talk.ts";

/** Milliseconds the page stands between two steps, once the last one has been seen, and before the first. */
const BEAT = 700;
const FIRST = 1200;

export function showMe(store: Store<GameShape>, shown: Shown): void {
  let off = (): void => {};
  const leave = (): void => {
    off();
    store.lift();
  };
  const play = (at: number): void => {
    off();
    const way = shown.ways[at]!, last = at + 1 >= shown.ways.length;
    let done = 0, timer: ReturnType<typeof setTimeout> | null = null;
    // The step that comes next and the one after it: the page offers what may be pressed as soon as a step is made.
    store.lay(shown.state, (_, key) => key === way.keys[done] || key === way.keys[done + 1], (obs) => store.game.engine.opening?.(obs) !== null);
    const say = (over: boolean): void =>
      store.say({
        at,
        of: shown.ways.length,
        over: way.over,
        text: way.says,
        waits: null,
        good: null,
        shown: true,
        buttons: [...(over ? [{ word: "Again", is: "plain" as const, go: () => play(at) }] : []), ...(over && !last ? [{ word: "Next", is: "on" as const, go: () => play(at + 1) }] : []), { word: over && last ? "Done" : "Back", is: over && last ? ("on" as const) : ("skip" as const), go: leave }],
      });
    const stopped = store.subscribe(() => step());
    off = () => {
      stopped();
      if (timer !== null) clearTimeout(timer);
    };
    let before = store.obs();
    const step = (): void => {
      // Left for the title or a new run in the middle of it.
      if (store.lesson() === null) return off();
      const now = store.obs();
      if (now !== before) [before, done] = [now, done + 1];
      if (timer !== null || store.getSnapshot().shell.busy) return;
      timer = setTimeout(
        () => {
          timer = null;
          const key = way.keys[done];
          if (key === undefined) {
            off();
            return say(true);
          }
          if (store.getSnapshot().shell.busy) return;
          store.send({ kind: "act", key: key as never });
          // Not taken yet (the page still turns): it is pressed again.
          step();
        },
        done === 0 ? FIRST : BEAT,
      );
    };
    say(false);
    step();
  };
  play(0);
}
