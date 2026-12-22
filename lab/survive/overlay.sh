#!/bin/bash
# This worktree with the compiled modules laid in, at /tmp/survive-h (here).
L=/tmp/survive-h; mkdir -p $L; cd ~/wt/survive
rsync -a --delete --exclude __pycache__ --exclude '*.so' src tests data scripts docs pytest.ini Dockerfile $L/
cp -r /tmp/survive-cores/compiled/. $L/
