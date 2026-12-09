# Cahier (`pour_impression/cahier`)

> En prod · mis à jour le 04/12/2026

## Rôle

Imprimer le cahier papier emporté au potager : un tableau A4 paysage, une ligne par variété, avec ses sachets (`Millesimes`) et, en petit gris sous les cases, des rappels de la fiche variété (`Varietes`). PC, impression seulement. Lit `Millesimes` (les lignes reçues du widget) et `Varietes` ; n'écrit rien.

## Fichiers et données

- CSS propre : `cahier.css` (tableau, cases à plusieurs sachets, case Qté + Germ. fusionnée, légende, largeurs des colonnes).
- Widget lié à **`Millesimes`** : `onRecords` avec `includeColumns: 'normal'` (colonnes masquées de la vue comprises). **`Varietes`** est relue en entier par `fetchTable` à chaque appel d'`onRecords`, puis indexée par `indexerVarietes`.
- `Millesimes.NomVariete` arrive de `onRecords` en texte (« Nom↵Variété ») : `varieteReferencee` retrouve la variété (elle accepte aussi un id). Deux variétés de même `NomVariete` : la première est gardée, sans message.
- Colonnes lues et vérifiées :
  - `Millesimes` (`COLONNES_MILLESIMES`) : `NomVariete`, `Type`, `Origine`, `Nb_sachets`, `Millesime`, `Nb_saisons`, `Nb_saisons_manuel`, `Qtte_graines`, `Germination_cahier`, `Epuise`, `Plante_mere`, `Lieu_cahier`, `Annee_plantation` ;
  - `Varietes` (`COLONNES_VARIETES`) : `Type`, `Nom`, `Variete`, `NomVariete`, `Num_epingle`, `Nb_epingle`, `Semis_profondeur`, `Duree_germ`, `Temp_germ`, `Semis_sous_abris`, `Semis_pleine_terre`, `Arrosage`, `Exposition`, `Ou_cultiver`, `Conservation`.
    Une colonne absente : alerte dans l'en-tête, aucun tableau, Imprimer grisé (pas de cahier faux).
- Colonnes écrites : aucune.
- Formules de `Millesimes` lues par l'outil :
  - `Epuise` : ni plante mère, ni `Qtte_graines`, ni `Nb_sachets` ;
  - `Nb_saisons` : voir « Règles métier » ;
  - `Germination_cahier` (texte « 85% (26) » : germination du dernier semis du millésime, sinon `Germination_historique` ; vide pour une plante mère) ;
  - **`Lieu_cahier`** (Texte), créée pour cet outil : les lieux (`Semis.Ou`) des lignes `Semis` d'une plante mère.
    ```python
    if not $Plante_mere:
      return ""
    lieux = []
    for s in Semis.lookupRecords(Millesime=$id):
      for l in (s.Ou or []):
        if l not in lieux:
          lieux.append(l)
    return ", ".join(lieux)
    ```

## Fonctionnalités

**En-tête** (masqué à l'impression) : statut (« Chargement… », « ✓ À jour »), bouton **Imprimer** (grisé tant que rien n'est chargé, s'il n'y a aucune variété ou si une colonne manque), « N variétés · N pages », puis les messages : colonnes introuvables, erreur de chargement.

**Feuilles** : une feuille A4 paysage par page, avec son tableau et sa légende. Vingt colonnes, reprises du cahier papier :

- Type · Nom-Variété · Ép. (`Num_epingle`) · Nb (`Nb_epingle`, gris) ;
- **une ligne par sachet** quand la variété en a plusieurs : Orig. (`Origine`, séparée par des virgules) · Sac. (`Nb_sachets`) · Millésime · Sais. · Qté (`Qtte_graines`) · Germ. (`Germination_cahier`) ;
- **rappels de la fiche variété, en petit gris, en bas de case** : Nb.gr (`Semis_profondeur` + « cm ») · Nb.go (`Duree_germ` + « j ») · Année.s (`Temp_germ`) · Date.s (`Semis_sous_abris`) · Germé (`Semis_pleine_terre`) · **Oups** (vide, à remplir à la main) · Planté (`Arrosage`) · Date.p (`Exposition`) · Où (`Ou_cultiver`, séparé par des virgules) · Donné (`Conservation` + « an(s) »).

Détails d'affichage :

