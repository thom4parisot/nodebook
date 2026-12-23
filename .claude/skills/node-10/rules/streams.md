# Flux de données

## Préférer `pipeline()` à `.pipe()`

`.pipe()` ne transmet pas les erreurs : si la lecture échoue, le programme s'arrête, même avec un `.on('error')` en bout de chaîne. `pipeline()`, présent dès Node 10.0, réunit toutes les erreurs et ferme les flux. Il laisse quand même un fichier de sortie vide. Les exemples du livre emploient `.pipe()`, on les laisse ainsi ; la règle vaut pour le code nouveau.

```js
'use strict';

const {createReadStream, createWriteStream} = require('fs');
const {createGzip} = require('zlib');
const {join} = require('path');
const {tmpdir} = require('os');
const {promisify} = require('util');
const pipeline = promisify(require('stream').pipeline);

const output = join(tmpdir(), `copie-${process.pid}.gz`);

pipeline(
  createReadStream(process.execPath, {end: 1023}),
  createGzip(),
  createWriteStream(output)
).then(() => console.log('Compressé')).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
```

## Transformer

Un générateur `async function*` ne passe pas dans `pipeline()` sous Node 10. Écrire un `Transform` :

```js
'use strict';

const {PassThrough, Transform, pipeline} = require('stream');

const uppercase = new Transform({
  transform (chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  }
});

const input = new PassThrough();

pipeline(input, uppercase, process.stdout, (error) => {
  if (error) {
    console.error(error.message);
  }
});

input.end('bonjour\n'); // BONJOUR
```

Un morceau peut couper un caractère accentué en deux. Pour du texte, appeler `setEncoding('utf8')` sur la source ou réunir les morceaux avec `Buffer.concat()` avant de convertir.

## Lire en entier

```js
'use strict';

const {createReadStream} = require('fs');

const readAll = (stream) => new Promise((resolve, reject) => {
  const chunks = [];

  stream.on('data', (chunk) => chunks.push(chunk));
  stream.on('error', reject);
  stream.on('end', () => {
    resolve(Buffer.concat(chunks).toString());
  });
});

readAll(createReadStream(process.execPath, {start: 1, end: 3}))
  .then(text => console.log(text)) // ELF sous Linux
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
```

`for await (const chunk of stream)` fait de même, avec un avertissement « expérimental » avant Node 10.17.

## Ligne à ligne

L'événement `line` de `readline` marche avec toutes les versions 10. `for await` sur cette interface demande Node 10.16.

## Respecter le rythme du destinataire

Quand `write()` renvoie `false`, attendre `drain` avant d'écrire la suite, sinon la mémoire se remplit. `pipeline()` s'en charge tout seul.
