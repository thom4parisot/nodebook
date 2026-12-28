# Avant-propos, chapitres 1 et 2

[← Synthèse](README.md) · 41 constats : 2 P1, 27 P2, 12 P3

> Le récit tient, les faits non. L'avant-propos et l'historique du chapitre 1 se conservent à environ 80 %. La seconde moitié du chapitre 1 (acteurs, gouvernance) décrit un paysage disparu entre 2018 et 2022 et se réécrit. Le chapitre 2 est le plus abîmé : services en ligne fermés, éditeur recommandé arrêté, installation Homebrew inopérante et cycle de versions remplacé, soit environ les deux tiers à refaire. Idée directrice : garder ce qui explique (pourquoi Node, qui décide, comment choisir une version), déléguer à nodejs.org ce qui se périme, et dater le reste. L'avant-propos doit répondre dès la première page à la question que l'IA pose au livre : on apprend Node pour lire, vérifier et décider, même quand on n'écrit plus tout soi-même.

## Ce qui tient, à ne pas toucher

- Avant-propos : le récit personnel (2010, CouchDB, startup), l'aveu de simplicité et la phrase « déconstruire la posture d'expert et de lecteur ». C'est la voix du livre, et ce qu'une IA ne peut pas écrire à la place de l'auteur.
- Avant-propos l. 69-72 : le lectorat non développeur qui veut comprendre de quoi parlent ses collègues.
- Avant-propos l. 127-168 : les remerciements, à garder tels quels (compléter, ne pas réécrire).
- Chapitre 1, l. 44-51 : « Node.js n'est pas un langage, ni un framework, c'est un environnement d'exécution ».
- Chapitre 1, « Bref historique » (l. 128-212) : la barre de progression Flickr, Mongrel, l'eurêka V8, les vidéos de Ryan Dahl de 2009 et 2011. Récit qui tient toujours.
- Chapitre 1, « Pourquoi éviter Node.js ? » placé avant « Pourquoi choisir » : prise de position honnête, avec « Node ne résout pas les problèmes par magie ».
- Chapitre 1 : io.js, la reprise en main par la communauté et l'anecdote ayo.js/CTC, qui expliquent encore la gouvernance actuelle.
- Chapitre 2 : l'accueil des débutants (« pas nécessaire d'avoir suivi des études d'informatique »), l'aiguillage selon l'aisance avec le terminal (l. 75-78) et l'encadré sur l'histoire du terminal.
- Chapitre 2 : la distinction ordinateur de développement / serveur de production pour décider d'une mise à jour.
- Le choix de nvm comme voie principale : toujours recommandé par nodejs.org.
- Les définitions en encadré (Comet, WebSockets, terminal), l'écriture inclusive et l'indexation AsciiDoc.

## P1 — le lecteur est bloqué ou exposé

### CH01-02-01 · « Sans installation, dans un navigateur web » : les trois services présentés (et Glitch) sont fermés ou inaccessibles

`régression` · taille M · contre-vérifié, nuancé · #456, #457, #201

- **Où** : chapter-02/index.adoc:56-59, 78, 91-150, 397, 562-566 ; images runkit-playground, codenvy-*, cloud9-*, glitch-terminal.png
- **Constat** : RunKit est donné pour mort (site injoignable). Codenvy a disparu dans l'offre Red Hat/Eclipse Che. Cloud9 est fermé aux nouveaux clients depuis le 25 juillet 2024, et Glitch a cessé d'héberger des projets le 8 juillet 2025. C'est la voie que le chapitre conseille aux personnes qui n'ont jamais ouvert un terminal (l. 78).
- **À corriger dans ce constat** : Les trois services présentés sont inutilisables pour un nouveau lecteur : RunKit injoignable (signalements d'utilisateurs, pas d'annonce), Codenvy absorbé par Red Hat/Eclipse Che (fermeture probable, non datée), Cloud9 fermé aux nouveaux clients depuis le 25 juillet 2024 mais actif pour les anciens. Glitch n'est cité ici que par une capture et un index ; il est présenté au chapitre 6 (l. 127-158 et 214-218, pas seulement l. 145). À corriger : la l. 78 ne vise pas les personnes sans terminal. La l. 76 les envoie vers l'installeur, qui fonctionne ; la l. 78 dit « si rien de tout ça ne vous parle », et la l. 397 y renvoie les vieux ordinateurs. Vérifier l'accès sans compte à StackBlitz avant de l'écrire : je n'ai pas pu le confirmer.
- **Action** : Réécrire la section autour de deux services : un bac à sable sans compte (StackBlitz, Node dans le navigateur) et une machine complète (GitHub Codespaces, 120 h-cœur gratuites par mois). Supprimer les 6 captures. Décrire le type de service plutôt que son interface, pour mieux vieillir. Adapter aussi le renvoi à Glitch du chapitre 6 (l. 145).
- **Preuve** (source web) : WebSearch : fil GitHub « Runkit is dead » (community/discussions/141424) et fiche AlternativeTo « discontinued » ; blog AWS DevOps (fermeture Cloud9) ; blog.glitch.com « Important Changes are Coming to Glitch » ; docs.github.com (quota Codespaces). Pas d'annonce officielle datée trouvée pour codenvy.io ; runkit.com et codenvy.io non joignables depuis ce bac à sable (filtrage), donc à confirmer d'un clic.

### CH01-02-02 · macOS : la commande d'installation de Homebrew ne fait plus rien, et l'installation de nvm par Homebrew n'est pas prise en charge

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-02/index.adoc:189-197, 322-349, 577
- **Constat** : L'installeur Ruby de Homebrew a été retiré (404). La commande imprimée `ruby -e "$(curl -fsSL …)"` se termine alors avec le code 0 sans rien installer. De plus, le README de nvm déclare que l'installation via Homebrew « is not supported », alors que le livre la présente comme la voie facile. `brew cask install` (l. 577) est aussi une syntaxe abandonnée.
- **À corriger dans ce constat** : La commande imprimée ne peut plus installer Homebrew : soit le lien court mène à l'ancien fichier (404, code 0), soit il mène à install.sh, qui n'est pas du Ruby. `brew install nvm` marche encore (formule 0.42.0 à jour), mais nvm ne prend pas en charge cette installation et la formule le signale : écrire « non prise en charge », pas « ne marche plus ». P1 limité à la voie Homebrew : l'installeur officiel, cité en premier, et le script nvm restent valables. `brew install node@26` est correct (alias existant de `node`).
- **Action** : Remplacer par `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"` et `brew install --cask iterm2`. Supprimer l'encadré « nvm sous macOS » et `brew install nvm`. Garder `brew install node` (ou `node@26`) pour une version unique.
- **Preuve** (exécuté) : curl : Homebrew/install/HEAD/install et master/install → 404, install.sh → 200 ; la commande Ruby rejouée avec l'URL de l'ancien installeur affiche « 404 » puis sort en code 0. La cible exacte de git.io/brew-install n'a pas pu être résolue (proxy). README nvm-sh/nvm, ligne 317.

