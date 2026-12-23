# Chapitre 9 et site publié

[← Synthèse](README.md) · 41 constats : 2 P1, 23 P2, 16 P3

> Chapitre 9 : environ 40 % du texte tient (découpage du code, temps réel, quoi tester), 60 % est à réécrire car il repose sur des outils abandonnés ou inutiles (Browserify, Babel, React 15, node-sass, Enzyme, Karma, Travis CI). L'idée directrice est d'inverser le propos : le navigateur d'abord, Node comme atelier. Un prototype exécuté sous Node 26 montre que c'est tenable avec 7 paquets au lieu de 1225. Deux points n'attendent pas la réécriture : retirer polyfill.io, domaine compromis, et rendre l'installation possible. Le site : la base HTML est saine, mais le thème a disparu (CSS en 404), 58 liens internes sont cassés, la numérotation est décalée d'un chapitre et Node 10 serait annoncé comme recommandé en 2026. Le déploiement semble viser un ancien hébergeur. Pour les agents IA, ce qui sert le plus est ce qui sert les humains : contenu à jour, daté, versionné, découpé, aux ancres stables. Le Markdown est un petit plus mesuré par un fournisseur ; llms.txt, JSON-LD et le skill restent des paris. À vérifier en premier avec l'auteur : Eyrolles annonce une 2e édition fin 2026, ce qui peut changer tout le plan.

## Ce qui tient, à ne pas toucher

- Chapitre 9, l. 712-857 : la progression « syndrome du plug-in jQuery », version découpée, puis timer.js partagé avec Node. C'est le cœur pédagogique du chapitre et node-timer.js s'exécute à l'identique sous Node 26.
- Chapitre 9, l. 859-875 : la séparation données / rendu / interactions, indépendante de tout framework.
- Chapitre 9, l. 968-1223 : la progression fetch, EventSource, WebSocket sur un même exemple. Les trois démonstrations fonctionnent encore dans Chrome 159.
- Chapitre 9, l. 1737-1820 : « Que tester ? » (exporté, branches, monde extérieur) et le glossaire assertion / test / suite / exécuteur.
- Chapitre 9, l. 457-500 : la balise script et ses limites, comme point de départ avant les modules.
- Le parti pris « parier sur les standards » (l. 168) et la préférence pour de petits outils que l'on comprend.
- La démarche « on essaie, ça casse, on explique, on répare » (l. 586-590), qui survit au changement d'outils.
- AsciiDoc comme source unique, avec les exemples inclus depuis de vrais fichiers testés : c'est ce qui rend possibles le Markdown, le skill et les dates de vérification.
- Côté site : lang="fr", h1 unique, hiérarchie h2/h3 propre, langage et nom de fichier sur la plupart des blocs de code, repères de code numérotés, pages servies sans JavaScript obligatoire et compressées en gzip (6 à 67 ko transférés).
- Les adresses /v1/chapter-NN/ et les ancres publiées : les 33 titres du chapitre 9, comme ceux des autres chapitres, gardent le même identifiant une fois fabriqués sous Node 26. Les garder comme alias si on renomme.

## P1 — le lecteur est bloqué ou exposé

### CH09-1 · Les exemples du chapitre 9 ne s'installent plus (node-sass 4, sharp 0.21)

`régression` · taille S · contre-vérifié, nuancé · #425, #406

- **Où** : chapter-09/package.json:35-83 ; chapter-09/package-lock.json
- **Constat** : `npm ci` échoue sous Node 26 : node-sass 4.12 et sharp 0.21 tentent une compilation native qui casse. Donc `nodebook install chapter-09` échoue et aucun exemple n'est exécutable. Même forcée avec --ignore-scripts, l'installation pèse 1225 paquets et 160 vulnérabilités, dont 29 critiques.
- **À corriger dans ce constat** : Sous Node 26, `nodebook install chapter-09` échoue dès la résolution des dépendances (ERESOLVE chai-enzyme/chai), puis sur sharp avec --legacy-peer-deps. Le serveur et toutes les pages du chapitre sont donc inaccessibles. Retirer chai-enzyme fait aussi partie du correctif d'attente.
- **Action** : Correctif d'attente : remplacer node-sass par sass, retirer sassify, monter sharp et sharp-cli, supprimer natives et metro-babel7-plugin-react-transform. Correctif de fond : la réécriture de CH09-19 supprime presque toutes ces dépendances.
- **Preuve** (exécuté) : logs/ci-chapter-09-26.log (« npm error path .../node_modules/sharp », code 1) ; logs/ci-chapter-09-26-noscripts.log (« added 1225 packages », « 160 vulnerabilities »). npm view : node-sass 9.0.0 déprécié ; sass 2.3.0 et sharp 0.35.6 actifs.

### CH09-2 · Le livre recommande polyfill.io, domaine compromis en 2024

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-09/index.adoc:341-359 et 2082 ; chapter-09/examples/polyfill.io.html:5 ; chapter-09/karma.conf.js:8
- **Constat** : Le texte présente polyfill.io comme « de loin la méthode la plus simple à utiliser » et l'exemple charge https://cdn.polyfill.io/v2/polyfill.min.js. En juin 2024, ce domaine racheté a servi du code malveillant à plus de 100 000 sites. Un lecteur, ou un agent IA, qui recopie l'exemple expose ses visiteurs.
- **Action** : Retirer tout de suite l'exemple, l'encart et la ligne commentée de karma.conf.js, y compris du site publié. Garder l'incident comme leçon sur les scripts tiers (auto-hébergement, Subresource Integrity).
- **Preuve** (source web) : Recherche web : blog.cloudflare.com (automatically-replacing-polyfill-io-links…), Snyk, Sonatype, InfoQ juin 2024. L'état actuel du domaine n'a pas été vérifié (hôte bloqué par le proxy).

## P2 — le lecteur est trompé ou lit du périmé

### CH09-3 · Affirmation fausse : un module ES accède bien aux variables globales de la page

`régression` · taille XS · contre-vérifié, confirmé · #390

- **Où** : chapter-09/index.adoc:521, 531-542 ; chapter-09/examples/import/import.html:1 ; chapter-09/examples/import/script-import.js:3
- **Constat** : Le texte dit que « les variables globales définies par l'utilisateur ne sont pas accessibles depuis un module » et que `typeof pro` affiche `undefined`. Dans Chrome 159, la page affiche `string`. L'isolation joue dans l'autre sens : ce que le module déclare ne sort pas.
- **Action** : Corriger la puce et le repère &lt;1>. Transformer l'exemple en démonstration dans les deux sens : le module lit `pro`, mais un script classique ne voit pas une variable du module.
- **Preuve** (exécuté) : Playwright sur import/import.html servi par chapter-09/server.js : console « string », « function », « object ».

