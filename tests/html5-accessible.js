'use strict';

const test = require('blue-tape');
const asciidoctor = require('@asciidoctor/core')();
const {register} = require('../src/asciidoctor-html5-accessible.js');

register(asciidoctor);

const toHTML = (source, options) => asciidoctor.convert(
  source,
  Object.assign({doctype: 'book', attributes: ['toc=left']}, options)
);
const count = (html, pattern) => (html.match(pattern) || []).length;

test('RGAA 9.2 : zones principales de la page', async t => {
  const html = toHTML('= Titre\n\n== Section\n\nTexte', {standalone: true});

  ['banner', 'navigation', 'main'].forEach(role => {
    t.equal(count(html, new RegExp(`role="${role}"`, 'g')), 1, role);
  });
  t.ok(html.includes('aria-labelledby="toctitle"'));
});

test('RGAA 5.5 et 5.6 : en-têtes de colonne et de ligne', async t => {
  const html = toHTML('[options="header"]\n|===\n| | A | B\n| un | 1 | 2\n| | 3 | 4\n|===');

  t.equal(count(html, /<th scope="col" [^>]*>[AB]</g), 2);
  t.equal(count(html, /<th scope="row" /g), 1);
  t.equal(count(html, /<th [^>]*><\/th>/g), 0, 'pas d\'en-tête vide');
  t.equal(count(html, /<td /g), 6, 'les autres cellules restent');
  t.equal(count(html, /<t[dh] /g), count(html, /<\/t[dh]>/g));
});

test('les adresses des en-têtes de ligne se coupent après un point', async t => {
  const html = toHTML('[options="header"]\n|===\n| A | B\n| https://www.example.com[www.example.com], Node.js | b.example\n|===');

  t.ok(html.includes('href="https://www.example.com"'), 'lien intact');
  t.ok(html.includes('>www.<wbr>example.<wbr>com</a>, Node.js</'));
  t.ok(html.includes('>b.example</'), 'autres cellules intactes');
});

test('RGAA 5.7 : un encadré dans une cellule garde son rôle', async t => {
  const html = toHTML('[cols="1,1a",options="header"]\n|===\n| A | B\n| un\n|\nNOTE: Texte\n|===');

  t.equal(count(html, /<table role="presentation">/g), 1);
  t.equal(count(html, /<th scope="row" /g), 1);
  t.ok(html.includes('Texte'));
});

test('RGAA 5.7 et 5.8 : tableaux de mise en forme', async t => {
  const html = toHTML('.Légende\n|===\n| un | deux\n|===');

  t.ok(html.includes('<div class="title">'));
  t.notOk(html.includes('<caption'));
  t.ok(html.includes('role="presentation"'));

  t.ok(toHTML('[horizontal]\nclé:: valeur').includes('<table role="presentation">'));
});

test('RGAA 13.6 : émoji des encadrés', async t => {
  const attributes = ['note-caption=💬'];

  t.ok(toHTML('NOTE: Texte', {attributes})
    .includes('<div class="title" role="img" aria-label="Remarque">💬'));
  t.ok(toHTML('.Titre\nNOTE: Texte', {attributes})
    .includes('<div class="title" aria-hidden="true">💬'));
});

test('RGAA 1.7 : légende des images', async t => {
  const html = toHTML('.Une _légende_\nimage::cover.png["Un, deux",link="/b",width="50%"]');

  t.ok(/<figure class="imageblock">\n<div class="content">[^]*<\/figcaption>\n<\/figure>/.test(html));
  t.ok(/<figcaption class="title">.*Une <em>légende<\/em><\/figcaption>/.test(html));
  t.ok(html.includes('alt="Un, deux"'));
  t.equal(count(html, /<div/g), count(html, /<\/div>/g));

  t.notOk(toHTML('image::cover.png[]').includes('<figure'), 'pas de figure sans légende');
});

test('la place d\'une image est réservée avant son chargement', async t => {
  t.ok(toHTML('image::cover.png[]').includes('style="aspect-ratio: 800 / 765"'));
  t.throws(() => toHTML('image::absente.png[]'), /absente\.png/, 'une image absente arrête la construction');
});

test('RGAA 2.1 et 10.1 : vidéos', async t => {
  const youtube = toHTML('.Une _démo_ "directe"\nvideo::abc[youtube]');

  t.ok(youtube.includes('title="Vidéo : Une démo &quot;directe&quot;"'));
  t.notOk(youtube.includes('frameborder'));
  t.notOk(toHTML('video::a.mp4[width="70%"]').includes('width='));
});

test('les renvois sont résolus dans chaque document', async t => {
  const page = id => `== Renvoi\n\n<<${id}>>\n\n[[${id}]]\n== Cible ${id}`;

  ['un', 'deux'].forEach(id => {
    t.ok(toHTML(page(id)).includes(`<a href="#${id}">Cible ${id}</a>`), id);
  });
});