## P2 — le lecteur est trompé ou lit du périmé

### CH01-02-03 · Atom, premier éditeur recommandé, est arrêté depuis décembre 2022

`régression` · taille S · contre-vérifié, nuancé · #244, #67

- **Où** : chapter-02/index.adoc:616-696 ; images atom.png, atom-favourite.png
- **Constat** : Les dépôts d'Atom ont été archivés le 15 décembre 2022. La section (80 lignes, une quinzaine d'extensions atom.io, astuce `apm stars --install`) n'est plus applicable. La phrase sur Electron, dupliquée avec VS Code (#244), disparaît avec elle.
- **À corriger dans ce constat** : Atom, premier éditeur présenté (et non « recommandé » : le texte dit que « le meilleur logiciel sera celui qui vous plaira »), est archivé depuis le 15 décembre 2022, sans correctifs de sécurité ni registre d'extensions fiable. Section à supprimer, mais le lecteur n'est pas bloqué : P2.
- **Action** : Supprimer la section et ses deux captures. Reporter les besoins encore valables (EditorConfig, ESLint, Emmet, aperçu des couleurs) dans une courte liste « ce qu'on attend d'un éditeur », sans lien avec un produit. Citer Pulsar en une ligne au plus.
- **Preuve** (source web) : raw.githubusercontent.com/atom/atom/master/README.md : « Atom and all repositories under Atom will be archived on December 15, 2022 » ; 19 lignes contenant atom.io dans le chapitre.

### CH01-02-06 · Correctifs de sécurité et versions mineures : deux affirmations fausses

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-02/index.adoc:825-828, 866-873
- **Constat** : Le texte dit que les failles sont corrigées par le troisième chiffre. Or 17 des 92 versions de sécurité publiées depuis Node 14 sont des mineures (26.15.0 et 24.24.0 le 7 décembre 2026, par exemple). Il annonce aussi « une petite dizaine » de mineures par an, alors que Node 10 et Node 24 en ont eu 16 chacune en 12 mois.
- **À corriger dans ce constat** : 17 des 92 versions de sécurité publiées depuis Node 14 sont des mineures. Une ligne majeure reçoit 12 à 16 mineures dans ses 12 premiers mois (15 pour Node 10, 24 et 26), soit un peu plus d'une par mois, et non « une petite dizaine » par an.
- **Action** : Reformuler : un correctif de sécurité peut arriver dans un patch ou une mineure, on met à jour dans sa ligne majeure sans regarder quel chiffre bouge. Remplacer la fréquence par « une à deux par mois ». Retirer « pas d'action immédiate requise » pour les mineures de sécurité.
- **Preuve** (exécuté) : Analyse de https://nodejs.org/dist/index.json (champ security, comptage des mineures sur 12 mois).

### CH01-02-08 · nvm pour Windows : deux des trois alternatives sont abandonnées, la troisième a déménagé

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-02/index.adoc:168-181, 357-358
- **Constat** : `nvmw` annonce « no longer maintained » et `nodist` illustre encore Node 5. `nvm-windows` est passé sous l'organisation nvm-windows/nvm, avec une version 2 réécrite. Le texte affirme qu'il « ne demande pas de privilège système particulier », alors que la documentation v1 réclame une console administrateur.
- **À corriger dans ce constat** : nvmw est abandonné, nodist paraît à l'arrêt (exemples Node 5, sans annonce), nvm-windows a déménagé vers nvm-windows/nvm. La phrase « ne demande pas de privilège système particulier » est fausse pour la v1, mais redevient vraie avec la v2 : la garder en précisant « à partir de la version 2 ». Le guide Microsoft pointe encore vers l'ancien dépôt coreybutler.
- **Action** : Ne garder que nvm-windows (nouvelle adresse) et fnm (`winget install Schniz.fnm`), qui a la même syntaxe sur les trois systèmes. Supprimer nvmw et nodist. Corriger la phrase sur les privilèges après essai de la v2 sous Windows. Le renvoi `<<nvm,nvm-windows>>` (l. 357) doit pointer vers `nvm-windows`.
- **Preuve** (source web) : README bruts de hakobera/nvmw, nullivex/nodist, coreybutler/nvm-windows (l. 72, 129, 197) et nvm-windows/nvm (v2.1.0).

### CH01-02-19 · « Ce sont les versions stables recommandées en 2026 » s'affiche à propos de Node v10 et npm v6

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : docs/tip-versions.adoc:6 (inclus par chapter-02/index.adoc:44)
- **Constat** : L'année vient de l'attribut `{docyear}`, calculé au build, alors que les versions sont écrites en dur. Chaque reconstruction rajeunit donc une information périmée : 2022 sur le site en ligne, 2026 avec un build d'aujourd'hui.
- **À corriger dans ce constat** : `{docyear}` est l'année de modification du fichier sur le disque, donc en pratique celle du clone sur l'intégration continue : tout déploiement depuis un clone neuf rajeunit l'information. L'encart est inclus dans huit pages (chapitres 2 et 4 à 9, annexe A), pas seulement au chapitre 2. L'action proposée est bonne.
- **Action** : Remplacer `{docyear}` par une date de vérification écrite à la main (« vérifié avec Node 26.15 en janvier 2027 »), à côté des attributs de version.
- **Preuve** (exécuté) : HTML généré sous Node 26 : « Ce sont les versions stables recommandées en 2026 » ; apprendre-nodejs.fr/v1/chapter-02/ : « … en 2022 ».

### CH01-02-23 · Gouvernance : Node.js Foundation, Board et Community Committee n'existent plus sous cette forme

`régression` · taille S · contre-vérifié, confirmé · #370

- **Où** : chapter-01/index.adoc:477-491, 583-634
- **Constat** : La Node.js Foundation et la JS Foundation ont fusionné en OpenJS Foundation en mars 2019. Le Community Committee a été dissous et ses initiatives reprises par le TSC. La charte du TSC se modifie désormais avec l'accord du Cross Project Council, et l'appartenance à une même entreprise y est limitée à un quart des votants. Les dépôts CTC et board sont des vestiges.
- **Action** : Réécrire la section au présent : OpenJS Foundation (Linux Foundation), conseil d'administration, CPC, TSC, collaborateurs, triage. Garder la Node.js Foundation comme épisode historique (2015-2019). Mettre à jour les URL (openjsf.org, branches `main`) et supprimer foundation.nodejs.org et nodejs/board.
- **Preuve** (source web) : Charte du TSC et GOVERNANCE.md (nodejs/TSC, nodejs/node) ; README de nodejs/community-committee : « This Committee is Retired » ; communiqué linuxfoundation.org du 12/03/2019.

