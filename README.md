# PasseTonGalopDabord

*Tu veux sauter ? Passe ton Galop d'abord.*

### ▶ [Jouer](https://tarraschk.github.io/PasseTonGalopDabord/)

[![Un cheval et son cavalier au-dessus d'un oxer](icones/apercu.jpg)](https://tarraschk.github.io/PasseTonGalopDabord/)

Un jeu en 3D pour réviser la théorie des Galops d'équitation, du Galop 1 au Galop 7. Il se joue dans le navigateur, sur téléphone comme sur ordinateur, sans compte ni installation.

## La règle du jeu

1. **S'entraîner.** Dix obstacles : des parties du cheval et du matériel à trouver, à nommer ou à placer sur un modèle 3D, et des questions de théorie. Une erreur fait tomber une barre.
2. **Passer l'examen.** Vingt questions, toutes du niveau choisi. Avec 16 bonnes réponses, le Galop est validé.
3. **Sauter.** Chaque Galop validé ouvre un parcours d'obstacles et donne une robe au cheval. On touche l'écran (ou la barre d'espace) à la bonne distance ; une barre coûte 4 points, un refus aussi, et 20 points en cross.

Dix-neuf ateliers en 3D restent ouverts à tout moment : corps, selle, filet, licol, pied, pansage, robes, carrière, allures, squelette, muscles, mors, bride, protections, enrênements, obstacles, travail sur deux pistes, aplombs, et équiper le cheval.

## D'où viennent les questions

Le découpage par niveau suit le [programme officiel des Galops 1 à 7](https://www.ffe.com/system/files/cavalier/documents/pdf/PROGRAMME_OFFICIEL_GALOPS_CAVALIER_1a7_PAR_MODULE.pdf). La fédération ne publie pas de liste de questions : celles du jeu ont été écrites à partir de ce programme, et n'ont pas encore été relues par un enseignant d'équitation. En cas de doute, ton moniteur a raison.

Une erreur ? [Ouvre un ticket](https://github.com/tarraschk/PasseTonGalopDabord/issues/new).

## Pour modifier le jeu

Le site est statique et ne dépend d'aucun service extérieur. Les progrès restent dans le navigateur du joueur, et le jeu fonctionne hors connexion après une première visite.

```sh
python3 -m http.server        # puis http://localhost:8000
python3 assembler.py          # après une modification dans src/
```

| Dossier | Contenu |
| --- | --- |
| `src/` | Le code et les textes. `quiz.js` et `haut.js` contiennent les questions, `data.js` et `data2.js` les parties et les définitions, `saut.js` les parcours d'obstacles, `scene.js` la 3D, `app.js` les écrans |
| `index.html`, `style.css`, `jeu.js`, `sw.js` | Produits par `assembler.py` : ne pas les modifier à la main |
| `modeles/` | Les maillages 3D |
| `sculpture/` | Les scripts Python qui fabriquent ces maillages (numpy, scipy, scikit-image, fast-simplification). Par exemple `python3 sculpture/cavalier.py` |
| `lib/`, `polices/` | three.js 0.170 (licence MIT) et Sofia Sans (licence SIL OFL 1.1) |

## Mentions

Jeu indépendant, non affilié à la Fédération française d'équitation. Galop® est une marque de la FFE, citée ici pour dire à quoi le jeu prépare. Un Galop validé dans le jeu ne donne aucun diplôme.
