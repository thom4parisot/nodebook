# Chapitre 4 — Jouer avec Node.js

[← Synthèse](README.md) · 46 constats : 1 P1, 28 P2, 17 P3

> Environ la moitié du bloc tient : le parcours module par module, le ton et 60 à 70 des 86 exemples s'exécutent sous Node 26 et affichent ce qui est annoncé. Trois zones se réécrivent : « Le futur : les modules ECMAScript » (presque toutes ses affirmations sont devenues fausses), la gestion de l'asynchrone (aucun `async/await` dans les 86 exemples) et le client HTTP (`https.request` au lieu de `fetch`). Seuls 6 à 8 points bloquent réellement le lecteur, et la plupart étaient déjà faux sous Node 10. Les branches `master` et `node/v14` (PR 473) contiennent déjà un brouillon de l'auteur pour ce chapitre : section « concepts » et module `fs` en promesses. Idée directrice : faire d'ESM et des promesses le cas normal, reléguer CommonJS et les callbacks au rang de « savoir les lire », et transformer le catalogue d'API en apprentissage des modèles mentaux, de la lecture d'erreurs et de l'exécution prudente de code qu'on n'a pas écrit.

## Ce qui tient, à ne pas toucher

- La progression par petits exemples exécutables, un fichier par idée, avec repères numérotés et sortie attendue.
- La séquence « serveur HTTP » : server.js, web-server.js, web-server-ok.js, web-server-routes.js. Tout fonctionne sous Node 26 et le `à` mal affiché est une excellente accroche (seule l'explication ASCII est à corriger).
- L'enquête sur les modules : parent/enfant qui renvoie `undefined`, puis double-import et sa question « 1 ou 3 ? ». Le procédé pédagogique est à transposer en ESM, pas à remplacer.
- Les sections path et os, à quelques fiches près : exemples justes sous Node 26 et utiles pour Windows, Linux et macOS.
- L'explication des arguments et options, dont l'image de la machine à laver, et celle des flux standards avec grep et les redirections.
- L'argument `ls` contre `fs.readdir` (l.1799-1811), bon exemple de choix raisonné entre deux solutions.
- La section « S'en sortir quand ça ne se passe pas comme prévu » dans son principe : lire une trace, distinguer syntaxe et exécution, tableau des codes d'erreur système.
- L'exemple de dépréciation `new Buffer(10)`, toujours valable : même message DEP0005 sous Node 26.
- Le ton : première personne, encouragements, questions posées au lecteur, écriture inclusive.

## P1 — le lecteur est bloqué ou exposé

### CH04-04 · L'encadré « Module esm » donne deux commandes qui plantent

`régression` · taille XS · contre-vérifié, confirmé · #389

- **Où** : chapter-04/index.adoc:3116-3137 et 3725-3727 ; chapter-04/package.json (dépendance esm)
- **Constat** : `node -r esm modules/ecmascript.js` et `… ecmascript.mjs` échouent avec « TypeError: Function.prototype.apply was called on undefined ». Le module n'a pas eu de publication depuis 3.2.25 et n'a plus d'utilité : Node 26 exécute ces deux fichiers sans rien ajouter.
- **Action** : Supprimer l'encadré, la phrase l.3725-3727 et la dépendance `esm` du chapitre.
- **Preuve** (exécuté) : Exécution dans repo26 avec esm 3.2.22 : code 1 pour les deux commandes. `npm view esm` : 3.2.25, modifié en mars 2023. `node modules/ecmascript.js` et `.mjs` : affichent 1.

## P2 — le lecteur est trompé ou lit du périmé

### CH04-01 · http/request.js et http/request-advanced.js ne rendent plus la main

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/examples/http/request.js:10-18 ; chapter-04/examples/http/request-advanced.js:6-14 ; chapter-04/index.adoc:1311-1339
- **Constat** : Les deux scripts affichent la date puis restent bloqués. Cause : depuis Node 19, `http.globalAgent` garde les connexions ouvertes (keep-alive). Or l'écouteur 'response' ne lit jamais le corps, même vide pour un HEAD : 'end' n'est pas émis, le socket n'est pas rendu à l'agent et retient la boucle d'événements.
- **À corriger dans ce constat** : Sous Node 26, les deux scripts affichent la date attendue mais ne rendent pas la main : ils durent tant que le serveur garde la connexion inactive ouverte (4 s contre un serveur local réglé sur 3 s, plus de 8 min contre apprendre-nodejs.fr). C'est la seule vraie régression de Node 26 parmi les six constats P1 du lot, avec le module esm (CH04-04). Correction inchangée : response.resume().
- **Action** : Ajouter `response.resume()` dans l'écouteur 'response' et l'expliquer en une phrase (« une réponse se consomme toujours, même vide »). En profiter pour alimenter la section « Le programme ne se termine pas » (l.3501), dont c'est un cas d'école.
- **Preuve** (exécuté) : Variantes exécutées sous 26.15.1 : agent par défaut sans consommation = toujours actif après 12 s (HEAD et GET) ; avec `resume()` = sortie en 0,6 s ; `agent:false` ou `new https.Agent({keepAlive:false})` = sortie en 0,5 à 0,8 s. Doc http v26, globalAgent : « v19.0.0: The agent now uses HTTP Keep-Alive and a 5 second timeout by default » et « the data from the response object must be consumed ».

### CH04-02 · errors/on-error.js plante au lieu d'afficher l'erreur interceptée

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/examples/errors/on-error.js:3-5 ; chapter-04/index.adoc:3413-3434
- **Constat** : L'exemple émet 'error' AVANT d'enregistrer l'écouteur : le processus s'arrête avec « Unhandled 'error' event ». Il démontre donc l'inverse du texte et fait doublon avec on-error-uncaught.js. Le défaut existe déjà sous Node 10.
- **À corriger dans ce constat** : Erreur d'origine du livre, déjà présente sous Node 10, et non régression de Node 26. À corriger en inversant les deux instructions et les repères &lt;1>/&lt;2>.
- **Action** : Enregistrer `process.on('error', …)` avant `process.emit('error', …)`, inverser les repères &lt;1>/&lt;2>. Mieux : remplacer `process` par un `EventEmitter` ou un flux, plus réaliste.
- **Preuve** (exécuté) : Code de sortie 1 sous 10.24.1 et 26.15.1 ; l'ordre inversé affiche bien « Oops ! » sous 26.

### CH04-03 · child_process/spawn.js n'affiche rien depuis le dossier des exemples

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/examples/child_process/spawn.js:3 ; chapter-04/index.adoc:1856-1863
- **Constat** : Le script lance `cat package.json` dans le répertoire courant. Le lecteur est placé dans `chapter-04/examples` par `cd $(nodebook dir chapter-04)`, où aucun package.json n'existe. Sortie vide, code 0, aucune erreur visible, alors que &lt;3> promet « le contenu du fichier package.json ».
- **À corriger dans ce constat** : Défaut antérieur à Node 26. Le texte promet « le contenu du fichier package.json » alors qu'aucun package.json n'existe dans le dossier où le livre place le lecteur.
- **Action** : Passer `join(import.meta.dirname, 'package.json')` (un fichier existe dans child_process/) ou l'option `cwd`. Écouter aussi `stderr` et 'close' pour que l'échec se voie.
- **Preuve** (exécuté) : `node child_process/spawn.js` lancé depuis examples/ : aucune sortie, code 0. bin/commands/dir.js renvoie bien `<chapitre>/examples`.

### CH04-05 · Deux options V8 citées n'existent pas : Node refuse de démarrer

`régression` · taille XS · contre-vérifié, nuancé · #463

- **Où** : chapter-04/index.adoc:3820-3824
- **Constat** : `--mem_old_space_limit` n'existe ni en v10 ni en v26, et `--gc_inverval` est une coquille. Dans les deux cas : « bad option ». La description de gc-interval est aussi fausse : la valeur est un nombre d'allocations, pas de cycles.
- **À corriger dans ce constat** : Deux noms d'option faux depuis l'origine (et non une régression) : écrire `--max-old-space-size` et `--gc-interval` (« nombre d'allocations entre deux passages du ramasse-miettes »). La PR 463 ne corrige que le second.
- **Action** : Remplacer par `--max-old-space-size=<Mo>` (et citer `--max-old-space-size-percentage`) et `--gc-interval`. Écrire toutes les options avec des tirets. La PR 463 ne corrige que la seconde.
- **Preuve** (exécuté) : `node --mem_old_space_limit=100 -p 1+1` et `node --gc_inverval=10 -p 1+1` : bad option sous 10.24.1 et 26.15.1. `--v8-options` : « gc-interval (garbage collect after &lt;n> allocations) ».

### CH04-06 · Trois commandes de terminal ne donnent pas le résultat annoncé

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:2706-2708 (gzip), 2267-2271 (echo), 1459-1462 (curl)
- **Constat** : 1) `node stream/pipe-transform.js | gzip` compresse une seconde fois au lieu de décoder. 2) `echo "un deuxtrois\nquatre"` sous bash envoie un `\n` littéral : le lecteur obtient `UN DEUXTROIS\NQUATRE`. 3) `curl -i -XHEAD` attend un corps qui ne vient pas et reste bloqué jusqu'à l'expiration du keep-alive.
- **À corriger dans ce constat** : gzip : faux partout, écrire `gunzip` ou `gzip -d`. echo : faux sous bash seulement ; le shell dash affiche bien le résultat du livre (zsh, non testé ici, interprète aussi \n à ma connaissance). curl -XHEAD : les en-têtes s'affichent tout de suite, puis curl attend 5 à 6 s la fermeture de la connexion.
- **Action** : Écrire `| gunzip` (ou `gzip -d`), `printf 'un deuxtrois\nquatre\n' | …` et `curl -I http://localhost:4000/test`.
- **Preuve** (exécuté) : `| gzip | file -` : gzip compressed data ; `| gzip -d` restitue le source. bash : `UN DEUXTROIS\NQUATRE`. curl -XHEAD sur http/server.js : 6,0 s ; curl -I : immédiat.

