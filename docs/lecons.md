# Leçons de Francle web

Chaque leçon suit le même format : **pourquoi** (le problème et le choix), **comment le faire** (les gestes, les
commandes), **comment le penser** (la question à se poser la prochaine fois).

## web.0 Le projet en ligne

### Node.js et npm : le JDK et le Maven du JavaScript

- **Pourquoi** : le navigateur sait exécuter du JavaScript, mais pas du TypeScript, et il ne sait ni installer des
  bibliothèques ni lancer des tests. Node.js exécute le JavaScript *hors* du navigateur, sur la machine, comme la JVM
  exécute le Java. Tous les outils du projet (Vite, TypeScript, Vitest) sont des programmes Node.
- **Comment le faire** : `winget install OpenJS.NodeJS.LTS`, puis rouvrir le terminal (le `PATH` n'est lu qu'au
  démarrage) et vérifier avec `node --version` et `npm --version`. On prend la version **LTS** (support long), comme
  on prendrait un JDK LTS (17, 21…).
- **Comment le penser** : `package.json` joue le rôle du `pom.xml` (nom, scripts, dépendances) ;
  `package-lock.json` fige la version exacte de *chaque* dépendance, y compris celles des dépendances, pour que tout
  le monde installe la même chose ; `node_modules/` est l'équivalent du dépôt local `~/.m2`, mais propre au projet,
  et ne se met jamais dans git (on le recrée avec `npm ci`).

### `dependencies` et `devDependencies`

- **Pourquoi** : React part dans le site final, chez le joueur. Vite, TypeScript, Vitest ne servent qu'à fabriquer
  et vérifier le site : le joueur ne les télécharge jamais.
- **Comment le faire** : `npm install react` range dans `dependencies` ; `npm install -D vitest` (`-D` pour
  « développement ») range dans `devDependencies`. En Maven, c'est la différence entre la portée `compile` et la
  portée `test` ou `provided`.
- **Comment le penser** : pour chaque bibliothèque, se demander « est-ce que le joueur en a besoin dans son
  navigateur ? ». Si non, c'est un outil : `-D`.

### `npm install` et `npm ci`

- **Pourquoi** : `npm install` peut mettre à jour `package-lock.json` (il choisit la dernière version permise par
  `^19.3.0`, par exemple). `npm ci` installe *exactement* ce que dit le fichier de verrouillage, et échoue s'il ne
  correspond pas à `package.json`.
- **Comment le faire** : `npm install` sur sa machine quand on ajoute ou change une dépendance ; `npm ci` dans la CI,
  pour que la vérification porte sur les mêmes versions que chez soi.
- **Comment le penser** : une CI doit être *reproductible* : même entrée, même résultat. Tout ce qui peut varier
  d'une exécution à l'autre (versions, date, réseau) est un risque de « ça marche chez moi ».

### Ce que fait Vite

- **Pourquoi** : on écrit du TypeScript et du JSX (le HTML dans le code React), répartis en dizaines de fichiers. Le
  navigateur veut du JavaScript simple, en peu de fichiers. Vite fait la traduction : en développement, il sert les
  fichiers à la volée et recharge la page dès qu'on enregistre ; pour la mise en ligne, il produit un dossier `dist/`
  prêt à copier sur n'importe quel serveur.
- **Comment le faire** : `npm run dev` ouvre le site sur `http://localhost:5173/francle-web/` ; `npm run build`
  vérifie les types (`tsc -b`) puis remplit `dist/` ; `npm run preview` sert ce `dist/` pour le tester.
- **Comment le penser** : c'est le rôle de `javac` + `jar` réunis. La différence : il n'y a pas d'exécution côté
  serveur ; `dist/` ne contient que des fichiers statiques (HTML, CSS, JS, images).

### TypeScript : des types vérifiés, puis effacés

- **Pourquoi** : TypeScript ajoute à JavaScript des types vérifiés à la compilation, comme en Java. Mais à
  l'exécution, les types disparaissent : le navigateur ne reçoit que du JavaScript.
- **Comment le faire** : `tsc -b` (dans `npm run build`) vérifie les types sans rien produire (`noEmit`) ; c'est
  Vite qui produit le JavaScript. Les réglages sont dans `tsconfig.app.json` (le code du site) et
  `tsconfig.node.json` (le fichier de configuration de Vite, qui tourne dans Node).
- **Comment le penser** : en Java, un `ClassCastException` est encore possible à l'exécution ; en TypeScript, une
  erreur de type ne se voit *que* si `tsc` a tourné. D'où son passage obligatoire dans le `build` et donc dans la CI.

### Le chemin de base `/francle-web/`

- **Pourquoi** : GitHub Pages sert le site sous `https://deibine.github.io/francle-web/`, pas à la racine du
  domaine. Sans réglage, Vite écrit des liens comme `/assets/index.js`, que le navigateur cherche à
  `https://deibine.github.io/assets/index.js` : la page reste blanche.
- **Comment le faire** : `base: '/francle-web/'` dans `vite.config.ts`. Pour le vérifier après `npm run build` :
  regarder dans `dist/index.html` que les `src=` et `href=` commencent bien par `/francle-web/`.
- **Comment le penser** : un site n'est pas toujours servi à la racine. Quand une page est blanche en ligne mais
  marche en local, ouvrir les outils du navigateur (F12), onglet **Réseau** : les fichiers en 404 donnent
  l'adresse que le navigateur a réellement demandée.

### Tester un composant React sans navigateur

- **Pourquoi** : un composant React fabrique des éléments de page (le DOM). Pour le tester, il faut une page. jsdom
  imite un navigateur en mémoire dans Node ; Testing Library affiche le composant dedans et permet de le chercher
  comme le ferait un joueur.
- **Comment le faire** : `environment: 'jsdom'` dans `vite.config.ts` ; dans le test, `render(<App />)` puis
  `screen.getByRole('heading', { level: 1 })`. `npm test` lance une fois (comme `mvn test`) ;
  `npm run test:watch` relance à chaque enregistrement.
- **Comment le penser** : chercher par **rôle** (« un titre », « un bouton ») plutôt que par classe CSS : le test
  vérifie ce que voit le joueur, et c'est aussi ce qu'utilisent les lecteurs d'écran. Un test qui passe par le rôle
  est un premier pas vers l'accessibilité (web.6).

### La CI qui vérifie, puis qui publie

- **Pourquoi** : on veut que chaque PR soit vérifiée (lint, tests, construction) et que chaque fusion dans `main`
  mette le site en ligne, sans geste manuel.
- **Comment le faire** : un seul fichier `.github/workflows/ci.yml` avec deux tâches. `verifier` tourne pour les PR
  et pour `main`, et dépose `dist/` comme « artefact Pages ». `publier` ne tourne que sur `main`
  (`if: github.event_name == 'push'`) et après `verifier` (`needs`). Côté dépôt, il faut régler Pages sur
  « GitHub Actions » comme source.
- **Comment le penser** : la publication dépend de la vérification : un site cassé ne peut pas partir en ligne. Et on
  publie *exactement* ce qui a été vérifié (le même `dist/`), pas une nouvelle construction.

### Mettre en ligne dès le premier jour

- **Pourquoi** : les problèmes de mise en ligne (chemin de base, droits, réglages de Pages) n'ont rien à voir avec le
  jeu. Les régler sur une page d'un titre, c'est les régler quand ils sont faciles à isoler.
- **Comment le penser** : commencer par le « squelette qui marche de bout en bout » (code, test, CI, mise en ligne),
  puis l'enrichir. Chaque étape suivante n'ajoute alors que du jeu.

## web.1 Les données et les règles

### Comparer à l'ancienne version sur *toutes* les valeurs, pas sur quelques exemples

- **Pourquoi** : on réécrit en TypeScript des calculs déjà justes en Java. Quelques tests à la main (« Bretagne →
  Normandie : 76 % ») laissent passer une erreur sur une paire qu'on n'a pas pensé à tester. Comme le Java existe et
  tourne encore, autant lui faire calculer **toutes** les réponses, et vérifier qu'on retrouve chacune.
- **Comment le faire** : un petit programme Java (`outils/ReferenceJava.java`), compilé contre le projet Java,
  écrit un fichier `src/domaine/reference-java.json` : 1 225 paires de régions (distance, azimut, direction,
  pourcentage), 1 501 jours (région et angle), 944 saisies de suggestions. Le test `reference-java.test.ts` relit ce
  fichier et compare. C'est ce test qui a trouvé la seule différence : le tri alphabétique (voir plus bas).
- **Comment le penser** : quand on remplace un programme qui marche, l'ancien est le meilleur des oracles (le
  programme qui « sait » la bonne réponse). On parle de **tests de non-régression par comparaison** (*golden master*).
  Une limite : on ne compare que ce que l'ancien fait déjà ; les nouveautés (anglais, 6 essais, 5e indice) ont leurs
  propres tests.

### Les nombres de JavaScript : des `double`, et `BigInt` pour le reste

- **Pourquoi** : en JavaScript, tous les nombres (`number`) sont des `double` Java. Ils ne représentent exactement les
  entiers que jusqu'à 2^53 (environ 9 × 10^15). Le hasard de Java, lui, multiplie des entiers de 48 bits par une
  constante de 35 bits : le résultat dépasse 2^53 et serait arrondi, donc faux.
- **Comment le faire** : les `BigInt` sont des entiers de taille illimitée, comme `BigInteger` en Java, et s'écrivent
  avec un `n` : `0x5deece66dn`. `BigInt.asIntN(64, x)` imite un `long` qui déborde, `BigInt.asIntN(32, x)` un `int`,
  et `x | 0` ramène un `number` à un `int` 32 bits. C'est `hasardJava.ts`.
- **Comment le penser** : en Java, le type dit la taille (`int`, `long`), et le débordement est silencieux mais
  prévisible. En JavaScript, il n'y a qu'un type de nombre : dès qu'un calcul dépend des bits (hasard, empreinte,
  identifiant de 64 bits), se demander « est-ce que ça dépasse 2^53 ? ».

### Reproduire un algorithme documenté au bit près

- **Pourquoi** : on a choisi que le site et le Java donnent la même région le même jour. Il faut donc le même hasard.
  C'est possible parce que la documentation de `java.util.Random` et de `Collections.shuffle` décrit l'algorithme
  exact : il est garanti identique sur toutes les machines et toutes les versions de Java.
- **Comment le faire** : lire la documentation (ou le code source du JDK) de `Random.next`, `Random.nextInt` et
  `Collections.shuffle`, les recopier, puis vérifier avec des valeurs données par Java lui-même. `jshell`, la console
  interactive de Java, le fait en une ligne : `new java.util.Random(42).nextInt(100)`.
- **Comment le penser** : un « hasard à graine fixe » est un calcul comme un autre : même graine, même suite. Pour
  qu'un résultat soit le même partout sans serveur, il suffit que tout le monde fasse le même calcul sur les mêmes
  données (la date).

### Les dates : l'heure locale et l'heure d'été

- **Pourquoi** : la partie change à minuit chez le joueur. Il faut donc lire la date de *son* calendrier. Mais compter
  les jours en divisant des millisecondes par 24 h est faux en heure locale : le jour du passage à l'heure d'été ne
  dure que 23 heures.
- **Comment le faire** : lire l'année, le mois et le jour locaux (`getFullYear`, `getMonth`, `getDate`), puis les
  replacer en temps universel avec `Date.UTC(…)`, où tous les jours font 24 heures. Attention : en JavaScript, les
  mois commencent à 0 (`new Date(2026, 9, 13)` est le 13 **octobre**). C'est l'équivalent de `LocalDate` en Java, qui
  n'existe pas encore en standard dans les navigateurs.
- **Comment le penser** : distinguer un **instant** (un moment précis, le même partout sur Terre) d'une **date de
  calendrier** (« le 13 octobre », qui commence à des instants différents selon le fuseau). Ici on veut une date de
  calendrier : on ne garde que l'année, le mois et le jour.

### L'ordre alphabétique dépend de la langue (et des espaces)

- **Pourquoi** : trier avec `<` compare les codes des caractères : « Île » passe après « Z ». Il faut l'ordre d'une
  langue. Et même là, deux bibliothèques peuvent différer : Java range « Languedoc » avant « La Réunion » parce qu'il
  ignore les espaces (comme un dictionnaire), le navigateur non. C'est la comparaison avec le Java qui l'a montré.
- **Comment le faire** : `new Intl.Collator('fr', { ignorePunctuation: true }).compare(a, b)`, l'équivalent de
  `Collator.getInstance(Locale.FRENCH)`. Avec `'en'`, l'ordre anglais.
- **Comment le penser** : un tri « pour l'humain » (affichage) passe toujours par la langue ; un tri « pour la
  machine » (ici l'ordre des régions avant le mélange du jour) doit au contraire ne dépendre de rien d'autre que des
  données : là, on compare les codes, exprès.

### Des valeurs qu'on ne modifie pas

- **Pourquoi** : en Java, `Partie` change à chaque essai (`essais.add`). Avec React (web.2), on fera l'inverse :
  chaque essai fabrique une **nouvelle** partie, l'ancienne reste intacte. React compare l'ancienne et la nouvelle
  valeur pour savoir ce qui a changé : si on modifie l'objet sur place, il croit que rien n'a bougé et n'affiche rien.
- **Comment le faire** : `{ ...partie, essais, etat }` copie un objet en changeant certains champs, et
  `[...partie.essais, essai]` copie un tableau avec un élément en plus. `readonly` dans les types fait refuser par
  TypeScript toute modification sur place.
- **Comment le penser** : c'est le `record` Java poussé jusqu'au bout. Pour chaque donnée, se demander « qui doit
  savoir qu'elle a changé ? ». Si quelqu'un compare des versions, ne jamais modifier : remplacer.

### Les types qui se déduisent des données

- **Pourquoi** : la liste des indices sert à la fois de valeur (pour les parcourir dans l'ordre) et de type (pour
  qu'un indice ne puisse être que l'un d'eux). L'écrire deux fois, c'est risquer d'en oublier un.
- **Comment le faire** : `const INDICES = ['superficie', …] as const` puis `type Indice = (typeof INDICES)[number]`.
  TypeScript en déduit `'superficie' | 'specialite' | …`. C'est le rôle d'une `enum` Java ; les unions de textes
  s'affichent et se sauvegardent directement (pas de `name()` / `valueOf()`).
- **Comment le penser** : une information, un seul endroit. Si deux listes doivent rester d'accord, en déduire une de
  l'autre.

## web.2 Un jeu jouable

### Écrire le SVG à la main plutôt qu'avec une bibliothèque

- **Pourquoi** : le script Java dessinait des PNG avec matplotlib. matplotlib sait aussi produire du SVG, mais
  bavard (des styles sur chaque tracé, des métadonnées), et à coordonnées pleines de décimales. Un SVG, c'est du
  texte : `<path d="M10 20l5 3 …z"/>` suffit. En l'écrivant nous-mêmes, une silhouette pèse environ 10 Ko, et le
  script n'a plus besoin que de Python, sans aucune bibliothèque.
- **Comment le faire** : projeter (longitude × cos(latitude), −latitude, car l'axe des y du SVG descend), ramener le
  tout dans un carré de 1000 unités, **arrondir à l'entier**, puis **simplifier** (algorithme de Douglas-Peucker :
  on retire les points qui s'écartent de moins de 1,2 unité du tracé). Les coordonnées relatives (`l`, « à partir du
  point précédent ») sont de petits nombres, donc un fichier plus court. Commande :
  `py outils/generer_images.py <dossier des contours> src/images`.
- **Comment le penser** : avant d'ajouter une dépendance, regarder ce qu'on produit vraiment. Si c'est un format
  texte simple, l'écrire directement est souvent plus court, plus léger et plus facile à comprendre.

### Une seule carte dessinée par la page, au lieu de 35 images

- **Pourquoi** : le Java avait une image de carte par région, la réponse en bleu. Dans une page web, un SVG écrit
  *dans* la page (et non chargé par `<img>`) est fait d'éléments comme le reste du HTML : on peut leur donner une
  classe, donc une couleur. Un seul fichier de contours par époque suffit ; React dessine chaque région et colore la
  réponse.
- **Comment le faire** : le script produit `src/images/cartes/nouvelles.json` (`{ id: tracé }`), le composant
  `CarteFrance` l'importe (Vite sait importer du JSON) et fait un `<path>` par région, avec la classe
  `fill-francle-fonce` pour la réponse. Le dernier dessiné passe devant : on trie pour mettre la réponse à la fin.
- **Comment le penser** : une image est figée, un élément de page est vivant. Si une image ne change que par sa
  couleur ou par une partie mise en avant, en faire des données et laisser la page la dessiner.

### Tailwind : le CSS écrit dans les classes

- **Pourquoi** : en CSS classique, on invente un nom de classe (`.tableau-ligne`), puis on écrit ses règles dans un
  autre fichier. Avec Tailwind, chaque classe *est* une règle : `flex` = `display: flex`, `gap-2` = `gap: 0.5rem`,
  `text-sm` = `font-size: 0.875rem`, `rounded` = `border-radius: 0.25rem`, `p-4` = `padding: 1rem`. On style sur
  place, sans aller-retour entre deux fichiers, et le CSS final ne contient que les classes réellement utilisées
  (12 Ko ici).
- **Comment le faire** : `npm install -D tailwindcss @tailwindcss/vite`, ajouter `tailwindcss()` aux extensions de
  `vite.config.ts`, et `@import 'tailwindcss';` dans `src/index.css`. Les couleurs du jeu se déclarent dans
  `@theme { --color-francle-fonce: #3a4bc4; }` et deviennent `bg-francle-fonce`, `fill-francle-fonce`… Les variantes
  s'écrivent avec deux-points : `hover:bg-gray-100` (au survol), `focus:outline-none` (quand le champ a le focus).
  Pour retrouver la règle CSS derrière une classe : survoler la classe dans l'éditeur (extension Tailwind CSS
  IntelliSense) ou chercher dans https://tailwindcss.com/docs.
- **Comment le penser** : Tailwind ne remplace pas le CSS, il l'abrège. Quand une classe surprend, se demander
  « quelle propriété CSS écrit-elle ? » : c'est elle qu'il faut comprendre.

### Un composant React, c'est une fonction qui reçoit des données et renvoie l'écran

- **Pourquoi** : en Swing, on crée des composants une fois, puis on les modifie (`label.setText(…)`) à chaque
  changement. En React, on ne modifie rien à la main : on décrit ce que l'écran doit montrer *pour un état donné*, et
  React se charge des changements. `App` garde la partie dans `useState` ; à chaque essai, il la remplace par celle
  que renvoie `proposer()`, et React rappelle `App`, qui redessine.
- **Comment le faire** : `const [partie, setPartie] = useState(() => nouvellePartie(…))` ; les composants
  d'affichage (`TableauEssais`, `Indices`…) ne reçoivent que des données en paramètres (les « props ») et ne gardent
  rien. `useState(() => …)` avec une fonction : elle n'est appelée qu'une fois, au premier affichage (utile pour
  `new Date()` ou un calcul coûteux).
- **Comment le penser** : pour chaque donnée, se demander « qui en est le propriétaire ? ». Une seule place la garde
  (ici `App`), les autres la reçoivent. C'est pourquoi le domaine de web.1 renvoie de nouvelles parties au lieu de
  les modifier.

### Une liste de suggestions accessible (le modèle « combobox »)

- **Pourquoi** : une liste déroulante faite de `div` est invisible pour un lecteur d'écran, et souvent inutilisable
  au clavier. Le W3C décrit le modèle à suivre : le champ a `role="combobox"`, la liste `role="listbox"`, chaque
  suggestion `role="option"`, et `aria-activedescendant` dit au lecteur d'écran quelle suggestion est surlignée.
- **Comment le faire** : ↓ et ↑ changent la suggestion surlignée (en boucle ; ↑ sans rien de surligné va à la
  dernière, un bug trouvé par les tests), Entrée propose, Échap ferme. Le clic se fait sur `onMouseDown` et non
  `onClick` : sinon le champ perd d'abord le focus, la liste se ferme, et le clic tombe dans le vide.
- **Comment le penser** : avant d'écrire un élément interactif, chercher son modèle dans
  https://www.w3.org/WAI/ARIA/apg/patterns/ : les rôles, les touches et les cas limites y sont déjà pensés.

### Tester comme un joueur : par les rôles et les textes

- **Pourquoi** : un test qui cherche `.bg-francle-fonce` casse dès qu'on change une couleur. Un test qui cherche
  « le bouton Abandonner » ou « le champ Ta proposition » ne casse que si le joueur ne peut plus faire ce qu'il
  faisait. Et si le test ne trouve pas un élément par son rôle, un lecteur d'écran non plus : c'est aussi un test
  d'accessibilité.
- **Comment le faire** : `screen.getByRole('button', { name: 'Abandonner' })`, `getByRole('combobox')`,
  `getByText(…)`. `userEvent` (bibliothèque `@testing-library/user-event`) tape touche par touche et clique comme
  une personne (focus, `onMouseDown`, `onBlur` compris), là où `fireEvent` n'envoie qu'un seul évènement. Le fichier
  `src/preparationTests.ts` vide la page après chaque test (`cleanup`).
- **Comment le penser** : un test doit décrire ce que le joueur fait et voit, pas comment le code est construit.
  Se demander : « ce test casserait-il si je changeais seulement l'apparence ? » Si oui, il cherche mal.

### Les petites images intégrées au code

- **Pourquoi** : un test vérifiait que chaque silhouette avait une adresse en `.svg` ; celle de la Corse
  commençait par `data:image/svg+xml,…`. Vite écrit directement dans le JavaScript les fichiers de moins de 4 Ko :
  une requête de moins pour le navigateur.
- **Comment le faire** : `import.meta.glob('./images/regions/*.svg', { eager: true, query: '?url', import:
  'default' })` donne l'adresse (ou le contenu intégré) de chaque fichier, avec une empreinte dans le nom
  (`bretagne-3fa9c1.svg`) pour que le navigateur ne garde jamais une ancienne version en cache.
- **Comment le penser** : un outil de construction transforme ce qu'on lui donne. Quand un résultat surprend, le
  regarder (`npm run build` liste les fichiers produits) avant de supposer un bug.

## web.3 La partie du jour complète

### localStorage : un petit dictionnaire qui survit à la fermeture de la page

- **Pourquoi** : sans serveur, le seul endroit où garder la partie et l'historique du joueur, c'est son navigateur.
  `localStorage` est un dictionnaire texte -> texte, propre au site, qui reste après la fermeture de l'onglet (un peu
  comme `java.util.prefs.Preferences`).
- **Comment le faire** : un seul texte JSON sous la clé `francle.parties-du-jour.v1` (`JSON.stringify` pour écrire,
  `JSON.parse` pour lire). On n'y range que les régions proposées et l'état ; au retour, on **rejoue** les
  propositions avec `proposer()`, qui recalcule distances et pourcentages. Tout est dans des `try … catch` :
  navigation privée, stockage plein ou sauvegarde abîmée ne doivent jamais empêcher de jouer. Pour regarder ce qui
  est rangé : outils de développement du navigateur (F12), onglet **Application**, puis **Local Storage**.
- **Comment le penser** : sauvegarder le **minimum qui permet de tout reconstruire**, pas le résultat des calculs.
  Mettre un numéro de version dans la clé, et traiter ce qu'on relit comme une saisie de l'utilisateur : ça peut être
  n'importe quoi (d'où `estPartieSauvee`, qui vérifie la forme avant de faire confiance).

### Des statistiques déduites, pas tenues à jour

- **Pourquoi** : des compteurs (« parties jouées += 1 ») peuvent se désynchroniser des parties (un rechargement au
  mauvais moment, un bug corrigé plus tard). En recalculant tout depuis l'historique, les statistiques sont toujours
  justes, et une règle changée (la série, par exemple) s'applique aussi au passé.
- **Comment le faire** : `statistiques(historique, aujourdhui)` est une fonction pure : même entrée, même résultat,
  donc facile à tester avec des historiques écrits en abrégé (`{ 1: 'g3', 2: 'p' }`). La série remonte les jours
  gagnés depuis aujourd'hui (ou hier, si la partie du jour n'est pas finie) : un jour sauté l'arrête.
- **Comment le penser** : avant de stocker une valeur, se demander « puis-je la recalculer ? ». Si oui et que c'est
  rapide, la recalculer : une seule source de vérité.

### `<dialog>` : une fenêtre que le navigateur sait déjà gérer

- **Pourquoi** : une fenêtre par-dessus la page doit bloquer ce qui est derrière, garder le focus du clavier à
  l'intérieur, se fermer avec Échap, puis rendre le focus. Avant, il fallait une bibliothèque ; la balise `<dialog>`
  le fait seule, à condition de l'ouvrir avec `showModal()`.
- **Comment le faire** : `showModal()` et `close()` sont des **ordres** donnés à l'élément, pas une description de
  l'écran : `useRef` donne accès à l'élément, `useEffect` donne l'ordre quand `ouverte` change. L'évènement `close`
  prévient React quelle que soit la façon de fermer. Le fond grisé se style avec `backdrop:bg-black/50` (le
  pseudo-élément `::backdrop`). jsdom ne connaît pas encore `showModal()` : `src/preparationTests.ts` l'imite.
- **Comment le penser** : avant d'écrire un comportement d'interface, vérifier si une balise HTML le fait déjà
  (`<dialog>`, `<details>`, `<input type="date">`…). Ce que le navigateur fait lui-même est plus solide et plus
  accessible que ce qu'on refait.

### Repartir de zéro avec `key`

- **Pourquoi** : à minuit, page ouverte, il faut passer à la région suivante : nouvelle partie, messages effacés,
  fenêtre fermée. Remettre chaque `useState` à zéro à la main, c'est risquer d'en oublier un.
- **Comment le faire** : `App` ne garde que le jour, et affiche `<Jeu key={numero(jour)} … />`. Quand la clé change,
  React jette l'ancien `Jeu` et en crée un neuf : tout son état repart de zéro, et la nouvelle partie est lue dans la
  sauvegarde comme au premier affichage.
