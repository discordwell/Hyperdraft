// A page of the wiki as it is drawn first, for a test: in Node, with nothing pressed.
import { renderToStaticMarkup } from "react-dom/server";
import { Book } from "../client/handbook/book.tsx";

export const wikiPage = (at: string): string => renderToStaticMarkup(<Book at={at} go={() => undefined} />);
