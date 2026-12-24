import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Painting } from './face';

it('a card that was read large is no blank sheet when it lies on the table smaller: it is the same picture', () => {
  const { container, rerender } = render(<Painting key="read" art="card/x/wolf.png" width={640} />), src = () => container.querySelector('img')!.getAttribute('src');
  rerender(<Painting key="early" art="card/x/wolf.png" width={320} />);
  expect(src()).toMatch(/w=320$/);
  rerender(<Painting key="read" art="card/x/wolf.png" width={640} />);
  fireEvent.load(container.querySelector('img')!);
  rerender(<Painting key="table" art="card/x/wolf.png" width={320} />);
  expect(src()).toMatch(/w=640$/);
  rerender(<Painting key="tiny" art="card/x/wolf.png" width={160} />);
  expect(src()).toMatch(/w=160$/);
});
