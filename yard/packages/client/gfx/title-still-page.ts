// The page the title's stills are drawn on (title-still.ts): the whole picture, standing still, as large as its painting.
import { noir } from "@yard/content-noir";
import { initAssets } from "../src/shared/assets/resolve.ts";
import { ahead } from "../src/shared/assets/ahead.ts";
import { Picture } from "../src/stage/title.tsx";

await initAssets(noir.content);
// Nothing else stands here for a body to wait for.
ahead.want([], []);
document.body.style.margin = "0";
const place = document.createElement("div");
Object.assign(place.style, { position: "fixed", inset: "0" });
document.body.append(place);
const picture = new Picture((w, h) => ({ x: 0, y: 0, w, h }));
picture.set({ scale: 1, form: "desk" }, true, null);
place.append(picture.canvas);
await picture.ready;
picture.draw(0);
requestAnimationFrame(() => requestAnimationFrame(() => { document.title = "ready"; }));
