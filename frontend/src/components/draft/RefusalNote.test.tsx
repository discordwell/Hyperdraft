import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { countWords } from '../../test/wordsAtRest';
import { KeywordTip } from './KeywordTip';
import { DisabledReason, REFUSED_WITHOUT_REASON, RefusalNote, useRefusal, type SubmitAnswer } from './RefusalNote';

/** A board with one control: each click sends the next queued answer. */
function Board({ answers }: { answers: Promise<SubmitAnswer>[] }) {
  const refusal = useRefusal();
  return (
    <div>
      <button type="button" onClick={() => refusal.submit(() => answers.shift()!).catch(() => {})}>
        Attack
      </button>
      <RefusalNote reason={refusal.reason} />
      <button type="button" onClick={refusal.dismiss}>
        Elsewhere
      </button>
    </div>
  );
}

function deferred() {
  let resolve!: (a: SubmitAnswer) => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<SubmitAnswer>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const attack = () => act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Attack' })); });

describe('RefusalNote', () => {
  it('renders nothing without a reason', () => {
    const { container } = render(<RefusalNote reason={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows a refused submit\'s reason as an alert, and the next submit clears it', async () => {
    const second = deferred();
    render(<Board answers={[Promise.resolve({ ok: false, reason: 'Needs 2 Energy' }), second.promise]} />);
    await attack();
    expect(screen.getByRole('alert')).toHaveTextContent(/^Needs 2 Energy$/);

    await attack();
    expect(screen.queryByRole('alert')).toBeNull();
    await act(async () => second.resolve({ ok: true }));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('is dismissed by the board', async () => {
    render(<Board answers={[Promise.resolve({ ok: false, reason: 'Not your turn' })]} />);
    await attack();
    fireEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('never lets a refusal without a reason read as a success', async () => {
    render(<Board answers={[Promise.resolve({ ok: false })]} />);
    await attack();
    expect(screen.getByRole('alert')).toHaveTextContent(REFUSED_WITHOUT_REASON);
  });

  it('shows a failed request\'s message', async () => {
    render(<Board answers={[Promise.reject(new Error('Network down'))]} />);
    await attack();
    expect(screen.getByRole('alert')).toHaveTextContent('Network down');
  });

  it('ignores the answer of a submit that a later one replaced', async () => {
    const first = deferred();
    render(<Board answers={[first.promise, Promise.resolve({ ok: true })]} />);
    await attack();
    await attack();
    await act(async () => first.resolve({ ok: false, reason: 'Stale' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('DisabledReason', () => {
  const control = (reason: string | null) => (
    <DisabledReason reason={reason}>
      <button type="button" disabled={!!reason}>
        Play
      </button>
    </DisabledReason>
  );

  it('has no tooltip in the DOM at rest', () => {
    const { container } = render(control('Not enough mana'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(container.innerHTML).not.toContain('Not enough mana');
  });

  it('shows the reason on hover, from the wrapper, and removes it on leave', () => {
    const { container } = render(control('Not enough mana'));
    const wrapper = container.firstElementChild!;
    fireEvent.mouseEnter(wrapper);
    expect(screen.getByRole('tooltip')).toHaveTextContent(/^Not enough mana$/);
    expect(wrapper).toHaveAttribute('aria-describedby', screen.getByRole('tooltip').id);
    expect(countWords(container).outside).toEqual(['Play']);
    fireEvent.mouseLeave(wrapper);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('takes keyboard focus for the disabled control and shows the reason', () => {
    const { container } = render(control('Not enough mana'));
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveAttribute('tabindex', '0');
    act(() => wrapper.focus());
    expect(screen.getByRole('tooltip')).toHaveTextContent('Not enough mana');
    act(() => wrapper.blur());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('does nothing for an enabled control', () => {
    const { container } = render(control(null));
    const wrapper = container.firstElementChild!;
    expect(wrapper).not.toHaveAttribute('tabindex');
    fireEvent.mouseEnter(wrapper);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('DisabledReason shows one tooltip', () => {
  // SCP-5: on a disabled face, the reason and the face's own tooltip showed together.
  const face = (reason: string | null, tip?: string) => (
    <DisabledReason reason={reason} tip={tip}>
      <button type="button" disabled={!!reason}>
        Crumpet <KeywordTip game="cats" term="Sneaky" meaning="Wins a tied trick.">🎭7</KeywordTip>
      </button>
    </DisabledReason>
  );

  it('a disabled button holding a KeywordTip shows only the reason, on a hover of the wrapper and of the term', () => {
    const { container } = render(face('Not your turn'));
    fireEvent.mouseEnter(container.firstElementChild!);
    fireEvent.mouseEnter(screen.getByText('🎭7'));
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent(/^Not your turn$/);
  });

  it('draws the control\'s own text in the same tooltip, under the reason', () => {
    const { container } = render(face('Not your turn', 'Pounce: highest wins.'));
    fireEvent.mouseEnter(container.firstElementChild!);
    const tips = screen.getAllByRole('tooltip');
    expect(tips).toHaveLength(1);
    expect(Array.from(tips[0].children, (part) => part.textContent)).toEqual(['Not your turn', 'Pounce: highest wins.']);
    fireEvent.mouseLeave(container.firstElementChild!);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('leaves the term its own tooltip while the control has no reason, and shows no text of its own', () => {
    const { container } = render(face(null, 'Pounce: highest wins.'));
    fireEvent.mouseEnter(container.firstElementChild!);
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.mouseEnter(screen.getByText('🎭7'));
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Sneaky Wins a tied trick.');
  });
});
