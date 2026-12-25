// The page's own part in taking a game's files from a second, faster place (from-elsewhere.mjs writes it into the page, before
// everything else in its head, and takes these lines out).
//
// there: the other place's address, "https://<project>/". moved: which of a build's files lie there, by their names. probe: the
// file that is asked for first, one the page needs anyway. scripts: the page's own module scripts, which begin once it is known
// where they come from. sheets: the links of the style sheets whose words stand in the page itself.
//
// Every file is asked for there, and comes from the page's own server instead
//   - all of them, where the other place does not answer: at once where it refuses, after `patience` where it says nothing (a
//     filter in somebody's network), and then without asking for `silent` ms more;
//   - one of them, where that one fails: a picture, a sound, a file that is fetched, a style sheet, a worker, or the page's
//     script; the letters the page itself names have both addresses (from-elsewhere.mjs). After the third such file the place
//     counts as gone.
// The player is told nothing of it. Only a part of the script that is asked for later on, and what a style sheet names, have no
// second way once the other place has answered: the page goes on without that part as it does today, and takes everything from
// its own server when it is next opened.
//
// What another address than the page's own would break is mended here, for every build, whatever it knows of this: a picture or
// a sound without `crossorigin` cannot go into a texture, a canvas or the sound's context, a picture fetched ahead without it is
// fetched twice, and no worker may begin from there.
(function (there, moved, probe, scripts, sheets, patience, silent) {
  "use strict";
  const here = new URL("./", document.baseURI).href;
  const KEPT = "yard.elsewhere.silent";
  /** Whether the other place answers; null while it is not known. */
  let answers = null;
  const waits = [];
  const once = (then) => (answers === null ? waits.push(then) : then());

  const whole = (url) => {
    try {
      return new URL(url, document.baseURI).href;
    } catch {
      return "";
    }
  };
  /** The file an address names, by its name in the build, or null for one that is none of them. */
  const nameIn = (url) => {
    const at = whole(url), root = [there, here].find((r) => at.startsWith(r));
    return root !== undefined && moved.test(at.slice(root.length)) ? at.slice(root.length) : null;
  };
  let lost = 0;
  /** One file did not come from there. */
  const missed = () => {
    if (++lost === 3) answered(false);
  };
  const own = (name) => here + name;
  const asked = (name) => (answers === false ? own(name) : there + name);

  const src = (of, at = "src") => Object.getOwnPropertyDescriptor(of.prototype, at);
  /** Has `set` hear of every address an element of that kind is given, by whichever way. */
  const given = (of, set, at = "src") => {
    const was = src(of, at), put = of.prototype.setAttribute;
    Object.defineProperty(of.prototype, at, { ...was, set(url) { set(this, String(url), (to) => was.set.call(this, to)); } });
    of.prototype.setAttribute = function (name, value) {
      if (String(name).toLowerCase() === at) this[at] = value;
      else put.call(this, name, value);
    };
  };

  // Pictures and sounds.
  const pending = new Set(), heard = new WeakSet(), href = src(HTMLLinkElement, "href");
  const plain = new Map([HTMLImageElement, HTMLMediaElement].map((of) => [of, src(of)]));
  const raw = (el, url) => plain.get(el instanceof HTMLImageElement ? HTMLImageElement : HTMLMediaElement).set.call(el, url);
  const isTheirs = (el) => whole(el.src).startsWith(there);
  /** One that did not come from there is asked for here; whoever waits for it hears nothing of the first try. */
  const turn = (el) => {
    const plays = el instanceof HTMLMediaElement && !el.paused;
    raw(el, own(nameIn(el.src)));
    missed();
    if (plays) el.play().catch(() => {});
  };
  const mend = (e) => {
    if (!isTheirs(e.target)) return;
    e.stopImmediatePropagation();
    turn(e.target);
  };
  const shown = (el, url, set) => {
    const name = nameIn(url);
    if (name === null) return set(url);
    if (el.crossOrigin === null) el.crossOrigin = "anonymous";
    if (!heard.has(el)) {
      heard.add(el);
      el.addEventListener("error", mend, true);
    }
    if (answers === null) pending.add(el);
    set(asked(name));
  };
  given(HTMLImageElement, shown);
  // Free static hosting sends a whole file where a part of it is asked for (Cloudflare's, December 2026). In Chromium a track goes
  // round from such a place as from any other; Safari's engine played it once and was silent for good. So elsewhere than in
  // Chromium a track comes from the page's own server, which sends parts. No page waits for one.
  given(HTMLMediaElement, /^Google/.test(navigator.vendor) ? shown : (el, url, set) => set(nameIn(url) === null ? url : own(nameIn(url))));
  // What is fetched ahead for one of them is asked for as it will be.
  const sought = new WeakSet();
  given(HTMLLinkElement, (el, url, set) => {
    const name = nameIn(url);
    if (name === null) return set(url);
    if (el.crossOrigin === null) el.crossOrigin = "anonymous";
    if (answers !== false) sought.add(el);
    set(asked(name));
  }, "href");
  const decode = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = function () {
    const first = this.src;
    return decode.call(this).catch((why) => {
      const name = nameIn(first);
      if (name === null || !whole(first).startsWith(there)) throw why;
      if (this.src === first) turn(this);
      if (this.src !== own(name)) throw why;
      return decode.call(this);
    });
  };
  const Sound = window.Audio;
  window.Audio = function (url) {
    const el = new Sound();
    if (url !== undefined) el.src = url;
    return el;
  };
  window.Audio.prototype = Sound.prototype;

  // Files that are fetched.
  const get = window.fetch;
  /** An answer from there that is one, begun within `ms`; the caller's own way to give it up counts too. */
  const intime = (url, how, ms) =>
    new Promise((on, no) => {
      const stop = new AbortController(), given = how?.signal, end = () => stop.abort(given.reason);
      const late = setTimeout(() => stop.abort(), ms);
      if (given?.aborted) end();
      given?.addEventListener("abort", end);
      get(url, { ...how, signal: stop.signal }).then((r) => (r.ok ? on(r) : no(new Error(`${r.status} for ${url}`))), no).finally(() => clearTimeout(late));
    });
  window.fetch = function (what, how) {
    const name = what instanceof Request ? null : nameIn(what);
    if (name === null) return get.call(window, what, how);
    return new Promise((on) => once(on)).then(() => {
      if (answers === false) return get(own(name), how);
      return intime(asked(name), how, 4 * patience).catch((why) => {
        if (how?.signal?.aborted) throw why;
        missed();
        return get(own(name), how);
      });
    });
  };

  // Workers: one begins from the page's own address alone, so a few lines of the page's bring the file in. It finds itself at the
  // file's address, by which it names its own files, and what it fetches from there and does not get comes from here.
  const begins = (first, second) => `const kept = [], keep = (e) => kept.push(e), get = fetch, [there, here] = ${JSON.stringify([there, here])};
const begin = (at) => { Object.defineProperty(self, "location", { value: new URL(at), configurable: true }); return import(at); };
self.fetch = (what, how) => get(what, how).then((r) => { if (r.ok) return r; throw r; }).catch((r) => {
  if (String(what).startsWith(there)) return get(String(what).replace(there, here), how);
  if (r instanceof Response) return r;
  throw r;
});
addEventListener("message", keep);
begin(${JSON.stringify(first)}).catch(() => begin(${JSON.stringify(second)})).then(() => {
  removeEventListener("message", keep);
  for (const e of kept) dispatchEvent(new MessageEvent("message", { data: e.data, ports: [...e.ports] }));
}, (why) => setTimeout(() => { throw why; }));`;
  const Hired = window.Worker;
  if (Hired !== undefined) {
    window.Worker = class Worker extends Hired {
      constructor(url, how) {
        const name = nameIn(url);
        if (name === null || answers !== true || how?.type !== "module") super(name === null ? url : own(name), how);
        else super(URL.createObjectURL(new Blob([begins(asked(name), own(name))], { type: "text/javascript" })), how);
      }
    };
  }

  // The page's scripts and sheets.
  const script = src(HTMLScriptElement);
  given(HTMLScriptElement, (el, url, set) => {
    const name = nameIn(url);
    if (name === null) return set(url);
    // Never two of them, one from each place: none is asked for before it is known which.
    once(() => set(asked(name)));
  });
  /** The page's script did not come from there, so nothing of it has run: all of it comes from here. */
  const anew = (lost) => {
    answered(false);
    const next = document.createElement("script");
    for (const { name, value } of lost.attributes) if (name !== "src") next.setAttribute(name, value);
    for (const kind of ["load", "error"]) next.addEventListener(kind, () => lost.dispatchEvent(new Event(kind)));
    script.set.call(next, own(nameIn(lost.src)));
    lost.replaceWith(next);
  };
  addEventListener("error", (e) => {
    const el = e.target;
    if (el instanceof HTMLImageElement || el instanceof HTMLMediaElement) mend(e);
    else if (el instanceof HTMLScriptElement && whole(el.src).startsWith(there)) {
      e.stopImmediatePropagation();
      anew(el);
    } else if (el instanceof HTMLLinkElement && el.rel === "stylesheet" && sought.delete(el)) {
      // The word of it can come when the place has been given up meanwhile and the link names this one already.
      e.stopImmediatePropagation();
      const theirs = whole(el.href).startsWith(there);
      href.set.call(el, own(nameIn(el.href)));
      if (theirs) missed();
    }
  }, true);
  // What the bundler's own loader says where a later part of the script did not come.
  addEventListener("vite:preloadError", () => answered(false));
  const ready = new Promise((on) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", on, { once: true }) : on()));
  const put = (tag, how) => {
    const el = document.createElement(tag);
    for (const [name, value] of Object.entries(how)) el.setAttribute(name, value);
    document.head.append(el);
  };
  // The bundler's loader looks for a sheet by its link, and links it once more, behind the script's own, where it finds none. The
  // one for a sheet that stands in the page is switched off, and made here: out of the page's words a browser that reads ahead
  // may ask for it all the same (Chromium's, 2026-12-24).
  for (const how of sheets) put("link", { disabled: "", ...how });
  for (const how of scripts) void ready.then(() => put("script", how));

  // What the page's own markup and its sheets name there, where it does not answer.
  const back = (el) => {
    for (const name of ["src", "href", "style"]) {
      const said = el.getAttribute(name);
      if (said?.includes(there)) Element.prototype.setAttribute.call(el, name, said.replaceAll(there, here));
    }
    if (el.localName === "style" && el.textContent.includes(there)) el.textContent = el.textContent.replaceAll(there, here);
    if (el.localName === "template") el.content.querySelectorAll("*").forEach(back);
  };
  const allBack = () => document.querySelectorAll("*").forEach(back);
  const answered = (yes) => {
    if (answers === yes) return;
    const first = answers === null;
    answers = yes;
    try {
      if (yes) localStorage.removeItem(KEPT);
      else localStorage.setItem(KEPT, String(Date.now()));
    } catch {
      // A browser that keeps nothing asks each time.
    }
    if (!yes) {
      allBack();
      // A letter still on its way from there keeps the page's set of them "loading" for good, though no word needs it any more:
      // whoever waits for the set waits for those that are in it.
      const letters = document.fonts;
      Object.defineProperty(letters, "ready", { configurable: true, get: () => Promise.all([...letters].filter((f) => f.status === "loading").map((f) => f.loaded.catch(() => {}))).then(() => letters) });
      const later = new MutationObserver((seen) => {
        for (const { type, target, addedNodes } of seen) {
          if (type === "attributes") back(target);
          for (const el of addedNodes) if (el instanceof Element) [el, ...el.querySelectorAll("*")].forEach(back);
        }
      });
      later.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "href", "style"] });
      void ready.then(allBack);
      // A script names the files of the place it came from: one that came from here names none of theirs.
      if (first) setTimeout(() => later.disconnect(), 60000);
      for (const el of pending) if (isTheirs(el)) turn(el);
    }
    pending.clear();
    if (first) for (const then of waits.splice(0)) then();
  };
  // Read to its end, though its first bytes say enough: the page's script is this very file, and comes out of the browser's store.
  const ask = () => intime(there + probe, { credentials: "same-origin" }, patience).then((r) => void r.arrayBuffer().catch(() => {}));
  let lately = false;
  try {
    lately = Date.now() - Number(localStorage.getItem(KEPT) ?? 0) < silent;
  } catch {
    // As above.
  }
  /** It may have been one bad moment: asked once more, for the visit after this. */
  const no = () => {
    answered(false);
    setTimeout(() => ask().then(() => localStorage.removeItem(KEPT)).catch(() => {}), 20000);
  };
  if (lately) no();
  else ask().then(() => answered(true), no);
});