### CH04-08 · `%O` et `%o` sont décrits à l'envers

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:429-432
- **Constat** : Le texte attribue 4 niveaux à `%O` et 2 à `%o`. C'est l'inverse, sous Node 10 comme sous Node 26. `%o` montre aussi les propriétés non énumérables.
- **Action** : Intervertir les deux profondeurs.
- **Preuve** (exécuté) : `console.log('%O', o)` : `{ a: { b: { c: [Object] } } }` ; `'%o'` descend jusqu'à `e: [Object]`. Identique en 10.24.1 et 26.15.1.

### CH04-09 · Fiches de référence fausses dès l'origine (http, os, url, modules, v8)

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:1303, 1356-1358, 1370-1372, 1699-1701, 682-683, 2783-2785, 2884, 3082-3084
- **Constat** : `OPTION` pour `OPTIONS` ; `request.on('end')` n'existe pas sur ClientRequest ; `request.setTimeout()` n'échoue pas la requête, elle émet seulement 'timeout' ; `os.networkInterfaces()` rend un objet, pas un tableau ; `url.format()` est une fonction du module, pas une méthode de la classe URL ; `v8` ne lit pas des « instructions » mais expose statistiques et sérialisation ; &lt;3> l.2884 réexporte `enfant.random`, pas `enfant.number` ; `import {reset}` n'est pas une décomposition d'objet.
- **Action** : Corriger ces huit points. Pour ClientRequest, remplacer 'end' par 'error', absent de la liste alors que c'est l'événement indispensable.
- **Preuve** (exécuté) : Serveur local sous 26.15.1 : 'end' jamais émis sur la requête ; après setTimeout(100), `destroyed` vaut false et la réponse arrive. `Array.isArray(os.networkInterfaces())` : false. Liste des événements de ClientRequest dans api/http.json : pas de 'end'. parent-export-multiple.js:6 : `module.exports = enfant.random`.

### CH04-10 · Le `Ã` est attribué à tort à l'ASCII

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:1501-1510 et 1513-1524
- **Constat** : « Si le serveur distant ne précise pas l'encodage des caractères, le navigateur l'interprète en ASCII. » L'ASCII ne contient pas `Ã` : c'est le repli windows-1252 (Latin-1) qui produit cet affichage.
- **À corriger dans ce constat** : Écrire : « Si le serveur ne précise pas l'encodage, le navigateur le devine ; pour une page occidentale, il retient en général windows-1252, un encodage sur un octet. » Ne pas affirmer un repli unique. À noter : la norme Encoding traite l'étiquette « ascii » comme un synonyme de windows-1252, d'où la confusion.
- **Action** : Écrire que le navigateur se rabat sur windows-1252, un encodage occidental sur un octet. Garder l'encadré historique ASCII, mais le présenter comme l'ancêtre commun.
- **Preuve** (connaissance générale, non vérifiée) : Norme WHATWG HTML/Encoding (repli occidental windows-1252), non consultée : hôte refusé par le proxy.

