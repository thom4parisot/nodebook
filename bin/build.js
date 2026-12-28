'use strict'

const pkg = require('../package.json');
const {join, posix: {dirname, relative}} = require('path');
const ora = require('ora');
const asciidoctor = require('@asciidoctor/core')();
const runnerExtension = require('asciidoctor-extension-interactive-runner');
const microtypoExtension = require('../src/asciidoctor-microtypography-french.js');
const bash$Extension = require('../src/asciidoctor-extension-bash-dollar.js');
const externalLinksAttributes = require('../src/asciidoctor-external-links-attributes.js');
const prismExtension = require('asciidoctor-prism-extension');
const MDNExtension = require('../src/asciidoctor-extension-mdn.js');
const hashScroll = require('../src/asciidoctor-toc-hash-scroll.js');
const accessibleConverter = require('../src/asciidoctor-html5-accessible.js');
const styles = require('../src/asciidoctor-opendocument-styles.js');
const memoryLogger = asciidoctor.MemoryLogger.create();
// 0 = debug, 1 = info (renvois sans cible), 2 = warn, 3 = error
memoryLogger.level = 1;

require('asciidoctor-converter-opendocument')(asciidoctor, {styles});
require('@asciidoctor/docbook-converter')();

var DEFAULT_ATTRIBUTES = [
  'toc=left',
  'toclevels=4',
  'webfonts!',
  'revdate!',
  'nofooter',
  'stylesheet=book.css',
  'linkcss',
  'copycss!',
  'linkattrs',
  'lang=fr',
  'env=ci',
  'hide-uri-scheme',
  'experimental',
  'idprefix',
  'source-highlighter=prism',
  'prism-languages=apacheconf,bash,docker,http,ini,json,jsx,less,markdown,nginx,properties,sass,scss,typescript,tsx,yaml',
  `book-module=${pkg.name}`,
  `book-module-version=${pkg.version}`,
  'toc-title=Table des matières',
  'chapter-label=Chapitre',
  'appendix-caption=Annexe',
  'last-update-label=Dernière mise à jour',
  'example-caption=Exemple',
  'caution-caption=⚠️',
  'important-caption=‼️',
  'note-caption=💬',
  'tip-caption=💡',
  'warning-caption=🚨',
  'table-caption=Tableau',
  'untitled-label=Sans titre',
  'mdn-caption-prefix=[RemarquePreTitre]#Documentation#',
  // les fichiers qui exécutent les exemples, partagés entre les chapitres
  'runner-assetsdir=../interactive-runner',
  'runner-command=$ cd $(nodebook dir {chapterId})\n$ node {file}',
  'docinfo=shared',
  `docinfodir=${join(__dirname, '..', 'src')}`,
];

const BUILD_DIR = join(__dirname, '..', 'dist');

asciidoctor.LoggerManager.setLogger(memoryLogger);
asciidoctor.SyntaxHighlighter.register('prism', prismExtension);
accessibleConverter.register(asciidoctor);
asciidoctor.Extensions.register(microtypoExtension);
asciidoctor.Extensions.register(bash$Extension);
asciidoctor.Extensions.register(externalLinksAttributes);
asciidoctor.Extensions.register(MDNExtension);
asciidoctor.Extensions.register(hashScroll);

const isError = (m) => ['ERROR', 'FATAL'].includes(m.getSeverity());

const builder = (backend, ext, attributes=DEFAULT_ATTRIBUTES) => {
  const spinner = ora({ interval: 30 });

  // le papier n'exécute pas les exemples
  if (backend === 'html5') {
    runnerExtension.register(asciidoctor.Extensions);
  }

  return (SOURCE_FILE) => {
    const destinationFile = SOURCE_FILE.replace('.adoc', ext);
    const source = `${SOURCE_FILE} (${destinationFile})`;
    // la feuille et le sommaire sont partagés entre les pages, à toute profondeur
    const rootdir = relative(dirname(SOURCE_FILE), '.') || '.';
    spinner.start(source);

    asciidoctor.convertFile(join(__dirname, '..', SOURCE_FILE), {
      to_file: join(BUILD_DIR, destinationFile),
      mkdirs: true,
      safe: 'unsafe',
      doctype: 'book',
      backend,
      attributes: [...attributes, `rootdir=${rootdir}`, `stylesdir=${rootdir}/src`],
    });

    spinner.succeed();

    const messages = memoryLogger.getMessages();
    const errors = messages.filter(isError);

    messages.forEach(message => {
      const location = message.getSourceLocation();
      const where = location
        ? join(dirname(SOURCE_FILE), location.getPath()) + ':' + location.getLineNumber()
        : SOURCE_FILE;
      const text = `${where} • ${message.getText()}`;

      isError(message) ? spinner.fail(text) : spinner.warn(text);
    });

    memoryLogger.$clear();

    return errors.length;
  }
}

module.exports = builder;

if (require.main === module) {
  const [,, BACKEND, EXTENSION, ...FILES] = process.argv;
  const build = builder(BACKEND, EXTENSION);

  FILES.forEach(file => {
    // une erreur signale du contenu perdu : la construction échoue
    if (build(file) > 0) {
      process.exitCode = 1;
    }
  });
}
