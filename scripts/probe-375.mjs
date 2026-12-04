// Probe 375px : liste les elements qui debordent de la fenêtre (right > clientWidth)
// Usage (TARS) : node scripts/probe-375.mjs <repoRoot> <outFile> [harnessRoot=C:/temp/pw]
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';
const [repoRoot, outFile, harnessRoot = 'C:/temp/pw'] = process.argv.slice(2);
const require = createRequire(path.join(harnessRoot.replace(/\\/g, '/'), 'index.js'));
const { chromium } = require('playwright');
const targets = ['modules/module-3.html', 'modules/module-5.html', 'modules/module-6.html'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ headless: true });
  const lines = [];
  for (const rel of targets) {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(path.join(repoRoot, rel)).href);
    await sleep(600);
    const overs = await page.evaluate(() => {
      const cw = document.documentElement.clientWidth;
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.right > cw + 1 && r.width > 0) {
          const cls = typeof el.className === 'string' ? el.className : '';
          out.push(`${el.tagName}${cls ? '.' + cls.trim().split(/\s+/).join('.') : ''}#${el.id || ''} right=${Math.round(r.right)} w=${Math.round(r.width)} :: ${(el.textContent || '').trim().slice(0, 70)}`);
        }
      }
      return out.slice(0, 40);
    });
    lines.push(`### ${rel}`);
    lines.push(...(overs.length ? overs : ['(aucun element debordant trouve)']));
    await ctx.close();
  }
  await browser.close();
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, lines.join('\n'));
  console.log('PROBE-DONE');
})().catch(e => { console.error('FATAL', e); process.exitCode = 2; });
