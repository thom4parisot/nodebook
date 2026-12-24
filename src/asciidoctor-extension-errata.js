'use strict';

/**
 * Errata, sur le principe de l'index.
 *
 * - `errata:[phrase]` se place après le passage corrigé.
 *   Sur le web, c'est une note ; pour le papier, une entrée d'index.
 * - `errata:papier[phrase]` ne sort que dans l'index du papier.
 *
 * L'index s'ajoute tout seul à la fin du livre papier.
 */

const INDEX_NAME = 'Errata';
const INDEX_TITLE = 'Index des errata';

const isPaper = (doc) => doc.getBackend() !== 'html5';

/**
 * Retire les balises, car une entrée d'index ODT est un attribut.
 *
 * @param {string} text
 * @returns {string}
 */
const toAttribute = (text) => {
  return text.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;');
};

/**
 * @param {Object} doc
 * @returns {string}
 */
const chapterOf = (doc) => {
  const appendix = doc.getAttribute('appendix-number');
  const chapter = doc.getAttribute('chapter-number');

  return appendix
    ? `${doc.getAttribute('appendix-caption')} ${appendix}`
    : `${doc.getAttribute('chapter-label')} ${chapter}`;
};

const mark = (level, text) => {
  return `<text:user-index-mark text:index-name="${INDEX_NAME}" text:outline-level="${level}" text:string-value="${toAttribute(text)}"/>`;
};

/**
 * Une entrée, rangée sous le nom de son chapitre.
 *
 * @type {Object<string, function(string, string, boolean): string>}
 */
const ENTRIES = {
  docbook5: (text, chapter) => `<indexterm type="errata">
<primary>${chapter}</primary><secondary>${text}</secondary>
</indexterm>`,
  // \u2060, invisible, sépare les deux marques : au même endroit,
  // LibreOffice classe la phrase avant son chapitre
  odt: (text, chapter, isFirst) => (isFirst ? mark(1, chapter) + '\u2060' : '') + mark(2, text),
};

/**
 * L'index, et la balise de fin avant laquelle il se place.
 *
 * @type {Object<string, {before: string, content: string}>}
 */
const INDEXES = {
  docbook5: {
    before: '</book>',
    content: `<index type="errata">
<title>${INDEX_TITLE}</title>
</index>`,
  },
  // comme la table des matières, il se remplit dans LibreOffice :
  // Outils > Actualiser > Tous les index
  odt: {
    before: '</office:text>',
    // ChapitreNumero, même vide, commence une nouvelle page
    // \u2060 garde le numéro de page sur la même ligne que la fin de la phrase
    content: `<text:p text:style-name="ChapitreNumero"/>
<text:user-index text:name="${INDEX_TITLE}" text:protected="true">
<text:user-index-source text:index-name="${INDEX_NAME}" text:use-index-marks="true">
<text:index-title-template text:style-name="ChapitreTitre">${INDEX_TITLE}</text:index-title-template>
<text:user-index-entry-template text:outline-level="1" text:style-name="Contents_20_2">
<text:index-entry-text/>
</text:user-index-entry-template>
<text:user-index-entry-template text:outline-level="2" text:style-name="Errata">
<text:index-entry-text/>
<text:index-entry-tab-stop style:type="right" style:leader-char="."/>
<text:index-entry-span>\u2060</text:index-entry-span>
<text:index-entry-page-number/>
</text:user-index-entry-template>
</text:user-index-source>
<text:index-body>
<text:index-title text:name="${INDEX_TITLE}_Head">
<text:p text:style-name="ChapitreTitre">${INDEX_TITLE}</text:p>
</text:index-title>
</text:index-body>
</text:user-index>`,
  },
};

/**
 * La note s'ouvre avec l'API Popover, sans JavaScript.
 *
 * @param {string} text
 * @param {number} number
 * @returns {string}
 */
const toNote = (text, number) => {
  const id = `errata-${number}`;

  return `<button type="button" class="errata-ref" popovertarget="${id}" aria-label="Errata ${number}">${number}</button>`
    + `<span popover id="${id}" class="errata" role="note">`
    + `<button type="button" class="errata-close" popovertarget="${id}" popovertargetaction="hide" aria-label="Fermer">×</button>`
    + `<strong>${number}. Errata</strong> ${text}</span>`;
};

module.exports = function ErrataExtension () {
  const counters = new WeakMap();
  const chapters = new WeakMap();

  this.inlineMacro('errata', function () {
    this.match(/errata:(papier)?\[(.*?[^\\])\]/);
    this.parseContentAs('text');
    this.process((parent, target, {text}) => {
      const doc = parent.getDocument();
      const number = (counters.get(doc) || 0) + 1;
      const inline = (content) => this.createInline(parent, 'quoted', content, {type: 'unquoted'});

      if (target === 'papier' && !isPaper(doc)) {
        return inline('');
      }

      counters.set(doc, number);

      if (isPaper(doc)) {
        const chapter = chapterOf(doc);
        const isFirst = chapters.get(doc) !== chapter;
        chapters.set(doc, chapter);

        return inline(ENTRIES[doc.getBackend()](text, chapter, isFirst));
      }

      return inline(toNote(text, number));
    });
  });

  this.postprocessor(function () {
    this.process((doc, output) => {
      if (!counters.has(doc) || !isPaper(doc)) {
        return output;
      }

      const {before, content} = INDEXES[doc.getBackend()];

      return output.replace(before, () => `${content}\n${before}`);
    });
  });
};
