# Chapitre 7 — Créer une application web

[← Synthèse](README.md) · 36 constats : 2 P1, 24 P2, 10 P3

> Le chapitre est bloqué à l'entrée : `npm install` échoue sous Node 26 à cause de node-sass et sqlite3 4.x. Un correctif de quelques lignes dans package.json, testé, fait remarcher tous les exemples sauf minify.js. Environ deux tiers du texte tiennent : le parcours HTTP, Express, la modularisation et le choix d'une base. Se réécrivent la base de données (node:sqlite est synchrone, ce qui change le récit), les tests (node:test), les formulaires et envois de fichiers (fetch, FormData), la sécurité et la partie Lambda. Idée directrice : montrer d'abord ce que Node fait seul, puis ce que le framework organise, et utiliser les contrôles du chapitre comme grille de relecture du code écrit par une IA. À faire avant toute migration : un test qui démarre chaque serveur et vérifie sa réponse, car 40 des 44 configurations de test du chapitre sont ignorées et plusieurs bugs présents depuis l'origine sont passés inaperçus.

## Ce qui tient, à ne pas toucher

- La progression requête → réponse → chemin → fichiers → formulaire → cookies → gabarits avec le seul module http (lignes 79-1291) : elle marche toujours et explique ce que le framework cache
- Les petits serveurs autonomes sur le port 4000, observés avec curl : tous ceux de path/, static/, server/ et cookies/ démarrent sous Node 26
- Le parti pris de la ligne 1374 : des outils qui ne choisissent pas trop à notre place et restent proches du module http
- Express comme framework principal : la version 5 est active et presque tous les exemples passent sans modification
- La découpe « Vers un code réutilisable et testable » (1908-2073) : server.js fin, routes en catalogue, dépendances passées en argument ; seul le prétexte de la promesse est à changer
- Les encadrés Sécurité placés au moment où la faille apparaît, et l'encadré « Écriture optimiste » (2347-2356)
- La section « Quel moteur de base de données choisir ? » (2513-2605) : le raisonnement par critères tient, seuls quelques noms de services vieillissent
- Les tableaux des codes HTTP, des verbes et des en-têtes de fichiers, hors les lignes corrigées
- Le ton à la première personne et les fils rouges (Pokémon, fromage, livres)

## P1 — le lecteur est bloqué ou exposé

### CH07-01 · L'installation du chapitre échoue : aucun exemple dépendant de npm n'est utilisable

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-07/package.json:11 (engines ^10), :21 (connect-sqlite3 → sqlite3 4.x), :35 (node-sass), :39 (sequelize-cli), :42 (sqlite 2.x)
- **Constat** : `npm install --no-package-lock --no-audit` (la commande que lance `nodebook install chapter-07`) sort en erreur sous Node 26 : node-sass ne compile pas (il réclame python2), sqlite3 4.x non plus. Le dossier node_modules reste vide : seuls les exemples 100 % natifs démarrent.
- **À corriger dans ce constat** : node-sass est le seul bloqueur constaté. sqlite3 4.x n'échoue pas en soi : aucun binaire précompilé n'a été utilisé ici, il compile en une minute, donc il échouera probablement sur un poste sans outils C++. L'override `sqlite3 ^6` sert à éviter cette compilation (installation en 4 s) ; c'est une béquille, car le README de sqlite3 6.0.1 s'intitule « [DEPRECATED] » et « unmaintained ». C'est `sqlite` 2.x qui tire sqlite3 4.x ; connect-sqlite3 0.9.18 tire la 5.1.7. Retirer sequelize-cli et serve relève du ménage. Lignes exactes de package.json : 22 (connect-sqlite3), 35 (node-sass), 40 (sequelize-cli), 43 (sqlite).
- **Action** : Correctif d'attente, testé : retirer node-sass et sequelize-cli (plus serve, inutilisé), ajouter `"overrides": {"sqlite3": "^6.0.1"}`, passer engines à `>=22`, régénérer le lockfile. Tous les exemples de base de données, sessions et tests remarchent alors sans toucher au code ; seul framework/minify.js reste cassé (CH07-02).
- **Preuve** (exécuté) : Commande du lecteur rejouée sous Node 26 dans tmp-ch07/reader : code 1 après 77 s, `path .../node-sass`, `not found: python2`, 0 dossier dans node_modules. Copie tmp-ch07/quick avec le correctif : `npm i` en 5 s, puis database.js, modularity/01 et 02, testing/server.js, session-database.js, with-db, with-sinon* et mocha (2 passing) conformes au texte.

### CH07-08 · static/send.js, présenté comme l'amélioration, garde la faille de traversée

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-07/examples/static/send.js:9-12 ; chapter-07/index.adoc:535-571
- **Constat** : L'encadré Sécurité dénonce la faille de `static/routes.js` et le texte enchaîne sur `send` pour « améliorer l'exemple ». Or `send` y reçoit un chemin absolu déjà assemblé : `/files/..%2F..%2Fhello.js` renvoie toujours le fichier, et `/files/` divulgue le chemin absolu du disque dans l'en-tête Location.
- **À corriger dans ce constat** : À relever en P1 : tout fichier lisible du disque est exposé par un serveur qui écoute sur toutes les interfaces, et l'encadré Sécurité (535-549) ne met en garde que contre static/routes.js. Le livre ne prétend pas pour autant que send corrige la faille : l'amélioration annoncée porte sur les en-têtes et sur les fichiers inexistants.
- **Action** : Appeler `send(request, pathname, {root: join(__dirname, 'files')})` et dire que l'option `root` règle le problème de l'encadré.
- **Preuve** (exécuté) : Exemple d'origine sous Node 26 : 200 + contenu de hello.js. Avec `root` : 403 sur la traversée, 200 sur doc.pdf.

