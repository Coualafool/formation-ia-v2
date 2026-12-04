# Spécification — Modules interactifs supplémentaires (formation v2)

> **Statut :** proposition à implémenter
> **Cible :** site « L'IA en conscience » (formation v2) — `D:\formation-ia-v2`
> **Date :** décembre 2026
> **Portée :** 11 modules interactifs répartis en 3 paliers d'effort

---

## 0. Contexte et contraintes globales

Le site est une formation d'une journée pour agents communaux, CPAS, associatif,
enseignement et action publique. Chaque page est **autonome** : HTML auto-contenu,
CSS inline, JavaScript vanilla, ouvrable hors ligne, imprimable, distribuable en
un seul fichier. Cette contrainte est **non négociable** — aucun module ne doit
dépendre d'un serveur, d'une API, d'un framework ou d'un CDN au runtime.

### 0.1 Design system (Notion warm-light) — déjà en place

Toutes les nouvelles pages doivent réutiliser le bloc CSS existant (variables
`--bg`, `--warm`, `--card`, `--border`, `--fg`, `--muted`, `--accent`, `--won`,
`--lost`, `--pending`, `--draft`, `--mono`, `--shadow`) et les composants déjà
définis. **Ne pas réinventer le style** : copier le `<style>` d'une page existante
(ex. `modules/module-5.html`) et n'ajouter que les classes spécifiques au module.

### 0.2 Composants réutilisables existants

| Classe | Usage | Source de référence |
|---|---|---|
| `.sim` | conteneur simulateur (carte avec ombre) | module-2 |
| `.sim-row` / `.sim-val` | ligne de contrôle + valeur | module-2 |
| `.sim-out` / `.sim-k` | grille de résultats / carte métrique | module-2 |
| `.sim-bar` (+ `i.lost`/`i.won`) | barre de progression | module-2 |
| `.sim-btns button` (+ `.on`) | boutons-pilules | module-2/4 |
| `.sim-pan` (+ `.lost`/`.pending`/`.won`/`.info`) | panneau de feedback | module-2/4 |
| `select.sim-sel` | liste déroulante | module-2 |
| `details.acc` / `.acc-head` / `.acc-title` / `.acc-chev` / `.acc-body` | accordéon | partout |
| `.exo` / `.exo-t` | encadré d'exercice | partout |
| `.fill` | variable à trous (mono, pointillés) | partout |
| `.badge` (+ `.won`/`.lost`/`.pending`/`.draft`) | pastille | partout |
| `.rituel` / `.r-t` | encadré vert « rituel » | module-1 |
| `pre.prompt` | bloc de prompt (mono) | prompts-qui-echouent |
| `.tag` | étiquette de page | partout |

### 0.3 Conventions JavaScript

- **Vanilla JS uniquement**, pas de dépendance externe.
- Les simulateurs existants écoutent l'événement `input` (voir module-2 :
  `[t,n,w].forEach(e => e.addEventListener("input", calc))`). Suivre ce pattern.
- L'accordéon utilise le script de fermeture mutuelle existant (module-1, fin de
  page) — le copier tel quel.
- **Accessibilité** : chaque contrôle interactif a un `aria-label` ; le focus
  clavier est visible (`:focus-visible` déjà géré par le CSS) ; les résultats
  sont annoncés via `aria-live="polite"` sur le panneau de feedback.
- **Impression** : les modules doivent rester lisibles imprimés (état statique
  par défaut, feedback visible sans interaction). Le bloc `@media print` existant
  masque `.topbar` et `.pager` — le conserver.

### 0.4 Vérification

Chaque module livré doit être vérifié avec le harnais Playwright local
(voir `docs/CHROME.md` et la mémoire du poste) :
- rendu light, aucun résidu dark ;
- interaction fonctionnelle (clic / input / score) ;
- aucun `console.error` ;
- capture d'écran pour contrôle humain.

---

## 1. Paliers d'effort

| Palier | Effort | Modules |
|---|---|---|
| **T1 — Quick wins** | ~1 après-midi chacun | #1, #2, #3, #4 |
| **T2 — Scénarios** | ~1 journée chacun | #5, #6, #7 |
| **T3 — Builders** | ~1-2 journées chacun | #8, #9, #10, #11 |

