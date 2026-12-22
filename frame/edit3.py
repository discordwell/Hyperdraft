exec(open('/tmp/frame/edit2.py').read().split("edit('kit/acting.ts'")[0])
edit('play.tsx',[
("""  /** The lit spot under a point; with `near`,""","""  /** A point that is still the held thing's own: over the hand it came from, on itself, or hardly away from where it was taken up. */
  const athome = useCallback((x: number, y: number): boolean => {
    const { hold: held, inHand: ofHand } = live.current;
    if (!held) return false;
    const { current: from } = taken;
    if (from && Math.hypot(x - from.x, y - from.y) < AWAY[ofHand ? 'hand' : 'table']) return true;
    return within(els.current.get('hand'), x, y) || dataset(document.elementFromPoint(x, y), 'thing') === held.source;
  }, []);

  /** The lit spot under a point; with `near`,"""),
("""    const { current: from } = taken;
    if (held && from && Math.hypot(x - from.x, y - from.y) < AWAY[live.current.inHand ? 'hand' : 'table']) return null;
    // Back over the hand, or on itself: only what is lit under the point itself counts there.
    const home = held !== null && (within(top.closest('[data-hand]') ?? els.current.get('hand'), x, y) || dataset(top, 'thing') === held.source);
""",""),
("    if (home) return null;\n","    if (athome(x, y)) return null; // only what is lit under the point itself counts there\n"),
("    return q.spots.has(TABLE) ? TABLE : null;\n  }, [mount]);","    return q.spots.has(TABLE) ? TABLE : null;\n  }, [mount, athome]);"),
("""    const { current: from } = taken;
    if (s.hold && (id === s.hold.source || (from && Math.hypot(x - from.x, y - from.y) < AWAY.hand) || within(els.current.get('hand'), x, y))) {
      if (id !== null && id !== s.hold.source && s.moves.some((m) => m.source === id && m.why_not === null)) pick(id, touch ? 'tap' : 'click', { x, y });
      else drop();
      return;
    }
    if (id !== null && s.moves.some((m) => m.source === id && m.why_not === null)) pick(id, touch ? 'tap' : 'click', { x, y });
    else if (s.hold && hasThings""","""    if (id !== null && id !== s.hold?.source && s.moves.some((m) => m.source === id && m.why_not === null)) pick(id, touch ? 'tap' : 'click', { x, y });
    else if (athome(x, y)) drop();
    else if (s.hold && hasThings"""),
("[drop, give, pick, note, look, spotAt]);\n\n  useEffect(() => {\n    if (!mount) return;","[drop, give, pick, note, look, spotAt, athome]);\n\n  useEffect(() => {\n    if (!mount) return;"),
("          give(spot);\n        } else if (s.asked.whole.length","          give(spot);\n        } else if (athome(e.clientX, e.clientY)) {\n          drop();\n        } else if (s.asked.whole.length"),
("[mount, drop, give, pick, tap, note, look, spotAt]);","[mount, drop, give, pick, tap, note, look, spotAt, athome]);"),
])
