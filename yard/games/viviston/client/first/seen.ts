// The page's first picture is on the screen. The script draws nothing before: on a slow machine its work stood between the picture, which was in the page already, and the
// eye (asked for so, 2026-12-23).

/** No longer than this: where the browser does not say it, or nothing is painted. */
const MOST = 500;
export const firstSeen = (): Promise<void> => new Promise((done) => {
  if (document.hidden || document.querySelector("[data-early]") === null) return done();
  setTimeout(done, MOST);
  document.addEventListener("visibilitychange", () => done(), { once: true });
  try { new PerformanceObserver((list, all) => { if (list.getEntriesByName("first-contentful-paint").length > 0) { all.disconnect(); done(); } }).observe({ type: "paint", buffered: true }); } catch { /* It does not say: `MOST` is waited for. */ }
});
