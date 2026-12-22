/** What the pages from before the table (`/game/…`, the builders' rooms, the wiki) share: the rules sheet on `?`, the
 * held-up card, the drop choice. Loaded with the first of those pages, so that the shelf and the table do not carry it. */
import CardInspector from './components/cards/CardInspector';
import DropChoicePopup from './components/cards/DropChoicePopup';
import { RulesSheet } from './components/lab/RulesSheet';

export default function OldRooms() {
  return (
    <>
      <RulesSheet />
      <CardInspector />
      <DropChoicePopup />
    </>
  );
}
