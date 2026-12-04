// Vérification Playwright des 11 modules interactifs (spec déc. 2026).
// Usage (TARS) : node scripts\verify-spec-modules.mjs <repoRoot> <evidenceDir> [harnessRoot]
// harnaisRoot : dossier node_modules containing playwright (defaut C:/temp/pw)
// Sorties : REPORT.txt (une ligne PAGE|CHECK|PASS/FAIL|detail), report.json, screens/*.png
// Le script ne modifie AUCUN fichier hors evidenceDir.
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
  rows.push({ page, check, status: ok ? 'PASS' : 'FAIL', detail: String(detail).slice(0, 300) });

const sampleTicText = `Dans le cadre de la reforme communale, il est important de noter que la circulaire traite un enjeu majeur.
Il convient de mettre en place une procedure au niveau du service, dans le but de permettre un meilleur suivi.
Nous soulignons que, par ailleurs, de plus, il s'agit de revoir les delais.`;

async function newPage(browser, errors, vw = 1280) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: 900 }, acceptDownloads: true });
  try { await ctx.grantPermissions(['clipboard-read', 'clipboard-write']); } catch {}
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  return { ctx, page };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ headless: true });

  // ---------- module-2 : #9 budget de contexte ----------
  {
    const P = 'module-2'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-2.html')).href);
      await sleep(400);
      // plus petite fenetre dispo
      const opts = await page.$$eval('#s9-win option', os => os.map(o => o.value));
      await page.selectOption('#s9-win', opts[0]);
      await sleep(200);
      const outCount = await page.$$eval('.s9-item.s9-out', e => e.length);
      rec(P, 's9-debordement-grise-anciens', outCount >= 1, `.s9-out visibles=${outCount} (fenetre=${opts[0]}, 6 cases cochees)`);
      const w1 = await page.$eval('#s9-bar', e => e.style.width);
      await page.uncheck('#s9-i4'); await sleep(200);
      const w2 = await page.$eval('#s9-bar', e => e.style.width);
      rec(P, 's9-jauge-reflete-somme', w1 !== w2, `largeur ${w1} -> ${w2} apres dechez du rapport 4500 tokens`);
      const pan = (await page.textContent('#s9-pan') || '').trim();
      rec(P, 's9-panneau-oubli', pan.length > 30, pan.slice(0, 80));
      await page.locator('#s9-sim').scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(shotDir, 'module-2-s9.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- module-5 : #3 compas a prompt ----------
  {
    const P = 'module-5'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-5.html')).href);
      await sleep(400);
      const before = await page.textContent('#s3-count');
      await page.click('#s3b-role'); await sleep(300);
      const pan = (await page.textContent('#s3-pan') || '').trim();
      rec(P, 's3-feedback-immediat', pan.length > 10, pan.slice(0, 100));
      await page.click('#s3-next'); await sleep(300);
      const after = await page.textContent('#s3-count');
      rec(P, 's3-rounds-10', /Manche 2 \/ 10/.test(after), `"${before}" -> "${after}"`);
      await page.screenshot({ path: path.join(shotDir, 'module-5-s3.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- module-6 : #10 en ligne / local ----------
  {
    const P = 'module-6'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-6.html')).href);
      await sleep(400);
      const titre0 = await page.textContent('#s10-titre');
      await page.click('#s10b-ligne'); await sleep(300);
      const pan = (await page.textContent('#s10-pan') || '').trim();
      rec(P, 's10-feedback-justifie', pan.length > 30, pan.slice(0, 100));
      await page.click('#s10-next'); await sleep(300);
      const titre1 = await page.textContent('#s10-titre');
      rec(P, 's10-cartes-suivantes', titre0 !== titre1, `"${titre0}" -> "${titre1}"`);
      await page.screenshot({ path: path.join(shotDir, 'module-6-s10.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- module-8 : #11 empreinte interactive ----------
  {
    const P = 'module-8'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-8.html')).href);
      await sleep(400);
      const v0 = await page.textContent('#s11-mois');
      await page.$eval('#s11-freq', el => { el.value = el.max; el.dispatchEvent(new Event('input', { bubbles: true })); });
      await sleep(300);
      const v1 = await page.textContent('#s11-mois');
      rec(P, 's11-sliders-live', v0 !== v1, `conso ${v0} -> ${v1}`);
      const all = (await page.textContent('#s11-sim') || '');
      rec(P, 's11-fourchettes', /[-–~]/.test(v1) || /[-–~]/.test(await page.textContent('#s11-an')), `mois="${v1}"`);
      rec(P, 's11-caveat-ordre-de-grandeur', /ordres? de grandeur/i.test(all), '');
      await page.screenshot({ path: path.join(shotDir, 'module-8-s11.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- module-3 : #7 qui est responsable ----------
  {
    const P = 'module-3'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-3.html')).href);
      await sleep(400);
      await page.click('#s7Btns button >> nth=0'); await sleep(300);
      const pan = (await page.textContent('#s7Pan') || '').trim();
      rec(P, 's7-feedback', pan.length > 30, pan.slice(0, 120));
      rec(P, 's7-ia-ne-signe-rien', /l.IA ne signe/i.test(pan), pan.slice(0, 80));
      await page.screenshot({ path: path.join(shotDir, 'module-3-s7.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- module-4 : #6 faux echevin ----------
  {
    const P = 'module-4'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-4.html')).href);
      await sleep(400);
      await page.click('#s6Urg'); await sleep(300);
      const pan1 = (await page.textContent('#s6Pan') || '').trim();
      rec(P, 's6-signal-cliquable', pan1.length > 20, pan1.slice(0, 100));
      const nSig = await page.$$eval('button.s6sig', e => e.length);
      rec(P, 's6-au-moins-5-signaux', nSig >= 5, `signaux=${nSig}`);
      await page.click('#s6Reveal'); await sleep(300);
      const pan2 = (await page.textContent('#s6Pan') || '').trim();
      rec(P, 's6-reveal-recap', pan2.length > pan1.length, `${pan1.length} -> ${pan2.length} chars`);
      await page.screenshot({ path: path.join(shotDir, 'module-4-s6.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- module-7 : #1 tics + #2 hallucinations + #4 tri ----------
  {
    const P = 'module-7'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'modules/module-7.html')).href);
      await sleep(400);
      // #1 radar a tics
      await page.fill('#s1Text', sampleTicText); await sleep(400);
      const marks = await page.$$eval('mark.tic', e => e.length);
      const cnt = await page.textContent('#s1Count');
      rec(P, 's1-marks-tics', marks >= 3, `marks=${marks}`);
      rec(P, 's1-compteur', /\d/.test(cnt || ''), `compteur="${cnt}"`);
      // #2 detecteur hallucinations : les .s2seg sont les erreurs plantees
      const segs = await page.$$('#s2Text button.s2seg');
      for (const s of segs) await s.click();
      await sleep(300);
      const won = await page.$$eval('#s2Text button.s2seg.won', e => e.length);
      rec(P, 's2-erreurs-cliquables', segs.length >= 3 && won === segs.length, `segments=${segs.length} won=${won}`);
      // #4 tri : cliquer un bouton de choix de la carte courante
      const cardBtn = await page.$('#s4Sim button:not(#s4Next)');
      await cardBtn.click(); await sleep(300);
      const pan4 = (await page.textContent('#s4Pan') || '').trim();
      rec(P, 's4-tri-feedback', pan4.length > 20, pan4.slice(0, 100));
      await page.screenshot({ path: path.join(shotDir, 'module-7-s1s2s4.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- scenarios.html : #5 ----------
  {
    const P = 'scenarios'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'ressources/scenarios.html')).href);
      await sleep(400);
      const tabs = await page.$$('#s5Tabs button');
      rec(P, 's5-5-scenarios', tabs.length >= 4, `onglets=${tabs.length}`);
      const ctxText0 = await page.textContent('#s5Ctx');
      if (tabs.length > 1) { await tabs[1].click(); await sleep(300); }
      const ctxText1 = await page.textContent('#s5Ctx');
      rec(P, 's5-changement-scenario', ctxText0 !== ctxText1, '');
      const opts = await page.$$('#s5Opts button');
      rec(P, 's5-min-3-options', opts.length >= 3, `options=${opts.length}`);
      await opts[0].click(); await sleep(300);
      const pan = (await page.textContent('#s5Pan') || '').trim();
      rec(P, 's5-feedback-consequence', pan.length > 30, pan.slice(0, 120));
      await page.screenshot({ path: path.join(shotDir, 'scenarios-s5.png'), fullPage: true });
      await page.evaluate(() => window.scrollTo(0, 0)); await sleep(200);
      await page.screenshot({ path: path.join(shotDir, 'scenarios-viewport.png') });
      await page.setViewportSize({ width: 390, height: 844 }); await sleep(300);
      await page.screenshot({ path: path.join(shotDir, 'scenarios-mobile.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- constructeur-prompt.html : #8 ----------
  {
    const P = 'constructeur'; const errors = [];
    const { ctx, page } = await newPage(browser, errors);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, 'ressources/constructeur-prompt.html')).href);
      await sleep(400);
      await page.fill('#s8-role', 'EXPERTROLE agent communal');
      await page.fill('#s8-ctx', 'EXPERTCTX budget communal 2026');
      await page.fill('#s8-tache', 'EXPERTTACHE resumer la note');
      await page.fill('#s8-cons', 'EXPERTCONS ton neutre, 150 mots');
      await page.fill('#s8-fmt', 'EXPERTFMT trois paragraphes');
      await sleep(400);
      const prev = await page.textContent('#s8-preview');
      const allIn = ['EXPERTROLE', 'EXPERTCTX', 'EXPERTTACHE', 'EXPERTCONS', 'EXPERTFMT']
        .every(t => prev.includes(t));
      rec(P, 's8-apercu-live-5-champs', allIn, prev.slice(0, 120));
      await page.click('#s8-copy'); await sleep(400);
      const msg = (await page.textContent('#s8-msg') || '').trim();
      rec(P, 's8-copier-confirmation', msg.length > 0, `msg="${msg}"`);
      const dlP = page.waitForEvent('download', { timeout: 8000 });
      await page.click('#s8-export');
      const dl = await dlP;
      rec(P, 's8-export-txt', /\.txt$/i.test(dl.suggestedFilename()), `fichier=${dl.suggestedFilename()}`);
      await dl.saveAs(path.join(evidenceDir, 'prompt-export.txt'));
      // persistance localStorage : recharger, le texte doit survivre
      await page.reload(); await sleep(500);
      const survives = await page.inputValue('#s8-role');
      rec(P, 's8-persistance', survives.includes('EXPERTROLE'), `valeur="${survives}"`);
      await page.screenshot({ path: path.join(shotDir, 'constructeur-s8.png'), fullPage: true });
      await page.setViewportSize({ width: 390, height: 844 }); await sleep(300);
      await page.screenshot({ path: path.join(shotDir, 'constructeur-mobile.png'), fullPage: true });
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  // ---------- debordement horizontal 375px sur les 9 pages ----------
  const pages375 = ['modules/module-2.html', 'modules/module-3.html', 'modules/module-4.html',
    'modules/module-5.html', 'modules/module-6.html', 'modules/module-7.html', 'modules/module-8.html',
    'ressources/scenarios.html', 'ressources/constructeur-prompt.html'];
  for (const rel of pages375) {
    const P = '375px:' + path.basename(rel); const errors = [];
    const { ctx, page } = await newPage(browser, errors, 375);
    try {
      await page.goto(pathToFileURL(path.join(repoRoot, rel)).href);
      await sleep(500);
      const res = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth
      }));
      rec(P, 'pas-de-scroll-horizontal', res.sw <= res.cw + 2, `scrollWidth=${res.sw} clientWidth=${res.cw}`);
    } catch (e) { rec(P, 'exception', false, e.message); }
    rec(P, 'console-errors', errors.length === 0, errors.join(' ;; '));
    await ctx.close();
  }

  await browser.close();
  const fails = rows.filter(r => r.status === 'FAIL');
  fs.writeFileSync(path.join(evidenceDir, 'report.json'), JSON.stringify(rows, null, 2));
  fs.writeFileSync(path.join(evidenceDir, 'REPORT.txt'),
    rows.map(r => `${r.page}|${r.check}|${r.status}|${r.detail}`).join('\n') +
    `\nTOTAL=${rows.length} PASS=${rows.length - fails.length} FAIL=${fails.length}\n`);
  console.log(`DONE checks=${rows.length} PASS=${rows.length - fails.length} FAIL=${fails.length}`);
})().catch(e => { console.error('FATAL', e); process.exitCode = 2; });
