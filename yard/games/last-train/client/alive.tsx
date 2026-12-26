// What moves in a painting of the story while it stands on the page (alive/). It is asked for only once the painting itself
// is here and has come up, so a slow line sees the painting first; whoever shows one leaves this out where nothing moves.

import { useEffect, useRef } from "react";

/** Resolves with the `<img>` of `picture` beside `host` once it is here, whole, and has come up; never, if `gone` is called before. */
function painted(host: HTMLElement, picture: string): { readonly here: Promise<HTMLImageElement>; readonly gone: () => void } {
  let gone = (): void => {};
  const here = new Promise<HTMLImageElement>((done) => {
    const look = (): void => {
      const img = [...(host.parentElement?.querySelectorAll<HTMLImageElement>("img[data-art]") ?? [])].find((i) => i.dataset["art"] === picture);
      if (img === undefined || img.dataset["artComing"] !== undefined || !img.complete || img.naturalWidth === 0) return;
      gone();
      void img.decode().catch(() => {}).then(() => Promise.allSettled(img.getAnimations().map((a) => a.finished))).then(() => done(img));
    };
    const watch = new MutationObserver(look);
    gone = () => {
      watch.disconnect();
      host.parentElement?.removeEventListener("load", look, true);
    };
    watch.observe(host.parentElement!, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "data-art-coming"] });
    host.parentElement!.addEventListener("load", look, true);
    look();
  });
  return { here, gone: () => gone() };
}

/** The life of the painting `picture`, laid over its `<img>`, which stands beside this in the same box and fills it. */
export function Alive(props: { readonly picture: string }) {
  const { picture } = props;
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (host.current === null || document.documentElement.dataset["frozen"] !== undefined) return;
    const place = host.current;
    const ends: (() => void)[] = [];
    let over = false;
    const { here, gone } = painted(place, picture);
    ends.push(gone);
    void here
      .then(async (img) => (over ? null : (await import("./alive/life.ts")).lifeOf(img, picture)))
      .then((life) => {
        if (life === null) return;
        if (over) return life.end();
        place.append(life.canvas);
        let from: number | null = null;
        let next = requestAnimationFrame(function draw(at) {
          life.draw(at - (from ??= at));
          next = requestAnimationFrame(draw);
        });
        ends.push(() => cancelAnimationFrame(next), life.end);
      })
      // A painting whose life does not come stands as it was painted.
      .catch(() => {});
    return () => {
      over = true;
      for (const end of ends) end();
    };
  }, [picture]);
  return <span ref={host} aria-hidden="true" data-alive={picture} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