## P2 — le lecteur est trompé ou lit du périmé

### CH07-02 · framework/minify.js fait tomber le serveur : express-minify dépend de node-sass, abandonné

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-07/examples/framework/minify.js:8-11 ; chapter-07/index.adoc:1685-1713
- **Constat** : La page d'accueil répond, puis la demande de `/static/main.scss` tue le processus (`Node Sass does not yet support your current environment`). express-minify n'a rien publié depuis 2017 et node-sass est officiellement déprécié. Avec Express 5, le script ne démarre même plus : `express.static.mime` n'existe plus.
- **À corriger dans ce constat** : express-minify ne déclare pas node-sass en dépendance, il le charge s'il est présent (testModule). Formulation à retenir : « l'exemple impose node-sass, qui bloque l'installation (CH07-01) ; sans lui, la feuille de style arrive vide et sans erreur ; sous Express 5 le script ne démarre plus ». Supprimer l'exemple et la section 1685-1713 dans le même lot que CH07-01.
- **Action** : Supprimer l'exemple et la section 1685-1713, dont le texte dit déjà les inconvénients. La remplacer par la compilation en amont avec `sass` (Dart), déjà décrite juste avant, ou par du CSS natif (imbrication, variables).
- **Preuve** (exécuté) : minify.js + curl sous Node 26 : processus mort, code 1. Avec express 5.3 : `TypeError: Cannot read properties of undefined (reading 'define')`. `npm view` : express-minify 1.0.0 (2017-09-01) ; node-sass 9.0.0 deprecated « Please use sass or sass-embedded instead ».

### CH07-03 · Le script `dev` du package.json d'exemple ne lance jamais la compilation CSS

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-07/index.adoc:1641-1667
- **Constat** : `"dev": "npm-run-all 'watch:*'"` exécute les scripts l'un après l'autre. `watch:server` ne se terminant jamais, `watch:css` ne démarre pas, alors que le texte promet « le serveur de développement et la construction des fichiers Sass en continu ». Le bloc cite aussi `node-sass`, et npm-run-all n'est pas dans les dépendances du chapitre.
- **À corriger dans ce constat** : Le lecteur est trompé, pas bloqué. Le chapitre 5 (index.adoc:1242-1275) donne déjà la bonne forme `npm-run-all --parallel 'build:*'` : aligner le chapitre 7 dessus et remplacer node-sass par sass.
- **Action** : Écrire `npm-run-all --parallel 'watch:*'` (ou deux terminaux), remplacer la commande par `sass assets:assets` et `sass --watch assets:assets`, `nodemon` par `node --watch`. Signaler que les guillemets simples ne passent pas sous cmd.exe.
- **Preuve** (exécuté) : Reproduction dans tmp-ch07/nra : avec `npm-run-all 'watch:*'`, seul SERVEUR s'affiche au bout de 4 s ; avec `--parallel`, SERVEUR et CSS s'affichent. `npx sass assets:assets` (2.3.0) produit bien main.css.

### CH07-04 · Le cookie `language` n'expire pas dans 104 jours : la directive Max-Age est mal écrite

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/examples/cookies/set-multiple.js:12 ; chapter-07/index.adoc:1128
- **Constat** : L'exemple écrit `language=fr; Max-Age: 9000000` avec deux-points au lieu de `=`. Le client ignore la directive et crée un cookie de session, alors que la légende &lt;2> annonce une durée de 9 millions de secondes.
- **Action** : Corriger en `Max-Age=9000000`. En profiter pour ajouter une ligne `Expires`/`SameSite` au tableau des directives (voir CH07-27).
- **Preuve** (exécuté) : curl -c sur set-multiple.js sous Node 26 : la ligne `language fr` du fichier de cookies porte une expiration à 0 (cookie de session).

### CH07-05 · Deux serveurs de cookies plantent à la première visite sans cookie

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/examples/cookies/parse.js:8 ; chapter-07/examples/cookies/set-multiple.js:8
- **Constat** : `parse(request.headers.cookie)` reçoit `undefined` quand le client n'a pas encore de cookie, et le processus s'arrête sur `TypeError: argument str must be a string`. Le lecteur qui ouvre un autre navigateur ou suit la section dans le désordre voit son serveur mourir.
- **Action** : Écrire `parse(request.headers.cookie ?? '')` dans les deux fichiers et ajouter une légende : un en-tête peut être absent. Prévoir aussi une valeur par défaut pour `compteur`, sinon il vaut NaN.
- **Preuve** (exécuté) : curl sans cookie sur les deux serveurs, Node 26 + cookie 0.3.1 : connexion coupée (curl 52), processus mort code 1.

### CH07-06 · Portée des cookies : l'affirmation « sous-domaines inclus » est fausse

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/index.adoc:1048-1049 ; tableau 1153
- **Constat** : Le texte dit qu'un cookie créé par `example.com` est envoyé à `example.com` « – sous-domaines inclus ». Sans directive `Domain`, ce qui est le cas de l'exemple, le cookie est réservé à l'hôte exact.
- **Action** : Reformuler : « seulement à example.com ; la directive `Domain=example.com` l'étend aux sous-domaines ».
- **Preuve** (exécuté) : set-cookie.js puis read.js avec curl --resolve : example.com reçoit `compteur=1`, www.example.com reçoit `undefined`.

