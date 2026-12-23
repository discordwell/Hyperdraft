/** `/draft/<game>/run/<id>`: what a game has between its matches (a draft: the packs, the deck, the three to play). */
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Intro } from './Intro';
import { Dressed, Plain, Waiting, useGameModule } from './LoadGame';
import { introSeen, markIntro } from './memory';

export default function RunPage() {
  const { game: id = '', runId = '' } = useParams();
  const loaded = useGameModule(id);
  const [asked, setIntro] = useState<boolean | null>(null), intro = asked ?? !(introSeen(id) || (loaded.state === 'ready' && loaded.game.greets));
  if (loaded.state === 'loading') return <Waiting />;
  if (loaded.state === 'failed') return <Plain title="The game did not load."><button type="button" className="t-button t-main" onClick={() => location.reload()}>Try again</button></Plain>;
  if (loaded.state === 'none' || !loaded.game.Run) return <Plain title="There is nothing here." />;
  const { Run } = loaded.game;
  return <Dressed game={loaded.game} page="run"><Run key={runId} id={runId} onIntro={() => setIntro(true)} />{intro && <div className="t-overlay"><Intro game={loaded.game} onClose={() => { markIntro(id); setIntro(false); }} /></div>}</Dressed>;
}
