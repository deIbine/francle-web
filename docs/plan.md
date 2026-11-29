# Francle web : le plan

Décidé le 14 octobre 2026, à la fin de la Phase 6 du projet Java [deIbine/francle](https://github.com/deIbine/francle).
Ce document sert de point de départ à chaque nouvelle conversation : voir d'abord « Où on en est » plus bas.

## L'objectif

Un **nouveau projet**, dans un **nouveau dépôt** (`deIbine/francle-web`, public), avec un **nouveau code**, pour qu'à la
fin **tout le monde puisse jouer à Francle en ligne**. L'inspiration principale est **Worldle**, dont on s'inspire
largement.

Le projet Java `deIbine/francle` (version de bureau, Swing) a servi de **modèle pour les règles et les données** :
régions, indices, distance, direction, proximité, région du jour, angle de rotation, et les valeurs de ses tests.
**Depuis le 23 octobre 2026, les deux projets sont séparés** (web.7.13) : le Java n'est plus qu'un **outil de
comparaison** (voir « Le projet Java, outil de comparaison » à la fin). Rien ne se reporte plus d'un projet à
l'autre, et le web n'a plus à rester égal au Java.

## Worldle, la source d'inspiration

- Le dépôt d'origine `teuteuf/worldle` n'est plus public. Le code complet se trouve sur
  [markgalassi/worldle](https://github.com/markgalassi/worldle) : c'est la version de février 2022, sous **licence MIT**
  (« Copyright (c) 2022 teuteuf »). On peut le lire et s'en inspirer ; si on en reprend des morceaux, on garde cette
  mention de copyright.
- **Technique** : React 17 et TypeScript (create-react-app, aujourd'hui abandonné), Tailwind, i18next (langues),
  seedrandom, luxon (dates), geolib, react-autosuggest, `localStorage`, PWA.
- **Aucun serveur** : c'est un site statique. Le pays du jour **et** l'angle de rotation sont calculés dans le
  navigateur à partir de la date (hasard à graine fixe, comme `RegionDuJour` dans le projet Java). Les essais, les
  statistiques et les réglages sont gardés dans le navigateur (`localStorage`).
- **Fonctions** : 6 essais, 16 directions, pourcentage de proximité, partage du résultat en carrés 🟩🟨⬜
  (« #Worldle #n 3/6 », avec un emoji pour les modes difficiles), mode rotation 🌀, mode image cachée 🙈, thème,
  km ou miles, statistiques, une image SVG par pays.
- Fichiers à étudier : `src/hooks/useCountry.ts` (pays et angle du jour, mise à l'échelle de l'image tournée),
  `src/domain/geography.ts` (proximité, carrés de partage, distances), `src/hooks/useGuesses.ts` (essais en
  `localStorage`), `src/components/Share.tsx` (texte de partage), `src/components/` et `src/hooks/` en général.

## Les décisions (toutes validées par l'utilisateur)

| Sujet | Décision |
|---|---|
| Technologie | **TypeScript, comme Worldle**, site statique sans serveur. Le Java ne sert que de référence. |
| Code de Worldle | **Réécrire en s'en inspirant**, avec des outils actuels, en suivant son organisation et ses idées. Mention MIT de teuteuf si on reprend des morceaux. |
| Outils | **Vite + React + TypeScript**, tests avec **Vitest**, mise en ligne sur **GitHub Pages** par **GitHub Actions** (adresse prévue : `https://deibine.github.io/francle-web/`). |
| Mise en forme | **Tailwind** (décidé à web.2), avec les couleurs du jeu Java déclarées dans `@theme` (`src/index.css`). |
| Textes de l'écran | Tous dans **`src/textes.ts`** dès web.2, pour que web.5 n'ait plus qu'à ajouter l'anglais. |
| Images | **SVG**, générées par un script **Python** à partir des contours officiels (`outils/generer_images.py`, adapté du Java ; il écrit le SVG lui-même, sans bibliothèque). La carte de fin est **un seul fichier de contours par époque**, dessiné par React, avec l'outre-mer en encadrés. |
| Partie du jour | Les **18 nouvelles régions** (depuis 2016), la même pour tout le monde. |
| Partie libre | Les **deux époques**, au choix : anciennes régions ou nouvelles régions. **Deux onglets** en haut, « Partie du jour » et « Partie libre ». La partie libre n'est **ni sauvegardée, ni comptée, ni partageable** : c'est de l'entraînement (décidé avant web.4). |
| Essais | **6**, comme Worldle (le Java en a 5). |
| Partage | Le résultat en **carrés emoji**, avec un bouton pour le copier, et le **menu de partage du téléphone** quand il existe (Web Share). **Pas d'indices** dans le texte partagé (décidé à web.3). |
| Statistiques | Calculées à partir de l'historique des parties. Une **série** demande des **jours consécutifs** : un jour sauté la remet à zéro (décidé à web.3). |
| Fin de partie et statistiques | Dans une **fenêtre** par-dessus le jeu (`<dialog>`), comme Worldle (décidé à web.3). |
| Indices | **On les garde** (superficie, spécialité, personnalité, capitale) : c'est la particularité de Francle. **Plus un 5e, le monument** (décidé à web.1), révélé après le 5e essai raté. |
| Région du jour | **Reprise du Java** (même hasard, même premier jour, le 13 octobre 2026), puis **figée** dans `reference.json` depuis la séparation des deux projets (web.7.13) : elle ne doit pas changer pour les joueurs. Le jour change **à minuit chez le joueur** (décidé à web.1). |
| Langues | **Français et anglais**, au choix du joueur. Au premier passage, la **langue du navigateur** ; un **bouton FR / EN visible** dans l'en-tête ; les traductions dans **`textes.ts`**, sans bibliothèque ; une **seule adresse** pour les deux langues ; le texte de partage est traduit (« #Francle #12 3/6 » en anglais) (décidé avant web.4). |
| Réglages | Une fenêtre **⚙️**, gardée dans le navigateur. **Thème** : automatique (celui du système) par défaut, ou clair, ou sombre. **Unité** : km par défaut en français, **miles par défaut en anglais** ; l'unité suit la langue tant que le joueur ne l'a pas choisie lui-même, ensuite son choix l'emporte (décidé avant web.4). |
| Modes difficiles 🌀 🙈 | Fixés **au premier essai** : un changement en cours de partie ne compte que pour la partie suivante, pour que l'emoji du partage dise vrai. Rotation : l'angle du jour en partie du jour, un **angle au hasard** en partie libre (décidé avant web.4). |
| Noms en anglais | Noms des régions **et** indices traduits (Brittany, Normandy, Corsica, Burgundy…). À la saisie, on **accepte les deux** noms, quelle que soit la langue. Le tableau des traductions a été relu avant web.4. À faire à web.5 : Mayotte, « le matsidza » devient **« le mataba »** et Taambati Moussa devient **Zéna M'Déré** ; Nouvelle-Aquitaine, Jacques Ellul devient **Montaigne** ; en anglais, **plus d'explications entre parenthèses** (« matelote », pas « matelote (fish stewed in wine) »). Le web s'écarte alors du Java sur ces indices. |
| Finitions | « **Comment jouer** » ouvert à la première visite, puis par un bouton ❓ ; **vérification automatique de l'accessibilité** (axe) dans les tests ; **crédits** en bas de page (contours IGN/Etalab, inspiration Worldle, lien vers le code) ; **README en français** ; **aucune statistique de visite** ; icône : la France en bleu Francle ; **pas de jeu installable** pour l'instant (décidé avant web.4). |
| Nom de domaine | Un domaine à soi, **à web.8** (proposé : `francle.fr`, libre le 14 octobre 2026), acheté par l'utilisateur avant de commencer web.8. Le chemin de base `/francle-web/` deviendra `/` (décidé avant web.4). |
| Directions | **8** (comme Francle), pas 16 : les distances sont courtes en France. Affichées en **emoji** (⬆️ ↗️ … 🎉), dans le tableau comme dans le partage (décidé à web.2). |
| Abandon | Un bouton **Abandonner**, avec confirmation (web.2). Une partie abandonnée compte comme une **défaite** dans les statistiques (web.3). |
| Région déjà proposée | Refusée avec un message, **sans coûter d’essai** (décidé à web.2). |
| Proximité | La **formule de Francle** (pensée pour la France). Celle de Worldle, rapportée au tour de la Terre, donnerait 95 à 100 % partout. |
| Mode « image cachée » 🙈 | La case « Silhouette de la région » de Francle devient ce mode, avec son emoji dans le partage (comme 🌀 pour la rotation). |
| Licence | **MIT**, comme Worldle : « Copyright (c) 2026 deIbine », plus la mention « Copyright (c) 2022 teuteuf » pour ce qui s'inspire de Worldle (décidé avant web.4). |
| Mode de travail | **Claude code et explique** ; des **leçons** dans `docs/lecons.md` (format pourquoi / comment le faire / comment le penser), y compris pour les notions web (HTML, CSS, React, navigateur). |
| Git | **Itératif, une PR par étape.** |
| Liste des régions | Reprise du Java (menu « Liste des régions », Ctrl+L). Un **bouton dans l'en-tête** ouvre la liste ; elle montre les régions **du mode joué** (les 18 nouvelles en partie du jour, l'époque choisie en partie libre) ; **cliquer un nom le propose** ; un **réglage** permet de masquer le bouton Bouton **📃** à droite de l'en-tête, liste dans une fenêtre `<dialog>`, bouton affiché par défaut, régions déjà proposées barrées, plus rien ne se propose quand la partie est finie (décidé le 16 octobre 2026, fait à web.6.3). |

## Le découpage en étapes (une PR par étape)

0. **web.0 Le projet en ligne** : créer le dépôt `francle-web`, le projet Vite + React + TypeScript, les tests,
   la CI, et la mise en ligne automatique d'une page « Francle arrive bientôt ». On met en ligne dès le début :
   chaque étape est ensuite visible par tous.
1. **web.1 Les données et les règles** : régions (indices, coordonnées, noms français et anglais), distance,
   direction (8), proximité, région du jour, angle. Sans affichage, avec des tests qui reprennent les valeurs du Java
   (mêmes résultats).
2. **web.2 Un jeu jouable** : silhouette, saisie avec suggestions, 6 essais, tableau (distance, flèche, proximité),
   indices, carte de fin. Partie du jour seulement.
3. **web.3 La partie du jour complète** : reprise après fermeture de la page (`localStorage`), statistiques,
   partage en carrés 🟩🟨⬜, compte à rebours jusqu'à la région suivante.
4. **web.4 Les réglages et la partie libre** : thème sombre, km ou miles, rotation 🌀, image cachée 🙈, partie libre
   avec le choix de l'époque.
5. **web.5 L'anglais** : tous les textes en deux langues, au choix du joueur.
6. **web.6 Les finitions** : affichage mobile, accessibilité (clavier, lecteurs d'écran), « comment jouer », README,
   licence.
7. ✅ **web.7 Le bonus des départements** : après chaque victoire (partie du jour et partie libre), faire deviner tous
   les départements de la région trouvée (décidé le 16 octobre 2026, étendu à la partie libre le 17 octobre 2026,
   détail plus bas dans « Le bonus des départements »).
   **web.7.5 à web.7.7 Le bonus revu**, après les retours des joueurs : le bonus juste après la victoire, et un
   mode C « cliquer un département, puis écrire son nom » (décidé le 17 octobre 2026, détail plus bas dans « Le
   bonus revu »). Avant web.8.
   **web.7.14 Le bonus simplifié** : la liste 📃 et les suggestions limitées aux départements de la région, les 101
   en option « version difficile » (décidé le 23 octobre 2026, détail plus bas dans « Le bonus simplifié »).
8. **web.8 Le domaine et le défi** (ancien web.7, renuméroté le 16 octobre 2026) : d'abord le nom de domaine, puis le défi (un lien à envoyer à un ami pour lui
   faire deviner une région). Pas d'archives des jours passés (décidé avant web.4).
9. **web.9 Les statistiques des joueurs** (idée du 14 novembre 2026, décisions validées le même jour, rien de
   commencé) : se comparer aux autres joueurs, en trois sous-phases empilées : web.9.1 sans serveur (statistiques plus
   riches, score Francle sur 10 points, comparaison par un lien), web.9.2 des chiffres anonymes pour tous (un serveur
   Cloudflare Workers + D1, dans `serveur/` du même dépôt), web.9.3 des ligues entre amis et un classement public
   protégé. Détail plus bas dans « Les statistiques des joueurs (web.9) ».

## Où on en est (mis à jour le 29 novembre 2026 : web.9.7 en ligne, points recalculés, web.9.7.3)

**Le 29 novembre 2026** (détail : « Les améliorations du 28 novembre 2026 (web.9.7) », et sa sous-section « La CI
bloquée, et le lancement à la main ») :

- **GitHub Actions est reparti** (réactivé pour le compte, après la suspension du 28 novembre) ; la CI lancée à la main
  sur la branche de la PR #108 est passée au vert, sans rien publier (hors `main`, comme prévu).
- **La PR #108 (web.9.7.1) est fusionnée** (squash `182f49e`) : la CI de `main` est partie d'elle-même, et a tout
  publié : le site, la migration 0005, le Worker, puis **le recalcul unique** : « Parties anonymes : 87 lues, 86 à
  recalculer. Parties des profils : 87 lues, 86 à recalculer. Recalcul « bareme-web-9-7 » fait : 172 parties
  recalculées. »
- **L'étiquette `web-9.7`** est posée sur `182f49e` ; la branche de #108 est supprimée.
- **web.9.7.2 (cette PR de notes) retire l'étape du recalcul** de la CI : il ne se refera plus, et le témoin de la base
  l'empêcherait de toute façon. **web.9.7.4** retire aussi le script (`serveur/src/recalcul.ts`, `recalculer.ts` et
  leurs tests) : il reste dans l'historique de git, à l'étiquette `web-9.7`. La table témoin `recalculs` (migration
  0005) reste dans la base : une migration appliquée ne se retire pas.
- Le classement public, au nouveau barème : octobre, Daronne 77, Daron 50, Saulé 45 ; novembre, Daron 213, Daronne
  206, Saulé 31. L'ordre n'a pas changé (les totaux montent : le barème donne plus pour une victoire).
- **web.9.7.3** : un test instable vu en CI (la suppression du profil) cachait un vrai défaut : un refus du serveur
  (401) pour un ANCIEN code faisait oublier le profil ACTUEL. Corrigé (voir « Un refus qui arrive en retard » plus
  bas).


### À faire sur le PC (rien depuis le 9 novembre 2026)

Depuis le 19 octobre 2026, le travail se fait aussi **dans le cloud** (Claude Code sur le web, sans le PC). Là-bas,
Claude peut coder, tester, ouvrir et fusionner les PR (le site est alors publié comme d'habitude), mais **ni poser
d'étiquette, ni supprimer de branche** : le serveur intermédiaire du cloud refuse ces envois (erreur 403), et les
outils GitHub du cloud ne savent pas le faire. Les branches du cloud s'appelaient `ccr-8009fd8d-mbx5ca` en
octobre ; celle du 9 novembre 2026 s'appelle `ccr-0e77e25d-9vys80` (le nom change d'une session à l'autre).

**À la première conversation sur le PC, avant de commencer quoi que ce soit d'autre**, faire cette liste, puis la
vider ici (par une petite PR). **Chaque PR fusionnée depuis le cloud y ajoute ses lignes.**

**La liste** : vide.

**Fait sur le PC le 9 novembre 2026**, par Claude Code, sur le départ de l'utilisateur (« Tu peux commencer ») :
`git fetch --all --prune` (`main` à `1209d38`, aucune PR ouverte) ; vérifié que `1209d38` est sur `main` et que la
branche du cloud a le même arbre (`git diff --stat` vide) ; **étiquette `web-7.20.0`** posée sur `1209d38` et
envoyée ; **branche `ccr-0e77e25d-9vys80` supprimée** sur GitHub (il n'y reste que `main`). Liste vidée par la PR
web.7.20.0.1 (sans étiquette : ce ne sont que des notes).

Comment s'en servir : chaque ligne est une commande exacte, avec le commit visé
(`git tag -a <nom> -m "<message>" <commit>`, puis `git push origin <nom>` ; `git push origin --delete <branche>`).
Sur le PC, Claude lance tout lui-même (l'utilisateur ne lance aucune commande, décidé le 19 octobre 2026), vérifie,
puis vide la liste par une petite PR.

**Fait sur le PC le 23 octobre 2026** (un jour avant le retour prévu), par Claude Code, à la demande de l'utilisateur
(« Lance l'étape 1 et enregistre bien tout ce que tu fais ») :

1. `git fetch --all --prune` : déjà à jour (`main` à `bc6c0d7`), aucune PR ouverte.
2. Vérifié avant d'agir : les commits visés (`19493b1`, `24e3ff1`, `c86d891`) sont bien sur `main`
   (`git merge-base --is-ancestor <commit> origin/main`), et la branche du cloud a le même arbre que `main`
   (`git diff --stat origin/main origin/ccr-8009fd8d-mbx5ca` vide) : la supprimer ne perd rien.
3. **Étiquettes posées et envoyées** : `web-7.12.0` (`19493b1`), `web-7.12.0.1` (`24e3ff1`), `web-7.12` (`c86d891`).
4. **Branche du cloud `ccr-8009fd8d-mbx5ca`** : la suppression a d'abord été bloquée par le contrôle de sécurité de
   Claude Code (action destructive), malgré l'autorisation notée ici ; l'utilisateur l'a confirmée dans la
   conversation. Au second essai, GitHub a répondu « remote ref does not exist » : `git ls-remote --heads origin` ne
   montre plus que `main`. Elle avait été supprimée entre-temps (elle existait encore au `fetch` du début), sans doute
   par une autre session Claude ; non confirmé. Références locales nettoyées par `git fetch --prune`.
5. Branches locales : il ne reste que `main` et les branches des dossiers de travail des sessions Claude
   (`claude/…`, une par session, rattachées à un `git worktree`) ; elles ne sont pas supprimées tant que leur session
   peut s'en servir.
6. **Tests** : `npm ci`, puis `npm test`. Le premier passage, juste après l'installation : 3 échecs sur 297, en
   116 s au lieu d'environ 36 (sans doute des délais dépassés : fichiers pas encore en cache, antivirus sur les
   nouveaux fichiers de `node_modules`). Deux passages suivants : **297 sur 297**, en 36 et 37 s. `npm run lint` et
   `npm run build` passent.
7. Cette section vidée par une petite PR (web.7.12.3, #39, sans étiquette : ce ne sont que des notes). Ce fut la
   dernière fois que le ménage se fit aussi dans le dépôt Java : les deux projets sont séparés depuis (web.7.13).

Les PR de notes (#37, #38, #39) n'ont pas d'étiquette : ce ne sont pas des
étapes. Pour le commit d'une PR fusionnée : `git log --oneline -10` sur `main`, ou la page de la PR sur GitHub.

**Faites : web.0 à web.7, le bonus revu (web.7.5 à web.7.7), les corrections du 18 octobre 2026 (web.7.8 à
web.7.11) et la liste des départements (web.7.12, le 19 octobre 2026, depuis le cloud), puis la séparation d'avec le Java
(web.7.13, le 23 octobre 2026), le bonus simplifié (web.7.14, le même jour) et la carte de fin en couleur
(web.7.15, le même jour).** Le bonus des départements est en ligne depuis le
17 octobre 2026 : quatre PR (#17 à #20), étiquettes `web-7.1` à `web-7.4` et `web-7` (détail plus bas dans « Le bonus
des départements »). **Le bonus revu**, décidé le même jour après les retours des joueurs, est en ligne lui aussi :
trois PR empilées (#24, #25, #26), fusionnées en squash le 17 octobre 2026 sur l'accord de l'utilisateur (sans test
en local de sa part), étiquettes `web-7.5`, `web-7.6`, `web-7.7` (détail plus bas dans « Le bonus revu »). Prochaine
étape : **web.8 Le domaine et le défi**, dont le découpage reste à valider (l'utilisateur doit d'abord acheter le nom
de domaine). **Web.8 est repoussé** (décidé le 18 octobre 2026) : l'utilisateur n'achète pas de domaine pour
l'instant. En attendant, **les corrections relevées le 18 octobre 2026** (section du même nom plus bas), découpées et
décidées le même jour, sont codées et en ligne le même jour aussi : quatre PR empilées (#29 à #32), fusionnées en
squash le 18 octobre 2026 sur l'accord de l'utilisateur, étiquettes `web-7.8` à `web-7.11` (voir « Pour reprendre »).

- **web.0** (PR #1, étiquette `web-0`) : dépôt public `deIbine/francle-web`, Vite + React + TypeScript, Vitest, lint
  oxlint, CI `.github/workflows/ci.yml` (tâche `verifier` sur chaque PR et sur `main`, tâche `publier` vers GitHub
  Pages après chaque fusion). Le site est en ligne : https://deibine.github.io/francle-web/ (le jeu complet depuis
  web.6).
- **web.1** (PR #2, étiquette `web-1`) : tout le domaine dans `src/domaine/`, sans affichage :
  - `regions.ts` (35 régions, noms et indices FR/EN, 5e indice « monument »), `recherche.ts` (saisie, suggestions,
    noms FR et EN acceptés), `geographie.ts` (distance, 8 directions, proximité), `partie.ts` (6 essais, valeurs non
    modifiables : `proposer(partie, saisie)` renvoie une nouvelle partie), `hasardJava.ts` + `regionDuJour.ts`
    (région et angle du jour repris du Java, minuit chez le joueur) ;
  - 98 tests, dont `reference-java.test.ts` qui comparait tout au fichier `reference-java.json` produit par
    `outils/ReferenceJava.java` (à web.7.13 : renommés `reference.test.ts` et `reference.json`, valeurs figées
    propres au site, outil supprimé).
- **web.2** (PR #3, étiquette `web-2`) : le jeu jouable, partie du jour seulement, sans sauvegarde.
  - `outils/generer_images.py` produit `src/images/regions/<id>.svg` (36 silhouettes, dont `defaut.svg` pour le mode
    image cachée) et `src/images/cartes/<mode>.json` (contours pour la carte de fin). Les contours sources
    (gregoiredavid/france-geojson, licence ouverte Etalab) ne sont pas dans le dépôt : les télécharger à part.
  - `src/App.tsx` garde la partie (`useState`) ; composants dans `src/composants/` : `Silhouette`, `Saisie`
    (combobox accessible), `TableauEssais`, `Indices`, `FinDePartie`, `CarteFrance`. Textes dans `src/textes.ts`.
  - Tests de composants avec Testing Library et `user-event` (`src/preparationTests.ts` vide la page entre deux tests).
- **web.3** (PR #4, étiquette `web-3`) : la partie du jour complète.
  - `src/sauvegarde.ts` : les parties du jour dans `localStorage` (clé `francle.parties-du-jour.v1`, numéro du jour
    -> régions proposées et état), rejouées avec `proposer()` au retour.
  - `src/domaine/statistiques.ts` (déduites de l'historique, série = jours consécutifs gagnés), `partage.ts`
    (« #Francle n° 12 3/6 », carrés inspirés de Worldle, MIT), `temps.ts` (minuit suivant, durée).
  - `App` ne garde que le jour et affiche `<Jeu key={numero}>` : à minuit, un nouveau `Jeu` repart de zéro.
    `Jeu.tsx` garde la partie ; fenêtre `<dialog>` (`Fenetre`) pour les résultats et les statistiques (bouton 📊),
    `Partager` (menu du téléphone ou presse-papiers), `CompteARebours`.
- **web.4** (PR #5, étiquette `web-4`) : les réglages et la partie libre.
  - `src/reglages.ts` : réglages dans `localStorage` (clé `francle.reglages.v1` : thème, unité, rotation, image
    cachée), `useReglages()`, `useTheme()` (classe `dark` sur `<html>`) ; un script dans `index.html` applique le
    thème avant l'affichage. Couleurs par rôles dans `src/index.css` (`bg-fond`, `text-discret`, `bg-surface`…).
  - `App.tsx` : en-tête (⚙️, titre, 📊), onglets « Partie du jour » / « Partie libre » (les deux restent montés).
    `composants/Plateau.tsx` : le plateau commun. `PartieDuJour.tsx` (ancien `Jeu.tsx`) et `PartieLibre.tsx`.
  - Modes difficiles fixés au premier essai, sauvegardés avec la partie du jour (champ `modes`) et montrés dans le
    partage (« #Francle n° 12 3/6 🌀🙈 »).
- **web.5** (PR #6, étiquette `web-5`) : l'anglais.
  - `src/textes.ts` : `TEXTES.fr` et `TEXTES.en` (type `Textes` déduit du français), `LangueContext`,
    `useLangue()`, `useTextes()`. Nombres avec `toLocaleString` (`fr-FR`, `en-GB`).
  - Réglages : `langue` (sinon celle du navigateur, `langueNavigateur()`), unité par défaut selon la langue
    (`uniteAffichee`). Bouton FR / EN dans l'en-tête ; `<html lang>` à jour (aussi dans le script de `index.html`).
  - Partage en anglais : « #Francle #12 3/6 ». Données corrigées : mataba, Zéna M'Déré, Montaigne, plus de
    parenthèses dans les indices anglais.
- **web.6** (PR #7, étiquette `web-6`) : les finitions.
  - « Comment jouer » (`composants/Aide.tsx`, bouton ❓), ouvert à la première visite (clé `francle.aide-vue.v1`) ;
    son exemple est calculé par les règles du jeu.
  - Bas de page (`composants/Credits.tsx`) : contours IGN/INSEE (Etalab), Worldle, code source, aucune donnée
    collectée. `LICENSE` (MIT, « Copyright (c) 2026 deIbine », mentions Worldle et Etalab). `README.md` en français.
  - Icône `public/favicon.svg` (la métropole en bleu Francle), produite par `outils/generer_images.py`, qui prend
    maintenant un troisième argument : `py outils/generer_images.py <contours> src/images public`.
  - Accessibilité : `axe-core` dans les tests (`src/Accessibilite.test.tsx`) ; contrastes vérifiés dans le
    navigateur, en clair et en sombre. Mobile : vérifié à 375 pixels ; espaces insécables dans les textes français.
- **Ce que web.8 doit faire** : (1) le nom de domaine, une fois acheté par l'utilisateur : `public/CNAME`, réglages
  DNS, domaine déclaré dans GitHub Pages, `base: '/'` dans `vite.config.ts`, `ADRESSE` dans `domaine/partage.ts`,
  liens du README ; (2) le défi : un lien à envoyer pour faire deviner une région choisie.
- **Relu et validé avant web.4** : les monuments et les traductions anglaises de `regions.ts` (corrections faites à
  web.5).
- **Encore à valider par l'utilisateur, en jouant** (signalé dans les PR #5 à #7) : en partie libre, changer
  d'époque commence aussitôt une nouvelle partie ; les textes anglais de l'interface, « Comment jouer » (FR et EN) et
  les crédits du bas de page (`src/textes.ts`) ; le thème sombre et l'affichage sur téléphone.
- **Correctif après web.6** (PR #9, étiquette `web-6.1`) : le jour change aussi quand la partie n'est pas finie,
  et quand la page revient à l'écran (`useJour` dans `App.tsx`) ; l'horloge des tests est arrêtée au 14 octobre 2026
  (`preparationTests.ts`), et `App` n'a plus de paramètre `date`. Les améliorations relevées en même temps sont
  plus bas, dans « Les améliorations à reprendre ».
- **Corrections rapides** (PR web.6.2, étiquette `web-6.2`) : Entrée joue la seule suggestion (`deviner()` dans
  `domaine/recherche.ts`, sinon « Plusieurs régions possibles ») ; confirmation avant de changer d'époque en partie
  libre ; partie du jour et réglages synchronisés entre onglets (évènement `storage`, `src/onglets.ts`) ; couleurs
  par rôle `danger` et `succes` ; la liste des suggestions reste dans la page, cachée.
- **La liste des régions** (PR web.6.3, étiquette `web-6.3`), reprise du Java : bouton 📃 dans l'en-tête (masquable
  dans ⚙️, réglage `liste`), fenêtre gardée par le plateau (`composants/ListeRegions.tsx`), régions du mode joué, un
  clic propose le nom. App garde un compteur de demandes par onglet (`demandeListe`), comme pour 📊. Sur téléphone, les
  boutons de l'en-tête sont plus serrés (`px-1`, `sm:px-2`) pour que le titre tienne sur une ligne.
- **Le bonus des départements** (PR #17 à #20, étiquettes `web-7.1` à `web-7.4`, et `web-7`) : voir « Le bonus des
  départements » plus bas. Les choix faits en route (listes « À valider » des PR) ont été acceptés tels quels.
- **Pour reprendre (mis à jour le 23 octobre 2026)** : sur le PC, Claude fait d'abord ce que liste « À faire sur le
  PC » plus haut, s'il y a quelque chose (l'utilisateur ne lance aucune commande) ; lire ce plan et `docs/lecons.md`, vérifier que `main` est à jour (`git pull`) et qu'aucune PR
  n'est restée ouverte (sur GitHub, onglet « Pull requests »). La suite :
  - **Les corrections relevées le 18 octobre 2026** (section du même nom plus bas) : **faites et en ligne**, quatre
    PR empilées fusionnées en squash le 18 octobre 2026 : web.7.8 Les bugs (#29, `web-7.8`), web.7.9 La saisie et la
    fin de partie (#30, `web-7.9`), web.7.10 Le bonus (#31, `web-7.10`), web.7.11 L'outillage (#32, `web-7.11` :
    tests en 26 s au lieu de 40, plus d'avertissement du canvas). 287 tests. Les choix faits en route (listés sous
    les décisions) ont été acceptés avec la fusion. Reste seulement le point 12 (la carte de fin), pour plus tard.
  - **web.7.12 La liste des départements** (section du même nom plus bas) : **faite et en ligne** le 19 octobre
    2026, depuis le cloud : décisions (PR #34), liste à faire sur le PC (PR #35), code (PR #36), fusionnées en squash
    sur l'accord de l'utilisateur. 297 tests. Étiquettes posées sur le PC le 23 octobre 2026 (voir plus haut).
  - **web.7.13 La séparation d'avec le Java** (le 23 octobre 2026, à la demande de l'utilisateur) : les deux
    projets sont séparés, le Java n'est plus qu'un outil de comparaison (voir la fin de ce plan). Plus de tâches
    « pour le Java » ici, plus de PR jumelles, plus de ménage dans l'autre dépôt depuis une conversation du web.
    **Fusionnée** en squash le 23 octobre 2026 sur l'accord de l'utilisateur (PR #40, étiquette `web-7.13`). Les
    valeurs de référence sont figées dans `reference.json` ; `outils/ReferenceJava.java` est supprimé ; la règle est
    dans `CLAUDE.md`. Reste au dépôt Java, dans sa propre conversation, de retirer ses renvois vers le web.
  - **État vérifié le 23 octobre 2026**, après web.7.13 : aucune PR ouverte ; sur GitHub, seule la branche `main` ;
    en local, `main` et la branche du dossier de travail de la session Claude ; le dossier principal `francle-web`
    à jour sur `main`. Chaque étape a son étiquette (jusqu'à `web-7.13`) ; seules les PR de notes ou de petits
    réglages n'en ont pas (#8, #12, #13, #21, #37, #38, #39, et web.7.13.1 qui note cet état). Aucune PR fermée sans
    fusion. 297 tests.
  - **web.7.14 Le bonus simplifié** (choisi par l'utilisateur le 23 octobre 2026, section du même nom plus bas) :
    **faite et en ligne**. Trois PR empilées : #42 (web.7.14.0, le plan), #43 (web.7.14.1, les règles), #44 (web.7.14.2,
    le réglage et l'affichage), fusionnées en squash le 23 octobre 2026 sur l'accord de l'utilisateur, dans l'ordre :
    chaque branche rebasée sur `main` (`git rebase --onto origin/main <ancienne base> <branche>`), arbre comparé avant
    et après, base de la PR changée en `main`, puis fusion. Étiquettes `web-7.14.0` (`6a6cde7`), `web-7.14.1`
    (`0ec88c7`), `web-7.14.2` et `web-7.14` (`831763c`). Les choix faits en route ont été acceptés avec la fusion : le
    message du refus nomme le département (« Gironde (33) : ce département n'est pas dans la région. ») ; l'aide de la
    case ajoute « Fixé à la première réponse du bonus. » ; le mode B (caché) garde toujours les départements de la
    région. 305 tests.
  - **État vérifié le 23 octobre 2026**, après web.7.14 : les trois branches supprimées en local et sur GitHub (seule
    `main` y reste), le dossier principal `francle-web` à jour sur `main`. La PR de ces notes (web.7.14.3) n'a pas
    d'étiquette.
  - **Encore à vérifier par l'utilisateur, en jouant** : la version simple et l'option ⚙️ sur un vrai téléphone.
  - **Après web.7.14, la prochaine étape est à choisir avec l'utilisateur** (présentée le 23 octobre 2026) :
    web.8 reste repoussé ; parmi « Les améliorations à reprendre » plus bas, les candidates sont la carte de fin en
    couleur (point 12, **recommandée** : la plus visible, déjà repoussée deux fois), le compteur de la partie libre
    (petit, peut l'accompagner), le repère « voisine » (nouvelle règle, à décider) et le mode « métropole
    seulement » ; ou le défi seul (web.8.1, qui ne dépend pas du domaine, après réponse aux questions 5 à 10 de
    web.8). Présenter le découpage et les questions avant de coder.
  - **Choisie le 23 octobre 2026 : la carte de fin en couleur (web.7.15)**, après une maquette que l'utilisateur a
    beaucoup aimée (section du même nom plus bas). Découpage et décisions **validés le même jour** (toutes les
    recommandations acceptées). **Lancée le même jour** par l'utilisateur (« Tu peux lancer l'ensemble des
    phases ») : **faite et en ligne le même jour**. Deux PR empilées : #46 (web.7.15.0, le plan) et #47
    (web.7.15.1, la carte), fusionnées en squash le 23 octobre 2026 sur l'accord de l'utilisateur, dans l'ordre :
    #46, puis la branche de #47 rebasée sur `main` (`git rebase --onto origin/main <ancienne base> <branche>`, arbre
    identique avant et après), base de la PR changée en `main`, CI repassée, fusion. Étiquettes `web-7.15.0`
    (`133fe5a`), `web-7.15.1` et `web-7.15` (`d3610bb`). Le choix fait en route a été accepté avec la fusion : la
    pastille d'une région d'outre-mer va dans le coin de son encadré. 314 tests.
  - **État vérifié le 23 octobre 2026**, après web.7.15 : les deux branches supprimées en local et sur GitHub (seule
    `main` y reste, aucune PR ouverte), le dossier principal `francle-web` à jour sur `main`, le site publié (CI
    `verifier` et `publier` réussies). La PR de ces notes (web.7.15.2) n'a pas d'étiquette.
  - **Encore à vérifier par l'utilisateur, en jouant** : la carte de fin en couleur sur un vrai téléphone.
  - **Après web.7.15, la prochaine étape est à choisir avec l'utilisateur** : web.8 reste repoussé ; parmi « Les
    améliorations à reprendre » plus bas, restent le compteur de la partie libre, le repère « voisine » (nouvelle
    règle, à décider) et le mode « métropole seulement » ; ou le défi seul (web.8.1). Présenter le découpage et les
    questions, puis **attendre le signal de départ de l'utilisateur** (règle de `CLAUDE.md`).
  - **Choisie le 25 octobre 2026 : les corrections et le coup de neuf (web.7.16)**, après une vérification complète
    du jeu demandée par l'utilisateur (section du même nom plus bas) : 5 bugs, 12 soucis d'esthétique, une maquette
    (`docs/maquettes/coup-de-neuf.png`). Décisions **validées le même jour** (toutes les recommandations, et la phase
    4 faite elle aussi). Plan fusionné (PR #49, étiquette `web-7.16.0`) ; maquette **validée** le même jour.
    **Lancée le même jour** par l'utilisateur (« Tu peux lancer les 4 phases d'affilée ») : **faite et en ligne le même
    jour**. Quatre PR empilées, #51 à #54, fusionnées en squash le 25 octobre 2026 sur l'accord de l'utilisateur, dans
    l'ordre : chaque branche rebasée sur `main` (`git rebase --onto origin/main <ancienne base> <branche>`, arbre
    identique avant et après), base de la PR changée en `main`, CI repassée, fusion. Étiquettes `web-7.16.1`
    (`1a44d47`), `web-7.16.2` (`ae50d3d`), `web-7.16.3` (`2c91689`), `web-7.16.4` et `web-7.16` (`f91de62`). 318 tests.
  - **État vérifié le 25 octobre 2026**, après web.7.16 : les quatre branches supprimées en local et sur GitHub (seule
    `main` y reste), le dossier principal `francle-web` à jour sur `main`, le site publié (CI `verifier` et `publier`
    réussies). La PR de ces notes (web.7.16.5) n'a pas d'étiquette.
  - **Encore à vérifier par l'utilisateur, en jouant** : le coup de neuf sur un vrai téléphone (en-tête, réglages,
    bilan) ; « Réessayer » du bonus lors d'une vraie coupure de réseau.
  - **Après web.7.16, la prochaine étape est à choisir avec l'utilisateur** : web.8 reste repoussé ; restent dans « Les
    améliorations à reprendre » le compteur de la partie libre, le repère « voisine » et le mode « métropole
    seulement » ; ou le défi seul (web.8.1) ; ou les silhouettes sans limites de départements (vu à web.7.16.4).
  - **web.7.17 L'icône de la liste** (le 28 octobre 2026, à la demande de l'utilisateur) : l'hexagone remplace les
    trois lignes à puces, et les boutons à icône de l'en-tête ont une infobulle (section du même nom plus bas). Une
    seule PR, **fusionnée** (PR #56, étiquette `web-7.17`, commit `8f2b805`).
  - **Les corrections relevées le 29 octobre 2026 (web.7.18)** : une nouvelle passe de bugs et d'interface, faite à
    la demande de l'utilisateur sans rien modifier, puis notée ici à sa demande (section du même nom plus bas). Plan
    fusionné (PR #57, étiquette `web-7.18.0`, commit `c6a8389`). Les 14 points **codés le même jour**, sur le départ
    de l'utilisateur, dans une seule PR, **fusionnée** (PR #58, étiquette `web-7.18`, commit `145cc72`).
  - **Les corrections relevées le 30 octobre 2026 (web.7.19)** : une nouvelle passe de bugs, d'interface et de
    fonctionnalités, faite à la demande de l'utilisateur sans rien modifier, puis notée ici à sa demande (section du
    même nom plus bas). Plan fusionné (PR #59, étiquette `web-7.19.0`, commit `0361e89`). **Tout est décidé** le
    même jour (une seule PR, les 7 points, dégradé de 0 à 100 %, infobulle qui dit pourquoi, fonctionnalités plus
    tard). Les 7 points **codés le même jour**, sur le départ de l'utilisateur, dans une seule PR, **fusionnée** sur
    son accord (PR #60, étiquette `web-7.19`, commit `fc7aa22`) ; branche `web-7-19-corrections` supprimée après
    avoir vérifié que l'arbre de `main` était le même. 336 tests. Ces notes : PR web.7.19.1, sans étiquette.
  - **Encore à vérifier par l'utilisateur, en jouant** : web.7.19 sur un vrai téléphone (changer d'onglet pendant la
    pause du bonus, couleurs de la carte de fin) ; les barres des statistiques avec un vrai lecteur d'écran.
  - **Après web.7.19, la prochaine étape est à choisir avec l'utilisateur.** Les candidates : celles de « Les
    améliorations à reprendre » (compteur de la partie libre, mode « métropole seulement », repère « voisine »), les
    idées nouvelles de web.7.19 (compte à rebours sur la page, silhouette révélée en 🙈, partie libre
    « départements »), le défi seul (web.8.1), les silhouettes sans limites de départements ; web.8 reste repoussé.
    Pour une nouvelle passe d'analyse, suivre la même méthode que web.7.18 et web.7.19 (analyse sans rien modifier,
    PR de plan `web.X.0`, décisions une par une, code sur le départ de l'utilisateur, une seule PR).
  - **Les corrections relevées le 9 novembre 2026 (web.7.20)** : une nouvelle passe de bugs, de tests et d'interface,
    faite depuis le cloud à la demande de l'utilisateur sans rien modifier, puis notée ici à sa demande (section du même
    nom plus bas). **Tout est décidé** le 9 novembre 2026, sur le PC (toutes les recommandations acceptées, voir « À
    décider » dans la section), **lancé** le même jour par l'utilisateur (« Tu peux commencer »), **codé et en ligne**
    le même jour. Trois PR empilées, fusionnées en squash le 9 novembre 2026 sur l'accord de l'utilisateur (« Tu peux
    fusionner, étiqueter, supprimer »), dans l'ordre : chaque branche rebasée sur `main`
    (`git rebase --onto origin/main <ancienne base> <branche>`, arbre identique avant et après), base de la PR changée
    en `main`, fusion (`--admin` : la CI avait déjà validé ces mêmes arbres). #63 (web.7.20.0.1, `bb581d9`, sans
    étiquette), #64 (web.7.20, étiquette `web-7.20`, `76baa0e`), #65 (web.7.21, étiquette `web-7.21`, `27828b5`). Les
    trois branches supprimées en local et sur GitHub, après avoir vérifié que l'arbre de `main` était celui de la
    dernière. 340 tests ; `npm run verifier:navigateur` : 20 écrans, 0 problème. Ces notes : PR web.7.21.1, sans
    étiquette.
  - **Les corrections relevées le 13 novembre 2026 (web.7.22)** : une passe d'optimisation, de bugs et d'interface,
    demandée par l'utilisateur (« une passe d'optimisation, de vérification de bugs, et d'amélioration d'interface »),
    faite sur le PC sans rien modifier, puis présentée. **Tout est décidé** le 13 novembre 2026 (« Ok pour les reco »)
    et **lancé** dans le même message (« tu peux tout lancer ») : section du même nom plus bas. **Codé et en ligne** le même
    jour. Deux PR empilées, fusionnées en squash le 13 novembre 2026 sur l'accord de l'utilisateur (« Tu peux fusionner,
    étiqueter, supprimer ») : #67 (web.7.22.0, `731f46b`, sans étiquette), puis #68 (web.7.22, étiquette `web-7.22`,
    `ac846aa`), rebasée sur `main` avant (`git rebase --onto origin/main web-7-22-0-notes web-7-22-corrections`, arbre
    identique avant et après), base changée en `main`. Les deux branches supprimées en local et sur GitHub, après avoir
    vérifié que l'arbre de `main` était celui de chacune. Ces notes : PR web.7.22.1, sans étiquette.
  - **Encore à vérifier par l'utilisateur, en jouant** : la loupe d'outre-mer sur un vrai téléphone, en clair et en
    sombre (vue dans le navigateur intégré à 375 pixels, en sombre seulement).
  - **Encore à vérifier par l'utilisateur, en jouant** : web.7.20 sur un vrai téléphone (fenêtre des résultats, la
    confirmation de « Passer »).
  - **Après web.7.21, la prochaine étape est à choisir avec l'utilisateur**, parmi les mêmes candidates qu'après
    web.7.19 (ci-dessus) ; web.8 reste repoussé. Sous PowerShell, `npm` est bloqué par la stratégie d'exécution de
    Windows (`npm.ps1`) : taper `npm.cmd`, ou passer par cmd ou Git Bash.
  - **Nouvelle candidate le 14 novembre 2026 : web.9 Les statistiques des joueurs** (section du même nom plus bas),
    notée à la demande de l'utilisateur avec ses trois sous-phases (web.9.1 à web.9.3), PR #70 (web.9.0, sans
    étiquette). **Les six décisions, l'organisation (un seul dépôt, dossier `serveur/`) et les règles pour revenir en
    arrière sont validées le même jour** (PR #71, web.9.0.1, sans étiquette). Leçons et notes de reprise : PR
    web.9.0.2, sans étiquette. Rien n'est commencé.
  - **web.9.1 Sans serveur : découpée et décidée le 14 novembre 2026** (« Le découpage de web.9.1 » dans la section
    web.9 plus bas). Toutes les questions posées d'un coup, à la demande de l'utilisateur, recommandation en premier.
    Quatre PR **empilées**, enchaînées sans arrêt sur son signal de départ (« Lance 9.1.0, 9.1.1, 9.1.2 et 9.1.3
    successivement »), relues puis fusionnées à la fin : web.9.1.0 (ces notes), web.9.1.1 (le score et le format),
    web.9.1.2 (les statistiques), web.9.1.3 (le lien de comparaison). Étiquette `web-9.1` après la dernière fusion.
    **Faite et en ligne** (« Fait à web.9.1 » plus bas) : les quatre PR (#73 à #76), écrites le 14 novembre 2026,
    sont **fusionnées en squash le même jour** sur l'accord de l'utilisateur (« Tu peux fusionner les quatre PR,
    étiqueter et supprimer »), dans l'ordre : chaque branche rebasée sur `main` après la précédente
    (`git rebase --onto origin/main <ancienne pointe> <branche>`, poussée avec `--force-with-lease`, base de la PR
    changée en `main` **avant** de supprimer l'ancienne base), arbres identiques avant et après le rebase, et sur
    `main` après la fusion. Commits sur `main` : `2b10831`, `e8b6445`, `653bbd5`, `5300a8d` ; étiquette annotée
    `web-9.1` sur `5300a8d` ; branches supprimées en local et sur GitHub. Notes de la fusion : PR web.9.1.4, sans
    étiquette.
  - **web.9.2 Les chiffres de tous : découpée et décidée le 14 novembre 2026, écrite le 15 (ci-dessous)** (« Le découpage
    de web.9.2 » dans la section web.9 plus bas : les offres de Cloudflare vérifiées ce jour-là, les neuf décisions,
    les quatre PR, ce qui revient à l'utilisateur). Notes : PR #78 (web.9.2.0), #79 (web.9.2.0.1) et web.9.2.0.2,
    sans étiquette. **Le 15 novembre 2026, l'utilisateur a fait toutes les actions manuelles d'avant le départ** (le
    compte, le sous-domaine, la base, la clé d'API, les deux secrets GitHub), choisi le contact et revu la
    décision 8 (d'affilée), puis demandé d'enregistrer pour une prochaine conversation, **sans rien lancer**.
  - **Pour reprendre web.9.2 (mis à jour le 15 novembre 2026)** : la prochaine conversation lit « Le découpage de
    web.9.2 », rappelle en quelques lignes où on en est, puis **attend le signal de départ** de l'utilisateur
    (par exemple « lance web.9.2 »). **Rien n'est à redécider et rien n'est à demander** : toutes les actions
    manuelles d'avant le départ sont faites (« Ce qui est déjà en place chez Cloudflare » et « Ce qui revient à
    l'utilisateur » plus bas). Au départ, **d'affilée** (décision 8, revue le 15 novembre 2026) :
    1. poser l'étiquette annotée `web-avant-serveur` sur `main` (le point de retour d'avant le serveur), et la pousser ;
    2. écrire les **quatre PR empilées** : web.9.2.0 est déjà faite (les notes, #78 et suivantes), donc web.9.2.1 (le
       serveur seul), web.9.2.2 (le site s'en sert), web.9.2.3 (la confidentialité), chacune vérifiée (tests, et le
       navigateur intégré pour ce qui se voit) et ouverte en PR, comme web.9.1 ;
    3. s'arrêter quand les trois sont prêtes : relecture, puis fusion **sur l'accord de l'utilisateur**, dans l'ordre,
       chacune rebasée sur `main` après la précédente (méthode de web.9.1) ; à la fusion de web.9.2.1, la CI publie le
       serveur et crée la table avec les secrets GitHub ; étiquette `web-9.2` après la dernière fusion ;
    4. après la mise en ligne : l'utilisateur vérifie sur son téléphone, sur le site en ligne.
    Méthode des décisions dans ces conversations : les questions posées par lots avec l'outil de questions (quatre
    au plus par lot), chacune compréhensible seule, une recommandation en premier ; les limites des choix écartés de
    la recommandation notées à côté ; après les réponses, vérifier qu'elles tiennent **ensemble**. web.9.3 (profils,
    ligues, classement public) vient après web.9.2.
  - **web.9.2 lancée le 15 novembre 2026** (« lance web.9.2 ») et **écrite le même jour** (« Fait à web.9.2 » dans
    la section web.9 plus bas) : étiquette `web-avant-serveur` posée sur `462806f` et poussée ; trois PR empilées,
    #81 (web.9.2.1, le serveur), #82 (web.9.2.2, le site s'en sert), #83 (web.9.2.3, la confidentialité).
    **Fusionnées en squash le même jour, en ligne**, sur l'accord de l'utilisateur (« Tu peux fusionner les trois PR
    et étiqueter et supprimer »), avec la méthode de web.9.1 (rebase sur `main`, base changée en `main` avant de
    supprimer l'ancienne, arbres identiques avant, après et sur `main`) : `de29bf4` (#81), `024d0bc` (#82),
    `f33c975` (#83) ; étiquette annotée `web-9.2` sur `f33c975` ; les trois branches supprimées en local et sur
    GitHub (seule `main` y reste, aucune PR ouverte). À la fusion de #81, la publication du serveur a d'abord échoué
    (le secret `CLOUDFLARE_ACCOUNT_ID` contenait l'identifiant de la base) ; corrigé par l'utilisateur, la tâche
    relancée a créé la table et publié le Worker. Vérifié ensuite : le serveur répond
    (`/chiffres/34`, CORS pour le site seulement), et le site en ligne a le nouveau bas de page et la page de
    confidentialité. Ces notes : PR web.9.2.4, sans étiquette.
  - **Encore à vérifier par l'utilisateur, en jouant** : web.9.2 sur un vrai téléphone, sur le site en ligne (les
    chiffres de tous dans la fenêtre des résultats, l'interrupteur de ⚙️, la page de confidentialité) ; puis
    surveiller les e-mails et les quotas de Cloudflare. **À confirmer** : la durée de conservation écrite dans la
    page (« tant que le jeu existe »), qui n'avait pas été décidée avant.
  - **web.9.3 découpée et décidée le 15 novembre 2026** (« Le découpage de web.9.3 » dans la section web.9 plus
    bas) : un pseudo et un code secret, une seule ligue par joueur, tout profil dans le classement public, **sans
    protection de la partie du jour** (revient sur la décision 4 du 14 novembre), tout d'affilée. Notes : PR #85
    (web.9.3.0), sans étiquette. **Lancée le même jour** (« Lance web.9.3, et 12 mois pour les anonymes ») et
    **écrite le même jour** : quatre PR empilées (« Fait à web.9.3 » plus bas), essayées en local par l'utilisateur
    (serveur `wrangler dev` et site branché dessus, dans le navigateur intégré). **Fusionnées en squash le même
    jour, en ligne**, sur l'accord de l'utilisateur (« tu peux fusionner les quatre PR, étiqueter et supprimer »),
    avec la méthode de web.9.1, une PR à la fois : `cd9fbe7` (#86), `4997358` (#87), `6e56de4` (#88), `158ccba`
    (#89), arbres identiques avant, après et sur `main`. Après chaque fusion, la tâche CI `publier-serveur` a été
    attendue avant la suivante : migrations 0002, 0003 puis 0004 appliquées à la vraie base, Worker publié avec sa
    tâche planifiée (`schedule: 0 3 * * *`). Étiquette annotée `web-9.3` sur `158ccba` ; les quatre branches
    supprimées en local et sur GitHub. Vérifié ensuite : le classement public en ligne répond (vide, 0 joueur), la
    modération répond « fermée » (le secret `MODERATION` n'est pas encore rangé). Ces notes : PR web.9.3.5, sans
    étiquette.
  - **web.9.4 Les corrections du 16 novembre 2026** : une analyse des bugs et de l'interface, demandée le
    16 novembre 2026, a relevé onze points dans les profils, la ligue et le classement (section « Les corrections
    relevées le 16 novembre 2026 » plus bas). Tous retenus, recommandations acceptées (« Ok pour les recos, tu peux
    tout lancer ») : quatre PR empilées, web.9.4.0 (ces notes, sans étiquette) à web.9.4.3, étiquette `web-9.4`.
    Écrites le même jour, revues en mode téléphone à la demande de l'utilisateur (trois défauts d'affichage
    corrigés), la CI de #94 corrigée (un test instable) avant toute fusion, à sa demande. **Fusionnées en squash le
    même jour**, sur l'accord de l'utilisateur (« Oui, fusionne »), une PR à la fois, chaque suivante reposée sur
    `main` (`git rebase --onto origin/main <ancienne pointe> <branche>`, base changée en `main`, contenu inchangé
    vérifié par `git diff`) : `8db1347` (#91), `de29a35` (#92), `2b333b3` (#93), `4778981` (#94) ; `main` identique
    à la version testée. Aucune migration : les trois premières publications ont été annulées au profit de la
    dernière, qui publie le tout (site et Worker publiés ; vérifié ensuite : le classement public en ligne répond
    `Cache-Control: no-store`, la nouvelle version). Étiquette annotée `web-9.4` sur `4778981` ; les quatre branches supprimées en local
    et sur GitHub. Ces notes : PR web.9.4.5, sans étiquette.
  - **web.9.6 Les corrections du 21 novembre 2026** : les trois constats gardés du checkup annulé du 18 novembre (le
    classement ancien, l'en-tête à 360 pixels, les contrastes élevés), puis, après une phase de tests sur téléphone, le
    clavier des chiffres, un membre sans partie et l'invitation (détail dans « Fait à web.9.6 »). **Fusionnées en
    squash le même jour**, sur l'accord de l'utilisateur (« Fusionne, étiquette, supprimer ») : `836dc3a` (#104, les
    notes web.9.6.0, sans étiquette), puis #105 reposée sur `main` (`git rebase --onto origin/main <ancienne pointe>
    <branche>`, contenu inchangé, CI attendue) : `f376e4d` (#105) ; arbres identiques à chaque fusion. Étiquette
    annotée `web-9.6` sur `f376e4d` ; les deux branches supprimées en local et sur GitHub ; site et Worker publiés par
    la CI. Ces notes : PR web.9.6.1, sans étiquette.
  - **Encore à vérifier par l'utilisateur** (web.9.6) : le vrai mode contrastes élevés de Windows (Paramètres >
    Accessibilité > Thèmes de contraste, puis les réglages du jeu) ; sur un vrai téléphone, surtout un iPhone, si les
    suggestions de la saisie restent visibles au-dessus du clavier dans la partie du jour.
  - **Un test fragile en CI** : « Supprimer son profil » (`Profil.test.tsx`) a encore échoué une fois sur #105 (le
    bouton pas apparu dans la seconde que laisse `findByRole`), puis passé à la relance ; jamais vu sur le PC. Si cela
    revient : lui laisser plus de temps (`{ timeout: 5000 }`).
  - **Encore à faire par l'utilisateur** : ranger la clé de modération (« Ce qui revient à l'utilisateur » dans la
    section web.9.3) ; essayer la ligue en vrai, entre amis, sur téléphone ; surveiller les signalements. Ensuite,
    la prochaine étape est à choisir avec l'utilisateur.
  - **Encore à vérifier par l'utilisateur, en jouant** : web.9.1 sur un vrai téléphone, sur le site en ligne (les
    onglets et le calendrier de la fenêtre 📊, le bouton « Envoyer mon bilan » qui ouvre le menu de partage, un lien
    reçu par une messagerie). Le partage ne marche que sur une page sécurisée (https, ou localhost) : par le réseau
    local (`npm.cmd run dev -- --host`, adresse en `http://192.168…`), il affiche « La copie a échoué ».
  - **web.8** : **repoussé** le 18 octobre 2026 (pas de domaine acheté pour l'instant). Le découpage et ses onze
    questions ont été présentés le 17 octobre 2026 (voir « Le domaine et le défi (web.8) » plus bas) ; l'utilisateur
    n'y a pas encore répondu.
  - **Encore à vérifier par l'utilisateur, en jouant** : le mode C sur un vrai téléphone (à 375 × 812, la saisie
    commence à 496 pixels : le clavier devrait la laisser visible) et en thème sombre (les captures du navigateur
    intégré ne se dessinaient pas ; vérifié par script seulement). Depuis web.7.10 : sur téléphone, choisir un
    département fait défiler la page jusqu'au haut du bonus (point 9), et sur iPhone, toucher un département à la fin
    du bonus doit afficher son nom (point 10). Depuis web.7.12 : la liste des départements (📃 pendant le bonus) sur
    un vrai téléphone, où elle défile dans sa fenêtre (vérifiée à 375 × 812 dans Chromium, en clair et en sombre).
  - Méthode suivie pour le bonus revu, à reprendre : toutes les questions de toutes les phases posées d'un coup,
    recommandation à chaque fois ; les décisions notées dans le plan par une petite PR avant de coder ; puis les
    phases enchaînées en PR empilées, fusionnées à la fin (`git rebase --onto main <ancienne pointe> <branche>`,
    base changée en `main`, arbres comparés à chaque fusion).
  - Les contours sources ne sont pas dans le dépôt : pour régénérer les images, télécharger
    `departements-avec-outre-mer.geojson`, `regions.geojson` et `regions-avant-redecoupage-2015.geojson` depuis
    https://github.com/gregoiredavid/france-geojson, hors du dépôt. Node : `export PATH="/c/Program Files/nodejs:$PATH";`
    dans le Bash.
  - Pour web.8 : quel domaine, s'il est acheté ; comment fonctionne le lien du défi (région visible dans le lien ou
  codée, partie du jour ou libre, époque…).

## Le bonus des départements (web.7)

Idée du 16 octobre 2026 : après une victoire, en bonus, faire deviner les départements de la région trouvée.

### Ce qui existe déjà

- `outils/generer_images.py` lit déjà `departements-avec-outre-mer.geojson` et contient le tableau `DEPARTEMENTS`
  (région -> départements) **pour les deux époques**. Les silhouettes tracent déjà les limites des départements.
- **Le projet Java a fait tout le bonus** (phase 9, PR deIbine/francle#34). Ce qui en sert ici :
  - `src/main/resources/departements/departements.json` : la **source unique** des données, avec deux parties,
    `departements` (numéro -> nom, 101 départements, « 2A » et « 2B » pour la Corse, « 971 » à « 976 » pour
    l'outre-mer) et `regions` (identifiant de région -> numéros, **les 35 régions des deux époques**). Le script
    Python du Java le lit au lieu d'avoir sa propre liste ;
  - `src/main/resources/departements/<région>.json` : les contours, un fichier par région (35, environ 1 Mo en
    tout), `{"largeur", "hauteur", "zoom" (Île-de-France seulement : x, y, largeur, hauteur du cadre de Paris et de
    la petite couronne), "departements": [{"code", "contours": [[x, y, x, y…], …]}]}`, simplifiés par
    Douglas-Peucker, trous compris ;
  - les règles dans `jeu/Bonus.java` (avec `ReponseBonus`, `Tentative`), l'affichage dans `ui/CarteDepartements.java`
    et `ui/Contours.java`, la sauvegarde dans `stats/Resultat.java` (champ `bonus`), le partage dans `ui/Partage.java`.
  - **L'ordre du jour** : `Collections.shuffle(liste, new Random(SEL + numéroDuJour))`, où `SEL = 0x426F6E7573L`
    (les octets ASCII de « Bonus ») et la liste de départ est celle de `regions` dans `departements.json`, dans cet
    ordre. Un sel à part, pour ne pas reprendre la suite de nombres de l'angle du jour.
- La réforme de 2016 a regroupé les régions **sans toucher aux départements** : une seule liste de 101 départements,
  groupée de deux façons. Noms et numéros sont dans les propriétés du GeoJSON (`code`, `nom`).
- En anglais, on garde les noms français des départements (« Finistère », « Bouches-du-Rhône »).

### Les décisions (validées le 16 octobre 2026, complétées le 17 octobre 2026 avec les réponses du Java)

| Sujet | Décision |
|---|---|
| Quand | **Après chaque victoire**, en partie du jour **comme en partie libre** : le bonus commence de lui-même (comme dans le Java, après le test du jeu ; d'abord prévu pour la partie du jour seulement). Le bonus d'une partie libre n'est **ni sauvegardé, ni compté, ni partagé**, comme la partie libre elle-même, et ses départements sont **dans un ordre au hasard**, ceux de l'**époque jouée**. |
| Combien | **Tous les départements** de la région : ce n'est pas censé être simple. Une région à un seul département (outre-mer) a un bonus d'**une seule question**. |
| Ordre | En partie du jour, **l'ordre repris du Java** (voir « L'ordre du jour » plus haut), figé dans `reference.json` depuis web.7.13. |
| Essais | **Un seul par département** : juste ou faux, on montre la réponse (vert ou rouge) et on passe au suivant. |
| Forme du jeu | Deux modes programmés : **A. cliquer sur la carte** (« Où est le Finistère ? ») et **B. nommer le département coloré** (saisie avec suggestions, **nom ou numéro** acceptés, « 29 »). **Seul A est en ligne** ; B se choisit par une **constante dans le code** (comme `Bonus.MODE` du Java), sans le montrer aux joueurs. |
| Outre-mer | Une région à un seul département : cliquer serait gratuit, donc on demande **le numéro** (« Quel est le numéro de : Guadeloupe ? »). |
| Où | **Sur le plateau, à la place de la silhouette**. Le bonus commence à la fermeture de la fenêtre de fin d'une victoire. |
| Passer | Un bouton **« Passer »**. Passé **avant toute réponse**, le bonus n'a pas commencé : il reste à jouer. |
| Reprise (**propre au web**) | Un bonus du jour commencé (au moins une réponse) puis quitté (page fermée, onglet rechargé) **reprend là où il en était** au retour, avec les réponses déjà données. Le Java, lui, le compte comme joué avec son score partiel, **sans reprise**. Écart décidé le 17 octobre 2026 : sur le web, fermer un onglet par erreur arrive souvent. **« Passer »** un bonus commencé le termine (score partiel), comme dans le Java. |
| Île-de-France | Un **zoom** sur Paris et la petite couronne (75, 92, 93, 94), trop petits sinon : le cadre `zoom` du fichier de contours. |
| Ce qui compte | Le bonus du jour est **sauvegardé**, compte dans les **statistiques** (**score moyen**, moyenne des pourcentages de départements trouvés, et **nombre de bonus**) et apparaît dans le **partage**. |
| Partage | Une ligne de **score** : « 🗺️ 9/12 ». **Aucune ligne 🗺️** tant que le bonus n'est pas fini (pas commencé, ou en cours). |
| Données | **Copie** de `departements.json` du Java dans le web (les deux dépôts sont séparés). Le script web le lit, comme celui du Java. |
| Contours | Générés par `outils/generer_images.py`, en y **reportant les changements du script Java** : **un fichier de contours par région** (les 35, anciennes régions comprises), chaque département étant un tracé à part, avec son numéro. React les dessine, colore et rend cliquables (comme `CarteFrance`). Ce fichier sert aux deux modes. |

### Les phases (une branche et une PR par phase, étiquettes `web-7.0`, `web-7.1`…)

Prévues en sept phases (ci-dessous), **faites en quatre PR** le 17 octobre 2026, avec l'accord de l'utilisateur :

- **web.7.1 Les données et les contours** (phases 1 et 2) : `src/domaine/departements.json` (copie du Java),
  `departements.ts` (101 départements, recherche par nom ou numéro, suggestions) ; le script lit cette liste et écrit
  `src/images/departements/<région>.json` (un chemin SVG par département, 2000 unités, trous compris, zoom de
  l'Île-de-France). 656 Ko pour les 35 régions, 30 Ko au plus pour une.
- **web.7.2 Les règles** (phase 3) : `src/domaine/bonus.ts` ; l'ordre du jour comparé au Java sur 1501 jours
  (`reference-java.json`, régénéré : les suggestions y comparent maintenant les noms des deux langues, comme le Java
  depuis sa phase 8).
- **web.7.3 Le bonus jouable** (phases 4, 5 et 6) : `composants/JeuBonus.tsx`, `CarteDepartements.tsx`,
  `BoutonBonus.tsx`, `contours.ts` (chargement à la demande) ; sauvegarde (`bonus` facultatif dans chaque partie du
  jour), reprise, onglets, statistiques, partage ; mode B derrière `MODE_BONUS` ; `Saisie` reçoit ses suggestions
  en paramètre.
- **web.7.4 Les finitions** (phase 7) : « Comment jouer », crédits, README, test en anglais, ce plan.

Décisions prises avant de lancer (le 17 octobre 2026) : un bonus pas commencé (pas lancé au retour sur la page, ou
passé avant toute réponse) **reste à jouer jusqu'à minuit** par un bouton « 🗺️ Jouer le bonus », sans repartir tout
seul au retour ; en partie libre, jusqu'à la partie suivante. Les **noms au survol** une fois le bonus fini, et au
clavier. Le score partiel d'un bonus passé en cours de route apparaît dans le partage. Deux cases dans les
statistiques : « Bonus joués » et « Score moyen ».

0. **web.7.0 Le plan à jour** : ce chapitre, et l'ancien web.7 renuméroté web.8. ✅
   **web.7.0.1 Les réponses du Java** : les décisions du Java reportées ici, avec l'écart de la reprise (le
   17 octobre 2026). ✅
   **web.7.0.2 Le point de reprise** : où on en est, ce qu'il faudra, et la décision de tout lancer ensemble. ✅
1. ✅ **web.7.1 Les données des départements**, sans affichage : copier `departements.json` du Java (par exemple dans
   `src/domaine/departements.json`), `src/domaine/departements.ts` (101 départements, numéro, nom, région pour chaque
   époque), et le script Python le lit au lieu de son tableau `DEPARTEMENTS`. Tests : 101 départements, chacun dans
   une seule région par époque, aucun oubli, accord avec `regions.ts`.
2. ✅ **web.7.2 Les contours des départements** : reporter dans le script les changements du Java ; il écrit
   `src/images/departements/<région>.json` (les 35 régions, tracés simplifiés, un par département) et le cadre du
   zoom de l'Île-de-France. Vérifier le poids des fichiers ; ne charger que la carte de la région jouée.
3. ✅ **web.7.3 Les règles du bonus**, sans affichage (comme `partie.ts`) : `src/domaine/bonus.ts`, les questions
   (carte, nom, numéro), l'ordre du jour identique au Java (ajouté à `reference-java.json` par
   `outils/ReferenceJava.java`) ou au hasard en partie libre, une réponse renvoie un nouveau bonus, passer, le score,
   la fin. Tests.
4. ✅ **web.7.4 Le bonus jouable, mode A** : composant `CarteDepartements` (carte cliquable à la place de la
   silhouette, question, réponse montrée juste ou fausse, question suivante, bouton « Passer »), zoom de
   l'Île-de-France, question du numéro en outre-mer, lancé après chaque victoire. Accessibilité : chaque département
   atteignable au clavier, **sans que son nom lu par un lecteur d'écran donne la réponse**.
5. ✅ **web.7.5 Sauvegarde, statistiques, partage** : le bonus du jour sauvegardé avec la partie du jour à chaque
   réponse (champ facultatif, les anciennes sauvegardes restent lisibles, pas de `v2`), **repris après fermeture**,
   synchronisé entre onglets (`onglets.ts`) ; score moyen et nombre de bonus dans les statistiques ; la ligne
   « 🗺️ 9/12 » dans le partage, une fois le bonus fini.
6. ✅ **web.7.6 Le mode B, caché** : saisie avec suggestions (reprise de `Saisie` et `recherche.ts`), limitée aux
   départements de la région, nom ou numéro ; une constante dans le code pour choisir A ou B.
7. ✅ **web.7.7 Les finitions** : textes FR et EN, « Comment jouer », tests axe, téléphone à 375 pixels, thème sombre,
   leçons, plan.

(Numérotation d'origine des sept phases ; les PR suivent le regroupement en quatre décrit plus haut.)

## Le bonus revu (web.7.5 à web.7.7)

Retours des joueurs, le 17 octobre 2026 : (1) le bonus doit s'afficher **juste après la victoire**, au lieu de la
fenêtre des statistiques ; (2) plutôt que de chercher sur la carte un département nommé, on **clique sur un
département, puis on écrit son nom**, comme on écrit une région.

### Ce que ça change

- Aujourd'hui, une victoire ouvre la fenêtre des résultats, et le bonus commence à sa fermeture (`fermerFenetre()`
  et `bonusAVenir` dans `PartieDuJour.tsx` et `PartieLibre.tsx`). Il faut donc un autre moment pour ouvrir la
  fenêtre : la fin du bonus. Effet heureux : le partage contient alors déjà la ligne « 🗺️ 9/12 ».
- Le mode C, c'est le mode B dont le joueur choisit l'ordre. Il n'a pas besoin de l'ordre du jour (gardé pour le
  mode A). La `Tentative` tient toujours : `demande` est le département cliqué, `donne`
  celui qui est écrit ; score, statistiques et partage ne changent pas.
- La **sauvegarde** change : elle ne garde que les numéros donnés, dans l'ordre du jour connu d'avance. Avec un ordre
  libre, il faut des **paires** (cliqué -> écrit). Les anciennes sauvegardes se relisent comme aujourd'hui, en les
  rejouant avec l'ordre du jour.

### Les décisions (validées le 17 octobre 2026)

| Sujet | Décision |
|---|---|
| Après une victoire | **Plus de fenêtre** : le bonus prend tout de suite la place de la silhouette. La fenêtre des résultats s'ouvre **à la fin du bonus** (terminé ou passé), avec son score dans le partage. Le bouton « Voir les résultats » reste là pendant le bonus. |
| Passer avant toute réponse | Retour à la silhouette, la fenêtre des résultats s'ouvre, et le bonus reste à jouer par « 🗺️ Jouer le bonus » (jusqu'à minuit ; en partie libre, jusqu'à la partie suivante). Le bonus n'existe toujours **qu'après une victoire**. |
| Retour sur la page | Un bonus **en cours** s'affiche directement, sans la fenêtre par-dessus. Un bonus **pas commencé** attend son bouton, et la fenêtre s'ouvre (comme à web.7). |
| Partie libre | Le même enchaînement. |
| Mode C | **Un nouveau mode**, celui des joueurs : on clique un département (mis en évidence ; on peut changer d'avis avant d'écrire), puis on écrit son nom ou son **numéro** (« 29 »). **A et B restent dans le code**, cachés, choisis par `MODE_BONUS`. |
| Suggestions | Parmi les **101 départements** (comme les régions, parmi toutes celles du mode) : limitées à la région, elles donneraient la réponse. **Remplacé le 23 octobre 2026** (web.7.14) : seulement ceux de la région, les 101 devenant la version difficile. |
| Essais | **Une seule réponse par département** : faux, il devient rouge, le bon nom est montré, et il ne se rejoue plus. |
| Déjà trouvé | Écrire un département déjà trouvé ailleurs sur la carte est refusé avec un message, **sans coûter de réponse**. |
| Après une réponse | **Aucune sélection automatique** : le joueur clique le suivant. |
| Outre-mer | Toujours la question du **numéro**, le seul département étant déjà sélectionné. |
| Numérotation | **web.7.5 à web.7.7**, avant web.8. Une PR par étape, étiquettes `web-7.5`…, et `web-7.5.0` pour ce plan. |

### Les étapes (une branche et une PR chacune)

0. ✅ **web.7.5.0 Le plan** : ce chapitre (PR #22), puis **web.7.5.0.1** les décisions des phases (PR #23).
1. ✅ **web.7.5 Le bonus juste après la victoire** (PR #24, `src/pause.ts` pour la pause) : `PartieDuJour` et `PartieLibre` (plus de fenêtre à la victoire,
   le bonus tout de suite, la fenêtre à la fin du bonus ou à « Passer » avant toute réponse, les cas du retour sur
   la page), tests (`Bonus.test.tsx`, `App.test.tsx`…), « Comment jouer » si besoin, leçons.
2. ✅ **web.7.6 Les règles du mode C**, sans affichage (PR #25 ; `MODE_BONUS` passe à C seulement à web.7.7, pour que le jeu reste jouable entre les deux) : `bonus.ts` (la question `'choix'` ou un nom à décider,
   répondre avec le département cliqué et le département écrit, refus d'un département déjà trouvé, `MODE_BONUS`
   passe à C), `sauvegarde.ts` (des paires, l'ancien format toujours lisible), tests dont la relecture d'une
   ancienne sauvegarde.
3. ✅ **web.7.7 Le mode C jouable** (PR #26 ; `MODE_BONUS` passe à C ici) : `CarteDepartements` (un clic sélectionne, le choisi est mis en évidence, le zoom
   de l'Île-de-France se clique aussi ; au clavier, Tab puis Entrée sélectionne et donne le focus à la saisie, les
   zones toujours sans leur nom), `JeuBonus` (la saisie sous la carte, suggestions des 101 départements), textes FR
   et EN, « Comment jouer », tests axe, téléphone à 375 pixels (le clavier du téléphone peut cacher la carte), thème
   sombre, leçons, plan.

### Les décisions des phases (validées le 17 octobre 2026)

Posées toutes ensemble pour enchaîner les trois phases ; toutes les recommandations ont été acceptées.

| Phase | Sujet | Décision |
|---|---|---|
| 7.5 | La dernière réponse | La fenêtre des résultats s'ouvre après **une courte pause** (environ 1,5 s), pour voir la couleur de la dernière réponse. La seule minuterie du bonus, testée avec les fausses horloges de Vitest. |
| 7.5 | Le focus | À la victoire, la saisie de la région disparaît : le focus va sur le **titre du bonus**. |
| 7.5 | Sous le bonus | Le message de victoire et « Voir les résultats » (partie du jour) ou « Nouvelle partie » (partie libre, qui abandonne le bonus sans confirmation, rien n'étant compté) restent affichés. |
| 7.6 | Sauvegarde | Des **paires** (cliqué -> écrit) à la place de la liste des numéros donnés ; l'ancien format se relit avec l'ordre du jour. |
| 7.6 | Bonus A en cours | Un bonus du mode A commencé et pas fini (seulement le jour de la mise en ligne) **continue en mode C**, avec ses réponses. |
| 7.6 | Autre région | Un département d'une autre région écrit en réponse est une **réponse fausse**, qui compte. **Depuis web.7.14**, en version difficile seulement ; en version simple, refusé sans coût. |
| 7.6 | Refus sans coût | Seul un département **déjà trouvé** est refusé ; un nom déjà donné à tort ailleurs reste possible. |
| 7.6 | Entrée | Un début de nom qui n'évoque qu'**un** département des 101 le joue (« fin » -> Finistère) ; plusieurs : on demande de choisir. **Depuis web.7.14**, des 101 en version difficile, de la région en version simple. |
| 7.7 | Avant le clic | La saisie est **grisée** tant qu'aucun département n'est sélectionné, avec « Clique d'abord sur un département ». |
| 7.7 | La saisie | **Sous la carte** ; elle reçoit le focus au clic sur un département (vérifier à 375 pixels que le clavier du téléphone ne cache pas tout). |
| 7.7 | La carte | Sélectionné en **bleu foncé** ; répondus en vert ou rouge, plus sélectionnables ; les autres foncent au survol. |
| 7.7 | Les textes | « Clique sur un département de la carte », puis « Quel est ce département ? » ; « 3 réponses sur 12 » ; « Juste » et « Raté » inchangés. En anglais aussi. |
| 7.7 | Comment jouer | « Après une victoire, un bonus 🗺️ : clique sur chaque département de la région, puis écris son nom ou son numéro. Une seule réponse par département, et ton score s'ajoute au partage. » En anglais aussi. |
| — | Regroupement | **Trois PR** (7.5, 7.6, 7.7), empilées. |

## Le domaine et le défi (web.8)

Découpage et questions présentés le 17 octobre 2026, **en attente des réponses de l'utilisateur**. Entre parenthèses,
la recommandation de Claude.

### Le découpage proposé (3 PR)

1. **web.8.1 Le défi** : un lien à envoyer pour faire deviner une région, son affichage, textes FR/EN, tests. Il ne
   dépend pas du domaine : le lien se fabrique à partir de l'adresse de la page (`location`), pas d'une constante.
   D'abord, donc, en attendant l'achat du domaine.
2. **web.8.2 Le domaine** : `public/CNAME`, `base: '/'` dans `vite.config.ts`, `ADRESSE` dans `domaine/partage.ts`
   (et son test), liens du README et du bas de page ; les réglages DNS et GitHub Pages, faits par l'utilisateur avec
   la liste exacte donnée par Claude.
3. **web.8.3 L'aperçu des liens** : balises Open Graph (`og:title`, `og:description`, `og:image`, qui demande une
   adresse complète, donc le domaine) et `<meta name="theme-color">`.

### Les questions

Le domaine :

1. Le domaine est-il acheté, et lequel ? (`francle.fr`, libre le 14 octobre 2026, environ 7 à 10 € par an chez OVH,
   Gandi, Infomaniak… ; l'achat est fait par l'utilisateur.)
2. Avec ou sans `www` ? (`francle.fr`, et `www.francle.fr` qui y renvoie : 4 enregistrements A et AAAA vers GitHub,
   un CNAME `www` vers `deibine.github.io`.)
3. Vérifier le domaine dans les réglages GitHub (enregistrement TXT), pour que personne d'autre ne puisse le servir ?
   (Oui.)
4. **Les parties sauvées seront perdues** : `localStorage` est propre à chaque adresse, et GitHub renverra
   `deibine.github.io/francle-web` vers le nouveau domaine sans les données. a. accepter la perte, b. une page de
   transfert temporaire. (a : le jeu n'en est qu'à la partie n° 5.)

Le défi :

5. Qui choisit la région ? (Les deux : « Défier un ami » à la fin d'une partie libre, et un choix libre dans la
   liste 📃. Pas la partie du jour, déjà partagée.)
6. La région lisible dans le lien (`?defi=bretagne`) ou codée (`?defi=k3x9`) ? (Codée : pas un vrai secret, mais la
   surprise n'est pas gâchée.)
7. Ce que porte le lien en plus : l'époque (oui, indispensable pour une ancienne région), les modes difficiles (non :
   les réglages de celui qui reçoit), le score de celui qui défie (oui, facultatif, montré seulement à la fin).
8. Où se joue le défi ? (Dans l'onglet « Partie libre », avec un bandeau « Défi : trouve la région choisie par ton
   ami » ; ni sauvegardé ni compté, bonus après une victoire ; « Nouvelle partie » revient au hasard.)
9. Répondre au défi : un partage « #Francle défi 3/6 » en carrés, avec le lien du même défi ? (Oui.)
10. Un nom dans le défi (« Défi de Clément ») ? (Non : aucune donnée personnelle dans les liens.)

Le reste :

11. Ajouter à web.8 une amélioration en attente (compteur de la partie libre, repère « voisine », mode « métropole
    seulement ») ? (Non : web.8 reste court, elles auront leur étape.)

## Les corrections relevées le 18 octobre 2026

Le jeu a été testé de bout en bout le 18 octobre 2026, à la demande de l'utilisateur et sans rien modifier : tests
(275, tous verts), lint, types et construction ; une partie du jour (La Réunion) et des parties libres (Corse,
Île-de-France) jouées dans le navigateur intégré, sur ordinateur et à 375 × 812 pixels ; puis le code relu aux
endroits suspects. Chaque point a ensuite été comparé au Java, en lisant son code et en exécutant ses règles dans
`jshell`, pour comprendre (la colonne « Java » a été retirée à web.7.13, avec la séparation des deux projets). Décidés le même jour (plus bas), puis **codés le même jour** (web.7.8 à web.7.11), sauf le point 12.

Pas encore vérifié : le jeu sur un **vrai téléphone** (surtout un iPhone, voir le point 10) et le **thème sombre** à
l'œil (les captures du navigateur intégré restent rognées ou en retard).

### Les bugs

| # | Problème | Pour le reproduire | Cause |
|---|---|---|---|
| 1 | « Choisis dans la liste », mais la liste est fermée | Partie libre, anciennes régions : « nor » puis Entrée. Bonus de la Corse : « corse » puis Entrée. Il faut retaper une lettre pour revoir la liste | `proposer()` dans `composants/Saisie.tsx` ferme la liste (`setOuverte(false)`) même quand la saisie est refusée |
| 2 | « 100 % » coupé sur deux lignes ; « Wins 100 % » en anglais, mais « Average score 100% » | 📊 à 375 pixels ; puis en anglais | `composants/Statistiques.tsx` écrit `` `${stats.pourcentage} %` `` à la main (espace ordinaire, pas traduit) au lieu de `textes.stats.pourcentage()` |
| 3 | La réponse se lit dans le nom de l'image | Appui long sur la silhouette, « Ouvrir l'image » : `corse-C5fvIIqz.svg` (clic droit sur ordinateur) | Vite garde le nom du fichier source et n'y ajoute qu'une empreinte. Piste : des noms sans la région (option `build.rollupOptions.output.assetFileNames` de Vite, ou images renommées) |
| 4 | Une saisie vide est « une région qui n'existe pas » | « Proposer » sans rien écrire | Aucun test du cas vide avant `deviner()` (`composants/Plateau.tsx`). Piste : ne rien faire, ou « Écris le nom d'une région » |

### Les soucis d'interface

| # | Problème | Piste |
|---|---|---|
| 5 | En partie du jour, « Alsace » répond « Cette région n'existe pas » | « L'Alsace est une ancienne région, aujourd'hui dans le Grand Est », sans coûter d'essai ; l'inverse en partie libre, anciennes régions |
| 6 | Les indices pas encore révélés restent cachés à la fin : gagné en 4 essais, on ne voit jamais la capitale ni le monument | Tout révéler une fois la partie finie, pour apprendre |
| 7 | Bonus d'outre-mer : « Quel est le numéro de : La Réunion ? » (deux-points maladroits), et le focus va sur le titre du bonus : il faut cliquer dans le champ avant de taper « 974 » | L'article de chaque département d'outre-mer (« de la Guadeloupe », « de La Réunion », « de Mayotte »…) ; le focus dans la saisie quand il faut écrire |
| 8 | Les suggestions de départements n'ont pas de numéro (« Corse-du-Sud, Haute-Corse ») | « Finistère (29) », pour apprendre les numéros en passant |
| 9 | Sur téléphone, en partie libre, la saisie du bonus commence à 572 pixels sur 812 : le clavier cache une partie de la carte | Carte plus petite sur téléphone, ou saisie au-dessus de la carte |
| 10 | À la fin du bonus, « Survole un département… pour voir son nom » : le survol n'existe pas au doigt. Sur Android, toucher un département devrait marcher (le navigateur imite la souris et donne le focus). **Sur iPhone, peut-être pas** : Safari n'imite la souris que sur ce qui lui semble cliquable, et les départements n'ont plus ni `onClick` ni `cursor-pointer` à la fin | Afficher le nom au **clic** (souris comme doigt), et un texte « Touche ou survole… ». À vérifier sur un iPhone |
| 11 | La fenêtre de résultats de la partie libre n'a pas le score du bonus | Le reprendre, comme la partie du jour |
| 12 | La carte de fin ne colore que la réponse (déjà noté dans « Les améliorations à reprendre ») | Les régions proposées en couleur |

Notés en passant, déjà dans « Les améliorations à reprendre » : la suite de tests a pris **52 s** ce jour-là (jsdom
créé 24 fois, 34 % du temps ; Vitest propose encore `pool: 'vmThreads'`), et l'avertissement du canvas s'affiche
maintenant **10 fois**.

### Les décisions (validées le 18 octobre 2026)

Posées toutes ensemble, avec une recommandation chacune : **toutes les recommandations ont été acceptées**. Les
décisions sont notées ici (PR web.7.8.0) avant de coder ; le code attend le « tu peux lancer » de l'utilisateur.

| Sujet | Décision |
|---|---|
| Découpage | **Trois PR empilées**, avant web.8 : **web.7.8 Les bugs** (1, 2, 3, 4), **web.7.9 La saisie et la fin de partie** (5, 6, 11), **web.7.10 Le bonus** (7, 8, 9, 10). Étiquettes `web-7.8`, `web-7.9`, `web-7.10` ; `web-7.8.0` pour ce plan. Puis une **petite PR d'outillage** (tests plus rapides, canvas). |
| (1) « Plusieurs » | La liste **reste ouverte** sur les régions (ou départements) évoquées, **sans en surligner aucune** : deux Entrée de suite ne jouent pas une région au hasard. |
| (2) Pourcentages | Par `textes.stats.pourcentage()`, comme ailleurs ; vérifier qu'aucun autre pourcentage n'est écrit à la main. |
| (3) Nom de l'image | Les silhouettes ont des **noms sans la région** (seulement l'empreinte, par l'option `assetFileNames` de Vite). Arrête la triche d'un appui long, pas celle des outils du navigateur ; en mode développement, les noms restent lisibles. |
| (4) Saisie vide | **Rien ne se passe**, sans message. |
| (5) Autre époque | Refusée **sans coûter d'essai**, avec une tournure sans article (les régions n'en ont pas dans les données). Partie du jour : « Alsace : une ancienne région (avant 2016), aujourd'hui dans la région Grand Est. » Partie libre, anciennes régions : « Grand Est : une région d'après 2016, qui regroupe Alsace, Champagne-Ardenne et Lorraine. » Le lien entre les époques est **déduit des départements** (`departements.json`), sans nouvelle donnée. En anglais aussi. |
| (6) Indices | **Tous montrés** une fois la partie finie (gagnée, perdue ou abandonnée), **sans distinction**. Le partage ne change pas. |
| (11) Résultats de la partie libre | La phrase de fin du bonus (« Bonus terminé : 1 département trouvé sur 2. »), la même que sur la page, comme le Java. |
| (7) Question d'outre-mer | Un petit tableau dans `textes.ts` : « Quel est le numéro de la Guadeloupe / de la Martinique / de la Guyane / de La Réunion / de Mayotte ? » ; en anglais « What is the number of Guadeloupe? », sans article. |
| (7) Focus | Quand le bonus commence par la question du numéro, le focus va **dans la saisie** (comme le Java) ; sinon, sur le titre, comme aujourd'hui. |
| (8) Suggestions | **« Finistère (29) »**, partout dans le bonus. Ne donne pas la réponse : en mode C, la difficulté est de savoir quelle forme est quel département. |
| (9) Clavier du téléphone | Au choix d'un département, la page **défile pour mettre le haut du bonus en haut de l'écran** ; si ça ne suffit pas, une carte plus petite sur téléphone. **À vérifier par l'utilisateur sur un vrai téléphone.** |
| (10) Nom à la fin du bonus | Affiché aussi **au clic** (le doigt sur iPhone comme ailleurs), avec la main au survol. Texte : « Clique ou passe sur un département pour voir son nom. » En anglais aussi. **À vérifier sur un iPhone.** |
| Outillage | Une **4e petite PR** après web.7.10 : mesurer `pool: 'vmThreads'`, puis taire l'avertissement du canvas. |
| (12) Carte de fin | **Plus tard**, dans sa propre étape. |

Choix faits en route, en codant (à valider avec les PR) :

- (5) Une région qui a seulement changé de nom : « Centre-Val de Loire : une région d'après 2016, appelée Centre avant
  2016. » (« qui regroupe Centre » sonnait faux). Un début de nom suffit, comme ailleurs : « champ » en partie du jour
  parle de Champagne-Ardenne.
- (9) Le défilement ne se fait que sur un écran tactile (`pointer: coarse`) : à la souris, il ferait sauter la page à
  chaque clic, pour rien.
- (11) La phrase de fin du bonus est aussi dans les résultats de la partie du jour, qui ne l'avaient pas non plus.
- (10) Le texte de fin ne parle plus du clavier (« Clique ou passe sur un département… »), comme décidé ; le clavier
  marche toujours.

## La liste des départements (web.7.12)

Idée de l'utilisateur, le 19 octobre 2026 : le bonus n'a pas de liste, contrairement à la partie (📃, la liste des
régions). Pendant le bonus, le bouton 📃 ouvre donc la **liste des départements**. **Décidée et faite le 19 octobre
2026**, depuis le cloud (PR #34 pour les décisions, #36 pour le code).

### Les décisions (validées le 19 octobre 2026)

Posées toutes ensemble, avec une recommandation chacune : acceptées, sauf le contenu (point 1), où l'utilisateur a
choisi **les 101 départements** (« ça serait trop simple sinon »).

| Sujet | Décision |
|---|---|
| Contenu | **Les 101 départements**, pas seulement ceux de la région : la liste limitée à la région donnerait toutes les réponses, et le bonus deviendrait un jeu d'association (comme les suggestions, déjà parmi les 101 depuis le 17 octobre 2026). L'**époque ne joue donc aucun rôle** : les départements sont les mêmes dans les deux. **Remplacé le 23 octobre 2026** (web.7.14) : seulement ceux de la région, les 101 devenant la version difficile. |
| Affichage | **Nom et numéro** (« Finistère (29) », comme les suggestions), **triés par nom** (ordre alphabétique de la langue, comme `ListeRegions`), sur deux colonnes. |
| Un clic | Il **répond pour le département sélectionné** sur la carte, comme un clic dans la liste des régions propose la région. Tant qu'aucun département n'est sélectionné, les noms sont **grisés**, avec « Clique d'abord sur un département ». |
| Déjà répondus | **Barrés et grisés**, comme les régions déjà proposées, sans vert ni rouge (ils sont sur la carte). Le nom lu par un lecteur d'écran le dit. |
| Outre-mer | La question y est le numéro (« Quel est le numéro de la Guadeloupe ? ») : la liste, avec ses numéros, la donnerait. Le bouton reste donc **celui des régions** pendant un bonus d'outre-mer. |
| Quand | Les départements **tant que le bonus est sur le plateau**, même fini (tout grisé, avec « Le bonus est fini »). Les régions de nouveau quand la silhouette revient (bonus passé avant toute réponse, nouvelle partie, nouveau jour). Chaque onglet (partie du jour, partie libre) a son propre état. |
| Le bouton | **Même icône 📃** ; l'infobulle et le nom lu changent : « Voir la liste des départements ». |
| ⚙️ et « Comment jouer » | Le réglage « Bouton 📃 » masque les deux listes, son texte le dit (« la liste des régions, ou des départements pendant le bonus ») ; une phrase dans « Comment jouer ». En français et en anglais. |
| Découpage | **Une seule étape**, **web.7.12**, une PR, étiquette `web-7.12` ; ces décisions notées d'abord par une petite PR (web.7.12.0). |

Décisions du découpage (validées le 19 octobre 2026, recommandations acceptées) : sont barrés **tous les
départements dont la place sur la carte est déjà jouée**, trouvés comme manqués (les donner ailleurs ne peut être que
faux) ; après un clic sur un nom, le **focus revient sur 📃** (ce que fait déjà `<dialog>`).

### Ce qui a été fait (PR #36)

- `domaine/bonus.ts` : `avecListe(bonus)` (mode C seulement, donc pas la question du numéro) et `repondus(bonus)`.
- `composants/ListeDepartements.tsx` ; `JeuBonus` garde la fenêtre et répond par `repondreAvec` (la même fonction
  que la saisie) ; `Plateau` note la demande de 📃 mais n'ouvre pas la liste des régions pendant le bonus.
- `src/liste.ts` (`useSignalerListe`) : chaque partie dit à `App` quelle liste ouvre 📃, pour le nom du bouton.
- Textes FR et EN, réglage ⚙️, « Comment jouer » ; `ListeDepartements.test.tsx` (9 tests), un test axe, et le test
  de `ListeRegions` adapté (après la victoire, 📃 ouvre les départements).
- Vérifié dans Chromium à 375 × 812 pixels, en clair et en sombre : la liste défile dans la fenêtre, les noms longs
  passent sur deux lignes, le département barré se voit, et le focus revient sur 📃.

Choix faits en route (à valider avec la PR) :

- Le texte de la fenêtre quand un département est choisi : « Clique sur le nom du département choisi sur la carte. »
- Le bouton 📃 n'a pas d'infobulle (`title`), ni avant ni maintenant : seul son nom lu (`aria-label`) change.
- Les modes A et B, cachés, gardent la liste des régions (`avecListe` ne vaut que pour le mode C).

### Ce que ça demandait dans le code (présenté avant de coder)

- **Le bouton 📃 appartient à `App`** (l'en-tête), qui ne sait pas si un bonus est affiché : `PartieDuJour` et
  `PartieLibre` devront le lui signaler, onglet par onglet (comme `demandeListe`, déjà un compteur par onglet).
- **Le département sélectionné est gardé dans `JeuBonus`** (état `choix`) : la liste des départements s'ouvre donc
  là, et non dans `Plateau`, qui lui transmet la demande quand un bonus est affiché.
- Un composant **`ListeDepartements.tsx`**, sur le modèle de `ListeRegions.tsx`, avec `DEPARTEMENTS` et le nom
  affiché des suggestions (`textes.bonus.departement`).
- Textes FR et EN (`textes.ts`), ⚙️, « Comment jouer ».
- Tests : ouverture pendant le bonus, un clic qui répond, noms grisés sans sélection, déjà répondus barrés,
  outre-mer (liste des régions), retour à la liste des régions, partie du jour et partie libre, axe.
- Leçons et plan.

## Le bonus simplifié (web.7.14)

Idée de l'utilisateur, le 23 octobre 2026 : simplifier le bonus des départements. Pendant le bonus, la **liste 📃**
et les **suggestions de la saisie** ne proposent plus que les **départements de la région** jouée, en partie du jour
comme en partie libre. Le bonus d'aujourd'hui (les 101 départements partout) devient une **option**, la « version
difficile ». Cela **remplace** deux décisions : les suggestions parmi les 101 (17 octobre 2026, « Le bonus revu ») et
la liste des 101 (19 octobre 2026, « La liste des départements »).

### Ce que ça demande dans le code (vu avant de décider)

- Les suggestions sont choisies à un seul endroit, `suggerer` dans `JeuBonus.tsx` : les 101 en mode C, ceux de la
  région en mode B (caché). Il suffit de faire dépendre ce choix de la difficulté, et plus seulement du mode.
- La liste 📃 trie les 101 départements dans `ListeDepartements.tsx` : elle prendra la même liste que la saisie.
- Un réglage ajouté prend tout seul sa valeur par défaut chez les joueurs qui en ont déjà d'enregistrés
  (`lireReglages`) : pas de nouvelle clé de stockage.

### Les décisions (validées le 23 octobre 2026)

Posées toutes ensemble, avec une recommandation chacune : **toutes acceptées**.

| Sujet | Décision |
|---|---|
| Par défaut | La **version simple**, pour tout le monde, joueurs actuels compris. Qui veut les 101 départements coche la case. |
| Le réglage | Une nouvelle rubrique **« Bonus 🗺️ »** dans ⚙️, avec la case **« Départements : version difficile »** et son aide : « La liste 📃 et les suggestions proposent les 101 départements, pas seulement ceux de la région. » En français et en anglais. |
| Quand il est fixé | À la **première réponse du bonus**, comme 🌀 et 🙈 au premier essai : un changement pendant un bonus commencé vaut pour le suivant. |
| Partie du jour et partie libre | La même règle dans les deux. |
| Autre région, version simple | Un nom écrit en entier d'un département d'une autre région est **refusé sans coûter de réponse** (« Ce département n'est pas dans la région »). En version difficile, rien ne change : c'est une réponse fausse qui compte. |
| Touche Entrée, version simple | Un début de nom qui n'évoque qu'**un** département **de la région** le joue (« fi » -> Finistère en Bretagne), comme les suggestions. |
| Partage | La version difficile a son repère, comme 🌀 et 🙈 : « 🗺️ 9/12 💪 ». La version simple n'en a pas. |
| Statistiques | Le même « Score moyen » pour les deux versions, sans les séparer. |
| Anciennes sauvegardes | Un bonus sauvé avant ce changement est relu comme **difficile** (il a été joué ainsi). |
| Outre-mer | Inchangé : la question du numéro, et 📃 garde la liste des régions. |
| « Comment jouer » | Une phrase sur la version simple et l'option. En français et en anglais. |
| Découpage | Trois PR empilées, fusionnées à la fin : **web.7.14.0** ce plan, **web.7.14.1** les règles, **web.7.14.2** le réglage et l'affichage. Étiquettes `web-7.14.0`, `web-7.14.1`, `web-7.14.2`, et `web-7.14`. |

### Les phases (une branche et une PR chacune)

0. ✅ **web.7.14.0 Le plan** (PR #42) : ce chapitre, et les anciennes décisions marquées comme remplacées.
1. ✅ **web.7.14.1 Les règles, sans affichage** (PR #43 ; `avecDifficulte` et `proposables` dans `bonus.ts`, le
   refus `'autre-region'` et son message, déjà affiché par `JeuBonus` pour que les types tiennent ; les tests qui
   donnaient « Gironde » comme réponse fausse en donnent une de la région) : `bonus.ts` (le bonus connaît sa difficulté ; une fonction donne les
   départements proposés, ceux de la région ou les 101 ; le refus sans coût d'un département d'une autre région en
   version simple), `sauvegarde.ts` (la difficulté gardée avec le bonus du jour, une ancienne sauvegarde relue comme
   difficile), `partage.ts` (le repère 💪), tests dont la relecture d'une ancienne sauvegarde.
2. ✅ **web.7.14.2 Le réglage et l'affichage** (PR #44 ; 305 tests ; vérifié dans le navigateur intégré en partie
   libre : « s » ne suggère que la Somme dans les Hauts-de-France, la liste 📃 a 5 noms, puis 101 avec l'option, et le
   bonus commencé en difficile le reste quand on décoche ; ⚙️ lisible à 375 pixels en sombre) : `reglages.ts` et `Reglages.tsx` (la rubrique « Bonus 🗺️ »),
   `PartieDuJour` et `PartieLibre` (la difficulté fixée à la première réponse), `JeuBonus` et `ListeDepartements`
   (la liste de la phase 1), textes FR et EN, « Comment jouer », tests (dont axe), vérification à 375 pixels en clair
   et en sombre, leçons, plan.

## La carte de fin en couleur (web.7.15)

Le point 12 des corrections du 18 octobre 2026 (« Carte de fin » dans « Les améliorations à reprendre »). Une
maquette a été montrée le 23 octobre 2026 ; l'utilisateur l'a beaucoup aimée et a demandé de garder l'idée :
[`docs/maquettes/carte-de-fin-en-couleur.png`](maquettes/carte-de-fin-en-couleur.png). Elle a été dessinée avec les
vrais contours (`src/images/cartes/nouvelles.json`), et ses chiffres viennent des vraies règles (`geographie.ts`) :
l'Occitanie trouvée en 5 essais, en thème clair et en thème sombre.

### L'idée (la maquette)

- La **réponse** reste en **bleu foncé**, comme aujourd'hui.
- Chaque **région proposée** est colorée selon sa **proximité** : un dégradé du **jaune pâle** (loin) au **vert
  vif** (près), les couleurs des carrés 🟨 🟩 du partage. Le Grand Est à 7 % est presque jaune ; la
  Nouvelle-Aquitaine à 73 % est bien verte.
- Une **pastille numérotée** montre l'ordre des essais : on voit le chemin qui se rapproche.
- Les régions jamais proposées gardent la couleur neutre d'aujourd'hui (`carte-fond`).
- Sous la carte de la maquette : une légende du dégradé, et un rappel du tableau des essais (pour expliquer
  l'image, pas forcément à garder).

### Ce que ça demande dans le code (vu avant de décider)

- `FinDePartie.tsx` a déjà toute la partie (`partie`) : il suffit de donner ses essais à `CarteFrance`, au lieu de la
  seule cible.
- `CarteFrance.tsx` colore déjà la réponse par une classe ; il faudra une couleur calculée par essai (style
  `fill`), les pastilles, et dessiner les régions proposées après les autres (en SVG, le dernier dessiné passe
  devant).
- La couleur selon la proximité est une règle pure, testable sans affichage, à côté de `carres()` dans
  `domaine/partage.ts`.
- L'outre-mer est déjà dans ses encadrés : une région d'outre-mer proposée s'y colore comme les autres.

### Les décisions (validées le 23 octobre 2026)

Posées toutes ensemble, avec une recommandation chacune : **toutes acceptées** (« Ok pour tout »).

| Sujet | Décision |
|---|---|
| La couleur | Un **dégradé continu** du jaune pâle (0 %) au vert vif (99 %), comme la maquette, et pas trois paliers comme les carrés ⬜🟨🟩 : il distingue 41 % de 54 %. |
| Les numéros | Une **pastille numérotée** sur chaque région proposée, dans l'ordre des essais. |
| La légende | **Une ligne fine** sous la carte : le dégradé, « 0 % » et « 99 % », et le bleu de la réponse. |
| Le tableau | **Pas de rappel** du tableau des essais sous la carte : il est déjà sur le plateau. |
| Partie perdue ou abandonnée | **Pareil** : la réponse en bleu, les essais en couleur. |
| Partie libre | **La même carte**, dans les deux époques. |
| Thème sombre | **Le même dégradé** (lisible sur la maquette). |
| Au survol | Le **nom** de chaque région colorée. |
| Lecteurs d'écran | Le texte de la carte lit les essais : « Occitanie en bleu ; tes essais : 1 Grand Est, 7 % ; … ». En anglais aussi. |
| Partage | **Inchangé**. |
| Découpage | **Deux PR** empilées (ci-dessous). |

### Le découpage (validé le 23 octobre 2026)

Deux PR empilées, **fusionnées en squash le 23 octobre 2026**, étiquettes `web-7.15.0`, `web-7.15.1` et `web-7.15` :

0. ✅ **web.7.15.0 Le plan** (PR #46) : ce chapitre, avec les décisions ci-dessus.
1. ✅ **web.7.15.1 La carte en couleur** (PR #47 ; 314 tests ; `couleurProximite` dans `partage.ts`,
   `centreDeGravite` et `morceaux` dans `contours.ts` ; choix fait en route : la pastille d'une région d'outre-mer
   va dans le coin de son encadré, sinon elle cachait la région ; la légende ne s'affiche que s'il y a d'autres
   essais que la réponse ; vérifié dans le navigateur intégré, partie libre perdue en 6 essais, à 375 pixels en
   sombre) : la couleur selon la proximité (règle pure, avec ses tests), `CarteFrance`
   (les essais colorés, les pastilles, la légende, le nom au survol, le texte pour les lecteurs d'écran),
   `FinDePartie`, textes FR et EN, tests (dont axe), vérification à 375 pixels en clair et en sombre, en partie du
   jour et en partie libre (les deux époques), leçons, plan.

## Les corrections et le coup de neuf (web.7.16)

Demandé par l'utilisateur le 25 octobre 2026 : « des vérifications de bugs et d'amélioration d'esthétique », et des
phases pour les traiter. Le jeu a été vérifié le même jour **sans rien modifier** : lint, build et tests (**314 sur
314** ; 71 s, car ils tournaient en même temps que l'installation et le build) ; tout le code des composants relu ;
une partie du jour (Martinique, gagnée en 3 essais, avec le bonus) et une partie libre en anciennes régions
(Picardie en 5 essais) jouées dans le navigateur intégré, sur ordinateur puis à 375 × 812 en thème sombre.

### Les bugs

| # | Problème | Cause |
|---|---|---|
| 1 | Le bonus peut rester bloqué sur « Chargement… » | `useContours` (`src/contours.ts`) n'a pas de `.catch` : si le téléchargement des contours échoue (plus de réseau, ou une mise en ligne qui a renommé les fichiers pendant que la page restait ouverte), le message ne part jamais |
| 2 | En partie libre, le sous-titre dit « Devine la région française du jour » | `textes.sousTitre` ne dépend pas de l'onglet (`App.tsx`) |
| 3 | Pendant le bonus de la partie libre, « Nouvelle partie » reste sous la carte : un clic perd le bonus, sans confirmation | Le bloc `fin` du plateau s'affiche dès que la partie est finie, bonus en cours ou non |
| 4 | 📊 : « Score moyen 0 % » alors qu'aucun bonus n'a été joué | `Statistiques.tsx` affiche le pourcentage même quand `bonusJoues` vaut 0 |
| 5 | Liste fermée : il faut appuyer deux fois sur ↓ pour surligner la première suggestion | Dans `touche()` (`Saisie.tsx`), la liste lue est celle d'avant l'ouverture (vide) |

### L'esthétique

| # | Problème | Où |
|---|---|---|
| 6 | À 375 pixels, le titre passe sur deux lignes : « n° 13 » tombe sous « Francle » (le bouton FR / EN, ajouté après web.6.3, prend la place) | En-tête |
| 7 | 📊 : « Série en cours » et « Meilleure série » font deux lignes, leurs chiffres ne sont plus alignés avec les autres | `Statistiques.tsx` |
| 8 | Mode C à 375 pixels : le texte d'exemple est coupé (« Clique d'abord sur un départe… ») | Saisie du bonus |
| 9 | « 1 département trouvé sur 1. » laisse « 1. » seul sur sa ligne | Espace insécable manquante (`textes.ts`) |
| 10 | Les messages qui expliquent (« Alsace : une ancienne région… », « déjà proposée ») sont en rouge, comme des erreurs | `Plateau.tsx`, `JeuBonus.tsx` |
| 11 | Carte de fin : 58 %, 71 % et 90 % ont presque le même vert. En métropole, la proximité dépasse presque toujours 50 % (la Bretagne vaut même 51 % depuis la Martinique) : la moitié jaune du dégradé ne sert pas | `couleurProximite` (`partage.ts`) |
| 12 | Carte de fin : une réponse d'outre-mer se voit à peine (encadré minuscule, la pastille la cache en partie) | `CarteFrance.tsx` |
| 13 | Les boutons « Non » (abandon, changement d'époque) ont une bordure de la couleur du texte, pas `border-bord` | `Plateau.tsx`, `PartieLibre.tsx` |
| 14 | Les icônes de l'en-tête sont des emoji, dessinés différemment par chaque système (❓ rouge sous Windows, 📊 multicolore) | En-tête |
| 15 | Les réglages sont une longue liste de boutons radio | `Reglages.tsx` |
| 16 | « Comment jouer » est un bloc de texte | `Aide.tsx` |
| 17 | Sous un bonus fini, la page répète le résultat (« Bonus terminé… », puis « Bravo… La réponse : … ») | `JeuBonus.tsx`, bloc `fin` des deux parties |

Laissés de côté : Open Graph et `theme-color` (déjà prévus avec web.8) ; le site chargé au départ pèse 362 Ko (les
cartes des deux époques y sont, alors qu'elles ne servent qu'à la fin) ; l'empreinte d'une silhouette ne change pas
d'une mise en ligne à l'autre (on pourrait apprendre « C5fvIIqz = Corse » : triche très improbable).

### La maquette du coup de neuf

[`docs/maquettes/coup-de-neuf.png`](maquettes/coup-de-neuf.png), dessinée le 25 octobre 2026 avec les vraies
silhouettes et les vrais contours (script Node jetable, puis Edge sans fenêtre), en clair et en sombre, à la largeur
d'un téléphone. **Validée par l'utilisateur le 25 octobre 2026** (« c'est effectivement beaucoup mieux »), après la
fusion du plan (PR #49). Quatre écrans :

1. **L'en-tête en icônes** : quatre icônes dessinées en SVG (aide, réglages, liste, statistiques), d'un trait de la
   couleur du texte, à la place des emoji ; le titre et son numéro tiennent sur une ligne. Le message
   d'information est neutre (gris, sur fond `surface`, précédé de ⓘ), plus en rouge.
2. **Les réglages groupés** : langue, thème et distances en boutons côte à côte (le choix en bleu Francle) ; les
   modes difficiles, le bouton liste et la version difficile du bonus en interrupteurs, avec leur explication en
   petit.
3. **« Comment jouer » illustré** : une vraie ligne du tableau (Normandie, 251 km, ↗️, 76 %) avec, dessous, ce que
   veut dire chaque colonne ; puis quatre lignes courtes avec une icône (indices, bonus, partie du jour et partie
   libre, modes difficiles).
4. **La fin de partie sur la page** : sous la carte du bonus, un seul bloc de bilan (« 🎉 Martinique, trouvée en 3
   essais », « Bonus : 1 département sur 1 · 100 % »), avec « Voir les résultats » et « Partager » côte à côte ; plus
   de phrase répétée.

### Les décisions (validées le 25 octobre 2026)

L'utilisateur a accepté **toutes les recommandations** (« oui pour tes recommandations »), sauf la phase 4, qu'il veut
faire **elle aussi**, avec des maquettes proposées par Claude.

| Sujet | Décision |
|---|---|
| (1) Contours | Un message « Impossible de charger la carte. » et un bouton **Réessayer**. Le bonus reste là, « Passer » marche toujours. |
| (3) « Nouvelle partie » | **Caché** tant que le bonus est en cours : « Passer » suffit pour en sortir. |
| (4) Score moyen | **« – »** tant qu'aucun bonus n'a été joué. |
| (11) Le dégradé | Il **commence à 50 %** : en dessous, jaune pâle ; de 50 à 99 %, du jaune au vert. La règle de proximité ne change pas, seulement la couleur (et la légende : « 50 % », « 99 % »). **Remplacé le 30 octobre 2026** (web.7.19) : de 0 à 100 %, la plupart des essais étant sous 50 %. |
| (10) Les messages | **Neutres** (`text-discret`) pour ce qui explique ; le rouge seulement pour les vraies erreurs. |
| Phase 4 | **Faite elle aussi**, après les trois autres, **comme la maquette** (ci-dessus, validée le 25 octobre 2026) : les quatre écrans tels quels. |
| Les autres points | Corrigés comme proposé (2, 5 à 9, 12, 13). |

### Les phases (une branche et une PR chacune, empilées, fusion en squash à la fin)

0. ✅ **web.7.16.0 Le plan** : ce chapitre, la maquette (PR #49 et #50).
1. ✅ **web.7.16.1 Les bugs** : 1 à 5. `useContours` renvoie un état (`contours`, `echec`, `reessayer`) et accepte une
   fonction de téléchargement (pour les tests) ; `sousTitreLibre` ; « Nouvelle partie » caché pendant le bonus ;
   `aucunScore` (« – ») ; ↓ compte les suggestions à venir quand la liste est fermée.
2. ✅ **web.7.16.2 Le téléphone** : 6 à 9. Emoji de l'en-tête en `text-xl` sur téléphone et titre en
   `whitespace-nowrap` (mesuré : 36 pixels de haut, une ligne) ; `justify-end` dans les statistiques ; « Clique d’abord
   sur la carte » (185 pixels pour environ 210 de place) ; espace insécable avant le total du bonus.
3. ✅ **web.7.16.3 Les couleurs et les messages** : 10 à 13. `src/message.ts` (sorte `info` ou `erreur`) et
   `composants/Message.tsx` ; `DEBUT_DEGRADE` (50) dans `partage.ts` ; l'encadré de la réponse d'outre-mer en bleu,
   dessiné en dernier ; `border-bord` sur les boutons « Non ».
4. ✅ **web.7.16.4 Le coup de neuf** : 14 à 17, comme la maquette. `composants/Icones.tsx` (quatre SVG) ; réglages en
   boutons groupés (`has-[:checked]:`) et interrupteurs (`peer-checked:`), sur les vrais `<input>` ; « Comment jouer »
   avec une vraie ligne du tableau ; `composants/Bilan.tsx` (« Résumé de la partie »), avec le partage sur la page.

Choix faits en route (à valider avec les PR) :

- (1) « Réessayer » relance le téléchargement ; **pas vérifié sur une vraie coupure** (le test simule l'échec). Si le
  navigateur garde en mémoire l'échec d'un `import()`, seul un rechargement de la page aidera.
- (6) À 375 pixels, `gap-x-2` dans l'en-tête : le titre touchait le bouton FR / EN.
- (10) Restent rouges : « Cette région n’existe pas », « Ce n’est pas un département », « Écris un numéro… ». Deviennent
  neutres : « Plusieurs… possibles », « déjà proposée », « déjà trouvé », « pas dans la région », l'autre époque.
- (16) Les textes de « Comment jouer » sont raccourcis (FR et EN) ; les emoji de l'en-tête n'y sont plus cités
  (« Bouton liste dans l’en-tête » dans les réglages).
- (17) La dernière réponse du bonus (« Juste : Martinique (972). ») reste sous sa carte ; la maquette ne la montrait pas.
  Le partage est dans le bilan, sauf pendant le bonus.
- Vu en vérifiant, **pas changé** : les silhouettes sont dessinées département par département depuis web.2 (4 tracés
  pour la Bretagne), ce qui laisse voir leurs limites, donc leur nombre. À décider plus tard si ça gêne.

Vérifié le 25 octobre 2026 : 318 tests, lint, build ; dans le navigateur intégré, en clair et en sombre, en taille
ordinateur, et à 375 pixels par script (les captures à cette largeur sortaient rognées).

Le plan est fusionné (PR #49, étiquette `web-7.16.0`, commit `d7492e6`), la validation de la maquette notée par une
petite PR de notes (web.7.16.0.1, sans étiquette).

Étiquettes : `web-7.16.0` à `web-7.16.4`, puis `web-7.16`, **toutes posées** (vérifié le 30 octobre 2026). Le code
est fait et fusionné (voir « Où on en est » plus haut).

## L'icône de la liste (web.7.17)

Relevé par l'utilisateur le 28 octobre 2026 : l'icône de la liste (trois lignes à puces, depuis web.7.16.4) n'est pas
claire. Elle ressemble au menu « hamburger » (☰) des sites, ne dit rien du jeu, et aucun bouton à icône de l'en-tête
n'avait d'infobulle (le nom était dans `aria-label`, que la souris ne montre pas).

Décisions **validées le 28 octobre 2026** (quatre variantes montrées : actuelle, hexagone, A → Z, icône + mot) :

| Sujet | Décision |
|---|---|
| Icône | **Un hexagone** (la France) avec trois lignes de texte, même grille 24 × 24 et même trait que les autres. |
| Régions et départements | **Une seule icône** pour les deux listes : le bouton reste au même endroit, son nom change déjà. |
| Infobulles | **Oui**, sur les quatre boutons à icône (aide, réglages, liste, statistiques), par `title`. |
| Étape | Une petite étape, **web.7.17**, une PR, étiquette `web-7.17`. |

Fait le même jour : `IconeListe` redessinée (`composants/Icones.tsx`) ; dans `App.tsx`, le nom des quatre boutons
passe de `aria-label` à `title` (les deux à la fois feraient lire le nom deux fois par certains lecteurs d'écran) ; un
test vérifie l'infobulle. Le bouton FR / EN n'a pas changé : il montre déjà du texte. Vérifié : 319 tests, lint, build ;
dans le navigateur intégré, l'en-tête tient à 375 pixels (titre sur une ligne, page de 375 pixels de large).

## Les corrections relevées le 29 octobre 2026 (web.7.18)

Demandé par l'utilisateur le 29 octobre 2026 : « une passe d'analyse de bugs et d'améliorations d'interface, sans rien
commencer ». Le jeu a été vérifié **sans rien modifier** : lint, build et tests (**319 sur 319**, 44 s) ; tout le code
des composants relu ; une partie du jour (Nouvelle-Aquitaine, gagnée en 5 essais, bonus passé après une réponse) et
une partie libre jouées dans le navigateur intégré, à 375 × 812 puis en taille ordinateur, en clair, en sombre et en
anglais. Les points déjà notés ailleurs (limites des départements dans les silhouettes, Open Graph…) ne sont pas
repris.

### Les bugs

| # | Problème | Pour le reproduire | Cause |
|---|---|---|---|
| 1 | Changer d'époque pendant le bonus de la partie libre perd la partie et le bonus, **sans confirmation** | Partie libre : gagner, puis cliquer « Anciennes régions » pendant le bonus | `choisirEpoque` (`PartieLibre.tsx`) ne demande confirmation que si la partie est en cours ; une partie gagnée ne l'est plus. Le même défaut que « Nouvelle partie » (web.7.16.1), par un autre chemin |
| 2 | Au clavier, la suggestion surlignée sort de la liste, qui ne défile pas | Partie libre, anciennes régions : « c » (7 suggestions), puis 6 fois ↓ : « Poitou-Charentes » est surlignée mais cachée | La liste fait 240 pixels au plus (`max-h-60`) et rien n'appelle `scrollIntoView` sur l'option choisie (`Saisie.tsx`). Pire avec les 101 départements de la version difficile |
| 3 | Le focus du clavier est perdu après la fenêtre des résultats du bonus | Une réponse au bonus, « Passer », puis Échap : `document.activeElement` est `<body>` | La fenêtre rend le focus au bouton « Passer », qui a disparu entre-temps |
| 4 | Sélectionner du texte dans une fenêtre et relâcher la souris sur le fond gris ferme la fenêtre | Glisser depuis un texte de « Comment jouer » jusqu'au fond | `Fenetre.tsx` regarde la cible du `click`, pas l'endroit où le bouton a été enfoncé |
| 5 | « Comment jouer » et les résultats peuvent s'ouvrir l'un sur l'autre | Effacer `francle.aide-vue.v1` avec une partie du jour finie, puis recharger | Les deux fenêtres s'ouvrent d'emblée, chacune de son côté. Très rare pour un vrai joueur |

### Les soucis d'interface

| # | Problème | Piste |
|---|---|---|
| 6 | « Comment jouer » : les explications ne tombent pas sous leur colonne (« la distance entre les capitales » à cheval entre le nom et la distance), surtout en anglais | Le décalage est écrit à la main (`pl-20`, trois colonnes égales) : une seconde ligne dans le même `<table>` suivrait les colonnes |
| 7 | Les suggestions proposent une région déjà jouée, ensuite refusée (« déjà proposée ») | La retirer des suggestions, ou la barrer comme dans la liste |
| 8 | Un vide sous les boutons du bilan | La ligne « Copié » sous « Partager » garde sa place même vide (`min-h-5`) |
| 9 | « Copié ! » reste affiché pour toujours ; un second clic n'annonce rien de nouveau | Effacer le message après 2 ou 3 secondes |
| 10 | À 375 pixels, « trouvée en 5 essais » laisse « essais » seul sur sa ligne | Une espace insécable entre le nombre et « essais » |
| 11 | La page saute à l'arrivée de la carte du bonus (« Chargement… » : 224 pixels, la carte : environ 300) | Donner au cadre d'attente la hauteur de la carte |
| 12 | En anglais avec les miles, la superficie reste en km² | **À décider** : mi², ou km² gardé exprès (l'unité ne concerne que les distances) |
| 13 | Bonus d'outre-mer (question du numéro) : le bouton liste ouvre la liste des régions, toute grisée | Masquer ou désactiver le bouton dans ce cas |
| 14 | À 375 pixels, « Provence-Alpes-Côte d'Azur » passe sur deux lignes dans le tableau | Détail : une police plus petite pour les noms sur téléphone |

Les plus utiles, selon Claude : les bugs 1 à 3, puis 6, 7 et 10. Le point 12 attend d'abord l'avis de l'utilisateur.

### Comment ils ont été trouvés

- (1) En lisant le code : pour chaque action qui perd quelque chose, chercher tous les chemins qui y mènent
  (`recommencer(` est appelé trois fois) et vérifier qu'ils posent tous la même condition.
- (2) Dans la console du navigateur : `getBoundingClientRect()` de l'option surlignée comparé à celui de la liste.
- (3) Après chaque fermeture de fenêtre, `document.activeElement` dans la console : `<body>` veut dire focus perdu.
- La question à se poser : quand un élément disparaît (bouton, saisie), où vont le focus et les actions qui y menaient ?

### À décider

- **Découpage : une seule PR**, web.7.18, étiquette `web-7.18` (décidé par l'utilisateur le 29 octobre 2026) ;
  `web-7.18.0` pour ce plan.
- **Points retenus : les 14** (décidé par l'utilisateur le 29 octobre 2026).
- **(12) Superficie : en mi² quand l'unité est le mile** (décidé par l'utilisateur le 29 octobre 2026). L'indice
  « Superficie » suit alors l'unité des distances (84 060 km² donnent environ 32 456 mi²).
- Tout est décidé.

### Ce qui a été fait (web.7.18, le 29 octobre 2026)

Codé sur le départ de l'utilisateur (« tu peux lancer »), dans une seule PR :

- (1) `PartieLibre.tsx` : `bonusAPerdre` ; la question devient « Changer d'époque ? Le bonus en cours sera perdu. ».
- (2) `Saisie.tsx` : `scrollIntoView({ block: 'nearest' })` sur la suggestion surlignée.
- (3) `Fenetre.tsx` : `repli`, le bouton qui reprend le focus s'il est retombé sur la page, **ou s'il est encore dans
  la fenêtre fermée** (vu dans un vrai navigateur : à l'évènement `close`, le focus est toujours sur ✕). « Voir les
  résultats » pour la partie du jour, « Nouvelle partie » pour la libre.
- (4) `Fenetre.tsx` : un clic sur le fond ne ferme que si le bouton y a aussi été enfoncé (`onMouseDown`).
- (5) `PartieDuJour.tsx` : les résultats ne s'ouvrent pas d'emblée tant que « Comment jouer » n'a pas été vu.
- (6) `Aide.tsx` : les explications dans une seconde ligne du tableau de l'exemple.
- (7) `Plateau.tsx` : les régions déjà proposées retirées des suggestions.
- (8, 9) `Partager.tsx` : le message ne prend de place que quand il existe, et s'efface au bout de 3 s (`DUREE_MESSAGE`).
- (10) `textes.ts` : espace insécable avant « essais » / « tries », dans le bilan et le message de fin.
- (11) `CarteDepartements.tsx` : le cadre d'attente passe de 224 à 256 pixels (`h-64`), la hauteur de la carte.
- (12) `textes.superficie(km², unité)` remplace `kilometresCarres` ; `Indices` reçoit l'unité.
- (13) `liste.ts` : `'aucune'` (bonus sans liste) ; le bouton liste de l'en-tête est alors grisé.
- (14) `TableauEssais.tsx` : `px-1.5 sm:px-2` (mesuré : 6 pixels de marge suffisent, police inchangée).

Vérifié : 331 tests (dont `Corrections.test.tsx`, 11 tests, et un dans `Saisie.test.tsx` ; deux tests mis à jour pour
la seconde ligne de l'aide et le bouton grisé), lint, types, build ; dans le navigateur intégré à 375 × 812 : aide
alignée (mesurée), PACA sur une ligne, bilan sans vide, 658 mi² pour la Guadeloupe, bouton liste grisé en outre-mer,
confirmation d'époque pendant le bonus, focus sur « Nouvelle partie » après Échap. Pas vérifié sur un vrai téléphone.

## Les corrections relevées le 30 octobre 2026 (web.7.19)

Demandé par l'utilisateur le 30 octobre 2026 : « une analyse d'amélioration, de bugs, d'interface, et de
fonctionnalités, sans rien commencer ». Le jeu a été vérifié **sans rien modifier** : lint, build et tests (**331 sur
331**, 60 s) ; tout le code des composants relu ; une partie du jour (Auvergne-Rhône-Alpes, gagnée en 4 essais, bonus
11 sur 12, avec la liste des départements) et trois parties libres (Guadeloupe en anglais, en sombre et en mode 🌀,
avec la question du numéro ; Mayotte perdue en mode 🙈, anciennes régions ; Provence-Alpes-Côte d'Azur avec le bonus)
jouées dans le navigateur intégré, à 375 × 812 puis en taille ordinateur. Les points déjà notés ailleurs ne sont pas
repris.

### Les bugs

| # | Problème | Pour le reproduire | Cause |
|---|---|---|---|
| 1 | La page se bloque, sans fenêtre visible : plus aucun clic ne marche ; seul Échap (absent au doigt) la débloque, sinon il faut recharger | Donner la dernière réponse d'un bonus, puis toucher l'autre onglet dans la seconde et demie qui suit | La pause avant les résultats (`usePause`, `PartieLibre.tsx` et `PartieDuJour.tsx`) appelle `showModal()` (`Fenetre.tsx`) sur une fenêtre dont l'onglet est caché (`hidden`, `App.tsx`). Une fenêtre modale rend le reste de la page inactif, mais dans un parent caché elle ne s'affiche pas. Vu dans la console : `document.elementFromPoint` au centre de « Voir les résultats » renvoie `<html>` |
| 2 | Carte de fin : la plupart des essais ont le même jaune pâle (Bretagne 0 %, Grand Est 32 % et Occitanie 36 % pour Auvergne-Rhône-Alpes) | Toute partie dont des essais sont sous 50 % | Le dégradé commence à 50 % (`DEBUT_DEGRADE`, `domaine/partage.ts`, décidé à web.7.16 sur une partie où la réponse était la Martinique). Mais la formule met à 0 % la région de métropole la plus éloignée : mesuré sur toutes les paires de régions actuelles, 90 sur 156 sont sous 50 % pour une réponse en métropole, 65 sur 85 pour une réponse d'outre-mer |

### Les soucis d'interface

| # | Problème | Piste |
|---|---|---|
| 3 | Mode 🙈 : la silhouette n'est jamais montrée, même la partie perdue ou abandonnée ; en mode 🌀, elle reste tournée (`Plateau.tsx`) | À la fin, la vraie silhouette, à l'endroit |
| 4 | Partie libre : une fois la fenêtre des résultats fermée, impossible de revoir la carte de fin (le bilan n'a que « Nouvelle partie ») | Un bouton « Voir les résultats », comme en partie du jour |
| 5 | Le bouton liste grisé (bonus d'outre-mer) garde l'infobulle « Voir la liste des régions » (`App.tsx`) | Une infobulle qui dit pourquoi il est grisé, ou aucune |
| 6 | La fenêtre dit « Bravo, trouvé en 4 essais ! » puis « La réponse : … » ; le bilan sous le plateau dit « 🎉 Auvergne-Rhône-Alpes, trouvée en 4 essais » | Une seule phrase, la même aux deux endroits |
| 7 | Les barres des statistiques mettent leur nom (`aria-label`) sur un `<span>` sans rôle (`Statistiques.tsx`) : certains lecteurs d'écran l'ignorent. Relevé en lisant le code, pas vérifié avec axe | `role="img"`, ou un texte `sr-only` |

### Les fonctionnalités

Déjà notées (« Les améliorations à reprendre » et web.8) : le compteur de la partie libre, le mode « métropole
seulement », le repère « voisine », le défi (web.8.1, questions 5 à 10 en attente). Nouvelles idées :

- **Le compte à rebours sur la page**, dans le bilan de la partie du jour, et plus seulement dans la fenêtre.
- **Mode 🙈 : révéler la silhouette** au bout de quelques essais (la moitié de cette idée est déjà notée).
- **Une partie libre « départements »** (plus grosse) : deviner un département d'après sa forme. Les données existent ;
  il faudrait une silhouette par département (`outils/generer_images.py`).

Les plus utiles, selon Claude : les bugs 1 et 2 (le 1 bloque le jeu sur téléphone), puis 3, 4 et 5 ; côté
fonctionnalités, le compteur de la partie libre irait bien avec le point 4.

Noté en passant et corrigé avec ce plan : « Où on en est » disait encore l'étiquette `web-7.18` « prévue ».

### Comment ils ont été trouvés

- (1) En lisant `usePause` : une action qui arrive plus tard, et si l'écran a changé entre-temps ? Puis reproduit dans
  le navigateur, et confirmé par `document.elementFromPoint`.
- (2) Trois essais de la même couleur dans une vraie partie ; puis `geographie.ts` importé dans la console du
  navigateur (`await import('/francle-web/src/domaine/geographie.ts')`) pour calculer toutes les paires.
- La question à se poser : une règle « en pratique, c'est toujours… », sur combien de cas a-t-elle été vérifiée ?

### À décider

- **Découpage : une seule PR**, web.7.19, étiquette `web-7.19` (décidé par l'utilisateur le 30 octobre 2026) ;
  `web-7.19.0` pour ce plan.
- **Points retenus : les 7** (décidé par l'utilisateur le 30 octobre 2026).
- **(2) Le dégradé : continu, de 0 à 100 %** (décidé par l'utilisateur le 30 octobre 2026), avec la luminosité qui
  varie assez pour que les verts restent distincts (le défaut relevé à web.7.16 : 58 % et 90 % presque pareils). La
  légende dit « 0 % » au lieu de « 50 % ». Remplace la décision (11) du 25 octobre 2026 (« Il commence à 50 % »).
- **(5) L'infobulle du bouton grisé : elle dit pourquoi** (décidé par l'utilisateur le 30 octobre 2026) :
  « Pas de liste pour cette question », « No list for this question » en anglais. Elle sert aussi de nom au bouton
  pour les lecteurs d'écran (`title`, depuis web.7.17).
- **Les fonctionnalités : plus tard** (décidé par l'utilisateur le 30 octobre 2026). Web.7.19 ne fait que les 7
  corrections ; les idées nouvelles (compte à rebours sur la page, silhouette révélée en 🙈, partie libre
  « départements ») rejoignent les candidates des prochaines étapes.
- Tout est décidé. Le code attend le signal de départ de l'utilisateur.

### Ce qui a été fait (web.7.19, le 30 octobre 2026)

Codé sur le départ de l'utilisateur (« tu peux lancer web.7.19 »), dans une seule PR :

- (1) `panneau.ts` : le contexte `PanneauVisible`, donné par `App.tsx` à chaque onglet ; `Fenetre.tsx` n'appelle
  `showModal()` que si son panneau est affiché, et s'ouvre au retour sur l'onglet. Vérifié dans le navigateur : la
  réponse au bonus de la Guadeloupe, puis l'onglet « Partie du jour » dans la seconde : aucune fenêtre ouverte, la page
  répond (`elementFromPoint` tombe bien sur « Abandonner ») ; de retour sur la partie libre, les résultats sont là.
- (2) `domaine/partage.ts` : `DEBUT_DEGRADE` disparaît ; le dégradé va de 0 à 100 %, la luminosité de 78 à 28 %
  (58 % et 90 % : 19 points d'écart). La légende dit « 0 % ». Vu dans le navigateur : un premier essai (luminosité de
  88 à 28 %) donnait à 0 % un jaune presque blanc, confondu avec les régions non proposées ; le bas du dégradé a été
  foncé (78 %).
- (3) `Plateau.tsx` : la partie finie, la silhouette est montrée, à l'endroit, même en modes 🙈 et 🌀.
- (4) `PartieLibre.tsx` : « Voir les résultats » dans le bilan (bouton bordé, « Nouvelle partie » restant le bouton
  principal). Il devient aussi le repli du focus à la fermeture de la fenêtre (« Nouvelle partie » est caché pendant le
  bonus).
- (5) `textes.liste.aucune` : « Pas de liste pour cette question », titre du bouton liste quand il est grisé.
- (6) `textes.resultat(partie, nom, libre)` remplace `fin` et `bilan.gagnee` : la même phrase dans le bilan et dans
  la fenêtre (`FinDePartie` reçoit `libre` au lieu de `message`, et la ligne « La réponse : » à part disparaît).
- (7) `Statistiques.tsx` : `role="img"` sur les barres.

Vérifié : 336 tests (dont 5 nouveaux dans `Corrections.test.tsx` ; les tests qui citaient « Bravo, trouvé en… »,
le « 50 % » de la légende et le nom du bouton grisé mis à jour), lint, types, build ; dans le navigateur intégré à
375 × 812, en clair et en sombre : bug 1 (ci-dessus), carte de fin (0 %, 5 %, 32 %, 36 % de couleurs distinctes),
silhouette révélée après abandon en modes 🙈 🌀, « Voir les résultats » en partie libre et focus rendu après Échap.
Une des lectures du focus a d'abord donné `<body>`, puis les deux essais suivants ont donné « Voir les résultats » :
pas reproduit, sans doute le panneau du navigateur pas au premier plan. Pas vérifié avec un vrai lecteur d'écran (7),
ni sur un vrai téléphone.

## Les corrections relevées le 9 novembre 2026 (web.7.20)

Demandé par l'utilisateur le 9 novembre 2026 : « une passe de vérif de bug, de tests et d'amélioration simple comme de
l'interface », avec un rapport avant de commencer quoi que ce soit. Le jeu a été vérifié **sans rien modifier**, depuis
le cloud : lint, build et tests (**336 sur 336**, 18 s, aucun avertissement dans la sortie) ; le code relu (App, les
deux parties, plateau, saisie, fenêtres, bonus, partage, sauvegarde, réglages, statistiques) ; une partie du jour
(Corse, gagnée en 3 essais, bonus 2 sur 2, partage copié) et des parties libres (anglais et sombre avec les anciennes
régions ; modes 🌀 + 🙈 jusqu'à l'abandon) jouées dans Chromium piloté par un script Playwright, à 375 × 812 puis en
taille ordinateur. Les points déjà notés ailleurs (Open Graph, `theme-color`, limites des départements dans les
silhouettes…) ne sont pas repris.

Vérifié et sans défaut : les noms des régions de chaque époque (18 actuelles, 27 anciennes), en français et en
anglais (90 noms), et 5 variantes de chacun (minuscules, sans accents, espaces au lieu des tirets, espaces autour,
apostrophe courbe), donnent tous la bonne région avec `deviner()` ; aucune
carte de département n'est chargée avant la victoire (rien ne trahit la réponse dans l'onglet Réseau) ; le focus revient
bien sur « Voir les résultats » après Échap ; la silhouette est révélée, à l'endroit, après un abandon en 🌀 + 🙈.

### Les bugs

| # | Problème | Pour le reproduire | Cause |
|---|---|---|---|
| 1 | Un second clic sur « Partager » dans les 3 s : le message disparaît trop tôt, et un lecteur d'écran ne l'annonce pas une seconde fois | Cliquer sur « Partager », puis encore 2,5 s plus tard : « Résultat copié » s'efface 0,4 s après le second clic (mesuré) | `Partager.tsx` remet le même texte dans l'état : React ne voit aucun changement, l'effet (la minuterie) ne repart pas |
| 2 | Le bouton FR / EN de l'en-tête s'appelle « Switch to English » pour les lecteurs d'écran : le texte visible « EN » n'est pas dans ce nom, et une commande vocale (« clique sur EN ») ne le trouve pas | axe dans le vrai navigateur, règle `label-content-name-mismatch` (« serious »), en clair et en sombre | `aria-label` remplace le texte visible (`App.tsx`). La règle est « expérimentale » dans axe : les tests ne la lancent pas |

### Les soucis d'interface

| # | Problème | Piste |
|---|---|---|
| 3 | « Passer » le bonus n'a pas de confirmation, alors qu'après une réponse il clôt le bonus pour de bon (score figé dans le partage et les statistiques) ; « Abandonner » demande, lui, « Oui / Non » | La même confirmation, seulement après au moins une réponse (avant, « Passer » ne perd rien : le bonus reste à jouer) |
| 4 | Thème sombre : les boutons radio de l'époque (partie libre) en bleu foncé (`accent-francle-fonce`, `#3a4bc4`) sur le fond sombre (`#111827`) : contraste de **2,5:1**, sous les 3:1 demandés pour un contrôle | `dark:accent-francle-clair` |
| 5 | « Comment jouer » en anglais montre « 251 km » alors que le jeu en anglais est en miles par défaut. Voulu (commentaire dans `Aide.tsx`), mais depuis web.7.18 la superficie suit l'unité | **À décider** : l'exemple suit l'unité affichée (recommandé : le joueur lit alors la même unité que dans son tableau), ou garde km |
| 6 | Fenêtre des résultats, à 375 pixels : « Prochaine région dans » passe sur trois lignes, à côté de « Partager » (`grid-cols-2`, `PartieDuJour.tsx`) | Le texte sur une ligne au-dessus du compte à rebours, ou un texte plus court |
| 7 | Un vide d'environ 60 pixels entre la saisie et le tableau : la ligne réservée au message (`min-h-5`, `Message.tsx`) plus deux espacements (`gap-4`) | Détail : réduire un des espacements, en gardant la ligne réservée (sinon la page sauterait à chaque message) |

### Les tests

- Rien d'instable, pas de bruit. Le trou : axe tourne dans jsdom (`Accessibilite.test.tsx`), qui ne calcule pas les
  contrastes et ne lance pas les règles expérimentales ; d'où les points 2 et 4, passés inaperçus.
- (8) Activer `label-content-name-mismatch` dans `Accessibilite.test.tsx` (option `rules` d'axe), et ajouter un test
  pour le bug 1 (second clic : le message reste 3 s après lui).
- (9) Un script de vérification dans un vrai navigateur (Playwright, comme cette passe) : axe avec les contrastes, en
  clair et en sombre, sur les principaux écrans (partie en cours, bilan, résultats, réglages, partie libre). Plus lourd :
  dire où il vit (`outils/` ?) et s'il tourne dans la CI ou à la main.

### Comment ils ont été trouvés

- (1) Cliquer deux fois et mesurer le temps d'affichage. La question à se poser : « si je donne à React la même
  valeur, que se passe-t-il ? » Rien : un état inchangé ne relance ni affichage ni effet.
- (2, 4) axe-core injecté dans la vraie page (`page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })`),
  plutôt que dans jsdom ; pour le 4, le rapport de luminance des deux couleurs, calculé à la main (axe ne mesure que le
  texte).
- (3) Chercher chaque action qui perd quelque chose (`passer(`, `abandonner(`) et vérifier qu'elles se protègent
  toutes de la même façon (la méthode de web.7.18).

### À décider

Tout est décidé le 9 novembre 2026, sur le PC : l'utilisateur a accepté toutes les recommandations (« Ok pour les
reco »).

- **Points retenus : tous**, de 1 à 9.
- **(3)** La même confirmation « Oui / Non » qu'« Abandonner », seulement après au moins une réponse.
- **(5)** L'exemple de « Comment jouer » **suit l'unité affichée** (miles en anglais par défaut).
- **(6)** « Prochaine région dans » sur sa propre ligne, au-dessus du compte à rebours, texte gardé en entier.
- **(7)** Un des deux espacements réduit ; la ligne réservée au message reste.
- **(9)** Le script vit dans `outils/verifier-navigateur.ts`, se lance **à la main** par
  `npm run verifier:navigateur`, **pas dans la CI** pour l'instant (installer Chromium à chaque PR la ralentirait
  d'une à deux minutes).
- **Découpage** : web.7.20.0.1 (ces notes, sans étiquette) ; **web.7.20** (points 1 à 8, étiquette `web-7.20`) ;
  **web.7.21** (point 9, étiquette `web-7.21`). PR empilées, fusionnées sur l'accord de l'utilisateur.

### Fait à web.7.20 (le 9 novembre 2026)

Les points 1 à 8, dans une PR (branche `web-7-20-corrections`). 340 tests, lint et build passent.

- (1) `Partager.tsx` : le message garde un numéro, neuf à chaque clic (minuterie relancée) ; `<span key>` le fait
  annoncer de nouveau. (2) `App.tsx` : le bouton de langue a pour nom « EN » / « FR », la phrase entière dans `title`.
  (3) `JeuBonus.tsx` : « Passer » demande « Oui / Non » après au moins une réponse (`textes.bonus.confirmerPasser`).
  (4) `PartieLibre.tsx` : `dark:accent-francle-clair`, contraste 11:1 mesuré. (5) `Aide.tsx` reçoit l'unité affichée.
  (6) `PartieDuJour.tsx` et `CompteARebours.tsx` : `flex flex-wrap` et `whitespace-nowrap` ; vérifié à 375 pixels,
  aussi avec une police plus grande (« Partager » passe dessous). (7) `Plateau.tsx` : la saisie et son message dans un
  bloc `gap-1` ; le vide passe de 60 à 40 pixels (mesuré).
- (8) **Écart à la décision** : la règle `label-content-name-mismatch` n'est **pas** activée dans
  `Accessibilite.test.tsx`. Dans jsdom, axe ne sait pas si un texte est visible et range tous les cas dans « à
  vérifier », les bons boutons (✕ nommé « Fermer ») comme le mauvais : elle ne peut rien y trouver de sûr. Elle passe
  dans le script du vrai navigateur (point 9, web.7.21). À la place : un test direct du bouton de langue (nom « EN »,
  `title`, `lang`). Le test du second clic sur « Partager » est fait, ainsi que ceux des points 3 et 5.

### Fait à web.7.21 (le 9 novembre 2026)

Le point 9, dans une PR (branche `web-7-21-verifier-navigateur`), empilée sur web.7.20.

- `outils/verifier-navigateur.ts`, lancé par `npm run verifier:navigateur` (`vite build`, puis le script). Il sert
  `dist/` en local (`preview` de Vite), ouvre **Edge** (puis Chrome, puis le Chromium de Playwright s'il est installé)
  par **Playwright** (nouvelle dépendance de développement, `playwright`, sans téléchargement de navigateur), joue une
  partie du jour à 375 × 812, en clair puis en sombre (`colorScheme`), et lance axe, avec la règle
  `label-content-name-mismatch`, sur 10 écrans : « Comment jouer », partie en cours avec suggestions, réglages, bonus
  en cours, confirmation de « Passer », résultats, bilan, partie libre, et deux écrans en anglais. Code 1 s'il trouve
  un problème.
- Résultat : **20 écrans, 0 problème**. Éprouvé en remettant l'ancien `aria-label` du bouton de langue : quatre écrans
  en échec, avec la règle et l'élément.
- Limite : axe ne mesure que le contraste du texte. Celui d'un contrôle (point 4) n'est pas couvert par le script.
- `tsconfig.node.json` vérifie aussi `outils/**/*.ts` ; README : la commande, et quoi faire sans Edge ni Chrome.

## Les corrections relevées le 13 novembre 2026 (web.7.22)

Demandé par l'utilisateur le 13 novembre 2026 : « une passe d'optimisation, de vérification de bugs, et d'amélioration
d'interface ». Vérifié **sans rien modifier**, sur le PC : lint, types, build et tests (**340 sur 340**, 19 s) ; le code
relu (App, les deux parties, plateau, saisie, recherche, partage, compte à rebours, carte de fin) ; une partie du jour
(Guadeloupe, gagnée en 3 essais, bonus raté exprès) et une partie libre (PACA en 4 essais, avec un doublon, un nom
inconnu, un nom d'ancienne région) jouées dans le navigateur intégré, à 375 × 812 ; `deviner()` lancé dans la page sur
une trentaine de saisies, dans les deux époques.

### Les bugs

| # | Problème | Pour le reproduire | Cause |
|---|---|---|---|
| 1 | Carte de fin : la pastille numérotée d'une réponse d'outre-mer cache la région | Partie du jour du 13 novembre 2026 (Guadeloupe) : le « 3 » couvre Grande-Terre | `CarteFrance.tsx` pose la pastille dans le coin en haut à droite de l'encadré, là où est justement Grande-Terre |
| 2 | Régions actuelles : « Aquitaine », « Auvergne », « Bourgogne » sont joués comme la nouvelle région (un essai perdu), quand « Lorraine », « Picardie », « Rhône-Alpes » donnent le message « ancienne région, aujourd'hui… » sans coûter d'essai | Partie libre, régions actuelles, proposer « Aquitaine » | `deviner()` (`recherche.ts`) cherche le nom exact dans l'époque jouée, puis un mot des noms : « aquitaine » est un mot de « Nouvelle-Aquitaine ». `autreEpoque()` n'est jamais consulté |

### Les soucis d'interface

| # | Problème | Piste |
|---|---|---|
| 3 | « PACA » : « Cette région n'existe pas ». Les sigles courants ne sont pas acceptés | Une liste fermée de sigles |
| 4 | Bonus d'un seul département (outre-mer) : « Clique ou passe sur un département pour voir son nom » ne sert à rien ; « c'était Guadeloupe (971), en rouge sur la carte » désigne toute la carte | Des textes à part quand la région n'a qu'un département |
| 5 | Les encadrés d'outre-mer de la carte de fin font une vingtaine de pixels sur téléphone : une réponse d'outre-mer reste un point | Avec le point 1 |

### L'optimisation

| # | Constat | Piste |
|---|---|---|
| 6 | Le code du site fait 115 ko compressés, dont environ 15 ko pour les **deux** cartes de fin, chargées dès l'ouverture alors qu'on ne les voit qu'à la fin, et une seule à la fois | Les charger à la demande, une par époque, comme les contours des départements. Gain modeste (environ 13 %) |

Le reste est sain : React et les données sont légers, les silhouettes et les départements déjà chargés à la demande (sous
un nom qui ne trahit pas la réponse).

### Les décisions (validées le 13 novembre 2026)

L'utilisateur a accepté toutes les recommandations (« Ok pour les reco, tu peux tout lancer »).

- **Points retenus : tous**, de 1 à 6.
- **(2)** Un nom **exact** d'une région de l'autre époque donne toujours le message, sans coûter d'essai (la règle de
  « Lorraine », pour tous).
- **(3)** Les sigles acceptés, en liste fermée : **PACA, IDF, ARA, BFC, HDF, NPDC**.
- **Découpage** : web.7.22.0 (ces notes, sans étiquette) ; **web.7.22** (points 1 à 6, étiquette `web-7.22`). PR
  empilées, fusionnées sur l'accord de l'utilisateur.

### Fait à web.7.22 (le 13 novembre 2026)

Les points 1 à 6, dans une PR (branche `web-7-22-corrections`), empilée sur web.7.22.0. 354 tests, lint, types et
build passent ; `npm run verifier:navigateur` : 18 écrans, 0 problème.

- (1, 5) `CarteFrance.tsx` : une réponse d'outre-mer a sa **loupe**, son tracé agrandi (220 unités au lieu de 100) dans
  la Manche, en haut à gauche de la carte ; sa pastille est à droite de la loupe, hors de tout encadré. Un test vérifie,
  sur les deux cartes, qu'aucune région ne touche la loupe ni sa pastille. Les autres essais d'outre-mer gardent leur
  pastille dans le coin de leur encadré.
- (2) `recherche.ts` : le nom exact d'une région de l'autre époque ne devine plus rien, le plateau affiche le message.
  **Écart à la décision** : « Centre » (devenu Centre-Val de Loire sans changer de territoire) se joue sous ses deux
  noms, dans les deux époques ; le message n'aurait fait que demander de retaper le nom. C'était déjà le comportement
  (testé) pour « Centre » chez les régions actuelles.
- (3) Les sigles PACA, IDF, ARA, BFC, HDF, NPDC, comme un nom exact ; la région en tête des suggestions dès que le sigle
  est tapé. Un sigle de l'autre époque (« ARA » chez les anciennes régions) donne le message.
- (4) `textes.ts` (`fauxSeul`), `JeuBonus.tsx`, `CarteDepartements.tsx` : pour un bonus d'un seul département, plus
  de « en rouge sur la carte », et le nom du département sous la carte de fin à la place de « Clique ou passe… ».
- (6) `cartes.ts` : les deux cartes de fin chargées à la demande ; le plateau demande celle de l'époque au début de la
  partie. Code chargé à l'ouverture : **115,2 -> 100,9 Ko** compressés (`npm run build`).
- En plus, trouvé en vérifiant : `outils/verifier-navigateur.ts` restait bloqué les jours où la région du jour est en
  outre-mer (il attendait un département à cliquer). Il lit maintenant le numéro sans cliquer.

## Les statistiques des joueurs (web.9)

Idée du 14 novembre 2026, proposée à la demande de l'utilisateur (« savoir qui est le meilleur joueur, faire des
classements »), sans rien commencer. Notée ici comme nouvelle phase à sa demande, avec trois sous-phases (PR #70,
web.9.0). **Les six questions sont décidées le 14 novembre 2026** (« Les décisions » plus bas, PR web.9.0.1), avec
l'organisation du dépôt et les règles pour revenir en arrière. **web.9.1 est faite et fusionnée le 14 novembre 2026**
(« Le découpage de web.9.1 » plus bas) ; **web.9.2 est découpée et décidée le même jour, sans rien commencer**
(« Le découpage de web.9.2 » plus bas), écrite et fusionnée le 15 novembre 2026 ; **web.9.3 est découpée et décidée le
15 novembre 2026, sans rien commencer** (« Le découpage de web.9.3 » plus bas : la protection de la décision 4 est
abandonnée).

### Le point de départ

Aujourd'hui, tout reste dans le navigateur de chaque joueur : les parties du jour sont dans `localStorage` (clé
`francle.parties-du-jour.v1`, `src/sauvegarde.ts`), et les statistiques en sont recalculées à chaque fois
(`src/domaine/statistiques.ts`). Personne, ni le site ni l'auteur, ne voit les parties des autres : c'est voulu
(« aucune statistique de visite », « aucune donnée collectée » dans le bas de page). Comparer des joueurs demande donc
qu'une donnée sorte du navigateur, sauf en web.9.1.

### Les trois sous-phases

Elles s'empilent : chacune réutilise ce que la précédente a construit, et chacune est complète seule (on peut s'arrêter
après n'importe laquelle).

1. **web.9.1 Sans serveur** (dans l'esprit actuel du projet) :
   - des statistiques personnelles plus riches : essais moyens, records, régions les mieux et les moins bien trouvées,
     parties en 🌀 et 🙈, calendrier des jours joués ;
   - un **score Francle**, une seule note qui combine victoires, essais et bonus des départements ;
   - **se comparer à un ami par un lien** : le bilan codé dans l'adresse (`…#bilan=…`), affiché à côté de celui de
     l'ami qui l'ouvre ; même mécanique que le défi de web.8.
   - Limite : pas de classement général, et on fait confiance à l'autre.
2. **web.9.2 Des chiffres anonymes pour tous** (un petit serveur), comme Wordle : « 38 % des joueurs ont trouvé en
   3 essais aujourd'hui, tu fais mieux que 72 % ». En fin de partie, le navigateur envoie seulement le numéro du jour,
   le nombre d'essais et gagné ou perdu, sans identifiant.
   - Demande un service hébergé avec une base (Supabase, ou Cloudflare Workers avec D1 ; offres gratuites suffisantes,
     à revérifier au moment de choisir) ; une page de confidentialité ; le bas de page à revoir (« aucune donnée
     collectée » ne serait plus vrai : le serveur voit passer l'adresse IP).
   - Limite : se comparer à tous, mais pas de « meilleur joueur » nommé.
3. **web.9.3 Des classements avec pseudos**, de préférence en **ligues entre amis** (un code pour rejoindre) plutôt
   qu'un classement mondial public. Demande :
   - une identité : un pseudo lié à un code secret gardé dans le navigateur (ou de vrais comptes), et un moyen de la
     retrouver sur un autre appareil ;
   - le RGPD : un pseudo est une donnée personnelle (confidentialité, suppression de ses données, hébergement en Europe
     de préférence) ;
   - la modération des pseudos (presque rien dans une ligue privée) ;
   - **la triche** : la région du jour est calculée dans le navigateur, donc lisible dans le code de la page. Le serveur
     peut vérifier que les essais sont cohérents, pas que le joueur ignorait la réponse. Dans une ligue entre amis, on
     l'accepte ; un classement public honnête demanderait de calculer la région du jour sur le serveur (réécrire le
     cœur de la partie du jour, et plus de jeu sans réseau).
   - Découpage estimé (ligues entre amis) : environ cinq PR, de la taille du bonus des départements : le serveur et la
     base (avec les règles d'accès), l'identité, l'envoi des parties vérifié, les ligues et les classements (par mois et
     depuis toujours, avec un minimum de parties), la confidentialité. Un classement public : à peu près le double.
   - **Choisi le 14 novembre 2026 : ligues et classement public protégé** (décision 4), donc le double. **Revu le
     15 novembre 2026 : sans protection** (« Le découpage de web.9.3 », décision 12) ; la suite de ce point ne vaut plus. S'ajoutent :
     une partie du jour dont le serveur garde la réponse et calcule chaque essai (le cœur du jeu réécrit, derrière un
     interrupteur, voir « Revenir en arrière ») ; la modération des pseudos publics. Le découpage exact sera présenté
     avant de commencer web.9.3.

### Le serveur, en pratique

Rien à garder allumé chez l'utilisateur : comme GitHub Pages sert déjà le site depuis ses machines, un service clé en
main (Supabase, Cloudflare Workers, Firebase…) fait tourner la base dans ses centres de données. Un PC à soi est à
éviter (allumé jour et nuit, ouvert sur Internet) ; une machine louée (VPS) est possible mais demande d'entretenir le
système soi-même. À savoir : un projet Supabase gratuit se met en pause après une semaine sans activité (à revérifier).
Si le service tombe, **le jeu continue** (il tourne dans le navigateur) : seuls les chiffres et classements manquent,
et l'affichage doit le prévoir. À la charge de l'utilisateur : créer le compte chez l'hébergeur, garder les clés
(rangées ensuite dans les secrets de GitHub), surveiller les quotas et les e-mails de l'hébergeur.

### Ce qui rend les trois compatibles

- **Une seule formule du score**, écrite une fois dans `src/domaine/` et reprise partout (lien, chiffres, ligues), pour
  ne jamais montrer deux scores différents.
- **Un seul format de résultat transmis** (ce que contient une partie envoyée), le même pour le lien, l'envoi anonyme
  et la ligue.
- **Anonyme par défaut**, le pseudo seulement si le joueur rejoint une ligue (le RGPD demande de ne collecter que le
  nécessaire).
- **L'historique ne se rattrape pas** : une partie envoyée anonymement ne peut pas être rattachée à un joueur après
  coup. Le classement d'une ligue commence quand on la rejoint ; les parties d'avant restent dans les statistiques
  personnelles.
- Le lien de comparaison de web.9.1 fera un peu doublon avec les ligues, sans gêner : il reste utile sans ligue.

Les deux premiers points engagent la suite : à décider dès web.9.1, même si on s'arrête là.

### Recommandation (présentée le 14 novembre 2026)

Par paliers : web.9.1 d'abord ; web.9.2 si l'utilisateur veut se comparer à tous (le meilleur compromis entre
l'intérêt et le coût, et il pose le serveur réutilisé par web.9.3) ; web.9.3 seulement en ligues entre amis, et
seulement si les deux premières donnent envie d'aller plus loin.

### Les décisions (validées le 14 novembre 2026)

Posées une par une, avec une recommandation à chaque fois.

| # | Question | Décision |
|---|---|---|
| 1 | Sortir du « site sans serveur, aucune donnée collectée » ? | **Oui, jusqu'à web.9.3** (recommandé : jusqu'à web.9.2, web.9.3 décidée plus tard). Il faudra une page de confidentialité et revoir le bas de page dès web.9.2. |
| 2 | Qu'est-ce qui fait « le meilleur joueur » ? | **Des points par partie** (recommandé) : victoire en 1 essai = 6 points, en 2 = 5… en 6 = 1 ; défaite ou abandon = 0. Classement au **total du mois** (tout le monde repart de zéro le 1er), avec la **moyenne par partie** affichée à côté. |
| 3 | Le bonus et les modes 🌀 🙈 rapportent-ils des points ? | **Les deux, 10 points au plus par jour** (recommandé). Bonus : 0 point sous un quart des départements trouvés, 1 de un quart à trois quarts, 2 au-delà (la Corse pèse autant que l'Occitanie). 🌀 et 🙈 : +1 chacun, seulement en cas de victoire (les modes sont fixés au premier essai). Points entiers. |
| 4 | Classements ouverts à tous, ou entre amis ? | **Ligues entre amis et classement public protégé** (recommandé : ligues seulement). La région du jour vient du serveur au lieu d'être lisible dans la page. **Limites connues et acceptées** : la triche devient plus difficile, pas impossible ni détectable (la silhouette reconnaissable par programme parmi 18, un second compte joué d'abord, une carte ou un ami) ; deux fois plus de travail ; plus de partie du jour hors ligne (la partie libre reste hors ligne). **Revu le 15 novembre 2026 : sans protection** (décision 12 de web.9.3). |
| 5 | Compter les parties déjà jouées ? | **Partout**, ligues et classement public compris (recommandé : jamais dans les classements). **Limite acceptée** : ces parties, gardées dans le navigateur, sont modifiables et n'ont jamais été vues par le serveur ; le classement public n'est donc pas protégé sur cette période (avec un classement au mois, surtout le premier mois et la vue « depuis toujours »). |
| 6 | Quel hébergeur ? | **Cloudflare Workers + D1** (recommandé) : fonctions en TypeScript qui reprennent les règles de `src/domaine/`, base SQL (SQLite), pas de mise en pause. Tarifs, quotas et hébergement en Europe à revérifier au début de web.9.2, avant de créer le compte (par l'utilisateur). |

Ce qui en découle pour web.9.1 : la formule des 10 points et le format d'une partie transmise sont fixés dès le
début, puisque web.9.2 et web.9.3 les reprennent.

### L'organisation : un seul dépôt (décidé le 14 novembre 2026)

L'utilisateur a proposé un nouveau dépôt pour réunir le site et le serveur. Décidé : **on reste dans
`deIbine/francle-web`**, avec le serveur dans son propre dossier :

```
francle-web/
├── src/          le site, comme aujourd'hui (src/domaine/ partagé avec le serveur)
├── serveur/      le Worker Cloudflare : son code, sa base, ses tests
└── .github/      la CI : vérifie les deux, publie chacun de son côté
```

Pourquoi : le serveur importe directement les règles de `src/domaine/` (deux dépôts obligeraient à les copier et à les
garder identiques à la main) ; un changement de ce qu'envoie un essai touche le site et le serveur dans une seule PR,
testée d'un bloc ; un nouveau dépôt changerait l'adresse du jeu (liens partagés cassés) et repartirait de zéro pour la
numérotation des PR et les étiquettes. C'est l'équivalent d'un projet Maven multi-modules. Un dépôt séparé ne se
justifierait que si le serveur ne partageait aucun code avec le site.

### Revenir en arrière (décidé le 14 novembre 2026)

- **Une étiquette avant de commencer** : `web-avant-serveur` sur `main`, posée avant la première PR de web.9.2 :
  le point de retour exact (`git diff web-avant-serveur`, `git checkout web-avant-serveur -- src/`).
- **Le code** : une branche et une PR par sous-étape, comme d'habitude ; une PR s'annule par `git revert`. Le serveur,
  isolé dans `serveur/`, ne peut rien casser tant qu'il n'est pas branché au site.
- **Le site en ligne** : GitHub Pages republie `main` à chaque fusion ; annuler une PR remet l'ancien site.
- ~~**Un interrupteur** pour la partie du jour protégée (web.9.3)~~ (abandonné le 15 novembre 2026, décision 12 de web.9.3 : pas de protection) : construite à côté de l'actuelle, activée par un
  réglage ; en cas de problème, on remet l'ancienne en un commit, sans annuler le travail.
- **Le serveur en ligne** : Cloudflare garde les versions d'un Worker (`wrangler rollback`). Le site doit **continuer à
  marcher si le serveur ne répond pas** (seuls les chiffres et classements manquent).
- **La base du serveur** (Git n'en garde pas l'historique) : des changements de tables **qui ajoutent sans rien
  détruire** (ajouter une colonne plutôt que la renommer), pour que l'ancien code lise encore la base ; une **sauvegarde
  exportée** avant chaque changement de base ; la restauration à une date passée de D1 (« Time Travel », durée à
  revérifier).
- **Les données des joueurs** (`localStorage`, qui restent dans les navigateurs même après un retour en arrière) : une
  nouvelle forme va dans une **nouvelle clé** (`…v2`), **sans effacer l'ancienne** (`francle.parties-du-jour.v1`), pour
  que l'ancienne version retrouve toujours ses données.

### Le découpage de web.9.1 (décidé le 14 novembre 2026)

Toutes les questions posées d'un coup (demandé par l'utilisateur), une recommandation en premier à chaque fois. Les
limites d'un choix écarté de la recommandation sont notées à côté.

| # | Question | Décision |
|---|---|---|
| 1 | Quelles statistiques en plus ? | Essais moyens et records ; régions les mieux et les moins bien trouvées ; parties en 🌀 et 🙈 ; **et le calendrier des jours joués** (recommandé : sans le calendrier). **Limite** : le plus long à faire et le plus encombrant sur téléphone ; il va dans son propre onglet. |
| 2 | Où les afficher ? | **Des onglets dans la fenêtre 📊** (recommandé). |
| 3 | Comment afficher le score ? | **Le mois en cours et depuis toujours** (recommandé) : total et moyenne par partie pour chacun. Le mois est celui du calendrier du joueur, comme le jour de la partie (minuit chez lui). |
| 4 | Que contient une partie transmise ? | **Le format complet** (recommandé : le résumé) : le jour, les régions proposées, l'état, les modes, les réponses du bonus (département demandé, département donné), sa version et son état. **Limite** : plus de données envoyées au serveur à partir de web.9.2, à justifier dans la page de confidentialité ; le résumé (de quoi recalculer le score) s'en déduit. |
| 5 | Que contient le lien de comparaison ? | **Toutes les parties** (recommandé : le bilan et les jours du mois), **en résumé** (recommandé, question reposée parce que « complet » et « toutes les parties » ensemble donnaient un lien de 7 000 à 15 000 caractères après un an) : jour, essais, état, modes, départements trouvés. **Limite** : le lien grandit chaque jour (de l'ordre de 2 000 caractères après un an). |
| 6 | L'écran de comparaison ? | **Une fenêtre à deux colonnes** (recommandé) : « Vous » et « Votre ami », une ligne par chiffre, le meilleur des deux mis en avant ; la fermer ramène au jeu et nettoie l'adresse. |
| 7 | Combien de PR ? | **Quatre** (recommandé), empilées, fusionnées à la fin après relecture (recommandé). Étiquette `web-9.1` à la fin. |
| 8 | Les bornes du bonus | **Moins de 25 % : 0 ; de 25 % à 75 % inclus : 1 ; plus de 75 % : 2** (recommandé). Les versions simple et difficile rapportent autant. Corse 1 sur 2 : 1 ; Bretagne 3 sur 4 : 1 ; 4 sur 4 : 2. |
| 9 | Un nom dans le lien ? | **Aucun** (recommandé : un prénom facultatif). **Limite** : avec les liens de plusieurs amis, on ne sait pas lequel est lequel (l'écran indique seulement la date du lien). |
| 10 | Les petits choix d'affichage | **Claude décide et les explique dans chaque PR** (recommandé) ; l'utilisateur corrige à la relecture. |

#### Les quatre PR

1. **web.9.1.0 Les décisions** : ces notes, sans code.
2. **web.9.1.1 Le score et le format** (dans `src/domaine/`, les tests d'abord, rien de visible) :
   - `score.ts` : les points d'une partie, 10 au plus. Victoire en *n* essais : 7 − *n* (6 à 1) ; défaite ou abandon :
     0, et rien d'autre. En cas de victoire, s'ajoutent le bonus (0, 1 ou 2, bornes ci-dessus ; un bonus en cours ne
     compte pas encore, un bonus passé après au moins une réponse compte) et +1 pour 🌀, +1 pour 🙈. Une partie en
     cours ne compte pas. Puis les totaux et moyennes par mois et depuis toujours ; la moyenne divise par les parties
     finies.
   - `transmission.ts` : le format complet d'une partie transmise, `PartieTransmise` (jour, régions, état, modes,
     bonus), dans une enveloppe `{ v: 1, parties: [...] }` ; sa vérification à la lecture ; le résumé qui s'en déduit ;
     et, dans `lien.ts`, le codage compact du résumé pour le lien (ci-dessous).
3. **web.9.1.2 Les statistiques** : les nouveaux chiffres dans `statistiques.ts`, et la fenêtre 📊 en trois onglets :
   « Résumé » (l'actuel, avec le score), « Détails » (essais moyens, records, régions, modes), « Calendrier » (un mois,
   flèches pour changer de mois).
4. **web.9.1.3 Le lien de comparaison** : un bouton dans l'onglet « Résumé » partage le lien (menu de partage sur
   téléphone, copie ailleurs, comme « Partager ») ; ouvert, il montre la fenêtre à deux colonnes, avec en plus le face
   à face sur les jours joués par les deux (qui a eu le plus de points).

#### Le lien, codé

`https://deibine.github.io/francle-web/#bilan=1.<jour du lien>.<premier jour>.<un morceau par jour>` : les numéros de
jour en base 36, puis, du premier jour joué au dernier, `~` pour un jour sans partie finie, ou deux caractères de
l'alphabet base64url (`A`–`Z`, `a`–`z`, `0`–`9`, `-`, `_`, que les messageries laissent intacts) :

- le premier : l'état et les essais (victoire en 1 à 6 : 0 à 5 ; défaite : 6 ; abandon après 0 à 5 essais : 7 à 12),
  fois 4, plus les modes (🌀 : 1, 🙈 : 2) ;
- le second : 0 sans bonus fini, sinon le nombre de départements trouvés + 1. Le nombre de départements de la région se
  retrouve avec le jour (la région du jour est la même pour tous) : inutile de le transmettre.

Le `1` du début est le numéro de version : un lien d'une version inconnue s'affiche comme illisible, au lieu d'être
mal lu. « Le jour du lien » sert à calculer la série en cours de l'ami au jour où il l'a envoyé. Le fragment (`#…`)
n'est jamais envoyé à GitHub par le navigateur : le bilan ne quitte pas les deux joueurs.

#### Fait à web.9.1 (le 14 novembre 2026, PR #73 à #76, empilées, fusionnées le même jour, étiquette `web-9.1`)

- **web.9.1.1** : `domaine/score.ts` (points, cumuls par mois et depuis toujours), `domaine/transmission.ts` (le
  format complet, `{ v: 1, parties }`, et son résumé), `domaine/lien.ts` (le codage du lien, dans son propre fichier
  plutôt que dans `transmission.ts`), `dateDuNumero` et `moisDuNumero`. La sauvegarde calcule ses résultats par le
  format transmis : un seul chemin pour les statistiques et ce qui est envoyé.
- **web.9.1.2** : `domaine/details.ts` et `domaine/calendrier.ts` ; la fenêtre 📊 en trois onglets (Résumé avec le
  score Francle, Détails, Calendrier) ; la fenêtre accrochée en haut (`enHaut`), pour que les onglets ne bougent pas.
  Choix faits (décision 10) : trois onglets ; les records sont les essais moyens, le meilleur mois et les parties à
  10 points ; une case verte avec les essais, grise avec ✕, vide si pas jouée ; semaine du lundi, aussi en anglais.
- **web.9.1.3** : `domaine/comparaison.ts` (l'adresse du bilan, le face-à-face) ; « Envoyer mon bilan 🤝 » au bas du
  résumé, dès une partie finie ; la fenêtre « Comparaison » (« Toi » et « Ton ami », comme le tutoiement du jeu,
  plutôt que « Vous » ; une étoile et « (meilleur) » pour les lecteurs d'écran) ; elle attend « Comment jouer » à
  la première visite, et empêche les résultats de s'ouvrir par-dessus. « Ce mois-ci » est le même mois pour les deux
  (celui de celui qui ouvre le lien) ; la série de l'ami est celle du jour du lien.

### Le découpage de web.9.2 (décidé le 14 novembre 2026)

Présenté puis décidé dans la même conversation que la fusion de web.9.1. **Écrit le 15 novembre 2026** (« Fait à
web.9.2 » plus bas). Ce qu'on attend de web.9.2 (rappel de « Les trois
sous-phases ») : « 152 joueurs aujourd'hui, 81 % ont trouvé ; tu fais mieux que 72 % », sans nom.

#### Les offres de Cloudflare (vérifiées le 14 novembre 2026, à revérifier si on reprend longtemps après)

- **Workers, offre gratuite** : 100 000 requêtes par jour (remise à zéro à minuit UTC ; au-delà, erreur 1027). Une
  partie finie coûte un envoi et une lecture : large. Source : developers.cloudflare.com/workers/platform/limits/.
- **D1, offre gratuite** : 10 bases, 500 Mo par base, 5 millions de lignes lues et 100 000 écrites par jour. **Depuis
  le 1er septembre 2026, une requête au-delà échoue** jusqu'à minuit UTC : le jeu doit marcher sans le serveur.
  Source : developers.cloudflare.com/d1/platform/limits/.
- **L'Europe** : D1 a une « juridiction UE » (données gardées et traitées en Europe), **choisie à la création de la
  base, impossible à changer ensuite**. La documentation ne disait pas si elle est permise avec l'offre gratuite :
  **elle l'est** (constaté le 15 novembre 2026, à la création de la base). Source :
  developers.cloudflare.com/d1/configuration/data-location/.
- **L'adresse du serveur** : le sous-domaine gratuit `….workers.dev` (le domaine de web.8 est repoussé).
- « Time Travel » : 7 jours sur l'offre gratuite (constaté le 15 novembre 2026, voir plus bas). Pas vérifié : le
  prix de l'offre payante (environ 5 $ par mois, de mémoire), inutile tant que l'offre gratuite suffit.

#### Les décisions

| # | Question | Décision |
|---|---|---|
| 1 | Ce que le navigateur envoie | **Le format complet** de web.9.1 (`domaine/transmission.ts`), avec son numéro de version (recommandé : le résumé). **Limite** : plus que ce qu'exigent les chiffres du jour ; la page de confidentialité le justifie (il prépare web.9.3, où le serveur vérifie les coups). Aucun chiffre en plus n'est tiré des régions proposées pour l'instant. |
| 2 | Les chiffres montrés (fenêtre des résultats, partie du jour seulement) | **Le nombre de joueurs et le taux de victoire du jour ; ton rang en points** (« tu fais mieux que 72 % », avec le score de `domaine/score.ts`) ; **la répartition des essais de tous**, à côté de la tienne (recommandé). Pas le bonus moyen de tous. |
| 3 | L'accord du joueur | **Envoi par défaut, refusable** (recommandé) : un interrupteur dans les réglages (« Partager mes résultats anonymes »), la page de confidentialité ; sans cookie, et l'adresse IP **n'est pas gardée en base**. Ce n'est pas un avis juridique. |
| 4 | Les doublons | **Un numéro tiré au hasard pour chaque partie** (recommandé), gardé avec elle : la renvoyer remplace l'envoi au lieu d'en ajouter un. Il change chaque jour et ne relie pas deux parties. |
| 5 | Les parties d'avant web.9.2 | **Tout l'historique, une fois** (recommandé : la partie du jour seulement), à la première ouverture si l'envoi est activé, puis chaque partie à sa fin. **Limite** : ces parties ont pu être modifiées à la main et n'ont jamais été vues par le serveur. |
| 6 | Où héberger la base | **La juridiction UE ; si l'offre gratuite la refuse, l'indication `weur`**, et la page de confidentialité le dit (recommandé). |
| 7 | La mise en ligne du serveur | **Par la CI, à chaque fusion** (recommandé), comme le site : vérifié sur chaque PR, publié à la fusion. Une clé Cloudflare dans les secrets de GitHub, rangée par l'utilisateur. Retour en arrière : `wrangler rollback` ou annuler la PR. |
| 8 | Le découpage | ~~S'arrêter après le serveur~~ (décidé le 14 novembre). **Revu le 15 novembre 2026 : d'affilée** (c'était la recommandation) : web.9.2.1, 9.2.2 et 9.2.3 empilées, écrites sans arrêt, relues puis fusionnées ensemble. **Limite** : le serveur n'est vu en vrai qu'une fois tout fusionné ; sans gravité, le jeu marchant sans le serveur, et une PR s'annulant par `git revert`. Les petits choix (textes, mise en page, noms des adresses) : Claude, expliqués dans les PR. |
| 9 | Le contact de la page de confidentialité | **Les « issues » du dépôt GitHub** (décidé le 15 novembre 2026, recommandé) : un lien pour poser une question ou demander la suppression de ses données ; rien de personnel n'est publié. |

**Une limite née de trois réponses ensemble (1, 4 et 5)** : le numéro par partie empêche de relier deux parties,
mais un historique envoyé d'un bloc, au format complet, montre au serveur, le temps de l'envoi, que ces parties
viennent du même navigateur. Donc : le serveur range chaque partie **séparément**, avec son seul numéro, **sans garder
l'IP ni le regroupement de l'envoi** (pas de numéro d'envoi, pas d'heure d'arrivée commune) ; la page de
confidentialité le dit.

#### Les quatre PR

1. **web.9.2.0 Les décisions** : ces notes (sans étiquette), faites : PR #78, puis #79 (le compte et la base) et
   web.9.2.0.2 (les réponses du 15 novembre). L'étiquette `web-avant-serveur` sera posée sur `main` au départ de
   web.9.2.1, avant tout code du serveur.
2. **web.9.2.1 Le serveur seul**, dans `serveur/` (un seul dépôt, décidé à web.9.0.1) : le Worker en TypeScript, qui
   importe `src/domaine/` (lecture du format transmis, `resume()`, `points()`) ; la table de la base (une partie par
   ligne : son numéro tiré, le jour, la partie transmise, ses points ; rien d'autre), créée par une migration qui
   ajoute sans détruire ; deux adresses : recevoir des parties, donner les chiffres d'un jour ; une limite de taille
   des envois ; les tests ; la CI qui vérifie et publie aussi le serveur. **Branché à rien** : le site ne change pas.
   Plus d'arrêt après cette PR (décision 8 revue) : la suivante s'empile dessus.
3. **web.9.2.2 Le site s'en sert** : le numéro tiré par partie (gardé avec la partie dans le navigateur, sans changer
   de clé `localStorage` si la forme reste lisible par l'ancien code, sinon une clé `…v2` sans effacer `…v1`) ;
   l'envoi en fin de partie et l'historique une fois ; l'interrupteur des réglages ; les chiffres dans la fenêtre des
   résultats ; un jeu qui marche si le serveur ne répond pas (rien ne s'affiche, aucun message d'erreur bloquant).
4. **web.9.2.3 La confidentialité** : ce qui est envoyé, pourquoi, où (Europe ou non), combien de temps, comment
   refuser ; le bas de page « aucune donnée collectée » revu. **Fusionnée avec web.9.2.2** : le site n'envoie rien
   avant de dire ce qu'il envoie. À y écrire : données gardées et traitées **dans l'Union européenne** (juridiction
   de la base) ; le contact par les **issues du dépôt GitHub** (décision 9) ; les sauvegardes de Cloudflare
   (« Time Travel » : restauration possible jusqu'à **7 jours** en arrière, donc une donnée supprimée peut subsister
   jusqu'à 7 jours dans ces sauvegardes) ; ce que gardent les journaux de Cloudflare (« Observability »), à vérifier
   en écrivant web.9.2.1.

#### Ce qui est déjà en place chez Cloudflare (le 15 novembre 2026, fait par l'utilisateur)

- **Le compte**, avec l'offre gratuite.
- **Le sous-domaine `francle.workers.dev`** : Cloudflare avait proposé d'office un nom tiré de l'adresse e-mail de
  l'utilisateur ; il a été changé pour un nom neutre, puisqu'il fera partie de l'adresse publique du serveur.
- **La base D1 `francle`**, identifiant `8a09c0d9-40de-4c5a-94e8-d908b7c25ada` (pas un secret : il ira dans la
  configuration du serveur, dans le dépôt). **Juridiction : l'Union européenne** (décision 6, sans repli sur `weur`),
  région choisie par Cloudflare : Europe de l'Est. La page de confidentialité pourra dire « données gardées et
  traitées dans l'Union européenne ». Aucune table : c'est la migration de web.9.2.1 qui la crée, décrite dans le dépôt.
- **La réplication en lecture (« Read replication », bêta) reste désactivée** : inutile pour un petit jeu.
- **« Time Travel » : 7 jours** (constaté le 15 novembre 2026 sur l'offre gratuite) : la base peut être restaurée à
  n'importe quel moment des 7 derniers jours, ou à un « bookmark » (un repère pris avant un changement de table).
  Avant une migration qui change une table, noter le bookmark du moment (« Get current Bookmark ID »), en plus de
  la sauvegarde exportée prévue dans « Revenir en arrière ».
- **La clé d'API**, créée par l'utilisateur le 15 novembre 2026 (modèle « Edit Cloudflare Workers », plus la
  permission D1 en modification, limitée à son compte). Claude ne l'a jamais vue.
- **Les deux secrets du dépôt GitHub**, rangés par l'utilisateur le 15 novembre 2026 : `CLOUDFLARE_API_TOKEN` et
  `CLOUDFLARE_ACCOUNT_ID`. Vérifié le même jour par `gh secret list` (les noms et la date seulement : GitHub ne
  montre jamais la valeur d'un secret). La CI les lira par `${{ secrets.CLOUDFLARE_API_TOKEN }}` et
  `${{ secrets.CLOUDFLARE_ACCOUNT_ID }}`, seulement dans le travail de publication sur `main` (les PR venues de
  l'extérieur n'y ont pas accès).

#### Ce qui revient à l'utilisateur

- ~~Avant web.9.2.1 : créer le compte Cloudflare, puis la base D1~~ : **fait le 15 novembre 2026** (ci-dessus).
- ~~Avant la fusion de web.9.2.1 : la clé d'API et les deux secrets GitHub~~ : **faits le 15 novembre 2026**
  (ci-dessus). Si la clé ne marche pas à la première publication (permission manquante), c'est l'utilisateur qui la
  corrige dans Cloudflare : Claude lit seulement l'erreur de la CI.
- ~~Choisir le contact de la page de confidentialité~~ : **les issues du dépôt** (décision 9).
- ~~Donner le signal de départ~~ : donné le 15 novembre 2026.
- ~~Relire les trois PR et donner l'accord de fusion~~ : fait le 15 novembre 2026 ; ~~corriger le secret
  `CLOUDFLARE_ACCOUNT_ID`~~ (il contenait l'identifiant de la base) : fait le même jour.
- Reste : vérifier sur un vrai téléphone, sur le site en ligne (les chiffres de tous dans la fenêtre des résultats,
  l'interrupteur des réglages, la page de confidentialité) ; puis surveiller les e-mails et les quotas de Cloudflare.

#### Fait à web.9.2 (le 15 novembre 2026, PR #81 à #83, empilées, fusionnées le même jour, étiquette `web-9.2`)

- **web.9.2.1** (#81) : `serveur/` (Worker `chiffres`, adresse `https://chiffres.francle.workers.dev`), deux
  adresses (`POST /parties`, `GET /chiffres/<jour>`) ; la table `parties` (tirage, jour, partie, points) par
  `serveur/migrations/0001_parties.sql` ; `src/domaine/chiffres.ts` (le format, partagé) et
  `src/domaine/verification.ts` (une partie impossible est ignorée, en rejouant ses coups) ; journaux de Cloudflare
  coupés ; tests sur une vraie base SQLite (`node:sqlite`), dans un projet Vitest `serveur` ; CI : construction à
  blanc sur chaque PR, migration puis publication à chaque fusion. wrangler 4.155.0, date de compatibilité
  2026-10-28.
- **web.9.2.2** (#82) : `src/envoi.ts` (envoi par morceaux de 50, l'un après l'autre ; demande des chiffres) ; dans la
  sauvegarde, `tirage` et `envoyee` (l'empreinte du dernier envoi), sous la clé `v1` ; le réglage `envoi` (oui par
  défaut ; non : aucun contact avec le serveur, relu au moment d'envoyer) ; `composants/ChiffresDeTous.tsx` dans la
  fenêtre des résultats. Dans les tests, `fetch` échoue par défaut ; `ChiffresDeTous.test.tsx` branche le vrai
  serveur derrière `fetch`.
- **web.9.2.3** (#83) : `composants/Confidentialite.tsx` (bas de page, ⚙️, adresse `…/#confidentialite`), avec les
  numéros tirés des parties envoyées, pour demander leur suppression ; bas de page et README revus ;
  `npm run verifier:navigateur` imite le serveur et vérifie aussi les chiffres et la page (22 écrans, 0 problème).
- **Choix faits en route, à valider à la relecture** : refuser l'envoi coupe aussi l'affichage des chiffres ; rien
  pendant le bonus ; durée de conservation « tant que le jeu existe » (pas décidée avant : à confirmer) ; une partie
  impossible est ignorée sans refuser tout l'envoi.
- Pour développer avec le serveur en local : dans `serveur/`, `npm ci` puis `npm run dev` ; le site avec
  `VITE_SERVEUR=http://localhost:8787`. npm 11 bloque le script d'installation de `workerd` (le moteur local) : il
  a marché quand même le 15 novembre 2026.

### Le découpage de web.9.3 (décidé le 15 novembre 2026)

Présenté juste après la fusion de web.9.2, à la demande de l'utilisateur (« On passe en 9.3, balance les
questions »). Les questions posées par lots (quatre au plus), une recommandation en premier, les limites des choix
écartés de la recommandation notées à côté ; les réponses vérifiées ensemble, ce qui a donné une question de plus
(décision 3). **Écrite le 15 novembre 2026** (« Fait à web.9.3 » plus bas).

Ce que la décision 4 du 14 novembre n'avait pas assez dit : **le code du jeu est public** (le dépôt l'est). Toute
personne peut donc calculer la région de demain à partir du code ; la cacher demanderait que le serveur la tire avec
un secret, en changeant les régions des jours à venir. D'où la question 12, revenue sur la protection.

#### Les décisions

| # | Question | Décision |
|---|---|---|
| 1 | L'identité | **Un pseudo et un code secret** gardé dans le navigateur (recommandé) : ni e-mail, ni mot de passe. |
| 2 | Un autre appareil | **Un seul appareil** (recommandé : un lien secret et un code). **Limite** : un joueur sur téléphone et sur PC a deux profils, et ses parties sont coupées en deux. |
| 3 | Le code perdu | **Un code de secours**, montré une fois à la création du profil, à noter, présenté comme un secours ; **et un profil sans partie pendant 12 mois est effacé**, son pseudo redevient libre (les deux recommandés, réponse à une question née des décisions 1, 2 et 11 ensemble). **Limites** : le code de secours permettrait aussi de passer sur un autre appareil ; un joueur qui revient après une longue pause repart de zéro. Les 12 mois sont la durée de conservation des profils (page de confidentialité). |
| 4 | La suppression | **Un bouton « Supprimer mon profil »** dans ⚙️, avec confirmation (recommandé) : profil, parties rattachées et place dans la ligue effacés aussitôt (hors les 7 jours des sauvegardes de Cloudflare). |
| 5 | Les chiffres anonymes | **Les deux** (recommandé) : une partie part anonyme pour les chiffres du jour (comme web.9.2), et rattachée au profil pour les classements. |
| 6 | Rejoindre une ligue | **Un lien d'invitation qui contient un code de 6 caractères**, tapable aussi (recommandé). Le créateur peut retirer un membre et changer le code. **Limite** : un code transmis plus loin laisse entrer n'importe qui, jusqu'à ce qu'il soit changé. |
| 7 | Les tailles | **Une seule ligue par joueur** (recommandé : 10 ligues de 50 joueurs). Rejoindre une autre ligue fait quitter l'actuelle, après confirmation. **Limite** : pas à la fois la ligue de la famille et celle des collègues. |
| 8 | Le classement public | **Tout profil y apparaît** (recommandé : sur demande). **Limite** : qui voulait seulement une ligue est publié aussi ; il faut le dire clairement à la création du profil, avant le choix du pseudo. |
| 9 | La modération | **Une liste de mots interdits, un bouton « Signaler », et le retrait d'un pseudo du public par l'utilisateur** (recommandé) ; le joueur garde sa ligue. **Limite** : un peu de temps à chaque signalement. |
| 10 | Les classements | **Le mois en cours et les mois passés** (recommandé), au total, la moyenne à côté (décision 2 du 14 novembre), dans la ligue et en public. |
| 11 | Les pseudos | **Uniques** (recommandé), sans tenir compte des majuscules et des accents. |
| 12 | La protection | **Aucune** (recommandé : une partie classée à part, tirée en secret par le serveur). Le classement public se fait sur la partie du jour actuelle ; le serveur vérifie seulement que les coups sont possibles (`domaine/verification.ts`). **Revient sur la décision 4 du 14 novembre** (plus de partie du jour protégée, ni d'interrupteur). **Limite** : tricher reste à la portée de qui lit le code ou modifie son historique, et le haut du classement public peut être faux. La décision 5 du 14 novembre (les parties déjà jouées comptent partout) reste valable. |
| 13 | Le découpage | **Tout d'affilée** (recommandé : en deux temps), comme web.9.2 : les PR écrites à la suite, relues et fusionnées ensemble. **Limite** : beaucoup à relire d'un coup, et la ligue n'est essayée en vrai qu'à la fin. |

**Décidée au départ de web.9.3** (« et 12 mois pour les anonymes », le 15 novembre 2026) : les **chiffres anonymes**
sont gardés 12 mois, comme les profils (avant : « tant que le jeu existe »).

#### Les PR (empilées, écrites d'affilée)

1. **web.9.3.0 Les décisions** : ces notes, sans code.
2. **web.9.3.1 Les profils** : côté serveur, les tables par une nouvelle migration qui ajoute sans rien détruire
   (`0002_…`) ; la création d'un profil (pseudo unique, filtré) ; le code secret et le code de secours ; la
   suppression ; l'effacement après 12 mois sans partie, par une tâche planifiée de Cloudflare (« Cron Trigger » :
   vérifier qu'il est permis sur l'offre gratuite avant de l'écrire). Côté site : la création du profil dans ⚙️,
   avec l'avertissement « ton pseudo sera public » ; l'envoi des parties rattachées au profil, historique compris
   (décision 5 du 14 novembre).
3. **web.9.3.2 La ligue** : créer, rejoindre par le lien ou le code, quitter, retirer un membre, changer le code ; le
   classement du mois et des mois passés.
4. **web.9.3.3 Le classement public et la modération** : le classement public, « Signaler », et l'outil de
   l'utilisateur pour retirer un pseudo du public.
5. **web.9.3.4 La confidentialité à jour** : le pseudo public, ce qui est rattaché au profil, les 12 mois, la
   suppression.

Choix techniques laissés à Claude (comme la décision 8 de web.9.2), expliqués dans les PR : le serveur ne garde
qu'une empreinte du code secret (si la base fuitait, les codes ne seraient pas lisibles) ; si le créateur quitte sa
ligue, elle passe au membre le plus ancien.

#### Ce qui revient à l'utilisateur

- ~~Donner le signal de départ~~ : donné le 15 novembre 2026.
- Ranger la **clé de modération** : un texte long et tiré au hasard, choisi par l'utilisateur et gardé par lui (un
  gestionnaire de mots de passe), jamais dans le dépôt ni dans la conversation. Dans Cloudflare : Workers et Pages,
  le Worker `chiffres`, Paramètres (Settings), Variables et secrets, Ajouter : type **Secret**, nom `MODERATION`. Un
  secret reste en place d'une publication à l'autre. Sans lui, la modération est simplement fermée (le reste marche).
  Pour modérer : ouvrir `https://deibine.github.io/francle-web/#moderation`, y coller la clé.
- ~~Relire les PR et donner l'accord de fusion~~ : fait le 15 novembre 2026.
- Reste : ranger la clé de modération (ci-dessus) ; essayer la ligue en vrai, entre amis ; surveiller les
  signalements.

#### Fait à web.9.3 (le 15 novembre 2026, PR #86 à #89, empilées, fusionnées le même jour, étiquette `web-9.3`)

- **web.9.3.1 Les profils** : `serveur/migrations/0002_profils.sql` (profils, parties_profil) ; `serveur/src/profils.ts`
  (créer, lire, supprimer, code de secours, parties rattachées), `http.ts` (ce que partagent les adresses) ;
  l'entretien de chaque nuit (tâche planifiée « 0 3 * * * », permise sur l'offre gratuite : 5 par compte, vérifié le
  15 novembre 2026) efface les profils sans partie depuis 365 jours et les parties anonymes de plus de 365 jours ;
  `src/domaine/pseudo.ts` (pseudos et codes) ; côté site, `profil.ts`, le bloc « Profil » des réglages
  (`ProfilReglages.tsx`), l'envoi au profil dans `envoi.ts` (même si l'envoi anonyme est refusé).
- **web.9.3.2 La ligue** : `0003_ligues.sql` ; `serveur/src/ligues.ts`, `effacer.ts` (le départ d'une ligue et
  l'effacement, écrits une fois) ; `src/domaine/classement.ts` ; côté site, `ligue.ts`, l'onglet « Classement » des
  statistiques (`Classements.tsx`, `TableauClassement.tsx`), la fenêtre d'un lien `#ligue=CODE`
  (`RejoindreLigue.tsx`). Choix : 100 membres au plus par ligue.
- **web.9.3.3 Le classement public et la modération** : `0004_moderation.sql` ; `serveur/src/public.ts` (les 100
  premiers, le nombre de classés, la ligne du joueur avec son vrai rang ; « Signaler » ; la modération, fermée sans
  le secret `MODERATION`) ; côté site, « Ma ligue » / « Public », ⚑ pour signaler, la fenêtre `#moderation`
  (`Moderation.tsx`).
- **web.9.3.4 La confidentialité et les notes** : la page de confidentialité (le profil, le pseudo public, 12 mois
  partout, le classement à la confiance) ; le bas de page (« ni e-mail ») et le README ; `verifier:navigateur` imite
  aussi les profils et les classements (28 écrans, 0 problème) ; ces notes et les leçons.
- **Trouvé en vérifiant, corrigé, avec un test** : une erreur quelconque prise pour « pseudo pris » ; la création
  d'une ligue qui faisait quitter la nouvelle ligue ; le cache de Vitest qui cachait la migration 0003 ; un profil
  créé dans une fenêtre inconnu des autres composants ; le code de secours qui disparaissait dans la fenêtre
  d'invitation ; un lien arrivé dans un onglet déjà ouvert qui ouvrait sa fenêtre par-dessus les résultats ; les
  pseudos coupés au milieu des mots à 375 pixels (la moyenne passe sous le pseudo).
- 493 tests ; vérifié dans le navigateur intégré, avec le vrai serveur en local (`wrangler dev`, les migrations
  appliquées à la base locale) : invitation, création du profil, classement de la ligue et classement public.

## Les corrections relevées le 16 novembre 2026 (web.9.4)

Demandé par l'utilisateur le 16 novembre 2026 : « une analyse de bug, de petites améliorations possibles et
d'interface ». Vérifié **sans rien modifier**, sur le PC : lint, types et tests (**493 sur 493**, 19 s) ; le code de
web.9 relu (serveur, profils, ligue, classement public, modération) ; une partie du jour (Pays de la Loire, gagnée en
3 essais, bonus passé), la création d'un profil et le classement essayés dans le navigateur intégré, à 375 × 812,
avec le serveur **en local** (`wrangler dev`, rien vers le vrai serveur) ; le filtre des pseudos lancé sur une
quarantaine de prénoms et de mots courants.

### Les bugs

| # | Problème | Pour le reproduire | Cause |
|---|---|---|---|
| 1 | Des pseudos innocents refusés : Dominique, Monique, Véronique, Unique, Technique, Badminton, Pussycat… ; des noms de ligue aussi (« La Clinique », « Pique-nique ») | Réglages, Profil, « Dominique » : « Ce pseudo n'est pas accepté » | `pseudo.ts` cherche les mots interdits de plus de 4 lettres **n'importe où** : « nique » est dans Domi**nique**, « admin » dans b**admin**ton. Sur une quarantaine de mots essayés, 22 refusés, presque tous à cause de « nique » et « admin » |
| 2 | Le classement public reste ancien jusqu'à une minute : juste après avoir créé son profil (ou fini une partie), le joueur ne s'y voit pas | Ouvrir le classement public, créer un profil, le rouvrir : « Personne n'a encore joué ce mois-ci », alors que le serveur, demandé sans cache, répond « Loutre essai, 1er » | `public.ts` répond `Cache-Control: private, max-age=60`, et `Vary` ne nomme que `Origin` : le navigateur rend la même réponse pour cette adresse, quel que soit le code secret envoyé |
| 3 | Une invitation peut faire quitter sa ligue sans prévenir : « Rejoindre » s'affiche avant de savoir si le joueur en a déjà une, et un serveur qui ne répond pas est pris pour « pas de ligue » | `RejoindreLigue.tsx` : `setActuelle(ligue ?? null)` | La décision 7 de web.9.3 voulait qu'on quitte sa ligue « après confirmation » |

### Les soucis d'interface

| # | Problème | Piste |
|---|---|---|
| 4 | « Retirer <pseudo> » et « Changer le code » (qui casse tous les liens envoyés) agissent en un clic, sans confirmation | La confirmation sur place de « Quitter la ligue » |
| 5 | Le drapeau ⚑ « Signaler » agit en un toucher, collé aux points sur téléphone | Une confirmation sur place |
| 6 | « Crée ton profil dans les réglages (⚙️) » : le bouton des réglages est une icône à curseurs, pas un engrenage | Un bouton « Créer mon profil » qui ouvre les réglages |
| 7 | « Personne n'a encore joué ce mois-ci », montré à qui vient de jouer sans profil | Dire que seuls les profils sont classés, et comment en créer un |
| 8 | Un pseudo refusé pour un mot interdit : « Ce pseudo n'est pas accepté », sans piste | Avec le point 1 ; ajouter « Essaie une autre orthographe » |
| 9 | `TableauClassement.tsx` : la colonne du drapeau a un titre vide (`<td />`), qu'un lecteur d'écran n'annonce pas | Un `<th>` avec un texte pour les lecteurs d'écran |

### Le serveur

| # | Constat | Piste |
|---|---|---|
| 10 | Pour compter les classés, le serveur lit **toutes** leurs lignes (`limite: 1_000_000`) | Un `COUNT(*)` |
| 11 | Rien ne limite la création de profils ni les signalements : une personne peut réserver des pseudos ou signaler en masse | **À surveiller seulement**, sans code : si cela arrive, une règle de limitation chez Cloudflare |

Le reste du serveur est sain : le jour d'avance accepté après minuit, l'ordre des requêtes au départ d'une ligue, les
empreintes des codes, la comparaison de la clé de modération. Vérifié aussi que ces erreurs ne peuvent pas exister
dans le Java (aucun pseudo, ligue, classement ni serveur dans son `src/main`).

### Les décisions (validées le 16 novembre 2026)

L'utilisateur a retenu tous les points, puis accepté les recommandations (« Ok pour les recos, tu peux tout
lancer »).

- **Le nom** : web.9.4.
- **(1) Une liste d'exceptions**, et non une règle « début de mot » : le filtre reste aussi strict qu'avant, sauf pour
  les mots de la liste (moins de modération pour l'utilisateur, qui ne veut pas en faire beaucoup pour l'instant). Une
  quarantaine de mots au départ, surtout la famille de « nique » (Dominique, technique, Martinique…) et badminton ;
  en ajouter un plus tard : une ligne et un test. **Limite** : la liste ne sera jamais complète ; avec peu de joueurs,
  un refus injuste coûte seulement un autre pseudo.
- **(8)** Le message d'un mot refusé ajoute « Essaie une autre orthographe ».
- **(2)** Le site demande toujours le classement du moment (`cache: 'no-store'`, comme les chiffres du jour), et le
  serveur n'annonce plus de cache. **Limite** : feuilleter les mois redemande chaque mois au serveur.
- **(6)** Un bouton « Créer mon profil » dans l'onglet Classement, qui ouvre les réglages.
- **(3, 4, 5, 7, 9, 10)** Les pistes ci-dessus ; **(11)** rien à coder.
- **Découpage** : web.9.4.0 (ces notes, sans étiquette) ; web.9.4.1 Les pseudos (1, 8) ; web.9.4.2 Le classement
  (2, 7, 9, 10) ; web.9.4.3 La ligue (3, 4, 5, 6) et les leçons. PR empilées, fusionnées en squash sur l'accord de
  l'utilisateur, étiquette `web-9.4`.

### Fait à web.9.4 (le 16 novembre 2026)

Trois PR empilées sur web.9.4.0 (branches `web-9-4-1-pseudos`, `web-9-4-2-classement`, `web-9-4-3-ligue`). 500 tests,
lint, types et build passent ; `npm run verifier:navigateur` : 28 écrans, 0 problème ; essayé dans le navigateur
intégré à 375 × 812, avec le serveur en local : « Dominique » accepté, le classement public à jour aussitôt le profil
créé, « Créer mon profil » qui ouvre les réglages sur le champ du pseudo, la confirmation de ⚑.

- **web.9.4.1 Les pseudos (1, 8)** : `pseudo.ts`, 35 exceptions (les prénoms et les mots en -nique, badminton,
  pussycat), effacées de la clé avant la recherche ; « Essaie une autre orthographe » dans les messages de refus.
  « Modérateur », « Francleur », « Emmerdeur » restent refusés, exprès.
- **web.9.4.2 Le classement (2, 7, 9, 10)** : `Cache-Control: no-store` pour le classement public, `cache: 'no-store'`
  côté site pour les deux classements ; `nombreDeClasses()` (un `COUNT(DISTINCT …)`) ; sans profil, « Seules les
  parties jouées avec un profil comptent » au-dessus du classement public ; un titre pour la colonne ⚑.
- **web.9.4.3 La ligue (3, 4, 5, 6)** : un composant `Confirmer` pour retirer, changer le code, quitter et signaler
  (la confirmation de ⚑ sur une ligne de plus du tableau, `sousLigne`) ; la fenêtre d'invitation attend de connaître
  la ligue actuelle, dit « le serveur ne répond pas » au besoin, et son bouton devient « Quitter « … » et rejoindre » ;
  `ouvrirProfil()` (`reglages.ts`), un évènement qu'`App` écoute ; les leçons.
- **Trouvé en vérifiant, corrigé** : le focus mis au champ du pseudo par `requestAnimationFrame` ne venait jamais quand
  la page ne se dessine pas (panneau caché) ; remplacé par `setTimeout`.
- **Revu en mode téléphone** (le 16 novembre 2026, à la demande de l'utilisateur : le navigateur intégré à 375 × 812,
  écran tactile simulé, en sombre et en clair, avec de vrais touchers et des captures) : les boutons « Oui, … » étaient
  bleus et non rouges, depuis web.9.3 pour « Oui, quitter » et « Oui, supprimer » (`BOUTON bg-danger` : la couleur
  qui gagne est celle qui vient en dernier dans la feuille de style, pas dans l'attribut ; d'où `BOUTON_DANGER`) ; la
  question des confirmations était centrée et ses boutons à gauche (`text-left`) ; les boutons de la confirmation de
  ⚑ et de « Supprimer mon profil » tombaient sous le bord de l'écran (`scrollIntoView({ block: 'nearest' })` à leur
  apparition). Essayés ensuite : retirer un membre, la confirmation du changement de code, ⚑ puis « Non », un lien
  d'invitation vers une autre ligue (« Quitter « La famille » et rejoindre »), « Oui, supprimer » puis « Non ».
- **La CI de #94 en échec, corrigé** : `Profil.test.tsx` attendait que les parties arrivent au serveur, puis cherchait
  aussitôt « Supprimer mon profil » (`getByRole`). Sur la machine de la CI, plus lente, les parties arrivaient avant
  que React ait redessiné les réglages (le journal montrait encore le formulaire de création). `findByRole`, qui
  attend ; jamais vu sur le PC (six passages de suite).

## Le checkup du 18 novembre 2026 (annulé)

Demandé par l'utilisateur : « un checkup bugs, petites améliorations et améliorations d'interface ». Il a grossi en
une journée à sept PR empilées (#96 à #102, de web.9.5.0 à web.9.5.6) : chaque « refais une vérification générale »
ajoutait un angle plus pointu (écrans de 320 pixels, texte à 200 %, contrastes élevés de Windows, pseudos de 20 lettres
larges…) et une PR de plus. L'utilisateur a tout fait fermer **sans fusion** : « on est allé trop dans un niveau de
détails et ce n'est pas forcément utile, annule tout ». Branches supprimées, fichiers d'essai locaux effacés ; le code
n'a pas changé. **La leçon** : un checkup s'en tient à ce qui gêne de vrais joueurs, en un lot d'une ou deux PR ;
redemandé, il refait la même vérification et dit « rien de nouveau » s'il n'y a rien.

« On reprendra plus tard sur ce qui est important. » Les trois constats qui comptent, à proposer à ce moment-là :

| # | Constat | Piste essayée |
|---|---|---|
| 1 | **Le classement reste ancien** : dans la fenêtre des statistiques, le classement (ligue et public) n'est jamais redemandé tant que la page reste ouverte, et ne montre pas la partie qu'on vient de jouer. La fenêtre fermée garde son état, et la clé du classement ne change qu'avec le mois ou les membres | Redemander à chaque ouverture de la fenêtre et quand des parties arrivent au profil, en gardant l'ancien affiché jusqu'à la réponse |
| 2 | **L'en-tête débordera le 20 janvier 2027 (n° 100)** sur les téléphones Android de 360 pixels, très courants : « Francle n° 100 » et les boutons font 361 pixels (352 aujourd'hui, 370 au n° 1000). **À traiter avant cette date** | Sous 375 pixels, le numéro sous le titre, en petit (`max-[375px]:block`) |
| 3 | **Contrastes élevés de Windows** : les interrupteurs des réglages y sont invisibles (on ne voit pas si Rotation, Image cachée… sont activés) | Un bloc `@media (forced-colors: active)` dans `src/index.css`, avec les couleurs du système |

Le reste relevé ce jour-là (écrans de 320 pixels, pseudos de 20 lettres larges sans espace, texte agrandi à 200 % sur
téléphone, petits textes) est jugé pointilleux : ne pas le reproposer, sauf si l'utilisateur le demande.

**Repris le 21 novembre 2026** : voir « Les corrections du 21 novembre 2026 (web.9.6) ».

## Les corrections du 21 novembre 2026 (web.9.6)

Demandé par l'utilisateur le 21 novembre 2026, après la mise à jour du PC : « un checkup de bugs, de problèmes
d'interfaces, et de petites améliorations ». Le code n'avait pas bougé depuis le checkup du 18 novembre : la même
vérification, sans rien modifier (lint, build, **500 tests sur 500** ; les trois constats cherchés dans le code ; l'en-tête
mesuré dans le navigateur intégré à 360 pixels), ne trouve **rien de nouveau**, et les trois constats sont toujours là :

| # | Constat | Vérifié le 21 novembre 2026 |
|---|---|---|
| 1 | **Le classement reste ancien** tant que la page est ouverte (ligue et public) | `useClassement.ts` ne redemande que si la clé change (le mois, le profil, les membres) |
| 2 | **L'en-tête à 360 pixels** | Au n° 40, les boutons sont à 9 pixels du bord droit (16 à gauche) ; au n° 100 (le 20 janvier 2027), ils le touchent ; au n° 1000, la page défile de côté |
| 3 | **Contrastes élevés de Windows** : les interrupteurs des réglages invisibles | Aucune règle `forced-colors` dans le code |

### Les décisions (validées le 21 novembre 2026)

L'utilisateur : « Note-les, puis lance les corrections ».

- **Le nom** : web.9.6, et non web.9.5, pris par les PR fermées du checkup annulé (#96 à #102) : deux étapes du même
  nom prêteraient à confusion.
- **Un seul lot** (la leçon du 18 novembre) : web.9.6.0 (ces notes, sans étiquette), puis une PR de code web.9.6,
  étiquette `web-9.6` à la fusion, sur l'accord de l'utilisateur.
- **(1)** Le classement est redemandé à chaque ouverture de la fenêtre des statistiques, et dès que des parties
  arrivent au profil ; l'ancien reste affiché jusqu'à la réponse (pas de « Chargement… » qui clignote).
- **(2)** Sous 375 pixels, le numéro passe sous le titre, en petit.
- **(3)** En contrastes élevés, l'interrupteur se dessine avec les couleurs du système (rail bordé, rond plein, rail en
  couleur de sélection quand il est activé). Le même défaut touche les choix côte à côte des réglages (langue, thème,
  unité) et « Ma ligue » / « Public », où seul le gras distingue le choix actif : corrigés de la même façon.

### Fait à web.9.6 (le 21 novembre 2026)

Une PR (#105, branche `web-9-6-corrections`, empilée sur web.9.6.0, #104). 504 tests (4 de plus), lint, types et build passent ;
`npm run verifier:navigateur` : 26 écrans, 0 problème.

- **(1)** `useClassement.ts` : redemandé à clé égale à chaque ouverture de la fenêtre (le contexte `FenetreOuverte`
  de `panneau.ts`, que `Fenetre` donne à son contenu ; fenêtre fermée, rien n'est demandé) et à chaque évènement
  `francle-parties-au-profil` (envoyé par `envoi.ts` quand le serveur a reçu des parties) ; l'ancien classement reste
  affiché pendant la demande. Deux tests dans `Public.test.tsx`, qui échouent sur l'ancien code.
- **(2)** `App.tsx` : sous 375 pixels, le numéro passe sous le titre (`max-[375px]:block`, en `text-sm`). Mesuré dans
  le navigateur intégré à 360 pixels : les boutons à 16 pixels des deux bords, au n° 40 comme au n° 1000.
- **(3)** `Reglages.tsx`, `Classements.tsx` : les classes `forced-colors:` (rail bordé en `CanvasText`, rail et rond en
  `Highlight` / `HighlightText` quand il est activé ; le choix actif en `Highlight`). Vérifié dans le navigateur intégré
  en appliquant ces règles hors de leur `@media` : éteint, rail sombre bordé de blanc ; activé, rail en couleur de
  sélection. **À vérifier par l'utilisateur** dans le vrai mode : Paramètres > Accessibilité > Thèmes de contraste.

**Ajouté le même jour, après une phase de tests sur téléphone** (demandée par l'utilisateur : « en te concentrant sur
la partie mobile », seulement ce qui a un vrai impact). Jouées dans le navigateur intégré en mode téléphone (375 × 812
et 360, tactile simulé ; sombre, clair, anglais), avec le serveur en local : une première visite, la partie du jour et
son bonus, les résultats et les quatre onglets, un profil, le classement public, une ligue, l'invitation reçue sans
profil, la partie libre. Aucun bug, aucun débordement, aucune erreur. L'utilisateur a demandé d'ajouter à la PR :

- **Le clavier des chiffres** pour le numéro d'un département d'outre-mer (`inputMode="numeric"`, prop `clavier` de
  `Saisie`) : le téléphone ouvrait le clavier des lettres, environ un jour sur quatre.
- **« pas encore joué ce mois-ci » / « no game yet this month »** sous un membre sans partie, au lieu de « moyenne 0 ·
  0 partie » ; et « games » au pluriel dès 0 en anglais.
- **Pas de « Supprimer mon profil » dans la fenêtre d'invitation** (prop `suppression` de `ProfilReglages`) : il
  tombait juste au-dessus de « Rejoindre la ligue ». Il reste dans les réglages.

505 tests (un de plus, et deux tests complétés). **À vérifier sur un vrai téléphone** : dans la partie du jour, les
suggestions s'affichent sous la saisie, à mi-hauteur ; sur iPhone, le clavier pourrait en cacher une partie (le
navigateur intégré ne simule pas le clavier). Sans gravité : un début de nom qui ne désigne qu'une région suffit.

## Les améliorations du 28 novembre 2026 (web.9.7)

Demandé par l'utilisateur le 28 novembre 2026 : « une passe de vérification de bugs, d'améliorations de l'interface, et de
petites améliorations », « dans le prisme des joueurs ». Vérifié sans rien modifier : lint, types, **505 tests sur 505** ;
une partie du jour, son bonus, les résultats et la partie libre joués dans le navigateur intégré à 375 × 812, avec le
serveur en local ; les chiffres publics de tous les jours (deux joueurs fidèles, qui jouent chaque jour). Aucun bug.

### Ce qui a été proposé, et la réponse

| Constat | Décision |
|---|---|
| Sur téléphone, les indices tombent sous le bord de l'écran (après 4 essais ratés, le titre « Indices » est à 802 pixels du haut) | **Écarté** par l'utilisateur, ne pas reproposer |
| La saisie refuse « Pays de Loire », « Haut de France », « Côte d'Azur », « AURA »… (sans coûter d'essai) | **Écarté**, ne pas reproposer |
| Le classement est au bas de la fenêtre des résultats, qui rouvre toujours sur « Résumé » et « Ma ligue » | **Retenu** : retenir le dernier onglet |
| La fin de chaque cycle de 18 jours se devine par élimination | **On garde** les cycles tels quels |
| « le coq au vin », spécialité d'Auvergne-Rhône-Alpes, fait penser à la Bourgogne | **Retenu** : « le gratin dauphinois » |
| Les personnalités choisies par leur lieu de naissance (Jean Moulin, Jeanne d'Arc, Charles de Gaulle…) | **On garde** toutes les personnalités |
| Le texte partagé ne donne pas le score sur 10 | **Retenu** : une ligne « ⭐ 6/10 » |

### Les décisions (validées le 28 novembre 2026)

- **Le nouveau barème** (demandé par l'utilisateur : « une note parfaite sur 10 avec le mode classique ») : victoire en n
  essais **9 − n** (8 à 3) ; bonus **2** si tous les départements sont trouvés, **1** dès la moitié, **0** sinon ; les
  modes 🌀 🙈 ne rapportent plus de points (leurs emojis restent dans le partage) ; défaite ou abandon, 0.
- **Tout est recalculé**, octobre et novembre compris (le classement de novembre peut changer). Dans le navigateur, les
  points sont recalculés à chaque affichage. Sur le serveur, ils sont rangés dans la base à l'arrivée de chaque partie :
  **un recalcul unique**, par la CI, juste après la publication du Worker. « Une seule fois, et pas à chaque CI » :
  une table témoin (`recalculs`, migration 0005) que le script remplit et vérifie avant tout, puis l'étape retirée du
  workflow dans la PR de notes d'après fusion.
- **La fenêtre des résultats** rouvre sur le dernier onglet choisi, et le classement sur le dernier choix « Ma ligue » /
  « Public » ; la première fois, « Public » pour un joueur sans ligue. Gardé dans le navigateur (une commodité : perdu,
  on revient à « Résumé »).
- **Un seul lot** (demandé par l'utilisateur) : une PR web.9.7, avec ces notes ; étiquette `web-9.7` à la fusion, sur
  l'accord de l'utilisateur ; puis une PR de notes qui retire l'étape du recalcul (web.9.7.2, voir plus bas).

### Fait à web.9.7 (le 28 novembre 2026)

Une PR (branche `web-9-7-ameliorations`), lancée sur le départ de l'utilisateur (« Tu peux tout lancer »).

- **Le barème** : `src/domaine/score.ts` (9 − n, bonus 0/1/2, plus rien pour les modes) ; les textes d'aide du score en
  français et en anglais ; les tests du site et du serveur aux nouvelles valeurs.
- **Le partage** : une ligne « ⭐ 7/10 » avant l'adresse (`partage.ts`), calculée par `points()`.
- **Le recalcul unique** : la migration `0005_recalculs.sql` (le témoin), `serveur/src/recalcul.ts` (ce qu'il faut
  écrire, testé sur une vraie base SQLite) et `serveur/src/recalculer.ts` (le script : il lit et écrit par
  `wrangler d1 execute`, n'écrit dans le journal que des nombres). Chaque mise à jour vérifie que la partie n'a pas
  changé depuis la lecture. L'étape de la CI suit la publication du Worker. Essayé sur la base locale : 4 parties sur 5
  recalculées, puis « déjà fait : rien à faire ». `departements.ts` importe son JSON `with { type: 'json' }`, pour que
  Node lance les règles du jeu sans Vite.
- **Les vues retenues** : `src/vues.ts`, lu par `Statistiques.tsx` et `Classements.tsx`.
- **L'indice** : « le gratin dauphinois » (`regions.ts`).
- Vérifié : lint, types, build, **518 tests** (13 de plus) ; dans le navigateur intégré à 375 × 812, en sombre et en
  clair, avec le serveur local : le résumé à 8 points pour la partie du jour (2 essais, bonus 3 sur 4), le partage
  « ⭐ 8/10 », « Public » sans profil, l'onglet Classement retrouvé après rechargement.

### La CI bloquée, et le lancement à la main (web.9.7.1, le 28 novembre 2026)

Vers 14 h 50 (UTC), **GitHub a suspendu le compte quelques instants**, puis l'a rétabli, en remplaçant le mot de passe
par un mot de passe aléatoire (« password randomized ») et en révoquant tous les jetons : GitHub CLI, l'application
Claude… Vu dans le journal de sécurité du compte (Settings > Security log). L'utilisateur a choisi un nouveau mot de
passe et reconnecté `gh`. Vérifié sur le dépôt : une seule personne y a accès, aucune clé de déploiement, aucun
webhook, aucune clé SSH, secrets Cloudflare inchangés depuis le 15 novembre, aucune CI depuis le 21 novembre.

Conséquence : **aucune CI** pour la PR #107, ni après sa réouverture, ni après un commit vide, ni après sa fusion dans
`main` (par l'utilisateur, à 15 h 09) ; GitHub ne rejoue pas les évènements perdus. Rien de web.9.7 n'était donc en
ligne, et la base n'était pas recalculée.

- **web.9.7.1** : un déclencheur `workflow_dispatch` dans la CI (onglet Actions > CI > « Run workflow », ou
  `gh workflow run CI --ref main`), qui publie aussi quand il est lancé sur `main`. Sa PR sert de test (sa CI
  démarre-t-elle ?), et sa fusion lance la CI de `main`, recalcul compris.
- **L'étape du recalcul reste** jusqu'à ce que son journal dise « Recalcul fait » ; la PR de notes **web.9.7.2** la
  retire ensuite.
- **Le 29 novembre 2026** : Actions réactivé ; #108 fusionnée, la CI de `main` partie d'elle-même ; recalcul fait
  (172 parties) ; étiquette `web-9.7` ; l'étape du recalcul retirée à web.9.7.2, puis le script à web.9.7.4
  (demandé par l'utilisateur ; récupérable dans l'historique de git, à l'étiquette `web-9.7`).

### Un refus qui arrive en retard (web.9.7.3, le 29 novembre 2026)

Pendant la CI de web.9.7.2, le test « après confirmation, le profil et ses parties sont effacés » a échoué une fois
(réussi à la relance, jamais vu sur le PC) : « Créer mon profil » réapparaissait alors que le profil était encore dans
la base. La cause : `perdreProfil()` (`src/profil.ts`) oubliait le profil rangé dans le navigateur à **n'importe
quelle** réponse 401, sans regarder avec quel code la requête était partie. Une requête du test précédent (« retrouve
le profil », partie avec l'ancien code, refusé depuis « Retrouver mon profil ») revenait pendant ce test, et lui
faisait oublier son profil tout neuf.

Chez un joueur, rare mais réel : juste après « Retrouver mon profil », ou avec deux onglets, une requête en route avec
l'ancien code faisait oublier le profil qu'il venait de retrouver (« Ton profil n'est plus reconnu »).

- **Correctif** : `perdreProfil(rejete)` reçoit le profil de la requête refusée, et n'oublie le profil rangé que si
  c'est le même code. Les deux appels (`src/envoi.ts`, `src/ligue.ts`) lui passent le leur ; une requête sans profil
  (une ligue vue par son code d'invitation) n'oublie rien.
- **Tests** (520) : un refus pour l'ancien code garde le profil retrouvé (il échoue sans le correctif) ; un refus pour
  le code actuel le fait toujours oublier.
- Aucun changement d'affichage, ni du serveur, ni de la base.

## Les améliorations à reprendre (relevées le 16 octobre 2026)

Relevées en relisant le code après web.6. Le bug du changement de jour a été corrigé tout de suite (PR #9, étiquette
`web-6.1`) ; la touche Entrée, le changement d'époque, les deux onglets et les détails, à web.6.2. Le reste n'est pas
commencé.

- **Partie libre, le hasard** : `tirer()` est uniforme (vérifié sur 180 000 tirages), mais rien n'empêche deux fois
  la même région de suite (1 fois sur 18). Écarté pour l'instant : avec 18 régions, un « sac mélangé » ne vaut pas
  la peine. Si ça gêne, le plus simple : retirer quand on retombe sur la région précédente.
- **Aperçu des liens partagés** : pas de balises Open Graph (`og:title`, `og:description`, `og:image`) dans
  `index.html` ; un lien envoyé sur WhatsApp ou Discord s'affiche sans titre ni image. À faire avec le domaine (web.8),
  avec `<meta name="theme-color">` (la barre du navigateur sur téléphone en bleu Francle, en clair et en sombre).
- **Partie libre, un compteur** : « 7 trouvées sur 9 » pour la visite, sans rien sauvegarder ni compter dans les
  statistiques.
- **Régions voisines** : la distance se mesure entre les centres, donc deux voisines n'affichent pas 0 km. Un repère
  « voisine » (dans le tableau, voire dans le partage) aiderait : c'est une nouvelle règle, à décider.
- **Outre-mer et mode 🙈** : un mode « métropole seulement » en partie libre (les silhouettes d'outre-mer sont très
  reconnaissables) ; en mode image cachée, révéler la silhouette au bout de quelques essais.
- **Carte de fin** : montrer aussi les régions proposées, en couleur. **Faite le 23 octobre 2026** (web.7.15) : voir « La
  carte de fin en couleur (web.7.15) », avec sa maquette.
- **Partie du jour devinable** : chaque région revient une fois par cycle de 18 jours, donc le 18e jour se devine par
  élimination. Changer cela changerait les régions des jours à venir, et les valeurs figées de `reference.json` : à décider.
- **Des tests plus rapides** : **fait à web.7.11** (`pool: 'vmThreads'`, 40 s -> 26 s ; `delay: null` pas essayé).
  Le délai des tests est passé à 15 s (PR #12), mais les tests d'écran restent lents
  (jusqu'à 5 s chacun, 23 s pour toute la suite). Deux pistes, à mesurer avant de choisir :
  - créer le faux navigateur (jsdom) une fois par processus et non une fois par fichier : il prend 40 à 48 % du
    temps, et Vitest le suggère lui-même (`pool: 'vmThreads'`, qui garde chaque fichier isolé) ;
  - faire taper user-event sans pause entre les lettres : `userEvent.setup({ delay: null })`.
- **Le bruit dans la sortie des tests** : **fait à web.7.11** (c'était axe-core, `_isIconLigature`). « Not implemented: HTMLCanvasElement's getContext() » s'affiche 7 fois,
  car jsdom n'a pas de canvas. Trouver quel code l'appelle (sans doute axe-core, dans les tests d'accessibilité),
  puis le taire, par exemple en remplaçant `getContext` par une fonction vide dans `preparationTests.ts`.

## L'environnement de travail

- **Node.js 24 LTS** et npm 11 sont installés (par `winget install OpenJS.NodeJS.LTS`, le 14 octobre 2026). Dans le
  Bash de Claude Code, Node n'est pas dans le `PATH` : préfixer les commandes par
  `export PATH="/c/Program Files/nodejs:$PATH";`.
- Commandes : `npm run dev` (site en local sur `http://localhost:5173/francle-web/`), `npm test`, `npm run lint`,
  `npm run build`.
- Python 3.10 est installé, accessible par `py` (pas `python`) : il sert à `outils/generer_images.py`.
- GitHub CLI (`gh`) est connecté au compte `deIbine`, avec les droits `repo` et `workflow`.
- Java 21 est installé : de quoi lancer le projet Java pour comparer une règle (voir la section suivante).
- Branches nommées `web-<n>-<sujet>` (par exemple `web-1-donnees-et-regles`), étiquettes `web-<n>`.

## Le projet Java, outil de comparaison

Depuis le 23 octobre 2026 (web.7.13), les deux projets sont **séparés**, chacun dans son dossier et son dépôt, chacun
avec sa conversation. Le Java sert seulement à **comparer** : lire comment il fait, exécuter une de ses règles
(`jshell`) pour comprendre un écart. On ne modifie pas son dépôt depuis ici, on n'y reporte pas les décisions du web,
et le web n'a pas à lui rester égal.

- Où : `C:\Users\cleme\Desktop\Claude\francle` (dépôt `deIbine/francle`).
- Ce qu'on peut y lire : les données des régions (`src/main/java/fr/francle/donnees/RegionFr.java`,
  `docs/indices.md`), les règles (`src/main/java/fr/francle/jeu/` : `Partie`, `Direction`, `RegionDuJour`, `Bonus`),
  le script des images d'origine (`outils/generer_images.py`).
- Pour le lancer : `.\mvnw.cmd test` (PowerShell) ou `./mvnw test` (Bash) ; Maven n'est pas installé, le projet
  apporte le sien (le Maven Wrapper).
