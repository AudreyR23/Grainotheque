# Outil Plan (granothèque Grist) : récapitulatif

## Rôle
Plan du jardin en SVG. Il affiche des zones (formes, rotation) et des étiquettes de plantes issues de la table Semis, à placer sur le plan. Impression A3 sur 4 feuilles.

## Fichiers
- `plan.html`, `plan.js`, `plan.css` + commun `../../script/scriptcommun.js` et `../../styles/styles_communs.css` (GitHub, branche `Vue` en dev, `main` en ligne).
- Scripts en fin de `<body>` : plugin Grist, Vue (copie locale `../../script/vue-3.4.38.global.prod.js`), `scriptcommun.js`, `plan.js`.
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
   - Dans `ZONES_DEF`, une zone (recopier une zone existante) : `id` unique sans espace, `label`, `shape` (`rect`, `ellipse`, `circle`, `trapeze`, `triangle`, `semi-circle`, `grid`), `w`, `h`, `fill`, `stroke`, `x`, `y` (position approximative : on la règle ensuite en mode Éditer zones). `fill` et `stroke` acceptent une variable du commun (`"var(--sousabri-clair)"`).
     ```js
     { id: "balcon", label: "Balcon", shape: "rect", w: 150, h: 60, fill: "#ce93d8", stroke: "#6a1b9a", x: 1400, y: 650 },
     ```
   - Dans `ZONE_MAP`, la clé = exactement le `label` de la zone :
     ```js
     Balcon: ["Balcon"],
     ```
   - Puis Ctrl+Maj+R, placer la zone en mode Éditer zones (rangée ⋯ Plus), 💾 Enregistrer (crée sa ligne dans la table Plan).
3. **Faute de frappe dans Grist** (ex. « Pot.hn ») : renommer le choix dans les réglages de la colonne `Semis.Ou` (Grist corrige toutes les cellules). Rien à toucher dans le JS.

Cas 1 et 2 = changement de code : commit, test, puis passage sur `main`.
Renommer une zone (`label`) : la ligne de la table Plan est retrouvée par ce nom ; renommer aussi la cellule `Zone` dans Grist, sinon la zone revient à sa position par défaut (et une nouvelle ligne est créée à la sauvegarde).

