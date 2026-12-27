// Page 1. The station: far off, early. Nobody speaks.
import type { Page } from "../../../client/comic/page.ts";

export const PAGE_1: Page = {
  id: "1", comes: "settles",
  panels: [
    { id: "1.1", box: [0, 0, 1200, 1600], line: "bare", picture: { of: "1.1" }, near: [[480, 0, 720, 430], [500, 1120, 700, 420]], sees: "A space station like a tree, early in the day: pale branches go out from one stem, with a small forest in a nest in its crown, and hundreds of small ships with sails sit along them like birds. On the lowest branch lies one that is not like them: a long, round freighter in seven segments, four berths long, one of her arms up like a harbor crane.",
      // Where we are. Ours and not the owner's (2026-12-26): three of five new readers took this station for Viviston until page 3. "Station" is what the game calls it (`onYourBack`), and a run takes 27 to 39 days. To drop it, delete the next line.
      says: [{ who: "", kind: "tell", text: "A Bitaxi station, weeks from Viviston.", at: [988, 98], wide: 294 }],
    },
  ],
};
