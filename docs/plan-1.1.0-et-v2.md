# Plan : la révision 2 (1.1.0), puis la v2

Établi le 23 décembre 2026, à partir de [l'inventaire](inventaire-node-26/README.md) et de prototypes exécutés hors du dépôt.
Les lots 1, 2 et 4 sont réalisés sur la branche de travail. La branche `v1` n'a pas bougé.

## Les règles

1. **La v1 reste un livre pour Node 10.** La « 1ʳᵉ édition, révision 2 » sort en `1.1.0` : corrections mineures seulement, sans évolution ni rupture.
2. **On ne change pas les exemples en v1.** Seule exception : la sécurité.
3. **La v1 corrige aussi** la chaîne de tests, l'exécution des exemples dans le navigateur, et Asciidoctor dans la limite de Node 10.
4. **Un sujet périmé ou un exemple faux n'est pas réécrit en v1.** Il reçoit une note courte.
5. **Tout le reste va en v2**, pour Node 26, publiée sous `/v2/`.

## Ce que les prototypes ont changé

L'inventaire avait surtout testé avec Node 26. Avec Node 10, la cible de la v1, cinq des 21 points « bloquants » n'en sont pas : les installations des chapitres 7 et 9, `esm`, `restify` et `sqlite3`. Ils quittent la v1.

Trois exemples sont faux même sous Node 10 : les flux du chapitre 8 perdent 90 % d'un long texte, `time-sh.js` ne démarre pas sous Linux, et l'exemple `redis` ne fonctionne pas. La v1 les signale, la v2 les corrige.

## La révision 2, en six lots

Un lot correspond à un commit relu séparément.

### Lot 1. La chaîne de tests et Asciidoctor · taille S · fait sur la branche de travail

- **Corriger `tests/examples.js` au minimum** : 2 lignes changées, plus un nettoyage de sa configuration. Les outils de test restent les mêmes. Sous Node 10, il n'y a qu'un échec réel, et c'est l'attente du test qui est fausse.
- **Passer Asciidoctor.js de 2.2.6 à 2.2.9**, dernière version utilisable sous Node 10. Elle répare au passage quatre passages mal affichés.
- **Afficher les avertissements de construction**, masqués par une condition inversée, et récupérer l'explication perdue d'un tableau du chapitre 8.
- **Ajouter un workflow GitHub Actions de test**, sous Node 10.

*Contrôle* : `npm test` et les trois constructions sortent en succès sous Node 10.

### Lot 2. La sécurité · taille S · fait sur la branche de travail, sauf la clé

- **Retirer polyfill.io** du chapitre 9 et expliquer pourquoi. Le site, lui, ne le charge pas.
- **Corriger trois exemples du chapitre 7** : `static/send.js`, qui livre n'importe quel fichier du disque, la vérification de chemin contournable, et `helmet`, placé trop tard.
- **Corriger trois passages du texte** : la phrase qui promet que l'audit npm garantit un projet « non compromis », le rôle du secret de session au chapitre 7, et la commande Homebrew, qui passe par une adresse abandonnée.
- **Remplacer `menuspy` par du code natif** (`IntersectionObserver`). Chaque page chargeait ce script depuis unpkg.com : c'était le même risque que polyfill.io.
- **Supprimer l'ancienne clé de déploiement** du dépôt, après sa révocation chez alwaysdata. Seule la révocation protège : la clé, chiffrée, se trouve aussi dans cinq paquets npm publiés (1.0.6, 1.0.9, 1.0.10, 2.0.0-alpha.1 et alpha.2).

*Contrôle* : une requête vers un fichier hors du dossier `files` est refusée.

### Lot 3. L'exécution dans le navigateur · taille XS · fait sur la branche de travail

Le remplacement de RunKit se fait à part, dans le module `asciidoctor-extension-interactive-runner`. Le livre l'installe depuis sa branche GitHub, sans attendre npm :

- **131 exemples sur 175 ont un bouton « Exécuter ».** Les autres ont besoin de Node (fichiers, processus, serveurs) : la page propose de copier leur code ou leur commande.
- **Un exemple sans `console` affiche sa valeur**, comme l'invite de commandes de Node : `base/object.js` montre son objet, `0.2 + 0.6` donne 0.8.
- **Installer les modules des chapitres avant de construire** (`npm run install:all`). Sinon, sept exemples perdent leur bouton « Exécuter ».
- **`package-lock.json` fixe le commit exact**, avec une adresse `git+https`. Installer avec `npm ci` : sous npm 6, `npm install` essaie d'abord une adresse `git://` coupée par GitHub, et attend environ 7 minutes.
- **C'est provisoire** : passer au numéro de version dès que le module est publié sur npm. D'ici là, ne pas supprimer sa branche, sinon le livre ne s'installe plus.

*Contrôle* : la construction passe sous Node 10, les blocs interactifs s'exécutent dans la page, et plus rien n'est chargé depuis runkit.com.

### Lot 4. Le module npm `nodebook` · taille S · fait sur la branche de travail

- **Accepter Node 10 et suivants** dans le `package.json` du livre. Avec un Node récent, `npm install --global nodebook` installe aujourd'hui une version de 2014, sans commande.
- **Réparer `nodebook read` et `nodebook install`**, dont les échecs passent inaperçus.
- **Préparer la cohabitation avec la v2** : l'avis de mise à jour propose `nodebook@1`, et se tait quand la dernière version publiée est une 2.x.
- **Retirer le script `postinstall`**, qui affiche un avertissement de sécurité avec npm 11 et 12.
- **Construire les pages avant chaque publication** : un oubli livrerait un livre vide.
- **Rafraîchir les dépendances du projet**, à la racine seulement : 61 failles connues en moins sur 90.

Les dépendances des chapitres ne changent pas.

*Contrôle* : une installation neuve donne la commande `nodebook`, sous Node 10 et sous Node 26.

### Lot 5. Les errata et les notes · taille M · fini sur la branche de travail

**Les réparations, faites :**

- **Les PR 423, 463, 464, 465 et 520** sont fusionnées dans la branche. GitHub les fermera quand elle arrivera dans `v1`, sauf si elle est fusionnée en _squash_.
- **Les liens** : 58 renvois cassés réparés, encadrés MDN remis sur les bonnes adresses. Restent les 12 liens « Retour au sommaire », traités au lot 6.
- **L'affichage** : plus de morceaux de commandes cachés, ni de liste affichée en un seul paragraphe, ni de balise visible dans le code.
- **Les commandes à recopier** partent du bon dossier et passent sous Node 10.

**Les errata et les marqueurs, faits**, après lecture de chaque texte par l'auteur :

- **91 corrections** de ce qui était faux, au mot près, sans toucher au propos.
- **40 marqueurs** « Service fermé », « Nouveau nom » ou « Déconseillé », sur le modèle de celui de polyfill.io.
- **L'édition à l'accueil** : « Écrit pour Node 10. 1ʳᵉ édition, révision 2. », avec la fin de vie de Node 10. Les chapitres n'en parlent pas.
- **12 phrases** sous des exemples faux. Leur code ne change pas : il se corrige en v2.

**L'index des errata, fait** : 131 phrases, écrites une seule fois à côté du passage corrigé avec `errata:[…]` (`src/asciidoctor-extension-errata.js`).

- **Sur le web**, 118 notes : à côté du texte sur un grand écran, en bas de l'écran sur un téléphone.
- **Dans le livre papier**, un « Index des errata » à la fin, rangé par chapitre avec les numéros de page. Il se remplit dans LibreOffice : _Outils > Actualiser > Tous les index_. Les 13 phrases de plus signalent des exemples faux, déjà commentés dans le texte du site.

**Reste, dans le module `asciidoctor-converter-opendocument`** (version papier ODT, défauts antérieurs) :

- Les introductions des chapitres ne s'affichent pas dans LibreOffice : elles sortent en paragraphes imbriqués. La première phrase d'errata du chapitre 3, placée dans l'introduction, manque donc dans l'index, avec l'intitulé « Chapitre 3 ».
- Chaque entrée de l'index général affiche « undefined » dans le texte.

*Contrôle* : `node .claude/skills/node-10/scripts/renvois.js`, après la construction, n'affiche plus aucun renvoi cassé.

### Lot 6. Le site et la publication · taille S · en cours

- **Intégrer la feuille de style** au lieu de charger celle de thom4.net, disparue, et réparer le lien « Retour au sommaire » : c'est la PR 521, à fusionner quand l'auteur la dira prête.
- **Déployer chez Deuxfleurs depuis GitHub**, à chaque changement de la branche `v1` : fait, jamais essayé avec les vraies clés. L'envoi se limite au dossier `/v1/` (`aws s3 sync`) : la v2 ne risque rien.
- **Publier `nodebook@1.1.0` sur npm**, puis une release GitHub avec la liste des corrections. Le numéro de version est changé.

L'ordre compte. Le site se corrige à chaque changement, un numéro npm jamais :

1. fusionner la PR 521 dans cette branche, puis ouvrir la PR vers `v1` ;
2. dans _Settings > Branches_, remplacer le contrôle AppVeyor, qui ne répond plus, par `node-10` ;
3. fusionner avec « Create a merge commit », ni _squash_ ni _rebase_ ;
4. ajouter les clés S3 dans l'environnement `apprendre-nodejs.fr/v1`, sous les noms `S3_ACCESS_KEY_ID` et `S3_SECRET_ACCESS_KEY` ;
5. lancer _Actions > Déploiement_ avec la case « essai », puis sans ;
6. publier sur npm, poser l'étiquette `v1.1.0`, créer la release.

*Contrôle* : la page en ligne porte la mention « révision 2 », et une installation neuve donne la 1.1.0.

## La v2, en quatre étapes

1. **Le socle.** Partir de la `1.1.0`, Node 26, modules ECMAScript, script de test sans dépendance (prototype prêt). Asciidoctor 4 demande d'adapter la coloration du code et l'extension des commandes de terminal. L'export ODT ne passe pas : son sort dépend de la réponse d'Eyrolles. Reprendre ce qui vaut encore dans l'ancienne branche `master` : la section `fs` et l'annexe B.
2. **La convention des exemples**, en une page (voir ci-dessous).
3. **Le chapitre 3 en pilote**, testé en atelier avec de vrais débutants.
4. **Les chapitres 4 et 5**, puis une décision sur les suivants, au vu du travail réel.

Pendant l'écriture, la v2 se publie sur npm avec l'étiquette `next` : `nodebook` continue d'installer la v1.

### Des exemples qui se vérifient

**À décider avant la v2**, sans effet sur la v1. L'idée fonctionne. Ma proposition : **chaque exemple serait vérifié, mais pas toujours par une assertion visible.** Une assertion qui réussit n'affiche rien, et certains exemples ont justement l'affichage pour sujet.

| Le sujet de l'exemple | La forme | Part des 383 fichiers |
|---|---|---|
| Une valeur | une assertion dans l'exemple | environ un tiers, et deux tiers au chapitre 3 |
| Ce qui s'affiche (ordre, boucle, erreur) | `console.log()`, et la sortie rejouée par les tests | environ un quart |
| Un serveur, un module, une commande | un vrai test à côté, montré au lecteur | un peu moins d'un tiers |

Le reste relève du navigateur (chapitre 9) ou de fichiers générés.

```js
import assert from 'node:assert/strict';

const notes = [1, 10, 2];
const croissant = (a, b) => a - b;

assert.deepEqual(notes.toSorted(), [1, 10, 2]);          // <1>
assert.deepEqual(notes.toSorted(croissant), [1, 2, 10]); // <2>
```

- **`npm test` rejoue tout**, et compte les exemples encore sans vérification. C'est aussi la mesure d'avancement de la v2.
- **Un exercice gratuit** : le même fichier peut s'afficher avec `'?'` à la place de la valeur attendue. Le lecteur prédit, exécute, et l'erreur de Node donne la réponse.
- **Deux pièges à connaître.** Une assertion placée dans un rappel jamais appelé passe pour réussie. Et `deepEqual` juge égales deux dates `Temporal` différentes : il faut comparer leur texte.

### Des espaces insécables automatiques

**Décidé** : en v2, plus aucun `{nbsp}` écrit à la main. La construction les pose, comme elle le fait déjà devant `?`, `!`, `:` et `;` (`src/asciidoctor-microtypography-french.js`).

Le livre en compte 1 737, faciles à oublier et impossibles à relire à l'œil nu :

| Où | Combien |
|---|---|
| Devant le dernier mot d'une phrase, ou un mot court | environ 740 |
| Devant du code | environ 520 |
| Autour d'un nombre (`chapitre 4`, `5 %`) | environ 410 |
| Ailleurs | environ 60 |

- **Poser le caractère lui-même, et non `{nbsp}`.** Asciidoctor met en forme avant de remplacer `{nbsp}` : l'accolade l'empêche de reconnaître le code qui suit, sans erreur. Avec le vrai caractère, un seul accent grave suffit (essayé).
- **Couvrir aussi les titres et les tableaux**, que la règle actuelle ignore.
- **Le dernier mot d'une phrase** est une affaire de mise en page : regarder d'abord ce que le CSS sait faire (`text-wrap: pretty`), et garder la règle pour le papier.

## Ce que toi seul peux faire

| Quoi | Quand |
|---|---|
| Relire chaque lot | au fil de l'eau |
| Ajouter les deux clés S3 de Guichet dans les secrets GitHub | après la fusion dans `v1` |
| Révoquer l'ancienne clé de déploiement chez alwaysdata | dès que possible |
| Publier `nodebook` sur npm | lot 6 |
| Demander à Eyrolles où en est la fiche de la 2ᵉ édition | avant l'étape 1 de la v2 |

## Où en sont les preuves

- **Testé** : la chaîne de tests, Asciidoctor, les assertions, les installations et le déploiement (sur un serveur Garage local, pas chez Deuxfleurs).
- **Contre-vérifié** : une seconde passe, chargée de réfuter ces résultats, confirme les choix techniques. Ses corrections sont intégrées ici.
- **Trié** : les 360 constats sont [répartis entre v1 et v2](inventaire-node-26/tri.md).
- **Exécuté sur GitHub Actions** : les tests et la construction du lot 1, sous Node 10.
- **Non testé** : Safari, Windows, macOS, le déploiement réel chez Deuxfleurs.