## Interface
- **Barre** (`#appBarre`, `header.entete.barre`) : `<h1>🧭 Plan</h1>`, puis les boutons de tous les jours : 👁 Vue, 🪴 Placer plantes, 💾 Enregistrer, 🔍+, 🔍−, 🔍Tout (tout le plan dans la fenêtre), curseur 🏷️ (taille des étiquettes), ⋯ Plus. Statut à droite.
- **Rangée ⋯ Plus** (`etat.outilsOuverts`, section repliable : `v-show` sur une seconde `nav.ligne.ligne--pleine`, placée après le statut) : ✏️ Éditer zones, ⬚ Sélection, ↩ Réinit. plantes, ✂️ Coupures A3, 🖨️ Imprimer A3, 🖐 Auto / Tablette / PC, case « Voir les lignes clôturées ». Elle reste ouverte jusqu'au prochain clic sur ⋯ Plus. ⋯ Plus est orange (`btn--etape`) quand la rangée est ouverte **ou** quand le mode Éditer zones / Sélection est actif (sinon, rangée fermée, aucun bouton visible ne montrerait le mode).
- **Messages de l'en-tête**, dans cet ordre : colonnes manquantes, erreur de chargement, erreur de sauvegarde, lieux rattachés à aucune zone. Le succès (« Sauvegardé », 4 s) s'affiche dans le statut, pour ne pas décaler le plan.
- **Panneau** (`#appPanneau`) : zone choisie en pastille de lieu cliquable (`<button class="pastille pastille--lieu pastille--choix">Nom ✕</button>`, dans un `<div>` pour ne pas s'étirer) ; consigne du mode en `texte--note` ; recherche ; liste des plantes.
- **Couleurs** (règle du mémo) : orange = ce qu'on manipule (mode choisi, plante choisie dans le panneau, sélection, cadre de sélection, poignées de rotation) ; violet = lieu (pastille de zone, lieux des plantes) ; rouge = attention (croix ×, lignes de coupe en `--erreur-moyen`). Fonds : `--arriere-plan` autour du plan et dans le panneau, `--blanc` pour la surface du plan. Les couleurs des étiquettes par type restent propres au Plan. Police Arial dans le dessin : la largeur des étiquettes est calculée pour elle (5,2 unités par lettre).

## Refonte en Vue (zone par zone)
Zones : `#appBarre`, `#appPanneau`, `#appZones`, `#appCoupures`, `#appPlantes`, `#appNoms`, `#appSelection`, `#appImpression` (dans le SVG, l'ordre des `<g>` est l'ordre d'empilement). L'outil devait marcher à chaque étape.
- **Étape 1 (26/11)** : barre d'outils = zone Vue `#appBarre` (`header.entete.barre`), classes communes (`btn`, `btn--etape` pour le mode choisi et les coupures visibles, `btn--enregistrer`, `statut`, `entete__message`) ; `btn--compact` local (PC), taille du commun en mode tablette. État partagé `etat`. `onRecords(…, { includeColumns: 'normal' })`. Alerte « colonnes manquantes » (`COLONNES_SEMIS`, `COLONNES_PLAN`) : aucune étiquette et sauvegarde bloquée. Plan lu avec `tableEnLignes`. Code mort retiré : `trapeze2`, `.zoom-controls`/`.zoom-btn`, `.zone-label`, double test du déplacement du plan, badge de mode, `majStatut`/`messageJusqua`, ancien CSS de la barre.
- **Étape 2 (28/11)** : panneau = zone Vue `#appPanneau` (`aside.panneau`). `etat` gagne `zoneActive`, `recherche` (`v-model`), `etiquetteChoisie`, `panneau`. `recalculerPanneau()` (remplace `renderPanel`) copie les plantes filtrées dans `etat.panneau` ; un `Vue.watch` sur `[recherche, zoneActive]` la relance. Recherche avec `normaliser` + `correspondRecherche` (sans accents, plusieurs mots). Fonctions de la zone : `choisirZone` (null = toutes les zones), `choisirEtiquette`, `peutGlisser`, `commencerGlissement`. Consignes du mode écrites dans le HTML. Tablette : `panneau--tablette` (variables `--taille-plante`, `--marge-plante`) ; `body[data-tablette]` supprimé.
- **Étape 3 (01/12)** : zones du jardin = zone Vue `#appZones`, montée **sur un `<g>` du SVG** (Vue crée alors des éléments SVG). `etat.zonePos` (objet, remplace `zonePos`) et `etat.zonesSelectionnees` (liste d'ids, remplace `selection.zones`). `zonesAffichees` (`Vue.computed`) = `ZONES_DEF` + position du moment. Formes écrites dans le HTML (`v-if` par forme, grille `v-for="i in 3"`), avec `transformZone`, `pointsZone`, `cheminDemiCercle`. Glissement, rotation et déplacement de groupe : on change `etat.zonePos`, Vue redessine. Classes BEM : `zone` (+ `--active`, `--edition`, `--selection`), `zone__forme`, `zone__grille`, `zone__case`, `zone__poignee` ; couleurs par `--fond` / `--bord` (attribut `style`), les variantes ne changent que des variables. Supprimés : `renderZones`, `makeShape`, `makeGrid`, `.zone-group`, `.zone-shape`, `.rot-handle`. Aussi : `#appPanneau { display: flex; }` remplace `zone-transparente` (retirée du commun le 29/11) ; `lieuxDe` remplacé par `listeChoix` du commun.
- **Étape 4 (01/12)** : étiquettes posées = zone Vue `#appPlantes` (sur un `<g>` du SVG). `etat.placements` (remplace `placements`), `etat.fiches` (id Semis → nom, variété tronqués, titre `libelle`, taille, couleurs, `cloture` ; `recalculerFiches()` à chaque chargement) et `etat.etiquettesSelectionnees` (remplace `selection.plants` ; l'objet `selection` est supprimé). `etiquettesAffichees` (`Vue.computed`) = placements + fiche. Fonctions de la zone : `appuyerEtiquette`, `doubleClicEtiquette`, `attendreAppuiLong`, `removePlacement`, `transformEtiquette`. `poserEtiquette` ajoute l'étiquette une fois prête (après la limite au plan et le nombre de pieds). Croix × : seulement en mode Placer plantes, avec une cible transparente (plus grande en tablette) ; l'ancienne croix ne recevait sans doute jamais l'appui. Classes BEM : `etiquette` (+ `--selection`, `--cloture`), `etiquette__fond`, `__nom`, `__variete`, `__suppr`, `__cible`, `__croix`, `__pastille`, `__pieds`. Supprimés : `renderPlants`, `.placed-label`, `data-remove`, `data-uid`.
- **Étape 5 (01/12)** : noms des zones = zone Vue `#appNoms` (sur un `<g>` du SVG). `nomsAffiches` (`Vue.computed`) calcule la place de chaque nom à partir de `boiteZone` : comme `boiteZone` lit `etat.zonePos`, les noms suivent seuls les zones. `TAILLE_NOM` et `ALIGNEMENT_NOM` remontés en haut du fichier. Classe `nom-zone` (couleur par `--bord`). Supprimés : `renderNoms`, `placerNom`, `echapper`, `data-nom`, `names-layer`.
- **Étape 6 (01/12)** : cadre du mode Sélection = zone Vue `#appSelection`, lignes de coupe = zone Vue `#appCoupures`. `etat.rectangle` (remplace `rectSel`) ; `cadreSelection` (`Vue.computed`) = le rectangle en cours de tracé (`trace: true`), sinon la boîte du groupe choisi. Lignes et numéros de feuilles écrits dans le HTML, affichés si `etat.coupuresVisibles`. Les constantes de la surface et des feuilles A3 sont remontées avant les `createApp`. Supprimés : `renderSelection`, `renderCoupures`, `renderAll`, `appliquerModeTablette`, `.rect-selection`, `.boite-selection`, `.coupure-label`. Classes : `cadre` (+ `--trace`), `coupure`, `coupure__numero`.
- **Étape 7 (01/12)** : impression = zone Vue `#appImpression` (cachée à l'écran). Une feuille par élément de `FEUILLES` : un `<svg>` dont le `viewBox` est la fenêtre de la feuille, avec trois `<use href="#appZones">`, `#appPlantes`, `#appNoms` qui **réutilisent les calques affichés** (rien n'est recopié), et le repère « Feuille n/4 ». Dans le HTML, `:view-box.camel`. Le bouton appelle `imprimer` du commun. `@page` (A3 paysage, marge 10 mm = `MARGE_MM`) et le nettoyage pour le papier sont dans `@media print` : poignées et croix masquées, variables d'édition et de sélection remises à `initial`. Ctrl+P imprime aussi les 4 feuilles. Vérifié dans Chrome. Supprimés : `imprimerA3`, `#print-root`, `body.imprimer-a3`, la balise `<style>` ajoutée et l'écouteur `afterprint`.
- **Refonte terminée.** Restent hors de Vue, volontairement : la mécanique de déplacement et de zoom du plan (écouteurs `pointer*`/`wheel` sur `#viewport` et `#plan`, classes `grabbing` / `edit-mode`, `svg.style.transform`, taille du SVG posée au chargement par `initTailleDuPlan`), et les fenêtres `prompt()` / `confirm()` (voir Reste à faire).
- **01/12, après la refonte** : alerte « lieux rattachés à aucune zone » (`LIEUX_CONNUS`, `lieuxHorsZones()`, `etat.lieuxInconnus`), calculée sur les lieux des plantes affichées (un lieu sans plante ne cache rien). Grille de fond (`<pattern id="grid">`, jamais affichée) et colonne `Plan.Visible` (jamais utilisée) supprimées. Lignes clôturées (`Semis.Cloture`) masquées : après « Devenir plante mère », l'ancienne ligne et la nouvelle ont les mêmes `Positions` et la plante apparaissait deux fois. `Cloture` n'est pas dans `COLONNES_SEMIS` : si la colonne manque, rien n'est masqué.
- **02/12, apparence** : couleurs alignées sur le commun (voir Interface) ; titre `<h1>🧭 Plan</h1>` dans la barre (plus de titre dans le panneau) ; pastille de lieu pour la zone choisie ; plantes du panneau en 0,75 rem, coins à 6 px.
- **02/12, barre allégée** : rangée ⋯ Plus (`etat.outilsOuverts`) ; « Sauvegarder » devient « Enregistrer », « ⊡ » devient « 🔍Tout ».
- **02/12, lignes clôturées visibles à la demande** : case « Voir les lignes clôturées » (rangée ⋯ Plus, `etat.voirClotures`). `lignesRecues` garde les dernières lignes reçues ; un `Vue.watch` sur `etat.voirClotures` relance `afficherSemis(lignesRecues)`. Case désactivée tant que `etat.modifie` (refiltrer relit les étiquettes depuis Grist et perdrait les changements). Étiquette clôturée pâle et en pointillés (`etiquette--cloture`), plante du panneau en pointillés avec la mention « clôturée » (`panneau__plante--cloture`, `panneau__cloture`).

## Données
- **Semis** : lit Nom, Variete, Type, Ou (ChoiceList, reçue sans 'L'), Plantes, A_produire, Positions, Cloture (facultative). Lignes affichées : avec des plantes ou « à produire », et non clôturées (sauf si la case « Voir les lignes clôturées » est cochée).
  Écrit uniquement `Positions` (Texte), en JSON : `[{"x":38,"y":1018,"n":6}, ...]` (n = nombre de pieds, 1 par défaut), et seulement dans les lignes affichées : une ligne clôturée masquée n'est jamais écrite ; affichée (case cochée), sa position est enregistrée si on déplace son étiquette (sans risque : elle est destinée à être supprimée).
- **Plan** : colonnes Zone, X, Y, Rotation, Largeur, Hauteur (une ligne par zone, clé = label de ZONES_DEF).
- Depuis `includeColumns: 'normal'`, `Positions` peut être masquée dans la vue.
- Options du widget (grist.setOption) : `tailleEtiquettes`, `modeTablette`.

## Fonctionnalités
- Plusieurs étiquettes par ligne Semis, quota = colonne Plantes (la valeur de Plantes n'est jamais modifiée).
- Nombre de pieds par étiquette (pastille sur l'étiquette) ; reste à placer = Plantes - somme des pieds posés.
- Clic sur une zone (Vue, Placer plantes) : elle s'entoure et filtre le panneau ; la pastille de lieu (« Nom ✕ ») retire le filtre.
- Panneau : filtre par zone et par texte ; compteur posés/quota.
- Alerte dans l'en-tête si une plante affichée a un lieu rattaché à aucune zone (voir « Ajouter un lieu ou une zone »).
- Lignes clôturées masquées par défaut, visibles (pâles, en pointillés) avec la case de la rangée ⋯ Plus. Case cochée : elles sont aussi imprimées.
- Noms de zones dans un calque séparé, toujours horizontaux, au-dessus et alignés à gauche de la boîte englobante, avec un halo.
- Modes : Vue et Placer plantes (barre) ; Éditer zones et Sélection (rangée ⋯ Plus). Le mode en cours = bouton orange.
- Couleurs d'étiquettes selon le type (reconnu par l'emoji).
- Statut : « ● Non sauvegardé » (`etat.modifie`), « Sauvegarde… », message de succès (4 s) ; erreur de sauvegarde dans l'en-tête jusqu'au prochain clic.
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
- Un bouton qui ne fait que basculer un booléen le change directement dans le HTML (`@click="etat.outilsOuverts = !etat.outilsOuverts"`), sans fonction.
- Événements `pointer*` (souris et tactile), `capturer(e)` pour le tactile, `touch-action: none` en CSS.
- `FACTEUR_PLAN = 1.6` (agrandissement des zones par rapport aux coordonnées enregistrées ; le commentaire du JS décrit encore 1,3 et 1,5).
- Zones et lieux écrits dans `plan.js`, pas dans une table Grist (choix de la refonte) : l'alerte « lieux rattachés à aucune zone » prévient d'un oubli.

## Pièges rencontrés
- Une accolade ou un `else if` en trop casse tout le fichier : vérifier la console F12.
- Ne pas tester sur la version prod par erreur : vérifier l'URL du widget.
- Cache de l'iframe Grist : Ctrl+Maj+R.
- L'émulation tactile de Chrome demande Ctrl+Maj+M, puis un appareil précis, puis F5.
- Emoji en tête d'une pastille : son carré laisse un vide à gauche (📍 retiré de la pastille de zone).
- `drop-shadow()` sans décalage ni flou (`drop-shadow(var(--ici-moyen))`) est invalide : la règle est ignorée sans message.

## Reste à faire (optionnel)
- **CSS, petites corrections** :
  - `.zone--active` : `--ombre: drop-shadow(0 0 4px var(--ici-moyen));` (la valeur actuelle est invalide, d'où « pas visible ») ; et `--bord-selection: var(--ici-moyen);` pour un contour violet comme la pastille du panneau.
  - `.nom-zone` : halo en `var(--orange-clair)` ; l'orange voulant dire « en cours de saisie », remettre `var(--blanc)` ?
  - `.cadre--trace` : le fond `var(--orange-clair)` est opaque et cache le plan pendant le tracé ; ajouter `fill-opacity: 0.3;`.
- `prompt()` / `confirm()`, dernier écart au mémo :
  - nombre de pieds (`prompt()`) : vérifier qu'il fonctionne sur la vraie tablette, sinon boutons − et + ;
  - confirmation avant suppression avec la croix × (risque d'appui accidentel au doigt ; la croix n'apparaît qu'en mode Placer plantes) ; `confirm()` de Réinit. plantes → fenêtre `confirmation` du commun.
- Bandeau du mode Édition : « Clic droit = pivoter » n'a pas de sens au doigt.
- Avertir quand une ligne a plus de pieds posés que `Plantes` (plante mère ajustée à la baisse dans À gérer, `Plantes` corrigé dans Grist) : aujourd'hui les pieds déjà posés restent sans message et le compteur du panneau dépasse le quota. Repris de l'audit du 23/11 et des « Limites » d'À gérer.
- `plan.js` : mettre à jour le commentaire de `FACTEUR_PLAN` (il décrit 1,3 et 1,5, la valeur est 1,6).

## Idées (non décidées)
- Couleurs des zones (familles sous abri / pleine terre du commun) : à décider zone par zone.
- Si les glissements deviennent saccadés (beaucoup d'étiquettes) : les noms et les zones sont recalculés en entier à chaque mouvement ; à regarder seulement si c'est gênant.