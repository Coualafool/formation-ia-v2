# CHROME commun — gabarit canonique pour toute nouvelle page

> **Règle n° 1 : ce document est descriptif, les fichiers sont la source de vérité.**
> Le gabarit canonique est `modules/module-5.html`. Si ce texte et un fichier divergent,
> c'est le fichier qui a raison — et ce document doit être corrigé dans le même commit.
>
> ⚠️ **Historique :** ce document décrivait l'ancien thème « Peixoto dark »
> (tokens `--bg:#0f1115`, navigation plate à 12 entrées). Ce thème est **abandonné
> depuis le commit `bfd33ed`** (refonte Notion warm-light). Toute copie issue du passé
> git de ce fichier, ou de toute autre source évoquant `#0f1115` / `#4da3ff` /
> `module-1.html` en racine, est périmée et **ne doit jamais être recopiée**.

---

## 1. Design system — Notion warm-light

- Bloc `<style>` **identique au bit près** sur les pages standard (exception
  assumée : `ressources/affiche-a3.html`, feuille d'impression A3 dédiée).
  Depuis la livraison des modules interactifs du spec de décembre 2026
  (`docs/spec-modules-interactifs.md`), un bloc peut être **étendu** : le bloc
  de base doit rester intégralement en tête (à l'identique), suivi
  uniquement de classes additives marquées `/* === spec #N <nom> === */` en
  fin de bloc. **Ne pas réinventer le style** : copier le bloc existant,
  n'ajouter que les classes spécifiques au module, après le dernier marqueur.
- Zéro dépendance au runtime **autre** que le lien Google Fonts déjà présent dans
  le `<head>` du gabarit (dégradation gracieuse en system-ui hors ligne). Pas de CDN
  JS, pas de framework, pas d'`<img src="http…">`. Fichier autonome, ouvrable en
  `file://`, imprimable, distribuable.

Garde-fou d'identité du style (à faire passer à chaque livraison) :

```python
# base commune identique partout ; seules des additions /* === spec #N === */
# peuvent suivre la base en fin de bloc <style>
import re, hashlib, pathlib, subprocess
base = re.search(r"<style>(.*?)</style>",
    subprocess.run(["git","show","1ea6ee3:modules/module-5.html"],
                   capture_output=True, text=True).stdout, re.S).group(1)
bad = [str(p) for p in pathlib.Path(".").rglob("*.html")
       if "affiche" not in str(p)
       and not next(iter(re.findall(r"<style>(.*?)</style>",
               p.read_text(encoding="utf-8"), re.S)), "").startswith(base)]
print("style base ✓" if not bad else "BASE ALTEREE: " + ", ".join(bad))
```

## 2. Squelette — copier tel quel depuis `modules/module-5.html`

1. Tout le `<head>` (charset, viewport, preconnect + lien Inter, `<title>`, `<style>` complet).
2. Le bloc topbar `<div class="topbar">…</nav></div>` (déplacer `class="here"` sur l'entrée courante).
3. Le conteneur `<div class="wrap">` pour le contenu, puis le bloc pager + `.foot`,
   puis le `<script>` de fermeture mutuelle des accordéons (le copier tel quel, inchangé).

À remplacer : `{TITRE}` (format `« Titre — L'IA en conscience (formation v2) »`),
la ligne `<div class="tag">`, le `<h1>` + `<p class="sub">`, le contenu des sections,
les liens prev/next du pager.

Ouverture de page type :

```html
<div class="tag">Module n · environ XX min <span class="badge won">…</span></div>
<h1>Titre de la page</h1>
<p class="sub">Une phrase de cadrage honnête.</p>
```

## 3. Navigation canonique — 14 entrées, identiques sur chaque page

Ordre : Accueil · Parcours · 1–8 · Boîte à outils · Échecs · Affiche A3 · Glossaire.
Mêmes libellés, même ordre, href relatifs à la profondeur du fichier, **exactement un**
`class="here"` = la page courante.

| Entrée | depuis la racine | depuis `modules/` | depuis `ressources/` |
|---|---|---|---|
| Accueil | `index.html` | `../index.html` | `../index.html` |
| Parcours | `parcours.html` | `../parcours.html` | `../parcours.html` |
| 1…8 | `modules/module-N.html` | `module-N.html` | `../modules/module-N.html` |
| Boîte à outils | `ressources/boite-outils.html` | `../ressources/boite-outils.html` | `boite-outils.html` |
| Échecs | `ressources/prompts-qui-echouent.html` | `../ressources/prompts-qui-echouent.html` | `prompts-qui-echouent.html` |
| Affiche A3 | `ressources/affiche-a3.html` | `../ressources/affiche-a3.html` | `affiche-a3.html` |
| Glossaire | `ressources/glossaire.html` | `../ressources/glossaire.html` | `glossaire.html` |

Régression historique connue (déc. 2026) : des entrées dupliquées en fin de nav.
Après **tout** ajout de page : vérifier 14 liens, libellés identiques, un seul `.here`.

## 4. Pager — chaîne canonique

```
index → parcours → module-1 → … → module-8 → boite-outils → glossaire → index
```

- Libellés : `← Voisin` / `Voisin →` avec le titre du voisin (voir les pages existantes).
- Les deux pages « mise en avant » `prompts-qui-echouent.html` et `affiche-a3.html`
  sont **hors chaîne** volontairement (pas de pager) ; elles sont atteintes par la nav.
- Nouvelles pages du spec (#5 `scenarios.html`, #8 `constructeur-prompt.html`) :
  **hors chaîne**, liées depuis les modules concernés, `index.html`,
  `parcours.html` et la boîte à outils. Topbar 14 entrées **sans `class="here"`**
  (aucune entrée ne correspond), pas de pager — même convention que
  `prompts-qui-echouent.html` hors chaîne (dont l'entrée existe dans la nav).

## 5. Composants — réutiliser, ne pas réinventer

La table complète des classes est au **§0.2 de `docs/spec-modules-interactifs.md`**
(`.sim*`, `details.acc`, `.exo`, `.fill`, `.badge`, `.rituel`, `pre.prompt`, `.tag`,
`.ex-bad/.ex-good`). JavaScript : vanilla, pattern `input` des simulateurs existants
(module-2), `aria-label` sur chaque contrôle, résultats en `aria-live="polite"`,
presse-papiers avec fallback `execCommand`, `localStorage` sous `try/catch`.

## 6. Vérification — obligatoire à chaque livraison page

### A. Statique, sans dépendance (Python 3, poste Windows et Linux)

```python
# liens internes : tout href relatif doit exister à la profondeur du fichier
import re, pathlib
bad = []
for p in pathlib.Path(".").rglob("*.html"):
    for h in re.findall(r'href="([^"#?]+)', p.read_text(encoding="utf-8")):
        if h.startswith(("http", "mailto:", "tel:", "data:")): continue
        if not (p.parent / h).exists(): bad.append(f"{p}: {h}")
print("liens OK ✓" if not bad else "\n".join(bad))

# aucun résidu dark : ces motifs sont interdits
import sys
for pat in ["0f1115", "171a21", "4da3ff", "2a2f3a", "9aa3b2"]:
    hits = [str(p) for p in pathlib.Path(".").rglob("*.html")
            if pat in p.read_text(encoding="utf-8").lower()]
    if hits: print("RÉSIDU DARK", pat, hits); sys.exit(1)
print("thème ✓")
```

### B. Rendu réel (navigateur)

- [ ] Rendu **light** sur Chrome/Edge, aucun résidu dark ;
- [ ] Interactions fonctionnelles (clic / saisie / score) ;
- [ ] **Aucun `console.error`** ;
- [ ] Capture d'écran plein page pour contrôle humain.

État du parc (déc. 2026) : poste Linux — builds Chromium Playwright dans
`~/.cache/ms-playwright`. Poste Windows/TARS — harnais installé par le job
d'installation du 4 déc. 2026 : Node v26.12.1, `npm install playwright@latest`
et `npx playwright install chromium` dans `C:\temp\pw`, smoke `file://`
**PASS** (le smoke `https://example.com` échoue en `ERR_NAME_NOT_RESOLVED` :
la vérification de ce site se fait donc en `file://`, sans réseau). La
vérification navigateur des livraisons est déléguée à TARS (politique du poste :
tests navigateur uniquement sur Windows, via `hermes peer dm tars`).

### C. Imprimable & accessible

- [ ] État statique lisible imprimé (feedback visible sans interaction) ; `@media print` masque `.topbar`/`.pager`.
- [ ] Focus clavier visible sur tout élément interactif ; `aria-label` présents ; `lang="fr"` ; un seul `<h1>`.

### D. Déploiement

La preuve, c'est la comparaison octet à octet après push GitHub Pages (~1 min) :

```
sha256sum fichier_local  ==  sha256sum de curl https://coualafool.github.io/formation-ia-v2/CHEMIN
```

## 7. Règles de contenu (inchangées depuis l'origine)

- Public : agents communaux/CPAS/non-marchand, débutants complets. Phrases courtes,
  vouvoiement. Tout sigle expliqué ou lié au glossaire (`glossaire.html#ancre`).
- Chaque module commence par « **À la fin de ce module, vous saurez…** » (3 puces max)
  et se termine par un quiz de 3 questions en accordéons `details.acc`.
- Fiches pratiques en `.exo` ; squelettes de prompts avec `[VARIABLES]` en `.fill` ;
  paires `.ex-bad` / `.ex-good` avant/après.
- Le rituel de vérification (exiger les sources → vérifier une référence → ne jamais
  recopier une date réglementaire sans contrôle) en `.rituel` dans au moins 3 modules.
- Durées indicatives honnêtes. Pas d'emoji. Pas de remplissage : chaque paragraphe
  doit enseigner quelque chose.
- Longueur cible : 600–1100 mots de contenu par module (hors chrome).