### CH04-11 · Sorties recopiées qui n'ont jamais correspondu aux exemples

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:2597-2603 (stream/read.js), 2450-2456 (interrupt.js), 792-801 et 811-820 (fs/ls.js) ; chapter-04/examples/url/format.js:3
- **Constat** : read.js affiche « octets reçus » et 100/100/44, pas « octets lus » et 78. interrupt.js s'arrête au bout de 5 s, or la sortie montre 8 s d'attente. `readdir` ne peut pas retourner 'process/env.js'. Dans url/format.js, `?test=1` est placé après `#` : il fait partie du fragment, donc `search: false` ne démontre rien.
- **À corriger dans ce constat** : La sortie d'interrupt.js montre 7,1 s d'attente (10:58:32.855 à 10:58:40.000), pas 8 s. « N'ont jamais correspondu » n'est pas démontrable, l'historique Git étant écrasé en un seul commit : écrire « ne correspondent pas aux exemples, même sous Node 10 ».
- **Action** : Recopier les sorties réelles et écrire l'URL `https://user:password@thom4.net/?test=1#top`.
- **Preuve** (exécuté) : stream/read.js : 100, 100, 44 sous v10 et v26. `new URL('…/#top?test=1').search` : chaîne vide.

### CH04-19 · « Le futur : les modules ECMAScript » : la section est à réécrire entièrement

`Node 26` · taille M · contre-vérifié, confirmé · #389

- **Où** : chapter-04/index.adoc:3014-3151, 3607-3618, 3862-3864 ; examples/modules/ecmascript.mjs:1
- **Constat** : Presque tout est caduc : statut expérimental, `--experimental-modules`, `.mjs` obligatoire, pas d'import dynamique, « l'inverse n'est pas vrai ». Sous Node 26 : modules ES stables, `import()` et `await` au premier niveau, `"type": "module"`, `require(esm)` sans option (stable depuis 25.4) si le module n'a pas d'await de premier niveau. La validation est datée de 2013 alors que la syntaxe est normalisée en 2015. De plus, ecmascript.mjs importe `increment.js` (CommonJS) et non le `increment.mjs` qu'on vient d'écrire.
- **Action** : Remplacer par « Les modules », ESM d'abord : `import`/`export`, `node:`, `import.meta.dirname`/`filename`/`main`, import JSON avec `with { type: 'json' }`. Puis une section « Lire du CommonJS » et un tableau d'interopérabilité. Corriger l'import de l'exemple.
- **Preuve** (exécuté) : Exécutions 26.15.1 : `--experimental-modules` accepté sans effet ni avertissement ; `require('./m.mjs').a` : 1 ; import.meta.* fonctionnels. Doc esm : Stability 2 ; modules.json : require(esm) « no longer experimental » en v25.4.0. Date 2015 : connaissance.

### CH04-21 · Une promesse rejetée sans .catch() arrête maintenant le processus

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:3386-3407, 2419-2420, 3363-3372 ; examples/errors/promise-no-catch.js
- **Constat** : Sous Node 10, l'exemple affichait `UnhandledPromiseRejectionWarning` et sortait en code 0. Depuis Node 15, l'erreur est levée et le code vaut 1. L'avertissement expliqué l.3403 n'apparaît plus. L'explication « dans la méthode .then() suite à Promise.resolve() » (l.3371 et 3405) ne se lit plus dans la trace, réduite à fichier:ligne:colonne.
- **Action** : Remplacer les sorties, expliquer que l'arrêt est voulu (le texte parlait déjà de « plantage applicatif »), montrer `try/catch` avec `await` et `process.on('unhandledRejection')` pour journaliser. Retirer l'entrée d'index.
- **Preuve** (exécuté) : promise-no-catch.js : code 0 en 10.24.1, code 1 en 26.15.1. Doc deprecations DEP0018 : End-of-Life en v15.0.0.

### CH04-22 · `url.parse()` recommandé alors qu'il est déprécié à l'exécution

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:669-671, 676, 1325-1339 ; examples/http/request-advanced.js:2-6
- **Constat** : Node 26 affiche DEP0169 (dépréciation applicative depuis v24, motif de sécurité). `url.resolve()` et `url.format(chaîne)` sont concernés aussi, mais pas `url.format(objetURL)` utilisé par url/format.js. Le remplacement évident est piégeux : `{...new URL(url)}` donne un objet vide.
- **Action** : Passer l'objet URL directement : `https.request(new URL(url), {method: 'HEAD'})`, ou `urlToHttpOptions(url)`. Réécrire l'encadré « Parser, destructurer, combiner » et supprimer la fiche `url.parse()`, ou la marquer « à reconnaître, à ne plus écrire ». Citer `URL.parse()` et `URL.canParse()`.
- **Preuve** (exécuté) : Avertissement DEP0169 à l'exécution ; `({...url}).hostname` : undefined ; `https.request(url, {method:'HEAD'})` corrigé s'exécute et se termine. api/url.json : v24.0.0 Application deprecation.

### CH04-23 · Client HTTP : `fetch` est natif et doit venir en premier

`Node 26` · taille M · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:1204-1400 (section http), 1346-1349, 3623-3626 ; examples/http/{intro,get,request,request-advanced}.js
- **Constat** : Quatre exemples et une centaine de lignes passent par `https.get/request`. La conclusion renvoie aux modules npm « en écrivant moins de code ». `fetch` est global et stable depuis v21 : la même requête HEAD tient en deux lignes. La l.3624 classe `fetch()` parmi les fonctions propres aux navigateurs, ce qui est faux.
- **Action** : Ouvrir avec `fetch` + `await` + `AbortSignal.timeout()`, puis garder `https.get` comme étude de cas sur les morceaux et les flux. Recentrer la section sur le serveur, qui reste l'intérêt du module `http`.
- **Preuve** (exécuté) : Script .mjs exécuté sous 26.15.1 : statut 200, last-modified, lecture JSON, TimeoutError avec AbortSignal.timeout(1). api/globals.json : « v21.0.0: No longer experimental ».

### CH04-24 · Serveur HTTP : valeurs par défaut et événements qui ont changé

`Node 26` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:1489-1492, 1574-1576, 1588-1595
- **Constat** : Sans `response.end()`, Node ne coupe plus la connexion au bout de deux minutes : `server.timeout` vaut 0 depuis v13. `response.on('close')` se déclenche aussi après une réponse normale, pas seulement en cas d'interruption. `server.close()` ferme désormais les connexions inactives (v19).
- **Action** : Corriger ces trois passages. Mentionner `server.closeAllConnections()` et `requestTimeout` (300 s, réception de la requête seulement).
- **Preuve** (exécuté) : `[timeout, requestTimeout, headersTimeout, keepAliveTimeout]` : 0, 300000, 60000, 5000 (v10 : timeout 120000). Événement 'close' reçu avec `writableEnded` à true. api/http.json : changements v13.0.0 et v19.0.0.

### CH04-25 · fs : passer aux promesses natives et compléter les fiches

`Node 26` · taille M · contre-vérifié, nuancé · #446, #473