**Ordre de livraison recommandé :** #1 → #2 → #5 → #8 (valeur maximale d'abord),
puis le reste.

---

## 2. Spécifications détaillées

---

### #1 — Radar à tics « apportez votre texte » *(Module 7)*

**Objectif pédagogique :** l'apprenant colle *son propre* brouillon et repère en
temps réel les tics de texte de l'IA, pour repartir avec un texte nettoyé.

**Emplacement :** nouvelle section dans `modules/module-7.html` (après le radar
existant), ou page dédiée `ressources/radar-tics.html` si le module 7 devient
trop long. **Décision à trancher à l'implémentation** (défaut : section dans
module-7).

**Comportement :**
1. Un `textarea` (classe `.sim textarea`) où l'apprenant colle son texte.
2. À chaque frappe (`input`), un moteur regex scanne le texte et entoure chaque
   tic détecté avec `<mark class="tic">`.
3. Un compteur `.tics-count` affiche le nombre de tics trouvés.
4. Une légende `.tics-legend` liste les tics détectés avec leur fréquence.
5. Un bouton « Copier la version nettoyée » retire les tics et copie le résultat
   dans le presse-papiers (`navigator.clipboard.writeText` avec fallback
   `document.execCommand('copy')` pour les fichiers locaux).

**Liste de tics (regex, à étendre) :**
```
il convient de|il est important de noter que|dans le cadre de|enjeu majeur|
enjeu crucial|il est essentiel de|n'hésitez pas à|afin de|dans un souci de|
mettre en place|au niveau de|dans le but de|il s'agit de|permettre de|
souligner que|notons que|force est de constater|à l'heure actuelle|
dans un premier temps|dans un second temps|en effet|par ailleurs|de plus
```

**État :** aucun (stateless, calcul à la volée).

**Accessibilité :** le compteur et la légende dans un conteneur `aria-live="polite"`.

**Critères d'acceptation :**
- Coller un texte avec ≥ 3 tics → tous entourés, compteur exact.
- Le bouton « copier » produit un texte sans les tics.
- Fonctionne hors ligne (aucune dépendance).

---

### #2 — Le détecteur d'hallucinations *(Modules 2 + 7)*

**Objectif pédagogique :** entraîner le rituel de vérification en faisant
repérer des erreurs plantées dans une réponse d'IA.

**Emplacement :** nouvelle section dans `modules/module-7.html` (ou page dédiée).

**Comportement :**
1. Affiche une « réponse d'IA » (bloc `pre.prompt` ou paragraphes) contenant
   **N erreurs plantées** (date inventée, chiffre arrondi, numéro de circulaire
   faux, nom propre erroné, référence inexistante).
2. L'apprenant **clique** sur chaque mot/segment qu'il juge faux. Les segments
   cliquables sont des `<span class="hit" data-correct="true|false">`.
3. Un clic sur un vrai faux → marqué vert (`.won`), score +1.
4. Un clic sur un vrai → marqué rouge (`.lost`), pénalité.
5. Quand tous les faux sont trouvés (ou bouton « Révéler »), un panneau
   `.sim-pan` affiche le score, la liste des erreurs avec la **source correcte**
   et le raisonnement (pourquoi c'est une hallucination plausible).
6. Bouton « Nouvelle partie » : rejoue avec un autre cas (banque de 3-5 cas).

**Données :** tableau JS de cas, chacun `{ texte, erreurs: [{segment, correct, explication}] }`.

**Accessibilité :** les segments cliquables sont de vrais boutons/`<span role="button" tabindex="0">` avec `aria-pressed` ; le score est annoncé.

**Critères d'acceptation :**
- Chaque cas a exactement N erreurs, toutes cliquables.
- Score correct après clics (vrais positifs − faux positifs).
- « Révéler » affiche toutes les erreurs + sources.
- Rejouable (au moins 3 cas distincts).

---

### #3 — Le compas à prompt : « quel ingrédient manque ? » *(Module 5)*

**Objectif pédagogique :** renforcer les 5 ingrédients (rôle, contexte, tâche,
contraintes, format) par un jeu de reconnaissance rapide.

**Emplacement :** nouvelle section dans `modules/module-5.html`.

**Comportement :**
1. Affiche un prompt (bloc `pre.prompt`) auquel il manque **un** ingrédient.
2. L'apprenant clique sur l'ingrédient manquant parmi 5 boutons-pilules
   (`.sim-btns button` : Rôle / Contexte / Tâche / Contraintes / Format).
3. Bonne réponse → vert, +1 ; mauvaise → rouge, la bonne est surlignée.
4. 10 rounds (banque de prompts), score final sur 10 dans un `.sim-pan`.
5. Bouton « Rejouer » (mélange aléatoire).

**Données :** tableau de prompts `{ texte, manquant: "role|contexte|tache|contraintes|format" }`.

**Critères d'acceptation :**
- 10 rounds, score exact.
- Feedback immédiat (vert/rouge) + surlignage de la bonne réponse en cas d'erreur.
- Rejouable avec mélange.

---

### #4 — Le tri « vérifiable / à vérifier / inventé » *(Module 7)*

**Objectif pédagogique :** entraîner le réflexe « ne rien gober » en classant
des affirmations.

**Emplacement :** nouvelle section dans `modules/module-7.html`.

**Comportement :**
1. Affiche une carte d'affirmation (ex. « La circulaire n° 2026/14 fixe un taux
   de 45 % »).
