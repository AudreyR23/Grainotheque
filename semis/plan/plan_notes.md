# Outil Plan (granothèque Grist) : récapitulatif

## Rôle
Plan du jardin en SVG. Il affiche des zones (formes, rotation) et des étiquettes de plantes issues de la table Semis, à placer sur le plan. Impression A3 sur 4 feuilles.

## Fichiers
- `plan.html`, `plan.js`, `plan.css` + commun `../../script/scriptcommun.js` et `../../styles/styles_communs.css` (GitHub, branche `Vue` en dev, `main` en ligne).
- Scripts en fin de `<body>` : plugin Grist, Vue 3.4.38 (copie locale `../../script/vue-3.4.38.global.prod.js`), `scriptcommun.js`, `plan.js`.
- Widget personnalisé, accès `requiredAccess: 'full'`.

## Ajouter un lieu ou une zone (modifs dans `plan.js`)
Les zones et leurs lieux sont écrits dans `plan.js`. La table Plan ne garde que la position de chaque zone : l'outil y ajoute la ligne d'une nouvelle zone tout seul, à la première sauvegarde. Rien à créer à la main dans Grist.

L'en-tête prévient quand une plante affichée a un lieu (`Semis.Ou`) rattaché à aucune zone : « ⚠ Lieu(x) rattaché(s) à aucune zone : … ». Ses plantes ne sortent alors jamais au clic sur une zone. Selon le cas :

1. **Le lieu fait partie d'une zone existante** (ex. « SerreNE » dans la serre) : l'ajouter à la liste de la zone dans `ZONE_MAP`.
   ```js
   Serre: ["Serre", "SerreN", "SerreS", "SerreE", "SerreW", "Serre Tipi", "SerreNE"],
   ```
   Texte exactement comme dans Grist (majuscules, accents, points, espaces). Un même lieu peut appartenir à plusieurs zones (« Séchoir HB »).
2. **Le lieu est un nouvel endroit, avec sa propre forme** (ex. « Balcon ») : deux ajouts.
   - Dans `ZONES_DEF`, une zone (recopier une zone existante) : `id` unique sans espace, `label`, `shape` (`rect`, `ellipse`, `circle`, `trapeze`, `triangle`, `semi-circle`, `grid`), `w`, `h`, `fill`, `stroke`, `x`, `y` (position approximative : on la règle ensuite en mode Éditer zones).
     ```js
     { id: "balcon", label: "Balcon", shape: "rect", w: 150, h: 60, fill: "#ce93d8", stroke: "#6a1b9a", x: 1400, y: 650 },
     ```
   - Dans `ZONE_MAP`, la clé = exactement le `label` de la zone :
     ```js
     Balcon: ["Balcon"],
     ```
   - Puis Ctrl+Maj+R, placer la zone en mode Éditer zones, 💾 Sauvegarder (crée sa ligne dans la table Plan).
3. **Faute de frappe dans Grist** (ex. « Pot.hn ») : renommer le choix dans les réglages de la colonne `Semis.Ou` (Grist corrige toutes les cellules). Rien à toucher dans le JS.

Cas 1 et 2 = changement de code : commit, test, puis passage sur `main`.
Renommer une zone (`label`) : la ligne de la table Plan est retrouvée par ce nom ; renommer aussi la cellule `Zone` dans Grist, sinon la zone revient à sa position par défaut (et une nouvelle ligne est créée à la sauvegarde).

