# Chapitre 3 — Jouer avec JavaScript

[← Synthèse](README.md) · 37 constats : 0 P1, 20 P2, 17 P3

> Environ deux tiers du chapitre tiennent : textes, nombres, tableaux, objets et JSON donnent les mêmes résultats sous Node 26 et le ton reste juste. Trois parties se réécrivent : l'histoire d'ECMAScript, les dates (Temporal est actif par défaut dans Node 26) et les promesses, où async/await est expliqué à tort. Avant toute modernisation, une dizaine d'affirmations fausses, présentes dès l'origine, sont à corriger (RegExp, super(), sort, portée, class/base.js). Les encarts MDN et les 107 exemples RunKit sont vraisemblablement inutilisables en ligne. L'idée directrice : remplacer plutôt qu'empiler, combler les vrais manques (let, try/catch, Set, ?. et ??) et faire passer le lecteur de « voici la syntaxe » à « prédis, exécute, compare ».

## Ce qui tient, à ne pas toucher

- La progression par type de données (« Jongler avec… ») et les exemples très courts, limités à 63 colonnes : c'est la force du chapitre.
- La quasi-totalité des sorties annoncées reste exacte sous Node 26 : string/base, concat, length et index-of, tous les exemples number/, array/ (hors map-dedupe), json/, object/ et functions/.
- Les exemples qui plantent volontairement (variables/const.js, const-freeze.js, scopes/*) : ils apprennent à lire une erreur et échouent toujours comme prévu.
- La thèse d'ouverture : ECMAScript est le langage, chaque environnement y ajoute ses API (l. 106-111). Seuls ses exemples sont à changer.
- Les encadrés « Rumeur » sur la virgule flottante (l. 982-1000), « Opérations exotiques » (l. 1035-1052) et tout le passage NaN (l. 1031-1102).
- Les personnages et données : Francine, les mousquetaires, les patates, « un, deux » du soundcheck, les codes postaux et cedex français.
- La métaphore du restaurant pour les promesses (l. 2358-2363).
- Les sections décomposition de tableaux et d'objets (l. 1642-1669, 1729-1756) et le parcours map / filter / reduce / find / some.
- La section JSON (l. 1896-1978), exacte et toujours actuelle.
- Le parti pris const d'abord, l'absence de var, et l'approche mesurée de l'héritage (« une pratique peu employée »).

## P2 — le lecteur est trompé ou lit du périmé

### CH03-01 · 107 exemples « interactifs » reposent sur RunKit, signalé hors service

`régression` · taille M · contre-vérifié, nuancé · #466

- **Où** : chapter-03/index.adoc : 107 blocs [source%interactive,javascript] (de la l. 54 à la l. 2428) ; injection via node_modules/asciidoctor-extension-interactive-runner/index.js (embed.runkit.com)
- **Constat** : Le chapitre 3 porte 107 des 169 blocs interactifs du livre. Tous chargent https://embed.runkit.com/, que des utilisateurs décrivent comme injoignable ou mort depuis 2024-2025. Le bouton « voir le résultat » est la promesse centrale de ce chapitre pour qui n'a pas encore ouvert de terminal.
- **À corriger dans ce constat** : 107 des 175 blocs interactifs (169 hors annexe A) dépendent de RunKit, donné pour mort par ses utilisateurs depuis 2025 (à confirmer d'un clic). Le lecteur perd le bouton d'exécution mais garde le code et les sorties annoncées, exécutables avec node : il n'est pas bloqué.
- **Action** : Remplacer RunKit par un petit exécuteur intégré à la page (Web Worker + capture de console). Ce chapitre s'y prête : seuls intro/node.js et functions/anonymous.js utilisent une API Node. En attendant, retirer l'option %interactive. À décider avec le bloc outillage.
- **Preuve** (source web) : grep -c '%interactive' : 107 au chapitre 3, 54 au chapitre 4. Discussion GitHub « Runkit is dead » (github.com/orgs/community/discussions/141424) : 17/04/2025 « looks like it's down completely », 28/04/2025 « has been dead for months ». AlternativeTo le marque abandonné. runkit.com n'a pas pu être testé d'ici (réseau filtré).

### CH03-02 · Les 11 encarts « Documentation » génèrent des URL MDN mal formées

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : src/asciidoctor-extension-mdn.js (gabarit link:https://developer.mozilla.org/docs/${lang}${path}/${page}) ; chapter-03/index.adoc:347, 845, 978, 2029, 2070, 2088, 2155, 2197, 2234, 2235, 2370
- **Constat** : L'extension produit /docs/fr/Web/… au lieu de /fr/docs/Web/…. MDN préfixe la langue aux chemins /docs/…, ce qui donne /fr/docs/fr/Web/…, une adresse absente de ses redirections. Deux pages ont aussi changé de place : Data_structures (l. 347) et DateTimeFormat (l. 2088).
- **À corriger dans ce constat** : 13 liens MDN (11 au ch. 3, 2 au ch. 9) sont mal formés et mènent très probablement à une page 404. Ce sont des encarts « pour en savoir plus » : la lecture n'est pas bloquée. Corriger le gabarit suffit pour tous, car MDN redirige déjà les pages déplacées.
- **Action** : Écrire https://developer.mozilla.org/${lang}/docs${path}/${page} dans l'extension (corrige aussi 2 liens du chapitre 9). Remplacer Data_structures par Guide/Data_structures et DateTimeFormat par Intl/DateTimeFormat. Confirmer d'un clic avant de publier.
- **Preuve** (source web) : @mdn/yari 6.0.1, cloud-function/src/middlewares/redirect-locale.ts : toute URI /docs/… est renvoyée vers /{locale}{path}. mdn/translated-content, files/fr/_redirects.txt (6505 lignes) : aucune entrée /fr/docs/fr ; les deux déplacements y figurent. Toutes les pages cibles existent en français. Le site déployé contient bien les URL fautives. developer.mozilla.org non joignable d'ici.

### CH03-03 · async/await expliqué à l'envers : « met en pause l'interpréteur », « on perd en vitesse »

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-03/index.adoc:2418-2440 ; examples/promise/async-await.js
- **Constat** : « Les opérateurs async et await aident à mettre en pause l'interpréteur ECMAScript » (l. 2418, 2434) est faux : seule la fonction est suspendue. « On gagne en lisibilité, mais on perd en vitesse » (l. 2437) généralise un défaut de l'exemple, qui attend trois promesses l'une après l'autre. C'est l'erreur que le livre devrait apprendre à repérer.
- **Action** : Réécrire la section : await suspend la fonction, le reste du programme continue. Montrer côte à côte la version séquentielle et `await Promise.all([...])`, avec les durées mesurées.
- **Preuve** (exécuté) : Node 26 : trois attentes de 200 ms durent 602 ms en séquentiel et 201 ms avec await Promise.all. Pendant un await de 100 ms, un setInterval de 10 ms se déclenche 9 fois.

### CH03-05 · class/base.js : l'accesseur isbn renvoie « 99 »

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-03/examples/class/base.js:13-15 ; chapter-03/index.adoc:2117-2126
- **Constat** : `this.ean13.split(3)[1]` découpe la chaîne sur le caractère « 3 » au lieu de retirer les trois premiers caractères. L'exemple d'ouverture de la section n'est jamais instancié, donc l'erreur ne se voit pas. getters.js utilise la bonne forme, slice(3).
- **Action** : Remplacer par `this.ean13.slice(3)` et instancier la classe à la fin de l'exemple pour afficher un résultat vérifiable.
- **Preuve** (exécuté) : Node 26 : new Book({ean13:'9782212139938'}).isbn renvoie '99' ; même résultat avec '978-2212139938'.

### CH03-06 · Omettre super() ne « saute » pas le constructeur parent, cela plante

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-03/index.adoc:2268-2269 ; examples/class/extends.js
- **Constat** : « Si on ne l'appelle pas, le constructeur de la classe parente ne sera pas invoqué » : en réalité, une classe dérivée dont le constructeur n'appelle pas super() lève une erreur à l'instanciation. Et sans constructeur du tout, celui du parent est appelé automatiquement.
- **À corriger dans ce constat** : La phrase est incomplète et trompeuse plutôt que fausse : elle laisse croire que super() est facultatif, alors que son absence dans un constructeur dérivé lève une ReferenceError à l'instanciation.
- **Action** : Énoncer ces deux règles et montrer le message d'erreur.
- **Preuve** (exécuté) : Node 26 : « ReferenceError Must call super constructor in derived class before accessing 'this' or returning from derived constructor » ; class C extends A{} ; new C() donne C { a: 1 }.

### CH03-07 · Cinq affirmations fausses dans la section RegExp

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-03/index.adoc:730-731 (option m), 787-789 (\b), 807-808 (groupes et g), 868 (replace), 719-723 avec examples/regexp/base.js
- **Constat** : 1) L. 868 : une chaîne passée à replace serait « convertie automatiquement en expression régulière » ; elle est cherchée littéralement, et seule la première occurrence est remplacée. 2) L. 808 : l'option globale « retourne tous les groupes de capture » ; elle renvoie les correspondances entières. 3) L. 731 : m ne fait pas chercher sur toutes les lignes, elle change le sens de ^ et $. 4) L. 788 : \b est une position, pas un caractère. 5) base.js : le point de `/[a-z]+.js/i` n'est pas échappé.
- **À corriger dans ce constat** : Trois affirmations fausses (replace, groupes avec g, \b), un résumé imprécis de l'option m corrigé 55 lignes plus loin, et un point non échappé dans base.js.
- **Action** : Corriger ces cinq points. Pour 2), changer l'exemple limits.js afin que le groupe et la correspondance diffèrent, puis introduire matchAll().
- **Preuve** (exécuté) : Node 26 : 'a.b'.replace('.','X') donne 'aXb' ; 'I ♥ ♥'.replace('♥','love') donne 'I love ♥' ; match(/^([0-9]{5}) (\w+)/gm) donne ['33900 Bordeaux','33074 BORDEAUX'], sans les groupes ; /[0-9]{5}/g sans m trouve toutes les lignes ; /[a-z]+.js/i.test('nodeXjs') vaut true.

### CH03-09 · Exemples de dates : sorties annoncées fausses hors UTC ou hors système français

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-03/index.adoc:2010, 2012, 2057, 2067 ; examples/date/base.js:2, date/set.js:1, date/to-locale-date.js:3
- **Constat** : new Date('2013-12-04 10:00:00') est interprété en heure locale. Un lecteur en France obtient 09:00:00.000Z et non 10:00:00.000Z. toLocaleDateString() sans argument suit la langue du système (12/4/2013 en anglais), et « La langue par défaut est l'anglais » (l. 2067) est faux.
- **Action** : Si la section passe à Temporal (CH03-23), ces exemples disparaissent. Sinon, écrire '2013-12-04T10:00:00Z', passer explicitement 'fr-FR' et corriger la l. 2067.
- **Preuve** (exécuté) : Node 26 : TZ=Europe/Paris node date/set.js affiche 2015-12-04T09:00:00.000Z ; LANG=fr_FR.UTF-8 affiche 04/12/2013, LANG=en_US.UTF-8 affiche 12/4/2013.

### CH03-10 · Bornes numériques et valeurs « fausses » mal décrites

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-03/index.adoc:908-913, 953-955
- **Constat** : Number.MIN_VALUE (5e-324) est présenté comme « le plus petit réel utilisable » : c'est le plus petit nombre positif. MAX_SAFE_INTEGER serait « le plus grand entier utilisable » : c'est la limite au-delà de laquelle les entiers perdent en précision. La liste des valeurs converties en false oublie false, -0 et 0n.
- **À corriger dans ce constat** : Une erreur nette (MIN_VALUE est le plus petit réel positif) et une imprécision (MAX_SAFE_INTEGER est la limite de précision exacte). La liste des valeurs « fausses » n'omet que -0 et 0n, ce qui est mineur.
- **Action** : Reformuler ces trois points. Ajouter une phrase sur BigInt (suffixe n) à côté de MAX_SAFE_INTEGER, sans en faire une section.
- **Preuve** (exécuté) : Node 26 : -5 &lt; Number.MIN_VALUE vaut true ; 9007199254740991 + 2 donne 9007199254740992, alors que 9007199254740991n + 2n donne 9007199254740993n ; Boolean(0n) vaut false.

### CH03-11 · La « portée lexicale » décrite est en fait la portée de bloc

`régression` · taille S · contre-vérifié, nuancé · #401

- **Où** : chapter-03/index.adoc:511-574
- **Constat** : Le texte oppose une portée « délimitée par les fonctions » à une « portée lexicale » délimitée par le bloc, propre à const. Le terme juste est portée de bloc ; la portée lexicale désigne autre chose et couvre aussi le cas local.js. Les variables dites « globales » (l. 528, 542) ont la portée du module.
- **À corriger dans ce constat** : Remplacer « portée lexicale » par « portée de bloc » et supprimer l'idée que const aurait une portée de fonction. Le reproche sur les variables « globales » ne tient pas : le livre précise qu'il s'agit du script ou du module.
- **Action** : Réécrire avec trois niveaux : bloc, fonction, module. Comme var n'apparaît nulle part dans le chapitre, il suffit de dire que const et let ont une portée de bloc. Renommer examples/scopes/lexical.js en block.js.
- **Preuve** (lu dans le dépôt) : Lecture du texte et des trois exemples de scopes/. Le grep de \bvar\b et \blet\b dans index.adoc et examples/ ne renvoie rien.

### CH03-12 · promise/base.js affiche déjà le résultat que le texte dit absent

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-03/index.adoc:2292, 2298-2302 ; examples/promise/base.js
- **Constat** : La légende &lt;1> dit « Affiche Promise – ce n'est pas le résultat que l'on voit ». Or la console affiche `Promise { 'promesse tenue' }`, résultat compris, car la promesse est résolue immédiatement. L'encadré « Design Pattern Executor » (l. 2298) présente par ailleurs comme un patron connu ce qui est le nom du paramètre du constructeur.
- **Action** : Résoudre la promesse dans un setTimeout pour que la première ligne affiche `Promise { <pending> }`, ce qui illustre « retourné immédiatement, obtenu plus tard ». Supprimer ou reformuler l'encadré.
- **Preuve** (exécuté) : Sortie Node 10 et Node 26 de promise/base.js : « Promise { 'promesse tenue' } ». Avec un setTimeout : « Promise { &lt;pending> } ».

### CH03-13 · Années calculées avec {docyear} : sortie fausse et calendrier ECMAScript erroné

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-03/index.adoc:253-255, 842, 1997 ; examples/regexp/classes.js:1
- **Constat** : classes.js contient 2018 en dur, mais la légende annonce « I ♥ {docyear} » : le site en ligne affiche 2022, une génération actuelle affiche 2026. L. 255, « ECMAScript {docyear} une fois l'année {docyear} terminée » est inexact : l'édition annuelle est ratifiée en juin.
- **Action** : Remplacer {docyear} par 2018 à la l. 842, et par « l'année en cours » à la l. 1997. Reformuler la l. 255 : l'édition de l'année est approuvée chaque été.
- **Preuve** (exécuté) : Page en ligne et dist/chapter-03/index.html comparées à la sortie « I ♥ 2018 ». Ecma a approuvé ES2026 (17e édition) le 30 juin 2026 (InfoWorld, ecma-international.org).

### CH03-28 · Dédoublonner avec Set, regrouper avec Object.groupBy

`régression` · taille S · contre-vérifié, confirmé · #85

- **Où** : chapter-03/index.adoc:1534-1562, 349-352 ; examples/array/map-dedupe.js
- **Constat** : L'exemple de dédoublonnage avec map() ne dédoublonne pas : il renvoie [null, null, "un", "deux"]. Set et Map ne sont cités nulle part dans le chapitre, alors qu'ils sont courants.
- **Action** : Remplacer map-dedupe.js par `[...new Set(soundcheck)]` et présenter Set en quelques lignes. Trouver un autre exemple pour le troisième argument de map(), ou le supprimer. Ajouter Object.groupBy() après reduce(), en notant que la console affiche `[Object: null prototype]`.
- **Preuve** (exécuté) : Sortie de map-dedupe.js : [ null, null, 'un', 'deux' ] ; [...new Set(['un','deux','un','deux'])] donne ['un','deux']. grep -w de Set et Map dans index.adoc : 0 occurrence.

### CH03-04 · La frontière ECMAScript / Web / Node est à redessiner (fetch, setTimeout, console)

`Node 26` · taille S · contre-vérifié, confirmé · #417

- **Où** : chapter-03/index.adoc:63-72, 101-111, 1197-1199, 2448 ; examples/intro/web.js ; tests/examples-config.js:65-68
- **Constat** : Le texte présente fetch() comme « un ajout des navigateurs web » : l'exemple s'exécute désormais dans Node. Le test qui attend « fetch is not defined » échoue donc. Plus loin, « ECMAScript fournit un ensemble de fonctions de base : console.log(), setTimeout() » était déjà faux et contredit l'ouverture du chapitre.
- **Action** : Présenter quatre cercles : le langage, les API web partagées par Node et les navigateurs (fetch, URL, setTimeout, console, structuredClone), le DOM propre au navigateur, les modules node:. Garder intro/dom.js comme seul exemple réservé au navigateur. Corriger la l. 1197 et l'attente du test.
- **Preuve** (exécuté) : Node 26, examples/intro/web.js : affiche « nodebook@1.0.15 », code 0 (Node 10 : ReferenceError). logs/tape-26.log:344 : « did not match /ReferenceError: fetch is not defined/ », code attendu 1, obtenu 0.

### CH03-23 · Réécrire la section Dates autour de Temporal, actif par défaut dans Node 26

`Node 26` · taille M · contre-vérifié, nuancé

- **Où** : chapter-03/index.adoc:1981-2027 ; examples/date/base.js, date/set.js
- **Constat** : Le texte regrette de ne pas pouvoir « compter facilement le nombre de jours entre deux dates, ou retirer 30 jours » et renvoie à des bibliothèques npm (l. 2021-2027). Temporal répond exactement à ces deux besoins, sans mutation ni mois comptés à partir de 0.
- **À corriger dans ce constat** : Remplacer la réserve sur Safari par : « disponible dans tous les navigateurs principaux depuis Safari 27.3 (14 décembre 2026), donc absent des versions plus anciennes ».
- **Action** : Faire de Temporal.PlainDate l'exemple principal : lire, modifier avec with(), compter avec until(), soustraire, afficher en français. Réduire Date à un encadré « à savoir lire », car les chapitres 4 et 8 s'en servent encore. Signaler deux pièges : console.log(date) affiche `Temporal.PlainDate {}` (utiliser toString()), et a &lt; b lève une erreur (utiliser compare). Préciser que Safari ne le propose pas encore.
- **Preuve** (exécuté) : Node 26.15.1 sans option : PlainDate.from('2013-12-04').until(aujourd'hui).days donne 4767 ; subtract({days:30}) donne 2013-11-04 ; month vaut 12. Note de version 26.0.0 : « The Temporal API is now enabled by default ». caniuse et web.dev : Chrome 144, Firefox 139, Safari non.

### CH03-24 · Intl : retirer l'avertissement « M01, M02 », ajouter les formats utiles en français

`Node 26` · taille S · contre-vérifié, nuancé · #393, #358

- **Où** : chapter-03/index.adoc:2032-2088 (dont 2042-2043 et 2060-2068), 1171-1182
- **Constat** : Node embarque désormais toutes les langues : le français fonctionne sans installation. L'encadré « M01, M02 » et la réserve sur « le mode d'installation de Node » ne correspondent plus à ce que voit le lecteur.
- **À corriger dans ce constat** : Supprimer l'encadré « M01, M02 » et la mention du « mode d'installation de Node » pour les versions officielles, mais garder l'idée que la langue par défaut vient du système. Une phrase peut signaler le cas d'Alpine (icu-data-full).
- **Action** : Supprimer l'encadré et la réserve. Raccourcir intl.js avec dateStyle. Ajouter deux exemples courts : Intl.NumberFormat en euros, à la suite de toFixed(), et Intl.RelativeTimeFormat ou ListFormat.
- **Preuve** (exécuté) : process.config.variables.icu_small : true sous Node 10, false sous Node 26. date/intl.js affiche « Dec 4, 2013 » sous Node 10 et « 4 déc. 2013 » sous Node 26. NumberFormat fr-FR EUR affiche « 1 234,50 € » ; ListFormat affiche « a, b et c ».

### CH03-25 · Promesses : commencer par await, au niveau du module

`Node 26` · taille M · contre-vérifié, confirmé · #421

- **Où** : chapter-03/index.adoc:2276-2440 (dont 2339-2352, 2372-2380, 2433) ; examples/promise/*.js
- **Constat** : La fonction asynchrone auto-invoquée est justifiée « parce qu'on ne peut pas encore utiliser de fonction asynchrone directement au niveau principal d'un script » : c'est possible depuis. La section enseigne d'abord new Promise, puis then/catch, et finit par await, soit l'inverse de l'usage actuel. finally() et allSettled() manquent.
- **Action** : Inverser l'ordre : consommer une promesse avec await et try/catch, puis Promise.all et allSettled, enfin then/catch et new Promise « pour comprendre le code existant ». Supprimer l'encadré Promise/A+ et le guide du W3C. Prévoir "type": "module", sinon Node affiche un avertissement.
- **Preuve** (exécuté) : Node 26 : `const x = await …` à la racine d'un .js fonctionne. Sans champ type dans package.json, stderr affiche MODULE_TYPELESS_PACKAGE_JSON, ce qui ferait échouer le test « stderr is empty ».

### CH03-18 · Liens de compatibilité et de spécification à remplacer

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-03/index.adoc:188, 190, 207, 210, 229, 231, 233, 258, 1901
- **Constat** : Le dépôt kangax/compat-table a été transféré à l'organisation compat-table, et son site est désormais compat-table.github.io/compat-table/. La dernière mise à jour du dépôt de node.green date du 13/11/2025 et s'arrête à Node 25.2 : Node 26 n'y figure pas. Traceur est archivé depuis le 18/04/2026.
- **À corriger dans ce constat** : Vrai problème : les liens compat-table /es5/ et /es6/, sans redirection, et node.green, arrêté à Node 25.2. Traceur est cité comme fait historique (2011) : son dépôt archivé reste un lien valable. Le passage en https et le changement master vers main sont du confort.
- **Action** : Pointer vers compat-table.github.io et vers les tableaux de compatibilité de MDN, retirer node.green et Traceur. Passer en https coffeescript.org et json.org, viser la branche main du dépôt tc39/proposals et l'adresse 262.ecma-international.org pour la spécification.
- **Preuve** (source web) : git ls-remote : kangax/compat-table et compat-table/compat-table ont le même HEAD (dernier commit 28/10/2026). node-compat-table : dernier commit 2025-11-13, première ligne de v8.versions « v25.2.0 ». Bandeau d'archive sur github.com/google/traceur-compiler. Les sites eux-mêmes n'étaient pas joignables d'ici.

### CH03-33 · Remplacer l'histoire ES5 / ES2015 / ES2016 par « suivre un langage qui change chaque année »

`philosophie` · taille S · non contre-vérifié · #362

- **Où** : chapter-03/index.adoc:145-258 ; images/compat-table.png, images/node-green.png
- **Constat** : Près de 90 lignes et deux captures racontent la transition de 2009-2016 : ES5, Traceur, 6to5, « se servir du futur, dès aujourd'hui ». Les captures montrent IE 11, Edge 13 et Node 10.0.0 en « Nightly ». Un débutant de 2026 n'a plus ce problème : le langage entier est disponible dans Node et les navigateurs récents.
- **Action** : Condenser en une demi-page : une édition par an, le TC39 et ses étapes, et surtout comment répondre à « puis-je utiliser cela ici ? » (tableau de compatibilité MDN, process.versions, essai dans le REPL). Déplacer le reste vers le chapitre 1 ou le supprimer, images comprises.
- **Preuve** (lu dans le dépôt) : Lecture des l. 168-258 et des deux images. Sonde Node 26 : tout ES2015-2026 testé est présent, sauf Math.sumPrecise.

### CH03-34 · Fondamentaux absents : let, try/catch, function face à =>, ternaire, ||

`philosophie` · taille M · non contre-vérifié · #222, #401, #404, #212

- **Où** : chapter-03/index.adoc:413-466, 468-509, 1184-1236, 1924-1933 ; examples/promise/then-catch.js
- **Constat** : let, try, throw, finally et import n'apparaissent ni dans le texte ni dans les 109 exemples. JSON.parse « lance une erreur en cas de problème », sans dire comment l'attraper. then-catch.js utilise un ternaire jamais présenté, et function et => coexistent sans explication. Un lecteur ne peut donc pas lire un script ordinaire, ni du code généré.
- **Action** : Ajouter let à côté de const (« const par défaut, let quand la valeur change »), une section courte try/catch/throw avec JSON.parse, et un encadré function et =>. Ajouter le ternaire et || aux instructions. Financer cette place par CH03-33 et par les exemples Object.assign, charAt et Date retirés.
- **Preuve** (lu dans le dépôt) : grep -w dans index.adoc et examples/ : let 0, var 0, try 0, throw 0, finally 0, Set 0, Map 0, import 0 (témoin : const est bien trouvé).

### CH03-35 · Du catalogue de syntaxe à la lecture critique : prédire, exécuter, comparer

`philosophie` · taille L · non contre-vérifié · #279

- **Où** : chapter-03/index.adoc (2455 lignes, 109 exemples), en particulier 13-44 et 2442-2455
- **Constat** : Le chapitre montre un code puis en donne la sortie. Quand une IA écrit la syntaxe, ce qui reste à apprendre est de prévoir ce que fait un code et de repérer ce qui cloche. Le format « code + &lt;n> Affiche… » est presque déjà un exercice. Les erreurs relevées ici (split(3), trois await à la suite, sort() sur des nombres) feraient d'excellents cas.
- **Action** : Fermer chaque section « Jongler avec… » par un « Qu'affiche ce code ? » dont la réponse est repliée ou placée plus loin. Ajouter un tableau « Vous croiserez encore » : var, .then en chaîne, hasOwnProperty, moment, JSON.parse(JSON.stringify()), require, avec l'équivalent actuel. Réécrire l'introduction et la conclusion autour de cette intention.
- **Preuve** (lu dans le dépôt) : Lecture intégrale. Le journal de rédaction (docs/JOURNAL.md:697, 705) mentionne des ateliers de lecture du chapitre 3 : la pratique existe déjà.

## P3 — confort et maintenance

### CH03-08 · sort() sans fonction de comparaison : le texte dit l'inverse de ce qui se passe

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-03/index.adoc:1470-1480
- **Constat** : « Quand la comparaison est égale à zéro, nulle ou non spécifiée, l'ordre des éléments reste inchangé. » Sans fonction, sort() trie en convertissant tout en texte : le piège classique des nombres n'est pas signalé.
- **À corriger dans ce constat** : « Non spécifiée » est ambigu, et le livre ne signale pas que sort() sans fonction trie comme du texte. C'est une omission à combler, pas une affirmation inverse de la réalité.
- **Action** : Retirer « non spécifiée » et ajouter un exemple [10, 9, 1].sort(). Signaler aussi qu'une fonction qui renvoie un booléen ne trie pas.
- **Preuve** (exécuté) : Node 26 : [10,9,1].sort() donne [1, 10, 9] ; [3,1,2].sort((a,b) => a > b) donne [3, 1, 2].

### CH03-14 · Renvois internes cassés, vers et depuis le chapitre

`régression` · taille XS · contre-vérifié, nuancé · #4, #319

- **Où** : chapter-03/index.adoc:1371 (#spread), 1445 et 1918 (#function), 1461 (#array.reduce), 1925 (#error), 2333 (&lt;&lt;date,Date>.) ; entrants : chapter-04:2444, chapter-07:2642, chapter-08:358 et 1608, chapter-09:928, appendix-a:414
- **Constat** : Cinq liens internes visent des ancres inexistantes, et celui de la l. 2333 s'affiche en clair faute d'un chevron. D'autres chapitres pointent vers #function, #strict et #primitive-class, qui n'existent pas. chapter-08:1608 contient aussi une coquille de chemin (chapter-03.index.adoc). Le mode strict, cité deux fois ailleurs, n'est expliqué nulle part ici.
- **À corriger dans ce constat** : Ajouter à la liste les deux liens sortants cassés (chapter-01#v8 et chapter-04#util.promisify). Seul chapter-08:1608 mène à une page inexistante ; les autres atterrissent en haut de page.
- **Action** : Remplacer #function par #functions et #primitive-class par #class, ajouter [[array.reduce]], pointer #spread vers [[rest-parameters]] ou une nouvelle ancre, et #error vers chapter-04#errors. Créer une note [[strict]] (voir CH03-32).
- **Preuve** (exécuté) : Script de contrôle sur dist/chapter-03/index.html : les ancres spread, function, array.reduce et error sont absentes ; la page affiche « &lt;&lt;date,Date&gt; ». Les identifiants function, strict et primitive-class manquent aussi dans la page en ligne.

### CH03-21 · Grille de tri des nouveautés ES2019-2027 pour ce chapitre

`Node 26` · taille XS · contre-vérifié, nuancé · #388

- **Où** : chapter-03/index.adoc (ensemble) ; issue 388
- **Constat** : Tout ce qui suit fonctionne sans option sous Node 26.15.1, mais peu de choses changent l'apprentissage. À enseigner, car elles remplacent un passage : Temporal, await au niveau du module, ?. et ??, Set et Object.groupBy, toSorted/toReversed/at, Object.hasOwn, champs de classe et #privé, replaceAll/matchAll/groupes nommés. À citer en une phrase : BigInt, 1_000, structuredClone, Promise.allSettled, Error.cause, findLast, with/toSpliced.
- **À corriger dans ce constat** : Garder cette entrée comme cadre de travail de la réécriture, pas comme défaut à corriger.
- **Action** : Suivre cette grille pour borner la mise à jour. Laisser hors du chapitre : iterator helpers, méthodes ensemblistes de Set, Array.fromAsync, Promise.withResolvers et Promise.try, using, RegExp.escape, options d et v, lookbehind, blocs static, Error.isError, getOrInsert. Renvoyer les import attributes JSON au chapitre 4.
- **Preuve** (exécuté) : Script de 60 sondes sous Node 26.15.1 : tout est disponible sauf Math.sumPrecise (absent) et les décorateurs (SyntaxError). finished-proposals.md du TC39 : Temporal et using sont prévus pour ES2027.

### CH03-22 · Le linter du dépôt refuse la syntaxe moderne : préalable à tout nouvel exemple

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : package.json (eslint ^6.8.0, parserOptions.ecmaVersion 2018, max-len 63) ; chapter-03/.eslintrc.yaml
- **Constat** : ESLint 6 configuré en ES2018 échoue sur `??`. Il en ira de même pour ?., les champs #privés et await au niveau du module. Aucun des exemples proposés ci-dessous ne passerait `npm test`.
- **À corriger dans ce constat** : Passer ecmaVersion à 2020 suffit pour `??` et `?.`. La migration d'ESLint n'est nécessaire que pour les champs de classe, #privé et await au niveau du module. C'est un préalable pour l'auteur, pas un défaut du livre.
- **Action** : Migrer ESLint avant de réécrire les exemples (à coordonner avec le bloc outillage). Conserver la limite de 63 colonnes, utile à l'impression.
- **Preuve** (exécuté) : eslint 6.8 sur `null ?? 1` : « Parsing error: Unexpected token ? ». npm view eslint : 10.17.0 (décembre 2026).

### CH03-26 · Introduire ?. et ?? là où le chapitre teste la présence d'une valeur

`Node 26` · taille S · contre-vérifié, nuancé · #331, #388

- **Où** : chapter-03/index.adoc:883-922, 1836-1893 ; examples/boolean/convert.js, object/key.js
- **Constat** : key.js teste une clé avec Boolean(francine.location) : le test échoue si la valeur est false, 0 ou ''. Le texte n'avertit que du cas undefined. C'est l'erreur signalée dans l'issue 331. Les opérateurs || et ! ne sont pas présentés non plus.
- **À corriger dans ce constat** : L'avertissement existe mais ne cite que undefined : y ajouter false, 0 et ''. L'introduction de ?? et ?. est un ajout utile, pas la correction d'une erreur.
- **Action** : Ajouter à key.js un cas `location: false`. Présenter ensuite `??` (défaut si absent) face à `||` (défaut si « faux »), puis `?.` pour lire dans un objet absent, avec le message d'erreur obtenu sans lui.
- **Preuve** (exécuté) : Node 26 : false || 'défaut' donne 'défaut' ; false ?? 'défaut' donne false ; null?.ville donne undefined ; null.ville lève « Cannot read properties of null (reading 'ville') ».

### CH03-27 · Tableaux : préférer toSorted, toReversed et at à sort, reverse et slice(-1)

`Node 26` · taille S · non contre-vérifié · #388

- **Où** : chapter-03/index.adoc:1466-1516, 625-635, 1683-1694 ; examples/array/sort.js, reverse.js, slice-negative.js, string/char-at.js
- **Constat** : sort() et reverse() modifient le tableau d'origine, ce que le texte ne dit clairement que pour reverse(). Les variantes qui renvoient une copie existent désormais, dans le même esprit que map() et filter(), déjà enseignés.
- **Action** : Enseigner toSorted() et toReversed() par défaut, avec une phrase sur sort() et reverse() qui modifient sur place. Ajouter at(-1) pour le dernier élément d'un tableau ou d'une chaîne et retirer charAt().
- **Preuve** (exécuté) : Node 26 : [1,2,3].toSorted((a,b) => b-a) donne [3,2,1] ; [2,1].toReversed() donne [1,2] ; [1,2].at(-1) donne 2.

### CH03-29 · Objets : Object.hasOwn et la syntaxe ... avant hasOwnProperty et Object.assign

`Node 26` · taille S · non contre-vérifié · #388

- **Où** : chapter-03/index.adoc:1758-1790, 1836-1853, 1661-1662, 1747-1748 ; examples/object/has-own-property.js, key-undefined.js, assign.js
- **Constat** : « Le plus simple est d'utiliser la méthode hasOwnProperty() » : le linter du projet signale déjà ces appels, et Object.hasOwn() les remplace. Object.assign() est présenté avant {...a, ...b}, plus courant. Le `...` qui « accumule le reste » est appelé spread alors que c'est l'opérateur rest.
- **Action** : Passer à Object.hasOwn(francine, 'location'). Présenter d'abord {...a, ...b} et réduire Object.assign à une note. Ajouter une phrase : ces copies sont superficielles, structuredClone() copie en profondeur. Distinguer rest et spread.
- **Preuve** (exécuté) : logs/lint-26.log : règle no-prototype-builtins sur has-own-property.js:6-7 et key-undefined.js:10. Node 26 : Object.hasOwn({a:1},'a') vaut true.

### CH03-30 · Classes : champs déclarés, #privé, et renvoi vers React à revoir

`Node 26` · taille S · non contre-vérifié · #402

- **Où** : chapter-03/index.adoc:2091-2273 (dont 2271-2273) ; examples/class/*.js
- **Constat** : methods.js crée la propriété is_published au milieu d'une méthode, faute de champs de classe en 2018. La section se clôt sur « un exemple populaire d'héritage » : les composants React à base de classes, écriture que React ne met plus en avant.
- **Action** : Déclarer les champs en tête de classe (`isPublished = false`) et montrer un champ #ean13 lu par un accesseur. Réduire l'héritage à un exemple court, par exemple `class MonErreur extends Error`, et supprimer le renvoi à React. Y placer l'encadré « pourquoi je ne parle pas de prototype ».
- **Preuve** (exécuté) : Node 26 : une classe avec title = 'Sans titre', #ean13 et static count s'exécute ; b.ean13 vaut undefined et b.isbn « 2212139938 ». Point React : connaissance générale, à confirmer avec le bloc du chapitre 9.

### CH03-31 · Texte et RegExp : accents français, groupes nommés, replaceAll, trimStart

`Node 26` · taille S · non contre-vérifié · #388

- **Où** : chapter-03/index.adoc:593-597, 656-667, 819-822, 858-880 ; examples/string/trim-pad.js:4-5, regexp/limits.js, regexp/replace.js
- **Constat** : Le texte dit que \w ignore les accents mais ne donne pas de solution, gênant pour un livre français : /[a-z]+/i coupe « Évreux ». trimLeft et trimRight sont des alias historiques. « Il n'y a pas de limite » (l. 595) masque que '😊'.length vaut 2.
- **Action** : Ajouter \p{L} avec l'option u, réécrire l'exemple code postal et ville avec des groupes nommés (?&lt;ville>…), ajouter replaceAll(). Remplacer trimLeft et trimRight par trimStart et trimEnd. Ajouter une phrase sur la longueur des émojis.
- **Preuve** (exécuté) : Node 26 : 'Évreux été'.match(/\w+/g) donne ['vreux','t'] ; avec /\p{L}+/gu, ['Évreux','été'] ; les groupes nommés donnent {cp:'75015', ville:'Paris'} ; '😊'.length vaut 2.

### CH03-32 · Passer le chapitre en modules ECMAScript, ce qui règle aussi le mode strict

`Node 26` · taille S · contre-vérifié, nuancé · #4

- **Où** : chapter-03/index.adoc:95-104, 178, 1199 ; examples/intro/node.js ; 14 exemples avec 'use strict' masqué par lines=3..-1 ; chapter-03/package.json
- **Constat** : La spécificité de Node est illustrée par require(), et import n'apparaît nulle part dans le chapitre. 14 exemples contiennent un 'use strict' que le livre cache au lecteur. En module, le mode strict est automatique.
- **À corriger dans ce constat** : 14 fichiers contiennent 'use strict' : 9 le masquent, 4 le montrent sans l'expliquer. Le passage en modules est une modernisation souhaitable, et seul intro/node.js est à réécrire.
- **Action** : Ajouter "type": "module" au package.json. Réécrire intro/node.js avec `import { readdir } from 'node:fs/promises'` et await. Retirer les 'use strict' et les lines=3..-1. Créer une courte note [[strict]] que visent déjà le chapitre 7 et l'annexe A.
- **Preuve** (exécuté) : Les 109 exemples relancés avec type: module sous Node 26 : seul intro/node.js casse (« require is not defined in ES module scope »). Les 7 autres échecs sont ceux déjà voulus par le livre.

### CH03-15 · Balisage AsciiDoc visible à l'écran

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-03/index.adoc:1105, 1324, 1600, 1601, 1603
- **Constat** : Deux `indexterm[...]` sans deux-points s'affichent comme du texte. Trois légendes ont des accents graves dépareillés et affichent « l'élément ``0` du tableau ».
- **Action** : Écrire `indexterm:[...]` aux l. 1105 et 1324, et fermer les doubles accents graves aux l. 1600, 1601 et 1603.
- **Preuve** (exécuté) : Relevé dans dist/chapter-03/index.html : « indexterm[nombre, conversion] », « indexterm[tableau, Array.from()] », « ``0` du tableau. », « ``1` du tableau. », « ``3` du tableau. ».

### CH03-16 · Coquilles et légendes décalées

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-03/index.adoc:40, 42, 157, 450, 1107, 1364, 1415, 1521, 1604, 1951, 2034, 2387, 2404
- **Constat** : « méthodes de manipulations qu'elles nous offrent » (40), « organiser nos données » pour « nos données » (42 : « organiser nos »), ECMASCript (157), « ne peut être ni redéclaré ni être réaffecté » (450), « qui précédent » (1107), « deux passés en paramètres » (1364), « entre accolade » (1415), tableay (1521), « la la clé » (1951), formattage (2034), « la class Promise » (2387), « de une seconde » (2404). L. 1604, la légende &lt;5> parle de "un" alors que le code teste "deux".
- **Action** : Corriger en une passe. Aucune PR de coquilles ouverte (423, 463, 464, 465, 520) ne touche ce chapitre.
- **Preuve** (lu dans le dépôt) : Lecture intégrale. Fichiers modifiés par les PR relevés avec git diff sur refs/pull/N/head : chapitres 2, 4, 5 et 7 seulement.

### CH03-17 · Encadré Histoire et panorama des langages : erreurs et exemples périmés

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-03/index.adoc:32, 130-133, 136-139
- **Constat** : « Créé en 6 jours » : les sources concordent sur 10 jours, en mai 1995. Esprima est cité parmi les machines virtuelles alors que c'est un analyseur syntaxique. ActionScript et VBScript, donnés comme langages « côté client », appartiennent au passé.
- **À corriger dans ce constat** : Écrire « prototype créé en 10 jours ». Retirer Esprima de la liste des moteurs et mettre Flash et VBScript au passé. Ce sont des détails d'encadré historique, sans effet sur l'apprentissage.
- **Action** : Corriger en « 10 jours ». Remplacer Rhino, Konq, BESEN et Esprima par des moteurs actuels (V8, SpiderMonkey, JavaScriptCore, QuickJS). Mettre Flash et VBScript au passé ou les retirer.
- **Preuve** (source web) : IEEE Computer « JavaScript: Designing a Language in 10 Days », Speaking JavaScript (O'Reilly, ch. 4), The New Stack.

### CH03-19 · Références à Twitter dans les exemples d'objets

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-03/index.adoc:582, 1725-1726, 1756 ; examples/object/{base,destructuring,destructuring-rest,dynamic,has-own-property,key,key-in,key-undefined}.js
- **Constat** : La clé twitter et '@FrancineDu26' servent de donnée d'exemple dans 8 fichiers, et la l. 582 cite « des tweets ». La marque a changé de nom.
- **Action** : Remplacer par une clé neutre et durable (email, site) dans les exemples et les légendes. Garder Francine.
- **Preuve** (lu dans le dépôt) : grep -i twitter sur index.adoc et examples/ : 1 ligne de texte et 8 fichiers ; grep tweet : l. 582.

### CH03-20 · Métadonnées du chapitre restées à Node 10

`maintenance` · taille XS · non contre-vérifié · #269

- **Où** : chapter-03/index.adoc:4-5 ; chapter-03/package.json (engines, main, scripts.test) ; tests/examples-config.js:58, 69, 73, 77
- **Constat** : engines vaut ^10.0.0, ce qui déclenche EBADENGINE à l'installation. main pointe vers examples/index.js, qui n'existe pas. Quatre entrées de la configuration de tests visent des exemples supprimés (class-constructor.js, function.js, object-getters.js, object-getters-shorthand.js).
- **Action** : Passer engines à >=26, nodeCurrentVersion à v26 et npmCurrentVersion à v11. Retirer main et les quatre entrées orphelines. Ajouter "type": "module" si CH03-32 est retenu.
- **Preuve** (exécuté) : logs/ci-chapter-03-26.log : « npm warn EBADENGINE required: { node: '^10.0.0' } ». Contrôle d'existence des fichiers cités dans tests/examples-config.js.

### CH03-36 · Rendre les sorties annoncées vérifiables par les tests et lisibles par les agents IA

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-03/index.adoc (légendes « &lt;n> Affiche … ») ; tests/examples-config.js:81-86 ; tests/examples.js
- **Constat** : Le résultat attendu ne vit que dans la prose, sous le code. Sur 109 exemples, seuls date/base.js et number/parse-int.js ont leur sortie standard testée ; les autres ne sont contrôlés que sur le code de sortie et l'absence d'erreur. C'est ainsi que les écarts CH03-05, 12 et 13 sont passés inaperçus. Un agent qui extrait le code perd aussi le lien avec les légendes.
- **Action** : Stocker la sortie attendue à côté de chaque exemple (fichier .out ou commentaire // →), l'inclure dans le texte et la comparer en test. Une seule source sert alors au livre, aux tests et à la version texte destinée aux agents.
- **Preuve** (lu dans le dépôt) : tests/examples-config.js : 2 entrées stdout pour le chapitre 3. Comparaison des sorties ex26.json avec toutes les légendes faite à la main pour cet inventaire.

### CH03-37 · Dire un mot de TypeScript, que Node exécute désormais directement

`philosophie` · taille XS · non contre-vérifié

- **Où** : chapter-03/index.adoc:270-411 (types de données) ; appendix-a/index.adoc:718 (seule mention du livre)
- **Constat** : Node 26 exécute un fichier .ts sans outil. Le lecteur en croisera dans la documentation, les modules npm et les réponses des IA. Le chapitre sur le langage n'en dit rien.
- **Action** : Ajouter un encadré après « Les types de données » : ce que les annotations apportent, un exemple de 3 lignes lancé avec node fichier.ts, et la limite essentielle : Node efface les types sans les vérifier. Garder tous les exemples en JavaScript.
- **Preuve** (exécuté) : Node 26.15.1 : node w.ts (interface + annotation) s'exécute sans avertissement ; process.features.typescript vaut 'strip'. Documentation Node : fonction stable depuis v25.2.0 et v24.12.0, sans vérification de types.

## Ce qui n'a pas pu être vérifié

Sites non joignables depuis ce bac à sable, ni par le shell ni par WebFetch : developer.mozilla.org, runkit.com, kangax.github.io, compat-table.github.io, node.green, ecma-international.org, w3.org, coffeescript.org, json.org, babeljs.io, fr.wikipedia.org. Pour MDN, la conclusion vient du code de son serveur et de son fichier de redirections ; pour RunKit, de témoignages publics. Les deux sont à confirmer d'un clic. Je n'ai pas vérifié si kangax.github.io redirige encore. Les exemples n'ont pas été testés dans un navigateur. Les versions DocBook et ODT du chapitre n'ont pas été relues. Le contenu React du chapitre 9 et la partie modules du chapitre 4 n'ont été consultés que pour leurs renvois vers le chapitre 3.
