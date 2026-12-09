# Calendrier des semis (`pour_impression/calendrier`)

> En prod · mis à jour le 06/12/2026

## Rôle

Imprimer le calendrier des semis à glisser dans le cahier papier : une page (ou plus) par type de plante, avec un tableau plante × mois. Dans chaque case, la barre du haut (verte) indique un semis sous abri, la barre du bas (marron) un semis en pleine terre. On la lit en noir et blanc grâce à la position des barres. PC, impression A4 paysage. Lit `Millesimes` (lignes du widget) et `Varietes`, n'écrit rien.

## Fichiers et données

- CSS propre : `calendrier.css` (encart « à revoir », haut de feuille, tableau, rectangles). Zone utile d'une feuille : 277 × 185 mm (padding commun de `.feuille`).
- Widget posé sur une vue de **`Millesimes`**, avec un accès complet (pour lire `Varietes`) et aucune colonne à associer. L'outil reçoit les lignes de la vue : un filtre de la vue retire donc des plantes du calendrier. Le tri de la vue n'a pas d'effet, puisque l'outil trie lui-même.
- `Varietes` est relue par `fetchTable` à chaque envoi de Grist (donc à chaque ouverture), puis indexée par `indexerVarietes`.
- Colonnes lues et vérifiées :
  - `Millesimes` (`COLONNES_MILLESIMES`, vérifiées sur la première ligne reçue) : `NomVariete`, `Nb_sachets` ;
  - `Varietes` (`COLONNES_VARIETES`, vérifiées sur la table entière) : `Nom`, `Variete`, `Type`, `NomVariete`, `Semis_sous_abris`, `Semis_pleine_terre`.
    Si une colonne manque, un message s'affiche dans l'en-tête, aucune feuille n'est produite et Imprimer est grisé.
- Colonnes écrites : aucune.

## Fonctionnalités

