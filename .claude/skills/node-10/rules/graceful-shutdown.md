# Arrêt propre d'un serveur

L'hébergeur envoie `SIGTERM`, puis tue le processus quelques secondes après. `server.close()` refuse les nouvelles connexions, mais attend la fin de celles qui restent ouvertes par `keep-alive`. `closeIdleConnections()` n'existe pas sous Node 10 : demander la fermeture à chaque réponse, et garder un délai maximum.

```js
'use strict';

const http = require('http');

let isClosing = false;

const server = http.createServer((request, response) => {
  if (isClosing) {
    response.setHeader('Connection', 'close');
  }

  response.end('Bonjour\n');
});

const shutdown = (signal) => {
  if (isClosing) {
    return;
  }

  isClosing = true;
  console.error('%s reçu, arrêt en cours', signal);

  // le délai ne doit pas retenir le processus à lui seul
  setTimeout(() => process.exit(1), 10000).unref();

  server.close(() => {
    // fermer ici la base de données et les autres connexions
    console.error('Serveur arrêté');
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// pour la démonstration
server.listen(0, () => process.kill(process.pid, 'SIGTERM'));
```

- Écouter `SIGINT` retire l'arrêt par défaut de `Ctrl+C` : le gestionnaire doit vraiment arrêter le programme.
- Laisser le processus finir seul plutôt que d'appeler `process.exit(0)` : s'il ne se termine pas, une ressource est restée ouverte (voir [testing.md](testing.md)).
- Windows n'envoie pas `SIGTERM`. Le signaler au lecteur si l'exemple en dépend.
