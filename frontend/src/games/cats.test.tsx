/**
 * The Cats board on hand-built payloads: the banner, the held trick's words, the claim's piles, the
 * faces (the Value whole and readable, the forced-Snack preview), the refusal, the inspector, the
 * end screen. `src/test/corpus/cats.test.tsx` renders the real walks' states.
 */
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { CatsBoardInner, FACE_BG, VALUE_COLOR } from './cats';
import type {
  CatsCard,
  CatsCategory,
  CatsLastTrick,
  CatsModeState,
  CatsScores,
  CatsSeatState,
  CatsState,
  CatsView,
} from '../hooks/useCatsGame';
import { checkAtRest } from '../test/wordsAtRest';

// ---------------------------------------------------------------------------
// Payload builders
// ---------------------------------------------------------------------------

function card(id: string, name: string, value: number, extra: Partial<CatsCard> = {}): CatsCard {
  return {
    id,
    name,
    value,
    card_type: 'Cat',
    category: 'Sleek',
    text: `Rules of ${name}.`,
    flavor: `${name} naps where the sun is.`,
    sneaky: null,
    effects: [],
    ...extra,
  };
}

const BRIGADIER = card('s1c03', 'The Brigadier', 9);
const CRUMPET = card('s0c07', 'Crumpet', 4);
const TABITHA = card('s0c08', 'Tabitha', 2);
const BARTHOLOMEW = card('s0c01', 'The Magnificent Bartholomew', 10, {
  effects: [{ type: 'Triggered', when: 'enter', do: 'draw', n: 2, pile: 'nap', rounds: [], if_behind: false, if_full: null }],
});
const CHICKEN = card('s0c12', 'The Whole Roast Chicken', 3, { card_type: 'Snack', category: null });
const KNOCKING = card('s0c20', 'Knocking Things Off Tables', 0, {
  card_type: 'Mood',
  category: null,
  effects: [{ type: 'CounterRule', test: 'lowest', then: null }],
});
const WHISPERTOES = card('s1c11', 'Whispertoes', 2, { category: 'Sneaky', sneaky: 9 });
const PENUMBRA = card('s0c14', 'The Penumbra Twin', 6, { category: 'Sneaky', sneaky: 7 });
const KAREN = card('commander-0', 'Karen the Dignified Calico', 0, {
  card_type: 'Commander',
  category: null,
  effects: [{ type: 'TrinketCap', cap: 3 }],
});
const REGINALD = card('commander-1', 'Sir Reginald Loafington', 0, {
  card_type: 'Commander',
  category: null,
  effects: [{ type: 'PileCap', pile: 'nap', cap: 8 }],
});

const noPiles = () => ({ territory: [], nap: [], snack: [], attention: [] });

function seat(hand: CatsCard[], extra: Partial<CatsSeatState> = {}): CatsSeatState {
  return { hand, hand_size: hand.length, piles: noPiles(), commander: null, ...extra };
}

function scores(extra: Partial<CatsScores> = {}, nap = 6): CatsScores {
  return {
    territory: { points: 0, cap: 8 },
    nap: { points: 0, cap: nap },
    snack: { points: 0, cap: 5 },
    bonus: 0,
    attention: 0,
    total: 0,
    ...extra,
  };
}

function view(cats: Partial<CatsState> = {}, mode: CatsModeState = {}): CatsView {
  const state: CatsState = {
    round_number: 2,
    phase: 'pounce',
    lead_player: 'opponent',
    current_trick: { pounce_card: null, counter_card: null, winner: null, installed_rule: null },
    player: seat([CRUMPET, TABITHA, CHICKEN], { commander: KAREN }),
    opponent: seat([card('hidden-0', 'Hidden Cat', 0), card('hidden-1', 'Hidden Cat', 0)], { commander: REGINALD }),
    game_over: false,
    ...cats,
  };
  return {
    cats: state,
    mode: {
      last_trick: null,
      scores: { me: scores(), opponent: scores({}, 8) },
      trinkets: { me: { piles: noPiles(), cap: 3 }, opponent: { piles: noPiles(), cap: 2 } },
      marks: { me: 0, opponent: 0 },
      claim: null,
      ...mode,
    },
    log: [],
    playerId: 'p0',
    names: { me: 'Person', opponent: 'AI Opponent' },
    matchConfig: null,
  };
}

function trick(extra: Partial<CatsLastTrick>): CatsLastTrick {
  return {
    round: 1,
    pounce: { seat: 'opponent', card: BRIGADIER },
    counter: { seat: 'me', card: CRUMPET },
    rule: 'Sleek',
    set_by: 'Sleek',
    values: [9, 4],
    tie: null,
    winner: 'opponent',
    forfeit: false,
    pile: 'snack',
    points: 8,
    forced: null,
    ...extra,
  };
}

