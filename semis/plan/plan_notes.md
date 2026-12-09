# Plan (`semis/plan`)

> En prod · mis à jour le 07/12/2026

## Rôle

Plan du jardin : les zones (serre, potager, bacs, cour…) dessinées en SVG, et une étiquette par plante de la table Semis, à poser dans sa zone. Sert à savoir où est quoi et à imprimer le plan en A3 sur 4 feuilles. PC et tablette (mode tablette, gestes au doigt). Lit `Semis` (lignes de la vue) et toute la table `Plan` ; écrit `Semis.Positions` et la position des zones dans `Plan`.

## Fichiers et données

- CSS propre : `plan.css` (page plein écran, barre, panneau, dessin du plan, impression A3).
- Widget posé sur une vue de **`Semis`**, `onRecords` avec `includeColumns: 'normal'` : les colonnes masquées arrivent aussi, mais **le filtre de la vue s'applique** (une ligne filtrée n'est ni dans le panneau ni sur le plan).
- Options du widget (`grist.setOption`) : `tailleEtiquettes` (curseur 🏷️), `modeTablette` (`auto` / `oui` / `non`).
- **Semis**, colonnes lues et vérifiées (`COLONNES_SEMIS`) : `Nom`, `Variete`, `Type`, `Ou`, `Plantes`, `A_produire`, `Positions`. Lue sans vérification : `Cloture` (absente → rien n'est masqué). Lignes gardées : `Plantes` > 0 ou `A_produire`, et non clôturées (sauf case « Voir les lignes clôturées »).
- **Plan**, relue entière par `fetchTable` à chaque envoi de Grist ; colonnes vérifiées (`COLONNES_PLAN`) : `Zone`, `X`, `Y`, `Rotation`, `Largeur`, `Hauteur`. Une ligne par zone, retrouvée par `Zone` = `label` de `ZONES_DEF`.
- Une colonne absente : alerte dans l'en-tête, aucune étiquette, 💾 Enregistrer grisé.
- Colonnes écrites (données), en un seul envoi :
  - `Semis.Positions` (texte JSON) : `[{"x":38,"y":1018,"n":6}, …]`, une entrée par étiquette, `n` = nombre de pieds. Vidée (`null`) pour une ligne affichée qui n'a plus d'étiquette.
  - `Plan` : `X`, `Y` (arrondis), `Rotation`, `Largeur`, `Hauteur` de **toutes** les zones ; `AddRecord` avec `Zone` pour une zone qui n'a pas encore de ligne.

## Fonctionnalités

**Barre** (`#appBarre`) : 🧭 Plan, puis 👁 Vue, 🪴 Placer plantes, 💾 Enregistrer, 🔍+, 🔍−, 🔍Tout (tout le plan dans la fenêtre), curseur 🏷️ (taille des étiquettes, 50 à 150 %, mémorisée au relâchement), ⋯ Plus. Statut à droite : « Chargement… », « Sauvegarde… », « Sauvegardé » (4 s), « ● Non sauvegardé · n plantes », « ✓ n plantes ».

- **⋯ Plus** ouvre une seconde rangée, qui reste ouverte jusqu'au clic suivant : ✏️ Éditer zones, ⬚ Sélection, ↩ Réinit. plantes (après confirmation, retire toutes les étiquettes ; rien n'est écrit avant 💾), ✂️ Coupures A3, 🖨️ Imprimer A3, 🖐 Auto / Tablette / PC, case « Voir les lignes clôturées » (grisée tant qu'il y a des changements non enregistrés). ⋯ Plus est orange quand la rangée est ouverte ou quand le mode Éditer zones / Sélection est actif.
- Messages, dans cet ordre : colonnes manquantes, erreur de chargement, erreur d'enregistrement, « ⚠ Lieux rattachés à aucune zone : … » (voir Mode d'emploi), « ⚠ Plantes avec plus de pieds posés que prévu : … » (toutes les plantes affichées, sans les filtres du panneau).

**Panneau** (`#appPanneau`) :

