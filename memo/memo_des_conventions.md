# Mémo : conventions de mes outils Grist (à ne pas réexpliquer)

> Mis à jour le 09/12/2026 : fin de l'audit (relevés de toutes les conversations des outils). Le « pourquoi » des notions est dans `Comprendre_le_code.md`.

## Contexte

- Widgets Grist en HTML/CSS/JS hébergés sur GitHub (branche de dev `Vue`, branche en ligne `main`).
- Je travaille en français et je suis débutante en Vue : explique brièvement les notions nouvelles.
- Je ne suis pas développeuse : donne des modifications précises (fichier, endroit exact, fonction complète à remplacer), avec un test après chaque étape. Je code moi-même ; tu relis les fichiers que je redépose.
- **Une seule mécanique à comprendre** : tous les outils sont écrits de la même façon (zones Vue, pas de composants). Pas de « bonne pratique » qui ajoute une seconde mécanique.
- Une discussion par outil. Les changements du commun (`scriptcommun.js`, CSS communs) se traitent à part.
- Outils migrés : À gérer, Sélection pour étiquettes, Semis réalisés, Achat-repro (saisie) ; Étiquettes, Cahier, Calendrier, Numéros (impression) ; Numérotation ; Boîte à graines (page publique + générateur, 29/11) ; Plan (01/12) ; Relevé d'eau (06/12).
- Pas de Ferrari : écrire tout de suite quand l'action est petite et réversible (Ctrl+Z dans Grist) ; ne vérifier que ce qui arrive vraiment ; laisser à Grist ce qu'il sait faire (corriger une cellule, annuler, filtrer, supprimer des lignes).

## Fichiers et chargement

- `outil.html`, `outil.js`, `outil.css` + commun : `../../script/scriptcommun.js` et `../../styles/styles_communs.css`. Un outil sans règle propre n'a pas de `outil.css` (et pas de `<link>` vers un fichier absent).
- Outils d'impression : `../../styles/styles_communs_pourimpression.css` en plus, chargé **entre** le commun et le CSS de l'outil.
- Scripts en fin de `<body>`, dans cet ordre : plugin Grist, Vue, `scriptcommun.js`, `outil.js`.
- **Vue est une copie locale** (décision du 30/11, sécurité) : `script/vue-3.4.38.global.prod.js`, chargé par `<script src="../../script/vue-3.4.38.global.prod.js"></script>` (un `../` de plus pour le générateur de la Boîte à graines). Jamais d'unpkg (Vue chargé depuis Internet). Changer de version = télécharger le nouveau fichier, changer le nom partout, tester tous les outils. Le plugin Grist reste chargé depuis `docs.getgrist.com` (c'est Grist lui-même).
- **Exception : la page publique de la Boîte à graines** est hors de Grist : pas de plugin Grist (scripts : Vue, commun, outil), données lues dans `dons.json`, rien n'est mémorisé (`localStorage` retiré le 06/12). Son générateur est un widget Grist ordinaire.
- Les textes (`TEXTES`) sont dans `outil.js`, jamais dans un fichier à part.
- `grist.ready({ requiredAccess: 'full' })`. Un widget qui lit une autre table que la sienne (`fetchTable`) a besoin de cet accès complet : après un changement d'URL du widget, revérifier « Niveau d'accès » dans le panneau du widget avant de chercher dans le code.
- Dossier de travail : `Grist_potager/Grainotheque` seulement. Pas de npm dans ce projet.

## Vue (sans compilation)