### CH07-07 · La vérification anti-traversée de chemin recommandée est contournable

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/examples/path-traversal.js:11 ; chapter-07/index.adoc:2661-2666
- **Constat** : Le livre présente comme « moyen solide » de vérifier que le chemin commence par `base_dir`. Sans séparateur final, `/srv/files-secrets/cle.pem` passe pour la base `/srv/files`. La légende &lt;2> est en plus un copier-coller de la &lt;1> et décrit un affichage qui n'a pas lieu.
- **Action** : Remplacer par `resolved.startsWith(base_dir + sep)` ou un test avec `path.relative()`, ajouter le cas du dossier voisin dans l'exemple, et réécrire la légende &lt;2> (affiche « /etc/passwd doit commencer par … » sur la sortie d'erreur).
- **Preuve** (exécuté) : port/pt.cjs sous Node 26 : `../files-secrets/cle.pem` accepté par le test du livre, refusé avec `sep`. Sortie réelle de path-traversal.js relevée dans results/ex26.json.

### CH07-09 · helmet est branché après les fichiers statiques, qui sortent sans protection

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/examples/framework/middleware-multi.js:10-11 ; chapter-07/index.adoc:1482-1484
- **Constat** : L'ordre `express.static` puis `helmet()` prive les fichiers servis sous /files des en-têtes de sécurité, et laisse même `X-Powered-By`. L'exemple enseigne l'inverse de la bonne pratique, sans dire que l'ordre des middlewares compte.
- **Action** : Inverser les deux lignes et ajouter une phrase : un middleware ne s'applique qu'à ce qui est déclaré après lui.
- **Preuve** (exécuté) : `curl -I /files/screenshot.jpg` : aucun en-tête helmet et `X-Powered-By: Express` ; `/` a bien les en-têtes.

### CH07-10 · Arguments d'URL : le tableau de représentation annonce un résultat que l'exemple ne produit pas

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/index.adoc:695-702
- **Constat** : Le tableau donne `?cle[]=1&cle[]=2` → `{cle: [1,2]}`. L'exemple arguments/parse.js affiche `{"cle[]":["1","2"]}` : la clé garde ses crochets et les valeurs sont des chaînes. La syntaxe à crochets est une convention de `qs`, désactivée par défaut dans Express 5.
- **Action** : Remplacer la ligne par `?cle=1&cle=2` → `{cle: ["1", "2"]}`, montrer `searchParams.getAll('cle')` et préciser que tout est texte.
- **Preuve** (exécuté) : curl -g sur parse.js sous Node 26 ; même requête sur Express 5.3 : `{"cle[]":["1","2"]}`.

### CH07-11 · Sessions : rôle du secret erroné, avertissements non expliqués, commande curl trompeuse

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/index.adoc:1795, 1808-1818 ; chapter-07/examples/framework/session.js:7 ; chapter-07/examples/framework/session-database.js:8-11
- **Constat** : Le secret ne rend pas « moins prévisible le nom du cookie » : le nom est toujours `connect.sid`, le secret signe sa valeur. Au lancement s'affichent deux avertissements (`undefined resave option`, `undefined saveUninitialized option`) dont le texte ne parle pas. Enfin `curl -i -L` sans fichier de cookies affiche `undefined` et non un Pokémon.
- **Action** : Corriger la légende, ajouter `resave: false, saveUninitialized: false` et `cookie: {httpOnly, sameSite: 'lax', secure}`, lire le secret depuis l'environnement, et montrer `curl -c jar -b jar -L`.
- **Preuve** (exécuté) : session.js sous Node 26 : en-tête `connect.sid=s%3A…`, deux lignes `express-session deprecated` au démarrage, réponse `Mon Pokémon en session : undefined` avec -L seul, `Timburr` avec -c.

