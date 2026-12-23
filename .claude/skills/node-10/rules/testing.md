# Tests

## Dans ce dépôt

`npm test` lance les exemples, puis ESLint. Il contrôle le code de sortie et l'absence d'erreur, rien de plus : la sortie n'est comparée que si `tests/examples-config.js` la décrit, et le chapitre 9 n'est pas lancé. Une légende « Affiche … » se vérifie donc à la main.

Pour un seul groupe :

```bash
node tests/examples.js _ 'chapter-04/examples/errors/*.js'
```

Le motif est le second argument, d'où le `_`.

Une sortie attendue particulière, un délai plus long ou une entrée se règlent dans `tests/examples-config.js`.

## Écrire un test

`tape`, déjà présent, avec un nom qui dit le comportement attendu. `plan()` ou `end()` termine le test : l'oublier le fait échouer.

```js
'use strict';

const test = require('tape');

const slug = (text) => {
  return text.toLowerCase().replace(/\s+/g, '-');
};

test('slug() remplace les espaces', t => {
  t.equal(slug('Par la pratique'), 'par-la-pratique');
  t.end();
});
```

Dans un script sans outil de test, `assert.strict` suffit :

```js
'use strict';

const assert = require('assert').strict;
const {promisify} = require('util');
const read = promisify(require('fs').readFile);

assert.deepEqual([1, 2].map(String), ['1', '2']);
assert.rejects(read('absent'), {code: 'ENOENT'})
  .then(() => console.log('ok'))
  .catch(error => {
    console.error(error.message);
    // sinon le test raté passe pour réussi
    process.exitCode = 1;
  });
```

Prendre `assert.strict` : `assert.equal(1, '1')` passe avec la version par défaut.

## Remplacer une dépendance

Pas de `mock` intégré. Passer la dépendance en argument, puis donner au test une fonction qui note ses appels :

```js
'use strict';

const assert = require('assert').strict;

const notify = (email, send) => send(email, 'Bienvenue !');

const calls = [];
notify('a@example.com', (...args) => calls.push(args));

assert.deepEqual(calls, [['a@example.com', 'Bienvenue !']]);
```

## Un test instable

Le relancer seul, puis en boucle. Les causes habituelles :

- **Attendre un temps** au lieu d'un événement. S'abonner avant de déclencher l'action.
- **Un port fixe** : écouter sur le port 0 et lire `server.address().port`.
- **La date ou le hasard** : passer la valeur en argument. Si l'exemple est aléatoire par nature, calculer le pire cas et régler le délai dessus.
- **Un état partagé** : chaque test prépare ses données, dans un dossier créé par `fs.mkdtempSync()`.
- **Une promesse non attendue** : sous Node 10, son échec passe inaperçu.

Ne pas désactiver un test ni ajouter de nouvel essai pour le faire passer.

## Un processus qui ne s'arrête pas

Une ressource est restée ouverte : serveur, connexion, `setInterval()`, processus enfant. Pour la trouver sans dépendance :

```js
'use strict';

const server = require('http').createServer().listen(0, () => {
  console.log(process._getActiveHandles());
  server.close();
});
```

Cette fonction interne sert au diagnostic, pas au code livré. Fermer ensuite la ressource là où elle a été créée, y compris quand le test échoue.