- zone choisie en pastille de lieu « Nom ✕ » (le clic retire le filtre) ;
- consigne du mode en cours ;
- recherche sur nom + variété (accents ignorés, plusieurs mots) ;
- une carte par plante, aux couleurs de son type : nom, « posés/quota » (si le quota dépasse 1, ou s'il est dépassé : « ⚠ 3/2 » en rouge), variété, 📍 lieux, « clôturée ». Quota atteint : carte grisée. Plante choisie : contour orange.
- en mode Placer plantes : toucher une carte la choisit (re-toucher la retire) ; à la souris, on peut aussi la glisser sur le plan.

**Plan**, selon le mode :

- **Vue** : clic sur une zone → contour et ombre violets (couleur des lieux), et filtre du panneau ; glisser déplace la vue.
- **Placer plantes** : plante choisie puis toucher le plan (ou glisser-déposer) → étiquette posée, limitée à la surface ; si plusieurs pieds restent à placer, une fenêtre demande combien (− et +, borné au reste ; Annuler ne pose rien). Quota atteint → la plante est désélectionnée. Glisser une étiquette la déplace ; double-clic (ou appui long de 500 ms au doigt) ouvre la même fenêtre pour son nombre de pieds ; la croix × la retire (au doigt : après confirmation). Clic sur une zone → filtre, si aucune plante n'est choisie.
- **Éditer zones** : glisser une zone (elle reste dans la surface, rotation comprise) ; poignée orange ou clic droit → +15°.
- **Sélection** : rectangle tracé sur le fond → sont pris les zones et étiquettes **entièrement** dedans (un simple clic vide la sélection) ; glisser un élément déplace le groupe (un élément hors sélection est d'abord pris seul), qui reste dans la surface ; cadre orange autour.
- Quitter Sélection vide la sélection ; quitter Placer plantes retire la plante choisie.
- Partout : molette ou 🔍± (×0,2 à ×3), bouton du milieu pour déplacer la vue, pincement à deux doigts.
- « ✓ n plantes » compte toutes les lignes gardées, sans tenir compte de la zone cliquée ni de la recherche.

**Dessin** :

- Étiquette : nom et variété (12 caractères au plus), couleurs du type reconnu par son emoji (blanc et gris sans type), pastille noire du nombre de pieds au-delà de 1, infobulle « Nom - Variété ». Ligne clôturée : pâle et en pointillés.
- Noms des zones : au-dessus de la zone (tournée comprise), alignés à gauche, jamais hors du haut du plan, couleur du bord de la zone, avec un halo blanc.
- Pot.X-Y : quadrillage 4 × 4 numéroté 1-1 à 4-4.
- ✂️ Coupures A3 : lignes rouges en pointillés et « Feuille n/4 », à l'écran seulement.

**Impression** (🖨️ Imprimer A3 ou Ctrl+P) : 4 feuilles A3 paysage (marge 10 mm), « Feuille n/4 » en bas à gauche de chacune. Sans poignées, croix, contours d'édition ni de sélection, ni lignes de coupe. Étiquettes clôturées imprimées si la case est cochée.

## Règles métier

- **Quota** d'une ligne = `Plantes`, au moins 1 (une ligne « à produire » sans plantes peut recevoir une étiquette d'un pied). On ne peut pas poser au-delà ; si `Plantes` baisse ensuite (plante mère ajustée dans À gérer, correction dans Grist), les pieds posés restent et l'alerte « plus de pieds posés que prévu » s'affiche. `Plantes` n'est jamais modifié. Reste à placer = quota − pieds posés.
- **Zone ↔ lieux** : `ZONE_MAP` (dans `plan.js`) donne, pour chaque zone, les valeurs de `Semis.Ou` qu'elle regroupe ; un lieu peut appartenir à plusieurs zones (« Séchoir HB »). L'alerte « lieux rattachés à aucune zone » porte sur les lieux des plantes affichées seulement.
- **Lignes clôturées** (fin de saison, « Devenir plante mère ») : masquées par défaut. Masquées, elles ne sont jamais écrites ; affichées (case cochée), déplacer leur étiquette enregistre sa position dans la ligne clôturée (sans risque : elle sera supprimée).
- **Enregistrer** écrit les étiquettes des lignes affichées et toutes les zones. Une ligne non affichée (filtrée, clôturée masquée, sans plantes) garde ses `Positions` dans Grist.

## Liens avec les autres outils

- **À gérer** : « Devenir plante mère » recopie `Ou` et `Positions` dans la nouvelle ligne Semis et clôture l'ancienne ; c'est pourquoi les lignes clôturées sont masquées (sinon la plante apparaît deux fois). Il crée aussi la ligne Semis d'une plante mère (`Plantes` suit `Nb_plants`) et clôture les lignes en fin de saison.
- **Semis réalisés, À gérer** : écrivent `Semis.Ou` et `Plantes`. Un lieu nouveau doit être rattaché à une zone (Mode d'emploi).
- `Semis.Positions` n'est lue et écrite que par le Plan.

## Mode d'emploi

### Ajouter un lieu ou une zone

Les zones et leurs lieux sont écrits dans `plan.js`. La table Plan ne garde que la position de chaque zone : l'outil crée la ligne d'une nouvelle zone à la première sauvegarde. Selon le cas :

1. **Le lieu fait partie d'une zone existante** (ex. « SerreNE ») : l'ajouter à la liste de la zone dans `ZONE_MAP`, texte exactement comme dans Grist (majuscules, accents, points, espaces).
   ```js
   Serre: ["Serre", "SerreN", "SerreS", "SerreE", "SerreW", "Serre Tipi", "SerreNE"],
   ```
2. **Le lieu est un nouvel endroit, avec sa propre forme** (ex. « Balcon ») : deux ajouts.
   - Dans `ZONES_DEF`, recopier une zone : `id` unique sans espace, `label`, `shape` (`rect`, `ellipse`, `circle`, `trapeze`, `triangle`, `semi-circle`, `grid`), `w`, `h`, `fill`, `stroke` (couleur, avec transparence ou variable du commun : `"var(--sousabri-clair)"`), `x`, `y` (approximatifs).
     ```js
     { id: "balcon", label: "Balcon", shape: "rect", w: 150, h: 60, fill: "#ce93d880", stroke: "#6a1b9a", x: 1400, y: 650 },
     ```
   - Dans `ZONE_MAP`, la clé = exactement le `label` : `Balcon: ["Balcon"],`
   - Ctrl+Maj+R, placer la zone (⋯ Plus → Éditer zones), 💾 Enregistrer.
3. **Faute de frappe dans Grist** (ex. « Pot.hn ») : renommer le choix dans les réglages de `Semis.Ou` (Grist corrige toutes les cellules). Rien dans le JS.

Cas 1 et 2 = changement de code : commit, test, passage sur `main`.

### Renommer une zone

La ligne de la table Plan est retrouvée par le `label` : renommer aussi la cellule `Zone` dans Grist. Sinon la zone revient à sa place par défaut, et une nouvelle ligne est créée à la sauvegarde (l'ancienne reste, inutile).

## Choix techniques

- **Unités** : les positions sont en unités du plan. La surface = 2 × 2 feuilles A3 utiles ; `FACTEUR_PLAN = 1.6` agrandit les zones à l'écran et à l'impression sans toucher aux données (`PLAN_W`, `TUILE_W`… en découlent). `MARGE_MM` (JS) = marge de `@page` (CSS) : changer les deux ensemble.
- **Données** : `records` (lignes gardées), `recordsParId` (Map), `lignesRecues` (dernier envoi de Grist, refiltré quand la case « clôturées » change : un `Vue.watch` relance `afficherSemis`). Copies suivies par Vue : `etat.placements`, `etat.zonePos`, `etat.fiches` ; dessin par `Vue.computed` (`zonesAffichees`, `nomsAffiches`, `etiquettesAffichees`, `cadreSelection`).
- **Pendant des changements non enregistrés** (`etat.modifie`), l'outil ne relit ni les étiquettes ni les zones ; `signaturePositions` évite de reconstruire les étiquettes quand les `Positions` n'ont pas changé.
- **Glisser** : seul l'état change (`etat.zonePos`, `etat.placements`, `etat.rectangle`) ; Vue redessine l'élément, son nom et le cadre. Écouteurs `pointer*` sur `window` (le glissement continue hors du plan), `capturer(e)` au doigt, `touch-action: none` sur le plan. Hors Vue, en plus de l'exception du mémo : classes `grabbing` / `edit-mode` sur `#viewport`, `svg.style.transform` (zoom), taille du SVG posée par `initTailleDuPlan`.
- **Impression** : chaque feuille est un `<svg>` dont le `viewBox` est sa fenêtre, avec `<use href="#appZones">`, `#appPlantes`, `#appNoms` ; `@media print` masque poignées et croix et remet à `initial` les variables d'édition et de sélection.
- **Police Arial** dans le dessin : la largeur d'une étiquette est calculée pour elle (5,2 unités par lettre).
- **Fenêtre** (zone `#appFenetre`, classes `confirmation` du commun) : une seule pour quatre cas, `etat.fenetre.type` = `reinit` (Réinit. plantes), `suppr` (croix × au doigt), `pose` (nombre de pieds à la pose), `pieds` (double-clic ou appui long). Textes dans le HTML ; ce que fait « Valider » est rangé hors de `etat`, dans `actionFenetre`. Nombre saisi en `type="text" inputmode="numeric"` + `entierOuNull`, ramené au maximum ; focus sur le champ au PC seulement (au doigt, les boutons − et + évitent le clavier). Plus aucun `prompt()` ni `confirm()`.
- **Positions des zones relues avec `??`** (`X`, `Y`) : un 0 enregistré est une vraie valeur ; `Largeur` et `Hauteur` gardent `||` (une taille 0 n'a pas de sens).
- `LIMITE_PAR_PLANTES = true` : passer à `false` supprime le quota.
- Après 💾 Enregistrer, la table Plan est relue pour que les zones ajoutées aient leur id. Sans cette relecture, l'enregistrement suivant créerait une ligne en double.
- La fenêtre « nombre de pieds » grise Valider au lieu d'afficher un message d'erreur, et ramène un nombre trop grand au maximum. C'est un écart volontaire avec la règle « Nombres saisis » du mémo.

## Points de vigilance

- **Ligne Plan créée à la main** dans Grist : ses `X` et `Y` à 0 placent la zone en haut à gauche ; la déplacer en Éditer zones. Les lignes créées par l'outil ont toujours leurs valeurs.
- **Enregistrer écrase** les `Positions` des lignes affichées et la position de toutes les zones : une modification faite dans Grist pendant des changements non enregistrés est perdue.
- Une plante filtrée par la vue Grist n'apparaît pas, même si elle a des étiquettes.
- Case « clôturées » cochée : leurs étiquettes sont aussi imprimées.
- Après un appui long au doigt, le doigt qu'on lève produit un « clic » sur le plan, à cause de la capture du pointeur. C'est pour cela que l'écouteur click du SVG ne fait rien tant que etat.fenetre est ouverte. Si on retire ce test, une étiquette se pose sous la fenêtre.

## Écarté (pour ne pas y revenir)

- Zones et lieux dans une table Grist : ils restent dans `plan.js`, l'alerte prévient d'un oubli (01/12).
- Lire tous les choix de `Semis.Ou` (`lireChoixColonnes`) pour l'alerte : seuls les lieux des plantes affichées comptent.
- Colonne `Plan.Visible` (masquer des zones) et grille de fond : supprimées (01/12).
- Recopier les calques pour imprimer (`cloneNode`) : remplacé par `<use>`.
- Police du commun (`system-ui`) dans le dessin : les étiquettes déborderaient.
- Emoji 📍 dans la pastille de zone : son carré laisse un vide à gauche.
- Couleurs des zones dans les familles du commun (sous abri / pleine terre) : les couleurs par groupe restent (07/12).

## Reste à faire

Rien pour l'instant.

## Idées (non décidées)

- Glissements saccadés avec beaucoup d'étiquettes (zones et noms recalculés en entier à chaque mouvement) : à regarder seulement si c'est gênant.
