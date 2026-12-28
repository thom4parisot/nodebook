'use strict';

/**
 * Convertisseur HTML5 d'Asciidoctor, complété pour la RGAA 5.
 * https://rgaa5.accessibilite.numerique.gouv.fr/rgaa/web/
 *
 * Il garde le HTML d'origine et ne reprend que ses balises :
 * les classes et les identifiants ne changent pas.
 */

const {readFileSync} = require('fs');
const {join} = require('path');

/** Nom des encadrés dont l'émoji n'est suivi d'aucun titre */
const ADMONITIONS = {
  caution: 'Attention',
  important: 'Important',
  note: 'Remarque',
  tip: 'Astuce',
  warning: 'Avertissement',
};

/** Première cellule d'une ligne, si elle n'est pas vide */
const FIRST_CELL = /(<tr>\n)<td (class="tableblock[^>]*>(?:(?!<\/td>).)+)<\/td>/gs;

/** Une adresse longue se coupe après un point plutôt qu'au milieu d'un mot */
const breakable = html => html
  .replace(/>[^<]+/g, text => text.replace(/\w\.(?=\w{3})/g, '$&<wbr>'));

/** @param {string} html */
const toText = html => html
  .replace(/<[^>]+>/g, '')
  .replace(/"/g, '&quot;');

/** 5.7 : un tableau de mise en forme se déclare comme tel */
const presentation = html => html
  .replace('<table>', '<table role="presentation">');

/**
 * Réserve la place d'une image PNG, pour que le texte ne bouge pas quand elle arrive.
 *
 * @param {string} html
 * @param {Object} node
 */
const reserve = (html, node) => {
  const target = node.getAttribute('target');

  if (!target.endsWith('.png')) {
    return html;
  }

  const png = readFileSync(join(node.getDocument().getBaseDir(), target));

  return html.replace('<img ', `$&style="aspect-ratio: ${png.readUInt32BE(16)} / ${png.readUInt32BE(20)}" `);
};

/** @type {Object<string, function(string, Object): string>} */
const FILTERS = {
  /** 9.2 : zones principales de la page */
  document: html => html
    .replace('<div id="header"', '$& role="banner"')
    .replace('<div id="toc"', '$& role="navigation" aria-labelledby="toctitle"')
    .replace('<div id="content"', '$& role="main"'),

  /** 13.6 : l'émoji est masqué si un titre le suit, nommé sinon */
  admonition: (html, node) => presentation(html).replace(
    '<td class="icon">\n<div class="title"',
    node.hasTitle()
      ? '$& aria-hidden="true"'
      : `$& role="img" aria-label="${ADMONITIONS[node.getAttribute('name')]}"`
  ),

  /** seules les listes horizontales produisent un tableau */
  dlist: presentation,

  /** 1.7 : une image et sa légende forment un tout */
  image: (html, node) => node.hasTitle()
    ? reserve(html, node)
      .replace(/^<div/, '<figure')
      .replace(/<div (class="title">.*)<\/div>\n<\/div>$/, '<figcaption $1</figcaption>\n</figure>')
    : reserve(html, node),

  table: html => {
    // sans en-tête, c'est une mise en colonnes : 5.7, et 5.8 pour la légende
    if (!html.includes('<thead>')) {
      return html
        .replace(/(<table )([^>]*>)\n<caption( class="title">.*?)<\/caption>/, '<div$3</div>\n$1$2')
        .replace('<table ', '$&role="presentation" ');
    }

    const endOfHead = html.indexOf('</thead>');

    // 5.5 et 5.6 : la première cellule de chaque ligne en est l'en-tête
    return html.slice(0, endOfHead)
      .replace(/<th ([^>]*)><\/th>/g, '<td $1></td>')
      .replace(/<th /g, '$&scope="col" ')
      + html.slice(endOfHead).replace(FIRST_CELL, (_, row, cell) =>
        `${row}<th scope="row" ${breakable(cell)}</th>`);
  },

  /** 2.1 : titre du cadre ; 10.1 : pas d'attribut de présentation */
  video: (html, node) => html
    .replace('<iframe', `$& title="Vidéo : ${toText(node.getTitle() || '')}"`)
    .replace(' frameborder="0"', '')
    .replace(/(<video[^>]*?) width="[^"]*"/, '$1'),
};

/** @param {Object} asciidoctor */
module.exports.register = function register (asciidoctor) {
  // une classe et non un objet : le convertisseur d'origine mémorise les
  // renvois du document, il en faut donc un nouveau à chaque page
  class AccessibleConverter {
    constructor () {
      this.html5 = asciidoctor.Html5Converter.create();
    }

    convert (node, transform) {
      const {[transform || node.getNodeName()]:filter} = FILTERS;
      const html = this.html5.convert(node, transform);

      return filter ? filter(html, node) : html;
    }
  }

  asciidoctor.ConverterFactory.register(AccessibleConverter, ['html5']);
};
