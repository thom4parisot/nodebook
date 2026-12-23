# Types en JSDoc

Pas de TypeScript ni de fichier `.ts` : les types se décrivent en commentaire. Ils servent à l'éditeur et au lecteur, sans rien changer à l'exécution.

À mettre sur les fonctions exportées et sur celles dont les arguments ne se devinent pas. Pas dans les exemples du livre.

```js
'use strict';

/**
 * @typedef {Object} Chapter
 * @property {string} id
 * @property {string[]} [scripts]
 */

/**
 * @param {Chapter} chapter
 * @param {Object} [options]
 * @param {string} [options.root='.']
 * @returns {string}
 */
const getPath = ({id}, {root = '.'} = {}) => `${root}/${id}`;

/** @type {Chapter} */
const chapter = {id: 'chapter-04'};

console.log(getPath(chapter)); // ./chapter-04
```

- Un type d'un module : `@param {import('http').Server} server`.
- Une promesse : `@returns {Promise<string[]>}`.
- Des valeurs permises : `@param {'html5'|'docbook5'|'odt'} backend`, plutôt qu'une énumération. Un objet figé si on doit les parcourir : `Object.freeze({…})`.
- La description précise ce que le type ne dit pas : unité, cas particulier, erreur possible (`@throws {Error}`).
