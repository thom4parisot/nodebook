# Promesses et async/await

## Convertir une fonction de rappel

```js
'use strict';

const {promisify} = require('util');
const wait = promisify(setTimeout);

wait(10).then(() => console.log('10 ms plus tard'));
```

`fs.promises` existe, mais affiche un avertissement « expérimental » avant Node 10.17. `promisify()` marche partout.

## En parallèle ou en série

`Promise.all()` pour des opérations indépendantes. Une boucle avec `await` si chacune dépend de la précédente.

## Limiter la concurrence

Ouvrir 10 000 fichiers d'un coup épuise les descripteurs du système. Plusieurs boucles qui se partagent un même itérateur suffisent, sans dépendance :

```js
'use strict';

const wait = require('util').promisify(setTimeout);

const mapLimit = async (items, limit, fn) => {
  const results = [];
  const queue = items.entries();

  const work = async () => {
    for (const [index, item] of queue) {
      results[index] = await fn(item);
    }
  };

  await Promise.all(Array.from({length: limit}, work));

  return results;
};

mapLimit([30, 10, 20], 2, (ms) => wait(ms).then(() => ms * 2))
  .then(results => console.log(results)); // [ 60, 20, 40 ]
```

`limit` vaut au moins 1, sinon rien n'est traité. Un échec rejette le résultat, mais les éléments suivants partent quand même.

## Tolérer des échecs

`Promise.allSettled()` n'existe pas. Transformer chaque issue en valeur :

```js
'use strict';

const settle = (promise) => promise.then(
  (value) => ({status: 'fulfilled', value}),
  (reason) => ({status: 'rejected', reason})
);

Promise.all([
  settle(Promise.resolve('ok')),
  settle(Promise.reject(new Error('oups')))
]).then(([first, second]) => {
  console.log(first.value, second.reason.message); // ok oups
});
```

## Fixer un délai maximum

Sans `AbortController`, il faut interrompre l'opération elle-même. Un `Promise.race()` seul laisserait la requête ouverte et le processus en vie. `request.setTimeout()` ne compte que l'inactivité : une réponse lente mais régulière n'est jamais interrompue.

```js
'use strict';

const http = require('http');

const get = (url, ms) => new Promise((resolve, reject) => {
  const request = http.get(url, (response) => {
    response.resume();
    // sans cela, une réponse coupée passe pour complète
    response.on('aborted', () => reject(new Error('Coupé')));
    response.on('end', () => resolve(response.statusCode));
  });

  const timer = setTimeout(() => {
    reject(new Error('Délai dépassé'));
    request.abort();
  }, ms);

  request.on('error', reject);
  request.on('close', () => clearTimeout(timer));
});

// un serveur qui ne répond jamais
const server = http.createServer(() => {}).listen(0, () => {
  const {port} = server.address();

  get(`http://localhost:${port}`, 50)
    .catch(error => console.log(error.message))
    .then(() => server.close());
});
```

## Un constructeur n'attend pas

Un `constructor` ne peut pas être `async`. Préparer les données dans une fonction, puis les passer au constructeur.
