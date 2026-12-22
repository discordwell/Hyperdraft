import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { countWords } from '../../test/wordsAtRest';
import { checkIntro } from './checkIntro';
import { IntroScreens, introParts, useFirstMatchIntro, type IntroContent } from './IntroScreens';

const TERMS = {
  Value: 'The big number on a cat; the higher Value wins the trick.',
  Trick: 'One round: each seat plays a cat and the higher Value wins.',
  Pile: 'Where the cats you win go; each pile scores at the end of the day.',
  Sneaky: 'A Sneaky cat wins a tied trick.',
};

const CONTENT: IntroContent = {
  game: 'cats',
  terms: TERMS,
  screens: [
    {
      heading: 'Win the day',
      text: 'Each round you and the bot play one cat. The higher [[Value]] wins the [[Trick|trick]], and the winner claims a [[Pile|pile]].',
      cards: ['Biscuit', 'Duchess Velvet'],
    },
    { heading: 'Ties', text: 'A [[Sneaky]] cat wins a tied [[trick]].' },
  ],
};

const words = (n: number) => Array.from({ length: n }, () => 'meow').join(' ');
const withScreen2 = (heading: string, text: string): IntroContent => ({ ...CONTENT, screens: [CONTENT.screens[0], { heading, text }] });

/** happy-dom 15 under Node 25 has a localStorage with no methods, so each test installs one (as discoveryStore.test.ts does). */
function installStorage(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true, writable: true });
}

function mapStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, String(value)),
  };
}

beforeEach(() => {
  installStorage(mapStorage());
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('introParts', () => {
  it('splits plain runs from marked terms, with an optional shown form', () => {
    expect(introParts('A [[Sneaky]] cat wins a tied [[Trick|trick]].')).toEqual([
      { text: 'A ' },
      { term: 'Sneaky', shown: 'Sneaky' },
      { text: ' cat wins a tied ' },
      { term: 'Trick', shown: 'trick' },
      { text: '.' },
    ]);
  });
});

describe('IntroScreens', () => {
  it('shows screen 1, then screen 2 on Next, and screen 1 again on Back', () => {
    render(<IntroScreens content={CONTENT} onClose={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Win the day' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading')).toHaveTextContent('Ties');
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading')).toHaveTextContent('Win the day');
  });

  it('closes on Close and on Escape', () => {
    const onClose = vi.fn();
    render(<IntroScreens content={CONTENT} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('renders every marked term as a glossary link with its sentence on hover', () => {
    render(<IntroScreens content={CONTENT} onClose={() => {}} />);
    const links = screen.getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Value', '/draft/cats/wiki#glossary-value'],
      ['trick', '/draft/cats/wiki#glossary-trick'],
      ['pile', '/draft/cats/wiki#glossary-pile'],
    ]);
    fireEvent.mouseEnter(links[1].parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent(`Trick ${TERMS.Trick}`);
  });

  it('draws the cards with the game\'s own face, and counts the words on the screen', () => {
    const { container } = render(
      <IntroScreens
        content={CONTENT}
        onClose={() => {}}
        renderFace={(name) => <div data-card={name}>{name} 7</div>}
      />,
    );
    expect(container.ownerDocument.querySelectorAll('[data-card]')).toHaveLength(2);
    // heading 3 + text 21 + Next and Close 2; faces Biscuit 1 and Duchess Velvet 2.
    const count = countWords(document.body);
    expect(count.outside).toHaveLength(26);
    expect(count.faces.map((f) => f.words.length)).toEqual([1, 2]);
    expect(count.total).toBe(29);
  });
});

describe('checkIntro', () => {
  it('passes the fixture content', () => {
    expect(checkIntro(CONTENT)).toEqual([]);
  });

  it('passes a screen of 60 words and fails one of 61', () => {
    // Screen 2: heading 1 + text + Back and Close 2.
    expect(checkIntro(withScreen2('Ties', words(57)))).toEqual([]);
    expect(checkIntro(withScreen2('Ties', words(58)))).toEqual(['Screen 2 has 61 words (budget 60).']);
  });

  it('fails a glossary term the content lists that a screen does not mark', () => {
    expect(checkIntro(withScreen2('Ties', 'A Sneaky cat wins a tied [[trick]].'))).toEqual([
      'Screen 2 says "Sneaky" without marking it.',
    ]);
    expect(checkIntro(withScreen2('Ties', 'Two [[Sneaky]] cats tie; ties go to the trick taker? No: Piles.'))).toEqual([
      'Screen 2 says "Trick" without marking it.',
      'Screen 2 says "Pile" without marking it.',
    ]);
  });

  it('fails a marked term that has no glossary entry to link', () => {
    expect(checkIntro(withScreen2('Ties', 'A [[Pounce]] cat wins a tied [[trick]].'))).toEqual([
      'Screen 2 marks "Pounce", which is not linked to a glossary entry.',
    ]);
  });

  it('fails anything but two screens', () => {
    const three = { ...CONTENT, screens: [...CONTENT.screens, CONTENT.screens[0]] } as unknown as IntroContent;
    expect(checkIntro(three)).toEqual(['The introduction has 3 screens; it must have exactly 2.']);
  });

  it('allows exactly two screens in the type', () => {
    // @ts-expect-error A third screen does not type-check (npx tsc --noEmit checks this line).
    const third: IntroContent['screens'] = [CONTENT.screens[0], CONTENT.screens[1], CONTENT.screens[0]];
    expect(third).toHaveLength(3);
  });
});

describe('useFirstMatchIntro', () => {
  it('opens before this browser\'s first match of the game, records it, and stays shut after', () => {
    const first = renderHook(() => useFirstMatchIntro('scp'));
    expect(first.result.current.open).toBe(true);
    expect(window.localStorage.getItem('hd.intro.scp')).toBe('1');
    act(() => first.result.current.close());
    expect(first.result.current.open).toBe(false);
    first.unmount();

    const second = renderHook(() => useFirstMatchIntro('scp'));
    expect(second.result.current.open).toBe(false);
    act(() => second.result.current.show());
    expect(second.result.current.open).toBe(true);
  });

  it('reads a flag an earlier page session stored', () => {
    window.localStorage.setItem('hd.intro.depths', '1');
    expect(renderHook(() => useFirstMatchIntro('depths')).result.current.open).toBe(false);
  });

  it('shows once per page session when storage throws on getItem and on setItem', () => {
    const blocked = () => {
      throw new Error('storage blocked');
    };
    const getItem = vi.fn(blocked);
    const setItem = vi.fn(blocked);
    installStorage({ getItem, setItem });
    const first = renderHook(() => useFirstMatchIntro('clankers'));
    expect(first.result.current.open).toBe(true);
    first.unmount();
    expect(getItem).toHaveBeenCalled();
    expect(setItem).toHaveBeenCalled();
    expect(renderHook(() => useFirstMatchIntro('clankers')).result.current.open).toBe(false);
  });
});
