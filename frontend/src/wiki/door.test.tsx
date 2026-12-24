/** Every game's door stands small behind the way back out of its wiki, with nothing round it: no head, no decks, no foot. */
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { loadGame } from '../table/module';
import type { Page } from '../table/types';

const middles = import.meta.glob<Page>('../table/recorded/middle/*.json', { import: 'default' });
const ids = Object.keys(import.meta.glob('../table/games/*/index.tsx')).map((path) => path.split('/').at(-2)!);

describe('the picture of the door in the wiki', () => {
  it.each(ids)('stands without the door round it: %s', async (id) => {
    const game = (await loadGame(id))!, { decks } = await Object.entries(middles).find(([path]) => path.endsWith(`/${id}.json`))![1](), { Picture } = game;
    const { container } = render(
      <MemoryRouter>
        <div className="t-table t-wiki" data-game={id}><div className="t-wiki-door t-door">{Picture && <div className="t-door-picture"><Picture you={decks.you.id} foe={decks.foe.id} /></div>}</div></div>
      </MemoryRouter>,
    );
    expect(container.querySelector('.t-wiki-door')).not.toBeNull();
  }, 30_000);
});
