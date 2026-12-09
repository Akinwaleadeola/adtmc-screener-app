// Renders src/pwa/icon.svg to the PNG sizes the manifest needs. Run: node scripts-make-icons.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const svg = fs.readFileSync(path.join(__dirname, '..', 'src/pwa/icon.svg'), 'utf8');
  const b = await chromium.launch(); const p = await b.newPage();
  const shot = async (size, name, inner) => {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<body style="margin:0;background:#1F3A5F">${inner}</body>`);
    await p.screenshot({ path: path.join(__dirname, '..', 'src/pwa', name), omitBackground: false });
  };
  const img = (s, pad = 0) => `<div style="width:${s}px;height:${s}px;background:#1F3A5F;display:flex;align-items:center;justify-content:center"><div style="width:${s - 2 * pad}px;height:${s - 2 * pad}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></div>`;
  await shot(192, 'icon-192.png', img(192)); await shot(512, 'icon-512.png', img(512));
  await shot(180, 'apple-touch-icon.png', img(180)); await shot(512, 'icon-maskable-512.png', img(512, 64));
  await b.close();
})();
