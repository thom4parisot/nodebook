# Outillage et chaîne de publication

[← Synthèse](README.md) · 33 constats : 1 P1, 10 P2, 22 P3

> L'architecture tient : AsciiDoc, exemples inclus et testés, trois sorties qui se construisent encore sous Node 26. En revanche, presque tout ce qui relie le livre à son lecteur est cassé sans que rien ne le signale. L'installation du module donne une version vide de 2014, « nodebook read » répond 404, la feuille de style et le lien de retour du site sont en 404, et les exemples interactifs sont muets. La cause est commune : l'outillage avale ses erreurs (avertissements masqués, codes de sortie ignorés, tests partiels, DocBook invalide). Je conseille de réparer d'abord ces points, dont beaucoup prennent moins de 30 minutes, puis de rendre l'outillage bavard avant de toucher au contenu. Ensuite, la v2 peut s'appuyer sur Node seul (node:test, parseArgs, globSync) et faire venir les résultats affichés de l'exécution réelle, ce qui sert à la fois la mise à niveau, les agents IA et le lecteur.

## Ce qui tient, à ne pas toucher

- Le single source publishing AsciiDoc : un dossier par chapitre avec index.adoc, examples/, images/ et package.json, et book.adoc qui assemble le tout. Les trois sorties se construisent encore sous Node 26, sans toucher au code.
- L'inclusion des exemples depuis de vrais fichiers exécutables (392 include::{sourceDir}) et le principe de tous les tester : c'est la base de toute la mise à niveau.
- Le module nodebook lui-même (chapters, dir, install, read) : apprendre Node avec Node. L'idée tient ; seuls la publication, le chemin de read et le code de sortie sont à réparer.
- Les extensions Asciidoctor locales : petites, lisibles, dans le dépôt. Quatre sur cinq fonctionnent telles quelles avec Asciidoctor.js 4.
- La microtypographie française (src/asciidoctor-microtypography-french.js) : vérifiée, aucun défaut trouvé.
- La règle des 63 colonnes pour le code, à garder lors du passage à ESLint 10.
- Les fichiers inclus docs/tip-examples.adoc, tip-versions.adoc et web-header.adoc : une correction y vaut pour tous les chapitres.
- Les journaux d'écriture 2017 et 2018 et docs/interviews.md : une archive de la fabrication du livre, à ne pas réécrire.
- La double licence CC-BY-NC-SA pour le texte et MIT pour le code.

## P1 — le lecteur est bloqué ou exposé

### OUTIL-01 · « npm install --global nodebook » installe la version 0.1.0 de 2014, sans commande nodebook

`régression` · taille S · contre-vérifié, confirmé

- **Où** : docs/tip-examples.adoc:11 (incluse par chapter-04:77, 05:84, 06:53, 07:153, 08:101, 09:90, appendix-a:26) ; README.md:69 ; bin/cli.js:13 ; chapter-08/index.adoc:1134 ; package.json:27-30
- **Constat** : Toutes les versions publiées depuis 0.9.1 déclarent "engines": {"node": "10"}. Sans version demandée, npm écarte `latest` si elle est incompatible et prend la plus récente version compatible : ici 0.1.0 (août 2014), un paquet vide sans exécutable. Le lecteur sous Node 26 obtient « added 1 package » puis « nodebook: command not found » : la première manipulation de 7 chapitres est morte.
- **Action** : Publier une 1.0.16 avec "engines": {"node": ">=10"} (ou la v2 avec ">=26"), et déprécier les versions 0.1.0 à 0.9.0 avec `npm deprecate`. En attendant, remplacer dans la doc par `npm install --global nodebook@latest`, qui fonctionne.
- **Preuve** (exécuté) : npm install --global --prefix ... nodebook sous Node 26.15.1 / npm 11.21.3 -> version 0.1.0, aucun dossier bin ; nodebook@latest et nodebook@1 -> 1.0.14 avec le binaire. Règle lue dans npm-pick-manifest/lib/index.js (engineOk avant semver).

## P2 — le lecteur est trompé ou lit du périmé

### OUTIL-02 · « nodebook read » répond 404 partout et sert le dossier courant du lecteur

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : server.js:19-20 (utilisé par bin/commands/read.js:14)
- **Constat** : `serveStatic('./dist')` et `serveStatic('./')` sont relatifs au dossier courant, pas au paquet. Lancée depuis n'importe où ailleurs que la racine du paquet, la commande affiche « consultable sur http://127.0.0.1:3000 » mais toutes les pages sont en 404. Elle expose à la place les fichiers du dossier courant (en local). La « lecture hors-ligne » promise par README.md:66 ne marche donc pas.
- **À corriger dans ce constat** : `nodebook read` (README et --help) ne sert jamais le livre hors de la racine du paquet, quelle que soit la version de Node. Il sert à la place le dossier courant, mais uniquement sur 127.0.0.1 : c'est une promesse de lecture hors ligne non tenue, pas un danger. Le site reste lisible en ligne, donc P2. Correctif inchangé : join(__dirname, 'dist') et suppression de staticRoot.
- **Action** : Utiliser `join(__dirname, 'dist')` et supprimer `staticRoot`, ou le limiter aux dossiers `chapter-*`. Ajouter un test qui lance `nodebook read` depuis un dossier vide.
- **Preuve** (exécuté) : nodebook@1.0.14 installé, lancé depuis un dossier vide : /, /chapter-04/, /package.json -> 404 ; depuis la racine du paquet : 200. Le server.js du dépôt est identique à celui du paquet publié (diff vide).

### OUTIL-05 · « Retour au sommaire général du livre » mène à une 404 sur toutes les pages

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : src/docinfo-footer.html:10 ; src/docinfo-footer.html:5, 11, 17
- **Constat** : Le lien vise /node.js/#chapitres, l'ancienne adresse sur oncletom.io. Sur apprendre-nodejs.fr cette page n'existe pas. C'est le seul lien de navigation en pied de page, et il n'y a pas de lien vers le chapitre précédent ou suivant.
- **À corriger dans ce constat** : Remplacer /node.js/#chapitres par l'index du livre avec l'ancre #sommaire : elle existe déjà, rien à ajouter dans index.adoc. Attention, docinfo-footer.html sert aussi à la page d'accueil, où `../index.html` sortirait de /v1/ : prévoir un chemin selon la page. L'encadré en tête de chapitre offre déjà un lien valide vers /v1/.
- **Action** : Pointer vers l'index du livre en relatif (`../index.html#sommaire`, avec une ancre à ajouter dans index.adoc:16) et ajouter précédent/suivant. Intégrer les icônes dans la page plutôt que de les charger depuis thom4.net.
- **Preuve** (exécuté) : curl https://apprendre-nodejs.fr/node.js/ -> 404 ; lien présent dans les 12 pages de dist et dans la page en ligne du chapitre 3.

