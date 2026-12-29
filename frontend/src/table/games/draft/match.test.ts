import { expect, it } from 'vitest';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const rules = ['kit/kit.css', 'magic/magic.css', 'magic/anew.css', 'games/draft/match.css'].flatMap((sheet) =>
  [...process.getBuiltinModule('fs').readFileSync(`src/table/${sheet}`, 'utf8').replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{};]+)\{([^{}]*)/g)].map(([, of, says]) => ({ of: of.trim(), says })));
const matches = (el: Element, of: string) => { try { return el.matches(of); } catch { return false; } };
/** All that any window says of this one: `z-index`, `width`. */
const said = (el: Element, what: string) => rules.filter(({ of }) => !/^[@&]/.test(of) && matches(el, of)).flatMap(({ says }) => [...says.matchAll(new RegExp(`(?:^|;)\\s*${what}: ([^;!]+)`, 'g'))].map(([, value]) => value.trim()));

// A player on a phone held sideways, 2026-12-29: with a card in the graveyard that can be cast from there, the card taken up lay over "Cast" and "Put back", and a press on "Cast" put it back.
it('a card taken up leaves the buttons free, whatever stands at the left of the hand, and a press on a button is the button\'s', () => {
  for (const how of ['data-held="tap"', 'data-raised=""']) {
    document.body.innerHTML = `<div class="mx" data-dress="car" data-takes=""><div class="t-hand mx-hand"><div class="t-hand-card" ${how}></div></div><div class="mx-buttons"><button></button></div></div>`;
    const card = document.querySelector('.t-hand-card')!, over = (el: Element) => Math.max(...said(el, 'z-index').map(Number));
    expect(over(card)).toBeGreaterThan(0);
    expect(over(document.querySelector('.mx-buttons')!)).toBeGreaterThan(over(card));
    expect(said(document.querySelector('.mx-buttons button')!, 'pointer-events')).toContain('auto');
    const [wide, ...more] = said(card, 'width').filter((w) => w.includes('cqw')), PAGE = 844, BUTTONS = 246;
    expect(more).toEqual([]);
    for (const [left, right] of [[10, 246], [200, 250]]) { // the row of the hand, without and with such a card beside it
      const px = Function('min', `return ${wide.replace(/calc/g, '').replace(/([\d.]+)%/g, (_, n) => `${(n / 100) * (PAGE - left - right)}`).replace(/([\d.]+)cqw/g, (_, n) => `${(n / 100) * PAGE}`).replace(/px/g, '')}`)(Math.min) as number;
      expect(left + px).toBeLessThanOrEqual(PAGE - BUTTONS);
    }
  }
});