## Refonte en Vue (zone par zone)
Zones prévues : `#appBarre`, `#appPanneau`, `#appZones`, `#appCoupures`, `#appPlantes`, `#appNoms`, `#appSelection`, `#appImpression` (dans le SVG, l'ordre des `<g>` est l'ordre d'empilement). L'outil doit marcher à chaque étape.
- **Étape 1 (26/11)** : barre d'outils = zone Vue `#appBarre` (`header.entete.barre`), classes communes (`btn`, `btn--etape` pour le mode choisi et les coupures visibles, `btn--enregistrer`, `statut`, `entete__message`) ; `btn--compact` local (PC), taille du commun en mode tablette. État partagé `etat` (mode, modifie, enCours, nbPlantes, tailleEtiquettes, modeTablette, coupuresVisibles, colonnesManquantes, succes, erreur, message). `onRecords(…, { includeColumns: 'normal' })`. Alerte « colonnes manquantes » (`COLONNES_SEMIS`, `COLONNES_PLAN`) : aucune étiquette et sauvegarde bloquée. Plan lu avec `tableEnLignes`. Code mort retiré : `trapeze2`, `.zoom-controls`/`.zoom-btn`, `.zone-label`, double test du déplacement du plan, badge de mode, `majStatut`/`messageJusqua`, ancien CSS de la barre.
- **Étape 2 (28/11)** : panneau = zone Vue `#appPanneau` (`div.zone-transparente` > `aside.panneau`). `etat` gagne `zoneActive`, `recherche` (`v-model`), `etiquetteChoisie`, `panneau`. `recalculerPanneau()` (remplace `renderPanel`) copie les plantes filtrées dans `etat.panneau` ; un `Vue.watch` sur `[recherche, zoneActive]` la relance. Recherche avec `normaliser` + `correspondRecherche` (sans accents, plusieurs mots). Fonctions de la zone : `choisirZone` (✕ = toutes les zones), `choisirEtiquette`, `peutGlisser`, `commencerGlissement`. Consignes du mode écrites dans le HTML. Tablette : `panneau--tablette` (variables `--taille-plante`, `--marge-plante`) ; `body[data-tablette]` supprimé. Plante choisie en orange, lieu en violet (`--ici-fonce`).
- **Étape 3 (01/12)** : zones du jardin = zone Vue `#appZones`, montée **sur un `<g>` du SVG** (Vue crée alors des éléments SVG). `etat.zonePos` (objet, remplace `zonePos`) et `etat.zonesSelectionnees` (liste d'ids, remplace `selection.zones`). `zonesAffichees` (`Vue.computed`) = `ZONES_DEF` + position du moment. Formes écrites dans le HTML (`v-if` par forme, grille `v-for="i in 3"`), avec `transformZone`, `pointsZone`, `cheminDemiCercle`. Glissement, rotation et déplacement de groupe : on change `etat.zonePos`, Vue redessine (plus de `setAttribute` ni de `zg-…`). Classes BEM : `zone` (+ `--active`, `--edition`, `--selection`), `zone__forme`, `zone__grille`, `zone__case`, `zone__poignee` ; couleurs par `--fond` / `--bord` (attribut `style`), les variantes ne changent que des variables. Supprimés : `renderZones`, `makeShape`, `makeGrid`, `.zone-group`, `.zone-shape`, `.rot-handle`. Aussi : `#appPanneau { display: flex; }` remplace `zone-transparente` (retirée du commun le 29/11) ; `lieuxDe` remplacé par `listeChoix` du commun.
- **Étape 4 (01/12)** : étiquettes posées = zone Vue `#appPlantes` (sur un `<g>` du SVG). `etat.placements` (remplace `placements`), `etat.fiches` (id Semis → nom, variété tronqués, titre `libelle`, taille, couleurs ; `recalculerFiches()` à chaque chargement) et `etat.etiquettesSelectionnees` (remplace `selection.plants` ; l'objet `selection` est supprimé). `etiquettesAffichees` (`Vue.computed`) = placements + fiche. Fonctions de la zone : `appuyerEtiquette`, `doubleClicEtiquette`, `attendreAppuiLong`, `removePlacement`, `transformEtiquette`. Glissement, déplacement de groupe, taille : on change `etat.placements` / `etat.tailleEtiquettes`, Vue redessine. `poserEtiquette` ajoute l'étiquette une fois prête (après la limite au plan et le nombre de pieds). Croix × : seulement en mode Placer plantes, avec une cible transparente (plus grande en tablette) ; l'ancienne croix ne recevait sans doute jamais l'appui (`pointer-events: none` sans surface autour). Classes BEM : `etiquette` (+ `--selection`), `etiquette__fond`, `__nom`, `__variete`, `__suppr`, `__cible`, `__croix`, `__pastille`, `__pieds`. Supprimés : `renderPlants`, `.placed-label`, `data-remove`, `data-uid`.
- **Étape 5 (01/12)** : noms des zones = zone Vue `#appNoms` (sur un `<g>` du SVG). `nomsAffiches` (`Vue.computed`) calcule la place de chaque nom à partir de `boiteZone` : comme `boiteZone` lit `etat.zonePos`, les noms suivent seuls les zones (glissement, rotation, groupe). `TAILLE_NOM` et `ALIGNEMENT_NOM` remontés en haut du fichier (le `computed` les lit dès le montage : une `const` déclarée plus bas donnerait « Cannot access … before initialization »). Classe `nom-zone` (couleur par `--bord`). Supprimés : `renderNoms`, `placerNom`, `echapper`, `data-nom`, `names-layer`. Au passage, le nom de « En pot » prend enfin sa couleur (`var(--gris-bordure)` ne marchait pas dans un attribut SVG).
- **Étape 6 (01/12)** : cadre du mode Sélection = zone Vue `#appSelection`, lignes de coupe = zone Vue `#appCoupures` (toutes deux sur un `<g>` du SVG). `etat.rectangle` (remplace `rectSel`) ; `cadreSelection` (`Vue.computed`) = le rectangle en cours de tracé (`trace: true`), sinon la boîte du groupe choisi, qui suit seule le groupe pendant son déplacement. Lignes et numéros de feuilles écrits dans le HTML (`v-for="c in NB_COL - 1"`…), affichés si `etat.coupuresVisibles`. Les constantes de la surface et des feuilles A3 (`FACTEUR_PLAN`, `PLAN_W`, `TUILE_W`…) sont remontées avant les `createApp`. Supprimés : `renderSelection`, `renderCoupures`, `renderAll`, `appliquerModeTablette` (plus rien à redessiner à la main : chaque zone lit `tabletteActive()`), `.rect-selection`, `.boite-selection`, `.coupure-label`. Classes : `cadre` (+ `--trace`), `coupure`, `coupure__numero`.
- **Étape 7 (01/12)** : impression = zone Vue `#appImpression` (cachée à l'écran). Une feuille par élément de `FEUILLES` (liste fixe calculée avec les constantes) : un `<svg>` dont le `viewBox` est la fenêtre de la feuille, avec trois `<use href="#appZones">`, `#appPlantes`, `#appNoms` qui **réutilisent les calques affichés** (rien n'est recopié), et le repère « Feuille n/4 ». Dans le HTML, `:view-box.camel` (un attribut SVG en majuscules dans un modèle écrit dans la page doit passer par `.camel`, sinon le navigateur l'écrit `viewbox` et le SVG l'ignore). Le bouton appelle `imprimer` du commun. `@page` (A3 paysage, marge 10 mm = `MARGE_MM`) et tout le nettoyage pour le papier sont dans `@media print` : poignées et croix masquées, variables d'édition et de sélection remises à `initial`. Ctrl+P imprime donc aussi les 4 feuilles. Vérifié dans Chrome (PDF A3, 4 pages ; mode Édition + sélection à l'écran → papier propre). Supprimés : `imprimerA3`, `#print-root`, `body.imprimer-a3`, la balise `<style>` ajoutée et l'écouteur `afterprint`.
- **Refonte terminée.** Restent hors de Vue, volontairement : la mécanique de déplacement et de zoom du plan (écouteurs `pointer*`/`wheel` sur `#viewport` et `#plan`, classes `grabbing` / `edit-mode`, `svg.style.transform`, taille du SVG posée au chargement par `initTailleDuPlan`), et les fenêtres `prompt()` / `confirm()` (voir Reste à faire).
- **01/12, après la refonte** : alerte « lieux rattachés à aucune zone » (`LIEUX_CONNUS`, `lieuxHorsZones()`, `etat.lieuxInconnus`), calculée sur les lieux des plantes affichées (pas sur tous les choix de la colonne : un lieu sans plante ne cache rien). Grille de fond (`<pattern id="grid">`, jamais affichée) et colonne `Plan.Visible` (jamais utilisée) supprimées. Lignes clôturées (`Semis.Cloture`) masquées : après « Devenir plante mère », l'ancienne ligne et la nouvelle ont les mêmes `Positions` et la plante apparaissait deux fois. `Cloture` n'est pas dans `COLONNES_SEMIS` : si la colonne manque, rien n'est masqué (comportement d'avant). Une ligne clôturée n'est jamais écrite par la sauvegarde.

## Données
- **Semis** : lit Nom, Variete, Type, Ou (ChoiceList, reçue sans 'L'), Plantes, A_produire, Positions, Cloture (facultative). Lignes affichées : non clôturées, avec des plantes ou « à produire ».
  Écrit uniquement `Positions` (Texte), en JSON : `[{"x":38,"y":1018,"n":6}, ...]` (n = nombre de pieds, 1 par défaut).
- **Plan** : colonnes Zone, X, Y, Rotation, Largeur, Hauteur (une ligne par zone, clé = label de ZONES_DEF).
- Depuis `includeColumns: 'normal'`, `Positions` peut être masquée dans la vue.
- Options du widget (grist.setOption) : `tailleEtiquettes`, `modeTablette`.

## Fonctionnalités
- Plusieurs étiquettes par ligne Semis, quota = colonne Plantes (la valeur de Plantes n'est jamais modifiée).
- Nombre de pieds par étiquette (pastille sur l'étiquette) ; reste à placer = Plantes - somme des pieds posés.
- Clic sur une zone (Vue, Placer plantes) : elle s'entoure et filtre le panneau.
- Panneau : filtre par zone cliquée sur le plan (✕ pour revenir à toutes) et par texte ; compteur posés/quota.
- Alerte dans l'en-tête si une plante affichée a un lieu rattaché à aucune zone (voir « Ajouter un lieu ou une zone »).
- Noms de zones dans un calque séparé, toujours horizontaux, au-dessus et alignés à gauche de la boîte englobante, avec halo blanc.
- Modes : Vue, Éditer zones, Placer plantes, Sélection (rectangle puis déplacement de groupe). Le mode en cours = bouton orange.
- Couleurs d'étiquettes selon le type (reconnu par l'emoji).
- Statut : « ● Non sauvegardé » (`etat.modifie`), « Sauvegarde… », « ✅ Sauvegardé » (4 s) ; erreur de sauvegarde dans l'en-tête jusqu'au prochain clic.
- Mode tablette : bouton Auto / Tablette / PC, pincement à deux doigts, pose en deux touches (toucher la plante dans la liste, puis le plan), appui long pour le nombre de pieds.
- Impression A3 paysage, 2x2 feuilles (bouton ou Ctrl+P), sans poignées ni marques de sélection ; lignes de coupe à l'écran seulement.

## Choix techniques et conventions
- `recordsParId` (Map) : `recordsParId.get(id)`, pas `.find`.
- Pendant un glissement, on ne change que l'état (`etat.zonePos`, `etat.placements`, `etat.rectangle`) : Vue redessine l'élément, son nom et le cadre de sélection.
- `signaturePositions` : `placements` n'est reconstruit que si les Positions ont changé.
- `etat.modifie = true` bloque la relecture de Grist (étiquettes et zones) jusqu'à la sauvegarde.
- Après tout changement des étiquettes posées : appeler `recalculerPanneau()` (les filtres passent par le watch).
- Une étiquette qui bouge : changer `p.x` / `p.y` d'un élément de `etat.placements` (Vue redessine) ; une nouvelle étiquette : `etat.placements.push(...)` une fois complète.
- Une zone qui bouge ou tourne : changer `etat.zonePos[id]` (nouvel objet) ; la zone et son nom suivent.
- Une constante lue par un `Vue.computed` affiché dès le montage se déclare **avant** les `createApp`.
- Événements `pointer*` (souris et tactile), `capturer(e)` pour le tactile, `touch-action: none` en CSS.
- FACTEUR_PLAN = 1.6 (zoom des zones par rapport aux coordonnées enregistrées).

## Pièges rencontrés
- Une accolade ou un `else if` en trop casse tout le fichier : vérifier la console F12.
- Ne pas tester sur la version prod par erreur : vérifier l'URL du widget.
- Cache de l'iframe Grist : Ctrl+Maj+R.
- L'émulation tactile de Chrome demande Ctrl+Maj+M, puis un appareil précis, puis F5.

## Reste à faire (optionnel)
- Confirmation avant suppression avec la croix × (risque d'appui accidentel au doigt ; la croix n'apparaît plus qu'en mode Placer plantes) ; `confirm()` de Réinit. plantes → fenêtre `confirmation` du commun.
- Bandeau du mode Édition : « Clic droit = pivoter » n'a pas de sens au doigt.
- Vérifier que `prompt()` fonctionne sur la vraie tablette, sinon boutons − et +.
- Si les glissements deviennent saccadés (beaucoup d'étiquettes) : les noms et les zones sont recalculés en entier à chaque mouvement ; à regarder seulement si c'est gênant.
- Commun (discussion à part) : `normaliser` ne transforme pas « œ » en « oe » (« coeur » ne trouve pas « Cœur »).