# Chapitre 5 — Jouer avec npm

[← Synthèse](README.md) · 43 constats : 1 P1, 26 P2, 16 P3

> Environ la moitié du chapitre tient : la progression, les scripts npm, la version sémantique et npm version restent justes, et les cinq exemples ainsi que `npm test` et `npm start` passent sous Node 26. Presque toutes les sorties de terminal sont en revanche périmées, et quatre défauts existaient déjà ou piègent le lecteur : une commande non résolue, trois JSON invalides, une erreur ESLint attribuée à npm et une démonstration lodash qui ne donne plus le résultat annoncé. Se réécrivent : audit, publish, erreurs d'installation, peerDependencies, package-lock, npm config, Yarn ; Bower disparaît. L'idée directrice est de passer de « comment installer un module » à « faut-il l'installer, et comment vérifier ce qu'on installe », parce que les attaques de 2025-2026 et les modules suggérés par des IA ont changé l'enjeu. Décision à prendre d'abord : écrire pour npm 11, livré avec Node 26, en signalant ce que npm 12 (déjà `latest`) refuse par défaut.

## Ce qui tient, à ne pas toucher

- Le fil pas à pas du début : npm init, installer cowsay, l'utiliser, le désinstaller, constater l'erreur, réinstaller (l. 87-431). La séquence marche telle quelle sous Node 26, seules les sorties changent.
- L'apprentissage des versions par allers-retours sur lodash (l. 434-552) et l'exercice outdated/update (l. 622-692) : la méthode est bonne, une seule étape est à corriger (CH05-04).
- La comparaison raisonnée de trois modules, avec un « je » qui doute et justifie son choix (l. 253-334). C'est précisément la compétence qui manque quand une IA propose les modules.
- La section scripts npm (l. 896-1224) : start, test, run, pré/post-scripts et conventions personnelles build/lint/watch/deploy. Tout fonctionne avec npm 11.
- L'explication de la version sémantique (l. 572-597) et l'avis de ne pas courir après chaque majeure.
- npm version et ses scripts preversion/version/postversion (l. 1837-1884) : vérifié avec npm 11, à garder tel quel.
- Le format « Questions et mystères » avec avantages et inconvénients (l. 1886-2140) : garder la forme, changer les questions. La réponse sur node_modules à ne pas versionner reste juste.
- La recommandation de `npm publish --dry-run` avant toute publication (l. 1743-1748) et celle de publier depuis une intégration continue (l. 1805-1809), toujours d'actualité sur le fond.
- La distinction de départ entre npm exécutable, registre et module (l. 59-68).

## P1 — le lecteur est bloqué ou exposé

### CH05-01 · Attribut AsciiDoc non résolu : la commande affichée n'est pas copiable

`maintenance` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:406
- **Constat** : Le bloc utilise `{chapter-id}` alors que l'attribut défini en tête de fichier est `:chapterId:` (l. 2). Le lecteur voit littéralement « cd $(nodebook dir {chapter-id} --root) », juste avant un `rm -rf node_modules`.
- **Action** : Remplacer `{chapter-id}` par `{chapterId}` (seule occurrence du dépôt). Ajouter `--failure-level=WARN` ou un test qui cherche `{[a-z-]+}` dans le HTML produit.
- **Preuve** (exécuté) : grep dans scratchpad/repo26/dist/chapter-05/index.html:1408 -> « cd $(nodebook dir {chapter-id} --root) » ; grep -rn '{chapter-id}' *.adoc -> 1 seule occurrence.

## P2 — le lecteur est trompé ou lit du périmé

### CH05-04 · La démonstration lodash ne produit plus le résultat expliqué

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:478-552
- **Constat** : Le texte annonce qu'après `npm install lodash@2.2`, `npm install lodash` installe la 2.4.2 et que package.json contient `^2.4.2`. npm 11 enregistre `"lodash": "2.2"` et reste en 2.2.1. L'explication (« Quelque chose d'inattendu s'est produit ») tombe à plat.
- **Action** : Remplacer l'étape par `npm install lodash@2.2.0` : npm enregistre `^2.2.0`, puis `npm install lodash` donne bien 2.4.2 et `^2.4.2` (séquence vérifiée). Mettre `:lodashVersion:` à 4.18.1.
- **Preuve** (exécuté) : Séquence rejouée avec npm 11.21.3 : lodash@2.2 -> package.json « 2.2 », `npm install lodash` -> up to date, npm ls = 2.2.1. Variante lodash@2.2.0 -> « ^2.2.0 » puis « ^2.4.2 », npm ls = 2.4.2.

### CH05-05 · Les sorties de npm install ne montrent plus la version installée

`régression` · taille M · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:149-152, 367-369, 408-410, 450-451, 458-459, 471-472, 479-482, 511-512, 543-544, 655-658, 681-682, 718-720, 733-735, 754-756, 784-785, 840-841, 1515-1519
- **Constat** : Dix-sept lignes `+ module@version` servent de preuve au lecteur ; npm 11 ne les affiche plus. Il écrit « added 41 packages, and audited 42 packages in 1s / 3 packages are looking for funding / found 0 vulnerabilities ». `cowsay` amène 41 paquets et non 10.
- **Action** : Regénérer toutes les sorties et faire suivre les étapes de version d'un `npm ls lodash`. Expliquer « looking for funding » (`npm fund`). Écrire un petit script qui rejoue les commandes du chapitre et capture les sorties, pour ne pas refaire ce travail à la main à chaque version.
- **Preuve** (exécuté) : `npm install cowsay`, `lodash@3.0.0`, `lodash@3`, `lodash@latest`, `npm uninstall cowsay` exécutés avec npm 11.21.3 : aucune ligne `+`. grep '^+ ' index.adoc -> 17 lignes.

### CH05-06 · Installer le chapitre affiche 21 vulnérabilités dont 8 critiques, et un avertissement de moteur

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-05/package.json:14-31 ; chapter-05/package-lock.json:4 ; chapter-05/.eslintrc.yaml ; index.adoc:404-411
- **Constat** : Le texte promet « found 0 vulnerabilities ». Le lecteur obtient « old lockfile », EBADENGINE (`node: ^10.0.0`), sept dépréciations et 21 vulnérabilités, dont 5 dans les dépendances de production (cowsay ≤1.4.0 via optimist). `npm test` et `npm start` marchent toutefois sous Node 26.
- **À corriger dans ce constat** : Les 5 failles des dépendances de production ne viennent pas toutes de cowsay : `npm audit --omit=dev` liste ansi-regex, lodash 4.17.11 (critique, dépendance directe du chapitre), minimist, optimist et cowsay. Ajouter lodash 4.18.1 à la montée de version. `npm test` ne marche que dans le dépôt complet : isolé, le chapitre perd l'`eslintConfig` du package.json racine et le lint échoue.
- **Action** : Monter cowsay 1.6, micro 10, mocha 12 et `engines.node` à >=26, regénérer le lockfile en v3. ESLint 10 exige de remplacer `.eslintrc.yaml` par `eslint.config.js` (config racine comprise). Corriger `main`, qui pointe vers `examples/index.js`, un fichier absent, et que le livre affiche l. 114.
- **Preuve** (exécuté) : `npm ci` (npm 11.21.3) -> « 21 vulnerabilities (5 low, 1 moderate, 7 high, 8 critical) ». `npm test` dans repo26 : code 0. Montée testée : micro 10.0.2 et mocha 12.0.3 passent, eslint 10.17.0 -> « couldn't find an eslint.config.* file ».

