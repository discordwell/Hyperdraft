W='~/wt/h-scp/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('src/table/road.py',
('''        """The card as printed, in the shape of ``board()["cards"]``."""
        raise NotImplementedError
''','''        """The card as printed, in the shape of ``board()["cards"]``."""
        raise NotImplementedError

    def fell(self, deck: str) -> str:
        """Where a deck one meets carries one of the person's own side: what it has done to that one. It stands in "They robbed The Night
        Shift" and in "The Night Shift, robbed by The Red Rite"."""
        return "robbed"
'''),
('''        stops = [{"offers": [{**offer, "best": [take for take, _ in self.best(mine, lying(offer)["cards"])]} if stop is now else offer
                             for offer in stop["offers"]],
''','''
        def told(offer: dict[str, Any], now: bool) -> dict[str, Any]:
            best = {"best": [take for take, _ in self.best(mine, lying(offer)["cards"])]} if now else {}
            lies = {"lies": {**offer["lies"], "fell": self.way.fell(offer["lies"]["deck"])}} if "lies" in offer else {}
            return {**offer, **best, **lies}
        stops = [{"offers": [told(offer, stop is now) for offer in stop["offers"]],
'''))
sub('src/table/games/scp.py',('''    def face(self, card: str) -> dict[str, Any]:
        return printed(C.BOOK[card])
''','''    def face(self, card: str) -> dict[str, Any]:
        return printed(C.BOOK[card])

    def fell(self, deck: str) -> str:
        return "robbed" if DECKS[deck].side == GUARDS else "caught"
'''))
sub('frontend/src/turning.ts',('''/** Whether the page still lies under the picture of the one before.''','''/** `then` is called once the next page stands and can be seen. Gives back what forgets it. */
export function onceTurned(then: () => void): () => void {
  const stop = looks(() => {
    if (turning) return;
    stop();
    then();
  });
  return stop;
}
/** Whether the page still lies under the picture of the one before.'''))
sub('frontend/src/table/games/scp/fore.ts',
("import { turnsBehind } from '../../../turning';","import { onceTurned, turnsBehind } from '../../../turning';"),
("let hung: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined;","let hung: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined, turned = () => {};"),
("  hung.dataset.shut = '';\n","  hung.dataset.shut = '';\n  turned = onceTurned(() => { if (!location.pathname.startsWith('/play/')) openFore(); }); // a table opens it itself; on the road it hung for five seconds before a page that stood (2026-12-28)\n"),
("  hung = null;\n  turnsBehind(null);","  hung = null;\n  turned();\n  turnsBehind(null);"),
)
