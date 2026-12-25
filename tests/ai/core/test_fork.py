"""What two games hold in common, for the tests of Magic and Yu-Gi-Oh! that ask whether a copy is a copy."""
from __future__ import annotations

import gc
import sys
import types


def reachable(root) -> dict[int, object]:
    """Everything the root holds, short of modules, classes and module globals."""
    module_globals = {id(d) for m in list(sys.modules.values()) if (d := getattr(m, "__dict__", None)) is not None}
    seen: dict[int, object] = {}
    todo = [root]
    while todo:
        obj = todo.pop()
        if id(obj) in seen or id(obj) in module_globals or isinstance(obj, (type, types.ModuleType)):
            continue
        seen[id(obj)] = obj
        todo.extend(gc.get_referents(obj))
    return seen
