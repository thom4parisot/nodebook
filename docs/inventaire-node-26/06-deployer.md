# Chapitre 6 — Déployer notre code

[← Synthèse](README.md) · 35 constats : 7 P1, 22 P2, 6 P3

> Environ un tiers du chapitre tient presque tel quel (portabilité, structure de l'après-mise en ligne, définitions des types d'hébergement). Les parties « Déployer » et « Choisir son hébergement », 55 % du texte, sont à réécrire : elles suivent des services dont une bonne moitié a disparu, changé de nom ou perdu sa gratuité, et dès le début du chapitre un lecteur tombe sur des manipulations impossibles. Les deux exemples en erreur sont prévus par les tests : sentry.js volontairement, sql-connect.js faute de base de données, mais avec un message incompréhensible et un texte qui promet une sortie inexistante. Plusieurs défauts ne viennent pas de l'âge mais d'origine : unité systemd invalide, fichiers de configuration inutilisables tels quels, contresens sur la surface d'attaque. Idée directrice : enseigner d'abord le contrat entre une application et sa plateforme (version, port, configuration, journaux, arrêt propre), vérifiable en local, puis les types d'hébergement, et sortir les marques dans un tableau daté.

## Ce qui tient, à ne pas toucher

- Section « Améliorer la portabilité applicative » (l.1105-1473) : version, port, variables d'environnement, fichiers persistants, stockage objet, migrations. C'est le cœur durable du chapitre ; à remonter en tête, pas à réécrire.
- server-port.js puis server-port-dynamic.js : le « ça marche chez moi, pas en ligne » suivi de sa correction en une ligne. Les deux scripts fonctionnent à l'identique sous Node 26.
- L'erreur volontaire de sentry.js (`test;`) : provoquer une panne pour apprendre à la voir. Garder le procédé, changer le module.
- Le tableau croisé « technique de déploiement / type d'hébergement » (l.71-84) : bonne grille de lecture, à corriger sur la colonne Lambda seulement.
- Les définitions par type d'hébergement (PaaS, mutualisé, VPS/cloud, fonction) et l'analogie avec le forfait mobile (l.1013-1017).
- La progression des techniques, du transfert de fichiers à l'intégration continue, et le ton : « le choix est subjectif et vous appartient ».
- Le parti pris d'hébergeurs indépendants et français (alwaysdata, Clever Cloud, Scalingo, Gandi) : ce sont ceux qui ont tenu depuis 2018.
- La structure « À quoi penser après la mise en ligne ? » : application plantée, erreurs applicatives, faille de Node, faille d'un module.
- Le lien du flux RSS des vulnérabilités de Node : toujours valide et à jour.
- L'application Pokémon comme fil rouge léger ; elle tourne sous Node 26 avec express 4 et 5.

## P1 — le lecteur est bloqué ou exposé

### CH06-01 · Glitch n'héberge plus rien : trois manipulations du chapitre sont impossibles

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:127-162 (présentation, console web, « Remixez les exemples »), 214-232 (import GitHub) ; images/glitch-app.png, images/glitch-github-import.png
- **Constat** : Le texte invite à coder, importer un dépôt et « remixer cet ouvrage » sur glitch.com. L'hébergement des projets a cessé le 8 juillet 2025, et la fenêtre d'export annoncée par Glitch (début 2026) est passée. L'invite d'import cite en plus `oncletom/nodebook`, un ancien nom du dépôt.
- **Action** : Retirer les deux encadrés « Pratique », le paragraphe Glitch, la partie « import depuis Glitch » et les deux captures. Pour garder la promesse « jouer avec les exemples sans rien installer », proposer un environnement décrit dans le dépôt lui-même (devcontainer), utilisable par plusieurs services, plutôt qu'une nouvelle marque.
- **Preuve** (source web) : WebSearch : https://blog.glitch.com/post/changes-are-coming-to-glitch/, https://blog.glitch.com/post/goodbye-glitch, https://www.theregister.com/2025/05/23/glitch_app_hosting_gone (fin d'hébergement le 08/07/2025). glitch.com n'est pas joignable depuis le bac à sable (domaine filtré), donc non testé en direct.
- **Recoupe** : CH01-02-01 (partiel : même service)

