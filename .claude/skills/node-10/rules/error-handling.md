# Gestion des erreurs

## Un rejet oublié ne fait pas échouer Node 10

`Promise.reject()` sans `.catch()` affiche `UnhandledPromiseRejectionWarning` et le processus se termine avec le code 0. L'intégration continue ne voit rien. Toute chaîne se termine donc par un `.catch()` qui fixe le code de sortie :

```js
'use strict';

const main = async () => {
  throw new Error('Fichier introuvable');
};

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
```

`process.exitCode` laisse les écritures en cours se terminer. `process.exit()` les coupe.

## Reconnaître une erreur à son code

Les erreurs du système portent un `code`. Tester ce code plutôt que le message, qui varie, et relancer ce qu'on ne sait pas traiter :

```js
'use strict';

const {readFile} = require('fs');
const read = require('util').promisify(readFile);

const readConfig = async (filename) => {
  try {
    return JSON.parse(await read(filename, 'utf8'));
  }
  catch (error) {
    if (error.code === 'ENOENT') {
      return {};
    }

    throw error;
  }
};

readConfig('absent.json')
  .then(config => console.log(config)) // {}
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
```

## Garder l'erreur d'origine

`new Error(message, {cause})` ignore son second argument sous Node 10. Ajouter les propriétés soi-même :

```js
'use strict';

const wrap = (message, code, cause) => {
  return Object.assign(new Error(message), {code, cause});
};

const cause = new Error('EACCES');
const error = wrap('Lecture impossible', 'CONFIG', cause);

console.log(error.code, error.cause.message); // CONFIG EACCES
```

## À éviter

- Un `catch` vide : traiter, signaler ou relancer.
- Continuer après `uncaughtException` : l'état du programme est inconnu. Écrire l'erreur, puis s'arrêter.
- Une fonction de rappel qui ignore son premier argument. ESLint ne le voit que s'il s'appelle `err`, et jamais au chapitre 4 : le relire soi-même.
- `reject()` sans `return` : la suite de la fonction s'exécute quand même.