- **Où** : chapter-04/index.adoc:741-951, 312-324, 1650-1677 ; examples/fs/*.js, os/apps.js, os/npmrc.js
- **Constat** : Toute la section est en callbacks. Elle conseille `promisify` (l.892) alors que `node:fs/promises` existe. copy-tmp.js ignore ses erreurs et le texte l'assume. Les fiches omettent `rm`, `cp`, `glob`, `opendir`, `mkdir({recursive})` et `readdir({recursive})`. L'option `recursive` de `rmdir` a été retirée en v25.
- **À corriger dans ce constat** : Périmé : le conseil d'envelopper `fs` avec promisify, alors que `node:fs/promises` existe. Le reste (rm, cp, glob, opendir absents) est un complément. Le retrait de `rmdir({recursive})` ne concerne pas le lecteur, le livre ne l'emploie jamais.
- **Action** : Réécrire les exemples avec `import {…} from 'node:fs/promises'` et `await`, un seul exemple restant en callback pour montrer la convention `(error, résultat)`. Ajouter les fonctions manquantes, avec `glob` et `rm` en tête. Partir du texte déjà écrit par l'auteur dans la PR 473.
- **Preuve** (exécuté) : api/fs.json : glob stable (v24.0/22.17), cp stable (v22.3), `rmdir` « v25.0.0: Remove recursive option ». Exemple await + readdir exécuté sous 26.

### CH04-27 · stream : enseigner `pipeline`, corriger la taille des morceaux

`Node 26` · taille S · contre-vérifié, confirmé · #333

- **Où** : chapter-04/index.adoc:2551-2749, 1246-1248 ; examples/stream/{pipe,pipe-multi,pipe-transform,intro}.js
- **Constat** : Les exemples enchaînent `.pipe()` sans gestion d'erreur : une erreur de lecture n'est pas captée par l'écouteur placé en fin de chaîne et arrête le processus. La taille par défaut annoncée (« environ 16 Ko ») est fausse : 64 Kio pour un fichier, déjà sous v10.
- **Action** : Garder un exemple `.pipe()` pour l'image, puis passer à `pipeline` de `node:stream/promises` pour la copie et la compression. Ajouter `for await (const morceau of flux)`. Corriger la taille.
- **Preuve** (exécuté) : createReadStream('nope').pipe(gzip).pipe(stdout).on('error') : ENOENT non capturé ; même cas avec pipeline : erreur attrapée par try/catch. `readableHighWaterMark` : 65536 en 10.24.1 et 26.15.1.

### CH04-34 · « Node et les navigateurs » : plusieurs différences ont disparu

`Node 26` · taille S · contre-vérifié, confirmé · #417

- **Où** : chapter-04/index.adoc:3563-3660 (surtout 3584, 3613-3615, 3623-3625, 3653-3659)
- **Constat** : L'équivalent de `window` n'est pas `process` mais `globalThis`. Node a maintenant `fetch`, `WebSocket`, `navigator`, `EventTarget` et `structuredClone`. La convergence des modules n'est plus « en cours ». « Un processus Node est mono CPU » ignore `worker_threads`, stable depuis v12. WebVR a été remplacé par WebXR.
- **Action** : Réécrire autour de ce qui sépare encore les deux mondes : pas de DOM, accès au système, durée de vie du processus. Ajouter un tableau des API web communes. Citer `worker_threads` et `os.availableParallelism()`.
- **Preuve** (exécuté) : Sous 26.15.1 : `globalThis === global`, `typeof window` undefined, `navigator`, `WebSocket` et `EventTarget` présents. api : WebSocket stable (v22.4), worker_threads Stability 2. WebXR : connaissance.

### CH04-36 · Les indices de stabilité ont quatre niveaux, plus des paliers

`Node 26` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:354-371 et 343-348
- **Constat** : Le texte décrit trois niveaux. La documentation en compte quatre : 0 Deprecated, 1 Experimental (1.0, 1.1, 1.2), 2 Stable, 3 Legacy. « Legacy » (à ne pas confondre avec déprécié) manque.
- **Action** : Mettre l'encadré à jour et l'illustrer avec des cas du chapitre : `fetch` stable, `node:sqlite` en 1.2, `url.parse` en 0.
- **Preuve** (source web) : https://nodejs.org/docs/latest-v26.x/api/documentation.json, section Stability index.

### CH04-37 · Traces d'erreur et sorties affichées : 12 blocs datés de Node 8-10

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:3181-3189, 3210-3216, 3236-3241, 3308-3315, 3365-3369, 3397-3401, 3426-3430, 3448-3456, 2401-2406, 3555-3557, 3742-3745, 793-820
- **Constat** : Les traces citent `vm.js:74`, `module.js:643`, `internal/process/next_tick.js`. Node 26 écrit `node:internal/modules/cjs/loader:1968:14`, termine par « Node.js v26.15.1 », ajoute « Emitted 'error' event on process instance at » et formate les objets d'erreur autrement. Pour qui apprend à lire une erreur, c'est l'objet même de la section.
- **Action** : Recapturer les 12 sorties sous Node 26 après réécriture des exemples. Expliquer le préfixe `node:internal/`, qui signale les lignes à ignorer.
- **Preuve** (exécuté) : Comparaison du texte avec les sorties de results/ex26.json.

### CH04-12 · PR 520 prête à fusionner (commentaires des exemples url)

`maintenance` · taille XS · contre-vérifié, confirmé · #520

- **Où** : chapter-04/index.adoc:620-621 et 665
- **Constat** : Le texte annonce `thom4.net`, `/node.js/` et `https://thom4.net/`. Les scripts affichent `apprendre-nodejs.fr`, `/v1/` et `https://apprendre-nodejs.fr/`.
- **Action** : Fusionner la PR 520 telle quelle.
- **Preuve** (exécuté) : Diff lu (3 lignes), git merge-tree sans conflit avec v1, valeurs identiques à l'exécution sous 26.15.1.

### CH04-15 · Liens internes morts : 6 ancres absentes du chapitre, 6 vers d'autres chapitres, 4 entrantes

`maintenance` · taille S · contre-vérifié, nuancé · #265

- **Où** : chapter-04/index.adoc : `callbacks` (755, 890, 1161, 1191, 1233), `callback` (1146), `buffer` (2289), `fs.errors` (1677), `extras` (2680), `pretty-error` (3728) ; chapter-01#v8 (3025, 3798, 3845), chapter-03#function (2444), chapter-08#argv (2179), chapter-08#debug (2062). Entrants : chapter-01:556 (#security), chapter-03:2368 (#util.promisify), chapter-08:830 (#promise), chapter-09:1281 (#stdio)
- **Constat** : Ces renvois ne mènent nulle part dans le HTML produit. Le plus gênant est `#callbacks`, cité cinq fois : la notion n'est expliquée nulle part dans ce chapitre.
- **À corriger dans ce constat** : Pas besoin de créer `callbacks` : les six renvois (l.755, 890, 1146, 1161, 1191, 1233) peuvent viser chapter-03#callback. L'action oublie chapter-08#debug (l.2062), `pretty-error` (l.3728) et les ancres entrantes `util.promisify`, `promise` et `stdio`.
- **Action** : Pointer vers les ancres existantes : `errors.system`, `zlib`, `process.std`, chapter-03#functions et #callback, chapter-08#args. Créer `callbacks`, `buffer`, `security` et `v8`. Ajouter un contrôle des ancres au build.
- **Preuve** (exécuté) : Comparaison des &lt;&lt;ref>> avec les [[ancres]] et les id= de dist/*/index.html. Les ancres #debug et #eslint de l'annexe A, elles, existent dans le HTML.

