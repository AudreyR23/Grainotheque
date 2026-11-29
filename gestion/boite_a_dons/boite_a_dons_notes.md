# Boîte à dons (Grainothèque Grist)

> Refaite en Vue le 29/11/2026 (page publique et générateur), aux conventions des autres outils.

Page publique consultable par lien, sans compte Grist, pour voir les graines données et indiquer lesquelles on veut. Elle lit un fichier `dons.json` produit par un widget Grist.

## 1. Vue d'ensemble

```
Grist (Millesimes.Don)
   │  widget « générateur » : Générer → Télécharger dons.json
   ▼
dons.json ──(dépôt manuel sur GitHub)──► GitHub Pages
                                            │
                                            ▼
                             boite_a_dons.html (page publique)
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
| `gestion/boite_a_dons/generateur_dons/generateur_dons.html` / `.js` / `.css` | Widget Grist (accès complet). Le CSS ne règle que la hauteur et la police de l'aperçu (`#apercu`). |

Chemins : la page charge `../../script/scriptcommun.js` et `../../styles/styles_communs.css` ; le générateur, un niveau plus bas, `../../../…`. GitHub Pages publie tout le dépôt (vérifié le 29/11).

Scripts de la page : Vue, commun, outil (pas de plugin Grist). Scripts du générateur : plugin Grist, Vue, commun, outil.

## 3. Format de `dons.json` (depuis le 29/11)