2. Trois zones de dépôt (ou trois boutons) : **Vérifiable** / **À vérifier** /
   **Inventé**.
3. L'apprenant classe chaque carte ; feedback immédiat (vert/rouge) avec le
   raisonnement (ex. « ce numéro de circulaire n'existe pas »).
4. 8-10 cartes, score final.

**Implémentation :** drag & drop natif HTML5 **ou** clic sur bouton (le clic est
plus fiable hors ligne et plus accessible — **défaut : clic**).

**Critères d'acceptation :**
- Chaque carte a une bonne réponse unique et un raisonnement.
- Score exact, feedback immédiat.
- Fonctionne au clavier.

---

### #5 — « Que faites-vous ? » — scénarios de bureau *(Modules 3 + 4)*

**Objectif pédagogique :** rendre l'AI Act, le RGPD et la sécurité **concrets**
via des scénarios de travail réels et des choix comportementaux.

**Emplacement :** nouvelle page `ressources/scenarios.html` (liée depuis
module-3 et module-4), ou sections dans chaque module. **Défaut : page dédiée**
pour centraliser et éviter la duplication.

**Comportement :**
1. Affiche un scénario (contexte de bureau : un citoyen envoie ses données, un
   document confidentiel, un mail du « faux échevin », une note à publier).
2. L'apprenant choisit une action parmi 3-4 options (boutons-pilules).
3. Chaque option mène à un **feedback** (`.sim-pan`) : conséquence légale /
   sécurité, et possibilité de **réessayer** (branchement).
4. Le scénario est « réussi » quand l'apprenant atteint la bonne issue ; il peut
   explorer les mauvaises issues pour comprendre.
5. 4-6 scénarios, chacun avec un arbre de décision simple (2-3 niveaux max).

**Données :** structure de scénario `{ titre, contexte, options: [{label, feedback, next}] }`.

**Critères d'acceptation :**
- Chaque scénario a ≥ 3 options et ≥ 2 niveaux de branchement.
- Chaque feedback cite la règle concernée (AI Act / RGPD / sécurité) en langage clair.
- L'apprenant peut revenir en arrière et explorer toutes les branches.

---

### #6 — L'arnaque au faux échevin *(Module 4)*

**Objectif pédagogique :** reconnaître les signaux d'une arnaque au faux
dirigeant (phishing ciblé).

**Emplacement :** nouvelle section dans `modules/module-4.html` (après le
simulateur d'injection existant).

**Comportement :**
1. Affiche un **email réaliste** rendu comme une boîte de réception (réutiliser
   le style `.inj-page` existant).
2. L'apprenant **clique sur les signaux d'alerte** (urgence, expéditeur usurpé,
   demande de paiement inhabituelle, pression, adresse de réponse différente).
3. Chaque signal cliqué → surligné + explication (`.sim-pan`).
4. Quand tous les signaux sont trouvés (ou « Révéler »), récapitulatif des
   signaux et de la bonne conduite (ne pas payer, vérifier par un autre canal,
   signaler).

**Critères d'acceptation :**
- L'email contient ≥ 5 signaux cliquables, tous expliqués.
- Récapitulatif final avec la marche à suivre.
- Réutilise le style `.inj-page` / `.inj-hidden` existant.

---

### #7 — « Qui est responsable ? » *(Module 3)*

**Objectif pédagogique :** ancrer le principe « l'IA ne signe rien » — la
responsabilité est humaine.

**Emplacement :** nouvelle section dans `modules/module-3.html`.

**Comportement :**
1. Affiche un scénario (un texte publié avec une erreur, un document fuité, un
   chiffre halluciné dans une note au collège).
2. L'apprenant assigne la responsabilité parmi : **Agent / Service / Commune /
   L'IA / Personne**.
3. Feedback immédiat : la bonne réponse est toujours « un humain » (l'IA ne
   peut pas être tenue responsable), avec la nuance (agent vs service vs commune
   selon le cas).
4. 6-8 scénarios, score final.

**Critères d'acceptation :**
- Chaque scénario a une réponse unique et un raisonnement clair.
- Le principe « l'IA ne signe rien » est réaffirmé dans chaque feedback.

---

### #8 — Le constructeur de prompt *(Module 5)* — **FLAGSHIP**

**Objectif pédagogique :** l'apprenant construit pas à pas un prompt complet
pour **sa propre tâche réelle**, et repart avec un prompt copiable.

**Emplacement :** nouvelle page `ressources/constructeur-prompt.html` (liée
depuis module-5 et la boîte à outils).

**Comportement :**
1. **Étape 1 — Rôle :** champ texte « Tu es [expert du domaine] ».
2. **Étape 2 — Contexte :** champ texte « Voici ce que tu dois savoir : … ».
3. **Étape 3 — Tâche :** champ texte « Verbe d'action + objet précis ».
4. **Étape 4 — Contraintes :** champ texte (longueur, ton, niveau de lecture,
   éléments à citer/éviter).
5. **Étape 5 — Format :** champ texte (tableau, liste, paragraphes).
6. Un **aperçu en direct** (`pre.prompt`) assemble les 5 champs en un prompt
   propre, mis à jour à chaque frappe.
7. Bouton « Copier le prompt » (presse-papiers avec fallback).
8. Bouton « Exporter » : télécharge le prompt en `.txt` (via `Blob` +
   `URL.createObjectURL` + lien `download`).
9. Chaque champ a un exemple pré-rempli (placeholder) et une aide contextuelle
   (`.exo`).

**État :** persistance optionnelle via `localStorage` (le prompt survit à la
fermeture) — **défaut : oui**, avec garde-fou (try/catch si localStorage
indisponible en mode fichier).

**Critères d'acceptation :**
- L'aperçu se met à jour en direct et assemble correctement les 5 ingrédients.
- « Copier » et « Exporter » fonctionnent hors ligne.
- Le prompt produit est utilisable tel quel dans un outil d'IA.

---

### #9 — Le budget de contexte *(Module 2)*

**Objectif pédagogique :** rendre tangible la fenêtre de contexte et l'oubli du
modèle.

**Emplacement :** extension du simulateur de tokens existant dans
`modules/module-2.html`.

**Comportement :**
1. L'apprenant choisit ce qu'il inclut dans une fenêtre de contexte limitée
   (cases à cocher : rapport, notes, historique, exemples…).
2. Une jauge `.sim-bar` montre la fenêtre qui se remplit.
3. Quand la fenêtre déborde, les éléments les plus anciens sont « oubliés »
   (grisés, marqués « hors contexte »).
4. Un panneau `.sim-pan` explique la conséquence (le modèle ne « voit » plus
   l'info oubliée → risque d'erreur).

**Critères d'acceptation :**
- La jauge reflète exactement la somme des éléments cochés.
- Le débordement grise les éléments les plus anciens dans l'ordre.
- Le panneau explique l'oubli en langage clair.

---

### #10 — Le choix en ligne / local *(Module 6)*

**Objectif pédagogique :** appliquer la grille de choix des outils (en ligne vs
local) à des cas concrets.

**Emplacement :** nouvelle section dans `modules/module-6.html`.

**Comportement :**
1. Affiche une tâche + des contraintes (sensibilité des données, connectivité,
   coût, besoin de collaboration).
2. L'apprenant choisit **En ligne** ou **Local**.
3. Feedback : le choix est-il adapté ? Pourquoi (données sensibles → local ;
   besoin de collaboration → en ligne ; etc.).
4. 6-8 cas, score final.

**Critères d'acceptation :**
- Chaque cas a une réponse justifiée par la grille de choix.
- Feedback cite les critères de la grille (module 6).

---

### #11 — L'empreinte interactive *(Module 8)*

**Objectif pédagogique :** estimer honnêtement l'empreinte (énergie, eau) selon
l'usage, avec les nuances du module 8.

**Emplacement :** extension du wizard existant dans `modules/module-8.html`.

**Comportement :**
1. Sliders (`.sim-row input[type=range]`) : fréquence d'usage, taille des
   requêtes, type d'outil.
2. Estimation en direct (énergie / eau) avec **fourchettes** et **caveats**
   explicites (« ordre de grandeur, très variable »).
3. Un panneau `.sim-pan` rappelle que les chiffres sont des ordres de grandeur
   et renvoie aux sources du module 8.

**Critères d'acceptation :**
- Les sliders mettent à jour l'estimation en direct.
- Les chiffres sont présentés en fourchettes avec caveats (pas de faux précis).
- Renvoie aux sources honnêtes du module 8.

---

## 3. Dépendances et ordre de livraison

```
#1 (radar tics)  ──┐
#2 (hallucinations)┼── indépendants, livrables en parallèle
#3 (compas)        │
#4 (tri)           ┘
#5 (scénarios)  ── dépend de la structure de branchement (pattern réutilisé par #6, #7)
#8 (constructeur) ── flagship, dépend de rien, priorité haute
#9, #10, #11 ── extensions de simulateurs existants, indépendants
```

**Recommandation :** livrer d'abord **#1 + #2** (valeur immédiate, effort faible),
puis **#8** (flagship), puis **#5** (et en dériver #6, #7), enfin **#9, #10, #11**.

---

## 4. Critères d'acceptation transverses

Pour chaque module livré :
- [ ] HTML auto-contenu, CSS inline, JS vanilla, aucune dépendance externe au runtime.
- [ ] Réutilise le design system Notion existant (pas de nouveau style divergent).
- [ ] Accessible : `aria-label` sur les contrôles, focus visible, `aria-live` sur les résultats.
- [ ] Imprimable : état statique lisible sans interaction.
- [ ] Vérifié avec le harnais Playwright local : rendu light, interaction OK, aucun `console.error`, capture d'écran.
- [ ] Lié depuis la page module concernée (et la boîte à outils si page dédiée).
- [ ] Commit + push sur `origin/main` (branche `main`), message de commit descriptif.

---

## 5. Fichiers à créer / modifier (estimation)

| Fichier | Action |
|---|---|
| `modules/module-7.html` | + sections #1, #2, #4 |
| `modules/module-5.html` | + section #3 |
| `modules/module-4.html` | + section #6 |
| `modules/module-3.html` | + section #7 |
| `modules/module-2.html` | + section #9 (extension simulateur) |
| `modules/module-6.html` | + section #10 |
| `modules/module-8.html` | + section #11 (extension wizard) |
| `ressources/scenarios.html` | **nouveau** — #5 |
| `ressources/constructeur-prompt.html` | **nouveau** — #8 |
| `index.html` / `parcours.html` | liens vers les nouvelles pages ressources |
| `ressources/boite-outils.html` | lien vers le constructeur de prompt |

---

## 6. Risques et points à trancher

1. **Presse-papiers hors ligne** : `navigator.clipboard` peut échouer en mode
   `file://`. Toujours prévoir le fallback `document.execCommand('copy')` et un
   message de confirmation visible.
2. **`localStorage` en mode fichier** : peut être indisponible. Envelopper dans
   `try/catch` et dégrader proprement (le constructeur #8 fonctionne sans
   persistance).
3. **Longueur des pages** : module-7 et module-5 risquent de devenir très longs
   avec plusieurs sections. Si > ~2 écrans de contenu interactif, extraire vers
   une page dédiée et lier. **Décision à l'implémentation.**
4. **Drag & drop** : moins fiable et moins accessible que le clic. Utiliser le
   clic par défaut (#4).
5. **Chiffres d'empreinte (#11)** : ne jamais donner de faux précis — toujours
   des fourchettes + caveats, conformément à l'honnêteté du module 8.
