# Issues et PR ouvertes : tri proposé

[← Synthèse](README.md) · 81 issues ou PR à fermer, fusionner ou reformuler, sur 123 ouvertes. Rien n'a été modifié sur GitHub.

| n° | Proposition |
|---|---|
| #520 | PR à fusionner telle quelle, sans conflit. |
| #491 | Confirmée à la lecture. À fermer dès que la ligne 469 est corrigée (CH08A-09). |
| #490 | Confirmée par exécution. À fermer dès que la clé est corrigée dans options/defaults.js (CH08A-03). |
| #481 | À reformuler : un renommage Zeit Now vers Vercel ne suffit plus, le produit décrit (déploiement de conteneurs par `now --docker`, URL now.sh) n'existe plus. Nouveau périmètre : retirer now comme fil rouge (CH06-03) et décider si Vercel figure dans le tableau des services. |
| #475 | À reformuler : hapi n'a pas cessé d'exister. Le paquet `hapi` est déprécié, mais `@hapi/hapi` 21.4.15 a été publié le 2026-12-21 par une nouvelle équipe. Le choix de mettre fastify en avant reste valable ; hapi n'apparaît que dans la liste des lignes 1366-1372. |
| #473 | PR à fermer : elle vise Node 14, en fin de vie, sur la branche master et non v1.<br>PR Node 14 : pour le chapitre 3 elle ne change qu'un numéro de version, engines et une chaîne de base.json. À fermer au profit du passage à Node 26.<br>PR « Node.js v14 » : version en fin de vie et 48 marqueurs de conflit avec v1. À fermer après avoir extrait le brouillon « Concepts » et la section fs en promesses du chapitre 4 (CH04-42).<br>PR à fermer sans fusion : elle fait passer les attributs de v12 à v14, version en fin de vie, et se trouve en conflit avec la cible Node 26 (CH06-35). |
| #472 | Peut être fermée : Monitoshi est signalé comme abandonné par AlternativeTo et SaaSHub (dernier commit en 2020). Uptime Kuma couvre le même besoin en auto-hébergé (CH06-14). |
| #470 | À fusionner avec #377 : une seule réécriture de la section npm, Inc. |
| #466 | À reformuler : ce n'est plus un bug d'affichage. RunKit est signalé mort depuis 2025 ; l'issue devient « remplacer RunKit » (OUTIL-06). |
| #465 | PR à fusionner : trois corrections justes, sans conflit d'après GitHub. |
| #464 | PR d'une ligne (« Ils vous appartient » -> « Il »), toujours valable à la l. 1273 : à fusionner, ce qui la ferme. |
| #463 | PR à fusionner telle quelle, sans conflit. |
| #462 | Peut être fermée ou renvoyée à l'éditeur : coupons Clever Cloud de 2020 destinés au seul livre papier, validité actuelle non vérifiée. |
| #461 | pixelmatch : à fusionner avec 411, la comparaison d'images étant fournie par Playwright. |
| #459 | À reformuler : Express 5 transmet les promesses rejetées au gestionnaire d'erreur (vérifié : 500 au lieu d'un processus mort). L'issue devient « monter à Express 5, retourner les promesses et montrer le middleware d'erreur ». |
| #458 | À reformuler : elle vise pm2 v4, la version actuelle est la 7.1.4. La commande `pm2 start` est vérifiée sous Node 26 ; il reste la capture et la recommandation Windows (CH06-21). |
| #457 | Visual Studio Online est devenu GitHub Codespaces. À reformuler en « Ajouter GitHub Codespaces ». |
| #456 | « Mettre à jour Codenvy » : le service a disparu. À fermer au profit de la réécriture de la section en ligne (CH01-02-01). |
| #455 | Le module ipfs est déprécié au profit de helia. À fermer, ou à reformuler si le sujet intéresse encore l'auteur. |
| #454 | Le module dat est déprécié, « no longer supported », dernière version en janvier 2022. À fermer. |
| #451 | À reformuler et réétiqueter : l'exemple `onchange` est dans appendix-a/index.adoc:253, pas dans le chapitre 5. Le même défaut de guillemets existe au chapitre 5, l. 1242 et 1262 (npm-run-all). |
| #448 | Optionnelle : `os.constants.signals` et la documentation de process couvrent le besoin. human-signals reste publié (8.0.1), un simple lien suffit. |
| #446 | À reformuler : `fs.opendir()` n'est plus la nouveauté utile, `fs.glob()` et `readdir({recursive: true})` répondent mieux au besoin (CH04-25). |
| #442 | Déjà fait : la section « he » existe dans l'annexe A (lignes 51-63) avec son exemple. |
| #435 | Volta est déclaré non maintenu par ses auteurs (novembre 2025), qui recommandent mise. À fermer ou à reformuler en « parler de fnm ». |
| #425 | Doublon de #406 sur le fond (npm rebuild après un changement de version de Node) ; à regrouper dans #424. |
| #423 | PR applicable telle quelle, mais son contenu (pair/impair) devient faux avec Node 27. La fusionner maintenant, ou la fermer en créditant l'auteur lors de la réécriture. |
| #421 | À absorber dans la réécriture des promesses : allSettled() est disponible, une phrase et un exemple suffisent (CH03-25). |
| #420 | « Node.js a 10 ans » : à reformuler en « chronologie 2009-2027 ». |
| #419 | Largement réglée si `--env-file` est enseigné : même commande sous Windows, macOS et Linux (CH04-29).<br>À reformuler : `node --env-file` donne une réponse portable au problème des variables d'environnement sous Windows ; à traiter aux chapitres 4 et 6 (CH06-18). |
| #416 | À compléter : 7 listes touchées et non une seule (OUTIL-15), la cause est identifiée (pas de ligne vide après indexterm). |
| #413 | À élargir plutôt qu'à fermer : ajouter chalk/debug (2025), Shai-Hulud et axios (2026) à la liste left-pad / event-stream, et en faire la section décrite en CH05-17. |
| #411 | À reformuler autour de playwright ou puppeteer : resemblejs n'a pas été publié depuis juin 2023.<br>À reformuler : Playwright remplace la liste puppeteer / resemblejs et entre dans le chapitre, pas seulement en annexe. |
| #406 | À fusionner avec #425 et #424 : le message vient de node-sass, qui ne compile pas sous Node 26. Garder le besoin de fond, expliquer les modules compilés et `npm rebuild`.<br>Erreur node-sass « does not yet support your current environment » : l'exemple disparaît avec node-sass. À garder seulement comme cas général de module natif au chapitre 5. |
| #401 | À reformuler : le chapitre ne mentionne jamais let. Il faut d'abord le présenter, puis justifier const par défaut (CH03-34). |
| #397 | PR en conflit et ébauchée (51 lignes), qui décrit Travis CI. À fermer et à rouvrir comme annexe à écrire (OUTIL-30). |
| #396 | À fermer ou reformuler : gridsome et react-static datent la liste, et gatsby 5.16.2 exclut Node 26 dans ses engines (&lt;26). La demande n'a plus lieu d'être si l'annexe cesse d'être un catalogue. |
| #395 | PR en conflit, basée sur master. À fermer après avoir repris l'idée du mode d'emploi du module dans la v2. |
| #393 | À reformuler : l'article V8 de 2019 est dépassé. La cible devient dateStyle, NumberFormat en euros et RelativeTimeFormat ou ListFormat (CH03-24). |
| #390 | À reformuler : remplacer Rollup et unpkg par « modules natifs, import maps, esbuild » et ajouter la correction de l'affirmation fausse sur les variables globales (CH09-3). |
| #389 | À reformuler : « modules ES6 dans Node v12 » devient « ESM par défaut sous Node 26 » (CH04-19, 20, 40).<br>À reformuler : il ne s'agit plus d'introduire `type: module` pour Node 12 mais de passer les exemples du livre en ESM ; `npm init` écrit désormais le champ `type`. |
| #388 | À reformuler : la liste ES2019 du tweet d'origine est à remplacer par la grille de tri ES2019-2027 (CH03-21). |
| #370 | Toujours valable mais à élargir : OpenJS (2019), fin du Community Committee et transfert de la marque (2022) se traitent ensemble. |
| #369 | Données de téléchargement par pays : intérêt faible pour le propos du chapitre. À fermer sauf souhait de l'auteur. |
| #367 | Vérifié : http2 ne demande aucune option de compilation, ni en v10.9.0 ni en v26.15.1. Corriger la phrase l. 442 puis fermer. |
| #361 | À fusionner avec #405 (registres privés) et à mettre à jour : le mécanisme de jetons évoqué a changé depuis la révocation des jetons classiques en décembre 2025. |
| #360 | learnyounode n'a pas bougé depuis juin 2020 et stream-adventure depuis mars 2021. À fermer. |
| #358 | Les binaires officiels contiennent toutes les langues (vérifié sous Node 26). À fermer pour le chapitre 2 ; retirer les rappels d'installation ailleurs.<br>À fermer : Node embarque toutes les langues (icu_small vaut false sous Node 26, true sous Node 10). Il n'y a plus rien à installer, il reste à supprimer l'encadré M01 (CH03-24).<br>À fermer : les données Intl complètes sont incluses dans le binaire. Node 26 affiche « janvier » là où Node 10 affichait « January ». |
| #357 | Demande d'ajout au catalogue. Le paquet strapi est déprécié et remplacé par @strapi/strapi. À fermer si l'annexe change de forme (CH08A-43). |
| #345 | Toujours exacte, mais à fondre dans le tri de l'annexe : uglify-es est officiellement déprécié et terser 5.51.4 est actif. |
| #342 | Toujours valable : la correction tient en deux lignes du tableau 445-446 (CH07-18), sans développer davantage. |
| #333 | À reformuler : `pipeline` ne se mentionne plus, il devient l'exemple principal via node:stream/promises (CH04-27). |
| #331 | Toujours valable et simple à résoudre : ajouter le cas location: false et introduire ?? (CH03-26). |
| #329 | Ne concerne que la mise en page papier, définitivement indisponible chez Eyrolles. À fermer, sauf nouvelle édition imprimée. |
| #322 | « Parler de Rollup » : à fermer. Le besoin est couvert par import map + esbuild ; Vite 8 s'appuie sur Rolldown. Une phrase suffit dans CH09-10. |
| #319 | À actualiser : la liste a changé. Il y a 18 identifiants en double, lignes données dans OUTIL-09.<br>Toujours valable, reproduite sous Node 26 (18 avertissements, 17 identifiants). À reformuler : y joindre les 58 liens cassés et la condition inversée de bin/build.js:86 qui masque les avertissements. |
| #318 | À reformuler : la réponse courte est maintenant `npx <exécutable>`, qui utilise d'abord l'exécutable local du projet ; `./node_modules/.bin/` reste vrai. |
| #317 | Toujours valable et plus urgente que son libellé : la ligne 784 contient déjà un lien vers une section `encode-uri` qui n'existe pas. À traiter avec CH07-14 et CH07-25 (URLSearchParams encode tout seul). |
| #311 | À reformuler : node --watch et --watch-path répondent à la moitié du besoin. Reste une courte section sur fs.watch ou chokidar (CH08A-36). |
| #309 | Toujours juste, mais à absorber dans la réécriture de la section arguments avec parseArgs (CH08A-24). |
| #305 | cmder : besoin couvert aujourd'hui par Windows Terminal et WSL. À fermer après la mise à jour de la section Windows. |
| #303 | Libellé à changer : BigInt relève du chapitre 3 (types du langage), pas du chapitre 4. |
| #296 | bundlephobia : à reformuler en « mesurer le poids réel de son bundle » avec esbuild, ce qui répond à l'objection déjà notée dans l'issue. |
| #294 | À reformuler : retirer les .adoc ne gagnerait que 0,8 Mo. Ce sont les PNG de dist/ (10,6 Mo sur 22) qui pèsent. |
| #244 | La phrase dupliquée disparaît avec la suppression de la section Atom. |
| #224 | À reformuler : la question porte sur le module parallel et sur AVA. Aujourd'hui, elle devient Promise.all, worker_threads et node --test, à traiter au chapitre 4 plutôt qu'au 8. |
| #223 | À reformuler ou fermer : le passage Gandi est en commentaire dans le texte (l.307-323) et l'argument « nouvelle interface » date de 2018. À fondre dans des critères de choix d'un hébergeur (CH06-31). |
| #212 | Doublon de l'issue 404 (vérifier le type d'une valeur) : en garder une seule. |
| #201 | Glitch a cessé d'héberger des projets le 8 juillet 2025. À fermer.<br>À fermer : Glitch a cessé d'héberger des projets le 8 juillet 2025 (blog.glitch.com/post/changes-are-coming-to-glitch). |
| #198 | À reformuler : « surveillance sécurité de GitHub » s'appelle Dependabot et devrait passer avant Snyk (CH06-22). |
| #188 | ayo.js est déjà mentionné (chapter-01/index.adoc:594-605). À fermer. |
| #185 | Reste utile, mais à recentrer sur un simple bouton « copier » : les variantes npx et nodebook run n'ont jamais existé. |
| #179 | browserify + tinyify : à fermer. tinyify n'a plus de version depuis 2022 et esbuild élimine le code mort nativement. |
| #164 | À reformuler : le blocage cité (travis-ci#6423) n'existe plus. Les notes de version générées par GitHub Releases couvrent le besoin. |
| #147 | Inconvénients de la transpilation : à fermer avec CH09-9, la transpilation vers ES5 sort du chapitre. |
| #141 | À reformuler : couverture via node:test et Playwright, plus via istanbul et Karma. |
| #87 | À fermer pour ce chapitre : lebab convertit de l'ES5, or les exemples n'en contiennent pas (aucun var).<br>À fermer ou reformuler : lebab visait le passage à ES2015, déjà fait. Le besoin actuel est la migration CommonJS vers ESM (CH04-40). |
| #86 | À fermer : Proxy est une notion avancée, sans utilité pour le public débutant du chapitre. |
| #85 | À reformuler : montrer que for...of, ... et Array.from acceptent aussi Set et Map, plutôt qu'expliquer le protocole Iterable (CH03-28). |
| #67 | Emmet était rattaché aux extensions d'Atom. À fermer, ou à réduire à une ligne dans la liste des attentes envers un éditeur. |
| #4 | À reformuler : en modules ECMAScript le mode strict est automatique. Une note courte avec l'ancre #strict suffit (CH03-32). |