### CH05-07 · L'encadré annonce Node v10 et npm v6 comme « versions stables recommandées en 2026 »

`régression` · taille XS · contre-vérifié, confirmé · #269

- **Où** : chapter-05/index.adoc:5-12, 57 ; docs/tip-versions.adoc
- **Constat** : L'année vient de `{docyear}` et suit la date de build, alors que les versions sont figées. Chaque reconstruction du site produit une affirmation fausse.
- **Action** : Mettre à jour les attributs l. 5-12 (Node 26, npm 11, 11.21.3, versions des modules) et remplacer `{docyear}` par une année écrite en dur à côté des versions, dans un seul fichier d'attributs partagé.
- **Preuve** (exécuté) : dist/chapter-05/index.html:799-801 -> « versions Node v10 et npm v6. Ce sont les versions stables recommandées en 2026. »
- **Recoupe** : OUTIL-23, CH01-02-19, WEB-4

### CH05-08 · Section npm audit : rapport, base d'avis et consigne de correction périmés

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:1500-1560
- **Constat** : Le tableau encadré, le lien nodesecurity.io et la gravité « Low » n'existent plus. lodash 3 est classé « critical » avec cinq avis GitHub (GHSA). Le texte dit que « les mises à jour majeures sont toujours manuelles », alors que npm propose maintenant `npm audit fix --force`, qui les applique.
- **À corriger dans ce constat** : Le tableau encadré et les liens nodesecurity.io ont disparu (avis servis par GitHub depuis octobre 2021) ; lodash 3 est passé de Low à critical, mais le niveau « low » existe toujours. « Les mises à jour majeures sont toujours manuelles » était déjà inexact avec npm 6 : `--force` les applique. La nouveauté est que npm 11 propose cette commande dans sa sortie, d'où l'intérêt d'une mise en garde.
- **Action** : Refaire la sortie et expliquer la gravité, l'avis GHSA et le chemin. Mettre en garde contre `--force` que npm affiche en toutes lettres. Montrer `npm audit --omit=dev` pour trier le bruit et citer `npm audit signatures`.
- **Preuve** (exécuté) : `npm install lodash@3 && npm audit` (npm 11.21.3) -> « lodash &lt;=4.17.20 Severity: critical ... GHSA-fvqr-27wr-82fm ... Will install lodash@4.18.1, which is a breaking change ». nodesecurity.io injoignable d'ici (proxy), état non vérifié.

### CH05-09 · « Toutes les sections de package.json » ne sont plus des variables d'environnement

`régression` · taille XS · contre-vérifié, confirmé · #450