### OUTIL-06 · RunKit a disparu : les 175 exemples « interactifs » ne le sont plus

`régression` · taille M · contre-vérifié, nuancé · #466, #185

- **Où** : bin/build.js:7,61 ; 175 blocs %interactive (chapter-03 : 107, chapter-04 : 54, appendix-a : 6, chapter-07 : 4, chapter-05/06/08/09 : 1 chacun) ; README.md:39-41 ; docs/description.adoc:28-29 ; chapter-02/index.adoc:101-110 ; chapter-06/index.adoc:96-119
- **Constat** : L'extension charge https://embed.runkit.com/ et n'affiche « voir le résultat » que si ce script répond. Le service est signalé mort depuis début 2025. Les pages perdent donc leur bouton sans message, alors que le README et la description promettent toujours l'interactivité, et que les chapitres 2 et 6 envoient le lecteur sur runkit.com/new.
- **À corriger dans ce constat** : Retirer de la preuve la réserve sur le commentaire de mars 2026 « It's been fixed now » : il parle de l'affichage des README sur npmjs.dev, un autre service, pas de RunKit. La panne est donc mieux établie que ne le dit le constat ; il ne manque qu'une annonce officielle. Recoupe CH03-01, CH04-07 et CH06-05.
- **Action** : Retirer l'extension. Pour les 107 blocs du chapitre 3 (du JavaScript pur), écrire une petite extension locale qui exécute le code dans le navigateur (Worker ou iframe isolée, capture de console) sans service tiers. Pour les blocs qui dépendent de Node, afficher la sortie réelle calculée à la construction (OUTIL-31) et un bouton « copier » (#185). Réécrire les passages des chapitres 2 et 6.
- **Preuve** (source web) : https://github.com/orgs/community/discussions/141424 (« Runkit is dead », mars-avril 2025) ; AlternativeTo : « Discontinued, website not reachable » ; une PR du projet pluscodes de décembre 2026 retire son lien pour la même raison. Pas d'annonce officielle trouvée ; un commentaire de mars 2026 dit « It's been fixed now » sans préciser quoi. runkit.com est bloqué par le proxy ici : à confirmer d'un clic. Comptage des blocs par grep.

### OUTIL-10 · 58 liens internes du site mènent nulle part

`régression` · taille S · contre-vérifié, nuancé

