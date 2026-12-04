# Outil Achat-repro (Granothèque Grist) — version Vue

Dernière mise à jour : 2 décembre 2026 (refonte du 25/11, zones Vue sans composants du 26/11, liste « À enregistrer », section Variété repliable et plantes mères sans emplacement du 28/11, table `Especes` retirée et doublon de variété en simple information le 02/12, voir section 8).
Outils liés : **Étiquettes sur sachets** (contrat en section 4), **Semis réalisés** (écrit `Nb_sachets`) et **À gérer** (choisit l'emplacement des plantes mères et crée leur ligne `Semis`). Outils de référence pour le style et les conventions : **Semis réalisés** (page, section repliable, liste « À enregistrer ») et **À gérer**.

## 1. Rôle

Ajouter rapidement des sachets de graines et des plantes mères vivaces dans la table `Millesimes`, **par séries** (10 à 30 à la suite : achats, reproduction). Chaque millésime saisi est ajouté à une liste « À enregistrer » ; un seul bouton **Enregistrer** écrit toute la liste dans Grist.

Une page, de haut en bas :

1. **En-tête collé** : titre, statut (Chargement… / ● Non sauvegardé (n) / ✓ À jour), navigation (« En cours (n) » seulement s'il y a des cartes, « ➕ Nouvelle variété », « Nouveau millésime »), messages.
2. **À enregistrer (n)** : une carte par millésime ajouté, ✕ pour la retirer, bouton Enregistrer. Section masquée quand la liste est vide.
3. **Nouvelle variété** : section repliable, **fermée par défaut** (bouton Masquer / Afficher). Pour créer ce qui manque en amont ; la variété est créée **tout de suite** dans Grist.
4. **Nouveau millésime** : toujours visible (ce qu'on fait le plus souvent).

Il n'y a plus d'onglets (remplacés le 28/11), de panneau « Nouvelle espèce » (retiré le 25/11) ni de table `Especes` (retirée le 02/12) : une variété peut partir d'une **variété existante** (« Partir d'une variété »), dont on copie les champs de culture.

Le formulaire Millésime sait aussi **reprendre les sachets étiquetés** (étiquettes imprimées, sachets pas encore ajoutés dans `Millesimes`).

Usage : PC et tablette. Pas d'impression depuis cet outil.

## 2. Fichiers et données

| Fichier | Rôle |
|---|---|
| `achatrepro.html` | Structure : `<main class="page">` avec 4 zones Vue dans l'ordre de la page : `#appEntete` (le `<header>`), `#appEnCours`, `#appVariete`, `#appMillesime`. Aucun composant |
| `achatrepro.js` | Toute la logique (Vue par ../../script/vue-3.4.38.global.prod.js) et l'objet `TEXTES` (section 3 du fichier) |
| `achatrepro.css` | Uniquement ce qui n'est pas dans le commun |
| `../../styles/styles_communs.css` | Styles communs (BEM) |
| `../../script/scriptcommun.js` | Fonctions communes |

`achatrepro_textes.js` n'existe plus (supprimé le 25/11). Ordre des scripts dans le HTML : plugin Grist, Vue, `scriptcommun.js`, `achatrepro.js`.

Accès : `grist.ready({ requiredAccess: 'full' })` (nécessaire aussi pour modifier les choix d'une colonne).

**Tables** (constantes en haut du JS) : `TABLE_VARIETES`, `TABLE_MILLESIMES`, `TABLE_SEMIS`. Un renommage dans Grist impose de changer la constante. `Semis` n'est lue que pour les étiquettes en attente et écrite que pour les lignes d'étiquettes (`actionLigneEtiquettes`). **La table `Especes` n'existe plus** (02/12, supprimée dans Grist).

**Lu au démarrage** : `Varietes` (avec tous les champs de culture : ils servent de modèle), **`Millesimes`** (pour l'alerte « existe déjà »), choix des colonnes (`lireChoixColonnes`). `Semis` et `Millesimes` sont relus quand on coche « Issu de mes étiquettes ». Les emplacements (`Semis.Ou`) ne sont plus lus (28/11).

**Structure Grist attendue** :

| Table | Colonne | Remarque |
|---|---|---|
| `Varietes` | `Semis_profondeur` | **Texte** : nombre ou fourchette, sans l'unité (`1`, `1-2`, `0,5`) |
| `Varietes` | `Ou_semer` | Choix multiple. Libellé du formulaire : « Où semer ». Nom du champ dans le code : `ouSemer` |
| `Varietes` | `A_reproduire` | Booléen, **colonne de données** (voir section « À reproduire ») |
| `Millesimes` | `Nb_sachets` | **Numérique** : 1 pour un sachet, vide pour une plante mère |
| `Millesimes` | `Nb_plants` | Numérique : nombre de plants d'une plante mère (ajustable dans `a_gerer`) |
| `Millesimes` | `Type_plant` | Choix : type de plant d'une plante mère |
| `Millesimes` | `Nb_saisons_manuel` | Choix : `or.` puis 1 à 20 (à garder alignés avec `NB_SAISONS_MAX`) |
| `Semis` | `Etiq_en_attente` | Numérique, **colonne de données** : sachets imprimés, pas encore ajoutés dans `Millesimes` |
| `Semis` | `Note_attente` | Texte, **colonne de données** : libellé d'une ligne sans variété, saisi à la main dans Semis |
| `Semis` | `Germes_attente` | Booléen (utilisé par `a_gerer`) |

**Fonctions du commun utilisées** : `tableEnLignes`, `listeChoix`, `enListeChoix`, `normaliser`, `anneeDepuisDate`, `dateEnSecondes`, `lieuxFiltres` (pour les Infos d'une variété), `correspondRecherche`, `lireChoixColonnes`, `colonneGrist`, `creerMessageTemporaire`, `effacerAuClic`, `entierOuNull`, `libelle`, `pluriel`, `aller`, `LISTE_MOIS`, `chercher`, `basculerDans`, `donnerLeFocus`.

## 3. Fonctionnalités

### Nouveau millésime
- Variété (champ avec recherche, le Type s'affiche en lecture seule), Nb saisons (`or.` par défaut), année du millésime (année en cours par défaut).
- **Alerte « existe déjà », en direct** : dès que la variété et une année valide sont choisies, une ligne bleue (`texte--info`) indique « Déjà n millésime(s) AAAA pour cette variété : origine (quantité) ; … » pour la **même variété, la même année et la même nature** (sachet ou plante mère). C'est une **information**, jamais un blocage (décision du 28/11, comme « déjà semé en AAAA » dans Semis réalisés). Elle ne regarde **pas** les cartes de la liste (« j'ai les sachets en main », choix confirmé à l'audit du 28/11). La liste `etat.millesimesExistants` est lue au démarrage et relue après chaque Enregistrer ; un changement fait ailleurs dans Grist n'est vu qu'au rechargement.
- **Origine obligatoire, une seule au total** : les 6 premiers choix de `Origine` sont des pastilles (`NB_FAVORIS`), suivies d'un bouton « Autre origine » qui ouvre un panneau avec le menu des autres origines et **« ➕ Nouvelle origine… »**. Une seule valeur `etat.millesime.origine`. Une nouvelle origine est ajoutée aux choix de `Millesimes.Origine` dans Grist et sélectionnée ; une origine déjà existante (casse ou accents près) est simplement sélectionnée.
- **Sachet** ou **Plante mère** (cases exclusives) :
  - Sachet : quantité de graines obligatoire (entier ≥ 1). `Nb_sachets` = 1, `Nb_plants` vide.
  - Plante mère : année de plantation, **nombre de plants** (entier ≥ 1) et **type de plant** (si la colonne a des choix), tous obligatoires. `Nb_plants` = nombre de plants, `Nb_sachets` vide. **Pas d'emplacement** (retiré le 28/11) : il se choisit ensuite dans À gérer.
- **Champs numériques** (année du millésime, quantité, sachets réels, année de plantation, nombre de plants) : champs **texte** (`type="text" inputmode="numeric"`), contrôlés dans le JS ; une saisie qui n'est pas un entier donne un message d'erreur et rien n'est ajouté.
- **Années** : 4 chiffres, de `ANNEE_MIN` (2000) à l'année en cours.
- **« Ajouter à la liste »** (bouton orange `btn--grand btn--etape`) : contrôles de saisie, puis une carte est ajoutée dans `etat.aEnregistrer` ; **rien n'est écrit dans Grist**. Ensuite (`viderSaisieMillesime`) :
  - sont **gardés** l'année et la nature (sachet / plante mère) ;
  - sont **vidés** la variété, **le Nb saisons (remis à `or.`)**, la quantité, les sachets réels, les champs de plante mère, la ligne d'étiquettes choisie et le bandeau ;
  - **l'origine** est gardée seulement si « Issu de mes étiquettes » est coché (souvent `Monjardin`) ; hors étiquettes, elle est vidée pour qu'un achat n'hérite jamais de l'origine précédente (le contrôle « origine obligatoire » rattrape un oubli) ;
  - le curseur retourne dans « Variété ».
  (Règle du 28/11, d'après l'audit : un Nb saisons hérité n'a pas de contrôle qui le rattrape, d'où le retour systématique à `or.`.)
- « Réinitialiser » est sur la même ligne que « Issu de mes étiquettes », à droite. remet tout le formulaire à zéro et relit les étiquettes en attente. Il ne touche pas à la liste.
- **Plante mère : pas de ligne `Semis` créée ici** (depuis le 28/11). Une plante mère = une ligne `Millesimes` (écrite par cet outil) + **une seule** ligne `Semis` sans godets ni graines (`Plantes`, `Ou`, `Date_s` au 1er janvier de l'année de plantation, `Nb_etiquettes` = 0), que **À gérer** crée quand tu choisis l'emplacement (« À contrôler », « Encore là » + lieu). En attendant, la plante mère existe dans `Millesimes` et dans le Cahier (son lieu y est vide), mais elle est **absente du Plan et de Sélection pour étiquettes** (ils lisent la ligne `Semis`). À gérer l'affiche toujours dans « À contrôler » tant qu'elle n'a pas de lieu (règle testée le 28/11).
- `Controle_mere` et `Statut_mere` ne sont **jamais** écrits sur `Millesimes`.

### Liste « À enregistrer »
- Une carte orange (`carte carte--etape`) par millésime : variété + type, année, origine, saisons (« original » pour `or.`), quantité de graines **ou** plants / année de plantation, « don : n sachet(s) » s'il y en a. ✕ retire la carte (`retirerDeLaListe`).
- Le statut de l'en-tête passe à « ● Non sauvegardé (n) » ; le bouton « En cours (n) » (orange) descend sur les cartes.
- **Perdue au rechargement** : voulu (règle du mémo).
- Une ligne d'étiquettes **prise par une carte** n'est plus proposée dans le menu (`optionsAttente` la filtre) ; elle revient si la carte est retirée.
- **Enregistrer** (`btn--enregistrer btn--grand`) : voir « Ordre des opérations ».

### « À reproduire » (décochage automatique)
Le besoin de produire des graines concerne une variété : la case est `Varietes.A_reproduire` (colonne de données). `Semis.A_produire` est une formule `$NomVariete.A_reproduire` (lue par le Plan, jamais écrite).
- À l'enregistrement, l'envoi contient `['UpdateRecord', 'Varietes', varId, { A_reproduire: false }]` **une fois par variété distincte** de la liste, pour tous les types de millésime et **toutes les origines**. Écrit sans relecture : si la case est déjà vide, Grist ne change rien.
- `chargerVarietes` lit `A_reproduire` (`aReproduire`) **seulement pour le message** ; après l'enregistrement, `v.aReproduire = false`.
- Message : « 3 millésimes enregistrés · « À reproduire » décoché pour 2 variétés » (la 2ᵉ partie seulement si des variétés étaient cochées au chargement).
- `Varietes.En_production` = `any(Semis.lookupRecords(NomVariete=rec.id).A_produire)` : bascule après le décochage.

### « Issu de mes étiquettes »
Principe : tu récoltes, tu remplis `Nb_etiquettes` dans Semis, tu imprimes, tu colles les étiquettes, **puis** tu ajoutes les sachets comme millésimes (un pour toi, le reste en `Don`). La case liste les lignes `Semis` dont `Etiq_en_attente` > 0 (menu à choix unique, `optionsAttente`). Décochée : fonctionnement habituel (achats, réceptions).

| Type de ligne | Reconnaissance | Variété | Origine préremplie | Nb saisons préparé |
|---|---|---|---|---|
| Plante mère | millésime lié avec `Plante_mere` | verrouillée | `Monjardin` | **année du millésime saisi** − année de plantation + 1 |
| Vrai semis | `Date_s` renseignée | verrouillée | `Monjardin` | saisons du millésime source + 1 |
| Hors sachet, variété connue | pas de `Date_s`, variété renseignée | verrouillée | première origine du millésime « or. » de la variété | `or.` |
| **Graines à identifier** | **pas de variété** | **libre** | **aucune (à choisir)**, mais celle de la carte précédente est gardée en série (voulu) | `or.` |

Le nouveau millésime est toujours un **sachet**. `Nb saisons` est borné entre 1 et `NB_SAISONS_MAX` (20), qui fixe aussi les entrées du menu.

- **Nb saisons d'une plante mère** : compté jusqu'à l'**année du millésime saisie** (la récolte), pas jusqu'à aujourd'hui, comme l'étiquette (`saisonsPourLigne(l, anneeRef)`). Un `watch` sur `etat.millesime.annee` recalcule `Nb saisons` quand l'année est corrigée (année valide seulement, ligne avec variété choisie). Si la récolte date de l'année précédente, **corriger l'année du millésime** (elle est préremplie avec l'année en cours ; l'étiquette, elle, propose l'année précédente en janvier-février).
- **Sachets réels** : prérempli avec le nombre d'étiquettes, à corriger si tu en as imprimé trop. `Don` = sachets réels − 1 (la colonne `Don` compte des **sachets**). Si sachets réels = 1, `Don` n'est pas écrit. La quantité de graines de **ton** sachet reste obligatoire.
- **Graines à identifier** : un seul bouton, « ➕ Créer la variété ». Il **ouvre la section Variété** et descend dessus ; la note préremplit le nom (modifiable). Le bandeau de la section indique le nombre d'étiquettes (`etat.bandeaux.variete = { nb }`). Après la création, on redescend au millésime : variété présélectionnée, `or.`, sachets réels prérempli ; reste l'origine et la quantité.
- **Nettoyage à l'enregistrement** : `Etiq_en_attente` est vidé ; la ligne est **supprimée** seulement si c'est une ligne de transit (ni `Date_s`, ni `Nb_graines`, ni `Nb_godets`, ni `Germes`, ni `Plantes`, et `Nb_etiquettes` ≤ 0). Le caractère « transit » est calculé **au chargement de la liste** (`chargerSemisEnAttente`, champ `transit`), sans relecture. Un vrai semis ou la ligne d'une plante mère n'est jamais supprimé. La carte garde `{ id, transit }` de sa ligne.
- La case reste cochée après « Ajouter » et après « Enregistrer » ; la liste des lignes est relue après Enregistrer (`rafraichirEtiquettes`).
- **Décocher la case vide le formulaire** (`viderSaisieMillesime`, appelé par le `watch` de `etat.issuEtiquettes`) : la variété, l'origine, le Nb saisons et les sachets réels préremplis par la ligne ne doivent pas partir sur le premier achat saisi ensuite. L'année et la nature sont gardées ; le curseur va dans « Variété ». Cocher la case ne vide rien.

### Nouvelle variété
- Section **repliable** : `etat.varieteOuverte` (faux au chargement), bouton Masquer / Afficher (largeur fixe `.reserve`), contenu dans un `<div v-show>`. Le bouton « ➕ Nouvelle variété » de l'en-tête l'ouvre et descend dessus (`ouvrirVariete()` = ouvrir + `aller('appVariete')`) ; il est orange tant qu'elle est ouverte. La saisie d'une variété à moitié remplie reste en mémoire tant que la page n'est pas rechargée.
- **Rien d'obligatoire sauf le nom.**
- **Première ligne** : « Partir d'une variété » (libellé + champ avec recherche, groupés à gauche) et « ↩ Réinitialiser » à droite, sous « Masquer ». Le menu liste **les variétés existantes** (« Nom - Variété ») ; en choisir une copie ses champs de culture dans le formulaire (`appliquerVariete`), **pas le nom ni la description**. On tape ensuite le nouveau nom.
- Nom + Variété, champs communs, Description. `NomVariete` = `Nom\nVariété` (ou `Nom` seul). `Num_epingle` est envoyé à `null` (vide, pas 0).
- **Doublon sur Nom + Variété** (sans casse ni accents) : affiché en direct pendant la saisie, à côté du bouton « Créer la variété », en **simple information** (ligne bleue `texte--info`, valeur calculée `doublonsVariete`), comme l'alerte du millésime. **Aucun blocage** depuis le 02/12 : un clic sur « Créer la variété » crée la variété même s'il y en a une du même nom.
- **Champs communs** (écrits directement dans la section) : Type, Exposition, Arrosage, Conservation, Famille ; profondeur, durée et température de germination, mois de semis sous abri / pleine terre / récolte ; nature et qualité du sol, où cultiver, **où semer** ; Infos.
- **Contrôles des champs numériques** (messages qui restent affichés jusqu'au prochain clic) : conservation et durée de germination = entiers ; profondeur = nombre ou fourchette, `1 cm` devient `1`, les tirets longs deviennent `-`, le point devient une virgule.
- **Listes de choix** (lues dans `Varietes`, choix vides ignorés au chargement) : pastilles pour les mois, Famille, nature et qualité du sol, où cultiver, où semer. Champ avec recherche pour les **Infos**, avec **« ➕ Nouvelle info… »** : l'info est ajoutée aux choix de `Varietes.Infos` seulement, et sélectionnée.
- **Après la création** (toujours, plus de case « Enchaîner » depuis le 28/11) : la variété est présélectionnée dans le millésime, un bandeau l'annonce (`etat.bandeaux.millesime`), **la section Variété se referme** (depuis le 02/12) et la page redescend sur le millésime (`aller('appMillesime')` dans un `Vue.nextTick`). Pour en créer une autre : « ➕ Nouvelle variété » de l'en-tête.

### Messages
Tous dans l'en-tête (comme Semis réalisés) : succès `etat.succes` (4 s, `afficherSucces`), erreur `etat.erreur` (reste jusqu'au prochain clic), erreur de chargement `etat.erreurChargement`. `dire(texte, erreur = false)`. Plus de message par panneau.

## 4. Choix techniques

- **Quatre zones Vue** (`#appEntete`, `#appEnCours`, `#appVariete`, `#appMillesime`), **aucun composant**, comme À gérer et Semis réalisés : une seule mécanique à comprendre (choix du 26/11). Les zones partagent le même `etat`, ce qui permet l'enchaînement de l'une à l'autre. Chaque bloc est un `<section>` **dans** sa zone ; chaque zone a son propre `return` (ne mettre que ce qu'elle utilise). `aller` et `ouvrirVariete` sont dans le `return` de `#appEntete` (boutons de navigation).
- **État** : un objet `etat` réactif. Formulaires `etat.variete`, `etat.millesime` ; fabriques `champsVides()` et `millesimeVide()` pour les réinitialiser. Listes : `varietes`, `millesimesExistants`, `semisEnAttente`, `aEnregistrer`. Choix Grist : `choixVariete`, `choixOrigine`, `choixTypePlant`. Indicateurs : `varieteOuverte`, `charge`, `enregistrement`, `menuOuvert`, `parcoursLigne`. `etat.varieteBase` = id de la variété choisie comme point de départ.
- **Une ligne de `etat.varietes`** vient de `varieteDepuisLigne(v)` (id, nom, type et tous les champs de culture) plus `variete` et `aReproduire`. `appliquerVariete(v, formulaire)` copie ces champs dans le formulaire « Nouvelle variété ».
- **Menus et choix écrits à la main** (fonctions en section 4 du JS) :
  - **choix unique** (Nb saisons, Type, Exposition, Arrosage, origine « autres », type de plant, ligne d'étiquettes) : `<div class="menu">` + bouton + `<ul class="menu__liste">`. `etat.menuOuvert` donne le nom du menu ouvert (un seul à la fois) ; `basculerMenu(nom)`, `choisir(objet, cle, valeur)`, `libelleDe(options, valeur)`. Un écouteur sur `document` ferme le menu au clic ailleurs ;
  - **champ avec recherche** (variété du millésime, « partir d'une variété », infos) : texte tapé dans `etat.recherches[nom]` ; `ouvrirRecherche`, `saisirRecherche`, `fermerRecherche`, `choisirRecherche`. Résultats par `chercher(options, saisie)` (valeurs calculées `resultatsVariete` pour le millésime, `resultatsBase` pour « partir d'une variété » ; les deux lisent `optionsVarietes`) ou `lieuxFiltres` (valeur calculée `infosProposees`) ;
  - **pastilles** : `v-for` + `basculerDans(liste, valeur)` (modifie la liste sur place) ; pour les Infos (liste avec recherche), `ajouterDans(nom, liste, valeur)` ;
  - **ajout d'un choix** (origine, info) : `etat.ajout = { cible, texte, enCours }`, `ouvrirAjout(cible)`, `annulerAjout`, `validerAjout` ;
  - `sansVides(liste)` ignore les choix vides de Grist, appliqué au chargement dans `demarrer`.
- **Ajout d'un choix dans Grist** : `ajouterChoixColonne` relit les réglages de la colonne, ajoute le choix et écrit avec `ModifyColumn` (`widgetOptions`) ; les autres réglages sont conservés. `ajouterChoixColonne`, `existeDeja` et `sansVides` restent dans cet outil tant qu'aucun autre ne s'en sert (règle du mémo ; suivi dans `Memo/reste_a_faire.md`).
- **Format ChoiceList** : `enListeChoix(valeurs)` (commun) / `listeChoix` à la lecture.
- **Dates** : `Millesime` en secondes UTC, au 1er janvier (`dateEnSecondes(annee + '-01-01')`), lu avec `anneeDepuisDate`.
- **Où sont les textes** : libellés fixes, bandeaux d'enchaînement, avertissements, ligne de doublon de variété et « Don : N sachet(s) » dans le HTML ; messages après une action et libellés de listes dans `TEXTES` (en haut de `achatrepro.js`).
- **Validations** : `entierOuNull`, `anneeValide`, `nettoyerProfondeur`, `MOTIF_PROFONDEUR`, `erreurChampsCommuns`.
- **Origine de production** : `ORIGINE_PRODUCTION = 'Monjardin'` (affiché « AR » sur l'étiquette).
- **Sachets et plants** : `NB_SACHETS = 1` dans `Nb_sachets` pour un sachet ; `Nb_plants` et `Type_plant` pour une plante mère. `Epuise` teste `Plante_mere` : une plante mère n'est jamais « épuisée ».
- **Styles** : pastille choisie = `pastille--etape` (commun), non choisie = `pastille--choix:not(.pastille--etape)` (local). Bouton principal = `btn--enregistrer`. Rangée de pastilles posée sur un champ = `ligne--sur-champ` (commun). Locaux : `.badge`, `.champ--vide`, `.pastille--choix`. `` n'est plus utilisée depuis le 02/12 (l'encart de doublon de variété a disparu) : à retirer de `achatrepro.css` après vérification (Ctrl+Maj+F).
- **Espacement dans une section** : Les sections Variété et Millésime sont des <section class="formulaire"> : le gap du .formulaire (12px) espace la ligne de titre et les blocs suivants. Dans une ligne `ligne--entre`, **deux** enfants seulement (sinon le 2ᵉ se retrouve au milieu) : regrouper libellé et champ dans une `<div class="ligne">`.

### Contrat entre les deux outils (achatrepro ↔ étiquettes)

```text
Colonnes Semis : Etiq_en_attente (Numérique), Note_attente (Texte).

Outil d'étiquettes, « Marquer comme imprimées », pour chaque ligne avec Nb_etiquettes > 0 :
  - Etiq_en_attente = Etiq_en_attente + Nb_etiquettes (addition si déjà > 0) ;
  - Nb_etiquettes = 0 ;
  - AUCUNE suppression, y compris pour les lignes sans variété.

Achatrepro, à l'enregistrement de la liste (même envoi que les millésimes) :
  - vide Etiq_en_attente de la ligne choisie par la carte ;
  - supprime la ligne si c'est une ligne de transit
    (sans Date_s, Nb_graines, Nb_godets, Germes, Plantes, et Nb_etiquettes <= 0).
```

Si tu modifies l'un des deux outils, vérifie ce contrat : c'est lui qui évite de perdre des étiquettes imprimées.

### Ordre des opérations
**« Ajouter à la liste »** (`ajouterALaListe`) : contrôles de saisie (variété, année sur 4 chiffres, origine, nature, quantité ou année de plantation + nombre de plants + type de plant) ; contrôles « étiquettes » (ligne choisie si la case est cochée, sachets réels ≥ 1) ; la variété doit exister dans `etat.varietes` ; carte poussée dans `etat.aEnregistrer` ; saisie partiellement vidée. Aucun accès à Grist.

**« Enregistrer »** (`enregistrerTout`) — **un seul `applyUserActions`** depuis le 28/11 :
1. Rien si la liste est vide ou si un enregistrement est en cours.
2. Les actions sont préparées dans cet ordre : un `AddRecord` `Millesimes` par carte (avec `Don` si > 0), `A_reproduire` décoché (une fois par variété distincte), nettoyage de la ligne d'étiquettes de chaque carte (`actionLigneEtiquettes`). Aucune action n'a besoin de l'id d'une autre : un seul envoi suffit.
3. Erreur : message rouge, **rien n'est écrit, les cartes restent**.
4. Succès : la liste est vidée, `v.aReproduire = false` en local, `chargerMillesimes()` (alerte), `rafraichirEtiquettes()`, message « n millésimes enregistrés ».

Un seul Ctrl+Z dans Grist défait toute la série.

### Dépendances avec les formules Grist
- `a_gerer` reconnaît une ligne de plante mère avec `millesimeId > 0`, godets = 0 et graines = 0 ; il la crée lui-même (avec `Ou` et `Plantes`) et lit `Nb_plants` pour l'effectif.
- Une ligne `Semis` sans `Date_s` ne perturbe pas `Annees_sans_test`, `Dernier_semis`, `Deja_seme_cette_annee`.
- L'outil « Semis réalisés » écrit aussi dans `Millesimes` (case « Sachet vidé » : `Qtte_graines` et `Nb_sachets` à `null`).
- Aucune formule ne lit plus `Especes` (vérifié le 02/12).

## 5. Pièges rencontrés

- **Copier-coller** : un `return` grignoté a supprimé un contrôle ; un bloc remplacé au mauvais endroit a laissé deux champs avec le même `id` ; un `=` à la place d'un `<=` a modifié la longueur d'une liste. Après chaque modification, relire le bloc autour.
- **Restes après une suppression** (28/11) : une ligne `afficherMessage` et deux `<p>` de l'ancien message par panneau étaient restés, inoffensifs mais morts. Après chaque retrait, Ctrl+Maj+F sur **tous** les noms retirés (0 résultat). Pour les emplacements : `lieux` ne doit laisser que `lieuxFiltres` (utilisé par les Infos). Pour `Especes` (02/12) : Ctrl+Maj+F sur `espece` (casse ignorée) ne doit plus rien trouver dans le code. Pour le blocage au doublon de variété (02/12) : `doublonVarieteMasque` et `forcer` ne doivent plus apparaître.
- **Noms recopiés de mémoire** : un remplacement proposé avec une ancienne constante (`COLONNES_CHOIX_ESPECE` au lieu de `COLONNES_CHOIX`) ne correspond à rien dans le fichier. Toujours partir du fichier réel (redéposé dans le projet).
- **Remplacer un nom par un autre déjà déclaré** (02/12) : remplacer `optionsEspeces` par `optionsVarietes` aurait créé deux `const optionsVarietes` (« already been declared »). On supprime d'abord la déclaration en trop, puis on remplace.
- **Classes renommées** dans le commun : vérifier les règles locales qui s'y appuient (`achatrepro.css` est chargé après le commun).
- **Chemins et cache** : après un déplacement de dossiers, vérifier l'URL du widget dans Grist, les chemins relatifs du HTML, puis recharger de force. `KeyError 'Sachets'` venait d'une ancienne copie encore exécutée.
- **Champ numérique et lettres** : `type="number"` renvoie une valeur vide pour `abc`, donc aucune erreur : champ texte + contrôle.
- **Oubli dans le `return` d'une zone** : `Property "xxx" was accessed during render`, la zone disparaît. Chaque zone n'a que ce qu'elle utilise ; une fonction appelée par le HTML d'un bloc (ou un bouton de l'en-tête : `aller`, `ouvrirVariete`) doit être dans le `return` de **cette** zone. Après le retrait des emplacements, `basculerDans` et `ajouterDans` ne sont plus dans le `return` de `#appMillesime` (ils restent dans celui de `#appVariete`).
- **Colonne absente d'une table** : `KeyError` (cas de `Semis_GPT`). Les colonnes écrites par `colonnesCommunes` doivent exister dans `Varietes`.
- **Les `watch` s'enchaînent** : `etat.ligneAttenteId` déclenche `chargerLigneAttente` ; `viderSaisieMillesime` remet cet id à vide, ce qui déclenche aussi `annulerLigneAttente` (même résultat, sans effet de bord). `chargerLigneAttente` écrit l'année, ce qui déclenche le `watch` de l'année. L'origine choisie referme le panneau « Autre origine ». Décocher « Issu de mes étiquettes » appelle `viderSaisieMillesime` depuis son `watch`.
- **Valeurs héritées d'une carte à l'autre** (audit du 28/11) : tout champ gardé après « Ajouter » peut partir sur la carte suivante sans que tu le voies. N'est gardé que ce qui est visible et rattrapé par un contrôle (année, nature, origine en mode étiquettes) ; le Nb saisons, qui a une valeur par défaut, est toujours remis à `or.`. De même, ce qu'une ligne d'étiquettes a prérempli est vidé quand on décoche la case.
- **`aller` juste après un changement de l'écran** : une section qui change de hauteur déplace ce qui est dessous (la section Variété qui se referme, par exemple). D'où `Vue.nextTick(() => aller('appMillesime'))` après la création d'une variété.
- **`parcoursLigne` reste vrai si le trajet est abandonné** : remis à faux dans `annulerLigneAttente`, `chargerLigneAttente`, `reinitialiserMillesime`, `viderSaisieMillesime` et à l'arrivée dans Millésime.
- **Un seul envoi** (depuis le 28/11) : tant que cet outil créait la ligne `Semis` d'une plante mère, il lui fallait l'id du millésime tout juste créé, donc deux envois, et un état à mi-chemin à gérer (liste vidée entre les deux, message « la suite a échoué »). Cette ligne est maintenant créée par À gérer : tout part ensemble, ou rien.
- **Plante mère sans ligne `Semis`** : normal juste après l'ajout. Elle n'est ni dans le Plan ni dans Sélection pour étiquettes, et le Cahier n'a pas son lieu, tant que À gérer n'a pas posé l'emplacement. Penser à passer par « À contrôler ».
- **Variété en double** (depuis le 02/12) : plus aucun garde-fou au clic. Deux lignes `Varietes` au même nom embrouillent les outils qui retrouvent une variété par son nom : lire la ligne bleue avant de cliquer, et supprimer le double dans Grist si besoin.
- **Une carte garde des copies** (nom, type de la variété, `ligne: { id, transit }`) : l'affichage ne dépend pas d'une relecture. Si une variété est modifiée ailleurs entre « Ajouter » et « Enregistrer », la carte l'ignore (limite acceptée).
- **Partir d'une variété** copie aussi ses particularités (profondeur, durée de germination, infos…) : les corriger avant de créer si la nouvelle variété diffère.
- `ORIGINE_PRODUCTION` doit correspondre exactement à un choix de la colonne `Origine`.
- **`Note_attente` doit être une colonne de données** (pas une formule).
- **Renommage global** (`modele` → `espece`, `semisGpt` → `ouSemer`) : Remplacer dans les fichiers, casse respectée, dans l'ordre `MODELE`, `Modele`, `modele` ; les textes accentués (« Modèle de base ») ne bougent pas.
- **Messages de la console sans gravité** : « Erreur de sécurité … file:/// » (Live Server), « accès partitionné à un cookie ou au stockage » (Firefox), messages RPC de Grist.

## 6. Procédure de passage en prod (checklist)

1. Sauvegarder les fichiers prod actuels de tous les outils concernés et le document de prod.
2. Aligner la structure Grist de prod sur celle de test (section 2) : `Semis_profondeur` en Texte, `Ou_semer`, `Varietes.A_reproduire`, `Nb_sachets` numérique, `Nb_plants`, `Type_plant` avec ses choix, `Etiq_en_attente` et `Note_attente` en colonnes de données. La table `Especes` n'est plus nécessaire : la renommer `Especes_ancien` en prod **après** avoir poussé le nouveau code (l'ancien code la lit encore), puis la supprimer quand tout va bien.
3. Vérifier que `scriptcommun.js` (avec `enListeChoix`, `entierOuNull`, `aller`) et `styles_communs.css` (avec `.page`, `.reserve`, `.texte--info`, `.groupe` sans marge) sont à jour en prod. Commun d'abord.
4. Pousser **À gérer d'abord** (ou en même temps) : sa règle « plante mère sans emplacement toujours dans À contrôler » est ce qui rattrape les plantes mères ajoutées ici sans ligne `Semis`. Puis copier `achatrepro.html`, `achatrepro.js` et `achatrepro.css`, **supprimer `achatrepro_textes.js`** de la prod, puis (si l'outil d'étiquettes a changé) copier aussi ses fichiers : le contrat les lie. Vérifier l'URL du widget dans Grist.
5. Tester : une série de 3 cartes (un sachet, une plante mère, une ligne d'étiquettes avec dons) puis Enregistrer (Millesimes, **pas de ligne Semis pour la plante mère**, `A_reproduire` décoché, ligne d'étiquettes vidée ou supprimée, un seul Ctrl+Z pour tout défaire) ; la plante mère apparaît ensuite dans « À contrôler » d'À gérer sans lieu, et « Encore là » + lieu crée sa ligne `Semis` ; l'alerte « existe déjà » (année en cours, autre année, plante mère) ; ✕ qui retire une carte (la ligne d'étiquettes revient dans le menu) ; entre deux cartes d'achat, origine vide et Nb saisons à `or.` ; décocher « Issu de mes étiquettes » vide le formulaire ; la section Variété (Afficher / Masquer, « ➕ Nouvelle variété » de l'en-tête, « Partir d'une variété », ligne bleue de doublon, création puis section refermée et retour au millésime) ; « Issu de mes étiquettes » (ligne de transit, vrai semis, plante mère avec changement d'année, ligne sans variété) ; des saisies non numériques dans chaque champ ; l'ajout d'une origine et d'une info (puis supprimer les valeurs de test) ; chaque menu et chaque champ de recherche.
6. Supprimer les lignes de test dans Grist.

## 7. Reste à faire / idées

Idée (non décidée) :
- [ ] **Doublons de plante mère** : l'alerte « existe déjà » compare l'année du **millésime** (surtout l'année où tu ajoutes la plante), pas l'année de plantation. Un oubli (« j'ai déjà cette lavande ») n'est pas vu si les années diffèrent. Piste : une ligne bleue « cette variété a déjà une plante mère (plantée en AAAA, n plants) », quelle que soit l'année, en information seulement. À faire si l'oubli arrive.

Décidé, pour ne pas y revenir :
- Graines à identifier : l'origine n'est jamais devinée ; en série elle reste celle de la carte précédente, et aucune valeur par défaut (type `Monjardin`) pour la première carte (voulu, 02/12).
- Rapprochements avec le commun (`ajouterChoixColonne`, `existeDeja`, `sansVides`, classes `.badge`, `.champ--vide`) : ils restent ici tant qu'un seul outil s'en sert ; suivi dans `Memo/reste_a_faire.md`. Les deux façons de retenir le menu ouvert (Achat-repro, À gérer) restent acceptées (mémo).
- Abandonné : fusionner la quantité dans un millésime existant (deux sachets = deux lignes, le second va à la boîte à dons).
- Abandonné : plusieurs origines par millésime (une seule, décision du 25/10/2026).
- Abandonné : créer l'espèce automatiquement à la création d'une variété ; panneau « Nouvelle espèce » (retiré le 25/11) ; table `Especes` (retirée le 02/12, remplacée par « partir d'une variété »).
- Abandonné : alerte de doublon qui regarde aussi les cartes de la liste (« j'ai les sachets en main », 28/11, confirmé à l'audit).
- Abandonné : retirer toute la saisie des plantes mères d'Achat-repro (les plantes mères **achetées** passent par ici) ; seul l'emplacement a été confié à À gérer. Déplacer la transformation « semis → plante mère » dans À gérer n'allégeait pas cet outil (il n'a pas de fonction équivalente) ; À gérer l'a pourtant ajoutée le 28/11 (« Devenir plante mère »).
- Abandonné : retirer aussi la ligne bleue de doublon de variété (02/12) : c'est le seul avertissement avant un doublon, pour une vingtaine de lignes gagnées.

Clos :
- Refonte poussée en prod, À gérer en premier.
- Décocher `A_reproduire` seulement pour certaines origines (toujours décoché).
- Écart de Nb saisons entre l'étiquette et le millésime d'une plante mère (corrigé le 25/11).
- Composants Vue (remplacés par des zones et des fonctions, 26/11).
- Onglets, case « Enchaîner », messages par panneau, blocage au doublon de millésime (28/11).
- Nb saisons et origine hérités d'une carte à l'autre (audit du 28/11).
- Emplacement et ligne `Semis` des plantes mères, deux envois (28/11 : confiés à À gérer, un seul envoi).
- Table `Especes` : retirée du code, renommée puis supprimée dans Grist (02/12), avec la faute `Date_creaction` et le doublon des listes de choix Famille / Infos entre `Especes` et `Varietes` (`Millesimes` n'en avait pas).
- `especeDepuisLigne` et `appliquerEspece` renommées `varieteDepuisLigne` et `appliquerVariete` (02/12).
- Doublon de variété : blocage « Créer quand même » / « Annuler » remplacé par une information (02/12).
- Section Variété refermée automatiquement après la création d'une variété (02/12).

### Sachets de mélange
Décidé le 25/11 : un sachet de mélange de variétés = **une variété « Espèce - Mélange »** (ex. « Tournesol - Mélange », contenu décrit dans la Description) avec un seul millésime par sachet ; les variétés contenues restent dans `Varietes` sans sachet ; à la récolte, millésime « Monjardin » sur la variété reconnue, sinon sur le mélange. La case `Millesimes.Melange` a été supprimée le 26/11 : Achat-repro ne l'utilisait pas.

## 8. Refontes des 25, 26 et 28/11 et du 02/12/2026

**25/11, « sans Ferrari »** (alignement sur le mémo, étapes testées une à une) :
1. `creerMillesime` : plus de relecture de la ligne d'étiquettes (champ `transit` calculé au chargement, `actionLigneEtiquettes`) ni d'annulation du millésime si le second envoi échoue ; `TEXTES.suiteEchouee` dit quoi vérifier (retiré le 28/11, étape 28).
2. Doublon du millésime : contrôle au clic seulement (remplacé le 28/11, étape 17).
3. Nombres en champs texte avec contrôle entier ; `donSachets` et `nbPlants` passent par `entierOuNull` ; tutoiement des bandeaux.
4. `achatrepro_textes.js` supprimé ; `semisGpt` renommé `ouSemer`.
5. `modele(s)` renommé `espece(s)`.
7. Panneau « Nouvelle espèce » retiré (`creerEspece`, `reinitialiserEspece`, `allerCreerEspece`, `doublonsEspece`, `especeCreee`, onglet et section HTML).
8. Allègements : plus de lecture ni d'écriture des choix de `Especes` (`ajouterInfo` n'écrit que dans `Varietes.Infos`) ; une seule liste `optionsAttente` ; bandeau « graines à identifier » réduit à `{ nb }`.
9. `saisonsPourLigne(l, anneeRef)` : le Nb saisons d'une plante mère se compte jusqu'à l'année du millésime saisi, recalculé par un `watch`.

**26/11, une seule mécanique** (même structure qu'À gérer, aucun composant) :
10. `champs-culture` remis directement dans le panneau Variété (`MOIS_VALEURS`, `ajouterInfo`).
11. `ajout-choix` remplacé par `etat.ajout` et `ouvrirAjout` / `annulerAjout` / `validerAjout`.
12. `choix-unique` remplacé par des menus écrits dans le HTML (`etat.menuOuvert`, `basculerMenu`, `choisir`, `libelleDe`) ; les choix vides sont ignorés au chargement (`sansVides`).
13. `choix-recherche` remplacé par `etat.recherches`, `chercher` et les fonctions `…Recherche`.
14. `choix-multiple` remplacé par des `v-for` (`basculerDans`, `ajouterDans`).
15. Découpage en zones Vue partageant `etat`, chacune avec son `return`.

**28/11, page « comme Semis réalisés »** (étapes testées une à une) :
16. Alerte « existe déjà » en direct : `etat.millesimesExistants`, `chargerMillesimes`, valeur calculée `millesimesMemeAnnee` (variété + année + nature), ligne bleue dans le HTML.
17. Blocage au doublon retiré : `trouverDoublonsMillesime`, `etat.doublonsMillesime`, `doublonMillesimeMasque`, le `watch` qui les effaçait, `creerMillesime(forcer)`, `TEXTES.detectionImpossible`, l'encart « Créer quand même » du millésime.
18. Messages dans l'en-tête : `etat.succes` / `etat.erreur` (texte), `dire(texte, erreur)` ; plus de `etat.message`, `panneauMessage` ni de paramètre `panneau`.
19. Case « Enchaîner automatiquement » retirée (`etat.chaine`) : l'enchaînement variété → millésime est toujours actif.
20. Onglets remplacés par une section Variété repliable (`etat.varieteOuverte`, `ouvrirVariete`, `aller`) ; navigation de l'en-tête « ➕ Nouvelle variété » / « Nouveau millésime ».
21. Section Variété remontée en haut de la page ; `<main class="page">`.
22. Ménage : `afficherMessage` et les deux `<p>` `panneauMessage` de la zone Variété retirés (restes de l'étape 18).
23. « Ajouter à la liste » : `etat.aEnregistrer`, `ajouterALaListe`, `viderSaisieMillesime`, `retirerDeLaListe`, zone `#appEnCours` (cartes), statut « Non sauvegardé (n) / À jour », bouton « En cours (n) » ; `optionsAttente` exclut les lignes déjà prises.
24. « Enregistrer » (`enregistrerTout`) : deux envois pour toute la liste (réduits à un le même jour, étape 28) ; `creerMillesime`, `TEXTES.millesimeCree` retirés ; `TEXTES.millesimesEnregistres`.
25. Présentation de la section Variété : première ligne « Modèle de base » (libellé + champ à gauche) et « Réinitialiser » à droite sous « Masquer » ; écarts par `<div class="groupe">` (titre, première ligne).
26. Audit : `viderSaisieMillesime` remet le Nb saisons à `or.` et ne garde l'origine qu'en mode « Issu de mes étiquettes ».
27. Audit : décocher « Issu de mes étiquettes » vide le formulaire (`viderSaisieMillesime` dans le `watch` de `etat.issuEtiquettes`).
28. Plantes mères, étape 1 : `enregistrerTout` réécrit en **un seul envoi** (millésimes, `A_reproduire`, lignes d'étiquettes) ; plus de ligne `Semis` de plante mère (c'est À gérer qui la crée) ; `ids` / `retValues` et `TEXTES.suiteEchouee` retirés.
29. Plantes mères, étape 2 : champ « Emplacement(s) » retiré (HTML et carte « À enregistrer »), avec `etat.lieux`, `etat.recherches['m-lieux']`, `lieuxProposes`, `lieux` dans `millesimeVide` / `viderSaisieMillesime` / `ajouterALaListe` / le `watch` de `planteMere`, `TEXTES.lieuxObligatoires`, `aucunChoixLieux`, `lieuxNonCharges`, la lecture de `Semis.Ou` dans `demarrer`, et `basculerDans` / `ajouterDans` / `lieuxProposes` du `return` de `#appMillesime`.
30. Côté À gérer, le même jour : `meresAControler(lieux)` affiche toujours les plantes mères sans emplacement connu (voir `a_gerer_notes.md`).

**02/12, la table `Especes` disparaît** (étapes testées une à une) :
31. Le menu « Modèle de base » lit les variétés : `chargerVarietes` ajoute `...varieteDepuisLigne(v)` à chaque ligne ; le `watch` de `etat.varieteBase` cherche dans `etat.varietes` ; `optionsEspeces` supprimée, `resultatsEspece` renommée `resultatsBase` (elle lit `optionsVarietes`) ; libellés « Partir d'une variété » et « Chercher une variété… » dans le HTML.
32. Code retiré : `TABLE_ESPECES`, `etat.especes`, `chargerEspeces` et son appel dans `demarrer`. Dans Grist, la table est renommée puis supprimée.
33. Fonctions renommées : `especeDepuisLigne` → `varieteDepuisLigne`, `appliquerEspece` → `appliquerVariete`. Plus aucun `espece` dans le code d'Achat-repro.

**02/12, section Variété** (étapes testées) :
34. Doublon de variété en simple information : `creerVariete(forcer)` devient `creerVariete()` (plus de blocage), `etat.doublonVarieteMasque` et le `watch` qui le remettait à faux supprimés, encart « Créer quand même / Annuler » remplacé par une ligne bleue `texte--info` (`doublonsVariete` est gardée).
35. La section Variété se referme après la création d'une variété (`etat.varieteOuverte = false` dans `creerVariete`, avant le retour au millésime).
36. « Section Variété passée en <section class="formulaire"> (espace sous le titre). Bouton Réinitialiser du Millésime déplacé sur la ligne « Issu de mes étiquettes ».

## 9. Si tu veux un widget plus petit

Ce ne sont plus des nettoyages mais des décisions :
- retirer le trajet « Graines à identifier » (`parcoursLigne`, `allerCreerVariete`, un bandeau), si tu l'utilises peu ;
- la ligne bleue de doublon de variété (`doublonsVariete`, une valeur calculée et une ligne de HTML) : écartée le 02/12, c'est le seul avertissement avant un doublon ;
- la saisie des plantes mères est déjà allégée (emplacement et ligne `Semis` confiés à À gérer, 28/11) ; la retirer entièrement n'est pas prévu, puisque les plantes mères achetées passent par ici.