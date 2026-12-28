# De Node 10 à Node 26 : inventaire des actions

Établi le 23 décembre 2026 sur la branche `v1` (commit `3aeac8e`). Cible : Node 26.15.1 et npm 11.21.3.
Aucun chapitre, aucun exemple et aucune issue n'a été modifié : ceci est un état des lieux.

## En bref

- **Le socle est sain.** Les sorties HTML, DocBook et ODT se génèrent sans modification sous Node 26. Sur 383 fichiers d'exemples exécutés sous les deux versions, 278 se comportent à l'identique.
- **Le lien avec le lecteur est rompu, et rien ne le signale.** `npm install --global nodebook` installe une version vide de 2014. La feuille de style du site est en 404. Le bouton d'exécution des exemples dépend d'un service qui semble fermé. L'outillage avale ses erreurs, donc personne n'est prévenu.
- **Trois installations échouent sous Node 26** : les chapitres 7 et 9 à tous les coups, l'annexe A selon le poste.
- **Beaucoup d'erreurs ne viennent pas de Node 26.** Elles étaient là dès l'origine, sans que les tests les voient.
- **La recommandation** : réparer d'abord une v1 honnête et datée, puis réécrire un chapitre pilote (le 3) avant de décider du reste. Le total dépasse largement ce qu'une personne seule peut mener de front.

