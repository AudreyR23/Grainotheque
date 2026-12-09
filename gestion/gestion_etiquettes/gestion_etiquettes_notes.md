# Sélection pour étiquettes (`gestion/gestion_etiquettes`)

> En prod · mis à jour le 05/12/2026

## Rôle

Choisir, parmi les lignes de `Semis` où des plants sont au jardin (et les plantes mères), combien d'étiquettes imprimer : le nombre saisi s'ajoute à `Semis.Nb_etiquettes`. Lit et écrit seulement `Semis`. Pas d'impression : elle se fait avec **Étiquettes sur sachets**.

## Fichiers et données

- CSS propre : aucun (`gestion_etiquettes.html`, `gestion_etiquettes.js` + commun).
- Accès complet. Aucune table liée, aucune colonne à associer : tout est lu par `fetchTable('Semis')`, au chargement et après chaque enregistrement. L'outil ne suit pas les changements faits ailleurs pendant qu'il est ouvert.
- Colonnes lues et vérifiées (`COLONNES_NECESSAIRES`) : `Nom`, `Variete`, `Type`, `Annee_graine`, `Plantes`, `Date_p`, `Ou`, `Nb_etiquettes`, `Etiq_en_attente`, `Plante_mere`, `Annee_plantation_mil`, `Nb_godets`, `Nb_graines`, `Millesime`, `Cloture`. Une colonne absente : message rouge dans l'en-tête, liste affichée quand même (ses cartes peuvent être fausses), **« Enregistrer » n'est pas bloqué**. Une colonne lue en plus dans `chargerSemis()` s'ajoute aussi à `COLONNES_NECESSAIRES`.
- Colonne écrite (données) : `Nb_etiquettes`, par un seul `BulkUpdateRecord`.

## Fonctionnalités

**En-tête** (collé) :

- statut : « Chargement… » / « ● Non sauvegardé (n) » / « ✓ À jour » ;
- navigation : « En cours (n) » (seulement s'il y a des saisies, orange) et « À étiqueter (n) » ;
- messages : erreur de chargement, colonnes absentes (« Colonne absente : … »), erreur d'enregistrement (jusqu'au clic suivant), succès « ✓ n lignes mises à jour. » (4 s) ;
- recherche (nom et variété, accents ignorés, plusieurs mots) et quatre cases : **Plantes mères**, **Semis**, **Déjà des étiquettes**, **Masquer les clôturées** (cochée au départ).

