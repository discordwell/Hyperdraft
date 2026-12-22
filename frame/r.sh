#!/bin/bash
# posts code; the first lines make sure the browsers live (the older helper does not reopen them)
{ echo "if (!D || !D.browser.isConnected()) { const { open } = await import('~/tools/browse.mjs'); S.D = S.D?.browser.isConnected() ? S.D : await open({ size: 'desk', delay: 60, dir: '/tmp/frame/shots' }); S.P = S.P?.browser.isConnected() ? S.P : await open({ size: 'phone', delay: 60, dir: '/tmp/frame/shots' }); D = S.D; P = S.P }"; cat; } | curl -s -m170 localhost:8104 --data-binary @-
echo
