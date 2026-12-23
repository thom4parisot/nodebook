#!/usr/bin/env node

'use strict';

const updateNotifier = require('update-check');
const pkg = require('../package.json');
const yargs = require('yargs');

updateNotifier(pkg)
  .then(update => {
    // la 2e édition est un autre livre : on ne propose que les révisions de celui-ci
    if (update && update.latest.startsWith('1.')) {
      // sur stderr, pour ne pas perturber `cd $(nodebook dir …)`
      console.error('🙂 Une nouvelle version de \x1B[32;1mnodebook\x1B[0m est disponible.');
      console.error('👉 Tape \x1B[33;1mnpm install --global nodebook@1\x1B[0m pour l\'installer.');
    }
  })
  .catch(err => err)
  .then(() => {
    yargs
      .locale('fr')
      .scriptName('nodebook')
      .commandDir('commands')
      .usage('nodebook [command]')
      .example('nodebook install chapter-04', 'Installe les dépendances du chapitre 4')
      .example('nodebook install all', 'Installe les dépendances de tous les chapitres')
      .example('cd $(nodebook dir chapter-04)', 'Place le terminal dans le répertoire d\'exemples du chapitre 4')
      .example('cd $(nodebook dir chapter-04 --root)', 'Place le terminal dans le répertoire racine du chapitre 4')
      .demandCommand(1, '')
      .recommendCommands()
      .strict()
      .argv;
  });
