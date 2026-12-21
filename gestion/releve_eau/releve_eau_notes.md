# Relevé d'eau (`gestion/releve_eau`)

> En prod · mis à jour le 06/12/2026

## Rôle

Noter le volume d'eau qui reste dans chaque réserve : la fosse (sonde) et les cuves ou tonneaux (état ou hauteur au tuteur). Au moins un relevé par semaine, plus des relevés libres (après un arrosage, un transvasement). Sur le **Fairphone** (Android, Firefox), au jardin. Lit `Reserves` et `Releves_eau`, écrit seulement `Releves_eau` (une ligne par relevé). L'historique se consulte dans la page Grist « Eau » (voir « Mode d'emploi »).

## Fichiers et données

- CSS propre : `releve_eau.css` (la jauge, seule règle propre).
- Widget posé sur une vue de **`Reserves`**, sans filtre, accès complet. `onRecords` ne sert que de signal : l'outil relit **toutes** les lignes des deux tables par `fetchTable`, plus les choix de `Releves_eau.Etat` (`lireChoixColonnes`).
- Colonnes lues et vérifiées : `Reserves` : `Nom`, `Format`, `Capacite_L`, `Hauteur_max_cm` ; `Releves_eau` : `Date`, `Reserve`, `Hauteur_cm`, `Pourcent`, `Litres`, `Etat`, `Note`, `Volume`. Une colonne absente : alerte dans l'en-tête, rien n'est affiché.
- Colonnes écrites (données) : `Releves_eau.Date` (date **et heure**, Europe/Paris), `Reserve`, `Hauteur_cm`, `Pourcent`, `Litres`, `Etat`, `Note`.
- Tables (créées le 06/12) :
  - `Reserves` : `Nom`, `Format` (choix **Fosse**, **Cuve**), `Capacite_L`, `Hauteur_max_cm` (hauteur d'eau quand la cuve est pleine, mesurée au tuteur ; vide = pas de mesure au tuteur), `Dernier_niveau` (formule).
  - `Releves_eau` : `Date` (formule de déclenchement `NOW()` pour le formulaire Grist), `Reserve` (référence), `Hauteur_cm`, `Pourcent`, `Litres`, `Etat` (choix **Pleine**, **Pas pleine**, **Vide**), `Note`, `Volume` (formule), `Variation` (formule, non lue par l'outil).
- Formule `Releves_eau.Volume` (lue par l'outil, aussi pour les graphiques Grist) :
  ```python
  if $Reserve.Format == "Fosse":
    return $Litres
  if $Etat == "Pleine":
    return $Reserve.Capacite_L
  if $Etat == "Vide":
    return 0
  if $Hauteur_cm and $Reserve.Hauteur_max_cm:
    return round($Reserve.Capacite_L * min($Hauteur_cm / $Reserve.Hauteur_max_cm, 1))
  return None
  ```
- Formule `Releves_eau.Variation` (litres gagnés ou perdus depuis le relevé précédent de la même réserve qui a un volume ; vide si l'un des deux volumes est inconnu) :
  ```python
  precedents = [r for r in Releves_eau.lookupRecords(Reserve=$Reserve, sort_by="Date")
                if r.Date < $Date and r.Volume is not None]
  if $Volume is None or not precedents:
    return None
  return $Volume - precedents[-1].Volume
  ```
- Formule `Reserves.Dernier_niveau` (pour Grist, et pour le signal, voir « Points de vigilance ») :
  ```python
  releves = Releves_eau.lookupRecords(Reserve=$id, sort_by="Date")
  return releves[-1].Volume if releves else None
  ```

## Fonctionnalités

**En-tête** : statut, navigation « En cours (n) », « 🌊 Fosse » (nom de la réserve), « 🛢 Cuves » (s'il y en a), « Réserves ».

**À enregistrer (n)** (`#appEnCours`) : une carte orange pour la fosse (« 6 225 L · 80 % · 114 cm », note, « Coupure secteur notée ») et une par cuve (« Pas pleine · 40 cm »), avec ✕. Puis « Enregistrer » : un seul envoi, un `AddRecord` par relevé, tous à la même date-heure (celle du clic). Message « Enregistré : 2 relevés. »

**Fosse** (`#appFosse`) : champ où l'on colle la réponse de la sonde ; dès qu'il contient « Niveau: … » et « Volume: … », trois pastilles orange (L, %, cm) et, si la sonde le dit, « ⚠ La sonde signale une coupure secteur récente ». Sinon « Je ne trouve pas les lignes… ». Champ Note (facultatif). « Effacer le texte » (la note reste).

**Cuves** (`#appCuves`) : une carte par réserve qui n'est pas la fosse, avec son dernier relevé, les pastilles d'état (choix de `Releves_eau.Etat` ; un 2e clic annule) et, si `Hauteur_max_cm` est rempli, « Hauteur au tuteur … cm (pleine : 80) ». Une hauteur qui n'est pas un entier : message sous le champ, et l'enregistrement est refusé pour tout le monde.

**Réserves** (`#appReserves`) : la fosse d'abord, puis les cuves par nom. Dernier relevé (« 6 225 L (80 %) · date heure » ; cuve : « 500 L · 40 cm · Pas pleine · date heure ») et une **jauge** bleue de remplissage. Pas de jauge quand le volume est inconnu (« Pas pleine » sans hauteur).

## Règles métier

- **Fosse** : les litres et le % sont ceux de la sonde, jamais recalculés. Si le texte collé contient plusieurs relevés, c'est le **dernier** qui compte.
- **Cuve** : « Pleine » et « Vide » décident du volume ; sinon la hauteur au tuteur donne un volume proportionnel (`min(…, 1)` : jamais plus que la capacité) ; « Pas pleine » sans hauteur = volume inconnu. Une cuve à sec : choisir **Vide** (0 cm compte pour « pas de mesure »).
- État et hauteur peuvent être notés ensemble ; la formule `Volume` tranche (Pleine / Vide d'abord).
- **Transvasement** (cuve vers fosse) : deux relevés dans le même envoi (cuve « Vide », fosse après), avec une note sur celui de la fosse (« + cuve serre (1 000 L) »). La `Variation` de la fosse ne distingue pas pluie et transvasement : la note le dit.
- Coupure secteur signalée par la sonde : « Coupure secteur signalée par la sonde » ajouté à la note de la fosse (après la note tapée, séparé par « · »).
- Jauge : fosse = `Pourcent` ; cuve = `Volume` / `Capacite_L`, plafonnée à 100 %.

## Liens avec les autres outils

Aucun. La sonde (faite maison, ESP32, Bluetooth classique) est lue avec l'appli **Serial Bluetooth Terminal** ; sa réponse ressemble à :

```
Niveau: 80% (114cm)
Volume: 6 225 L
Tendance: +13 L sur 15 jours
!! Coupure secteur detectee recemment !!
```

Contrat : si le programme de la sonde change ces deux lignes (« Niveau: N% (Hcm) », « Volume: N L »), `MOTIF_NIVEAU` et `MOTIF_VOLUME` sont à adapter. Les heures en début de ligne et les autres lignes sont ignorées. La sonde ne garde pas d'historique au-delà de la quinzaine : c'est Grist qui le garde.

## Mode d'emploi

- **Relevé de la fosse** : près de la fosse, Serial Bluetooth Terminal, commande `NIVEAU`, appui long sur la réponse, Copier ; dans le widget, coller, vérifier les pastilles, Enregistrer.
- **Nouvelle cuve** : une ligne dans `Reserves` (Format **Cuve**, capacité ; `Hauteur_max_cm` si on la mesure au tuteur).
- **Mesurer `Hauteur_max_cm`** : cuve pleine jusqu'au trop-plein, tuteur posé au fond, lire au niveau de l'eau.
- **Page Grist « Eau »** (historique, sans code, 06/12) :
  - table `Reserves` (`Nom`, `Format`, `Capacite_L`, `Dernier_niveau`) : sert de sélecteur ;
  - graphique en ligne sur `Releves_eau`, **sélectionné par** `Reserves`, axe X `Date`, série `Volume`, tri `Date` croissante : la courbe de la réserve cliquée ;
  - table `Releves_eau` (journal), **sélectionnée par** `Reserves`, tri `Date` décroissante : `Date`, `Volume`, `Variation`, `Pourcent`, `Hauteur_cm`, `Etat`, `Note` ; c'est là qu'on corrige une saisie ;
  - graphique en barres sur `Reserves` (sans sélection), axe X `Nom`, série `Dernier_niveau` : l'eau disponible aujourd'hui.

## Choix techniques

- **`dateHeure` (dans l'outil) et pas `dateAffichee`** : la colonne est une date **et heure** ; `dateAffichee` lit en UTC et ferait reculer d'un jour un relevé fait entre minuit et 1 h. Date écrite : `Date.now() / 1000` (pas `dateEnSecondes`, qui donne minuit).
- Le volume d'une cuve n'est **pas recalculé** dans le JS : l'outil lit la colonne formule `Volume` (une seule source de vérité). Seul le pourcentage de la jauge est calculé (`remplissageDe`).
- Saisies en attente : `etat.texteSonde` / `etat.lecture` / `etat.noteFosse` (fosse) ; `etat.choixCuves` et `etat.hauteursCuves` (`{ id: valeur }`, objets suivis par Vue). `cartesCuves()` part de la liste des cuves, pas des clés (pas de `Number(id)` à faire). Au rechargement, une saisie pour une cuve supprimée dans Grist est retirée sans message.
- `etat.lecture` est recalculée par un `Vue.watch` sur le texte collé (`lireSonde`, motifs `g` + `matchAll`).
- Les pastilles d'état ne sont pas écrites dans le code : choix de la colonne `Etat` (`lireChoixColonnes`). Aucun choix : message dans la section Cuves.

## Points de vigilance

- **Le rafraîchissement dépend de `Reserves.Dernier_niveau`** : le widget est posé sur `Reserves`, et c'est cette formule qui change quand un relevé est ajouté (par l'outil ou par le formulaire). Supprimer `Dernier_niveau` = le widget ne se met plus à jour après un relevé (recharger la page).
- **Lecture directe de la sonde impossible** dans Firefox Android : d'où le copier-coller (voir « Écarté »).
- Un nombre laissé vide par le formulaire Grist peut valoir 0 : la formule `Volume` et l'affichage traitent `Hauteur_cm` = 0 comme « pas de mesure ».
- Tonneau bombé : volume au tuteur approché (parois supposées droites), de l'ordre de 10 % au pire.
- Une seule fosse prévue : s'il y en avait deux, seule la première (par nom) aurait la zone de collage.
- Si la sonde ajoute une espace particulière dans « 6 225 », `\s` la couvre (espaces insécables comprises).
- `Variation` relit tous les relevés de la réserve à chaque ligne : sans souci pour quelques centaines de relevés par an.

## Écarté (pour ne pas y revenir)

- **Lecture directe de la sonde par le navigateur** (Web Bluetooth / Web Serial) : Web Serial n'existe que dans Chrome (Android compris) et dans Firefox **ordinateur** depuis la version 151 (mai 2026), pas dans Firefox Android ; Chrome non voulu. À revoir seulement si Firefox Android l'ajoute.
- **Envoi automatique par la sonde** (ESP32 en Wi-Fi vers l'API Grist) : le Wi-Fi n'atteint pas la fosse.
- **Page hors de Grist avec une clé API** : inutile avec le copier-coller, et la clé donnerait accès à tout le compte.
- **Formule de conversion hauteur → litres pour la fosse** : la sonde la fait déjà.
- **Recopier tendance et comparatif de la sonde** : Grist les calcule depuis l'historique (`Variation`, page « Eau »).
- **Colonne `Motif`** (pluie, transvasement, arrosage) : la note suffit tant que les transvasements sont rares.
- **Graphique dans le widget** : la page Grist « Eau » le fait sans code.
- Boîtier relais ESP32 dans la maison : le copier-coller suffit.
- Une zone aveugle du capteur (environ 25 cm, fosse presque pleine sous-estimée, à noter dans la note du relevé).

## Reste à faire

Rien.

## Idées (non décidées)

Aucune.
