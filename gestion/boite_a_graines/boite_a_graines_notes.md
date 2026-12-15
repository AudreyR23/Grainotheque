# Boîte à graines (`gestion/boite_a_graines`)

> En prod · mis à jour le 06/12/2026

## Rôle

Page publique, ouverte par un lien sans compte Grist, pour voir les graines que je donne et en demander : on choisit des sachets, puis on copie un message qu'on m'envoie par le canal habituel. Surtout sur téléphone, PC aussi. Elle ne lit que `dons.json`. Un widget Grist, le **générateur**, produit ce fichier à partir de `Varietes` et `Millesimes`, et retire du stock (`Millesimes.Don`) les sachets d'une demande reçue.

## Fichiers et données

- **Page publique** : `boite_a_graines.html`, `boite_a_graines.js`, `boite_a_graines.css` + commun. Hors de Grist : pas de plugin Grist. CSS propre : le bas de page fixe (`.bas-de-page`) et la place laissée sous la dernière carte (`body { padding-bottom: 80px; }`).
- **`dons.json`** : à côté du HTML, dans `gestion/boite_a_graines/`, remplacé à la main sur `main` à chaque publication. Le dépôt est public, donc ce fichier aussi.
- **Lien à partager** : `…github.io/grainotheque/graines/`. C'est `graines/index.html`, à la racine du dépôt, qui renvoie vers `gestion/boite_a_graines/boite_a_graines.html` (l'adresse complète marche aussi).
- **Générateur** : `generateur_dons/generateur_dons.html`, `.js`, `.css` + commun (un `../` de plus). Widget Grist avec accès complet, aucune colonne à associer : il lit les tables par `fetchTable`. Le widget de prod pointe vers `…/gestion/boite_a_graines/generateur_dons/generateur_dons.html`. CSS propre : l'aperçu `#apercu` (haut de 55vh, police à chasse fixe de 12 px).
- **Colonnes lues et vérifiées par le générateur** (`COLONNES_VARIETES`, `COLONNES_MILLESIMES`) :
  - `Varietes` : `Nom`, `Variete`, `Type`, `Exposition`, `Arrosage`, `Semis_sous_abris`, `Semis_pleine_terre`, `Recolte_floraison`, `Croisement` (Choix ; le texte est la fin de la phrase affichée, ex. « courges maxima ») ;
  - `Millesimes` : `NomVariete`, `Don`, `Millesime`, `Nb_saisons_manuel`.

  Une colonne absente : « Colonnes introuvables : … », et rien n'est lu ni généré.

