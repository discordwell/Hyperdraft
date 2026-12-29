"""duel_lists.py, and which of the great ones stood on the field of each side at one of its own decisions."""
import duel_lists as D
GREAT = {"Thousand-Eyes Restrict", "Dark Balter the Terrible", "Black Luster Soldier - Envoy of the Beginning", "Chaos Sorcerer"}
class Seen(D.Eye):
    def __init__(self, seat):
        super().__init__(seat); self.came = set()
    def main(self, d, moves):
        super().main(d, moves)
        self.came |= {m.card.name for m in d.mons(self.seat)} & GREAT
    def told(self, d):
        return super().told(d) | {"came": sorted(self.came)}
D.Eye = Seen
if __name__ == "__main__":
    D.main()
