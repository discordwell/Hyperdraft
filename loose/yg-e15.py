def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('Board.tsx',[
("import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';","import { Component, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';"),
("      <Tray />\n","      <Sinks asked={asked} />\n      <Tray />\n"),
("/** A card you play goes from","""/** When you are asked, your hand sinks out of the way of the question: a picture of it does, for the hand itself is gone by then. */
class Sinks extends Component<{ asked: boolean }> {
  getSnapshotBeforeUpdate(before: { asked: boolean }) {
    const hand = !before.asked && this.props.asked && !still() ? document.querySelector<HTMLElement>('.yg-hand') : null;
    return hand && typeof hand.animate === 'function' ? hand.cloneNode(true) as HTMLElement : null;
  }

  componentDidUpdate(_props: unknown, _state: unknown, hand: HTMLElement | null) {
    const court = hand && document.querySelector('.yg-court');
    if (!hand || !court) return;
    for (const e of hand.querySelectorAll('[data-thing], [data-hand]')) for (const name of ['data-thing', 'data-hand', 'data-can']) e.removeAttribute(name);
    hand.style.pointerEvents = 'none';
    hand.setAttribute('aria-hidden', 'true');
    court.append(hand);
    const goes = hand.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 70%', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.5, 0, .9, .5)' });
    goes.onfinish = goes.oncancel = () => hand.remove();
  }

  render() {
    return null;
  }
}

/** A card you play goes from"""),
])
