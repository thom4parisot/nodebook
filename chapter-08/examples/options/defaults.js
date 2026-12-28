'use strict';

const parse = require('minimist');
const options = {default: {country: 'FR'}};       // <1>

const args = parse(process.argv.slice(2), options);
console.log(args);
