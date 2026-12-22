from pathlib import Path
exec(Path("/tmp/edit.py").read_text().split("sub(\"src/table/match.py\"")[0])
sub("src/table/guest.py", [("from dataclasses import dataclass, field\n", "from dataclasses import dataclass, field, fields\n")])
sub("src/server/routes/draft.py", [
("from src.server.quiet import touched\n", "from src.server.openings import counted\nfrom src.server.quiet import touched\n"),
('''@router.post("")
async def begin''', '''@router.post("", dependencies=[Depends(counted)])
async def begin'''),
("Guest(**run.guest)", "Guest.of(run.guest)"),
('''        except (Refused, TypeError):
            raise''', '''        except Exception as why:    # cards that are gone, or a file that is empty or cut off
            log.warning("draft %s cannot be read: %r", run_id, why)
            raise'''),
("import asyncio\nimport json\nimport random\n", "import asyncio\nimport json\nimport logging\nimport random\n"),
("router = APIRouter(prefix=\"/draft\"", "log = logging.getLogger(__name__)\nrouter = APIRouter(prefix=\"/draft\""),
])
sub("src/server/guests.py", [
('''from src.server.routes import draft, table
''', '''from src.server.openings import FORWARDED, count
from src.server.routes import draft, table
'''),
('''    try:
        seated = await table.seat(ask)
    except HTTPException as refused:
''', '''    try:
        count((ctx.headers or {}).get(FORWARDED))
        seated = await table.seat(ask)
    except HTTPException as refused:
'''),
('''    run = (await draft.open_run(draft.Begin(level=against, guest=True))).run
''', '''    try:
        count((ctx.headers or {}).get(FORWARDED))
    except HTTPException as refused:
        return refused.detail
    run = (await draft.open_run(draft.Begin(level=against, guest=True))).run
'''),
])
