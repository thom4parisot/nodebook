# Plan : la révision 2 (1.1.0), puis la v2

Établi le 23 décembre 2026, à partir de [l'inventaire](inventaire-node-26/README.md) et de prototypes exécutés hors du dépôt.
Le livre n'est pas encore modifié.

## Les règles

1. **La v1 reste un livre pour Node 10.** La « 1ʳᵉ édition, révision 2 » sort en `1.1.0` : corrections mineures seulement, sans évolution ni rupture.
2. **Elle corrige aussi** la sécurité, la chaîne de tests, l'exécution des exemples dans le navigateur, et Asciidoctor dans la limite de Node 10.
3. **Tout le reste va en v2**, pour Node 26, publiée sous `/v2/`.
4. **Un sujet périmé n'est pas réécrit en v1.** Il reçoit une note courte ; la réécriture attend la v2.

## Ce que les prototypes ont changé

L'inventaire avait surtout testé avec Node 26. Avec Node 10, la cible de la v1, la situation est meilleure :

| Sujet | Sous Node 10 | Conséquence pour la v1 |
|---|---|---|
| Installation des exemples (chapitres 7, 9, annexe A) | `npm ci` et `npm install` réussissent partout | Ce n'est plus un blocage, mais une amélioration pour les lecteurs équipés d'un Node récent |
| Encadré `esm` du chapitre 4 | fonctionne | une note suffit |
| `http/request.js` | se termine normalement | une ligne à ajouter, par prudence |
| Flux du chapitre 8 | perdent 90 % d'un texte de 480 000 caractères | vrai bug, à corriger |
| Script `time-sh.js` | ne démarre pas sous Linux | vrai bug, à corriger |
| Exemple `redis` de l'annexe A | ne fonctionne pas | vrai bug, à corriger |

## La révision 2, en six lots

Un lot correspond à un commit relu séparément. L'ordre compte : le premier lot sert de filet aux suivants.

### Lot 1. La chaîne de tests et Asciidoctor · taille M

- **Réécrire `tests/examples.js`** en un seul script Node, sans `blue-tape`, `tape-spawn` ni `tap-spec`. Il arrête les exemples qui se figent et signale les erreurs de configuration, aujourd'hui silencieuses.
- **Passer Asciidoctor.js de 2.2.6 à 2.2.9**, dernière version utilisable. Elle répare au passage quelques caractères mal affichés. Les versions 3 et 4 s'arrêtent sur une erreur de syntaxe sous Node 10 : elles attendront la v2.
- **Afficher les avertissements de construction**, masqués par une condition inversée, et faire échouer la construction si du contenu est perdu.
- **Ajouter un workflow GitHub Actions de test**, séparé du déploiement.

*Contrôle* : `npm test` sort en succès sous Node 10. Le prototype y parvient : 288 exemples vérifiés, aucun échec, moins d'une minute.

### Lot 2. La sécurité · taille S

- **Retirer polyfill.io** du chapitre 9 et expliquer pourquoi : ce que ce service est devenu est une bonne leçon.
- **Corriger `static/send.js`**, qui livre n'importe quel fichier du disque, et la vérification de chemin contournable.
- **Placer `helmet` avant les fichiers statiques.**
- **Corriger la phrase** qui promet que l'audit npm garantit un projet « non compromis ».
- **Corriger la commande Homebrew**, qui passe par une adresse abandonnée.
- **Supprimer la clé de déploiement** du dépôt, après l'avoir révoquée chez alwaysdata.

*Contrôle* : une requête vers un fichier hors du dossier `files` est refusée.

**À ne pas faire** : lancer `npm audit fix` à l'aveugle dans les chapitres. Dans l'annexe A, il installe 11 paquets qui refusent Node 10.

### Lot 3. L'exécution dans le navigateur · taille M

- **Remplacer RunKit par un petit exécuteur local** : un Web Worker, sans dépendance, sans service tiers, sans envoi de données. Il fonctionne aussi hors ligne avec `nodebook read`.
- **132 exemples sur 175 redeviennent exécutables et modifiables.** 126 affichent la même sortie que Node 10 ; les 6 autres dépendent de la langue ou de la machine.
- **Les 43 autres ont besoin de Node.** La page affiche alors la commande à lancer et, pour 17 d'entre eux, le résultat enregistré.
- **Une boucle infinie ne fige pas la page** : bouton « Arrêter », puis arrêt automatique après 10 secondes.
- **Ajouter une note aux chapitres 2 et 6**, qui envoient encore vers RunKit.

*Coût* : environ 470 lignes de code dans `src/`, et 5 à 7 Ko compressés par page. C'est plus que je ne l'espérais. L'option externe la plus légère, Codapi, ne donne la bonne sortie que pour 76 exemples sur 132.

*Contrôle* : mêmes sorties dans Firefox et Safari. Seul Chromium a été essayé.

### Lot 4. Les exemples et le module npm · taille M

- **Corriger les exemples faux** : flux du chapitre 8, `time-sh.js`, autocomplétion (`eval "$(…)"`), cookies absents, `redis`, unité systemd et fichiers de configuration du chapitre 6.
- **Accepter Node 10 et suivants** dans `package.json`. Avec un Node récent, `npm install --global nodebook` installe aujourd'hui une version de 2014, sans commande.
- **Réparer `nodebook read` et `nodebook install`**, dont les échecs passent inaperçus.
- **Préparer la cohabitation avec la v2** : l'avis de mise à jour proposera `nodebook@1`, pour ne pas faire basculer un lecteur de la v1 vers la v2.
- **Alléger les installations** (`node-sass`, `sharp`, `sqlite3`) pour qu'elles réussissent aussi avec Node 26.

*Contrôle* : `npm ci` réussit dans chaque chapitre, sous Node 10 et sous Node 26.

### Lot 5. Les errata et les notes · taille M

- **Reprendre les PR 463, 464, 465 et 520.** La 423 aussi, puisque la v1 est republiée.
- **Corriger les affirmations fausses**, même sous Node 10 : `async/await`, portée, dates, flux.
- **Réparer** les liens MDN, les renvois internes et la commande `cd` du chapitre 5.
- **Poser des notes datées** sur les services fermés et les tarifs de 2018.
- **Ajouter un bandeau** : « Écrit pour Node 10. 1ʳᵉ édition, révision 2. »
- **Publier une page d'errata.** Elle servira aussi à qui possède le livre papier.

*Contrôle* : la construction n'affiche plus aucun renvoi cassé.

### Lot 6. Le site et la publication · taille S

- **Intégrer la feuille de style** au lieu de charger celle de thom4.net, disparue. Réparer le lien « Sommaire ».
- **Déployer chez Deuxfleurs** avec `aws s3 sync`, limité au dossier `/v1/`. `dxfl deploy` synchronise le site entier : utilisé avec la v1 seule, il effacerait `/v2/`.
- **Rediriger `/node.js/…` vers `/v1/…`.**
- **Publier `nodebook@1.1.0` sur npm**, puis une release GitHub avec la liste des corrections.

*Contrôle* : la page en ligne porte la mention « révision 2 », et une installation neuve donne la 1.1.0.

## La v2, en quatre étapes

1. **Le socle.** Partir de la `1.1.0`, Node 26, modules ECMAScript. Asciidoctor 4 demande d'adapter la coloration du code et l'extension des commandes de terminal. L'export ODT ne passe pas : son sort dépend de la réponse d'Eyrolles. Reprendre ce qui vaut encore dans l'ancienne branche `master` : la section `fs` et l'annexe B.
2. **La convention des exemples**, en une page (voir ci-dessous).
3. **Le chapitre 3 en pilote**, testé en atelier avec de vrais débutants.
4. **Les chapitres 4 et 5**, puis une décision sur les suivants, au vu du travail réel.

Pendant l'écriture, la v2 se publie sur npm avec l'étiquette `next` : `nodebook` continue d'installer la v1.

### Des exemples qui se vérifient

L'idée fonctionne. Une seule nuance : **chaque exemple serait vérifié, mais pas toujours par une assertion visible.** Une assertion qui réussit n'affiche rien, et certains exemples ont justement l'affichage pour sujet.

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

## Ce que toi seul peux faire

| Quoi | Quand |
|---|---|
| Relire chaque lot | au fil de l'eau |
| Ajouter les deux clés S3 de Guichet dans les secrets GitHub | avant le lot 6 |
| Révoquer l'ancienne clé de déploiement chez alwaysdata | avant le lot 2 |
| Essayer l'exécuteur dans Firefox et Safari, si possible avec un lecteur d'écran | après le lot 3 |
| Publier sur npm | lot 6 |
| Demander à Eyrolles où en est la fiche de la 2ᵉ édition | avant l'étape 1 de la v2 |

## Où en sont les preuves

- **Testé** : la chaîne de tests, Asciidoctor, l'exécuteur, les assertions, les installations et le déploiement (sur un serveur Garage local, pas chez Deuxfleurs).
- **En cours** : une seconde vérification, chargée de réfuter ces résultats, et le tri fin des 360 constats entre v1 et v2. Le contenu exact des lots 4 et 5 peut encore bouger.
- **Non testé** : Firefox, Safari, Windows, macOS, l'exécution réelle sur GitHub Actions.
