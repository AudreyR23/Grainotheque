# Reste à faire (hors d'un seul outil)

> Créé le 02/12/2026 en nettoyant les notes des outils et l'audit (onglets du 23/11 au 01/12).
> Ici : le commun, Grist, ce qui touche plusieurs outils, les nouveaux chantiers.
> Ce qui ne concerne qu'un outil reste dans ses notes (`*_notes.md`) : « Reste à faire » (travail décidé) et « Idées (non décidées) ».
> Un point fait : le cocher, puis le retirer au nettoyage suivant (l'historique Git le garde).

## À faire

- [ ] **Notes des outils** : toutes au même modèle (chantier commencé le 04/12, après le CSS). Celles de Semis réalisés (`.pile`) et d'Achat-repro (règle `:not`, libellés « Partir d'une variété », « ➕ Nouvelle variété ») ne sont plus à jour.

## Commun (discussion du commun)

En attente d'un deuxième outil (règle du mémo : au commun quand deux outils s'en servent à l'identique) :
- fonctions d'Achat-repro : `ajouterChoixColonne`, `existeDeja`, `sansVides` ;
- classes d'Achat-repro : `.badge`, `.champ--vide` ; du Plan : `.btn--compact` ; du Calendrier : `.a-revoir` ;
- `.grille` sans `align-items: start` : les cartes d'une même rangée s'étirent à la hauteur de la plus grande (vu dans Sélection pour étiquettes). À changer dans le commun seulement si les autres outils le veulent aussi.

À regarder dans le CSS (non décidé, relevé le 04/12) :
- outils d'impression laissés hors du chantier CSS : écarts en mm, `.aide__contenu` (Étiquettes), `.a-revoir__ligne` (Calendrier) ;
- `.barre` a trois sens selon l'outil (barre du bas de la Boîte, barre d'outils du Plan, barre de semis du Calendrier) ;
- contour de focus : orange 1 px sur un champ, vert 2 px sur un bouton ;
- neuf gris dont les noms ne suivent pas clair / moyen / foncé (`--gris-moyen` #777 est plus foncé que `--gris` #aaa) ;
- opacité d'un élément désactivé : 0,6 (champ, bouton) mais 0,4 (case).
- `normaliser` ne transforme pas « œ » en « oe » : « coeur » ne trouve pas « Cœur » (relevé dans le Plan, vaut pour toutes les recherches).

## Grist

- **Tables Grist** : À garder : `Varietes.Dernier_semis` (lue par `Annees_sans_test`), `Varietes.Photo` (pour identifier les graines de mélange), `Millesimes.Duree_cons_ecoulee` (alerte de conservation de Semis réalisés).

## Idées qui touchent plusieurs outils (non décidées)

- **Semis spontanés** (ressemis seuls d'une année sur l'autre) : colonne de données `Semis.Saisons_spontanees` (vide = 0), ajoutée au calcul des saisons dans Étiquettes (`Nb_saisons_mil + 1 + Saisons_spontanees`) et dans Achat-repro (`saisonsPourLigne`). À faire si le cas devient fréquent ; en attendant, mode d'emploi dans les notes d'Étiquettes (« Cas particuliers »).
- **Historique des emplacements** (rotation des cultures) : à la fin de saison, les lignes Semis clôturées sont supprimées à la main, et leur lieu (`Ou`) disparaît avec elles. Une table `Semis_archives` (date, variété, millésime, graines, germés, plantés, où), remplie par À gérer au moment de la clôture, garderait cet historique. Proposé à l'audit du 23/11, jamais tranché.

## Nouveaux chantiers

### Eau en stock
But : savoir en gros quel volume d'eau il reste dans chaque réserve. Une fosse a un capteur.
- D'abord savoir ce que mesure le capteur (hauteur, volume, pression) et comment il transmet (affichage seul, application, fichier, envoi possible vers Grist).
- Piste sans code : une table `Cuves` (nom, capacité), une table `Releves_eau` (date, cuve, litres), un formulaire Grist pour saisir au téléphone et un graphique Grist. Un widget seulement si un besoin n'y rentre pas.

## Décisions prises (pour ne pas y revenir)

- Pas de formulaire « Nouvelle ligne d'étiquettes » dans un outil (30/11) : une page Grist avec une vue de `Semis` (`NomVariete`, `Millesime`, `Date_s`, `Note_attente`, `Nb_etiquettes`), à côté de Sélection pour étiquettes. L'aide de l'outil Étiquettes reste la recette.
- Pas de fusion : Numérotation + Numéros d'épingle, Sélection + Étiquettes, Cahier + Calendrier (ces deux-là partagent la lecture de Varietes par le commun).
- Pas mis en commun, gain trop faible : `filtrerParRecherche` (À gérer, Sélection), un tri `parLibelle`, un contrôle `saisieNonEntiere`. Menus : les deux façons de retenir le menu ouvert restent acceptées (mémo).
- Plan : les zones et leurs lieux restent écrits dans `plan.js` (pas dans une table Grist) ; l'alerte « lieux rattachés à aucune zone » prévient d'un oubli (01/12). Procédure dans `plan_notes.md`.