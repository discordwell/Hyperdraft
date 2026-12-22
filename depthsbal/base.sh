#!/bin/bash
# base.sh: snapshot "base" = the thinking that was landed before this work, on the worktree's present core and cards
cd /tmp/depthsbal; ./snap.sh base; git -C ~/wt/depths-balance show cdb6e6a6d:src/ai/depths/think.py > s/base/src/ai/depths/think.py; rm -f s/base/src/ai/depths/judge.*
sed -i 's/^def _likeness(sea: Sea, id_: str)/def _likeness(sea: Sea, id_: Any)/; s/^from typing import Callable/from typing import Any, Callable/' s/base/src/ai/depths/think.py
