// A proxy that compresses as the site's does: node press.mjs <from> <to>
import http from 'node:http'; import zlib from 'node:zlib';
const [from, to] = process.argv.slice(2);
http.createServer((q, s) => { const h = { ...q.headers }; delete h['accept-encoding'];
  const up = http.request({ port: to, path: q.url, method: q.method, headers: h }, (r) => {
    const head = { ...r.headers }, kind = String(head['content-type'] ?? '');
    if (!/json|javascript|css|html|svg/.test(kind) || r.statusCode !== 200 || head['content-encoding']) { s.writeHead(r.statusCode, head); return r.pipe(s); }
    delete head['content-length']; head['content-encoding'] = 'br'; s.writeHead(200, head);
    r.pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })).pipe(s);
  }); up.on('error', () => s.destroy()); q.pipe(up); }).listen(+from, '127.0.0.1');
