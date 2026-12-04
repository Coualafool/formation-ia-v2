# L'IA en conscience — formation v2

Site pédagogique autonome (14 pages HTML, zéro dépendance externe) conçu pour les agents communaux, les CPAS, le social, l'éducation et l'action publique. Il est né de l'audit critique complet d'une formation d'une journée existante pour ce public : 24 manques identifiés, 10 aspects essentiels de l'IA non couverts, 8 pistes d'amélioration pour un public débutant — puis de la construction d'une version qui comble ces manques.

Public : agents communaux et CPAS, social, éducation, action publique. Sans prérequis technique.

## Arborescence

```
index.html                  page d'accueil (promesses 8/8, grille des modules)
parcours.html               déroulé de la journée (je fais → on fait → vous faites, fair, J+30)
modules/                    les 8 modules de la formation
  module-1.html               Lundi matin : 3 tâches réelles + réassurance
  module-2.html               Ce qui se passe vraiment dans un modèle
  module-3.html               Le cadre : AI Act, RGPD, responsabilité
  module-4.html               Sécurité : liste noire, injection, deepfakes
  module-5.html               Bien prompter : 5 ingrédients, 7 astuces
  module-6.html               Outils & harness : grille de choix, RAG, Python
  module-7.html               L'œil critique : rituel, tics, benchmarks
  module-8.html               Empreinte écologique & discernement
ressources/
  boite-outils.html         fiche A4, liste noire, politique d'usage, 6 templates
  glossaire.html            30 termes liés depuis tous les modules
  prompts-qui-echouent.html   galerie de 10 prompts qui ratent, diagnostiqués et refaits
  affiche-a3.html             affiche murale A3 paysage à imprimer (ingrédients, liste noire, rituel)
exercices/
  exemple-audit.txt         extrait d'audit énergétique (synthèse — modules 1 et 5)
  exemple-reunion.txt       notes brutes de réunion (relevé de décisions — module 5)
docs/
  CHROME.md                 spec de design commune aux pages (pour étendre le site)
```

## Utiliser

Ouvrir `index.html` dans un navigateur — tout fonctionne hors ligne et s'imprime (les pages de `ressources/` sont prévues pour l'impression).

## Contenu — vérifié

Chiffres écologiques donnés en ordres de grandeur sourcés avec incertitudes ; mentions réglementaires (AI Act, RGPD) présentées comme repères à confirmer, non comme conseil juridique. Contenu rédigé en décembre 2026.
