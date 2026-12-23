# Le tri des 360 constats entre v1 et v2

Chaque constat vient de [l'inventaire](README.md) ; son détail est dans la fiche de son chapitre.
Les règles sont celles [du plan](../plan-1.1.0-et-v2.md) : en v1, les exemples et leurs dépendances ne changent pas, sauf pour la sécurité.

| Sort | Constats |
|---|---|
| Corrigé en v1 | 144 |
| Signalé par une note en v1, corrigé en v2 | 40 |
| Réservé à la v2 | 175 |
| Abandonné | 1 |

## Lot 1 · fait (8)

- **OUTIL-07** : La chaîne de tests fait partie de la v1 ; la configuration par défaut n'est plus perdue.
- **OUTIL-08** : La chaîne de tests fait partie de la v1 ; les entrées mortes et les attentes fausses sont retirées.
- **OUTIL-09** : La construction affiche maintenant les avertissements et échoue si du contenu est perdu.
- **OUTIL-13** : Le DocBook n'était pas du XML valide et du contenu du chapitre 8 se perdait ; le contrôle est en place.
- **OUTIL-17** : L'auteur veut une chaîne de tests en v1 ; le workflow Node 10 est en place.
- **CH06-29** : L'option errorCode, ignorée par les tests, est remplacée par exitCode. *(doublon de OUTIL-08)*
- **CH08A-13** : Les entrées mortes et l'option errorCode sont corrigées dans les tests. *(doublon de OUTIL-08)*
- **WEB-7** : C'est le même DocBook invalide, corrigé et contrôlé. *(doublon de OUTIL-13)*

## Lot 2 · sécurité (9)

- **OUTIL-27** : Une clé de déploiement chiffrée est publiée dans le dépôt ; l'auteur doit la révoquer, puis on la supprime.
- **CH01-02-02** : La commande Homebrew imprimée ne marche plus et fait exécuter un script distant ; il faut la remplacer par la commande officielle.
- **CH05-17** : Le texte affirme que l'audit garantit un projet non compromis, ce qui est faux et dangereux.
- **CH07-07** : La vérification que le livre recommande contre la traversée de chemin se contourne.
- **CH07-08** : L'exemple présenté comme une amélioration livre n'importe quel fichier du disque.
- **CH07-09** : helmet est branché après les fichiers statiques, qui sortent sans protection.
- **CH07-11** : Le rôle du secret de session est mal expliqué, ce qui pousse à une mauvaise configuration.
- **CH09-2** : polyfill.io est un domaine compromis depuis 2024 ; l'auteur l'a cité lui-même.
- **WEB-12** : RunKit est traité par OUTIL-06 ; il reste un script tiers chargé depuis unpkg sur chaque page, à héberger avec le livre.

## Lot 3 · navigateur (3)

- **OUTIL-06** : L'auteur demande que l'exécution des exemples dans le navigateur remarche en v1.
- **CH03-01** : Ce sont les exemples du chapitre 3 qui dépendaient de RunKit. *(doublon de OUTIL-06)*
- **CH04-07** : Ce sont les blocs du chapitre 4 qui dépendaient de RunKit. *(doublon de OUTIL-06)*

## Lot 4 · module npm (5)

- **OUTIL-01** : Le lecteur installe aujourd'hui la version 0.1.0 de 2014, sans la commande nodebook : publier une version aux engines corrigés répare le livre sans le faire évoluer.
- **OUTIL-02** : La lecture hors ligne promise par le README répond 404 partout ; le correctif tient en une ligne.
- **OUTIL-03** : La commande annonce un succès quand npm échoue ; rendre le bon code de sortie est une correction.
- **OUTIL-21** : C'est de la sécurité sans rupture ; garder un verrou que npm 6 sait lire, donc pas la version 3.
- **OUTIL-29** : La publication doit emporter les pages construites et des engines justes, sinon OUTIL-01 revient.

## Lot 5 · commandes à recopier (12)

- **CH01-02-10** : La commande donnée pour OpenBSD n'existe pas et les BSD ne sont pas des Linux : c'est faux depuis l'origine.
- **CH04-03** : Lancé depuis le dossier indiqué par le livre, l'exemple n'affiche rien ; préciser le dossier suffit.
- **CH04-05** : Node 10 refuse de démarrer avec les deux options telles qu'elles sont écrites.
- **CH04-06** : Au moins une des trois commandes est fausse partout : gzip doit être gunzip.
- **CH05-01** : La commande affichée contient un attribut non remplacé, juste avant un rm -rf node_modules.
- **CH05-02** : Trois package.json à recopier sont du JSON invalide depuis l'origine.
- **CH05-03** : Sous Node 10, npm i -g npm installe npm 12, qui ne démarre plus : il faut écrire npm@6.
- **CH05-13** : npm uninstall cowsay oublie --global et ne désinstalle rien.
- **CH07-03** : Le script dev du package.json imprimé ne lance jamais la compilation CSS.
- **CH08A-04** : Sans guillemets autour de eval, l'autocomplétion n'est jamais enregistrée.
- **CH08A-18** : Deux configurations à recopier sont fausses : npm-run-script et la sévérité « none ».
- **CH09-4** : Quatre commandes imprimées échouent, quelle que soit la version de Node.

## Lot 5 · bandeau et dates (11)

- **OUTIL-23** : L'encadré présente Node 10 comme la version recommandée de l'année en cours, ce qui est faux.
- **OUTIL-25** : La page d'accueil parle de 2018 au présent ; il suffit de dater l'édition.
- **OUTIL-26** : Chaque page invite à acheter un livre papier que l'éditeur annonce indisponible.
- **CH01-02-19** : C'est le même encadré, inclus dans huit pages. *(doublon de OUTIL-23)*
- **CH01-02-37** : L'avant-propos promet un livre « actualisé en permanence », ce qui est faux depuis 2022.
- **CH01-02-40** : C'est le même encart d'achat, présent sur toutes les pages. *(doublon de OUTIL-26)*
- **CH03-13** : L'attribut docyear fabrique une année fausse dans la sortie d'un exemple et dans le calendrier ECMAScript.
- **CH05-07** : C'est le même encadré de versions. *(doublon de OUTIL-23)*
- **WEB-3** : C'est le même encart d'achat ; ne rien annoncer sur une 2e édition chez l'éditeur. *(doublon de OUTIL-26)*
- **WEB-4** : C'est la même phrase sur les versions recommandées. *(doublon de OUTIL-23)*
- **WEB-10** : Le lecteur doit voir la version de Node, la date et la licence de l'édition qu'il lit.

## Lot 5 · affichage (7)

- **OUTIL-11** : La numérotation des sections est décalée d'un chapitre sur le site.
- **OUTIL-12** : L'extension maison efface du texte dans des commandes et des traces d'erreur affichées.
- **OUTIL-15** : Cinq listes s'affichent en un seul paragraphe ; une ligne vide suffit à les réparer.
- **CH01-02-05** : C'est l'une des cinq listes non rendues ; la PR 423 corrige la syntaxe sans toucher au fond. *(doublon de OUTIL-15)*
- **CH03-15** : Du balisage AsciiDoc reste visible à l'écran.
- **CH05-10** : Le balisage ##--## s'affiche tel quel dans les commandes.
- **WEB-5** : C'est la même numérotation décalée. *(doublon de OUTIL-11)*

## Lot 5 · liens (22)

- **OUTIL-10** : Des liens internes ne mènent nulle part, quelle que soit la version de Node.
- **OUTIL-28** : Une seule correction dans l'extension MDN répare les 13 liens mal formés.
- **CH01-02-07** : Le dépôt nvm a changé d'organisation ; l'ancienne adresse répond encore, mais autant donner la bonne.
- **CH01-02-08** : Deux des trois outils cités pour Windows sont abandonnés et le troisième a déménagé.
- **CH01-02-21** : Ce sont cinq des liens internes cassés du constat général. *(doublon de OUTIL-10)*
- **CH01-02-22** : Le compte cité dépend d'un service fermé en 2018, donc avant la parution.
- **CH01-02-35** : Des adresses ont changé ; les remplacer ne modifie pas le propos.
- **CH03-02** : Même gabarit MDN à corriger dans l'extension. *(doublon de OUTIL-28)*
- **CH03-14** : Ce sont les liens internes cassés du chapitre 3. *(doublon de OUTIL-10)*
- **CH03-18** : Les deux liens de compatibilité sont cassés ; le propos ne change pas.
- **CH04-15** : Ce sont les liens internes cassés du chapitre 4. *(doublon de OUTIL-10)*
- **CH04-16** : Des renvois et une légende mènent au mauvais endroit.
- **CH05-38** : Des adresses ont changé ; les remplacer ne modifie pas le propos.
- **CH06-25** : Des marques et des adresses ont changé ; les remplacer ne modifie pas le propos.
- **CH06-26** : Ce sont les liens internes cassés du chapitre 6. *(doublon de OUTIL-10)*
- **CH07-14** : Ce sont les liens internes cassés du chapitre 7. *(doublon de OUTIL-10)*
- **CH07-20** : Des services et des adresses cités ont changé, dont Parse, fermé avant la parution.
- **CH08A-40** : Des noms et des liens ont changé ; le classement des modules ne bouge pas en v1.
- **CH08A-46** : Ce sont les liens internes cassés du chapitre 8 et de l'annexe A. *(doublon de OUTIL-10)*
- **CH09-8** : Des adresses et des projets ont changé de nom.
- **WEB-6** : Ce sont les mêmes liens internes cassés. *(doublon de OUTIL-10)*
- **WEB-14** : C'est le même gabarit MDN. *(doublon de OUTIL-28)*

## Lot 5 · coquilles (12)

- **CH01-02-36** : Ce sont des coquilles et une comparaison inexacte.
- **CH03-16** : Ce sont des coquilles et des légendes décalées.
- **CH04-12** : La PR 520 corrige des commentaires d'exemples et se fusionne telle quelle.
- **CH04-13** : La PR 463 corrige cinq coquilles et se fusionne telle quelle.
- **CH04-14** : Ce sont des coquilles que la PR 463 ne couvre pas.
- **CH05-36** : Ce sont des coquilles ; la PR 464 est prête.
- **CH06-27** : Ce sont des coquilles, dont un contresens de sécurité à la ligne 1900, à corriger en premier.
- **CH07-16** : La PR 465 est prête et juste.
- **CH07-17** : Ce sont des coquilles que la PR 465 ne couvre pas.
- **CH08A-09** : Un mot est faux dans une légende.
- **CH08A-47** : Ce sont des coquilles et de petites inexactitudes.
- **CH09-7** : Ce sont des coquilles.

## Lot 5 · errata, chapitres 1 à 4 (22)

- **CH01-02-06** : Les deux affirmations étaient déjà fausses avec les versions publiées sous Node 10.
- **CH01-02-11** : Un Raspberry Pi n'est pas un microcontrôleur ; Node 10 a bien des binaires ARMv6 et ARMv7.
- **CH01-02-12** : Le module http2 est déjà compris dans Node 10 sans option de compilation.
- **CH01-02-14** : Le texte autorise Vista, alors que Node 10 demande déjà Windows 7 : une phrase à corriger.
- **CH01-02-27** : HTTP/2 n'a jamais été prévu pour remplacer WebSockets ; une phrase à corriger.
- **CH01-02-28** : Le bytecode et le langage machine sont confondus, quelle que soit la version de Node.
- **CH03-03** : L'explication d'async/await est inversée : await ne met pas l'interpréteur en pause.
- **CH03-04** : setTimeout et console ne viennent pas d'ECMAScript, sous Node 10 non plus.
- **CH03-06** : Le texte laisse croire que super() est facultatif, alors que son absence lève une erreur.
- **CH03-07** : Trois affirmations sur les expressions régulières sont fausses depuis l'origine.
- **CH03-08** : Le texte ne dit pas que sort() trie comme du texte, ce qui trompe avec des nombres.
- **CH03-09** : Les sorties annoncées ne valent que pour un fuseau et une langue ; il faut le préciser.
- **CH03-10** : MIN_VALUE est mal décrit : c'est le plus petit nombre positif, pas le plus petit nombre.
- **CH03-11** : Le texte appelle « portée lexicale » ce qui est la portée de bloc.
- **CH03-12** : Le texte dit le résultat absent alors que l'exemple l'affiche déjà sous Node 10.
- **CH03-17** : Ce sont des erreurs de fait dans un encadré historique.
- **CH03-29** : L'opérateur « rest » est appelé « spread » dans la décomposition.
- **CH04-08** : %O et %o sont décrits à l'envers.
- **CH04-09** : Des fiches de référence sont fausses depuis l'origine.
- **CH04-10** : Le caractère mal affiché est attribué à tort à l'ASCII.
- **CH04-11** : Des sorties recopiées ne correspondent pas à ce que les exemples affichent sous Node 10.
- **CH04-27** : Le texte annonce des morceaux d'environ 10 Ko, alors qu'ils atteignent 64 Kio sous Node 10.

## Lot 5 · errata, chapitres 5 à 9 et annexe A (25)

- **CH05-08** : Dire que les mises à jour majeures sont toujours manuelles est inexact dès npm 6.
- **CH05-11** : Le message cité vient d'ESLint et non de npm.
- **CH05-24** : La colonne « Obligatoire » est fausse dès npm 6 : seuls le nom et la version sont exigés.
- **CH05-26** : Deux valeurs du tableau sont déjà fausses avec npm 6 : access et proxy.
- **CH05-39** : L'explication de « * » est inexacte et le cas des versions 0.x manque, quelle que soit la version de npm.
- **CH06-10** : Le texte annonce une liste de tables que le script n'affiche pas.
- **CH06-20** : Sans indication, Heroku prend la version LTS et non la dernière version : une phrase à corriger.
- **CH06-22** : Le texte compte trois niveaux de gravité alors qu'il y en a quatre.
- **CH06-23** : Le texte promet un retour en arrière que l'exemple ne contient pas : corriger la phrase suffit.
- **CH07-06** : Le texte annonce un cookie valable pour les sous-domaines, ce qui est faux sans l'attribut Domain.
- **CH07-10** : Le tableau annonce un résultat que l'exemple ne produit pas.
- **CH07-12** : Le module décrit sous le nom jshttp est en réalité httpstat.
- **CH07-13** : Sous PowerShell, curl désigne une autre commande : une phrase évite l'erreur (non essayé sous Windows).
- **CH07-18** : Des approximations techniques trompent, quelle que soit la version de Node.
- **CH07-31** : « Tout est du texte » ne vaut que pour HTTP/1.1, et le corps peut déjà y être binaire.
- **CH08A-07** : L'exemple affiche la date en plus de l'heure annoncée, déjà sous Node 10.
- **CH08A-08** : Des sorties imprimées ne correspondent pas à ce que les exemples affichent sous Node 10.
- **CH08A-10** : minimist n'interprète pas « --country FR UK » comme annoncé.
- **CH08A-17** : La sortie des gabarits diffère de celle que le texte promet, quelle que soit la version.
- **CH08A-22** : Des légendes et des sorties de l'annexe A ne correspondent pas aux outils.
- **CH08A-34** : L'encadré Windows promet à tort de tester Windows depuis Linux, et l'image doit être fixée à node:10-alpine.
- **CH08A-48** : Des modules sont mal décrits, quelle que soit la version de Node.
- **CH09-3** : Un module ECMAScript accède bien aux variables globales de la page.
- **CH09-5** : Le texte ne dit pas que la page polyfill-import.html doit d'abord être assemblée pour fonctionner.
- **CH09-6** : Trois affirmations sont fausses depuis l'origine.

## Lot 5 · notes sur les services et outils (28)

- **CH01-02-01** : Les trois services en ligne présentés sont inutilisables pour un nouveau lecteur ; une note datée suffit en v1.
- **CH01-02-03** : Atom est archivé et sans correctifs de sécurité depuis 2022 : une note le dit, le choix d'éditeurs se refait en v2.
- **CH01-02-09** : Les scripts NodeSource et la formule Homebrew de Node 10 ont disparu : une note renvoie vers nvm ou l'archive de nodejs.org.
- **CH01-02-23** : La fondation a changé de forme en 2019 : une seule note datée couvre les acteurs du chapitre 1.
- **CH01-02-24** : Joyent n'est plus propriétaire de la marque : même note datée du chapitre 1.
- **CH01-02-25** : npm appartient à GitHub depuis 2020 : même note datée du chapitre 1.
- **CH01-02-26** : Node Security Platform est fermé : même note datée du chapitre 1.
- **CH05-18** : npm a changé l'authentification et les jetons : une note avertit avant de publier.
- **CH05-19** : C'est le même exemple Travis ; la note du chapitre 6 vaut aussi ici. *(doublon de CH06-06)*
- **CH06-01** : Glitch n'héberge plus rien : une note évite au lecteur trois manipulations impossibles.
- **CH06-02** : Webtask a fermé en 2020 : une note le dit.
- **CH06-03** : now est devenu Vercel et son modèle a changé : une note le dit.
- **CH06-04** : Heroku n'a plus d'offre gratuite : une note le dit.
- **CH06-05** : RunKit n'est plus un service où déployer : même note que pour le chapitre 2. *(doublon de CH01-02-01)*
- **CH06-06** : Travis n'est plus gratuit d'office et CodeShip a fermé : une note le dit.
- **CH06-07** : Même changement des jetons npm : une note avertit. *(doublon de CH05-18)*
- **CH06-11** : Slackin, l'application déployée par la recette Ansible, ne fonctionne plus depuis 2021.
- **CH06-12** : La construction automatique de Docker Hub est payante et disparaît le 1er avril 2027.
- **CH06-13** : MinIO n'est plus maintenu : une note évite de le choisir aujourd'hui.
- **CH06-14** : Pingdom n'a plus d'offre gratuite, contrairement au texte.
- **CH06-24** : Tous les tarifs datent de 2018 : une note le dit au-dessus des tableaux.
- **CH07-27** : X-XSS-Protection est une consigne de sécurité périmée : une phrase le dit et cite Content-Security-Policy.
- **CH08A-12** : Installer faker à la main donne aujourd'hui une coquille vide : une note indique la version 4.
- **CH08A-19** : La configuration husky montrée n'a plus d'effet et n'affiche aucune erreur : une note indique la version à installer.
- **CH08A-20** : npx a11y repose sur PhantomJS, abandonné, et échoue sur les systèmes récents.
- **CH08A-21** : Le nom nitrogen désigne aujourd'hui un tout autre module : une note évite une mauvaise installation.
- **CH08A-23** : pkg est archivé et embarque un Node qui n'est plus maintenu : une note le dit.
- **CH09-17** : C'est le même exemple Travis ; la note du chapitre 6 vaut aussi ici. *(doublon de CH06-06)*

## Lot 5 · notes sur les exemples faux (12)

- **CH03-05** : L'accesseur isbn renvoie « 99 » au lieu d'un numéro d'ISBN : l'exemple est faux depuis l'origine.
- **CH03-28** : L'exemple de dédoublonnage affiche des valeurs null au lieu d'un tableau sans doublon.
- **CH04-02** : L'exemple plante déjà sous Node 10 : deux instructions sont inversées.
- **CH06-08** : Le service systemd imprimé ne peut pas démarrer tel qu'il est écrit.
- **CH06-09** : Les renvois du livre rendent invalides les fichiers de configuration livrés au lecteur.
- **CH07-04** : La directive Max-Age est mal écrite, donc le cookie n'expire pas comme annoncé.
- **CH07-05** : Deux serveurs plantent dès la première visite sans cookie.
- **CH08A-01** : Sous Linux, le script du shebang ne démarre pas, car un renvoi du livre est collé à la première ligne.
- **CH08A-02** : Les exemples de flux perdent sans rien dire tout ce qui dépasse 64 Ko, déjà sous Node 10.
- **CH08A-03** : Une clé mal nommée annule les valeurs par défaut : un mot à corriger.
- **CH08A-11** : Le script tire un nombre entre 0 et 99 en annonçant 1 à 100 : petit bug présent depuis l'origine.
- **CH08A-14** : L'exemple redis n'a jamais fonctionné.

## Lot 6 · site (8)

- **OUTIL-04** : La feuille de style est en 404 sur toutes les pages ; il faut rétablir l'affichage d'origine, hébergé avec le livre.
- **OUTIL-05** : Le lien « Retour au sommaire » mène à une 404 sur toutes les pages.
- **OUTIL-16** : Sans déploiement qui vise le bon hébergeur, aucune correction de la v1 n'atteint le lecteur.
- **OUTIL-24** : Les badges morts et les liens cassés du README se corrigent en une fois, sans toucher au livre.
- **WEB-1** : C'est la même feuille de style en 404. *(doublon de OUTIL-04)*
- **WEB-2** : C'est le même déploiement à rétablir. *(doublon de OUTIL-16)*
- **WEB-8** : C'est le même pied de page, avec ses icônes bloquées. *(doublon de OUTIL-05)*
- **WEB-13** : Contraste et débordement sur mobile se corrigent dans la feuille de style qu'on rétablit.

## Réservé à la v2 (175)

- **OUTIL-14** : La sortie OpenDocument ne sert qu'à une édition papier : attendre la réponse d'Eyrolles avant d'y toucher.
- **OUTIL-18** : Le module node:test n'existe pas sous Node 10 : c'est un changement d'outil.
- **OUTIL-19** : Retirer les dépendances d'exécution du module est une refonte, pas une correction.
- **OUTIL-20** : ESLint 10 ne tourne pas sous Node 10 et change tout le format de configuration.
- **OUTIL-22** : Asciidoctor.js 4 est incompatible avec Node 10 ; la v1 s'arrête à la 2.2.9.
- **OUTIL-30** : Le sort du brouillon de 2019 et des annexes B, C et D se décide avec le plan de la v2.
- **OUTIL-31** : Produire les sorties affichées à partir de l'exécution est le chantier des assertions, prévu en v2.
- **OUTIL-32** : Une sortie Markdown est une nouveauté, pas une correction. *(doublon de WEB-17)*
- **OUTIL-33** : Des conventions écrites pour les agents servent au chantier v2, pas au lecteur de la v1.
- **CH01-02-04** : La section décrit bien le cycle de vie de Node 10 ; le nouveau modèle appartient à la v2.
- **CH01-02-13** : Les images node:10 existent toujours ; les nouvelles variantes relèvent de Node 26.
- **CH01-02-15** : Les prérequis macOS de Node 26 sont un ajout, pas une erreur du livre.
- **CH01-02-16** : Prix, extensions et captures d'éditeurs sont datés, mais le bandeau suffit à le dire en v1.
- **CH01-02-17** : La place de l'assistant dans l'éditeur est un sujet nouveau.
- **CH01-02-18** : Changer l'ordre du chapitre est une évolution.
- **CH01-02-20** : Regrouper les attributs de version prépare le passage à Node 26 et ne change rien pour le lecteur.
- **CH01-02-29** : L'encadré Rhino raconte une histoire datée ; il est périmé, pas faux pour 2018.
- **CH01-02-30** : Les chiffres sont explicitement datés de 2018 ; la seule phrase non datée est traitée par OUTIL-25.
- **CH01-02-31** : Présenter Deno et Bun est du contenu nouveau.
- **CH01-02-32** : Refonder les arguments pour ou contre Node change la philosophie du chapitre.
- **CH01-02-33** : Ce sont deux compléments sur l'actualité du projet.
- **CH01-02-34** : Une chronologie sourcée est un ajout.
- **CH01-02-38** : Dire pourquoi apprendre Node à l'heure de l'IA est un nouveau propos.
- **CH01-02-39** : Le pacte de lecture sur l'IA est un nouveau propos.
- **CH01-02-41** : Seul l'auteur peut relire ses repères personnels, au moment de la nouvelle édition.
- **CH03-19** : Citer Twitter dans un objet d'exemple n'empêche rien de fonctionner.
- **CH03-20** : Les métadonnées indiquent Node 10, ce qui est juste pour la v1.
- **CH03-21** : Le tri des nouveautés du langage sert à réécrire le chapitre.
- **CH03-22** : C'est le même changement d'ESLint, utile seulement pour une syntaxe plus récente. *(doublon de OUTIL-20)*
- **CH03-23** : Temporal n'existe pas sous Node 10.
- **CH03-24** : L'avertissement est juste : le Node 10 officiel n'affiche les dates qu'en anglais.
- **CH03-25** : await au niveau du module n'existe pas sous Node 10.
- **CH03-26** : Les opérateurs ?. et ?? n'existent pas sous Node 10.
- **CH03-27** : toSorted, toReversed et at n'existent pas sous Node 10.
- **CH03-30** : Les champs privés de classe n'existent pas sous Node 10.
- **CH03-31** : Accents, groupes nommés et replaceAll sont des ajouts.
- **CH03-32** : Passer les exemples en modules ECMAScript se décide pour tout le livre. *(doublon de CH04-40)*
- **CH03-33** : Raconter autrement l'histoire du langage est une réécriture.
- **CH03-34** : Ajouter let, try/catch ou le ternaire est du contenu nouveau.
- **CH03-35** : Passer du catalogue à la lecture critique change la pédagogie.
- **CH03-36** : Vérifier les sorties annoncées passe par les assertions, prévues en v2. *(doublon de OUTIL-31)*
- **CH03-37** : Node 10 n'exécute pas TypeScript. *(doublon de CH04-33)*
- **CH04-01** : Sous Node 10, les deux scripts rendent bien la main : la régression vient des versions récentes.
- **CH04-04** : La commande node -r esm fonctionne sous Node 10 : elle ne casse qu'avec les versions récentes.
- **CH04-17** : Passer les attributs en v26 relève de la v2 ; les liens vers la documentation de Node 10 restent justes. *(doublon de CH01-02-20)*
- **CH04-18** : Des captures de 2018 montrent bien l'interface de l'époque ; les refaire est une modernisation.
- **CH04-19** : Les commandes de la section marchent sous Node 10 ; la réécriture va en v2.
- **CH04-20** : Ce piège n'apparaît qu'avec un npm récent. *(doublon de CH04-19)*
- **CH04-21** : Sous Node 10, une promesse rejetée n'arrête pas le processus : le livre est juste.
- **CH04-22** : url.parse n'est pas déprécié à l'exécution sous Node 10.
- **CH04-23** : fetch n'est pas natif sous Node 10.
- **CH04-24** : Les valeurs par défaut du serveur HTTP ont changé après Node 10.
- **CH04-25** : fs.promises existe déjà dans Node 10.24, mais le chapitre enseigne les fonctions de rappel : changer de style est une évolution.
- **CH04-26** : Même cause : les promesses natives de fs. *(doublon de CH04-25)*
- **CH04-28** : events.once et EventTarget sont des ajouts.
- **CH04-29** : Les fichiers .env natifs et parseArgs n'existent pas sous Node 10.
- **CH04-30** : La fragilité n'apparaît qu'avec des modules ECMAScript.
- **CH04-31** : L'option --permission n'existe pas sous Node 10.
- **CH04-32** : Les options citées en manque sont celles de Node 26.
- **CH04-33** : Exécuter TypeScript directement n'existe pas sous Node 10.
- **CH04-34** : Les différences avec le navigateur ont disparu après Node 10.
- **CH04-35** : La liste est présentée comme partielle ; la compléter est un ajout.
- **CH04-36** : La documentation de Node 10 compte bien trois niveaux ; le quatrième est venu après.
- **CH04-37** : Les traces d'erreur affichées sont celles de l'époque de Node 10.
- **CH04-38** : La bannière et await dans le REPL viennent de versions récentes.
- **CH04-39** : Des chiffres de performance datés ne se corrigent qu'en refaisant les mesures.
- **CH04-40** : Passer tous les exemples en modules ECMAScript change ce que le livre enseigne.
- **CH04-41** : Mettre await avant les fonctions de rappel change la pédagogie du chapitre.
- **CH04-42** : Reprendre le brouillon « Concepts » réorganise le chapitre.
- **CH04-43** : Passer du catalogue au modèle mental est une refonte.
- **CH04-44** : Faire du débogage le cœur du chapitre est une refonte.
- **CH04-45** : Même chantier : produire les sorties affichées par l'exécution. *(doublon de OUTIL-31)*
- **CH04-46** : Découper la page change les adresses publiées. *(doublon de WEB-15)*
- **CH05-04** : Avec npm 6, la démonstration lodash donne bien le résultat expliqué.
- **CH05-05** : Les sorties affichées sont celles de npm 6.
- **CH05-06** : Rafraîchir le verrou dans les plages actuelles retire des failles critiques sans changer le chapitre.
- **CH05-09** : Avec npm 6, toutes les sections deviennent bien des variables d'environnement.
- **CH05-12** : Les messages décrits sont ceux de npm 6.
- **CH05-14** : Les captures et indicateurs du site npm datent de 2018 ; les refaire est une modernisation.
- **CH05-15** : cost-of-modules fonctionne sous Node 10 et donne des chiffres justes.
- **CH05-16** : L'installation automatique des dépendances complémentaires date de npm 7.
- **CH05-20** : node --test et node --watch n'existent pas sous Node 10.
- **CH05-21** : L'exemple marche sous Linux et macOS ; changer de module est une évolution.
- **CH05-22** : node --run n'existe pas sous Node 10.
- **CH05-23** : Le champ type de package.json n'a pas d'effet sous Node 10.
- **CH05-25** : Le verrou en version 1 est celui de npm 6.
- **CH05-27** : L'option --production est la bonne avec npm 6.
- **CH05-28** : Avec npm 6 et l'adresse du livre, git clone tout l'historique : l'explication reste juste.
- **CH05-29** : La démonstration est juste ; le tableau demandé est un ajout.
- **CH05-30** : La comparaison avec Yarn est datée ; pnpm et Bun sont des ajouts.
- **CH05-31** : Supprimer la section Bower change le contenu enseigné.
- **CH05-32** : Repenser la confiance dans les paquets est un changement de propos.
- **CH05-33** : Ouvrir par « ai-je besoin d'un module ? » change la philosophie du chapitre.
- **CH05-34** : Vérifier un module proposé par une IA est un sujet nouveau.
- **CH05-35** : Les scripts npm comme contrat commun sont un nouveau propos.
- **CH05-37** : Les sorties de terminal affichées sont celles de l'époque.
- **CH05-40** : Écrire les textes alternatifs se fait avec les nouvelles images.
- **CH05-41** : Expliquer les permissions de l'installation globale est un ajout.
- **CH05-42** : Les scopes et registres privés sont des ajouts.
- **CH05-43** : Le blocage des scripts d'installation vient d'un npm récent.
- **CH06-15** : raven fonctionne encore sous Node 10 ; passer au module @sentry/node change l'exemple.
- **CH06-16** : Le Dockerfile est à moderniser, mais il fonctionne avec Node 10.
- **CH06-17** : L'arrêt propre d'une application est un sujet nouveau.
- **CH06-18** : L'option --env-file n'existe pas sous Node 10.
- **CH06-19** : La forme de Lambda a changé avec les environnements récents.
- **CH06-21** : La recette pm2 marche ; rafraîchir ce qui l'entoure est une évolution.
- **CH06-28** : Retirer le script mort, corriger la description et rafraîchir le verrou ne change rien au chapitre.
- **CH06-30** : Retirer ou refaire 21 captures suit la réécriture du chapitre.
- **CH06-31** : Réorganiser le chapitre autour d'un contrat de déploiement est une refonte.
- **CH06-32** : Un registre daté des services est une nouveauté.
- **CH06-33** : HTTPS, proxy inverse et journaux sont du contenu nouveau.
- **CH06-34** : Déployer avec un agent est un sujet nouveau.
- **CH06-35** : Passer les attributs à Node 26 est l'objet même de la v2. *(doublon de CH01-02-20)*
- **CH07-01** : Sous Node 10, le chapitre s'installe : le blocage vient des versions récentes.
- **CH07-02** : L'exemple dépend de node-sass, qui s'installe sous Node 10.
- **CH07-15** : Tester vraiment les serveurs demande les assertions, prévues en v2.
- **CH07-19** : Deux modules utilisés ne sont pas déclarés et un script est mort.
- **CH07-21** : node:sqlite n'existe pas sous Node 10.
- **CH07-22** : Ce n'est qu'une étape du passage à node:sqlite. *(doublon de CH07-21)*
- **CH07-23** : Passer à Express 5 est un changement de version majeure.
- **CH07-24** : Les API natives citées n'existent pas sous Node 10.
- **CH07-25** : url.parse n'affiche aucun avertissement sous Node 10.
- **CH07-26** : node:test n'existe pas sous Node 10.
- **CH07-28** : node --watch n'existe pas sous Node 10.
- **CH07-29** : Les environnements Lambda récents refusent ce modèle, pas ceux de l'époque.
- **CH07-30** : Choisir les frameworks conseillés est un travail éditorial de la v2.
- **CH07-32** : Les quatre sections restées en commentaire sont du contenu à écrire.
- **CH07-33** : Annoncer « natif d'abord » change la philosophie du chapitre.
- **CH07-34** : La relecture de code généré est un sujet nouveau.
- **CH07-35** : Tester par HTTP change l'exemple et la méthode enseignée.
- **CH07-36** : Les Server-Sent Events dans ce chapitre sont un ajout.
- **CH08A-05** : yargs est utilisé par sept exemples sans être déclaré dans le chapitre.
- **CH08A-06** : Deux exécutables déclarés n'ont pas de shebang : ajouter la ligne ou retirer l'entrée.
- **CH08A-15** : restify 7 marche sous Node 10 ; il plante seulement avec les versions récentes.
- **CH08A-16** : L'exemple SQLite s'installe sous Node 10 ; le blocage vient des versions récentes.
- **CH08A-24** : util.parseArgs n'existe pas sous Node 10.
- **CH08A-25** : util.styleText n'existe pas sous Node 10.
- **CH08A-26** : Le blocage n'apparaît qu'en montant les modules de version.
- **CH08A-27** : readline/promises n'existe pas sous Node 10.
- **CH08A-28** : fs.glob n'existe pas sous Node 10.
- **CH08A-29** : node:stream/consumers n'existe pas sous Node 10 ; à faire avec la réécriture des mêmes fichiers.
- **CH08A-30** : node:test n'existe pas sous Node 10.
- **CH08A-31** : C'est une évolution de yargs, sans effet sur la version installée par le chapitre.
- **CH08A-32** : fetch et le npx récent ne sont pas dans Node 10.
- **CH08A-33** : Remplacer ces modules par du natif est un choix de modernisation.
- **CH08A-35** : Écrire un script en TypeScript n'existe pas sous Node 10.
- **CH08A-36** : Réagir aux changements de fichiers est une section nouvelle.
- **CH08A-37** : Les manques décrits existent bien sous Node 10.
- **CH08A-38** : Ces configurations marchent avec les versions installées par le chapitre.
- **CH08A-39** : Trier les modules à garder est un choix de l'auteur pour la nouvelle annexe.
- **CH08A-41** : Écrire pour les humains, les scripts et les agents est un nouveau propos.
- **CH08A-42** : Mettre le natif d'abord change la philosophie du chapitre.
- **CH08A-43** : Remplacer l'annexe catalogue est une refonte.
- **CH08A-44** : Partir de l'aide et des tests change la pédagogie.
- **CH08A-45** : Rafraîchir le verrou dans les plages actuelles retire des failles critiques sans réécriture.
- **CH09-1** : Sous Node 10, le chapitre s'installe : le blocage vient des versions récentes.
- **CH09-9** : Le problème posé par la section existait à l'époque de Node 10.
- **CH09-10** : Remplacer Browserify et Babel change l'outil enseigné.
- **CH09-11** : Remplacer React 15 par un composant web est un choix éditorial.
- **CH09-12** : Alléger la section temps réel de ses dépendances est une modernisation.
- **CH09-13** : Remplacer livereactload change l'outil enseigné.
- **CH09-14** : Remplacer node-sass change l'outil enseigné.
- **CH09-15** : Remplacer imagemin et gm change l'outil enseigné.
- **CH09-16** : Remplacer Karma et Enzyme change l'outil enseigné.
- **CH09-18** : Ne plus livrer les fichiers générés casserait les pages pour le lecteur de la v1.
- **CH09-19** : Inverser la thèse du chapitre est une refonte.
- **CH09-20** : Juger du code front-end généré est un sujet nouveau.
- **CH09-21** : Refaire captures et vidéos suit la réécriture du chapitre.
- **WEB-9** : Description, adresse canonique et titre de partage sont des ajouts, pas des corrections.
- **WEB-11** : Un sitemap et un robots.txt sont des ajouts, utiles quand deux éditions seront en ligne.
- **WEB-15** : Découper les chapitres change les adresses publiées.
- **WEB-16** : Une adresse par édition n'a de sens qu'avec une deuxième édition en ligne.
- **WEB-17** : Publier le Markdown est une nouveauté.
- **WEB-19** : Autoriser ou non l'entraînement des modèles dépend de l'auteur et de son contrat.
- **WEB-20** : Livrer le module npm comme compétence d'agent est une nouveauté.

## Abandonné (1)

- **WEB-18** : Le constat montre lui-même que llms.txt n'est presque pas lu : aucun gain pour le lecteur ; la part utile est dans WEB-10.
