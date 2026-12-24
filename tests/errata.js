'use strict';

const test = require('blue-tape');
const asciidoctor = require('@asciidoctor/core')();
const errataExtension = require('../src/asciidoctor-extension-errata.js');
const styles = require('../src/asciidoctor-opendocument-styles.js');

require('asciidoctor-converter-opendocument')(asciidoctor, {styles});
require('@asciidoctor/docbook-converter')();

const registry = asciidoctor.Extensions.create('errata', errataExtension);

const SOURCE = `= Livre
:doctype: book
:chapter-label: Chapitre
:chapter-number: 4

== Titre

Un passage corrigé.
errata:[Lire \`a[0\\]\`, et non "b".]

Un exemple faux, avec sa phrase dans le texte.
errata:papier[L'exemple est faux.]

Un autre passage.
errata:[Lire 2, et non 4.]
`;

/**
 * @param {string} backend
 * @param {string=} source
 * @returns {string}
 */
const convert = (backend, source=SOURCE) => {
  return asciidoctor.convert(source, {
    backend,
    extension_registry: registry,
    header_footer: true,
  });
};

const count = (text, pattern) => text.split(pattern).length - 1;

test('errata : une note numérotée sur le web', async t => {
  const html = convert('html5');

  t.equal(count(html, 'class="errata-ref"'), 2);
  t.ok(html.includes('popovertarget="errata-2"'));
  t.ok(html.includes('<strong>1. Errata</strong> Lire <code>a[0]</code>, et non "b".'));
  t.notOk(html.includes('exemple est faux'));
});

test('errata : un index séparé dans les formats papier', async t => {
  const docbook = convert('docbook5');
  const odt = convert('odt');

  t.equal(count(docbook, '<indexterm type="errata">'), 3);
  t.ok(docbook.includes('<index type="errata">'));
  t.equal(count(odt, 'text:outline-level="1" text:string-value="Chapitre 4"'), 1);
  t.equal(count(odt, 'text:outline-level="2" text:string-value='), 3);
  t.ok(odt.includes('text:string-value="Lire a[0], et non &quot;b&quot;."'));
  t.ok(odt.includes('<text:user-index '));
});

test('errata : pas d\'index quand il n\'y a rien à signaler', async t => {
  const source = '= Livre\n:doctype: book\n\n== Titre\n\nTexte.\n';

  t.notOk(convert('docbook5', source).includes('<index'));
  t.notOk(convert('odt', source).includes('<text:user-index'));
});
