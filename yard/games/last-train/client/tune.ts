// Which of the game's four songs is heard where (audio/songs.ts makes their files, packages/shell/src/audio/songs.ts plays them).
//
// The line's own goes on wherever nobody fights her: the title, the chart, a stop, what a fight paid. The two of the
// fights take turns, and a run may begin with either; each goes on where it was left. An act's boss has the heavier of
// the two, with its strongest bars as he is beside her: a third of its power lies under 60 Hz, where the other has a
// thirtieth, and it is an eighth slower. The Devil has his own, which nobody else has: it begins as he is beside her, and as he gets up
// from under his horse it comes back with its strongest bars. A run won drives on to the line's, at its strongest.

import type { PageKind } from "../../../packages/shell/src/game.ts";
import type { From } from "../../../packages/shell/src/audio/songs.ts";

const LINE = "the-line", FIGHTS = ["a-fight", "another-fight"] as const, BOSS = "another-fight", DEVIL = "the-devil";
export const ALL: readonly string[] = [LINE, ...FIGHTS, DEVIL];

/** Who holds an act: the Devil, or any other. */
export type Boss = "devil" | "other";
/** Where the page stands. `fight`: which one it is, the same for as long as it goes on; `boss`: whose it is; `lost`: the run is; `nears`: whose is the next. */
export type Stands = { readonly page: PageKind; readonly fight: string | null; readonly boss: Boss | null; readonly lost: boolean; readonly nears: Boss | null };

/** Who says which song comes. `chance`: 0 to 1. */
export function songsOf(chance: () => number) {
  let here: Stands = { page: "title", fight: null, boss: null, lost: false, nears: null }, turn = chance() < 0.5 ? 0 : 1, fight: string | null = null, devil: string | null = null;
  const fights = (): boolean => here.page === "fight" && here.boss === null;
  const ofBoss = (b: Boss): string => (b === "devil" ? DEVIL : BOSS);
  const wanted = (): string => (here.page !== "fight" ? LINE : here.boss !== null ? ofBoss(here.boss) : FIGHTS[turn]!);
  return {
    /** The song of a page; null where there is none. */
    hears(s: Stands): string | null {
      here = s;
      if (fights() && s.fight !== fight) [fight, turn] = [s.fight, 1 - turn];
      // The fight after a boss's has the other one.
      if (s.page === "fight" && s.boss === "other") turn = FIGHTS.indexOf(BOSS);
      return s.lost ? null : wanted();
    },
    /** The song that comes now. One fight that outlasts its song has the other one then. */
    begins(through: string | null): string {
      if (fights() && through === FIGHTS[turn]) turn = 1 - turn;
      return wanted();
    },
    next: (): string | null => (fights() ? FIGHTS[1 - turn]! : null),
    from(song: string): From {
      if (here.page === "ending" || (here.page === "fight" && here.boss === "other")) return "strong";
      if (song !== DEVIL) return "on";
      const again = devil === here.fight;
      devil = here.fight;
      return again ? "strong" : "start";
    },
    /** The one song to have here before it is wanted. */
    soon: (): string => (here.page === "fight" ? LINE : here.nears !== null ? ofBoss(here.nears) : FIGHTS[1 - turn]!),
  };
}