**À enregistrer (n)** (`#appEnCours`, visible s'il y a des saisies) : une carte orange par saisie, triée par nom, avec le type, la pastille « 🪴 Plante mère », le lieu, « + N étiquettes » et deux alertes rouges si la ligne a déjà « ⚠ N déjà à imprimer » ou « ⚠ N en attente ». Un clic sur la carte fait défiler jusqu'à sa carte dans « À étiqueter » ; si la recherche ou une case la masque, elles sont remises à zéro d'abord (la case « Masquer les clôturées » est alors décochée). ✕ retire la saisie. Un seul bouton « Enregistrer », grisé pendant l'écriture.

**À étiqueter (n)** (`#appSelection`) : une carte par ligne. Elle montre le nom, le type, la pastille « 🪴 Plante mère » avec « plantée en AAAA » ou « année de plantation inconnue », « N plantés », « le JJ/MM/AAAA » (`Date_p`), « graines AAAA », le lieu, « N à imprimer » et « N imprimées en attente ». À droite, le champ « Nb ». Titre « À étiqueter (y) », ou « (x sur y) » quand la liste est réduite.

## Règles métier

- **Cartes affichées** : une plante mère n'y figure que par sa ligne « mère » (`estLigneMere`, année de plantation facultative) ; les autres lignes, si `Plantes` > 0 ; les lignes clôturées (`Cloture`) sont masquées tant que la case est cochée. Le nombre entre parenthèses du titre et du bouton de l'en-tête tient compte de cette case, pas de la recherche ni des autres cases.
- **Filtres** : « Plantes mères » seule : les mères ; « Semis » seule : les lignes qui ne sont pas des mères ; les deux cochées, ou aucune : tout. « Déjà des étiquettes » : `Nb_etiquettes` ou `Etiq_en_attente` > 0. Tri par nom, puis par id.
- **Saisie** : entier > 0. Tout autre texte (« abc », « 2,5 », « 0 », « -1 ») n'est pas pris en compte et la carte affiche « ⚠ Nombre entier supérieur à 0 attendu ». Champ vide : rien. Une saisie reste en mémoire quand sa carte est masquée par un filtre.
- **Écriture** : `Nb_etiquettes` actuel + saisie (2 sur une ligne qui en a déjà 3 donne 5), calculé sur les valeurs chargées. Si l'écriture échoue : message d'échec et saisies conservées. Si le rechargement qui suit échoue : « Enregistré, mais le rechargement a échoué ».

## Liens avec les autres outils

- **Étiquettes sur sachets** imprime les lignes où `Nb_etiquettes` > 0, puis remet `Nb_etiquettes` à 0 et ajoute le nombre à `Etiq_en_attente`. Il ne supprime rien. Une plante mère sans année de plantation s'imprime avec « …… saison(s) ».
- **Achat-repro** (« Issu de mes étiquettes ») liste les lignes où `Etiq_en_attente` > 0, la vide à la création du millésime et supprime les lignes de transit (sans `Date_s` ni quantités). Une ligne à `Plantes` = 0 sans `Date_s` peut être supprimée comme ligne de transit : sans plants, elle n'a de toute façon plus de carte ici (risque accepté).
- **À gérer** crée la ligne `Semis` d'une plante mère, coche `Cloture` en fin de saison, décoche `Plante_mere` à la mort totale. Une ligne qui a des étiquettes en attente ne s'y clôture pas : elle passe d'abord par Achat-repro.
- **Lignes « hors semis »** (variété découverte dans un mélange, graines ramassées ailleurs, graines à identifier) : créées à la main dans la page Grist « Nouvelle ligne d'étiquettes ». Elles ne s'affichent pas ici (ni godets ni plants) ; la recette est dans le panneau d'aide et les notes d'Étiquettes sur sachets.
- **Semis spontanés** (soucis, pavots, ipomées…) (07/12) : la tache devient une **plante mère** de type « Ressemis » (À gérer, « Devenir plante mère »), contrôlée chaque printemps. Les saisons se comptent comme pour une vivace ; l'étiquette affiche « Semis : » au lieu de « Plantation : ». Pas de colonne `Semis.Saisons_spontanees` (code dans deux outils, mise à jour à la main chaque année). Mode d'emploi dans les notes d'Étiquettes.

## Choix techniques

- Zones Vue : `#appEntete` (en-tête et filtres), `#appEnCours`, `#appSelection`.
- `recapAjouts()` (la liste de « À enregistrer ») est recalculée à chaque affichage, appelée depuis le HTML, au lieu d'être copiée dans `etat` : la liste est courte. `afficherSelection()` copie les cartes de « À étiqueter » dans `etat.entrees`.
- `etat.saisies` (`{ idSemis: nombre }`, saisies valides) et `etat.brut` (`{ idSemis: texte tapé }`) sont distincts : le champ garde ce qui est tapé, même invalide, et `saisieInvalide(id)` compare les deux.
- Dans `#appEnCours`, la ligne `Semis` d'une carte s'appelle `b.s` (boucle `b`) ; dans `#appSelection`, `s`.
- Le titre « À étiqueter (…) » est écrit sur une seule ligne dans le HTML, sans `<template>` : un retour à la ligne après la parenthèse y ajoutait une espace.
- La recherche normalise nom et variété à chaque frappe (`afficherSelection`), pas une fois au chargement.

## Points de vigilance

- L'outil ne se rafraîchit pas tout seul : si Étiquettes sur sachets ou Achat-repro changent `Nb_etiquettes` ou `Etiq_en_attente` pendant qu'il est ouvert, il écrit « ancienne valeur + saisie ». Les outils ne s'utilisent pas en même temps ; au moindre doute, recharger (Ctrl+F5) avant de saisir.
- Une ligne supprimée dans Grist depuis l'ouverture : Grist refuse l'envoi, le message « Échec… » s'affiche, rien n'est écrit et les saisies restent. Recharger, puis retirer la saisie.
- Après un clic sur une carte de « À enregistrer » qui a remis les filtres à zéro, « Masquer les clôturées » reste décochée jusqu'à ce qu'on la recoche.

## Écarté (pour ne pas y revenir)

- Formulaire « Nouvelle ligne d'étiquettes » dans cet outil (30/11) : une page Grist suffit.
- Fusion avec Étiquettes sur sachets : le widget d'impression doit rester une page propre, triée par la vue Grist, et la sélection se fait souvent à un autre moment.
- Cartes de hauteur indépendante (02/12, `align-items: start` ou `grille--haut`) : les cartes d'une rangée restent étirées à la hauteur de la plus grande.

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