- **Colonne écrite** : `Millesimes.Don` (données), par « Retirer du stock ».
- **Format de `dons.json`** :

  ```json
  {
    "genere_le": "2026-11-30T13:10:12.636Z",
    "varietes": [
      {
        "id": 104,
        "nom": "Agapanthe",
        "variete": "Bleue",
        "type": "🌼 Fleurs",
        "exposition": "☀️",
        "arrosage": "💧💧",
        "semis_sous_abris": ["Jan", "Fév", "Déc"],
        "semis_pleine_terre": ["Sep", "Oct", "Nov"],
        "recolte_floraison": [],
        "croisement": "courges maxima",
        "sachets": 9
      }
    ]
  }
  ```

  - Une entrée par variété qui a au moins un millésime avec `Don` > 0 ; `sachets` = somme de ses `Don`. Variétés triées par nom.
  - `genere_le` : date et heure du clic sur **Générer**. Elle ne change que là : un fichier modifié à la main garde l'ancienne date. La page l'affiche (« mis à jour le ») et s'en sert pour savoir si le fichier a été republié.
  - Listes sans le `'L'` de Grist, sans doublons ; textes sans espaces autour (`listeNette`, `texteNet`).
  - Mois : valeurs des listes de choix de Grist (`Jui` = juin, `Aou` = août).
  - croisement : groupe de Varietes.Croisement, seulement si au moins un sachet en don vient de mes graines (millésime qui n'est pas « or. ») ; sinon "".

## Fonctionnalités

### Page publique

**En-tête** (`#appEntete`) : « 📦 Boîte à graines » et statut « n variétés disponibles · type · à semer en mois · mis à jour le JJ/MM/AAAA » (date de génération du fichier). Messages : erreur de chargement (rouge) ; « La liste a été mise à jour : ta sélection a été vidée. Refais-la si besoin. » (bleu, jusqu'au clic suivant). Filtres, qui se combinent :

- recherche sur le nom et la variété (accents et majuscules ignorés, plusieurs mots dans n'importe quel ordre) ;
- menu « À semer en » : « tous les mois » ou un mois ; le mois doit figurer en semis sous abri **ou** en pleine terre ;
- pastilles de type avec leur nombre de variétés (compté sur la liste complète) et « Tous (n) ».

Un changement de filtre remonte au début de la liste. Aucun résultat : « Aucune variété ne correspond. »

**Cartes** (`#appListe`) : nom en gras, variété en gris, pastille bleue « n sachets ». Dessous, une ligne de boutons-pastilles :

- « Voir la fiche » / « Masquer la fiche » (plusieurs fiches ouvertes à la fois) ;
- Si croisement est rempli, phrase rouge en tête : « ⚠ Peut s'être croisée avec d'autres … La plante peut être différente. »
- « J'en veux » (bleue), qui devient `−` n `+` « sur n disponibles » ; le `+` se grise au maximum. Une carte choisie a un liseré orange.

**Fiche** : _Culture_ (type, exposition, arrosage) et _Semis & germination_ (semis sous abri, semis pleine terre, récolte), en grille de 2 colonnes. Mois en clair et en court (« Juin », « Août »). Un champ vide n'est pas affiché.

**Bas de page** (`#appBasDePage`, fixe, seulement s'il y a une sélection) : « Ma sélection : n sachets · n variétés » + « Voir ma sélection ».

**Panneau « Ma sélection »** (`#appPanneau`) : liste triée « Nom - Variété : n sachets », champ « Ton prénom (facultatif) », message à copier (modifiable), « Copier le message », « Partager » (seulement si le navigateur sait partager, en pratique un téléphone), « Fermer ». « Message copié. » (4 s) ou « Copie impossible… » (jusqu'au clic suivant) s'affichent dans le panneau.

Le message :

```
Bonjour, ici Marie.            (sans prénom : « Bonjour, »)
Je voudrais ces graines de ta boîte à graines :
- Agapanthe - Bleue : 2 sachets (n°104)
- Basilic - Grec : 1 sachet (n°15)
Merci !
```

**Rien n'est mémorisé** (depuis le 06/12) : un rechargement de la page vide la sélection et le prénom.

**Retour sur la page** (onglet repris, téléphone rallumé, bouton « précédent ») : la page relit `dons.json`.

- Même `genere_le` : rien ne change.
- Fichier republié : liste, stocks, types et date remplacés. S'il y avait une sélection, elle est vidée, le panneau se ferme et le message bleu s'affiche.
- Fichier illisible : la page reste telle quelle (erreur dans la console seulement), nouvel essai au retour suivant.
- Si le premier chargement avait échoué, le retour sur la page le relance.

### Générateur

**En-tête** : « 📦 Générateur boîte à graines », statut « Prêt » / « Lecture des données… » / « ✓ Généré à HH:MM ». Messages : colonnes manquantes ou erreur de chargement ; échec du retrait (jusqu'au clic suivant) ; succès (4 s).

**📩 Demande reçue** (`#appDemande`) : coller le message reçu, puis « Lire la demande ». Seules les lignes qui commencent par « - » sont lues (Bonjour, Merci… sont ignorés). Une carte par ligne :

- orange : « n sachets demandés sur n en don » ;
- rouge : plus de sachets demandés que de sachets en don ; plus aucun sachet en don (ou numéro inconnu) ; variété déjà demandée plus haut dans le message ; ligne illisible (numéro ou nombre de sachets absent, ou 0).

Modifier le texte collé efface la lecture : il faut relire. Bouton « Retirer n sachets du stock » (lignes orange seulement ; « Les lignes en rouge ne seront pas retirées. » s'il y en a) → « ✓ n sachets retirés du stock. Le JSON est régénéré : télécharge-le et publie-le. », champ vidé.

**📤 Publier** (`#appGenerateur`) : « Générer », lien « Télécharger dons.json », résumé « n variétés, n sachets en don. », aperçu du JSON.

## Règles métier

- **Ordre de retrait** : du plus ancien millésime au plus récent. Les « or. » et les millésimes sans date passent en premier, puis par date, puis par id. Une demande de 2 sachets sur des millésimes à 1 + 4 + 4 vide le premier et passe le deuxième à 3.
- Un `Don` qui tombe à 0 est **vidé**.
- Seules les lignes reconnues sont retirées. Une ligne « trop » se corrige dans le texte collé (le bon chiffre), puis on relit.
- **Décompte direct, pas de réservation** : les sachets sortent du stock dès la demande reçue. Si la personne ne vient pas, remettre les sachets à la main dans `Millesimes.Don` (ou Ctrl+Z tout de suite), puis republier.
- Un sachet d'origine (« or. ») n'a jamais d'avertissement. Une variété pollinisée à la main : vider sa case Croisement dans Grist.

## Liens avec les autres outils

- **Contrats entre la page et le générateur** :
  - format des lignes du message, `- … : n sachets (n°id)` : `TEXTES.ligneDemande` (page) et `lignesDuMessage` (générateur) changent ensemble ;
  - champs de `dons.json` : écrits par `generer`, lus par `preparerVariete` et le HTML de la page. Changer d'abord le générateur, régénérer, puis la page, `croisement` ;
  - `genere_le` : écrit par `generer`, comparé par `rechargerSiChange`.
- **Achat-repro** écrit `Millesimes.Don` à la création d'un millésime (« Issu de mes étiquettes » : sachets réels − 1) : ces sachets apparaissent à la génération suivante.

## Mode d'emploi

### Quand je reçois une demande

1. Générateur → coller le message dans « Demande reçue » → **Lire la demande**.
2. Vérifier les cartes ; si une ligne est en rouge, corriger le texte collé, puis relire.
3. **Retirer n sachets du stock** : `Don` baisse et le JSON est régénéré.
4. Publier, à partir de l'étape 2 ci-dessous.
5. Si la personne ne vient pas : remettre les sachets dans `Millesimes.Don` à la main, puis republier.

### Publier

1. Générateur (prod) → **Générer** (déjà fait après un retrait), vérifier le résumé.
2. **Télécharger dons.json** (ou copier l'aperçu).
3. Sur `main`, remplacer **`gestion/boite_a_graines/dons.json`** (vérifier le chemin), commit, push.
4. Onglet **Actions** du dépôt : attendre que « pages build and deployment » soit vert (1 à 2 minutes).
5. Vérifier en ouvrant `…/gestion/boite_a_graines/dons.json?v=1` (changer le chiffre à chaque essai) : `genere_le` doit être la nouvelle date. Puis recharger la page publique (Ctrl+Maj+R).

## Choix techniques

- **Page statique + `dons.json`** plutôt qu'un document Grist partagé : pas de compte, confidentialité, rapide sur téléphone.
- **Publication manuelle** du fichier : pas de jeton GitHub dans un widget.
- **`fetch('./dons.json?v=' + Date.now())`** : un visiteur ne reçoit jamais un ancien fichier gardé en cache.
- **Statut de la page** : nombre de variétés et date du fichier. Rien n'est écrit dans Grist depuis la page : pas de « Non sauvegardé ».
- **Chargement en trois fonctions** : `lireFichier` (fetch + erreur si absent), `appliquer` (remplace variétés, `varietesParId`, `genereLe`, date, types, liste), puis `charger` (premier chargement) ou `rechargerSiChange` (retour sur la page). `genereLe` est hors de `etat` : il ne sert qu'à comparer.
- **Retour sur la page** : écouteurs `visibilitychange` (sur `document`, quand la page redevient visible) et `pageshow` avec `e.persisted` (sur `window`, page resservie par le bouton « précédent »). Hors des zones Vue, comme la fermeture du menu des mois.
- **`preparerVariete`** calcule une seule fois par lecture : `recherche` (nom + variété normalisés), `moisSousAbri`, `moisPleineTerre`, `moisRecolte` (numéros de mois, valeurs inconnues ignorées) et `moisSemis` (sous abri + pleine terre, pour le filtre).
- **Sélection** : `etat.selection = { id: n }` (une variété à 0 n'y est pas). Fiches ouvertes : `etat.fichesOuvertes` + `basculerDans`.
- **Message** refait à l'ouverture du panneau et à chaque changement du prénom (`watch`).
- **Message bleu** `etat.info` effacé au clic, dans le même `effacerAuClic` que l'erreur de copie.
- **Générateur** : `chargerTables` et `sachetsEnDon` servent à la fois à la lecture de la demande et à la génération. Les retraits sont calculés à la lecture (`retraitsPour`), puis écrits sans relecture en un seul `BulkUpdateRecord` (un seul Ctrl+Z).
- **Téléchargement** par un lien `<a download>` et `URL.createObjectURL` (libérée à la génération suivante).

## Points de vigilance

- `dons.json` est public : avant de publier, vérifier qu'aucune variété de test n'a un `Don` > 0.
- Les anciennes versions de `dons.json` (avec les descriptions copiées de sites de semenciers) restent dans l'historique Git du dépôt public.
- **Le bon fichier** : seul `gestion/boite_a_graines/dons.json` sur `main` est publié. L'ancien dossier `boite_a_dons` a été supprimé le 06/12 (un `dons.json` modifié là ne changeait rien à la page).
- **Live Server lit le `dons.json` de mon dossier** (branche `Vue`), pas celui de GitHub : un commit sur `main` ne change rien à la page de dev.
- **Live Server recharge toute la page** quand un fichier est enregistré : pour tester le retour sur la page, taper `genereLe = "ancien"` dans la console, changer d'onglet et revenir.
- Entre la réception d'un message et la republication, quelqu'un d'autre peut demander les mêmes sachets. Un onglet resté ouvert se met à jour au retour sur la page, pas pendant qu'on le regarde.
- Un rechargement (F5) vide la sélection en cours.
- Un message retouché (numéro effacé, quantité changée) donne des lignes rouges. Un message écrit avant l'ajout du numéro (n°…) est illisible.
- Une retouche à la main du message est perdue si le prénom change ensuite.
- Les quantités se changent sur les cartes, pas dans le panneau. Pas de « Tout vider » (revenir à 0 avec les `−`).
- Les nombres des pastilles de type comptent la liste complète (ni la recherche ni le mois).
- Le filtre mois ne regarde que le mois choisi.
- Une valeur de mois que `numeroMois` ne reconnaît pas (faute de frappe dans Grist) est ignorée sans message, dans la fiche et dans le filtre.
- La copie est refusée sur une adresse non sécurisée (page ouverte par l'adresse IP du PC) : message rouge, copier à la main.
- Pendant un retrait du stock, le statut du générateur affiche « Lecture des données… ».
- Les navigateurs des anciens visiteurs gardent une entrée `boite_a_dons` (ancienne mémorisation) : plus lue, sans effet.
- Aucune notification : je ne sais qu'une demande existe que quand la personne m'écrit.
- Nouvelle variété à risque : choisir son groupe dans `Varietes.Croisement` (vide = pas d'avertissement).

## Écarté (pour ne pas y revenir)

- Mémoriser la sélection et le prénom (`localStorage`, retiré le 06/12) : une demande déjà envoyée réapparaissait au rechargement et pouvait être renvoyée, donc retirée deux fois du stock.
- Vider la sélection après la copie du message : empêche de corriger avant d'envoyer, et ne règle pas l'onglet resté ouvert.
- Réservation de 15 jours (table `Demandes`) : décompte direct choisi le 30/11.
- Retrait des sachets par la page elle-même : impossible sans serveur.
- Publication automatique de `dons.json` : demanderait un jeton GitHub dans un widget.
- Retrouver la variété du message par son nom : le numéro (n°id) est plus sûr.
- Descriptions dans `dons.json` : textes copiés de sites de semenciers (droits d'auteur, 30/11).
- Famille, où cultiver, nature et qualité du sol, infos, profondeur, durée et T° de germination, conservation : plus publiés dans `dons.json`.
- Photos : les pièces jointes Grist ne sont pas accessibles sans compte.
- Copie de secours `execCommand` : dépréciée.
- Raccourcisseur d'adresse (bit.ly…) ou renommage du HTML en `index.html` : remplacés par `graines/index.html`.

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
