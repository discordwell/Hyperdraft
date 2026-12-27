// The narrator's plainest lines (`voice.ts`), for whatever has none of its own among `lines.json`: they fit any ship, any hand
// and anybody, need nothing to be so, and stand last. With them no picture is left without words. The voice is that of
// `lines.json`: old hands of a dangerous trade, telling it afterwards.

import type { Line } from "../../client/comic/saga/voice.ts";

const line = (slot: string, ...say: readonly (readonly string[])[]): readonly Line[] => say.map((x) => ({ slot, key: "", say: x }));
export const PLAIN: readonly Line[] = [
  ...line("open", ["We checked the hatches, and then we checked them again, and went on."], ["The way was clear as far as we could see, which out here is not far."]),
  ...line("comes", ["{When} {foe} came out of nowhere and straight at us."], ["{When} we met {foe}, and it was not for a chat."]),
  ...line("comesAgain", ["{When} there was another one, and we knew what it was after."]),
  ...line("cuts1", ["It got through to us."], ["It opened us up."]), ...line("cuts2", ["It got through once…", "…and then it got through again."]), ...line("cuts3", ["It got through once…", "…and again…", "…and it was not done."]),
  ...line("hits", ["{When} {foe} got through to us."]),
  ...line("threat", ["{When} {foe} came in low, with all it had, and we were wide open"], ["{When} there was {foe}, and nothing much between us"]),
  ...line("heldOff", ["…that was as far as it came."]), ...line("gaveWay", ["…it came apart at every seam it had."]), ...line("missed", ["it went past us, and we did not ask why."]),
  ...line("swatted", ["{Foe} wanted a word with us. We kept it short."], ["{Foe} came at us, and then it came apart."], ["{Foe} had picked the wrong freighter."], ["There was {foe}, and then there was scrap."]),
  ...line("had", ["{Foe} had {who} in a cell. We had a word with it."]), ...line("left", ["In what was left of it we found {who}."]),
  ...line("easyWin", ["{When} {foe} lay across our way.", "We went through."], ["{When} we came to {foe}, and it had been told to expect less of us."]), ...line("dearWin", ["{When} {foe} lay across our way.", "We got through, and left a good deal of ourselves behind."]),
  ...line("kills", ["It had us by then, and we knew it…", "…and so did it."], ["We had a plan for the next one…", "…and never got to it."]), ...line("lost", ["We had {left}, and we could not keep it in…", "…and then we had none."]),
  ...line("brink", ["It stood badly with us"], ["We were running out of ship"], ["There was not much of us left to hit"]), ...line("bleeds", ["It was done with us by then, but the wounds were not.", "When we had them shut, we were down to {left}."]), ...line("lowest", ["We had {left}, and it was not done with us yet…"], ["We were down to {left}, and it was still there…"]),
  ...line("bleeds", ["That still left the holes in us, and our hands were needed for those."], ["Then we saw to ourselves. It took every hand."]),
  ...line("holds", ["We put {n} hands on it and did not let go."]), ...line("grips", ["took hold of it and…", "…it came apart."], ["got a grip on it and…", "…did not let go until there was nothing left to hold."]),
  ...line("fends", ["got there first and held it off."], ["was quicker, and held it where it was."]),
  ...line("viaBox", ["we held a container in the way.", "It was a good container."]), ...line("viaShip", ["we had one of their own at hand, and held that in the way."]), ...line("letGo", ["we let go of it in time, and it struck at nothing."]),
  ...line("brokeFirst", ["we broke it first."]), ...line("brokeSome", ["we broke {n} of them first."]), ...line("byBox", ["we threw a container at it, and…", "…that did it."]), ...line("byShip", ["we threw one of its own at it, and…", "…that did it."]), ...line("byNobody", ["we held on, and…"]),
  { slot: "got", key: "cut", say: ["We took a {part} off {foe}. It had no more use for it."] }, { slot: "got", key: "cut", say: ["We came by a {part}, slightly used."] }, { slot: "got", key: "bought", say: ["At the dock somebody sold us a {part}, and did not say whose it had been."] }, { slot: "got", key: "found", say: ["Among the wrecks lay a {part}, and nobody was asking for it."] }, { slot: "got", key: "grown", say: ["We lay still for a while, and when we looked we had grown a {part}."] },
  { slot: "kept", key: "part", say: ["Our {part} had been waiting for this."] }, { slot: "kept", key: "part", say: ["That was a job for our {part}."] }, { slot: "kept", key: "who", say: ["{who} had been waiting for this."] }, { slot: "kept", key: "who", say: ["{who} asked us to hold still for a moment."] },
  ...line("door", ["{who} stepped out of a cell and looked for the way to the galley."]), ...line("pod", ["In a pod with its light still on sat {who}."]), ...line("came", ["{who} came aboard and asked where to put {their} things."]),
  // Somebody aboard, where their own rule was called; a ship that was there from the first; and one that came later.
  ...line("helps", ["{who} lent a hand, in {their} own way."], ["{who} helped, and did not ask first."], ["{who} was up there with us."]),
  ...line("along", ["There was {foe} with it."], ["{Foe} came along with it."]), ...line("later", ["Then {foe} came as well."], ["Before long there was {foe}, too."], ["Then {foe} joined in."]),
  ...line("rides", ["{who} watched it go by."]), ...line("stayed", ["{who} moved in with us."], ["{who} found a bunk and kept it."], ["We made room for {who}."]),
  ...line("thrown", ["We counted the containers, and wished we had not."]), ...line("near", ["{When} {foe} very nearly had us."]), ...line("before", ["{When} we had met {foe}, and it had hurt."]),
  ...line("tossed", ["Nobody had told the captain to hold on to something."]), ...line("calm", ["The captain never got up."], ["The captain let us get on with it."]), ...line("asleep", ["Nobody aboard looked up."], ["Aboard they had supper."]),
  { slot: "rests", key: "one", say: ["We lay still for a day and let it all grow shut."] }, { slot: "rests", key: "many", say: ["We lay still for {n} days and let it all grow shut."] },
  ...line("out", ["Everybody got out."]),
  ...([["properDistance", "Ahead was the Heron."], ["orchard", "Ahead was the Haul."], ["glasshouse", "Ahead was the Shieldwall."], ["everythingInItsPlace", "Ahead was Absolute."], ["appeal", "Ahead was Appeal, and it had asked for {foe}."], ["talok", "Ahead was Shipkhan Talok."]] as const).map(([key, say]) => ({ slot: "hook", key, say: [say] })),
];