- **Comment le penser** : quand un composant doit « recommencer », chercher l'identité de ce qu'il affiche (ici le
  jour) et en faire sa clé, plutôt que d'écrire du code de remise à zéro.

### Sauvegarder au moment du changement, pas après coup

- **Pourquoi** : la fenêtre de résultats s'ouvre au moment où la partie se termine, et ses statistiques doivent déjà
  compter cette partie. Si la sauvegarde se faisait dans un `useEffect` (après l'affichage), la fenêtre lirait
  l'historique d'avant.
- **Comment le faire** : une seule fonction `changer(suite)` dans `Jeu` remplace la partie, l'enregistre, relit
  l'historique et ouvre la fenêtre si la partie est finie. `proposer` et `abandonner` passent tous deux par elle.
- **Comment le penser** : quand plusieurs choses doivent arriver ensemble, les mettre dans une seule fonction par
  laquelle tout passe, plutôt que de compter sur l'ordre des effets.

### Les minuteries et le temps dans les tests

- **Pourquoi** : le compte à rebours dépend de l'heure. Un test qui attend vraiment minuit est impossible, et un test
  qui dépend de l'heure de son lancement échoue un jour sur deux.
- **Comment le faire** : `setInterval(…, 1000)` met à jour l'affichage chaque seconde ; la fonction renvoyée par
  `useEffect` l'arrête quand le composant disparaît (`clearInterval`), sinon elle tournerait pour rien. Dans le test,
  `vi.useFakeTimers({ toFake: ['Date'] })` puis `vi.setSystemTime(…)` truquent l'horloge : on se place à 23 h 59,
  on gagne, on avance l'horloge après minuit, et on attend (`findByRole`) que le jeu passe au n° 3.
- **Comment le penser** : le temps est une entrée comme une autre. Le rendre réglable (paramètre `date`, horloge
  truquée) rend testable tout ce qui en dépend.

### Partager : le menu du téléphone, ou le presse-papiers

- **Pourquoi** : sur téléphone, `navigator.share` ouvre le menu de partage du système (Messages, WhatsApp…). Sur
  ordinateur, certains navigateurs l'ont aussi, mais il ouvre le menu de Windows, peu pratique ; copier est mieux.
- **Comment le faire** : `matchMedia('(pointer: coarse)')` dit si le pointeur est un doigt. Sinon,
  `navigator.clipboard.writeText(texte)`, qui renvoie une promesse (`await`, comme attendre un `CompletableFuture`)
  car le navigateur peut demander la permission. Dans les tests, `userEvent.setup()` fournit un faux presse-papiers
  qu'on relit avec `navigator.clipboard.readText()`.
- **Comment le penser** : tester la **capacité** (« le pointeur est-il un doigt ? », « `share` existe-t-il ? »)
  plutôt que deviner l'appareil d'après son nom. Et toujours prévoir le cas où l'action est refusée.

## web.4 Les réglages et la partie libre

### Le thème sombre : des couleurs qui sont des rôles

- **Pourquoi** : la manière directe, avec Tailwind, est d'écrire deux couleurs sur chaque élément
  (`bg-gray-100 dark:bg-gray-800`). Sur trente éléments, on en oublie forcément, et changer une couleur oblige à
  repasser partout. On a préféré nommer des **rôles** (le fond, le texte, la surface d'une ligne, le texte discret,
  la bordure), et ne changer que leur valeur en thème sombre.
- **Comment le faire** : dans `src/index.css`, `@theme { --color-surface: #f3f4f6; … }` crée la classe `bg-surface`
  (et `border-surface`, `text-surface`…). Le bloc `.dark { --color-surface: #1f2937; }` redéfinit la **variable CSS**
  quand `<html>` porte la classe `dark` ; toutes les classes qui l'utilisent suivent seules. `@custom-variant dark`
  dit à Tailwind que le sombre vient de cette classe, et non directement du système : le joueur peut ainsi forcer
  clair ou sombre. `color-scheme: dark` demande aussi au navigateur ses propres éléments en sombre (barres de
  défilement, cases à cocher, fenêtres `<dialog>`).
- **Comment le penser** : nommer une couleur par **ce qu'elle fait** (« texte discret »), pas par **ce qu'elle est**
  (« gris 500 »). C'est l'idée des variables CSS : une valeur, un seul endroit, et la cascade fait le reste. Le même
  principe qu'une constante Java plutôt qu'un nombre magique répété.

### L'éclair blanc au chargement

- **Pourquoi** : React ne démarre qu'après avoir téléchargé et exécuté le JavaScript. D'ici là, la page est
  affichée sans la classe `dark` : en clair. Un joueur en thème sombre verrait un éclair blanc à chaque ouverture.
- **Comment le faire** : un petit `<script>` directement dans `index.html`, avant le reste, lit le réglage dans
  `localStorage` et pose la classe `dark` tout de suite. Il est écrit en JavaScript simple (pas de TypeScript, pas
  d'import) parce qu'il s'exécute tel quel, avant tout outil.
- **Comment le penser** : se demander ce que voit le joueur **pendant** le chargement, pas seulement après.

### Un plateau commun, deux propriétaires

- **Pourquoi** : la partie du jour et la partie libre ont le même plateau (silhouette, saisie, tableau, indices),
  mais pas le même comportement : l'une sauvegarde, compte et partage ; l'autre non. Copier le plateau, c'était
  devoir corriger chaque bug deux fois.
- **Comment le faire** : `Plateau` reçoit la partie et une fonction `onChanger(suite)` ; il ne garde que ce qui
  lui est propre (le message d'erreur, la confirmation d'abandon). `PartieDuJour` et `PartieLibre` gardent la
  partie et décident quoi faire à chaque changement. Ce qui diffère à l'écran (le bas de la fenêtre de fin) passe
  par `children` ou par une prop qui contient du JSX (`fin={…}`).
- **Comment le penser** : séparer **ce qui s'affiche** de **qui décide**. En Java, ce serait une vue qui reçoit un
  écouteur plutôt que de connaître le contrôleur.

### Fixer les modes au premier essai

- **Pourquoi** : sans règle, on pourrait jouer avec la silhouette, puis cocher 🙈 juste avant de partager, et
  afficher un exploit qu'on n'a pas fait. La partie doit donc retenir les modes avec lesquels elle a été jouée.
- **Comment le faire** : tant qu'aucun essai n'est joué, la partie suit les réglages ; au premier changement,
  `setModesFixes(modes)` les fige. Pour la partie du jour, ils sont sauvegardés avec elle (champ `modes`, absent
  des anciennes sauvegardes : on lit alors « aucun mode »).
- **Comment le penser** : quand une valeur peut changer *pendant* qu'on s'en sert, se demander à quel moment elle
  doit être **lue une fois pour toutes**, et la copier à ce moment-là.

### Garder les deux onglets montés, l'un caché

- **Pourquoi** : afficher un seul onglet à la fois, c'est retirer l'autre de la page : React jette alors son état,
  et la partie libre en cours serait perdue au premier coup d'œil à la partie du jour.
- **Comment le faire** : les deux panneaux restent dans la page ; celui qu'on ne regarde pas a l'attribut `hidden`.
  Piège : la classe `flex` l'emporte sur `hidden` (deux règles `display` en concurrence) ; la variante
  `[&[hidden]]:hidden` remet `display: none` quand l'attribut est présent. Les rôles `tablist`, `tab` et `tabpanel`
  et les flèches ← → suivent le modèle « onglets » du W3C.
- **Comment le penser** : cacher n'est pas détruire. Se demander si l'état de ce qu'on fait disparaître doit
  survivre ; si oui, cacher plutôt que retirer.

### Une espace qui disparaît pour les lecteurs d'écran

- **Pourquoi** : un test ne trouvait plus le titre « Francle n° 3 ». À l'écran, tout allait bien ; mais l'espace
  était écrite au début du `<span>` du numéro, et le calcul du **nom accessible** (le texte que lit un lecteur
  d'écran) la perdait : « Francleno° 3 ».
- **Comment le faire** : écrire l'espace **hors** du `<span>` (`{' '}` juste avant). Les tests qui cherchent par
  rôle et par nom (`getByRole('heading', { name: … })`) vérifient justement ce nom accessible.
- **Comment le penser** : ce qu'on voit et ce qu'un lecteur d'écran entend peuvent différer. Un test par rôle et par
  nom est aussi un test d'accessibilité : quand il échoue sans raison visible, c'est souvent un vrai problème.

## web.5 L'anglais

### Deux langues sans bibliothèque, vérifiées par TypeScript

- **Pourquoi** : Worldle utilisait i18next, une bibliothèque de traduction avec des fichiers de clés
  (`"stats.titre": "…"`). Pour deux langues et une centaine de textes, c'est beaucoup d'outillage, et une clé
  oubliée ne se voit qu'à l'écran. Avec deux objets TypeScript, l'oubli se voit à la compilation.
- **Comment le faire** : `const fr = { … }`, puis `type Textes = typeof fr` (le type se **déduit** de l'objet
  français), puis `const en: Textes = { … }`. Si l'anglais oublie `stats.serie`, ou si sa fonction `fin` n'a pas les
  mêmes paramètres, `npx tsc -b` refuse. Les textes variables sont des fonctions (`fin(partie)`,
  `barre(essais, nombre)`), car l'ordre des mots et les pluriels changent d'une langue à l'autre (« 2 victoires en
  3 essais », « 2 wins in 3 tries »).
- **Comment le penser** : laisser le compilateur vérifier ce qu'on oublierait. Un type déduit d'une valeur de
  référence garantit que les autres valeurs ont la même forme, comme une interface Java implémentée deux fois.

### Le contexte React : une valeur pour tout l'arbre

- **Pourquoi** : presque tous les composants affichent du texte. Passer la langue de parent en enfant
  (`<Plateau langue={…}>` puis `<Saisie langue={…}>`…) alourdit chaque composant, même ceux qui ne font que la
  transmettre.
- **Comment le faire** : `const LangueContext = createContext<Langue>('fr')` ; `App` entoure tout de
  `<LangueContext value={langue}>` ; n'importe quel composant en dessous lit `useContext(LangueContext)`. Nos hooks
  `useLangue()` et `useTextes()` cachent ce détail. Quand la langue change, React réaffiche tous les composants qui
  la lisent.
- **Comment le penser** : un contexte convient à une valeur **lue partout et rarement changée** (langue, thème,
  utilisateur connecté). Pour le reste, les props restent plus claires : on voit d'où vient chaque donnée.

### Les nombres et les langues

- **Pourquoi** : « 1 025 km » en français, « 1,025 km » en anglais ; « 42 % » avec une espace en français, « 42% »
  sans espace en anglais. Écrire ces règles à la main, c'est se tromper.
- **Comment le faire** : `n.toLocaleString('fr-FR')` ou `n.toLocaleString('en-GB')`. Le navigateur connaît les
  conventions de chaque langue. Le séparateur des milliers en français est une **espace fine insécable** (U+202F) :
  dans les tests, on compare avec `toLocaleString` plutôt qu'avec une espace tapée au clavier.
- **Comment le penser** : tout ce qui dépend de la langue (nombres, dates, ordre alphabétique avec `Intl.Collator`,
  comme à web.1) a déjà une réponse dans `Intl` : la chercher avant d'écrire sa règle.

### La langue du navigateur, et l'attribut lang

- **Pourquoi** : un anglophone qui arrive sur le site ne doit pas avoir à chercher comment passer en anglais. Et un
  lecteur d'écran lit le texte avec l'accent de la langue annoncée par la page : du français lu « à l'anglaise » est
  incompréhensible.
- **Comment le faire** : `navigator.languages[0]` (la langue préférée réglée dans le navigateur) ; `fr`, `fr-FR`,
  `fr-BE`, `fr-CA` donnent le français, tout le reste l'anglais. `document.documentElement.lang = langue` met à jour
  `<html lang>`. Le bouton FR / EN porte son propre `lang` : son nom (« Switch to English ») est dans l'autre langue.
  Dans les tests, jsdom se dit en anglais (`en-US`) : `src/preparationTests.ts` le remet en français.
- **Comment le penser** : partir de ce que le système sait déjà du joueur (langue, thème sombre…) et le laisser
  changer d'avis, plutôt que de lui poser la question.

### Un réglage « automatique » tant qu'on n'a pas choisi

- **Pourquoi** : en anglais, les miles sont attendus par défaut. Mais un joueur anglais qui a choisi les
  kilomètres ne doit pas les perdre en passant en français, puis en revenant à l'anglais.
- **Comment le faire** : `unite: Unite | undefined` dans les réglages. `undefined` veut dire « pas choisi » :
  `uniteAffichee()` suit alors la langue. Dès que le joueur choisit, la valeur est enregistrée et l'emporte. Même
  chose pour la langue : `undefined` = celle du navigateur.
- **Comment le penser** : distinguer « la valeur par défaut » de « la valeur choisie ». Si on enregistre la valeur
  par défaut comme un choix, on ne peut plus la faire évoluer.

## web.6 Les finitions

### L'accessibilité vérifiée par un outil, et l'outil vérifié lui-même

- **Pourquoi** : on ne remarque pas soi-même un bouton sans nom (« ❓ » ne dit rien à un lecteur d'écran) ou un
  identifiant en double. axe, la bibliothèque d'accessibilité la plus utilisée (elle est aussi dans les outils de
  développement des navigateurs), parcourt la page et signale ces fautes.
- **Comment le faire** : `npm install -D axe-core`, puis dans un test `await axe.run(document.body)` : la liste
  `violations` doit être vide. On la lance sur chaque état important de l'écran (départ, aide, réglages,
  suggestions ouvertes, résultats, partie libre en anglais). Un premier test donne exprès une image sans `alt` et un
  bouton vide, pour vérifier qu'axe les **trouve** : un test qui ne trouve jamais rien peut aussi ne rien vérifier.
  jsdom ne dessine rien, donc ne mesure pas les contrastes : on a lancé axe une fois dans le vrai navigateur
  (`axe.run(document, { runOnly: ['color-contrast'] })`), en clair et en sombre.
- **Comment le penser** : un outil automatique trouve environ un tiers des problèmes d'accessibilité ; le reste se
  voit au clavier et au lecteur d'écran. Mais ce tiers revient à chaque modification : autant le confier aux tests.

### Les espaces insécables du français

- **Pourquoi** : sur téléphone, « 76 % » se coupait en fin de ligne, le « % » seul sur la ligne suivante. En
  français, on met une espace avant « : ; ! ? % » et dans « « » » ; elle doit être **insécable**, sinon le
  navigateur peut couper la ligne à cet endroit.
- **Comment le faire** : ` ` (espace insécable) dans les textes français, entre un nombre et son unité
  (« 251 km »), avant la ponctuation double (« La réponse : »). On l'écrit sous la forme visible
  ` ` dans le code, plutôt que le caractère lui-même, invisible et indiscernable d'une espace ordinaire. Dans
  les tests, `\s` dans une expression régulière reconnaît aussi l'espace insécable.
- **Comment le penser** : tester l'affichage à la largeur d'un téléphone (375 pixels) fait apparaître ce que l'écran
  large cache : coupures de ligne, débordements, défilement horizontal (`document.documentElement.scrollWidth` doit
  rester égal à `innerWidth`).

### Afficher l'aide une seule fois

- **Pourquoi** : un nouveau joueur doit comprendre les règles sans chercher ; un habitué ne doit pas refermer l'aide à
  chaque visite.
- **Comment le faire** : une clé `francle.aide-vue.v1` dans `localStorage`, posée quand on ferme l'aide.
  `useState(() => !aideVue())` ouvre la fenêtre au premier affichage seulement. Si le stockage est refusé, on
  préfère ne **pas** l'ouvrir (sinon elle reviendrait à chaque visite). Dans les tests, `beforeEach` pose la clé :
  chaque test fait comme si l'aide avait été vue, sauf ceux qui l'effacent pour la vérifier.
- **Comment le penser** : l'exemple de l'aide (« Normandie · 251 km · ↙️ · 76 % ») est **calculé** par les règles du
  jeu, pas écrit à la main : il reste juste si une règle change. Ce qui peut se déduire du code ne doit pas être
  recopié.

### Licence, crédits et README : ce qu'on doit à ceux dont on s'inspire

- **Pourquoi** : la licence MIT de Worldle demande de garder sa mention de copyright si l'on reprend son code ; la
  licence ouverte Etalab demande de citer la source des données (les contours viennent de l'IGN et de l'INSEE).
  Le README, lui, dit à un visiteur du dépôt ce qu'est le projet et comment le lancer.
- **Comment le faire** : `LICENSE` (MIT, « Copyright (c) 2026 deIbine »), avec les mentions de Worldle et d'Etalab
  à la suite ; un bas de page (`<footer>`, que les lecteurs d'écran savent trouver) avec les liens ; un README en
  français : présentation, commandes, organisation du code, images, lien avec la version Java.
- **Comment le penser** : pour chaque chose reprise (code, données, idée), se demander « sous quelle licence, et que
  demande-t-elle ? ». Le faire au moment où l'on reprend, pas à la fin.

### Une icône produite comme le reste

- **Pourquoi** : l'icône de l'onglet était un « F » provisoire. Une silhouette de la France, dans le bleu du jeu, se
  reconnaît mieux, et on avait déjà tout pour la dessiner.
- **Comment le faire** : une fonction de plus dans `outils/generer_images.py`, qui écrit `public/favicon.svg` : la
  métropole ramenée à 64 unités, et simplifiée bien plus fort (à 16 pixels, les détails de la côte sont invisibles) :
  1,4 Ko. Le dossier `public/` est copié tel quel dans le site : c'est là que vont les fichiers dont l'adresse doit
  rester fixe.
- **Comment le penser** : quand un outil sait déjà produire une famille de fichiers, lui ajouter le nouveau venu
  plutôt que de le faire à la main : on pourra le refaire à l'identique.

## Fusionner des PR empilées

### Rebaser une branche qui partait d'une autre branche, après une fusion en squash

- **Pourquoi** : web.5 partait de la branche de web.4, et web.6 de celle de web.5. Une fusion en squash crée sur
  `main` un **nouveau** commit, qui a le même contenu que la branche mais pas la même histoire. La branche suivante
  porte toujours les anciens commits : il faut la « rebaser » sur `main` pour ne garder que ses propres commits.
  Une fois, la commande a reçu le mauvais point de départ (la branche précédente déjà rebasée, et non celle dont la
  branche partait vraiment) : git a voulu rejouer les commits de web.4 et a signalé des conflits partout.
- **Comment le faire** : `git rebase --onto origin/main <ancien sommet de la branche précédente> <branche>`. L'ancien
  sommet est le commit de la branche précédente **tel qu'il était quand la branche suivante en est partie** ; le
  retrouver avec `git log --oneline` sur la branche suivante, et le vérifier avec
  `git merge-base --is-ancestor <commit> <branche>`. En cas de conflits inattendus : `git rebase --abort` remet tout
  comme avant. Après le rebase, vérifier que le contenu n'a pas changé : `git rev-parse <avant>^{tree}` et
  `git rev-parse <après>^{tree}` doivent être égaux. Puis `gh pr edit <n> --base main` et
  `git push --force-with-lease` (qui refuse d'écraser un travail que l'on n'a pas vu).
- **Comment le penser** : des conflits sur des fichiers qu'on n'a pas touchés, c'est le signe que git rejoue des
  commits qu'il ne devrait pas. S'arrêter, annuler, et vérifier le point de départ plutôt que de résoudre.

## Correctif après web.6 : le changement de jour

### Une page web peut rester ouverte des jours

- **Pourquoi** : le passage à la région suivante ne se faisait que par le compte à rebours, or celui-ci n'est affiché
  qu'à la fin d'une partie. Une partie commencée le soir et pas finie restait donc sur la région de la veille le
  lendemain matin, dans un onglet de téléphone gardé ouvert. En Java, l'application de bureau était relancée chaque
  jour : la question ne se posait pas. Sur le web, une page vit aussi longtemps que l'onglet, et un téléphone en
  veille endort ses minuteries (`setTimeout`, `setInterval`).
- **Comment le faire** : la surveillance du jour est remontée dans `App` (le hook `useJour`), qui existe toujours,
  que la partie soit finie ou non : une minuterie jusqu'à minuit, plus l'évènement `visibilitychange`, que le
  navigateur envoie quand la page revient à l'écran (`document.visibilityState === 'visible'`). Le compte à rebours
  ne fait plus qu'afficher. Le `return` de `useEffect` retire l'écouteur et la minuterie, comme on retire un
  listener en Swing.
- **Comment le penser** : une tâche qui doit toujours se faire ne doit pas dépendre d'un composant qui n'est affiché
  que parfois. Se demander : « que se passe-t-il si la page reste ouverte longtemps, ou revient après une veille ? »

### Des tests qui dépendaient du vrai jour

- **Pourquoi** : les tests donnaient le 14 octobre à `App`, mais le compte à rebours, lui, lisait la vraie horloge.
  Ils passaient le 14 octobre, et échouaient tous depuis le lendemain (10 sur 178) : une bombe à retardement, que la
  CI n'a vue qu'à la PR suivante.
- **Comment le faire** : arrêter l'horloge dans `src/preparationTests.ts` : `vi.useFakeTimers({ toFake: ['Date'] })`
  puis `vi.setSystemTime(...)`, une première fois avant que les fichiers de test ne calculent leur région, puis
  avant chaque test. Seule `Date` est truquée : les minuteries restent réelles (user-event en a besoin). Le paramètre
  `date` de `App`, qui ne servait qu'aux tests, disparaît : tout le code lit la même horloge. Pour prouver qu'un
  nouveau test attrape bien le bug, le lancer une fois sur l'ancien code (`git show main:src/App.tsx > src/App.tsx`)
  et le voir échouer.
- **Comment le penser** : un test qui dépend de la date, du hasard ou du réseau finit par échouer sans que le code ait
  changé. Tout ce qui varie d'une exécution à l'autre se fixe dans les tests, et une seule source de vérité (une
  seule horloge) vaut mieux qu'un paramètre qui ne couvre qu'une partie du code.

## web.6.2 Les corrections rapides

### Entrée : deviner ce que le joueur veut dire, sans jouer à sa place

- **Pourquoi** : « bret » + Entrée répondait « région inconnue » alors que la Bretagne était la seule suggestion. Mais
  prendre toujours la première suggestion aurait été pire : « nor » chez les anciennes régions évoque
  Nord-Pas-de-Calais, Basse- et Haute-Normandie, et Entrée aurait joué l'une d'elles au hasard de l'ordre
  alphabétique, en coûtant un essai.
- **Comment le faire** : une règle du domaine, `deviner(saisie, mode)` dans `domaine/recherche.ts` : le nom exact,
  sinon la seule suggestion, sinon `'plusieurs'` (un message demande de choisir dans la liste, sans coûter d'essai).
  Le type de retour `Region | 'plusieurs' | undefined` est une « union » : TypeScript oblige le code qui l'appelle à
  traiter les trois cas, un peu comme un `sealed interface` Java avec un `switch`. La règle vit dans le domaine,
  testée sans affichage, et le plateau (`Plateau.tsx`) ne fait que l'appliquer.
- **Comment le penser** : quand on devine l'intention de l'utilisateur, se demander ce que coûte une erreur. Ici, une
  mauvaise devinette coûte un essai : on ne devine que quand il n'y a aucun doute, et on demande sinon.

### Un bouton radio « contrôlé » qui ne change pas tout de suite

- **Pourquoi** : changer d'époque en partie libre relançait la partie sans prévenir. Il fallait pouvoir demander
  confirmation… et que le bouton radio reste sur l'ancienne époque en attendant.
- **Comment le faire** : en React, un champ dont la valeur vient de l'état (`checked={mode === choix}`) est
  « contrôlé » : après un clic, React remet le bouton dans l'état qu'il calcule. Il suffit donc de ne pas changer
  `mode` tout de suite : on note l'époque demandée (`epoqueDemandee`), on affiche la question, et seul « Oui » appelle
  `recommencer`. La question est dans un `aria-live` pour qu'un lecteur d'écran la lise.
- **Comment le penser** : l'écran n'est que le reflet de l'état. Pour « retenir » un changement, on ne touche pas au
  bouton : on retarde le changement d'état.
- **Piège des tests** : `getByText` remplace toutes les espaces, insécables comprises, par des espaces simples. Une
  phrase française avec ` ` se cherche donc avec une espace simple ; sinon le test ne trouve rien, et l'erreur
  fait croire à tort que le bouton ne marche pas. Vérifier dans le vrai navigateur a permis de comprendre que le
  problème venait du test.

### Deux onglets : l'évènement storage

- **Pourquoi** : chaque onglet gardait sa propre copie de la partie du jour en mémoire. On pouvait jouer la partie
  deux fois, et le dernier onglet à sauvegarder écrasait les essais de l'autre. En Java, une seule fenêtre à la fois :
  la question ne se posait pas.
- **Comment le faire** : quand un onglet écrit dans `localStorage`, le navigateur envoie l'évènement `storage` aux
  AUTRES onglets du même site (pas à celui qui écrit). Le hook `useChangementAilleurs(cle, quandChange)`
  (`src/onglets.ts`) l'écoute ; la partie du jour relit alors la sauvegarde et rejoue ses essais, les réglages se
  relisent aussi. `useEffectEvent` donne une fonction qui voit toujours les dernières valeurs du composant sans
  réinstaller l'écouteur à chaque affichage. Pour le tester : écrire dans `localStorage`, puis
  `fireEvent(window, new StorageEvent('storage', { key }))`, comme le ferait le navigateur.
- **Comment le penser** : tout ce qui est gardé dans le navigateur peut être modifié par un autre onglet. Se
  demander : « que se passe-t-il si le joueur ouvre la page deux fois ? » La source de vérité est la sauvegarde, la
  mémoire n'en est qu'une copie à tenir à jour.

### Des couleurs par rôle, même pour les boutons

- **Pourquoi** : `bg-red-700` et `bg-green-700` étaient écrits en dur dans deux composants. On ne pouvait pas
  réutiliser `erreur` : en thème sombre, c'est un rouge clair, et un texte blanc dessus serait illisible.
- **Comment le faire** : deux rôles dans `@theme` (`src/index.css`), `--color-danger` et `--color-succes`, qui
  reprennent les couleurs de Tailwind (`var(--color-red-700)`). Les composants utilisent `bg-danger`, `bg-succes`.
- **Comment le penser** : nommer une couleur par ce qu'elle veut dire (« danger »), pas par ce qu'elle est
  (« rouge 700 »). Le jour où on la change, on la change à un seul endroit.

### Un élément désigné par aria-controls doit exister

- **Pourquoi** : le champ de saisie disait « je contrôle la liste n° X » (`aria-controls`), mais la liste n'était
  dans la page que lorsqu'elle était ouverte.
- **Comment le faire** : garder la `<ul>` toujours présente, avec l'attribut `hidden` quand elle est vide (le
  navigateur ne l'affiche pas, et les lecteurs d'écran l'ignorent), comme dans le modèle combobox du W3C.
- **Comment le penser** : un attribut `aria-*` qui désigne un autre élément par son `id` est une référence, comme un
  pointeur : elle doit toujours mener quelque part.

## web.6.3 La liste des régions

### Un bouton dans l'en-tête, une action dans la partie affichée

- **Pourquoi** : le bouton 📃 est dans l'en-tête, qui appartient à `App`, mais la liste doit proposer un nom dans la
  partie de l'onglet affiché, et montrer les régions de SON époque. Or `App` ne connaît ni la partie du jour ni
  l'époque de la partie libre : chacune garde son état.
- **Comment le faire** : comme pour 📊, `App` ne garde qu'un compteur de demandes, un par onglet
  (`{ jour: 0, libre: 0 }`), et n'augmente que celui de l'onglet affiché. Chaque partie le passe à son plateau, qui
  ouvre sa propre fenêtre quand le compteur change, et propose le nom avec la même fonction `jouer` que la saisie
  (mêmes messages, même sauvegarde). Un compteur, et non un booléen « ouvert » : deux clics de suite font deux
  demandes, même si la fenêtre a été fermée entre-temps.
- **Comment le penser** : l'état vit là où il sert. Quand un composant du haut doit déclencher une action plus bas,
  on lui envoie un signal (« une demande de plus »), sans remonter tout l'état. En Java, ce serait un évènement
  envoyé à un écouteur, plutôt que de rendre la partie publique.

### Comparer par identifiant, pas par objet

- **Pourquoi** : dans le navigateur, après une modification du code, la liste ne barrait plus la région proposée.
  Le rechargement à chaud de Vite (HMR : le code change sans recharger la page) avait recréé les objets régions,
  tandis que la partie gardait les anciens. `Set.has` compare les objets par référence, comme `==` en Java sur
  des objets : deux objets identiques en contenu, mais distincts, ne sont pas égaux.
- **Comment le faire** : un `Set` des identifiants (`essai.region.id`) au lieu des objets. Un rechargement complet de
  la page avait montré que ce n'était pas un vrai bug pour le joueur, mais la comparaison par identifiant ne dépend
  plus de cela.
- **Comment le penser** : en TypeScript comme en Java, l'égalité d'objets est une égalité de référence. Pour
  reconnaître « la même région », comparer ce qui l'identifie (l'`id`), comme on écrirait `equals` en Java.

### La place sur un écran de téléphone

- **Pourquoi** : un troisième bouton à droite de l'en-tête faisait passer le numéro du jour sous le titre, sur un
  écran de 375 pixels.
- **Comment le faire** : mesurer dans le navigateur, avec la taille d'écran d'un téléphone (la hauteur du `<h1>` :
  36 pixels pour une ligne, 72 pour deux), puis serrer les boutons sur les petits écrans seulement :
  `px-1 sm:px-2`. Avec Tailwind, `sm:` veut dire « à partir de 640 pixels de large » : on écrit d'abord pour le
  téléphone, puis on ajoute pour les écrans plus grands.
- **Comment le penser** : chaque élément ajouté à une barre prend la place d'un autre. Vérifier à la plus petite
  largeur visée, pas seulement sur l'ordinateur.

## Un test qui échoue parfois : le délai des tests

### Lire le message avant de corriger

- **Pourquoi** : environ un lancement sur cinq de toute la suite, un test d'écran échouait, puis passait à la relance.
  Un test qui échoue « parfois » a une cause précise (un délai, un ordre d'exécution, une donnée partagée) : il faut
  la trouver, sinon on corrige au hasard.
- **Comment le faire** : relancer la suite en boucle en gardant la sortie de chaque lancement
  (`npx vitest run > run1.txt`). Dix lancements calmes passaient tous ; alors on charge la machine exprès, en lançant
  deux suites en même temps : l'échec revient à coup sûr, avec le message `Error: Test timed out in 5000ms`. C'est un
  délai dépassé, pas un élément introuvable. Puis mesurer : `npx vitest run --reporter=json --outputFile=r.json`
  donne la durée de chaque test ; les plus lents montaient à 4,9 s, pour une limite de 5 s. Enfin, essayer la
  correction sans toucher au code : `npx vitest run --testTimeout=15000`, toujours sous double charge : plus aucun
  échec, 6,9 s au pire.
- **Comment le penser** : un échec intermittent devient reproductible quand on aggrave sa cause supposée (ici, la
  charge). Et un échec en cache parfois un autre : un test dont le délai expire n'est pas arrêté, il continue de
  cliquer pendant le test suivant, qui échoue à son tour sur une assertion. Corriger la première erreur, pas la
  dernière.

### Allonger le délai, ou alléger le test

- **Pourquoi** : les tests d'écran affichent tout le jeu (`<App />`) dans jsdom et tapent les noms lettre par lettre
  avec user-event : c'est du vrai travail, pas une attente. Leur durée dépend de la machine et de ce qui tourne à
  côté. Le délai par défaut de Vitest (5 s) est pensé pour des tests unitaires, bien plus courts.
- **Comment le faire** : `testTimeout: 15_000` dans la partie `test` de `vite.config.ts`, pour toute la suite. Un
  test seul peut aussi avoir son propre délai : `it('…', async () => { … }, 15_000)`. Le `_` de `15_000` sépare les
  milliers, comme en Java.
- **Comment le penser** : le délai d'un test sert à arrêter un test bloqué, pas à mesurer la vitesse. On le règle
  avec une marge nette au-dessus de la durée mesurée au pire (ici plus du double). Alléger les tests (moins de
  frappe, des composants plus petits) vaudrait mieux si la suite devenait trop longue à attendre ; ce n'est pas le
  cas (environ 23 s).

## web.7.0.1 Les réponses du Java

### Deux projets, une seule liste de décisions

- **Pourquoi** : le bonus a été fait d'abord en Java, et ses réponses ont changé une décision du web (le bonus aussi
  en partie libre). Si chaque projet garde ses décisions dans son coin, on finit par programmer ici une règle
  abandonnée là-bas, sans le savoir.
- **Comment le faire** : avant de coder, comparer les deux plans (`docs/plan.md` ici, `docs/feuille-de-route.md` du
  Java), relever chaque différence et la trancher. Puis écrire la réponse **dans les deux** : la règle commune ici, et
  l'écart voulu (la reprise du bonus) des deux côtés, avec sa raison. `git log` et `git show --stat <commit>` dans
  l'autre dépôt montrent vite ce qui a été fait.
- **Comment le penser** : un écart entre deux versions n'est pas un défaut s'il est écrit et expliqué. Ce qui coûte
  cher, c'est l'écart qu'on découvre plus tard. Ici, le web s'écarte parce qu'un navigateur se ferme plus facilement
  qu'une application de bureau : une même règle peut mal convenir à un autre support.

## web.7.1 Les données et les contours des départements

### Une seule liste pour le jeu et pour les images

- **Pourquoi** : le script Python avait son propre tableau `DEPARTEMENTS`, et le jeu allait en avoir besoin aussi.
  Deux copies de la même liste finissent toujours par se contredire (un département ajouté d'un côté, oublié de
  l'autre). Le Java avait déjà réglé la question avec `departements.json`, lu par le jeu **et** par le script.
- **Comment le faire** : copier le fichier du Java dans `src/domaine/departements.json`, l'importer dans
  `departements.ts` (`import donnees from './departements.json'` : Vite en fait un objet JavaScript au moment de
  construire le site), et le lire dans le script avec `json.load`. Le script vérifie au passage que chaque nom du
  fichier est celui des contours officiels. Les tests vérifient le reste : 101 départements, chacun dans une seule
  région par époque.
- **Comment le penser** : une donnée = un endroit. Quand deux programmes (ici, un en Python, un en TypeScript) en ont
  besoin, on choisit un format que les deux savent lire (JSON) plutôt que de la recopier dans chaque langage.

### L'ordre des clés d'un objet JavaScript

- **Pourquoi** : `Object.entries({"10": …, "01": …, "2A": …, "971": …})` ne rend **pas** l'ordre du fichier.
  JavaScript range d'abord les clés qui s'écrivent comme des entiers (« 10 », « 971 »), par ordre croissant, puis les
  autres (« 01 », « 2A »), dans l'ordre d'écriture. En Java, `LinkedHashMap` garde l'ordre ; un objet JavaScript, pas
  tout à fait.
- **Comment le faire** : trier soi-même (`rang()` dans `departements.ts` : « 2A » vaut 20,1) ; et dans les fichiers
  de contours, écrire une **liste** `[{ "code", "d" }]` plutôt qu'un objet `{ code: d }`.
- **Comment le penser** : un objet JavaScript est fait pour chercher par clé, pas pour garder un ordre. Si l'ordre
  compte, c'est une liste (ou une `Map`, qui garde l'ordre d'ajout).

### Des contours SVG cliquables, trous compris

- **Pourquoi** : pour le bonus, chaque département doit être dessiné et cliqué séparément. Le Java écrit des listes de
  points et teste lui-même « ce clic est-il dans cette forme ? » (`Shape.contains`). Dans un navigateur, un `<path>`
  SVG sait déjà le faire : il reçoit le clic s'il tombe dans sa forme.
- **Comment le faire** : le script écrit `src/images/departements/<région>.json`, un chemin SVG par département, sur
  2000 unités (le double des silhouettes, pour que Paris reste net une fois zoomé), simplifié par Douglas-Peucker,
  sans les îlots minuscules. Les trous sont gardés (l'enclave des Papes, du Vaucluse, dans la Drôme) : avec
  `fill-rule="evenodd"`, le navigateur sait qu'un point entouré deux fois est dehors. Poids : 656 Ko pour les 35
  régions, 30 Ko au plus pour une seule ; le jeu ne chargera que celle de la région trouvée.
- **Comment le penser** : avant de recoder ce que faisait le Java (le test du clic), se demander ce que la plateforme
  fait déjà. Ici, le navigateur fait le dessin, le clic, le survol et le clavier : on lui donne juste les formes.

## web.7.2 Les règles du bonus

### Reprendre un mélange au bit près

- **Pourquoi** : le bonus du jour doit poser les départements dans le même ordre que le Java, pour tout le monde. Le
  Java mélange avec `Collections.shuffle(liste, new Random(SEL + numéroDuJour))`. Comme pour la région du jour, il
  suffit de rejouer le même générateur (`HasardJava`, déjà écrit à web.1) avec la même graine, sur la même liste de
  départ (celle de `departements.json`, dans l'ordre des numéros).
- **Comment le faire** : `ordreDuJour()` dans `src/domaine/bonus.ts`, avec le sel `0x426f6e7573n` (« Bonus » en
  ASCII, un `BigInt` car il dépasse 32 bits). Pour le vérifier, on a étendu `outils/ReferenceJava.java` : il écrit
  maintenant l'ordre du bonus de chacun des 1501 jours de `reference-java.json`, et un test les compare tous. Depuis la
  phase 9, le Java lit un fichier JSON avec Jackson : il faut ajouter ses bibliothèques au classpath
  (`mvnw dependency:build-classpath`, mode d'emploi dans l'en-tête du fichier).
- **Comment le penser** : un sel différent pour chaque usage du hasard (« Francle » pour la région, « Angle », «
  Bonus ») évite que deux tirages du même jour soient liés. Et pour garantir que deux programmes donnent le même
  résultat, on ne relit pas le code en se disant « ça a l'air pareil » : on compare des centaines de valeurs.

### Régénérer une référence, et regarder ce qui change

- **Pourquoi** : en régénérant `reference-java.json`, les suggestions avaient changé : le Java cherche maintenant
  aussi les noms anglais (sa phase 8 a repris la règle du web). Le test du web cherchait exprès les seuls noms
  français pour imiter l'ancien Java ; il compare maintenant la vraie règle, et le paramètre `nomsCherches`, qui ne
  servait qu'à ce test, a disparu.
- **Comment le faire** : après avoir régénéré un fichier de référence, lire `git diff` **avant** de lancer les
  tests : chaque ligne changée doit avoir une raison connue.
- **Comment le penser** : une référence qui change n'est pas forcément une erreur ; c'est une question à poser. Ici,
  la réponse a permis de supprimer du code fait seulement pour les tests.

## web.7.3 Le bonus jouable

### Un <path> SVG comme bouton, sans donner la réponse

- **Pourquoi** : en mode A, on clique sur un département de la carte. Il doit aussi se jouer au clavier, et un lecteur
  d'écran doit pouvoir l'annoncer, mais pas par son nom (« Finistère » serait la réponse).
- **Comment le faire** : chaque `<path>` reçoit `role="button"`, `tabIndex={0}` (atteignable par Tab), un
  `onKeyDown` pour Entrée et Espace, et `aria-label="Zone 3 sur 4"`. Les zones sont numérotées du haut vers le bas de
  la carte (`centre()` dans `contours.ts`), pas dans l'ordre des numéros, qui serait un indice. Une fois le bonus
  fini, le rôle devient `img` et l'étiquette dit le nom et le résultat ; le nom s'affiche aussi sous la carte au
  survol, au clavier, et au doigt sur téléphone (toucher un élément atteignable lui donne le focus). axe vérifie les
  deux états (`Accessibilite.test.tsx`).
- **Comment le penser** : l'accessibilité n'est pas « tout dire » : c'est donner au lecteur d'écran la même chose
  qu'aux yeux. Pendant le bonus, les yeux voient des formes sans nom ; le lecteur d'écran entend des zones sans nom.

### Une fonction en paramètre pour réutiliser un composant

- **Pourquoi** : le mode B a besoin du même champ que la partie (suggestions, flèches, Entrée), mais pour des
  départements. Copier `Saisie` aurait fait deux composants à corriger à chaque fois.
- **Comment le faire** : `Saisie` ne connaît plus les régions : elle reçoit `suggerer(texte)`, qui renvoie des
  `{ cle, nom }`. Le plateau lui passe les régions, le bonus les départements. Et la règle d'Entrée de web.6.2 (un
  début de nom qui n'évoque qu'une réponse la joue) vaut aussi pour les départements : le test l'a montré.
- **Comment le penser** : c'est l'injection d'une stratégie, comme une interface Java passée au constructeur. Avant de
  dupliquer un composant, se demander ce qui change vraiment entre les deux usages, et en faire un paramètre.

### Charger un fichier à la demande : use() ou useEffect ?

- **Pourquoi** : les contours (656 Ko) ne sont téléchargés qu'au début du bonus (`import.meta.glob` sans `eager` :
  un fichier par région, à part du site). Le premier essai, avec `use(promesse)` et `<Suspense>` (React 19), marchait
  dans le navigateur mais pas dans un test : React a prévenu « A component suspended inside an act scope » et n'a
  jamais réaffiché la carte.
- **Comment le faire** : un petit hook, `useContours()` : `useEffect` lance le téléchargement après l'affichage, et
  `setState` fait réafficher le composant à l'arrivée ; un indicateur `actif` ignore une réponse arrivée trop tard.
  Les contours déjà arrivés sont gardés dans une `Map`, et s'affichent ensuite tout de suite.
- **Comment le penser** : lire les avertissements de la console des tests, ils disent souvent la cause. Et préférer
  l'outil le plus simple qui suffit : `use()` est fait pour des données gérées par un cadre (un routeur, un cache) ;
  pour un fichier chargé une fois, `useEffect` est plus simple à suivre et à tester.

### Sauver le bonus sans casser les anciennes sauvegardes

- **Pourquoi** : le bonus du jour doit survivre à la fermeture de la page. Changer de clé (`v2`) obligerait à
  convertir les anciennes parties.
- **Comment le faire** : un champ **facultatif** `bonus?: { reponses, etat }` dans chaque partie sauvée ; une
  ancienne sauvegarde ne l'a pas, et reste valable. Comme pour la partie, on garde les réponses et on les rejoue
  (`rejouer()`), sans garder le score. `enregistrer()` reprend ce qui était déjà sauvé de ce jour
  (`...parties.get(numero)`) pour ne pas effacer le bonus.
- **Comment le penser** : faire évoluer un format, c'est d'abord se demander comment se lisent les données d'hier.
  Un champ facultatif, et un test qui relit une sauvegarde d'avant (`sauvegarde.test.ts`), y suffisent souvent.

## web.7.4 Les finitions du bonus

### Une fonction n'est finie que quand on peut la découvrir

- **Pourquoi** : un bonus qui arrive sans prévenir après une victoire surprend ; un joueur qui lit « Comment jouer »
  doit le connaître, et le README doit le citer. Les crédits aussi changent : les contours des départements viennent
  de la même source que ceux des régions.
- **Comment le faire** : un paragraphe dans « Comment jouer » (`aide.bonus` dans `textes.ts`, en français et en
  anglais), les crédits et le README mis à jour, un test qui joue le bonus en anglais (`Anglais.test.tsx`), et
  `npm run build` pour vérifier que chaque région a bien son petit fichier de contours à part (17 à 30 Ko, 5 à 9 Ko
  compressés), chargé seulement au début du bonus.
- **Comment le penser** : avant de dire « c'est fait », relire la liste de ce qui touche le joueur : l'aide, les
  textes dans chaque langue, le téléphone, le thème sombre, les crédits. Et vérifier dans un vrai navigateur ce que
  jsdom ne sait pas montrer : la mise en page, les couleurs, le survol.

## web.7.5.0 Le bonus revu : partir des retours des joueurs

### Avant de coder, chercher ce qui change et ce qui tient

- **Pourquoi** : deux retours de joueurs (« le bonus juste après la victoire », « cliquer puis écrire ») semblaient
  demander de tout refaire. En lisant le code, la plus grande partie tient : la `Tentative` (`demande`, `donne`)
  convient telle quelle au mode C, donc le score, les statistiques et le partage ne bougent pas. Ce qui change vraiment
  se limite à trois endroits : le moment où s'ouvre la fenêtre des résultats, ce qu'un clic veut dire sur la carte, et
  le format de la sauvegarde (des paires, puisque l'ordre n'est plus connu d'avance).
- **Comment le faire** : pour chaque retour, suivre le chemin dans le code (ici `changer()` puis `fermerFenetre()`
  dans `PartieDuJour.tsx`, et `repondre()` dans `bonus.ts`), noter ce qui suppose l'ancien fonctionnement (l'ordre
  imposé, `bonusAVenir`), et poser une question pour chaque cas que le retour ne tranche pas (passer avant toute
  réponse, retour sur la page, suggestions de la région ou de toute la France).
- **Comment le penser** : une demande d'utilisateur décrit ce qu'il voit, pas ce qu'il faut changer. La question
  utile : « quelle idée du code cette demande contredit-elle ? » (ici : « l'ordre des questions est fixé d'avance »).
  Ce qui ne la contredit pas peut rester tel quel. Et une donnée déjà sauvegardée chez les joueurs est toujours ce
  qui coûte le plus à changer : il faut y penser en premier.

## web.7.5 Le bonus juste après la victoire

### Décider au moment de l'évènement, plutôt que garder un état « en attente »

- **Pourquoi** : avant, une victoire mettait `bonusAVenir` à vrai, et la fermeture de la fenêtre lançait le bonus.
  Deux états à garder d'accord (la fenêtre, le drapeau), et un oubli possible à chaque nouveau chemin (changer
  d'époque, minuit). Le bonus devant commencer tout de suite, le drapeau n'a plus de raison d'être.
- **Comment le faire** : tout se décide dans les deux fonctions qui changent l'état : `changer()` (une victoire lance
  le bonus, une défaite ouvre la fenêtre) et `changerBonus()` (fini : la fenêtre après une pause ; passé : tout de
  suite). L'état de départ, au retour sur la page, se déduit de ce qui est sauvé : fenêtre ouverte si la partie est
  finie, sauf si un bonus est en cours.
- **Comment le penser** : un drapeau qui dit « il faudra faire X plus tard » est un signal. Se demander si l'on peut
  faire X au moment où l'on sait qu'il faut le faire. C'est comme en Java : mieux vaut agir dans le
  `actionPerformed` que poser un booléen lu par un autre écouteur.

### Une minuterie dans React : un état et un effet

- **Pourquoi** : la fenêtre doit s'ouvrir 1,5 s après la dernière réponse. Un `setTimeout` lancé dans le clic
  continuerait de tourner si le composant disparaît (minuit, nouvelle partie) et ouvrirait la fenêtre d'une partie
  qui n'existe plus.
- **Comment le faire** : `usePause` (`src/pause.ts`) garde un état « en attente » ; un `useEffect` lance la
  minuterie quand il passe à vrai, et rend une fonction qui l'arrête (`clearTimeout`). React appelle cette fonction
  si l'état change (`annuler()`, appelé par « Nouvelle partie ») ou si le composant disparaît. Testé seul avec de
  fausses minuteries (`vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })` et
  `vi.advanceTimersByTime`), et une fois pour de vrai dans `Bonus.test.tsx`.
- **Comment le penser** : tout ce qui continue après le clic (minuterie, téléchargement, écouteur) doit savoir
  s'arrêter. La question à se poser : « que se passe-t-il si le composant disparaît pendant ce temps ? ». En
  Swing, c'est le `javax.swing.Timer` qu'on oublie d'arrêter en fermant une fenêtre.

### Rendre le focus quand ce qu'on utilisait disparaît

- **Pourquoi** : le joueur tape la région, appuie sur Entrée, et la saisie disparaît (la partie est finie). Le focus
  du clavier retombe alors sur la page : un joueur au clavier ou avec un lecteur d'écran ne sait plus où il est.
- **Comment le faire** : le titre du bonus reçoit le focus à son apparition (`ref`, `tabIndex={-1}` pour qu'il
  puisse le recevoir sans devenir une étape de Tab, et `focus()` dans un `useEffect`). Seulement quand le joueur
  vient de lancer le bonus, pas quand il le retrouve en revenant sur la page. Le test vérifie
  `document.activeElement`.
- **Comment le penser** : à chaque élément qui disparaît après une action, se demander où va le focus. La fenêtre
  `<dialog>` le gère toute seule ; le reste de la page, non.

## web.7.6 Les règles du mode C

### Garder ce qui décrit le jeu, changer ce qui le contraint

- **Pourquoi** : le mode C laisse le joueur choisir l'ordre. Une `Tentative` (`demande`, `donne`) le décrit déjà ;
  ce qui supposait un ordre imposé, c'est `demande(bonus)` (« la question en cours ») et `repondre()`, qui s'en
  servait. Récrire tout le bonus aurait cassé le mode A, ses tests et la comparaison avec le Java.
- **Comment le faire** : une fonction interne `ajouter(bonus, demande, donne)` fait le travail commun ; `repondre()`
  (modes A et B) lui passe la question en cours, `repondreChoix()` (mode C) le département choisi. `demande()` refuse
  le mode C par une erreur : l'appeler serait une erreur de programmation, pas une action du joueur. Le refus d'un
  département déjà trouvé est une valeur rendue (`'deja-trouve'`), puisque le joueur peut le provoquer.
- **Comment le penser** : distinguer l'erreur du joueur (une valeur, à afficher) de l'erreur du programmeur (une
  exception, qui doit faire échouer un test). C'est la différence, en Java, entre une valeur de retour comme
  `Optional` ou un `sealed interface` de résultats, et une `IllegalStateException`.

### Un format de sauvegarde de plus, sans perdre l'ancien

- **Pourquoi** : en mode C, l'ordre des réponses ne dit plus quel département était demandé. Les numéros donnés ne
  suffisent plus : il faut des paires (demandé, donné). Mais des joueurs ont déjà des bonus sauvés au format de web.7.
- **Comment le faire** : deux champs facultatifs, `reponses` (web.7) et `paires` (web.7.6). On n'écrit plus que
  `paires` ; à la lecture, `paires` sinon `reponses`, rejouées avec l'ordre du jour comme avant. La vérification
  (`estBonusSauve`) accepte l'un ou l'autre. Un test relit une sauvegarde de web.7 écrite à la main, un autre une
  paire abîmée.
- **Comment le penser** : une sauvegarde est une promesse faite aux données d'hier. Avant de changer un format, écrire
  le test qui relit l'ancien ; et nommer chaque format dans un commentaire, avec la version qui l'a introduit.

## web.7.7 Le mode C jouable

### Un état d'affichage n'appartient pas aux règles

- **Pourquoi** : en mode C, le joueur clique un département avant de le nommer. Ce choix ne compte pour rien tant
  qu'il n'a pas répondu, et il peut changer d'avis. Le mettre dans le `Bonus` l'aurait fait sauvegarder et comparer
  dans les tests des règles, pour une information qui ne vit que le temps d'un clic.
- **Comment le faire** : un `useState` dans `JeuBonus` (`choix`) ; la carte le reçoit (`choisi`) et prévient d'un clic
  (`onChoisir`). Le département choisi n'est utilisé que s'il attend encore sa réponse
  (`restants(bonus).includes(choix)`) : un autre onglet a pu y répondre entre-temps. On le déduit à chaque affichage,
  plutôt que de le corriger dans un effet.
- **Comment le penser** : se demander « si je ferme la page maintenant, est-ce que je veux retrouver cette
  information ? ». Si oui, c'est une donnée du jeu (le domaine, la sauvegarde) ; sinon, c'est un état de l'écran,
  gardé par le composant qui l'affiche. En Swing, la même différence sépare le modèle de la sélection d'une `JList`.

### Donner le focus à un champ qui vient de cesser d'être grisé

- **Pourquoi** : un clic sur un département doit donner le focus à la saisie, pour taper le nom tout de suite. Mais
  au moment du clic, la saisie est encore grisée (`disabled`), et un champ grisé refuse le focus.
- **Comment le faire** : le parent incrémente un compteur (`demandeFocus`), et la saisie appelle `focus()` dans un
  `useEffect` qui dépend de ce compteur : l'effet passe après l'affichage, quand le champ n'est plus grisé. Un
  compteur plutôt qu'un booléen : deux clics de suite font deux demandes, même si la valeur « vrai » ne change pas.
  C'est la même façon de faire que pour les boutons de l'en-tête (`demandeStats`, `demandeListe`).
- **Comment le penser** : ce qui touche à l'élément lui-même (focus, mesure, défilement) se fait après l'affichage,
  donc dans un effet. La question : « l'élément est-il déjà dans l'état où je le veux, au moment où j'agis ? ».

### Un test qui dépend des données du jour

- **Pourquoi** : un test supposait au moins trois départements dans la région du jour des tests ; c'est la Corse,
  qui n'en a que deux (et le bonus était fini après la deuxième réponse). Un autre truquait `Math.random` après
  l'ouverture du jeu, alors que la première partie libre est tirée à l'ouverture.
- **Comment le faire** : lire le message d'erreur (« reading 'nom' » d'un `undefined`, « Unable to find » la carte),
  vérifier la donnée en cause, puis écrire le test pour qu'il tienne quelle que soit la région (une réponse fausse
  prise hors de la région, « Gironde ») et truquer le hasard avant `render`.
- **Comment le penser** : un test ne doit supposer des données que ce qu'il vérifie lui-même. Quand il en suppose
  plus, le dire dans un commentaire, ou mieux, choisir des données qui ne peuvent pas manquer.

## web.7.8 Les bugs relevés en jouant

### Un refus n'est pas une fin : garder ce qui aide à corriger

- **Pourquoi** : après « nor » puis Entrée, le jeu répondait « Plusieurs régions possibles… choisis dans la liste »,
  mais la saisie fermait la liste quoi qu'il arrive (`setOuverte(false)` après chaque envoi). Le message renvoyait à
  quelque chose qu'on venait de cacher.
- **Comment le faire** : `onProposer` dit déjà si la saisie est acceptée (il renvoie un booléen). La liste se ferme
  seulement dans ce cas : `setOuverte(!acceptee)`. Rien n'y est surligné (`setChoisie(-1)`), pour qu'une seconde
  Entrée renvoie le texte tapé au lieu de jouer une région au hasard. La saisie vide s'arrête plus tôt encore
  (`saisie.trim() === ''`), dans la saisie elle-même : la partie et le bonus en profitent tous les deux.
- **Comment le penser** : relire chaque message d'erreur en se demandant « ce qu'il conseille de faire, l'écran le
  permet-il encore ? ». Et placer une règle au plus près de ce qu'elle concerne : « une saisie vide ne veut rien
  dire » ne dépend ni des régions ni des départements, donc elle va dans le champ, pas dans ceux qui l'utilisent.

### Une seule fonction pour un format

- **Pourquoi** : les statistiques écrivaient « 100 % » à la main, avec une espace ordinaire : le signe passait à la
  ligne sur téléphone, et l'anglais gardait l'espace (« 100 % » au lieu de « 100% »). La bonne fonction,
  `textes.stats.pourcentage()`, existait déjà, deux lignes plus bas.
- **Comment le faire** : chercher tous les endroits qui fabriquent le même format (`grep -n "%" src/**/*.tsx`), et
  les faire passer par la fonction des textes.
- **Comment le penser** : un format (pourcentage, date, nombre) est une règle de langue, comme un mot ; il se range
  avec les textes. En Java, ce serait un `NumberFormat` partagé plutôt qu'une concaténation dans chaque écran.

### Le nom d'un fichier se voit

- **Pourquoi** : Vite range chaque image dans le site sous son nom d'origine, plus une empreinte :
  `corse-C5fvIIqz.svg`. Un appui long sur la silhouette, « Ouvrir l'image », et la réponse s'affiche dans l'adresse.
- **Comment le faire** : `npm run build`, puis `ls dist/assets` montre les noms publiés. L'option
  `build.rolldownOptions.output.assetFileNames` de Vite (Vite 8 s'appuie sur Rolldown ; `rollupOptions` est
  l'ancien nom) peut être une fonction : elle reçoit le chemin d'origine du fichier (`originalFileNames`) et renvoie
  le modèle du nom. Pour les silhouettes, `assets/[hash][extname]` ; pour le reste, le modèle par défaut.
- **Comment le penser** : tout ce que le navigateur reçoit, le joueur peut le lire (nom de fichier, code, réseau).
  On ne cache pas une réponse, on la rend seulement moins facile à trouver par accident. Ici, l'appui long est
  fermé ; les outils du navigateur restent ouverts, et c'est accepté (les contours des départements, chargés au
  bonus, gardent d'ailleurs leur nom : ils n'arrivent qu'après la victoire).

## web.7.9 La saisie et la fin de partie

### Déduire une relation au lieu de l'écrire

- **Pourquoi** : pour dire « Alsace : une ancienne région, aujourd'hui dans la région Grand Est », il faut savoir
  quelle ancienne région va dans quelle nouvelle. On aurait pu ajouter ce lien à chaque région de `regions.ts` ; mais
  `departements.json` le contient déjà : la réforme de 2016 a regroupé les régions sans toucher aux départements.
- **Comment le faire** : `nouvelleRegionDe(ancienne)` cherche la nouvelle région qui contient le premier département
  de l'ancienne ; `anciennesRegionsDe(nouvelle)` garde les anciennes régions dont tous les départements sont dans la
  nouvelle. Deux tests vérifient la relation sur toutes les régions (chaque ancienne est regroupée par sa nouvelle,
  et les anciennes couvrent exactement les départements de la nouvelle), plutôt que trois exemples seulement.
- **Comment le penser** : avant d'ajouter une donnée, se demander « puis-je la calculer à partir de ce que j'ai
  déjà ? ». Une donnée de plus peut contredire les autres ; une donnée calculée, jamais. C'est la même idée qu'une
  méthode `getAge()` calculée à partir de la date de naissance plutôt qu'un champ `age` en Java.

### Laisser les règles tranquilles, changer ce qu'on montre

- **Pourquoi** : à la fin d'une partie, on veut voir tous les indices. Changer `indicesReveles()` aurait été plus
  court, mais cette fonction est la règle du jeu, la même que le Java (et vérifiée par ses tests de référence).
- **Comment le faire** : une deuxième fonction, `indicesAffiches(partie)`, qui renvoie les indices révélés pendant
  la partie et tous une fois la partie finie. Le plateau l'appelle ; les règles ne bougent pas.
- **Comment le penser** : distinguer « ce que le jeu décide » (une règle) de « ce que l'écran choisit de montrer »
  (un affichage). Les deux changent pour des raisons différentes ; les séparer évite qu'une envie d'affichage casse
  une règle partagée.

### Une fonction de plus dans un fichier de composants

- **Pourquoi** : la phrase de fin du bonus sert maintenant à deux endroits (sous la carte, et dans la fenêtre des
  résultats). La mettre dans `JeuBonus.tsx` et l'exporter faisait râler le lint : `only-export-components`. Le
  rechargement à chaud de Vite (le « fast refresh », qui remplace un composant modifié sans recharger la page) ne
  marche que si un fichier `.tsx` n'exporte que des composants.
- **Comment le faire** : la fonction va dans `textes.ts`, à côté des phrases qu'elle choisit (`finDuBonus`).
- **Comment le penser** : un fichier de composant exporte des composants ; ce qui se partage entre plusieurs
  composants va dans un module ordinaire. Quand le lint signale quelque chose qu'on ne comprend pas, lire le nom de
  la règle : il dit presque toujours pourquoi elle existe.

### Les tests voient aussi ce qui est caché

- **Pourquoi** : une fois la phrase de fin du bonus ajoutée aux résultats, `getByText` en trouvait deux : celle du
  bonus, et celle de la fenêtre, pourtant fermée. Un `<dialog>` fermé reste dans la page, et `getByText` ne regarde
  pas si un élément est visible (`getByRole`, lui, ignore les éléments cachés).
- **Comment le faire** : chercher dans une zone précise : `within(zoneBonus())`, la section du bonus trouvée par son
  rôle (`region`, celui d'une `<section>` qui a un titre).
- **Comment le penser** : quand un test trouve « plusieurs éléments », ne pas prendre le premier au hasard ; se
  demander lequel le joueur regarde, et le désigner comme lui le trouverait.

## web.7.10 Le bonus

### Séparer ce qu'on montre de ce qu'on envoie

- **Pourquoi** : on voulait « Finistère (29) » dans les suggestions du bonus, pour apprendre les numéros en passant.
  Mais la saisie proposait le texte affiché : « Finistère (29) » serait devenu la réponse, et la recherche des
  départements ne l'aurait pas reconnu (elle attend un nom ou un numéro).
- **Comment le faire** : une suggestion a maintenant un `libelle` facultatif, affiché dans la liste, à côté du `nom`,
  qui reste ce qui est proposé. Sans `libelle`, rien ne change pour les régions.
- **Comment le penser** : dès qu'un texte sert à deux choses (être lu, et être traité), se demander s'il doit
  vraiment être le même. En Swing, c'est la différence entre l'objet d'un `JComboBox` et le texte qu'en fait son
  `ListCellRenderer`.

### Un comportement réservé aux écrans tactiles

- **Pourquoi** : sur téléphone, toucher un département donne le focus à la saisie, et le clavier qui s'ouvre cache le
  bas de la carte. On fait d'abord défiler la page pour mettre le haut du bonus en haut de l'écran. À la souris, ce
  défilement ne servirait à rien et ferait sauter la page à chaque clic.
- **Comment le faire** : `window.matchMedia('(pointer: coarse)')` dit si le pointeur principal est « grossier » (un
  doigt) ; c'est la même requête que celles du CSS (`@media (pointer: coarse)`), mais lue en JavaScript. Puis
  `element.scrollIntoView({ block: 'start' })`. Le faux navigateur des tests n'a ni l'un ni l'autre : `?.` évite
  l'erreur, et le test qui le vérifie les fournit le temps d'un test (`vi.stubGlobal`).
- **Comment le penser** : se demander « sur quel appareil ce problème existe-t-il ? », et tester la capacité (un
  doigt, un clavier virtuel) plutôt que la taille de l'écran : une tablette est large, mais tactile.

### Un clic, pas seulement un survol

- **Pourquoi** : à la fin du bonus, le nom d'un département s'affichait au survol de la souris ou au clavier. Un doigt
  ne survole pas ; Android imite la souris au toucher, mais Safari sur iPhone ne le fait que sur ce qui lui semble
  cliquable (un `onClick`, ou `cursor: pointer`).
- **Comment le faire** : les départements gardent un `onClick` une fois le bonus fini (il affiche le nom), et la
  classe `cursor-pointer`. Dans le test, `fireEvent.click` n'envoie que le clic, alors que `user-event` passerait
  d'abord la souris dessus, et le test aurait réussi même sans le clic.
- **Comment le penser** : tout ce qui se fait au survol doit pouvoir se faire autrement (clic, clavier). Et un test
  doit pouvoir échouer : si l'outil de test fait déjà ce qu'on veut vérifier, il faut un outil plus bas niveau.

## web.7.11 L'outillage des tests

### Mesurer avant de choisir

- **Pourquoi** : la suite de tests prenait 40 à 50 secondes, et Vitest affichait lui-même une piste (« jsdom was
  created 24 times… use pool: 'vmThreads' »). Une piste n'est pas une preuve : il fallait voir ce qu'elle rapporte,
  et si elle ne casse rien.
- **Comment le faire** : lancer deux fois la suite telle quelle (40,5 s et 39,1 s), puis deux fois avec l'option en
  ligne de commande, sans rien modifier (`npx vitest run --pool=vmThreads` : 26,9 s et 25,7 s), et vérifier que les
  287 tests passent toujours. Seulement ensuite, l'écrire dans `vite.config.ts`, avec la mesure en commentaire.
- **Comment le penser** : une option qui promet d'aller plus vite se juge sur trois questions : combien, sur ma
  machine, mesuré plusieurs fois ? Qu'est-ce que je perds (ici, rien de visible : chaque fichier reste isolé) ?
  Puis-je revenir en arrière en une ligne ? Les options en ligne de commande permettent d'essayer sans rien toucher.

### Trouver d'où vient un message avant de le faire taire

- **Pourquoi** : « Not implemented: HTMLCanvasElement's getContext() » s'affichait 10 fois. Le faire taire sans savoir
  qui appelait `getContext` aurait pu cacher un vrai problème du jeu.
- **Comment le faire** : remplacer un moment `getContext` par une fonction qui écrit sa pile d'appels dans un
  fichier (`new Error().stack`) ; un `console.log` ne suffisait pas, il n'apparaissait pas dans la sortie. La pile
  montre `_isIconLigature` d'axe-core : l'outil des tests d'accessibilité, pas le jeu. On renvoie alors le même `null`
  que jsdom, sans le message, dans `preparationTests.ts`.
- **Comment le penser** : un avertissement est une question ; on ne le supprime qu'une fois qu'on a la réponse. La pile
  d'appels (comme `printStackTrace()` en Java) est le moyen le plus direct de savoir « qui m'appelle ? ».

## web.7.12 La liste des départements

### Ouvrir la fenêtre là où se trouve l'information

- **Pourquoi** : un clic dans la liste des départements doit répondre pour le département choisi sur la carte. Ce
  choix est un état de `JeuBonus` (`choix`), pas du plateau ni de l'en-tête. Ouvrir la liste dans `Plateau`, comme
  celle des régions, aurait obligé à faire remonter ce choix d'un étage, rien que pour la liste.
- **Comment le faire** : `JeuBonus` reçoit le compteur `demandeListe` et garde lui-même sa `Fenetre` et sa
  `ListeDepartements` ; la réponse passe par la même fonction que la saisie (`repondreAvec`, sortie de
  `repondreChoixTexte`), donc mêmes messages et même refus. `ListeDepartements` ne sait rien du jeu : elle reçoit le
  bonus et le département choisi, et appelle `onRepondre`.
- **Comment le penser** : avant de placer un morceau d'interface, se demander « qui possède ce dont il a besoin ? » et
  le mettre au plus près. Faire descendre une demande (un compteur) coûte moins que faire remonter un état.

### Un compteur partagé : tout le monde le note, un seul agit

- **Pourquoi** : le bouton 📃 augmente un compteur, et le composant qui voit le compteur changer ouvre sa liste. Avec
  deux destinataires (le plateau pour les régions, le bonus pour les départements), un piège : un clic pendant le
  bonus n'est vu que par le bonus si le plateau l'ignore complètement. À la fin du bonus, le plateau compare alors le
  compteur à une ancienne valeur, croit à une nouvelle demande, et la liste des régions s'ouvre toute seule.
- **Comment le faire** : les deux composants notent **toujours** la valeur vue (`setDemandeVue`), mais seul celui qui
  est concerné ouvre sa fenêtre (`if (!listeAuBonus)` dans `Plateau`, `if (avecListe(bonus))` dans `JeuBonus`). La
  règle « qui est concerné » est une seule fonction du domaine (`avecListe` dans `bonus.ts`), pour que les deux ne
  puissent pas se contredire. Un test refait le scénario exact : 📃 pendant le bonus, « Passer », puis aucune fenêtre.
- **Comment le penser** : un signal de type « compteur » (comme un numéro de version) n'a de sens que si chaque
  lecteur garde à jour ce qu'il a déjà vu, même quand il n'en fait rien. Écrire le test du cas « signal reçu puis
  ignoré » avant de se croire tranquille.

### Remonter une information vers le parent

- **Pourquoi** : le nom du bouton 📃 (« Voir la liste des départements ») dépend du bonus, que seules les parties
  connaissent ; le bouton, lui, appartient à `App`.
- **Comment le faire** : chaque partie appelle `onListe('regions' | 'departements')` à l'affichage et à chaque
  changement, par un petit hook (`useSignalerListe`, dans `src/liste.ts`) : un `useEffect` qui ne dépend que du
  booléen, et `useEffectEvent` pour appeler la dernière fonction reçue sans relancer l'effet à chaque affichage. `App`
  garde la réponse par onglet, comme `demandeListe`.
- **Comment le penser** : c'est un écouteur, comme en Swing (`addPropertyChangeListener`) : l'enfant signale, le
  parent décide. Quand un parent a besoin d'une information d'un enfant, on passe une fonction vers le bas, et c'est
  l'enfant qui l'appelle.

### Ce que les tests ne voient pas

- **Pourquoi** : la décision « après un clic sur un nom, le focus revient sur 📃 » repose sur le navigateur (la
  balise `<dialog>` rend le focus à ce qui l'avait avant). Le faux navigateur des tests imite `showModal()` sans cela.
- **Comment le faire** : vérifier dans un vrai navigateur, ici Chromium piloté par Playwright à 375 × 812 pixels, en
  clair et en sombre : lire `document.activeElement` après le clic, et prendre des captures. Penser à la langue du
  navigateur (`locale: 'fr-FR'`) : sans elle, le jeu démarre en anglais et les boutons ne s'appellent plus pareil.
- **Comment le penser** : savoir ce que l'outil de test imite et ce qu'il n'imite pas ; ce qui dépend du vrai
  navigateur se vérifie dans un vrai navigateur, et se dit dans la PR.

## web.7.12.3 Le retour sur le PC

### Vérifier avant de poser une étiquette ou de supprimer une branche

- **Pourquoi** : une étiquette posée sur le mauvais commit, ou une branche supprimée qui contenait encore du travail,
  ne se voient pas tout de suite et se rattrapent mal (une étiquette envoyée a pu être récupérée par d'autres).
- **Comment le faire** : `git fetch --prune` d'abord, pour voir l'état réel de GitHub. Puis, pour chaque commit visé,
  `git merge-base --is-ancestor <commit> origin/main` (aucune sortie, code 0 : le commit est bien dans `main`) ; et
  pour la branche à supprimer, `git diff --stat origin/main origin/<branche>` : une sortie vide veut dire même
  contenu, donc rien à perdre. Ensuite seulement, `git tag -a`, `git push origin <étiquette>`,
  `git push origin --delete <branche>`.
- **Comment le penser** : avant une action difficile à défaire, se demander « qu'est-ce que je perdrais si je me
  trompe ? », et le vérifier par une commande qui ne modifie rien. C'est la même idée que de lancer les tests avant
  un `push`.

### Ce qui a changé entre-temps

- **Pourquoi** : la branche du cloud existait au début de la conversation, mais plus au moment de la supprimer
  (« remote ref does not exist ») : une autre session Claude, ouverte sur le Java, travaillait en même temps.
- **Comment le faire** : interroger le serveur lui-même plutôt que sa copie locale : `git ls-remote --heads origin`
  liste les branches de GitHub à l'instant présent, alors que `git branch -a` montre ce qu'on a vu au dernier `fetch`.
  Puis `git fetch --prune` pour remettre la copie locale d'accord.
- **Comment le penser** : `origin/main` est une photo, pas une fenêtre ouverte sur GitHub. Quand plusieurs personnes
  (ou sessions) travaillent sur le même dépôt, une erreur de type « n'existe pas » est souvent bonne nouvelle : le
  travail a déjà été fait. On le vérifie, on le note, et on continue.

### Un test rouge au premier passage n'est pas forcément un bug

- **Pourquoi** : juste après `npm ci`, la suite a pris 116 s au lieu de 36, avec 3 échecs ; les deux passages
  suivants étaient entièrement verts.
- **Comment le faire** : comparer la durée à l'habitude (notée dans ce fichier, web.7.11), puis relancer. Si c'est
  vert et rapide, deux fois de suite, c'était la machine (fichiers froids, antivirus), pas le code ; si un test échoue
  toujours au même endroit, c'est un vrai problème. Garder la sortie dans un fichier
  (`npx vitest run > sortie.txt 2>&1`) pour pouvoir la relire.
- **Comment le penser** : un échec qui disparaît se note quand même, avec sa cause probable. S'il revient souvent,
  c'est un test fragile (un délai trop court) à corriger.

### Le Maven Wrapper

- **Pourquoi** : `mvn test` répondait « command not found » : Maven n'est pas installé sur le PC.
- **Comment le faire** : le projet Java contient `mvnw` et `mvnw.cmd`, le **Maven Wrapper** : un petit script qui
  télécharge la bonne version de Maven (une fois, dans `~/.m2/wrapper`) et la lance. `./mvnw test` dans le Bash,
  `.\mvnw.cmd test` dans PowerShell.
- **Comment le penser** : c'est l'équivalent de `npx` ou d'un `package.json` pour Node : la version de l'outil est
  écrite dans le dépôt, et n'importe quel poste peut construire le projet sans rien installer. Avant de conclure
  « l'outil manque », regarder si le projet n'apporte pas le sien.

## web.7.13 La séparation d'avec le Java

### Couper un lien, pas l'histoire

- **Pourquoi** : le Java apparaissait dans 32 fichiers, mais pas toujours de la même façon. Certaines mentions
  obligeaient les deux projets à avancer ensemble : des tâches « à reporter dans le Java », des PR jumelles, un test
  qui exigeait la même région du jour « au bit près », un outil (`ReferenceJava.java`) qui lisait l'autre dépôt.
  D'autres disaient seulement d'où venait une idée, ou expliquaient une notion web par une notion Java. Tout effacer
  aurait fait perdre l'histoire et la pédagogie ; ne rien toucher aurait gardé le lien.
- **Comment le faire** : lister d'abord (`git grep -n -i java`), puis trier en quatre sortes : les **liens actifs**
  (une obligation, une tâche, un outil qui dépend de l'autre dépôt), les **comparaisons** (« repris de
  `Bonus.java` »), les **analogies** (« comme une HashMap »), l'**historique** (les leçons passées). Ne couper que la
  première sorte. Pour le plan, un script Python qui vérifie que chaque texte à remplacer apparaît exactement une fois
  (`assert s.count(a) == 1`) : une faute de frappe arrête tout au lieu de rater un passage en silence.
- **Comment le penser** : séparer deux projets, c'est retirer les **dépendances**, pas les **souvenirs**. La question
  à se poser devant chaque mention : « si l'autre projet changeait demain, est-ce que ceci deviendrait faux ou
  m'obligerait à faire quelque chose ? » Si oui, c'est un lien à couper.

### Des valeurs de référence figées

- **Pourquoi** : `reference-java.json` servait à prouver que le site calculait comme le Java. Une fois les projets
  séparés, cette preuve n'a plus de sens, mais les valeurs restent précieuses : la région et l'angle du jour ne
  doivent jamais changer pour les joueurs (sinon leurs parties sauvegardées ne correspondraient plus au bon jour).
- **Comment le faire** : garder le fichier et le test, en les renommant (`reference.json`, `reference.test.ts`) ;
  supprimer l'outil qui le produisait à partir du Java ; écrire dans l'en-tête du test ce que veut dire un écart (voulu :
  on corrige le fichier et on le dit dans la PR ; pas voulu : c'est un bug). `git mv` garde l'historique du fichier
  (`git log --follow src/domaine/reference.json`).
- **Comment le penser** : c'est un test de non-régression par « valeurs dorées » (*golden values*, ou *snapshot*) :
  on fige une fois le résultat jugé bon, et le test signale tout changement. Il ne dit pas si le résultat est juste,
  seulement s'il a changé : c'est exactement ce qu'on veut pour une donnée qui ne doit pas bouger.

### Écrire la règle là où elle sera lue

- **Pourquoi** : une décision qui doit tenir dans toutes les conversations à venir (« ne plus toucher au Java ») ne
  sert à rien si elle n'est écrite que dans l'historique d'une conversation.
- **Comment le faire** : la noter dans `CLAUDE.md` (lu au début de chaque conversation), dans le plan (une section
  « Le projet Java, outil de comparaison »), et dans la mémoire de Claude.
- **Comment le penser** : pour chaque décision, se demander « qui doit la connaître, et où la lira-t-il ? ». Une règle
  durable va dans le fichier lu en premier ; le détail et le pourquoi, dans le plan.

## web.7.14 Le bonus simplifié

### Une seule source pour ce qu'on propose

- **Pourquoi** : la saisie (suggestions) et la liste 📃 doivent toujours montrer les mêmes départements. Avant, chacune
  avait sa propre règle : `JeuBonus` choisissait entre les 101 et ceux de la région, `ListeDepartements` prenait
  toujours les 101. Ajouter une version « simple » à deux endroits, c'était risquer qu'un jour ils ne disent plus la
  même chose.
- **Comment le faire** : chercher tous les endroits qui répondent à la même question (`grep -n DEPARTEMENTS src`), puis
  écrire une seule fonction dans le domaine, `proposables(bonus)`, que les deux composants appellent. La règle est
  alors testée une fois, sans écran (`bonus.test.ts`), et les composants n'ont plus qu'à l'afficher.
- **Comment le penser** : quand deux endroits doivent rester d'accord, ils ne doivent pas chacun « savoir » la règle :
  ils doivent la demander au même endroit. En Java, ce serait une méthode du modèle plutôt qu'un `if` copié dans deux
  vues.

### Un réglage qui se fige à la première réponse

- **Pourquoi** : la version (simple ou difficile) est un réglage, qui peut changer à tout moment, mais un bonus
  commencé ne doit pas changer de règle en route. Les modes 🌀 et 🙈 ont le même problème, réglé par un état à part
  (`modesFixes`) dans chaque partie.
- **Comment le faire** : ici, plus simple, la version est **dans le bonus** (`difficile`). Le composant ne garde pas le
  bonus tel quel : il calcule à chaque affichage `avecDifficulte(bonusGarde, reglages.departementsDifficiles)`, qui
  applique le réglage tant que le bonus n'a pas de réponse, et rend le bonus inchangé ensuite. La première réponse
  part de ce bonus-là : sa version y est donc écrite, puis sauvegardée avec lui.
- **Comment le penser** : plutôt que de « surveiller » un changement de réglage (un `useEffect` qui recopierait la
  valeur), on **déduit** l'état affiché de ce qu'on a déjà. Une valeur déduite ne peut pas être en retard ; une copie,
  si.

### Un champ ajouté, et les anciennes sauvegardes

- **Pourquoi** : les bonus sauvegardés avant web.7.14 n'ont pas de champ `difficile`. Sans précaution, `undefined`
  serait lu comme « faux », et un bonus joué avec les 101 départements deviendrait « simple » au retour (sans 💪 au
  partage).
- **Comment le faire** : un champ facultatif (`difficile?: boolean`) et une valeur par défaut choisie exprès à la
  lecture (`const { difficile = true } = sauvee.bonus`), plus un test qui relit une sauvegarde écrite à la main dans
  l'ancien format. Les réglages, eux, n'avaient rien à faire : `lireReglages` complète déjà tout réglage absent par sa
  valeur par défaut.
- **Comment le penser** : pour chaque donnée ajoutée, se demander « que vaut-elle dans ce qui a été enregistré
  avant ? ». La bonne valeur par défaut n'est pas forcément celle d'un nouveau joueur : c'est celle qui décrit ce qui
  s'est réellement passé.

### Des tests qui reposaient sur l'ancienne règle

- **Pourquoi** : plusieurs tests donnaient « Gironde » comme réponse fausse, pour la Corse ou une région tirée au
  hasard. Ils ne testaient pas « une autre région est fausse », mais simplement « une réponse fausse » : la nouvelle
  règle (refus sans coût) les a fait échouer sans que ce qu'ils vérifiaient ait changé.
- **Comment le faire** : lire chaque test rouge et se demander ce qu'il voulait prouver. Ici, une réponse fausse prise
  dans la région (un autre département de la carte) prouve la même chose, sous les deux règles. Les tests qui
  portaient vraiment sur les 101 départements ont été gardés, avec la version difficile réglée d'avance
  (`localStorage.setItem(CLE_REGLAGES, …)`).
- **Comment le penser** : un test doit dépendre seulement de ce qu'il vérifie. Si une donnée d'exemple porte une règle
  cachée (« Gironde est hors de la région »), le jour où la règle change, le test casse pour une mauvaise raison.

## web.7.15 La carte de fin en couleur

### Une maquette avant le code

- **Pourquoi** : « montrer les régions proposées en couleur » pouvait vouloir dire beaucoup de choses (quelles
  couleurs ? des numéros ? une légende ?). Une image a permis de décider vite, et les onze décisions ont été prises
  sur quelque chose de concret.
- **Comment le faire** : la maquette a été dessinée par un petit script Node, hors du dépôt, qui lit les **vrais**
  contours (`src/images/cartes/nouvelles.json`) et prend ses chiffres aux **vraies** règles (`geographie.ts`, lancé
  avec `node --experimental-strip-types`). Puis Edge sans fenêtre l'a transformée en PNG
  (`msedge --headless=new --screenshot=… fichier.svg`). Elle est gardée dans `docs/maquettes/`.
- **Comment le penser** : une maquette faite avec les vraies données est presque une preuve que l'idée tient, et ne
  coûte qu'un script jetable. Une maquette dessinée à la main, elle, peut promettre ce que le code ne donnera pas.

### Une couleur calculée : un dégradé en HSL

- **Pourquoi** : trois paliers (comme les carrés ⬜🟨🟩) auraient donné la même couleur à 41 % et à 54 %. Un dégradé
  continu montre chaque écart.
- **Comment le faire** : `couleurProximite` (dans `domaine/partage.ts`) écrit la couleur en **HSL** : teinte (0 à
  360°, la roue des couleurs), saturation, luminosité. La teinte va du jaune (48°) au vert (140°), et la luminosité
  descend de 82 % à 36 %. En RVB (rouge, vert, bleu), il aurait fallu faire varier les trois nombres à la fois. La
  couleur passe par `style={{ fill }}` : une classe Tailwind ne se calcule pas. Les classes sont repérées dans le code
  au moment de la construction ; une valeur connue seulement en jouant n'y est pas.
- **Comment le penser** : choisir l'espace de couleur où l'idée s'écrit simplement. « Du jaune au vert, en fonçant »,
  c'est deux nombres en HSL. Un test vérifie l'idée elle-même (« plus proche, plus foncé »), pas seulement trois
  valeurs.

### Où poser une étiquette sur une forme

- **Pourquoi** : le centre du rectangle qui entoure une région (la fonction `centre` du bonus) compte aussi les îles,
  et tombe mal sur une forme biscornue. Et sur une région d'outre-mer, toute petite dans son encadré, la pastille
  cachait la région elle-même (vu dans le navigateur, sur la Guadeloupe).
- **Comment le faire** : `centreDeGravite` (dans `contours.ts`) prend le plus grand morceau du tracé et calcule son
  centre de gravité (la « formule du lacet », qui donne aussi l'aire). Un test vérifie, pour les 35 régions des deux
  époques, que ce point est bien dans la région : on tire un trait vers la droite, et s'il coupe le bord un nombre
  impair de fois, le point est dedans. Pour l'outre-mer, la pastille va dans le coin de l'encadré.
- **Comment le penser** : un calcul géométrique « qui marche sur l'exemple » doit être vérifié sur **toutes** les
  formes, par un test qui les parcourt. Et regarder le résultat à l'écran : le test disait vrai (le point était bien
  dans la Guadeloupe), mais c'est l'image qui a montré que la pastille la cachait.

### L'ordre de dessin en SVG

- **Pourquoi** : en SVG, il n'y a pas de `z-index` : ce qui est dessiné en dernier passe devant. Sans précaution, le
  trait gris d'une région neutre aurait recouvert le bord blanc d'une région colorée voisine.
- **Comment le faire** : trier les régions avant de les dessiner (les neutres, puis les essais, puis la réponse), et
  dessiner les pastilles tout à la fin. `pointer-events-none` sur les pastilles laisse passer la souris jusqu'à la
  région, dont le `<title>` affiche le nom au survol.
- **Comment le penser** : en SVG, l'ordre des éléments est l'ordre des couches. C'est comme dessiner en Java avec
  `Graphics2D` : ce qu'on peint après recouvre ce qu'on a peint avant.

## web.7.16.1 Les bugs

### Une promesse sans plan B

- **Pourquoi** : le bonus télécharge les contours de sa région au moment où il commence (`import()` par Vite). Le code
  disait quoi faire quand le fichier arrive (`.then(…)`), mais rien pour un échec : plus de réseau, ou une nouvelle
  version du site mise en ligne pendant que la page restait ouverte (les fichiers changent alors de nom). La promesse
  échouait en silence, et « Chargement de la carte… » restait affiché pour toujours.
- **Comment le faire** : donner à `then()` son second argument, appelé en cas d'échec (ou un `.catch`), et en faire un
  état que l'écran montre : un message et un bouton « Réessayer ». Le bouton augmente un compteur d'essais ; comme le
  compteur est dans les dépendances du `useEffect`, React relance l'effet, donc le téléchargement. Pour le tester sans
  couper le réseau, le hook accepte une fonction de téléchargement en paramètre (par défaut la vraie) : le test lui
  passe une fausse fonction (`vi.fn().mockRejectedValueOnce(…)`) qui échoue une fois, puis réussit.
- **Comment le penser** : devant chaque `then`, `await` ou `fetch`, se demander « et si ça échoue ? ». En Java, le
  compilateur oblige à traiter une exception vérifiée ; une promesse JavaScript, elle, peut échouer sans que personne
  ne le remarque. Et ce qui dépend du réseau doit pouvoir être remplacé dans un test, comme on injecte une dépendance.

### Lire l'état d'avant, dans une fonction appelée au clavier

- **Pourquoi** : quand la liste des suggestions était fermée, il fallait presser ↓ deux fois. La fonction de la
  touche ouvrait la liste (`setOuverte(true)`), puis comptait les suggestions dans `liste`… qui était encore vide :
  un `setState` ne change la valeur qu'à l'affichage suivant, pas tout de suite.
- **Comment le faire** : calculer directement ce dont on a besoin (`suggerer(texte)`) quand la liste est fermée, au lieu
  de lire une valeur qui n'est pas encore à jour. Un test le vérifie : Échap ferme la liste, une seule pression sur ↓
  surligne la première suggestion.
- **Comment le penser** : dans un composant React, les variables d'un affichage sont figées, comme une photo. Après un
  `setState`, la photo ne change pas : c'est le prochain affichage qui verra la nouvelle valeur.

### Cacher ce qui ferait perdre quelque chose

- **Pourquoi** : pendant le bonus de la partie libre, « Nouvelle partie » restait sous la carte : un clic perdait le
  bonus sans prévenir. Une confirmation aurait ajouté un pas à chaque partie ; or « Passer » existe déjà pour sortir
  du bonus.
- **Comment le faire** : n'afficher le bouton que si le bonus n'est pas en cours (`bonusEnCours`). Deux tests, qui
  cliquaient sur « Nouvelle partie » pendant le bonus, passent maintenant par « Passer » : ils décrivaient l'ancien
  comportement.
- **Comment le penser** : avant d'ajouter une confirmation, se demander si le bouton a besoin d'être là à ce moment.
  Un bouton qui n'est pas affiché ne demande pas de confirmation.

## web.7.16.2 Le téléphone

### Mesurer la place au lieu de deviner

- **Pourquoi** : à 375 pixels, « n° 13 » passait sous « Francle ». À web.6.3, le titre tenait sur une ligne ; depuis,
  le bouton FR / EN a pris de la place dans l'en-tête, et personne ne l'a revu à cette largeur.
- **Comment le faire** : dans le navigateur intégré, à la taille d'un téléphone (`resize_window`, ou le mode appareil
  des outils de développement, F12), lire les largeurs par un petit script : `offsetWidth` des trois colonnes de
  l'en-tête, hauteur du titre (72 pixels = deux lignes, 36 = une). Ici : 82 + 149 + 112 = 343, toute la place, et le
  titre en demandait plus. Les emoji passent en `text-xl` sur téléphone (`sm:text-2xl` au-delà de 640 pixels), et
  `whitespace-nowrap` interdit au titre de se couper. Même méthode pour le texte d'exemple du mode C :
  `canvas.measureText()` donne la largeur d'un texte dans la police du champ (248 pixels pour « Clique d’abord sur un
  département », 185 pour « Clique d’abord sur la carte », pour environ 210 de place).
- **Comment le penser** : chaque ajout dans un espace serré (un en-tête, un champ) peut casser l'affichage ailleurs.
  Revérifier la plus petite largeur visée après chaque ajout, chiffres à l'appui.

### Une colonne inversée, et son « haut »

- **Pourquoi** : dans 📊, chaque chiffre est au-dessus de son nom grâce à `flex-col-reverse`. Quand un nom prenait deux
  lignes (« Série en cours »), son chiffre montait plus haut que les autres.
- **Comment le faire** : dans une colonne inversée, le début de l'axe est en bas : les éléments se tassent donc en bas
  (`justify-start` par défaut). `justify-end` les tasse en haut : les chiffres restent alignés, et les noms
  s'allongent vers le bas.
- **Comment le penser** : `flex-direction: column-reverse` inverse aussi le sens de `justify-content`. Avant
  d'inverser un axe, se demander où iront les éléments quand ils n'ont pas tous la même taille.

### L'espace insécable, encore

- **Pourquoi** : « 1 département trouvé sur 1. » laissait « 1. » seul sur sa ligne.
- **Comment le faire** : ` ` (espace insécable) entre « sur » et le nombre, comme entre un nombre et « % ».
- **Comment le penser** : un nombre ne doit jamais être séparé du mot qui le présente ni de son unité. Chercher dans
  `textes.ts` chaque `${…}` précédé d'une espace ordinaire.

## web.7.16.3 Les couleurs et les messages

### Une couleur dit quelque chose

- **Pourquoi** : tous les messages sous la saisie étaient rouges, même « Alsace : une ancienne région… », qui
  explique au lieu de reprocher. Le rouge veut dire « erreur » : à force de servir partout, il ne voulait plus rien
  dire.
- **Comment le faire** : chaque message a maintenant une **sorte** (`'info'` ou `'erreur'`, dans `src/message.ts`), et un
  seul composant (`composants/Message.tsx`) choisit son apparence : l'explication en gris sur fond `surface`, précédée
  d'un ⓘ caché aux lecteurs d'écran (`aria-hidden`), l'erreur en rouge. Le plateau et le bonus s'en servent tous les
  deux. Le type et la constante `AUCUN` sont dans un fichier à part : oxlint avertit qu'un fichier qui exporte un
  composant ne devrait exporter que des composants (le rechargement à chaud de Vite en dépend).
- **Comment le penser** : une couleur est une information. Avant d'en choisir une, se demander ce qu'elle dit au
  joueur ; et donner une **sorte** au message plutôt qu'une couleur, pour que l'apparence se décide en un seul endroit
  (comme une `enum` Java qu'un seul `switch` traduit).

### Un dégradé à la mesure des vraies valeurs

- **Pourquoi** : le dégradé de la carte de fin allait de 0 à 100 %, mais en métropole la proximité est presque toujours
  au-dessus de 50 %. Toute la moitié jaune ne servait pas, et 58 % ou 90 % avaient presque le même vert.
- **Comment le faire** : faire commencer le dégradé à 50 % (`DEBUT_DEGRADE` dans `partage.ts`) : en dessous, jaune pâle.
  La légende dit « 50 % ». Un test vérifie l'écart de teinte entre 58 % et 90 %.
- **Comment le penser** : une échelle de couleurs se règle sur les valeurs **qu'on rencontre**, pas sur celles qui sont
  possibles. Regarder d'abord où tombent les vraies données (ici, en jouant), puis placer le dégradé là.

### Guider l'œil vers ce qui est petit

- **Pourquoi** : une réponse d'outre-mer est minuscule sur la carte de fin, dans son encadré.
- **Comment le faire** : l'encadré qui contient la réponse (trouvé comme pour les pastilles : le centre de la région
  est-il dans l'encadré ?) a un trait bleu plus épais, et il est dessiné après les autres pour passer devant.
- **Comment le penser** : quand on ne peut pas agrandir ce qui est petit, on peut l'entourer : le cadre attire l'œil
  sans rien changer à la carte.

## web.7.16.4 Le coup de neuf

### Des icônes en SVG plutôt qu'en emoji

- **Pourquoi** : un emoji est dessiné par le système, pas par le site : ❓ est rouge sous Windows, 📊 multicolore, et
  ils changent d'un téléphone à l'autre. L'en-tête n'avait donc jamais la même allure.
- **Comment le faire** : quatre petits SVG dessinés à la main sur une grille de 24 × 24 (`composants/Icones.tsx`), avec
  `stroke="currentColor"` : le trait prend la couleur du texte, donc suit le thème clair ou sombre sans rien ajouter.
  `aria-hidden="true"` sur l'icône, car le bouton a déjà son nom (`aria-label`). Plus étroites que les emoji, elles
  laissent assez de place au titre à 375 pixels.
- **Comment le penser** : ce qui fait partie de l'identité du site (ses boutons, ses couleurs) doit être dessiné par le
  site. Un emoji convient dans un texte (🌀 🙈 dans une phrase), pas pour une interface qui doit avoir la même allure
  partout.

### Changer l'apparence sans changer l'élément

- **Pourquoi** : les réglages devaient devenir des boutons groupés et des interrupteurs, comme sur la maquette. Mais les
  boutons radio et les cases à cocher savent déjà tout faire : le clavier (flèches, Espace), les lecteurs d'écran, les
  tests qui les cherchent par leur rôle.
- **Comment le faire** : garder les vrais `<input>`, invisibles mais présents (`sr-only`), et dessiner autour. Pour les
  boutons groupés, le libellé change de style selon la case qu'il contient : `has-[:checked]:bg-francle-fonce` (le
  sélecteur CSS `:has`). Pour l'interrupteur, un `<span>` placé après la case suit son état : `peer` sur la case,
  `peer-checked:bg-francle-fonce` sur le rail, et le rond (`after:`) glisse avec `peer-checked:after:translate-x-4`.
  Le focus du clavier se voit grâce à `has-[:focus-visible]:` et `peer-focus-visible:`. Aucun test n'a dû changer pour
  les réglages.
- **Comment le penser** : en HTML, le **sens** d'un élément (une case à cocher) et son **apparence** (un interrupteur)
  sont deux choses séparées. Garder le bon élément, et changer seulement le dessin : c'est comme changer le
  `LookAndFeel` d'un `JCheckBox` en Swing, sans le remplacer par un `JPanel` cliquable.

### Dire une chose une seule fois

- **Pourquoi** : après le bonus, la page disait « Bonus terminé… » dans la zone du bonus, puis « Bravo… La réponse :
  … » en dessous : deux blocs, et la même information sous deux formes.
- **Comment le faire** : un seul composant de bilan (`composants/Bilan.tsx`), utilisé par les deux sortes de partie : le
  résultat (« 🎉 Martinique, trouvée en 3 essais »), la phrase du bonus, et les boutons. La zone du bonus ne garde que
  la carte et la dernière réponse. Le bilan est une `<section>` avec un nom (« Résumé de la partie ») : les lecteurs
  d'écran la trouvent, et les tests aussi (`getByRole('region', { name: … })`). Le partage y est aussi, sauf pendant
  le bonus (son score manquerait).
- **Comment le penser** : quand deux endroits de l'écran disent la même chose, se demander lequel est à sa place, et
  supprimer l'autre. Moins de texte, c'est moins à lire, surtout sur un téléphone.

### Quand la capture ne suit pas

- **Pourquoi** : à 375 pixels, les captures du navigateur intégré sortaient rognées (déjà noté à web.7.10), et on ne
  pouvait pas juger l'en-tête à l'œil.
- **Comment le faire** : mesurer par un script (positions des colonnes de l'en-tête, hauteur du titre, largeur de la
  page, place des boutons du bilan), puis regarder l'apparence en taille ordinateur, où la colonne du jeu fait de toute
  façon 448 pixels au plus (`max-w-md`).
- **Comment le penser** : une capture n'est qu'un moyen de vérifier. Si elle ment, revenir aux chiffres : ils disent
  si ça tient, même quand l'image ne se dessine pas.

## web.7.17 L'icône de la liste

### Une icône doit parler du sujet

- **Pourquoi** : l'icône de la liste (trois lignes à puces) ressemblait au menu « hamburger » (☰) que presque tous
  les sites utilisent pour ouvrir leur navigation. Un joueur pouvait s'attendre à un menu, pas à la liste des
  régions. Et rien dans le dessin ne parlait de la France.
- **Comment le faire** : poser plusieurs variantes côte à côte, **à leur vraie taille** (24 pixels) et **dans leur
  vrai voisinage** (à côté de EN et des statistiques), pas seulement en grand : un détail lisible à 56 pixels
  (les lettres A et Z) disparaît à 24. Garder la même grille et le même trait que les autres icônes
  (`Icone` dans `composants/Icones.tsx`), pour qu'elles aillent ensemble. L'hexagone est un seul `<path>` : six
  sommets, de `M12 2.5` (la pointe du haut) à `z` (qui referme la forme).
- **Comment le penser** : se demander « Si je vois cette icône sur un autre site, est-ce que je devine ce qu'elle fait
  ici ? ». Si la réponse est « elle ouvre un menu », l'ancrer dans le sujet du jeu (ici l'Hexagone), ou lui ajouter un
  mot.

### Le nom d'un bouton : aria-label ou title

- **Pourquoi** : un bouton qui ne montre qu'une icône a besoin d'un nom. Avec `aria-label`, le lecteur d'écran
  l'entend, mais la souris ne voit rien au survol. `title` fait les deux : il donne le nom quand il n'y en a pas
  d'autre, et le navigateur l'affiche en infobulle.
- **Comment le faire** : remplacer `aria-label={…}` par `title={…}` sur les boutons à icône. Ne pas mettre les deux
  avec le même texte : `title` devient alors une « description » en plus du nom, et certains lecteurs d'écran lisent
  la même chose deux fois. Les tests qui cherchent `getByRole('button', { name: … })` ne changent pas : Testing
  Library calcule le nom comme un navigateur, `title` compris. Un test vérifie en plus l'attribut `title`.
- **Comment le penser** : en HTML, le **nom accessible** d'un élément se calcule dans un ordre précis
  (`aria-labelledby`, puis `aria-label`, puis le texte ou le `<label>`, puis `title`). Choisir la source qui sert
  à la fois aux lecteurs d'écran et aux yeux, plutôt que d'en empiler deux. C'est un peu comme le `setToolTipText`
  et le `getAccessibleName` d'un `JButton` en Swing : un seul texte peut servir aux deux.

## web.7.18 Les corrections du 29 octobre 2026

### Chercher tous les chemins vers une perte

- **Pourquoi** : à web.7.16.1, « Nouvelle partie » avait été caché pendant le bonus, car un clic le faisait perdre.
  Mais les boutons d'époque de la partie libre menaient au même endroit (`recommencer`), sans rien demander : une
  partie gagnée n'est plus « en cours », et la confirmation ne regardait que la partie.
- **Comment le faire** : chercher toutes les fois où la fonction qui perd quelque chose est appelée (ici
  `recommencer(`, trois fois dans `PartieLibre.tsx`), et vérifier que chacune pose la même condition. La condition est
  maintenant nommée une fois (`bonusAPerdre`), et la question dit ce qui serait perdu (« Le bonus en cours sera
  perdu »).
- **Comment le penser** : corriger un bouton ne corrige pas la règle. Se demander « Qu'est-ce qui est perdu, et par
  combien de chemins y arrive-t-on ? », pas seulement « Quel bouton pose problème ? ».

### Où va le focus quand son élément disparaît

- **Pourquoi** : une fenêtre `<dialog>` rend le focus à ce qui l'avait à son ouverture. Si cet élément a disparu
  entre-temps (« Passer », à la fin du bonus), le navigateur laisse le focus sur la page entière (`<body>`), et un
  joueur au clavier doit tout reparcourir.
- **Comment le faire** : dans la console, `document.activeElement` juste après la fermeture. Le correctif, `repli`
  dans `Fenetre.tsx`, donne le focus à un bouton choisi (« Voir les résultats », « Nouvelle partie »). Piège vu dans
  un vrai navigateur, et que jsdom n'imite pas : au moment de l'évènement `close`, le focus n'est **pas encore** sur
  `<body>`, il est toujours sur le ✕ de la fenêtre fermée ; il ne tombe sur `<body>` qu'ensuite. La condition regarde
  donc aussi « le focus est-il encore dans la fenêtre ? » (`contains`). Autre piège : le rechargement à chaud de Vite
  garde l'état de la page, et un essai fait juste après une modification peut encore tourner avec l'ancien code ;
  recharger la page avant de conclure.
- **Comment le penser** : chaque fois qu'un élément disparaît alors qu'il peut avoir le focus, se demander où le
  focus doit aller. En Swing, c'est le même souci (`requestFocusInWindow` après avoir retiré un composant). Et un faux
  navigateur ne remplace pas un vrai pour ce qui touche au focus : vérifier dans les deux.

### Un clic, c'est un appui et un relâché

- **Pourquoi** : une sélection de texte commencée dans une fenêtre et relâchée sur le fond grisé la fermait. Quand le
  bouton est enfoncé sur un élément et relâché sur un autre, le navigateur envoie le `click` à leur **ancêtre commun**,
  ici le `<dialog>` lui-même : le test `target === currentTarget` le prenait pour un clic sur le fond.
- **Comment le faire** : noter dans `onMouseDown` si l'appui a eu lieu sur le fond (un `useRef`, qui garde une valeur
  sans réafficher), et ne fermer au `click` que si l'appui ET le relâché y étaient.
- **Comment le penser** : un « clic » est le résultat de deux évènements. Quand un geste peut commencer à un endroit et
  finir ailleurs (glisser, sélectionner), regarder où il a commencé, pas seulement où il finit.

### Une ligne de plus dans le même tableau

- **Pourquoi** : dans « Comment jouer », les explications sous l'exemple étaient une liste à part, décalée à la main
  (`pl-20`, trois colonnes égales). Elles tombaient à côté de leurs colonnes, et plus encore en anglais.
- **Comment le faire** : les mettre dans une seconde ligne (`<tr>`) du même `<table>`. Le navigateur calcule les
  largeurs de colonne pour toutes les lignes : chaque explication est sous sa valeur, quelle que soit la langue.
  Vérifié en mesurant (`getBoundingClientRect`) : les bords gauche et droit des deux lignes sont les mêmes.
- **Comment le penser** : quand deux choses doivent rester alignées, les mettre dans la même structure plutôt que
  d'imiter l'alignement avec des marges. Une marge écrite à la main ne suit pas les textes qui changent.

### Faire défiler juste ce qu'il faut

- **Pourquoi** : la liste des suggestions ne montre que 240 pixels ; avec ↓, la suggestion surlignée passait sous son
  bord, invisible.
- **Comment le faire** : à chaque changement de la suggestion surlignée, `scrollIntoView({ block: 'nearest' })` sur
  son élément. `nearest` ne fait défiler que si elle est cachée, et juste assez. Le jeu Java le faisait déjà
  (`JList.ensureIndexIsVisible`). Dans les tests, jsdom n'a pas `scrollIntoView` : une fausse fonction retient sur
  quel élément elle est appelée.
- **Comment le penser** : un composant fait maison doit refaire ce que le navigateur (ou Swing) faisait tout seul avec
  l'élément d'origine. Un `<select>` défile tout seul ; une liste ARIA faite de `<li>`, non.

### Mesurer avant de choisir une taille

- **Pourquoi** : « Provence-Alpes-Côte d'Azur » passait sur deux lignes dans le tableau à 375 pixels, et la page
  sautait à l'arrivée de la carte du bonus.
- **Comment le faire** : essayer plusieurs valeurs dans la page par un script (police 12, 13, 14 pixels ; marges 6 ou
  8 pixels), et mesurer la hauteur de la case. Des marges de 6 pixels suffisent, sans réduire la police
  (`px-1.5 sm:px-2`). Pour la carte : le cadre « Chargement… » mesurait 224 pixels, la carte 256 (`max-h-64`) ; le
  cadre prend maintenant 256.
- **Comment le penser** : pour un réglage de mise en page, mesurer d'abord dans le vrai navigateur, puis choisir la
  plus petite modification qui suffit. Et réserver d'avance la place de ce qui arrive plus tard, pour que rien ne saute.

## web.7.19 Les corrections du 30 octobre 2026

### Une fenêtre modale dans un onglet caché

- **Pourquoi** : la page entière se bloquait si l'on changeait d'onglet pendant la pause d'une seconde et demie avant
  les résultats du bonus. `showModal()` rend tout le reste de la page **inerte** (plus aucun clic), mais une fenêtre
  posée dans un parent `hidden` ne s'affiche pas : on avait donc une page bloquée par une fenêtre invisible.
- **Comment le faire** : pour reproduire, se demander « et si l'écran change pendant la minuterie ? », puis le faire.
  Pour voir ce qui « mange » les clics : `document.elementFromPoint(x, y)` au centre d'un bouton ; s'il ne renvoie
  pas le bouton, quelque chose est par-dessus (ou la page est inerte). Le correctif : un **contexte React**
  (`PanneauVisible`, dans `panneau.ts`) que `App` donne à chaque onglet, et que `Fenetre` lit. La fenêtre n'appelle
  `showModal()` que si son panneau est affiché ; comme « visible » fait partie des dépendances de l'effet, elle
  s'ouvre d'elle-même au retour sur l'onglet. Un contexte plutôt qu'une prop : les fenêtres sont plusieurs niveaux
  plus bas (plateau, bonus), et il aurait fallu faire passer la prop par chacun. C'est un peu comme une variable
  partagée par tout un arbre de composants Swing, sans la passer à chaque constructeur.
- **Comment le penser** : une action **différée** (minuterie, réponse du réseau) arrive dans un monde qui a pu changer.
  Avant de la lancer, se demander quelles conditions elle suppose (« l'onglet est affiché ») et qui les vérifie au
  moment où elle arrive.

### Une règle vérifiée sur une seule partie

- **Pourquoi** : à web.7.16, le dégradé de la carte de fin commençait à 50 %, parce qu'« en pratique, la proximité
  dépasse presque toujours 50 % ». C'était vrai pour la partie regardée (la Martinique), faux en général : mesuré sur
  toutes les paires de régions, 90 sur 156 sont sous 50 % pour une réponse en métropole. La plupart des essais avaient
  donc le même jaune.
- **Comment le faire** : importer le module dans la console du navigateur
  (`await import('/francle-web/src/domaine/geographie.ts')`) et calculer la règle sur **tous** les cas. Puis regarder
  le résultat à l'écran : le premier dégradé de 0 à 100 % donnait à 0 % un jaune presque blanc, que l'œil confondait
  avec les régions non proposées. Les tests ne le voyaient pas (ils vérifiaient seulement que les couleurs étaient
  différentes) ; le bas du dégradé a été foncé (luminosité 78 % au lieu de 88 %).
- **Comment le penser** : « presque toujours » demande un compte. Et une couleur se juge **à côté de ses voisines**
  (le fond, les autres régions), pas seule : un test peut dire que deux couleurs diffèrent, pas qu'on les distingue.

### Une seule phrase, une seule source

- **Pourquoi** : la fenêtre disait « Bravo, trouvé en 4 essais ! » quand le bilan, juste dessous, disait « 🎉
  Auvergne-Rhône-Alpes, trouvée en 4 essais ». Deux textes pour dire la même chose finissent par diverger (ici, même
  l'accord de « trouvé »).
- **Comment le faire** : une seule fonction, `textes.resultat(partie, nom, libre)`, appelée par `Bilan` et par
  `FinDePartie`. TypeScript a ensuite montré tous les endroits qui utilisaient les anciens textes (`fin`,
  `bilan.gagnee`) : on supprime l'ancien, et on corrige ce que le compilateur signale. Piège rencontré dans les tests :
  la fenêtre fermée reste dans la page (un `<dialog>` fermé est caché, pas retiré), donc `getByText` trouvait
  maintenant la phrase **deux fois** dans le panneau. Le test cherche d'abord le bilan (`getByRole('region')`), puis la
  phrase dedans.
- **Comment le penser** : quand deux endroits doivent dire la même chose, les faire lire à la même source, comme une
  constante partagée en Java plutôt que deux chaînes recopiées.

### Un nom accessible a besoin d'un rôle

- **Pourquoi** : les barres des statistiques avaient un `aria-label` sur un `<span>`. Un `<span>` n'a pas de rôle
  (c'est un « générique ») : les règles ARIA interdisent d'y nommer quoi que ce soit, et certains lecteurs d'écran
  ignorent ce nom.
- **Comment le faire** : `role="img"` dit « ceci est une petite image », et son `aria-label` la décrit en entier
  (« 3 victoires en 4 essais »). Le test le vérifie en cherchant ces barres par leur rôle
  (`getAllByRole('img', { name: /victoire/ })`).
- **Comment le penser** : `aria-label` nomme un élément ; encore faut-il que l'élément soit **quelque chose** pour le
  lecteur d'écran (un bouton, une image, une région). Se demander : « quel est le rôle de cet élément ? ».

## web.7.20 Les corrections du 9 novembre 2026

### Un état inchangé ne relance rien

- **Pourquoi** : un second clic sur « Partager » dans les 3 secondes remettait le même texte (« Résultat copié… »)
  dans l'état. React compare l'ancienne et la nouvelle valeur (`Object.is`) : identiques, il ne réaffiche rien et ne
  relance pas l'effet. La minuterie du premier clic continuait donc, et le message s'effaçait 0,5 seconde après le
  second clic. Le lecteur d'écran, lui, ne voyait aucun changement dans la zone `aria-live` : rien à annoncer.
- **Comment le faire** : garder avec le texte un **numéro** qui augmente à chaque clic (`{ texte, numero }`). L'objet
  est neuf à chaque fois, l'effet repart. Et `<span key={numero}>` : changer la `key` d'un élément oblige React à le
  remplacer par un autre, ce que le lecteur d'écran voit comme un texte ajouté, qu'il annonce. Le test truque les
  minuteries (`vi.useFakeTimers`), clique deux fois à 2,5 s d'écart, et vérifie que le message est encore là 2,5 s
  après le second clic, puis qu'il disparaît à 3 s.
- **Comment le penser** : se demander « et si je donne à React la même valeur ? ». Rien ne se passe. Quand c'est
  l'**évènement** qui compte (un clic de plus) et non la valeur, il faut une valeur qui change à chaque évènement. En
  Java, c'est comme un `PropertyChangeSupport` qui ne prévient personne quand l'ancienne et la nouvelle valeur sont
  `equals`.

### Le nom d'un bouton contient son texte visible

- **Pourquoi** : le bouton « EN » s'appelait « Switch to English » pour les lecteurs d'écran (`aria-label`). Une
  personne qui pilote son ordinateur à la voix dit ce qu'elle voit (« clique sur EN ») : le bouton n'avait pas ce nom,
  la commande échouait.
- **Comment le faire** : retirer `aria-label` ; le nom redevient le texte visible, « EN ». La phrase entière va dans
  `title` (une infobulle, et une description lue après le nom), comme pour les autres boutons de l'en-tête depuis
  web.7.17. Les tests cherchent maintenant `getByRole('button', { name: 'EN' })`.
- **Piège vu en route** : la règle d'axe qui vérifie cela (`label-content-name-mismatch`) ne sait rien conclure dans
  jsdom. Il ne dessine rien, donc axe ne sait jamais si un texte est visible : il met tous les boutons concernés dans
  « à vérifier » (`incomplete`), les bons (✕ nommé « Fermer ») comme le mauvais. Elle est donc lancée dans un vrai
  navigateur (web.7.21), pas dans les tests.
- **Comment le penser** : `aria-label` **remplace** le texte visible, il ne s'y ajoute pas. Si un bouton montre un
  mot, son nom doit commencer par ce mot. Et un outil qui « ne trouve rien » peut simplement ne pas savoir chercher là :
  regarder aussi ce qu'il range dans « à vérifier ».

### Demander avant ce qui ne se rattrape pas, et seulement alors

- **Pourquoi** : « Abandonner » demandait « Oui / Non », mais « Passer », après une réponse, clôt le bonus pour de bon
  (score figé dans le partage et les statistiques) sans rien demander.
- **Comment le faire** : la même confirmation qu'« Abandonner » (un état `confirmation`, les boutons Oui / Non à la
  place du lien), mais seulement si `bonus.tentatives.length > 0`. Avant toute réponse, « Passer » ne perd rien (le
  bonus reste à jouer) : une question n'y serait qu'une gêne.
- **Comment le penser** : une confirmation se mérite. Se demander « qu'est-ce qui est perdu si le joueur s'est
  trompé ? ». Rien : pas de question. Quelque chose : la même question que pour les autres pertes, pour que le jeu se
  comporte partout pareil (la méthode de web.7.18, « chercher tous les chemins vers une perte »).

### La couleur d'un contrôle, en clair et en sombre

- **Pourquoi** : les boutons radio de l'époque étaient bleu foncé (`accent-francle-fonce`) dans les deux thèmes. Sur le
  fond sombre, contraste de 2,5:1, sous les 3:1 demandés pour un contrôle (le texte en demande 4,5).
- **Comment le faire** : `dark:accent-francle-clair`. Pour vérifier : `getComputedStyle(radio).accentColor`, avec et
  sans la classe `dark` sur `<html>`, puis le rapport de luminance des deux couleurs (la formule du WCAG, calculée dans
  la console) : 11:1 maintenant.
- **Comment le penser** : chaque couleur posée à la main se demande « et en sombre ? ». Les couleurs par rôle
  (`bg-fond`, `text-discret`) changent toutes seules ; une couleur du jeu (`francle-fonce`) non.

### Une mise en page qui tient avec une autre police

- **Pourquoi** : à 375 pixels, la colonne du compte à rebours faisait 150 pixels (`grid-cols-2`, deux colonnes
  égales), et « Prochaine région dans » en demande 145 sous Windows. Sous Linux, avec une police un peu plus large, il
  passait sur trois lignes.
- **Comment le faire** : `flex flex-wrap justify-around` au lieu de deux colonnes égales, et `whitespace-nowrap` sur
  le texte. Chaque bloc prend sa largeur ; s'ils ne tiennent pas côte à côte, « Partager » passe dessous. Vérifié en
  grossissant la police de la page (`document.documentElement.style.fontSize = '19px'`) : le texte reste sur une
  ligne, le bouton descend.
- **Comment le penser** : une mise en page « qui tient de justesse » chez soi casse ailleurs (une autre police, une
  autre langue, un réglage de taille du texte). Tester avec une police plus grande, et laisser le navigateur passer à
  la ligne plutôt que de compter sur une largeur.

### Les espaces insécables dans les tests

- **Pourquoi** : `getByText('Arrêter le bonus pour de bon ? …')` ne trouvait pas un texte pourtant affiché.
- **Comment le faire** : Testing Library « normalise » le texte de la page (les espaces, insécables comprises,
  deviennent une espace ordinaire), mais pas le texte cherché. On écrit donc une espace ordinaire dans le test
  (« pour de bon ? »), comme les autres tests du projet. Trouvé avec `queryAllByText(/Arrêter le bonus/)` (une
  expression régulière, plus souple), qui montrait l'élément.
- **Comment le penser** : quand une recherche exacte échoue sur un texte visible, la chercher en plus souple pour voir
  ce qui diffère. La différence est souvent invisible : une espace, une apostrophe courbe, un accent.

## web.7.21 La vérification dans un vrai navigateur

### Ce qu'un faux navigateur ne peut pas voir

- **Pourquoi** : les tests lancent axe dans jsdom, qui construit la page sans jamais la dessiner. axe n'y mesure donc ni
  les contrastes (il faut les couleurs réellement peintes) ni ce qui est visible (la règle du bouton « EN » de
  web.7.20). Ces défauts passaient inaperçus.
- **Comment le faire** : `npm run verifier:navigateur`. Le script `outils/verifier-navigateur.ts` construit le site,
  le sert en local (`preview` de Vite, appelé depuis le code), ouvre **Edge** par Playwright (`channel: 'msedge'` :
  le navigateur déjà installé sur Windows, pas de téléchargement), joue une partie à 375 pixels, et injecte axe dans
  chaque écran (`page.addScriptTag`). Le thème sombre s'obtient sans toucher aux réglages : `colorScheme: 'dark'`
  imite le choix du système, que le jeu suit par défaut. La région du jour vient du code du jeu lui-même
  (`import { regionDuJour } from '../src/domaine/regionDuJour.ts'`) : Node lit le TypeScript directement, en
  effaçant les types.
- **Éprouver l'outil** : le bug du bouton de langue remis à la main (`aria-label`), le script échoue bien sur quatre
  écrans, avec la règle et l'élément fautif. Sans cet essai, « 0 problème » ne prouvait rien.
- **Pièges vus en route** : dans Playwright, `getByRole('button', { name: 'EN' })` cherche une **partie** du nom, et
  trouvait aussi « Comment jouer » (« Comm**en**t ») : `exact: true`. Et le code passé à `page.evaluate` s'exécute
  dans la page, mais il est vérifié par TypeScript comme du code Node, sans `window` ni `document` : on décrit à la
  main le peu qu'il utilise.
- **Comment le penser** : chaque outil de vérification a un angle mort ; se demander « qu'est-ce que celui-ci ne peut
  pas voir ? », et le couvrir par un autre. Ici, jsdom pour la logique (rapide, à chaque PR), un vrai navigateur pour
  ce qui se voit (plus lent, à la main avant une PR d'affichage). axe, même dans un vrai navigateur, ne mesure que le
  contraste du **texte** : celui d'un contrôle (bouton radio, case) se calcule encore à la main (web.7.20).

## web.7.22 Les corrections du 13 novembre 2026

### Deux chemins pour une même saisie : la recherche des régions

- **Pourquoi** : en partie « régions actuelles », « Lorraine » donnait un message sans coûter d'essai, mais
  « Aquitaine » jouait Nouvelle-Aquitaine et coûtait un essai. Deux noms de même nature (une ancienne région, tapée en
  entier) suivaient deux chemins : `deviner()` cherchait le nom exact **dans l'époque jouée**, ne le trouvait pas, puis
  essayait les **mots** des noms ; « aquitaine » est un mot de « Nouvelle-Aquitaine », « lorraine » n'est un mot de
  rien. Le message d'`autreEpoque()` ne servait donc qu'aux noms qui ne ressemblaient à rien.
- **Comment le faire** : lancer la fonction elle-même sur une série de saisies, plutôt que jouer une partie par cas.
  Dans le site lancé par `npm run dev`, la console du navigateur accepte
  `const R = await import('/francle-web/src/domaine/recherche.ts')`, puis `R.deviner('Aquitaine', 'nouvelles')` :
  Vite sert chaque fichier du code tel quel, on peut l'importer à la main. Trente saisies en une boucle ont montré
  l'écart. La correction : `deviner()` regarde le nom exact dans **toutes** les régions ; s'il appartient à l'autre
  époque, elle ne devine rien, et le plateau passe au message. Une exception, **Centre** (devenue Centre-Val de Loire
  sans changer de territoire) : le message ne ferait que demander de retaper le nom, elle se joue sous ses deux noms
  (une table `RENOMMEES` d'une ligne).
- **Les sigles** (« PACA », « IDF »…) : une liste fermée, rangée dans la même table que les noms (`PAR_CLE`). Ils
  passent ainsi par les mêmes chemins (époque, déjà proposée, autre époque) sans une ligne de plus. Un contrôle au
  chargement (`throw` si une région de la liste n'existe pas) transforme une faute de frappe en erreur immédiate, comme
  une assertion Java au démarrage.
- **Comment le penser** : quand deux entrées « de la même sorte » donnent deux résultats différents, chercher l'endroit
  où leurs chemins se séparent, et se demander lequel est voulu. Ici la règle existait déjà (le message) : la corriger,
  c'était la rendre vraie pour tous les noms.

### Une pastille qui cache ce qu'elle désigne : la loupe de l'outre-mer

- **Pourquoi** : sur la carte de fin, la pastille d'une région d'outre-mer allait dans le coin de son encadré, pensé
  vide ; sur la Guadeloupe, c'est justement là qu'est Grande-Terre. Et l'encadré ne fait qu'une vingtaine de pixels sur
  téléphone : même sans pastille, la réponse n'était qu'un point.
- **Comment le faire** : une réponse d'outre-mer est maintenant redessinée en grand (une « loupe »), dans un coin de
  mer de la carte. Pour trouver ce coin, `getBBox()` dans le navigateur (le rectangle qui contient un tracé SVG) sur
  chaque région : rien en haut à gauche avant 247 unités. La loupe réutilise le même tracé, déplacé et agrandi par
  `transform="translate(…) scale(…) translate(…)"`, qui se lit de droite à gauche (ramener l'encadré à l'origine,
  agrandir, poser). Un test vérifie, sur les deux cartes, qu'aucun point d'aucune région ne tombe dans la loupe ni
  dans sa pastille : si le script des images change un jour la projection, le test le dira.
- **Le piège** : le premier test vérifiait tout le rectangle qui englobe la loupe **et** la pastille, et échouait sur le
  Cotentin, sous la pastille. Le test était faux, pas la carte : deux carrés à garder libres, pas un grand rectangle.
- **Comment le penser** : une règle de placement (« dans le coin ») marche pour les cas qu'on a regardés. Pour
  l'éprouver, la vérifier sur **toutes** les données (ici les cinq régions d'outre-mer, sur les deux cartes), par un
  test plutôt qu'à l'œil.

### Charger plus tard ce qu'on voit plus tard

- **Pourquoi** : `import anciennes from '../images/cartes/anciennes.json'` en haut d'un fichier met ces données dans
  le code chargé à l'ouverture du site. Les deux cartes de fin y étaient (15 Ko compressés sur 115), alors qu'on n'en
  voit qu'une, et seulement à la fin.
- **Comment le faire** : `npm run build` affiche la taille de chaque morceau ; un fichier de données dans le gros
  `index-….js` est un candidat. Un `import()` écrit dans une fonction (import dynamique) en fait un morceau à part,
  téléchargé seulement quand on appelle la fonction (`cartes.ts`, sur le modèle de `contours.ts`). Pour que la carte
  soit là à la fin, le plateau la demande dès le début de la partie (`prechargerCarte`, dans un `useEffect`) : elle
  arrive pendant que le joueur réfléchit. En attendant, une place vide aux bonnes proportions
  (`aspect-[1000/956]`), pour que les résultats ne sautent pas à son arrivée. Résultat : 115,2 -> 100,9 Ko au
  démarrage, et un joueur de la partie du jour ne télécharge jamais la carte des anciennes régions.
- **Les tests** : ils dessinent la carte sans rien attendre. Plutôt que de les réécrire tous, `preparationTests.ts`
  charge les deux cartes avant les tests (un `await` en haut du fichier, permis dans un module) : chaque test les
  trouve déjà arrivées, comme le joueur.
- **Une règle de React rencontrée** : les hooks (`useTextes`, `useLangue`) doivent être appelés à chaque affichage,
  dans le même ordre ; on ne peut pas en appeler après un `return` anticipé (« pas encore arrivée »). D'où un second
  composant, `Dessin`, qui n'est affiché qu'une fois la carte là. C'est l'équivalent de séparer une méthode en deux
  quand une partie ne doit tourner que si une condition est vraie.
- **Comment le penser** : pour chaque donnée chargée au départ, se demander « quand le joueur la voit-il ? ». Si c'est
  plus tard, la charger plus tard, mais avant qu'il en ait besoin. Et mesurer avant et après : un gain de 12 % se
  dit, il ne se devine pas.

### Un texte écrit pour le cas courant

- **Pourquoi** : « en rouge sur la carte » et « Clique ou passe sur un département » supposent plusieurs
  départements. Pour l'outre-mer (un seul), la carte entière est rouge, et il n'y a rien à survoler.
- **Comment le faire** : un second texte (`fauxSeul`), choisi quand le bonus n'a qu'une question ; sous la carte de
  fin, le nom du seul département, tout de suite.
- **Comment le penser** : relire chaque message en se plaçant dans le cas le plus petit (un seul élément, zéro
  essai, la dernière question) : c'est là qu'une phrase écrite pour le cas courant sonne faux.

## web.9.0 Les statistiques des joueurs (le plan, sans code)

Une conversation de décisions, le 14 novembre 2026 : se comparer aux autres joueurs, jusqu'aux classements. Aucun code,
mais des notions nouvelles pour le projet, qui n'avait jamais eu de serveur.

### Sans serveur, chacun ne voit que soi

- **Pourquoi** : la question « qui est le meilleur joueur ? » n'a pas de réponse aujourd'hui. Les parties sont dans le
  `localStorage` de chaque navigateur ; ni le site ni l'auteur ne voient celles des autres.
- **Comment le faire** : pour savoir où vit une donnée, chercher qui l'écrit (`src/sauvegarde.ts`, clé
  `francle.parties-du-jour.v1`) et se demander si elle quitte un jour la machine du joueur (ici : jamais). Le
  `localStorage` est rangé par **origine** (protocole + domaine + port, ici `https://deibine.github.io`), pas par
  chemin : changer de dépôt sous le même compte GitHub ne le perdrait pas, changer de domaine (web.8) si.
- **Comment le penser** : comparer des personnes demande qu'une donnée sorte de chez chacune. Avant de dessiner un
  classement, se demander « où sont les données, et qui peut les voir ? » : la réponse décide de toute l'architecture.

### Un serveur, ce n'est pas un PC allumé

- **Pourquoi** : la crainte naturelle est qu'il faille une machine allumée jour et nuit. Non : GitHub Pages sert déjà le
  site depuis les machines de GitHub ; un service comme Cloudflare Workers fait tourner du code et une base de la même
  façon, chez lui.
- **Comment le faire** : trois façons d'avoir un serveur : son propre PC (à éviter : allumé en permanence, ouvert sur
  Internet), une machine louée (un VPS : on entretient le système soi-même), un service clé en main (on fournit le
  code et la base, l'hébergeur fait le reste). En Java, c'est la différence entre lancer soi-même Tomcat et déposer son
  application chez quelqu'un qui le fait tourner.
- **Comment le penser** : ce qui compte n'est pas « où tourne le code », mais « qui s'occupe de la machine ». Et
  prévoir que le service tombe : le jeu doit continuer sans lui.

### On ne peut pas cacher au joueur ce qu'on lui montre

- **Pourquoi** : la région du jour est calculée dans le navigateur, donc lisible dans le code de la page : un
  classement public serait faussé. Même calculée par le serveur, elle se devine : la silhouette affichée se compare par
  programme aux 18 contours publics, un second compte joue d'abord, une carte ou un ami aide.
- **Comment le faire** : pour chaque protection, lister ce qu'elle ferme et ce qu'elle laisse ouvert. Ici, le serveur
  ferme « lire la réponse dans le code », pas le reste. **Erreur faite et corrigée dans la conversation** : le premier
  tableau disait que la version protégée rendait le classement « fiable » ; c'était trop fort, et la question a été
  reposée avec les vraies limites avant de noter la décision.
- **Comment le penser** : tout ce que le navigateur reçoit, le joueur peut le lire, le modifier et le rejouer. Une
  protection rend la triche plus coûteuse ; elle ne la rend pas impossible. Ne jamais écrire « fiable » ou « sûr » sans
  avoir cherché comment le contourner.

### Un dépôt ou deux : ce qui change ensemble reste ensemble

- **Pourquoi** : l'idée d'un nouveau dépôt pour le site et le serveur venait d'une bonne intention (pouvoir revenir en
  arrière sur des changements majeurs). Mais le serveur reprend les règles de `src/domaine/`, et un essai envoyé
  change des deux côtés à la fois.
- **Comment le faire** : un seul dépôt, le serveur dans `serveur/` (l'équivalent d'un projet Maven multi-modules).
  La sécurité vient des outils déjà là : une étiquette de départ, une PR par sous-étape, un interrupteur.
- **Comment le penser** : séparer en dépôts ce qui évolue séparément ; garder ensemble ce qui partage du code ou doit
  changer dans le même commit. Et se méfier d'un nouveau départ qui casse l'existant (adresse, liens, numéros de PR).

### Git garde le code, pas les données

- **Pourquoi** : revenir en arrière est facile pour le code (`git revert`, une étiquette), le site (GitHub Pages
  republie `main`) et le serveur (`wrangler rollback`). Pas pour une base dont on a changé les tables, ni pour le
  `localStorage` des joueurs, qui reste dans leurs navigateurs.
- **Comment le faire** : des changements de base qui ajoutent sans rien détruire, une sauvegarde avant chacun ; une
  nouvelle forme de données dans le navigateur va dans une nouvelle clé (`…v2`), sans effacer l'ancienne.
- **Comment le penser** : avant chaque changement, se demander « si je reviens au code d'hier, sait-il encore lire
  les données d'aujourd'hui ? ». Si non, le retour en arrière n'existe pas vraiment.

### Fixer la règle avant les écrans

- **Pourquoi** : le score (10 points au plus par jour) sera repris par les statistiques, le lien de comparaison, les
  chiffres de tous et les classements. Le changer après coup changerait le sens de classements déjà affichés.
- **Comment le faire** : une seule formule, dans `src/domaine/`, testée, et un seul format de partie transmise,
  décidés au début de web.9.1 ; tout le reste les importe.
- **Comment le penser** : ce que plusieurs parties du programme doivent dire pareil s'écrit une fois, au centre, et
  se décide d'abord. Les décisions une par une, avec une recommandation, permettent de s'écarter de la recommandation
  en connaissant le prix : les limites acceptées sont notées à côté de chaque décision.

## web.9.1 Les statistiques sans serveur (le 14 novembre 2026)

Quatre PR empilées, enchaînées sans arrêt sur le signal de départ : les décisions (web.9.1.0), le score et le format
(web.9.1.1), les statistiques en onglets (web.9.1.2), le lien de comparaison (web.9.1.3).

### Deux bonnes réponses peuvent faire une mauvaise paire

- **Pourquoi** : posées d'un coup, les questions ont reçu « le format complet » (pour le serveur) et « toutes les
  parties dans le lien ». Chacune se défendait ; ensemble, le lien aurait fait 7 000 à 15 000 caractères après un an,
  trop pour certaines messageries.
- **Comment le faire** : après une série de réponses, relire les décisions deux par deux et chiffrer ce qu'elles
  donnent ensemble (ici : octets par partie × jours). La question a été reposée, avec une issue qui garde les deux :
  le format complet reste la référence, le lien n'en transmet que le résumé.
- **Comment le penser** : une décision se vérifie seule, un ensemble de décisions se vérifie ensemble. « Ces choix,
  mis ensemble, tiennent-ils encore ? »

### Un seul chemin pour un même chiffre

- **Pourquoi** : le score s'affiche dans la fenêtre 📊, part dans le lien, et partira au serveur. Calculé par deux
  chemins, il finirait par différer.
- **Comment le faire** : `resultats()` (la sauvegarde) passe maintenant par `transmises()` puis `resume()`, le même
  chemin que ce qui est envoyé. La formule (`score.ts`) est écrite une fois, testée d'abord, sans rien d'affiché.
  Comme en Java : la règle dans une classe du domaine, que l'interface appelle sans la recopier.
- **Comment le penser** : quand deux écrans doivent dire la même chose, se demander « d'où vient ce chiffre, ici et
  là ? ». S'il y a deux réponses, il y aura un jour deux chiffres.

### Comparer des entiers plutôt que des pourcentages

- **Pourquoi** : la règle du bonus parle de quarts (« de 25 % à 75 % inclus »). 1 sur 3 donne 33,333… %, et une
  comparaison de nombres à virgule peut se tromper d'un cheveu sur une borne.
- **Comment le faire** : multiplier de part et d'autre : `score / total < 1/4` devient `4 × score < total`. Les
  tests prennent les bornes exactes (1 sur 4, 3 sur 4) et leurs voisines.
- **Comment le penser** : sur une borne, une égalité doit être exacte ; tant que c'est possible, rester en nombres
  entiers (comme on préfère `BigDecimal` ou des centimes à `double` pour de l'argent en Java).

### Un format à soi, petit et vérifié

- **Pourquoi** : en JSON, une année de parties ferait des dizaines de milliers de caractères dans l'adresse. Le lien
  code chaque jour en deux caractères de l'alphabet base64url (sûrs dans une adresse), et ne transmet pas ce qui se
  retrouve (le nombre de départements de la région du jour). Un numéro de version en tête refuse un lien d'un autre
  format au lieu de le lire de travers.
- **Comment le faire** : écrire le codage et la lecture ensemble, et tester l'aller-retour (`lire(coder(x))` redonne
  `x`), puis chaque façon d'abîmer un lien. **Défaut trouvé ainsi** : un lien coupé au milieu d'un jour laissait un
  texte vide, et `''.indexOf…` cherché dans l'alphabet renvoie… 0, pas −1 (le texte vide est « au début » de tout
  texte). Le jour incomplet passait pour « sans bonus ».
- **Comment le penser** : tout ce qui arrive de l'extérieur (une adresse, un fichier, un serveur) se vérifie entièrement
  avant usage. Et les cas limites (vide, coupé, trop grand) méritent chacun leur test.

### Le fragment d'une adresse

- **Pourquoi** : le bilan est placé après `#`. Le navigateur n'envoie jamais cette partie au serveur (GitHub ne voit
  que `/francle-web/`), et la changer ne recharge pas la page.
- **Comment le faire** : lire `window.location.hash` à l'ouverture ; écouter l'évènement `hashchange` pour un lien
  collé dans un onglet déjà ouvert ; à la fermeture, `history.replaceState` retire le fragment sans recharger ni
  ajouter de page à l'historique.
- **Comment le penser** : une adresse a trois morceaux qui ne vont pas au même endroit : le chemin et les paramètres
  (`?`) partent au serveur, le fragment (`#`) reste dans le navigateur. Choisir le morceau selon qui doit voir la donnée.

### Deux fenêtres ne s'ouvrent pas en même temps

- **Pourquoi** : un ami qui arrive par le lien peut aussi voir s'ouvrir « Comment jouer » (première visite) ou les
  résultats de sa partie du jour (déjà finie). Deux `<dialog>` l'une sur l'autre se ferment dans le désordre (vu à
  web.7.18).
- **Comment le faire** : la comparaison attend que « Comment jouer » soit fermé ; arrivé par un lien, les résultats ne
  s'ouvrent pas d'eux-mêmes (`resultatsAuDebut`). Un test pour chaque cas.
- **Comment le penser** : chaque nouvelle façon d'arriver sur la page (un lien, une notification) demande : « qu'est-ce
  qui s'ouvre déjà tout seul à ce moment-là ? ».

### Ce que les tests ne voient pas, le navigateur le montre

- **Pourquoi** : trois défauts n'ont été vus qu'à l'écran, dans le navigateur intégré à 375 pixels : « 1 essais »
  (le pluriel calculé sur un texte déjà mis en forme), les onglets qui bougeaient sous le doigt (la fenêtre centrée se
  recentrait quand sa hauteur changeait) et le vert du meilleur, trop sombre sur fond sombre.
- **Comment le faire** : remplir le navigateur de fausses parties (un script dans la console qui écrit
  `localStorage`), regarder chaque onglet en clair et en sombre, et **mesurer** un contraste douteux (ici 9,97 pour 1
  après correction, contre 4,5 pour 1 demandé pour du texte) plutôt que de le juger à l'œil. La fenêtre à onglets est
  maintenant accrochée en haut (`enHaut`).
- **Comment le penser** : un test vérifie ce qu'on a pensé à vérifier ; regarder l'écran montre ce à quoi on n'a pas
  pensé. Les deux, à chaque PR visible.

### Testing Library et les espaces insécables

- **Pourquoi** : un test cherchait « Lien copié : il n'y a plus… » avec l'espace insécable des textes français, et ne
  trouvait rien alors que le texte était affiché.
- **Comment le faire** : `getByText` normalise les espaces **du texte affiché** (l'insécable devient une espace
  ordinaire), pas ceux du texte cherché. Écrire une espace ordinaire dans le test, comme les tests plus anciens.
- **Comment le penser** : quand une recherche échoue sur un texte visiblement présent, comparer les octets
  (`od -c`) avant de soupçonner le code.

### Une hypothèse sur les données, à vérifier par le code

- **Pourquoi** : un test supposait que le jour 19 retombait sur la région du jour 1 (un cycle dure 18 jours). Faux :
  chaque cycle est mélangé à nouveau.
- **Comment le faire** : laisser le test trouver lui-même le jour voulu (`find` parmi les jours 19 à 36), au lieu
  d'écrire un nombre deviné.
- **Comment le penser** : un nombre « évident » dans un test est une affirmation sur les données ; le calculer, c'est
  ne plus pouvoir se tromper.

## web.9.1 (fusion) et web.9.2.0 Le découpage du serveur (le 14 novembre 2026)

La fusion des quatre PR empilées de web.9.1, puis le découpage et les décisions de web.9.2, sans code.

### Fusionner des PR empilées sans rien perdre

- **Pourquoi** : chaque PR partait de la précédente. Après la fusion « squash » de l'une (un seul commit neuf sur
  `main`), la suivante contenait encore les anciens commits de la branche fusionnée.
- **Comment le faire** : noter d'abord la pointe et l'arbre de chaque branche (`git rev-parse <branche>^{tree}`) ;
  puis, pour chacune : `git rebase --onto origin/main <ancienne pointe de la précédente> <branche>` (ne garde que ses
  propres commits), `git push --force-with-lease` (refuse d'écraser un travail inattendu), `gh pr edit <n> --base
  main`, fusion, et comparer l'arbre de `main` à celui de la branche. Changer la base d'une PR **avant** de supprimer
  sa branche de base : supprimer une branche sur GitHub ferme les PR qui la prennent pour base.
- **Comment le penser** : l'arbre (l'état des fichiers) est la preuve. Si l'arbre est le même avant le rebase, après
  le rebase et sur `main`, rien ne s'est perdu ni ajouté en route, quel que soit l'historique des commits.

### Une page sécurisée pour le partage

- **Pourquoi** : pour essayer le jeu sur un téléphone avant la fusion, on peut ouvrir le serveur de développement au
  Wi-Fi (`npm.cmd run dev -- --host`, adresse `http://192.168…`). Mais le menu de partage (`navigator.share`) et la
  copie (`navigator.clipboard`) n'existent que sur une page « sécurisée » : en https, ou sur `localhost`.
- **Comment le faire** : vérifier l'affichage par le Wi-Fi ; vérifier le partage sur le site en ligne (https), après
  la fusion. Dans la console du navigateur, `window.isSecureContext` dit si la page est sécurisée.
- **Comment le penser** : certaines fonctions du navigateur dépendent de l'endroit d'où vient la page, pas du code.
  Quand une fonction marche sur le PC et pas ailleurs, se demander : « la page est-elle servie de la même façon ? ».

### Vérifier les offres avant de décider, et dater ce qu'on a vérifié

- **Pourquoi** : les questions de web.9.2 dépendaient des limites de Cloudflare (quotas, Europe). Depuis le
  1er septembre 2026, une requête D1 au-delà du quota gratuit échoue : le jeu doit marcher sans le serveur. Et la
  documentation ne dit pas si la « juridiction UE » est permise gratuitement, ce qui a donné une question à part.
- **Comment le faire** : chercher dans la documentation officielle de l'hébergeur, noter dans le plan ce qui a été
  vérifié, **avec la date et la source**, et ce qui ne l'a pas été (la durée de « Time Travel », le prix de l'offre
  payante).
- **Comment le penser** : une offre gratuite change ; une décision prise sur un chiffre périmé est fausse sans qu'on
  le sache. Écrire « vérifié le … » permet à la conversation suivante de savoir s'il faut revérifier.

### Anonyme, partie par partie, mais pas envoi par envoi

- **Pourquoi** : trois réponses ensemble (le format complet, un numéro par partie, tout l'historique envoyé une fois)
  laissaient un trou : un historique envoyé d'un bloc montre au serveur que ces parties viennent du même navigateur,
  ce que le numéro par partie voulait justement éviter.
- **Comment le faire** : ne pas reposer la question, mais fixer comment le serveur range les données : chaque partie
  séparément, sans l'IP, sans numéro ni heure d'envoi commune. Le noter à côté des décisions.
- **Comment le penser** : l'anonymat se joue sur ce qu'on **garde**, pas seulement sur ce qu'on envoie. Pour chaque
  donnée reçue, se demander : « une fois rangée, permet-elle de relier deux choses qu'on voulait garder séparées ? ».

### Préparer un serveur sans jamais toucher à ses clés (le 15 novembre 2026)

- **Pourquoi** : publier le serveur demande une clé d'API Cloudflare. Elle ouvre l'accès au compte : elle ne doit
  passer ni par la conversation, ni par un fichier du dépôt.
- **Comment le faire** : l'utilisateur crée la clé dans Cloudflare (le modèle « Edit Cloudflare Workers », plus la
  permission D1), la colle directement dans les secrets du dépôt GitHub, et dit seulement « c'est fait ». Pour le
  vérifier sans la voir : `gh secret list`, qui donne les noms et la date, jamais la valeur. Ce qui n'est pas secret
  (l'identifiant de la base) va dans la configuration du dépôt ; l'identifiant du compte, sans être vraiment secret,
  reste dans un secret, puisqu'il n'a rien à faire dans un dépôt public.
- **Comment le penser** : séparer ce qui **désigne** (un identifiant : quel compte, quelle base) de ce qui **donne
  le droit** (un jeton, un mot de passe). Le premier peut s'écrire ; le second ne se recopie jamais, et on vérifie
  qu'il existe sans le lire. Au passage : Cloudflare avait proposé un sous-domaine tiré de l'adresse e-mail ; tout ce
  qui finit dans une adresse publique se relit avant de servir.

## web.9.2 Le serveur des chiffres de tous (le 15 novembre 2026)

Un Worker Cloudflare et sa base D1 (web.9.2.1), le site qui s'en sert (web.9.2.2), la page de confidentialité
(web.9.2.3). Trois PR empilées, écrites d'affilée.

### Tester un serveur sur une vraie base, sans l'hébergeur

- **Pourquoi** : le serveur parle à D1, la base de Cloudflare, qui n'existe pas dans les tests. Imiter ses réponses à
  la main ne prouverait rien sur le SQL lui-même (une faute dans un `GROUP BY` passerait).
- **Comment le faire** : décrire dans une interface (`serveur/src/base.ts`) le peu de D1 dont on se sert
  (`prepare`, `bind`, `all`, `run`, `batch`), puis l'implémenter une seconde fois sur `node:sqlite`, fourni avec Node
  (`base-de-test.ts`). D1 est du SQLite : les migrations et les requêtes sont vraiment exécutées. Les migrations sont
  lues par `import.meta.glob(…, { query: '?raw' })`, qui marche dans les deux environnements de test.
- **Comment le penser** : c'est l'interface Java implémentée deux fois (une en production, une en test), mais en
  choisissant la seconde aussi proche que possible de la vraie. Se demander : « mon faux peut-il réussir là où le vrai
  échouerait ? ». Si oui, il cache des bugs.

### Deux environnements de test dans une seule suite

- **Pourquoi** : les tests du site tournent dans un faux navigateur (jsdom, avec `localStorage` et des dialogues
  imités) ; le serveur tourne sans page. Le fichier de préparation du site plantait dans Node.
- **Comment le faire** : deux « projets » Vitest dans `vite.config.ts` (`site` en jsdom, `serveur` en Node), lancés
  ensemble par `npm test`. Et un troisième `tsconfig` (`tsconfig.serveur.json`) pour vérifier les types du serveur.
- **Comment le penser** : comme deux modules Maven avec chacun sa configuration de test. Un code qui ne tourne pas au
  même endroit mérite son propre environnement, pas des gardes dans le code (`if (typeof window …)`).

### Le navigateur protège la réponse, pas la requête (CORS)

- **Pourquoi** : le site (`deibine.github.io`) et le serveur (`chiffres.francle.workers.dev`) n'ont pas la même
  origine. Sans en-tête `Access-Control-Allow-Origin`, le navigateur envoie bien la requête, mais cache la réponse à la
  page.
- **Comment le faire** : le serveur répond `Access-Control-Allow-Origin: <origine>` pour une liste d'origines connues
  (le site, `localhost`). Côté site, le JSON part en `text/plain` : c'est une requête « simple », sans question
  préalable (`OPTIONS`) au serveur, donc une requête au lieu de deux, ce qui compte avec un quota quotidien.
- **Comment le penser** : CORS n'est pas une sécurité du serveur (n'importe quel programme hors navigateur peut
  l'appeler) ; c'est une protection du joueur contre les autres sites. La vraie défense du serveur reste de tout
  vérifier à l'arrivée (taille, forme, parties possibles).

### Un réglage se vérifie au moment d'agir

- **Pourquoi** : le test « envoi refusé » a échoué : la page ne lançait pas l'envoi, mais la fonction d'envoi, appelée
  directement, envoyait quand même. Un autre appelant (un autre onglet, un futur bouton) aurait pu en faire autant.
- **Comment le faire** : `synchroniser()` relit le réglage dans le stockage juste avant d'envoyer, en plus de la
  vérification de la page.
- **Comment le penser** : pour une règle qui protège le joueur (« rien ne part si j'ai refusé »), la vérification va
  au plus près de l'action, là où aucun chemin ne peut la contourner.

### Une adresse « #… » ne recharge pas la page

- **Pourquoi** : aller de `…/francle-web/` à `…/francle-web/#confidentialite` dans le même onglet ne recharge pas la
  page : l'état de React (le réglage d'avant) restait, et la page de confidentialité ne s'ouvrait pas. De plus, arrivé
  par ce lien avec une partie finie, la fenêtre des résultats s'ouvrait aussi, par-dessus.
- **Comment le faire** : écouter l'évènement `hashchange` (comme pour le lien de comparaison), et ne pas ouvrir les
  résultats d'eux-mêmes quand une autre fenêtre est demandée par l'adresse. Dans le navigateur intégré, recharger
  vraiment (`location.reload()`) avant de conclure.
- **Comment le penser** : une adresse peut arriver de deux façons, au chargement ou pendant que la page vit. Tester
  les deux. Et un écran vérifié après une navigation doit d'abord prouver qu'il a bien été rechargé.

### Ce que l'hébergeur garde par défaut

- **Pourquoi** : la page de confidentialité devait dire ce que gardent les journaux de Cloudflare. Leur documentation
  (pages du 12 novembre 2026) : les « Workers Logs » sont **activés par défaut** sur un nouveau Worker, gardés 3 jours
  sur l'offre gratuite, et contiennent chaque requête.
- **Comment le faire** : les couper dans la configuration (`"observability": { "enabled": false }`), plutôt que de
  compter sur le réglage par défaut ; ne rien écrire dans la console. Noter ce qui n'a pas été vérifié (les
  statistiques agrégées de Cloudflare).
- **Comment le penser** : une promesse de confidentialité vaut ce que vaut le réglage par défaut le moins favorable.
  Écrire explicitement chaque réglage qui la soutient, même s'il semble déjà bon.

### La version de l'outil limite la date de compatibilité

- **Pourquoi** : `wrangler dev` refusait de démarrer : le Worker demandait les règles de Cloudflare du 1er novembre
  2026, et le moteur local de wrangler 4.155.0 (du 28 octobre) ne les connaissait pas.
- **Comment le faire** : une `compatibility_date` au plus égale à la date de la version de wrangler choisie.
- **Comment le penser** : choisir une version d'outil un peu ancienne (par prudence) engage tout ce qui en dépend.
  Quand on fixe une version, vérifier ce qu'elle limite.

### Un secret masqué qui en trahit un autre (la fusion de web.9.2)

- **Pourquoi** : à la fusion du serveur, la migration a échoué (« Could not route to /accounts/***/d1/database/***…,
  perhaps your object identifier is invalid »). L'identifiant de la base, pourtant écrit en clair dans
  `serveur/wrangler.jsonc`, apparaissait lui aussi en `***`.
- **Comment le faire** : GitHub remplace par `***` toute valeur égale à un secret, partout dans le journal. Une valeur
  publique masquée veut donc dire qu'un secret contient cette valeur : ici, `CLOUDFLARE_ACCOUNT_ID` contenait
  l'identifiant de la base (avec tirets) au lieu de celui du compte (32 caractères sans tirets). L'utilisateur a
  corrigé le secret ; `gh secret list` montre la nouvelle date ; `gh run rerun <n> --failed` relance la seule tâche
  échouée. La migration (`IF NOT EXISTS`) pouvait être rejouée sans risque.
- **Comment le penser** : on ne peut pas lire un secret, mais on peut raisonner sur ce que le masquage cache. Et
  avant d'enchaîner les fusions, regarder la première publication d'un nouveau service : ici, s'arrêter après #81 a
  évité de brancher le site sur un serveur absent.

## web.9.3.0 Le découpage des ligues et du classement public (le 15 novembre 2026)

Les décisions de web.9.3, sans code.

### Un code public ne cache rien

- **Pourquoi** : la décision 4 du 14 novembre voulait un classement public « protégé », la région du jour venant du
  serveur. Mais le dépôt est public : la suite des régions se calcule par n'importe qui à partir du code. Le serveur ne
  peut la cacher qu'en la tirant avec un secret, ce qui change les régions des jours à venir, et rend la partie du
  jour dépendante du serveur. Dit clairement, ce coût a fait revenir l'utilisateur sur la protection.
- **Comment le faire** : avant de promettre qu'une information est cachée, chercher tous les endroits où elle se
  trouve ou se calcule : le code de la page, le dépôt, les réponses du serveur, la sauvegarde du navigateur.
- **Comment le penser** : un secret n'existe que là où personne d'autre ne peut le lire ni le recalculer. En
  logiciel libre, tout ce qui est dans le code est public ; seul ce qui est hors du dépôt (une clé, une graine rangée
  dans les secrets) peut être secret.

### Des réponses justes une à une, fausses ensemble

- **Pourquoi** : « pseudo unique », « un seul appareil » et pas de récupération, chacune raisonnable, donnaient
  ensemble un joueur qui perd son profil en effaçant son navigateur, et ne peut même plus reprendre son pseudo, pris
  pour toujours. Et un pseudo, donnée personnelle, n'avait pas de durée de conservation.
- **Comment le faire** : après chaque lot de réponses, rejouer un parcours de joueur de bout en bout (créer, perdre,
  revenir, partir) avec toutes les décisions à la fois ; poser une question de plus pour chaque trou trouvé.
- **Comment le penser** : comme à web.9.2 (« anonyme, partie par partie »), les ennuis naissent aux croisements. Se
  demander : « que se passe-t-il quand ça tourne mal, avec tout ce qu'on vient de décider ? ».

## web.9.3 Les profils, la ligue et le classement public (le 15 novembre 2026)

Quatre PR empilées, écrites d'affilée : les profils (web.9.3.1), la ligue (web.9.3.2), le classement public et sa
modération (web.9.3.3), la confidentialité et les notes (web.9.3.4).

### Un « catch » trop large ment

- **Pourquoi** : à la création d'un profil, une erreur quelconque (ici, l'empreinte impossible à calculer dans le faux
  navigateur des tests) était prise pour une contrainte d'unicité, et le joueur aurait lu « Ce pseudo est déjà pris »
  sur une base vide.
- **Comment le faire** : ne mettre dans le `try` que l'instruction qui peut échouer pour la raison attendue
  (l'insertion), calculer le reste avant ; dans le `catch`, vérifier que c'est bien l'erreur attendue (« UNIQUE »),
  sinon la relancer (`throw erreur`).
- **Comment le penser** : un `catch` dit « je sais ce qui s'est passé ». Se demander : « quelles autres erreurs
  peuvent arriver ici, et que lirait le joueur pour chacune ? ».

### L'ordre des requêtes d'un même lot

- **Pourquoi** : créer une ligue, c'était « insérer la ligue », puis « quitter l'ancienne, entrer dans la nouvelle ».
  Le départ visait les ligues dont le joueur est créateur… y compris la toute nouvelle, et la base refusait de lui ôter
  son créateur.
- **Comment le faire** : un lot (`batch`) s'exécute dans l'ordre, chaque requête voyant l'effet des précédentes. Écrire
  l'ordre voulu en toutes lettres (« partir, puis créer, puis entrer »), et le tester sur une vraie base.
- **Comment le penser** : comme une transaction JDBC, tout passe ou rien ; mais à l'intérieur, l'ordre compte. Une
  requête générale (« les ligues de ce joueur ») attrape aussi ce qu'on vient d'ajouter.

### Un cache qui cache un fichier

- **Pourquoi** : la migration 0003 n'était pas appliquée dans les tests, sans erreur. `import.meta.glob` liste les
  fichiers à la construction, et Vitest garde ce résultat en cache (`node_modules/.vitest-cache`) sans savoir qu'un
  nouveau fichier le change. La CI, partie de zéro, n'aurait rien vu.
- **Comment le faire** : lister le dossier à chaque fois (`readdirSync`), depuis la racine du projet ; pour un doute
  sur le cache, lister ce que le test voit vraiment (ici, les tables de la base).
- **Comment le penser** : un résultat mis en cache doit dépendre de tout ce qui le change. Quand « ça marche en CI
  mais pas ici » ou l'inverse, soupçonner un cache.

### Prévenir toute la page, pas seulement les autres onglets

- **Pourquoi** : un profil créé dans la fenêtre d'invitation restait inconnu de cette fenêtre : chaque composant avait
  sa copie du profil, et l'évènement « storage » du navigateur ne prévient que les AUTRES onglets.
- **Comment le faire** : à chaque écriture, envoyer un évènement maison (`window.dispatchEvent(new Event(…))`), que
  chaque copie écoute, en plus de « storage ».
- **Comment le penser** : un état gardé en plusieurs exemplaires doit avoir un seul chemin d'écriture, qui prévient
  tout le monde. C'est le patron « observateur » de Java.

### Ce qui n'est montré qu'une fois ne doit pas disparaître avec son composant

- **Pourquoi** : dans la fenêtre d'invitation, le bloc du profil disparaissait dès le profil créé, et avec lui le code
  de secours, montré une seule fois. Puis le message de bienvenue remplaçait toute la fenêtre. Les tests ne le
  voyaient pas : ils ne cherchaient pas le code après coup.
- **Comment le faire** : garder le composant affiché tant que son information compte (`profilCreeIci`), et remplacer
  le bouton plutôt que la fenêtre ; ajouter au test la vérification « le code est toujours là après la suite ».
- **Comment le penser** : pour une information unique (un code, un mot de passe provisoire), se demander : « qu'est-ce
  qui pourrait la faire disparaître avant que le joueur l'ait notée ? ».

### Regarder à la taille du téléphone, avec de vraies données

- **Pourquoi** : le tableau du classement passait les tests et axe, mais à 375 pixels, avec le drapeau « Signaler »,
  la colonne des pseudos devenait si étroite que « Loutre bretonne » se coupait au milieu des mots.
- **Comment le faire** : remplir la base locale avec des pseudos réalistes (longs, accentués), regarder chaque écran
  à 375 pixels, en clair et en sombre. Ici, la moyenne est passée sous le pseudo : une colonne de moins.
- **Comment le penser** : les tests vérifient le contenu, pas la place qu'il prend. Un tableau se juge à sa ligne la
  plus longue, sur le plus petit écran.

### Vérifier qu'une donnée est arrivée, et fusionner une pile qui publie (la fusion de web.9.3)

- **Pourquoi** : avant la fusion, l'utilisateur voulait savoir si ses parties arrivaient bien au serveur, sans
  attendre la mise en ligne. Puis chaque fusion de la pile publiait le serveur avec une nouvelle migration (0002,
  0003, 0004) : une migration ratée au milieu aurait laissé le code d'une étape sans ses tables.
- **Comment le faire** : le serveur local (`npm run dev` dans `serveur/`) a sa propre base ; on la lit directement,
  par exemple `npx wrangler d1 execute francle --local --command "SELECT …"` (`--remote` pour la vraie base, ou la
  console D1 du tableau de bord de Cloudflare). L'onglet Réseau (F12) montre l'envoi et la réponse du serveur. Pour
  la pile : fusionner une PR, attendre la tâche `publier-serveur` de `main` et lire dans son journal la migration
  marquée ✅, puis seulement reposer et fusionner la suivante.
- **Comment le penser** : se demander où la donnée doit arriver, et l'y lire sans passer par le site : un affichage
  peut se tromper sans rien montrer. Quand chaque fusion change la production, une pile se fusionne à la vitesse de
  sa publication, pas à celle des clics.

## web.9.4 Les corrections du 16 novembre 2026

Une analyse des bugs et de l'interface (web.9.4.0, les notes), puis trois PR empilées : les pseudos (web.9.4.1), le
classement (web.9.4.2), la ligue et l'invitation (web.9.4.3).

### Un filtre se teste aussi sur ce qui doit passer

- **Pourquoi** : « Dominique », « Véronique », « Badminton » étaient refusés comme pseudos. Les mots interdits de plus
  de 4 lettres sont cherchés n'importe où, et « nique » se cache dans Domi**nique**, « admin » dans b**admin**ton. Les
  tests ne vérifiaient que des mots grossiers, refusés comme prévu.
- **Comment le faire** : passer une liste de mots courants dans la fonction (ici, une quarantaine de prénoms et de
  mots, lancés dans Node : `import('./src/domaine/pseudo.ts')`), relever les refus injustes, puis en faire un test
  « accepte les mots courants ». Pour corriger : une liste d'exceptions effacées du pseudo AVANT la recherche,
  remplacées par « | » pour que deux morceaux recollés ne forment pas un mot refusé.
- **Comment le penser** : un filtre a deux erreurs possibles, laisser passer le mauvais et refuser le bon. Se
  demander : « qu'est-ce qui doit **passer** ? », pas seulement « qu'est-ce qui doit être refusé ? ». Choisir entre une
  règle plus souple et une liste d'exceptions, c'est choisir laquelle des deux erreurs on préfère : ici, peu de
  modération, donc un filtre strict et des exceptions.

### Le cache du navigateur ne connaît que l'adresse

- **Pourquoi** : juste après avoir créé son profil, le joueur ne se voyait pas dans le classement public pendant une
  minute. Le serveur répondait `Cache-Control: private, max-age=60` : le navigateur gardait la réponse pour cette
  adresse, et la rendait même quand la demande portait un autre code secret. Les tests ne pouvaient pas le voir :
  jsdom n'a pas de cache HTTP.
- **Comment le faire** : dans la page, comparer `fetch(adresse, { cache: 'no-store' })` et `fetch(adresse)` : deux
  réponses différentes trahissent un cache. Pour une réponse qui dépend de qui demande, ou qui doit être à jour,
  `cache: 'no-store'` côté site et `Cache-Control: no-store` côté serveur ; sinon `Vary` doit nommer chaque en-tête
  dont la réponse dépend (`Vary: Origin, Authorization`).
- **Comment le penser** : un cache se demande « de quoi dépend cette réponse ? ». Si la réponse est « de l'adresse et
  d'autre chose », le cache doit le savoir, ou ne pas garder la réponse. C'est le même principe qu'une clé de
  `HashMap` Java : tout ce qui distingue deux valeurs doit être dans la clé.

### Trois états ne se fondent pas en deux

- **Pourquoi** : dans la fenêtre d'invitation, `setActuelle(ligue ?? null)` confondait « le serveur ne répond pas » et
  « pas de ligue », et « Rejoindre » s'affichait avant la réponse. Un joueur pouvait quitter sa ligue sans avoir lu
  l'avertissement.
- **Comment le faire** : garder un état par cas (`undefined` : on attend ; `null` : pas de ligue ;
  `'injoignable'` ; les infos), n'afficher le bouton qu'une fois la réponse reçue, et le faire parler lui-même
  (« Quitter « Le bureau » et rejoindre »). Un test simule le serveur muet sur cette seule adresse.
- **Comment le penser** : `??` et `||` effacent une différence. Avant de les écrire, se demander : « les deux cas
  doivent-ils vraiment se comporter pareil ? ». Une action qui détruit quelque chose attend de savoir ce qu'elle
  détruit.

### Une action qui défait ce que d'autres ont fait se confirme

- **Pourquoi** : « Retirer Tom », « Changer le code » (qui casse tous les liens envoyés) et « Signaler » agissaient en un
  clic, alors que « Quitter la ligue » demandait déjà une confirmation. Sur téléphone, un doigt qui glisse suffit.
- **Comment le faire** : un seul composant `Confirmer` (la question, « Oui, … », « Non »), affiché sur place à la place
  du bouton, et un seul état : l'action qui attend (`'quitter' | 'code' | Membre`). Pour un tableau trop étroit, une
  ligne de plus sous la ligne du joueur (`colSpan`).
- **Comment le penser** : se demander pour chaque bouton « que perd quelqu'un si je clique par erreur, et qui ? ».
  Quand la réponse est « un ami, ou un lien déjà envoyé », une confirmation. Une seconde fenêtre par-dessus la
  première se fermerait dans le désordre (web.7.18) : la confirmation reste dans la fenêtre.

### Un évènement de la page plutôt qu'une fonction sur quatre étages

- **Pourquoi** : le bouton « Créer mon profil » est dans l'onglet Classement, dans la fenêtre des statistiques, dans la
  partie du jour ; la fenêtre des réglages est gardée par `App`. Passer une fonction `onOuvrirProfil` à travers
  quatre composants qui n'en ont que faire (le « prop drilling ») les aurait tous changés.
- **Comment le faire** : `ouvrirProfil()` envoie un évènement maison (`window.dispatchEvent(new Event(…))`), qu'`App`
  écoute pour fermer les fenêtres ouvertes et ouvrir les réglages sur le profil. Le champ du pseudo reçoit le focus
  dans un `setTimeout` : l'effet d'un composant passe avant celui de la fenêtre qui le contient, et une fenêtre pas
  encore ouverte ne peut pas recevoir le focus. D'abord écrit avec `requestAnimationFrame`, qui passait les tests mais
  ne venait jamais dans le navigateur intégré au panneau caché : une page qui ne se dessine pas n'a pas d'« image
  suivante ».
- **Comment le penser** : c'est le même patron « observateur » que l'évènement du profil (web.9.3). Pour « attendre
  qu'autre chose soit fait », choisir le moyen qui dépend de cette chose (ici, la fin du rendu), pas de l'affichage.

### Deux classes Tailwind pour la même propriété : l'attribut ne décide pas

- **Pourquoi** : en mode téléphone, « Oui, retirer » était bleu, pas rouge. Le bouton portait
  `bg-francle-fonce … bg-danger` : la dernière classe écrite semblait devoir gagner. Mais le navigateur ne lit pas
  l'ordre des classes dans l'attribut : entre deux règles CSS de même force, gagne celle qui vient en dernier **dans la
  feuille de style**, et Tailwind y a rangé `bg-francle-fonce` après `bg-danger`. « Oui, quitter » et « Oui,
  supprimer » étaient bleus depuis web.9.3 ; aucun test ne regarde une couleur.
- **Comment le faire** : dans la page, `getComputedStyle(bouton).backgroundColor` donne la couleur vraiment appliquée.
  Pour corriger, ne jamais poser deux classes de la même propriété : une forme commune (`FORME_BOUTON`), puis une
  couleur chacun (`BOUTON`, `BOUTON_DANGER`).
- **Comment le penser** : comme deux méthodes qui se surchargent en Java, c'est une règle du langage qui choisit, pas
  l'ordre où on les a écrites à l'appel. Une capture au vrai format (ici, le navigateur en mode téléphone) voit ce que
  les tests ne voient pas : la couleur, l'alignement, ce qui tombe sous le bord de l'écran.

### Un test qui passe sur le PC et échoue en CI : une course

- **Pourquoi** : la CI de la PR #94 a échoué sur un test du profil qui passait six fois de suite sur le PC. Le test
  attendait que les parties arrivent au serveur de test, puis cherchait tout de suite le bouton « Supprimer mon
  profil ». Deux choses se faisaient en parallèle (l'envoi des parties, le nouvel affichage de React), et sur la
  machine plus lente de la CI l'envoi gagnait.
- **Comment le faire** : lire dans le journal de la CI (`gh run view <n> --log-failed`) la page que Testing Library
  affiche au moment de l'échec : ici, encore le formulaire de création, donc un affichage en retard et non un bouton
  absent. Puis chercher l'élément avec `findBy…` (qui réessaie jusqu'à une seconde) plutôt que `getBy…` (une seule
  fois), dès qu'il dépend d'une chose asynchrone.
- **Comment le penser** : « attendre A » ne garantit pas « B est fait », même si B part avant A. Dans un test, attendre
  directement ce qu'on va utiliser. C'est le `Thread.sleep` contre `CountDownLatch` de Java : on attend le signal de
  la chose elle-même.

## web.9.6 Les corrections du 21 novembre 2026

### Un checkup redemandé : d'abord « qu'est-ce qui a changé ? »

- **Pourquoi** : le checkup du 18 novembre avait grossi jusqu'à sept PR de détails, toutes fermées. Le 21, le code
  n'avait pas bougé depuis : refaire une chasse complète aurait retrouvé les mêmes points, ou en aurait inventé de
  plus pointus.
- **Comment le faire** : `git log --oneline -5` et les dates des commits disent ce qui a changé ; puis vérifier dans le
  code chaque constat en attente (`grep` de la règle manquante, lecture de la fonction en cause), et en mesurer un dans
  le navigateur s'il dépend de l'affichage.
- **Comment le penser** : un checkup sert les vrais joueurs. Sans changement, la bonne réponse est « rien de nouveau,
  et voici ce qui attend toujours », en un seul lot.

### Redemander à l'ouverture, sans effacer ce qu'on montre

- **Pourquoi** : le classement n'était redemandé que si sa clé changeait (le mois, les membres). La fenêtre fermée
  garde ses composants dans la page (un `<dialog>` fermé n'est pas retiré) : rouverte, elle montrait le classement de
  la première demande, sans la partie qu'on venait de jouer.
- **Comment le faire** : un contexte React, `FenetreOuverte` (`panneau.ts`), que `Fenetre` donne à son contenu ;
  `useClassement` le lit et le met dans les dépendances de son effet. L'effet se relance aussi à chaque évènement
  `francle-parties-au-profil`, envoyé par `envoi.ts` quand le serveur a reçu des parties. La réponse gardée porte sa
  clé : pendant la nouvelle demande, la clé est toujours la bonne, donc l'ancien classement reste à l'écran. Dans le
  test, le faux `fetch` attend une promesse qu'on résout à la main : de quoi voir l'écran **pendant** la demande, sans
  quoi la réponse arrive avant même qu'on regarde.
- **Comment le penser** : distinguer « ce qu'on demande » (la clé) de « quand on le redemande » (l'ouverture,
  l'arrivée de données). Changer la clé efface l'écran ; redemander à clé égale le met à jour sans à-coup. En Java, la
  différence entre vider un cache et le rafraîchir en arrière-plan.

### Les contrastes élevés de Windows : les couleurs du système

- **Pourquoi** : dans ce mode, le système remplace les couleurs de fond par la sienne. L'interrupteur n'était dessiné
  que par des fonds (le rail, le rond) : tout disparaissait, et on ne savait plus si Rotation était activée.
- **Comment le faire** : la variante Tailwind `forced-colors:` (la requête `@media (forced-colors: active)`), avec
  `forced-color-adjust: none` pour garder nos couleurs, prises parmi celles du système : `Canvas`, `CanvasText`,
  `Highlight`, `HighlightText`, qui suivent le thème de contraste choisi. Pour l'essayer sur le PC : Paramètres >
  Accessibilité > Thèmes de contraste. Pour le vérifier par script, copier les règles hors de leur `@media` dans une
  balise `<style>`, puis `getComputedStyle`.
- **Comment le penser** : tout ce qui n'est dit que par une couleur de fond disparaît dans ce mode ; un état (activé,
  choisi) doit aussi se voir par une forme, une bordure ou la couleur de sélection du système.

### Une animation bloquée dans un panneau caché

- **Pourquoi** : la première mesure donnait un interrupteur coché… gris. Le panneau du navigateur intégré était caché,
  la page ne se dessinait pas, et la transition de couleur (`transition-colors`) restait à son début.
- **Comment le faire** : ajouter `*,*::after{transition:none!important}` avant de mesurer, ou montrer le panneau.
- **Comment le penser** : une mesure surprenante dans un navigateur automatisé : se demander d'abord si la page est
  vraiment affichée (animations, `requestAnimationFrame`), avant de soupçonner le code.

### Le clavier du téléphone se choisit par `inputmode`

- **Pourquoi** : la question du numéro (outre-mer, 971 à 976) ouvrait le clavier des lettres sur téléphone ; il
  fallait basculer sur les chiffres à chaque fois, environ un jour sur quatre.
- **Comment le faire** : `inputMode="numeric"` sur le champ (en HTML, l'attribut `inputmode`). Pour le repérer :
  `document.activeElement.inputMode` dans la console, sur le champ concerné. Ne pas prendre `type="number"` : il
  ajoute des flèches, accepte « 1e3 », et rend une valeur vide pour une saisie qui n'est pas un nombre.
- **Comment le penser** : sur téléphone, le clavier fait partie de l'interface. Pour chaque champ, se demander ce
  qu'on y tape (chiffres, e-mail, adresse) et le dire au navigateur (`inputmode`, `enterkeyhint`, `autocomplete`).

### Un test sur téléphone : trier par l'impact

- **Pourquoi** : une passe de tests trouve toujours quelque chose ; le 18 novembre, cela avait donné sept PR de
  détails, toutes fermées.
- **Comment le faire** : jouer les vrais parcours (première visite, partie, bonus, résultats, profil, invitation) en
  mode téléphone, avec le serveur en local (`.claude/launch.json` : `serveur-local` et `site-serveur-local`, le site
  sur le port 5173, le seul que le serveur local accepte). Puis, pour chaque constat : combien de joueurs, combien de
  fois, sur quelle action ?
- **Comment le penser** : le clavier du numéro touche tous les joueurs sur téléphone, un jour sur quatre : à faire.
  Un pluriel anglais ne touche que quelques membres de ligue en anglais : à faire seulement si on le demande.

## web.9.7 Les améliorations du 28 novembre 2026

### Les chiffres des joueurs, pour regarder le jeu avec leurs yeux

- **Pourquoi** : un checkup lu seulement dans le code trouve des cas limites. Les chiffres publics du serveur disent
  ce que vivent les vrais joueurs : deux joueurs fidèles, chaque jour ; l'Auvergne-Rhône-Alpes, la région la plus dure
  (4,75 essais) ; personne au-dessus de 8 points, parce que 9 et 10 demandaient un mode difficile.
- **Comment le faire** : `curl https://chiffres.francle.workers.dev/chiffres/<jour>` pour chaque jour, puis un petit
  script Node qui importe `regionDuNumero` pour relier chaque jour à sa région, et compare les régions entre elles.
- **Comment le penser** : un nombre qui surprend (deux joueurs à 6 essais avec l'indice « Lyon » sous les yeux, un
  maximum jamais atteint) est une question à poser au jeu : l'indice trompe-t-il ? la règle est-elle atteignable ?
  C'est de là que sont venus le nouvel indice et le nouveau barème.

### Changer une règle, c'est aussi changer les données déjà rangées

- **Pourquoi** : le site recalcule les points à chaque affichage, à partir de l'historique : le nouveau barème s'y
  applique tout seul. Le serveur, lui, range les points dans sa base à l'arrivée de chaque partie. Sans recalcul, le
  classement aurait mélangé deux barèmes.
- **Comment le faire** : chercher où un résultat calculé est **stocké** (`grep -n "points" serveur/src/*.ts` : les
  `INSERT … points`), et s'il peut être recalculé depuis ce qui est stocké à côté (ici, la partie entière, en JSON).
  Le calcul du bonus rejoue les réponses une à une : pas faisable en SQL seul, d'où un script qui reprend le code du
  jeu (`serveur/src/recalculer.ts`).
- **Comment le penser** : une valeur dérivée gardée en base est un cache. Avant de changer la règle qui la produit,
  se demander : où est-elle gardée ? Qui la relit ? Comment la remettre à jour ? En Java, c'est la même chose qu'un
  champ calculé persisté par JPA : changer le calcul ne change pas les lignes déjà écrites.

### Une opération qui ne doit se faire qu'une fois : un témoin

- **Pourquoi** : le recalcul passe par la CI, qui tourne à chaque fusion. L'utilisateur voulait qu'il se fasse une
  seule fois, pas à chaque publication.
- **Comment le faire** : une table `recalculs` (migration 0005) ; le script y cherche son nom avant tout, et l'y
  écrit avec ses mises à jour. Le nom étant la clé primaire, un second témoin serait même refusé par la base. Puis
  l'étape est retirée du workflow dans la PR de notes suivante. Essayé en local d'abord : `node src/recalculer.ts
  --local --essai` (compte sans écrire), puis sans `--essai`, puis une seconde fois (« déjà fait : rien à faire »).
- **Comment le penser** : c'est le principe des migrations (wrangler garde la liste de celles déjà appliquées dans
  `d1_migrations`) : rendre une opération **idempotente**, c'est-à-dire sans effet si on la refait. Deux protections
  valent mieux qu'une : le témoin dans la base, et l'étape retirée du code.

### Écrire sans écraser une donnée plus récente

- **Pourquoi** : entre la lecture d'une partie et l'écriture de ses nouveaux points, un joueur peut la renvoyer (son
  bonus fini). Le nouveau Worker range alors les bons points, que l'ancienne lecture écraserait.
- **Comment le faire** : `UPDATE … SET points = 7 WHERE tirage = '…' AND partie = '<la partie lue>'` : si la partie a
  changé, la condition ne trouve plus la ligne, et rien n'est écrit. Un test le vérifie en changeant la ligne entre le
  calcul et l'écriture.
- **Comment le penser** : c'est le « verrouillage optimiste » (en Java, `@Version` de JPA) : on ne verrouille rien,
  on vérifie au moment d'écrire que la donnée est toujours celle qu'on a lue.

### Node lit le TypeScript, mais pas un JSON sans le dire

- **Pourquoi** : pour lancer les règles du jeu hors de Vite (le script de recalcul), Node refusait
  `import donnees from './departements.json'` : « needs an import attribute of type: json ».
- **Comment le faire** : `import donnees from './departements.json' with { type: 'json' }`. Vite, Vitest, wrangler et
  TypeScript le comprennent aussi : rien d'autre à changer.
- **Comment le penser** : un « bundler » (Vite) est plus permissif que le moteur nu (Node, le navigateur). Écrire le
  code comme le moteur nu l'exige le rend utilisable partout.

### Retenir un choix du joueur : une commodité, pas une donnée

- **Pourquoi** : la fenêtre des résultats rouvrait toujours sur « Résumé » et « Ma ligue » ; un joueur qui suit le
  classement chaque jour devait le chercher au bas de la fenêtre.
- **Comment le faire** : `vues.ts` garde l'onglet et la vue dans `localStorage`, chaque lecture et écriture dans un
  `try … catch` (navigation privée, stockage refusé) ; une valeur inconnue est ignorée. Sans choix retenu, « Public »
  pour un joueur sans ligue, dès que le serveur l'a dit, sauf si le joueur a déjà choisi pendant la visite (un
  `useRef`, pour ne pas changer la vue sous ses doigts).
- **Comment le penser** : ce qui se perd sans gravité (un onglet) peut aller dans le navigateur ; ce qui compte (les
  parties, les points) a sa vraie place, ici la sauvegarde et le serveur. Et une vue choisie automatiquement ne doit
  jamais contredire un choix que le joueur vient de faire.

### Relire la règle validée, pas son résumé

- **Pourquoi** : le tableau validé disait « 8, 7, 6, 5, 4, 3 points de 1 à 6 essais », et j'ai d'abord écrit
  « 8 − n », qui donne 7 au premier essai. Le test « 10 points en mode classique » l'a attrapé (9 au lieu de 10).
- **Comment le faire** : écrire le test à partir des valeurs validées (le tableau), pas à partir de la formule qu'on
  vient d'écrire ; un cas aux deux bornes (1 essai, 6 essais) suffit à départager.
- **Comment le penser** : une formule est un résumé ; les exemples validés font foi. Un test qui recopie la formule ne
  prouve rien.

## web.9.7.1 et web.9.7.2 La CI bloquée, puis l'étape unique retirée (28 et 29 novembre 2026)

### Un évènement perdu ne se rejoue pas : prévoir un bouton

- **Pourquoi** : pendant la suspension du compte par GitHub, la PR #107 et sa fusion n'ont lancé aucune CI, et GitHub
  ne rejoue pas ces évènements une fois le compte rétabli. Sans déclencheur manuel, il aurait fallu un commit factice
  sur `main` pour publier.
- **Comment le faire** : `workflow_dispatch:` dans `on:` ; les tâches qui publient testent `github.event_name` et
  `github.ref == 'refs/heads/main'`, pour qu'un lancement à la main sur une branche vérifie sans rien publier. Puis
  `gh workflow run CI --ref main` (ou l'onglet Actions > « Run workflow »). « HTTP 422: Actions has been disabled for
  this user » veut dire que le blocage est au niveau du compte : rien à corriger dans le dépôt.
- **Comment le penser** : une CI qui ne part que sur des évènements dépend de leur livraison ; un bouton manuel est
  une roue de secours qui ne coûte rien. Le tester sur une branche (où il ne publie rien) avant d'en avoir besoin.

### Une étape unique se retire après avoir lu sa preuve

- **Pourquoi** : le recalcul ne devait se faire qu'une fois. Le témoin de la base l'empêche de se refaire, mais une
  étape qui tourne à chaque publication pour dire « déjà fait » reste une porte ouverte (et une lecture de la base à
  chaque fois) pour rien.
- **Comment le faire** : fusionner, lire le journal de la CI (« Recalcul « bareme-web-9-7 » fait : 172 parties
  recalculées »), vérifier le résultat de l'extérieur (le classement public), puis seulement retirer l'étape dans la
  PR suivante. Le script reste dans le dépôt, inerte, pour un futur changement de barème.
- **Comment le penser** : deux protections valent mieux qu'une : le témoin protège si l'étape tourne encore, le
  retrait de l'étape protège si le témoin disparaissait. Et on retire l'échafaudage après avoir vu la preuve, pas
  avant.

## web.9.7.3 Un refus qui arrive en retard

### Un test instable peut cacher un vrai défaut

- **Pourquoi** : un test qui échoue une fois sur la CI et jamais sur le PC, on est tenté de le relancer et d'oublier.
  Ici, il montrait un défaut que des joueurs pouvaient rencontrer : un profil tout juste retrouvé, oublié aussitôt.
- **Comment le faire** : lire ce que le test a vraiment vu (la ligne encore dans la base, alors que l'écran disait
  « supprimé ») ; chercher tous les chemins qui mènent à cet écran (ici, `perdreProfil`, pas seulement la
  suppression) ; puis écrire un petit test qui provoque exprès le cas soupçonné, et vérifier qu'il échoue sans le
  correctif. Ralentir le serveur au hasard n'avait rien montré : c'est la lecture du code qui a trouvé.
- **Comment le penser** : un test « instable » est souvent un test qui dit vrai de temps en temps. Avant de relancer,
  se demander ce qui devrait être impossible dans ce qu'il a vu.

### Une réponse décrit le monde au moment de la question

- **Pourquoi** : `perdreProfil()` oubliait le profil rangé MAINTENANT, à cause d'un refus portant sur le code d'AVANT
  (« Retrouver mon profil » en donne un nouveau).
- **Comment le faire** : passer à la réaction ce sur quoi la question portait (le profil de la requête), et ne réagir
  que si c'est encore la situation actuelle (le même code). C'est comme en Java un « compare-and-set » : on n'écrit
  que si la valeur est encore celle qu'on a lue.
- **Comment le penser** : avec une réponse asynchrone (`await`, `fetch`), se demander : « et si le monde avait changé
  entre la question et la réponse ? ». C'est la même idée que le recalcul de web.9.7 (« WHERE partie = ce qu'on a
  lu »).

## web.9.7.4 Retirer un outil qui a servi

### Un outil d'une fois quitte le dépôt, pas l'histoire

- **Pourquoi** : le script du recalcul n'avait plus rien à faire (son étape retirée de la CI, son témoin dans la base).
  Gardé, il restait du code à lire, à tester et à maintenir à chaque changement du barème, pour rien.
- **Comment le faire** : `git rm` du script, de ce qu'il était seul à utiliser (`recalcul.ts`) et de ses tests ;
  chercher son nom partout (`grep -rn recalculer`) pour corriger les commentaires qui y renvoient ; ne pas toucher à la
  migration 0005, déjà appliquée sur la vraie base. Pour le retrouver un jour : `git show web-9.7:serveur/src/recalculer.ts`.
- **Comment le penser** : git est la mémoire ; le dépôt, c'est ce qui sert aujourd'hui. Une migration, elle, est
  l'histoire de la base : on n'en retire jamais une qui a tourné.
