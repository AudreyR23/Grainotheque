# Semis réalisés (`semis/semis_realises`)

> En prod · mis à jour le 04/12/2026

## Rôle

Saisir les semis d'une journée dans la table **Semis**, et rappeler les variétés **à semer** au mois choisi (ancien widget À semer, fusionné ici le 25/11). PC, tablette, mobile ; pas d'impression. Lit `Varietes`, `Millesimes`, `Semis` ; écrit `Semis` (nouvelles lignes), `Millesimes` (stock, sachet vidé) et `Varietes` (« À reproduire »). Titre de l'en-tête : « À semer » (voulu) ; la fiche porte le titre « 🌱 Semis réalisés ».

## Fichiers et données

- CSS propre : `semis_realises.css` (bascule Sous abri / Pleine terre, `.carte--deja-semee`).
- Widget personnalisé, accès complet, aucune colonne à associer : tout est lu par `fetchTable` (la table et les filtres de la vue n'ont aucun effet).
- **Lues** :
  - `Varietes` : `Nom`, `Variete`, `Type`, `Duree_germ`, `A_reproduire`, `Semis_sous_abris`, `Semis_pleine_terre`, `Annees_sans_test` (formule : nombre ou « Jamais testé ») ;
  - `Millesimes` : `NomVariete`, `Millesime`, `Origine`, `Nb_saisons_manuel`, `Plante_mere`, `Annee_plantation`, `Qtte_graines`, `Nb_sachets`, et les formules `Epuise`, `Germination_affichee`, `Duree_cons_ecoulee` ;
  - `Semis` : `NomVariete`, `Millesime`, `Date_s`, `Nb_godets`, `Nb_graines`, `Ou` ;
  - choix de `Semis.Ou` (`lireChoixColonnes`).
- **Vérifiées** : seulement les colonnes de `Varietes` (`COLONNES_VARIETES`) → ligne rouge « Colonne(s) introuvable(s) dans Varietes » en tête des messages. Choix de `Ou` absents ou illisibles → message dans `etat.message`.
- **Écrites** (un seul envoi) :
  - `Semis` (`BulkAddRecord`) : `NomVariete`, `Millesime`, `Date_s`, `Date_p` (pleine terre : = `Date_s` ; sous abri : vide), `Nb_godets`, `Nb_graines`, `Ou`, `Germes` (`null` explicite : sinon Grist met 0 et `Info_germination` conclut « NG ») ;
  - `Millesimes` (`UpdateRecord`) : « Sachet vidé » → `Qtte_graines` et `Nb_sachets` vides ; sinon, si la quantité est connue → `Qtte_graines` diminuée des graines semées ;
  - `Varietes` (`UpdateRecord`) : `A_reproduire`, seulement si la case a changé.
- `Nb_saisons_manuel` = nombre de saisons saisi ; `Nb_saisons` = formule affichée (calculée pour une plante mère). Ne pas les renommer (voir Écarté).

## Fonctionnalités

**En-tête** : statut ; navigation « En cours (n) » (seulement s'il y a des cartes), « Ce mois-ci (n) » (nombre de variétés à semer, sans les filtres), « Semis réalisés » ; messages (colonnes manquantes, chargement, erreur, succès).

**À enregistrer (n)** (`#appEnCours`, visible s'il y a des cartes) : une carte orange par semis :

- nom + type, pastille Sous abri / Pleine terre ;
- ligne grise : millésime (`libelleMillesime`), date, « 2 godets × 4 graines » (pleine terre : « 8 graines »), lieux ; puis « sachet vidé » **ou** « stock 40 → 32 graines » (avec « coche « Sachet vidé » si le sachet est vide » à 0) ; « à reproduire » / « ne plus reproduire » si la case a changé ;
- ✕ pour retirer. Bouton « Enregistrer » sous les cartes.
- Après l'envoi : message « ✓ n semis enregistrés dans Semis. », rechargement des trois tables, de la fiche et de la section À semer. Si le rechargement échoue : « Enregistré, mais le rechargement a échoué… recharge le widget. »

**🗓️ À semer en {mois} (n)** (`#appASemer`, repliable, fermée au départ ; « Ce mois-ci » l'ouvre et descend dessus) :

- titre « (x sur n) » quand Sous abri ou Pleine terre est coché ; le nombre ne compte pas les variétés estompées ;
- filtres : Mois (mois en cours par défaut), « Afficher aussi les déjà semées », Sous abri, Pleine terre (cumulables), Trier par (Nom ; % de germination, meilleur d'abord, puis nom) ;
- « Rien à semer en {mois}. » si la liste est vide ;
- carte : liseré vert / marron / moitié-moitié ; nom + type ; pastilles Sous abri, Pleine terre, « 🪴 Plante mère », « Dans ta liste » (orange) ; ligne grise « Millésime 2024 · germination 85 % · testé il y a 2 ans » (ou « Pas de graines », « Millésime sans date », « germination inconnue », « jamais testé », « testé cette année ») ; phrase rouge « ⚠ Conservation dépassée : germination peut-être faible, sachet à retirer de ta boîte ? » ; « Semis Nov → Fév » ; pastille bleue « Déjà semée » ; variété déjà semée estompée ;
- **Semer** (absent sur « Pas de graines ») : choisit la variété dans la fiche, passe en Sous abri ou Pleine terre si la carte n'en propose qu'un, descend à la fiche. Orange pour la variété en cours dans la fiche.

**🌱 Semis réalisés** (`#appFiche`) :

- bascule Sous abri / Pleine terre (changer vide les lieux et l'erreur de saisie) ;
- **Variété** : recherche (liste dès qu'un texte est tapé ; au focus, le texte est sélectionné). Encart bleu : type en gras · durée de germination ; « 🪴 Plante mère en place (plantée en 2023) » ; « Déjà semé en 2026 (8) : » ou « Pas encore semé en 2026. » (année de la date saisie) ; les 5 semis les plus récents de cette année (date · mil. · godets × graines · lieux), puis « … et n autres » ; « ⚠ Déjà dans ta liste à enregistrer » ;
- **Millésime** : menu présélectionné sur le plus récent ; « · ⚠ conservation dépassée » dans le bouton et la liste, et phrase rouge sous le menu. Grisé sans variété ou sans millésime (« Aucun millésime disponible pour cette variété ») ;
- **Date du semis** (date du jour par défaut) ;
- **Nb de godets** + **Graines par godet** côte à côte (sous abri) ; **Nb de graines** seul (pleine terre) ;
- **Où** (pleine terre seulement, obligatoire) : pastilles violettes ✕ + recherche ;
- cases « Sachet vidé (millésime épuisé) » et « À reproduire (produire des graines) » ; la seconde reprend l'état de la variété au choix de celle-ci ;
- erreur de saisie sous la fiche ; « Ajouter à la liste » (orange). Après l'ajout : on garde mode, date, godets, graines ; on vide variété, millésime, lieux, cases ; le curseur revient dans Variété.

## Règles métier

- **Millésimes proposés dans la fiche** : « or. » ou datés ; ni épuisés, ni plantes mères ; datés du plus récent au plus ancien, « or. (originale) » en dernier.
- **Variété à semer** : le mois choisi est dans `Semis_sous_abris` ou `Semis_pleine_terre`, et elle a un millésime utilisable ou une plante mère. **Déjà semée** (masquée, ou estompée avec la case) : un `Date_s` dans sa période de semis, ou une plante mère au jardin.
- **Période de semis** (`fenetreDeSemis`) : les mois sous abri + pleine terre regroupés en une fenêtre continue qui contient le mois choisi, éventuellement à cheval sur deux années (Nov → Fév) ; début inclus, fin exclue. Un mois déjà passé cette année désigne celui de l'année prochaine (en décembre, « Jan » = janvier prochain).
- **Millésime affiché sur une carte À semer** (`millesimeAUtiliser`) : non épuisé (plante mère seulement si elle a des graines) ; le plus récent daté, sinon le meilleur `Germination_affichee`, sinon aucun.
- **Germination en %** : une valeur ≤ 1 est multipliée par 100.
- **Conservation dépassée** : `Duree_cons_ecoulee` **> 1** (strictement : un sachet arrivé pile à sa durée n'est pas signalé). Vide (épuisé, plante mère, sans conservation, sans date) : pas d'alerte.
- **Stock** : quantité chargée − (godets × graines) de toutes les cartes du même sachet, jamais sous 0. Quantité vide : rien n'est écrit. Un stock à 0 ne rend pas le sachet épuisé (`Epuise` demande aussi `Nb_sachets` vide) : il faut cocher « Sachet vidé ».
- **Sachet vidé** : vide `Qtte_graines` **et** `Nb_sachets`, et remplace le calcul du stock pour ce sachet.
- **À reproduire** : écrit `true` ou `false` seulement si la case diffère de la valeur chargée ; deux cartes de la même variété en désaccord : la dernière gagne.
- **Pleine terre** : `Nb_godets` = 1, `Date_p` = `Date_s` (planté le jour du semis).
- **Nombres** : entiers ≥ 1 (godets, graines).
- **Mélange de variétés** : une variété à part entière (« Tournesol - Mélange »).

## Liens avec les autres outils

- **À gérer** : un semis créé ici (`Germes` vide) apparaît dans « À vérifier ». Il reconnaît la pleine terre à `Date_p` = `Date_s`, et une plante mère à sa ligne `Semis` sans godets ni graines (lignes qu'il crée lui-même).
- **Achat-repro** : crée les millésimes et décoche `Varietes.A_reproduire` à chaque création ; ici, la case peut la cocher ou la décocher.
- **Plan** : lit `Semis.A_produire`, formule `$NomVariete.A_reproduire`.
- **Numérotation** : « Sachet vidé » sur le dernier millésime → `Varietes.Disponible` passe à faux tout seul.
- **Cahier** : affiche `Qtte_graines`, donc la quantité **restante** depuis le 01/12, plus celle de l'achat.

## Choix techniques

- **Deux outils en un** : la section À semer a son sous-objet `etat.aSemer` (liste, filtres, `ouvert`, menus). Les trois `Map` de `recordsParId` sont chargées une fois et servent aux deux.
- **Colonnes vérifiées** : la liste s'appelle `COLONNES_VARIETES` (et non `COLONNES_NECESSAIRES`), car seule `Varietes` est vérifiée.
- **`libelleMillesime(m)`** fabrique le texte « 2024 · Kokopelli · 2 saisons » dans le JS (écart assumé à « le JS calcule ») : le même libellé sert au bouton, à la liste et à la carte, qui est dans une autre zone. Même principe que `libelle(v)`.
- **Copies dans la carte** : `b.variete` et `b.millesime` ; `b.reproduire` vaut `true`, `false` ou `null` (rien à écrire).
- **Stock** : `stocksApresSemis(liste)` sert à l'envoi ; `stockDe(b)` le recalcule pour l'affichage de chaque carte (peu de cartes : sans coût).
- **`meresDe(varieteId)`** : une seule fonction pour l'encart (années de plantation) et la section (pastille, « déjà semée »).
- **Encart** (`afficherDerniersSemis`) : recalculé au choix d'une variété et par un `watch` sur la date.
- **Menus** : un booléen par menu (`listeMillesimeOuverte`, `aSemer.listeMoisOuverte`, `aSemer.listeTriOuverte`), fermés par un seul écouteur `click` sur `document` qui teste `#menuMillesime`, `#menuMoisASemer`, `#menuTriASemer` (ces `id` doivent rester).
- **Bouton Semer** : `btn--etape` **ou** `btn--enregistrer`, jamais les deux (`btn--enregistrer` est écrit après dans le commun et gagnerait).
- `effacerAuClic` efface `etat.erreur` **et** `etat.erreurFiche`.

## Points de vigilance

- Seules les colonnes de `Varietes` sont vérifiées : une colonne de `Millesimes` ou de `Semis` renommée (ex. `Duree_cons_ecoulee`, `Qtte_graines`) éteint sa fonction sans message.
- L'alerte « ⚠ Déjà dans ta liste » de l'encart n'est pas recalculée quand on retire une carte par ✕ : elle se met à jour au prochain choix de variété ou de date. La pastille « Dans ta liste » de la section, elle, suit tout de suite.
- Une carte « Sachet vidé » et une autre carte du même sachet sans la case : le sachet est vidé, et la seconde carte affiche quand même un stock.
- « Semis réalisés » (navigation) : la fiche est le dernier bloc ; la page ne peut pas défiler plus bas, la fin de la section À semer reste visible (voulu).
- Nouveaux choix `Où` vus seulement au rechargement du widget. Changements faits ailleurs dans Grist vus seulement après un enregistrement ou un rechargement.
- Sous abri et Pleine terre comptent ensemble pour « déjà semée » (un semis sous abri rend aussi la variété « semée » pour la pleine terre).
- Contrastes non vérifiés (texte clair sur `--sousabri-moyen` / `--pleineterre-moyen` dans la bascule active).

## Écarté (pour ne pas y revenir)

- Deux widgets À semer + Semis réalisés reliés par `BroadcastChannel` : fusionnés le 25/11.
- Menu Type dans la fiche : `Semis.Type` est une formule.
- Tri « Test », et sa variante par sachet (`Millesimes.Annees_sans_test`) : le plus récent est semé en premier (02/12). « testé il y a … » reste affiché.
- Type de plant (pieds, caïeux…) affiché : « 🪴 Plante mère » suffit.
- Case `Millesimes.Melange` et « · mélange » dans le libellé : un mélange est une variété.
- Bouton Enregistrer collé en bas de l'écran : il reste sous les cartes.
- Renommer `Nb_saisons_manuel` en `Nb_saisons` : le nom est pris par la formule, Achat-repro écrit l'un, le Cahier lit les deux.
- Espace libre sous la fiche (`padding-bottom`) pour que « Semis réalisés » remonte la fiche jusqu'en haut.
- Ne pas replier automatiquement « À semer » après un « Semer ».

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
