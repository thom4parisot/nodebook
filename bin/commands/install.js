'use strict';

const {spawn} = require('child_process');
const {list,dir} = require('./chapters.js');

const DEFAULTS_OPEN = {
  stdio: 'inherit',
  env: process.env,
  shell: true
};

const run = (command, chapter) => new Promise((resolve, reject) => {
  const cwd = dir(chapter);

  spawn(command, Object.assign({}, {cwd}, DEFAULTS_OPEN))
    .on('close', (code) => resolve({chapter, code}))
    .on('error', (err) => reject(err));
});

const report = (results) => {
  const failures = results.filter(({code}) => code !== 0);

  if (failures.length) {
    const names = failures.map(({chapter}) => chapter).join(', ');
    console.error(`🚨 L'installation a échoué : ${names}.`);
    process.exitCode = 1;
  }
};

module.exports = {
  command: 'install <chapter|all>',
  desc: 'Installe les dépendances d\'un chapitre.',
  builder: (yargs) => {
    return yargs
      .positional('chapter', {
        type: 'string',
        choices: ['all'].concat(list),
      });
  },
  handler: (args) => {
    const {chapter} = args;

    return Promise.resolve('npm install --no-package-lock --no-audit')
      // take advantage of npm ci during continuous integration
      // SEE http://blog.npmjs.org/post/171556855892
      .then(command => process.env.CI ? 'npm ci' : command)
      .then(command => run.bind(null, command))
      .then(command => {
        return Promise.all((chapter === 'all' ? list : [chapter]).map(command));
      })
      .then(report);
  }
};
