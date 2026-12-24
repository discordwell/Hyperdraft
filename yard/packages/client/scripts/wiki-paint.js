// The wiki's paintings, as its page opens (wiki-art.ts puts this on every page with pictures). A portrait cut from a
// figure says where the face is (`data-head`: x, y and radius as shares of the painting). A build that could not have
// the paintings left a drawing that names the files that would paint it (`data-paint`): the first of them the server's
// art folder lists takes its place.
(async () => {
  const art = document.currentScript.dataset.art;
  const pictures = [...document.querySelectorAll("img[data-paint]")];
  const cut = (img) => {
    const [x, y, r] = img.dataset.head.split(" ").map(Number);
    const h = 1 / (4 * r);
    const w = (h * img.naturalWidth) / img.naturalHeight;
    Object.assign(img.style, { position: "absolute", maxWidth: "none", width: `${w * 100}%`, height: `${h * 100}%`, left: `${(0.5 - x * w) * 100}%`, top: `${(0.45 - y * h) * 100}%` });
  };
  for (const img of document.querySelectorAll("img[data-head]:not([data-paint])")) {
    if (img.complete && img.naturalWidth > 0) cut(img);
    else img.addEventListener("load", () => cut(img), { once: true });
  }
  if (pictures.length === 0) return;
  const paint = (real) => {
    for (const img of pictures) {
      const names = img.dataset.paint.split(" ");
      const name = names.find((n) => real[n] !== undefined);
      if (name === undefined) continue;
      // Only the first names are the picture itself; the last is the figure a missing portrait is cut from.
      if (img.dataset.head !== undefined && name === names.at(-1)) img.addEventListener("load", () => cut(img), { once: true });
      img.src = art + real[name];
    }
  };
  // The list is kept for the visit, so the next page opens on its paintings and never shows a drawing first.
  const kept = sessionStorage.getItem(art);
  if (kept !== null) return paint(JSON.parse(kept));
  const answer = await fetch(`${art}status.json`).catch(() => null);
  if (answer?.ok !== true) return;
  const { real } = await answer.json();
  sessionStorage.setItem(art, JSON.stringify(real));
  paint(real);
})();