### CH06-02 · Webtask, seul exemple de fonction événementielle, a fermé en 2020

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:1027-1060 (exemple, capture, ligne du tableau, « service avec la plus faible courbe d'apprentissage ») ; examples/webtask.js ; images/webtask-make.png
- **Constat** : Toute la section Lambda s'appuie sur webtask.io : signature `(context, send)` propre au service, éditeur en ligne, URL à visiter. Auth0 a arrêté le service autonome ; les connexions au site ont été coupées le 15 avril 2020.
- **Action** : Remplacer webtask.js par une fonction `async` portable, par exemple `export const handler = async (event) => ({statusCode: 200, body: …})`, testable localement avec node. Supprimer la capture, la ligne du tableau et la recommandation.
- **Preuve** (source web) : WebSearch : https://auth0.com/blog/we-are-sunsetting-extend/ et https://community.auth0.com/t/how-to-get-a-backup-of-the-legacy-webtask-apps/79620 (« fully deprecated and so cannot be accessed »).

### CH06-03 · Zeit « now » a changé de nom et de modèle : six passages et une recette CI à refaire

`régression` · taille M · contre-vérifié, confirmé · #481

- **Où** : chapter-06/index.adoc:257-305, 367, 609-629, 733-747, 791, 798-809, 1053, 1062-1069 ; examples/.travis-now.yml ; images/travisci-build.png
- **Constat** : `npm install -g now`, `now --docker`, `now alias`, les URL *.now.sh et l'application de bureau décrivent le produit de 2018. Le paquet `now` est déprécié au profit de `vercel`. C'est pourtant le service recommandé « pour déployer votre première application ».
- **Action** : Ne pas se contenter de renommer : retirer `now` comme fil rouge des sections CLI, Docker, CI et Lambda. Si Vercel est gardé, le présenter comme un hébergeur de fonctions, gratuit pour un usage personnel non commercial, dont le support de Dockerfile n'est revenu qu'en juin 2026, en bêta. Supprimer .travis-now.yml.
- **Preuve** (exécuté) : `npm view now deprecated` : « "now" is deprecated and will stop receiving updates on December 31, 2020. Please use "vercel" instead. » ; `npm view vercel version` : 69.8.0. WebSearch : https://vercel.com/docs/plans/hobby, https://vercel.com/changelog/bring-your-dockerfile-to-vercel-functions (30/06/2026).

### CH06-04 · Heroku : plus d'offre gratuite, et plateforme en simple maintien

`régression` · taille M · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:234-246, 325-357, 366-421, 795, 811-822, 1206, 1777 ; images/heroku-addons.png, heroku-github-import.png, heroku-app-error.png
- **Constat** : Le texte promet de « démarrer en douceur et sans sortir la carte bleue » avec « 1 000 heures/mois » gratuites. Les offres gratuites (dynos, Postgres, Redis) ont disparu le 28 novembre 2022 et heroku-addons.png montre « Free Dynos », « $0.00 ». En février 2026, Heroku est passé en « sustaining engineering » : maintien, sans nouveaux contrats entreprise. La ligne 1206 donne en plus `monapplication.heroku.com` au lieu de `*.herokuapp.com`, suffixé d'un identifiant aléatoire pour les applications créées depuis juin 2023.
- **Action** : Corriger la gratuité et le tarif, retirer heroku-addons.png, corriger le domaine et la sortie de `heroku apps:create`. Réécrire le pas-à-pas `git push` sur une plateforme encore développée (Clever Cloud ou Scalingo, déjà citées) et garder Heroku comme origine du modèle.
- **Preuve** (source web) : WebSearch : https://devcenter.heroku.com/changelog-items/2502 (28/11/2022), https://www.heroku.com/blog/an-update-on-heroku/ et https://www.theregister.com/2026/02/09/heroku_freeze/, https://devcenter.heroku.com/changelog-items/2597 (domaines). Capture heroku-addons.png ouverte et lue.

### CH06-05 · RunKit, point d'entrée du chapitre, est probablement abandonné

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:92-125 ; examples/runkit-endpoint.js ; images/runkit-notebook.png (cité aussi dans chapter-02)
- **Constat** : « Je recommande RunKit » ouvre le chapitre et la première manipulation demande de coller du code sur runkit.com/new. Un annuaire classe le service « Discontinued », site injoignable et déjà dysfonctionnel ; un autre le liste encore. Aucune annonce officielle trouvée.
- **Action** : Ouvrir runkit.com/new depuis un poste normal. S'il ne répond pas, ou n'exécute pas une version récente de Node, retirer la section, l'exemple et la capture. Dans tous les cas, ne plus en faire la recommandation d'ouverture : « coder dans un navigateur » relève du chapitre 2, pas du déploiement.
- **Preuve** (source web) : WebSearch : https://alternativeto.net/software/runkit/about (« Discontinued », « website not reachable ») contre https://toolradar.com/tools/runkit (listé, octobre 2026). WebFetch de runkit.com impossible : domaine filtré par le bac à sable, ce qui ne prouve rien.
- **Recoupe** : OUTIL-06, CH01-02-01, CH03-01, CH04-07, WEB-12 (même service ; ici la manipulation runkit.com/new)

### CH06-08 · Le service systemd ne peut pas fonctionner tel qu'écrit

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:1581-1605 ; examples/systemd/nodebook.d/app.conf
- **Constat** : Erreur d'origine. Le fichier est annoncé dans `/etc/systemd/nodebook.d/app.conf`, qui n'est pas un emplacement d'unité (attendu : `/etc/systemd/system/nodebook.service`). `DefaultStartLimitBurst` et `StartLimitIntervalSec` sont ignorés dans `[Service]`, donc la règle « 5 fois en 120 secondes » n'existe pas. Sans section `[Install]` ni `systemctl enable`, « le service sera lancé automatiquement au prochain démarrage » est faux.
- **Action** : Publier `systemd/nodebook.service` : `StartLimitBurst=5` et `StartLimitIntervalSec=120` dans `[Unit]`, `After=network-online.target`, `DynamicUser=yes`, `EnvironmentFile=`, `ExecStart=/usr/bin/node app.js`, `[Install] WantedBy=multi-user.target`. Ajouter `systemctl enable --now` et `journalctl -u nodebook -f`.
- **Preuve** (exécuté) : `systemd-analyze verify` (systemd 255) sur le fichier sans ses renvois : « Unknown key name 'DefaultStartLimitBurst' in section 'Service', ignoring », « Unknown key name 'StartLimitIntervalSec' in section 'Service', ignoring », « Special user nobody configured, this is not safe! ». Une unité écrite selon l'action proposée passe la vérification sans message.

### CH06-09 · Les fichiers de configuration livrés au lecteur sont inutilisables tels quels

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-06/.nvmrc ; examples/Dockerfile:1 ; examples/.travis.yml:2 ; examples/.travis-now.yml:2 ; examples/ansible/playbook.yaml ; examples/nginx/*.conf ; examples/systemd/nodebook.d/app.conf ; rendu HTML des lignes 702-706 et 737-741
- **Constat** : L'encadré d'introduction invite à exécuter ces fichiers après `nodebook install`, mais ils contiennent des attributs AsciiDoc non résolus (`FROM node:{v}-alpine`, `{nodeCurrentVersion}` dans .nvmrc) et des renvois `// <1>` qui ne sont pas des commentaires en YAML, nginx ou systemd. Le site publié affiche aussi `node_js: {nodeCurrentVersion}` en toutes lettres.
- **À corriger dans ce constat** : Constat exact. Action à corriger : `# <n>` en fin de ligne convient au YAML et à nginx, pas aux unités systemd, où un commentaire doit occuper sa propre ligne. Préciser que ces fichiers n'arrivent chez le lecteur qu'avec `nodebook@latest` (1.0.14) ou un clone du dépôt (voir OUTIL-01), et que le Dockerfile et .nvmrc sont corrects sur le site, faux seulement dans les fichiers.
- **Action** : Écrire de vraies valeurs dans les fichiers (26) et supprimer `subs="+attributes"` sur ces inclusions. Remplacer `// <n>` par `# <n>`, reconnu par Asciidoctor et valide dans ces formats. Ajouter un contrôle en CI : analyse YAML, `systemd-analyze verify`, `docker build --check`.
- **Preuve** (exécuté) : PyYAML sur ansible/playbook.yaml : « mapping values are not allowed here […] line 6, column 13 ». `systemd-analyze verify` sur le fichier brut : « Invalid user/group name […] nobody // &lt;3> », « Unit configuration has fatal error, unit will not be started ». https://apprendre-nodejs.fr/v1/chapter-06/ lignes 1790 et 1864 : `{nodeCurrentVersion}`.

## P2 — le lecteur est trompé ou lit du périmé

### CH06-06 · Intégration continue : Travis n'est plus gratuit pour l'open source, CodeShip a fermé

`régression` · taille M · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:677-747 ; examples/.travis.yml ; images/travisci-secrets.png, images/travisci-build.png
- **Constat** : Le texte affirme que Circle CI, Travis CI et CodeShip « mettent à disposition leur infrastructure gratuitement pour les projets open source » et construit ses deux exemples sur Travis. CodeShip a été décommissionné le 31 janvier 2026 ; Travis ne documente plus qu'un essai de 10 000 crédits. Le dépôt du livre a lui-même quitté Travis pour GitHub Actions (commit 90011b3).
- **À corriger dans ce constat** : « Gratuit pour l'open source » est périmé : CodeShip a fermé le 31 janvier 2026 ; Travis se limite à un essai de 10 000 crédits et à des crédits open source accordés sur demande. Information périmée, pas blocage. La réécriture en GitHub Actions reste justifiée.
- **Action** : Réécrire l'exemple avec un workflow GitHub Actions minimal (checkout, setup-node avec `node-version-file`, `npm ci`, `node --run test`) et un équivalent GitLab CI court. Retirer CodeShip, ramener Travis à une mention, et remplacer l'encadré AppVeyor (toujours actif) par une matrice `windows-latest`.
- **Preuve** (source web) : WebSearch : https://docs.cloudbees.com/docs/cloudbees-codeship/latest/r1-codeship-retirement (31/01/2026), https://docs.travis-ci.com/user/billing-overview (essai de 10k crédits), https://www.appveyor.com/pricing (offre open source toujours affichée). `git log` : « Migrate from TravisCI to GitHub Actions ».
- **Recoupe** : CH05-19 et CH09-17 (partiel : même exemple Travis)

### CH06-07 · Publier sur npm avec un jeton longue durée ne correspond plus aux règles du registre

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:708-731 ; examples/.travis.yml:6-11 (`api-key: "$NPM_TOKEN"`)
- **Constat** : La recette repose sur un jeton npm permanent stocké dans la CI. Les jetons classiques ont été révoqués le 9 décembre 2025 ; les jetons granulaires en écriture sont limités à 90 jours, avec 2FA par défaut. npm oriente désormais vers la publication de confiance (OIDC), sans secret.
- **À corriger dans ce constat** : La recette fonctionne encore, avec un jeton granulaire à durée limitée et 2FA contournée, mais npm prévoit d'en retirer la publication directe en janvier 2027 : elle sera bloquante à la parution. Deux voies à montrer : publication de confiance (OIDC) ou jeton « stage only » validé par un humain. À traiter avec le chapitre 5.
- **Action** : Montrer la publication par OIDC (`permissions: id-token: write`, éditeur de confiance déclaré sur npmjs.com, aucun jeton). Expliquer en deux phrases pourquoi un secret absent ne peut pas fuiter. À coordonner avec la section « publish » du chapitre 5.
- **Preuve** (source web) : WebSearch : https://github.blog/changelog/2025-12-09-npm-classic-tokens-revoked-session-based-auth-and-cli-token-management-now-available/, https://github.blog/changelog/2025-09-29-strengthening-npm-security-important-changes-to-authentication-and-token-management/, https://github.blog/changelog/2026-07-31-restricting-npm-bypass-2fa-granular-access-tokens
- **Recoupe** : CH05-18

### CH06-10 · sql-connect.js : le texte annonce une liste de tables que le script n'affiche pas

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:1266-1306 ; examples/sql-connect.js
- **Constat** : « Le script d'exemple devrait avoir affiché la liste des tables » est faux : il affiche seulement « Connexion réussie :-) ». Sans `MYSQL_URL` il échoue sur `Cannot read properties of undefined (reading 'isServer')` ; cet échec est prévu par les tests (exitCode 1, TypeError) mais incompréhensible pour un lecteur. Base injoignable : Node 10 affiche un avertissement, Node 26 arrête le processus.
- **Action** : Passer en `async/await`, tester la présence de `MYSQL_URL` avec un message explicite, exécuter `SHOW TABLES` et fermer la connexion dans un `finally`. Monter mysql2 en 3.x (compatible sans autre changement) et remplacer `mysql:5` par `mysql:8.4` ou `mariadb`.
- **Preuve** (exécuté) : Exécuté avec Node 26 contre un faux serveur `mysql2.createServer` : seule sortie « Connexion réussie :-) », avec mysql2 1.6 comme 3.27.0. ECONNREFUSED : avertissement DEP0018 en v10, arrêt en v26. `npm audit` : mysql2 &lt;=3.24.6 critique (exécution de code à distance). MySQL 5.7 en fin de vie depuis octobre 2023, sans image arm64 : https://core.trac.wordpress.org/ticket/59930 (WebSearch).

### CH06-11 · La recette Ansible déploie Slackin, qui ne fonctionne plus

`régression` · taille S · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:492-512, 535-549 ; examples/ansible/playbook.yaml:7 ; images/filezilla-file-transfer.png (montre aussi slackin)
- **Constat** : L'exemple clone `rauchg/slackin`. Ses utilisateurs signalent qu'il ne marche plus : il dépend de l'API `channels.list` et des anciens jetons Slack, dont la création est fermée depuis mai 2020. Les liens pointent vers la documentation Ansible 2.5, et le module npm appartient désormais à la collection `community.general`.
- **À corriger dans ce constat** : L'exemple Ansible s'appuie sur Slackin, inutilisable depuis février 2021 : exemple périmé, pas étape bloquante. Blocages réels : les renvois `//` dans le YAML (CH06-09) et le module `npm`, absent d'ansible-core, à écrire `community.general.npm`. Le dépôt slackin ne porte pas de bandeau d'archivage.
- **Action** : Déployer l'application d'exemple du chapitre (`app.js` et `package.json`) plutôt qu'un projet tiers. Utiliser les noms complets `ansible.builtin.git` et `community.general.npm` (option `ci: true`) et lier la documentation « latest ».
- **Preuve** (source web) : WebSearch : https://www.github.com/rauchg/slackin/issues/417, https://api.slack.com/changelog/2020-02-legacy-test-token-creation-to-retire, https://docs.ansible.com/projects/ansible/latest/collections/community/general/npm_module.html. État « archivé » du dépôt non vérifié (accès GitHub limité au dépôt du livre).

### CH06-12 · Docker Hub : la construction automatique décrite disparaît le 1er avril 2027

`régression` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:631-645 ; images/docker-automated-build.png
- **Constat** : Le texte présente la construction automatique de Docker Hub connectée à GitHub comme la voie normale pour publier une image. Docker l'a dépréciée en mai 2026 ; les comptes existants y accèdent jusqu'au 1er avril 2027. Une réédition visant Node 26 paraîtrait autour de cette échéance.
- **À corriger dans ce constat** : La construction automatique est réservée aux abonnements payants, dépréciée depuis mai 2026 et retirée le 1er avril 2027. Passage périmé, non bloquant. Le remplacement par `docker build` et `docker push` en CI est la bonne action.
- **Action** : Remplacer le passage et la capture par une construction dans la CI (`docker build` puis `docker push`), qui prolonge naturellement la section suivante. Présenter « registre d'images » comme un concept, avec Docker Hub, GHCR et ECR en exemples.
- **Preuve** (source web) : WebSearch : https://docs.docker.com/docker-hub/release-notes/ : « Docker Hub Automated Builds is being deprecated. Existing accounts will have access until April 1, 2027. »

### CH06-13 · MinIO, seule option auto-hébergée de stockage objet, n'est plus maintenu

`régression` · taille XS · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:1410-1418
- **Constat** : MinIO figure dans le tableau des stockages compatibles S3, sans prix. Son dépôt communautaire est archivé et n'est plus maintenu (fin des binaires en octobre 2025, statut « no longer maintained » en février 2026).
- **Action** : Retirer MinIO ou le remplacer par une solution maintenue (SeaweedFS, Garage), après vérification au moment de la rédaction. L'argument de fond, « l'API S3 est un standard de fait », tient et protège justement de ce cas : le dire.
- **Preuve** (source web) : WebSearch : https://github.com/minio/minio (archivé), https://itsfoss.com/news/minio-moves-away-from-open-source/, https://glukhov.org/data-infrastructure/object-storage/minio-dead/

### CH06-14 · Surveillance de disponibilité : Pingdom n'a plus d'offre gratuite

`régression` · taille XS · contre-vérifié, confirmé · #472

- **Où** : chapter-06/index.adoc:1706-1713 ; images/pingdom-uptime.png
- **Constat** : « Pingdom […] est gratuit pour un site web et payant au-delà » n'est plus vrai : il ne reste qu'une période d'essai. UptimeRobot garde une offre gratuite, dont les conditions d'usage commercial ont changé deux fois (restriction fin 2024, levée signalée en mai 2026). Le bouton « Tweet for check » de la capture date l'écran.
- **Action** : Commencer par le principe : une route `/health` interrogée depuis l'extérieur. Citer ensuite UptimeRobot (service) et Uptime Kuma (auto-hébergé). Supprimer la capture Pingdom.
- **Preuve** (source web) : WebSearch : https://notifier.so/guides/pingdom-alternative/, https://dev.to/r0tten0x/uptimerobot-free-plan-in-2026-the-limits-thatll-actually-bite-you-445g. Sources secondaires : à confirmer sur les pages tarifaires. Capture ouverte et lue.

### CH06-23 · Migrations de base de données : le retour en arrière promis n'est pas dans l'exemple

`régression` · taille S · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:1436-1473 ; examples/db-migration-init.js, examples/db-migration-step.js
- **Constat** : Le texte conclut que l'on peut « revenir en arrière si nécessaire », mais les deux exemples n'exportent que `up`. `db-migrate down` se termine sans erreur et n'annule rien. Le module n'est ni installé ni testé dans le chapitre, et aucune commande n'est montrée.
- **Action** : Ajouter une fonction `down` à chaque étape et montrer `db-migrate up` et `down`. db-migrate est de nouveau maintenu : le garder. Un essai sur SQLite éviterait au lecteur d'installer MySQL.
- **Preuve** (exécuté) : db-migrate 1.9.0 (12/11/2026) et pilote sqlite3 sous Node 26 : `up` crée `fromages(id, name, aoc)` ; après `down`, code 0, la table `migrations` contient toujours les deux étapes et la colonne `aoc` est présente.

### CH06-15 · Sentry : `raven` est déprécié et l'instrumentation a changé de forme

`Node 26` · taille S · contre-vérifié, confirmé

- **Où** : chapter-06/index.adoc:1742-1771 ; examples/sentry.js ; chapter-06/package.json ; images/sentry-error.png
- **Constat** : L'échec de sentry.js est voulu (`test;` lève une ReferenceError, renvoi 3) et le module transmet encore l'erreur sous Node 26. Mais raven 2.6.4 est déprécié, et la documentation liée (`/clients/node/`) est celle de l'ancien client.
- **Action** : Réécrire avec `@sentry/node` : un fichier `instrument.js` appelant `Sentry.init({dsn: process.env.SENTRY_DSN})`, lancé par `node --import ./instrument.js app.js`. Mettre à jour le lien, l'entrée d'index « raven » et la capture, qui montre le code raven.
- **Preuve** (exécuté) : Exécuté sous Node 26 avec un faux serveur Sentry local : raven envoie POST /api/1/store/, @sentry/node 11.29.0 envoie POST /api/1/envelope/, avec et sans `--import` ; les deux contiennent « test is not defined ». `npm view raven deprecated` : « Please upgrade to @sentry/node ».

### CH06-16 · Dockerfile à reprendre : version, utilisateur, cache, démarrage, sonde

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:585-607 ; examples/Dockerfile ; examples/app.js ; examples/package.json
- **Constat** : L'image part de Node 10, tourne en root, copie le code avant d'installer (cache perdu à chaque modification), utilise `npm install --production` sans fichier de verrou et démarre par `npm start`. `app.js` écoute 4000 en dur, à l'encontre de la section « L'application tourne mais elle est injoignable » du même chapitre.
- **À corriger dans ce constat** : Constat exact. Compléter l'action : `CMD ["node", "app.js"]` seul ne suffit pas, il faut un gestionnaire SIGTERM dans app.js (CH06-17) ou `docker run --init`, comme le recommande docker-node ; sinon `docker stop` attend son délai puis tue le processus.
- **Action** : `FROM node:26-slim`, `ENV NODE_ENV=production`, copie de `package*.json`, `npm ci --omit=dev`, copie du code, `USER node`, `HEALTHCHECK` avec `node -e "fetch(…)"`, `CMD ["node", "app.js"]`, plus un `.dockerignore`. Ajouter `examples/package-lock.json`, faire lire `PORT` à app.js, et réserver le multi-étapes à un encadré « Avancé ».
- **Preuve** (exécuté) : npm 11.21.3 : « npm warn config production Use `--omit=dev` instead. » ; sonde `fetch` testée sous Node 26 : code 0 serveur actif, 1 serveur arrêté ; app.js fonctionne avec express 5. WebSearch : https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md. Image non construite (pas de démon Docker).

### CH06-17 · L'arrêt propre (SIGTERM) est absent, et `npm start` le rend impossible

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:1475-1547 (démarrage), 1487-1495 ; examples/Dockerfile (CMD) ; examples/systemd/nodebook.d/app.conf (ExecStart)
- **Constat** : Toutes les plateformes arrêtent une application par SIGTERM à chaque déploiement, mais le chapitre ne parle que de démarrer et relancer. Il recommande partout `npm start`, qui ne transmet pas le signal au processus Node : l'application n'est pas prévenue et peut survivre à son parent.
- **À corriger dans ce constat** : `npm start` ne garantit pas que l'application reçoive SIGTERM : npm le relaie au shell, et dash (Debian, Ubuntu) meurt sans le transmettre. Dans un conteneur, l'application est tuée sans préavis ; lancée à la main, elle peut survivre. Écrire « peut empêcher », pas « rend impossible » ni « toutes les plateformes ». Conseiller `node app.js`. SIGTERM est déjà présenté au chapitre 4 (l. 2465).
- **Action** : Ajouter une section courte « S'arrêter proprement » : `process.on('SIGTERM', () => server.close())`, test avec `kill -TERM`. Conseiller `node app.js` comme commande de production et réserver `npm start` et `node --run start` au développement.
- **Preuve** (exécuté) : Exécuté sous Node 26 : avec `node srv.js`, SIGTERM est reçu, la requête en cours se termine, sortie 0. Avec `npm start` et `node --run start`, sortie 143, gestionnaire jamais appelé, processus `node srv.js` toujours vivant (le lancement suivant a échoué en EADDRINUSE).

### CH06-18 · Configuration : introduire `--env-file`, natif, à la place de la seule syntaxe Unix

`Node 26` · taille S · contre-vérifié, confirmé · #419

- **Où** : chapter-06/index.adoc:1228-1234, 1266-1332, 1367-1376
- **Constat** : La section « S'affranchir des configurations écrites en dur » ne connaît que `VAR=valeur node script.js`, qui ne fonctionne ni dans l'invite de commandes Windows ni dans PowerShell. Le fichier `.env` n'est mentionné qu'à propos de Glitch. Node le lit désormais sans module.
- **Action** : Présenter `.env`, `node --env-file=.env`, `--env-file-if-exists` et `process.loadEnvFile()`, avec un `.env.example` versionné et `.env` dans `.gitignore`. En profiter pour régler le cas Windows et rappeler qu'un secret versionné est un secret à révoquer.
- **Preuve** (exécuté) : Node 26.15.1 : `node --env-file=.env server-port-dynamic.js` affiche localhost:4242 ; `--env-file-if-exists=absent.env` continue avec 8000 ; `--env-file=absent.env` sort en code 9 ; `process.loadEnvFile('.env')` charge PORT.
- **Recoupe** : CH04-29 (partiel)

### CH06-19 · AWS Lambda : signature, exposition HTTP et tableau des modes de déploiement à corriger

`Node 26` · taille S · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:71-84 (colonne Lambda), 1019-1032, 1046-1054, 1071-1089
- **Constat** : La signature à rappel de l'exemple n'est plus acceptée par Lambda à partir de l'environnement `nodejs24.x`. L'encadré affirme qu'il faut API Gateway pour exposer une Lambda, alors que les URL de fonction existent depuis avril 2022. Le tableau exclut `docker push` pour les fonctions, or des hébergeurs acceptent une image de conteneur. « Cloud Functions » s'appelle « Cloud Run functions » depuis août 2024.
- **À corriger dans ce constat** : L'exemple Webtask n'est pas portable vers Lambda, qui n'accepte plus de gestionnaire à rappel depuis nodejs24.x : l'écrire en `async`. L'encadré API Gateway, la case « docker push » de la colonne Lambda et le nom Google sont périmés. `nodejs26.x` est pris en charge depuis le 20/11/2026 : on peut l'annoncer.
- **Action** : Réécrire l'exemple en `async`, remplacer l'encadré par « URL de fonction, API Gateway si besoin de quotas ou d'autorisation », corriger la colonne Lambda et le nom Google. Annoncer `nodejs26.x` après vérification de sa disponibilité générale.
- **Preuve** (source web) : WebSearch : https://aws.amazon.com/blogs/compute/node-js-24-runtime-now-available-in-aws-lambda, https://aws.amazon.com/blogs/compute/introducing-public-preview-runtimes-on-aws-lambda-starting-with-node-js-26-and-python-3-15/ (préversion, GA attendue au passage LTS), https://aws.amazon.com/about-aws/whats-new/2022/04/aws-lambda-function-urls-built-in-https-endpoints, https://cloud.google.com/blog/products/serverless/google-cloud-functions-is-now-cloud-run-functions

### CH06-20 · « Utiliser la bonne version de Node » : préciser le comportement réel et les champs actuels

`Node 26` · taille XS · contre-vérifié, nuancé · #269

- **Où** : chapter-06/index.adoc:1116-1185
- **Constat** : Le texte met `.nvmrc` et `engines.node` au même niveau et annonce que, à défaut, « la dernière version de Node est utilisée ». Heroku documente `engines.node` et retient par défaut la LTS recommandée, pas la dernière version. `10.x.x` désigne aujourd'hui une version sans correctifs de sécurité.
- **À corriger dans ce constat** : L'erreur à corriger est la l. 1184 : sans indication, Heroku retient la LTS recommandée, pas la dernière version. Remplacer `10.x.x` par `26.x`. Le texte distingue déjà `.nvmrc` et `engines` (l. 1168) ; il suffit de présenter `engines` comme la source la plus portable.
- **Action** : Écrire `"node": "26.x"`, dire que `engines` est la source la plus portable et que le défaut est en général une LTS. Expliquer ce qu'est une LTS et le nouveau rythme : une version majeure par an à partir de Node 27, toutes promues LTS. Mentionner `devEngines` pour le poste de développement.
- **Preuve** (source web) : WebSearch : https://devcenter.heroku.com/articles/nodejs-support (engines, LTS par défaut), https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule

### CH06-22 · Sécurité des dépendances : niveaux faux, et rien sur GitHub ni la chaîne d'approvisionnement

`Node 26` · taille S · contre-vérifié, nuancé · #198

- **Où** : chapter-06/index.adoc:1818-1900 ; images/snyk-dashboard.png, images/snyk-vulnerability.png
- **Constat** : Le texte annonce trois niveaux de gravité ; npm en utilise quatre (low, moderate, high, critical). Snyk est présenté comme l'outil principal, sans mention de Dependabot, intégré à GitHub. L'exemple `npm audit fix` promet une correction presque totale, alors que sur ce chapitre rien n'est corrigé sans montée majeure. Les attaques par paquet compromis, devenues courantes, sont absentes.
- **À corriger dans ce constat** : Snyk et npm utilisent quatre niveaux, pas trois. Sur ce chapitre, `npm audit fix` ramène 11 failles à 4 ; les 4 restantes (dont mysql2, critique) demandent une montée majeure ou le remplacement de raven. L'absence de Dependabot et de la chaîne d'approvisionnement est exacte.
- **Action** : Commencer par `npm audit` et Dependabot, puis Snyk en alternative. Corriger les niveaux et utiliser la sortie réelle de npm 11. Ajouter un paragraphe : fichier de verrou et `npm ci`, scripts d'installation à approuver, délai avant d'adopter une version toute neuve.
- **Preuve** (exécuté) : npm 11.21.3 : `--audit-level <info|low|moderate|high|critical|none>` ; `npm audit fix --dry-run` sur chapter-06 laisse « 11 vulnerabilities (3 low, 2 moderate, 4 high, 2 critical) » ; avertissement « install scripts not yet covered by allowScripts » à l'installation de sqlite3. WebSearch : https://socket.dev/blog/npm-invalidates-tokens-mini-shai-hulud
- **Recoupe** : CH05-08 (partiel)

### CH06-35 · Attributs de version du chapitre à passer à Node 26 et npm 11

`Node 26` · taille XS · contre-vérifié, nuancé · #269, #473

- **Où** : chapter-06/index.adoc:5-8, 275 (sortie « Using Node.js 9.10.1 »), 1155-1181 ; chapter-06/package.json:12
- **Constat** : `nodeCurrentVersion: v10`, `v: 10`, `nodeNextVersion: v11` et `npmCurrentVersion: v6` alimentent l'encadré « versions stables recommandées en {docyear} », qui affirme donc que Node 10 est la version stable de l'année en cours. La PR 473 (v14) touche ces lignes mais vise une version en fin de vie.
- **À corriger dans ce constat** : L'encadré associe Node 10 et npm 6 à l'année de construction de la page : 2022 en ligne, 2026 si on la reconstruit. Passer à v26, 26 et v11 (npm 11.21.3 est livré avec Node 26.15.1) et supprimer `nodeNextVersion`, inutilisé, plutôt que le mettre à jour.
- **Action** : Passer à v26, 26, v27 et v11. Déplacer ces attributs dans un seul fichier partagé par tous les chapitres. Ne le faire qu'avec les corrections CH06-16, 18 et 20, pour ne pas afficher « Node 26 » sur un contenu de 2018.
- **Preuve** (lu dans le dépôt) : docs/tip-versions.adoc : « Ce sont les versions stables recommandées en {docyear} ». Fichiers de la PR 473 lus via l'API GitHub : seul l'en-tête de chapter-06/index.adoc est modifié (v12 vers v14).
- **Recoupe** : CH01-02-19, OUTIL-23, WEB-4

### CH06-24 · Tous les tarifs datent de 2018 : supprimer les colonnes de prix

`maintenance` · taille S · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:787-796, 845-846, 962-969, 976-986, 1046-1054, 1410-1418
- **Constat** : Cinq tableaux donnent des prix au centime près et des quotas gratuits. Ceux vérifiés sont faux ou ont bougé : OVH « 4 €/VM » (3,81 € HT, gamme 2027), Scaleway « 0,004 €/h » (grille refondue, nouvelle hausse au 1er janvier 2027), Heroku et Webtask gratuits. L'offre gratuite d'alwaysdata n'accepte plus de domaine personnel.
- **À corriger dans ce constat** : Tarifs non datés et pour partie faux (gratuités Heroku, Webtask, now ; grille Scaleway). Retirer les exemples OVH et « domaine personnel » du constat. Pour alwaysdata, le chiffre périmé est « 100 Mo » (l. 845) : des sources tierces indiquent 1 Go, à vérifier sur la page officielle. Remplacer les prix par un modèle de facturation reste la bonne action.
- **Action** : Remplacer les prix par des ordres de grandeur et un modèle de facturation (fixe, à l'usage, à l'appel), avec un lien vers la page tarifaire. Ajouter un encadré « fixer un plafond de dépense », plus utile que le prix.
- **Preuve** (source web) : WebSearch : https://blog.ovhcloud.com/vps-2027/, https://www.scaleway.com/fr/blog/navigating-the-hardware-supercycle-and-impact-on-scaleway-pricing/, https://changelog.alwaysdata.com/472/detail/. Tarifs Gandi, Linode, DigitalOcean, EC2 et Scalingo non confirmés sur les pages officielles.

### CH06-30 · Les 21 images sont toutes des captures de produits : 14 à retirer, 7 à refaire ou à remplacer par du texte

`maintenance` · taille M · contre-vérifié, confirmé · #458

- **Où** : chapter-06/images/*.png ; appels image:: dans chapter-06/index.adoc
- **Constat** : À retirer (service disparu ou parcours abandonné) : glitch-app, glitch-github-import, webtask-make, runkit-notebook, heroku-addons, heroku-github-import, heroku-app-error, travisci-build, travisci-secrets, docker-automated-build, pingdom-uptime, snyk-dashboard, snyk-vulnerability, filezilla-file-transfer (slackin, compte réel visible). À refaire ou remplacer par du texte : alwaysdata-site-list, -site-informations, -site-configuration, -process-list, pm2-start, sentry-error, node-security-bulletin.
- **Action** : Garder au plus les écrans alwaysdata et Sentry, refaits. Remplacer les autres par des sorties de terminal en texte, faciles à mettre à jour, accessibles et lisibles par les agents IA. Réinvestir l'effort dans deux ou trois schémas maison (contrat application/plateforme, trajet d'un déploiement).
- **Preuve** (lu dans le dépôt) : Comptage par section : déployer 8 images, héberger 6, portabilité 0, démarrage 1, après 6. 12 images sur 21 ouvertes et lues ; les 9 autres jugées d'après leur légende et leur nom.

### CH06-31 · Réorganiser le chapitre autour du contrat entre l'application et sa plateforme, plutôt que des marques

`philosophie` · taille XL · non contre-vérifié · #481, #223

- **Où** : chapter-06/index.adoc:56-1104 (55 % du chapitre, 185 des 228 mentions de marques), 1105-1473 (4 mentions)
- **Constat** : La moitié du chapitre suit des services : sur ceux qui portaient une manipulation, Glitch, Webtask, now v1, Heroku gratuit, CodeShip et la construction Docker Hub ont disparu ou s'arrêtent. Les sections sans marque (port, variables d'environnement, fichiers persistants, migrations) n'ont presque pas vieilli. Remplacer marque par marque recréerait le problème : Val Town et Deno Deploy, candidats naturels, ferment à leur tour.
- **Action** : Nouveau plan. 1) « Rendre l'application déployable » en premier, inspiré des 12 facteurs : version, commande, port, configuration, journaux sur la sortie standard, fichiers hors de l'application, arrêt propre, sonde ; tout se vérifie en local. 2) « Choisir un type d'hébergement » par questions (qui gère la machine, où sont les données, comment sort-on ?) : mutualisé, PaaS, conteneur ou VPS, fonction. 3) « Automatiser » : git push, puis CI, puis image. 4) « Après la mise en ligne ». Un seul fil rouge par type, et les marques dans un tableau séparé et daté.
- **Preuve** (exécuté) : Comptage des noms de marques par section (déployer 126, héberger 59, portabilité 4, démarrage 0, après 39). WebSearch : https://braindetox.kr/en/posts/val_town_winding_down.html, https://www.buildmvpfast.com/blog/cloudflare-deno-deploy-shutdown-migration-2026. Les hébergeurs français cités en 2018 (alwaysdata, Clever Cloud, Scalingo, Gandi, OVH, Scaleway) sont tous encore présents dans les résultats de 2026.

### CH06-32 · Isoler les services dans un registre daté et vérifiable

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-06/index.adoc:787-796, 962-986, 1046-1054, 1410-1418, 677-692, 1706-1713
- **Constat** : Le lecteur, comme un agent IA qui cite le livre, ne peut pas savoir de quand datent les informations sur un service : rien n'indique de date de vérification. Les données sont réparties dans cinq tableaux et des dizaines de phrases.
- **Action** : Créer un fichier unique (`services.csv` ou YAML : nom, type, modes de déploiement, offre gratuite oui/non, URL, « vérifié le ») inclus par les tableaux, avec la date affichée. Une tâche de CI mensuelle teste les URL et ouvre une issue.
- **Preuve** (source web) : État vérifié des services cités (décembre 2026, par WebSearch sauf mention). Fermés ou arrêtés : Glitch, Webtask, now v1, CodeShip, MinIO communautaire ; construction Docker Hub jusqu'au 01/04/2027. Modifiés : Heroku (payant, maintien), Vercel, Travis (essai), Pingdom (essai), Linode/Akamai, Gandi, Cloud Run functions, Terraform. Actifs : Clever Cloud, Scalingo (essai 30 jours), alwaysdata (gratuit, usage personnel), OVHcloud, Scaleway, AWS, AppVeyor, UptimeRobot, Phusion Passenger (6.1.x). Incertain : RunKit. Non vérifiés : CircleCI, DigitalOcean, New Relic, Jenkins, GitLab, Puppet, Chef, FileZilla, WinSCP. OpenShift, Cloud9 et Codenvy ne sont pas cités dans ce chapitre.

### CH06-33 · Il manque HTTPS, le proxy inverse et les journaux ; Passenger occupe leur place

`philosophie` · taille M · non contre-vérifié

- **Où** : chapter-06/index.adoc:1615-1683 (serveur d'applications), 1685-1779 (après la mise en ligne)
- **Constat** : Le chapitre ne dit rien des certificats, du nom de domaine ni de la lecture des journaux ; le seul contenu sur Let's Encrypt est une note brute en fin de chapitre 7. Pour placer Node derrière nginx, il n'enseigne que Phusion Passenger, un module à installer, et jamais la configuration de base `proxy_pass`.
- **Action** : Remplacer l'exemple Passenger par un proxy inverse simple (Caddy en trois lignes, ou nginx avec `proxy_pass`) incluant le certificat automatique, et garder Passenger en encadré. Ajouter « Lire les journaux » avant « S'informer des erreurs » : `journalctl`, `docker logs`, CLI de l'hébergeur.
- **Preuve** (lu dans le dépôt) : grep de « certificat », « TLS », « Let's Encrypt », « journaux » dans chapter-06/index.adoc : aucun résultat ; chapter-07/index.adoc:2816-2818 pour la note existante. Passenger reste publié : https://blog.phusion.nl/2025/09/26/passenger-6-1-0/amp (WebSearch).

### CH06-34 · Apprendre à déployer quand un agent écrit la configuration

`philosophie` · taille L · non contre-vérifié

- **Où** : chapter-06/index.adoc:36-50 (objectifs), 585-599 (Dockerfile), 1240-1332 (configuration), 1903-1921 (conclusion)
- **Constat** : Dockerfile, workflow de CI et unité systemd sont ce qu'une IA générative produit le mieux, et des hébergeurs documentent le pilotage par agent. La compétence à transmettre devient : décrire le besoin, relire, vérifier, limiter les accès. Le livre fournit la matière : son Dockerfile et son unité systemd contiennent justement des erreurs plausibles qui passent inaperçues.
- **Action** : Transformer les listages en exercices de relecture : « voici un fichier généré, trouvez ce qui empêchera la production de tenir », avec une commande de preuve pour chaque point (`kill -TERM`, `systemd-analyze verify`, `docker run` sans droits). Ajouter un encadré sur les accès : jetons à portée réduite, OIDC, `.env` hors du contexte de l'agent, validation humaine avant la production, plafond de dépense.
- **Preuve** (source web) : WebSearch : https://www.clever.cloud/developers/doc/ai-llms/ (« Drive Clever Cloud from an AI agent »). Erreurs plausibles démontrées dans CH06-08, CH06-16 et CH06-17.

## P3 — confort et maintenance

### CH06-21 · pm2 : la recette marche, l'environnement autour a vieilli

`Node 26` · taille S · non contre-vérifié · #458

- **Où** : chapter-06/index.adoc:1507-1559 ; images/pm2-start.png
- **Constat** : `pm2 start`, `startup`, `save` et `unstartup` fonctionnent toujours (v7). La capture montre l'affichage de 2018 (colonnes différentes). `pm2-windows-service`, recommandé pour Windows, est déprécié, et `node-windows` n'a publié que des bêtas.
- **Action** : Remplacer la capture par un bloc de texte (sortie v7), qui se met à jour sans outil graphique. Pour Windows, citer `pm2-installer` ou recommander un conteneur. Placer pm2 après systemd et dire quand il est inutile : PaaS, conteneur, systemd.
- **Preuve** (exécuté) : pm2 7.1.4 sous Node 26 : app.js démarrée en `fork`, HTTP répondu (« Starmie »), `pm2 save` réussi. `npm view pm2-windows-service deprecated` : « NO LONGER SUPPORTED. Use pm2-installer instead. » ; node-windows : 1.0.0-beta.8 (octobre 2024).

### CH06-25 · Marques renommées, rachetées ou relicenciées et liens à rafraîchir

`maintenance` · taille S · non contre-vérifié

- **Où** : chapter-06/index.adoc:481-482, 793, 967, 981-982, 991-998, 1417, 1507, 1770, 1871, 1877, 1287, 1683
- **Constat** : online.net est devenu Dedibox chez Scaleway ; Linode appartient à Akamai ; Gandi IaaS s'appelle GandiCloud VPS et « Simple Hosting » est vendu comme hébergement web Node.js ; Terraform est passé sous licence BSL chez IBM, avec OpenTofu comme fork libre. Les URL Snyk (`/vuln`, flux RSS) et Sentry (`/clients/node`) sont anciennes ; deux liens restent en http.
- **Action** : Mettre à jour noms et liens en une passe. Remplacer le flux RSS Snyk, dont l'existence n'est plus documentée, par la base GitHub Advisory. Citer OpenTofu à côté de Terraform.
- **Preuve** (source web) : WebSearch : https://www.linode.com/blog/linode/akamai_cloud_computing_price_update/, https://www.gandi.net/hosting/vps, https://www.gandi.net/fr/hosting/p/nodejs, https://encore.dev/articles/terraform-2026, https://docs.snyk.io/scan-with-snyk/snyk-open-source/manage-vulnerabilities/snyk-vulnerability-database. Le passage online.net vers Dedibox/Scaleway est une connaissance non vérifiée. Vérifié valide : https://nodejs.org/en/feed/vulnerability.xml (HTTP 200, dernière entrée le 17/12/2026).

### CH06-26 · Dix liens internes pointent vers des ancres inexistantes

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:107 (`lambda`), 234, 257, 325, 366 (`paas`, plus 314 en commentaire), 433 (`hosting.vm`) ; entrants : chapter-01/index.adoc:557, chapter-02/index.adoc:857 (`#security`), chapter-05/index.adoc:818 (`#lambda`)
- **Constat** : Les ancres réelles sont `hosting.lambda`, `hosting.paas` et `hosting.cloud`, et la section sécurité est découpée en `security.node` et `security.npm`. Les liens restent cliquables mais ne mènent nulle part.
- **À corriger dans ce constat** : Neuf liens visibles, et non dix, pointent vers des ancres absentes : 6 dans le chapitre, 3 depuis les chapitres 1, 2 et 5.
- **Action** : Renommer les cibles, ajouter une ancre `[[security]]` au début de la partie sécurité. Contrôler les ancres à la construction (Asciidoctor en mode verbeux ou petit script).
- **Preuve** (exécuté) : Script Node sur dist/chapter-06/index.html : cibles absentes `lambda`, `paas`, `hosting.vm` ; liens entrants cassés depuis chapter-01, chapter-02 et chapter-05. Les liens sortants du chapitre 6 vers les autres chapitres sont valides.
- **Recoupe** : OUTIL-10, WEB-6

### CH06-27 · Coquilles et un contresens de sécurité

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-06/index.adoc:1052, 1084, 1669, 1801, 1834, 1900
- **Constat** : L.1900 dit l'inverse de l'intention : « pour éviter d'exposer une surface d'attaque minimale ». L.1084 : « les relier au service et associer » (nom du service manquant). L.1052 : « equêtes ». L.1801 : « prevenu·e ». L.1834 : point final manquant. L.1669 : titre `nginx/phusionwebapp.conf` alors que le fichier est `phusion-webapp.conf`.
- **À corriger dans ce constat** : Cinq coquilles de confort et un contresens, l. 1900, à corriger en premier : « pour n'exposer qu'une surface d'attaque minimale ».
- **Action** : Corriger : « pour n'exposer qu'une surface d'attaque minimale », « au service API Gateway », « requêtes », « prévenu·e », ajouter le point, aligner le titre sur le nom du fichier.
- **Preuve** (lu dans le dépôt) : Lecture intégrale de chapter-06/index.adoc et de la liste des fichiers examples/nginx/.

### CH06-28 · package.json du chapitre : script mort, description fausse, dépendances vulnérables

`maintenance` · taille XS · contre-vérifié, nuancé

- **Où** : chapter-06/package.json:5-13, 21-26 ; chapter-06/examples/package.json ; chapter-06/package-lock.json
- **Constat** : `config:file-npm` lance `examples/config/file-npm.js`, qui n'existe pas. La description parle du « chapitre 7 ». `engines.node: ^10.0.0` provoque un avertissement EBADENGINE. Les dépendances cumulent 11 vulnérabilités, dont 2 critiques.
- **À corriger dans ce constat** : 11 failles avec le verrou, 4 (dont mysql2, critique) avec la commande donnée au lecteur. Script mort et description sont du confort ; mysql2 et raven sont déjà traités par CH06-10 et CH06-15.
- **Action** : Supprimer le script, corriger la description, passer `engines` à `>=26`. Monter express 5, mysql2 3 et remplacer raven par @sentry/node, dans les deux package.json, puis régénérer le verrou.
- **Preuve** (exécuté) : logs/ci-chapter-06-26.log : EBADENGINE, 11 vulnerabilities (3 low, 2 moderate, 4 high, 2 critical). `ls examples/config` : absent. app.js vérifiée avec express 5 sous Node 26.

### CH06-29 · Le test de sentry.js ne vérifie pas le code de sortie

`maintenance` · taille XS · non contre-vérifié

- **Où** : tests/examples-config.js:279 (et 28, 368)
- **Constat** : La configuration utilise `errorCode: 1` au lieu de `exitCode: 1`. tape-spawn ignore cette clé, donc le code de sortie n'est jamais contrôlé pour ces trois exemples ; seul le texte de stderr l'est.
- **Action** : Renommer la clé en `exitCode`. Avec @sentry/node, adapter l'expression stderr, puisque le message « no DSN provided » de raven disparaît.
- **Preuve** (exécuté) : logs/tape-10.log : sentry.js n'a qu'une assertion (« matched /no DSN provided… »), alors que sql-connect.js affiche aussi « exit code = 1 ». node_modules/tape-spawn/index.js ne compare que si `exitCode` est un nombre.

## Ce qui n'a pas pu être vérifié

Accès direct aux sites des hébergeurs impossible (domaines filtrés) : leur statut vient de WebSearch, dont les résumés citent parfois des sources secondaires. À confirmer à la main avant rédaction : RunKit, conditions d'UptimeRobot, disponibilité générale de nodejs26.x sur Lambda, tarifs de Gandi, Linode, DigitalOcean, EC2 et Scalingo. Statuts de CircleCI, New Relic, Puppet, Chef, DigitalOcean non établis ; Slackin : état « archivé » non vérifié. Aucune image Docker construite (pas de démon), nginx, Passenger, nvm et Ansible non exécutés. 9 captures sur 21 non ouvertes : alwaysdata-process-list, alwaysdata-site-informations, docker-automated-build, glitch-app, glitch-github-import, heroku-github-import, runkit-notebook, snyk-dashboard, travisci-secrets. sql-connect.js testé contre un faux serveur, pas une vraie base MySQL. Effets de bord dans le bac à sable : mon essai de `pm2 startup` a créé une unité dans /etc/systemd/system, que j'ai supprimée ; et un essai de filtre sur tests/examples.js dans repo26 a exécuté des exemples d'autres chapitres, sans fichier modifié constaté hors de .git et node_modules. Rien n'a été modifié dans /home/user/nodebook.
