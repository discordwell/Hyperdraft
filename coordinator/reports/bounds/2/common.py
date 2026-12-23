"""What the measuring scripts share: a game's registry in the measured tree, and one decision measured."""
import importlib, os, resource, sys, time

TREE = os.environ.get("BOUNDS_TREE", "/tmp/bounds-2/tree")
sys.path.insert(0, TREE)
CORE = {"hearthstone": "hearthstone_core", "kindling": "kindling_core", "minecraft": "minecraft_core", "cats": "cat_house"}
GAMES = tuple(CORE)


def limit(gb: float = 3.0) -> None:
    n = int(gb * (1 << 30))
    resource.setrlimit(resource.RLIMIT_AS, (n, n))


def game(name):
    reg = importlib.import_module(f"src.ai.{name}.registry")
    core = importlib.import_module(f"src.engine.{CORE[name]}")
    port = importlib.import_module(f"src.ai.{'cat_house' if name == 'cats' else name}.port").PORT
    return reg, core, port


def _kb(what):
    with open("/proc/self/status") as f:
        for line in f:
            if line.startswith(what):
                return int(line.split()[1])
    return 0


def measured(core, do):
    """What ``do`` gives, its processor seconds, the megabytes the process' memory rose above where it began, and the copies."""
    from src.ai.core.uncollected import uncollected
    try:
        with open("/proc/self/clear_refs", "w") as f:
            f.write("5")  # the high mark begins anew
    except OSError:
        pass
    was, copies, began, wall = _kb("VmRSS"), core.COPIES[0], time.process_time(), time.monotonic()
    with uncollected():
        got = do()
    return got, {"cpu": round(time.process_time() - began, 3), "wall": round(time.monotonic() - wall, 3),
                 "mb": round((_kb("VmHWM") - was) / 1024, 1), "high": round(_kb("VmHWM") / 1024, 1), "copies": core.COPIES[0] - copies}
