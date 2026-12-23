/** A card is never blank: its painting stands in the pane until the glass is cut, and stays where no glass can be made. */
import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

const ART = '/api/pic/card/beyond/kamigawa/jugan_the_rising_star.png';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function pane() {
  const { Pane } = await import('./Pane');
  return render(<Pane art={ART} shape="pane" />).container.querySelector('.hs-glass')!;
}

it('shows the painting while the glass is being cut', async () => {
  vi.stubGlobal('Worker', class { postMessage() {} });
  vi.stubGlobal('OffscreenCanvas', class {});
  expect((await pane()).querySelector('img')?.getAttribute('src')).toBe(`${ART}?w=160`);
});

it('shows the painting where the browser cannot make glass', async () => {
  expect((await pane()).querySelector('img')?.getAttribute('src')).toBe(`${ART}?w=160`);
});
