// The narrator's plainest lines (`voice.ts`), for whatever has none of its own among `lines.json`: they fit any ship, any hand
// and anybody, need nothing to be so, and stand last. With them no picture is left without words. The voice is that of
// `lines.json`: old hands of a dangerous trade, telling it afterwards.

import type { Line } from "../../client/comic/saga/voice.ts";

const line = (slot: string, room: Line["room"], ...say: readonly (readonly string[])[]): readonly Line[] => say.map((x) => ({ slot, key: "", say: x, room }));
export const PLAIN: readonly Line[] = [
  ...line("open", "strip", ["We checked the hatches, and then we checked them again, and went on."], ["The way was clear as far as we could see, which out here is not far."]),
  ...line("comes", "half", ["{When} {foe} came out of nowhere and straight at us."], ["{When} we met {foe}, and it was not for a chat."]),
  ...line("comesAgain", "half", ["{When} there was another one, and we knew what it was after."]),
  ...line("cuts1", "small", ["It got through to us."], ["It opened us up."]), ...line("cuts2", "small", ["It got through once…", "…and then it got through again."]), ...line("cuts3", "small", ["It got through once…", "…and again…", "…and it was not done."]),
  ...line("hits", "wide", ["{When} we let {foe} come too close.", "We noticed when it was already in the hold."]),
  ...line("threat", "wide", ["{When} {foe} came in low, with all it had, and we were wide open"], ["{When} {foe} had us just where it wanted us"]),
  ...line("heldOff", "wide", ["…that was as far as it came."]), ...line("gaveWay", "wide", ["…it came apart at every seam it had."]), ...line("missed", "wide", ["it went past us, and we did not ask why."]),
  ...line("swatted", "small", ["{Foe} wanted a word with us. We kept it short."], ["{Foe} came at us, and then it came apart."], ["{Foe} had picked the wrong freighter."], ["There was {foe}, and then there was scrap."]),
  ...line("had", "small", ["{Foe} had {who} in a cell. We had a word with it."]), ...line("left", "half", ["In what was left of it we found {who}."]),
  ...line("easyWin", "wide", ["{When} {foe} lay across our way.", "We went through."], ["{When} we came to {foe}, and it had been told to expect less of us."]), ...line("dearWin", "wide", ["{When} {foe} lay across our way.", "We got through, and left a good deal of ourselves behind."]),
  ...line("kills", "wide", ["It had us by then, and we knew it…", "…and so did it."], ["We had a plan for the next one…", "…and never got to it."]), ...line("lost", "wide", ["We held on with what we had left…", "…and then we had nothing left."]),
  ...line("brink", "wide", ["It stood badly with us"], ["We were running out of ship"], ["There was not much of us left to hit"]), ...line("lowest", "large", ["We were lying there wide open…"]),
  ...line("bleeds", "large", ["That still left the holes in us, and our hands were needed for those."], ["Then we saw to ourselves. It took every hand."]),
  ...line("holds", "half", ["We put {n} hands on it and did not let go."]), ...line("grips", "wide", ["took hold of it and…", "…it came apart."], ["got a grip on it and…", "…did not let go until there was nothing left to hold."]),
  ...line("fends", "wide", ["got there first and held it off."], ["was quicker, and held it where it was."]),
  ...line("viaBox", "wide", ["we held a container in the way.", "It was a good container."]), ...line("viaShip", "wide", ["we had one of their own at hand, and held that in the way."]), ...line("letGo", "wide", ["we let go of it in time, and it struck at nothing."]),
  ...line("brokeFirst", "wide", ["we broke it first."]), ...line("brokeSome", "wide", ["we broke {n} of them first."]), ...line("byBox", "wide", ["we threw a container at it, and…", "…that did it."]), ...line("byShip", "wide", ["we threw one of its own at it, and…", "…that did it."]), ...line("byNobody", "wide", ["we held on, and…"]),
  { slot: "got", key: "cut", room: "half", say: ["We took a {part} off {foe}. It had no more use for it."] }, { slot: "got", key: "cut", room: "half", say: ["We came by a {part}, slightly used."] }, { slot: "got", key: "bought", room: "half", say: ["At the dock somebody sold us a {part}, and did not say whose it had been."] }, { slot: "got", key: "found", room: "half", say: ["Among the wrecks lay a {part}, and nobody was asking for it."] }, { slot: "got", key: "grown", room: "half", say: ["We lay still for a while, and when we looked we had grown a {part}."] },
  { slot: "kept", key: "part", room: "wide", say: ["Our {part} had been waiting for this."] }, { slot: "kept", key: "part", room: "wide", say: ["That was a job for our {part}."] }, { slot: "kept", key: "who", room: "wide", say: ["{who} had been waiting for this."] }, { slot: "kept", key: "who", room: "wide", say: ["{who} asked us to hold still for a moment."] },
  ...line("door", "half", ["{who} stepped out of a cell and looked for the way to the galley."]), ...line("pod", "half", ["In a pod with its light still on sat {who}."]), ...line("came", "half", ["{who} came aboard and asked where to put {their} things."]),
  ...line("rides", "small", ["{who} watched it go by."]), ...line("stayed", "half", ["{who} moved in with us."], ["{who} found a bunk and kept it."], ["We made room for {who}."]),
  ...line("thrown", "half", ["We counted the containers, and wished we had not."]), ...line("near", "wide", ["{When} {foe} very nearly had us."]), ...line("before", "half", ["{When} we had met {foe}, and it had hurt."]),
  ...line("tossed", "half", ["Nobody had told the captain to hold on to something."]), ...line("calm", "wide", ["The captain never got up."], ["The captain let us get on with it."]), ...line("asleep", "wide", ["Nobody aboard looked up."], ["Aboard they had supper."]),
  { slot: "rests", key: "one", room: "strip", say: ["We lay still for a day and let it all grow shut."] }, { slot: "rests", key: "many", room: "strip", say: ["We lay still for {n} days and let it all grow shut."] },
  ...line("out", "wide", ["Everybody got out."]),
  { slot: "hook", key: "properDistance", room: "small", say: ["There are no trees out here."] }, { slot: "hook", key: "orchard", room: "small", say: ["Ahead of us somebody was hanging up containers."] }, { slot: "hook", key: "glasshouse", room: "small", say: ["Behind it, nine more."] }, { slot: "hook", key: "everythingInItsPlace", room: "small", say: ["Something large was hiding the stars."] }, { slot: "hook", key: "appeal", room: "small", say: ["We had thought we were done with {foe}."] }, { slot: "hook", key: "appeal", room: "small", say: ["A place had been kept free."] }, { slot: "hook", key: "talok", room: "small", say: ["Somebody had been drawing our hands."] },
];
