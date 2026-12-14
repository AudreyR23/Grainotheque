# À gérer (`semis/a_gerer`)

> Mis à jour le 07/12/2026. En prod.

## Rôle

Suivi de la saison : noter la germination des semis, noter les plantations et leur emplacement, contrôler les plantes mères, préparer la fin de saison (clôturer les lignes Semis, faire d'une ligne plantée une plante mère) et garder l'historique des lieux pour la rotation des cultures. PC et tablette (testé sur téléphone). Lit et écrit `Semis`, `Millesimes` et `Historique_lieux`.

## Fichiers et données

- CSS propre : `a_gerer.css`, une seule règle, `.pastille--morte` (lieu coché « mort » sur une carte plante mère : fond blanc, bord et texte rouges).
- Widget posé sur une page Grist, sans colonne à associer : l'outil lit **toutes** les lignes de `Semis`, `Millesimes` et `Historique_lieux` par `fetchTable`, une fois au chargement et après chaque enregistrement (les filtres d'une vue n'ont aucun effet).
- Choix lus dans les réglages des colonnes : `Semis.Ou` (emplacements proposés) et `Millesimes.Type_plant` (pastilles de « Devenir plante mère »). Lecture impossible : message dans l'en-tête, la liste « Où » est vide (« Aucun emplacement »).
- **Semis**, colonnes lues et vérifiées (`COLONNES_SEMIS`) : `Nom`, `Variete`, `NomVariete`, `Type`, `Date_s`, `Nb_godets`, `Nb_graines`, `Graines_semees`, `Germes`, `Germes_attente`, `Germination_duree`, `Info_germination`, `Plantes`, `Oups`, `Don_p`, `Reste_a_planter`, `Date_p`, `Ou`, `Plante_mere`, `Millesime`, `Nb_etiquettes`, `Etiq_en_attente`, `Positions`, `Cloture`.
- **Millesimes**, colonnes lues ou écrites et vérifiées (`COLONNES_MILLESIMES`) : `Nom`, `Variete`, `NomVariete`, `Type`, `Millesime`, `Origine`, `Nb_sachets`, `Qtte_graines`, `Nb_saisons_manuel`, `Plante_mere`, `Annee_plantation`, `Nb_plants`, `Type_plant`, `Statut_mere`, `Controle_mere`, `Germination_semis` et `Duree_cons_ecoulee` (formules), `Germination_historique`, `Annee_germination_ref`.
- **Historique_lieux**, table créée pour cet outil (07/12), une ligne par lieu et par année ; colonnes vérifiées (`COLONNES_HISTORIQUE`) : `Annee` (Numérique), `Lieu` (Texte), `Varietes` (Liste de références vers `Varietes`, affichage `NomVariete`), `Familles` (formule lu par l'outil) :
  ```python
  familles = []
  for v in $Varietes:
    for f in (v.Famille or []):
      if f not in familles:
        familles.append(f)
  return ", ".join(familles)
  ```
- Une colonne absente, dans l'une des trois tables : « ⚠ Colonne introuvable : Table.Colonne. Rien n'est affiché ni enregistré. » dans l'en-tête, **aucune carte** (les données lues sont vidées) et « Enregistrer » ne fait rien. Une colonne ajoutée à l'outil s'ajoute aussi à la liste.
- Colonnes écrites (données) :
  - `Semis` : `Germes`, `Germes_attente`, `Plantes`, `Date_p`, `Ou`, `Oups`, `Don_p`, `Cloture` ; à la création d'une ligne de plante mère : `NomVariete`, `Millesime`, `Date_s`, `Plantes`, `Ou`, `Positions`, `Nb_etiquettes` (0).
  - `Millesimes` : `Statut_mere` (Choix `Vivante` / `Morte`), `Controle_mere` (Date), `Plante_mere`, `Nb_plants`, `Germination_historique`, `Annee_germination_ref` ; à la création d'une plante mère : `NomVariete`, `Millesime`, `Nb_saisons_manuel`, `Origine`, `Plante_mere`, `Nb_plants`, `Type_plant`, `Annee_plantation`, et `Nb_sachets`, `Qtte_graines`, `Germination_historique` vides.
  - `Historique_lieux` : `Annee`, `Lieu`, `Varietes` (création d'une ligne) ; `Varietes` (ajout à une ligne existante).
- Ligne `Semis` avec `Cloture` cochée : sautée au chargement (seulement comptée), donc absente de toutes les sections.

## Fonctionnalités

**En-tête** : statut ; navigation « En cours (n) » (s'il y a des saisies), « À vérifier (n) », « À planter (n) », « À contrôler (n) », « À clôturer (n) » (les nombres ne tiennent pas compte de la recherche ; les deux derniers ouvrent leur section et descendent dessus) ; messages (colonnes introuvables, erreur de chargement ou choix non lus, résumé d'un refus ou d'une erreur d'enregistrement, succès « ✓ N lignes mises à jour. ») ; recherche par nom et variété (accents ignorés, plusieurs mots) et menu « Trier par » (« Plus en retard - Plus ancien » ou « Nom »). La recherche et le tri valent pour À vérifier, À planter, À contrôler et le volet Fin de saison.

**À enregistrer (n)** (`#appEnCours`, visible s'il y a des saisies) : cartes orange regroupées en 🔍 Germination, 🪏 Plantation, 🪴 Plantes mères, au format « avant → après », puis 🧹 Fin de saison (une seule carte : « N lignes à clôturer · 🪴 N futures plantes mères »). Un clic sur une carte descend sur la carte d'origine (en vidant la recherche si elle la masque ; pour une plante mère, ouvre aussi À contrôler et coche « Inclure… ») ; ✕ annule la saisie (pour Fin de saison : tout le volet). Avertissements rouges repris des cartes (trop de germés, trop de plants saisis, emplacement manquant, lieux morts non cochés). Puis « Enregistrer ».

**🔍 À vérifier** : case « Inclure les semis sans durée de germination (12 derniers mois) » (cochée au départ). Ordre par défaut : semis en retard (le plus en retard d'abord), puis semis « en attente » (le plus ancien d'abord), puis semis sans durée de germination.

- Carte : date de semis, godets × graines, durée de germination (ou « ℹ Pas de durée de germination indiquée » en gris gras), germés déjà notés, graines restantes (carte en attente seulement), « ⚠ N j de retard ».
- Champ « Germes » (« Nouveaux germés » s'il y en a déjà), bouton **NG** (0 germé ; 2e clic : annule ; orange aussi quand 0 est tapé), case **En attente** (active dès qu'un nombre est saisi, reprend l'état de Grist ; la décocher sur une carte en attente = « Fin de l'attente »).
- Avertissements, sans blocage : plus de germés que de graines semées ; carte NG d'un millésime dont la conservation est dépassée (« ⚠ Conservation dépassée : germination peut-être faible à cause de l'âge. Sachet à retirer de ta boîte ? »). Nombre non entier : message sous le champ et refus à l'enregistrement.

**🪏 À planter** : une date de plantation pour toutes les cartes (aujourd'hui par défaut). Ordre par défaut : date de semis.

- Carte : date de semis, germés, déjà plantés et leur date, « germination en attente » (gris gras), lieux actuels, oups, dons, restants.
- Champs Plantés, Oups, Don, bouton **Tout** (tous les restants en plantés, oups et don vidés ; orange tant que la saisie correspond ; pas d'annulation par 2e clic).
- Emplacement : pastilles des lieux choisis (clic : retire) + recherche « Où ». Obligatoire si des plants sont saisis et que la ligne n'a aucun lieu dans Grist ; sinon « 📍 Les plants resteront à : … ».
  Sous chaque lieu choisi, information bleue : familles cultivées les 3 dernières années connues (« ℹ Pot.HN : 2026 Solanacées · 2025 Fabacées »). Rien sans historique ; aucun blocage.

**🪴 À contrôler** (plantes mères, repliée au départ, bouton Afficher / Masquer) : case « Inclure aussi celles plantées ou contrôlées cette année ». Carte : année de plantation, dernier contrôle et son statut (ou « jamais contrôlée »), nombre de plants, lieux (ou « emplacement inconnu »). Liste vide : « Aucune plante mère à contrôler cette année. » (visible même section repliée).

- **Encore là** ; **Morte** (avec plusieurs lieux, une pastille par lieu à cocher : « Morte à : ») ; **Ajuster** (marque « Encore là », ouvre le champ « Nombre de plants » prérempli et la recherche « Où » ; 2e clic : referme et abandonne les lieux ajoutés). 2e clic sur Encore là / Morte : annule.
- « Nombre de plants » (entier, 1 au minimum) : avec Ajuster, ou quand la plante est morte à une partie de ses lieux (prérempli au premier lieu coché).
- Plante sans lieu connu marquée « Encore là » : la recherche « Où » s'ouvre, le lieu est obligatoire.

**🧹 Fin de saison** (repliée au départ, bouton Afficher / Masquer ; s'ouvre seule si un refus la concerne) : rappel gris « N lignes clôturées, à supprimer dans Grist (filtre Cloture) ».

- **Au jardin, à décider (n)** : une carte par ligne avec des plantés (date, plantés, lieux) et deux boutons qui s'excluent, **Clôturer** et **🪴 Devenir plante mère** (orange quand choisi, 2e clic : annule). Sans clic, la ligne reste et reviendra l'an prochain. Ligne avec des étiquettes à imprimer ou en attente : pas de bouton, « ⚠ Étiquettes en attente : passe d'abord par Achat-repro. »
- **Devenir plante mère** choisi : champ « Nombre de plants » (prérempli avec les plantés), pastilles « Type de plant » (obligatoire s'il y a des choix dans Grist), « ⚠ Pas d'emplacement : ajoute-le dans Grist (colonne Où). » si la ligne n'a aucun lieu.
- **Sans plant au jardin** : pas de carte, « N lignes sans plant au jardin » (« N sur M » avec une recherche) et **Tout clôturer** (2e clic : annule), qui n'agit que sur les lignes qui correspondent à la recherche.

**Enregistrer** : contrôles dans cet ordre, le premier qui échoue arrête tout (message dans la section concernée, résumé dans l'en-tête, la page descend sur le message) : germés non entiers ; quantités non entières ; date de plantation vide ; emplacement manquant ; plante mère « Encore là » sans emplacement ; plante morte à plusieurs lieux sans lieu coché ; nombre de plants invalide ; « Devenir plante mère » incomplet (plants, type, emplacement). Ensuite :

- s'il y a des « Devenir plante mère » : **1er envoi**, un millésime par future plante mère (Grist renvoie leurs numéros) ; la saisie « Devenir plante mère » est vidée dès qu'il a réussi ;
- **2e envoi** (ou envoi unique), tout le reste : germination, plantation, contrôles des plantes mères, nouvelles lignes Semis des plantes mères, clôtures, copie de la germination et historique des lieux.
- Erreur au 2e envoi après un 1er réussi : « Plantes mères créées dans Millesimes, mais la suite a échoué… » (vérifier les lignes Semis et la clôture des anciennes lignes, recharger). Sinon « Échec de l'enregistrement… tes saisies sont conservées ». Les données sont relues après l'envoi ; si cette relecture échoue : « Enregistré, mais le rechargement a échoué ».

## Règles métier

- **À vérifier** : ligne datée, hors ligne sans godets ni graines rattachée à un millésime (rien à faire germer), et :
  - sans germés notés et `Info_germination` = nombre de jours de retard ;
  - ou germés notés et `Germes_attente` cochée ;
  - ou (case cochée) sans germés notés, sans durée de germination, semée il y a moins d'un an.
- **Germés** : le nombre saisi s'**ajoute** aux germés de Grist (NG ajoute 0). `Germes_attente` = la case.
- **Semis en pleine terre** : reconnu par `Date_p` = `Date_s` (écrite par Semis réalisés), hors plante mère. Il est déjà au jardin : à l'enregistrement des germés, `Plantes` = total des germés. `Reste_a_planter` reste à 0, il ne passe jamais par À planter.
- **À planter** : germés > 0, `Reste_a_planter` > 0, hors plante mère. Plantés, Oups, Don s'ajoutent aux valeurs de Grist. Avec des plantés : `Date_p` = la date choisie (l'ancienne est remplacée) et `Ou` = lieux déjà là + lieux choisis.
- **Plante mère** = une ligne `Millesimes` (`Plante_mere` cochée) + une ligne `Semis` sans godets ni graines (`estLigneMere`) qui porte `Ou` et `Plantes`. `Nb_plants` fait foi, `Semis.Plantes` le suit (s'il y a plusieurs lignes, seule la première est modifiée).
- **À contrôler** par défaut : plante mère sans lieu connu (toujours), ou plantée avant cette année (ou année inconnue) et pas contrôlée cette année. Case « Inclure… » : toutes les plantes mères.
- **Contrôle** : `Controle_mere` = aujourd'hui.
  - Encore là : `Statut_mere` = `Vivante`. Avec des lieux choisis : ajoutés à la ligne Semis, ou ligne Semis créée s'il n'y en a pas (`Date_s` = 1er janvier de l'année de plantation, ou vide ; `Plantes` = nombre ajusté, sinon `Nb_plants`, sinon 1).
  - Morte à un seul lieu (ou sans lieu), ou à tous ses lieux : **mort totale**, `Statut_mere` = `Morte`, `Plante_mere` décochée, `Nb_plants` = 0, ligne Semis : `Ou` vidé, `Plantes` = 0.
  - Morte à une partie des lieux : **mort partielle**, reste `Vivante` et plante mère, lieux cochés retirés de `Ou`, nouveau nombre de plants.
  - Nombre de plants (Ajuster, mort partielle) : `Nb_plants` et `Semis.Plantes`.
- **Fin de saison** : lignes datées, hors plantes mères, qui ne sont ni dans À vérifier (compté avec les semis sans durée, que la case soit cochée ou non), ni dans À planter, ni « En attente » de germination (`Info_germination`). Groupes (`casFinSaison`), dans cet ordre : étiquettes à imprimer ou en attente → bloquée ; `Plantes` > 0 → au jardin ; sinon → sans plant.
- **Clôture** : `Cloture` cochée. Dans le même envoi, pour chaque millésime d'une ligne clôturée qui a une germination calculée (`Germination_semis`) : `Germination_historique` = cette valeur (l'ancienne est remplacée), `Annee_germination_ref` = année du dernier semis de ce millésime dont les germés sont notés (lignes non clôturées).
- **Devenir plante mère** :
  - nouveau millésime : même variété, `Origine` = `Monjardin`, `Annee_plantation` et date du millésime (1er janvier) = année de la date de plantation, à défaut de semis ; `Nb_saisons_manuel` = celui du millésime semé + 1 (« or. » ou vide → 1, borné à 20, même règle qu'Achat-repro) ; `Nb_plants` et `Type_plant` saisis ;
  - nouvelle ligne Semis de plante mère : `Plantes` saisi, `Ou` et `Positions` recopiés, `Date_s` au 1er janvier de l'année de plantation ;
  - l'ancienne ligne est clôturée comme les autres (sa germination reste dans le millésime du sachet).
- **Historique des lieux** (`actionsHistorique`, même envoi) : une ligne par (année, lieu), chaque variété une seule fois ; la ligne est créée la première fois, puis complétée.
  - **Clôture** d'une ligne qui a eu des plants (`Plantes` > 0) : sa variété est ajoutée à chacun de ses lieux, année = année de la date de plantation, à défaut du semis. Lignes sans plant : rien.
  - **Mort d'une plante mère** (totale ou partielle) : sa variété est ajoutée aux lieux où elle est morte, année = année du contrôle.
  - Rien pour « Devenir plante mère » (la plante reste en place : elle entrera dans l'historique à sa mort), ni pour « Encore là » ou « Ajuster ».

## Liens avec les autres outils

- **Semis réalisés** crée les lignes Semis et écrit `Date_p` = `Date_s` pour un semis en pleine terre : c'est ce qui le fait reconnaître ici. Il ne lit pas `Cloture`.
- **Plan** et **Sélection pour étiquettes** lisent `Semis.Plantes` (lignes affichées, nombre de pieds, « N plantés ») : d'où `Plantes` = germés en pleine terre, et `Plantes` qui suit `Nb_plants` pour une plante mère. Tous deux masquent les lignes clôturées ; le Plan les masque pour ne pas montrer deux fois une plante devenue plante mère (`Positions` recopiées).
- **Achat-repro** : les plantes mères **achetées** y sont saisies (ligne `Millesimes` seulement ; la ligne Semis est créée ici, au premier « Encore là » avec un lieu). Une ligne bloquée par des étiquettes en fin de saison passe d'abord par Achat-repro.
- **Cahier** : colonne « Germ. » lue dans `Germination_historique` une fois les lignes supprimées.
- **Numérotation** : une plante mère morte (mort totale) épuise son millésime ; la variété peut devenir « réutilisable ».
- `Historique_lieux` n'est lue que par À gérer (complétée à la clôture, affichée sous un lieu choisi dans À planter) ; le détail se consulte dans Grist (filtre sur `Lieu`, tri sur Annee).

## Mode d'emploi

### Supprimer les lignes clôturées

1. Dans le Cahier, vérifier que la colonne « Germ. » des millésimes concernés est remplie.
2. Dans Grist, table Semis, filtrer `Cloture` = coché, sélectionner les lignes, les supprimer (leurs lieux sont déjà dans `Historique_lieux`).
3. Recharger le widget : le rappel « N lignes clôturées » disparaît.

### Préparer la rotation

Dans Grist, vue de `Historique_lieux` filtrée sur un lieu, triée par `Annee` : variétés et familles des années passées.

## Choix techniques

- Saisies, par table : `etat.saisies`, `etat.clotures`, `etat.devenirMere` (clé = id Semis), `etat.saisiesMeres` (clé = id Millesimes). Le texte tapé dans les champs de nombre est gardé à part dans `etat.brut` (clé « idSemis:champ ») pour signaler une saisie non entière.
- Une seule fonction pour la recherche « Où » d'À planter et d'À contrôler : premier paramètre `'semis'` ou `'mere'` (`lieuxChoisis`, `ajouterLieu`…), un seul sélecteur ouvert à la fois (`etat.ouOuvert`).
- Deux messages d'erreur par refus : `etat.erreurs.verifier`, `.planter`, `.meres`, `.saison` dans la section (avec un `id` `erreur-…` pour y descendre) et `etat.erreurs.general` dans l'en-tête.
- Un seul `Vue.watch` (recherche, tri, les deux cases « Inclure ») recalcule les quatre listes.
- Une colonne manquante vide les données dans `recalculerTout` : aucune liste fausse, aucune saisie possible.
- Historique : `recordsParId.historique` (clé « année|lieu » → `{ id, annee, lieu, varietes, familles }`), relu après chaque enregistrement, sinon une seconde clôture dans la même séance créerait une ligne en double. Les passages d'un même envoi sont regroupés par (année, lieu) avant d'écrire : une seule action par ligne. `Varietes` (liste de références) se lit avec `listeChoix` et s'écrit avec `enListeChoix`, comme une ChoiceList.
- Un historique résumé (lieu × année) plutôt qu'une archive des lignes Semis : quelques dizaines de lignes par an.
- `historiqueDuLieu(lieu)` renvoie des valeurs, le HTML écrit la phrase ; `NB_ANNEES_HISTORIQUE = 3`. Fonction propre à l'outil (un seul outil s'en sert).
- Les colonnes manquantes sont vérifiées table par table avec verifierColonnes(tab, nomTable, colonnes). Cette fonction remplace seulement les entrées de sa table dans etat.colonnesManquantes (filtre sur « Table. »). Ainsi, une colonne remise dans Grist disparaît de l'alerte au rechargement suivant. Un écart avec le modèle du mémo.

## Points de vigilance

- Pas de correction d'une valeur déjà enregistrée, ni d'annulation d'un « Morte » : corriger dans Grist. Plante replantée après « Morte » : recocher `Plante_mere`, vider `Statut_mere` et `Controle_mere`, renseigner `Nb_plants`.
- Données lues au chargement seulement : après une modification dans Grist, recharger le widget avant de saisir (sinon la saisie s'ajoute à l'ancienne valeur, et l'alerte de colonnes ne change pas).
- Nombre de plants d'une plante mère changé à la main dans Grist : changer aussi `Semis.Plantes` de sa ligne (ou passer par Ajuster). Nombre baissé : les pieds déjà posés sur le Plan restent.
- Retirer un lieu sans « Morte » n'est pas prévu : le faire dans Grist.
- Semis en pleine terre : des plants perdus après la germination ne font pas baisser `Plantes` (corriger dans Grist). Un ancien semis en pleine terre sans `Date_p` = `Date_s` passe par À planter.
- Les vieux restes d'À vérifier et d'À planter n'arrivent pas en Fin de saison : les sortir d'abord par NG ou Oups.
- **Une ligne sans `Date_s` n'arrive jamais en Fin de saison** : ligne « graines ramassées ailleurs » créée pour une étiquette, ligne Semis d'une plante mère créée sans année de plantation puis morte. À clôturer ou supprimer à la main dans Grist (elle n'entre alors pas dans l'historique).
- Rappel « Conservation dépassée » : seulement sur une carte NG ; jamais pour un sachet épuisé, une plante mère ou une variété sans durée de conservation (formule vide).
- Millésime dont une partie des lignes est gardée : après suppression des autres, `Germination_semis` est recalculée sur les lignes gardées, et `Germination_affichee` la préfère à l'historique.
- Lignes clôturées pas encore supprimées : Semis réalisés ne lit pas `Cloture` et les compte encore. Ne pas trop attendre pour les supprimer.
- Historique : une plante mère n'y figure qu'à l'année de sa mort (pas pour chaque année passée au même endroit). Une ligne clôturée sans lieu n'y entre pas. Le lieu est écrit tel qu'il est dans `Semis.Ou` : un lieu renommé dans Grist donne une nouvelle série de lignes.
- `Historique_lieux` doit exister **avant** l'outil dans la vraie base : sinon « Erreur de chargement » et l'outil ne s'affiche pas.

## Écarté (pour ne pas y revenir)

- Suppression des lignes clôturées par l'outil : faite à la main dans Grist, après vérification du Cahier.
- Annulation automatique du 1er envoi si le 2e échoue : message, puis vérification à la main (deux Ctrl+Z dans Grist défont tout).
- Réduire Achat-repro grâce à « Devenir plante mère » : les plantes mères achetées restent saisies dans Achat-repro.
- « Tout clôturer » sur toutes les lignes sans plant quelle que soit la recherche : il suit la recherche, comme les cartes.
- Archive complète des lignes Semis (`Semis_archives`, une ligne par semis) : trop de lignes ; remplacée par `Historique_lieux` (07/12).
- Historique par variété (colonne texte dans `Varietes`) : ne répond pas à « qu'y avait-il dans ce bac ? ».
- Plantes mères vivantes ajoutées chaque année à l'historique : seulement à leur mort.

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
