# Écrire dans les chapitres

## Le ton

Le livre vouvoie (« vous »), avance avec le lecteur (« nous », « on ») et emploie l'écriture inclusive au point médian (« prévenu·e »). Les phrases sont courtes, au présent. Un exemple est annoncé par une phrase, puis expliqué par ses légendes.

Corriger le mot faux, pas la phrase autour. Garder les retours à la ligne existants : le diff doit montrer la correction et rien d'autre.

Espaces insécables : `{nbsp}` avant une unité ou pour lier un nom à son numéro (`chapitre{nbsp}4`). Celles de la ponctuation française sont ajoutées à la construction dans les paragraphes et les listes, pas dans les titres ni les tableaux.

## Les légendes de code

Une légende par numéro, dans l'ordre du code. La plus fréquente commence par « Affiche », avec la valeur exacte :

```asciidoc
<1> Affiche `false` – toutes les valeurs ne sont pas égales à `undefined`.
<2> Affiche{nbsp}``6``.
```

Exécuter l'exemple sous Node 10 pour écrire cette valeur.

## Les encadrés

```asciidoc
[NOTE]
.[RemarquePreTitre]#Compatibilité# Titre court
====
Texte de la note.
====
```

`TIP` pour un conseil, `NOTE` pour un complément, `CAUTION` et `WARNING` pour un risque. Réutiliser une étiquette du livre : Documentation, Pratique, Alternative, Lien, Histoire, Raccourci, Question, Avancé, Attention, Sécurité, Performance, Glossaire, Compatibilité.

**Service ou outil qui a changé** : poser un marqueur juste avant le premier passage concerné du chapitre, et laisser le texte d'origine tel quel.

```asciidoc
[CAUTION]
.[RemarquePreTitre]#Service fermé# Glitch
====
Glitch a cessé d'héberger des applications le 8{nbsp}juillet{nbsp}2025.
Les manipulations proposées avec ce service dans ce chapitre ne fonctionnent plus.
====
```

Trois étiquettes : « Service fermé » et « Déconseillé » avec `CAUTION`, « Nouveau nom » avec `NOTE`. Une ou deux phrases, avec une date vérifiée. Quand il existe un remplaçant officiel, le nommer : celui que désignent les auteurs du projet ou le message de npm (_node-sass_ : Dart Sass), ou une fonction arrivée dans Node (_pkg_ : à partir de Node 25.5). Vérifier s'il marche avec Node 10, et donner la version qui convient. Sans remplaçant officiel, ne pas en choisir un soi-même. Le marqueur se place hors d'une liste : au milieu, il la coupe en deux.

## Les errata

Toute correction qu'un lecteur de l'édition précédente doit connaître reçoit une phrase, sur sa propre ligne, à la fin du passage corrigé :

```asciidoc
Crée une connexion HTTP du type de son choix : `GET`, `POST`, `OPTIONS`…
errata:[Le verbe HTTP s'appelle `OPTIONS`, et non `OPTION`.]
```

Sur le web, c'est une note à côté du passage ; dans le livre papier, une ligne de l'index des errata, avec son numéro de page. L'index se construit tout seul.

- **La phrase** se comprend seule, sans voir le passage : elle nomme la fonction ou l'exemple, dit ce qu'il faut lire et ce qui était faux. Moins de 140 signes si possible.
- **Un `]` dans la phrase** s'écrit `\]`.
- **`errata:papier[…]`** ne sort que dans l'index : pour un exemple faux que le texte signale déjà.
- **L'emplacement** : jamais dans un titre, un tableau ou un bloc de code. Prendre alors la fin du paragraphe voisin.
- **Pas d'errata** pour une coquille, une mise en page, un lien réparé ou un encadré « Service fermé ».

## Les blocs à recopier

- **Commandes** : une invite `$ ` par commande. Le chemin des exemples passe par `{sourceDir}`, avec `[subs="+attributes"]`.
- **Attributs dans un bloc coloré** : écrire `subs="attributes+"`. Avec `+attributes`, le YAML est coloré avant le remplacement et `{nodeCurrentVersion}` reste affiché tel quel.
- **Exergue** `##mot##` : ajouter `subs="+quotes"`, sinon les dièses s'affichent.
- **Repères de légende** : dans un fichier inclus, le numéro suit le signe de commentaire du langage, pour que l'exemple reste valide. `// <1>` en JavaScript et SCSS, `# <1>` en YAML et nginx, `<!--1-->` en HTML. systemd n'accepte `#` qu'en début de ligne : mettre le repère sur sa propre ligne, juste au-dessus.
- **JSON** : pas de numéro de légende dans le bloc, l'expliquer dans le paragraphe suivant. Pour une ellipse, suivre le chapitre : `...` seul sur sa ligne au chapitre 5, `"...": "..."` ailleurs.
- **npm** : préciser `npm@6` pour toute mise à jour de npm. La dernière version ne démarre pas sous Node 10.

## Les pièges d'AsciiDoc

- `indexterm:[…]` placé juste avant une liste la transforme en paragraphe. Laisser une ligne vide entre les deux.
- Un renvoi vise un identifiant existant : `<<fs,le module fs>>` dans la page, `<<../chapter-05/index.adoc#modules,modules{nbsp}``npm``>>` vers un autre chapitre. La construction ne signale que ceux de la page (`possible invalid reference`), et sans échouer : lancer aussi [`renvois.js`](../scripts/renvois.js).
- Une nouvelle ancre `[[nom]]` se pose devant un paragraphe si le titre n'en a pas : l'identifiant du titre, déjà utilisé par des liens, reste en place. Vérifier que le nom n'existe pas dans un autre chapitre, car le livre complet les réunit.
- Deux accents graves (``` ``code`` ```) et deux tirets bas (`__mot__`) quand le mot touche un `{nbsp}` : Asciidoctor met en forme avant de remplacer `{nbsp}`, et une accolade juste avant le signe l'en empêche.
- Les accents graves ne protègent pas les caractères : `--` devient « — », `=>` devient « ⇒ », `...` devient « … » et l'apostrophe s'arrondit. Quand ils font partie du code, écrire `` `+.btn--small+` ``.
- Une adresse s'écrit `[URL]#https://exemple.fr#`.

## Les adresses

Remplacer une adresse seulement si la nouvelle est confirmée. Un site injoignable depuis une machine n'est pas un site mort.
