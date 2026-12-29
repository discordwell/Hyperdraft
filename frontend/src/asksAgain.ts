/**
 * A picture that did not come is asked for again, wherever on the site it stands: the server was just being started anew (a deploy; eight in one night), or the line broke off.
 * It stayed grey, or stood there with the browser's torn sign in it, until the page was loaded anew (Kindling, 2026-12-29). Until it comes its place is empty.
 * What a game paints itself out of a picture nobody has put on the page asks for that itself.
 */
const AGAIN_MS = [1500, 4000, 10_000, 30_000];

export function asksAgain(): () => void {
  const torn = new Map<HTMLImageElement, { tries: number; timer?: ReturnType<typeof setTimeout> }>();
  const ask = (img: HTMLImageElement) => {
    if (!img.isConnected) return void torn.delete(img);
    const src = img.getAttribute('src'), srcset = img.getAttribute('srcset');
    if (srcset) img.setAttribute('srcset', srcset); // set to what it is, it is fetched again
    if (src) img.setAttribute('src', src);
  };
  const soon = (img: HTMLImageElement) => {
    const at = torn.get(img) ?? { tries: 0 };
    torn.set(img, at);
    clearTimeout(at.timer);
    const ms = AGAIN_MS[at.tries++];
    if (ms !== undefined) at.timer = setTimeout(ask, ms, img);
  };
  const failed = ({ target }: Event) => {
    if (!(target instanceof HTMLImageElement) || !target.getAttribute('src') || target.getAttribute('src')!.startsWith('data:')) return;
    target.setAttribute('data-torn', '');
    soon(target);
  };
  const came = ({ target }: Event) => {
    if (!(target instanceof HTMLImageElement) || !torn.has(target)) return;
    clearTimeout(torn.get(target)!.timer);
    torn.delete(target);
    target.removeAttribute('data-torn');
  };
  /** Back at the page, or the line is there again: all that is still missing, from the start. */
  const back = () => {
    if (document.visibilityState === 'hidden') return;
    for (const [img, at] of torn) {
      at.tries = 0;
      clearTimeout(at.timer);
      ask(img);
    }
  };
  document.addEventListener('error', failed, true);
  document.addEventListener('load', came, true); // a load does not go on to the window
  window.addEventListener('online', back);
  document.addEventListener('visibilitychange', back);
  return () => {
    document.removeEventListener('error', failed, true);
    document.removeEventListener('load', came, true);
    window.removeEventListener('online', back);
    document.removeEventListener('visibilitychange', back);
    for (const { timer } of torn.values()) clearTimeout(timer);
  };
}
