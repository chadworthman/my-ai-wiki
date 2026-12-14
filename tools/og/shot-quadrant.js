// Captures the live quadrant at 2x for the share image.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('https://my-ai-wiki.space.fast/models/?n=' + Date.now(), { waitUntil: 'networkidle' });
  const el = await p.$('.qwrap');
  await el.screenshot({ path: __dirname + '/quadrant.png' });
  await b.close();
})();