### CH04-17 · Attributs de version et liens de documentation à passer en v26

`maintenance` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-04/index.adoc:4-7 (v10, 10.9.0, v6, 6.4.0) ; chapter-04/package.json engines ^10.0.0
- **Constat** : Les 15 encadrés Documentation construisent leur URL avec `latest-{nodeCurrentVersion}.x`. Changer l'attribut suffit à les mettre tous à jour.
- **Action** : Passer à v26 / 26.15.1 / v11 / 11.21.3 et `engines` à `>=26`, au moment de la bascule du contenu et pas avant.
- **Preuve** (exécuté) : Les 15 pages (console, path, url, fs, events, util, http, os, child_process, process, stream, modules, esm, globals, cli) répondent 200 sous latest-v26.x.

### CH04-40 · Faire d'ESM le format par défaut de tous les exemples du livre

`philosophie` · taille XL · non contre-vérifié · #389, #87

- **Où** : Livre entier ; décision portée par chapter-04/index.adoc:2798-3151
- **Constat** : Sur 389 fichiers JS d'exemples, 191 utilisent `require`, 17 utilisent `import` (3 au chapitre 4, 14 au chapitre 9, côté navigateur), aucun n'écrit `node:` et aucun package.json de chapitre ne déclare `type`. Au chapitre 4 : 47 `require` et 3 `import` sur 86. Le lecteur apprend donc le format ancien dans tout le livre et le format standard dans une section titrée « Le futur ».
- **Action** : Décider ESM + `node:` par défaut, `"type": "module"` par chapitre, et CommonJS réservé à une section « savoir lire » en `.cjs`. Migrer chapitre par chapitre en commençant par le 4. Points d'attention : 30 fichiers utilisent `__dirname`/`__filename` (12 au chapitre 4), et 182 `'use strict'` deviennent inutiles.
- **Preuve** (exécuté) : Comptage git ls-files + grep, chapitres 1 à 9 et annexe A.

### CH04-41 · Inverser l'asynchrone : `await` est la norme, le callback un héritage à savoir lire

`philosophie` · taille L · non contre-vérifié · #265, #473

- **Où** : chapter-04/index.adoc:827-898, 1084-1192, 3285-3407 ; ensemble des exemples
- **Constat** : Aucun des 86 exemples du chapitre n'utilise `async/await` ; 12 reposent sur la convention `(error, résultat)` et 5 sur `.then()`. Le chapitre présente la promesse comme une amélioration optionnelle (« Une de mes fonctions préférées est util.promisify »), et le `try/catch` asynchrone n'est jamais montré.
- **Action** : Poser `await` + `try/catch` dès le premier exemple `fs`. Garder un seul exemple en callback, pour décoder l'existant et les API restées ainsi (événements, `http.createServer`). Réorganiser « S'en sortir » autour de trois cas : `try/catch`, événement 'error', erreur non capturée.
- **Preuve** (exécuté) : grep sur les 86 fichiers : 0 `async`/`await`, 12 `(error, …)`/`(err, …)`, 5 `.then(`.

### CH04-42 · Reprendre le brouillon « Concepts » de l'auteur et remonter les différences Node/navigateur

`philosophie` · taille M · non contre-vérifié · #417, #265, #473, #279

- **Où** : Branches `master` (Node 12) et `node/v14` (PR 473), chapter-04/index.adoc:296-350 ; à comparer à v1:3563-3660
- **Constat** : Ces branches contiennent une section `[[concepts]]` avec les ancres `callbacks`, `asynchronous` et `buffer`, encore marquée « en travaux », et une section `fs` déjà réécrite en promesses. L'issue 417 explique l'intention : les questions sur le navigateur arrivent au début des ateliers, pas à la fin.
- **Action** : Ne pas fusionner la PR 473 (nombreux conflits), mais en extraire le texte `fs` et le plan. Rédiger « Concepts » : boucle d'événements, asynchrone, Buffer, variables globales, Node face au navigateur. Placer cette section avant les modules de base.
- **Preuve** (exécuté) : git show master / node/v14 : ancres présentes l.296-346, absentes de v1. merge-tree de pr473 avec v1 : 48 marqueurs de conflit sur tout le dépôt.

### CH04-43 · Du catalogue d'API au modèle mental

`philosophie` · taille L · non contre-vérifié

- **Où** : chapter-04/index.adoc:296-2796 (2500 lignes, 18 listes « Propriétés notables », plus de 130 entrées)
- **Constat** : Près des deux tiers du chapitre décrivent des modules, avec des listes qui paraphrasent la documentation. Une IA ou la documentation donne cette information, à jour. C'est aussi là que se concentrent les erreurs de référence (CH04-08, 09, 24). Ce qu'elles ne donnent pas : choisir entre `exec` et `spawn`, tout charger ou lire en flux, promesse ou événement.
- **Action** : Réduire chaque liste à 3-5 fonctions avec leur critère de choix, et renvoyer au reste. Ajouter par module une question à résoudre et une manière de vérifier la réponse. Apprendre à lire une page de documentation Node (signature, statut, historique) sur un exemple.
- **Preuve** (lu dans le dépôt) : Comptage : 18 blocs [horizontal], 133 entrées `::` entre les lignes 296 et 2796.

### CH04-44 · Faire de « S'en sortir » le cœur du chapitre : relire du code qu'on n'a pas écrit

`philosophie` · taille M · non contre-vérifié · #400

- **Où** : chapter-04/index.adoc:3154-3561, 864-874, 3731-3791
- **Constat** : Lire une trace, comprendre pourquoi un programme ne se termine pas et inspecter pas à pas sont les compétences qui comptent quand une IA écrit le code. Elles arrivent au dernier cinquième du chapitre, et « Le programme ne se termine pas » ne propose aucune manipulation. L'encadré sécurité dit d'être vigilant avec le code « d'une autre personne » : celui d'un agent est dans ce cas.
- **Action** : Ajouter un fil d'exercices : un script généré, plausible mais faux, à diagnostiquer (request.js non consommé, on-error.js inversé, `.pipe()` sans erreur). Ajouter un aide-mémoire des anachronismes à repérer : `url.parse`, `new Buffer`, `node-fetch`, `promisify(fs…)`, `process.mainModule`, `require` dans un module ES. Exécuter d'abord sous `--permission`.
- **Preuve** (lu dans le dépôt) : Lecture de la section. Les cas proposés viennent des défauts reproduits plus haut (CH04-01, 02, 22, 27, 30).

