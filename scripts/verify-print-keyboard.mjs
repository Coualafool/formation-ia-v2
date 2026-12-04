// Verification des 2 criteres restants du spec §4 : etat imprime + clavier.
// Usage (TARS) : node scripts/verify-print-keyboard.mjs <repoRoot> <evidenceDir> [harnessRoot=C:/temp/pw]
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';
const [repoRoot, evidenceDir, harnessRoot = 'C:/temp/pw'] = process.argv.slice(2);
const require = createRequire(path.join(harnessRoot.replace(/\\/g, '/'), 'index.js'));
const { chromium } = require('playwright');
const rows = [];
const shotDir = path.join(evidenceDir, 'screens');
fs.mkdirSync(shotDir, { recursive: true });
const rec = (page, check, ok, detail = '') =>
  rows.push({ page, check, status: ok ? 'PASS' : 'FAIL', detail: String(detail).slice(0, 250) });
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ headless: true });

  // ---- IMPRESSION : topbar masquee, consigne du widget visible, PDF genere ----
  const printPages = ['modules/module-2.html', 'modules/module-7.html', 'ressources/scenarios.html'];
  for (const rel of printPages) {
    const P = 'print:' + path.basename(rel); const errors = [];
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1100 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, rel)).href);
      await page.emulateMedia({ media: 'print' });
      await sleep(500);
      const navHidden = await page.evaluate(() => {
        const t = document.querySelector('.topbar');
        return !t || getComputedStyle(t).display === 'none';
      });
      rec(P, 'topbar-masquee-impression', navHidden, '');
      // le texte pedagogique des widgets reste visible sans interaction :
      // on pique un paragraphe d'introduction de widget et son intro doit mesurer > 0
      const sel = rel.includes('scenarios') ? '#s5Sim, .s5-contexte, .s5-q' : rel.includes('module-2') ? '#s9-pan, .s9-lab' : '#s1Sim, #s2Sim, #s4Sim';
      const visible = await page.evaluate((s) => {
        const els = [...document.querySelectorAll(s)].slice(0, 6);
        return els.length > 0 && els.every(el => el.getBoundingClientRect().height > 4);
      }, sel);
      rec(P, 'contenu-interactif-visible-sans-interaction', visible, `selecteur=${sel}`);
      await page.screenshot({ path: path.join(shotDir, `print-${path.basename(rel, '.html')}.png`), fullPage: true });
      await page.pdf({ path: path.join(evidenceDir, `pdf-${path.basename(rel, '.html')}.pdf`), format: 'A4', printBackground: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---- CLAVIER : focus visible + Enter declenche le feedback ----
  {
    const P = 'keyboard'; const errors = [];
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-5.html')).href);
      await sleep(400);
      await page.focus('#s3b-role');
      const ringVisible = await page.evaluate(() => {
        const el = document.getElementById('s3b-role');
        const st = getComputedStyle(el);
        return (st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) > 0) ||
               (st.boxShadow !== 'none');
      });
      rec(P, 'focus-visible-compas', ringVisible, '');
      await page.keyboard.press('Enter');
      await sleep(300);
      const answered = await page.evaluate(() => document.getElementById('s3-pan').textContent.length > 10);
      rec(P, 'Enter-active-compas', answered, '');
      await page.focus('#s3b-contexte');
      await page.keyboard.press(' ');
      await sleep(200);
      const disabled = await page.$eval('#s3b-contexte', e => e.disabled);
      rec(P, 'Espace-active-compas', disabled, 'bouton consomme => Espace a declenche');
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-3.html')).href);
      await sleep(400);
      await page.focus('#s7Btns button');
      await page.keyboard.press('Enter');
      await sleep(300);
      const pan7 = await page.evaluate(() => document.getElementById('s7Pan').textContent.trim().length > 10);
      rec(P, 'Enter-active-responsable', pan7, '');
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  await browser.close();
  const fails = rows.filter(r => r.status === 'FAIL');
  fs.writeFileSync(path.join(evidenceDir, 'report-print-keyboard.json'), JSON.stringify(rows, null, 2));
  fs.writeFileSync(path.join(evidenceDir, 'REPORT-print-keyboard.txt'),
    rows.map(r => `${r.page}|${r.check}|${r.status}|${r.detail}`).join('\n') +
    `\nTOTAL=${rows.length} PASS=${rows.length - fails.length} FAIL=${fails.length}\n`);
  console.log(`DONE checks=${rows.length} PASS=${rows.length - fails.length} FAIL=${fails.length}`);
})().catch(e => { console.error('FATAL', e); process.exitCode = 2; });
