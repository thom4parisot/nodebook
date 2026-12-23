'use strict';

// Liste les renvois du livre construit qui ne mènent nulle part.
// Usage : node renvois.js [dossier]   (par défaut : dist)

const fs = require('fs');
const {dirname, join, relative, resolve} = require('path');

const ROOT = resolve(process.argv[2] || 'dist');
// adresses externes et haut de page, que le navigateur connaît
const EXTERNAL = /^([a-z]+:|\/\/|#?$|#top$)/;

/**
 * @param {string} dir
 * @returns {string[]}
 */
const findPages = (dir) => {
  return fs.readdirSync(dir).reduce((pages, name) => {
    const path = join(dir, name);

    if (fs.statSync(path).isDirectory()) {
      return pages.concat(findPages(path));
    }

    return name.endsWith('.html') ? pages.concat(path) : pages;
  }, []);
};

/**
 * @param {string} html
 * @param {RegExp} pattern expression avec le drapeau g et un groupe
 * @returns {string[]}
 */
const findAll = (html, pattern) => {
  const values = [];
  html.replace(pattern, (_, value) => values.push(value));

  return values;
};

const pages = new Map(findPages(ROOT).map(path => {
  const html = fs.readFileSync(path, 'utf8');

  return [path, {
    ids: new Set(findAll(html, /\s(?:id|name)="([^"]+)"/g)),
    links: findAll(html, /<a\s[^>]*?href="([^"]*)"/g)
  }];
}));

/**
 * @param {string} page
 * @param {string} link
 * @returns {boolean}
 */
const isBroken = (page, link) => {
  const [file, id] = link.split('#');
  let target = file ? resolve(dirname(page), file) : page;

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = join(target, 'index.html');
  }

  if (!pages.has(target)) {
    return !fs.existsSync(target);
  }

  return Boolean(id) && !pages.get(target).ids.has(decodeURIComponent(id));
};

let count = 0;

pages.forEach(({links}, page) => {
  links
    .filter(link => !EXTERNAL.test(link) && isBroken(page, link))
    .forEach(link => {
      count++;
      console.log('%s : %s', relative(ROOT, page), link);
    });
});

console.error('%d page(s), %d renvoi(s) cassé(s)', pages.size, count);
process.exitCode = count || !pages.size ? 1 : 0;
