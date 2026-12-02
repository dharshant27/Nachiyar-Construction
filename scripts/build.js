// Concatenates src/ into dist/. Everything lives in ONE script scope in the original app,
// so module order (file-name order) matters. Run:  node scripts/build.js [--check]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const list = (d, ext) => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith(ext) && !f.startsWith('_')).sort();

const css = list('src/styles', '.css').map(f => rd('src/styles/' + f)).join('');
const js = rd('src/modules/_header.js') + list('src/modules', '.js').map(f => rd('src/modules/' + f)).join('') + rd('src/modules/_footer.js');
const tpl = rd('src/index.template.html');
const [a, b, c] = tpl.split(/<!--@@STYLES@@-->|<!--@@SCRIPT@@-->/);
const single = a + css + b + js + c;               // identical to the published single-file app
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

const refPath = path.join(root, 'reference/nachiyar_voucher_app_v276.html.txt');
const ref = fs.existsSync(refPath) ? fs.readFileSync(refPath, 'utf8') : null;
if (ref) {
  if (ref !== single) { console.error('MISMATCH: build output differs from reference/nachiyar_voucher_app_v276.html.txt'); process.exit(1); }
  console.log('OK  build output is byte-identical to the published app (sha256 ' + sha(single).slice(0, 16) + '…)');
}
if (process.argv.includes('--check')) process.exit(0);

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/nachiyar_voucher_app.html'), single);
// dev page = same app + local stand-in for the Claude runtime (db / user / downloads / assets)
const shim = rd('dev/claude-shim.js'), client = rd('client/claude-client.js');
// Multi-file page (RECOMMENDED for Live Server / any dev server): the 2 MB script is an external file, so the HTML
// contains no "</body>" inside a script string (Live Server injects its reload script at the first "</body>" and would break the app).
const hdr = a.slice(0, -'<style>'.length) + '<link rel="stylesheet" href="styles.css">' + b.slice('</style>'.length, -'<script>'.length) + '<script src="claude-client.js"></script><script src="app.js"></script>' + c.slice('</script>'.length);
fs.writeFileSync(path.join(root, 'dist/index.html'), hdr);
fs.writeFileSync(path.join(root, 'dist/styles.css'), css);
fs.writeFileSync(path.join(root, 'dist/app.js'), js);
fs.writeFileSync(path.join(root, 'dist/claude-client.js'), client);
fs.writeFileSync(path.join(root, 'dist/claude-shim.js'), shim);
fs.writeFileSync(path.join(root, 'dist/local.html'), hdr.replace('claude-client.js', 'claude-shim.js'));   // browser-only mode (no backend), used by scripts/serve.js
const sd = path.join(root, 'seed/dclib');
fs.writeFileSync(path.join(root, 'dist/seed.json'), JSON.stringify({ dclib: fs.readdirSync(sd).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(sd, f), 'utf8'))) }));
console.log('Built dist/index.html + app.js + styles.css + claude-shim.js  (open dist/index.html)');
console.log('Built dist/nachiyar_voucher_app.html  (' + (single.length / 1048576).toFixed(2) + ' MB)  (single file, for running INSIDE Claude only)');
