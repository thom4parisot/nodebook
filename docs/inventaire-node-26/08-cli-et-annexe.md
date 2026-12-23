# Chapitre 8 et annexe A

[← Synthèse](README.md) · 48 constats : 5 P1, 28 P2, 15 P3

> Le chapitre 8 tient très bien dans son propos (du script au programme, code séparé de l'interface, aide, tests, flux) et presque tous ses exemples s'exécutent encore sous Node 26 avec leurs dépendances figées. Mais plusieurs manipulations sont cassées depuis l'origine sans que les tests l'aient vu : shebang inutilisable sous Linux, flux tronqués à 64 Ko, valeurs par défaut inopérantes, autocomplétion jamais enregistrée. Environ 60 % du texte se garde ; le reste se réécrit autour de l'idée « le natif d'abord, le module ensuite », car parseArgs, styleText, readline/promises, fs.glob, stream/consumers, node:test et --build-sea couvrent ce que faisaient une dizaine de modules. L'annexe A ne peut pas être simplement rafraîchie : sur 83 entrées, une trentaine se garde, et le reste est natif, déprécié, renommé, endormi ou, pour nitrogen, repris par un tout autre projet. Idée directrice : remplacer le catalogue par « comment choisir un module » (critères durables et vérifiables, y compris face aux suggestions d'une IA) et faire du chapitre 8 le chapitre des outils utilisables par des humains, des scripts et des agents.

## Ce qui tient, à ne pas toucher

- La progression d'ensemble du chapitre 8 : script, permissions, shebang, champ bin, puis interactivité, tests, documentation et pour aller plus loin.
- Le passage pas à pas sur les permissions Unix et les messages d'erreur (chapter-08/index.adoc:112-190) : les messages « use strict: command not found » sont encore exacts sous Linux.
- Le tableau qui compare options et arguments dans une fonction, une ligne de commande et une URL (364-371) : l'une des meilleures explications du chapitre.
- Le conseil de préférer les formes longues des options dans la documentation (429-435).
- L'explication des codes ANSI, couleurs puis curseur, avec les exemples ansi.js, all.js, palette.js, progress/intro.js et dots.js : aucun module, sorties toujours exactes.
- La séparation entre logique et interface (testing/01 puis testing/02) et l'idée qu'un exécutable contient le moins de code possible.
- La section Documenter notre programme, avec l'aide minimale opposée à l'aide rassurante, et le conseil de commencer par écrire la documentation.
- L'idée de proposer à la fois stdin, option et fichier pour une même donnée, et la montée progressive vers les flux.
- Le ton à la première personne, les encadrés Pratique et Performance, et le souci de frugalité.
- Dans l'annexe : les sections sur l'accessibilité et sur la protection des applications, dont l'intention reste juste même si les outils changent.
- Les ancres eslint, debug et templating de l'annexe, visées par les chapitres 2, 4 et 7.

## P1 — le lecteur est bloqué ou exposé

### CH08A-01 · Le script du shebang ne démarre pas sous Linux : l'appel AsciiDoc « # &lt;1> » est dans la ligne shebang

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-08/examples/bin/time-sh.js:1 ; chapter-08/index.adoc:221-238, 257-284, 298-309 ; chapter-08/package.json:4 (bin nodebook.chapter-08)
- **Constat** : La ligne 1 est « #!/usr/bin/env node # &lt;1> ». Sous Linux, tout ce qui suit env forme un seul argument, donc le programme cherché s'appelle « node # &lt;1> ». C'est l'exemple central du chapitre, et l'installation globale montrée juste après échoue de la même façon.
- **Action** : Retirer l'appel de la ligne shebang et porter l'explication &lt;1> dans la prose ou sur une autre ligne. Ajouter un test qui exécute le fichier directement (./bin/time-sh.js) et non via node. Mentionner « env -S » pour passer des options à node.
- **Preuve** (exécuté) : ./time-sh.js -> « /usr/bin/env: 'node # &lt;1>': No such file or directory », code 127 ; après suppression de « # &lt;1> » : « Il est 9h56. ». Installation globale dans un préfixe jetable : nodebook.chapter-08 donne la même erreur.

### CH08A-04 · L'autocomplétion n'est jamais enregistrée : eval sans guillemets

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:2025, 2051, 2087, 2102
- **Constat** : « eval $(commande --completion) » sans guillemets met tout le script sur une seule ligne, qui commence par « ### » : bash la prend pour un commentaire. Aucune complétion n'est installée, ni avec omelette ni avec yargs.
- **Action** : Écrire eval "$(…)" aux quatre endroits et l'expliquer en une phrase. Signaler que le script d'omelette appelle _get_comp_words_by_ref, fourni par le paquet bash-completion. Tester aussi sous zsh, shell par défaut de macOS.
- **Preuve** (exécuté) : bash -c 'eval $(…); complete -p' : rien pour nodebook.ch08.autocomplete ni nodebook.ch08.yargs ; avec guillemets, les deux « complete -F … » apparaissent. « type _get_comp_words_by_ref » : not found dans un bash nu.

### CH08A-14 · Annexe A : l'exemple redis n'a jamais fonctionné

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : appendix-a/examples/redis.js:3-15 ; appendix-a/index.adoc:885-899
- **Constat** : promisify(client.hset) perd le contexte this : l'appel échoue même avec un serveur Redis démarré, y compris sous Node 10. Avec redis 6, l'API est différente (connect(), hSet(), promesses natives). hiredis, recommandé ligne 898, date de 2016.
- **Action** : Réécrire avec createClient(), await client.connect(), client.hSet() et client.close(). Supprimer le paragraphe hiredis.
- **Preuve** (exécuté) : Serveur Redis local démarré : Node 10 et 26 -> TypeError sur 'internal_send_command' ; redis 6.4.0 avec l'exemple actuel -> ERR_INVALID_ARG_TYPE ; version réécrite -> { title: 'Node.js' }. npm view hiredis : 0.5.0, 2016-06-11.

### CH08A-15 · Annexe A : restify 7 plante sous Node 26, restify 12 marche sans changer l'exemple

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : appendix-a/package.json (restify ^7.7.0, restify-errors ^6.1.1) ; appendix-a/examples/restify.js ; appendix-a/index.adoc:999-1013
- **Constat** : La version figée passe par http-deceiver, qui appelle process.binding('http_parser'), retiré. Le projet n'est pas mort : la 12.1.0 est sortie en octobre 2026.
- **Action** : Monter restify à 12 et restify-errors à 9, et garder l'exemple. Décider ensuite s'il reste utile à côté de fastify.
- **Preuve** (exécuté) : restify 7 sous Node 26 : « No such module: http_parser ». restify 12.1.0 : serveur démarré, curl localhost:8080/FR -> "France". npm view : 12.1.0, 2026-10-23, engines >=22.

### CH08A-16 · Annexe A : l'exemple knex/SQLite ne s'installe plus sous Node 26

`régression` · taille S · contre-vérifié, nuancé

