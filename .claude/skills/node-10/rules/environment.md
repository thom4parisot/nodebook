# Configuration et secrets

Node 10 ne lit pas de fichier `.env`. Les variables viennent du terminal ou de l'hébergeur :

```bash
PORT=8080 node server.js          # macOS et Linux
set "PORT=8080" && node server.js # invite de commandes de Windows
```

Signaler la différence au lecteur : la forme `VAR=valeur commande` échoue dans l'invite de commandes de Windows, tout comme `$npm_package_config_port` dans un script npm.

## Lire et vérifier au démarrage

Une variable est toujours une chaîne : `'false'` et `'0'` sont vrais dans une condition. Convertir une seule fois, au même endroit, et s'arrêter tout de suite si une valeur manque :

```js
'use strict';

const required = (name, env = process.env) => {
  if (!env[name]) {
    throw new Error(`Variable manquante : ${name}`);
  }

  return env[name];
};

const {PORT = '3000', PRETTY} = process.env;

const config = {
  port: Number(PORT),
  pretty: PRETTY === 'true',
  secret: required('SECRET', {SECRET: 'pour la démonstration'})
};

if (!Number.isInteger(config.port) || config.port <= 0) {
  throw new Error(`PORT invalide : ${PORT}`);
}

console.log(config.port, config.pretty); // 3000 false
```

## Une variable par usage

`NODE_ENV` mélange journalisation, sécurité et performance. La régler sur `production` reste utile, car Express et React la lisent. Pour ses propres réglages, préférer un nom explicite, comme `LOG_LEVEL`.

## Secrets

Jamais dans le dépôt, ni dans un exemple recopiable, ni dans les messages affichés. Un secret poussé une fois est compromis : le révoquer d'abord, le retirer ensuite.