### CH04-45 · Générer les sorties affichées au lieu de les recopier

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-04/index.adoc : blocs de sortie et repères « Affiche … » ; tests/examples-config.js
- **Constat** : Le code est inclus depuis les fichiers, mais les sorties sont recopiées à la main. C'est ce qui a dérivé : CH04-11, 12 et 37. Une sortie fausse trompe le lecteur, et aussi un agent IA qui prend la page pour référence.
- **Action** : Pousser le single source jusqu'au résultat : le test d'exemples écrit chaque sortie dans un fichier `.out` versionné, inclus par AsciiDoc, et la CI échoue si elle change. Prévoir un filtre pour les chemins, dates, PID et nombres aléatoires.
- **Preuve** (exécuté) : Écarts constatés en comparant le texte aux sorties de results/ex10.json et ex26.json.

## P3 — confort et maintenance

### CH04-07 · Boutons d'exécution RunKit : 54 blocs interactifs reposent sur un service signalé comme arrêté

`régression` · taille S · contre-vérifié, nuancé · #466

- **Où** : chapter-04/index.adoc : 54 blocs `source%interactive` (dont 3 `%endpoint`), le premier l.124
- **Constat** : L'extension Asciidoctor charge `embed.runkit.com` pour « Voir le résultat ». RunKit est signalé comme abandonné et injoignable, sans annonce officielle trouvée. La promesse de jouer avec les exemples dans la page tombe donc pour ce chapitre, le plus interactif du livre.
- **À corriger dans ce constat** : Écrire : « RunKit a été signalé hors service pendant des mois (2024-2025), sans annonce officielle ; son état au 23 décembre 2026 n'a pas pu être vérifié. S'il est injoignable, les boutons ne s'affichent simplement pas. » Tester depuis un vrai navigateur avant de trancher, et traiter une seule fois avec le chapitre 3.
- **Action** : À trancher avec le bloc outillage : retirer l'attribut `%interactive`, ou viser un autre bac à sable. Ici, l'exécution locale via `nodebook install` suffit, car la plupart des exemples touchent au disque ou au réseau.
- **Preuve** (source web) : grep : 54 blocs ; index.js:49 de l'extension pointe vers https://embed.runkit.com/. AlternativeTo (résultat de recherche, https://alternativeto.net/software/runkit/about) : « Website not reachable ». Hôte non testable depuis ce bac à sable.
- **Recoupe** : CH03-01

### CH04-20 · Piège ESM : `npm init` écrit `"type": "commonjs"`, ce qui coupe la détection automatique

`Node 26` · taille S · contre-vérifié, nuancé · #389

- **Où** : chapter-04/index.adoc:2902-2907 et 3033-3036 ; chapter-04/package.json (sans champ type) ; renvoi au chapitre 5
- **Constat** : Un `.js` contenant `import` s'exécute sans champ `type`, mais avec l'avertissement MODULE_TYPELESS_PACKAGE_JSON (cas de modules/ecmascript.js). Avec le package.json créé par npm 11, le même fichier échoue : « Cannot use import statement outside a module ». Le lecteur qui suit le chapitre 5 tombera dessus.
- **À corriger dans ce constat** : Piège réel, mais que le livre actuel ne fait pas rencontrer. Il deviendra P2 dès que les exemples passeront en ESM : à traiter dans la réécriture de CH04-19 (encadré sur le champ `type`).
- **Action** : Ajouter `"type": "module"` aux package.json d'exemples. Écrire un encadré « Node et le champ type » : .mjs, .cjs, type, détection (statut 1.2, à ne pas enseigner comme pratique normale).
- **Preuve** (exécuté) : `npm init -y` (11.21.3) produit `"type": "commonjs"` ; `node i.js` : SyntaxError ; champ retiré : exécution avec avertissement. packages.json : Syntax detection, 1.2 Release candidate.
- **Recoupe** : CH04-19

### CH04-26 · util : la raison d'être de la section a disparu

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:1084-1202 ; examples/util/fs-readdir-promise.js, fs-readdir-promisified.js
- **Constat** : Le titre promet de « transformer des fonctions de rappel en promesses » et les deux exemples enveloppent `fs.readdir`. Ce besoin est couvert nativement. À l'inverse, `util.parseArgs`, `util.styleText`, `util.parseEnv` et `util.inspect` sont absents.
- **À corriger dans ce constat** : « La raison d'être a disparu » est exagéré : remplacer par « les deux exemples enveloppent fs.readdir, déjà disponible en promesses ». Prendre une fonction sans version promesse, par exemple child_process.exec.
- **Action** : Renommer en « util : petits utilitaires », garder `format` et `debuglog`, ajouter `parseArgs`, `styleText` et `inspect`. Réduire `promisify` à un paragraphe pour les vieilles bibliothèques, avec un exemple qui en a vraiment besoin, par exemple `child_process.exec`.
- **Preuve** (exécuté) : api/util.json : parseArgs stable (v20), styleText stable (v23.5/22.13), parseEnv stable (v24.10/22.21). parseArgs et styleText exécutés sous 26.15.1.
- **Recoupe** : CH04-25

### CH04-28 · events : ajouter `once`/`on` en promesses et EventTarget

`Node 26` · taille S · non contre-vérifié · #278

- **Où** : chapter-04/index.adoc:955-1082 (surtout 980-992 et 1065)
- **Constat** : L'encadré réserve les événements standard aux navigateurs. Node fournit maintenant `EventTarget` et `Event` en globales. Le module sait aussi attendre un événement avec `await once(emitter, 'date')`. L'issue 278 juge la section trop abstraite.
- **Action** : Partir d'un cas concret (un serveur HTTP ou un flux) plutôt que du tri postal. Ajouter `events.once()`, `off()` comme alias courant et `AbortSignal`. Corriger l'encadré.
- **Preuve** (exécuté) : `await once(e, 'date')` exécuté sous 26. api/events.json : EventTarget global depuis v15.0.0, stable depuis v15.4.0.

### CH04-29 · process : fichiers .env natifs et `util.parseArgs`

`Node 26` · taille S · contre-vérifié, nuancé · #255, #419