### CH07-12 · Le module décrit sous le nom « jshttp » est en réalité httpstat

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/index.adoc:2500-2510
- **Constat** : Le texte attribue à _jshttp_ (lien vers l'organisation GitHub qui maintient send, cookie, etc.) l'affichage des durées réseau. La capture juste en dessous montre `npx httpstat`.
- **Action** : Remplacer par _httpstat_ (https://npmjs.com/httpstat), corriger l'entrée d'index, et montrer aussi `curl -w` qui n'installe rien.
- **Preuve** (exécuté) : Image images/httpstat.png : `$ npx httpstat https://…` ; `npm view httpstat` : 1.5.4, « visualize http performance ».

### CH07-13 · Sous Windows PowerShell, les commandes curl du chapitre échouent

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-07/index.adoc:94-96, 104, 424-426, 524, 574, 744, 925, 1494, 1811
- **Constat** : Le texte dit que curl est disponible dès Windows 7 via PowerShell. Dans Windows PowerShell 5.1, `curl` est un alias d'`Invoke-WebRequest` qui n'accepte pas les options utilisées ici (`-v`, `--head`, `-d`, `-F`). Le vrai curl.exe est livré depuis Windows 10 version 1803.
- **À corriger dans ce constat** : Le texte trompe, sans bloquer : le navigateur, post/index.html, upload/index.html et les scripts send*.js couvrent la plupart des cas. `-v` ne devrait pas échouer (abréviation de -Verbose), mais la sortie ne sera pas celle du livre ; `--head`, `-d`, `-F`, `-XPOST` et `-i -L` sont les options concernées. L'erreur date de l'écriture du livre, elle ne vient pas de Node 26.
- **Action** : Réécrire le paragraphe : utiliser `curl.exe` ou PowerShell 7+. Remplacer l'adresse curl.haxx.se par https://curl.se.
- **Preuve** (source web) : Recherche web : learn.microsoft.com/windows/curl (alias qui masque curl.exe, absent de PowerShell 7+) ; page curl.se/windows/microsoft.html.

### CH07-18 · Approximations techniques à rectifier dans le texte

`régression` · taille XS · contre-vérifié, confirmé · #342

- **Où** : chapter-07/index.adoc:191, 445-446, 689, 967-968, 2414-2415, 2767
- **Constat** : Port libre « supérieur ou égal à 1000 » : la limite des ports privilégiés est 1024. Sans `Content-Type`, le SVG n'est pas « téléchargé » : Chrome l'affiche comme du texte brut. Les courriels utilisent `multipart/mixed`, pas `multipart/form-data`. Perl s'intègre à Apache par `mod_perl`. Lambda facture à la milliseconde, pas à la seconde. POST n'est pas réservé à la création (issue 342).
- **Action** : Corriger chaque phrase ; pour POST, écrire « transmettre des données au serveur, qui décide quoi en faire » et pour PUT « créer ou remplacer la ressource à cette URL ».
- **Preuve** (connaissance générale, non vérifiée) : Cas SVG exécuté avec Chrome headless : `<pre><svg…`. Les autres points relèvent de connaissances générales non re-sourcées ici.

### CH07-21 · Passer de sqlite/sqlite3 à node:sqlite, ce qui change aussi le récit

`Node 26` · taille M · contre-vérifié, nuancé

- **Où** : chapter-07/examples/framework/database.js, modularity/01 et 02/src/database.js, testing/src/database.js, testing/tests/*.js ; chapter-07/index.adoc:1715-1758, 1961-1982, 2012-2071, 2095-2160
- **Constat** : Le module natif `node:sqlite` est « Release candidate » (1.2) en Node 26 et évite toute compilation. Il est synchrone : la « promesse de connexion », qui motive toute la refactorisation 01 → 02, disparaît. La classe se nomme désormais `Database` ; `DatabaseSync` est un alias déprécié depuis 26.11 (DEP0210), alors que la plupart des tutoriels et des IA proposent encore ce nom.
- **À corriger dans ce constat** : Modernisation recommandée, pas un blocage. `Database` n'existe que depuis 26.11 : la doc de Node 24 ne connaît que `DatabaseSync`. Les exemples portés ainsi échoueraient sous Node 22, 24 et 26.0 à 26.10, donc le `engines: >=22` proposé par CH07-01 serait à relever à `>=26.11`.
- **Action** : Porter les exemples sur `new Database(chemin)` et `db.prepare(sql).get(id)`. Réécrire la motivation de l'étape 02 autour de l'injection de dépendance plutôt que de la promesse. Signaler le statut 1.2 et la limite du mode synchrone (il bloque la boucle).
- **Preuve** (exécuté) : Doc officielle latest-v26.x sqlite.md et deprecations.md (DEP0210). Route portée dans tmp-ch07/port/app.mjs : `/books/1` et `/books/9` donnent les mêmes réponses que le livre, sans avertissement.

### CH07-23 · Express 4 → 5 : peu de casse dans les exemples, mais les erreurs asynchrones sont à enseigner

`Node 26` · taille S · contre-vérifié, confirmé · #459

- **Où** : chapter-07/package.json:26 ; chapter-07/index.adoc:1348-1425 ; examples/framework/database.js:12-17, modularity/01/src/routes/books.js:7-16, modularity/02/src/routes/books.js:7-14
- **Constat** : Express 5.3 est la version `latest`. Testés avec elle, setup, middleware, templating, assets et session marchent sans changement ; seul minify.js casse. Le vrai gain est qu'une promesse rejetée donne une réponse 500, là où Express 4 laisse mourir le processus. Mais trois exemples ne retournent pas leur promesse et n'en profiteraient pas.
- **Action** : Monter à `^5`, écrire les routes en `async`, ajouter une courte section sur le middleware d'erreur à quatre arguments. Mentionner les jokers nommés (`/files/*chemin`), la query simple par défaut et `express.json()`/`express.urlencoded()` intégrés. Mettre à jour les liens /fr/4x/ (1420-1424).
- **Preuve** (exécuté) : Route `async` qui lève une erreur : Express 4.16 → processus mort, curl 52 ; Express 5.3 → 500 et serveur vivant. `/files/*` → « Missing parameter name at index 8 ». Exemples d'origine relancés avec express 5.3 dans tmp-ch07/latest.

### CH07-25 · url.parse() affiche un avertissement de sécurité ; passer à URL

`Node 26` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-07/examples/arguments/parse.js:4-8, arguments/format.js:4-9 ; chapter-07/index.adoc:656-693, 704-711 (parseurl)
- **Constat** : Les deux exemples affichent `[DEP0169] url.parse() behavior is not standardized and prone to errors that have security implications`. L'encadré parseurl conseille un module qui imite cette API dépréciée et n'a pas bougé depuis 2019.
- **Action** : Écrire `const {searchParams} = new URL(request.url, 'http://localhost:4000')` et adapter les légendes. Supprimer l'encadré parseurl.
- **Preuve** (exécuté) : Avertissement relevé au premier curl sur les deux serveurs sous Node 26 ; doc deprecations.md DEP0169 (application deprecation depuis v24) ; parseurl 1.3.3 du 2019-04-16.

### CH07-27 · En-têtes de sécurité et directives de cookie : tableaux datés de 2018

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-07/index.adoc:1146-1157, 1492-1507, 2670-2680 ; chapter-07/package.json:30
- **Constat** : Le tableau recommande `X-XSS-Protection: 1; mode=block`, que helmet met aujourd'hui à `0`. Il omet `Content-Security-Policy`, la protection principale, que helmet envoie désormais par défaut. `SameSite` manque aux directives de cookie, et le CSRF n'est jamais évoqué dans le chapitre.
- **Action** : Monter helmet à 9, remplacer l'extrait d'en-têtes, retirer les lignes X-XSS-Protection et X-Download-Options, ajouter CSP, Referrer-Policy et SameSite. Écrire un paragraphe CSRF (SameSite + `Sec-Fetch-Site`) sans csurf, déprécié.
- **Preuve** (exécuté) : middleware-multi.js avec helmet 9.0.0 : `X-XSS-Protection: 0`, CSP complète, Cross-Origin-*. `npm view csurf` : « archived and no longer maintained ». Fetch Metadata admis par l'OWASP CSRF Cheat Sheet pour les navigateurs modernes.

### CH07-29 · Lambda : le modèle à fonction de rappel d'apex.js est refusé par les environnements récents

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-07/examples/lambda.js ; chapter-07/examples/micro.js ; chapter-07/index.adoc:2754-2805
- **Constat** : apex.js (dernière version 2016) produit un gestionnaire `(e, ctx, cb)`. AWS Lambda n'accepte plus les fonctions à rappel à partir du runtime Node.js 24. micro, lui, ne vit plus que de correctifs et sa version 10 a changé d'API (`serve`).
- **Action** : Remplacer lambda.js par `export const handler = async (event) => …`, sans module. Remplacer micro par un `createServer` natif ou par un gestionnaire `fetch(request) → Response`, forme commune aux plateformes serverless actuelles.
- **Preuve** (source web) : apex.js/index.js lu dans node_modules, gestionnaire de longueur 3 vérifié. Blog AWS Compute « Node.js 24 runtime now available » : rappels non pris en charge. micro 10 : `micro is not a function`.

### CH07-30 · Remettre à jour la liste des frameworks et des modules conseillés

`Node 26` · taille S · contre-vérifié, nuancé · #475

- **Où** : chapter-07/index.adoc:1366-1372, 1175-1180, 1272-1287, 1591-1601, 1887-1893, 2619-2636
- **Constat** : La liste omet Hono et place hapi au même niveau que fastify. bunyan n'a rien publié depuis 2021. nunjucks, moteur principal du chapitre, est figé en 3.2.4 (2023). `sql-escape-string` (2018) contredit l'encadré qui recommande les emplacements de paramètre ; safe-regex date de 2019.
- **À corriger dans ce constat** : fastify 5.12.10 date du 2026-12-15 ; c'est 6.0.0-rc.0 qui est sorti le 2026-12-23. Motiver le retrait de `hapi` par sa dépréciation de sécurité (voir aussi l'issue 475).
- **Action** : Citer fastify, Hono et koa ; hapi en une ligne, sous le nom `@hapi/hapi`. Remplacer bunyan par pino. Retirer sql-escape-string. Garder nunjucks (il marche sous Node 26 et Express 5) mais l'annoncer comme peu maintenu, ou basculer vers eta/ejs.
- **Preuve** (exécuté) : `npm view … time` : fastify 5.12.10 (2026-12-23), hono 5.0.5, koa 3.3.1, @hapi/hapi 21.4.15 (2026-12-21), pino 10.4.0, bunyan 2021-01-08, nunjucks 2023-04-13, sql-escape-string 2018-01-22, safe-regex 2019-10-21.

### CH07-31 · « HTTP : tout est du texte » n'est plus vrai avec HTTP/2 et HTTP/3

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-07/index.adoc:2442-2510, 2485-2489, 2826-2832
- **Constat** : La section et la conclusion reposent sur « tout est du texte » et sur le coût du nombre de requêtes. HTTP/2 et HTTP/3 transportent des trames binaires et multiplexent les requêtes. `node:http2` est stable ; `node:quic` reste en « early development » derrière `--experimental-quic`.
- **À corriger dans ce constat** : Préciser « en HTTP/1.1, la requête et les en-têtes sont du texte ; le corps peut être binaire ». Sur QUIC : dans le binaire officiel 26.15.1, `require('node:quic')` échoue même avec `--experimental-quic` (process.features.quic vaut false). Ne pas écrire que l'option suffit à l'activer.
- **Action** : Préciser « en HTTP/1.1, que nous écrivons ici » et ajouter un paragraphe : le serveur frontal (nginx, Caddy, hébergeur) parle HTTP/2-3 et HTTPS au navigateur, notre code garde la même sémantique.
- **Preuve** (exécuté) : Doc latest-v26.x : http2.md Stability 2, quic.md Stability 1.0 ; `require('node:quic')` sans option échoue sous Node 26.

### CH07-20 · Services et liens cités qui ont changé

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-07/index.adoc:1901 (Papertrail), 2582 (Parse, Kinto), 2683-2693 (OWASP)
- **Constat** : Papertrail est absorbé par SolarWinds Observability. OWASP signifie « Open Worldwide Application Security Project » depuis 2023. Le guide NodeGoat est hébergé sur herokuapp.com, alors que Heroku a supprimé ses offres gratuites en novembre 2022 : le lien est probablement mort. Kinto n'est plus présenté par Mozilla que pour Remote Settings.
- **À corriger dans ce constat** : Papertrail : « en cours de migration vers SolarWinds Observability SaaS », aucune date de fermeture trouvée. Parse mérite plus de fermeté : le service hébergé a fermé le 30 janvier 2017, il ne reste que Parse Server, libre. Kinto : le wiki Mozilla parle d'usages réduits, sans dire « uniquement Remote Settings ». Lien NodeGoat : à tester avant de l'écrire mort.
- **Action** : Pointer vers https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html et github.com/OWASP/NodeGoat (à lancer en local). Corriger le nom d'OWASP. Remplacer Papertrail, Parse et Kinto par des services courants.
- **Preuve** (source web) : Recherches web : guide de migration Papertrail de documentation.solarwinds.com ; ordre du jour OWASP du 15/02/2023 ; devcenter.heroku.com changelog 2502 ; wiki Mozilla Firefox/Kinto. nodegoat.herokuapp.com n'a pas pu être testé (proxy).

### CH07-32 · Quatre sections promises sont restées en commentaire : authentification, API, file d'attente, HTTPS

`philosophie` · taille L · non contre-vérifié

- **Où** : chapter-07/index.adoc:2697-2721, 2723-2738, 2740-2752, 2807-2824
- **Constat** : Le lecteur sait créer une session mais pas connecter quelqu'un. En 2026, l'authentification, l'API JSON et les traitements longs sont le quotidien d'une application web, et des liens du texte y renvoient déjà (CH07-14).
- **Action** : Écrire en priorité l'authentification : mot de passe haché avec `crypto.argon2` natif, puis passkeys avec @simplewebauthn/server, puis délégation OAuth en encadré. Ensuite API JSON (avec le 202 Accepted pour les tâches longues). Réduire HTTPS à un encadré vers le chapitre 6.
- **Preuve** (exécuté) : Blocs `////` lus dans index.adoc. `crypto.argon2` exécuté sous Node 26 (ajouté en v24.7.0) ; @simplewebauthn/server 14.2.1 publié le 2026-12-15.

### CH07-33 · Annoncer un parti pris « natif d'abord, framework ensuite »

`philosophie` · taille L · non contre-vérifié

- **Où** : chapter-07/index.adoc:79-1345 (première moitié) et 1348-1906
- **Constat** : La première moitié bâtit l'application « module par module » avec une vingtaine de paquets npm, choix logique en 2018. Après CH07-21 à 28, il n'en resterait qu'une poignée (express, helmet, express-session, un moteur de gabarits, un routeur). Le propos initial, comprendre HTTP avant le framework, en sort renforcé.
- **Action** : Reformuler l'introduction : d'abord ce que Node fait seul, puis ce qu'un module apporte, puis ce que le framework organise. Pour chaque module conservé, dire en une phrase pourquoi le natif ne suffit pas. Passer les exemples en ESM avec `await` au premier niveau, en accord avec les autres chapitres.
- **Preuve** (exécuté) : Inventaire des `require()` : 21 modules npm chargés par les exemples ; aucune occurrence de `fetch`, `import`, `FormData` dans index.adoc ; équivalents natifs exécutés (CH07-21, 24, 26, 28).

### CH07-34 · Faire de la relecture de code généré un fil conducteur du chapitre

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-07/index.adoc:374-386, 535-549, 1004-1015, 1746-1755, 2347-2371, 2607-2666
- **Constat** : Routes, formulaires et requêtes SQL sont ce qu'une IA écrit en quelques secondes. Le chapitre possède déjà la matière pour les juger : encadrés « Filtrer les données entrantes », emplacements de paramètre, « Écriture optimiste ». Mais ces points sont dispersés et facultatifs.
- **Action** : Ajouter trois exercices courts : demander une route à un assistant, puis la vérifier avec une grille tirée du chapitre (entrée absente, chemin hors racine, ordre des middlewares, promesse non retournée, version d'API périmée comme `DatabaseSync` ou `/files/*`). Se servir des bugs réels du livre (CH07-05, 07, 08, 09) comme cas d'école.
- **Preuve** (lu dans le dépôt) : Encadrés lus dans index.adoc ; les quatre bugs cités sont reproduits sous Node 26 dans cet inventaire.

### CH07-35 · Tester l'application par HTTP plutôt qu'en détournant l'objet interne d'Express

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-07/index.adoc:2162-2282 ; chapter-07/examples/testing/tests/with-sinon*.js, with-mocha.js
- **Constat** : La section titre « un code testable est un code indépendant du framework », puis remplace `response.send` sur le prototype partagé d'Express. Le test décrit comment la route est écrite, pas ce que reçoit le client : il casserait en changeant de framework et laisserait passer une erreur d'en-tête ou de statut.
- **Action** : Extraire la recherche du livre dans une fonction pure à tester seule, puis tester la route avec `server.listen(0)` et `fetch`. Déplacer espions et stubs dans un encadré. Ce type de test sert aussi de garde-fou quand une IA modifie le code.
- **Preuve** (lu dans le dépôt) : Lecture des exemples ; `require('express').response` est le prototype commun à toutes les réponses. L'approche actuelle fonctionne encore avec Express 5 (port/test.mjs).

## P3 — confort et maintenance

### CH07-22 · Les fixtures SQL ne passeront pas telles quelles avec node:sqlite

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-07/examples/testing/tests/fixtures.js:7-10
- **Constat** : Les valeurs sont entre guillemets doubles (`"Design Systems"`). node:sqlite les refuse par défaut (`enableDoubleQuotedStringLiterals: false`), car en SQL ce sont des identifiants.
- **À corriger dans ce constat** : Le problème n'existe que si l'on migre vers node:sqlite : à traiter comme une étape de CH07-21, pas comme un constat séparé.
- **Action** : Passer aux guillemets simples ou, mieux, à une requête préparée avec `?`, cohérente avec l'encadré Sécurité de la ligne 1746.
- **Preuve** (exécuté) : Node 26 : `no such column: "Design" - should this be a string literal in single-quotes?` ; la même requête en guillemets simples passe.
- **Recoupe** : CH07-21

### CH07-24 · Une dizaine de modules npm remplaçables par des API natives

`Node 26` · taille M · contre-vérifié, nuancé

- **Où** : chapter-07/examples/server/port.js, post/*.js, upload/*.js, arguments/format.js ; chapter-07/index.adoc:196-215, 798-893, 973-995
- **Constat** : superagent → `fetch` + `URLSearchParams`/`FormData` ; get-stream → `node:stream/consumers` ; get-port → `listen(0)` ; co-body et formidable → `new Request(...).formData()` pour de petits envois ; date-fns → `Temporal.Now.plainDateISO()`. Conserver ces modules oblige de toute façon à réécrire : une simple montée de version casse les appels du livre.
- **À corriger dans ce constat** : Six modules sont concernés ici (superagent, get-stream, get-port, co-body, formidable, date-fns), pas « une dizaine ». `listen(0)` ne remplace pas get-port à l'identique : le livre demande le port 4000 en priorité, il faut un repli sur EADDRINUSE. Confort et maintenance, le lecteur n'est pas trompé.
- **Action** : Reprendre les exemples post/ et upload/ avec les API natives, garder formidable ou busboy uniquement pour les gros fichiers (flux vers disque), et expliquer ce choix en une phrase.
- **Preuve** (exécuté) : Montée aux dernières versions : `getStream is not a function`, `getPort is not a function`, `parse is not a function` (cookie 2), `micro is not a function`, formidable 3 affiche quatre `undefined`, date-fns 4 rejette `YYYY`. Version native exécutée (port/fdata.mjs, date.mjs) : champ, nom, type et taille 12 corrects.

### CH07-26 · mocha + sinon → node:test et ses mocks

`Node 26` · taille M · contre-vérifié, nuancé

- **Où** : chapter-07/examples/testing/tests/*.js ; chapter-07/index.adoc:2095-2371 ; images tests-ok.png et tests-ko.png
- **Constat** : `node:test` est stable et couvre ici tous les besoins : `describe`, `before`, `t.mock.method()` restauré automatiquement après chaque test, `assert.partialDeepStrictEqual` à la place de `sinon.match`. La section perd deux dépendances et l'étape « remettre sinon à zéro ».
- **À corriger dans ce constat** : Le texte n'est ni faux ni périmé : c'est une simplification possible (deux dépendances en moins), pas une correction.
- **Action** : Porter la suite, refaire les deux captures en texte copiable plutôt qu'en image, garder la progression assertion → données → suite. Mentionner mocha, sinon et Vitest en une ligne.
- **Preuve** (exécuté) : Portage exécuté (tmp-ch07/port/test.mjs) sous Node 26 : `node --test`, 2 pass, 0 fail, avec Express 5 et node:sqlite. Doc test.md : Stability 2.

### CH07-28 · nodemon → node --watch

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-07/index.adoc:1293-1345 ; chapter-07/package.json:36
- **Constat** : Le mode watch est stable depuis Node 22 et surveille le point d'entrée et ses imports. `--watch-path` remplace `--watch`. L'encadré « installation globale ou locale ? » n'a alors plus d'objet.
- **À corriger dans ce constat** : Alternative native à présenter en premier ; rien dans la section n'est faux ni périmé.
- **Action** : Réécrire la section avec `node --watch cookies/parse.js` et `--watch-path=cookies`. Garder une ligne sur nodemon pour le filtrage par extension (`--ext`).
- **Preuve** (exécuté) : Node 26 : modification du fichier → `Change detected… Restarting 'cookies/parse.js'`. Doc cli.md : « Watch mode is now stable » (v22.0.0, v20.13.0).

### CH07-14 · Renvois internes cassés vers des sections inexistantes ou commentées

`maintenance` · taille XS · contre-vérifié, nuancé · #317

- **Où** : chapter-07/index.adoc:369 (argument), 784 (encode-uri), 1031 (job-queue), 1367 (api), 1386, 1399 et 1405 (paths), 1482 ({serveUrl}), 2598 (job-queues)
- **Constat** : Neuf liens ou attributs ne mènent nulle part. `paths` et `argument` sont des fautes de frappe pour `path` et `arguments`. `api` et `job-queue(s)` pointent vers des sections mises en commentaire, `encode-uri` vers une section jamais écrite. `{serveUrl}/files` s'affiche tel quel.
- **À corriger dans ce constat** : Il y en a dix : ajouter index.adoc:2642, `../chapter-03/index.adoc#strict`, ancre absente du chapitre 3.
- **Action** : Corriger les ancres mal orthographiées et `{serverUrl}`. Pour api, job-queue et encode-uri : retirer le lien ou écrire la section (CH07-33, issue 317).
- **Preuve** (exécuté) : Script tmp-ch07/xref.js sur repo26/dist/chapter-07/index.html : ancres absentes argument, encode-uri, job-queue, api, paths, job-queues ; `{serveUrl}/files` ligne 3572 du HTML.

### CH07-15 · Les tests automatiques ne vérifient presque rien du chapitre

`maintenance` · taille S · contre-vérifié, nuancé

- **Où** : tests/examples-config.js (44 entrées chapter-07, dont 40 `skip: true`)
- **Constat** : Tous les serveurs sont ignorés par la suite de tests. C'est ce qui a laissé passer CH07-02, 04, 05, 08 et 10.
- **À corriger dans ce constat** : « 40 des 64 exemples, dont tous les serveurs, sont ignorés ; les 24 autres ne sont contrôlés que sur le code de sortie et stderr. » CH07-10 est un tableau du texte : aucun test d'exemple ne l'aurait signalé. Constat utile au mainteneur, sans effet direct sur le lecteur.
- **Action** : Ajouter un mode « serveur » à la configuration : démarrer l'exemple, envoyer une ou plusieurs requêtes, comparer statut, en-têtes et corps, puis arrêter le processus. Le faire avant de migrer les exemples.
- **Preuve** (exécuté) : Comptage par `require('./tests/examples-config.js')` : 44 entrées, 40 skip. Un script de ce type (tmp-ch07/_serve.sh, environ 20 lignes de shell) a suffi pour contrôler les serveurs du chapitre.

### CH07-16 · PR 465 prête à fusionner (3 corrections dans ce chapitre)

`maintenance` · taille XS · non contre-vérifié · #465

- **Où** : chapter-07/index.adoc:1085-1086, 1298, 1954
- **Constat** : La PR corrige `intexterm:` → `indexterm:` (le texte brut est visible dans le HTML publié), « que résultat » → « que le résultat » et « la configuration de et la connexion ». GitHub la donne fusionnable sur la branche v1.
- **Action** : Fusionner. Ajuster seulement la dernière phrase : « dans leur propre module ».
- **Preuve** (exécuté) : `gh pr diff 465` ; API : mergeable=true, base=v1 ; `intexterm:[…]` aux lignes 2783-2784 de dist/chapter-07/index.html.

### CH07-17 · Coquilles et petites erreurs non couvertes par la PR 465

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-07/index.adoc:309, 420, 495, 541, 608, 943, 955, 1116, 1220, 1424, 1438-1439, 1627, 1664, 1680, 1749, 1831, 1963, 2587, 2639 ; chapter-07/package.json:5
- **Constat** : Relevé : `Switching Protocol` → `Protocols` ; « réponses [de] nos deux verbes » ; index `writeableStream` → `Writable` ; « vous vous [en] rendrez compte » ; index `Cache-Disposition` → `Content-Disposition` ; « ressemble [à] ce qui suit » ; fin de multipart `…3c--` et non `----` ; index `IncomingResponse` → `ServerResponse` ; `nunjuck` ; ancre `#routeur` ; index « application » au lieu d'« application web » ; « Cela rend [les ressources] » ; « s'utilisent » ; « définissions » ; index « base de donnée » au singulier ; « PostsgreSQL » ; « là ou il est ». La description du package.json parle du chapitre 3.
- **Action** : Un seul commit de relecture sur ces lignes.
- **Preuve** (lu dans le dépôt) : Lecture intégrale de index.adoc ; format du délimiteur final vérifié sur la sortie d'upload/server.js.

### CH07-19 · package.json du chapitre : dépendances manquantes, inutiles et script mort

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-07/package.json:7 (migrations), 18-43
- **Constat** : `get-port` et `send` sont utilisés par les exemples sans être déclarés (ils sont trouvés par ricochet). body-parser, escape-html, parseurl, sequelize-cli et serve ne sont chargés par aucun exemple. Le script `migrations` appelle db-migrate, absent, sur un dossier `framework/migrations` qui n'existe pas.
- **Action** : Déclarer get-port et send (ou les supprimer avec CH07-24), retirer les cinq modules inutiles et le script `migrations`.
- **Preuve** (exécuté) : Liste des `require()` des 64 exemples comparée au package.json ; `ls examples/framework` sans dossier migrations ; get-port et db-migrate absents de node_modules après installation.

### CH07-36 · Aucune réponse en continu : ajouter les Server-Sent Events

`philosophie` · taille S · non contre-vérifié

- **Où** : chapter-07/index.adoc:481-498 (réponse = flux d'écriture), 1202-1213
- **Constat** : Le chapitre montre que la réponse est un flux, mais seulement pour envoyer un fichier. Les SSE sont le prolongement naturel : elles servent à diffuser la réponse d'un modèle de langage, une progression ou des fragments HTML mis à jour sans framework front-end.
- **Action** : Ajouter un exemple d'une dizaine de lignes (`text/event-stream` + `response.write`) après `static/stream.js`, observable avec `curl -N`. Mentionner en une phrase l'approche « HTML envoyé par le serveur » (htmx et proches) comme suite logique des gabarits.
- **Preuve** (exécuté) : Exemple écrit et exécuté sous Node 26 (tmp-ch07/port/sse.mjs) : `curl -N` reçoit `data: 1`, `data: 2`… sans aucun module.

## Ce qui n'a pas pu être vérifié

Le proxy a refusé expressjs.com, owasp.org, nodegoat.herokuapp.com, curl.se, developer.mozilla.org, mozilla.github.io, aws.amazon.com et d'autres : l'état réel de ces liens n'est pas vérifié, et les informations datées viennent de résultats de recherche ou de npm. Les exemples de base de données ont été lancés avec sqlite3 6.0.1 à la place de 4.x, qui ne compile pas ici. Je n'ai pas rejoué la commande nodebook elle-même, seulement la commande npm qu'elle exécute. Navigateur réel (Chrome headless) utilisé seulement pour format.js et request-url.js. Les images cookies-browser, send-data, send-file, template et tests-ok n'ont pas été regardées. Non testés : PowerShell, déploiement AWS, HTTP/2, HTTPS, passkeys. Les blocs `%interactive` (lignes 173, 205, 2656, 2778) dépendent de RunKit, dont je n'ai pas pu établir l'état : à traiter avec l'outillage. Aucune portabilité ESM ou TypeScript n'a été essayée sur l'ensemble du chapitre.