- **Où** : Entre chapitres : chapter-01:69, 556, 557 ; 02:857 ; 03:159, 2368 ; 04:2062, 2179, 3025, 3798, 3845 ; 05:818 ; 07:2642 ; 08:358, 830, 1608 (« chapter-03.index.adoc ») ; 09:1713, 2146 ; appendix-a:414. Dans la page : 02:77 ; 03:1371, 1445, 1461, 1918, 1925 ; 04:755, 890, 1146, 1161, 1191, 1233, 1677, 2289, 2680, 3728 ; 06:107, 234, 257, 314, 325, 366, 433 ; 07:369, 784, 1031, 1367, 1386, 1399, 1405, 2598 ; 08:784, 953, 1077 ; 09:82, 1282 ; appendix-a:556
- **Constat** : 44 renvois distincts visent une ancre qui n'existe pas : #paas, #callbacks, #paths, #v8 au chapitre 1, #util.promisify, etc. Asciidoctor ne le signale pas, puisque chaque chapitre est converti isolément.
- **À corriger dans ce constat** : Remplacer chapter-04:2412 par chapter-04:2444 (renvoi vers chapter-03#function). Compléter le chapitre 9 : 82, 928, 1281, 1282, 1713, 2146. Plusieurs cibles existent sous un autre nom : hosting.paas, hosting.lambda, io-websocket, security.node et security.npm. La correction est donc surtout mécanique.
- **Action** : Corriger les renvois. Ajouter à la CI une vérification des liens internes de dist/ (une trentaine de lignes : collecter les `id`, comparer aux `href`).
- **Preuve** (exécuté) : Analyse des 12 pages de repo26/dist : 58 liens internes cassés, 44 distincts, hors #top et hors lien du pied de page. Lignes sources retrouvées par grep ; quelques occurrences (chapter-04:2412, chapter-09:928…) restent à localiser finement.

### OUTIL-13 · Le DocBook produit n'est pas du XML valide, et la CI ne le vérifie pas

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-05/index.adoc:1116, 1134 ; chapter-08/index.adoc:212, 217 ; .github/workflows/deploy.yml:48-56
- **Constat** : `subs="+quotes"` retire l'échappement des `&&` au chapitre 5, et ``+#+`` au chapitre 8 est lu comme un début de surlignage, ce qui imbrique mal les balises. `xmllint` n'est lancé que sur le .fodt, qui lui est bien formé. Le même défaut se voit sur le web : le chapitre 8 affiche « + + » au lieu de « # », et chapter-04:3218 affiche « +^+ » au lieu de « ^ ».
- **À corriger dans ce constat** : Mettre en avant l'effet visible, seul motif du P2 : le chapitre 8 (212, 214, 215) affiche « + + » et « +//+ » au lieu de « # » et « // », et chapter-04:3218 affiche « +^+ » au lieu de « ^ ». Utiliser pass:[#], pass:[//] et {caret} ; ne pas utiliser {hash}. Au chapitre 5, la cause est subs="-specialchars,+quotes" (l. 1108) et subs="-specialchars" (l. 1127), pas "+quotes". Le DocBook mal formé, non publié, relève du P3.
- **Action** : Écrire `subs="specialchars,quotes"` au chapitre 5 et `pass:[#]` (ou `{hash}`) aux chapitres 4 et 8. Ajouter `xmllint --noout dist/book.xml` à la CI. L'enjeu dépasse le DocBook : une fois ces lignes corrigées, pandoc convertit tout le livre en Markdown (OUTIL-32).
- **Preuve** (exécuté) : xmllint --noout repo26/dist/book.xml : 6 erreurs d'analyse aux lignes 13509, 13530, 22196, 22199. book.fodt : aucune erreur. Même résultat avec la construction sous Node 10.

### OUTIL-15 · Sept listes et deux renvois ne sont pas rendus

`régression` · taille XS · contre-vérifié, nuancé · #416, #423

- **Où** : Listes : chapter-02/index.adoc:934 ; chapter-09/index.adoc:81, 114, 519, 608, 672, 1831. Balisage visible : chapter-03/index.adoc:2333 (`<<date,Date>`), chapter-07/index.adoc:1482 (`{serveUrl}`)
- **Constat** : Une liste collée à une ligne `indexterm:[…]` est lue comme la suite du paragraphe : ses tirets s'affichent à la file. C'est l'issue #416, qui ne citait qu'un cas au chapitre 9. Le chapitre 2 est le plus gênant, car il s'agit du récapitulatif du cycle des versions paires et impaires.
- **À corriger dans ce constat** : Cinq listes ne sont pas rendues : chapter-02:934 et chapter-09:519, 608, 672, 1831. Retirer chapter-09:81 et 114. Le titre devient « Cinq listes et deux renvois ne sont pas rendus ».
- **Action** : Ajouter une ligne vide après `indexterm:` et corriger les deux renvois. Prendre la PR #423 pour le chapitre 2, qui traite aussi l'imbrication. Ajouter à la CI une recherche de « &lt;p>…\n- » et de `{attribut}` résiduels dans dist/.
- **Preuve** (exécuté) : Recherche dans repo26/dist : paragraphes commençant par « - » ou « * » aux chapitres 2 et 9 ; lignes sources retrouvées par script (liste précédée d'indexterm).

### OUTIL-16 · Le déploiement ne se déclenche pas quand il faut et vise un serveur qui ne semble plus héberger le site

`régression` · taille S · contre-vérifié, confirmé

- **Où** : .github/workflows/deploy.yml:10-17, 28-29, 60-67
- **Constat** : Le motif `'**/*/package{-lock}.json'` ne correspond à rien : les filtres GitHub n'ont pas d'accolades. Les fichiers docs/tip-*.adoc, docs/web-header.adoc et docs/description.adoc, inclus dans presque toutes les pages, n'y figurent pas, ni bin/ ni le package.json racine. L'étape rsync vise ssh-oncletom.alwaysdata.net, alors que le site répond comme un stockage objet, daté du 27 septembre 2024, sans les book.xml et book.fodt que rsync y copierait.
- **Action** : Confirmer avec l'auteur l'hébergement actuel et refaire l'étape de déploiement en conséquence. Remplacer les `paths` par `docs/**`, `src/**`, `bin/**`, `**/package.json` et `**/package-lock.json`, ou supprimer le filtre : la construction prend quelques secondes.
- **Preuve** (exécuté) : curl -I https://apprendre-nodejs.fr/v1/ : etag de type objet, last-modified 27/09/2024 ; /v1/book.xml et /v1/book.fodt -> 404. Aucune exécution visible par gh api …/actions/runs. Absence d'accolades dans les filtres : source tierce (oneuptime.com, déc. 2025), doc officielle inaccessible ici.

### OUTIL-23 · La version de Node est écrite à la main dans une trentaine d'endroits, et l'année affichée est fausse

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : docs/tip-versions.adoc:4-6 ; chapter-*/index.adoc:4-8 et appendix-a:4-5 (nodeCurrentVersion, npmCurrentVersion) ; chapter-04:5,7 (nodeV, npmV) ; .nvmrc ; package.json:22, 27-30 ; engines des 10 package.json de chapitre ; appveyor.yml:5-6 ; deploy.yml:30 ; README.md:9 ; chapter-03/index.adoc:255, 842, 1997
- **Constat** : `{docyear}` est l'année de construction. La page dit donc « Node v10 et npm v6, versions stables recommandées en 2022 » en ligne, et dirait « en 2026 » à la prochaine construction, alors que Node 10 n'est plus maintenu. Le même attribut fausse chapter-03:255 et 842.
- **À corriger dans ce constat** : {docyear} suit la date de modification du fichier source. En CI, le checkout la remet au jour même, d'où 2026 à la prochaine publication ; en local, le résultat varie d'un poste à l'autre. chapter-03:842 est faux aussi : l'exemple contient « I ♥ RegExp in 2018 » et la légende annonce une autre année. La solution (année en dur) reste bonne.
- **Action** : Déclarer une fois Node, npm et l'année d'édition dans les attributs de bin/build.js (lus depuis package.json) et supprimer les copies des chapitres. Remplacer {docyear} par une année fixe. Passer engines à ">=26", et alors réécrire `test:docker`, qui construit son image avec cette valeur.
- **Preuve** (exécuté) : diff entre la page en ligne et repo26/dist : « recommandées en 2022 » contre « recommandées en 2026 », tout le reste identique ; grep des attributs dans les 10 chapitres.

### OUTIL-25 · La page d'accueil décrit le monde de 2018

`maintenance` · taille S · contre-vérifié, confirmé

- **Où** : docs/description.adoc:5-8, 13-14, 24 ; docs/biography.adoc:10-12 (inclus par index.adoc:14, 32)
- **Constat** : « En 2018, elle fait fonctionner… » ouvre le livre. « Le langage le plus populaire du monde selon GitHub » n'est plus vrai : TypeScript est premier depuis août 2025, Python deuxième, JavaScript troisième. La biographie place l'auteur chez dtc innovation « depuis 2017 », alors que thom4.net le présente comme développeur indépendant (détour.studio).
- **Action** : Réécrire ces 38 lignes : sans année, avec un usage actuel de Node, et la place de TypeScript, que Node 26 exécute directement. L'auteur met à jour sa biographie. Le public visé (lignes 33-38) est à revoir avec le positionnement de la v2.
- **Preuve** (source web) : https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/ ; rapport 2026 repris par TechRepublic (TypeScript, Python, JavaScript) ; page d'accueil de https://thom4.net lue le 23/12/2026.

### OUTIL-26 · Chaque page invite à acheter un livre papier définitivement indisponible

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : docs/web-header.adoc:11-12 (inclus dans les 11 chapitres et l'avant-propos) ; README.md:49-59
- **Constat** : L'encadré en tête de chapitre dit « Achetez-le sur Amazon.fr ou en librairie ». Le site d'Eyrolles indique « Papier : Indisponible définitivement » ; seule la version numérique reste en vente (12,99 €).
- **À corriger dans ce constat** : Garder le constat sur l'encart, qui est faux dans les 11 pages concernées. Supprimer la phrase « la v2 n'a plus à ménager une édition imprimée » : elle est contredite par WEB-3 et dépend de la réponse de l'auteur et d'Eyrolles.
- **Action** : Recentrer l'encadré sur la version numérique et le don Open Collective, retirer « Se faire livrer » du README. Conséquence utile pour la suite : la v2 n'a plus à ménager une édition imprimée. À vérifier par l'auteur auprès d'Eyrolles, y compris pour les droits.
- **Preuve** (source web) : https://www.eyrolles.com/Accueil/Auteur/thomas-parisot-95978/ : « Papier : Indisponible définitivement », « Numérique (ePub + PDF + Mobi/Kindle) 12,99 € » (lu via le moteur de recherche, site non joignable directement ici).

## P3 — confort et maintenance

### OUTIL-03 · « nodebook install » annonce un succès quand npm échoue

`régression` · taille XS · contre-vérifié, nuancé · #425

- **Où** : bin/commands/install.js:16-18 (et :3, `promisify` inutilisé)
- **Constat** : `.on('close', () => resolve())` ne lit pas le code de sortie. L'installation du chapitre 7 échoue (sqlite3 ne compile pas) et la commande rend 0. La CI passe par `npm run install:all`, donc elle ne voit rien non plus. En plus, `Promise.all` lance dix `npm` en parallèle, ce qui mélange leurs sorties.
- **À corriger dans ce constat** : « nodebook install » rend le code 0 même quand npm échoue. L'erreur npm s'affiche bien (stdio hérité), mais la CI et tout script croient au succès ; avec `install all`, dix npm lancés en parallèle noient l'erreur. Cause constatée au chapitre 7 : node-sass 4.12 (sqlite3 peut échouer aussi).
- **Action** : Rejeter si `code !== 0`, en nommant le chapitre fautif. Enchaîner les chapitres un par un, puis fixer `process.exitCode`.
- **Preuve** (exécuté) : nodebook install chapter-07 sous Node 26 : « npm error gyp ERR! not ok … Build failed with error code: 1 », puis rc=0.

### OUTIL-04 · La feuille de style du site en ligne est en 404 : le livre s'affiche sans mise en forme

`régression` · taille S · contre-vérifié, nuancé

- **Où** : src/docinfo.html:1 ; src/book.css:14, 137, 215, 294
- **Constat** : docinfo.html charge https://thom4.net/styles/blog.css?v=v3.3.2, qui répond 404 depuis la refonte de thom4.net. Les 12 pages s'affichent en police par défaut du navigateur, et les variables --dark-accent, --dark-shade et --brand-color utilisées par book.css sont indéfinies.
- **À corriger dans ce constat** : Constat exact, mais c'est un défaut d'apparence (P3 au sens strict), à traiter tôt car il se voit sur toutes les pages. Ne pas pointer vers main.css, même provisoirement : cela applique le thème du nouveau blog et recrée la dépendance qui vient de casser. Définir les variables et la typographie dans src/book.css.
- **Action** : Rendre le livre autonome : définir les variables et la typographie dans src/book.css (déjà intégré aux pages) et supprimer la dépendance au blog. À défaut, pointer vers https://thom4.net/assets/css/main.css, qui définit encore ces variables. Cela règle aussi l'affichage hors ligne.
- **Preuve** (exécuté) : curl https://thom4.net/styles/blog.css?v=v3.3.2 -> 404 ; capture Chrome de https://apprendre-nodejs.fr/v1/chapter-04/index.html : texte en Times, liens bleus par défaut. /assets/css/main.css contient --brand-color, --dark-accent, --dark-shade.

### OUTIL-07 · « npm test » se fige sous Node 26 : une configuration partielle fait perdre le délai maximal

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : tests/examples.js:27, 45-50 ; tests/examples-config.js (75 entrées actives sur 76 sans `timeout`)
- **Constat** : `{[FILE]:config=DEFAULT_CONFIG}` n'applique les valeurs par défaut que si le fichier n'a aucune entrée. Dès qu'une entrée existe, `timeout` et `exitCode` valent undefined. L'exemple chapter-04/examples/http/request.js ne se termine plus sous Node 26 : sans délai, toute la suite reste bloquée dessus et rien n'est testé au-delà.
- **À corriger dans ce constat** : La fusion {...DEFAULT_CONFIG, ...EXTRAS[FILE]} est nécessaire mais ne suffit pas : proc.kill() ne tue que le shell. Il faut aussi tuer le groupe de processus, ou passer à node:test (OUTIL-18). Le délai par défaut masque par ailleurs l'échec : un exemple tué affiche « exit code = 0 ». Aucun effet sur un lecteur (P3), mais c'est un préalable à la mise à jour des exemples.
- **Action** : Fusionner : `const config = {...DEFAULT_CONFIG, ...EXTRAS[FILE]}`, puis corriger les attentes que cela révèle. Supprimer aussi `{timeout: 1000}` (ligne 26), sans effet visible.
- **Preuve** (exécuté) : logs/tape-26.log s'arrête à http/request.js. Le même exemple : terminé en 0 s sous Node 10, toujours actif après 45 s sous Node 26 (timeout rc=124). Comptage des entrées par script.

### OUTIL-08 · La suite de tests vérifie beaucoup moins que ce que le README affirme

`régression` · taille M · contre-vérifié, nuancé

- **Où** : tests/examples-config.js:28, 279, 368 (errorCode) ; :12, 18, 58, 69, 73, 77, 135, 138, 142, 146, 413 (fichiers absents) ; tests/examples.js:14
- **Constat** : Sur 384 exemples : 38 exclus d'office (chapitre 9), 58 marqués `skip` (dont 39 au chapitre 7), 212 où l'on vérifie seulement « code 0 et stderr vide ». Trois entrées utilisent `errorCode`, une clé jamais lue. 62 entrées actives n'ont pas d'exitCode, donc leur code de sortie n'est pas contrôlé. 11 entrées visent des fichiers qui n'existent plus. 173 exemples produisent une sortie que rien ne compare au livre.
- **À corriger dans ce constat** : Garder le constat avec 383 exemples et 211 tests « code 0 et stderr vide ». Ajouter qu'un exemple tué par le délai est compté « exit code = 0 ». C'est de la dette de test, sans effet direct sur le lecteur : P3.
- **Action** : Renommer errorCode en exitCode, supprimer les 11 entrées mortes et faire échouer la suite si une entrée vise un fichier absent. Tester les serveurs du chapitre 7 en les démarrant, en envoyant une requête puis en les arrêtant. Réintégrer le chapitre 9 au moins par une vérification de syntaxe.
- **Preuve** (exécuté) : Script de comptage sur examples-config.js et sur le glob des exemples : 145 entrées, 11 absentes, 61 skip dont 58 existants, 62 sans exitCode ; ex26.json : 250 exemples non sautés sans assertion stdout, dont 173 écrivent sur stdout.

### OUTIL-09 · Les avertissements Asciidoctor sont masqués, et corriger la condition seule fait planter la construction

`régression` · taille S · contre-vérifié, confirmé · #319

- **Où** : bin/build.js:86-92
- **Constat** : La condition `if (!memoryLogger.getMessages().length)` est inversée : on n'entre dans la boucle que s'il n'y a rien à afficher. 18 avertissements « id assigned to section already in use » sont tus à chaque construction DocBook et ODT (0 en HTML, où chaque chapitre est converti seul). Retirer le `!` ne suffit pas : `message.getSourceLocation()` lève une TypeError.
- **Action** : Boucler sur les messages avec leur API (`m.getSeverity()`, `m.getText()`, `m.getSourceLocation()`), puis faire échouer la CI au premier avertissement. Préfixer les 18 identifiants en double par chapitre : chapter-05:122, 393, 2143 ; chapter-07:230, 2443 ; chapter-08:71, 83, 245, 1087, 1492 ; chapter-09:439, 2175 ; appendix-a:124, 730, 910, 964, 1048, 1159.
- **Preuve** (exécuté) : Variante sans le `!` : « TypeError: message.getSourceLocation is not a function », rc=1 en docbook5 et en odt. Variante avec la bonne API : 18 WARN en docbook5, les 18 mêmes en odt, 0 en html5.

### OUTIL-11 · La numérotation des sections est décalée : le chapitre 4 commence à la section 5

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-01 à chapter-09/index.adoc:1 (`:chapter-number:`) ; docs/web-header.adoc:5
- **Constat** : `chapter-number` est un compteur réservé d'Asciidoctor. Le fixer à N fait numéroter les sections à partir de N+1 : le chapitre 1 commence à « 2. », le chapitre 4 à « 5. Interagir avec l'interpréteur Node », le chapitre 9 à « 10. ». L'annexe A, qui n'emploie pas ce nom, commence bien à 1.
- **À corriger dans ce constat** : Renommer l'attribut à trois endroits, pas deux : les neuf chapitres, {chapter-number} et la condition ifdef::chapter-number[] de web-header.adoc:5, sinon la mention du chapitre disparaît. Dans book.adoc, l'avant-propos compte comme une section : le chapitre 1 y sera numéroté 2 (3 aujourd'hui), sauf à ne pas numéroter l'avant-propos. Gêne de lecture : P3.
- **Action** : Renommer l'attribut (par exemple `:numeroChapitre:`) dans les 9 chapitres et dans web-header.adoc. Vérifier ensuite que le livre complet (book.adoc) garde sa numérotation.
- **Preuve** (exécuté) : Titres h2 extraits de repo26/dist : ch1 « 2. Node.js… », ch4 « 5. … », ch9 « 10. … » ; même résultat visible dans la capture de la page en ligne du chapitre 4.

### OUTIL-12 · L'extension bash-dollar fait disparaître du texte et déguise des commentaires en commandes root

`régression` · taille S · contre-vérifié, nuancé

- **Où** : src/asciidoctor-extension-bash-dollar.js:3, 15, 22, 39
- **Constat** : Après la première ligne « $ » d'un bloc, les lignes suivantes ne sont plus échappées. `<key> <value>` (chapter-05:1642) et `Object.<anonymous>` (chapter-04:2405, 3214 ; chapter-08:1279) deviennent des balises inconnues, invisibles à l'écran. De plus, toute ligne « # … » passe pour une invite root : les sorties TAP « # tests 2 » (chapter-08:1243-1251, 1349-1359) et de vrais commentaires (chapter-05:1528, 06:1597, 07:1312). Enfin `getAttribute('language', 'bash')` est toujours vrai : l'extension s'applique à tous les langages.
- **À corriger dans ce constat** : Le vrai défaut est la disparition de texte : « npm config set &lt;key> &lt;value> » s'affiche « npm config set », et « Object.&lt;anonymous> » devient « Object. ». Cela touche six lignes de sorties d'erreur. L'effet sur les commentaires est cosmétique : dièse estompé et absent du copier-coller. P3.
- **Action** : Échapper systématiquement les lignes et les commandes, tester `block.getAttribute('language') === 'bash'`, et ne traiter « # » comme invite que si le bloc le demande. Ajouter trois tests unitaires avec node:test.
- **Preuve** (exécuté) : Recherche des balises non HTML dans les blocs &lt;pre> de repo26/dist : 7 occurrences (ch4 : 2, ch5 : 4, ch8 : 1) ; 12 lignes « # » transformées en invite.

### OUTIL-14 · L'export OpenDocument numérote ses figures « 2-undefined »

`régression` · taille S · contre-vérifié, nuancé · #329

- **Où** : node_modules/asciidoctor-converter-opendocument/transforms.js:7-8 (paquet de l'auteur, 1.0.0-alpha.12, 2019) ; src/asciidoctor-opendocument-styles.js
- **Constat** : Le convertisseur compare l'identifiant à `Opal.nil`, alors qu'@asciidoctor/core 2.2 renvoie `undefined`. Résultat : 82 légendes « Figure N-undefined. » et 3 712 signets `ref-undefined` en double. Les images ne sont pas insérées : seul leur chemin est écrit, entre parenthèses.
- **À corriger dans ce constat** : Ne pas supprimer la sortie OpenDocument avant d'avoir demandé à l'auteur si une 2e édition papier est encore prévue (voir WEB-3).
- **Action** : Décider d'abord si cette sortie sert encore : elle était faite pour le modèle Eyrolles, et le papier n'est plus réédité (OUTIL-26). Si non, retirer `build:odt`, le convertisseur et les 1 387 lignes de styles. Si oui, corriger la comparaison et publier une nouvelle version du convertisseur.
- **Preuve** (exécuté) : grep sur repo26/dist/book.fodt : 3712 ref-undefined, 82 « N-undefined. ». LibreOffice 24.2 ouvre le fichier et exporte un PDF de 387 pages.

### OUTIL-17 · Refaire la CI : tests séparés du déploiement, actions à jour, Windows inclus

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : .github/workflows/deploy.yml (entier) ; appveyor.yml ; .nvmrc:1
- **Constat** : Un seul job enchaîne installation, tests, construction et déploiement : un exemple qui dépend d'un site tiers bloque la mise en ligne d'une coquille, et une pull request n'est jamais testée. checkout@v2 et setup-node@v2 visent des moteurs Node retirés des runners (Node 20 l'a été en septembre 2026). `git-lfs pull` arrive après `make build-html` ; les vidéos ne sont bonnes que parce que `build-docbook` les recopie. Les attentes Windows (win32stdout) ne tournent que sur AppVeyor, image Visual Studio 2017.
- **À corriger dans ce constat** : Écrire « aucune pull request n'est testée par GitHub Actions ; AppVeyor a pu le faire, état actuel inconnu ». Remplacer l'idée que checkout@v2 et setup-node@v2 ne marchent plus par « visent un moteur retiré, comportement actuel non testé ». Chantier de maintenance : P3 pour le lecteur.
- **Action** : Deux workflows : `test.yml` (push et pull_request, ubuntu et windows, Node 26 via `node-version-file: .nvmrc`) et `deploy.yml` (sur v1, après succès). checkout@v7 avec `lfs: true`, setup-node@v7, xmllint sur les deux XML. Supprimer appveyor.yml. Remplacer shimataro/ssh-key-action@v2 par quelques lignes de shell si SSH reste utile.
- **Preuve** (source web) : git ls-remote : dernières majeures actions/checkout v7, actions/setup-node v7. https://github.blog/changelog/2026-09-24-node-20-is-no-longer-available-in-github-actions/. Workflow lu en entier.

### OUTIL-18 · Remplacer blue-tape, tape-spawn et tap-spec par node:test

`Node 26` · taille S · non contre-vérifié

- **Où** : tests/examples.js ; package.json:21, 65, 69-70 ; README.md:140
- **Constat** : Le lanceur repose sur trois modules figés (blue-tape et tape-spawn : 2016, tap-spec : 2018), dont tap-spec qui porte des failles sans correctif. Node fournit désormais l'exécution, les délais, le filtrage, les rapporteurs et les instantanés.
- **Action** : Réécrire tests/examples.js avec node:test (une quarantaine de lignes) en gardant examples-config.js. Supprimer `--experimental-modules`, inutile. Tuer le groupe de processus en cas de délai dépassé, pour ne pas laisser d'exemples orphelins.
- **Preuve** (exécuté) : Prototype node:test avec fusion des défauts : les 346 fichiers sont passés, là où tape se fige. 323 ok (dont 58 skip), 23 échecs, dont 12 dus à sqlite3 non compilé dans ce bac à sable. Les autres sont de vrais écarts : intro/web, promise-no-catch, http/request, http/request-advanced, 4 exemples ESM… `npm view` pour les dates ; doc Node 26 : instantanés stables depuis 23.4.

### OUTIL-19 · Le module nodebook peut se passer de ses 6 dépendances d'exécution

`Node 26` · taille M · non contre-vérifié

- **Où** : package.json:50-57, 64, 68 ; bin/cli.js ; bin/commands/chapters.js:3,13 ; server.js:9-10, 18, 46, 57-63 ; bin/build.js:5
- **Constat** : Installer le livre amène environ 70 paquets et des avertissements de dépréciation (glob 7, inflight). Tout a un équivalent dans Node 26 : yargs → `util.parseArgs` (4 commandes), glob → `fs.globSync`, get-port → `listen(0)`, finalhandler et serve-static → `node:http` et `stream.pipeline`, update-check → `fetch` ou rien. Côté développement : ora → `util.styleText`, chokidar → `fs.watch` récursif. C'est cohérent avec le goût de l'auteur pour les petites piles, et avec ce que le chapitre 7 enseigne.
- **Action** : Réécrire le CLI et le serveur sans dépendance. En profiter pour que `npm start` reconstruise tous les chapitres quand docs/tip-*.adoc change : aujourd'hui seul un docs/*.html orphelin est produit. Ne pas simplement monter chokidar : ses versions 4 et suivantes n'acceptent plus les motifs glob de server.js:60.
- **Preuve** (exécuté) : npm install -g nodebook@latest : « added 70 packages ». Essais sous Node 26 : globSync('*/package.json') rend les 10 chapitres, parseArgs lit `dir chapter-04 --root`, serveur statique natif de 5 lignes : 200/200/404 et traversée refusée. Édition de docs/tip-examples.adoc sous `node server.js` : seul docs/tip-examples.html est reconstruit. Retrait des globs dans chokidar 4 : connaissance, non testé.

### OUTIL-20 · Passer d'ESLint 6 à ESLint 10 : toute la configuration change de format

`Node 26` · taille S · non contre-vérifié

- **Où** : package.json:73-117 ; .eslintignore ; 14 fichiers .eslintrc.yaml/.eslintrc (racine de chapitres, src, bin, tests, exemples)
- **Constat** : ESLint 10 ignore .eslintignore et exige un eslint.config.js. Sept des quatorze règles du livre sont dépréciées (callback-return, global-require, handle-callback-err, no-path-concat, no-sync, quotes, max-len). eslint-plugin-react 7.37.5, seul lien avec le chapitre 9, refuse ESLint 10. `ecmaVersion: 2018` interdit `?.`, `??`, l'import dynamique et le `await` de premier niveau, donc toute mise à jour des exemples.
- **Action** : Un seul eslint.config.js avec @eslint/js et globals, `ecmaVersion: 'latest'`, et des blocs par chapitre. Garder la limite de 63 colonnes (lisibilité en page) via @stylistic/eslint-plugin. Abandonner eslint-plugin-react. À faire avant de moderniser les exemples.
- **Preuve** (exécuté) : eslint 10.17.0 installé à part : « .eslintignore file is no longer supported », « couldn't find an eslint.config.* file » ; état des règles lu via builtinRules ; npm refuse eslint-plugin-react (peer ^9.7 au plus). Journal lint-26 : 40 avertissements, 0 erreur aujourd'hui.

### OUTIL-22 · Asciidoctor.js 4 est prêt pour le livre, mais les extensions de l'auteur bloquent

`Node 26` · taille M · non contre-vérifié

- **Où** : bin/build.js:6, 11, 15-18, 58-65 ; src/asciidoctor-extension-bash-dollar.js:31, 39 ; package.json:59-63
- **Constat** : La version 4 est du JavaScript natif : ESM, asynchrone, sans Opal. Elle rend un texte identique pour 9 des 12 pages, corrige le « + + » et le « +^+ » d'OUTIL-13, et signale une erreur que la v2 tait : le tableau de chapter-08:1689 perd des cellules à cause de `<arg1|arg2>` non échappé. Quatre extensions locales sur cinq passent telles quelles ; seule bash-dollar appelle l'API Opal. asciidoctor-prism-extension et le convertisseur OpenDocument, maintenus par l'auteur, exigent la v2.
- **Action** : Rester en 2.2.9 le temps de la remise en état. Ensuite passer bin/build.js en ESM avec `await`, réécrire bash-dollar, publier une prism-extension compatible v4, et retirer @asciidoctor/docbook-converter (DocBook est intégré). Corriger tout de suite chapter-08:1689 : `cmd <arg1\|arg2>`.
- **Preuve** (exécuté) : @asciidoctor/core 4.4.0 (6 déc. 2026) : comparaison du texte rendu sur les 12 pages ; « ERROR: line 1689: dropping cells from incomplete row » ; bash-dollar : « block.$sub_specialchars is not a function » ; npm : ERESOLVE sur peer @asciidoctor/core@^2.0.0.

### OUTIL-29 · La publication npm est manuelle, en retard et pèse 12,7 Mo

`Node 26` · taille S · contre-vérifié, nuancé · #294, #164

- **Où** : package.json:3, 12-25 ; .npmignore ; .github/workflows/deploy.yml:69-70 (« Publish npm package # TODO »)
- **Constat** : npm distribue 1.0.14 (novembre 2019), le dépôt en est à 1.0.15. Le paquet publié renvoie encore à oncletom.io, y compris dans les exemples HTTP du chapitre 4. Rien ne construit dist/ avant `npm publish` : un oubli livrerait un livre sans pages. Les PNG de dist/ font 10,6 Mo sur 22. Le `postinstall` qui affiche l'aide déclenche désormais un avertissement « install scripts not yet covered » de npm 11.
- **À corriger dans ce constat** : Écrire « 10,6 Mo de PNG sur 20 Mo dépliés » et non 22. Les améliorations de publication sont du confort de mainteneur (P3). La seule partie urgente, publier une version aux engines corrigés, est déjà portée par OUTIL-01 : y ajouter prepublishOnly, sinon le paquet partirait sans les pages.
- **Action** : Ajouter `"prepublishOnly": "make build-html"`, remplacer .npmignore par un champ `files`, supprimer `postinstall`, compresser les captures. Publier depuis GitHub Actions avec la publication de confiance (OIDC), les anciens jetons npm étant révoqués depuis décembre 2025. Retirer l'étiquette `next`, qui pointe sur une alpha de 2019.
- **Preuve** (exécuté) : npm view nodebook dist-tags/time ; npm pack --dry-run depuis un clone : 532 fichiers, aucun dist/ ; poids par type mesuré dans l'archive 1.0.14 ; sortie de npm 11.21.3 ; https://github.blog/changelog/2025-12-09-npm-classic-tokens-revoked-session-based-auth-and-cli-token-management-now-available/

### OUTIL-21 · « npm audit fix » suffit à ramener la racine de 27 failles à 10, et à 0 à l'exécution

`maintenance` · taille XS · non contre-vérifié

- **Où** : package-lock.json (lockfileVersion 1) ; package.json:58-71
- **Constat** : La racine compte 27 vulnérabilités (4 critiques, 15 élevées). Les correctifs compatibles avec les plages déclarées en éliminent 17. Les 10 restantes viennent toutes d'eslint 6 et de tap-spec (OUTIL-18 et 20). Le lockfile v1 fait aussi râler npm 11 (« old lockfile ») à chaque installation, à la racine comme dans les 10 chapitres.
- **Action** : Lancer `npm audit fix` à la racine, valider le lockfile v3, et refaire la même chose par chapitre. Monter @asciidoctor/core en 2.2.9 (dernière de la branche 2).
- **Preuve** (exécuté) : npm audit --json avant : total 27 ; après npm audit fix --package-lock-only sur une copie : total 10 (0 critique), npm audit --omit=dev : 0. lockfileVersion 1 constaté dans les 11 fichiers.

### OUTIL-24 · README : badges morts, liens cassés, ancien compte GitHub

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : README.md:1, 9-10, 64, 126, 148-159, 210, 212-213, 217-220, 228-265 ; package.json:33 ; .github/FUNDING.yml:1 ; Makefile:2
- **Constat** : Le tableau « État des dépendances » (20 images) repose sur david-dm.org, arrêté, et sur Snyk avec l'ancien nom oncletom/nodebook. Le badge Travis pointe sur travis-ci.org, fermé en 2021. « licence MIT » renvoie vers LICENSE, qui n'existe pas (LICENSE.MIT). package.json utilise une URL git://. FUNDING.yml cite encore oncletom. `GIT_REPO` du Makefile n'est utilisé nulle part. Le journal s'arrête au 16 septembre 2018.
- **À corriger dans ce constat** : Constat exact, mais ce sont des images cassées et un lien de licence dans le README : rien n'y trompe un lecteur du livre. P3, à régler en une fois avec la nouvelle CI.
- **Action** : Supprimer le tableau et les badges Travis/AppVeyor, et mettre celui de GitHub Actions. Activer Dependabot pour la racine et les 10 chapitres. Corriger LICENSE.MIT, `https://www.npmjs.com/package/nodebook`, `git+https://…` et FUNDING.yml. Ouvrir un journal 2026 ou annoncer que les journaux sont une archive.
- **Preuve** (lu dans le dépôt) : Fichiers lus en entier ; LICENSE absent de git ls-files ; https://github.com/babel/minify/issues/1033 (« David is down indefinitely ») ; https://www.travis-ci.com (« .ORG shutdown », mai 2021).

### OUTIL-27 · Fichiers morts à retirer, dont une clé de déploiement chiffrée

`maintenance` · taille XS · non contre-vérifié

- **Où** : deploykey_ed25519.enc ; appveyor.yml ; src/main.css (2 094 lignes) ; src/asciidoctor-extension-lexical-index.js ; sandbox.md ; .npmignore:14-16
- **Constat** : deploykey_ed25519.enc date de Travis (2019), n'est lue par aucun script et a même été publiée sur npm dans 2.0.0-alpha.2. src/main.css n'est référencé nulle part. L'extension lexical-index n'est pas branchée et viderait la page si elle l'était (`return ''`). sandbox.md est un pense-bête de 2014 (Nodejitsu, StrongLoop, CoffeeScript).
- **Action** : Révoquer la clé publique correspondante côté hébergeur, puis supprimer ces fichiers. Garder l'idée de l'index lexical dans une issue : le texte contient déjà les `indexterm`.
- **Preuve** (exécuté) : grep de main.css, lexical-index et deploykey dans le dépôt : aucune utilisation. Archive nodebook-2.0.0-alpha.2.tgz ouverte : elle contient deploykey_ed25519.enc.

### OUTIL-28 · Les encadrés MDN fabriquent des adresses anciennes

`maintenance` · taille XS · non contre-vérifié

- **Où** : src/asciidoctor-extension-mdn.js:7, 10, 39 ; chapter-03/index.adoc:2088 ; chapter-09/index.adoc:1137, 1218
- **Constat** : La macro écrit `developer.mozilla.org/docs/fr/…`, alors que le reste du livre emploie la forme `/fr/docs/…`. Trois appels visent aussi un chemin incomplet : DateTimeFormat sans `Intl/`, Server-sent_events et WebSockets sans `Web/API/`.
- **Action** : Générer `https://developer.mozilla.org/${lang}/docs${path}/${page}`, corriger les trois appels, puis tester les 13 liens produits.
- **Preuve** (connaissance générale, non vérifiée) : Lecture de la macro et des 13 liens présents dans repo26/dist. MDN est bloqué par le proxy : je n'ai pas pu vérifier si les anciennes formes redirigent encore.

### OUTIL-30 · Trancher le sort de la v2 commencée en 2019 et des annexes B, C et D

`philosophie` · taille M · non contre-vérifié · #395, #397, #473

- **Où** : branches master, node/v14, appendix-c, appendix-d ; PR #395, #397, #473
- **Constat** : La branche master a 34 commits absents de v1 : passage à Node 12, section `fs` retravaillée, autocomplétion du CLI, suppression de mkdirp, annexe « Nouveautés et changements dans Node.js ». Les PR #395 et #397, en conflit, ajoutent un mode d'emploi du module et « Une chaîne de publication basée sur Node.js », ébauchés et fondés sur Travis.
- **Action** : Reprendre à la main ce qui reste juste, puis fermer #473 et archiver master pour repartir de v1. L'annexe « Nouveautés » (v10 à v26) est la meilleure réponse au lecteur de l'édition 2018. L'annexe sur la chaîne de publication mérite d'être achevée : @asciidoctor/core 4 a été porté de Ruby par Claude Code puis relu par un humain. C'est un cas réel, au cœur du livre, pour parler de ce qu'on apprend quand l'IA écrit le code.
- **Preuve** (exécuté) : gh api compare/v1...master : 34 en avance, 26 en retard ; contenu des PR lu via l'API ; README d'@asciidoctor/core 4.4.0 : « generated from the Ruby source using Claude Code … and reviewed by a human ».

### OUTIL-31 · Faire venir les résultats affichés dans le livre de l'exécution réelle des exemples

`philosophie` · taille L · non contre-vérifié

- **Où** : tests/examples.js ; tests/examples-config.js ; bin/commands/ ; 392 `include::{sourceDir}` dans les chapitres
- **Constat** : Le code des exemples a une source unique (392 inclusions), mais pas leurs résultats, recopiés à la main dans le texte. 173 exemples écrivent une sortie que rien ne compare au livre. C'est par là que les écarts entre Node 10 et Node 26 sont entrés sans bruit. Quand une IA écrit le code, savoir vérifier un résultat devient la compétence à enseigner.
- **Action** : Enregistrer la sortie de chaque exemple (instantanés node:test ou fichiers .out) et l'inclure dans le texte : la CI signale alors tout changement de comportement d'une version à l'autre. Ajouter une commande `nodebook test chapter-04`, pour que le lecteur, ou l'agent qu'il pilote, sache si ses modifications respectent le résultat attendu.
- **Preuve** (exécuté) : Comptage sur ex26.json et examples-config.js : 287 exemples testés et non sautés, 250 sans vérification de stdout, dont 173 produisent une sortie. 392 inclusions comptées par script.

### OUTIL-32 · Ajouter une sortie Markdown et des métadonnées pour les agents et les moteurs

`philosophie` · taille S · non contre-vérifié

- **Où** : bin/build.js:20-54 ; package.json:13-15 ; src/docinfo.html ; Makefile:29-36
- **Constat** : Le site n'offre que 11 pages HTML de 53 à 380 Ko, sans balise &lt;main>, sans description, sans URL canonique, sans données structurées. Les titres ne nomment pas le livre (« Jouer avec Node.js »). robots.txt, sitemap.xml et llms.txt sont en 404. La source AsciiDoc est propre et déjà découpée : c'est l'atout du single source publishing, inutilisé ici.
- **Action** : Ajouter une cible `build:md` (un fichier par chapitre), un llms.txt généré depuis le sommaire d'index.adoc et un sitemap. Compléter docinfo.html : description, canonique, JSON-LD Book (ISBN et auteur y sont déjà). Suffixer les titres par le nom du livre. Indiquer dans chaque page la version de Node couverte, pour qu'un agent ne cite pas du Node 10 comme actuel.
- **Preuve** (exécuté) : Analyse des 12 pages de dist ; curl : robots.txt, sitemap.xml, llms.txt -> 404. Essai : book.xml corrigé (OUTIL-13) puis `pandoc -f docbook -t gfm` donne tout le livre en Markdown, 1 Mo, en 1,4 s ; sans la correction, pandoc refuse le fichier.

### OUTIL-33 · Écrire les conventions du dépôt avant d'y faire travailler des agents

`philosophie` · taille XS · non contre-vérifié

- **Où** : README.md:101-175 (seule consigne de contribution) ; package.json:110-115 ; aucun CONTRIBUTING.md, AGENTS.md ni CLAUDE.md
- **Constat** : La mise à niveau vers Node 26 touchera des centaines de fichiers, sans doute avec l'aide d'une IA. Or les règles qui font l'unité du livre ne sont écrites nulle part : 63 colonnes de code, `// <1>` et ses légendes, `{nbsp}`, `[RemarquePreTitre]#…#`, `indexterm` suivi d'une ligne vide, exemples inclus et jamais recopiés, tutoiement, vouvoiement ou « nous ».
- **Action** : Rédiger une page AGENTS.md, servant aussi de CONTRIBUTING.md, avec ces conventions et les commandes de vérification (lint, tests, construction, liens). L'auteur la relit : c'est son style qui y est décrit.
- **Preuve** (lu dans le dépôt) : git ls-files : aucun de ces trois fichiers ; conventions relevées en lisant src/, tests/, docs/ et les chapitres.

## Ce qui n'a pas pu être vérifié

Bloqués par le proxy, donc non vérifiés directement : runkit.com, developer.mozilla.org, docs.github.com, opencollective.com, unpkg.com (menuspy), snyk.io, AppVeyor et les liens Amazon et librairies. L'état de RunKit et d'Eyrolles repose sur des sources trouvées par recherche. L'hébergement réel du site est déduit des en-têtes HTTP. Je n'ai vu ni les secrets GitHub, ni aucun historique d'exécution du workflow. Windows et `test:docker` n'ont pas été testés. Le chapitre 7 n'a pas pu être testé correctement ici, faute de sqlite3 compilé. Asciidoctor.js 4 a été comparé sur le texte rendu, sans la coloration Prism ni la mise en page. chapter-07/examples/post/send-multipart.js, chapter-08/examples/testing/02/cli.test.js et ping.js échouent dans mon prototype ; je n'ai pas cherché pourquoi. Dans docs/, je n'ai fait que parcourir les deux journaux.
