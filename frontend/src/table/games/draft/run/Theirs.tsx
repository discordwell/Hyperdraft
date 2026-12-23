/** Where the person's button would be, while their own AI drafts and plays: what it is at. */
import type { ReactNode } from 'react';
import { Disc } from '../car';

export const Theirs = ({ children }: { children: ReactNode }) => <p className="dr-go dr-theirs"><Disc /><span>{children}</span></p>;
