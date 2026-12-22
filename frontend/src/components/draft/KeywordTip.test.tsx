import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { countWords } from '../../test/wordsAtRest';
import { KeywordTip, glossaryHref, glossarySlug } from './KeywordTip';

const SNEAKY = 'Wins a tied trick.';

describe('glossarySlug', () => {
  // The contract table FE-2's wiki page tests too.
  const table: [string, string][] = [
    ['Divine Shield', 'divine-shield'],
    ['First strike', 'first-strike'],
    ['Sneaky', 'sneaky'],
    ['+1/+1 counter', '1-1-counter'],
    ['Pokémon Tool', 'pok-mon-tool'],
  ];
  for (const [term, slug] of table) {
    it(`"${term}" → ${slug}`, () => {
      expect(glossarySlug(term)).toBe(slug);
    });
  }

  it('links to the game\'s wiki glossary entry', () => {
    expect(glossaryHref('hearthstone', 'Divine Shield')).toBe('/draft/hearthstone/wiki#glossary-divine-shield');
  });
});

describe('KeywordTip', () => {
  it('holds nothing but the term at rest', () => {
    const { container } = render(<KeywordTip game="cats" term="Sneaky" meaning={SNEAKY} />);
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(container.innerHTML).not.toContain(SNEAKY);
    expect(container.textContent).toBe('Sneaky');
    expect(countWords(container).total).toBe(1);
  });

  it('links the term to its glossary entry in a new tab', () => {
    render(<KeywordTip game="cats" term="Sneaky" meaning={SNEAKY} />);
    const link = screen.getByRole('link', { name: 'Sneaky' });
    expect(link).toHaveAttribute('href', '/draft/cats/wiki#glossary-sneaky');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows the term and its sentence on hover, and removes them on leave', () => {
    const { container } = render(<KeywordTip game="cats" term="Sneaky" meaning={SNEAKY} />);
    fireEvent.mouseEnter(container.firstElementChild!);
    const tip = screen.getByRole('tooltip');
    expect(tip).toHaveTextContent(`Sneaky ${SNEAKY}`);
    expect(screen.getByRole('link')).toHaveAttribute('aria-describedby', tip.id);
    expect(countWords(container).total).toBe(1);
    fireEvent.mouseLeave(container.firstElementChild!);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('shows on keyboard focus and hides on blur', () => {
    render(<KeywordTip game="cats" term="Sneaky" meaning={SNEAKY} />);
    act(() => screen.getByRole('link').focus());
    expect(screen.getByRole('tooltip')).toHaveTextContent(SNEAKY);
    act(() => screen.getByRole('link').blur());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('names an icon with a number', () => {
    const { container } = render(
      <KeywordTip game="pokemon" term="Water Energy" meaning="Pays for a Water attack cost.">
        💧2
      </KeywordTip>,
    );
    expect(container.textContent).toBe('💧2');
    expect(countWords(container).total).toBe(0);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/draft/pokemon/wiki#glossary-water-energy');
    fireEvent.mouseEnter(container.firstElementChild!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Water Energy Pays for a Water attack cost.');
  });
});

describe('KeywordTip inside a control', () => {
  // A face that is a control may not hold a link (CATS-8, FIN-8): there the term is plain text.
  const holders: [string, (tip: ReactNode) => ReactElement][] = [
    ['a <button>', (tip) => <button type="button">{tip}</button>],
    ['a div with role="button"', (tip) => <div role="button" tabIndex={0}>{tip}</div>],
    ['a link', (tip) => <a href="/somewhere">{tip}</a>],
  ];

  for (const [name, hold] of holders) {
    it(`in ${name}, adds no link and no tab stop, and names itself on hover`, () => {
      const { container } = render(hold(<span><KeywordTip game="cats" term="Sneaky" meaning={SNEAKY}>🎭7</KeywordTip></span>));
      const tip = container.firstElementChild!.firstElementChild!.firstElementChild!;
      expect(tip.querySelector('a')).toBeNull();
      expect(tip.querySelector('[tabindex]')).toBeNull();
      expect(tip).not.toHaveAttribute('tabindex');
      expect(tip.textContent).toBe('🎭7');

      fireEvent.mouseEnter(tip);
      expect(screen.getAllByRole('tooltip')).toHaveLength(1);
      expect(screen.getByRole('tooltip')).toHaveTextContent(`Sneaky ${SNEAKY}`);
      fireEvent.mouseLeave(tip);
      expect(screen.queryByRole('tooltip')).toBeNull();
    });
  }

  it('drops the link when the face around it becomes a control, and links again when it stops being one', () => {
    // A Cats hand card or a Finance tile turns into a control after its terms mounted (FE-5 round 2).
    const face = (control: boolean) => (
      <div data-face="" {...(control ? { role: 'button', tabIndex: 0 } : {})}>
        <KeywordTip game="cats" term="Sneaky" meaning={SNEAKY}>🎭7</KeywordTip>
      </div>
    );
    const { container, rerender } = render(face(false));
    const tip = () => container.querySelector('[data-face]')!.firstElementChild!;
    expect(tip().querySelector('a')).toHaveAttribute('href', '/draft/cats/wiki#glossary-sneaky');

    rerender(face(true));
    expect(container.querySelector('[role="button"] a[href]')).toBeNull();
    expect(tip().querySelector('[tabindex]')).toBeNull();
    expect(tip().textContent).toBe('🎭7');
    fireEvent.mouseEnter(tip());
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent(`Sneaky ${SNEAKY}`);
    fireEvent.mouseLeave(tip());

    rerender(face(false));
    expect(tip().querySelector('a')).toHaveAttribute('href', '/draft/cats/wiki#glossary-sneaky');
  });

  it('is a link again beside a control, not in it', () => {
    render(
      <div>
        <button type="button">Play</button>
        <KeywordTip game="cats" term="Sneaky" meaning={SNEAKY} />
      </div>,
    );
    expect(screen.getByRole('link', { name: 'Sneaky' })).toHaveAttribute('href', '/draft/cats/wiki#glossary-sneaky');
  });
});
