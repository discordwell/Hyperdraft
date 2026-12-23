// Where the words of a name may break on a narrow face.

import { syllables } from "../../../packages/shell/src/ui/card/name.ts";

/** Where the pack's words break; any other breaks where the shell breaks it (card/name.ts `syllables`). */
const BREAKS: ReadonlyMap<string, string> = new Map("am-bush be-hind brit-tle bur-nished but-tress cap-stone com-mis-sion coun-ter-weight count-ing daz-zle dows-ing dry-stone fol-low gate-post glow-worm ham-mer hat-chet heir-loom hur-dle lamp-stone land-slide mal-let mir-ror moon-stone moth-er muf-fle pros-pec-tor's quar-ry-man's ram-part re-build rock-ing rub-ble scor-ing sec-ond shat-ter spall-ing stag-gered stand-ing tail-ings tem-per tin-ker's top-ple wall-ing way-mark wheel-bar-row".split(" ").map((w) => [w.replaceAll("-", ""), w]));
/** A name with the places its words may break at, for a face too narrow for them: a phone's tab one block wide, a card of the hand under the next one. */
export const breaking = (name: string): string =>
  name.split(/(?<=-)|(\s+)/).map((w) => {
    if (w === undefined) return "";
    const parts = BREAKS.get(w.toLowerCase())?.split("-");
    if (parts === undefined) return syllables(w);
    let from = 0;
    return parts.map((x) => w.slice(from, (from += x.length))).join("\u00AD");
  }).join("");