- **Où** : appendix-a/package.json (sqlite3 ^4.0.6, knex ^0.15.2) ; appendix-a/examples/knex.js ; appendix-a/index.adoc:822-841
- **Constat** : sqlite3 4.x ne fournit pas de binaire pour Node 26 et ne compile pas. Avec sqlite3 6.0.1 et knex 3.3.0, l'exemple rend le résultat annoncé, plus un avertissement useNullAsDefault.
- **À corriger dans ce constat** : « Avec le verrou (npm ci, sqlite3 4.0.6), la compilation échoue. Sans verrou, sqlite3 4.2.0 se compile si Python, make et un compilateur C++ sont présents ; sinon npm install échoue et aucun exemple de l'annexe n'est installé. » L'action reste bonne : sqlite3 6.0.1 et knex 3.3.0 vérifiés, node:sqlite en 1.2 Release candidate.
- **Action** : Monter les deux dépendances et ajouter useNullAsDefault: true. Présenter en regard node:sqlite, sans installation, encore « Release candidate » (1.2) dans la doc de Node 26.
- **Preuve** (exécuté) : Versions récentes : [ { id: 1, title: 'Node.js ', … } ] puis { count: 3 }. DatabaseSync en lecture seule sur sample.sqlite : mêmes données. docs v26 sqlite.md : « Stability: 1.2 - Release candidate ».

## P2 — le lecteur est trompé ou lit du périmé

### CH08A-02 · Les exemples de flux perdent tout ce qui dépasse 64 Ko

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-08/examples/streaming/input-fallback.js:9-11, pipe-in.js:11-13, pipe-out.js:13-15 ; chapter-08/index.adoc:1903-1990
- **Constat** : Les trois fonctions passées à through2 appellent this.push() mais jamais le callback : seul le premier bloc est traité, puis le programme s'arrête sans erreur, code 0. C'est l'inverse de la promesse du texte (« les transformations sont faites en temps réel, au fur et à mesure »). De plus String(data) casse les caractères accentués à cheval sur deux blocs.
- **Action** : Réécrire avec pipeline() de node:stream/promises et un générateur asynchrone, après setEncoding('utf8') sur la source. Si through2 est conservé, appeler cb(null, …). Tester avec un fichier de plusieurs blocs, pas seulement blah.txt.
- **Preuve** (exécuté) : Fichier de 500 000 octets : pipe-in, input-fallback et pipe-out rendent 65 536 octets, code 0, sous Node 10.24.1 comme sous 26.15.1 ; get-stdin rend bien 500 000. Avec cb() : 500 000, mais 2 caractères U+FFFD sur un texte accentué. Version native : 0 U+FFFD, longueur exacte 50 001.

### CH08A-03 · Valeurs par défaut inopérantes : clé « defaults » au lieu de « default »

`régression` · taille XS · contre-vérifié, confirmé · #490

- **Où** : chapter-08/examples/options/defaults.js:4 ; chapter-08/index.adoc:437-456
- **Constat** : minimist attend la clé default. Le texte promet « { _: [], country: 'FR', fast: true } », l'exemple affiche « { _: [], fast: true } ». L'issue 490 est exacte.
- **Action** : Corriger la clé en default dans l'exemple, ou passer directement à util.parseArgs, dont la clé default se déclare option par option. Ajouter un test avec l'argument --fast.
- **Preuve** (exécuté) : node options/defaults.js --fast -> { _: [], fast: true } sous Node 26, aussi avec minimist à jour.

### CH08A-07 · timezone.js affiche la date en plus de l'heure annoncée

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:524-531, 552-556, 581-585, 546, 1173, 1330-1333 ; examples/options/timezone.js, timezones.js, testing/01/lib.js, testing/02/lib.js
- **Constat** : Le texte annonce « 22:29 » pour Londres et New York, mais « 17/6/2018, 00:36 » pour Madagascar. toLocaleDateString() inclut toujours la date, et son format a changé avec les données ICU complètes de Node récent. Le message d'un fuseau inconnu a changé aussi.
- **Action** : Utiliser toLocaleTimeString() ou Intl.DateTimeFormat, refaire les sorties, mettre à jour la légende &lt;3> et le message (« Invalid time zone specified: Brexit/London »).
- **Preuve** (exécuté) : Node 26 : « 23/12/2026 09:56 » ; Node 10 : « 12/23/2026, 09:56 ». toLocaleTimeString('fr-FR', …) -> « 10:00 ». testing/02/cli.js Brexit/London : message différent de celui du livre.

