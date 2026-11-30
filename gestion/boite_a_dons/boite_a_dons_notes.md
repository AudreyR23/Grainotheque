# Boîte à dons (Grainothèque Grist)

> Refaite en Vue le 29/11/2026 (page publique et générateur), aux conventions des autres outils.
> 30/11 : descriptions retirées (droits d'auteur : textes copiés de sites de semenciers) ; section « Demande reçue » ajoutée au générateur (retrait du stock).

Page publique consultable par lien, sans compte Grist, pour voir les graines données et indiquer lesquelles on veut. Elle lit un fichier `dons.json` produit par un widget Grist, qui sert aussi à retirer du stock les sachets demandés.

## 1. Vue d'ensemble

```
Grist (Millesimes.Don)
   │  widget « générateur » :
   │    Demande reçue : coller le message → Lire → Retirer du stock (Don baisse)
   │    Publier : Générer → Télécharger dons.json
   ▼
dons.json ──(dépôt manuel sur GitHub)──► GitHub Pages
                                            │
                                            ▼
                             boite_a_dons.html (page publique)
                                            │
                       message copié ◄──────┘ (envoyé par le canal habituel)
```

- La page publique **ne parle jamais à Grist** (pas de plugin Grist). Seul `dons.json` est exposé.
- Le dépôt GitHub est public, donc `dons.json` l'est aussi.
- Aucune coordonnée personnelle dans le code : les gens te contactent par le canal où ils te connaissent.

## 2. Fichiers

| Fichier | Rôle |
|---|---|
| `gestion/boite_a_dons/boite_a_dons.html` / `.js` | Page publique (Vue, zones `#appEntete`, `#appListe`, `#appBarre`, `#appPanneau`) |
| `gestion/boite_a_dons/boite_a_dons.css` | Seulement la barre fixe du bas (`.barre`) et la place laissée en bas de page. Le reste vient de `styles_communs.css`. |
| `gestion/boite_a_dons/dons.json` | Données publiées, à côté du HTML |
| `gestion/boite_a_dons/generateur_dons/generateur_dons.html` / `.js` / `.css` | Widget Grist (accès complet), zones `#appEntete`, `#appDemande`, `#appGenerateur`. Le CSS ne règle que la hauteur et la police de l'aperçu (`#apercu`). |

Chemins : la page charge `../../script/scriptcommun.js` et `../../styles/styles_communs.css` ; le générateur, un niveau plus bas, `../../../…`. GitHub Pages publie tout le dépôt (vérifié le 29/11).

Scripts de la page : Vue, commun, outil (pas de plugin Grist). Scripts du générateur : plugin Grist, Vue, commun, outil.

## 3. Format de `dons.json` (depuis le 30/11)

```json
{
  "genere_le": "2026-11-30T13:10:12.636Z",
  "varietes": [
    {
      "id": 104,
      "nom": "Agapanthe",
      "variete": "Bleue",
      "type": "🌼 Fleurs",
      "famille": ["Florales"],
      "exposition": "☀️",
      "arrosage": "💧💧",
      "nature_du_sol": ["tout"],
      "qualite_du_sol": ["drainé", "riche"],
      "ou_cultiver": ["PT"],
      "infos": [],
      "semis_sous_abris": ["Jan", "Fév", "Déc"],
      "semis_pleine_terre": ["Sep", "Oct", "Nov"],
      "recolte_floraison": [],
      "semis_profondeur": "0.5",
      "duree_germ": 21,
      "temp_germ": "18°",
      "sachets": 9
    }
  ]
}
```

- Une entrée par variété ayant au moins un millésime avec `Don > 0`. `sachets` = somme des `Don` de ses millésimes.
- Le générateur retire le `'L'` des ChoiceList (`listeChoix`), les doublons dans les listes et les espaces autour des textes (`listeNette`, `texteNet`).
- Ne sont **pas** publiés : `description` (30/11, droits d'auteur), `millesimes` et `conservation` (29/11), `annee`, `origine`.
- Les mois sont les valeurs de Grist (`Jui` = juin, `Aou` = août) ; la page les lit avec `numeroMois`.

## 4. Fonctionnalités de la page publique

- **Cartes** : nom, variété en gris, pastille bleue « N sachets ». Liseré orange (`carte--etape`) quand la variété est choisie.
- **Fiche** : bouton « Voir la fiche / Masquer la fiche » (`etat.fichesOuvertes` + `basculerDans`), plusieurs fiches ouvertes possibles. Blocs *Culture* (type, famille, exposition, arrosage, où cultiver, nature et qualité du sol, infos) et *Semis & germination* (semis sous abri, pleine terre, récolte, profondeur, durée et T° de germination), en grille 2 colonnes. Un champ vide n'est pas affiché.
- **Filtres dans l'en-tête** (ils se combinent) :
  - recherche sur nom et variété, sans accents ni majuscules, plusieurs mots dans n'importe quel ordre (`normaliser` au chargement + `correspondRecherche`) ;
  - menu « À semer en » (bouton + liste, `tous les mois` ou un mois) : le mois doit figurer en semis sous abri ou en pleine terre (`moisSemis` préparé au chargement) ;
  - pastilles de type avec le nombre de variétés (compté sur la liste complète) et « Tous ».
  - Après un changement de filtre, la page remonte au début de la liste (`aller('appListe')` dans `Vue.nextTick`).
- **Statut** : « n variétés disponibles · type · à semer en mois · mis à jour le JJ/MM/AAAA ».
- **Sélection** : « J'en veux », puis `− n +` (« + » grisé au maximum disponible). Barre fixe en bas : « Ma sélection : n sachets · n variétés » + « Voir ma sélection ». La sélection est gardée quand les filtres changent.
- **Panneau « Ma sélection »** (classes `confirmation`) : liste triée (noms par `libelle` : « Agastache - A fleurs blanches »), champ prénom, message prérédigé refait à l'ouverture et quand le prénom change (une retouche à la main est alors perdue), « Copier le message », « Partager » (seulement si `navigator.share` existe, en pratique sur téléphone), « Fermer ». « Message copié. » s'affiche dans le panneau (le panneau recouvre l'en-tête) ; en cas d'échec, « Copie impossible… » jusqu'au prochain clic.
- **Lignes du message** : `- Nom - Variété : n sachets (n°id)` (`TEXTES.ligneDemande(id, nom, n)`). Le numéro sert au générateur à retrouver la variété : ne pas changer ce format sans changer `lignesDuMessage` dans le générateur.
- **Mémorisation** (`localStorage`, clé `boite_a_dons`, permis ici car la page est hors de Grist) : sélection et prénom. Au chargement, les variétés absentes de `dons.json` sont retirées et les quantités ramenées au disponible. Sans stockage (navigation privée), la page marche sans mémoriser. L'ancienne clé `boite_a_dons_selection` n'est plus lue.

## 5. Choix techniques

- **Page statique + JSON** plutôt qu'un document Grist partagé : confidentialité naturelle, rapide sur mobile, pas de compte.
- **Publication manuelle** (dépôt du JSON sur GitHub) plutôt qu'automatique : pas de jeton GitHub stocké dans un widget.
- **Pas de réservation partagée** : la page ne peut pas retirer des sachets pour les autres visiteurs (pas de serveur). C'est toi qui retires les sachets demandés, dans le générateur, puis qui republies. Choix du 30/11 : **décompte direct** (option A), sans table de demandes ni durée de réservation ; si la personne ne vient pas, remettre les sachets à la main dans `Millesimes.Don`.
- **Demande par message copié** : pas de serveur, pas de formulaire externe, aucune coordonnée dans le code. Les prénoms ne sont pas enregistrés dans Grist.
- **Sécurité du rendu** : Vue écrit les textes avec `{{ }}`, jamais en HTML brut (page et message collé dans le générateur).
- **`fetch('./dons.json?v=' + Date.now())`** : un visiteur ne voit jamais un ancien JSON après republication.
- **Copie** : `navigator.clipboard` seulement (l'ancienne copie de secours `execCommand` est retirée, elle est dépréciée).
- **Pas de statut « Non sauvegardé »** : rien n'est écrit dans Grist depuis la page.
- **Pas de photos** : les pièces jointes Grist ne sont pas accessibles sans compte.
- **Pas de descriptions** (30/11) : elles étaient copiées de sites de semenciers. Elles restent dans Grist (privé). Les anciennes versions de `dons.json` qui les contenaient sont encore dans l'historique Git du dépôt public.

## 6. Structure de `boite_a_dons.js`

| Section | Contenu |
|---|---|
| `etat` | `charge`, `message`, `miseAJour`, `nbTotal`, `types`, `recherche`, `type`, `mois`, `listeMoisOuverte`, `affichees`, `fichesOuvertes`, `selection` (`{ id: n }`), `prenom`, `panneauOuvert`, `texteMessage`, `copie`, `erreurCopie` |
| `TEXTES` | erreurs de chargement, phrases du message (`ligneDemande` avec le numéro), copie |
| Données | `varietes`, `varietesParId`, `preparerVariete` (ajoute `recherche` et `moisSemis`), `compterTypes` |
| Filtres | `recalculerListe`, `basculerMois`, `choisirMois`, fermeture du menu par un clic ailleurs |
| Sélection | `changerQuantite`, `nbVarietesChoisies`, `nbSachetsChoisis` |
| Panneau | `lignesSelection`, `construireMessage`, `ouvrirPanneau`, `copierMessage`, `peutPartager`, `partagerMessage` |
| Mémorisation | `CLE_STOCKAGE`, `sauvegarder`, `restaurer` |
| Démarrage | `charger` (dons.json → préparation → `restaurer` → `recalculerListe`), zones Vue, trois `watch` (filtres ; sélection + prénom → `sauvegarder` ; prénom → message) |

Fonctions du commun utilisées : `normaliser`, `correspondRecherche`, `numeroMois`, `LISTE_MOIS`, `libelle`, `pluriel`, `dateAffichee`, `aller`, `basculerDans`, `creerMessageTemporaire`, `effacerAuClic`.

## 7. Générateur (`generateur_dons.js`)

### État et lecture
- `etat` : `enCours`, `genereA`, `message`, `erreur`, `succes`, `json`, `lien`, `nbVarietes`, `nbSachets`, `texteDemande`, `lignesDemande`, `demandeLue`.
- En-tête : statut « Prêt » / « Lecture des données… » / « ✓ Généré à HH:MM » ; messages `message` (chargement, colonnes manquantes), `erreur` (échec du retrait, effacée au clic), `succes` (4 s).
- `chargerTables()` : `fetchTable` de `Varietes` et `Millesimes` → `tableEnLignes`, ou `null` + message si une colonne de `COLONNES_VARIETES` / `COLONNES_MILLESIMES` manque (`colonnesAbsentes`). Sert à la demande et à la génération.
- `COLONNES_MILLESIMES` : `NomVariete`, `Don`, `Millesime`, `Nb_saisons_manuel`.
- `sachetsEnDon(millesimes)` : id de variété → total des `Don`.

### Section « 📩 Demande reçue » (`#appDemande`)
- Champ où coller le message reçu. « Lire la demande » (`lireDemande`) ne lit que les lignes qui commencent par « - » (`lignesDuMessage` : numéro `(n°id)` en fin de ligne et `: n sachet`). Bonjour, Merci… sont ignorés.
- Une carte par ligne, avec un code `cas` (le HTML écrit la phrase) :
  - `ok` (carte orange) : « n sachets demandés sur n en don » ;
  - `trop` : plus de sachets demandés que de sachets en don ;
  - `sansDon` : la variété n'a plus de don (ou numéro inconnu) ;
  - `doublon` : variété déjà demandée plus haut dans le message ;
  - `illisible` : numéro ou nombre de sachets introuvable (message retouché, ancien message sans numéro).
- Modifier le texte collé efface la lecture (`watch` sur `texteDemande`) : il faut relire.
- **Ordre de retrait** (`retraitsPour`, calculé à la lecture) : du plus ancien millésime au plus récent ; `rangAnciennete` met d'abord les « or. » et les millésimes sans date, puis trie par date (puis par id).
- **« Retirer n sachets du stock »** (`retirerDuStock`) : seulement les lignes `ok` (« Les lignes en rouge ne seront pas retirées »). Pour une ligne `trop`, corriger le chiffre dans le texte collé et relire. **Un seul envoi** `BulkUpdateRecord` sur `Millesimes.Don` (un seul Ctrl+Z) ; un `Don` qui tombe à 0 est vidé (`null`). Pas de relecture avant écriture. Puis : message de succès, champ vidé, JSON régénéré (`generer`).

### Section « 📤 Publier » (`#appGenerateur`)
- `generer` : total des `Don` par variété → JSON trié par nom. Les noms de colonnes Grist ne sont écrits que là.
- Téléchargement : lien `<a :href="etat.lien" download="dons.json">` (adresse `URL.createObjectURL`, libérée à la génération suivante).

## 8. Routines

### Quand je reçois une demande
1. Widget générateur → coller le message dans « Demande reçue » → **Lire la demande**.
2. Vérifier les cartes ; corriger le texte collé si une ligne est en rouge, puis relire.
3. **Retirer n sachets du stock** : `Don` baisse, le JSON est régénéré.
4. Publier (ci-dessous, à partir de l'étape 2).
5. Si la personne ne vient pas : remettre les sachets dans `Millesimes.Don` à la main (ou Ctrl+Z tout de suite), puis republier.

### Publier
1. Widget générateur (prod) → **Générer** (déjà fait après un retrait), vérifier le résumé.
2. **Télécharger dons.json**.
3. Remplacer `gestion/boite_a_dons/dons.json` sur `main`, commit, push.
4. Attendre 1 à 2 minutes, recharger la page publique (Ctrl+Maj+R).

## 9. Dev / prod

- En dev, la page tourne sous Live Server (adresse différente de GitHub Pages) : le `localStorage` de dev est séparé de celui de la page publique.
- Le widget Grist de publication pointe vers l'URL **prod** de `generateur_dons.html`, avec accès complet.
- Le lien à partager est celui de `boite_a_dons.html`.
- Mise en prod : commun d'abord (`basculerDans` y est depuis le 29/11, Achat-repro l'utilise aussi), puis page, générateur, et un `dons.json` régénéré **au nouveau format** (une page neuve avec un ancien `dons.json` afficherait « undefined sachets »).

## 10. Confidentialité et sécurité

- `dons.json` est public : il ne contient que les variétés en don et les champs du §3.
- Vérifier avant publication qu'aucune variété de test n'a un `Don` > 0 (« GRaines de pimthe », 29/11).
- La page publique n'a aucun accès à Grist ; la sélection et le prénom restent dans le navigateur du visiteur.
- Le message collé ne peut changer que `Don`, dans la limite du disponible, et seulement après vérification des cartes (Ctrl+Z possible).
- Le vrai point sensible est commun à tous les widgets : ils ont l'accès complet au document et leur code est sur GitHub. Double authentification sur le compte GitHub ; Vue chargé depuis unpkg (version figée) ; copie du document Grist de temps en temps.
- Les anciennes versions de `dons.json` (avec descriptions) restent dans l'historique Git public. Les retirer demanderait de réécrire l'historique (à traiter à part si besoin).

## 11. Limites connues

- Entre la réception d'un message et la republication, quelqu'un d'autre peut demander les mêmes sachets.
- Si la personne ne vient pas, les sachets sont à remettre à la main.
- Un message retouché (numéro effacé, quantité changée) donne des lignes en rouge, à corriger dans le texte collé.
- Les quantités se modifient sur les cartes de la page, pas dans le panneau. Pas de « Tout vider ».
- Les nombres des pastilles de type ne tiennent pas compte de la recherche ni du mois.
- Le filtre mois ne regarde que le mois choisi.
- Aucune notification : tu ne sais qu'une demande existe que quand la personne t'écrit.

## 12. Idées

- [ ] Afficher les mois en clair dans la fiche (« Juin » au lieu de « Jui ») avec `LISTE_MOIS`.
- [ ] Ajustements de style dans `boite_a_dons.css` (police du `<textarea>`, curseur des pastilles de type…).
- [ ] Copie locale de `vue.global.prod.js` dans le dépôt, pour tous les outils (discussion à part).