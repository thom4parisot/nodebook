'use strict';

// un bloc coloré est échappé après nous, et Asciidoctor y pose déjà les numéros de légende
const isPlain = (b) => !b.hasSubstitution('highlight');
const index = (blocks, block) => blocks.findIndex(el => el === block);

module.exports = function bash$Extension () {
  this.treeProcessor(function(){
    this.process(doc => {
      if (doc.backend !== 'html5') {
        return doc;
      }

      doc.findBy({ context: 'listing' }, isPlain).forEach(block => {
        const {parent} = block;
        const dollar_regexp = /^(\$+) (.+)$/;

        let isModified = false;

        // une fois « specialcharacters » retiré, plus rien n'échappe le texte à notre place
        const lines = block.lines.map(raw => {
          const line = block.hasSubstitution('specialcharacters')
            ? block.$sub_specialchars(raw)
            : raw;

          return line
            .replace(dollar_regexp, (match, dollar, command) => {
              isModified = true;
              return `<span data-bash-subs="${dollar}"></span>${command}`;
            })
            .replace(/^(&gt;|>) /, () => {
              isModified = true;
              return '<span data-bash-subs=">"></span>';
            })
            .replace(/# (?:&lt;|<)(\d+)(?:&gt;|>)$/, (match, id) => {
              isModified = true;
              return ` <span data-bash-conum="${id}"></span>`;
            });
        });

        if (isModified) {
          const blockIndex = index(parent.getBlocks(), block);

          block.lines = lines;
          block.removeSubstitution('specialcharacters');

          parent.blocks[blockIndex] = block;
        }
      });
    });
  });
};
