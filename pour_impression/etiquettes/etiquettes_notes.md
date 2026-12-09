# Étiquettes sur sachets (`pour_impression/etiquettes`)

> En prod · mis à jour le 07/12/2026

## Rôle

Imprimer les étiquettes en trapèze à coller sur les sachets (A4 paysage, 20 par feuille), puis les marquer comme imprimées. PC et tablette. Lit et écrit seulement `Semis` (les colonnes qui viennent de `Millesimes` et `Varietes` sont des formules de `Semis`).

## Fichiers et données

- CSS propre : `etiquettes.css` (formes et dimensions des étiquettes, `padding` de la feuille, panneau d'aide).
- Widget posé sur une vue de **`Semis`**, aucune colonne à associer. Les lignes imprimées sont celles de la vue, **dans son ordre et avec ses filtres** ; l'outil ne garde que celles où `Nb_etiquettes` > 0.
- Colonnes lues et vérifiées (`COLONNES_NECESSAIRES`) : `Nom`, `Variete`, `Date_s`, `Nb_etiquettes`, `Etiq_en_attente`, `Nb_saisons_mil`, `Origine_or`, `Origine_millesime`, `Plante_mere`, `Annee_plantation_mil`, `Type_plant_mil`. Une colonne absente : alerte dans l'en-tête, Imprimer et Marquer grisés.
- Colonne formule **`Semis.Type_plant_mil`**, créée pour cet outil (07/12) : `$Millesime.Type_plant`.
- Colonnes écrites (données) : `Nb_etiquettes` (remis à 0) et `Etiq_en_attente` (+ `Nb_etiquettes`).

## Fonctionnalités

**En-tête** (masqué à l'impression) :

- statut : « Chargement… » / « Enregistrement… » / « ✓ À jour » ;
- champ **Récolte** (année à 4 chiffres, préremplie) ; invalide : message rouge, Imprimer grisé, étiquettes recalculées sans année ;
- **🖨️ Imprimer** (grisé s'il n'y a rien à imprimer, si une colonne manque ou si l'année est invalide) ;
- **✅ Marquer comme imprimées** : grisé tant que rien n'a été imprimé depuis l'ouverture ; écrit tout de suite, sans confirmation. Message « ✓ N lignes passées en attente (Ctrl+Z dans Grist pour annuler). » ;
- aperçu « N étiquettes · M lignes de Semis · P feuilles » ou « Aucune étiquette à imprimer » ;
- « N places libres sur la dernière feuille » (gris gras), pour compléter la feuille avant d'imprimer ;
- « 🖨️ Imprimé à HH:MM » ou « Pas encore imprimé ».

**Aide** (`#aide`, repliée, écran seulement) : « ❔ Quelle ligne créer pour avoir une étiquette ? », voir « Mode d'emploi ».

**Feuilles** (`#appPages`) : une étiquette par unité de `Nb_etiquettes`, 5 par rangée, 4 rangées par feuille. Les 2e et 4e de chaque rangée sont retournées pour imbriquer les trapèzes. Aperçu réduit à la largeur du widget, taille réelle à l'impression.

## Règles métier

Contenu d'une étiquette : nom, variété, « Récolte : 🌱 année », « Origine : », « Semis : » ou « Plantation : », nombre de saisons.

- **Récolte** : l'année du champ, la même pour toute l'impression. Préremplie avec l'année précédente en janvier et février (fin de saison), sinon l'année en cours.
- **Origine** : si le millésime semé est « or. » (`Nb_saisons_mil` = 0), origine de ce millésime (`Origine_millesime`) ; sinon origine du millésime « or. » de la variété (`Origine_or`). « Monjardin » s'affiche « AR » (première occurrence seulement).

  | Ce qui est semé                               | `Nb_saisons_mil` | Origine prise           | Étiquette           |
  | --------------------------------------------- | ---------------- | ----------------------- | ------------------- |
  | Sachet Kokopelli acheté (« or. »)             | 0                | Kok (ce millésime)      | Kok → AR, 1 saison  |
  | Mes graines de l'année suivante (millésime 1) | 1                | Kok (millésime « or. ») | Kok → AR, 2 saisons |

- Les cas, dans l'ordre où ils sont testés :
  1. **Vierge** (ni `Nom` ni `Variete`) : origine vide, « …… saison(s) » ; l'année de semis s'affiche si la ligne a une `Date_s`.
  2. **Plante mère** : « Plantation : » + année de plantation, origine → AR ; saisons = année de récolte − année de plantation + 1. Sans année de plantation (ou année de récolte invalide) : date vide, « …… saison(s) ». **Type de plant « Ressemis »** (tache qui se ressème seule) : « Semis : » au lieu de « Plantation : », même année et mêmes saisons (comparaison sans casse ni accents, `normaliser`).
  3. **Semé** (`Date_s`) : « Semis : » + année de `Date_s`, origine → AR ; saisons = `Nb_saisons_mil` + 1 (1 si illisible).
  4. **Non semé** : origine seule, « …… saison(s) ».
- « origine → AR » devient « AR » seul si l'origine est vide ou déjà AR.
- « 1 saison », « 3 saisons » ; « …… saison(s) » reste écrit ainsi (complété à la main).
- Pas de borne sur le nombre de saisons (Achat-repro borne à 20 : divergence seulement au-delà).

## Liens avec les autres outils

- **Sélection pour étiquettes** ajoute à `Nb_etiquettes` ; cet outil imprime puis remet `Nb_etiquettes` à 0 et ajoute le nombre à `Etiq_en_attente`. Il ne supprime aucune ligne.
- **Achat-repro** (« Issu de mes étiquettes ») liste les lignes où `Etiq_en_attente` > 0, vide `Etiq_en_attente` à la création du millésime et supprime les lignes de transit (sans `Date_s` ni quantités). Le nombre de saisons qu'il prépare suit les mêmes règles (plante mère comptée jusqu'à l'**année du millésime saisi**).
- **À gérer** : une ligne qui a des étiquettes en attente ne se clôture pas (« passe d'abord par Achat-repro »). Les lignes créées à la main pour avoir des étiquettes n'apparaissent que dans **Fin de saison** ; après Achat-repro, elles partent avec « Tout clôturer ». « 🪴 Devenir plante mère » et le contrôle des plantes mères servent aussi aux taches qui se ressèment (voir « Mode d'emploi »).
- **Grist** : le choix « Ressemis » existe dans `Millesimes.Type_plant` ; À gérer le propose dans les pastilles « Type de plant ».

## Mode d'emploi

Le panneau d'aide de l'outil fait foi : **s'il change, le modifier dans `etiquettes.html`** (et ici).

- 🌱 **Mes plants semés ou mes plantes mères** : rien à créer, Sélection pour étiquettes.
- 🔁 **Ressemis spontané** (soucis, pavots, ipomées…) : la tache est traitée comme une **plante mère** (une génération par an = le calcul des saisons d'une vivace).
  - Fin de la première saison, dans À gérer : « 🪴 Devenir plante mère », type de plant **Ressemis**.
  - Tache déjà installée : créer la plante mère dans Achat-repro (année de plantation = année du premier semis, type Ressemis), puis « Encore là » avec son lieu dans À gérer (crée la ligne `Semis`).
  - Chaque printemps, dans À gérer : « Encore là » si elle est revenue, « Morte » sinon.
  - À la récolte : Sélection pour étiquettes, comme une plante mère. Étiquette : « Semis : » + année du premier semis, une saison par année.
- Les autres cas se créent à la main dans la page Grist **« Nouvelle ligne d'étiquettes »** (vue de `Semis` : `NomVariete`, `Millesime`, `Date_s`, `Note_attente`, `Nb_etiquettes`) :
  - 🎨 **Variété découverte dans un sachet mélangé** : `NomVariete` = la variété découverte (la créer avant si besoin), `Millesime` = le mélange semé, `Date_s` = date du semis du mélange, `Nb_etiquettes`. Ni godets, ni graines, ni germés, ni plantés. Étiquette complète ; Achat-repro y voit un vrai semis.
  - 🧳 **Graines ramassées ailleurs, variété connue** : `NomVariete`, `Nb_etiquettes`, sans `Date_s` ni `Millesime`. Étiquette : origine seule (souvent vide), « …… saison(s) ». Achat-repro : « or. », origine à vérifier.
  - ❓ **Graines à identifier** : `NomVariete` vide, `Nb_etiquettes`, `Note_attente` (ce que tu sais). Étiquette vierge. Achat-repro : « Graines à identifier » → « Créer la variété ».

## Choix techniques

- `etat.feuilles` : feuilles → rangées → étiquettes, calculées par `afficherLignes` ; le JS renvoie des codes (`libelleDate: 'semis' | 'plantation'`, `saisons` nombre ou `null`, `versAR`), le HTML écrit les textes.
- `lignesRecues` garde les dernières lignes de Grist : un `watch` sur `etat.saisieRecolte` recalcule les étiquettes quand l'année change (les saisons des plantes mères en dépendent).
- `recordsParId.aImprimer` : les lignes affichées (`id`, `nbEtiquettes`, `enAttente`) ; « Marquer » écrit avec ces valeurs, en un `BulkUpdateRecord`.
- Pas d'erreur de chargement : les lignes arrivent par `onRecords`, qui n'a pas d'échec à signaler.
- « Imprimé à » : posé par l'évènement `afterprint` (fermeture de la fenêtre d'impression), remis à zéro après le marquage.
- Étiquette retournée : son SVG ne dessine que les deux traits horizontaux ; ses côtés en biais sont ceux des voisines. Dernière de sa rangée (`estDerniere`), elle dessine son côté droit.
- `.feuille { padding: 10mm }` remplace celui du commun impression.
- Le panneau d'aide est du HTML fixe (`<details>` / `<summary>`), hors des zones Vue, masqué à l'impression par `ecran-seulement`.
  Marges assumées :
  - `#aide { margin-bottom: 12px }` (Étiquettes), car les pages d'impression n'ont pas de `.page` et une colonne flex risque de casser les sauts de page.

## Points de vigilance

- Le navigateur ne dit pas si l'impression a été annulée : fermer la fenêtre compte comme imprimer.
- « Imprimé à » ne voit pas les changements faits après l'impression : des étiquettes ajoutées entre-temps seraient marquées sans avoir été imprimées. Un marquage par erreur s'annule par Ctrl+Z dans Grist (cliquer d'abord dans la table).
- « Imprimé à » ne survit pas au rechargement du widget : réimprimer (ou ouvrir puis fermer l'impression) avant de marquer.
- Année de récolte invalide : « Récolte : » vide et plantes mères en « …… saison(s) » à l'écran (Imprimer est grisé).
- Ressemis : les générations d'avant le premier semis ne sont pas comptées (juste pour un sachet acheté « or. », trop court si la tache vient de graines déjà reproduites). « Nombre de plants » n'a pas de vrai sens pour une tache : une estimation suffit.
- Le choix doit s'écrire « Ressemis » (majuscules et accents indifférents) : un autre mot laisse « Plantation : ».

## Écarté (pour ne pas y revenir)

- Fenêtre de confirmation avant « Marquer » (28/11) : action petite, Ctrl+Z dans Grist.
- Relecture de `Semis` avant écriture et empreintes d'impression (« Modifié depuis l'impression ») : risque faible, retirées.
- Année de récolte = année de `Date_p` : fausse pour une plante mère et une plantation d'automne.
- Formulaire « Nouvelle ligne d'étiquettes » dans un outil (30/11) : une page Grist suffit. Deux raisons (01/12) : la saisie d'une référence Millesime devient pénible sur tablette, ou une erreur de millésime fait sortir une étiquette fausse sans rien signaler.
- Borne du nombre de saisons sur l'étiquette.
- Colonne `Semis.Saisons_spontanees` pour les ressemis (07/12) : code dans deux outils et mise à jour à la main chaque année ; remplacée par la plante mère « Ressemis ».
- Ne pas afficher Etiq_en_attente dans l'en-tête : la valeur se voit déjà dans Sélection pour étiquettes, et le message de succès suffit après le marquage.

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
