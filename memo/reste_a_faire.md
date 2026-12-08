# Reste à faire (hors d'un seul outil)

> Créé le 02/12/2026 en nettoyant les notes des outils et l'audit (onglets du 23/11 au 01/12). Revu le 07/12/2026 : tous les outils voulus existent ; chaque point relu contre le code.
> Ici : le commun, Grist, ce qui touche plusieurs outils, les nouveaux chantiers.
> Ce qui ne concerne qu'un outil reste dans ses notes (`*_notes.md`) : « Reste à faire » (travail décidé) et « Idées (non décidées) ».
> Un point fait : le cocher, puis le retirer au nettoyage suivant (l'historique Git le garde).

## Commun (discussion du commun)

À décider (relevé le 07/12, en relisant tous les outils) :

- **« Monjardin » écrit dans trois outils** : `ORIGINE_PRODUCTION` dans Achat-repro et À gérer, texte direct dans Étiquettes (affiché « AR »). Piste : une seule constante dans le commun (et retirer les deux `const` locales, sinon « already been declared »).

En attente d'un deuxième outil (règle du mémo : au commun quand deux outils s'en servent à l'identique ; vérifié le 07/12, toujours un seul outil) :

- fonctions d'Achat-repro : `ajouterChoixColonne`, `existeDeja`;
- fonction de Relevé d'eau : `dateHeure` (date **et heure** d'une colonne DateTime, à l'heure locale ; `dateAffichee` ne sert qu'aux colonnes Date) ;
- classes d'Achat-repro : `.badge`, `.champ--vide` ; du Plan : `.btn--compact` ; du Calendrier : `.a-revoir` ; de Relevé d'eau : `.jauge`.

## Grist

- **Tables Grist** : À garder : `Varietes.Dernier_semis` (lue par `Annees_sans_test`), `Varietes.Photo` (pour identifier les graines de mélange), `Millesimes.Duree_cons_ecoulee` (alerte de conservation de Semis réalisés). `Reserves.Dernier_niveau` : sert aussi de signal au widget Relevé d'eau (voir ses notes). `Semis.Type_plant_mil` (`$Millesime.Type_plant`) : lue par Étiquettes (07/12). Choix « Ressemis » dans `Millesimes.Type_plant`.
- **`Historique_lieux`** (07/12) : à créer dans la vraie base **avant** de pousser À gérer (colonnes et formule dans `a_gerer_notes.md`), sinon l'outil est bloqué par l'alerte de colonnes.

## Décisions prises (pour ne pas y revenir)

- Pas de formulaire « Nouvelle ligne d'étiquettes » dans un outil (30/11) : une page Grist avec une vue de `Semis` (`NomVariete`, `Millesime`, `Date_s`, `Note_attente`, `Nb_etiquettes`), à côté de Sélection pour étiquettes. L'aide de l'outil Étiquettes reste la recette.
- **Semis spontanés** (soucis, pavots, ipomées…) (07/12) : la tache devient une **plante mère** de type « Ressemis » (À gérer, « Devenir plante mère »), contrôlée chaque printemps. Les saisons se comptent comme pour une vivace ; l'étiquette affiche « Semis : » au lieu de « Plantation : ». Pas de colonne `Semis.Saisons_spontanees` (code dans deux outils, mise à jour à la main chaque année). Mode d'emploi dans les notes d'Étiquettes.
- **Historique des emplacements** (07/12) : table `Historique_lieux`, une ligne par lieu et par année (variétés + familles en formule), remplie par À gérer à la clôture et à la mort d'une plante mère. Pas d'archive ligne à ligne (`Semis_archives`). Détails dans `a_gerer_notes.md`.
- Pas de fusion : Numérotation + Numéros d'épingle, Sélection + Étiquettes, Cahier + Calendrier (ces deux-là partagent la lecture de Varietes par le commun).
- Pas mis en commun, gain trop faible : `filtrerParRecherche` (À gérer, Sélection : identiques, revu le 07/12), un tri `parLibelle`, un contrôle `saisieNonEntiere`, l'heure « HH:MM » (Étiquettes, générateur de la Boîte : une ligne). Menus : les deux façons de retenir le menu ouvert restent acceptées (mémo).
- Plan : les zones et leurs lieux restent écrits dans `plan.js` (pas dans une table Grist) ; l'alerte « lieux rattachés à aucune zone » prévient d'un oubli (01/12). Procédure dans `plan_notes.md`.
- **Cartes en grille** (02/12) : les cartes d'une même rangée s'étirent à la hauteur de la plus grande ; pas d'`align-items: start` ni de `grille--haut` dans le commun. Vaut pour À gérer, Sélection pour étiquettes et Numérotation (Réutilisables). Voir « Écarté » dans `gestion_etiquettes_notes.md`.
- **Gris et noirs du commun** (08/12) : variables gardées telles quelles (`--noir-intense`, `--noir`, `--noir-clair` d'un côté ; `--gris-clair`, `--gris`, `--gris-bordure`, `--gris-moyen`, `--gris-fonce` de l'autre). Les renommer toucherait tous les fichiers pour un gain d'ordre seulement.
- **Outils d'impression** (08/12) : mesures en mm gardées telles quelles (réglées au plus juste pour le papier, hors de l'échelle des écarts). Seule marge assumée : `#aide { margin-bottom: 12px }` (Étiquettes), car les pages d'impression n'ont pas de `.page` et une colonne flex risque de casser les sauts de page.
