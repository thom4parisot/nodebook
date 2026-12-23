---
name: node-10
description: Bonnes pratiques Node.js 10 et conventions d'écriture pour la v1 du livre « Node.js • Apprendre par la pratique » (branche v1, versions 1.x). À utiliser dès qu'on écrit, corrige ou relit quoi que ce soit dans cette édition - chapitre AsciiDoc, note, errata, légende, commande de terminal, code de bin/, src/, tests/ ou server.js - même si la demande ne cite pas Node 10. Dit ce que Node 10 ne sait pas faire et quoi écrire à la place, comment vérifier, et ce qui ne doit pas changer. Ne pas l'utiliser pour la v2 (Node 26).
metadata:
  tags: node, nodejs, node-10, javascript, jsdoc, commonjs, asciidoc, livre
---

# Node 10 et la v1 du livre

La v1 s'adresse à qui possède la première édition, écrite pour Node 10 et npm 6. Un code moderne y plante, et une réécriture ne correspond plus au livre papier. D'où deux réflexes : écrire pour Node 10, et changer le moins possible.

## Ce qui ne change pas en v1

- **Les exemples** (`chapter-*/examples/`, `appendix-*/examples/`) et les dépendances des chapitres. Si le texte et l'exemple se contredisent, on corrige le texte. Seul l'auteur peut décider d'une exception.
- **Le propos** : on corrige une erreur, on n'ajoute pas de sujet et on ne remplace pas un outil par un autre. Le reste va en v2 : regarder d'abord s'il est déjà noté dans `docs/inventaire-node-26/`.
- **La pile** : pas de nouvelle dépendance quand Node 10 suffit.

Un exemple faux reçoit une note courte. Un exemple juste mais fragile, ou une correction qui en appelle une autre : le signaler à l'auteur et proposer un texte, sans l'ajouter. De même pour la réponse à un lecteur : la rédiger, ne pas l'envoyer.

## Écrire pour Node 10

JavaScript en CommonJS, sans étape de compilation. Les types se disent en JSDoc.

| Node 10 ne connaît pas | Écrire |
|---|---|
| `a?.b`, `a ?? b`, `a \|\|= b` | `a && a.b`, un test explicite de `undefined`, `a = a \|\| b` |
| champs de classe, `#privé` | affectation dans le `constructor` |
| `import`, `import()` dans un `.js` | `require()` |
| `require('node:fs')` | `require('fs')` |
| `fs/promises`, `stream/promises`, `timers/promises` | `fs.promises` ou `promisify()` |
| `fetch`, `AbortController`, `structuredClone` | module `https`, délai maximum explicite, copie explicite |
| `Promise.allSettled` | `settle()`, voir [async-patterns](rules/async-patterns.md) |
| `Promise.any` | essayer l'une après l'autre, avec `try`/`catch` |
| `flat()`, `flatMap()`, `at()`, `Object.fromEntries()` | `concat(...)`, `[liste.length - 1]`, `reduce()` |
| `replaceAll()`, `matchAll()` | expression régulière avec `g` |
| `new Error(message, {cause})` | propriété ajoutée à l'erreur |
| `node:test`, `assert.match()` | `tape` ou `assert.strict`, `assert.ok(/…/.test(x))` |
| `fs.rm()`, `rmdir` récursif | supprimer fichier par fichier |
| `globalThis`, `queueMicrotask()` | `global`, `Promise.resolve().then()` |
| `node --test`, `--watch`, `--env-file`, `--cpu-prof` | `npm test`, `nodemon`, variables du terminal, `--prof` |

Fonctionnent en revanche : `async`/`await`, `for await`, `{...objet}`, `finally()`, `stream.pipeline()`, `util.promisify()`, `assert.rejects()`, `console.table()`. Node 10 accepte aussi `catch {}` sans variable et `BigInt`, mais pas l'ESLint du dépôt, qui fait échouer `npm test`.

