# CHROME commun — à copier EXACTEMENT sur chaque page

Site : « L'IA en conscience — formation v2 pour agents de terrain ». Langue : français (vouvoiement, pluriel « vous »). Style : Peixoto dark (ci-dessous, à recopier tel quel). AUCUNE dépendance externe : pas de CDN, pas de police externe, pas d'<img src="http…">, pas de <script src>. Fichier autonome.

## Squelette HTML obligatoire

```html
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITRE} — L'IA en conscience (formation v2)</title>
<style>
:root{--bg:#0f1115;--card:#171a21;--card2:#1d212b;--border:#2a2f3a;--fg:#e6e9ef;--muted:#9aa3b2;--accent:#4da3ff;--won:#2ecc71;--lost:#e74c3c;--pending:#f1c40f;--draft:#7f8c8d;--mono:ui-monospace,SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.wrap{max-width:900px;margin:0 auto;padding:0 20px 80px}
.topbar{position:sticky;top:0;z-index:9;background:rgba(15,17,21,.96);border-bottom:1px solid var(--border)}
.topbar nav{max-width:1200px;margin:0 auto;display:flex;gap:2px;flex-wrap:wrap;padding:10px 14px;font-size:13.5px}
.topbar a{color:var(--muted);text-decoration:none;padding:6px 10px;border-radius:8px}
.topbar a:hover{color:var(--fg);background:var(--card2)}
.topbar a.here{color:var(--accent);background:rgba(77,163,255,.12);font-weight:700}
h1{font-size:24px;line-height:1.25;margin:22px 0 6px}
.sub{color:var(--muted);font-size:15px;margin:0 0 24px}
h2{font-size:19px;margin:32px 0 10px}
.prose{max-width:72ch}
.tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent);border:1px solid rgba(77,163,255,.35);border-radius:999px;padding:2px 10px;margin-bottom:6px}
h4{margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}
table{width:100%;border-collapse:collapse;font-size:14px;margin:12px 0}
th{color:var(--muted);font-weight:600;text-align:left;border-bottom:1px solid var(--border);padding:8px 10px}
td{border-bottom:1px solid var(--border);padding:8px 10px;vertical-align:top}
.badge{font-size:10.5px;font-weight:700;color:var(--accent);background:rgba(77,163,255,.14);padding:1px 7px;border-radius:10px;white-space:nowrap}
.badge.won{color:var(--won);background:rgba(46,204,113,.15)}
.badge.lost{color:var(--lost);background:rgba(231,76,60,.16)}
.badge.pending{color:var(--pending);background:rgba(241,196,15,.14)}
.badge.draft{color:var(--draft);background:rgba(127,140,141,.16)}
details.acc{background:var(--card);border:1px solid var(--border);border-radius:12px;overflow:hidden;transition:border-color .15s;margin-bottom:10px}
details.acc summary{list-style:none;cursor:pointer;padding:14px 18px;transition:background .15s ease}
details.acc summary::-webkit-details-marker{display:none}
details.acc summary:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
details.acc:hover{border-color:var(--accent)}
details.acc[open]{border-color:var(--accent)}
details.acc[open] summary{border-bottom:1px solid var(--border);background:var(--card2)}
.acc-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.acc-title{font-weight:700;font-size:15.5px}
.acc-chev{margin-left:auto;color:var(--muted);font-size:12px;font-weight:600;border:1px solid var(--border);border-radius:999px;padding:3px 10px;white-space:nowrap}
details.acc[open] .acc-chev{color:var(--accent);border-color:var(--accent)}
.acc-body{padding:6px 18px 16px}
.acc-body h5{margin:14px 0 6px;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:var(--accent)}
.exo{background:var(--card2);border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:10px;padding:14px 16px;margin:16px 0}
.exo .exo-t{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent);margin-bottom:8px}
.fill{font-family:var(--mono);background:rgba(77,163,255,.10);border:1px dashed rgba(77,163,255,.5);border-radius:6px;padding:0 5px;font-size:14px}
.ex-bad,.ex-good{border-radius:10px;padding:12px 15px;margin:10px 0;font-size:14.5px;border:1px solid var(--border)}
.ex-bad{border-left:3px solid var(--lost);background:rgba(231,76,60,.05)}
.ex-good{border-left:3px solid var(--won);background:rgba(46,204,113,.05)}
.ex-bad b,.ex-good b{display:block;font-size:11px;letter-spacing:.07em;text-transform:uppercase;margin-bottom:6px}
.ex-bad b{color:var(--lost)}.ex-good b{color:var(--won)}
.rituel{border:1px solid var(--won);border-radius:12px;padding:14px 18px;margin:16px 0;background:rgba(46,204,113,.06)}
.rituel .r-t{font-weight:800;color:var(--won);margin-bottom:6px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin:14px 0}
.card{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:14px 16px}
.card a{color:var(--fg);text-decoration:none}
.card a:hover{color:var(--accent)}
.pager{display:flex;justify-content:space-between;gap:12px;margin-top:40px;padding-top:16px;border-top:1px solid var(--border);font-size:14px}
.pager a{color:var(--accent);text-decoration:none}
.foot{margin-top:30px;color:var(--muted);font-size:12px}
a{color:var(--accent)}
@media (max-width:560px){h1{font-size:20px}}
@media print{.topbar,.pager{display:none}body{background:#fff;color:#111}}
</style>
</head>
<body>
<div class="topbar"><nav>
<a href="index.html">Accueil</a>
<a href="parcours.html">Parcours</a>
<a href="module-1.html">1</a>
<a href="module-2.html">2</a>
<a href="module-3.html">3</a>
<a href="module-4.html">4</a>
<a href="module-5.html">5</a>
<a href="module-6.html">6</a>
<a href="module-7.html">7</a>
<a href="module-8.html">8</a>
<a href="boite-outils.html">Boîte à outils</a>
<a href="glossaire.html">Glossaire</a>
</nav></div>
<div class="wrap">
  <!-- CONTENU ICI : <div class="tag">MODULE n · dur</div> <h1>…</h1> <p class="sub">…</p> puis sections -->
</div>
<div class="wrap"><div class="pager">
<a href="{PAGE_PREV}">← {TITRE_PREV}</a>
<a href="{PAGE_NEXT}">{TITRE_NEXT} →</a>
</div>
<div class="foot">L'IA en conscience — formation v2 · contenu rédigé décembre 2026 · vérifier les données réglementaires à chaque usage</div></div>
<script>
(function(){document.querySelectorAll('details.acc').forEach(function(d){d.addEventListener('toggle',function(){if(!d.open)return;var g=d.closest('section');if(!g)return;g.querySelectorAll('details.acc[open]').forEach(function(o){if(o!==d)o.open=false;});});});})();
</script>
</body>
</html>
```