- Date.s et Germé : initiales des mois séparées par une espace ; une valeur non reconnue reste telle quelle.
- `Semis_profondeur` reste en texte (« 1-2 ») : « cm » est ajouté toujours. `Duree_germ` et `Conservation` sont des nombres à la française ; « an » seulement sous 2 (« 1,5 an », « 10 ans »). Une cellule vide n'affiche rien, unité comprise.
- Sais. : « or. » reste « or. », un nombre devient un entier, tout autre texte est affiché tel quel.
- **Lignes vides** : 3 à la fin de chaque type (`NB_LIGNES_VIDES_PAR_TYPE`), type pré-rempli, à remplir à la main. Elles comptent dans les pages, pas dans « N variétés ».
- **Légende** en bas de chaque feuille : une phrase écrite dans le HTML qui explique les titres hérités du papier.

## Règles métier

- **Variétés affichées** : une ligne par variété (clé = id de `Varietes`), ses sachets = ses lignes `Millesimes`. Ignorés, sans message : les sachets `Epuise` (une variété dont tous les sachets sont épuisés disparaît) et ceux dont la variété est introuvable ou n'a ni `Nom` ni `Variete`. Une variété sans millésime n'apparaît pas. Les plantes mères (jamais épuisées) et les sachets en vrac (`Qtte_graines` sans `Nb_sachets`) apparaissent : voulu. Type affiché : celui de `Varietes`, sinon celui du millésime.
- **Tri des variétés** : type, nom, variété (`localeCompare` en français).
- **Ordre des sachets dans une variété** (`trierSachets`) : d'abord les sachets, du millésime le plus ancien au plus récent ; puis les plantes mères, de l'année de plantation la plus ancienne à la plus récente. Sans année : en dernier de son groupe. À égalité : ordre de la vue Grist. Clé de tri : `anneeTri`.
- **Colonne Millésime** : année de `Millesime` pour un sachet ; **année de plantation** (`Annee_plantation`) pour une plante mère, vide si inconnue. L'en-tête reste « Millésime ».
- **Saisons** : `Nb_saisons` de Grist, sinon `Nb_saisons_manuel` ; jamais recalculées par le Cahier. Pour une plante mère, la formule Grist donne _année en cours − `Annee_plantation` + 1_ (l'année de plantation est la saison 1, recalculé à chaque ouverture), ou « or. » sans année de plantation. `Annee_plantation` doit donc être l'année où la plante a commencé (semée ou plantée), toujours selon la même convention. Plusieurs mères d'une variété (triées par année croissante) : « Sais. » diminue de haut en bas.
- **Plantes mères** : chaque millésime a sa ligne dans la variété. Un sachet affiche `Qtte_graines` dans « Qté » (quantité restante, approximative) et sa germination dans « Germ. ». Une plante mère affiche à la place la liste de ses lieux (`Lieu_cahier`) sur les deux cases « Qté » et « Germ. » fusionnées (« Germ. » n'a pas de sens pour une mère). La fusion ne concerne que les variétés qui ont au moins une mère (`avecMere`) : les autres gardent deux cellules. Dans une variété avec mère, les lignes de sachet ont deux moitiés (`tableau__demi`) qui reproduisent deux cellules. Les lieux tiennent sur 2 lignes au plus (`tableau__lieu`, 7,5 px, `max-height: 6mm`) : une 3e ligne est coupée sans avertissement.
- **Pagination** (`recalculerPages`) : un type ne partage jamais une page avec un autre ; `LIGNES_PAR_PAGE = 26` ; une variété à 1 sachet compte pour 2 lignes, sinon 1 ligne par sachet. Mesures : une ligne de variété à 1 sachet ≈ 13,3 mm, donc 1 unité ≈ 6,7 mm ; la zone utile (185 mm moins l'en-tête du tableau et la légende) contient au plus environ 26,5 unités.
- **Lignes vides** (`ligneVide`) : `nom` et `variete` valent `' '`, pour que la ligne fasse 2 lignes de haut, comme le compte de `recalculerPages` (mesuré : 15 contre 29 sans cela).

## Liens avec les autres outils

- **Calendrier** : même lecture de `Varietes` (`indexerVarietes`, `varieteReferencee`, dans le commun), mais il ne garde que les millésimes avec `Nb_sachets`. Les plantes mères et les sachets en vrac sont donc dans le Cahier et pas dans le Calendrier : voulu. Seul le Calendrier signale les doublons de `NomVariete` (ses « points à revoir »).
- **À gérer** : en fin de saison, la clôture copie la germination des lignes `Semis` dans `Millesimes.Germination_historique` (même envoi). Une ligne `Semis` supprimée à la main sans clôture fait perdre la germination du cahier. C'est aussi À gérer qui crée la ligne `Semis` d'une plante mère : tant qu'elle n'existe pas (plante mère juste ajoutée dans Achat-repro), ou si on la supprime, `Lieu_cahier` est vide.
- **Semis réalisés** fait baisser `Qtte_graines` des graines semées : « Qté » montre la quantité restante. « Sachet vidé » vide `Qtte_graines` et `Nb_sachets` : le sachet devient épuisé et disparaît du cahier.
- **Achat-repro** crée les millésimes (`Nb_saisons_manuel`, `Origine`…) ; **Étiquettes** compte les saisons d'une mère de la même façon (la plantation est la saison 1), mais jusqu'à l'année de récolte qu'on lui donne, pas jusqu'à l'année en cours.
- **Numérotation** attribue `Num_epingle`, affiché dans « Ép. ».

## Choix techniques

- Données : `recordsParId.millesimes` (Map id → ligne reçue) et `indexVarietes` (résultat de `indexerVarietes`) ne sont pas dans `etat`. `etat.pages` (pages → variétés → sachets) est recalculé en entier par `recalculerPages()` à chaque appel d'`onRecords` : `grouperParVariete` regroupe, `trierSachets` ordonne, puis tri, lignes vides et pagination.
- Une variété : `{ id, avecMere, type, nom, variete, num_epingle, nb_epingle, profondeur, germ_duree, germ_temp, abri, semis_ext, arrosage, exposition, ou, conservation, sachets }`. Un sachet : `{ origine, sachet, annee, saisons, qtte, germination, mere, lieu, anneeTri }` (`anneeTri` ne sert qu'au tri). Les unités (« cm », « j », « an(s) ») sont ajoutées par le HTML.
- **Hauteur fixe d'un sachet** (`tableau__sachet` : `calc(6mm + 1px)`, `overflow: hidden`) : un sachet a la même hauteur dans toutes les colonnes, quel que soit le contenu (une ligne de 6 mm, ou deux lignes de lieux de 3 mm), pour que les bordures tombent au même endroit. C'est l'ancien `min-height: 6mm` plus la bordure : le compte de la pagination ne change pas.
- **Largeurs** des colonnes (`col-*`) en %, total 100 %. Pour ajuster une colonne, retirer à une autre ce qu'on ajoute. `col-qte` et `col-germ` ont la même largeur : les deux moitiés d'une case fusionnée tombent au bon endroit ; si on change l'une des deux, revoir `tableau__demi`.
- **Gris** : rappels de la fiche variété et colonne Nb en `--gris-fonce` ; bordures du tableau et légende en `--gris-moyen`. Ils s'impriment grâce à `print-color-adjust: exact` de `.feuille` (commun).
- Une cellule qui peut être vide contient `' '` (`{{ … || ' ' }}`) pour garder sa hauteur de ligne.

## Points de vigilance

- Une modification faite seulement dans `Varietes` n'apparaît qu'à la prochaine modification de `Millesimes` ou au rechargement du widget.
- Aucun message pour un doublon de `NomVariete` (les sachets des deux variétés sont rangés sous la première) ni pour un sachet dont la variété est introuvable : il manque simplement du cahier.
- Texte coupé sans signal : les colonnes étroites (points de suspension) et les lieux au-delà de 2 lignes. À regarder sur le PDF : « 1-2 cm », « 10 ans », les plantes mères aux lieux nombreux.
- `LIGNES_PAR_PAGE = 26` est proche du maximum. Si une page pleine déborde (page blanche, légende seule sur une page), revenir à 25. Après un changement de police, de padding ou de hauteur de ligne dans le CSS, refaire le PDF : le calcul suppose une unité de 6,7 mm.

## Écarté (pour ne pas y revenir)

- Fusionner « Qté » et « Germ. » pour tous les sachets : limité aux variétés qui ont une plante mère.
- Lire `Semis` dans le Cahier pour les lieux des mères : colonne formule `Lieu_cahier` dans `Millesimes`.
- Recalculer les saisons dans le Cahier : `Nb_saisons` de Grist fait foi.
- Filtrer sur `Nb_sachets` comme le Calendrier : le Cahier garde les plantes mères et les sachets en vrac pour décider d'un semis et de l'emplacement.
- Fusionner le Cahier et le Calendrier : deux widgets, la lecture de `Varietes` est mise en commun.
- Signaler les doublons de `NomVariete` dans le Cahier : « ça ne devrait pas arriver », le Calendrier les signale.
- Faire mesurer les pages par le navigateur au lieu de compter des unités : le gain serait d'environ une unité par page.
- Protéger l'affichage contre une lecture dépassée par une plus récente (`numeroLecture`) : deux modifications très rapprochées dans Grist pourraient laisser l'ancienne ; risque accepté (le prochain changement ou un rechargement corrige).
- Un message « hors de Grist » (`horsGrist`) : la page reste sur « Chargement… ».
- Une phrase sur les initiales des mois dans la légende.

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
