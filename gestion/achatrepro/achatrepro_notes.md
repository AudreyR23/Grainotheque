# Achat-repro (`gestion/achatrepro`)

> En prod · mis à jour le 06/12/2026

## Rôle

Ajouter rapidement, **par séries** (10 à 30 à la suite : achats, reproduction), des sachets de graines et des plantes mères dans `Millesimes`. Chaque millésime saisi devient une carte dans « À enregistrer » ; un seul bouton écrit toute la liste. L'outil crée aussi la variété qui manque et reprend les sachets étiquetés pas encore comptés. PC et tablette, pas d'impression.
Lit `Varietes`, `Millesimes`, `Semis`. Écrit `Millesimes`, `Varietes` (création, `A_reproduire`) et `Semis` (ligne d'étiquettes) ; ajoute des choix à `Millesimes.Origine` et `Varietes.Infos`.

## Fichiers et données

- CSS propre (`achatrepro.css`) : `.champ--vide`, `.badge`, `.badge--obligatoire` (en attente d'un second outil, voir `Memo/reste_a_faire.md`).
- Widget en accès complet (nécessaire aussi pour modifier les choix d'une colonne). Aucune table liée : tout est lu par `fetchTable`.
- Tables (constantes en haut du JS) : `Varietes`, `Millesimes`, `Semis`. Un renommage dans Grist impose de changer la constante.
- **Lu au démarrage** : `Varietes` (tous les champs de culture : ils servent de modèle), `Millesimes` (alertes « existe déjà » et « plante mère déjà là »), les choix de neuf colonnes de `Varietes` (`Type`, `Exposition`, `Arrosage`, `Famille`, `Nature_du_sol`, `Qualite_du_sol`, `Ou_cultiver`, `Infos`, `Ou_semer`) et de `Millesimes.Origine` et `Type_plant`. `Semis` et `Millesimes` sont relus quand on coche « Issu de mes étiquettes » ; `Millesimes` l'est aussi après chaque Enregistrer.
- **Colonnes lues** : `Varietes` (`Nom`, `Variete`, `A_reproduire`, champs de culture) ; `Millesimes` (`NomVariete`, `Millesime`, `Origine`, `Qtte_graines`, `Plante_mere`, `Nb_saisons_manuel`, `Annee_plantation`, `Nb_plants`) ; `Semis` (`NomVariete`, `Millesime`, `Etiq_en_attente`, `Note_attente`, `Date_s`, `Nb_graines`, `Nb_godets`, `Germes`, `Plantes`, `Nb_etiquettes`).
- **Colonnes écrites** :
  - `Millesimes` : `NomVariete`, `Millesime`, `Nb_saisons_manuel`, `Origine`, `Nb_sachets`, `Nb_plants`, `Type_plant`, `Qtte_graines`, `Germination_historique` (toujours `null`), `Plante_mere`, `Annee_plantation`, `Don` (si > 0) ;
  - `Varietes` : à la création, `NomVariete`, `Num_epingle` (`null`), les champs de culture, `Description` ; à l'enregistrement, `A_reproduire` (`false`) ;
  - `Semis` : `Etiq_en_attente` vidé, ou ligne supprimée (ligne de transit).
- **Structure attendue** :
  - `Varietes.Semis_profondeur` : Texte, sans l'unité (`1`, `1-2`, `0,5`) ;
  - `Varietes.Ou_semer` : choix multiple ;
  - `Varietes.A_reproduire` : Booléen, colonne de **données** ;
  - `Millesimes.Nb_sachets` : Numérique (1 pour un sachet, vide pour une plante mère) ;
  - `Millesimes.Nb_plants` : Numérique ; `Millesimes.Type_plant` : Choix (champ masqué s'il n'y a aucun choix) ;
  - `Millesimes.Nb_saisons_manuel` : Choix `or.` puis 1 à 20 (le menu de l'outil vient de `NB_SAISONS_MAX`, pas de la colonne) ;
  - `Semis.Etiq_en_attente` : Numérique, colonne de **données** ;
  - `Semis.Note_attente` : Texte, colonne de **données** (libellé d'une ligne sans variété, saisi à la main dans Semis).

## Fonctionnalités

**En-tête** : titre, statut (Chargement… / ● Non sauvegardé (n) / ✓ À jour), navigation, messages. Boutons : « En cours (n) » (orange, seulement s'il y a des cartes ; descend sur la liste), « Nouvelle variété » (ouvre la section et descend dessus ; orange tant qu'elle est ouverte), « Nouveau millésime ».

**À enregistrer (n)** (`#appEnCours`, masquée quand la liste est vide) :

- Une carte orange par millésime : variété + type ; année · origine · saisons (« original » pour `or.`) ; quantité de graines, ou « 🪴 plante mère : n plants, plantée en AAAA » ; « don : n sachet(s) » s'il y en a. ✕ retire la carte (la ligne d'étiquettes qu'elle avait prise revient dans le menu).
- **Enregistrer** : un seul envoi, dans cet ordre : un `AddRecord` `Millesimes` par carte ; `A_reproduire` décoché **une fois par variété distincte**, quelle que soit l'origine ; pour chaque carte issue d'une ligne d'étiquettes, `Etiq_en_attente` vidé ou ligne supprimée. Erreur : message rouge, **rien n'est écrit, les cartes restent**. Succès : liste vidée, alertes et étiquettes relues, message « 3 millésimes enregistrés · « À reproduire » décoché pour 2 variétés » (2ᵉ partie seulement si des variétés étaient cochées au chargement). Un seul Ctrl+Z défait la série.

**Nouvelle variété** (`#appVariete`), section repliable, **fermée par défaut** :

- Première ligne : « Modèle de base » (champ avec recherche sur les variétés existantes, « Nom - Variété ») et « Réinitialiser » à droite, sous « Masquer ». Choisir une variété **copie ses champs de culture** dans le formulaire, pas le nom, la variété ni la description.
- Bandeau bleu « Graines à identifier (n étiquettes) : crée la variété… » quand on vient d'une ligne d'étiquettes sans variété.
- Nom et Variété ; **Culture** : Type, Exposition, Arrosage (menus), Conservation (ans), Famille (pastilles) ; **Semis et germination** : profondeur (cm), durée (jours), température, mois de semis sous abri / pleine terre / récolte-floraison (pastilles) ; **Sol et lieu** : nature et qualité du sol, où cultiver, où semer (pastilles), Infos (pastilles choisies + champ de recherche + « ➕ Nouvelle info… », qui ajoute le choix à `Varietes.Infos` et le sélectionne) ; Description.
- **Seul le nom est obligatoire.** Contrôles : conservation et durée de germination = entiers ; profondeur = nombre ou fourchette (`1 cm` devient `1`, les tirets longs `-`, le point une virgule). Une erreur reste affichée jusqu'au prochain clic.
- **Doublon sur Nom + Variété** (sans casse ni accents) : ligne bleue à côté de « Créer la variété », en direct, en **simple information**. Aucun blocage.
- **« Créer la variété »** écrit **tout de suite** dans Grist (`NomVariete` = `Nom\nVariété`, ou `Nom` seul). Ensuite : variétés relues, formulaire vidé, **section refermée**, message « Variété créée : … », variété présélectionnée dans le millésime avec un bandeau, la page descend sur le millésime.

**Nouveau millésime** (`#appMillesime`, toujours visible) :

- Première ligne : case « Issu de mes étiquettes » et « Réinitialiser » à droite (remet le formulaire à zéro, relit les étiquettes en attente, ne touche pas à la liste).
- **Variété** (champ avec recherche, obligatoire), **Type** (lecture seule), **Nb saisons** (menu `or.` puis 1 à 20, `or.` par défaut), **Millésime** (année, année en cours par défaut ; 4 chiffres, de 2000 à l'année en cours).
- **Alerte « existe déjà »**, en direct : encart bleu « Déjà n millésime(s) AAAA : origine (quantité) ; … » pour la **même variété, la même année et la même nature** (sachet ou plante mère). Information, jamais un blocage. Elle ne regarde pas les cartes de la liste.
- **Alerte « plante mère déjà là »**, en direct, seulement quand « Plante mère » est cochée : encart bleu « Déjà n plante(s) mère(s) pour cette variété : plantée en AAAA, n plants ; … », **quelle que soit l'année** du millésime. Information, jamais un blocage. Elle ne regarde pas les cartes de la liste. Si une plante mère a le même millésime que l'année saisie, les deux encarts s'affichent.
- **Origine** (obligatoire, une seule) : les 6 premiers choix de `Origine` en pastilles, puis « Autre origine » qui ouvre le menu des autres et « ➕ Nouvelle origine… ». Une nouvelle origine est ajoutée aux choix de `Millesimes.Origine` et sélectionnée ; une origine déjà existante (casse ou accents près) est simplement sélectionnée.
- **Sachet** ou **Plante mère** (cases exclusives ; aucune cochée = erreur) :
  - sachet : quantité de graines (entier ≥ 1, obligatoire) ; `Nb_sachets` = 1, `Nb_plants` vide ;
  - plante mère : année de plantation, nombre de plants (entier ≥ 1) et type de plant (si la colonne a des choix), tous obligatoires ; `Nb_plants` = nombre de plants, `Nb_sachets` vide. **Pas d'emplacement** : il se choisit ensuite dans À gérer.
- **« Ajouter à la liste »** (orange) : contrôles de saisie, puis une carte est poussée dans `etat.aEnregistrer`. **Rien n'est écrit dans Grist.** Ensuite :
  - sont **gardés** : l'année et la nature (sachet / plante mère) ;
  - sont **vidés** : la variété, le Nb saisons (remis à `or.`), la quantité, les sachets réels, les champs de plante mère, la ligne d'étiquettes choisie, le bandeau ;
  - l'**origine** n'est gardée que si « Issu de mes étiquettes » est coché (souvent `Monjardin`) ; sinon elle est vidée, pour qu'un achat n'hérite jamais de l'origine précédente ;
  - le curseur retourne dans « Variété ».

**Issu de mes étiquettes** : on récolte, on remplit `Nb_etiquettes` dans Semis, on imprime, puis on ajoute les sachets comme millésimes (un pour toi, le reste en `Don`). Cochée, la case liste les lignes `Semis` dont `Etiq_en_attente` > 0 (menu à choix unique ; une ligne déjà prise par une carte n'y figure plus). Le nouveau millésime est toujours un **sachet**. Si la lecture de `Semis` échoue, le message « Erreur de chargement : … » s'affiche en rouge dans l'en-tête. Millésime prérempli avec la même année que l'étiquette : l'année précédente en janvier et février, sinon l'année en cours.

| Type de ligne               | Reconnaissance                      | Variété     | Origine préremplie                                                | Nb saisons préparé                                                                  |
| --------------------------- | ----------------------------------- | ----------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Plante mère                 | millésime lié avec `Plante_mere`    | verrouillée | `Monjardin`                                                       | année du millésime saisi − année de plantation + 1 (`or.` sans année de plantation) |
| Vrai semis                  | `Date_s` renseignée                 | verrouillée | `Monjardin`                                                       | saisons du millésime source + 1 (**1** si la source est `or.`)                      |
| Hors sachet, variété connue | pas de `Date_s`, variété renseignée | verrouillée | première origine du millésime `or.` de la variété                 | `or.`                                                                               |
| Graines à identifier        | pas de variété                      | libre       | aucune ; celle de la carte précédente est gardée en série (voulu) | `or.`                                                                               |

- Nb saisons est borné entre 1 et 20. Pour une plante mère, il est recalculé quand on corrige l'année du millésime (si la récolte date de l'année précédente, corriger l'année : elle est préremplie avec l'année en cours).
- **Sachets réels** : prérempli avec le nombre d'étiquettes, à corriger si tu en as imprimé trop. `Don` = sachets réels − 1 (en **sachets**) ; si sachets réels = 1, `Don` n'est pas écrit. La quantité de graines de **ton** sachet reste obligatoire.
- **Graines à identifier** : un bouton « Créer la variété » **ouvre la section Variété** (la note préremplit le nom, modifiable). Après la création, on redescend au millésime : reste l'origine et la quantité.
- **Décocher la case vide le formulaire** : variété, origine, Nb saisons et sachets réels préremplis ne doivent pas partir sur le premier achat saisi ensuite. Cocher ne vide rien. La case reste cochée après « Ajouter » et après « Enregistrer ».

## Règles métier

- **Plante mère** : une ligne `Millesimes` (écrite ici) + **une seule** ligne `Semis` sans godets ni graines, que **À gérer** crée quand on choisit l'emplacement. Cet outil n'écrit jamais `Semis` pour une plante mère, et jamais `Controle_mere` ni `Statut_mere` sur `Millesimes`. `Epuise` teste `Plante_mere` : une plante mère n'est jamais épuisée.
- **« À reproduire »** : la case est `Varietes.A_reproduire` ; `Semis.A_produire` est une formule qui la lit, `Varietes.A_reproduire` bascule après le décochage. Écrit sans relecture : si la case est déjà vide, Grist ne change rien.
- **Ligne d'étiquettes à l'enregistrement** : `Etiq_en_attente` est vidé ; la ligne est **supprimée** seulement si c'est une ligne de transit (ni `Date_s`, ni `Nb_graines`, ni `Nb_godets`, ni `Germes`, ni `Plantes`, et `Nb_etiquettes` ≤ 0). Ce caractère est calculé au chargement de la liste. Un vrai semis ou la ligne d'une plante mère n'est jamais supprimé.
- **Ce qu'on garde d'une carte à l'autre** : seulement ce qui est visible et rattrapé par un contrôle (année, nature, origine en mode étiquettes). Le Nb saisons, qui a une valeur par défaut, est toujours remis à `or.`.

## Liens avec les autres outils

- **Étiquettes** : contrat ci-dessous.
- **À gérer** : reconnaît une plante mère sans emplacement (`millesimeId > 0`, godets et graines = 0) et la range toujours dans « À contrôler » ; crée la ligne `Semis` (avec `Ou` et `Plantes`) ; lit `Nb_plants` pour l'effectif. **À pousser en prod avant ou avec Achat-repro.**
- **Plan et Sélection pour étiquettes** ne voient une plante mère qu'une fois sa ligne `Semis` créée ; le **Cahier** n'a pas son lieu d'ici là.
- **Semis réalisés** écrit aussi `Millesimes` (« Sachet vidé » : `Qtte_graines` et `Nb_sachets` à `null`) et `Nb_sachets`.
- **Numérotation** : une variété créée ici a `Num_epingle` vide, elle apparaît dans « Variété sans numéro ».
- Une ligne `Semis` sans `Date_s` ne perturbe pas `Annees_sans_test`, `Dernier_semis`. Aucune formule ne lit une table d'espèces (supprimée le 02/12).

```text
Colonnes Semis : Etiq_en_attente (Numérique), Note_attente (Texte).

Outil d'étiquettes, « Marquer comme imprimées », pour chaque ligne avec Nb_etiquettes > 0 :
  - Etiq_en_attente = Etiq_en_attente + Nb_etiquettes (addition si déjà > 0) ;
  - Nb_etiquettes = 0 ;
  - AUCUNE suppression, y compris pour les lignes sans variété.

Achat-repro, à l'enregistrement de la liste (même envoi que les millésimes) :
  - vide Etiq_en_attente de la ligne choisie par la carte ;
  - supprime la ligne si c'est une ligne de transit
    (sans Date_s, Nb_graines, Nb_godets, Germes, Plantes, et Nb_etiquettes <= 0).
```

Si l'un des deux outils change, vérifier ce contrat : c'est lui qui évite de perdre des étiquettes imprimées.

## Choix techniques

- **Quatre zones Vue** : `#appEntete`, `#appEnCours`, `#appVariete`, `#appMillesime`, qui partagent le même `etat`. Chaque bloc est une `<section class="pile">` dans sa zone ; la section Variété contient en plus un `<div class="pile" v-show>` pour son contenu. `aller` et `ouvrirVariete` sont dans le `return` de `#appEntete` (boutons de navigation).
- **Un seul envoi à l'enregistrement** : aucune action n'a besoin de l'id d'une autre, parce que la ligne `Semis` d'une plante mère est créée par À gérer. Tout part ensemble, ou rien.
- **Une variété de départ, pas une table d'espèces** : `etat.varieteBase` = id de la variété choisie ; un `watch` appelle `appliquerVariete`. `varieteDepuisLigne` fabrique chaque ligne de `etat.varietes`.
- **Une carte garde des copies** (nom et type de la variété, `ligne: { id, transit }`) : l'affichage ne dépend pas d'une relecture.
- **Alertes « existe déjà » et « plante mère déjà là »** : deux valeurs calculées (`millesimesMemeAnnee`, `plantesMereExistantes`) sur la même liste `etat.millesimesExistants`, lue au démarrage et relue après chaque Enregistrer. Chaque entrée porte `anneePlantation` et `nbPlants` pour la seconde.
- **Erreur de lecture des étiquettes** : pas d'état dédié, elle passe par `dire(TEXTES.erreurChargement(...), true)`, comme les autres erreurs affichées dans l'en-tête.
- **`ajouterChoixColonne`**, `existeDeja` reste dans l'outil tant qu'aucun autre ne s'en sert.
- Choix de production : `ORIGINE_PRODUCTION = 'Monjardin'` (affiché « AR » sur l'étiquette). `NB_FAVORIS = 6` pastilles d'origine.

## Points de vigilance

- **Plante mère juste ajoutée** : normal qu'elle n'ait pas de ligne `Semis` (absente du Plan, de Sélection, lieu vide au Cahier). Passer par « À contrôler » dans À gérer.
- **Variété en double** : aucun garde-fou au clic. Deux lignes `Varietes` au même nom embrouillent les outils qui retrouvent une variété par son nom : lire la ligne bleue avant de cliquer, supprimer le double dans Grist si besoin.
- **« Modèle de base » ne recopie qu'une fois** : rechoisir la même variété ne déclenche rien (la valeur ne change pas). Pour recopier de nouveau : « Réinitialiser » d'abord. La copie reprend aussi les particularités (profondeur, durée de germination, infos…) : les corriger avant de créer si la nouvelle variété diffère.
- **Une carte ignore les changements faits ailleurs** : si la variété est modifiée dans Grist entre « Ajouter » et « Enregistrer », la carte garde l'ancien nom et type (limite acceptée). Même chose pour les alertes « existe déjà » et « plante mère déjà là » : un millésime ajouté ailleurs n'est vu qu'au rechargement ou après un Enregistrer, et une plante mère déjà dans la liste « À enregistrer » n'est pas comptée.
- **Les `watch` s'enchaînent** : choisir une ligne d'étiquettes (`ligneAttenteId`) appelle `chargerLigneAttente`, qui écrit l'année, ce qui déclenche le `watch` de l'année (recalcul du Nb saisons) ; `viderSaisieMillesime` remet cet id à vide, ce qui rappelle `annulerLigneAttente` (même résultat, sans effet de bord) ; une origine choisie referme le panneau « Autre origine » ; décocher « Issu de mes étiquettes » appelle `viderSaisieMillesime`.
- **`parcoursLigne`** (trajet ligne sans variété → variété → millésime) reste vrai si le trajet est abandonné : il est remis à faux dans `annulerLigneAttente`, `chargerLigneAttente`, `reinitialiserMillesime`, `viderSaisieMillesime` et à l'arrivée dans Millésime.
- **Aucune vérification des colonnes** : pas d'alerte « colonnes manquantes » dans l'en-tête. Une colonne absente donne un `KeyError` à l'écriture (les colonnes de `colonnesCommunes` doivent toutes exister dans `Varietes`), et `undefined` en silence à la lecture si elle a été renommée.
- `ORIGINE_PRODUCTION` doit correspondre exactement à un choix de la colonne `Origine` ; sinon l'origine reste vide et le HTML invite à la choisir.
- Les entrées 1 à 20 de `Nb_saisons_manuel` dans Grist doivent rester alignées avec `NB_SAISONS_MAX`.

## Écarté (pour ne pas y revenir)

- Onglets (remplacés par la section Variété repliable), case « Enchaîner », message par panneau.
- Panneau « Nouvelle espèce » et table `Especes` (remplacés par « Modèle de base » : une variété existante) ; création automatique de l'espèce.
- Blocage au doublon de millésime, puis de variété (remplacés par une information).
- Garder la ligne bleue du doublon de variété malgré l'allègement possible : c'est le seul avertissement avant un doublon.
- Alertes « existe déjà » et « plante mère déjà là » qui regardent aussi les cartes de la liste (« j'ai les sachets en main »).
- Plusieurs origines par millésime (une seule, décision du 25/10/2026).
- Fusionner la quantité dans un millésime existant (deux sachets = deux lignes, le second va à la boîte à dons).
- Décocher `A_reproduire` seulement pour certaines origines (toujours décoché).
- Retirer toute la saisie des plantes mères d'Achat-repro : les plantes mères **achetées** passent par ici ; seul l'emplacement est confié à À gérer.
- Deviner l'origine d'une ligne « Graines à identifier » ou lui donner une valeur par défaut (`Monjardin`) : l'origine est choisie à chaque première carte.

## Reste à faire

Rien.

## Idées (non décidées)

- **Retirer le trajet « Graines à identifier »** (`parcoursLigne`, `allerCreerVariete`, un bandeau) si tu l'utilises peu.