const live = (v: CatsView, submit = vi.fn(async () => ({ ok: true }))) =>
  render(<CatsBoardInner view={v} submit={submit} onBack={vi.fn()} />);

const heldWords = (root: HTMLElement) =>
  ['rule', 'tie', 'outcome', 'claim']
    .map((k) => root.querySelector(`[data-trick-${k}]`)?.textContent ?? null)
    .filter((t): t is string => t !== null);

// ---------------------------------------------------------------------------

describe('the banner says whose move it is and what to do', () => {
  it.each([
    ['a Pounce', { phase: 'pounce', lead_player: 'opponent' }, 'Your turn · play a card'],
    ['a Counter', { phase: 'counter_pounce', lead_player: 'me', current_trick: { pounce_card: BRIGADIER, counter_card: null, winner: null, installed_rule: 'Sleek' } }, 'Your turn · answer their card'],
    ['a claim', { phase: 'claim', lead_player: 'me', current_trick: { pounce_card: BRIGADIER, counter_card: CRUMPET, winner: 'me', installed_rule: 'Sleek' } }, 'You won the trick · pick a pile'],
    ["the bot's move", { phase: 'pounce', lead_player: 'me' }, "AI Opponent's turn"],
  ] as const)('at %s', (_, cats, words) => {
    live(view(cats as Partial<CatsState>));
    expect(screen.getByRole('status')).toHaveTextContent(words);
  });

  it('says nothing once the game is over', () => {
    live(view({ game_over: true, final_scores: { me: { territory: 1, nap: 2, snack: 3, attention: 0, total: 6 }, opponent: { territory: 0, nap: 0, snack: 3, attention: 0, total: 3 } } }));
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('the last trick stays on screen, as "Them" and "You"', () => {
  it('a Sleek trick the bot won: its card, the rule, the values, the winner, the pile and the points', () => {
    const { container } = live(view({}, { last_trick: trick({}) }));
    expect(heldWords(container)).toEqual(['Sleek: highest wins', 'They won', 'Snack +8']);
    const them = container.querySelector('[data-held="opponent"]')!;
    const you = container.querySelector('[data-held="me"]')!;
    expect(within(them as HTMLElement).getByText('The Brigadier')).toBeInTheDocument();
    expect(within(you as HTMLElement).getByText('Crumpet')).toBeInTheDocument();
    expect(them.querySelector('[data-compared]')).toHaveTextContent('9');
    expect(you.querySelector('[data-compared]')).toHaveTextContent('4');
    // The winner's card glows, and only it (both glowed when the person won, neither when it lost).
    expect([...container.querySelectorAll('[data-glow]')].map((e) => e.getAttribute('data-card'))).toEqual(['s1c03']);
  });

  it('a Countered Mood names the Mood as what set the rule', () => {
    const last = trick({ counter: { seat: 'me', card: KNOCKING }, rule: 'lowest', set_by: 'Knocking Things Off Tables', values: [9, 0], winner: 'me', pile: 'nap', points: 4 });
    const { container } = live(view({}, { last_trick: last }));
    expect(heldWords(container)).toEqual(['Knocking Things Off Tables: lowest wins', 'You won', 'Nap +4']);
    expect([...container.querySelectorAll('[data-glow]')].map((e) => e.getAttribute('data-card'))).toEqual(['s0c20']);
  });

  it('a Sneaky trick shows the hidden values it compared', () => {
    const last = trick({ pounce: { seat: 'opponent', card: WHISPERTOES }, counter: { seat: 'me', card: PENUMBRA }, rule: 'Sneaky', set_by: 'Sneaky', values: [9, 7] });
    const { container } = live(view({}, { last_trick: last }));
    expect(heldWords(container)).toEqual(['Sneaky: hidden values', 'They won', 'Snack +8']);
    expect(container.querySelector('[data-compared="opponent"]')).toHaveTextContent('9');
    expect(container.querySelector('[data-compared="me"]')).toHaveTextContent('7');
    // Each compared number names what it is.
    fireEvent.mouseEnter(container.querySelector('[data-compared="me"]')!.closest('a')!.parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Sneaky value');
  });

  it('a forced claim says why, with its pile and points', () => {
    const last = trick({ counter: { seat: 'me', card: CHICKEN }, values: [2, 3], winner: 'me', pile: 'snack', points: -6, forced: "the winner's own Snack forces the claim into Snack" });
    const { container } = live(view({}, { last_trick: last }));
    expect(heldWords(container)).toEqual(['Sleek: highest wins', 'You won', 'Your Snack forced the claim: Snack −6']);
  });

  it('a tie names what settled it', () => {
    const { container } = live(view({}, { last_trick: trick({ values: [4, 4], tie: 'the Counter', winner: 'me', points: 6 }) }));
    expect(heldWords(container)).toEqual(['Sleek: highest wins', 'Tie: the Counter', 'You won', 'Snack +6']);
  });
});

describe('the claim', () => {
  const atClaim = () =>
    view(
      { phase: 'claim', lead_player: 'me', current_trick: { pounce_card: BRIGADIER, counter_card: CRUMPET, winner: 'me', installed_rule: 'Sleek' } },
      {
        last_trick: trick({ winner: 'me', pile: null, points: null }),
        claim: {
          piles: {
            territory: { points: 2, reason: null },
            nap: { points: 4, reason: null },
            snack: { points: null, reason: 'Your Snack has no room for 2 more cards.' },
            attention: { points: null, reason: 'Attention takes a claim only when no other pile has room.' },
          },
          forced: null,
        },
      },
    );

  it('marks each offered pile "+N", and a disabled pile shows its reason on hover', () => {
    const { container } = live(atClaim());
    const offered = [...container.querySelectorAll('[data-primary-action][data-claim]')];
    expect(offered.map((b) => [b.getAttribute('data-claim'), b.textContent])).toEqual([
      ['territory', '+2'],
      ['nap', '+4'],
    ]);
    fireEvent.mouseEnter(offered[1].parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Claim points');
    fireEvent.mouseLeave(offered[1].parentElement!);
    const snack = container.querySelector('[data-pile="snack"][data-seat="me"]')!;
    const disabled = within(snack as HTMLElement).getByRole('button');
    expect(disabled).toBeDisabled();
    fireEvent.mouseEnter(disabled.parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Your Snack has no room for 2 more cards.');
  });

  it('sends the pile clicked, and shows a refusal at the piles', async () => {
    const submit = vi.fn(async () => ({ ok: false, reason: 'Claim refused for the test.' }));
    const { container } = live(atClaim(), submit);
    await act(async () => {
      fireEvent.click(container.querySelector('[data-claim="nap"]')!);
    });
    expect(submit).toHaveBeenCalledWith({ type: 'CATS_CHOOSE_PILE', pile: 'nap' });
    expect(screen.getByRole('alert')).toHaveTextContent('Claim refused for the test.');
  });

  it("each pile's count is over its true cap: Sir Reginald's Nap holds 8", () => {
    const { container } = live(view());
    expect(container.querySelector('[data-pile="nap"][data-seat="opponent"] [data-count]')).toHaveTextContent('0/8');
    expect(container.querySelector('[data-pile="nap"][data-seat="me"] [data-count]')).toHaveTextContent('0/6');
  });

  it('an own Snack in hand shows where a win with it is forced, and for how much', () => {
    const { container } = live(view({}, { claim: { piles: null, forced: { s0c12: { pile: 'snack', points: -6 } } } }));
    const badge = container.querySelector('[data-card="s0c12"] [data-forced]')!;
    expect(badge.getAttribute('data-forced')).toBe('snack');
    expect(badge).toHaveTextContent('−6');
  });
});

describe('a card face', () => {
  it('draws a Value of 10 whole, in an element that does not shrink or wrap', () => {
    const { container } = live(view({ player: seat([BARTHOLOMEW]) }));
    const head = container.querySelector('[data-card="s0c01"] [data-face-head]')!;
    const value = head.querySelector('[data-value]')!;
    expect(value.textContent).toBe('10');
    expect(value.className).toContain('shrink-0');
    expect(value.className).toContain('whitespace-nowrap');
    // In the name's row the Value's item never shrinks; the name gives way.
    const item = [...head.children].find((child) => child.contains(value))!;
    expect(item.className).toContain('shrink-0');
    expect(head.querySelector('[data-name]')!.className).toContain('min-w-0');
  });

  it('draws every Value at a contrast of 4.5:1 or more against the face', () => {
    const categories: (CatsCategory | null)[] = ['Sleek', 'Fluffy', 'Scrappy', 'Sneaky', null];
    const hand = categories.map((c, i) => card(`s0c4${i}`, `Card ${i}`, 7, { category: c, card_type: c ? 'Cat' : 'Snack' }));
    const { container } = live(view({ player: seat(hand) }));
    for (const c of hand) {
      const face = container.querySelector<HTMLElement>(`[data-card="${c.id}"]`)!;
      const value = face.querySelector<HTMLElement>('[data-value]')!;
      expect(contrast(value.style.color, face.style.background), c.category ?? 'none').toBeGreaterThanOrEqual(4.5);
    }
    for (const color of Object.values(VALUE_COLOR)) expect(contrast(color, FACE_BG)).toBeGreaterThanOrEqual(4.5);
  });

  it('holds no rules text and no flavor at rest; hover shows the rules, a right-click the flavor', () => {
    const v = view();
    const { container } = live(v);
    const flavors = [CRUMPET, TABITHA, CHICKEN, KAREN, REGINALD].map((c) => c.flavor!);
    expect(checkAtRest(container, { flavors })).toEqual([]);
    expect(container.textContent).not.toContain('Rules of Crumpet.');
    const face = container.querySelector('[data-card="s0c07"]')!;
    fireEvent.mouseEnter(face);
    expect(within(face as HTMLElement).getByRole('tooltip')).toHaveTextContent('Rules of Crumpet.');
    fireEvent.mouseLeave(face);
    fireEvent.contextMenu(face);
    const inspector = document.querySelector('[data-inspector]')!;
    expect(inspector).toHaveTextContent('Crumpet naps where the sun is.');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.body.textContent).not.toContain('Crumpet naps where the sun is.');
  });

  it('plays a hand card on a click at the person\'s Pounce, and not at the bot\'s move', async () => {
    const submit = vi.fn(async () => ({ ok: true }));
    const { container, unmount } = live(view(), submit);
    await act(async () => {
      fireEvent.click(container.querySelector('[data-card="s0c07"]')!);
    });
    expect(submit).toHaveBeenCalledWith({ type: 'CATS_PLAY_CARD', cardId: 's0c07' });
    unmount();
    const idle = live(view({ lead_player: 'me' }), submit);
    expect(idle.container.querySelector('[data-card="s0c07"]')!.getAttribute('role')).toBeNull();
  });

  // The kind's picture fills the middle of a hand card, and a click on it did nothing.
  it('plays a hand card on a click at its picture or its Value', async () => {
    for (const part of ['svg', '[data-value]']) {
      const submit = vi.fn(async () => ({ ok: true }));
      const { container, unmount } = live(view(), submit);
      await act(async () => {
        fireEvent.click(container.querySelector(`[data-card="s0c07"] ${part}`)!);
      });
      expect(submit, part).toHaveBeenCalledWith({ type: 'CATS_PLAY_CARD', cardId: 's0c07' });
      unmount();
    }
  });
});

describe('the end', () => {
  const over = (me: number, them: number, attention: [number, number] = [0, 0]) =>
    view({
      game_over: true,
      final_scores: {
        me: { territory: me, nap: 0, snack: 0, attention: attention[0], total: me, bonus: 0 },
        opponent: { territory: them, nap: 0, snack: 0, attention: attention[1], total: them, bonus: 0 },
      },
    });

  it('names the winner and the cause, offers Rematch and Back to Draft, and leaves nothing behind it live', () => {
    const onBack = vi.fn();
    const onRematch = vi.fn(async () => undefined);
    const { container } = render(<CatsBoardInner view={over(24, 15)} submit={vi.fn()} onBack={onBack} onRematch={onRematch} />);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading')).toHaveTextContent('You win');
    expect(dialog).toHaveTextContent('You won, 24 to 15');
    expect(within(dialog).getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    const board = container.querySelector('[data-cats-board]')!;
    expect(board.getAttribute('aria-hidden')).toBe('true');
    expect(board.hasAttribute('inert')).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('equal totals go to more Attention, then a draw', () => {
    const first = render(<CatsBoardInner view={over(19, 19, [1, 3])} submit={vi.fn()} onBack={vi.fn()} />);
    expect(screen.getByRole('dialog')).toHaveTextContent('You lose');
    expect(screen.getByRole('dialog')).toHaveTextContent('AI Opponent won on Attention, 19 to 19');
    first.unmount();
    render(<CatsBoardInner view={over(20, 20)} submit={vi.fn()} onBack={vi.fn()} />);
    expect(screen.getByRole('dialog')).toHaveTextContent('Draw, 20 to 20');
  });
});

// ---------------------------------------------------------------------------
// WCAG contrast
// ---------------------------------------------------------------------------

function rgb(color: string): [number, number, number] {
  const hex = color.match(/#([0-9a-f]{6})/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as [number, number, number];
  const parts = color.match(/rgba?\(([^)]+)\)/);
  if (!parts) throw new Error(`no color in ${JSON.stringify(color)}`);
  return parts[1].split(',').slice(0, 3).map((p) => Number(p.trim())) as [number, number, number];
}

function luminance(color: string): number {
  const [r, g, b] = rgb(color).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