**Le livre cite la 10.9.0.** Ces fonctions sont arrivées ensuite, à signaler au lecteur ou à éviter : `readdir` avec `withFileTypes` (10.10), `mkdir` avec `recursive` (10.12), `events.once()` et `for await` sur `readline` (10.16), `Readable.from()` (10.17).

**Piège principal** : une promesse rejetée sans `.catch()` affiche un avertissement, et le programme se termine avec le code **0**. Une commande en échec passe alors pour un succès.

## Style du code

C'est celui du livre et de sa configuration ESLint :

```js
'use strict';

const {readFile} = require('fs');
const {join} = require('path');
const {promisify} = require('util');

const read = promisify(readFile);

/**
 * Compte les retours à la ligne d'un fichier.
 *
 * @param {string} filename
 * @returns {Promise<number>}
 */
const countLines = async (filename) => {
  const text = await read(filename, 'utf8');

  return text.split('\n').length - 1;
};

countLines(join(__dirname, 'package.json'))
  .then(count => console.log('%d lignes', count))
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
```

- 2 espaces, guillemets simples, points-virgules, `===`, accolades toujours présentes.
- Fonctions fléchées et `const` ; `let` seulement si la valeur change.
- 63 caractères par ligne au plus dans les exemples, pour tenir sur la page imprimée. Pas de limite dans `bin/`, `src/` et `tests/`.
- Identifiants en anglais, messages et commentaires en français.
- Un commentaire dit pourquoi, pas quoi.
- Suivre le fichier où l'on écrit : s'il enchaîne des `.then()`, continuer ainsi.

## Vérifier avant de conclure

Exécuter, ne pas supposer. Pour lancer un script avec la version exacte du livre, sans l'installer :

```bash
npx --allow-scripts=node -p node@10.9.0 node fichier.js
```

Sans `--allow-scripts=node`, npm 12 lance le Node déjà installé sans prévenir. En cas de doute, contrôler avec `node -v`.

Pour le livre entier, sous Node 10 :

```bash
npm ci && npm run install:all # une fois, sinon des exemples échouent
CI=1 npm test                 # exemples, puis ESLint
make build-html               # construit le livre et ses images
```

`CI=1` saute l'exemple qui a besoin du programme `ping`.

Après la construction, `node .claude/skills/node-10/scripts/renvois.js` liste les renvois qui ne mènent nulle part, y compris d'un chapitre à l'autre. Les 12 lignes `/node.js/#chapitres` viennent du pied de page (`src/docinfo-footer.html`). Toute autre ligne est à corriger.

Une commande imprimée se teste comme le ferait le lecteur : recopiée depuis la page construite, lancée depuis le dossier que le livre indique. Dire ce qui n'a pas pu être vérifié (macOS, Windows, zsh, site inaccessible).

## Règles détaillées

À lire selon la tâche :

- [livre.md](rules/livre.md) - écrire dans les chapitres : ton, légendes, encadrés, pièges d'AsciiDoc
- [async-patterns.md](rules/async-patterns.md) - promesses, concurrence limitée, délai maximum
- [error-handling.md](rules/error-handling.md) - codes d'erreur, rejets, codes de sortie
- [streams.md](rules/streams.md) - `pipeline`, transformations, lecture ligne à ligne
- [modules.md](rules/modules.md) - CommonJS, JSON, chemins
- [testing.md](rules/testing.md) - `tape`, tests instables, processus qui ne s'arrête pas
- [jsdoc.md](rules/jsdoc.md) - types en JSDoc
- [environment.md](rules/environment.md) - configuration et secrets
- [graceful-shutdown.md](rules/graceful-shutdown.md) - arrêt propre d'un serveur
- [logging.md](rules/logging.md) - sorties, messages, débogage
- [performance.md](rules/performance.md) - boucle d'événements, cache, profilage

---

Transposé pour Node 10 du skill [`node`](https://github.com/mcollina/skills/tree/main/skills/node) de Matteo Collina, sous licence MIT (voir [LICENSE](LICENSE)). L'original vise Node 22 et plus : le garder pour la v2.
