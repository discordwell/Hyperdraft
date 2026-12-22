from pathlib import Path
exec(Path("/tmp/edit.py").read_text().split("sub(\"src/table/match.py\"")[0])
sub("src/table/store.py", [
('''        return {what: at[what] for what in ("match", "draft") if isinstance(at[what] if what in at else None, str)}
    except (OSError, ValueError, TypeError) as why:
''', '''        return {what: at[what] for what in ("match", "draft") if isinstance(at.get(what), str)}
    except (OSError, ValueError, AttributeError) as why:
'''),
])
Path("src/server/openings.py").write_text('''"""How many matches and drafts one address may open in an hour. Every match leaves files on the disk, so somebody who opens
them by a program must come to an end; a person, a house full of them and our own robots never do.

The address is the one ``ask.py`` goes by, and only a hash of it is held, in memory, until the hour is over. A request that
came by no proxy is from the machine itself and is not counted."""
from __future__ import annotations

import hashlib
import secrets
import time
from collections import Counter
from typing import Optional

from fastapi import HTTPException, Request

from src.server.ask import source_of

AN_HOUR = 600
FORWARDED = "x-forwarded-for"

_secret = secrets.token_bytes(16)
_opened: Counter[bytes] = Counter()
_hour = 0


def count(forwarded_for: Optional[str]) -> None:
    """One more is opened from there. Refused when it is one too many."""
    global _hour
    if not forwarded_for:
        return
    if (hour := int(time.time() // 3600)) != _hour:
        _opened.clear()
        _hour = hour
    who = hashlib.blake2b(source_of(forwarded_for).encode(), key=_secret, digest_size=16).digest()
    if _opened[who] >= AN_HOUR:
        raise HTTPException(status_code=429, detail="That is a lot of matches for one hour. Try again a little later.")
    _opened[who] += 1


async def counted(request: Request) -> None:
    """What a route that opens a match or a draft runs first."""
    count(request.headers.get(FORWARDED))
''')
sub("src/server/routes/table.py", [
("from src.server.quiet import quiet_s, touched\n", "from src.server.openings import counted\nfrom src.server.quiet import quiet_s, touched\n"),
('''@router.post("")
async def open_match''', '''@router.post("", dependencies=[Depends(counted)])
async def open_match'''),
('''@router.post("/{match_id}/again")''', '''@router.post("/{match_id}/again", dependencies=[Depends(counted)])'''),
('''    was = await asyncio.to_thread(store.setup_of, match_id)
    if was is None:
''', '''    try:
        was = await asyncio.to_thread(store.setup_of, match_id)
    except Stale:
        was = None
    if was is None:
'''),
('''    seated = Seated(match, Guest(**guest) if guest else None)
''', '''    seated = Seated(match, Guest.of(guest) if guest else None)
'''),
('''    seated.drive()
    _forget_idle()
    return seated
''', '''    seated.drive()
    _forget_idle()
    store.sweep_now_and_then()
    return seated
'''),
('''    await asyncio.to_thread(store.sweep_now_and_then)
''', '''    store.sweep_now_and_then()
'''),
])
sub("src/table/guest.py", [('''    def kept(self) -> dict[str, Any]:
        return {"code": self.code, "name": self.name, "notes": self.notes, "read": self.read}
''', '''    def kept(self) -> dict[str, Any]:
        return {"code": self.code, "name": self.name, "notes": self.notes, "read": self.read}

    @classmethod
    def of(cls, kept: dict[str, Any]) -> "Guest":
        """As it was ``kept``, by whichever build."""
        known = {f.name for f in fields(cls)}
        return cls(**{name: value for name, value in kept.items() if name in known})
''')])