```json
{
  "genere_le": "2026-11-29T13:10:12.636Z",
  "varietes": [
    {
      "id": 104,
      "nom": "Agapanthe",
      "variete": "Bleue",
      "description": "…",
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
- Plus de `millesimes` ni de `conservation` (retirés le 29/11 : non affichés, données publiques en moins). Ni `annee` ni `origine`.
- Les mois sont les valeurs de Grist (`Jui` = juin, `Aou` = août) ; la page les lit avec `numeroMois`.

## 4. Fonctionnalités de la page publique

- **Cartes** : nom, variété en gris, pastille bleue « N sachets », description. Liseré orange (`carte--etape`) quand la variété est choisie.
- **Fiche** : bouton « Voir la fiche / Masquer la fiche » (`etat.fichesOuvertes` + `basculerDans`), plusieurs fiches ouvertes possibles. Blocs *Culture* (type, famille, exposition, arrosage, où cultiver, nature et qualité du sol, infos) et *Semis & germination* (semis sous abri, pleine terre, récolte, profondeur, durée et T° de germination), en grille 2 colonnes. Un champ vide n'est pas affiché.
- **Filtres dans l'en-tête** (ils se combinent) :
  - recherche sur nom, variété et description, sans accents ni majuscules, plusieurs mots dans n'importe quel ordre (`normaliser` au chargement + `correspondRecherche`) ;
  - menu « À semer en » (bouton + liste, `tous les mois` ou un mois) : le mois doit figurer en semis sous abri ou en pleine terre (`moisSemis` préparé au chargement) ;
  - pastilles de type avec le nombre de variétés (compté sur la liste complète) et « Tous ».
  - Après un changement de filtre, la page remonte au début de la liste (`aller('appListe')` dans `Vue.nextTick`).
- **Statut** : « n variétés disponibles · type · à semer en mois · mis à jour le JJ/MM/AAAA ».
- **Sélection** : « J'en veux », puis `− n +` (« + » grisé au maximum disponible). Barre fixe en bas : « Ma sélection : n sachets · n variétés » + « Voir ma sélection ». La sélection est gardée quand les filtres changent.
- **Panneau « Ma sélection »** (classes `confirmation`) : liste triée (noms par `libelle` : « Agastache - A fleurs blanches »), champ prénom, message prérédigé refait à l'ouverture et quand le prénom change (une retouche à la main est alors perdue), « Copier le message », « Partager » (seulement si `navigator.share` existe, en pratique sur téléphone), « Fermer ». « Message copié. » s'affiche dans le panneau (le panneau recouvre l'en-tête) ; en cas d'échec, « Copie impossible… » jusqu'au prochain clic.
- **Mémorisation** (`localStorage`, clé `boite_a_dons`, permis ici car la page est hors de Grist) : sélection et prénom. Au chargement, les variétés absentes de `dons.json` sont retirées et les quantités ramenées au disponible. Sans stockage (navigation privée), la page marche sans mémoriser. L'ancienne clé `boite_a_dons_selection` n'est plus lue.

## 5. Choix techniques

- **Page statique + JSON** plutôt qu'un document Grist partagé : confidentialité naturelle, rapide sur mobile, pas de compte.
- **Publication manuelle** (dépôt du JSON sur GitHub) plutôt qu'automatique : pas de jeton GitHub stocké dans un widget.
- **Pas de réservation** : une demande n'est qu'un message. `Don` ne change pas tout seul ; tu le modifies dans Grist puis tu republies.
- **Demande par message copié** : pas de serveur, pas de formulaire externe, aucune coordonnée dans le code.
- **Sécurité du rendu** : Vue écrit les textes avec `{{ }}`, jamais en HTML brut.
- **`fetch('./dons.json?v=' + Date.now())`** : un visiteur ne voit jamais un ancien JSON après republication.
- **Copie** : `navigator.clipboard` seulement (l'ancienne copie de secours `execCommand` est retirée, elle est dépréciée).
- **Pas de statut « Non sauvegardé »** : rien n'est écrit dans Grist depuis la page.
- **Pas de photos** : les pièces jointes Grist ne sont pas accessibles sans compte.

## 6. Structure de `boite_a_dons.js`

| Section | Contenu |
|---|---|
| `etat` | `charge`, `message`, `miseAJour`, `nbTotal`, `types`, `recherche`, `type`, `mois`, `listeMoisOuverte`, `affichees`, `fichesOuvertes`, `selection` (`{ id: n }`), `prenom`, `panneauOuvert`, `texteMessage`, `copie`, `erreurCopie` |
| `TEXTES` | erreurs de chargement, phrases du message, copie |
| Données | `varietes`, `varietesParId`, `preparerVariete` (ajoute `recherche` et `moisSemis`), `compterTypes` |
| Filtres | `recalculerListe`, `basculerMois`, `choisirMois`, fermeture du menu par un clic ailleurs |
| Sélection | `changerQuantite`, `nbVarietesChoisies`, `nbSachetsChoisis` |
| Panneau | `lignesSelection`, `construireMessage`, `ouvrirPanneau`, `copierMessage`, `peutPartager`, `partagerMessage` |
| Mémorisation | `CLE_STOCKAGE`, `sauvegarder`, `restaurer` |
| Démarrage | `charger` (dons.json → préparation → `restaurer` → `recalculerListe`), zones Vue, trois `watch` (filtres ; sélection + prénom → `sauvegarder` ; prénom → message) |

Fonctions du commun utilisées : `normaliser`, `correspondRecherche`, `numeroMois`, `LISTE_MOIS`, `libelle`, `pluriel`, `dateAffichee`, `aller`, `basculerDans`, `creerMessageTemporaire`, `effacerAuClic`.

## 7. Générateur (`generateur_dons.js`)

- `etat` : `enCours`, `genereA`, `message`, `json`, `lien`, `nbVarietes`, `nbSachets`. Statut « Prêt » / « Lecture des données… » / « ✓ Généré à HH:MM ».
- `COLONNES_VARIETES`, `COLONNES_MILLESIMES` vérifiées par `colonnesAbsentes` : une colonne manquante bloque la génération (« Colonnes introuvables : … Rien n'a été généré. »).
- `generer` : `fetchTable` de `Varietes` et `Millesimes` → `tableEnLignes` → total des `Don` par variété → JSON trié par nom. Les noms de colonnes Grist ne sont écrits que là.
- Téléchargement : lien `<a :href="etat.lien" download="dons.json">` (adresse `URL.createObjectURL`, libérée à la génération suivante).

## 8. Routine de publication

À chaque modification de `Don` dans Grist :

1. Widget générateur (prod) → **Générer**, vérifier le résumé.
2. **Télécharger dons.json**.
3. Remplacer `gestion/boite_a_dons/dons.json` sur `main`, commit, push.
4. Attendre 1 à 2 minutes, recharger la page publique (Ctrl+Maj+R).

## 9. Dev / prod

- En dev, la page tourne sous Live Server (adresse différente de GitHub Pages) : le `localStorage` de dev est séparé de celui de la page publique.
- Le widget Grist de publication pointe vers l'URL **prod** de `generateur_dons.html`, avec accès complet.
- Le lien à partager est celui de `boite_a_dons.html`.
- Mise en prod : commun d'abord (`basculerDans` y est depuis le 29/11, Achat-repro l'utilise aussi), puis page, générateur, et un `dons.json` régénéré **au nouveau format** (une page neuve avec un ancien `dons.json` afficherait « undefined sachets »).

## 10. Confidentialité

- `dons.json` est public : il ne contient que les variétés en don et les champs du §3.
- Vérifier avant publication qu'aucune variété de test n'a un `Don` > 0 (« GRaines de pimthe », 29/11).

## 11. Limites connues

- Une demande n'est pas une réservation : deux personnes peuvent demander le même sachet.
- Les quantités se modifient sur les cartes, pas dans le panneau. Pas de « Tout vider ».
- Les nombres des pastilles de type ne tiennent pas compte de la recherche ni du mois.
- Le filtre mois ne regarde que le mois choisi.
- Aucune notification : tu ne sais qu'une demande existe que quand la personne t'écrit.

## 12. Idées

- [ ] Afficher les mois en clair dans la fiche (« Juin » au lieu de « Jui ») avec `LISTE_MOIS`.
- [ ] Ajustements de style dans `boite_a_dons.css` (police du `<textarea>`, curseur des pastilles de type…).