**En-tête** (masqué à l'impression) :

- statut « Chargement… » / « ✓ À jour » ;
- bouton 🖨️ Imprimer, grisé avant le chargement, s'il n'y a aucune plante ou si une colonne manque ;
- « N plantes · P pages » (les lignes vides ne comptent pas) ;
- messages : colonnes introuvables, puis erreur de chargement ;
- encart repliable « ⚠ N points à revoir dans Grist (sans effet sur l'impression) ». Fermé au départ, il liste ce qu'il trouve :
  - variétés en double dans `Varietes` : même `NomVariete`, affiché « Nom - Variété », et seule la première est gardée ;
  - noms presque identiques, qui ne diffèrent que par les accents, les majuscules ou les espaces (Epinard / Épinard) : ils comptent comme deux plantes ;
  - plantes sans aucun mois de semis, absentes du calendrier ;
  - variétés sans aucun mois de semis, ignorées ;
  - plantes dont les variétés ont des types différents ;
  - mois non reconnus dans `Semis_sous_abris` / `Semis_pleine_terre`.

**Feuilles** (`#appPages`) : une ou plusieurs par type, les types étant classés par ordre alphabétique.

- En haut de chaque feuille : le titre « Calendrier des semis · type » (suivi de « (suite) » sur les feuilles suivantes d'un même type) à gauche, la légende à droite (barre du haut, barre du bas, hachures « Certaines variétés seulement »).
- Deux tableaux côte à côte, chacun avec une colonne « Plante » de 30 mm et les 12 mois. Un tableau seul garde la largeur d'une moitié de feuille.
- Dans chaque case, un rectangle par mode de semis : pleine si toutes les variétés sèment ce mois-là, hachurée si certaines seulement, place vide si aucune.
- Des lignes vides sont ajoutées à la fin de chaque type (voir Règles métier).

## Règles métier

- **Millésimes pris en compte : ceux dont `Nb_sachets` est rempli.** Les plantes mères et les graines en vrac sans `Nb_sachets` n'y figurent pas : c'est voulu, ce calendrier sert au cahier des semis.
- Une plante correspond à `Varietes.Nom`, pris exactement. Une variété n'est comptée qu'une fois, même avec plusieurs millésimes. Le type d'une plante est celui de la première variété rencontrée.
- Les mois sont lus par `numeroMois`. Une valeur inconnue est ignorée et signalée.
- **Une variété sans aucun mois renseigné est ignorée** : il manque une information, ce n'est pas une variété qui « ne sème jamais ». Sans cette règle, toutes les cases de sa plante seraient hachurées.
- Une plante dont aucune variété n'a de mois n'est pas affichée.
- Tri : par type, puis par nom (`localeCompare` en `'fr'`).
- Pagination :
  - un type ne partage jamais une feuille avec un autre ;
  - `LIGNES_PAR_COLONNE = 26`, soit 52 plantes par feuille ; au-delà, le type continue sur une feuille « (suite) » ;
  - la lecture est continue : d'abord la colonne de gauche (qui prend la moitié arrondie au-dessus), puis celle de droite.
- **Lignes vides** (à remplir à la main), sur la dernière feuille de chaque type :
  - elles sont ajoutées après la dernière plante, ce qui les place en bas de la colonne de droite ; l'alphabet n'est jamais coupé ;
  - on en ajoute 3 si le nombre de plantes est impair, 2 s'il est pair : le total est pair, donc les deux colonnes finissent à la même hauteur (7 plantes + 3 vides = 10 lignes : 5 plantes à gauche, 2 plantes et 3 vides à droite) ;
  - s'il n'y a pas la place, on en retire 2 (il en reste 1 ou 0).

## Liens avec les autres outils

- **Cahier** :
  - il lit les mêmes tables et classe les types dans le même ordre ;
  - il garde les millésimes non épuisés (`Epuise`), y compris plantes mères et graines en vrac, alors que le Calendrier ne garde que ceux qui ont des sachets ;
  - les deux outils retrouvent les variétés avec `indexerVarietes` et `varieteReferencee`.
- **Achat-repro** remplit `Nb_sachets` d'un nouveau millésime, et la plante apparaît. Un millésime dont `Nb_sachets` est vidé disparaît du calendrier.
- Les mois de semis se saisissent dans `Varietes`, directement dans Grist.

## Choix techniques

- **Encart « à revoir »** : balises `<details>` / `<summary>`, qui se replient sans JS. Contrairement aux sections repliables du mémo, il n'y a ni booléen dans `etat` ni bouton Afficher/Masquer : c'est une information secondaire, jamais imprimée. Les lignes sont dans un `<div class="a-revoir__lignes">` (colonne, `gap: 4px`, `padding-top: 4px` sous le résumé) : pas de `display: flex` sur `<details>`, peu fiable selon les navigateurs.
- `etat.aRevoir` est reconstruit en entier à chaque chargement (`aRevoirVide`). Le JS calcule les listes et le `total`, le HTML écrit les phrases.
- `recordsParId.varietes` contient l'index `{ parId, parNom, doublons }` renvoyé par `indexerVarietes`, et non une `Map`.
- `etat.plantes` = `{ cle, nom, type, mois: [12 × { abri, terre }] }`, chaque case valant `'toutes' | 'certaines' | 'aucune'`. `etat.pages` = `{ type, suite, colonnes: [[plante ou ligne vide]] }`. Clé d'une ligne : `cle` (`plante-…` ou `vide-type-n`).
- Un rectangle absent est masqué par `rectangle--vide` (`visibility: hidden`) : il garde sa place, donc la barre « pleine terre » reste toujours en bas de la case.
- Les hachures (`rectangle--abri-partielle`, `rectangle--terre-partielle`) sont écrites après la barre pleine dans le CSS : à poids égal, elles la remplacent.
- Les mesures sont en mm (outil d'impression, hors de l'échelle d'espacement). L'écart sous le haut de feuille est un `padding-bottom: 3mm` sur `calendrier__haut`.
- **Seule marge de l'outil : `.rectangle { margin: 0.3mm 0; }`**, gardée exprès. Elle espace les deux barres dans une cellule de tableau, où un `gap` demanderait un `display: flex` sur le `<td>`, qui casse le tableau. `.rectangle--legende` remet cette marge à 0 dans la légende.

## Points de vigilance

- **Tester l'aperçu en A4 paysage et en noir et blanc** : les deux barres ne se distinguent que par leur position, et les hachures doivent rester visibles.
- Sur le type le plus fourni, une colonne de 26 lignes (6,5 mm chacune) ne doit pas déborder. Sinon, baisser `LIGNES_PAR_COLONNE`.
- Les noms longs sont coupés par « … » (colonne de 30 mm, texte de 12 px). Pour agrandir la colonne Plante, la largeur est prise aux mois.
- Une modification faite seulement dans `Varietes` (des mois de semis, par exemple) n'apparaît qu'au rechargement du widget ou à la prochaine modification de `Millesimes`.
- Un widget posé sur une autre table que `Millesimes` donne un calendrier vide. L'alerte « colonnes introuvables » le signale.

## Écarté (pour ne pas y revenir)

- Filtrer sur `Epuise` comme le Cahier : le calendrier ne montre que les sachets.
- Fusionner le Calendrier avec le Cahier : ce sont deux widgets, seule la lecture de `Varietes` est commune.
- Fusionner dans le code les noms presque identiques : ils sont signalés et se corrigent dans Grist.
- Une fenêtre de détails au clic sur une case hachurée : elle ne sert à rien sur papier.
- Surligner le mois en cours : c'est un outil d'impression, et le mois en cours figure déjà dans « À semer » (Semis réalisés).
- Des cartes par mois (ancien rendu à 3 mois par page) : remplacées par le tableau plante × mois.
- Afficher les points à revoir dans la console : elle n'est ouverte qu'en développement.
- Ignorer une lecture dépassée (`numeroLecture`) et afficher un message hors de Grist : retirés, comme dans le Cahier.
- Rafraîchir quand seule `Varietes` change : inutile, puisqu'elle est relue à chaque ouverture.
- Réutiliser `encart` ou `groupe` du commun pour les lignes de l'encart « à revoir » : `encart` ajoute bordure et fond, `groupe` est réservé à « un libellé et son champ ».
- Remplacer la marge des barres par un `gap` : il faudrait un `display: flex` sur le `<td>`, qui casse le tableau.
- `Varietes.Type` : un haricot peut être en 🌼 (Haricot d'Espagne, surtout décoratif, consommable jeune) ; Pois et Haricots en 🍅. Voulu (09/12), à ne pas « corriger ».

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