### CH08A-08 · Sorties du chapitre 8 qui ne correspondent pas aux exemples

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:1105, 1133-1134 ; 1277-1282 ; 1535-1543 ; 1776-1784 ; 1933-1935
- **Constat** : Écarts relevés : update-check annonce 0.10.0 (aujourd'hui 1.0.14) et la commande affichée utilise -g, pas --global ; la trace d'erreur cite internal/modules/cjs/loader.js ; application/intro.js n'affiche plus version, utc, u ni help ; '../package-*.json' ne trouve que package-lock.json et pas package.json ; un bloc montre « --input ##-## » faute de subs="+quotes".
- **Action** : Rejouer chaque bloc de terminal sous Node 26 et recoller la sortie réelle. Remplacer le motif par '../package*.json'. Ajouter [subs="+quotes"] au bloc de la ligne 1933. À terme, générer ces sorties au build.
- **Preuve** (exécuté) : node application/intro.js -> { _: [], '$0': 'application/intro.js' } ; glob '../package-*.json' -> un seul fichier ; dist/chapter-08/index.html contient « input-fallback.js --input ##-## » ; update/intro.js -> latest 1.0.14.

### CH08A-10 · Synthèse des options : des formes que minimist n'interprète pas comme annoncé

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-08/index.adoc:483-502
- **Constat** : La synthèse donne « --country FR UK » comme une façon de passer plusieurs valeurs et « -vv » comme compteur. Avec minimist, UK devient un argument et -vv vaut simplement true. Le texte ne le dit que pour le compteur (« certaines bibliothèques »).
- **À corriger dans ce constat** : Seule la ligne « --country FR UK » trompe vraiment : préciser qu'elle dépend de l'analyseur et qu'avec minimist comme avec parseArgs, UK devient un argument.
- **Action** : Retirer « --country FR UK » ou préciser qu'il dépend du parseur. Donner le résultat de chaque forme avec l'outil enseigné. Avec parseArgs et multiple: true, -vv donne [true, true], dont on compte la longueur.
- **Preuve** (exécuté) : minimist : --country FR UK -> { _: ['UK'], country: 'FR' } ; -vv -> { v: true }. parseArgs : -vv -> verbose: [true, true] ; --country FR UK -> positionals ['UK'].

### CH08A-12 · Module faker sabordé : installer « faker » aujourd'hui donne une coquille vide

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-08/package.json:32 ; examples/options/random.js, application/random.js, application/commands/{words,number}.js ; chapter-08/index.adoc:616-638, 1657-1714
- **Constat** : Le verrou ^4.1.0 protège les exemples, mais un lecteur qui tape « npm install faker » reçoit la 6.6.6 de janvier 2022, sans code. Le module maintenu est @faker-js/faker, dont l'API a changé (number.int, word.words).
- **À corriger dans ce constat** : Les exemples installés par la voie du livre marchent. Seul un lecteur qui recopie le code et installe faker à la main reçoit une coquille vide. C'est la plage ^4.1.0 de package.json qui protège, pas le verrou. Passage à @faker-js/faker 10 (number.int, word.words) vérifié.
- **Action** : Passer à @faker-js/faker 10 et adapter les quatre exemples. En faire un encadré court sur la confiance dans les dépendances, qui sert aussi l'annexe A.
- **Preuve** (exécuté) : npm i faker -> 6.6.6, contenu : Readme.md et package.json seulement ; require('faker/locale/fr') -> Cannot find module. @faker-js/faker 10.6.0 (2026-08-14) : faker.number.int(99999) et faker.word.words(2) fonctionnent.

### CH08A-17 · Annexe A : les gabarits ne peuvent pas être essayés, et leur sortie diffère de celle promise

`régression` · taille S · contre-vérifié, confirmé

- **Où** : appendix-a/index.adoc:1058-1146 ; appendix-a/examples/template.{html,hbs,pug,ejs,jsx} ; appendix-a/package.json
- **Constat** : Le texte dit que tous les modules « généreront cette sortie HTML ». Aucun script de rendu n'est fourni, et handlebars, pug, ejs et react ne sont pas dans package.json. Seul nunjucks trie la liste comme annoncé ; handlebars rend une liste vide sans données ; le JSX n'est pas exécutable tel quel.
- **Action** : Ajouter un script render.js et les dépendances, ou réduire la section à un exemple de gabarit natif (littéraux de gabarit) et un seul moteur. Corriger [source,javascript] en html, handlebars, pug et ejs.
- **Preuve** (exécuté) : Rendu avec les versions actuelles : ejs et pug -> Node.js, CSS maintenables, Open Sky ; hbs -> &lt;ul> vide ; nunjucks -> ordre annoncé ; require(template.jsx) -> « Unexpected token '&lt;' ». grep dans package.json : les quatre modules absents.

### CH08A-18 · Annexe A : configurations copiables mais fausses (npm-run-script, sévérité « none »)

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : appendix-a/index.adoc:252 ; appendix-a/index.adoc:427
- **Constat** : Le script dev appelle « npm-run-script -p », alors que le module présenté installe npm-run-all, run-p et run-s. Pour ESLint, la sévérité « none » n'existe pas : c'est « off ».
- **Action** : Écrire « run-p 'watch:*' start » et « off : règle désactivée ».
- **Preuve** (exécuté) : npm view npm-run-all bin -> run-p, run-s, npm-run-all. eslint --rule 'curly: none' -> « Severity should be one of the following: 0 = off, 1 = warn, 2 = error (you passed 'none') ».

### CH08A-19 · Annexe A : la configuration husky montrée n'a plus d'effet

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : appendix-a/index.adoc:211-234
- **Constat** : Déclarer precommit et post-merge dans scripts était la syntaxe des premières versions. husky 9 utilise des fichiers dans .husky/ et un script prepare.
- **Action** : Remplacer l'exemple par npx husky init et le contenu de .husky/pre-commit. Mentionner l'alternative sans module : git config core.hooksPath.
- **Preuve** (exécuté) : npx husky init avec husky 9.1.7 : ajoute « prepare: husky » et crée .husky/pre-commit contenant « npm test » ; le script precommit du livre n'est pas repris.

### CH08A-20 · Annexe A : la commande « npx a11y » repose sur PhantomJS et échoue

`régression` · taille S · contre-vérifié, nuancé

- **Où** : appendix-a/index.adoc:1347-1368
- **Constat** : Le dépôt est archivé depuis le 12 juillet 2020 et la dernière version date de 2018. Sur ce Linux récent, le binaire PhantomJS s'arrête sur une erreur de configuration OpenSSL.
- **À corriger dans ce constat** : « Outil archivé depuis 2020, fondé sur PhantomJS abandonné ; la commande échoue sur les Linux récents sauf avec OPENSSL_CONF=/dev/null. » La cause n'est pas Node 26. Remplacement par pa11y ou axe-core justifié.
- **Action** : Remplacer par pa11y (10.0.0) ou axe-core (4.14.1) et refaire la démonstration. Garder la phrase sur le public « trop souvent mis de côté ».
- **Preuve** (exécuté) : npx a11y https://thom4.net -> « Command failed: phantomjs … Auto configuration failed ». GitHub : « archived by the owner on Jul 12, 2020 ». Un autre système pourrait se comporter différemment.

### CH08A-21 · Annexe A : « nitrogen » désigne désormais un tout autre module

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : appendix-a/index.adoc:1290-1297
- **Constat** : Le livre présente une bibliothèque d'objets connectés. Le même nom npm appartient aujourd'hui à un générateur de code pour React Native. Le lecteur installerait donc un outil sans rapport.
- **Action** : Supprimer l'entrée. Garder le cas comme exemple dans la partie « choisir un module » : un nom npm peut changer de propriétaire et de contenu.
- **Preuve** (exécuté) : npm view nitrogen description -> « Code generator for React Native Nitro Modules… », dépôt margelo/nitro, 0.37.2 (2026-11-03).

### CH08A-22 · Annexe A : légendes et sorties d'outils qui ne correspondent pas

`régression` · taille S · contre-vérifié, confirmé

- **Où** : appendix-a/index.adoc:119 (eventemitter3) ; 101-103 (tcomb) ; 397-405 (htmlhint) ; 466-485 (csslint) ; 501-507 (doiuse)
- **Constat** : eventemitter3 &lt;3> annonce « on: ping,ping », le script affiche « pong ». tcomb s'arrête à la première exception, l'appel &lt;3> n'est jamais atteint. csslint signale 5 problèmes et non 3. htmlhint et doiuse ont changé de format, et doiuse remonte une ligne de plus.
- **Action** : Corriger la légende eventemitter3, entourer les deux appels tcomb de try/catch, et recoller les sorties réelles des outils conservés.
- **Preuve** (exécuté) : eventemitter3 -> « on: [ 'pong' ] » (Node 10 : « on: pong ») ; tcomb -> TypeError « Invalid additional prop "long" », sortie en code 1 ; csslint -> « There are 5 problems » ; doiuse -> 5 lignes, « IE (6,5.5) (css-sel2) ».

### CH08A-23 · pkg est archivé : passer à node --build-sea

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-08/index.adoc:2108-2132 (section packaging) ; ligne 28 du sommaire
- **Constat** : vercel/pkg est archivé depuis le 13 janvier 2024 et renvoie lui-même vers les exécutables uniques de Node. Node 26 les produit avec une commande : node --build-sea config.json. La doc les classe encore « 1.1 - Active development », teste macOS arm64 seulement et exclut Alpine.
- **À corriger dans ce constat** : « pkg est archivé ; la commande du livre marche encore mais embarque Node 18.5.0 (2022), qui n'est plus maintenu. » Information périmée, pas blocage. Corriger aussi la plateforme : la doc teste Windows, macOS arm64 (x64 non pris en charge) et Linux sauf Alpine et s390x. À signaler : avertissement expérimental à chaque lancement, sauf disableExperimentalSEAWarning.
- **Action** : Réécrire la section : fichier JSON (main, output), node --build-sea, exécution. Dire le poids du binaire, la nécessité de regrouper d'abord les dépendances npm avec un bundler, la signature sous macOS et Windows, et le statut non stable. Citer @yao-pkg/pkg (6.27.0) comme suite de pkg.
- **Preuve** (exécuté) : Fichier CommonJS puis fichier ESM (mainFormat: module) transformés en exécutables sous 26.15.1 : ils tournent, l'un pèse 147 Mo, construit en 3,4 s. Doc v26 single-executable-applications (--build-sea ajouté en v25.5.0). Bandeau d'archive lu sur GitHub.

### CH08A-25 · chalk → util.styleText ; la syntaxe chalk`{…}` a disparu

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:754-776, 1064-1071 ; examples/colors/chalk.js, colors/chalk-literal.js, table.js ; appendix-a/index.adoc:951-960 (supports-color)
- **Constat** : styleText est stable, respecte NO_COLOR, FORCE_COLOR et l'absence de terminal, et accepte les couleurs hexadécimales depuis la 26.1. Avec chalk 6, le gabarit chalk`{green.italic Hello}` s'affiche tel quel (il est parti dans chalk-template) et les couleurs ne s'importent plus par leur nom.
- **Action** : Garder l'explication ANSI, excellente, puis montrer styleText à la place de chalk. Supprimer chalk-literal.js. Signaler process.stdout.hasColors() à côté de tput colors.
- **Preuve** (exécuté) : styleText('magentaBright'), (['green','italic']) et ('#ff4500') donnent les codes attendus. import { magentaBright } from 'chalk' (6.0.1) -> SyntaxError ; chalk`{green.italic Hello} World` -> texte brut. Doc util v26.

### CH08A-26 · Mettre à jour les modules casse 15 exemples : modules ESM et require

`Node 26` · taille M · contre-vérifié, nuancé

- **Où** : chapter-08/examples : application/*.js, help/time.js, autocomplete/yargs.js, colors/chalk*.js, table.js, files/glob.js, progress/spinner*.js, prompt/{question,questions,validate,list}.js, streaming/{intro,intro-fallback,input,input-fallback,pipe-in,pipe-out}.js
- **Constat** : « ESM uniquement » n'est plus bloquant : sous Node 26, require() charge ces modules. Mais il rend un objet dont l'export est sous .default, d'où « ora is not a function ». Concernés : chalk 6, ora 10, inquirer 16, globby 17 (export nommé), get-stdin 10, through2 5 ; yargs 18 doit être appelé.
- **À corriger dans ce constat** : Titre à corriger : « … casse 23 exemples ». La liste de la localisation correspond bien à 23. Les versions figées dans package.json continuent de fonctionner : cela ne touche que la mise à jour, ou le lecteur qui installe les modules à la main.
- **Action** : Écrire tous les exemples du chapitre avec import (type: module) plutôt que de contourner avec .default. Expliquer require(esm) en une note renvoyant au chapitre 5.
- **Preuve** (exécuté) : Copie du chapitre avec toutes les dépendances en dernière version : échecs « is not a function » sur ces exemples ; passent encore bin, options, testing, update, omelette. Clés inspectées : chalk.default, ora.default, globby.globby.

### CH08A-27 · Questions interactives : readline/promises d'abord, inquirer 16 ensuite

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:778-908 ; examples/prompt/*.js ; appendix-a/index.adoc:944-949 (promptly)
- **Constat** : L'API promesses de readline est stable depuis la 24.0. Elle rend caduc l'argument « plus élégant qu'une fonction de rappel » en faveur d'inquirer pour une question simple. Dans inquirer 16, le type list n'existe plus : il s'appelle select, et @inquirer/prompts est l'API fonctionnelle.
- **Action** : Réécrire intro, question et questions avec readline/promises et await. Garder un module seulement pour la liste et les cases à cocher, avec select. Prévoir le cas sans terminal (voir CH08A-41).
- **Preuve** (exécuté) : inquirer 16.0.2, type: 'list' -> UnknownPromptTypeError « Available prompt types: checkbox, confirm, editor, expand, input, number, password, rawlist, search, select ». Doc readline v26 : « Marking the API stable » v24.0.0. Les exemples figés passent au pseudo-terminal sous Node 26.

### CH08A-28 · globby et glob → fs.glob natif

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:1767-1815 ; examples/files/glob.js ; appendix-a/index.adoc:756-769 ; appendix-a/examples/glob.js:3-4
- **Constat** : fs.glob et fsPromises.glob sont stables depuis la 24.0 et gèrent expansion et double étoile. L'exemple de l'annexe, promisify(require('glob')), casse avec les versions actuelles de glob.
- **Action** : Remplacer les deux exemples par « Array.fromAsync(glob(motif)) » depuis node:fs/promises. Garder les explications sur *, {a,b} et **, et rappeler de protéger le motif par des guillemets pour que le shell ne l'interprète pas.
- **Preuve** (exécuté) : Array.fromAsync(glob('examples/{table,hello}.js')) -> deux chemins sous Node 26. glob récent avec l'exemple -> ERR_INVALID_ARG_TYPE. Doc fs v26 : « Marking the API stable » v24.0.0.

### CH08A-29 · get-stdin, get-stream et through2 → node:stream/consumers et pipeline

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:1846-1967 ; examples/streaming/*.js
- **Constat** : text(process.stdin) remplace get-stdin et get-stream ; pipeline() avec un générateur asynchrone remplace through2, sans callback à oublier. La progression pédagogique (tout en mémoire, puis bloc par bloc) reste valable.
- **Action** : Réécrire les six exemples en natif, en corrigeant CH08A-02 au passage. Conserver les tableaux d'usage stdin, option, fichier.
- **Preuve** (exécuté) : text(process.stdin) et pipeline(process.stdin, async function*…, process.stdout) exécutés sous 26.15.1 : « COUCOU », et 50 001 caractères rendus intacts.

### CH08A-37 · Annexe A : « Gérer des fichiers » décrit des manques comblés par Node

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : appendix-a/index.adoc:729-791
- **Constat** : Le texte dit qu'avec fs il faudrait créer les répertoires « niveau par niveau » et supprimer les fichiers « un par un ». C'est faux aujourd'hui : mkdir et rm sont récursifs, cp copie une arborescence. mkdirp, rimraf, glob et l'essentiel de fs-extra deviennent inutiles.
- **Action** : Remplacer les cinq entrées par un tableau « besoin → méthode node:fs/promises » et ne garder que chokidar. Le placer au chapitre 4, à côté de fs.
- **Preuve** (exécuté) : fs.mkdir({recursive:true}), fs.rm({recursive:true}) et fs.cp({recursive:true}) exécutés sous Node 26 sans module.

### CH08A-31 · yargs 18 : nouvelle façon de l'appeler

`maintenance` · taille S · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:1398-1714, 2076-2097 ; exemples application/, help/, autocomplete/yargs.js
- **Constat** : require('yargs').option(…).argv n'existe plus : il faut yargs(hideBin(process.argv)) puis parse(). commandDir et locale('fr') fonctionnent toujours. Les libellés français ont légèrement changé.
- **Action** : Passer à yargs 18 et refaire les sorties. Placer cette section après parseArgs, avec un critère clair : on prend un framework quand on veut l'aide générée, la validation et les sous-commandes. Citer commander (15.1.0) comme alternative.
- **Preuve** (exécuté) : yargs 18.2.1 : « yargs.option is not a function » sur les sept exemples ; yargs(hideBin(process.argv)).commandDir(…) -> liste number et words [count] ; aide : « Affiche l'aide ».

### CH08A-34 · Dockerfile à fixer, et encadré Windows faux

`maintenance` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-08/Dockerfile ; chapter-08/index.adoc:2134-2185
- **Constat** : FROM node:alpine suit la dernière version publiée au lieu de la version du livre. Le .dockerignore montré omet « images ». L'encadré Windows pointe vers une page Docker Hub disparue et affirme qu'on teste Windows sans quitter Linux ou macOS, alors qu'un conteneur Windows exige un hôte Windows.
- **Action** : Écrire FROM node:26-alpine, COPY, npm ci --omit=dev et USER node. Inclure le vrai .dockerignore. Supprimer l'encadré ou le réduire à mcr.microsoft.com/windows/servercore avec la contrainte d'hôte.
- **Preuve** (source web) : hub.docker.com/r/microsoft/windowsservercore/ -> HTTP 404 ; résultats de recherche : images déplacées vers mcr.microsoft.com, retrait du dépôt microsoft/ en juillet 2021, noyau partagé avec l'hôte. Construction Docker non exécutée ici.

### CH08A-38 · Annexe A : ESLint et Less, configurations qui échouent avec les versions actuelles

`maintenance` · taille S · contre-vérifié, confirmé

- **Où** : appendix-a/examples/package-eslint.json ; appendix-a/index.adoc:419-442 ; appendix-a/examples/stylesheet.less:6 ; appendix-a/index.adoc:669-679
- **Constat** : ESLint 10 n'accepte plus eslintConfig dans package.json et réclame un fichier eslint.config.*. Avec Less 4, « @base-font-size / 6 » n'est plus calculé hors parenthèses et produit un CSS invalide.
- **Action** : Montrer un eslint.config.js minimal fondé sur @eslint/js. Écrire (@base-font-size / 6) dans l'exemple Less, si l'entrée est gardée. Revoir le conseil Airbnb, écrit pour l'ancien format.
- **Preuve** (exécuté) : eslint 10.17.0 sur l'exemple -> « ESLint couldn't find an eslint.config.* file ». lessc 4.9.1 -> « border-radius: 18px / 6; » contre « 3px » avec la version figée.

### CH08A-39 · Tri complet des modules cités (npm view du 23 décembre 2026)

`maintenance` · taille M · contre-vérifié, confirmé · #345, #396, #411, #442, #453, #454, #455, #460, #461

- **Où** : appendix-a/index.adoc:29-1409 (83 entrées) ; chapter-08/index.adoc et package.json
- **Constat** : Tableau, « nom version (dernière publication) ». GARDER, vivant : helmet 9.0.0 (2026-12) ; dompurify 3.5.2 (2026-12) ; retire 6.1.3 (2026-12) ; snyk 1.1310.0 (2026-12) ; htmlhint 1.9.2 (2026-03) ; eslint 10.17.0 (2026-12) ; doiuse 6.0.6 (2025-12) ; postcss 8.5.35 (2026-12) ; autoprefixer 10.7.1 (2026-11) ; svgo 4.1.0 (2026-08) ; typescript 7.1.2 (2026-12) ; less 4.9.1 (2026-09) ; date-fns 4.4.0 (2026-05) ; he 2.0.0 (2026-10) ; husky 9.1.7 (2024-11) ; chokidar 6.0.1 (2026-12) ; knex 3.3.0 (2026-06) ; sequelize 6.37.8 (2026-03) ; mongoose 9.13.6 (2026-12) ; db-migrate 1.9.0 (2026-11) ; redis 6.4.0 (2026-11) ; fastify 5.12.10 (2026-12) ; restify 12.1.0 (2026-10) ; faye 1.5.1 (2026-11) ; react 19.3.1 (2026-10) ; storybook 11.1.0 (2026-12) ; ejs 7.0.2 (2026-10) ; handlebars 4.7.10 (2026-10) ; pug 3.0.4 (2026-03) ; supertest 7.3.2 (2026-11) ; serialport 13.0.0 (2024-12) ; node-red 5.0.12 (2026-12) ; a11y.css 5.3.0 (2024-12) ; lighthouse 13.9.1 (2026-12) ; sharp 0.35.6 (2026-11) ; un seul des deux : sanitize-filename 1.6.5 (2026-11) ou filenamify 7.0.3 (2026-08). NATIF dans Node 26 : lodash 4.18.1 (2026-04, en partie : Set.intersection, Object.groupBy, structuredClone) ; debug 4.4.3 (util.debuglog) ; nodemon 3.1.14 et onchange 7.1.0 (--watch) ; mkdirp 3.0.1, rimraf 6.1.6, glob 15.0.10, fs-extra 11.4.1 (fs) ; graceful-fs 4.2.12 (usage de niche) ; eventemitter3 5.0.4 (EventTarget) ; yargs-parser 22.0.1, args 5.0.3 (2022) (parseArgs) ; promptly 3.2.0 (2020) (readline/promises) ; supports-color 11.0.0 (styleText, hasColors) ; tape 5.11.0, chai 6.3.0, sinon 22.1.0, nyc 18.0.0 (node:test, assert, mock, couverture encore expérimentale). REMPLACER : uglify-es (déprécié) → terser 5.51.4 ; google-closure-compiler-js (déprécié) → google-closure-compiler 20261216 ; csswring (déprécié) et csso 5.0.5 (2022) → cssnano 10.2.0 ou lightningcss 1.33.0 ; uncss 0.17.3 (2020) → purgecss 9.1.0 ; csslint 1.0.5 (2016) → stylelint 18.2.0 ; node-sass (déprécié) → sass 2.3.0 ; babel 6.23.0 (déprécié) → @babel/core 8.1.9 ; browserify 17.0.1 (2024) → rollup 5.2.1 ; levelup (déprécié) → level 10.0.0 ; elasticsearch (déprécié) → @elastic/elasticsearch 9.6.1 ; bookshelf 1.2.0 (2020) → drizzle-orm 0.45.4 ou prisma 8.0.1 ; tcomb 3.2.29 (2018) → zod 4.6.7 ; npm-run-all 4.1.5 (2018) → npm-run-all2 9.1.0 ; caporal 1.4.0 (2020) → commander 15.1.0 ; karma 6.4.4 (déprécié selon son README) → vitest 5.1.2 ou playwright 1.66.1 ; a11y (archivé) → pa11y 10.0.0 ou axe-core 4.14.1 ; storybook-addon-a11y (2017) → @storybook/addon-a11y 11.1.0. RETIRER, mort ou en sommeil : nitrogen (nom repris) ; hiredis 0.5.0 (2016) ; istanbul (déprécié) ; livereactload 3.5.0 (2019) ; tiny-lr 2.0.0 (2020) ; swagger-client 3.39.0 (vivant mais mal décrit) ; firmata 2.3.0 (2020) et johnny-five 2.1.0 (2021), sauf si l'on garde l'Arduino ; wawoff2 2.0.1 (2022) ; nunjucks 3.2.4 (2023) et passport 0.7.0 (2023), en sommeil, à arbitrer ; chance 1.1.13 (2025-05), doublon de @faker-js/faker. CHAPITRE 8 : natif pour minimist 1.2.8, chalk 6.0.1, globby 17.0.0, get-stdin 10.0.0, get-stream 9.0.1, through2 5.0.14, tape-spawn 1.4.2 (2016), tz-ids (2016) ; garder ora 10.0.0, @inquirer/prompts 10.0.2, table 6.10.4, yargs 18.2.1, ansi-escapes 7.3.0 ; remplacer faker par @faker-js/faker 10.6.0 et pkg par --build-sea ; en sommeil : omelette 0.4.17 (2021), update-check 1.5.4 (2020) ; retirer progress-string 1.2.2 (2017), help-version 1.1.1 (2016), et dans le commentaire final blessed (2015), react-blessed (2021), au profit d'ink 8.0.0.
- **Action** : Valider ce tri avec l'auteur, puis réduire l'annexe aux entrées gardées (voir CH08A-43). Conserver le script de relevé et le relancer à chaque édition pour dater le tableau.
- **Preuve** (exécuté) : npm view &lt;module> name version time deprecated engines, lancé sur environ 200 noms avec le npm de Node 26. pkg et a11y : bandeau d'archive GitHub ; karma : « Karma is deprecated and is not accepting new features ». faker, pkg, uncss et point-of-view ne portent pas de drapeau « deprecated » dans npm : ce champ seul ne suffit pas.

### CH08A-40 · Noms, marques et liens qui ont changé

`maintenance` · taille S · contre-vérifié, nuancé

- **Où** : appendix-a/index.adoc:433, 685-687, 708, 939, 981-982, 992, 1152, 1393 ; chapter-08/index.adoc:2135
- **Constat** : node-sass et LibSass ne sont plus la voie de Sass. Les liens caporal, babel, point-of-view et storybook-addon-a11y pointent vers d'anciens paquets : @caporal/core, @babel/core, @fastify/view, @storybook/addon-a11y. Twitter s'appelle X. Le lien ESLint est en http et l'organisation GitHub de Storybook est écrite storybooks. Le lien « docker.com/community-edition » reprend un nom commercial ancien.
- **À corriger dans ce constat** : Ne pas remplacer caporal par @caporal/core, lui aussi en sommeil : suivre CH08A-39 (commander). Le lien Storybook est à rafraîchir, pas cassé. Le lien Docker est à remplacer, car il ne mène plus au produit décrit.
- **Action** : Mettre à jour noms et URL des entrées conservées, sans toucher au propos. Vérifier dans un navigateur les liens Docker, ESLint, livereload, BEM, svgomg et time.is.
- **Preuve** (exécuté) : npm view : node-sass « no longer supported. Please use sass » ; description de point-of-view : « Please use @fastify/view » ; babel déprécié ; paquets à portée actifs. Les sites hors npm et GitHub n'ont pas pu être ouverts d'ici.

### CH08A-45 · Dépendances du chapitre 8 : monter les correctifs sans réécrire

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-08/package.json:23-47 ; chapter-08/package-lock.json ; appendix-a/package.json ; en-têtes index.adoc (nodeCurrentVersion v10, npmCurrentVersion v6)
- **Constat** : Le verrou fige minimist 1.2.0, vulnérabilité critique directe, corrigée dans la plage ^1.2.0 (1.2.8). Le champ engines « ^10.0.0 » provoque un avertissement EBADENGINE. En annexe, cheerio et css-whitespace sont installés mais aucun exemple ne les utilise, ni stylesheet.css.
- **À corriger dans ce constat** : Le point qui touche le lecteur est l'en-tête : le HTML construit annonce Node v10 et npm v6 comme « versions stables recommandées en 2026 ». C'est cela qui vaut P2 ; le verrou, EBADENGINE et les dépendances inutilisées sont du P3.
- **Action** : Lancer npm update dans les deux dossiers en première étape, avant toute réécriture. Passer engines et les attributs de version à 26 et 11 au moment de la mise à niveau. Supprimer dépendances et fichier inutilisés.
- **Preuve** (exécuté) : npm audit sur la copie isolée : 22 vulnérabilités, dont minimist « critical direct ». Verrou : minimist 1.2.0. npm view : 1.2.8. grep des require dans appendix-a/examples.

### CH08A-41 · Un outil en ligne de commande a désormais trois publics : humains, scripts et agents IA

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-08/index.adoc:17-67, 313-323, 778-835, 910-1034, 1384-1489, 2195-2209
- **Constat** : Le chapitre parle d'interface claire et de codes de sortie, mais seulement pour une personne devant un terminal. Rien sur l'absence de terminal, la séparation stdout/stderr ou une sortie lisible par une machine. Sans terminal, l'exemple prompt/question.js répond « Coucou ! » et sort en code 0 : un agent croirait que tout va bien.
- **Action** : Ajouter une section « Bien se comporter sans personne devant l'écran » : process.stdin.isTTY, option --yes ou erreur explicite, --json, résultats sur stdout et progression sur stderr, codes de sortie documentés, --help exhaustif avec exemples. Reprendre le fil dans l'introduction et la conclusion : c'est aussi ce qui rend l'outil utilisable par un agent.
- **Preuve** (exécuté) : echo | node prompt/question.js sous Node 26 -> « Coucou ! », code 0. ora écrit bien sur stderr (ex26.json). Lecture intégrale du chapitre : aucune occurrence de isTTY ni --json.

### CH08A-42 · Chapitre 8 : le natif d'abord, puis « quand prendre un module ? »

`philosophie` · taille L · non contre-vérifié · #309

- **Où** : chapter-08/index.adoc:375-379, 754-776, 813-820, 990-1006, 1058-1062, 1233-1238, 1364-1368, 1767-1774, 1846-1901
- **Constat** : Presque chaque section introduit un module npm nouveau, soit une vingtaine de dépendances et 247 paquets installés pour des scripts de dix lignes. C'était justifié en 2018. En 2026, cela enseigne une habitude dont la plateforme dispense, et chaque module cité vieillit le livre.
- **Action** : Donner à chaque section la même forme : le besoin, la version native, ses limites, puis en quelques lignes le module qui prend le relais. Viser trois ou quatre dépendances pour tout le chapitre (yargs ou commander, @inquirer/prompts, ora, table).
- **Preuve** (exécuté) : npm ci sur la copie isolée du chapitre : 247 paquets, 22 vulnérabilités dont 6 critiques. Équivalents natifs exécutés pour CH08A-24 à 30.

### CH08A-43 · Remplacer l'annexe catalogue par « Choisir un module npm »

`philosophie` · taille L · non contre-vérifié · #78, #321, #323, #356, #357, #360, #396, #453, #454, #455, #460, #461

- **Où** : appendix-a/index.adoc:14-26 et l'ensemble ; renvois : chapter-02/index.adoc:653, chapter-04/index.adoc:3264 et 3532, chapter-05/index.adoc:353, chapter-07/index.adoc:1289
- **Constat** : L'annexe promet de « démarrer rapidement » avec une liste fondée sur la confiance. Sept ans après, plus de la moitié des entrées est à remplacer ou retirer, et une IA fournit une liste à la demande. Ce que l'IA ne donne pas de façon fiable, c'est le jugement : elle propose aussi des noms périmés ou inventés. La valeur est dans l'intention de l'auteur, pas dans l'inventaire.
- **Action** : Écrire quatre à six pages de méthode avec critères vérifiables en une commande : ai-je besoin d'un module (Node le fait-il ?) ; date et rythme des versions ; statut déprécié ou dépôt archivé ; versions de Node acceptées ; nombre de dépendances et scripts d'installation ; qui publie, et depuis quand ; licence, types, tests ; coût de sortie. Illustrer par faker (sabordé), nitrogen (nom repris), pkg (archivé), restify (réveillé) et node-sass. Garder ensuite une sélection de 15 à 20 modules commentés, datée, tenue à jour sur le web. Conserver les ancres eslint, debug et templating.
- **Preuve** (source web) : Tri CH08A-39. Recherche web : étude USENIX Security 2025 sur les noms de paquets inventés (43 % reviennent à chaque relance), réévaluation 2026 entre 4,62 % et 6,10 % selon le modèle ; chiffres lus dans des sources secondaires, à vérifier dans l'article avant citation.

## P3 — confort et maintenance

### CH08A-05 · yargs absent des dépendances du chapitre 8

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-08/package.json:29-47 ; exemples application/{intro,coerce,coerce-file,random,random-dir}.js, help/time.js, autocomplete/yargs.js ; chapter-08/Dockerfile
- **Constat** : Sept exemples font require('yargs'), déclaré seulement dans le package.json racine. Ils marchent dans le dépôt ou le module nodebook par remontée de dossiers, mais pas dans une copie du chapitre ni dans l'image Docker du livre.
- **À corriger dans ce constat** : Dépendance non déclarée : sans effet pour qui suit le livre, gênante pour une copie isolée du chapitre ou un contrôle chapitre par chapitre. À corriger en même temps que le passage à yargs 18.
- **Action** : Déclarer yargs dans chapter-08/package.json et régénérer le verrou. Vérifier chaque chapitre isolément en intégration continue (copie, npm ci, exemples).
- **Preuve** (exécuté) : Copie isolée du chapitre, npm ci, node examples/application/intro.js -> « Error: Cannot find module 'yargs' ».

### CH08A-06 · Deux exécutables déclarés dans bin n'ont pas de shebang

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-08/package.json:8-9 ; chapter-08/examples/application/random.js:1 ; chapter-08/examples/application/random-dir.js:1
- **Constat** : nodebook.ch08.commands et nodebook.ch08.commands-dir pointent vers des fichiers sans shebang : une fois installés, ils sont interprétés par le shell.
- **À corriger dans ce constat** : Deux exécutables déclarés mais jamais mentionnés dans le livre n'ont pas de shebang : ajouter la ligne, ou retirer ces deux entrées de bin.
- **Action** : Ajouter la ligne #!/usr/bin/env node aux deux fichiers.
- **Preuve** (exécuté) : Après installation globale : « nodebook.ch08.commands: line 1: use strict: command not found », puis erreur de syntaxe ; idem pour commands-dir.

### CH08A-11 · Petits bugs de logique : minutes sans zéro et nombre secret entre 0 et 99

`régression` · taille XS · non contre-vérifié

- **Où** : chapter-08/examples/bin/time.js:4-7, bin/time-sh.js:5-9 ; examples/prompt/validate.js:4, 9-17
- **Constat** : À 13 h 05 le script affiche « Il est 13h5. ». validate.js annonce un nombre entre 1 et 100 mais tire entre 0 et 99, et parseInt accepte « 12abc ».
- **Action** : Ajouter padStart(2, '0') sur les minutes, tirer avec crypto.randomInt(1, 101), convertir avec Number() avant de comparer.
- **Preuve** (exécuté) : node -e avec new Date(2026,0,1,13,5) -> « Il est 13h5. » ; Math.floor(Math.random() * 100) lu dans validate.js:4.

### CH08A-13 · Les tests d'exemples ne voient pas ces bugs

`régression` · taille M · contre-vérifié, nuancé

- **Où** : tests/examples-config.js:6-32, 416-472 ; tests/examples.js:15-75
- **Constat** : Au chapitre 8, presque tous les exemples sont lancés sans argument et sans attente sur stdout. Les cinq prompts sont ignorés, tout comme knex, redis, restify et faye en annexe. Deux entrées visent des fichiers absents (inquirer.js, mongoose.js) et tcomb.js utilise la clé errorCode, que le lanceur ne lit pas.
- **À corriger dans ce constat** : « Deux entrées mortes en annexe A (onze dans tout le fichier) et trois usages d'errorCode (tcomb, sentry, post/send). » Le lecteur n'en voit rien : c'est de l'outillage, donc P3 au sens strict, même si c'est utile avant la réécriture.
- **Action** : Donner à chaque exemple les arguments du livre et la sortie attendue. Tester les prompts avec un pseudo-terminal, redis et sqlite dans l'intégration continue. Supprimer les entrées mortes, remplacer errorCode par exitCode.
- **Preuve** (exécuté) : Lecture des deux fichiers ; defaults.js, timezones.js, random.js, alias.js et glob.js sortent en code 0 avec un résultat vide dans ex26.json. Les prompts passent bien avec un pseudo-terminal Python sous Node 26.

### CH08A-24 · minimist → util.parseArgs, sans rien installer

`Node 26` · taille M · contre-vérifié, confirmé · #309, #490

- **Où** : chapter-08/index.adoc:375-543, 558-565, 630-638 ; examples/options/*.js, testing/0{1,2}/cli.js, streaming/*.js, autocomplete/omelette.js, update/cli.js ; appendix-a/index.adoc:917-934
- **Constat** : parseArgs est stable depuis Node 20 et couvre alias (short), défauts, types, répétition (multiple) et --no- (allowNegative). Trois différences à enseigner : une option inconnue est une erreur, « --country --fast » est refusé comme ambigu, et il n'y a pas de type nombre.
- **Action** : Réécrire la section args avec parseArgs, en gardant le plan actuel (options, alias, défauts, types, arguments, sous-commandes). Garder minimist en encadré d'une phrase. Montrer le message d'erreur, qui prépare la section « Présenter les messages en contexte ».
- **Preuve** (exécuté) : Exécution sous Node 26 : -c UK -> { country: 'UK' } ; --no-fast -> fast: false ; --pays FR -> ERR_PARSE_ARGS_UNKNOWN_OPTION ; --country --fast -> ERR_PARSE_ARGS_INVALID_OPTION_VALUE ; --port 80 -> chaîne. Doc util v26 : « no longer experimental » en v20.0.0.

### CH08A-30 · tape et tape-spawn → node:test, et async/await dans l'exemple d'erreur

`Node 26` · taille M · contre-vérifié, confirmé

- **Où** : chapter-08/index.adoc:1233-1382 ; examples/testing/** ; chapter-08/package.json (scripts.test) ; appendix-a/index.adoc:1163-1252
- **Constat** : node:test est stable et node:assert suffit ; tape-spawn n'a pas bougé depuis 2016, spawnSync le remplace. La section justifie les promesses par l'élégance de .then().catch(), alors que try/catch avec await dit la même chose plus simplement.
- **Action** : Réécrire les tests avec node --test et spawnSync. Remplacer le .then/.catch de cli.js par await et try/catch, et process.exit(1) par process.exitCode = 1. Signaler que la couverture reste derrière --experimental-test-coverage.
- **Preuve** (exécuté) : Tests équivalents écrits et passés sous Node 26 (2 pass, 0 fail). mock.method(Date, 'now') fonctionne sans sinon. npm view tape-spawn : 1.4.2, 2016-03-17. node --help : --experimental-test-coverage.

### CH08A-32 · Mise à jour du programme : penser npx et fetch avant update-check

`Node 26` · taille S · non contre-vérifié

- **Où** : chapter-08/index.adoc:50-51, 267-284, 1086-1147
- **Constat** : Le chapitre suppose une installation globale et ne cite jamais npx, pourtant décrit au chapitre 5. Avec npx module@latest, l'invitation à mettre à jour perd une bonne part de son intérêt. update-check n'a pas été publié depuis avril 2020.
- **Action** : Présenter npm link pour l'essai local et npx pour la distribution, puis réduire la section à une dizaine de lignes avec fetch sur le registre npm. Citer update-notifier (7.3.1) si l'on veut un module.
- **Preuve** (exécuté) : grep npx dans chapter-08/index.adoc : aucun résultat ; chapter-05/index.adoc:1451 décrit npx. npm view update-check : 1.5.4, 2020-04-13.

### CH08A-33 · Fuseaux horaires et tableaux : le natif suffit

`Node 26` · taille XS · non contre-vérifié

- **Où** : chapter-08/index.adoc:518-521, 1036-1083, 2062-2071 ; examples/autocomplete/omelette.js:7 ; examples/table.js
- **Constat** : tz-ids date de 2016 et la liste externe time.is n'est plus nécessaire : Intl.supportedValuesOf('timeZone') la fournit. console.table() n'est pas mentionné alors qu'il répond au besoin de base de la section tableaux.
- **Action** : Remplacer tz-ids par Intl.supportedValuesOf dans omelette.js et citer cette méthode ligne 520. Ouvrir la section tableaux par console.table(), garder table (6.10.4) pour les bordures et l'alignement.
- **Preuve** (exécuté) : Intl.supportedValuesOf('timeZone').length -> 418 sous Node 26 ; console.table affiche le tableau des livres. npm view tz-ids : 1.0.0, 2016-06-17.

### CH08A-35 · Un script exécutable peut être écrit en TypeScript

`Node 26` · taille S · non contre-vérifié

- **Où** : chapter-08/index.adoc:191-242 ; appendix-a/index.adoc:713-726
- **Constat** : Node 26 exécute un fichier .ts avec shebang sans compilation, et la fonction est stable. Node la refuse toutefois pour les fichiers placés dans node_modules : un module publié doit rester en JavaScript. L'annexe décrit encore une transformation obligatoire.
- **Action** : Ajouter un encadré après la section shebang et réécrire l'entrée typescript de l'annexe autour du retrait des types à l'exécution et de la vérification séparée par tsc.
- **Preuve** (exécuté) : ./time.ts avec « const h: number » -> « Il est 10h » sous 26.15.1. Doc typescript v26 : « Stability: 2 - Stable » et refus sous node_modules.

### CH08A-36 · Réagir aux changements de fichiers : section demandée, devenue simple

`Node 26` · taille S · non contre-vérifié · #311

- **Où** : chapter-08/index.adoc:1491-1714 (Pour aller plus loin) ; appendix-a/index.adoc:170-184, 236-257, 793-802
- **Constat** : L'issue 311 demande une section sur les watchers. Node propose node --watch et --watch-path pour relancer un processus. nodemon et onchange restent dans l'annexe comme seules solutions.
- **Action** : Ajouter une courte section : node --watch pour développer son outil, fs.watch ou chokidar (6.0.1) pour qu'un outil surveille des fichiers. Retirer nodemon et onchange de l'annexe.
- **Preuve** (exécuté) : node --help sous 26.15.1 : --watch, --watch-path, --watch-kill-signal. npm view onchange : 7.1.0, 2020-10-22 ; chokidar 6.0.1, 2026-12-10.

### CH08A-09 · Légende fausse : « --option » au lieu de « --country »

`maintenance` · taille XS · contre-vérifié, confirmé · #491

- **Où** : chapter-08/index.adoc:469
- **Constat** : La légende &lt;1> parle de l'omission de la valeur de --option, qui n'existe pas dans la commande « options/types.js --country --fast furious ». L'issue 491 est exacte.
- **Action** : Remplacer `--option` par `--country`, puis fermer l'issue.
- **Preuve** (exécuté) : Lecture de la ligne 469 et de la commande ligne 464 ; exécution conforme pour le reste ({ _: ['furious'], fast: true, country: '' }).

### CH08A-46 · Renvois internes cassés

`maintenance` · taille XS · contre-vérifié, confirmé · #319

- **Où** : chapter-08/index.adoc:358 (#function), 784 (arguments), 830 (chapter-04#promise), 953 et 1077 (colors), 1608 (chapter-03.index.adoc) ; appendix-a/index.adoc:414 (chapter-03#strict), 556 (uglify-js2) ; chapter-04/index.adoc:2062 (chapter-08#debug), 2179 (chapter-08#argv)
- **Constat** : Dix renvois visent une ancre ou un fichier inexistant. Le motif principal est un écart de nom : l'ancre s'appelle colours, args, functions ou uglify-es.
- **Action** : Corriger vers colours, args, ../chapter-03/index.adoc#functions, #promise et #json, &lt;&lt;uglify-es>> ou son successeur. Pour le mode strict et la section debug, choisir une cible réelle. Ajouter un contrôle des ancres au build.
- **Preuve** (exécuté) : Script de vérification des &lt;&lt;…>> contre les [[…]] et les titres des fichiers cibles : 8 erreurs dans le périmètre, plus 2 renvois entrants du chapitre 4.

### CH08A-47 · Coquilles et petites inexactitudes

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-08/index.adoc:43, 591, 617, 752, 797, 908, 971, 1146, 1342, 1759, 1925, 2009, 2114 ; appendix-a/index.adoc:309, 552, 959, 1190
- **Constat** : « en organisation son code », parenthèse non fermée (591, 797), « employée ; », « au orange », « ils n'est pas », « en début de ligne remonter », « servenrt », « notre mode Node » (module), index « path.cwd() » (process.cwd()), « tenants et aboutissant », « sous ses systèmes », « devéloppement ». Annexe : « il permettrait », « une optimiseur », « qui, seraient », « mécanisme chaîne » (chaîné).
- **Action** : Corriger en une passe unique, avant les réécritures, pour garder un historique lisible.
- **Preuve** (lu dans le dépôt) : Lecture intégrale des deux fichiers, lignes confirmées par grep.

### CH08A-48 · Annexe A : descriptions de modules inexactes

`maintenance` · taille XS · non contre-vérifié

- **Où** : appendix-a/index.adoc:979 (fastify), 1037-1045 (swagger-client), 889 (redis) ; chapter-08/index.adoc:385 (getopt)
- **Constat** : swagger-client est présenté comme un validateur qui gère les routes, alors qu'il s'agit d'un client pour consommer des API OpenAPI. Le module redis est un client et non le gestionnaire de base. Fastify valide les requêtes et sérialise les réponses par schéma. Le lien getopt(3) décrit une fonction C, pas un programme.
- **Action** : Retirer swagger-client et corriger les trois autres phrases, si les entrées sont conservées.
- **Preuve** (connaissance générale, non vérifiée) : npm view swagger-client description -> « a collection of interfaces for OAI specs ». Les points fastify, redis et getopt relèvent de ma connaissance, non vérifiée ici.

### CH08A-44 · Partir de l'aide et des tests, puis faire écrire le code

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-08/index.adoc:1150-1489 (tests puis documentation) ; 1485-1489
- **Constat** : Le chapitre se termine sur l'idée la plus actuelle du livre : « Démarrer un projet en écrivant cette documentation ». Elle arrive après le code et les tests. Quand une IA écrit l'implémentation, l'aide et les tests deviennent la consigne et le moyen de vérifier. Or les bugs CH08A-02 et 03 sont exactement ceux qu'un code plausible cache : code 0, sortie fausse.
- **Action** : Ajouter un exercice fil rouge : écrire le --help voulu, en tirer trois tests, laisser une IA (ou soi-même) produire le code, puis chercher le cas qui casse. Utiliser l'ancien pipe-in.js comme exercice de relecture : « il passe avec blah.txt, trouvez pourquoi il est faux ».
- **Preuve** (lu dans le dépôt) : Lecture des lignes 1150-1489 ; comportement de pipe-in.js mesuré en CH08A-02.

## Ce qui n'a pas pu être vérifié

Les deux fichiers adoc, tous les exemples, les package.json et le Dockerfile ont été lus en entier. Je n'ai pas pu : - exécuter les commandes Docker : aucune image construite ; - tester l'autocomplétion sous zsh et fish, absents d'ici, ni quoi que ce soit sous macOS ou Windows ; - ouvrir time.is, docker.com, linux.die.net, en.bem.info, livereload.com, eslint.org, caniuse.com, git-scm.com, testanything.org, iana.org et svgomg : le réseau de la session les bloque, leur état est inconnu ; - dater les derniers commits GitHub de csslint, uncss, npm-run-all et livereactload : leur mise en sommeil est déduite de la date de publication npm ; - vérifier les chiffres sur les paquets inventés par les IA dans l'article d'origine ; - exécuter faye avec un vrai client, ni karma, snyk, lighthouse, storybook, node-red ou les modules Arduino. L'échec de « npx a11y » a été observé sur ce seul système, avec un proxy : il peut différer ailleurs. Les captures d'écran cli-*.png, nyc-*.png et karma.png n'ont pas été examinées ; seule documentation-readme.png l'a été, elle reste acceptable. Je n'ai pas examiné les différences des PR 463, 464, 465, 423 et 473 pour savoir si elles touchent ce périmètre.
