# Passe ton Galop d’abord

[**Jouer dans le navigateur**](https://tarraschk.github.io/PasseTonGalopDabord/)

[![Portrait d’un cheval bai](icones/apercu.jpg)](https://tarraschk.github.io/PasseTonGalopDabord/)

Du Galop 1 au Galop 7, révise en quelques minutes sur téléphone ou ordinateur. Tu peux choisir directement ton niveau et reprendre une leçon interrompue.

La [banque de 1 439 QCM](https://tarraschk.github.io/PasseTonGalopDabord/#questions) propose au moins 200 questions par Galop. Recherche un mot-clé, filtre par niveau ou type de réponse et ouvre la question de ton choix. [Voir les thèmes, les effectifs et les sources](REFERENTIEL.md).

## Comment ça marche

- **Apprendre** rassemble huit leçons de cinq questions par Galop. Quatre bonnes réponses valident la leçon.
- **Réviser** reprend les erreurs, puis espace les rappels après les réussites. Les intervalles passent à 1, 3, 7, 14 et 30 jours.
- **Ateliers 3D** propose 19 thèmes. Repère les os, choisis un outil de pansage, équipe le cheval ou observe une allure temps par temps. Sans WebGL, le jeu adapte les leçons et propose 15 ateliers.
- **Examens** propose un examen blanc par Galop. Un score de 16/20 débloque une robe dans ton écurie.

Les QCM à choix multiples indiquent combien de réponses sélectionner. La moitié des propositions sont exactes. Tu peux modifier ta sélection avant de valider. [Essayer la question sur les martingales](https://tarraschk.github.io/PasseTonGalopDabord/#qcm/o:yszowc).

Les leçons privilégient les notions encore inédites. Deux tirages consécutifs de la même leçon, du quiz express ou du même examen évitent les identifiants de la série précédente. Le mode Réviser te propose en priorité les erreurs, même récentes.

Choisis ton objectif quotidien de 10, 20 ou 40 XP en touchant le compteur. Retrouve tes réussites et les robes de ton cheval dans « Mon écurie ».

Le jeu fonctionne sans compte. Les progrès sont enregistrés dans le navigateur et conservés lors d’une mise à jour à la même adresse. Ils ne se synchronisent pas entre appareils ou sites. Une fois les ressources téléchargées et mises en cache, le jeu peut fonctionner hors connexion.

## D’où viennent les questions ?

Le découpage s’inspire du [programme officiel des Galops 1 à 7](https://www.ffe.com/system/files/cavalier/documents/pdf/PROGRAMME_OFFICIEL_GALOPS_CAVALIER_1a7_PAR_MODULE.pdf). Les questions du jeu restent à faire relire par un enseignant d’équitation. [Signaler une erreur](https://github.com/tarraschk/PasseTonGalopDabord/issues/new).

Le jeu est indépendant de la Fédération française d’équitation. Galop® est une marque de la FFE. Les examens du jeu ne délivrent aucun diplôme.

## Développement

Le site statique est prêt pour GitHub Pages à la racine du dépôt. Pour le tester, exécuter les commandes ci-dessous puis ouvrir [localhost](http://127.0.0.1:8000/).

```sh
python3 assembler.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Modifier les sources dans `src/` puis relancer `python3 assembler.py`. Versionner ensemble les sources et les fichiers générés `index.html`, `style.css`, `jeu.js` et `sw.js`. La version du cache dépend du contenu des fichiers servis.

| Sources | Rôle |
| --- | --- |
| `ecole.js` et `ecole.css` | Accueil, navigation, parcours et écurie |
| `lecons.js` et `progres.js` | Composition des séances, progression et rappels |
| `data.js`, `data2.js`, `quiz.js` et `haut.js` | Repères, définitions et banque de questions |
| `g1.txt` à `g7.txt` | 1 155 questions complémentaires classées par leçon |
| `app.js`, `scene.js`, `pansage.js` et `secours.js` | Interactions, rendu, soins et mode sans WebGL |

Chaque ligne d’un fichier de niveau contient sept champs séparés par des barres verticales. Respecter l’ordre suivant.

```text
numéro de leçon|thème|énoncé|bonne réponse|distracteur 1|distracteur 2|explication
```

Pour les choix multiples, les champs des réponses dans `haut.js` sont deux listes de même taille. La consigne, le compteur et la correction utilisent ces listes. Le septième champ facultatif conserve l’identifiant d’une question reformulée pour que sa progression soit préservée.

### Tests

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/lecons.py
python3 tests/autres.py
for suite in progres ateliers squelette; do
  python3 "tests/$suite.py"
  SANS_WEBGL=1 python3 "tests/$suite.py"
done
```

La variable `CHROMIUM` permet de choisir un exécutable local. Les tests travaillent sur des copies temporaires.

### Modèles et décor

Les maillages chargés par le jeu sont dans `modeles/`. Les scripts de `sculpture/` permettent notamment de créer une scène Blender modifiable et de rendre le panorama. La scène Blender ne se synchronise pas automatiquement avec les maillages du jeu.

```sh
blender -b -t 4 --factory-startup -P sculpture/haras.py -- ../rendus atelier
blender -b -t 4 --factory-startup -P sculpture/haras.py -- ../rendus panorama
```

Les bibliothèques et polices sont locales. Three.js 0.170 est sous licence MIT et les polices Sofia Sans et Cormorant Garamond sont sous licence SIL OFL 1.1.
