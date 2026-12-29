/** On a phone held sideways one leans in to the place that is fought for, and back when everybody is at home (low.ts): the room as it was lies over the room as it is and thins out, and comes nearer or goes away with it. */
import { Component, createRef } from 'react';
import { still } from '../../kit/motion';
import { pictureOf } from './door/cover';
import type { Layout } from './layout';
import { PLACES, type PlaceName } from './types';

const LEANS_MS = 260;
interface Props { at: Layout }
/** The place one has leaned in to. */
const viewOf = ({ you: { away } }: Layout): PlaceName | null => (away ? PLACES.find((p) => !away.includes(p)) ?? null : null);

export class Leans extends Component<Props> {
  own = createRef<HTMLElement>();

  getSnapshotBeforeUpdate(was: Props): HTMLElement | null {
    const room = this.own.current?.closest<HTMLElement>('.cats');
    if (viewOf(was.at) === viewOf(this.props.at) || !room || still() || document.hidden) return null;
    room.querySelector(':scope > .cats-was')?.remove();
    return pictureOf(room);
  }

  componentDidUpdate(was: Props, _: unknown, picture: HTMLElement | null) {
    const room = this.own.current?.closest<HTMLElement>('.cats'), { at } = this.props, view = viewOf(at);
    if (!picture || !room) return;
    const near = view !== null, of = (near ? was.at : at).you, place = (view ?? viewOf(was.at))!, x = place === 'couch' ? of.couch.x + of.couch.w / 2 : place === 'bowl' ? of.bowl.x : (of.beam[0][0] + of.beam[2][0]) / 2;
    picture.className = 'cats-was';
    picture.removeAttribute('data-asking');
    picture.setAttribute('aria-hidden', 'true');
    picture.querySelectorAll('[data-thing], [data-place], [data-look], [data-zone]').forEach((el) => ['data-thing', 'data-place', 'data-look', 'data-zone'].forEach((name) => el.removeAttribute(name))); // nobody may take it for the room
    picture.style.transformOrigin = `${near ? x : at.W / 2}px ${at.H * 0.62}px`;
    room.append(picture);
    const run = picture.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `scale(${near ? 1.22 : 0.86})` }], { duration: LEANS_MS, easing: 'cubic-bezier(.3, 0, .4, 1)', fill: 'forwards' });
    run.onfinish = run.oncancel = () => picture.remove();
  }

  render() {
    return <i ref={this.own} hidden />;
  }
}