### CH09-4 · Quatre commandes imprimées ne peuvent pas marcher telles quelles

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-09/index.adoc:639-642, 1519, 1593-1598, 1605-1610
- **Constat** : `npm run browserify -- …` appelle un script absent de package.json (Missing script). Les commandes node-sass et sassify visent `./examples/buttons.scss` et `./examples/Buttons.jsx`, alors que les fichiers sont dans examples/ui/. Ces erreurs sont indépendantes de la version de Node.
- **À corriger dans ce constat** : Quatre commandes imprimées échouent, quelle que soit la version de Node, mais leurs résultats sont livrés avec les exemples : le lecteur voit une erreur et peut continuer. L'installation (CH09-1) est le vrai blocage.
- **Action** : Si ces sections survivent un temps, ajouter le script `browserify` et corriger les chemins en {sourceDir}/ui/. Sinon, les laisser disparaître avec CH09-10 et CH09-14.
- **Preuve** (exécuté) : `npm run browserify` : « npm error Missing script: "browserify" ». `ls examples/buttons.scss examples/Buttons.jsx` : fichiers absents.

### CH09-5 · polyfill-import.html ne s'exécute dans aucun navigateur sans import map

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-09/index.adoc:366-377 ; chapter-09/examples/polyfill-import.html:6-7
- **Constat** : L'exemple importe 'es6-promise/auto' et 'core-js/fn/number/is-nan' par leur nom de module, directement dans la page. Le navigateur refuse. Le `true` affiché vient du natif, ce qui masque l'échec.
- **Action** : Supprimer l'exemple, car Promise et Number.isNaN sont natifs partout. Si on garde le principe du polyfill, prendre une API récente et la charger par import() conditionnel, avec chemin relatif ou import map.
- **Preuve** (exécuté) : Playwright : « Failed to resolve module specifier "es6-promise/auto". Relative references must start with either "/", "./", or "../" ».

### CH09-6 · Quatre erreurs factuelles dans le texte

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-09/index.adoc:1097, 1141, 1648-1649, 1878-1879
- **Constat** : L. 1097 : EventSource n'a pas d'événement `close`. L. 1141 : une connexion n'est pas limitée à un type d'événement, le champ `event:` existe. L. 1648 : une compression sans perte ne supprime aucune couleur, la définition donnée est celle d'une compression avec pertes. L. 1879 : karma.conf.js est annoncé au chapitre 4, il est au chapitre 9.
- **À corriger dans ce constat** : Trois erreurs factuelles (l. 1097, 1648, 1879) et un conseil discutable (l. 1141), à compléter en citant le champ `event:`.
- **Action** : Corriger les quatre passages. Pour EventSource, expliquer plutôt la reconnexion automatique et `readyState`.
- **Preuve** (exécuté) : Chrome 159, membres d'EventSource.prototype : url, withCredentials, readyState, onopen, onmessage, onerror, close() (méthode seulement). `ls chapter-04` : pas de karma.conf.js.

### WEB-2 · Le déploiement continu vise un hébergement qui ne semble plus servir le site

`régression` · taille S · contre-vérifié, nuancé

- **Où** : .github/workflows/deploy.yml:66-67
- **Constat** : Le flux envoie dist/ par rsync chez alwaysdata. Or apprendre-nodejs.fr répond depuis d'autres adresses, avec des erreurs de type stockage S3 (« NoSuchKey ») et des fichiers datés du 27 septembre 2024. Une correction poussée sur v1 n'atteindrait donc probablement pas les lecteurs. À confirmer par l'auteur.
- **À corriger dans ce constat** : Fusionner avec OUTIL-16, en P2 : tant que l'hébergement réel n'est pas connu, une correction poussée sur v1 n'atteindra sans doute pas les lecteurs. C'est la première question à poser à l'auteur, pas un blocage du lecteur.
- **Action** : Décider de l'hébergement cible, réécrire l'étape de déploiement en conséquence et vérifier après publication qu'une page en ligne porte le numéro du commit.
- **Preuve** (exécuté) : getent : apprendre-nodejs.fr = 45.81.62.36 et 82.65.41.110 ; thom4.net = 185.31.40.26. curl : corps 404 « Code: NoSuchKey », last-modified 2024-09-27. Conclusion déduite de ces indices, non confirmée.
- **Recoupe** : OUTIL-16

### WEB-4 · « Versions stables recommandées en 2026 » : la page date l'obsolescence à l'envers

`régression` · taille XS · contre-vérifié, nuancé · #269

- **Où** : docs/tip-versions.adoc:6
- **Constat** : L'année vient de {docyear}, donc de la date de fabrication. Le site affiche Node v10 comme version recommandée en 2022, et la prochaine publication affichera 2026. Un lecteur ou un agent en conclut que Node 10 est actuel.
- **À corriger dans ce constat** : Remplacer « la date de fabrication » par « la date de modification du fichier source, remise au jour même par la CI ». Conserver le bandeau proposé, qui est la correction la plus utile au lecteur.
- **Action** : Remplacer {docyear} par une année écrite en dur, liée à la version de Node (attribut commun à tous les chapitres). Mettre tout de suite un bandeau en tête de la v1 : « écrit pour Node 10, en fin de vie depuis 2021 ».
- **Preuve** (exécuté) : Site en ligne : « versions stables recommandées en 2022 » sur 8 pages. repo26/dist : « recommandées en 2026 ».
- **Recoupe** : OUTIL-23

### WEB-6 · 58 liens internes cassés et avertissements de fabrication rendus muets

`régression` · taille S · contre-vérifié, nuancé · #319

