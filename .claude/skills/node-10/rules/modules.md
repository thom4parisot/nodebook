# Modules

## CommonJS partout

`require()` et `module.exports`, avec `'use strict'` en première ligne. Les modules ECMAScript demandent `--experimental-modules` et l'extension `.mjs` : réservés aux exemples du livre qui les présentent.

- `"type": "module"` et `"exports"` dans `package.json` sont ignorés par Node 10.
- Une dépendance récente est souvent publiée en modules ECMAScript seulement, donc impossible à charger. Avant d'en changer la version : `npm view paquet@version engines type`.

## Charger au début du fichier

ESLint refuse `require()` dans une fonction (`global-require`). Le chargement est synchrone : au démarrage il est sans effet, dans une requête il bloque tout le monde.

## Exporter

Une fonction : `module.exports = maFonction`. Plusieurs : `module.exports = {lire, écrire}`. Remplacer `exports` par affectation n'exporte rien.

## Des chemins qui ne dépendent pas du dossier courant

`require('./x')` part du fichier, `readFile('./x')` part du dossier où la commande est lancée. Pour un fichier du projet :

```js
'use strict';

const {join} = require('path');
const pkg = require('./package.json');

console.log(typeof pkg.version, join(__dirname, 'dist'));
```

## Commandes npm 6 utiles

```bash
npm ls paquet                 # versions installées, et par qui
npm view paquet@1 engines     # Node accepté par une version
npm install --no-package-lock # comme les lecteurs, dans un chapitre
npm ci                        # comme l'intégration continue
```

`npm why` et `npm exec` n'existent pas dans npm 6. Lancer `npm install` avec un npm récent réécrit `package-lock.json` dans un format que npm 6 comprend mal : utiliser npm 6 dès que le verrou change.