- **Où** : chapter-04/index.adoc:1991-2063 (environnement), 2065-2180 (arguments) ; examples/process/env.js, print-text.js, print-text-limit.js
- **Constat** : Les variables se définissent uniquement au clavier, en syntaxe Unix, avec `set` cité pour Windows sans exemple. Les options sont extraites à la main par `indexOf`. Node 26 sait lire un `.env` (`--env-file`, `--env-file-if-exists`, `process.loadEnvFile()`) et analyser les options (`util.parseArgs`).
- **À corriger dans ce constat** : Enrichissement utile, pas une erreur. Le seul défaut réel du texte est l'absence d'exemple pour Windows (`set` cité l.2015 sans syntaxe).
- **Action** : Ajouter un exemple `.env` avec `node --env-file=.env`, identique sous Windows. Garder `process.argv` pour comprendre, puis réécrire print-text-limit.js avec `parseArgs`. Nommer clairement argument, option et variable d'environnement.
- **Preuve** (exécuté) : Les quatre mécanismes exécutés sous 26.15.1. api/cli.json : `--env-file` « no longer experimental » en v24.10/22.21.

### CH04-30 · print-exit.js plante dès que le script préchargé suit est un module ES

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/examples/print-exit.js:2 ; chapter-04/index.adoc:3701-3729
- **Constat** : L'exemple lit `process.mainModule.filename`, déprécié depuis v14 et indéfini quand le point d'entrée est un module ES. Il fonctionne avec url/intro.js tant que celui-ci reste en CommonJS et cassera à la bascule ESM. `-r pretty-error/start` fonctionne encore sous 26.
- **À corriger dans ce constat** : Fragilité à corriger lors du passage en ESM, sans effet aujourd'hui. Attention à l'action : la doc v26 classe `--import` en stabilité 1 (expérimental) ; or `--require` charge déjà les modules ES synchrones (vérifié).
- **Action** : Utiliser `process.argv[1]`. Présenter `--import` à côté de `--require`, qui accepte aussi les modules ES synchrones.
- **Preuve** (exécuté) : `node --require ./print-exit.js modules/ecmascript.mjs` : TypeError « Cannot destructure property 'filename' of 'process.mainModule' ». DEP0138 dans deprecations.json.

### CH04-31 · L'avertissement de sécurité a enfin une réponse native : `--permission`

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:864-874
- **Constat** : L'encadré « Utilisateur et permissions » constate que le script a tous les droits de l'utilisateur, sans solution. Node 26 a un modèle de permissions stable, qui refuse par défaut disque, processus enfants et réseau.
- **À corriger dans ce constat** : Complément, pas une erreur. Choisir un autre exemple : fs/copy-tmp.js sous --permission n'affiche rien (il ignore ses erreurs), et fs/rmdir.js n'affiche que le message « Access to this API has been restricted », sans le code ERR_ACCESS_DENIED.
- **Action** : Ajouter un exemple court : lancer fs/rmdir.js ou copy-tmp.js avec `--permission`, lire `ERR_ACCESS_DENIED`, puis autoriser avec `--allow-fs-read` et `--allow-fs-write`. Préciser que `--allow-net` et `--allow-child-process` restent au stade 1.1. Créer ici l'ancre `security` attendue par le chapitre 1.
- **Preuve** (exécuté) : Sous `--permission` : readdir('/etc'), exec et fetch échouent en ERR_ACCESS_DENIED. api/cli.json : `--permission` stable depuis v23.5/22.13, `--allow-net` 1.1 depuis v25.0.

### CH04-32 · Options de démarrage : l'essentiel de 2026 manque

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:3662-3852
- **Constat** : La section couvre `-p`, `--require`, `--inspect` et V8. Il manque `--watch`, `--run`, `--test`, `--env-file`, `--import`, `--inspect-wait`, `--cpu-prof` et `--permission`. L'aide de l'inspecteur affiche une autre URL. Le paragraphe `harmony` est périmé : les options en cours s'appellent surtout `--js-*`, et `--harmony-temporal` ou `--harmony-import-attributes` désignent des fonctions déjà actives.
- **À corriger dans ce constat** : Seul le paragraphe `harmony` (l.3850-3852) est périmé ; l'URL affichée relève de CH04-37. Les autres options sont des ajouts souhaitables. Signaler que `--import` est encore en stabilité 1 dans la doc v26.
- **Action** : Réorganiser par usage : relancer à chaque modification, tester, lancer un script de package.json, déboguer, profiler, restreindre. Réduire les options V8 à `--max-old-space-size` et `--expose-gc`.
- **Preuve** (exécuté) : `node --run hi`, `node --test`, `--cpu-prof` et `--inspect-wait` exécutés. Sortie de l'inspecteur : https://nodejs.org/learn/getting-started/debugging. `--v8-options` listé. api/cli.json : watch stable (v22), cpu-prof stable (v22.4).

### CH04-33 · TypeScript s'exécute directement : le livre n'en dit rien

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:114-151 (exécuter un script), nouvelle sous-section
- **Constat** : `node fichier.ts` fonctionne sans outil ni option. Le retrait des types est stable depuis v25.2/24.12. Limites : aucune vérification des types, et `enum` est refusé (l'option `--experimental-transform-types` a été retirée en v26).
- **À corriger dans ce constat** : Proposition de contenu nouveau, à classer comme ajout éditorial.
- **Action** : Ajouter une demi-page : un exemple `.ts`, ce que Node fait (effacer les types), ce qu'il ne fait pas (les vérifier, d'où `tsc --noEmit`). Ne pas basculer le livre en TypeScript.
- **Preuve** (exécuté) : a.ts : affiche 4 sans avertissement ; enum : ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX ; `process.features.typescript` : 'strip'. api/typescript.json : Stability 2.

### CH04-35 · « D'autres modules » : la liste s'arrête à Node 10

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:2751-2795
- **Constat** : Absents : `node:test`, `node:sqlite`, `worker_threads`, `perf_hooks`, `async_hooks` (AsyncLocalStorage), `diagnostics_channel`, `http2`, `assert`. `readline` a une version en promesses et `zlib` gère Brotli et Zstandard.
- **À corriger dans ce constat** : Titre à revoir : la liste était déjà partielle pour Node 10. Rien n'y est faux du seul fait de Node 26 : c'est un complément (node:test et node:sqlite en priorité).
- **Action** : Compléter la liste avec le statut de chacun. Consacrer un vrai exemple à `node:test` et un à `node:sqlite`, car ils servent aux chapitres suivants. Expliquer pourquoi certains modules exigent le préfixe `node:`.
- **Preuve** (exécuté) : `builtinModules` comparé entre 10.24.1 et 26.15.1 : `node:test`, `node:sqlite`, `node:sea` et `node:ffi` n'existent qu'avec préfixe. sqlite : 1.2 Release candidate (v25.7) ; test : stable (v20) ; Zstd : expérimental.