- **Où** : bin/build.js:86 ; chapter-01 (3), 02 (2), 03 (7), 04 (16), 05 (1), 06 (6), 07 (9), 08 (6), 09 (6 : l. 82, 928, 1281, 1282, 1713, 2146), appendix-a (2)
- **Constat** : 58 renvois visent une ancre ou une page absente : #callbacks, #paas, #function, #job-queue, #npm-scripts, ou encore ../chapter-03.index.html. Le script de fabrication devait signaler les problèmes, mais sa condition est inversée : il n'affiche les messages que lorsqu'il n'y en a aucun.
- **À corriger dans ce constat** : Fusionner avec OUTIL-10 pour les liens et OUTIL-09 pour la condition. Supprimer l'idée que le script aurait dû signaler ces liens : seul un contrôle des liens de dist/ peut le faire.
- **Action** : Corriger la condition de la ligne 86, ajouter un contrôle des liens internes aux tests (30 lignes suffisent) et réparer les 58 renvois au fil de la révision de chaque chapitre.
- **Preuve** (exécuté) : Script de contrôle sur repo26/dist : 58 liens. Lecture de build.js : `if (!memoryLogger.getMessages().length)`.
- **Recoupe** : OUTIL-10

### WEB-8 · Pied de page : retour au sommaire en 404 et icônes bloquées

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : src/docinfo-footer.html:5, 10-11, 17
- **Constat** : « Retour au sommaire général du livre » pointe vers /node.js/#chapitres, qui n'existe pas sur ce domaine. Les trois icônes sont prises sur thom4.net, ce que les navigateurs refusent pour un &lt;use> SVG d'une autre origine. Il n'y a pas de lien chapitre précédent / suivant.
- **Action** : Pointer vers ../#sommaire, intégrer les icônes dans la page et ajouter des liens précédent / suivant, utiles aux lecteurs comme aux robots.
- **Preuve** (exécuté) : curl https://apprendre-nodejs.fr/node.js/ : 404. Console Chrome : « Unsafe attempt to load URL https://thom4.net/assets/icons.svg ».
- **Recoupe** : OUTIL-05

### WEB-12 · Exemples interactifs : dépendance à RunKit et version de Node imprévisible

`régression` · taille S · contre-vérifié, nuancé

- **Où** : bin/build.js (asciidoctor-extension-interactive-runner) ; pages 3 à 9 et annexe A ; src/asciidoctor-toc-hash-scroll.js:15
- **Constat** : Les pages chargent embed.runkit.com et menuspy depuis unpkg. Sans attribut runner-node, l'extension demande la version de Node qui a fabriqué le site : v10 en ligne, v26 à la prochaine fabrication, sans garantie que RunKit la propose. L'état du service n'a pas pu être établi.
- **À corriger dans ce constat** : Fusionner avec OUTIL-06. Remplacer « l'état du service n'a pas pu être établi » par « service signalé mort par plusieurs sources ». Fixer runner-node devient sans objet : retirer l'extension. Garder la remarque sur menuspy, à héberger localement.
- **Action** : Tester RunKit depuis un réseau ouvert. S'il est à l'arrêt, retirer la promesse d'interactivité du README et de l'accueil. Dans tous les cas, fixer runner-node, héberger menuspy localement et prévoir un repli : lien vers le fichier et commande `node …`.
- **Preuve** (exécuté) : Lecture de l'extension (DEFAULT_NODE_VERSION = process.version). Classe CSS node-v10 en ligne, node-v26 dans repo26/dist. runkit.com et unpkg.com bloqués par le proxy, recherches web sans réponse sur l'état du service.
- **Recoupe** : OUTIL-06

### CH09-9 · « Écrire dès à présent le code du futur » : le problème posé n'existe plus

`Node 26` · taille M · contre-vérifié, confirmé · #147, #390

- **Où** : chapter-09/index.adoc:92-436 (Babel, preset-env, Traceur, polyfills, IE11, core-js 2)
- **Constat** : La section justifie la transpilation vers ECMAScript 5, le spread d'objet (ES2018) et le polyfill de Promise pour IE11. Ces fonctions sont natives partout depuis des années. Babel en est à la version 8.1.9 et core-js 2 est déprécié.
- **Action** : Remplacer ces 340 lignes par une page sur Baseline : comment savoir si une fonction est utilisable (nouvellement ou largement disponible), que faire sinon (amélioration progressive, polyfill ciblé). Réduire esprima, l'AST et Traceur à un encart historique. L'esprit « parier sur les standards » (l. 168) reste juste.
- **Preuve** (exécuté) : web-features 3.51.0 : js-modules largement disponibles depuis 2020-11-09, promise depuis 2018-01-29. npm view : @babel/core 8.1.9. Avertissement « core-js@&lt;3.23.3 is no longer maintained » à l'installation.

### CH09-10 · Importer des modules npm pour le Web : import map puis esbuild, au lieu de Browserify + Babel

`Node 26` · taille M · contre-vérifié, confirmé · #390, #322, #179, #296

- **Où** : chapter-09/index.adoc:554-680, 1238-1282 ; chapter-09/package.json:9-19
- **Constat** : Le chapitre dit que `import $ from 'jquery'` « ne fonctionne pas » sans Browserify. C'est vrai sans import map, mais les import maps sont largement disponibles depuis septembre 2025. browserify (17.0.1) et watchify (4.0.0, 2023) existent encore, mais n'apportent plus rien au lecteur débutant.
- **Action** : Garder la progression pédagogique (ça casse, on comprend, on répare) et changer la réparation : 1) import map vers node_modules, 2) esbuild en une commande quand le nombre de requêtes ou le poids le justifie, 3) un encart sur Vite pour les gros projets. Remplacer Rollup, unpkg et tinyify par ces deux étapes.
- **Preuve** (exécuté) : Prototype exécuté sous Node 26 : jQuery 4 chargé par import map dans Chrome ; `esbuild public/app.js --bundle --minify` produit 78,4 ko en 15 ms. web-features : import-maps « high » 2025-09-27.

### CH09-11 · React 15 en classes : à remplacer par un composant web, React 19 en option

`Node 26` · taille M · contre-vérifié, nuancé

