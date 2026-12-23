# Sorties et messages

## Séparer le résultat des messages

`stdout` porte le résultat, `stderr` tout le reste : progression, avis, erreurs. Sinon une commande comme `cd $(nodebook dir chapter-04)` casse dès qu'un message s'ajoute.

```js
'use strict';

console.error('Recherche du chapitre…'); // stderr
console.log('/livre/chapter-04');        // stdout
```

## Écrire un message utile

Dire ce qui a échoué et quoi faire, en français, avec la valeur en cause. Pour l'erreur attendue d'une commande, `error.message` suffit ; garder la trace complète pour l'erreur inattendue.

Formats de `console.log()` : `%s` texte, `%d` nombre, `%o` objet détaillé.

## Tracer sans dépendance

`util.debuglog()` reste muet sauf si on le demande :

```js
'use strict';

const debug = require('util').debuglog('nodebook');

debug('chapitre trouvé en %d ms', 12);
console.log('Terminé');
```

```bash
NODE_DEBUG=nodebook node script.js
NODE_DEBUG=http,net node script.js # traces internes de Node
```

Le module `debug`, avec `DEBUG=…`, suit le même principe : ses traces vont sur `stderr`, ce qui peut gêner un test qui attend cette sortie vide.

## Ce qu'on n'affiche pas

Mot de passe, jeton, adresse électronique, en-tête `Authorization` ou `Cookie`. Un identifiant suffit pour retrouver l'utilisateur.
