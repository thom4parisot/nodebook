# Performance

## Mesurer d'abord

```bash
node --prof script.js
node --prof-process isolate-*.log > profil.txt
node --inspect-brk script.js # puis chrome://inspect
```

`--cpu-prof` et `--report-on-signal` n'existent pas sous Node 10. Pour une mesure ponctuelle, `console.time()` suffit.

`node --v8-options` décrit les options de V8. Qu'une option soit acceptée ne prouve pas qu'elle agit : `--gc_interval` n'a aucun effet dans les versions distribuées.

## Ne pas bloquer la boucle d'événements

Un calcul ou un appel `…Sync` dans un serveur arrête toutes les requêtes. Les appels synchrones conviennent au démarrage et aux petits scripts (ESLint les signale avec `no-sync`).

`worker_threads` demande `--experimental-worker` sous Node 10. Pour un calcul long, lancer un processus avec `child_process.fork()`.

## Garder un cache sous contrôle

Une `Map` qui ne fait que grandir est une fuite de mémoire. Garder la promesse plutôt que le résultat évite aussi de lancer deux fois la même opération :

```js
'use strict';

const cached = (fn, max = 100) => {
  const cache = new Map();

  return (key) => {
    if (!cache.has(key)) {
      const result = fn(key);

      // un échec ne doit pas rester en cache
      result.catch(() => cache.delete(key));
      cache.set(key, result);

      if (cache.size > max) {
        cache.delete(cache.keys().next().value);
      }
    }

    return cache.get(key);
  };
};

let count = 0;
const load = cached(async (id) => `${id}${++count}`);

Promise.all([load('a'), load('a')])
  .then(results => console.log(results)); // [ 'a1', 'a1' ]
```

## Libérer ce qu'on ouvre

Retirer les écouteurs devenus inutiles avec `emitter.off()`. L'avertissement `MaxListenersExceededWarning` signale en général une fuite : chercher où l'on s'abonne en boucle avant de relever la limite.