| Niveau | Constats | Dont P1 (lecteur bloqué ou exposé) | Dont P2 (trompé ou périmé) |
|---|---|---|---|
| [1. Maintenance légère](#niveau-1--maintenance-légère) | 72 | 1 | 21 |
| [2. Régressions](#niveau-2--régressions) | 129 | 20 | 91 |
| [3. Passage à Node 26](#niveau-3--passage-à-node-26) | 109 | 0 | 63 |
| [4. Évolutions de fond](#niveau-4--évolutions-de-fond) | 50 | 0 | 33 |

Une quarantaine de ces 360 constats se recoupent d'un chapitre à l'autre. Les tableaux ci-dessous les regroupent en chantiers.

**Tailles** : XS, une retouche locale ; S, un passage ou un fichier ; M, une section entière ; L, une grande partie de chapitre ; XL, plusieurs chapitres.
**Édition** : « v1 » se corrige dans le texte actuel ; « v2 » attend la réécriture.

### Le détail par chapitre

[Outillage](00-outillage.md) · [Avant-propos, chapitres 1 et 2](01-02-histoire-installation.md) · [Chapitre 3](03-javascript.md) · [Chapitre 4](04-node.md) · [Chapitre 5](05-npm.md) · [Chapitre 6](06-deployer.md) · [Chapitre 7](07-application-web.md) · [Chapitre 8 et annexe A](08-cli-et-annexe.md) · [Chapitre 9 et site](09-frontend-et-site.md) · [Tri des issues](issues.md)

Chaque fiche donne les lignes exactes, l'action, la preuve et ce qu'il ne faut **pas** toucher.

## Cinq décisions à prendre avant de commencer

> **Décidé depuis** : la v1 reçoit une révision 2, publiée en `1.1.0` et limitée aux corrections mineures pour Node 10 ; le reste va en v2. Le site est hébergé chez Deuxfleurs. Voir [le plan](../plan-1.1.0-et-v2.md), qui l'emporte sur cet inventaire en cas de différence.

1. **La 2ᵉ édition chez Eyrolles.** Une fiche existe (ISBN 978-2-212-67916-8), avec des dates contradictoires allant de 2021 à 2099. Est-elle réelle, dans quel format, et que permet le contrat en ligne ? La réponse décide du sort de l'export ODT, qui perd aujourd'hui les images et l'index.
2. **L'hébergement réel du site.** Le workflow envoie les fichiers chez alwaysdata, mais le site répond comme un stockage objet, avec des pages datées du 27 septembre 2024. Tant que ce point n'est pas tranché, une correction poussée risque de n'atteindre personne.
3. **Le sort de la v1.** Conseil : la réparer, la dater, puis la garder à son adresse comme archive. La suite se publie sous `/v2/`.
4. **Quatre conventions d'écriture**, à fixer avant de toucher au premier exemple : modules ECMAScript par défaut ; « natif d'abord » ; npm 11 avec des mentions de npm 12 ; sorties affichées produites par l'exécution des exemples.
5. **La place de l'IA dans l'écriture du livre lui-même.** Que déléguer, et le dire ou non au lecteur ? Un livre qui enseigne à répondre du code qu'on n'a pas écrit sera interrogé là-dessus.

## Niveau 1 : maintenance légère

Sans risque éditorial. Peut commencer tout de suite.

| Action | Édition | Taille | Fiches |
|---|---|---|---|
| Fusionner les PR 463, 464, 465 et 520, sans conflit et toujours justes. La 423 seulement si la v1 est republiée : son contenu devient faux avec Node 27. | v1 | XS | CH04-12, CH04-13, CH05-36, CH07-16 |
| **P1** Remplacer `{chapter-id}` par `{chapterId}` au chapitre 5 : la commande affichée ramène le lecteur dans son dossier personnel, juste avant un `rm -rf node_modules`. | v1 | XS | CH05-01 |
| Réparer le gabarit des encarts MDN : 13 liens mal formés, une seule correction dans l'extension. | v1 | XS | CH03-02, WEB-14, OUTIL-28 |
| Rendre les cinq listes et les balises affichées telles quelles. | v1 | XS | OUTIL-15, CH03-15, CH05-10 |
| Nettoyer le README : badges Travis, david-dm et Snyk, ancien compte GitHub, licence introuvable. | v1 | XS | OUTIL-24, OUTIL-25 |
| Corriger l'encart d'achat : le papier est annoncé indisponible, le numérique reste en vente. | v1 | XS | OUTIL-26, CH01-02-40 |
| Lancer `npm audit fix` à la racine : de 27 failles à 10, et aucune à l'exécution. | v1 | XS | OUTIL-21 |
| Compléter l'en-tête des pages : description, adresse canonique, date, version de Node, licence. Ajouter `sitemap.xml` et `robots.txt`. | v1 | S | WEB-9, WEB-10, WEB-11 |
| Corriger cinq défauts simples d'accessibilité et remplacer les deux vidéos YouTube chargées d'office par un lien avec une image. | v1 | M | WEB-13 |
| Révoquer puis supprimer la clé de déploiement de 2019. Elle est chiffrée, mais elle a été publiée sur npm dans une version alpha. | v1 | XS | OUTIL-27 |
| Retirer les colonnes de prix du chapitre 6, toutes de 2018. | v1 | S | CH06-24 |
| Trier les issues : 81 sur 123 peuvent être fermées, fusionnées ou reformulées. | v1 | S | [issues.md](issues.md) |
| Relire coquilles, marques renommées et liens par chapitre. | v1 | S | CH04-14, CH06-25, CH06-27, CH07-17, CH08A-40, CH08A-47 |

## Niveau 2 : régressions

### Le livre n'arrive plus au lecteur

| Action | Édition | Taille | Fiches |
|---|---|---|---|
| **P1** Publier une version corrective du module `nodebook`. Son champ `engines: 10` fait choisir à npm la 0.1.0 de 2014, sans commande. En attendant, écrire `nodebook@latest` dans la documentation. | v1 | S | OUTIL-01, OUTIL-29 |
| Rétablir le déploiement, après la décision 2. Le filtre de chemins du workflow ne reconnaît ni les `package-lock.json` ni les fichiers de `docs/`. | v1 | S | OUTIL-16, WEB-2 |
| Intégrer la typographie et les couleurs dans `src/book.css`, au lieu de charger la feuille de style de thom4.net, disparue avec sa refonte. | v1 | S | OUTIL-04, WEB-1 |
| Réparer `nodebook read`, qui répond 404 hors du dossier du paquet. | v1 | XS | OUTIL-02 |
| Faire suivre à `nodebook install` les fichiers de verrou (`npm ci`) et le code d'erreur de npm. | v1 | XS | OUTIL-03 |
| Corriger 58 liens internes cassés et le retour au sommaire. | v1 | S | OUTIL-05, OUTIL-10 |
| Retirer RunKit, dont dépendent 175 exemples « interactifs ». Pour le chapitre 3, un petit exécuteur local dans la page suffirait. | v1, puis v2 | M | OUTIL-06 |
| Cesser d'afficher « versions stables recommandées en 2026 » à propos de Node 10. | v1 | XS | OUTIL-23, WEB-4 |

### Le lecteur est exposé

| Action | Édition | Taille | Fiches |
|---|---|---|---|
| **P1** Retirer polyfill.io, présenté comme « la méthode la plus simple ». Ce domaine a servi du code malveillant en 2024. | v1 | XS | CH09-2 |
| **P1** Corriger `static/send.js` : il livre n'importe quel fichier du disque. Vérifié sur un fichier de `/etc`. L'option `root` règle le problème. | v1 | XS | CH07-08 |
| Corriger la vérification de chemin contournable et l'ordre de `helmet`, branché après les fichiers statiques. | v1 | XS | CH07-07, CH07-09 |
| Corriger la phrase qui promet que l'audit npm garantit un projet « non compromis ». | v1 | XS | CH05-17 |

### Le lecteur est bloqué

| Action | Édition | Taille | Fiches |
|---|---|---|---|
| **P1** Chapitre 7 : retirer `node-sass`, seul responsable constaté de l'échec. | v1 | S | CH07-01, CH07-02 |
| **P1** Chapitre 9 : retirer `node-sass` et `chai-enzyme`, monter `sharp`. | v1 | S | CH09-1 |
| **P1** Annexe A : monter `restify`, `knex` et `sqlite3`, corriger l'exemple `redis`. | v1 | S | CH08A-14, CH08A-15, CH08A-16 |
| **P1** Chapitre 8 : sortir le repère `# <1>` de la ligne shebang, qui empêche le script de démarrer sous Linux. Mettre des guillemets à `eval "$(…)"`, sans quoi l'autocomplétion ne s'installe jamais. | v1 | XS | CH08A-01, CH08A-04 |
| **P1** Chapitre 4 : supprimer l'encadré sur le module `esm`, dont les deux commandes plantent. | v1 | XS | CH04-04 |
| **P1** Chapitre 6 : corriger l'unité systemd et les fichiers de configuration fournis. | v1 | S | CH06-08, CH06-09 |
| **P1** Chapitre 2 : corriger la commande d'installation de Homebrew. | v1 | XS | CH01-02-02 |
| **P1** Chapitres 2 et 6 : services fermés ou transformés (RunKit, Codenvy, Cloud9, Glitch, Webtask, Zeit now, Heroku gratuit). Poser un avertissement en v1, ne pas réécrire deux fois. | v1, puis v2 | M | CH01-02-01, CH06-01 à CH06-05 |

### Le livre affirme quelque chose de faux

La plupart de ces erreurs existaient déjà sous Node 10.

| Action | Édition | Taille | Fiches |
|---|---|---|---|
| `http/request.js` ne rend plus la main sous Node 26, car les connexions restent ouvertes par défaut. Ajouter `response.resume()` : vérifié, le script se termine en moins d'une seconde. | v1 | XS | CH04-01 |
| `async/await` est expliqué à l'envers : seule la fonction est suspendue, pas l'interpréteur. | v1 | S | CH03-03 |
| Les exemples de flux perdent sans bruit tout ce qui dépasse 64 Ko. | v1 | S | CH08A-02 |
| Exemples ou commandes qui ne font pas ce que dit le texte. | v1 | XS à S | CH03-05, CH03-12, CH04-02, CH04-03, CH04-05, CH04-06, CH05-02, CH05-04, CH07-04, CH07-05, CH08A-03, CH09-4 |
| Affirmations fausses sur le langage et la plateforme. | v1 | XS à S | CH03-06, CH03-07, CH03-10, CH03-11, CH04-08, CH04-09, CH07-06, CH08A-10, CH09-3 |
| Chapitre 1 : la gouvernance décrite n'existe plus (OpenJS, npm racheté par GitHub, marque cédée par Joyent, Node Security Platform fermée). | v2 | S | CH01-02-23 à CH01-02-26 |
| Chapitre 2 : l'éditeur Atom est archivé depuis décembre 2022. | v1 | S | CH01-02-03 |

### L'outillage ne voit pas ces erreurs

À traiter avant toute modification d'exemple. Sinon la réécriture produira de nouveaux écarts sans bruit.

| Action | Taille | Fiches |
|---|---|---|
| Débloquer la suite de tests, figée sous Node 26 : fusionner la configuration par défaut et tuer tout le groupe de processus, ou passer à `node:test`. | S | OUTIL-07, OUTIL-18 |
| Réactiver les avertissements d'Asciidoctor, masqués par une condition inversée. La corriger seule fait planter la construction. | S | OUTIL-09 |
| Contrôler les liens de `dist/` et les attributs non résolus. | S | OUTIL-10, CH05-01 |
| Tester ce que les exemples affichent : 58 sont ignorés, et 250 n'ont aucun contrôle de leur sortie. | M | OUTIL-08, CH07-15, CH08A-13 |

## Niveau 3 : passage à Node 26

### Ce que le natif remplace

Disponibilité vérifiée par exécution sous Node 26.15.1.

| Le livre utilise | Node 26 fournit | Chapitres | Réserve |
|---|---|---|---|
| `esm`, `--experimental-modules` | modules ECMAScript, `require()` d'un module ES | 4, tous | `npm init` écrit `"type": "commonjs"`, ce qui fait échouer `import` |
| `https.request`, `superagent` | `fetch` | 3, 4, 7 | garder `http` pour expliquer le protocole |
| `util.promisify(fs…)` | `node:fs/promises` | 4 | |
| `mocha`, `tape`, `sinon` | `node:test` et ses simulations | 5, 7, 8, 9 | `mocha` marche encore : modernisation, pas urgence |
| `sqlite`, `sqlite3` | `node:sqlite` | 7, annexe | « Release candidate » ; synchrone ; la classe `Database` date de la 26.11 |
| `Date`, `date-fns` | `Temporal` | 3, 7, annexe | absent des navigateurs un peu anciens |
| `minimist` | `util.parseArgs` | 4, 8 | plus strict que `minimist` |
| `chalk` | `util.styleText` | 8 | |
| `inquirer`, pour une question simple | `node:readline/promises` | 8 | garder un module pour les listes à choix |
| `globby`, `glob` | `glob` de `node:fs/promises` | 8, annexe | |
| `get-stdin`, `through2` | `node:stream/consumers`, `pipeline` | 8 | |
| `nodemon`, `onchange` | `node --watch` | 5, 7, annexe | |
| variables saisies à la main | `node --env-file` | 4, 6 | même commande sous Windows |
| `pkg` | `node --build-sea` | 8 | encore expérimental |

### Ce qui change dans le texte

| Action | Édition | Taille | Fiches |
|---|---|---|---|
| Réécrire « Le futur : les modules ECMAScript » : presque tout y est devenu faux. | v2 | M | CH04-19, CH04-20 |
| Dire qu'une promesse rejetée sans `catch` arrête désormais le processus. | v1 | S | CH04-21 |
| Remplacer `url.parse()`, qui affiche un avertissement de sécurité, par `URL`. | v1 | S | CH04-22, CH07-25 |
| Réécrire la section Dates autour de `Temporal`. | v2 | M | CH03-23 |
| Commencer les promesses par `await`. | v2 | M | CH03-25, CH04-41 |
| Introduire `?.`, `??`, `Set`, `toSorted`, les champs privés. Une grille de tri dit quoi laisser de côté. | v2 | S | CH03-21, CH03-26 à CH03-30 |
| Réécrire le cycle de vie de Node. À partir de Node 27 : une majeure par an, en avril, et toutes deviennent LTS. | v2 | S | CH01-02-04 |
| Actualiser l'installation : gestionnaires de version, Linux, Windows, Raspberry Pi, Docker. | v2 | S | CH01-02-07 à CH01-02-15 |
| npm : sorties de commandes, `audit`, dépendances complémentaires, `npm config`, npm 12 déjà en `latest`. | v2 | M | CH05-03, CH05-05, CH05-08, CH05-16, CH05-26 |
| npm : paquets malveillants, scripts d'installation, délai avant installation, publication de confiance. | v2 | M | CH05-17, CH05-18, CH06-07 |
| Monter Express en version 5 et enseigner les erreurs asynchrones. | v2 | S | CH07-23 |
| Reprendre le Dockerfile, l'arrêt propre (`SIGTERM`) et le suivi d'erreurs (`raven` est déprécié). | v2 | S | CH06-15 à CH06-18 |
| Remplacer Travis CI par GitHub Actions, dans trois chapitres et dans le dépôt. | v2 | S | OUTIL-17, CH05-19, CH06-06, CH09-17 |
| Chapitre 9 : import maps et esbuild au lieu de Browserify et Babel, Playwright au lieu de Karma et Enzyme. | v2 | L | CH09-9 à CH09-16 |
| Passer à ESLint 10 : l'actuel, tel que configuré, refuse la syntaxe récente. | v2 | S | OUTIL-20, CH03-22 |
| Dire un mot de TypeScript, que Node exécute directement en effaçant les types sans les vérifier. | v2 | XS | CH03-37, CH04-33 |

## Niveau 4 : évolutions de fond

### De la v10 à la v26 : ce que le livre enseigne

En 2018, savoir travailler avec Node, c'était connaître les bons modules. En 2026, c'est d'abord savoir quand s'en passer.

| Évolution | Taille | Fiches |
|---|---|---|
| **« Natif d'abord, module ensuite »**, comme parti pris annoncé. Chaque module gardé justifie sa place en une phrase. | L | CH05-33, CH07-33, CH08A-42 |
| **Modules ECMAScript par défaut.** Environ 190 exemples utilisent `require`, une quinzaine `import`. CommonJS devient ce qu'on apprend à lire. | XL | CH04-40 |
| **Remplacer l'annexe catalogue par « Choisir un module »** : des critères vérifiables en une commande, puis 15 à 20 modules commentés et datés. | L | CH08A-43 |
| **Chapitre 6 : enseigner le contrat entre l'application et sa plateforme** (version, port, configuration, journaux, arrêt propre). Les marques passent dans un tableau daté. Les sections sans marque n'ont presque pas vieilli. | XL | CH06-31, CH06-32 |
| **Chapitre 9 : la plateforme web d'abord**, Node comme atelier. Un prototype fonctionne avec 7 paquets au lieu de 1 225. | L | CH09-19 |
| **Chapitre 1 : parler de Deno et de Bun**, et de ce qu'ils ont poussé Node à devenir. | M | CH01-02-31, CH01-02-32 |
| **Combler les fondamentaux absents** : `let`, `try/catch`, ternaire, authentification, HTTPS, calculs qui bloquent la boucle. | L | CH03-34, CH06-33, CH07-32 |

### Être lu par les agents IA

Une distinction s'impose entre ce qui est établi et ce qui reste un pari.

**Ce qui sert à coup sûr, aux humains d'abord**

- **Afficher la version de Node et la date sur chaque page.** Aujourd'hui, une IA qui cite le livre peut donner du Node 10 pour actuel. C'est le premier geste à faire, avant toute réécriture (WEB-4, WEB-10, WEB-16).
- **Stabiliser les ancres et découper les longues pages.** Le chapitre 4 tient en une page de 390 Ko (WEB-15, CH04-46).
- **Garantir les sorties affichées** en les produisant par l'exécution des exemples (OUTIL-31, CH03-36, CH04-45). C'est l'aboutissement logique du *single source publishing*.
- **Publier l'index.** Environ 1 540 entrées `indexterm` existent dans les sources et ne sont visibles nulle part en ligne.

**Ce qui est utile, mais au gain limité**

- **Une version Markdown de chaque page.** Elle est facile à produire depuis l'AsciiDoc. Le gain mesuré porte sur le volume lu, pas sur l'exactitude des réponses (WEB-17).

**Ce qui reste un pari**

- **`llms.txt` et données structurées.** Google indique que [son moteur ignore ces fichiers](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Une [mesure sur 83 sites](https://www.ezy.ai/research/do-ai-bots-read-llms-txt) ne relève que quelques lectures en douze semaines. À générer automatiquement, sans y consacrer d'effort (WEB-18).
- **Le module `nodebook` comme ressource d'agent.** C'est la piste la plus originale : le livre est déjà un paquet npm avec des exemples exécutables. On peut y joindre une consigne de tuteur, « faire essayer, ne pas donner la solution ». Après la mise à niveau seulement (WEB-20).
- **Un serveur MCP** : à écarter, c'est un service à maintenir sans besoin démontré.

Il reste un choix à exprimer : qui peut entraîner un modèle avec le livre, l'indexer ou le consulter (WEB-19) ? Il dépend du contrat d'édition.

### Apprendre à programmer quand une IA écrit le code

**La prémisse mérite d'être nuancée.** Une IA produit beaucoup de code, mais il reste à dire ce qu'on veut, à voir ce qui cloche et à répondre du résultat. Cet inventaire en est un exemple. Il a été produit par une IA, puis contre-vérifié : sur 255 constats réexaminés, 140 ont dû être nuancés, dont plus de la moitié des « bloquants » rétrogradés.

**Ce que dit la recherche**, encore mince :

- Dans un [essai mené par Anthropic](https://www.anthropic.com/research/AI-assistance-coding-skills) auprès de 52 développeurs découvrant une bibliothèque, le groupe aidé par l'IA obtient environ 50 % au questionnaire, contre 67 % sans aide. L'écart le plus net porte sur le débogage. Demander des explications préserve mieux l'apprentissage que déléguer.
- Dans une [étude auprès d'environ mille lycéens en mathématiques](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html), l'accès libre à l'IA fait baisser de 17 % la note à l'examen passé sans elle. Un tuteur conçu pour ne pas donner la réponse efface presque cet effet.
- Je n'ai pas trouvé d'essai contrôlé comparant une progression « lire d'abord » à une progression classique. La proposition qui suit est donc raisonnée, pas prouvée.

**La thèse proposée : lire, vérifier, décider.** Le livre a déjà la bonne matière, puisque ses exemples s'exécutent.

| Évolution | Taille | Fiches |
|---|---|---|
| **Réécrire l'avant-propos** pour répondre à « à quoi bon apprendre ? », et accueillir un nouveau lectorat : celles et ceux qui font générer du code et veulent le comprendre. À finir en dernier. | M | CH01-02-38 |
| **Annoncer un pacte de lecture** : prédire, exécuter, modifier soi-même, puis seulement interroger l'IA et vérifier avec Node. | S | CH01-02-39 |
| **Finir les sections par « Qu'affiche ce code ? »** plutôt que par la sortie. | L | CH03-35 |
| **Placer « S'en sortir quand ça ne se passe pas comme prévu » au cœur du chapitre 4** : lire une trace, diagnostiquer un script plausible mais faux. | M | CH04-44 |
| **Transformer les vrais bugs du livre en exercices de relecture** : le flux tronqué à 64 Ko, la faille de `send.js`, l'unité systemd. Tous semblent corrects, aucun ne l'est. | M | CH06-34, CH07-34, CH08A-44, CH09-20 |
| **Vérifier un module proposé par une IA** : existe-t-il, qui le publie, depuis quand ? | S | CH05-34 |
| **Concevoir des outils pour trois publics** : humains, scripts et agents (`--json`, codes de sortie, absence de terminal). | M | CH08A-41 |
| **Mettre l'accessibilité à l'abri.** Sa seule section est dans l'annexe à remplacer ; elle ferait un bon exercice de relecture d'interface générée. | S | CH08A-43, CH09-20 |
| **Tester un chapitre pilote en atelier, une IA ouverte à côté.** La première édition est née comme cela. C'est le meilleur moyen de savoir si la proposition tient. | M | |

## Ordre conseillé

1. **Prendre les décisions 1 à 3**, qui conditionnent la publication.
2. **Réparer la publication** (site, module npm), sans quoi les corrections restent invisibles.
3. **Rendre l'outillage bavard** : tests, avertissements, contrôle des liens.
4. **Publier une v1 honnête** : bandeau « écrit pour Node 10, voici ce qui a changé », fiches P1, maintenance légère. Pour les chapitres 6 et 9 et l'annexe, s'en tenir au strict nécessaire, puisqu'ils seront refondus.
5. **Fixer les conventions** (décisions 4 et 5) et les ancres, avant la première réécriture.
6. **Réécrire le chapitre 3 en pilote**, le tester avec de vrais lecteurs, mesurer le travail réel.
7. **Poursuivre avec les chapitres 4 et 5**, dans cet ordre : le 3 introduit `await` et `try/catch`, dont le 4 a besoin ; le 5 prépare le 6.
8. **Décider ensuite des chapitres 6 à 9** au vu du temps réellement passé. Ils peuvent rester en v1, avec leur bandeau.

**Le principal risque est la réécriture sans fin.** Trois chantiers, chacun justifié, laisseraient ensemble un livre impubliable : tout migrer en modules ECMAScript, réorganiser le chapitre 6, refondre les chapitres 7 à 9. Garde-fou : un seul chapitre ouvert à la fois, publié avant le suivant, et une cible fixe. Node 27 arrive en avril 2027 ; mieux vaut ne pas courir après.

**À remettre sans regret** : Asciidoctor.js 4 (OUTIL-22), un outil `nodebook` sans dépendance (OUTIL-19), les captures neuves, le tri complet des modules de l'annexe.

## Ce qu'il ne faut pas perdre

La voix : le récit de 2010, les doutes, « déconstruire la posture d'expert et de lecteur », les choix argumentés, le « ça casse, on comprend, on répare ». C'est ce qu'une IA ne peut pas écrire à la place de l'auteur, et ce qui justifie encore un livre. Chaque fiche de chapitre commence par la liste de ce qui tient.

## Méthode et limites

- **Méthode.** Les 383 fichiers d'exemples ont été lancés sous Node 10.24.1 et 26.15.1. Le passage sous Node 10 s'est fait sans accès au réseau : une partie des 105 différences vient de là, pas de Node 26. Chaque fichier a été relu en entier, puis les constats P1 et P2 (hors niveau 4) ont été soumis à une seconde vérification chargée de les réfuter : 115 confirmés, 140 nuancés, aucun réfuté. Les 105 autres, P3 ou de fond, n'ont pas eu de seconde lecture systématique.
- **Lecture des fiches.** Quand une ligne « À corriger dans ce constat » est présente, elle l'emporte sur le constat et sur le résumé en tête de fiche. Les chemins `repo26`, `tmp-*` et `verif-*` renvoient au banc d'essai, qui n'est pas conservé.
- **Non testé** : macOS, Windows, Docker, zsh. Les constats correspondants viennent de la documentation.
- **À confirmer d'un clic**, ces sites étant inaccessibles depuis l'environnement d'essai : runkit.com, les fiches Eyrolles, les liens MDN, l'état et les tarifs des hébergeurs. L'arrêt de RunKit est rapporté par plusieurs sources concordantes, sans annonce officielle.
- **Études et pages Google** : lues à travers des résultats de recherche, pas dans leur texte intégral. À relire avant de les citer dans le livre.