- **Où** : chapter-09/index.adoc:877-966 ; chapter-09/examples/modules/react-app.js, date-interval.jsx ; examples/livereload/*, examples/ui/*
- **Constat** : Les exemples reposent sur React 15, les classes et `ReactDOM.render()`, retiré de React 19. Un lecteur qui installe React aujourd'hui ne peut pas les faire tourner. Le phrasé « pic de popularité en 2015 et 2016 » date le livre.
- **À corriger dans ce constat** : Avec React 19, l'exemple échoue sur ReactDOM.render(), à remplacer par createRoot(). Les classes restent prises en charge mais ne sont plus l'écriture mise en avant. Le remplacement par un composant web est un choix éditorial.
- **Action** : Faire de `<time-interval>` un élément personnalisé natif qui réutilise timer.js, sans dépendance. Garder un encadré React 19 (fonction + useState/useEffect) montrant le même timer.js. L'idée données / rendu / interactions est conservée.
- **Preuve** (exécuté) : react-dom 19.3.1 installé sous Node 26 : `typeof render` vaut undefined. Prototype : l'élément personnalisé affiche un &lt;time>, test Playwright réussi. web-features : éléments personnalisés largement disponibles depuis 2022-07-15.

### CH09-12 · Temps réel : section la plus solide, à alléger de ses dépendances

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-09/index.adoc:968-1223 ; chapter-09/examples/io/* ; chapter-09/server.js
- **Constat** : fetch, EventSource et WebSocket fonctionnent encore tels quels sous Node 26. Mais `node-fetch` est présenté comme nécessaire côté Node (l. 1073), faye-websocket sert à envoyer trois lignes de texte SSE, et rien ne dit que Node est désormais aussi client WebSocket.
- **Action** : SSE : l'écrire avec node:http seul (en-tête text/event-stream, une boucle). WebSocket : prendre `ws` pour le serveur et montrer le client natif de Node (l. 1200-1202 devient exécutable). Remplacer node-fetch et whatwg-fetch par le fetch natif. Signaler que EventSource reste derrière --experimental-eventsource dans Node et citer WebTransport en une phrase.
- **Preuve** (exécuté) : Les trois pages io/*.html testées avec Playwright : listes alimentées. `node -p 'typeof EventSource+" "+typeof WebSocket+" "+typeof fetch'` : undefined function function. Client WebSocket natif connecté au serveur du chapitre. nodejs.org/learn : pas de serveur WebSocket intégré.

### CH09-13 · Rechargement à chaud : livereactload et ses greffons sont abandonnés

`Node 26` · taille S · contre-vérifié, confirmé · #311

- **Où** : chapter-09/index.adoc:1284-1463 ; chapter-09/examples/livereload/*
- **Constat** : livereactload n'a plus de version depuis la 3.5.0, ud et browserify-hmr sont à l'arrêt. browser-sync est maintenu (3.0.4) et l'exemple `npm start -- --with-sync` fonctionne encore.
- **Action** : Garder browser-sync ou, mieux pour comprendre, écrire un rechargement automatique d'une quinzaine de lignes : `node --watch` côté serveur et le SSE vu juste avant côté page. Expliquer le remplacement à chaud en un paragraphe, avec Vite comme outil qui le fournit.
- **Preuve** (exécuté) : `node server.js --with-sync` sous Node 26 : proxy browser-sync actif, réponse 200. npm view : livereactload 3.5.0, browserify-hmr 0.4.1, ud 3.3.1, vite 8.4.5. `node --help` : options --watch.

### CH09-14 · Sass : node-sass est mort et le CSS natif couvre l'essentiel

`Node 26` · taille S · contre-vérifié, confirmé · #425, #406

- **Où** : chapter-09/index.adoc:1465-1610 ; chapter-09/examples/ui/*
- **Constat** : node-sass est déprécié et sassify (4.0.1, dépendant de node-sass) plante au chargement. L'imbrication CSS et les propriétés personnalisées sont largement disponibles. Seule la boucle `@each` de buttons.scss demande encore Sass.
- **Action** : Réécrire l'exemple en CSS natif (imbrication, variables, @layer) puis montrer en encart le même fichier avec `npx sass`, qui compile buttons.scss sans changement. Supprimer la section sassify. Éviter l'import de CSS en module (`with {type: 'css'}`), pas encore Baseline.
- **Preuve** (exécuté) : `npx sass examples/ui/buttons.scss` (sass 2.3.0) : même CSS que buttons.css. `npm run build:buttons` sous Node 26 : plantage dans sassify/lib/index.js. web-features : nesting « high » 2026-06-11, css-modules Baseline false.

### CH09-15 · Images : imagemin et gm ne sont plus des références

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-09/index.adoc:1612-1721
- **Constat** : gm, proposé en alternative, est officiellement arrêté par son auteur. imagemin-cli n'a pas bougé depuis 2024. Aucun format moderne n'est cité, alors qu'AVIF est largement disponible.
- **Action** : Recentrer la section sur sharp : un script de dix lignes qui redimensionne et exporte en AVIF ou WebP, plus svgo pour le SVG. Ajouter `loading="lazy"` et `srcset`. Retirer gm et imagemin.
- **Preuve** (exécuté) : npm view : gm « has been sunset », imagemin-cli 8.0.0 (2024-09), sharp 0.35.6 (2026-11), svgo 4.1.0. sharp sous Node 26 : modules-time.png (92 715 octets) redimensionné à 500 px en AVIF, 9 325 octets. web-features : avif « high » 2026-07-25.

### CH09-16 · Tests : Karma, Enzyme et chai-enzyme à remplacer par node:test et Playwright

`Node 26` · taille M · contre-vérifié, confirmé · #411, #461, #141

- **Où** : chapter-09/index.adoc:1795-2172 ; chapter-09/karma.conf.js ; chapter-09/examples/tests*, tests-browser/*
- **Constat** : Karma se déclare lui-même « deprecated ». Enzyme n'a pas de version depuis la 3.11.0, celle du chapitre est la 2.9. Les suites passent encore (9 tests mocha, 10 tests Karma dans Chrome 159), mais apprendre ces outils aujourd'hui serait une impasse.
- **Action** : node:test + node:assert pour timer.js, avec horloge simulée. Playwright pour les tests navigateur (Chromium, Firefox, WebKit), couverture et comparaison d'images comprises. Conserver chai et mocha en une phrase de vocabulaire. Citer Vitest comme alternative si l'on prend Vite.
- **Preuve** (exécuté) : README de karma-runner/karma : « Karma is deprecated and is not accepting new features or general bug fixes ». Prototype : 2 tests node:test + Playwright réussis en 0,84 s. npm view : enzyme 3.11.0, playwright 1.66.1.

### CH09-17 · Intégration continue : Travis CI et l'iPhone 4S de BrowserStack

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-09/index.adoc:2174-2318, 2325 ; chapter-09/.travis.yml:2 ; chapter-09/karma.conf.js:51-58
- **Constat** : Travis CI est donné « gratuit pour les projets open source », ce qui n'est plus vrai depuis fin 2020. L'exemple vise un iPhone 4S sous iOS 5.1 via un lanceur Karma. `.travis.yml` contient l'attribut AsciiDoc `{nodeCurrentVersion}`, donc le fichier n'est pas valide hors du livre.
- **À corriger dans ce constat** : Travis CI n'est plus gratuit d'office pour l'open source : des crédits peuvent être accordés sur demande. Le fichier .travis.yml est syntaxiquement valide, mais sa version de Node est un attribut AsciiDoc non remplacé, donc inutilisable tel quel.
- **Action** : Réécrire avec un flux GitHub Actions (setup-node 26, `npx playwright install --with-deps`, `npm test`) réellement exécuté dans le dépôt. Réduire BrowserStack et Sauce Labs à une phrase sur les vrais appareils. Coordonner avec le chapitre 6.
- **Preuve** (source web) : Recherche web : Wikipédia et The Register (novembre 2020) sur la fin de l'offre gratuite. Lecture de .travis.yml. Offre BrowserStack actuelle et présence d'iOS 5.1 non vérifiées.

### WEB-3 · Une 2e édition est annoncée par Eyrolles, le site vend encore la première

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : docs/web-header.adoc:7-13 ; src/docinfo.html:9-10 (isbn, release_date) ; README.md:45-57
- **Constat** : Eyrolles référence une 2e édition (ISBN 978-2-212-67916-8, 32 €), datée d'octobre ou de décembre 2026 selon la page. Le papier de 2018 est indiqué indisponible. Chaque chapitre en ligne invite pourtant à acheter la première édition.
- **À corriger dans ce constat** : Écrire : « une fiche de 2e édition existe depuis 2021 au moins, jamais vue disponible ; les dates d'octobre et de décembre 2026 ne sont pas fiables ». Ce n'est pas l'annonce d'une parution. Ne changer ni l'ISBN ni la date de docinfo.html avant la réponse de l'auteur.
- **Action** : Demander à l'auteur le statut exact et ce que le contrat autorise en ligne. Puis mettre à jour l'encart, l'ISBN et la date dans docinfo.html, et le README. Cette réponse conditionne aussi WEB-16 et WEB-19.
- **Preuve** (source web) : Recherche web : eyrolles.com/Informatique/Livre/node-js-9782212679168, editions-eyrolles.com/livre/node-js-1 et /livre/node-js. Pages lues par extraits de recherche, non ouvertes ; les dates se contredisent.
- **Recoupe** : OUTIL-26

### CH09-19 · Inverser la thèse du chapitre : la plateforme d'abord, l'outillage ensuite

`philosophie` · taille L · non contre-vérifié · #390, #322, #279

- **Où** : chapter-09/index.adoc:14-88, 664-679, 2320-2332
- **Constat** : Le chapitre défend l'idée que Node sert à « assembler du code » pour le rendre utilisable dans une balise script. En 2026, le navigateur importe, isole les composants et imbrique le CSS seul. Node devient l'atelier : servir, vérifier, optimiser.
- **Action** : Nouveau plan : 1) ce que le navigateur sait faire (modules, import map, dialog, popover, view transitions en survol) ; 2) du plug-in jQuery au composant web, avec timer.js partagé ; 3) temps réel ; 4) atelier Node (--watch, esbuild, sharp) ; 5) que tester, node:test, Playwright, CI. Environ 40 % du texte se garde, 60 % se jette ou se réécrit.
- **Preuve** (exécuté) : Prototype couvrant les points 1 à 5 en 59 lignes : 7 paquets installés contre 1225, 0 vulnérabilité, tests réussis sous Node 26. Part gardée ou jetée : estimation personnelle d'après la lecture.

### CH09-20 · Apprendre à juger le front-end généré par une IA

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-09/index.adoc:712-760 (syndrome du plug-in jQuery), 1737-1793 (Que tester ?)
- **Constat** : Le front-end est un terrain où un agent produit vite du code plausible et daté. La documentation de Chrome constate que les agents proposent par défaut des solutions anciennes. Le chapitre a déjà les deux outils pour y répondre : une critique argumentée d'un mauvais code et la section « Que tester ? ».
- **Action** : En faire le fil du chapitre. Exercice 1 : faire écrire l'horloge par un agent et la relire avec la grille du syndrome jQuery. Exercice 2 : écrire d'abord le test Playwright, puis laisser l'agent coder. Exercice 3 : fixer une cible Baseline dans la consigne et comparer. Rester indépendant d'un outil nommé.
- **Preuve** (source web) : Recherche web : developer.chrome.com/docs/modern-web-guidance, « AI coding agents tend to default to older » ; exemple de cible Baseline dans AGENTS.md. Le bénéfice pédagogique est un choix d'auteur, pas un fait mesuré.

### WEB-15 · Découper les longs chapitres et stabiliser les ancres

`philosophie` · taille M · non contre-vérifié · #319, #279

- **Où** : bin/build.js:33 (idprefix) ; chapter-03, 04, 07, 09/index.adoc
- **Constat** : Les chapitres 3, 4, 7 et 9 comptent 130 000 à 217 000 caractères de texte sur une seule page. Claude Code documente une lecture limitée à 100 000 caractères par appel : la fin d'un chapitre peut lui échapper. Beaucoup de titres ont une ancre dérivée du texte (« écrire_dès_à_présent_le_code_dufutur ») qui casse à la moindre reformulation, et aucun titre n'est cliquable.
- **Action** : Publier une page par grande section en gardant la page complète du chapitre. Donner une ancre explicite et courte à chaque titre, avec alias pour les anciennes. Activer sectanchors. Bénéfice certain pour les humains (mobile, liens profonds), probable pour les agents.
- **Preuve** (exécuté) : pandoc en texte brut : 129 718, 217 401, 163 532 et 142 747 caractères. Limite lue par extrait de recherche sur code.claude.com/docs/en/tools-reference. 14 titres sur 33 sans ancre explicite au chapitre 9.

### WEB-16 · Une adresse par édition, avec la v1 marquée comme archive

`philosophie` · taille S · non contre-vérifié · #269

- **Où** : https://apprendre-nodejs.fr/v1/ ; .github/workflows/deploy.yml ; index.adoc
- **Constat** : Le site n'a qu'une version, écrite pour Node 10. C'est elle que les moteurs et les robots ont lue. Mettre à jour en écrasant /v1/ efface la référence de l'édition papier. Publier à côté sans signal laisse circuler les vieux conseils.
- **Action** : Garder /v1/ figé avec un bandeau « archive, Node 10 » et un lien vers la section équivalente. Publier la nouvelle édition sous /v2/ avec sa propre canonical. Appliquer le bandeau sans attendre la réécriture. Vérifier d'abord avec Eyrolles ce qui peut être en ligne (WEB-3).
- **Preuve** (lu dans le dépôt) : Lecture du site et du dépôt. C'est une recommandation d'architecture ; l'effet sur les réponses des IA n'est pas mesuré.

## P3 — confort et maintenance

### WEB-1 · Le site publié n'a plus de feuille de style : blog.css renvoie 404

`régression` · taille S · contre-vérifié, nuancé

- **Où** : src/docinfo.html:1 ; src/book.css (variables --dark-accent)
- **Constat** : Toutes les pages chargent https://thom4.net/styles/blog.css?v=v3.3.2, supprimée lors de la refonte de thom4.net. Le livre s'affiche en Times New Roman, sans couleurs de titres. C'est le défaut le plus visible du site et le moins cher à corriger.
- **À corriger dans ce constat** : Fusionner avec OUTIL-04. Retirer « le moins cher à corriger » : c'est le défaut le plus visible, mais il gêne sans tromper.
- **Action** : Rapatrier une petite feuille de style autonome dans src/ et l'intégrer à book.css. Ne plus dépendre d'un autre site pour l'affichage du livre.
- **Preuve** (exécuté) : curl : 404 avec et sans paramètre. Playwright : ERR_BLOCKED_BY_ORB, police calculée « Times New Roman ».
- **Recoupe** : OUTIL-04

### WEB-5 · Les sections sont numérotées avec un chapitre d'avance

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-01 à chapter-09/index.adoc:1 (:chapter-number:) ; docs/web-header.adoc:5
- **Constat** : Le chapitre 9 commence à « 10. Quel rapport… » et finit à « 17. Conclusion ». Le chapitre 2 commence à « 3. ». Asciidoctor utilise l'attribut chapter-number comme compteur et l'incrémente à chaque section.
- **À corriger dans ce constat** : Fusionner avec OUTIL-11. Préciser que la condition ifdef::chapter-number[] de web-header.adoc:5 doit aussi être renommée.
- **Action** : Renommer l'attribut maison (par exemple :numero-chapitre:) dans les neuf chapitres et dans web-header.adoc. Les sections repartent alors à 1. Pour obtenir 9.1, il faudra un préfixe dans le gabarit.
- **Preuve** (exécuté) : Sommaires des neuf pages en ligne. Test sur une copie : attribut renommé, la première section devient « 1. ».
- **Recoupe** : OUTIL-11

### WEB-7 · Identifiants en double : le DocBook produit n'est pas du XML valide

`régression` · taille S · contre-vérifié, nuancé · #319

- **Où** : book.adoc ; ancres modules, install, script, path, fs, http, errors, cli, update, start, package.json, ci, webapp, templating, dev, advanced, testing
- **Constat** : 17 identifiants servent dans plusieurs chapitres, dont `modules` trois fois. Le livre entier est donc ambigu et 36 renvois y sont orphelins. Par ailleurs, book.xml contient un `&&` non échappé (l. 13509) qui empêche tout outil XML de le lire. L'intégration continue ne valide que l'ODT.
- **À corriger dans ce constat** : Séparer les deux causes : doublons (OUTIL-09) et XML mal formé (OUTIL-13). Garder les anciennes ancres comme alias recréerait les doublons dans book.adoc : limiter ces alias à la version HTML par chapitre. book.xml n'est pas publié (404) : P3.
- **Action** : Préfixer les ancres par chapitre (ch05-modules) en gardant les anciennes comme alias, car elles sont publiques. Corriger l'échappement et ajouter `xmllint --noout dist/book.xml` au flux de publication.
- **Preuve** (exécuté) : Asciidoctor : 18 avertissements « id assigned to section already in use ». xmllint : « xmlParseEntityRef: no name » ligne 13509. pandoc refuse le fichier.
- **Recoupe** : OUTIL-13

### CH09-7 · Coquilles du chapitre 9

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-09/index.adoc:64, 82, 126, 257, 462, 913, 1141, 1522, 1561, 2266, 2312
- **Constat** : « aussi aussi bien » (64), « Dépendences » (82), « Aryia » pour Ariya (126), « un certaine logique » (257), « la base &lt;script> » pour balise (462), « TimeInterval » pour DateInterval (913), « devrait concerner qu' » sans « ne » (1141), « button.css » pour buttons.css (1522), « deux avantages » suivi de trois puces (2266), « configurable » au singulier (2312). L. 1561 : le mot `indexterm` seul s'affiche dans la page publiée.
- **Action** : Corriger en une passe. Supprimer la ligne 1561.
- **Preuve** (lu dans le dépôt) : Lecture intégrale ; `grep -n indexterm` sur la page en ligne du chapitre 9 : ligne 3651.

### CH09-8 · URL et projets renommés dans le chapitre 9

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-09/index.adoc:260, 288-291, 358, 626, 709, 887, 961, 1475, 1697, 1908
- **Constat** : reactjs.org est devenu react.dev et sharp.dimens.io est devenu sharp.pixelplumbing.com. babel-preset-env est remplacé par @babel/preset-env. qa.polyfill.io est à retirer. Le Chrome Web Store et le guide Browserify (compte substack) ont aussi déménagé, à confirmer.
- **Action** : Mettre à jour les liens des passages conservés, laisser tomber les autres avec leur section. Contrôler les redirections depuis un réseau ouvert.
- **Preuve** (exécuté) : `npm view react homepage` : https://react.dev/ ; `npm view sharp homepage` : https://sharp.pixelplumbing.com ; babel-preset-env figé en 1.7.0. Les autres adresses n'ont pas pu être appelées depuis ce bac à sable.

### CH09-18 · 4 Mo de fichiers générés sont versionnés et publiés avec le module npm

`maintenance` · taille XS · non contre-vérifié · #294

- **Où** : chapter-09/examples/**/*-browserify.js, chapter-09/examples/polyfills.js (7 fichiers) ; .npmignore
- **Constat** : Sept bundles Browserify pèsent 4,0 Mo, soit les trois quarts du dossier du chapitre. Ils embarquent React 15 et jQuery 3.4.1, déprécié, et partent dans le paquet npm nodebook (20 Mo décompressés pour la 1.0.14).
- **Action** : Les supprimer du dépôt et les produire à la demande par un script. Avec la version sans bundler, la question disparaît.
- **Preuve** (exécuté) : Somme des tailles : 4 035 695 octets. `npm view nodebook dist.unpackedSize` : 20 046 556, 644 fichiers.