Sur chaque page : remplacer `class=""` par `class="here"` sur le lien de nav courant, et `{PAGE_PREV}`/`{PAGE_NEXT}` par les pages voisines (ordre : index → parcours → module-1 … module-8 → boite-outils → glossaire → index).

## Règles de contenu (toutes pages)

- Public : agents communaux/CPAS/non-marchand, débutants complets. Phrases courtes. Tout sigle expliqué ou lié au glossaire (`<a href="glossaire.html#ancre">`).
- Chaque module commence par « **À la fin de ce module, vous saurez…** » (3 puces max) et se termine par un quiz de 3 questions en accordéons `details.acc` (question en summary, réponse en body).
- Fiches pratiques : encadré `.exo` avec l'exercice ; squelettes de prompts avec `[VARIABLES]` en `<span class="fill">`.
- Exemples avant/après : paires `.ex-bad` / `.ex-good`.
- Le rituel de vérification (exiger les sources → vérifier une référence → ne jamais recopier une date réglementaire sans contrôle) doit apparaître encadré `.rituel` dans au moins 3 modules.
- Durées indicatives honnêtes. Pas d'emoji. Pas de remplissage : chaque paragraphe doit enseigner quelque chose.
- Longueur cible par module : 600–1100 mots de contenu (hors chrome).
