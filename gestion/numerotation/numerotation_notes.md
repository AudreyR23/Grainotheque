# Numérotation (`gestion/numerotation`)

> En prod · mis à jour le 04/12/2026

## Rôle

Gérer les numéros d'épingle des variétés (`Varietes.Num_epingle`) : attribuer un numéro aux variétés qui n'en ont pas en comblant d'abord les trous, libérer le numéro d'une variété qui n'a plus rien de disponible, signaler les doublons et les valeurs invalides (corrigés à la main dans Grist). PC et tablette. Lit et écrit seulement `Varietes`. Pas d'impression : la liste s'imprime avec **Numéros d'épingle**.

## Fichiers et données

- CSS propre : aucun (`numerotation.html`, `numerotation.js` + commun).
- Widget posé sur une vue de **`Varietes`**, aucune colonne à associer. `onRecords` ne sert que de signal « Varietes a changé » : l'outil relit **toute** la table par `fetchTable` (les filtres et le tri de la vue n'ont aucun effet).
- Colonnes lues et vérifiées (`COLONNES_NECESSAIRES`) : `Nom`, `Variete`, `Type`, `Num_epingle`, `Lettre`, `Disponible`. Une colonne absente : alerte dans l'en-tête, rien n'est proposé.
- Colonnes écrites (données) : `Num_epingle`, `Lettre`.
- Colonne formule **`Varietes.Disponible`** (Booléen), créée pour cet outil :
  ```python
  any(not m.Epuise for m in Millesimes.lookupRecords(NomVariete=$id))
  ```
  Vraie si la variété a au moins un millésime non épuisé (sachet, vrac ou plante mère). Une vue de `Varietes` filtrée sur `Disponible` = faux liste les variétés épuisées, sans outil.

## Fonctionnalités

**En-tête** : statut, navigation « En cours (n) », « Réutilisables (n) » (seulement s'il y en a ; ouvre la section et descend dessus, orange tant qu'elle est ouverte), « Attribuer ».

**À enregistrer (n)** (`#appAttentes`) : une carte orange par ligne en attente, triée par numéro, avec le type et ✕ :

- « N° 12 : Nom » : attribution ;
- « N° 12 libéré : Nom » + « Épingle à refaire, liste à réimprimer (Numéros d'épingle). »

Puis « Enregistrer » : un seul envoi, deux `BulkUpdateRecord` au plus (libérées : `Num_epingle` vidé ; numérotées : `Num_epingle` écrit et `Lettre` vidée). Message « Enregistré : 3 variétés numérotées et 1 numéro libéré. »

**Anomalies** (`#appAnomalies`, visible seulement s'il y en a) : encart rouge, lecture seule. Doublons (« N° 12 : Nom | Nom ») et numéros invalides (« Nom : valeur « 2.5 » »).

**Numéros réutilisables (n)** (`#appReutilisables`, repliée au départ) : variétés numérotées dont `Disponible` est faux, triées par numéro, en grille. Bouton **Libérer** : 1er clic, carte en attente et bouton orange ; 2e clic, annulé.

**Prochain numéro à attribuer** (`#appFiche`) :

- pastille bleue « N° 197 » ou « N° 252 (nouveau) » ;
- case « Seulement les variétés disponibles » (cochée par défaut) ;
- recherche : la liste n'apparaît qu'une fois un texte tapé ; accents ignorés, plusieurs mots, triée par nom, 40 au plus puis « … N autres, précise ta recherche ». Au focus, le texte déjà tapé est sélectionné. Un clic met l'attribution en attente, vide le champ et lui redonne le focus.

## Règles métier

- Numéro **valide** : entier ≥ 1. Cellule **vide** : la variété peut recevoir un numéro. Toute autre valeur (0, décimal, négatif, texte) est **invalide**.
- Prochain numéro : premier trou entre 1 et le plus grand, sinon plus grand + 1 (« nouveau »). Les attributions en attente comptent comme prises.
- Un numéro **en cours de libération reste pris jusqu'à l'enregistrement** : pour le réutiliser, libérer, enregistrer, puis attribuer.
- Un numéro valide n'est jamais changé en un autre : il peut seulement être libéré.
- `Lettre` : **vidée** quand la variété reçoit un numéro ; **inchangée** quand le numéro est libéré (elle sert à repérer sur les godets une variété sans numéro).
- Doublons et invalides : jamais corrigés par l'outil. Une cellule vidée dans Grist repasse dans « Variété sans numéro ».

## Liens avec les autres outils

- **Numéros d'épingle** lit `Num_epingle` pour imprimer la liste ; il ignore les doublons (signalés ici). Réimprimer après une libération et refaire l'épingle physique.
- **Semis réalisés** (« Sachet vidé ») et **À gérer** (plante mère morte) épuisent des millésimes : `Disponible` peut passer à faux, la variété entre dans « Réutilisables » sans recharger.
- **Achat-repro** crée des millésimes : la variété redevient disponible.

## Choix techniques

- **`fetchTable` et pas les lignes d'`onRecords`** : `onRecords` ne donne que les lignes visibles dans la vue ; un filtre faisait proposer un numéro déjà pris.
- Lignes en attente : `etat.attributions` et `etat.liberations` (`{ id: numéro }`). Une variété n'est jamais dans les deux (attributions = sans numéro, libérations = numérotées).
- Hors de `etat` : `recordsParId` (Map), `numerosPris` (Set), `sansNumero`.
- `recalculer()` range les variétés, remplit doublons, invalides, réutilisables, retire **sans message** les cartes devenues fausses après un changement dans Grist, puis `recalculerSaisies()` (prochain numéro, liste, cartes).
- Après l'écriture, la copie locale reçoit tout de suite les nouvelles valeurs : un clic rapide, avant que Grist renvoie les lignes, ne peut pas redonner un numéro qui vient d'être écrit.
- **Deux `BulkUpdateRecord`** : un `BulkUpdateRecord` écrit les mêmes colonnes pour toutes ses lignes ; les libérations ont le leur pour ne pas toucher à `Lettre`.

## Points de vigilance

- Une carte devenue fausse (numéro tapé dans Grist entre-temps) disparaît sans message.
- Tablette : faire défiler la liste au doigt ne doit déclencher aucune attribution (`@click`, pas `pointerup`).

## Écarté (pour ne pas y revenir)

- Fusion avec Numéros d'épingle (onglets Attribuer / Imprimer).
- Renumérotation des anomalies par l'outil : elles se corrigent dans Grist.
- Libération immédiate du numéro (avant l'enregistrement) : trop de recalculs à l'annulation.
- Relecture de `Millesimes` au clic : remplacée par la formule `Disponible`.
- Fenêtre de confirmation avant Libérer : le 2e clic et ✕ annulent, Ctrl+Z dans Grist après l'enregistrement.
- L'écriture immédiate à chaque clic, sans liste « À enregistrer » (la « version minimale ») : liste gardée et affichage de « Non sauvegardé (n) » comme dans les autres outils.
- Pas de transfert direct d'un numéro d'une variété à une autre : libérer puis attribuer donne le même résultat
- On ne choisit pas soi-même le numéro : c'est toujours le prochain libre.

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
