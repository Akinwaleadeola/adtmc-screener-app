// Builds dist/index.html: one self-contained file (CSS and JS inlined).
// Order matters: later files use globals defined by earlier ones.
const fs = require('fs'), path = require('path');
const src = p => path.join(__dirname, 'src', p);
const read = p => fs.readFileSync(src(p), 'utf8');
const dir = d => fs.readdirSync(src(d)).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f);

const order = [
  'js/01-glossary.js',        // G (glossary), g(), level names
  ...dir('data/protocols'),   // P: a.js, b.js, c.js ... j.js (alphabetical)
  'js/02-engine.js',          // state, walk() decision logic, screening UI
  'data/medications.js',      // MEDS (from MD), Appendix C
  'js/03-pages.js',           // quiz, EFMB, procedures, glossary page, router
];
const js = order.map(read).join('\n');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + read('styles.css') + '</style>')
  .replace('<script src="app.js"></script>', () => '<script>\n' + js + '</script>');
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), html);
fs.writeFileSync(path.join(__dirname, 'dist', 'app.js'), js); // for `node --check`
// PWA files: manifest, service worker (stamped with a content hash), icons
const crypto = require('crypto');
const ver = crypto.createHash('sha1').update(html).digest('hex').slice(0, 10);
const out = f => path.join(__dirname, 'dist', f);
fs.copyFileSync(src('pwa/manifest.webmanifest'), out('manifest.webmanifest'));
fs.writeFileSync(out('sw.js'), read('pwa/sw.js').replace('__VERSION__', ver));
for (const f of fs.readdirSync(src('pwa'))) if (f.endsWith('.png')) fs.copyFileSync(src('pwa/' + f), out(f));
console.log('built dist/index.html (' + Math.round(html.length / 1024) + ' KB)');
