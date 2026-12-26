// The stage of the fight that comes next is made while the page before it stands (game.ts `Theatre.ahead`, cinema/ahead.ts):
// of the first fight one press leads to from here, as it will open, or of the one the run stands in under its story. The
// page on the glass has all of its own first, then come the pictures of the story still before him, then that fight's files.

import { awaited, hasCome, quiet } from "../art/coming.ts";
import { filesOf } from "../art/resolve.ts";
import type { GameShape } from "../game.ts";
import { pageName } from "../game.ts";
import { sparing } from "../ui/spare.ts";
import { boxNow } from "./box.ts";
import type { Later } from "./later.ts";
import type { Store } from "./store.ts";
import { fetchNeeded } from "./whole.ts";

/** Resolves once a part of the game is here, and does not ask for it. */
const once = (part: Later<unknown>): Promise<void> =>
  new Promise((here) => {
    const look = (): void => {
      if (part.now().it === null) return;
      stop();
      here();
    };
    const stop = part.subscribe(look);
    look();
  });

/** Follows the run for as long as the page stands; returns the end of it. */
export function followNextFight<G extends GameShape>(store: Store<G>, spare: () => Promise<void> = sparing(window)): () => void {
  const { art, needs, stage, views } = store.game, theatre = stage.renderer;
  if (theatre?.ahead === undefined) return () => {};
  const { ahead, part } = theatre;
  const story = (): readonly string[] => store.storyNext.flatMap((key) => filesOf(art, key)).filter((url) => !hasCome(url));
  let at = "", turn = 0;
  async function make(): Promise<void> {
    const mine = ++turn;
    if (part !== undefined) await once(part);
    await quiet(() => (store.passing || store.turning !== null ? ["the page he turns to"] : [...awaited(), ...story()]));
    for (const fights = store.fightsNext(); ; ) {
      await spare();
      if (mine !== turn) return;
      const { value: next, done } = fights.next();
      if (done === true) return ahead(null);
      if (next === null) continue;
      const { model, obs } = next, box = boxNow(store), scene = box === null ? null : views.stage(model, box, "fight");
      if (box === null || scene === null) return;
      await fetchNeeded(needs?.(pageName(views.route(model, store.getSnapshot().shell)), obs, { model, box }) ?? null)?.here;
      return mine === turn ? ahead({ scene, scale: box.scale, form: box.form ?? "desk", spare }) : undefined;
    }
  }
  const look = (): void => {
    const { model, shell } = store.getSnapshot(), now = [shell.screen, shell.session, shell.revision, shell.intro].join();
    if (now === at || store.clock.frozen()) return;
    at = now;
    // A fight that comes now takes over what was made of it, as far as that is.
    if (shell.screen === "game" && !shell.intro && views.route(model, shell).view === "fight") return void turn++;
    make().catch((error: unknown) => console.warn("The next fight was not made ready", error));
  };
  look();
  const stop = store.subscribe(look);
  return () => {
    turn++;
    stop();
  };
}
