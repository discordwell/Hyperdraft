// The page's own part in taking a game's files from a second, faster place (from-elsewhere.mjs writes it into the page, before
// everything else in its head, and takes these lines out).
//
// there: the build's folder at the other place, "https://…/<version>/". moved: which of a build's files lie there, by their
// names. probe: the file that is asked for first, one the page needs anyway. scripts: the page's own module scripts, which
// begin once it is known where they come from.
//
// Every file is asked for there, and comes from the page's own server instead
//   - all of them, where the other place does not answer: at once where it refuses, after `patience` where it says nothing (a
//     filter in somebody's network), and then without asking for `silent` ms more;
//   - one of them, where that one fails: a picture, a sound, a file that is fetched, a worker, or the page's script.
// The player is told nothing of it. Only a part of the script that is asked for later on, and the letters and grounds a style
// sheet names, have no second way once the other place has answered.
//
// What another address than the page's own would break is mended here, for every build, whatever it knows of this: a picture or
// a sound without `crossorigin` cannot go into a texture, a canvas or the sound's context, and no worker may begin from there.
(function (there, moved, probe, scripts, patience, silent) {
  "use strict";
  const here = new URL("./", document.baseURI).href;
  // Any build's folder at that place: a page may ask for the files of the build after its own.
  const place = new URL("../", there).href;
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
    const at = whole(url);
    if (at.startsWith(place)) return at.slice(place.length).replace(/^[^/]*\//, "");
    return at.startsWith(here) && moved.test(at.slice(here.length)) ? at.slice(here.length) : null;
  };
  const own = (name) => here + name;
  /** Where a file is asked for: an address at the other place stays the one it is, for it may be another build's. */
  const asked = (url, name) => (answers === false ? own(name) : whole(url).startsWith(place) ? whole(url) : there + name);

  const src = (of) => Object.getOwnPropertyDescriptor(of.prototype, "src");
  /** Has `set` hear of every address an element of that kind is given, by whichever way. */
  const given = (of, set) => {
    const was = src(of), put = of.prototype.setAttribute;
    Object.defineProperty(of.prototype, "src", { ...was, set(url) { set(this, String(url), (to) => was.set.call(this, to)); } });
    of.prototype.setAttribute = function (name, value) {
      if (String(name).toLowerCase() === "src") this.src = value;
      else put.call(this, name, value);
    };
  };

  // Pictures and sounds.
  const pending = new Set(), heard = new WeakSet();
  const plain = new Map([HTMLImageElement, HTMLMediaElement].map((of) => [of, src(of)]));
  const raw = (el, url) => plain.get(el instanceof HTMLImageElement ? HTMLImageElement : HTMLMediaElement).set.call(el, url);
  const isTheirs = (el) => whole(el.src).startsWith(place);
  /** One that did not come from there is asked for here; whoever waits for it hears nothing of the first try. */
  const turn = (el) => {
    const plays = el instanceof HTMLMediaElement && !el.paused;
    raw(el, own(nameIn(el.src)));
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
    set(asked(url, name));
  };
  given(HTMLImageElement, shown);
  given(HTMLMediaElement, shown);
  const decode = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = function () {
    const first = this.src;
    return decode.call(this).catch((why) => {
      const name = nameIn(first);
      if (name === null || !whole(first).startsWith(place)) throw why;
      if (this.src === first) raw(this, own(name));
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
      return intime(asked(what, name), how, 4 * patience).catch((why) => {
        if (how?.signal?.aborted) throw why;
        return get(own(name), how);
      });
    });
  };

  // Workers: one begins from the page's own address alone, so a line of the page's brings the file in.
  const begins = (first, second) => `const kept = [], keep = (e) => kept.push(e);
addEventListener("message", keep);
import(${JSON.stringify(first)}).catch(() => import(${JSON.stringify(second)})).then(() => {
  removeEventListener("message", keep);
  for (const e of kept) dispatchEvent(new MessageEvent("message", { data: e.data, ports: [...e.ports] }));
}, (why) => setTimeout(() => { throw why; }));`;
  const Hired = window.Worker;
  if (Hired !== undefined) {
    window.Worker = class Worker extends Hired {
      constructor(url, how) {
        const name = nameIn(url);
        if (name === null || answers !== true || how?.type !== "module") super(name === null ? url : own(name), how);
        else super(URL.createObjectURL(new Blob([begins(asked(url, name), own(name))], { type: "text/javascript" })), how);
      }
    };
  }

  // The page's scripts.
  const script = src(HTMLScriptElement);
  given(HTMLScriptElement, (el, url, set) => {
    const name = nameIn(url);
    if (name === null) return set(url);
    // Never two of them, one from each place: none is asked for before it is known which.
    once(() => set(asked(url, name)));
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
    else if (el instanceof HTMLScriptElement && whole(el.src).startsWith(place)) {
      e.stopImmediatePropagation();
      anew(el);
    }
  }, true);
  const ready = new Promise((on) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", on, { once: true }) : on()));
  for (const how of scripts)
    void ready.then(() => {
      const el = document.createElement("script");
      for (const [name, value] of Object.entries(how)) el.setAttribute(name, value);
      document.head.append(el);
    });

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
      const later = new MutationObserver((seen) => {
        for (const { type, target, addedNodes } of seen) {
          if (type === "attributes") back(target);
          for (const el of addedNodes) if (el instanceof Element) [el, ...el.querySelectorAll("*")].forEach(back);
        }
      });
      later.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "href", "style"] });
      void ready.then(allBack);
      // The page's own words name it; what its script draws names the place that script came from.
      setTimeout(() => later.disconnect(), 60000);
      for (const el of pending) if (isTheirs(el)) turn(el);
    }
    pending.clear();
    if (first) for (const then of waits.splice(0)) then();
  };
  const ask = () => intime(there + probe, { credentials: "same-origin" }, patience);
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
