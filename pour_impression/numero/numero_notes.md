# Numéros d'épingle (`pour_impression/numero`)
> En prod · mis à jour le 04/12/2026

## Rôle
Imprimer la liste des numéros d'épingle, à garder avec les graines : feuilles A4 paysage, 3 colonnes de 20 cases, une case par numéro (type | nom et variété | numéro). La série est continue, de 1 au plus grand numéro, suivie de 10 cases pour la saison suivante. PC, en début de saison. Lit seulement `Varietes`, n'écrit rien.

## Fichiers et données
- CSS propre : `numero.css` (mise en page des feuilles, des colonnes et des cases ; mesures en mm et px).
- Widget posé sur une vue de **`Varietes`**, **sans filtre**, aucune colonne à associer. `onRecords` ne sert que de signal « Varietes a changé » : l'outil relit **toute** la table par `fetchTable`, donc ni le tri ni les filtres de la vue ne changent la liste imprimée.
- Colonnes lues et vérifiées (`COLONNES_NECESSAIRES`) : `Type`, `Nom`, `Variete`, `Num_epingle`. Une colonne absente : alerte dans l'en-tête, aucune feuille, Imprimer grisé.
- Colonnes écrites : aucune.

## Fonctionnalités
**En-tête** : statut (« Chargement… » / « ✓ À jour »), bouton « 🖨️ Imprimer », « N graines avec numéro d'épingle · P pages ». Imprimer est grisé pendant le chargement, s'il manque une colonne et s'il n'y a aucune épingle.

**Feuilles** (`#appPages`) : 60 cases par feuille, remplies colonne par colonne (1-20, 21-40, 41-60). Dans une case : le type à gauche, le nom en gras avec la variété dessous (si elle existe), le numéro à droite. Une case vide n'a que son numéro.

## Règles métier
- Numéro gardé : `Num_epingle` non vide et > 0.
- Deux variétés avec le même numéro : la première (ordre des id) est imprimée, l'autre ignorée sans message.
- **Série continue** : une case pour chaque numéro de 1 au plus grand numéro + `NB_EMPLACEMENTS_VIDES` (10). Un numéro libre (au milieu ou après le plus grand) a une case vide avec son numéro. Exemple : 67 rempli, 68 numéro seul, 69 rempli.
- « N graines » compte seulement les numéros attribués ; les cases vides comptent dans le nombre de pages.
- Dernière feuille : une colonne incomplète s'arrête à sa dernière case ; une colonne sans case garde sa largeur, sans traits.

## Liens avec les autres outils
- **Numérotation** attribue et libère les numéros (`Num_epingle`) et signale les doublons et les valeurs invalides. Après une libération : refaire l'épingle et réimprimer cette liste.

## Mode d'emploi
- Imprimer en début de saison. Pendant la saison, un numéro attribué dans Numérotation s'écrit à la main dans sa case vide.

## Choix techniques
- `etat.pages` = pages → 3 colonnes → 20 cases au plus (trois `v-for`). Une case vide a l'id `vide-N`.
- `serieComplete` retrouve chaque épingle par son numéro avec une `Map` locale (non affichée).

## Points de vigilance
- **Hauteur au plus juste** : 20 × 9,2 mm + 1 px de trait = 184 mm, pour 185 mm disponibles (210 − 15 − 10 de padding de `.feuille`). Ne toucher ni à la hauteur d'une case, ni au padding vertical de `.feuille`, ni aux traits.
- **Le nombre de pages dépend du plus grand numéro**, pas du nombre de variétés : une faute de frappe (1420 au lieu de 142) donne environ 1 300 cases vides, une vingtaine de pages. Visible au nombre de pages de l'en-tête.
- **Une valeur invalide dans `Num_epingle`** (corrigée dans Grist d'après Numérotation) :
  - un décimal (12,5) n'est pas imprimé ;
  - un texte saisi dans la colonne peut fausser toute la série : selon l'ordre du tri, aucune case ou plus d'un millier de cases.
- Aucune épingle (table vide ou colonne vidée) : les cases 1 à 10 s'affichent, mais Imprimer est grisé.
- Noms longs coupés sans signalement (`overflow: hidden`).

## Écarté (pour ne pas y revenir)
- Fusion avec Numérotation.
- Contrôle des doublons et des valeurs invalides dans cet outil : fait par Numérotation.
- Compteur de lectures (`numeroLecture`) : risque accepté de deux modifications très rapprochées dans Grist (la suivante remet l'affichage à jour).

## Reste à faire
Rien.

## Idées (non décidées)
- Ne garder que les numéros entiers (`Number.isInteger(num)` dans `epinglesTriees`) : une valeur en texte ne pourrait plus fausser la série ; elle ne serait simplement pas imprimée.