### CH04-38 · REPL : bannière, `await` et `import`

`Node 26` · taille XS · non contre-vérifié

- **Où** : chapter-04/index.adoc:153-294
- **Constat** : Les sorties n'ont plus la bannière « Welcome to Node.js v26.15.1 ». Le texte ignore `await` au premier niveau et l'accès direct aux modules de base (`fs`, `os`). Un `import` statique y est refusé, ce que le lecteur découvrira dès que le livre passera en ESM.
- **Action** : Mettre à jour les sorties. Ajouter `await fetch(…)` comme démonstration, et la forme `const {readdir} = await import('node:fs/promises')`.
- **Preuve** (exécuté) : Session `node -i` sous 26.15.1 : `await 1` accepté, `fs` disponible, « Cannot use import statement inside the Node.js REPL, alternatively use dynamic import ».

### CH04-39 · Chiffres de performance et outil de débogage avancé dépassés

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-04/index.adoc:145-151 et 2526-2538
- **Constat** : « 30 Mo de RAM et 40 ms de CPU » correspond bien à Node 10. Sous Node 26, on mesure 45 Mo et 25 ms environ. `mdb_v8` vise surtout SmartOS ; `llnode` et les rapports de diagnostic intégrés sont plus accessibles.
- **À corriger dans ce constat** : Ne pas recommander llnode ; s'en tenir aux rapports de diagnostic intégrés (--report-on-fatalerror, --report-uncaught-exception) et à --heap-prof.
- **Action** : Donner un ordre de grandeur et la commande pour le mesurer soi-même. Remplacer `mdb_v8` par `--report-on-fatalerror`, `--report-uncaught-exception` et `--heap-prof`.
- **Preuve** (exécuté) : script.js : 23-26 ms sous 26 contre 38-41 ms sous 10 ; `process.memoryUsage().rss` : 45 Mo contre 31 Mo (machine de test). api/cli.json : options `--report-*` stables. mdb_v8 : résultats de recherche seulement.

### CH04-13 · PR 463 prête à fusionner (5 coquilles)

`maintenance` · taille XS · non contre-vérifié · #463

- **Où** : chapter-04/index.adoc:1516, 1594, 1597, 3392, 3823
- **Constat** : « contemporaire », trois « délenche/délenchement » et `--gc_inverval`.
- **Action** : Fusionner la PR 463 telle quelle, avant toute réécriture.
- **Preuve** (exécuté) : Diff lu, git merge-tree sans conflit avec v1.

### CH04-14 · Coquilles non couvertes par la PR 463

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-04/index.adoc:47, 361, 626, 720, 1393, 1521-1522, 1753, 1946, 2430, 2472, 2606, 2609, 2632, 2721, 2727, 2728, 2853, 2928, 2953, 3267
- **Constat** : « pour débogueur », « ne pas se compter dessus », « comptabilité », « Retoure », « nous aie », « L'émergence… ont popularisé », « Exécute la commande exécute la fonction », « La module », « met en réalité un signal » (émet), « quoiqu'il arrive » (quoi qu'il), `Writeable` cinq fois (l'API s'appelle `Writable`), « lorqu'une », « cela ça se traduit-il », « Lit du fichier », « variables privée », « Les erreurs affichées affichent ».
- **Action** : Corriger en un seul commit. Pour `Writeable`, corriger aussi l'identifiant d'ancre `stream.Writeable`.
- **Preuve** (lu dans le dépôt) : Lecture intégrale puis relecture ligne à ligne avec sed.

### CH04-16 · Renvois et légende qui mènent au mauvais endroit

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-04/index.adoc:3135, 3277, 3441, 3617
- **Constat** : « Précharger un module » (l.3135) et « précharger » (l.3277) pointent vers `#require` (la fonction) au lieu de `#options-require`. La légende l.3441 affiche `errors/on-error.js` pour `on-error-uncaught.js`. « chapitre 9 » (l.3617) mène au chapitre 8.
- **Action** : Corriger ces quatre lignes.
- **Preuve** (lu dans le dépôt) : [[require]] est l.2920, [[options-require]] l.3701 ; include:: de la l.3443.

### CH04-18 · Neuf captures d'écran de 2018 à refaire

`maintenance` · taille S · non contre-vérifié

- **Où** : chapter-04/images : api-fs.png, api-deprecation-fs-exists.png, chrome-devtools.png, inspector-*.png, web-console.png, terminal.png, web-server*.png (index.adoc:75, 341, 351, 469, 1499, 1541, 1560, 3755-3786)
- **Constat** : Les captures vues montrent l'ancien site de documentation Node, un Chrome avec l'onglet « Audits » et un Firefox de 2018.
- **Action** : Refaire en priorité l'inspecteur et la documentation (6 images). Remplacer les captures purement textuelles par un bloc de texte, plus lisible aussi pour une machine.
- **Preuve** (lu dans le dépôt) : Images api-fs, chrome-devtools et web-server-ok ouvertes ; les autres non ouvertes.

### CH04-46 · Une page HTML unique de 390 Ko : à découper pour les humains et pour les agents

`philosophie` · taille M · non contre-vérifié

- **Où** : dist/chapter-04/index.html ; chapter-04/index.adoc (3870 lignes)
- **Constat** : C'est le chapitre le plus lourd du livre : 392 Ko, environ 18 500 mots, douze modules dans une seule page. Un moteur ou un agent qui cherche « lire un fichier avec Node » reçoit tout, et une citation ne peut viser qu'une ancre.
- **Action** : À traiter avec le bloc publication : une page par module ou par section, titre et résumé propres, version de Node en tête, variante Markdown. Conserver les ancres actuelles (`#fs`, `#stream`, `#http`…) par redirection.
- **Preuve** (exécuté) : Tailles mesurées dans repo26/dist ; mots comptés après retrait des balises.

## Ce qui n'a pas pu être vérifié

Hôtes refusés par le proxy, donc liens non vérifiés : node.green (couverture de Node 26 inconnue), commonjs.org, MDN, Wikipédia, url.spec.whatwg.org ; npmjs.com répond 403 aux robots. L'arrêt de RunKit repose sur un résultat de recherche tiers, sans annonce officielle ni test direct. L'interface actuelle des outils de développement de Chrome (icône Node, l.3752) n'a pas été contrôlée. Rien n'a été exécuté sous Windows ni macOS. child_process/ping.js n'a pas pu être validé : `ping` est absent du bac à sable. Trois captures sur onze ont été ouvertes. Les issues 447 (documentation Microsoft), 424 (modules compilés), 279 et 450 n'ont pas fait l'objet d'une vérification propre ; la 450 porte sur du contenu du chapitre 5. La migration ESM des autres chapitres est chiffrée, mais ses difficultés n'ont pas été étudiées fichier par fichier.
