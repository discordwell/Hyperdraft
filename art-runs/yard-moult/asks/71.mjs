// Two relics more than 7.mjs has, in the same words.
import { cut, list } from "./style.mjs";
const THING = "One thing alone, no hand holding it, close to and turned a little so that its shape is plain; it fills the page and has a simple strong outline, light parts and dark parts far apart, because it will be seen as small as a thumbnail. Old, used and mended, a real one. Nothing written or stamped on it.";

list(71, [
  cut("relic/gaff.png", "1024x1024", `A fisherman's gaff: a short thick wooden shaft wound with tarred cord for the grip, and at its end one big bent iron hook with a bright filed point, lying corner to corner. ${THING}`),
  cut("relic/creel.png", "1024x1024", `An angler's creel: a pot-bellied wicker basket with a square hole in its lid and a broad worn leather strap, the willow gone dark, the necks of two stoppered stone jars standing up out of the hole. ${THING}`),
]);