### CH01-02-24 · Joyent n'est plus propriétaire de la marque Node.js, ni un acteur de l'écosystème

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-01/index.adoc:348-393, 608-609
- **Constat** : Le texte dit que Joyent « reste propriétaire de la marque et de son logo ». Les marques ont été transférées à l'OpenJS Foundation en février 2022. Samsung a annoncé le rachat de Joyent en juin 2016, donc avant la parution du livre, et l'activité Triton/SmartOS est passée à MNX Solutions en 2022.
- **Action** : Corriger la propriété de la marque et passer la section au passé en deux paragraphes. Fusionner Joyent, io.js et Nodejitsu dans une partie « Les années fondatrices », pour réserver « L'écosystème des acteurs » à ceux d'aujourd'hui.
- **Preuve** (source web) : nodejs.org/en/blog/announcements/nodejs-trademarks-transferred-to-openjs-foundation (14/02/2022) ; tritondatacenter.com « A New Chapter Begins » (11/04/2022) et Fortune (16/06/2016) via WebSearch.

### CH01-02-25 · npm, Inc. est présentée comme indépendante : elle appartient à GitHub (Microsoft) depuis 2020

`régression` · taille S · contre-vérifié, confirmé · #470, #377

- **Où** : chapter-01/index.adoc:397-399, 424-445, 495-531
- **Constat** : La section s'arrête à la levée de fonds de 2014. GitHub a racheté npm en 2020. Les enjeux actuels manquent : registre privé d'une seule entreprise, licenciements de 2019 (#377), et chaîne d'approvisionnement attaquée puis durcie.
- **Action** : Compléter : rachat, conséquence (langage, registre, hébergement de code et éditeur dominant chez un même acteur). Réduire Nodejitsu et #scalenpm à un paragraphe, en gardant leur leçon sur la fragilité d'un commun privé. Renvoyer au chapitre 5 pour yarn, pnpm et les registres alternatifs.
- **Preuve** (source web) : Issues #470 et #377 ; WebSearch : annonce GitHub du rachat (2020, « over 1.3 million packages »).

### CH01-02-26 · Node Security Platform : service fermé, décrit au présent ; raconter plutôt les « affaires npm »

`régression` · taille S · contre-vérifié, confirmé · #413

- **Où** : chapter-01/index.adoc:534-558
- **Constat** : La plate-forme a été absorbée par npm en 2018 et remplacée par `npm audit`, mais le texte dit encore que « le projet met à disposition des services ». Rien sur les attaques marquantes : left-pad, event-stream (#413), puis le ver Shai-Hulud de septembre 2025 et la réponse de GitHub (plus de 500 paquets retirés).
- **Action** : Remplacer la section par « Sécurité de l'écosystème » : trois affaires en trois paragraphes, puis les parades (audit, 2FA, publication de confiance). Signaler que npm 12 n'exécute plus par défaut les scripts d'installation des dépendances ; Node 26 livre npm 11, qui avertit seulement. Détails au chapitre 5.
- **Preuve** (source web) : WebSearch : github.blog « Our plan for a more secure npm supply chain », github.blog/changelog 2026-06-09 (npm v12), socket.dev/blog/npm-12. La fermeture de NSP au profit de `npm audit` relève de la connaissance générale.

### CH01-02-27 · « WebSockets sera probablement rendu obsolète par HTTP/2 » : prédiction démentie

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-01/index.adoc:82-93
- **Constat** : HTTP/2 n'a pas remplacé WebSocket. Le protocole est toujours utilisé et Node fournit depuis la version 22 un client `WebSocket` natif et stable. La phrase contredit aussi le chapitre 9, qui enseigne WebSocket.
- **Action** : Supprimer la prédiction. Écrire que WebSocket cohabite avec HTTP/2 et HTTP/3, qu'un client est intégré à Node, et renvoyer au chapitre 9. Corriger au passage « maintient une connexion HTTP active » : HTTP ne sert qu'à l'ouverture de la connexion.
- **Preuve** (exécuté) : `node -e 'console.log(typeof WebSocket)'` sous v26.15.1 → function ; doc/api/globals.md : WebSocket « No longer experimental » en v22.4.0.

### CH01-02-28 · Le bytecode est confondu avec le langage machine

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-01/index.adoc:112-122
- **Constat** : « Cette dernière traduit le programme en langage machine (_bytecode_) » : le bytecode est justement un code intermédiaire, que V8 interprète avant de compiler en langage machine les parties les plus utilisées. L'erreur est au cœur de la définition de Node.
- **Action** : Réécrire en trois temps : V8 transforme le JavaScript en bytecode, l'interprète, puis compile en langage machine ce qui s'exécute souvent. Un petit schéma (code → V8 → API Node/libuv → système) servirait mieux que le paragraphe.
- **Preuve** (connaissance générale, non vérifiée) : Lecture du passage ; fonctionnement de V8 (interpréteur puis compilateurs) connu, non revérifié en ligne.

### CH01-02-04 · Cycle de vie de Node : la section est à réécrire, le modèle pair/impair disparaît avec Node 27

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-02/index.adoc:883-950 (dont 894, 912-918, 920-921, 934-942) ; images/schedule.png
- **Constat** : Le texte décrit deux majeures par an, des versions impaires jetables, puis 18 mois de LTS et 12 de maintenance. Node 26 est la dernière ligne de ce type (depuis Node 12 : 12 mois actifs + 18 de maintenance ; fin de vie le 30 avril 2029). À partir de 27 : une majeure par an en avril, canal Alpha d'octobre à mars, 6 mois Current, puis LTS de 30 mois pour toutes les versions, soit 36 mois de support. Le numéro suit l'année (27 en 2027). Le schéma local couvre octobre 2017 à octobre 2019 et son lien `schedule.png` est mort.
- **Action** : Réécrire « Versions majeures » et « Comprendre le cycle de vie produit » sur ce modèle, avec un court encadré historique pour l'ancien. Conseil au lecteur : rester sur une LTS, Alpha réservée aux auteurs de modules et à l'intégration continue. Régénérer l'image depuis schedule.svg ou schedule.json au moment du build.
- **Preuve** (source web) : nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule (mis à jour le 10 mars 2026) ; README et schedule.json de nodejs/Release (27.x : alpha 2026-10-28, current 2027-04-22, LTS 2027-10-20, fin 2030-04-30) ; schedule.png → 404, schedule.svg → 200.

### CH01-02-07 · nvm : dépôt, version et exemples à actualiser, et choix du gestionnaire à reposer

`Node 26` · taille S · contre-vérifié, confirmé · #435

- **Où** : chapter-02/index.adoc:6-10, 152-256, 319-320
- **Constat** : Le livre installe nvm v0.33.11 depuis creationix/nvm ; le projet vit dans nvm-sh/nvm, en v0.42.0. Avec Node 26, la « version précédente » pertinente est 24 (LTS), pas 25 (fin de vie). La page de téléchargement de Node recommande nvm, fnm (aussi sous Windows) et Docker. Volta (#435) est officiellement « unmaintained » depuis novembre 2025 et renvoie vers mise. Corepack n'est plus livré depuis Node 25.
- **Action** : Mettre à jour l'URL, `nvmVersion`, `nodePrevVersion: v24` et la sortie de `nvm ls`. Ajouter le fichier `.nvmrc`, `nvm install --lts` et un encadré « fnm : même usage, macOS/Linux/Windows ». Ne pas ajouter Volta. Signaler l'absence de Corepack au chapitre 5.
- **Preuve** (exécuté) : Installation de nvm v0.42.0 puis `nvm install 26`, `24`, `ls`, `alias default 26` exécutés avec succès ; README nvm-sh et volta-cli ; constants.json de nodejs/nodejs.org ; bin/ de v26.15.1 = node, npm, npx.

### CH01-02-09 · Debian, Ubuntu, RHEL : distributions périmées et commande RHEL incomplète

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-02/index.adoc:258-292
- **Constat** : Le texte cite Debian jessie, Ubuntu 12.04 et CentOS. NodeSource publie désormais un dépôt unique `nodistro`, pour amd64 et arm64 seulement avec Node 26 ; Node 26 exige glibc 2.28 et un noyau 4.18. La partie RHEL configure le dépôt mais oublie l'installation de `nodejs`. Le paquet Debian 13 fournit Node 20 (fin de vie), celui d'Ubuntu 26.04 Node 22.
- **Action** : Réécrire avec `setup_26.x` téléchargé, lu, puis exécuté avec `sudo -E bash`. Ajouter `sudo dnf install -y nodejs` pour RHEL, remplacer CentOS par AlmaLinux/Rocky, et illustrer la « vieille version » avec Debian 13. Signaler `libatomic1` à installer sur les systèmes minimaux (requis depuis Node 25).
- **Preuve** (source web) : nodesource/distributions : setup_26.x deb et rpm → 200, « Only amd64, arm64 are supported » (l. 78-80) ; BUILDING.md v26.15.1 ; packages.debian.org/trixie/nodejs (20.19.2) et packages.ubuntu.com resolute (22.22.1) via WebSearch.

### CH01-02-11 · Raspberry Pi : plus de binaires ARMv6 ni ARMv7, et ce n'est pas un microcontrôleur

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-02/index.adoc:402-428
- **Constat** : Le livre promet des binaires ARMv6/7/8. Les derniers officiels sont 11.15.0 pour ARMv6 et 23.11.1 pour ARMv7 ; ARMv7 est « expérimental » depuis Node 24 et NodeSource refuse armhf. Un Pi 1, un Zero, ou un Pi 3 en système 32 bits ne peut donc plus suivre. Le Raspberry Pi est qualifié de « microcontrôleur » (texte et index), alors que c'est un nano-ordinateur sous Linux. Raspbian s'appelle Raspberry Pi OS.
- **À corriger dans ce constat** : Constat exact. Remplacer le test `uname -m` par `dpkg --print-architecture` (attendu : `arm64`) ou `getconf LONG_BIT` (attendu : 64). Préciser que les builds non officiels ARMv6 s'arrêtent à Node 23.
- **Action** : Limiter la section aux Pi 3 et suivants sous Raspberry Pi OS 64 bits, avec un test `uname -m` = `aarch64`. Ajouter `sudo` à `tar` et `ln`. Corriger le vocabulaire et les entrées d'index. Orienter les Pi 32 bits vers un remplacement du système ou une version figée, en le disant clairement.
- **Preuve** (exécuté) : index.json de nodejs.org/dist (dernières versions avec linux-armv6l / armv7l) ; SHASUMS256 de v26.15.1 (linux-arm64 présent, armv7l absent) ; tableau des plateformes de BUILDING.md v26.15.1.

### CH01-02-12 · Compiler depuis les sources : prérequis dépassés, options http/2 et Intl sans objet

`Node 26` · taille XS · contre-vérifié, confirmé · #367, #358

- **Où** : chapter-02/index.adoc:430-461
- **Constat** : GCC ≥ 4.9 et Python ≥ 2.6 sont devenus GCC ≥ 13.2 ou Clang ≥ 19.1 et un Python 3 maintenu, avec environ 8 Go de RAM pour `make -j4` et Rust pour activer Temporal. Le module http2 ne demande aucune option de compilation, et n'en demandait déjà pas en v10 (#367). Les langues sont complètes par défaut dans les binaires officiels : Node 10 affichait « December », Node 26 affiche « décembre » (#358).
- **Action** : Actualiser les prérequis en renvoyant à BUILDING.md (branche `main`). Retirer http/2 et Intl des motifs de compilation. Présenter la compilation comme un cas rare, en annexe ou en encadré.
- **Preuve** (exécuté) : BUILDING.md v26.15.1 ; configure en v10.9.0 et v26.15.1 : seules options nghttp2 partagées ou débogage ; exécution d'Intl.DateTimeFormat('fr') avec les deux binaires (icu_small true, puis false).

### CH01-02-13 · Images Docker : variantes inexistantes pour Node 26 et lien d'installation obsolète

`Node 26` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-02/index.adoc:463-516, 798-799
- **Constat** : Changer la variable `{v}` produirait `node:26-wheezy`, qui n'existe pas. Les bases sont trixie (par défaut), bookworm et Alpine 3.24/3.25, plus les variantes `-slim`. Yarn n'est plus inclus depuis l'image 26. docker.com/community-edition n'est plus la page d'installation.
- **Action** : Réécrire la liste : `node:26`, `node:26-slim`, `node:26-alpine` (musl : prudence avec les modules compilés), `node:26-bookworm`, et citer l'étiquette `lts`. Pointer vers https://docs.docker.com/get-started/get-docker/. Tester les deux commandes `docker run` avant publication.
- **Preuve** (source web) : versions.json et README de nodejs/docker-node (« Yarn v1 is not bundled … as of Node.js 26.0.0 ») ; étiquettes lues sur hub.docker.com/_/node. Commandes docker non exécutées ici.

### CH01-02-14 · Windows : version minimale, winget, WSL et terminal à remettre à niveau

`Node 26` · taille S · contre-vérifié, confirmé · #447, #305

- **Où** : chapter-02/index.adoc:351-400, 581-586 ; images windows-node-installer, windows-node-menu, windows-terminal.png
- **Constat** : « Pas compatible avec les versions antérieures à Vista » : Node 26 demande Windows 10 ou Server 2016 au minimum, et n'a plus de version 32 bits (dernière : 22.x). winget et WSL 2 sont absents, comme le guide Microsoft (#447). Les captures datent de Windows 10.
- **Action** : Corriger l'encadré, ajouter `winget install OpenJS.NodeJS.LTS`, un paragraphe « Windows natif ou WSL » appuyé sur le guide Microsoft, et Windows Terminal comme terminal recommandé. Refaire les captures sous Windows 11 ou les retirer. Prévoir l'erreur PowerShell classique « l'exécution de scripts est désactivée » avec `npm`.
- **Preuve** (source web) : BUILDING.md v26.15.1 ; SHASUMS256 v26.15.1 (win-x64 et win-arm64 seulement) ; guide Microsoft « nodejs-on-windows » (recommande le natif aux débutants, WSL sinon). Identifiant winget et erreur PowerShell : connaissance, non testés.

### CH01-02-16 · WebStorm, Visual Studio IDE et VS Code : informations commerciales, extensions et captures datées

`maintenance` · taille S · contre-vérifié, confirmé

- **Où** : chapter-02/index.adoc:698-778 ; images visual-studio-code, webstorm, visual-studio.png
- **Constat** : WebStorm est gratuit pour un usage non commercial depuis le 24 octobre 2024 (avec statistiques d'usage imposées), alors que le livre le dit « payant » et vante Bower, AMD et Karma. NTVS n'est plus une extension à installer mais une charge de travail de Visual Studio. Les captures ont été prises en 2018-2019.
- **Action** : Corriger la licence WebStorm et retirer Bower/AMD. Réduire Visual Studio IDE à deux phrases, l'outil n'étant pas destiné aux débutants Node. Refaire la capture VS Code sur un exemple actuel du livre et vérifier l'URL du tutoriel Node.
- **Preuve** (source web) : WebSearch : blog.jetbrains.com (24/10/2024) et page tarifs WebStorm ; README de microsoft/nodejstools (« Node.js development workload ») ; captures ouvertes, dernier commit du dossier images : 2019-05-06.

### CH01-02-22 · Se tenir informé des failles : une source morte, un outil utile manquant

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-02/index.adoc:830-853
- **Constat** : @nodesecurity était le compte de la Node Security Platform, fermée depuis son rachat. Le groupe de travail security-wg est devenu une « Security Team » qui précise ne pas traiter les signalements de failles (c'est le rôle du TSC). La liste nodejs-sec et le fil RSS restent actifs.
- **À corriger dans ce constat** : Remplacer « une source morte » par « un compte lié à un service fermé en septembre 2018 (état du compte non vérifié) ». Le reste est exact. is-my-node-vulnerable n'a pas été republié depuis novembre 2024 : le tester sous Node 26 avant de le recommander.
- **Action** : Retirer le compte Twitter et corriger l'encadré. Ajouter `npx is-my-node-vulnerable`, qui répond directement à la question du lecteur, et la page nodejs.org/en/about/eol.
- **Preuve** (source web) : README de nodejs/security-wg ; feed/vulnerability.xml → 200, dernière entrée le 17/12/2026 ; `npm view is-my-node-vulnerable` → 1.6.1. L'état du compte Twitter n'a pas été vérifié.

### CH01-02-37 · Avant-propos : deux promesses qui ne sont plus tenues

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : foreword/preamble.adoc:53-54, 119 ; docs/baseline.adoc:1
- **Constat** : « Tous les exemples sont réels et fonctionnent dans votre terminal » et « actualisé en permanence » : le dernier commit date de 2022, et 66 des 383 exemples sortent en erreur sous Node 26. Une partie est voulue, ou due au réseau et aux dépendances, mais pas tout. La baseline annonce « plus de 500 exemples ».
- **À corriger dans ce constat** : « Actualisé en permanence » est faux depuis février 2022. « Tous les exemples fonctionnent dans votre terminal » n'a jamais été exact : une partie vise le navigateur ou illustre une erreur. Node 26 n'est presque pas en cause : une seule vraie régression relevée, restify. La mention « plus de 500 exemples » est dans docs/description.adoc:1 et README.md:7, pas dans docs/baseline.adoc.
- **Action** : Conditionner la promesse au tri des exemples, puis l'écrire de façon vérifiable : « testés à chaque publication avec Node 26, dernière vérification le … ». Recompter les exemples (451 fichiers dans les dossiers examples, 383 scripts exécutés) et ajuster la baseline.
- **Preuve** (exécuté) : results/ex26.json : 383 fichiers, 270 en succès, 66 en erreur, 47 expirés (surtout des serveurs, dont c'est le comportement normal) ; Node 10 sans réseau : 74 en erreur.

### CH01-02-40 · Le bandeau de chaque page invite à acheter un livre papier annoncé indisponible

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : docs/web-header.adoc:1-16 (inclus par l'avant-propos et les chapitres 1 et 2)
- **Constat** : La page auteur d'Eyrolles indique la version papier « Indisponible définitivement » ; seule l'édition numérique reste vendue (12,99 €). Le bandeau envoie vers Amazon et les librairies. Il décrit aussi l'édition 2018 (Node 10), différente du texte qui sera mis à jour.
- **À corriger dans ce constat** : Localisation à corriger : le bandeau est dans toutes les pages, pas seulement l'avant-propos et les chapitres 1 et 2. Formuler « l'éditeur annonce le papier définitivement indisponible, la version numérique reste en vente » : proposer le lien numérique plutôt que de tout retirer.
- **Action** : Vérifier auprès d'Eyrolles l'état du stock et des droits, dont dépend une nouvelle édition. Adapter le bandeau : distinguer l'édition 2018 du texte en ligne, garder Open Collective, retirer les liens papier si l'arrêt est confirmé. Même correction dans le README.
- **Preuve** (source web) : WebSearch : extraits de eyrolles.com (fiche 9782212139938 « Indisponible », page auteur « Indisponible définitivement », parution 06/12/2018). Site non joignable d'ici, à confirmer.

### CH01-02-17 · Choisir un éditeur, c'est aussi choisir la place de l'assistant

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-02/index.adoc:536-566, 593-614
- **Constat** : Le chapitre présente l'éditeur comme un confort d'écriture (couleurs, autocomplétion). Les éditeurs actuels (VS Code, Cursor, Zed 1.0…) intègrent des agents qui écrivent le code, et d'autres agents vivent dans le terminal. Le lecteur les aura activés avant d'ouvrir le livre ; le texte n'en dit rien.
- **Action** : Ajouter une section « Travailler avec un assistant » : le configurer pour apprendre (explications demandées, complétion automatique coupée pendant les exercices), lire et exécuter ce qu'il propose, limiter ses droits et ses secrets. Parler de catégories (complétion, conversation, agent) plutôt que de marques.
- **Preuve** (source web) : Lecture intégrale du chapitre : aucune mention de l'IA. WebSearch : enquête Stack Overflow 2026 (65,9 % utilisent un assistant ou agent, 6,6 % lui font confiance pour une décision importante) ; comparatifs de 2026 sur Cursor, Windsurf et Zed.

### CH01-02-18 · Chapitre 2 : un parcours court d'abord, les recettes par système ensuite

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-02/index.adoc:65-534
- **Constat** : Le lecteur traverse huit recettes d'installation avant la première vérification (`node --version`, l. 528), et le terminal n'est défini qu'à la ligne 536, après une vingtaine de commandes. Ce sont ces recettes qui ont vieilli le plus vite, alors que nodejs.org/fr/download génère aujourd'hui la commande adaptée à chaque système.
- **Action** : Réordonner : 1) ce qu'est un terminal, 2) une seule voie d'installation par système avec vérification immédiate, 3) garder Node à jour, 4) variantes (Docker, Raspberry Pi, compilation) en référence. Expliquer `curl … | bash` et l'habitude de lire un script avant de l'exécuter : le réflexe sert aussi face à une commande proposée par une IA.
- **Preuve** (lu dans le dépôt) : Lecture intégrale ; snippets de nodejs/nodejs.org (nvm, fnm, brew, docker, n) générés selon le système.

### CH01-02-31 · Deno et Bun : écrire la section « Et si Node avait un concurrent ? »

`philosophie` · taille M · non contre-vérifié · #368, #153

- **Où** : chapter-01/index.adoc, à insérer après 345 ou après 531
- **Constat** : Le chapitre ignore les concurrents. Deno a été créé par Ryan Dahl, héros du chapitre. Le 9 octobre 2026 il a annoncé que l'équipe rejoint Cloudflare, avec encore un an de maintenance du runtime. Bun a été racheté par Anthropic en décembre 2025. Node, porté par une fondation, a repris une partie de leurs idées (TypeScript, tests, permissions).
- **Action** : Écrire une à deux pages sur ce fil : io.js puis Deno et Bun ont poussé Node à évoluer, et la gouvernance explique sa durée. Répondre à #153 : ce que le livre enseigne (modules, HTTP, flux, npm) reste valable ailleurs. Dater chaque fait et relire l'annonce de Deno à la source avant publication.
- **Preuve** (source web) : WebSearch : couverture concordante de l'annonce Deno/Cloudflare (tech-insider.org, itdaily.com, Wikipédia, message de Ryan Dahl sur X) ; bun.com/blog/bun-joins-anthropic. deno.com non joignable d'ici.

### CH01-02-32 · « Pourquoi éviter / pourquoi choisir Node » : arguments de 2018 à refonder

`philosophie` · taille M · non contre-vérifié · #391

- **Où** : chapter-01/index.adoc:234-346
- **Constat** : Le chapitre défend surtout les entrées-sorties non bloquantes et l'outillage front-end. Il manque ce qui distingue Node 26 : TypeScript exécuté directement, `fetch`, `WebSocket`, tests, surveillance de fichiers, SQLite et Temporal intégrés, permissions. Le machine learning est cité seulement comme contre-indication, alors que JavaScript sert aussi à appeler des modèles et à construire des agents.
- **Action** : Garder la structure et le ton (« Node ne résout pas les problèmes par magie »). Remplacer les arguments par : moins de dépendances, standards du Web communs au navigateur, versions LTS prévisibles. Nuancer l'IA : entraîner un modèle reste le domaine de Python, l'utiliser se fait très bien en Node.
- **Preuve** (exécuté) : Exécution sous v26.15.1 : fichier .ts lancé sans option, `fetch`, `WebSocket`, `Temporal`, `node:sqlite`, `node:test` présents, options --watch, --test, --permission, --env-file ; docs v26.15.1 : typage retiré « Stable », permissions « Stable », sqlite « Release candidate ».

### CH01-02-38 · Avant-propos : redire pourquoi apprendre Node quand une IA écrit le code

`philosophie` · taille M · non contre-vérifié

- **Où** : foreword/preamble.adoc:37-72, 51-59 ; docs/description.adoc
- **Constat** : Le livre promet de « façonner votre propre outillage » et de « déconstruire la posture d'expert ». Une IA générative produit désormais cet outillage en une phrase, et devient elle-même la voix d'expert. La question que se posera le lecteur (« à quoi bon ? ») n'a pas de réponse. Les trois profils visés datent d'avant ce changement.
- **Action** : Réécrire « Pourquoi ce livre ? » autour de trois capacités : lire, vérifier, décider. On apprend par l'exemple pour juger ce qu'un outil propose, pas pour taper plus vite. Ajouter un quatrième profil : les personnes qui font générer du code Node et veulent le comprendre. Conserver le lectorat non développeur (l. 69-72), plus actuel que jamais.
- **Preuve** (lu dans le dépôt) : Lecture intégrale de l'avant-propos ; docs/interviews.md (attentes : comprendre, se remettre à niveau, déployer) ; enquête Stack Overflow 2026 via WebSearch (48 % se fient à une IA si la vérification est facile).

### CH01-02-39 · Annoncer un pacte de lecture : que faire avec l'IA pendant les exercices

`philosophie` · taille S · non contre-vérifié

- **Où** : foreword/preamble.adoc:74-125
- **Constat** : « Structure de l'ouvrage » décrit les chapitres mais pas la manière de travailler. Le lecteur a un assistant ouvert à côté ; sans consigne, il lui fera faire les exemples et perdra le bénéfice de l'apprentissage par la pratique. Le livre peut aussi être lu par un agent, à la demande du lecteur.
- **Action** : Ajouter une demi-page : prédire le résultat avant d'exécuter, modifier l'exemple soi-même, puis demander à l'IA d'expliquer ou de critiquer, et vérifier avec Node. Indiquer où trouver la version texte du livre pour l'assistant (sources AsciiDoc, licence CC BY-NC-SA). Reprendre ce rituel dans tous les chapitres.
- **Preuve** (lu dans le dépôt) : Lecture de l'avant-propos et de docs/tip-examples.adoc : seule consigne actuelle, « amusez-vous à les modifier en parallèle de votre lecture ».

## P3 — confort et maintenance

### CH01-02-15 · Prérequis macOS absents, et fin annoncée du support des Mac Intel

`Node 26` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-02/index.adoc:311-349
- **Constat** : Rien n'indique la version minimale de macOS. Node 26 demande macOS 13.5 ; les Mac Intel sont en « Tier 2 » jusqu'à début 2028 et l'archive macOS x64 n'est déjà plus proposée pour Node 27 alpha. Un lecteur sur un vieux Mac ne comprendra pas l'échec.
- **À corriger dans ce constat** : Information à ajouter, pas une erreur : macOS 13.5 minimum pour Node 26. Pour les Mac Intel, écrire « support réduit, statut expérimental annoncé pour début 2028 » plutôt que « fin du support » : l'archive x64 disparaît en 27 alpha, mais un .pkg y est toujours listé. À fusionner dans le tableau de compatibilité avec CH01-02-09, 11 et 14.
- **Action** : Ajouter un seul tableau « Node 26 fonctionne-t-il chez moi ? » (macOS, Windows, Linux glibc/musl, ARM) au début de « Installer Node.js », avec la voie de repli pour chaque cas non couvert. Il remplace les remarques dispersées.
- **Preuve** (source web) : BUILDING.md v26.15.1 (macOS ≥ 13.5, note 8) ; index.json : osx-x64-tar présent en 26.15.1, absent en 27.0.0-alpha.0.4.0 ; constants.json du site nodejs.org (macOS x64 « &lt; 27 »).

### CH01-02-05 · La liste récapitulative du cycle de vie s'affiche en un seul paragraphe (PR 423 prête)

`maintenance` · taille XS · contre-vérifié, nuancé · #423

- **Où** : chapter-02/index.adoc:932-942
- **Constat** : Les tirets imbriqués ne sont pas interprétés par AsciiDoc : le site en ligne et le build actuel affichent « - Les versions impaires (…) - sont développées pendant neuf mois ; - ne sont pas… » au fil du texte. La PR 423 corrige la syntaxe avec `*` et `**`.
- **À corriger dans ce constat** : La liste s'affiche en un paragraphe, mais reste lisible : confort de lecture (P3). La PR 423 ne corrige que la syntaxe et conserve un contenu périmé (18 mois de LTS puis 12 de maintenance). La fusionner seule n'a d'intérêt que si la réécriture de CH01-02-04 tarde ; sinon, reprendre sa syntaxe et créditer son auteur.
- **Action** : Fusionner la PR 423 telle quelle si une version corrective sort avant la réécriture. Sinon, la fermer en créditant son auteur et reprendre sa syntaxe dans la nouvelle section (CH01-02-04).
- **Preuve** (exécuté) : HTML généré sous Node 26 et https://apprendre-nodejs.fr/v1/chapter-02/ ; `git apply --check` du diff de la PR sur le fichier actuel : s'applique.

### CH01-02-10 · « Distributions Linux : les autres » : commandes et classement erronés

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-02/index.adoc:294-309
- **Constat** : Fedora utilise `dnf` et non `yum`. FreeBSD et OpenBSD ne sont pas des distributions Linux, et `pkg install` n'existe pas sous OpenBSD (`pkg_add node`). Le lien nodejs.org/fr/download/package-manager redirige vers la page de téléchargement générale.
- **Action** : Réduire à Fedora (`sudo dnf install nodejs`), Arch (`sudo pacman -S nodejs npm`), Gentoo et Alpine (`apk add nodejs npm`). Déplacer les BSD dans une phrase à part, statut « expérimental » pour FreeBSD. Pointer vers https://nodejs.org/fr/download.
- **Preuve** (connaissance générale, non vérifiée) : curl : package-manager → 200 sur /fr/download après redirection ; BUILDING.md v26.15.1 (FreeBSD « Experimental ») ; commandes de paquets connues, non rejouées.

### CH01-02-20 · Attributs de version recopiés dans les dix chapitres

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-01/index.adoc:4-7 ; chapter-02/index.adoc:4-10 ; en-têtes des chapitres 3 à 9 et de l'annexe A ; chapter-01 et 02/package.json (engines)
- **Constat** : `nodeCurrentVersion` et `npmCurrentVersion` sont définis dans 10 fichiers, `nodeV` dans deux, `v` dans deux. `engines` demande encore `^10.0.0`. Passer à Node 26 impose autant de modifications manuelles, avec un risque d'incohérence.
- **Action** : Créer un fichier commun (par exemple docs/versions.adoc) inclus par tous les chapitres. Valeurs : v26, npm v11, 26.15.1, précédente v24, suivante 27, nvm v0.42.0. Mettre `engines` à `>=26`. À faire en premier, c'est ce qui rend les autres mises à jour peu coûteuses.
- **Preuve** (lu dans le dépôt) : grep des attributs dans tous les .adoc du dépôt ; lecture des deux package.json.

### CH01-02-21 · Six renvois internes mènent nulle part

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-01/index.adoc:69, 556, 557 ; chapter-02/index.adoc:77, 582, 857
- **Constat** : Ces ancres n'existent pas : `chapter-09#websockets`, `chapter-04#security`, `chapter-06#security` (deux fois ; les vraies sont `security.node` et `security.npm`), `#docker` (la vraie est `install-docker`) et `#windows` (aucune).
- **À corriger dans ce constat** : Cinq renvois cassés, pas six : ch. 1 l. 69, 556, 557 ; ch. 2 l. 77, 857. Pour le premier, viser l'ancre existante `io-websocket` (ch. 9, l. 1143) au lieu d'en créer une nouvelle.
- **Action** : Corriger les cibles et ajouter `[[websockets]]` au chapitre 9 (l. 1144) et `[[install-windows]]` au chapitre 2 (l. 351). Pour le chapitre 4, viser `node-version` ou retirer le renvoi. Ajouter au build une vérification des ancres.
- **Preuve** (exécuté) : Script comparant les href internes et les id du HTML généré ; grep des ancres dans les sources.

### CH01-02-29 · Encadré Rhino : Google Apps Script l'a abandonné, les outils cités sont dépassés

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-01/index.adoc:57-62, 95-110
- **Constat** : L'encadré « Cas d'utilisation modernes de Rhino » s'appuie sur Apps Script : Google a déprécié Rhino en février 2025 et les scripts restants ne s'exécutent plus depuis le 31 janvier 2026, au profit de V8. YUI Compressor et UglifyJS ne sont plus des références. Rhino, lui, est toujours publié (1.9.1).
- **Action** : Raccourcir à deux phrases : Rhino existe toujours pour Java, et même Google est passé à V8, le moteur de Node. Lien vers github.com/mozilla/rhino. Retirer YUI, Closure et UglifyJS.
- **Preuve** (source web) : WebSearch : developers.google.com/apps-script/sunset ; README brut de mozilla/rhino (« current release is Rhino 1.9.1 »).

### CH01-02-30 · Chiffres de 2018 présentés comme actuels

`maintenance` · taille XS · contre-vérifié, nuancé · #369

- **Où** : chapter-01/index.adoc:6-7, 214-216 ; docs/description.adoc
- **Constat** : « En 2018 (…) plus de 2 000 contributeurs et plus de 782 000 modules ». npm ne publie plus de total officiel ; les estimations de 2026 vont de 4,3 à 6 millions selon la méthode. La description du livre dit aussi « En 2018 » et JavaScript « le plus populaire du monde selon GitHub » ; TypeScript est premier depuis août 2025 et JavaScript troisième en 2026.
- **À corriger dans ce constat** : Chiffres explicitement datés de 2018, à actualiser pour une nouvelle édition (confort). Seule affirmation non datée et aujourd'hui fausse : JavaScript « le langage le plus populaire du monde selon GitHub » (docs/description.adoc:13-14) ; TypeScript est premier, JavaScript troisième.
- **Action** : Écrire « plusieurs millions de modules » avec source et date, et ajouter qu'un grand nombre n'est pas un signe de qualité. Corriger la description. Fermer #369 ou en faire une note : la page nodejs.org/metrics répond toujours, mais son contenu n'a pas été relu.
- **Preuve** (source web) : WebSearch : socket.dev/glossary/npm-registry (4,3 M, 30/10/2026), safeguard.sh citant ecosyste.ms (6,0 M, 23/10/2026), github.blog Octoverse 2025, TechRepublic sur Octoverse 2026. Nombre de contributeurs non vérifié.

### CH01-02-35 · Adresses à rafraîchir et liens à contrôler

`maintenance` · taille S · non contre-vérifié

- **Où** : chapter-01/index.adoc:58, 66, 100, 370, 405-406, 481, 484, 508, 529, 537-539, 598, 610, 630-633 ; chapter-02/index.adoc:166, 377, 461, 507, 579-580, 625, 705-719, 754, 764, 778
- **Constat** : PyPI a changé d'adresse (pypi.org), plusieurs liens sont en http, et les liens GitHub visent `master`. D'autres hôtes, probablement morts, n'ont pas pu être testés d'ici : ape-project.org, foundation.nodejs.org, collabprojects.linuxfoundation.org, nodesecurity.io, gnometerminator.blogspot.com.
- **Action** : Passer en https et sur `main` (ou `HEAD`), corriger PyPI, puis lancer un vérificateur de liens depuis un réseau non filtré. Pour les sites disparus, pointer vers web.archive.org ou retirer le lien. Ajouter ce contrôle à l'intégration continue.
- **Preuve** (exécuté) : curl sur les 111 URL extraites, pour les hôtes accessibles : nodejs.org, thom4.net, apprendre-nodejs.fr et gist répondent ; les autres sont bloqués par le proxy, ce qui ne prouve rien.

### CH01-02-36 · Coquilles et une comparaison inexacte

`maintenance` · taille XS · non contre-vérifié

- **Où** : chapter-02/index.adoc:101, 164, 442, 505 ; chapter-02/images/nodejs-downloads.png
- **Constat** : « prise en main :_RunKit » : espace manquante, et le tiret bas s'affiche en ligne. « etc.. » en double. Le module s'écrit `http2`, pas `http/2`. `virtualenv` isole des bibliothèques Python ; l'équivalent de nvm est `pyenv`. L'image nodejs-downloads.png n'est utilisée nulle part.
- **Action** : Corriger ces quatre points et supprimer l'image orpheline.
- **Preuve** (exécuté) : HTML en ligne : « prise en main :_RunKit, Codenvy et Cloud9. » et « etc.. » ; grep des noms d'images dans les deux chapitres.

### CH01-02-41 · Repères personnels et entreprises citées à relire par l'auteur

`maintenance` · taille XS · non contre-vérifié

- **Où** : foreword/preamble.adoc:30-35, 44, 129 ; docs/biography.adoc:1-15
- **Constat** : La liste d'entreprises (« Yahoo!, Flickr ou encore Twitter ») date de l'adoption des années 2010 ; Twitter s'appelle X. Elle sert de preuve de sérieux, ce dont Node n'a plus besoin. La biographie renvoie à dtc innovation et à la BBC, sans date de fin ni activité récente.
- **Action** : Remplacer la liste par une phrase sur l'usage actuel de Node (serveurs, outillage, agents en ligne de commande), ou la dater explicitement. Demander à l'auteur de relire sa biographie et d'ajouter un court avant-propos à la nouvelle édition, en conservant celui de 2018.
- **Preuve** (lu dans le dépôt) : Lecture des deux fichiers ; thom4.net montre une activité en 2026 (Journées du Logiciel Libre) mais rien n'y confirme ou infirme les affiliations citées.

### CH01-02-33 · Où va Node, et comment son équipe encadre l'IA : deux compléments à la gouvernance

`philosophie` · taille S · non contre-vérifié · #362

- **Où** : chapter-01/index.adoc:561-634
- **Constat** : Le lecteur ne sait pas où suivre la direction du projet (#362), alors que Node publie ses priorités techniques et ses initiatives stratégiques. En 2026, le projet a aussi débattu publiquement des contributions générées par IA, puis adopté une règle : usage permis, à déclarer, avec obligation de comprendre et de vérifier ; interdit sur les « good first issues », réservées à l'apprentissage humain.
- **Action** : Ajouter « Suivre la direction du projet » (technical-priorities.md, strategic-initiatives.md, TC39, V8). Ajouter un encadré sur la politique IA de Node : c'est l'exemple le plus parlant pour la thèse du livre, on répond du code qu'on n'a pas écrit soi-même.
- **Preuve** (source web) : nodejs/node main : doc/contributing/ai-guidelines.md, strategic-initiatives.md, technical-priorities.md lus ; WebSearch : PR nodejs/node#62105 et TSC#1831.

### CH01-02-34 · Une chronologie datée et sourcée, lisible par une personne comme par un agent

`philosophie` · taille S · non contre-vérifié · #420

- **Où** : chapter-01/index.adoc:128-232, 348-531
- **Constat** : Les dates sont dispersées dans le récit (2009, 0.6.3, io.js, v4) et s'arrêtent à 2018. L'issue #420 demandait une frise pour les 10 ans ; Node en a 17. Un agent qui cite le livre ne peut pas distinguer un fait encore vrai d'un fait périmé.
- **Action** : Ajouter un tableau AsciiDoc « date, événement, source » : 2009, npm 2010, io.js 2014, v4 et fondation 2015, OpenJS 2019, npm/GitHub 2020, marque 2022, TypeScript stable 2025, nouveau calendrier 2026, Node 27. Indiquer sa date de vérification. Le texte pourra s'y référer sans répéter les dates.
- **Preuve** (lu dans le dépôt) : Lecture intégrale du chapitre ; issue #420 ; dates vérifiées dans les constats 04, 23, 24, 31.

## Ce qui n'a pas pu être vérifié

Réseau filtré : runkit.com, codenvy.io, git.io, deno.com, eyrolles.com, foundation.nodejs.org et la plupart des liens externes n'ont pas pu être ouverts ; leur état repose sur des sources secondaires ou reste à vérifier. Les vidéos YouTube n'ont pas été lues (seule leur identification a été recoupée). Les installations macOS, Windows et Raspberry Pi, les commandes Docker et la compilation n'ont pas été exécutées ; seul nvm sous Linux l'a été. Les annonces Deno/Cloudflare n'ont pas été lues à la source. Le nombre actuel de contributeurs de Node n'a pas été établi. Deux captures seulement ont été ouvertes (schedule.png et visual-studio-code.png). Les issues transversales #424 (modules compilés) et celle du 14 mai 2018 qui porte les libellés de tous les chapitres relèvent plutôt des chapitres 4 et 5 ou de l'outillage.
