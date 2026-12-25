from typing import Optional
class S:
    def __init__(self) -> None:
        self.capital = 12
def a(days: int) -> tuple[list[Optional[tuple[int, int, bool]]], list[Optional[tuple[int, int, bool]]]]:
    found = ([None] * days, [None] * days)
    s = S()
    for day in range(days):
        s.capital -= 6
        found[0][day] = (day, 6, s.capital <= 0)
    print(found)
    for seat in (0, 1):
        for i in range(days):
            if found[seat][i] is None:
                found[seat][i] = (i, 99, True)
    return found
def b(days: int) -> tuple[list[Optional[tuple[int, int, bool]]], list[Optional[tuple[int, int, bool]]]]:
    found: tuple[list[Optional[tuple[int, int, bool]]], list[Optional[tuple[int, int, bool]]]] = ([None] * days, [None] * days)
    s = S()
    for day in range(days):
        s.capital -= 6
        found[0][day] = (day, 6, s.capital <= 0)
    for seat in (0, 1):
        for i in range(days):
            if found[seat][i] is None:
                found[seat][i] = (i, 99, True)
    return found
