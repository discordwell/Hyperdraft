// `pnpm yard listen --game <id>`: whether the game is heard (harness/run/listen.ts): how many seconds of its title, after a
// first press, and of its first fight are silent. One line, "never silent" or "silent 11 of 14 s on the title", then what
// was measured. Advice; it holds nothing. A game that wants no music on a page answers null for it (`GameAudio.bed`), and
// the line says so.
//
//   pnpm yard listen --game ID [--at URL | --site DIR] [--title 14] [--fight 20]
//
// --at URL            a page served somewhere, the live one too: no record of the run is sent
// --site DIR          a finished build, in place of one made now as the site makes it (harness/run/site-copy.ts)
// --title, --fight    how long each is listened to, seconds
// --beside            in a browser beside the machine's one (packages/lock), as `yard playable` asks
//
// Exits 0 whatever it heard, 2 where it was asked wrongly, 75 where the machine gave no browser.

import { parseArgs } from "node:util";
import { drawsSlowly } from "../../loops/no-3d.ts";
import { levelsSaid, listen, silenceSaid } from "../run/listen.ts";
import { withSite } from "../run/with-site.ts";

export const about = "--game <id> [--at <url> | --site <dir>]: listens to the title and the first fight and says how many seconds of them are silent";

/** A browser that is told nothing lets a page sound before its player's first press in some of its modes, and a player's lets none. */
const AS_A_PLAYERS = "--autoplay-policy=document-user-activation-required";

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, at: { type: "string" }, site: { type: "string" }, title: { type: "string", default: "14" }, fight: { type: "string", default: "20" }, beside: { type: "boolean", default: false } } });
  const [titleMs, fightMs] = [1000 * Number(v.title), 1000 * Number(v.fight)];
  if ((v.game === undefined && v.at === undefined) || !(titleMs > 0) || !(fightMs > 0)) {
    console.error("usage: pnpm yard listen --game <id> [--at <url> | --site <dir>] [--title 14] [--fight 20]");
    return 2;
  }
  return withSite({ command: "listen", why: `listening to ${v.game ?? "a page"}`, at: v.at, site: v.site, game: v.game, beside: v.beside, flags: [AS_A_PLAYERS] }, async (browser, url) => {
    const name = v.game ?? v.at!;
    try {
      const heard = await listen(browser, url, { titleMs, fightMs, flat: await drawsSlowly(browser) });
      console.log([`${name}: ${silenceSaid(heard)}`, ...levelsSaid(heard)].join("\n  "));
    } catch (e) {
      console.log(`${name}: not listened to: ${(e instanceof Error ? e.message : String(e)).split("\n")[0]}`);
    }
  });
}