### CH09-21 · Captures et vidéos à refaire ou à retirer

`maintenance` · taille S · non contre-vérifié

- **Où** : chapter-09/images/* ; chapter-09/videos/* ; chapter-09/index.adoc:315, 385, 965, 1986, 2044, 2196, 2317
- **Constat** : Trois des quatre vidéos illustrent des outils abandonnés (react-hmr, karma-browsers, karma-browserstack), comme les captures mocha-react, react-devtools et travis-ci. eventsource-ui.png n'est utilisé nulle part. Les vidéos n'ont ni sous-titres ni texte équivalent.
- **Action** : Supprimer eventsource-ui.png et les médias liés aux sections retirées. Refaire les trois traces réseau (fetch, EventSource, WebSocket) sur un navigateur actuel. Remplacer les vidéos par une suite de captures commentées.
- **Preuve** (lu dans le dépôt) : Comparaison des macros image:: et video:: avec le contenu des dossiers images et videos.

### WEB-9 · En-tête des pages : pas de description, d'URL canonique ni de titre de partage

`maintenance` · taille S · contre-vérifié, confirmé

- **Où** : src/docinfo.html ; index.adoc:1-5
- **Constat** : Aucune des 12 pages n'a de meta description, de lien canonical, d'og:title, d'og:description ni d'og:url. Les titres sont ambigus hors contexte : « Jouer avec npm », sans nom du livre. L'icône du site renvoie 404.
- **Action** : Ajouter un attribut :description: par chapitre et générer canonical, og:title, og:description et og:url. Suffixer les titres par le nom du livre. Utile d'abord aux humains : résultats de recherche, partages, onglets.
- **Preuve** (exécuté) : Mesure des 12 pages en ligne (script measure.py) : description et canonical absents partout ; og limité à type, image, locale et site_name.

### WEB-10 · Ni date, ni version de Node fiable, ni licence sur les pages

`maintenance` · taille S · contre-vérifié, nuancé · #164

- **Où** : bin/build.js:24-25 (revdate!, nofooter) ; src/docinfo-footer.html ; README.md:209-210, 220
- **Constat** : La fabrication désactive la date de révision et le pied de page. La licence CC BY-NC-SA et la licence MIT des exemples ne figurent que dans le README, dont le lien « licence MIT » vise un fichier LICENSE inexistant (c'est LICENSE.MIT).
- **À corriger dans ce constat** : Titre à retenir : « Ni date de vérification ni licence sur les pages ». La version de Node est indiquée dans 8 pages sur 12 ; elle manque à l'accueil, à l'avant-propos et aux chapitres 1 et 3. C'est un manque d'information, pas une erreur : P3.
- **Action** : Afficher en tête de chapitre : « vérifié avec Node 26.x le JJ/MM/AAAA », issu des tests, et la licence en pied de page avec rel="license". Corriger le lien du README. C'est le signal de confiance le plus utile, pour un humain comme pour un agent.
- **Preuve** (exécuté) : Recherche de « Creative Commons » et « CC BY » dans les 12 pages en ligne : aucun résultat.

### WEB-11 · Racine en meta refresh, ni sitemap ni robots.txt

`maintenance` · taille XS · non contre-vérifié

- **Où** : https://apprendre-nodejs.fr/ (hors dépôt) ; robots.txt, sitemap.xml
- **Constat** : La racine renvoie 49 octets, un meta refresh vers /v1 sans titre, puis une redirection 302 vers /v1/. robots.txt et sitemap.xml répondent 404. L'absence de robots.txt équivaut à tout autoriser, c'est donc un manque de choix plus qu'une panne.
- **Action** : Remplacer par une redirection HTTP si l'hébergeur le permet, sinon par une vraie page d'accueil listant les éditions. Générer sitemap.xml (12 URL avec lastmod) et robots.txt pendant la fabrication. Versionner ces fichiers dans le dépôt.
- **Preuve** (exécuté) : curl sur /, /v1, /robots.txt et /sitemap.xml : 200 (49 octets), 302, 404, 404.

### WEB-13 · Accessibilité et mobile : cinq défauts simples

`maintenance` · taille M · contre-vérifié, nuancé

- **Où** : thème Prism (bin/build.js) ; macros image:: de tous les chapitres ; chapter-01/index.adoc:205, 229 ; chapter-09/index.adoc:961
- **Constat** : Contraste insuffisant de la coloration (3,28 à 4,05 contre 4,5 attendu) : 817 éléments au chapitre 3. Pas de repère main ni nav. Textes alternatifs tirés du nom de fichier (« 7112862941 3b8c8e9916 o d »). Deux vidéos YouTube sans titre. Sur mobile, le chapitre 9 déborde (551 px pour 390).
- **À corriger dans ce constat** : Contraste minimal mesuré : 2,28 (et non 3,28), jusqu'à 4,05. Débordement mobile dans les trois chapitres testés : 535 px (ch. 1), 677 px (ch. 3), 551 px (ch. 9). Vrai sujet d'accessibilité, mais P3 selon l'échelle retenue.
- **Action** : Choisir une palette de code contrastée, ajouter main et nav dans le gabarit, écrire un vrai texte alternatif pour les quelque 85 images, titrer les iframes et ajouter `overflow-wrap: anywhere`. La palette et le débordement se règlent avec WEB-1.
- **Preuve** (exécuté) : axe-core et Playwright sur quatre pages en ligne ; mesure de scrollWidth à 390 px ; script measure.py pour les attributs alt.

### WEB-14 · Liens MDN mal formés par la macro mdn::

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : src/asciidoctor-extension-mdn.js:39
- **Constat** : La macro fabrique https://developer.mozilla.org/docs/fr/… alors que MDN utilise /fr/docs/…. Treize liens en ligne ont cette forme, dont deux au chapitre 9 (Server-sent_events, WebSockets), eux-mêmes privés du dossier Web/API.
- **À corriger dans ce constat** : Écrire « adresses d'une forme inhabituelle, à tester », pas « liens cassés ». OUTIL-28 est plus complet : il signale aussi DateTimeFormat, sans Intl/, au chapitre 3.
- **Action** : Corriger le gabarit en /${lang}/docs/, indiquer l'espace de noms web dans les deux appels du chapitre 9, puis vérifier les treize cibles depuis un réseau ouvert.
- **Preuve** (lu dans le dépôt) : Comptage dans les pages en ligne : 13 liens /docs/fr, 2 liens /fr/docs. Réponse de MDN non testée (hôte bloqué).
- **Recoupe** : OUTIL-28

### WEB-17 · Publier le Markdown de chaque page : faisable, utile, à vendre sans excès

`philosophie` · taille S · non contre-vérifié

- **Où** : bin/build.js ; package.json (scripts build:*)
- **Constat** : La source AsciiDoc se convertit bien : @asciidoctor/reducer résout les inclusions, downdoc produit le Markdown en 0,3 s, avec langage et nom de fichier sur les blocs. Le chapitre 9 passe de 300 ko de HTML à 111 ko. Il reste à filtrer les 142 indexterm, 31 RemarquePreTitre et les macros mdn::. Un essai fournisseur (Mintlify, juillet 2026) annonce 26 à 60 % de jetons en moins, mais une exactitude inchangée (94 à 99 %).
- **Action** : Ajouter `build:md`, publier index.md à côté de chaque page avec un lien « Version Markdown » visible. Donner un langage aux 329 blocs de code sur 723 qui n'en ont pas (console, text). Le gain prouvé porte sur le coût et la navigation, pas sur la qualité des réponses.
- **Preuve** (exécuté) : Conversion exécutée : tmp-CH09/md/ch9.md, 110 887 octets. Comptage des blocs sur les pages en ligne. Recherche web : mintlify.com/blog/llms-txt-agent-benchmark ; Claude Code envoie un en-tête Accept préférant le Markdown (code.claude.com). Un hébergement statique ne négocie pas ce format, d'où les fichiers .md.

### WEB-18 · llms.txt et JSON-LD : deux paris bon marché, à présenter comme tels

`philosophie` · taille XS · non contre-vérifié

- **Où** : absents : /v1/llms.txt (404), application/ld+json (0 page sur 12)
- **Constat** : llms.txt n'est presque pas demandé : 408 visites sur plus de 500 millions de passages de robots IA (Limy), 97 % des fichiers sans aucune requête (Ahrefs). Google écrit que son moteur l'ignore et qu'aucun balisage particulier n'est requis pour ses réponses IA. En revanche, quand un agent reçoit le lien, ce plan réduit ses erreurs de navigation (essai Mintlify).
- **Action** : Générer llms.txt comme sous-produit de WEB-17 et le lier depuis les pages Markdown, sans y passer plus d'une heure. Pour JSON-LD, un bloc Book unique avec auteur, langue, licence et date suffit. Ne promettre aucun gain de visibilité.
- **Preuve** (source web) : Recherche web : developers.google.com/search/docs/fundamentals/ai-optimization-guide et /search/updates (juin 2026), limy.ai, étude Ahrefs citée par des tiers, mintlify.com. Sources surtout commerciales, lues par extraits.

### WEB-19 · Décider qui peut entraîner, indexer ou consulter le livre

`philosophie` · taille S · non contre-vérifié

- **Où** : robots.txt (absent) ; README.md:207-210 ; LICENSE.CC
- **Constat** : Rien n'exprime la volonté de l'auteur. En France, l'opposition à la fouille de textes doit être lisible par une machine ; une mention CC BY-NC-SA dans un README ne suffit probablement pas. Les robots se distinguent désormais par usage : entraînement (ClaudeBot, GPTBot), recherche (Claude-SearchBot, OAI-SearchBot), consultation à la demande (Claude-User, ChatGPT-User).
- **Action** : Choix cohérent avec le souhait d'être cité : autoriser recherche et consultation, trancher à part pour l'entraînement, après accord d'Eyrolles. L'écrire dans robots.txt et dans une page de licence. Attendre avant d'adopter Content-Usage (IETF AIPREF), encore à l'état de brouillon.
- **Preuve** (source web) : Recherche web : support.claude.com article 8896518 ; articles sur L. 122-5-3 CPI et le décret du 23 juin 2022 ; draft-ietf-aipref-attach-05 (août 2026) et vocab-09 (décembre 2026). Ce n'est pas un avis juridique ; contrat d'édition non consulté.

### WEB-20 · Le module npm nodebook comme « skill » d'agent : piste crédible ; serveur MCP : à écarter

`philosophie` · taille M · non contre-vérifié · #294

- **Où** : package.json ; bin/cli.js ; .npmignore ; racine (pas d'AGENTS.md)
- **Constat** : Le livre est déjà un paquet npm avec exemples exécutables. Une convention émergente place un dossier skills/ avec SKILL.md dans les paquets, et l'équipe Chrome distribue ainsi ses guides web. Un serveur MCP pour douze pages statiques ajouterait un service à maintenir sans besoin démontré.
- **Action** : Après la mise à niveau seulement, joindre skills/nodebook/SKILL.md et les chapitres en Markdown, avec une consigne de tuteur : faire essayer et expliquer, ne pas donner la solution. Pour les contributeurs, un AGENTS.md court (fabriquer, tester, conventions AsciiDoc). Les études sur ce dernier se contredisent.
- **Preuve** (source web) : Recherche web : paquets skills et skills-npm, developer.chrome.com/docs/modern-web-guidance, arXiv 2601.20404 (durée médiane −28,6 %) contre une étude d'ETH Zurich citée par un tiers (−2 à −3 %). Aucune mesure d'usage pour un livre.

## Ce qui n'a pas pu être vérifié

- État réel de RunKit, menuspy sur unpkg, BrowserStack (iOS 5.1), Sauce Labs, et redirections des liens du chapitre 9 : hôtes bloqués par le proxy. - Pages de Google, Anthropic, IETF, Eyrolles et des études sur llms.txt lues par extraits de recherche, pas ouvertes. Les chiffres viennent surtout d'éditeurs ayant un intérêt commercial. - Statut et date de la 2e édition, contrat Eyrolles, droits de mise en ligne : à demander à l'auteur. - Hébergement actuel du site : déduit des adresses et des en-têtes, non confirmé. - Commandes imagemin et sharp-cli du chapitre non jugées : elles échouent ici, mais les dépendances étaient installées sans leurs scripts. - Vidéos non visionnées (pointeurs Git LFS dans le dépôt ; une seule vérifiée en ligne, bien servie). - Accessibilité : contrôle automatique sur quatre pages seulement, sans lecteur d'écran ni audit RGAA complet. - Tests navigateur faits dans Chromium uniquement, pas dans Firefox ni WebKit. - Journaux de visite du site non disponibles : impossible de dire quels robots le lisent aujourd'hui.