- Une zone `<div id="appXxx">` par bloc, montée par `Vue.createApp({ setup() { return {...} } }).mount('#appXxx')`. Vue reconstruit la zone : un écouteur JS posé dessus est perdu. Un `v-show` ou un `v-if` sur le bloc se met **dans** la zone (sur un `<section>` à l'intérieur), pas sur l'élément monté. L'en-tête est sa propre zone : `<header id="appEntete" class="entete">`.
- **Pas de composants** (`app.component`, `<template id="tpl-…">`) : un bloc qui se répète s'écrit en entier dans le HTML, avec des fonctions du JS.
- Un seul état réactif `etat = Vue.reactive({...})`, en haut du fichier, **partagé par toutes les zones** de l'outil.
- Toute fonction ou valeur appelée par le HTML doit figurer dans le `return` du `setup` de **sa** zone. Un oubli donne `Property "xxx" was accessed during render…` et la zone disparaît. Ne mettre dans le `return` que ce que la zone utilise.
- **Un nom dans le `return` dont la fonction n'existe plus** (« xxx is not defined » au montage) arrête **tout le fichier** : les `createApp` sont avant `grist.ready` et `onRecords`, plus rien ne s'exécute et l'outil reste sur « Chargement… ».
- Une expression invalide dans le HTML fait afficher les `{{ }}` bruts sur toute la zone. Cas fréquent : **dans `:class="{ … }"`, toujours mettre le nom de classe entre apostrophes** (`{ 'btn--etape': cond }`, `{ 'grille grille--champs': cond }`) : sans apostrophes, seul un mot unique sans tiret ni espace est accepté.
- Vue ne suit pas les `Map` : les données restent dans des `Map` (`recordsParId`), et les listes affichées sont copiées dans `etat` par des fonctions `recalculer…()`. Une table de correspondance qui doit être suivie (ex. sélection `{ id: n }` de la Boîte à graines) est un **objet** dans `etat` ; `delete etat.objet[id]` est suivi aussi.
- Un `Vue.watch` recalcule les listes quand un filtre change. Les `watch` peuvent s'enchaîner : vérifier avant d'en ajouter. `{ deep: true }` pour réagir à un changement **à l'intérieur** d'un objet.
- `@click` (pas `pointerdown`) dans les listes qui défilent. `@mousedown.prevent` sur un menu déroulant garde le focus dans le champ. Pour fermer un menu par un clic ailleurs, un écouteur `click` sur `document` (Safari ne donne pas le focus aux boutons).
- Bouton dont le choix est en cours : `:class="{ 'btn--etape': condition }"`.
- `v-else-if` / `v-else` doivent suivre directement la balise qui porte le `v-if`.
- Pas de `createElement`, `innerHTML` ni `getElementById` pour écrire dans l'interface. Donner le focus : `donnerLeFocus(id)` (commun). Un fichier à télécharger : `<a :href="etat.lien" download="…">` avec `URL.createObjectURL` (générateur de la Boîte à graines).
- Une chaîne entre apostrophes coupée sur deux lignes dans un `{{ }}` ou un `:class` fait planter toute la zone : la recoller sur une seule ligne. Un titre du type « Titre ({{ n }}) » s'écrit aussi sur une seule ligne : un retour à la ligne dans le texte d'une balise ajoute une espace visible.
- Vue compile le HTML au `.mount()` : une erreur dans le HTML est signalée à la ligne `.mount(...)` du JS. Lire le texte de l'erreur.
- **Zone Vue dans un SVG** (Plan) : une zone peut être montée sur un `<g id="appXxx">` à l'intérieur d'un `<svg>` ; Vue crée alors de vrais éléments SVG. Dans un `<svg>`, pas de `<template>` : regrouper avec un `<g v-if>` / `<g v-for>`.
- Attribut SVG avec une majuscule (`viewBox`) lié par Vue dans le HTML de la page : `:view-box.camel="…"`. Sans `.camel`, le navigateur l'écrit `viewbox` et le SVG l'ignore.
- Une `const` lue par un `Vue.computed` (ou par le `return` d'un `setup`) se déclare **avant** les `createApp` : sinon « Cannot access … before initialization » au montage, et le fichier s'arrête. (Une `function` peut être écrite après : voir `Comprendre_le_code.md` §6.)
- Un champ par carte dans un `v-for` (`v-model="etat.objet[c.id]"`) : un `id` et un `for` différents par carte (`:id="'hauteur' + c.id"`).

## Structure d'une page (modèle : Semis réalisés, Achat-repro, À gérer)

> Exception : le **Plan** est un outil plein écran (pas de `<main class="page">`). L'en-tête est `<header id="appBarre" class="entete barre">` ; le succès s'affiche dans le statut (« Sauvegardé ») pour ne pas décaler le plan ; le statut indique le nombre de plantes (« ✓ 12 plantes »).
> Exception du Plan (déplacement et zoom) : écouteurs `pointer*` et `wheel` posés sur `#viewport` et `#plan`, et sur `window` pour que le glissement continue hors du plan ; `getElementById` pour ces deux éléments seulement ; `@pointerdown` dans le SVG (pas de liste qui défile). Sa fenêtre « nombre de pieds » grise Valider au lieu d'afficher un message, et ramène un nombre trop grand au maximum.

### En-tête (`#appEntete`, collé en haut)

Dans cet ordre :

1. `<h1>` + statut : « Chargement… » / « ● Non sauvegardé (n) » (`statut statut--non-sauvegarde`) / « ✓ À jour ». Pas de statut « Erreur de chargement » : l'erreur a son propre message.
2. Navigation : `<nav class="ligne ligne--pleine">`, un bouton par bloc → `aller('appXxx')`. « En cours (n) » (`btn btn--etape`) d'abord, seulement s'il y a des saisies. Le bouton d'une section repliable l'ouvre et descend dessus (`allerXxx` : ouvrir, `await Vue.nextTick()`, `aller`). Il ne devient jamais orange : orange = saisie en cours.
3. Messages, chacun avec `entete__message`, dans cet ordre : colonnes manquantes → erreur de chargement → erreur → succès.
4. Filtres qui valent pour **toute la page** (voir plus bas). Un filtre qui ne vaut que pour une section va dans la section.

L'écart entre l'en-tête et le contenu vient du `padding` du bas de `.entete` (12 px), pas d'une marge (09/12).

### Corps

- `<main class="page">` : les blocs s'empilent, 12 px entre chacun. Chaque bloc est une zone avec son `id`. **Toute section est une `pile`** (`class="pile"` sur la zone, ou sur la `<section>` qui porte le `v-if` / `v-show`) : ce qu'elle contient (titre, filtres, liste, bouton) est espacé de 12 px.
- **« À enregistrer (n) » en premier**, zone `#appEnCours` : `<section v-show="etat.aEnregistrer.length > 0" class="pile">`, `<h2>À enregistrer (n)</h2>`, `liste-carte`, `carte carte--etape`, ✕ `retirerDeLaListe(id)` (`btn btn--suppr carte__action`), puis **un seul** bouton « Enregistrer » `btn btn--enregistrer btn--grand` **dans** la section.
- « Ajouter à la liste » ne parle pas à Grist : il contrôle la saisie, pousse un objet dans `etat.aEnregistrer` (clé `id` = `++prochainIdCarte`, copies de ce qu'il faut pour afficher la carte), vide **une partie** de la saisie (on garde ce qui sert à enchaîner : date, origine, mode…) et redonne le focus. Ce qu'une carte « prend » (ex. une ligne d'étiquettes) est retiré des choix tant que la carte existe.
- **Section repliable** : un booléen dans l'état ; une ligne `ligne ligne--entre` avec le `<h2>` et un bouton `{{ ouvert ? 'Masquer' : 'Afficher' }}<span class="reserve" aria-hidden="true">Masquer</span>`, puis un `<div v-show="ouvert" class="pile">` autour du contenu (sans `pile`, l'écart de 12 px s'arrête à ce `div`). **Pas de case à cocher** pour replier. Fermée à l'ouverture de l'outil ; le bouton de l'en-tête l'ouvre et descend dessus. Plusieurs éléments repliables dans une liste (fiches de la Boîte à graines) : une liste d'ids dans l'état (`etat.fichesOuvertes`) + `basculerDans`.
- Emojis gardés dans les titres (`🌱 Semis réalisés`, `🧹 Fin de saison`).
- `aller` place l'élément juste sous l'en-tête collé. Si l'écran change de hauteur juste avant, l'appeler dans `Vue.nextTick`.

### Formulaire

- Le bloc qui contient les champs est une `pile` (colonne, `gap: 12px`), comme toute section. `formulaire` n'existe plus (04/12).
- **`groupe` = un libellé + son champ**, empilés (`gap: 4px`). Aussi : des pastilles posées sur le champ qui les ajoute (lieux choisis + recherche Où, Infos) → les deux dans un `groupe` (plus de `ligne--sur-champ`). Ni libellé ni champ = pas de `groupe` : des cases côte à côte → `ligne` ; l'une sous l'autre → `<div>` simple.
- Libellé au-dessus d'un champ (dans un `groupe`) : `class="texte texte--titre texte--discret"`. Libellé sur la même ligne que son champ (filtres, « Nombre de plants », « Modèle de base ») : `class="texte texte--discret"`.
- Texte d'une case à cocher : `<span class="case__texte">` ; la case : `class="case__saisie"`, le tout dans `<label class="case">`.
- Deux champs côte à côte : `class="grille grille--champs"` (2 colonnes, écart de 12 px entre les lignes ; 1 colonne sur écran étroit). Grille ou pas : choisi outil par outil.
- Une pastille ou un bouton seul dans une colonne (`groupe`, `pile`, `carte--colonne`) : dans un `<div>`, sinon il s'étire sur toute la largeur (ex. « N° 12 », « Voir la fiche »).
- Petit champ de nombre à droite d'une carte : `champ champ--compact champ--court`.

### Filtres

```html
<div class="entete__filtres">
  <input id="recherche" class="champ champ--compact" type="search" … />
  <div class="filtres">
    <label class="case">…</label>
    <div class="filtres__groupe">
      <label class="texte texte--discret" for="boutonTri">Trier par</label>
      <div class="menu menu--auto">…</div>
    </div>
  </div>
</div>
```

- `entete__filtres` : la recherche, puis la ligne de filtres dessous (dans l'en-tête seulement).
- `filtres` : la ligne qui contient tous les filtres (cases, menus) ; dans une section, on l'utilise seule.
- `filtres__groupe` : un seul filtre, son libellé + son menu.
- Recherche sur une liste de cartes entière (pas de limite à 40) : texte normalisé une fois au chargement (`normaliser`), puis `correspondRecherche` dans `recalculerListe` (Boîte à graines).

### Menus et choix écrits à la main

- **Pas de `<select>`** : un `<select>` natif ne se stylise pas. Menu = `<div class="menu">` > bouton `champ champ--bouton` (+ `champ--compact` dans les filtres) + `<ul class="menu__liste" v-show="…" @mousedown.prevent>` > `menu__item` (+ `--choisi`, `--vide`). **Pas de flèche ▾** (décision du 29/11 : `champ--deroulant` retiré).
- Menu à largeur fixe (tri, mois) : `menu menu--auto` + copie invisible du plus long texte (`.reserve`) dans le bouton.
- **Deux façons de retenir le menu ouvert, toutes deux acceptées** : une seule variable `etat.menuOuvert` qui contient le nom du menu (Achat-repro, avec `basculerMenu(nom)`, `choisir(objet, cle, valeur)`, `libelleDe(options, valeur)`), ou un booléen par menu (`etat.listeTriOuverte`… dans À gérer, Semis réalisés et Boîte à graines). On ne réécrit pas un outil pour passer de l'une à l'autre.
- **Champ avec recherche** : `<input type="search">` dans un `menu`, liste calculée par `chercher(liste, saisie, texteDe)` du commun (`{ affiches, autres }`, 40 au plus) ou `lieuxFiltres` (choix multiple). Dernière ligne de la liste : « Aucun résultat » (`affiches.length === 0`) ou « … n autres, précise ta recherche » (`autres > 0`).
- **Pastilles** (choix multiple) : `v-for` sur la liste des choix, `class="pastille pastille--choix pastille--neutre"`, `:class="{ 'pastille--etape': liste.includes(c) }"`, `@click="basculerDans(liste, c)"`. Non choisie = neutre (fond crème, bord gris), choisie = orange : `pastille--etape` est écrite après `pastille--neutre` dans le commun, elle gagne. Choix unique (type de la Boîte à graines) : `@click="etat.type = t"`.
- **Ajout d'un choix** (Achat-repro) : `etat.ajout = { cible, texte, enCours }`, `ouvrirAjout`, `annulerAjout`, `validerAjout`.
- Les choix vides de Grist sont ignorés par le commun (`choixColonne`, donc `lireChoixColonnes`) : rien à faire dans l'outil (`sansVides` supprimé le 08/12). Une colonne sans choix donne `null` : écrire `choix.X || []`.

## Principe : le JS calcule, le HTML met en forme

- Le JS renvoie des valeurs ou des codes (`casOu(s)` → `'reste' | 'manquant' | 'aucun'`), jamais des phrases ni des classes de style.
- Textes, `v-if` et classes sont dans le HTML (bandeaux d'enchaînement, encarts de doublon, avertissements, « Don : N sachets »…).
- Exceptions assumées : messages d'erreur et de succès construits au moment d'une décision, tous dans le bloc `TEXTES` en haut de `outil.js` (une entrée `(noms) => …` pour une phrase avec des noms ou un nombre). Le message à copier de la Boîte à graines aussi (`TEXTES.bonjour`, `demande`, `ligneDemande`, `merci`).
- Les pluriels passent par `pluriel` : jamais « (s) » écrit à la main.

## Messages

- Tous s'affichent **dans l'en-tête collé**, avec `entete__message`. Exceptions : Semis réalisés garde `erreurFiche` sous la fiche ; À gérer affiche aussi l'erreur dans la section concernée (`erreurs.verifier`, `.planter`, `.meres`, `.saison`) et un résumé dans l'en-tête ; Boîte à graines affiche « Message copié » et l'erreur de copie dans son panneau (il recouvre l'en-tête).
- **Succès** : `const afficherSucces = creerMessageTemporaire(texte => { etat.succes = texte; });` → disparaît après 4 s. `<p v-if="etat.succes" class="encart encart--succes texte texte--succes entete__message">`.
- **Erreur** : texte dans `etat.erreur`, reste jusqu'au prochain clic : `effacerAuClic(() => { etat.erreur = ''; });`. Achat-repro : `dire(texte, erreur = false)` choisit entre les deux.
- **Erreur de chargement** : `erreurChargement: (detail) => \`Erreur de chargement : ${detail}\``dans`TEXTES`(même texte dans tous les outils, espace avant les deux-points), rangé dans`etat.message`(Achat-repro :`etat.erreurChargement`), affiché `<p v-if="etat.message" class="texte texte--erreur texte--gras entete__message">`, jusqu'au prochain chargement réussi. **`etat.message = ""`dès que la lecture a réussi**, avant de tester les colonnes manquantes (sinon une ancienne erreur reste affichée après un`return` anticipé).
- **Après le renommage d'une clé de `TEXTES`, relire les `catch`** : un `catch` qui appelle une clé disparue plante à son tour, et l'erreur ne s'affiche jamais (Cahier et Numéros, 29/11).
- Messages : « Échec d'enregistrement : toujours TEXTES.echecEnregistrement (« Échec de l'enregistrement : … — rien n'a été écrit, tu peux réessayer. »). Colonnes manquantes : « ⚠ Colonne(s) introuvable(s) : Table.Colonne. Vérifie les noms dans Grist. », le nom de la table toujours devant la colonne. »
- Structure, À enregistrer : « ✕ : title="Retirer de la liste", aria-label « Retirer … ». »
- Filtres : « Placeholder : « Rechercher… » pour filtrer une liste ; « Taper pour chercher… » pour choisir une valeur (sauf un texte qui informe : « Où ? (obligatoire si plantés) »). »
- Vue : « Écriture en cours : etat.enregistrement dans tous les outils (bouton grisé, « Enregistrement… »). »

## Fonctions communes (`scriptcommun.js`)

- N'utilisent que leurs paramètres (jamais `etat`, `recordsParId`…). Exceptions : `lireChoixColonnes` appelle `grist` ; `aller`, `effacerAuClic`, `donnerLeFocus` et `suivreZoom` utilisent `document` (et `Vue` ou `ResizeObserver`) ; `numeroMois` lit `LISTE_MOIS`. Rien n'appelle `grist` au chargement du fichier : le commun se charge aussi hors de Grist (Boîte à graines).
- Ce qui est propre à un outil se donne **en paramètre**, souvent sous forme d'une petite fonction : `definir` (`creerMessageTemporaire`, `suivreZoom`), `texteDe` (`chercher`).
- Ne jamais redéfinir une fonction commune dans un outil : la copie locale la masque sans erreur. Avant d'écrire une fonction utilitaire, chercher ici.
- Ne jamais déclarer dans un outil une `const` ou un `let` qui existe dans le commun (ex. `LISTE_MOIS`) : « Identifier … has already been declared » et **tout** le fichier de l'outil s'arrête. Une constante propre à une fonction commune se déclare **dans** la fonction.
- **Mettre une fonction dans le commun** : (1) repérer les copies et ce qui change ; (2) une seule version, ce qui change devient paramètre ; (3) supprimer les copies, appeler la commune ; (4) tester chaque outil, Ctrl+Maj+F sur l'ancien nom = 0. Une fonction d'une ligne ou une « façon de faire » (les menus) reste dans l'outil.
- **Données Grist** : `tableEnLignes`, `listeChoix` (accepte `['L', …]` de `fetchTable` **et** `[…]` de `onRecords`), `enListeChoix`, `colonneGrist(tabTables, tabColonnes, tableId, colId)`, `choixColonne`, `lireChoixColonnes(tableId, [colIds])`, `colonnesAbsentes(colonnes, liste)`, `estLigneMere(s)`, `indexerVarietes(lignes)` (→ `{ parId, parNom, doublons }`), `varieteReferencee(index, reference)`.
- **Dates** : `anneeDepuisDate(valeur)` (secondes **ou** objet `Date`), `dateAffichee(secondes)`, `dateDuJour()` ('AAAA-MM-JJ'), `dateEnSecondes('AAAA-MM-JJ')`, `anneeRecolteParDefaut()` (année précédente en janvier-février, sinon l'année en cours ; Étiquettes et Achat-repro). **Colonne Date** : toujours écrite avec `dateEnSecondes`, affichée avec `dateAffichee`. **Colonne Date et heure** : écrite avec `Date.now() / 1000`, affichée à l'heure du téléphone (`dateHeure` du Relevé d'eau ; `dateAffichee` lit en UTC et ferait reculer d'un jour un relevé fait entre minuit et 1 h). Une date ISO (texte) s'affiche avec `dateAffichee(Date.parse(iso) / 1000)`.
- **Mois** : `LISTE_MOIS` (12 objets `{ num, court, long, initiale, valeurs }` ; `valeurs[0]` = valeur des listes de choix Grist) et `numeroMois(valeur)`. Jamais de liste de mois locale.
- **Textes et recherche** : `normaliser`, `correspondRecherche(texteNormalise, saisieNormalisee)`, `chercher(liste, saisie, texteDe, limite = 40)` (→ `{ affiches, autres }`), `lieuxFiltres(lieux, choisis, saisie)`, `libelle(v)` (« Nom - Variété »), `pluriel(n, singulier, formePluriel)`, `evolution(avant, apres, singulier, formePluriel)`.
- **Listes** : `basculerDans(liste, valeur)` (ajoute la valeur, ou la retire si elle y est : pastilles d'Achat-repro, fiches de la Boîte à graines ; dans le commun depuis le 29/11).
- **Nombres saisis** : `entierOuNull(valeur)`.
- **Saisons** : `NB_SAISONS_MAX` (20, aligné sur les choix de `Millesimes.Nb_saisons_manuel`), `saisonsBornees(n)` (texte entre '1' et '20'), `saisonsSuivantes(saisons)` (millésime semé + 1, 'or.' compte 0). Achat-repro et À gérer (08/12) ; Étiquettes garde « + 1 » sans maximum (écart accepté). Ne jamais redéclarer `NB_SAISONS_MAX` dans un outil.
- **Interface** : `creerMessageTemporaire(definir, duree = 4000)`, `effacerAuClic(effacer)`, `aller(id)`, `donnerLeFocus(id)`.
- **Impression** : `facteurZoom(largeur)`, `suivreZoom(idZone, definir)`, `imprimer()`.

## Données Grist

- ChoiceList : `['L', 'a', 'b']` par `fetchTable`, `['a', 'b']` par `onRecords` : toujours lire avec `listeChoix()`, écrire avec `enListeChoix()`. Une **liste de références** (`Historique_lieux.Varietes`) se lit et s'écrit de la même façon (`['L', 3, 5]`).
- **Référence** (ex. `Millesimes.NomVariete`) : un id par `fetchTable`, mais le texte « Nom↵Variété » par `onRecords`. Toujours passer par `varieteReferencee` (deux variétés au même `NomVariete` ne se distinguent pas par `onRecords`).
- Dates : secondes UTC à minuit (`fetchTable`) ou objet `Date` (`onRecords`).
- `Type` : l'emoji est en tête dans Grist (« 🌿 Arom.Méd »), affiché tel quel. `Semis.Type` et `Millesimes.Type` sont des formules `$NomVariete.Type`, jamais écrites par un outil.
- Colonnes écrites par un outil : colonnes de **données**, jamais des colonnes formule. Une colonne vide créée dans Grist est parfois une colonne de formule : la convertir.
- Une colonne écrite par un outil doit exister dans **toutes** les tables visées : sinon `KeyError 'Nom_colonne'`.
- **Colonne renommée et seulement lue** : aucune erreur, la valeur vaut `undefined`. Après un renommage, chercher l'ancien nom dans tous les outils. Les outils qui le peuvent vérifient leurs colonnes : `COLONNES_NECESSAIRES` + `etat.colonnesManquantes = colonnesAbsentes(...)` + alerte dans l'en-tête (À gérer : une liste par table, `verifierColonnes`). Le générateur de la Boîte à graines **bloque** la génération si une colonne manque (rien de faux n'est publié).
- Les ids de tables différentes se recoupent : ne jamais les mélanger dans un même objet.
- Quantités saisies = ajouts aux valeurs chargées. Nombres saisis : **entiers seulement** (`entierOuNull`), champ `type="text" inputmode="numeric"`, message d'erreur si ce n'est pas un entier (exception : la fenêtre du Plan, voir Structure).
- Pas de relecture avant écriture (décision du 23/11). Un contrôle de doublon se fait **en direct sur une liste déjà chargée** (alerte d'information). Toute la saisie est contrôlée **avant** l'envoi : une erreur bloque tout, rien n'est écrit à moitié.
- **Un seul `applyUserActions` par enregistrement**, sauf quand une action a besoin d'un id créé par une autre (À gérer, « Devenir plante mère ») : **deux envois au maximum**, toutes les **lectures avant** la première écriture ; dès que le premier a réussi, vider la saisie correspondante. Achat-repro : un seul envoi depuis le 28/11.
- Ajouter un choix à une colonne (Achat-repro, `ajouterChoixColonne`) : relire les réglages avec `colonneGrist`, ajouter dans `choices`, `ModifyColumn` en renvoyant **tous** les réglages lus.
- `Millesimes.Nb_sachets` est numérique (1 pour un sachet, vide pour épuisé). `Millesimes.Don` = nombre de sachets donnés ; `dons.json` publie leur total par variété (`sachets`). Un millésime qui n'a plus que des sachets en `Don` compte comme épuisé (voulu : les dons seraient récupérés).
- **Plante mère** : une ligne `Millesimes` + une seule ligne `Semis` sans godets ni graines (`Ou`, `Plantes`), reconnue par `estLigneMere(s)`. **La ligne `Semis` est créée par À gérer** (« Encore là » avec un lieu, ou « Devenir plante mère ») ; Achat-repro n'écrit que la ligne `Millesimes`. `Millesimes.Nb_plants` fait foi ; `Semis.Plantes` le suit. Jamais `Epuise` pour une plante mère ; à la mort totale, À gérer décoche `Plante_mere`.
- **Fin de saison** (À gérer) : la case de données `Semis.Cloture` marque une ligne terminée ; À gérer l'ignore partout et je la supprime à la main dans Grist (filtre Cloture). Dans le même envoi, la germination est copiée dans `Millesimes.Germination_historique` et `Annee_germination_ref`, et les lieux dans `Historique_lieux`. Une ligne qui a des étiquettes en attente ne se clôture pas (passer d'abord par Achat-repro). « Devenir plante mère » : nouveau millésime, nouvelle ligne `Semis` (lieux et `Positions` recopiés), ancienne ligne clôturée.
- Sachet mélangé : une variété à part entière « Espèce - Mélange ».
- « À reproduire » : colonne de données `Varietes.A_reproduire` ; `Semis.A_produire` est une formule qui la lit.
- La version en ligne (`main`) et la version de dev écrivent dans **le même document Grist** : un changement de colonne (données → formule, renommage) se fait au moment de la mise en prod.

## Saisies non enregistrées

- Elles vivent dans des objets de `etat` (`saisies`, `saisiesMeres`, `aEnregistrer`, `clotures`, `devenirMere`) et sont perdues au rechargement : voulu (pas de `sessionStorage` ni de `localStorage`, Boîte à graines comprise depuis le 06/12). Le statut « ● Non sauvegardé (n) » les signale.
- Pas de `beforeunload` : ne s'affiche pas dans une iframe Grist.

## Couleurs

- Neutre = sans info. Bleu = info à jour (`encart--succes`, `encart--info`, `pastille--info`, `texte--info`).
- Orange = ce que tu es en train de saisir : `carte--etape`, `btn--etape`, `pastille--etape`, et dans « À enregistrer » l'essentiel de l'étape en `texte--etape` (le reste en gris).
- Gris (`texte--discret`) = information. Gris gras (`texte--discret texte--gras`) = information de Grist importante à repérer.
- Rouge = attention, erreurs comprises (`texte--erreur`, `encart--alerte` ; `texte--morte` est le même rouge). Vert-jaune = plante mère. Violet = lieu (`pastille--lieu`, `texte--ici`). Vert / marron = sous abri / pleine terre (les deux : `carte--sousabri-pleineterre`).
- Variables : familles `-clair / -moyen / -fonce` (`--erreur-*`, `--bleu-*`, `--orange-*`, `--ici-*`…) ; `-moyen` pour un liseré, `-fonce` pour du texte, `-clair` pour un fond.

## Nommage CSS (BEM)

- Blocs : `carte`, `btn`, `champ`, `menu`, `pastille`, `case`, `ligne`, `groupe`, `texte`, `encart`, `statut`, `entete`, `filtres`. Élément : `bloc__element`. Variante : `bloc--variante`, toujours ajoutée à la classe de base (`class="btn btn--etape"`). Un nom de bloc en plusieurs mots s'écrit avec des tirets simples (`liste-carte`, `bas-de-page`).
- Un seul niveau de classe (pas de `.carte .titre`) : à poids égal, c'est l'ordre dans le fichier qui décide, et le CSS de l'outil (chargé après) gagne. Une règle locale qui s'appuie sur une classe du commun se limite au besoin avec `:not(...)` (aucun cas depuis le 04/12).
- Variante qui doit changer l'apparence d'un enfant (contour d'une forme SVG, taille des éléments d'une liste) : la variante change des **variables CSS**, l'enfant les lit (`.zone--selection { --bord-selection: … }` ; `.zone__forme { stroke: var(--bord-selection, var(--bord)); }`). Couleurs propres à chaque élément : `:style="{ '--fond': …, '--bord': … }"`. Remettre une variable à `initial` la vide : la valeur de secours reprend (impression du Plan).
- Cases à cocher : `case__saisie` sur chaque `<input type="checkbox">` (jamais un sélecteur sur la balise `input`). Pas de règle sur une balise : l'en-tête se règle par `.entete`, pas par `header` (09/12).
- **Aucune marge** (depuis le 04/12, commun compris : `h1`, `h2`, `h3`, `p`, `.carte`, `.encart` sont à `margin: 0`) : l'espacement vient toujours du `gap` du parent, ou d'un `padding` quand il n'y a pas de parent flex (en-tête, `.carte__type` sur la ligne du nom). Échelle :
  - **4 px** dans un `groupe`, une `case`, un `encart`, et entre le libellé et le menu d'un filtre ;
  - **6 px** entre les cartes (`liste-carte`) et dans une carte (`carte`, `carte__contenu`) ;
  - **8 px** entre les éléments d'une `ligne` ;
  - **12 px** entre les blocs (`page`, `pile`, `grille`, `grille--champs`) et sous l'en-tête ;
  - 16 px entre les filtres.
    Un écart hors de cette échelle se discute avant d'être écrit. Hors échelle : les outils d'impression (mesures en mm) et le Plan. Marges assumées : voir `memo/reste_a_faire.md` (Décisions prises).
- Une classe va dans le commun si au moins deux outils l'utilisent à l'identique ; une règle qui cite un id reste dans l'outil.
- Avant de créer une variante, chercher dans le commun si elle existe, et n'ajouter que ce qui diffère.
- Dans `carte__contenu` (colonne), deux éléments à garder sur une même ligne (nom + type) se regroupent dans un `<div>`.
- Une règle CSS invalide casse la suivante (point en trop, commentaire sans `*/`).

### Classes du commun à connaître

- Mise en page : `page`, `pile`, `entete`, `entete__message`, `entete__filtres`, `filtres`, `filtres__groupe`, `ligne` (+ `--entre`, `--pleine`), `grille` (+ `--champs`), `groupe`, `reserve`, `menu--auto`.
- Champs : `champ` (+ `--flexible`, `--bouton`, `--compact`, `--court`) ; `.champ:disabled` grisé. `.champ` et `.pastille` prennent la police de la page (`font: inherit`) : un `<textarea>` ou un `<button class="pastille">` n'a plus besoin de règle locale. `.pastille:disabled` grisé aussi (bouton + de la Boîte).
- Focus : un seul contour, orange 2 px (`.champ:focus` dès qu'on touche le champ ; `btn`, `pastille`, `case__saisie` au clavier seulement, `:focus-visible`), 08/12.
- Boutons : `btn` (+ `--grand`, `--etape`, `--enregistrer`, `--suppr`). `.btn` a `line-height: 1.2` (emojis).
- Cartes : `liste-carte`, `carte` (+ `--colonne`, `--etape`, `--cliquable`, `--plantemere`, `--sousabri`, `--pleineterre`, `--sousabri-pleineterre`), `carte__contenu`, `carte__type`, `carte__action`.
- Encarts : `encart` (colonne, `gap: 4px` ; + `--succes`, `--alerte`, `--info`). Pastilles : `pastille` (+ `--neutre`, `--choix`, `--lieu`, `--info`, `--categorie`, `--sousabri`, `--pleineterre`, `--plantemere`, `--etape`). Textes : `texte` (+ `--titre`, `--discret`, `--gras`, `--ici`, `--etape`, `--erreur`, `--morte`, `--succes`, `--info`, `--plantemere`, `--note`). Cases : `case`, `case__saisie`, `case__texte`. Statut : `statut`, `statut--non-sauvegarde`. Confirmation (aussi pour un panneau, Boîte à graines) : `confirmation`, `confirmation__boite`, `confirmation__boutons`.
- Supprimées le 29/11 : `zone-transparente`, `btn--collant`, `champ--deroulant`.
- Supprimées le 04/12 : `formulaire` (→ `pile`), `ligne--sur-champ` (→ `groupe`) ; dans les outils, passées au commun : `.pile` (Semis réalisés), `.pastille--choix:not(.pastille--etape)` (Achat-repro), `.pastille--neutre` (Boîte à graines).
- Propre à la Boîte à graines : `bas-de-page` (barre fixe en bas, dans `boite_a_graines.css`). Le Plan a sa `barre` (barre d'outils en haut, dans `plan.css`) et `btn--compact` (à mettre dans le commun si un autre outil en a besoin).

## Outils d'impression

- Lecture par `grist.onRecords(f, { includeColumns: 'normal' })` : toutes les colonnes, même masquées. L'ordre et le filtre d'impression sont ceux de la vue Grist. **Exception : Numéros d'épingle** relit toute la table par `fetchTable` (`onRecords` ne sert que de signal) : la vue ne compte pas, et le widget doit être sans filtre. Garder l'alerte « colonnes manquantes » (`colonnesAbsentes(lignes[0], …)` ; par `fetchTable` : `colonnesAbsentes(table, …)`).
- Dates reçues par `onRecords` : objet `Date`, accepté par `anneeDepuisDate`. Pas de `keepEncoded: true`.
- Après un `applyUserActions`, `onRecords` renvoie lui-même les lignes à jour.
- Zone des feuilles : `#appPages`. Aperçu à l'écran, après les `createApp` : `suivreZoom('appPages', zoom => { etat.zoom = zoom; });` et `:style="{ '--zoom-ecran': etat.zoom }"` sur chaque `.feuille` (une variable, pas `zoom:` directement : un style posé sur la balise l'emporterait aussi à l'impression). Bouton Imprimer : `imprimer` (commun) dans le `return` de `#appEntete`.
- `styles_communs_pourimpression.css` : `.feuille` (A4 paysage), `.zone-feuilles`, `.tronque`, `.tableau`, `@media print` (remet `body { padding: 0; background: white; }`, masque l'en-tête et `.ecran-seulement`, `.zone-feuilles` en `overflow: visible` pour Firefox).
- Étiquettes : « Marquer comme imprimées » sans fenêtre de confirmation (Ctrl+Z dans Grist).
- Test de chaque modification : PDF en A4 paysage, comparé à la version précédente.

## Éditeur (VS Codium, Linux)

- **Jamais Prettier sur un HTML** : il coupe les textes entre apostrophes dans les `{{ }}`.
- **Prettier pour CSS et JS seulement** (guillemets doubles, réglage par défaut).
- **HTML : formateur intégré** : `"html.format.templating": true`, `"html.format.wrapLineLength": 0`, `"html.format.wrapAttributes": "force-aligned"`.
- `"files.trimTrailingWhitespace": true` : les espaces en fin de ligne disparaissent à l'enregistrement.
- Extensions gardées : Prettier, Live Server, French Language Pack, Error Lens, HTML CSS Support, Path Intellisense.
- Historique d'un fichier : volet **Chronologie**.

## Méthode de travail

- Une modification à la fois, puis un test et la console (F12, filtre vidé).
- **Partir du fichier réel** : avant de proposer un remplacement, relire le fichier redéposé et reprendre ses noms exacts. Si je dis « considère que j'ai bien collé », partir de ce qui a été donné.
- Après un copier-coller, **relire le bloc autour** (un `return` grignoté, un `=` au lieu de `===`, un bloc dans la mauvaise fonction, un `id` en double).
- Retirer une fonction = retirer aussi ses appels, ses `watch`, son HTML et sa place dans les `return` : Ctrl+Maj+F sur **chaque** nom retiré = 0 résultat.
- Renommage global : casse respectée, du plus long au plus court, puis Ctrl+Maj+F sur l'ancien nom. **Relire chaque résultat avant de tout remplacer** (les commentaires sont touchés aussi). **Relire les `catch`** : un nom oublié n'y plante que le jour d'une erreur.
- Une évolution de structure se fait en étapes qui laissent l'outil utilisable (le nouveau à côté de l'ancien, tester, retirer l'ancien). Pour une réécriture complète (Boîte à graines) : sur la branche `Vue`, une fonctionnalité par étape, `main` garde l'ancienne version jusqu'à la fin.
- Ctrl+F5 après un changement du CSS ou du JS commun ; ouvrir tous les outils qui en dépendent.
- Après un déplacement de fichiers : vérifier l'URL du widget dans Grist, son niveau d'accès et les chemins relatifs.
- Un commit avant chaque série de changements (et avant chaque mise en forme d'un fichier entier). Ordre en prod : commun d'abord, puis outils, puis attendre « pages build and deployment » en vert (onglet Actions).
- Messages de la console qui ne sont pas des erreurs du code : « Erreur de sécurité … file:/// » (Live Server), « accès partitionné à un cookie », messages RPC de Grist, « While disposing … KoWrapObs should not be disposed » (Grist recharge le widget).
- Vue du code de Grist (menu de gauche) : toutes les formules sur une page.
- Après une série de changements, redéposer dans le projet Claude les fichiers modifiés (HTML et CSS compris).
- Télécharger le document .grist une fois par mois, et avant chaque mise en prod.
- **Notes d'un outil** : voir « Notes des outils » plus bas.

## Notes des outils (`*_notes.md`, modèle du 04/12)

Exemple : `numerotation_notes.md`. Toutes les notes suivent ce plan, dans cet ordre :

```
# Nom de l'outil (`dossier`)
> En prod · mis à jour le JJ/MM/AAAA
## Rôle                          2 à 4 lignes : à quoi il sert, appareil, tables lues et écrites
## Fichiers et données           CSS propre (ou « aucun »), réglage du widget, colonnes lues / écrites / vérifiées
## Fonctionnalités               dans l'ordre de la page, une sous-partie par section
## Règles métier                 seulement si l'outil en a
## Liens avec les autres outils  qui lit ce que l'outil écrit, contrats
## Mode d'emploi                 seulement s'il y en a un (zones du Plan, routines de la Boîte)
## Choix techniques              seulement ce qui s'écarte du mémo ou n'y est pas
## Points de vigilance           limites connues, pièges propres à l'outil
## Écarté (pour ne pas y revenir) une ligne par idée écartée
## Reste à faire                 seulement le travail décidé ; « Rien. » si vide
## Idées (non décidées)          « Aucune. » si vide
```

- La note décrit le **code actuel** : on la réécrit en lisant le HTML, le JS et le CSS, pas l'ancienne note.
- Rien de ce que dit ce mémo (scripts, zones Vue, BEM, saisies perdues, pas de relecture…). Pas de liste des fonctions ou classes du commun utilisées (Ctrl+Maj+F). Pas de journal ni de test de recette (Git garde l'historique).
- Un piège général va dans `Comprendre_le_code.md` (§9, ou la section du thème).
- Un point fait est retiré. Ce qui touche plusieurs outils, le commun ou Grist va dans `memo/reste_a_faire.md`.

## Sécurité (vérifiée le 30/11, revue le 08/12)

- Vue en copie locale, testée le 30/11 : empreinte SHA-256 identique au paquet officiel (`b50eeefe…67b9`).
- Aucune clé ni jeton dans le code ; pas de `v-html` ni d'`innerHTML` : un texte venu de l'extérieur s'affiche par `{{ }}`.
- GitHub : double authentification ; seule application autorisée : Visual Studio Code (utilisée par VS Codium pour les `push`) ; aucune clé SSH, aucun jeton, aucune autre application ; historique public sans donnée personnelle (l'ancien dossier `data` ne contenait que des jeux de test). Le dossier `memo` est public aussi (structure de la base, habitudes) : accepté.

## Points ouverts

Dans `memo/reste_a_faire.md` (commun, Grist, ce qui touche plusieurs outils, nouveaux chantiers) et dans la section « Reste à faire » / « Idées » des notes de chaque outil.