- **Où** : chapter-05/index.adoc:1143-1167
- **Constat** : Depuis npm 7, seuls `name`, `version`, `bin`, `engines`, `config` et `npm_package_json` sont exposés ; description, homepage ou license ont disparu. L'exemple `$npm_package_config_port` marche encore, mais pas sous Windows (cmd attend `%...%`).
- **Action** : Corriger la phrase et lister les champs restants. Faire lire la valeur dans le code avec `process.env.npm_package_config_port`, ce qui règle Windows (#450). Mentionner que `node --run` n'expose aucune de ces variables.
- **Preuve** (exécuté) : Même package.json exécuté avec npm 6 (17 variables) et npm 11 (name, version, bin, engines, config, json). `node --run port` -> undefined. Doc npm 11 scripts.md:289 « In npm 7 and later, most package.json fields are no longer provided ».

### CH05-10 · Passage d'arguments : balisage `##--##` affiché tel quel et comportement qui devient une erreur

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:1098-1104
- **Constat** : Le bloc n'a pas `subs="+quotes"` : le lecteur lit « npm run print-args ##--## un --test=true ». Sans `--`, npm 11 prévient que l'option inconnue « will stop working in the next major », et npm 12 échoue.
- **Action** : Ajouter `[subs="+quotes"]`, montrer l'avertissement de npm 11 et préciser que `--` est obligatoire à partir de npm 12. Corriger la sortie (`[ 'un' ]`).
- **Preuve** (exécuté) : dist/chapter-05/index.html:2391 contient `##--##`. npm 11 -> « npm warn Unknown cli config "--test" ». npm 12 -> « EUNKNOWNCONFIG Unknown cli flag: --test ».

### CH05-11 · L'erreur « Expected linebreaks to be 'LF' » vient d'ESLint, pas de npm

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:2230-2243
- **Constat** : La section attribue ce message aux « anciennes versions de npm » et conseille de mettre npm à jour. C'est le message de la règle ESLint `linebreak-style` : mettre npm à jour ne change rien.
- **Action** : Réécrire : le message vient du linter du projet, à régler avec `.gitattributes` (`* text=auto eol=lf`) ou `eslint --fix`. Sinon supprimer la section et l'entrée d'index l. 2232.
- **Preuve** (exécuté) : eslint 5 du chapitre avec `linebreak-style: unix` sur un fichier CRLF -> « Expected linebreaks to be 'LF' but found 'CRLF' linebreak-style ». Chaîne trouvée dans eslint/lib/rules/linebreak-style.js:40 et absente des sources de npm 6.

### CH05-12 · La section « Que signifient les erreurs ? » décrit des messages que npm n'affiche plus

`régression` · taille S · contre-vérifié, nuancé · #406, #425

- **Où** : chapter-05/index.adoc:2142-2259 (WARN/ERR! l. 2152-2154, 2171-2184, SKIPPING OPTIONAL l. 2190-2213, E404 l. 2224-2228, No description l. 2245-2259)
- **Constat** : Les préfixes sont devenus `npm warn` et `npm error`. Les messages SKIPPING OPTIONAL et « No description / No repository field » ne sortent plus. Une personne qui cherche son message dans le livre ne le trouve pas.
- **À corriger dans ce constat** : Deux des messages décrits ont disparu (SKIPPING OPTIONAL, No description / No repository field). Les messages deprecated et E404 existent toujours, sous les préfixes `npm warn` et `npm error` : ces deux sous-sections sont à rafraîchir, pas à jeter.
- **Action** : Réécrire la section autour des messages réels de npm 11 : deprecated, EBADENGINE, ERESOLVE, E404, EACCES (installation globale), EJSONPARSE, ENEEDAUTH, « install scripts not yet covered by allowScripts ». Supprimer SKIPPING OPTIONAL et No description, et refaire les entrées d'index.
- **Preuve** (exécuté) : npm 11.21.3 : package.json sans description -> aucun message ; `npm i -O fsevents@2` sous Linux -> aucun message ; `npm i aria-roless` -> « npm error code E404 / 404 Not Found - GET ... » ; `npm i nomnom` -> « npm warn deprecated nomnom@1.8.1 ».

### CH05-13 · npx : confirmation interactive non montrée et équivalence fausse

`régression` · taille XS · contre-vérifié, nuancé · #318

- **Où** : chapter-05/index.adoc:1451-1484
- **Constat** : npx demande maintenant « Need to install the following packages: cowsay@... Ok to proceed? (y) », ce que le texte n'annonce pas. La ligne « npx: installed 10 in 2.122s » a disparu. Dans l'équivalence, `npm uninstall cowsay` (l. 1483) oublie `--global` et ne désinstalle donc rien.
- **À corriger dans ce constat** : npx demande une confirmation seulement si le module n'est ni installé dans le projet ni en cache. Un lecteur resté dans le dossier du chapitre ne verra pas la question. L'erreur certaine est la ligne 1483, à corriger en `npm uninstall --global cowsay`.
- **Action** : Montrer la question et expliquer qu'elle protège d'une faute de frappe. Corriger l. 1483. Préciser que npx est un raccourci de `npm exec`, qu'il préfère l'exécutable local du projet (réponse à #318) et garde un cache.
- **Preuve** (exécuté) : `npx cowsay@1.4.0` dans un pseudo-terminal -> « Need to install the following packages: cowsay@1.4.0 Ok to proceed? (y) ».

### CH05-14 · Choisir un module : captures de 2018 et indicateurs que le site npm a retirés

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:253-329 ; images/npm-registry-search.png, npm-package-mysql2.png, npm-package-mysql-libmysqlclient.png, npm-package-falchion.png
- **Constat** : « Triés par pertinence – un mélange entre popularité, qualité et maintenance » : ces critères ont été retirés du site en décembre 2024. Le premier résultat, `mysql`, n'a pas été publié depuis janvier 2020. Pour mysql2, Rebecca Turner n'est plus mainteneuse, et la capture montre un badge Greenkeeper et « license invalid ». falchion a 12 ans et non « quatre années ».
- **Action** : Refaire l'exercice et les captures avec les tris actuels (téléchargements, dépendants, date). Garder la comparaison à trois modules mais commencer par le piège : le premier résultat est abandonné. Remplacer les badges par la date de dernière version, l'attestation de provenance et le nombre de dépendances.
- **Preuve** (exécuté) : API du registre : mysql 2.18.1 publié le 2020-01-23, 1er résultat, scores popularity/quality/maintenance tous à 1. `npm view mysql2 maintainers` -> sidorares seul ; version 3.27.0 avec attestation slsa.dev/provenance. falchion : unique version du 2014-05-05. github.blog/changelog/2024-12-02 (via recherche web).

### CH05-15 · cost-of-modules est abandonné depuis 2017 et compte zéro dépendance

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:2099-2140 ; images/module-content.png
- **Constat** : L'outil recommandé affiche `children: 0` pour micro et cowsay, qui en ont des dizaines : l'exemple montrait 19 et 9. Le propos chiffré est daté aussi : webpack 4 à 14 Mo, contre 43 Mo pour webpack 5 et ses dépendances.
- **À corriger dans ce constat** : L'outil affiche 0 dépendance là où micro en a 19 et cowsay 9 (les chiffres du livre restent exacts pour ces versions). Pour webpack, à mesure égale (`du -sh node_modules`, aujourd'hui) : 33 Mo pour webpack 4 et 43 Mo pour webpack 5. Ne pas écrire « de 14 à 43 Mo ».
- **Action** : Remplacer par des commandes sans installation : `npm ls --all` et `du -sh node_modules`. Garder Package Phobia pour la comparaison avant installation et refaire la capture et les chiffres.
- **Preuve** (exécuté) : `npx cost-of-modules` sur le chapitre -> « 3 modules │ 0 children │ 1.45M ». `npm view cost-of-modules time` -> 1.0.1 du 2017-04-12. `npm i webpack && du -sh node_modules` -> 43M, 63 lignes dans `npm ls --all --parseable`.

### CH05-03 · npm 12 est déjà la version `latest` : le conseil du livre mène à un npm où ses manipulations échouent

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:1897-1923 (et 716-757, 1099-1104, 1514)
- **Constat** : Node 26 livre npm 11.21.3, mais npm 12.2.3 est `latest` et Node 27 alpha l'embarque. La section « Quand mettre à jour npm ? » pousse à `npm i -g npm`. Avec npm 12, l'installation depuis Git est refusée, une option inconnue sans `--` est une erreur et les scripts d'installation des dépendances sont bloqués par défaut.
- **À corriger dans ce constat** : Le lecteur sous Node 26 n'est pas bloqué tant qu'il garde npm 11. Le risque vient de l'encadré « Run npm i -g npm to update » (l. 1912) et de la notification de npm 11 elle-même (« New major version of npm available! … npm install -g npm@12.2.3 »). Après cette mise à jour, l'installation depuis Git et `npm run print-args un --test=true` échouent. Garder le conseil existant sur les Breaking Changes, ajouter ces trois ruptures.
- **Action** : Écrire le chapitre pour npm 11 (celui de Node 26) et ajouter un encadré « et avec npm 12 ? » aux trois endroits touchés. Réécrire la section mise à jour : rester sur le npm livré avec Node, lire les ruptures d'une majeure avant de monter, nouveau message « New major version of npm available! ». Ajouter un attribut `:npmNextVersion:`.
- **Preuve** (exécuté) : npm 12.2.3 lancé sous Node 26 : `install github:piuccio/cowsay` -> EALLOWGIT ; `run print-args un --test=true` -> EUNKNOWNCONFIG ; `i esbuild` -> « 1 package had install scripts blocked ». `npm doctor` (npm 11) -> « Not ok, Use npm v12.2.3 ». CHANGELOG npm/cli 12.0.0 (2026-07-08). nodejs.org/dist/index.json : v27.0.0-alpha.0.4.0 = npm 12.2.3.

### CH05-16 · Dépendances complémentaires (peer) : npm les installe seul depuis la version 7

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:2261-2285
- **Constat** : Le texte affirme que « ces derniers sont à installer manuellement ». Avec npm 11, installer `react-power-picture` installe react sans rien dire. L'erreur à expliquer est désormais ERESOLVE, quand deux versions s'excluent.
- **Action** : Réécrire la section autour de ERESOLVE : lire le message, choisir une version compatible. Expliquer pourquoi `--force` et `--legacy-peer-deps` ne sont pas des solutions et citer `overrides` en dernier recours.
- **Preuve** (exécuté) : `npm install react-power-picture` -> « added 7 packages », aucun avertissement. Avec react@19 déjà présent -> « npm error code ERESOLVE ... peer react@"^15.0.0-0 || ^16.0.0-0" from react-power-picture@1.1.0 ».

### CH05-17 · Aucune consigne de protection contre les paquets malveillants

`Node 26` · taille M · contre-vérifié, nuancé · #413, #399

- **Où** : chapter-05/index.adoc:215-229 (« Sous le capot ») et nouvelle section après `npm audit` (l. 1560)
- **Constat** : La liste des étapes d'une installation omet la plus risquée : l'exécution des scripts d'installation des dépendances. Le chapitre ne dit rien des attaques de 2025-2026 (chalk/debug, Shai-Hulud, axios), alors que npm 11 fournit des garde-fous, inactifs par défaut.
- **À corriger dans ce constat** : Le chapitre n'est pas vide sur la sécurité (npm audit, choix d'un module), mais il ne dit rien des paquets malveillants. Ce qui trompe est l. 1509-1510 : l'audit implicite « s'assure que notre projet n'est pas compromis à notre insu », alors qu'il ne signale que des failles déjà répertoriées. Corriger cette phrase d'abord. Le garde-fou de npm 11 est à moitié actif : il avertit mais ne bloque pas.
- **Action** : Compléter les étapes (cache, lockfile, contrôle d'intégrité, scripts). Ajouter une section « Installer sans se faire piéger » : `min-release-age=7` dans `.npmrc`, `npm install-scripts ls` puis `approve` (`allowScripts` dans package.json), `npm ci`, lockfile versionné, conduite à tenir si un module installé est compromis. Reprendre left-pad et event-stream de l'issue #413.
- **Preuve** (exécuté) : `npm i esbuild` : npm 11 exécute le script et avertit, npm 12 le bloque. `npm config get` : min-release-age=null, allow-scripts vide, ignore-scripts=false. `npm i --min-release-age=3650 lodash` -> 4.17.3. Attaques : theregister.com 2025-09-08 et 2026-03-31, socket.dev/glossary/shai-hulud (via recherche web).

### CH05-18 · npm publish : authentification, 2FA et publication depuis la CI à réécrire

`Node 26` · taille M · contre-vérifié, confirmé · #361

- **Où** : chapter-05/index.adoc:1735-1835
- **Constat** : « npm vous demandera alors de vous identifier » et le renvoi à Travis CI ne correspondent plus au registre. Les jetons classiques ont été révoqués le 9 décembre 2025. La publication directe avec un jeton contournant la 2FA doit disparaître en janvier 2027. La voie recommandée est la publication de confiance (OIDC) depuis GitHub Actions, GitLab CI ou CircleCI : Travis n'est pas pris en charge.
- **Action** : Réécrire en trois temps : `npm login` (navigateur) et 2FA ; première publication à la main ; ensuite publication de confiance par `npm trust`, ou `npm stage publish` avec approbation humaine. Présenter `files` dans package.json comme liste blanche, plus sûre que `.npmignore`. Refaire la sortie `--dry-run`. Revérifier l'échéance de janvier 2027 à la rédaction.
- **Preuve** (source web) : Docs livrées avec npm 11.21.3 : npm-trust.md (npm >= 11.15.0, 2FA requise), npm-stage.md. github.blog/changelog 2025-12-09, 2026-07-08, 2026-07-31, 2026-04-06 et docs.npmjs.com/trusted-publishers, lus à travers les résultats de recherche (sites non joignables directement).

### CH05-23 · Exemples et vocabulaire restés en CommonJS

`Node 26` · taille S · contre-vérifié, nuancé · #389

- **Où** : chapter-05/index.adoc:64-65, 128, 183, 773-774, 1325-1326, 1794-1796 ; examples/*.js
- **Constat** : Tous les exemples utilisent `require()` et `'use strict'`. Le texte parle des « fonctions `require()` et `import` », alors qu'`import` est une syntaxe. `npm init` écrit maintenant `"type": "commonjs"`, un champ que le livre n'explique nulle part.
- **À corriger dans ce constat** : À corriger en priorité : le livre dit les modules utilisables avec `require()` et `import` (l. 64-65, 128) sans expliquer le champ `type` que `npm init` écrit, et qui fait échouer `import`. Passer tous les exemples en ESM est un choix éditorial à trancher avec CH04-19, pas une correction.
- **Action** : Passer les exemples en ESM, créer le projet avec `npm init --yes --init-type=module` et expliquer `type` dès la première section. À décider avec le chapitre 4 pour garder un seul discours.
- **Preuve** (exécuté) : `npm init --yes` (11.21.3) -> « "type": "commonjs" » ; `--init-type=module` -> « "type": "module" ». `import {say} from 'cowsay'` et un handler micro 10 en `export default` fonctionnent sous Node 26.

### CH05-24 · Anatomie de package.json : champs manquants et colonne « Obligatoire » fausse

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:1291-1355
- **Constat** : `description` et `homepage` sont cochés obligatoires alors que seuls `name` et `version` le sont, et uniquement pour publier. Manquent `type`, `exports`, `files`, `workspaces`, `overrides`, `peerDependencies`, `optionalDependencies`, `devEngines`, `funding` et `allowScripts`. `main` n'est plus le seul point d'entrée.
- **À corriger dans ce constat** : P2 pour la colonne « Obligatoire » et pour `main` présenté sans `exports` ni `type`. Le reste relève du confort : le livre annonce une sélection et renvoie à la documentation « exhaustive » (l. 1350-1354). `allowScripts` est documenté dans npm-approve-scripts, pas dans la page package.json.
- **Action** : Corriger la colonne et ajouter ces champs, chacun avec une phrase d'usage. Expliquer `exports` face à `main` et `engines` (avertit) face à `devEngines` (bloque). Un court exemple `workspaces` à la suite.
- **Preuve** (exécuté) : `npm install` et `npm run` marchent avec {"name","version"} seuls. Doc npm 11.21.3 package-json.md : sections exports, type, files, overrides, devEngines, workspaces. `npm init -w packages/a -w packages/b` crée les liens dans node_modules.

### CH05-25 · package-lock.json montré en version 1

`Node 26` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:1925-1993
- **Constat** : npm 11 écrit un lockfile v3 : la clé `dependencies` a laissé place à `packages`, indexée par chemin (`node_modules/cowsay`). Le texte présente comme inconvénient la vérification « manuelle » des correctifs, que Dependabot ou Renovate font aujourd'hui.
- **Action** : Remplacer l'extrait par un lockfile v3. Répondre plus franchement au titre de la section : on le versionne toujours, il fige ce qui est installé et permet de voir en relecture ce qu'un ajout amène. Citer Dependabot et Renovate.
- **Preuve** (exécuté) : `head package-lock.json` après `npm install` (11.21.3) -> « "lockfileVersion": 3, "packages": { "": {...}, "node_modules/js-tokens": ... ».

### CH05-26 · Tableau npm config : deux clés disparues, trois valeurs fausses

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:1628-1733
- **Constat** : `send-metrics` et `tmp` n'existent plus. `access` et `proxy` valent `null` (le livre dit `restricted` et `true`), `depth` vaut `null`. L. 1649, `npm config get` est dit afficher « la valeur par défaut » alors qu'il affiche la valeur active. L'usage de `npm config` et le format des requêtes HTTP ont changé.
- **À corriger dans ce constat** : Exact pour les valeurs brutes, mais `null` seul n'aide pas le lecteur. `depth` : `npm ls` s'arrête au premier niveau, sauf avec `--all`. `access` : la doc npm 11 annonce « public » pour un nouveau paquet, alors que npm publish et une PR npm/cli (#9419, lue via recherche) indiquent que le registre crée un nouveau paquet à portée en `restricted`. Ne pas écrire que le livre a tort sur l'effet ; conseiller de toujours préciser `--access`.
- **Action** : Retirer les deux clés, corriger les valeurs et ajouter celles qui comptent en 2026 : `min-release-age`, `allow-scripts`, `ignore-scripts`, `allow-git`, `engine-strict`, `save-exact`, `omit`, `fund`. Refaire les sorties l. 1640-1646 et 1671-1675.
- **Preuve** (exécuté) : `npm config get send-metrics` et `tmp` -> undefined ; access, depth, proxy -> null (npm 11.21.3). `npm install --loglevel http` -> « npm http fetch GET 200 https://registry.npmjs.org/serve 71ms (cache revalidated) ».

### CH05-28 · Installation depuis Git : avertissement non expliqué et explication de lenteur périmée

`Node 26` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-05/index.adoc:702-764
- **Constat** : Avec npm 11, installer cowsay depuis GitHub signale un script `prepare` non approuvé. L'encadré dit que le temps est « proportionnel au nombre de commits », mais npm clone GitHub, GitLab et Bitbucket avec `--depth=1`. npm 12 refuse les dépendances Git par défaut.
- **Action** : Montrer la sortie réelle et ce que devient package.json (`github:piuccio/cowsay`). Conseiller de fixer un tag ou un commit (`#v1.6.0`). Remplacer l'encadré performance par un encadré sécurité, avec l'option `allow-git` de npm 12.
- **Preuve** (exécuté) : `npm install https://github.com/piuccio/cowsay` -> « cowsay@1.6.0 (prepare: rollup -c) » non couvert par allowScripts. npm 11 @npmcli/git/lib/clone.js:13-16 et 92 : shallowHosts et `--depth=1`. npm 12 -> EALLOWGIT.

### CH05-30 · Section Yarn : comparaison dépassée, pnpm et Bun absents

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:2057-2080
- **Constat** : Le seul avantage cité, le mode workspace, existe dans npm depuis la version 7. Le module `yarn` du registre est resté en 1.22 ; Yarn 4 passe par Corepack, que Node 26 ne livre plus. pnpm et Bun ne sont pas cités.
- **À corriger dans ce constat** : Bun ne bloque pas tous les scripts : il exécute ceux d'une liste interne de paquets courants (environ 367 noms selon une source web) et bloque les autres. pnpm en est à la version 12.30.1 : écrire « depuis pnpm 11 » pour le délai de 24 h.
- **Action** : Réécrire en « npm, pnpm, Yarn, Bun : lequel ? ». Dire comment reconnaître l'outil d'un projet (lockfile, `packageManager`). Comparer sur ce qui diffère : pnpm, Yarn et Bun bloquent déjà les scripts d'installation par défaut, et pnpm 11 impose un délai de 24 h. Conclure que npm suffit pour apprendre.
- **Preuve** (exécuté) : `ls v26.15.1/bin` -> node, npm, npx (pas de corepack). `npm view` : yarn 1.22.22, pnpm 12.30.1. Workspaces npm testés. Réglages par défaut : socket.dev (pnpm 11), blog Yarn 4.14, bun.com/docs/pm/lifecycle, via recherche web.

### CH05-02 · Trois exemples de package.json sont du JSON invalide

`maintenance` · taille XS · contre-vérifié, nuancé · #450

- **Où** : chapter-05/index.adoc:1155-1166, 1238-1251, 1257-1270
- **Constat** : L'exemple `config.port` ferme l'objet par `};` et laisse une virgule finale. Les deux exemples npm-run-all n'ont pas de virgule entre `scripts` et `devDependencies`. Un lecteur qui recopie rend toutes ses commandes npm inutilisables.
- **À corriger dans ce constat** : Trois extraits de package.json contiennent du JSON invalide depuis l'origine. Corriger la ponctuation ne suffit pas pour les deux exemples npm-run-all : le HTML conserve aussi `// (1)` au milieu du JSON (dist/chapter-05/index.html), il faut donc sortir l'appel de note du bloc. P2 : le lecteur recopie une erreur, npm lui dit où elle est.
- **Action** : Corriger la ponctuation (`},`, retrait de la virgule finale, ajout des virgules manquantes). Passer ces blocs en fichiers inclus depuis examples/ pour qu'ils soient analysés par les tests.
- **Preuve** (exécuté) : Copie de l'exemple l. 1159-1165 puis `npm run` (npm 11.21.3) -> « npm error code EJSONPARSE ... Expected ',' or '}' after property value ... Note: package.json must be actual JSON ».

### CH05-31 · Supprimer la section Bower

`philosophie` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:1995-2025
- **Constat** : La question « npm c'est pour le back-end et bower pour le front-end » ne se pose plus. La prédiction du livre (« le projet sera arrêté tôt ou tard ») s'est réalisée : maintenance seule depuis 2017, dernière version en mars 2022.
- **Action** : Supprimer la section. Récupérer sa bonne idée, un même outillage pour Node et le navigateur, dans l'introduction du chapitre. Donner la place à une question actuelle, par exemple « Ai-je vraiment besoin de ce module ? ».
- **Preuve** (exécuté) : `npm view bower time` -> 1.8.14 du 2022-03-14. Migration conseillée par bower.io/blog/2017/how-to-migrate-away-from-bower (via recherche web).

### CH05-32 · La « confiance quasi-aveugle » dans une liste de personnes est devenue le vecteur d'attaque

`philosophie` · taille S · non contre-vérifié · #413

- **Où** : chapter-05/index.adoc:271-279, 318-346
- **Constat** : En septembre 2025 (chalk, debug) puis en mars 2026 (axios), des mainteneurs reconnus se sont fait voler leur compte et leurs modules ont été piégés. La liste a aussi vieilli : substack et nodejitsu ne maintiennent plus aucun module.
- **Action** : Remplacer le tableau par une grille de signaux vérifiables : date de dernière version, nombre de dépendances, script d'installation, dépôt source, provenance. Préciser que la provenance indique d'où vient un paquet, pas qu'il est sain : des paquets infectés en mai 2026 avaient une attestation valide. Garder l'idée de suivre des personnes pour apprendre d'elles.
- **Preuve** (exécuté) : API du registre `maintainer:substack` -> 0, `maintainer:nodejitsu` -> 0. theregister.com 2025-09-08 et 2026-03-31, slsa.dev/blog/2026/05/mini-shai-hulud-what-slsa-can-and-cannot-do (via recherche web).

### CH05-33 · Ouvrir le chapitre par « ai-je besoin d'un module ? »

`philosophie` · taille S · non contre-vérifié

- **Où** : chapter-05/index.adoc:42-68, 121-134, 247-251, 331-334
- **Constat** : Le chapitre présente l'installation comme le réflexe naturel. Avec Node 26, une bonne part des modules enseignés ailleurs dans le livre a un équivalent intégré. L. 334 oppose moment.js à date-fns, alors que `Temporal` est disponible sans rien installer.
- **Action** : Ajouter avant « Installer des modules » une étape de décision : Node sait-il le faire ? quelques lignes suffisent-elles ? sinon quel module ? L'appuyer sur un tableau module -> natif (mocha, nodemon/onchange, moment, une partie de lodash) partagé avec l'annexe A.
- **Preuve** (exécuté) : Node 26.15.1 : `typeof Temporal` -> object, `typeof structuredClone` et `typeof Object.groupBy` -> function, `node --test` et `node:http` testés.

## P3 — confort et maintenance

### CH05-19 · Exemple d'intégration continue en .travis.yml

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:1581-1591
- **Constat** : L'exemple de `npm ci` est un fichier Travis. Le dépôt du livre lui-même est passé à GitHub Actions. La section ne dit pas non plus que `npm ci` échoue sans lockfile ou s'il ne correspond pas à package.json.
- **À corriger dans ce constat** : L'exemple n'est pas faux, il est daté : le remplacer par GitHub Actions par cohérence avec le dépôt, et ajouter que `npm ci` échoue sans lockfile ou s'il ne correspond pas à package.json. Le fond du sujet Travis se traite au chapitre 6.
- **Action** : Remplacer par un workflow GitHub Actions court (checkout, setup-node avec `node-version: 26` et `cache: npm`, `npm ci`, `npm test`). Ajouter une phrase sur l'échec volontaire de `npm ci`.
- **Preuve** (exécuté) : .github/workflows/deploy.yml du dépôt utilise actions/setup-node. `npm ci` sans lockfile -> « npm error code EUSAGE ... can only install with an existing package-lock.json ».
- **Recoupe** : CH06-06 (statut de Travis)

### CH05-20 · Tests et démarrage : montrer d'abord ce que Node fait seul

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:776-803, 915-1025, 1085-1090 ; examples/tests.js, examples/app.js ; package.json
- **Constat** : `npm test` repose sur mocha et `npm start` sur micro. Node 26 a un lanceur de tests intégré, et `node --watch` couvre la convention `npm run watch`. L'exemple des tests passe sous `node:test` en changeant deux lignes.
- **À corriger dans ce constat** : Amélioration éditoriale et non correction : signaler `node --test` et `node --watch` à côté de mocha, qui reste un bon exemple de dépendance de développement avec exécutable.
- **Action** : Faire de `node --test` et d'un `node:http` les scripts `test` et `start` du chapitre, et de `node --watch` le script `watch`. Pour illustrer `devDependencies` et les exécutables de modules, garder eslint, déjà utilisé plus loin.
- **Preuve** (exécuté) : examples/tests.js avec `const {describe, it} = require('node:test')` puis `node --test` -> 1 pass, 0 fail (v26.15.1).

### CH05-21 · npm-run-all figé depuis 2018, versions `*` et guillemets incompatibles avec Windows

`Node 26` · taille XS · non contre-vérifié · #451

- **Où** : chapter-05/index.adoc:1226-1289
- **Constat** : La dernière version de npm-run-all date de novembre 2018 ; elle fonctionne encore. L'exemple l'installe en `"*"`, contre-exemple de tout ce que le chapitre enseigne sur les versions. Les guillemets simples autour de `build:*` ne fonctionnent pas sous Windows (même cause que #451), pas plus que `rm -rf`. L'encadré Gulp/Grunt répond à un débat clos.
- **Action** : Passer à npm-run-all2 (mêmes commandes, 9.1.0), avec une version `^` et des guillemets doubles échappés. Remplacer browserify par l'outil retenu au chapitre 9. Supprimer l'encadré Gulp/Grunt ou le réduire à une phrase.
- **Preuve** (exécuté) : `npm view npm-run-all time` -> 4.1.5 du 2018-11-24 ; npm-run-all2 9.1.0, engines ^22.22.2 || ^24.15.0 || >=26. Exécution de npm-run-all 4.1.5 sous Node 26 : OK. Problème Windows décrit par la doc d'onchange citée dans #451, non rejoué ici.

### CH05-22 · `node --run` et le `npm start` implicite sont absents

`Node 26` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:896-973, 1044-1105
- **Constat** : Node sait lancer les scripts de package.json sans npm. Il ignore les scripts `pre`/`post` et ne fournit pas les variables `npm_package_*`, ce qui casserait silencieusement les exemples des l. 1143-1210. Le livre ne dit pas non plus que `npm start` sans script lance `server.js`.
- **Action** : Ajouter un encadré « node --run » avec ces deux limites, après la section pré/post-scripts. Ajouter une phrase sur `server.js` dans « Démarrer l'application ».
- **Preuve** (exécuté) : `node --run vars` n'exécute pas `prevars` alors que `npm run vars` affiche PRE. `npm start` sans script -> « Missing script: "start" », puis avec un server.js présent -> « > node server.js ».

### CH05-27 · `npm install --production` est déprécié

`Node 26` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:805-820
- **Constat** : npm 11 répond « npm warn config production Use `--omit=dev` instead. ». La commande marche encore, y compris sous npm 12.
- **Action** : Remplacer par `npm ci --omit=dev`, plus juste pour un déploiement. Mettre à jour l'entrée d'index l. 808 et vérifier les renvois du chapitre 6.
- **Preuve** (exécuté) : `npm install --production` avec npm 11.21.3 : avertissement ci-dessus. config.md : « production ... DEPRECATED: Use `--omit=dev` instead ».

### CH05-29 · Mises à jour : quelle commande, quand ?

`Node 26` · taille S · contre-vérifié, nuancé · #409

- **Où** : chapter-05/index.adoc:622-692
- **Constat** : La démonstration fonctionne encore, avec une colonne « Depended by » en plus. Mais `npm update` ne modifie plus package.json : il reste à `^2.0.0` alors que lodash 2.4.2 est installé. Rien n'explique quand choisir install, ci, update ou `@latest`, question posée dans #409.
- **À corriger dans ce constat** : La démonstration reste juste. Ajouter une phrase (`npm update` ne modifie pas package.json) et le tableau demandé par l'issue #409 est un confort, pas une correction.
- **Action** : Refaire les sorties et signaler que package.json ne bouge pas. Terminer par un tableau situation -> commande : projet cloné, CI, correctifs, montée majeure, dépendance vulnérable.
- **Preuve** (exécuté) : Séquence l. 635-692 rejouée avec npm 11.21.3 : versions conformes (1.6.0, 2.4.2, 4.18.1), package.json inchangé après `npm update`.

### CH05-41 · Installation globale : permissions et alternative locale à expliquer

`Node 26` · taille XS · non contre-vérifié · #293, #318, #378

- **Où** : chapter-05/index.adoc:822-893, 958-969
- **Constat** : Le chapitre présente `--global` sans parler des erreurs EACCES ni de la tentation du `sudo`, posées dans #293 et #378. Depuis npx, l'installation locale plus script npm couvre la plupart des cas. `serve` est passé de 10 à 14 et fonctionne.
- **Action** : Ajouter un encadré : jamais `sudo npm install -g`, utiliser un gestionnaire de versions de Node (renvoi au chapitre 2), préférer `npx` ou une dépendance de développement. Montrer `./node_modules/.bin/` en une phrase (#318).
- **Preuve** (exécuté) : `npm install --global --prefix <dossier> serve` puis `serve --version` -> 14.2.8 sous Node 26. Issues #293, #318 et #378 lues dans gh/issues.md. L'erreur EACCES n'a pas été rejouée (session root).

### CH05-42 · Scopes, emplacements de .npmrc et registres privés manquants

`Node 26` · taille S · non contre-vérifié · #300, #361, #398, #405

- **Où** : chapter-05/index.adoc:247-251, 762-764, 1687-1698
- **Constat** : Le livre n'explique jamais la forme `@portee/module`, aujourd'hui partout (`@types/...`, `@opentelemetry/...`). Il ne cite que `~/.npmrc` alors que quatre fichiers comptent, dont celui du projet. Les registres privés sont évoqués en une phrase.
- **Action** : Ajouter une note sur les scopes dès la section registre. Lister les quatre `.npmrc` et leur priorité, en conseillant de versionner celui du projet (sans jeton) pour y placer les réglages de sécurité. Un encadré registres privés : GitHub Packages, GitLab, Verdaccio, avec `@scope:registry=`.
- **Preuve** (lu dans le dépôt) : Doc npm 11.21.3 npmrc.md : « The four relevant files are: per-project, per-user, global, builtin » et exemple `@myscope:registry=`.

### CH05-43 · Modules compilés : à expliquer maintenant que leurs scripts peuvent être bloqués

`Node 26` · taille S · non contre-vérifié · #406, #424, #425

- **Où** : chapter-05/index.adoc:295-301, 2190-2205
- **Constat** : Les modules natifs n'apparaissent qu'en creux (« binding », « opération de compilation »). Les issues #406, #424 et #425 le réclament. Le sujet devient concret : ces modules dépendent d'un script d'installation, signalé par npm 11 et bloqué par npm 12.
- **Action** : Ajouter une courte section : binaire préconstruit ou compilation avec node-gyp, `npm rebuild` après un changement de version de Node, approbation des scripts. Prendre un module actuel comme exemple, pas node-sass.
- **Preuve** (exécuté) : `npm i esbuild` : npm 12 -> « 1 package had install scripts blocked ». CHANGELOG 12.0.0 : « run `npm install-scripts approve` ... and `npm rebuild` ». Journaux ci-chapter-07/09 du dépôt : node-sass et sqlite3 4.x ne compilent pas sous Node 26.

### CH05-36 · Coquilles et phrases bancales, PR 464 prête à fusionner

`maintenance` · taille XS · non contre-vérifié · #464

- **Où** : chapter-05/index.adoc:54, 174, 249, 373, 559, 770-772, 981, 1221, 1273, 1411, 1417, 1493, 1741, 1977
- **Constat** : « Elles pourrons » (54), « Versionning » (174), « usages très larges » (249), « un l'exemple » (373), « affiche toutes les versions » pour `dist-tags` (559, copier-coller), phrase en boucle sur les dépendances de développement (770-772), virgule manquante (981), « Après installation les » (1221), « Ils vous appartient » (1273), « d'un moins un » (1411), « par personnes » (1417), « vers sur le site » (1493), « nous-même » (1741), « possibles » (1977).
- **Action** : Fusionner la PR 464, qui corrige la l. 1273, et corriger le reste en un seul commit.
- **Preuve** (lu dans le dépôt) : Lecture intégrale. `gh pr diff 464` : une ligne, « Ils » -> « Il ». API GitHub : ouverte, `mergeable: true`, `mergeable_state: blocked` (règle de branche à lever par le mainteneur).

### CH05-37 · Autres sorties de terminal à rafraîchir

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:189-198, 375-382, 865-866, 1378-1448, 1613-1626, 1909-1914
- **Constat** : La vache des l. 191-197 est décalée et il lui manque sa dernière ligne. La trace « Cannot find module » commence maintenant par `node:internal/modules/cjs/loader` et ajoute « Require stack ». `npm doctor` a un tout autre format. `npm view nodebook` montre la 0.9.1 (publiée : 1.0.14) et l'encadré de mise à jour de npm n'a plus cette forme.
- **Action** : Regénérer ces blocs dans la même passe que CH05-05. Sur l'erreur de module, faire repérer `code: 'MODULE_NOT_FOUND'` et « Require stack », utiles pour savoir quel fichier est en cause.
- **Preuve** (exécuté) : `node cow.js` avec et sans cowsay, `npm doctor`, `npm view nodebook`, `npx serve .` exécutés sous Node 26.15.1 / npm 11.21.3.

### CH05-38 · Adresses à remplacer

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:618, 1038, 1350, 1730, 1921, 2103-2106
- **Constat** : `github.com/npm/npm/releases` désigne l'ancien dépôt : le développement se fait dans npm/cli. Les pages `docs.npmjs.com/misc/...` et `/files/...` ont un nouveau chemin. `packagephobia.now.sh` utilise un domaine que Vercel a abandonné.
- **Action** : Remplacer par github.com/npm/cli/releases, docs.npmjs.com/cli/v11/using-npm/scripts, .../configuring-npm/package-json, .../using-npm/config et packagephobia.com. Tester à la main semver.npmjs.com ; s'il a disparu, proposer `npx semver -r '^1.0.0' 1.2.3`.
- **Preuve** (source web) : CHANGELOG lu sur github.com/npm/cli ; adresses docs.npmjs.com/cli/v11/... présentes dans les résultats de recherche. docs.npmjs.com, semver.npmjs.com et packagephobia refusés par le proxy : redirections et état actuels non vérifiés.

### CH05-39 · Versions sémantiques : `*` inexact et cas 0.x oublié

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:572-620
- **Constat** : `*` accepte toute version, donc `>=0.0.0` et non `>=0.0.1`. Le tableau n'explique pas que `^0.2.3` s'arrête à `<0.3.0`, piège courant puisque beaucoup de modules restent en 0.x.
- **Action** : Corriger la ligne `*` et ajouter une ligne `^0.2.3`. Préciser qu'un `^` laisse entrer de nouvelles versions à chaque `npm install` sans lockfile, ce qui prépare la section package-lock.
- **Preuve** (exécuté) : Module semver livré avec npm 11 : `new Range('^0.2.3').range` -> « >=0.2.3 &lt;0.3.0-0 » ; `satisfies('0.0.0','*')` -> true.

### CH05-40 · Cinq images sans texte alternatif utile

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:259, 269, 293, 312, 2109
- **Constat** : Les macros `image::...png[]` sont vides. Le HTML produit des alternatives tirées du nom de fichier, comme `alt="module content"`. Une personne aveugle ou un agent IA perd l'information sur laquelle repose l'argument (chiffres, badges, courbe).
- **Action** : Écrire une alternative décrivant ce qu'on doit y lire, au moment de refaire les captures (CH05-14, CH05-15).
- **Preuve** (exécuté) : grep des balises `<img>` dans dist/chapter-05/index.html : alt="npm registry search", "npm package mysql2", "module content"...

### CH05-34 · Quand une IA propose le module : vérifier qu'il existe et ce qu'il est

`philosophie` · taille S · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:242-354, 2215-2228
- **Constat** : Le lecteur de 2026 découvre souvent un module parce qu'un assistant l'a suggéré. Une étude de 2026 mesure 3,6 à 5 % de noms de paquets inventés chez cinq modèles récents. Un nom inventé peut être enregistré par un attaquant (« slopsquatting ») ; aucun cas d'attaque réelle n'était recensé en juillet 2026. La section « Module introuvable » décrit alors le cas chanceux.
- **À corriger dans ce constat** : Écrire « 4,6 à 6,1 % de noms de paquets inventés chez cinq modèles de 2026 (prépublication non relue par des pairs) », après vérification de la version de l'article citée.
- **Action** : Ajouter une manipulation : demander un module à un assistant, puis le contrôler avec `npm view <nom>` (date, mainteneurs, dépôt, scripts) avant d'installer. Relier `aria-roless` (l. 2225) au typosquatting. Terminer par la relecture du diff de package.json et du lockfile quand un agent ajoute une dépendance.
- **Preuve** (source web) : arxiv.org/abs/2605.17062 (prépublication, 199 840 générations), fr/en.wikipedia.org Slopsquatting, socket.dev/blog/slopsquatting-targets-across-frontier-llms, lus via recherche web. `npm view nodebook` testé : affiche date, mainteneurs et dépendances.

### CH05-35 · Présenter les scripts npm comme le contrat commun aux humains, à la CI et aux agents

`philosophie` · taille XS · non contre-vérifié

- **Où** : chapter-05/index.adoc:896-913, 1085-1090, 2287-2304
- **Constat** : Les conventions `test`, `lint`, `build`, `watch` sont l'un des points les plus solides du chapitre. Elles ont gagné un usage : c'est par elles qu'un agent de code sait comment vérifier son travail dans un projet. Le livre n'en parle que pour les collègues et la CI.
- **Action** : Ajouter un paragraphe dans l'introduction des scripts et un dans la conclusion : un projet dont `npm test` et `npm run lint` marchent du premier coup se fait relire et corriger par n'importe qui, humain ou machine. Renvoyer à un éventuel AGENTS.md traité ailleurs dans le livre.
- **Preuve** (lu dans le dépôt) : Lecture des l. 896-913 et 1085-1090 ; proposition éditoriale, sans mesure à l'appui.

## Ce qui n'a pas pu être vérifié

Le proxy refuse docs.npmjs.com, github.blog, semver.npmjs.com, packagephobia, nodesecurity.io, bower.io et travis-ci.com ; les pages de npmjs.com et github.com répondent 403 à curl. L'état réel de ces sites et leurs redirections ne sont donc pas vérifiés, et les faits datés sur les jetons, la publication de confiance et les attaques viennent de résultats de recherche web, pas de la lecture des pages. Je n'ai rien publié sur le registre : login, 2FA, npm trust et npm stage sont décrits d'après la documentation livrée avec npm 11.21.3. `npm audit signatures` a échoué ici (hôte sigstore refusé). Rien n'a été testé sous Windows ni macOS, ni avec Yarn, pnpm ou Bun. EACCES n'a pas été reproduit car la session tourne en root. Les services npms.io, libraries.io, david-dm, runkit et unpkg de la consigne ne sont pas cités dans le texte du chapitre 5 ; Greenkeeper n'apparaît que dans la capture mysql2.
