# Comprendre le code (mémo à cocher)

> Fusion du 29/11/2026 de « Lire une fonction JS » et de « Notions à comprendre ». Complété le 29/11 avec les notions de la refonte de la Boîte à graines (marquées 🆕 📦), puis le 09/12 avec les relevés de fin d'audit de toutes les conversations.
> Les notions de l'ancienne version (avant Vue : `createElement`, `className`, `sessionStorage`, `BroadcastChannel`…) ont été retirées : elles ne servent plus dans les outils.
> 🔁 = notion qui a demandé plusieurs explications, à relire jusqu'à ce que ce soit clair. 🆕 = appris le 29/11. 📦 = vu avec la Boîte à graines. 💧 = vu avec le Relevé d'eau.
> À relire avec le code sous les yeux. Les règles de mes outils sont dans `memo_des_conventions.md` ; ici, c'est le « pourquoi ».

---

## 1. Lire une fonction

```js
function casFinSaison(s) {
  // 'etiquettes' : à finir d'abord dans Achat-repro ; 'jardin' : à décider ; 'sans-plant' : groupe « Tout clôturer »
  if (s.etiquettes > 0) return "etiquettes";
  return s.plantes > 0 ? "jardin" : "sans-plant";
}
```

- [ ] **`function`** : mot du langage, « voici une fonction ». Ne se renomme jamais.
- [ ] **Le nom** (`casFinSaison`) : choisi par toi. Il sert à appeler la fonction ailleurs.
- [ ] **Le paramètre** (`(s)`) : ce qu'on donne à la fonction quand on l'appelle. C'est un nom provisoire, qui n'existe qu'à l'intérieur. On l'appelle avec `casFinSaison(ligne)`, et `s` vaut alors `ligne`. C'est pourquoi `libelle(v)` marche aussi avec `libelle(s)`.
- [ ] **`{ … }`** : le début et la fin. « Remplacer la fonction », c'est remplacer de `function` jusqu'à **son** accolade fermante (compter les accolades), sans laisser l'ancien corps derrière.
- [ ] **`//`** : commentaire, la fin de la ligne est ignorée. Du code collé après un `//` sur la même ligne disparaît. Un commentaire doit rester vrai après une modification.
- [ ] **`return`** : « réponds ceci et arrête-toi ». Ce qui suit n'est pas lu.
- [ ] **`;`** : fin d'une instruction.

**Ce que fait cette fonction :** elle répond par un **code** (`"etiquettes"`, `"jardin"`, `"sans-plant"`) ; le HTML le transforme en phrase. C'est la règle « le JS calcule, le HTML met en forme ».
**L'ordre des questions compte :** une ligne avec des étiquettes **et** des plantés répond `"etiquettes"`, la première question gagne.

### Réponse directe : vrai ou faux

```js
function enPleineTerre(s) {
  return !s.planteMere && s.date !== null && s.datePlantation === s.date;
}
```

- [ ] **`return` suivi d'une condition** : la réponse est directement vrai ou faux, pas besoin de `if`.
- [ ] **Chaque condition a une raison d'être** : sans `s.date !== null`, une ligne sans aucune date aurait `null === null` (vrai) et serait prise pour un semis en pleine terre. La comprendre avant de la supprimer.

### 🆕 🔁 Une fonction qu'on donne à une autre fonction (« rappel »)

```js
const afficherSucces = creerMessageTemporaire((texte) => {
  etat.succes = texte;
});
suivreZoom("appPages", (zoom) => {
  etat.zoom = zoom;
});
chercher(optionsVarietes.value, saisie, (o) => o.libelle);
```

- [ ] **`x => …`** est une petite fonction sans nom : « reçois `x`, fais ceci ». `texte => { etat.succes = texte; }` veut dire « quand tu as un texte, range-le dans `etat.succes` ».
- [ ] **Pourquoi la donner en paramètre ?** Une fonction du commun n'a pas le droit de connaître `etat` (elle doit servir à tous les outils). Alors c'est l'outil qui lui dit **quoi faire** du résultat (`definir`) ou **où lire** le texte (`texteDe`). Le commun fait le travail, l'outil donne le détail qui lui est propre.
- [ ] `o => o.libelle` : « pour chaque élément `o`, le texte à chercher est `o.libelle` ». Semis réalisés donne `v => v.recherche`, Numérotation `v => v.cle` : même fonction `chercher`, trois listes différentes.

## 2. Les signes

### Comparer

| Écrit         | Se lit                               | Exemple                       |
| ------------- | ------------------------------------ | ----------------------------- |
| `>`           | plus grand que                       | `s.plantes > 0`               |
| `===`         | est **égal** à                       | `s.datePlantation === s.date` |
| `!==`         | est **différent** de                 | `s.date !== null`             |
| `=` (un seul) | **range** une valeur, ne compare pas | `etat.tri = "nom"`            |

- [ ] 🔁 **`=` et `===` ne sont pas la même chose.** `if (a = b)` ne compare rien : ça remplace `a` par `b`, sans erreur. Relire chaque comparaison après un collage.
- [ ] **`%`** : le **reste** de la division. `7 % 2` vaut 1, `8 % 2` vaut 0. `n % 2` sert à savoir si un nombre est impair (1, donc vrai) ou pair (0, donc faux) : c'est ainsi que le Calendrier choisit 3 ou 2 lignes vides.

### Combiner des conditions

| Écrit  | Se lit                                              | Exemple                            |
| ------ | --------------------------------------------------- | ---------------------------------- |
| `!`    | **pas**                                             | `!s.planteMere`                    |
| `&&`   | **et** : toutes doivent être vraies                 | `!s.planteMere && s.date !== null` |
| `\|\|` | **ou** ; aussi « ou bien, si c'est vide »           | `(s.germes \|\| 0)`                |
| `??`   | « ou bien, **seulement** si `null` ou `undefined` » | `s.datePlantation ?? s.date`       |
| `?.`   | « si ça existe »                                    | `a.mil?.germination`               |

- [ ] **`&&` s'arrête au premier faux.**
- [ ] **`||` remplace aussi un 0 ou un texte vide ; `??` seulement l'absence.** Pour un nombre où 0 a un sens, préférer `??`.
- [ ] 🆕 📦 **`!!x`** (deux points d'exclamation) : transforme n'importe quoi en vrai ou faux. `!!navigator.share` = « le téléphone sait-il partager ? » → `true` ou `false`.

### Choisir en une ligne : le ternaire

- [ ] **`condition ? A : B`** = « si vrai, A, sinon B ». Il peut s'enchaîner : `a && b ? 'les-deux' : a ? 'a' : 'b'`.

### Valeurs particulières

- [ ] **`null`** : « vide », écrit exprès (une date absente, un champ Grist vide). Pour qu'une colonne Grist reste vide, envoyer `null` : sans ça, Grist met 0 (et `Info_germination` conclut « NG »).
- [ ] 🔁 **`undefined`** : « n'existe pas ». Une propriété mal nommée ou une colonne Grist renommée donne `undefined`, **sans aucune erreur** : l'outil se trompe en silence. 📦 Exemple vécu : une page neuve avec un ancien `dons.json` affiche « undefined sachets ».
- [ ] **`NaN`** : « pas un nombre » (`parseInt("or.")`). Pour une saisie, utiliser `entierOuNull` du commun, plus strict.
- [ ] **Tester le type** : une formule Grist peut renvoyer un nombre **ou** un texte (`Annees_sans_test` : `2` ou « Jamais testé ») → `typeof a === 'number'`. Pour un booléen Grist, `=== true` évite de confondre `true`, `null` et `0`.
- [ ] **Texte + nombre = texte collé** : `"15" + 10` donne `"1510"`, pas 25. Un nombre lu dans un champ de saisie est du texte : passer par `entierOuNull` (ou `Number`) avant d'additionner.
- [ ] 🆕 📦 **0, `''`, `null`, `undefined` comptent pour « faux »** dans une condition. C'est voulu dans `mois: 0` (= tous les mois) : `!etat.mois` est vrai, et le filtre laisse tout passer. Piège inverse : si 0 était un vrai choix, il faudrait écrire `etat.mois === null`. (Même piège en Python : voir §4 ter.)

## 3. Listes, objets, boucles

```js
for (const b of lignesGermes) {
  const s = recordsParId.semis.get(b.idSemis);
  if (enPleineTerre(s))
    actions.push([
      "UpdateRecord",
      "Semis",
      b.idSemis,
      { Plantes: (s.germes || 0) + b.germes },
    ]);
}
```

- [ ] **`for (const b of liste) { … }`** : « pour chaque élément, appelle-le `b` et fais ceci ».
- [ ] **`const`** : la valeur ne change plus dans le bloc. **`let`** : elle peut changer.
- [ ] **`[ … ]`** : une **liste** (ordonnée). **`{ Nom: valeur }`** : un **objet** (paires nom : valeur).
- [ ] **`liste.push(x)`** ajoute à la fin. **`...autreListe`** (trois points) ajoute les éléments un par un.
- [ ] **`liste.slice(a, b)`** : une **copie** des éléments de la position `a` jusqu'à `b` (exclu) ; la liste d'origine ne change pas. Le Calendrier coupe ainsi ses plantes en deux colonnes.
- [ ] **`Array.from({ length: n }, (_, i) => …)`** : fabrique une liste de `n` éléments ; la petite fonction reçoit la position `i` (0, 1, 2…) et renvoie l'élément. `_` est un paramètre qu'on n'utilise pas. Exemple : les lignes vides du Calendrier.
- [ ] **`liste.flatMap(x => [...])`** : comme `map`, mais chaque élément peut donner **plusieurs** résultats (ou aucun, avec `[]`), et tout est mis dans une seule liste. Numérotation : une variété → ses numéros ; Boîte : une variété → ses types.
- [ ] **`.filter(Boolean).join(' · ')`** : retire les valeurs vides (`''`, `null`, 0), puis colle le reste avec un séparateur. Évite un « · » en trop quand une information manque.
- [ ] 🆕 📦 **Les trois points marchent aussi pour un objet** : `{ ...v, recherche: '…' }` = « une copie de tous les champs de `v`, plus `recherche` ». C'est ainsi que `preparerVariete` garde tout ce que contient `dons.json` et y ajoute ce que la page calcule. **`{ ...a, ...b }`** fusionne deux objets : si un nom est dans les deux, c'est `b` (le dernier) qui gagne.
- [ ] **`Map`** : un fichier rangé par numéro, `.get(12)` va chercher la fiche 12. **`Set`** : seulement « présent / absent » (`.add`, `.has`). Vue ne suit pas les `Map` : les listes affichées sont recopiées dans `etat`.
- [ ] **`new Map(lignes.map(l => [l.id, l]))`** : fabrique la `Map` d'un coup à partir d'une liste de paires `[clé, valeur]`. Remplace le couple « `.clear()` + boucle de `.set` » : la nouvelle `Map` remplace l'ancienne, rien de périmé ne peut rester.
- [ ] 🆕 📦 **`Map` ou objet ?** Pour une correspondance que l'écran doit suivre (la sélection `{ 104: 2, 15: 1 }` = « 2 sachets de la variété 104 »), un **objet** dans `etat` : Vue le suit. `etat.selection[104] = 3` change la valeur, `delete etat.selection[104]` la retire, et l'écran se redessine. Une `Map` reste pour les données qu'on ne fait que consulter (`varietesParId`).
- [ ] 🆕 📦 **Parcourir un objet** : `Object.keys(o)` = la liste des noms (les ids), `Object.values(o)` = la liste des valeurs (les nombres), `Object.entries(o)` = la liste des paires `[id, nombre]`. On compte avec `.length` et on additionne avec `.reduce((somme, n) => somme + n, 0)`.
- [ ] 🔁 **Les clés d'un objet sont toujours du texte** : `{ 104: 2 }` a la clé `"104"`. `Object.keys` et `Object.entries` rendent donc `"104"`, jamais `104`. D'où `Number(id)` avant de chercher dans une `Map` (`map.get("104")` ne trouve pas `104`) ou de comparer avec `===` (Numérotation, Relevé d'eau 💧).
- [ ] **`id in objet`** : « cet objet a-t-il une entrée pour cet id ? » (vrai même si la valeur est 0, contrairement à `if (objet[id])`).
- [ ] 🆕 📦 **Retirer les doublons** : `[...new Set(liste)]`. Le `Set` ne garde chaque valeur qu'une fois, les trois points le remettent en liste (dans l'ordre d'origine). Utilisé par le générateur pour « Aromatique » en double.
- [ ] **Vider avant de recharger** : une fonction qui recharge commence par `.clear()` sur chaque `Map` (ou refait la `Map` d'un coup, voir plus haut), sinon d'anciennes valeurs restent.
- [ ] **`if (…)` sans accolades** : permis pour **une** instruction (jusqu'au `;`). Deux instructions → `{ }`.
- [ ] **Déstructuration** : `for (const { v, mil } of lignes)` sort directement les champs. Un champ oublié au `push` vaut `undefined` ici. 📦 Aussi avec des paires : `for (const [id, nombre] of Object.entries(o))`.
- [ ] **Trier** : la fonction de tri renvoie un nombre (négatif : a avant b). `(gb - ga) || parNom` = « par germination décroissante, puis par nom ». Pour du texte français : `localeCompare(b, 'fr')`.
- [ ] 🔁 **Deux objets qui portent les mêmes noms** : `b.germes` (ce que tu viens de taper) ≠ `s.germes` (ce qui est dans Grist). Toujours se demander **d'où vient** l'objet.

## 3 bis. Lire un motif dans un texte (expressions régulières)

```js
const m = texte.match(/(\d+)\s*cm/i); // « Niveau : 42 cm » → m[1] vaut "42"
```

- [ ] **`/…/`** entoure un **motif** : une description de ce qu'on cherche dans un texte.
- [ ] **`\d`** = un chiffre ; **`\d+`** = un ou plusieurs chiffres ; **`\s*`** = des espaces, ou aucun.
- [ ] **Les parenthèses** capturent un morceau : `m[1]` est le premier morceau capturé (toujours du **texte** : `Number(m[1])` pour calculer).
- [ ] **`texte.match(motif)`** renvoie `null` si rien ne correspond : tester `if (!m)` avant de lire `m[1]`, sinon l'outil plante.
- [ ] **`matchAll`** (avec `g` après le motif : `/…/g`) trouve **toutes** les correspondances, pas seulement la première. **`i`** = sans tenir compte des majuscules.
- [ ] **`motif.test(texte)`** répond seulement vrai ou faux.
- [ ] 🔁 **Un motif est un contrat avec celui qui écrit le texte** (message collé dans le Relevé d'eau 💧, message de demande de la Boîte 📦) : si la forme du texte change, le motif ne trouve plus rien, sans erreur. Changer les deux ensemble.

## 4. Écrire dans Grist

- [ ] **Une action** est une petite liste : `["UpdateRecord", "Semis", 12, { Plantes: 5 }]` = « table Semis, ligne 12, `Plantes` = 5 ». Autres : `"BulkUpdateRecord"`, `"AddRecord"`, `"BulkAddRecord"`, `"RemoveRecord"`.
- [ ] **`["AddRecord", "Table", null, { … }]`** : `null` à la place de l'id = « Grist, choisis le numéro de la nouvelle ligne ».
- [ ] **Toujours `applyUserActions`, jamais `grist.selectedTable.update`** : avec `mapColumnNamesBack`, `update` donne l'erreur `Invalid column "id"` (vu dans Numérotation). `applyUserActions` + `UpdateRecord` / `BulkUpdateRecord` marche dans tous les cas.
- [ ] **Rien n'est écrit pendant la boucle** : on remplit `actions`, puis un seul `applyUserActions(actions)`. Un envoi = un Ctrl+Z.
- [ ] **Deux envois quand il faut un numéro** : le premier crée la ligne, Grist renvoie les numéros dans `resultat.retValues` (dans l'ordre), le second les utilise.
- [ ] **Référence = id de ligne** : dans `Semis.Millesime`, on écrit l'**id** de la ligne de `Millesimes`, pas l'année.
- [ ] **Avant d'écrire une valeur, se demander quelle formule la lit** (`Epuise`, `Info_germination`…).
- [ ] **Une seule source de vérité** : si une formule Grist calcule déjà une valeur, l'outil **lit** la formule au lieu de refaire le calcul. Deux calculs finissent toujours par diverger.
- [ ] **Passer une colonne de données en formule sans perdre ses valeurs** : dans Grist, créer la formule dans une **nouvelle** colonne, comparer, puis supprimer l'ancienne et renommer. Transformer directement la colonne efface les valeurs saisies.
- [ ] **`async` / `await`** : la lecture et l'écriture prennent du temps ; `await` attend la fin avant de continuer. Une erreur dans une chaîne `.then(...)` bloque tout ce qui suit.
- [ ] **`await Promise.all([lire(a), lire(b)])`** : lance plusieurs lectures **en même temps** et attend qu'elles soient toutes finies. Si une seule échoue, tout part dans le `catch`.
- [ ] 🆕 📦 **`try { … } catch { … } finally { … }`** : `finally` s'exécute **dans tous les cas**, réussite ou erreur. On y remet `etat.enCours = false` : le bouton « Générer » ne reste jamais grisé.

### Les deux façons dont Grist envoie les données

- [ ] 🔁 **`fetchTable`** (lecture à la demande, toute la table) : ChoiceList `['L', 'a', 'b']`, dates en **secondes**, Référence = **id** (nombre), liste de références = `['L', 3, 5]` (→ `listeChoix`).
- [ ] 🔁 **`onRecords`** (Grist envoie les lignes de la vue, à chaque changement) : ChoiceList `['a', 'b']` sans le `'L'`, dates en objets `Date`, Référence = **texte affiché** (« Nom↵Variété », avec un retour à la ligne) → `varieteReferencee` (Calendrier, Cahier). `listeChoix` et `anneeDepuisDate` acceptent les deux formes.
- [ ] **Dates** : Grist compte en secondes depuis 1970. Une colonne **Date** est à minuit UTC ; une colonne **Date et heure** garde l'heure exacte (💧 relevés). JavaScript compte les mois de 0 à 11, d'où `getMonth() + 1`. Une période se compare « début inclus, fin exclue ».
- [ ] **« Données » d'un widget** = la table dont il reçoit les lignes ; **« Sélectionner par »** = le lien avec un autre widget. Deux réglages distincts, à vérifier avant de soupçonner le code.
- [ ] **onRecords comme simple signal** (Numéros d'épingle, Numérotation, Relevé d'eau) : Grist appelle la fonction quand une ligne **de la vue du widget** change, et l'outil relit alors toute la table par fetchTable. Une ligne cachée par un filtre du widget ne prévient pas : d'où « widget sans filtre ».
- [ ] 💧 **Le signal peut passer par une formule** : le widget du Relevé d'eau est posé sur `Reserves`, et c'est la formule `Dernier_niveau` (qui lit `Releves`) qui change quand on ajoute un relevé. Supprimer ou renommer cette formule coupe le signal, sans erreur : l'écran ne se met plus à jour.
- [ ] **Lire une autre table exige l'accès complet** (`requiredAccess: 'full'`, accepté dans le panneau du widget). Après un changement d'URL du widget, Grist peut redemander : vérifier avant de chercher dans le code.

## 4 bis. 🆕 📦 Hors de Grist : lire un fichier, copier (Boîte à graines)

- [ ] **`fetch('./dons.json')`** va chercher un fichier à côté de la page. `reponse.ok` est faux si le fichier n'existe pas (404) : on lance alors soi-même une erreur avec `throw new Error(TEXTES.fichierIntrouvable(...))`, et le `catch` l'affiche. `await reponse.json()` transforme le texte en objets JavaScript.
- [ ] **`?v=' + Date.now()`** ajoute un nombre différent à chaque visite : le navigateur croit que c'est un autre fichier et ne ressert jamais une vieille copie gardée en mémoire.
- [ ] **JSON = du texte qui décrit des listes et des objets.** `JSON.stringify(objet)` → texte (pour télécharger) ; `JSON.parse(texte)` → objet (pour relire). `JSON.stringify(x, null, 2)` met des retraits pour qu'on puisse le lire.
- [ ] **`localStorage`** (petite mémoire du navigateur, propre à une adresse) : retiré de la Boîte le 06/12, plus aucun outil ne s'en sert. S'il revenait : toujours dans un `try` / `catch` (navigation privée), et les ids relus sont du texte (§3).
- [ ] **Une date en texte ISO** (`"2026-11-29T13:10:12Z"`) : `Date.parse(...)` la transforme en millisecondes ; `/ 1000` donne les secondes qu'attend `dateAffichee`.
- [ ] **Télécharger un fichier fabriqué par le JS** : `new Blob([texte])` emballe le texte, `URL.createObjectURL(blob)` lui donne une adresse temporaire, et un lien `<a :href="etat.lien" download="dons.json">` du HTML la télécharge. `URL.revokeObjectURL` libère l'ancienne adresse.
- [ ] **Copier et partager** : `navigator.clipboard.writeText(texte)` et `navigator.share({ text })` peuvent **refuser** (adresse non sécurisée, partage annulé) : toujours avec `await` dans un `try` / `catch`. `navigator.share` n'existe pas sur la plupart des PC : on teste avant d'afficher le bouton.
- [ ] 💧 **Relire quand on revient sur la page** : un téléphone garde la page en mémoire quand on change d'application. `document.addEventListener('visibilitychange', …)` (la page redevient visible) et `window.addEventListener('pageshow', …)` (retour par le bouton Précédent) relancent la lecture.

## 4 ter. Formules Grist (Python)

- [ ] **`$Colonne`** : la valeur de cette colonne **sur la même ligne**. `$NomVariete.Type` suit la référence et lit `Type` dans la ligne de `Varietes`.
- [ ] **`Releves.lookupRecords(Reserve=$id, sort_by="Date")`** : toutes les lignes d'une autre table qui pointent vers celle-ci, triées. **`[-1]`** = la dernière (la plus récente). Une liste vide donne une erreur avec `[-1]` : tester d'abord `if lignes:`.
- [ ] **`None`** : le « vide » de Python (le `null` du JS).
- [ ] 🔁 **`if not x` est vrai aussi pour 0** (comme en JS, §2) : un niveau de 0 cm serait pris pour « pas de relevé ». Écrire `if x is None` (vide) ou `x == ""` (texte vide) selon le cas.
- [ ] **Formule de déclenchement** : une colonne avec `NOW()` en formule, recalculée à l'ouverture du document ; une autre formule qui la lit se recalcule avec elle.

## 5. Ce qu'on peut renommer, ou pas

| Sorte de nom                     | Exemples                                           | Renommer ?                                                                       |
| -------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------- |
| Mots du langage                  | `function`, `return`, `if`, `for`, `const`, `null` | **Jamais**                                                                       |
| Noms du navigateur               | `.push`, `.get`, `.filter`, `parseInt`, `fetch`    | **Jamais**                                                                       |
| Noms fixés par Grist             | `"UpdateRecord"`, `"AddRecord"`                    | **Jamais**                                                                       |
| Tables et colonnes Grist         | `"Semis"`, `s.Nb_etiquettes`                       | Seulement si Grist change, et **partout** (formules Grist comprises)             |
| Champs de `dons.json`            | `v.semis_sous_abris`, `v.sachets`                  | Oui, mais **dans le générateur et la page à la fois**, puis republier le fichier |
| Paramètres, variables locales    | `s`, `b`, `annee`                                  | Oui, dans le bloc seulement                                                      |
| Noms de fonctions                | `casFinSaison`                                     | Oui, **partout** : JS, HTML, `return` de la zone                                 |
| Propriétés préparées par l'outil | `s.plantes`, `b.germes`                            | Oui, **partout** : là où elles sont créées et là où elles sont lues              |
| Codes renvoyés                   | `"etiquettes"`                                     | Oui, **partout** : le JS et le HTML les comparent                                |
| Clés de `TEXTES`                 | `TEXTES.erreurChargement`                          | Oui, **partout** : 🆕 voir ci-dessous                                            |

- [ ] **Les noms de colonnes Grist ne sont écrits qu'à un endroit** (`chargerSemis`…) : c'est là qu'ils deviennent des noms de l'outil. Une colonne renommée se corrige là.
- [ ] **Avant un renommage** : Ctrl+Maj+F sur l'ancien nom, noter le nombre. Après : 0 pour l'ancien, le même nombre pour le nouveau.
- [ ] **Un remplacement global touche aussi les commentaires et les textes** : « Chargé après… » est devenu « À jour après… » en renommant un statut. Relire chaque résultat avant « Tout remplacer ».
- [ ] **Retirer une colonne Grist de l'outil** : Ctrl+Maj+F sur le nom de la colonne (`Type_plant`) **et** sur le nom que l'outil lui donne (`typePlant`). Sinon un calcul mort reste, sans erreur.
- [ ] **Renommer vers un nom qui existe déjà** : optionsEspeces → optionsVarietes aurait créé deux const optionsVarietes (« has already been declared », tout le fichier s'arrête). Chercher d'abord le nouveau nom (Ctrl+Maj+F) : s'il existe, supprimer l'ancienne déclaration, puis remplacer.
- [ ] 🆕 🔁 **Un nom renommé dans un `catch` plante en silence** : Cahier et Numéros appelaient encore `TEXTES.echec(...)` après le renommage en `erreurChargement`. Le `catch` (le code qui gère une erreur) plantait à son tour, et l'erreur n'apparaissait jamais : l'en-tête restait sur « Chargement… ». Un `catch` ne sert que les jours où ça va mal : c'est le code le moins testé, à relire à chaque renommage.

## 6. Le commun (`scriptcommun.js`)

- [ ] **Règle** : une fonction commune n'utilise que ses paramètres (jamais `etat`), et les objets qu'on lui donne ont les mêmes noms de propriétés dans tous les outils (`.nom`, `.variete`).
- [ ] 🔁 **Doublon de fonction ≠ doublon de `const`** : une fonction redéfinie dans un outil **masque** celle du commun, sans erreur (on corrige l'une, c'est l'autre qui tourne). Une `const` ou un `let` déclarés deux fois donnent « has already been declared » et **tout** le fichier de l'outil s'arrête.
- [ ] 🔁 **Une `function` existe dès le début du fichier, une `const` seulement à partir de sa ligne** : on peut appeler une `function` écrite plus bas, mais lire une `const` avant sa ligne donne « Cannot access … before initialization ». C'est le pourquoi de la règle du mémo « les `const` lues par un `computed` se déclarent avant les `createApp` ».
- [ ] 🆕 **Mettre une fonction dans le commun, en 4 étapes** :
  1. repérer les copies (Ctrl+Maj+F) et noter ce qui change d'un outil à l'autre ;
  2. écrire une seule version dans le commun : ce qui est propre à un outil devient un **paramètre** (souvent une petite fonction, voir §1 « rappel ») ;
  3. dans chaque outil, supprimer la copie locale et appeler la fonction commune ;
  4. tester chaque outil, puis Ctrl+Maj+F : l'ancien nom ne doit plus apparaître.
- [ ] **Ça ne vaut pas toujours le coup** : une fonction d'une ligne, ou une « façon de faire » (les menus), se laisse dans l'outil. On fusionne quand le gain est réel.
- [ ] 🆕 📦 **Exemple vécu : `basculerDans`** était dans Achat-repro ; la Boîte à graines en avait besoin aussi → passée dans le commun, copie d'Achat-repro supprimée, les deux outils testés. Même chemin le 08/12 pour `anneeRecolteParDefaut` (Étiquettes → commun, puis Achat-repro).
- [ ] 🆕 📦 **Préparer une fois au lieu d'une fonction de plus** : plutôt qu'écrire `moisDansListe(liste, mois)` (qui existe dans Semis réalisés), la Boîte à graines calcule au chargement `moisSemis` (les numéros des mois) ; le filtre devient `v.moisSemis.includes(etat.mois)`. Pas de copie, rien à fusionner.
- [ ] **Fonction orpheline** (plus appelée) : à supprimer, après recherche.

## 7. Vue

- [ ] **Zone Vue** : tout ce qui est dans `<div id="appXxx">` est reconstruit par Vue. Un écouteur JS posé dedans est perdu.
- [ ] **`v-show` / `v-if` / `:class` ne vont pas sur l'élément monté** lui-même : sur un élément à l'intérieur.
- [ ] **`etat` (`Vue.reactive`)** : changer une propriété redessine l'écran. Toute propriété lue par le HTML doit exister dans `etat`.
- [ ] **Une fonction peut aussi vivre hors de `etat`** : l'action à lancer quand on valide une fenêtre (`actionFenetre` du Plan) est rangée dans une simple variable. L'écran n'a pas besoin de la suivre, seulement de l'appeler.
- [ ] **Fonction appelée par le HTML** : dans le `return` du `setup` de **sa** zone, sinon la zone disparaît (« was accessed during render »).
- [ ] **Fonction d'un bouton absente du `return`** : la zone s'affiche quand même, c'est le **clic** qui ne fait rien (erreur dans la console au moment du clic). Vécu deux fois dans Semis réalisés : `aller` (navigation de l'en-tête) et `enregistrerTout` (« on ne peut plus enregistrer »).
- [ ] 🔁 **Nom dans le `return` mais fonction absente du fichier** : cette fois c'est **tout le fichier** qui s'arrête au montage (« xxx is not defined »). `grist.ready` n'est jamais lancé, l'outil reste sur « Chargement… ». Après avoir retiré une fonction, la retirer aussi du `return`.
- [ ] **`v-if="nomDeFonction"` est toujours vrai** : une fonction existe, donc elle compte pour « vrai ». Tester la donnée (`v-if="l.mil"`) ou appeler la fonction (`v-if="dansLaListe(id)"`).
- [ ] **`{{ }}`** affiche une valeur ; **`v-for`** répète ; **`v-if`** crée ou retire ; **`v-show`** cache ou montre ; **`@click`** réagit ; **`v-model`** relie un champ à une donnée dans les deux sens.
- [ ] 📦 **`{{ }}` écrit du texte, jamais du HTML** : un `<b>` ou un `<script>` contenu dans une valeur s'affiche tel quel, il n'est pas exécuté. C'est ce qui protège la page publique (données de `dons.json`) et le générateur (message collé par quelqu'un d'autre). Vue a aussi `v-html`, qui interprète le HTML : à ne jamais utiliser avec un texte venu de l'extérieur.
- [ ] **Un retour à la ligne dans le texte d'une balise devient une espace** : `À étiqueter (` + retour + `{{ n }})` affiche « À étiqueter ( 12) ». Garder ce texte sur une seule ligne.
- [ ] 🆕 📦 **`@click` peut changer `etat` directement** : `@click="etat.type = t.type"` ou `@click="etat.panneauOuvert = false"`. Pas besoin d'écrire une fonction pour une seule affectation.
- [ ] **`@keydown.enter="valider"`** : la touche Entrée dans le champ lance `valider` (fenêtre « nombre » du Plan).
- [ ] **`:attribut="..."`** (deux-points) : la valeur est du JS. Sans deux-points, c'est du texte fixe.
- [ ] **`:value` + `@input` ou `v-model`** : `v-model` pour un champ simple ; `:value` + `@input` quand on veut garder le texte tapé à part (erreur de saisie à signaler).
- [ ] **`v-model="etat.objet[c.id]"` dans un `v-for`** : un champ par carte, rangé sous l'id de la carte. Chaque carte doit avoir un `id` différent, sinon deux champs partagent la même valeur (et le `for` du libellé vise le mauvais champ).
- [ ] **`Vue.watch`** : lance une fonction quand une donnée change (une case, la date). Les `watch` peuvent s'enchaîner.
- [ ] 🆕 📦 **`{ deep: true }`** : sans lui, un `watch` sur un objet ne voit pas qu'une valeur **à l'intérieur** change (c'est toujours le même objet). Avec lui, il regarde dedans. (L'exemple d'origine, le `watch` sur `etat.selection` de la Boîte, a disparu avec `localStorage`.)
- [ ] **`Vue.nextTick`** : « attends que l'écran soit redessiné ». Pour donner le focus ou défiler vers un élément qui vient d'apparaître. 📦 Aussi après un filtre : la liste raccourcit d'abord, puis `aller('appListe')` remonte au début.
- [ ] 🆕 📦 **`:key` dans un `v-for`** : il aide Vue à retrouver chaque élément. Deux clés identiques donnent un avertissement : pour une petite liste de textes qui peut contenir un doublon (pastilles d'une fiche), on peut l'omettre.
- [ ] **`@mousedown.prevent`** sur une liste : garde le focus dans le champ, pour que la liste ne se ferme pas avant le `click`. **`click` et non `pointerdown`** dans une liste qui défile.
- [ ] **Ordre des scripts** : Grist, Vue, commun, outil. Vue absent = `Vue is not defined`. 📦 Hors de Grist (page publique) : Vue, commun, outil.
- [ ] **Une erreur dans le HTML** est signalée à la ligne `.mount(...)` du JS : lire le texte de l'erreur.
- [ ] 🆕 🔁 **Dans `:class="{ … }"`, un nom sans apostrophes doit être un mot unique.** `{ actif: cond }` marche ; `{ btn--etape: cond }` ou `{ grille grille--champs: cond }` ne marche pas : le tiret et l'espace cassent l'expression, et toute la zone affiche ses `{{ }}` bruts. Dès qu'il y a un tiret ou une espace : `{ 'grille grille--champs': cond }`. Comme les classes BEM ont toutes des tirets, mettre les apostrophes **toujours**.
- [ ] 🔁 **Une chaîne entre apostrophes coupée sur deux lignes** dans un `{{ }}` fait planter la zone : la recoller.
- [ ] **`aria-label`** : libellé invisible pour les lecteurs d'écran, sur un bouton sans texte (✕, − et +).

## 8. HTML et CSS : la mise en page

- [ ] **Les classes s'additionnent** : `btn` (socle) + variante (`btn--etape`) + taille (`btn--grand`). Oublier `btn` fait perdre police, padding, arrondi. Un élément n'a **qu'un** attribut `class`.
- [ ] **Écrire les classes dans le HTML, pas la syntaxe CSS** : `class="btn btn--etape"`, jamais `class=".btn"` ni `button.btn`.
- [ ] **Espace ou pas d'espace** : `.btn:disabled` (le bouton désactivé) ≠ `.btn :disabled` (un enfant). `.a.b` (deux classes sur le même élément) ≠ `.a .b` (b dans a).
- [ ] **Qui gagne entre deux règles** : la plus précise (id > classe > balise), puis, à égalité, la dernière écrite. Mes outils n'ont qu'un niveau de classe : c'est l'ordre qui décide, et le CSS de l'outil (chargé après) gagne sur le commun.
- [ ] 🔁 **Un `style="…"` posé sur la balise bat toutes les règles du CSS**, même celles de `@media print`. D'où la variable `--zoom-ecran` (lue par le CSS de l'écran seulement) au lieu d'un `zoom:` direct sur `.feuille`.
- [ ] **Inspecteur (F12, Éléments > Styles)** : une règle barrée a perdu. C'est le moyen de savoir, au lieu de deviner.
- [ ] **Une règle CSS invalide casse la suivante** (point en trop, commentaire sans `*/`).
- [ ] **Une valeur CSS invalide est ignorée sans erreur** (une faute de frappe dans `align-items: centre`) : la propriété garde sa valeur par défaut. Même chose pour une valeur invalide rangée dans une variable : `drop-shadow(var(--ici-moyen))` (sans décalage ni flou) n'affiche aucune ombre ; il faut `drop-shadow(0 0 4px var(--ici-moyen))`. L'inspecteur montre la variable, pas l'erreur.
- [ ] **`margin` (dehors) ≠ `padding` (dedans)**. 4 valeurs : haut, droite, bas, gauche ; 2 valeurs : haut-bas, gauche-droite. Marges symétriques (`4px 0 4px`) = centré verticalement à côté d'un bouton.
- [ ] **`box-sizing: border-box`** : la largeur donnée (`width: 100%`) comprend le padding et la bordure. Sans lui, un champ à 100 % + 10 px de padding dépasse de son parent.
- [ ] **Unités** : `rem` = taille de base (16 px), `px` fixe, `vh` = 1 % de la hauteur d'écran.
- [ ] **Les variables CSS** (`var(--orange-clair)`) sont définies une fois dans `:root`. `-moyen` pour un liseré, `-fonce` pour du texte, `-clair` pour un fond. 📦 Redéfinir ces variables dans le CSS d'un outil change ses couleurs sans toucher au HTML (piste pour un thème sombre).
- [ ] **print-color-adjust: exact** : dans un PDF imprimé depuis Firefox, les textes et fonds gris sortent en noir sans cette règle. Elle est dans le commun (.feuille). Si un gris est noir à l'impression, regarder cette règle avant de soupçonner la finesse du trait.
- [ ] 🔁 **Largeurs en % d'un tableau (table-layout: fixed)** : si le total n'est pas 100 %, le navigateur corrige sans rien dire (l'ancien total de 115 % du Cahier était réduit en silence). Un total de 100 % est la seule façon de savoir ce qu'on règle.
- [ ] **Une cellule ou un bloc vide n'a pas de hauteur** : sans texte, un <span> ou une cellule se réduit à son padding. Une espace insécable (' ') lui donne sa hauteur de ligne (Cahier : 15 au lieu de 29 sans elle).
- [ ] **`display: flex` sur un `<td>`** lui fait perdre son rôle de cellule : le tableau se décale. D'où la marge assumée du Calendrier (`.rectangle`), voir `reste_a_faire.md`.
- [ ] 💧 **Une jauge** : une boîte extérieure (`overflow: hidden`, coins arrondis) et une barre intérieure dont le JS donne la largeur (`:style="{ width: n + '%' }"`). `role="img"` + `aria-label` disent la valeur aux lecteurs d'écran.
- [ ] **En SVG, seule la partie dessinée reçoit le clic** : un trait fin ou une forme sans fond (`fill: none`) est presque impossible à toucher. On ajoute une forme transparente plus large (`fill: transparent`) qui sert de cible (Plan).

### Lexique : les propriétés CSS de mes outils

Aide-mémoire, rangé par thème. Le « pourquoi » des règles est dans les sections qui suivent.

**La boîte : taille, bord, intérieur, extérieur**

| Propriété       | Valeur       | Effet                                                                                         | Où dans mes outils                           |
| --------------- | ------------ | --------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `padding`       | `10px`       | Espace **intérieur**, entre le contenu et le bord                                             | `.champ`, `.btn`, `.carte`, bas de `.entete` |
| `margin`        | `0`          | Espace **extérieur**, autour de la boîte. Depuis le 04/12 : 0 partout, l'écart vient du `gap` | `h2`, `p`, `.carte`                          |
| `border`        | `1px solid`  | Bordure fine et pleine (la couleur suit, ou vient de `border-color`)                          | `.champ`, `.carte`                           |
| `border-left`   | `5px solid`  | Liseré de couleur à gauche seulement                                                          | `.carte--plantemere`, `.carte--etape`        |
| `border-radius` | `6px`        | Coins arrondis                                                                                | presque partout                              |
| `box-sizing`    | `border-box` | La largeur comprend padding et bordure                                                        | `.champ`                                     |
| `max-height`    | `50vh`       | Hauteur maximale : 50 % de la hauteur de l'écran                                              | `.menu__liste`                               |

**Ranger les enfants (flex)** : ces propriétés se posent sur le **parent**.

| Propriété         | Valeur             | Effet                                                                                                                        | Où                                                |
| ----------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `display`         | `block`            | Une boîte qui prend toute la largeur ; ce qui suit passe à la ligne                                                          | `.reserve`                                        |
|                   | `inline-block`     | Une boîte aussi large que son contenu, qui reste dans la ligne du texte                                                      | `.pastille`                                       |
|                   | `flex`             | La boîte **range ses enfants** : côte à côte par défaut, ou en colonne avec `flex-direction`                                 | `.ligne`, `.pile`, `.carte`                       |
|                   | `grid`             | La boîte range ses enfants en colonnes et en rangées                                                                         | `.grille`, `.liste-carte`                         |
| `flex-direction`  | `row` / `column`   | Enfants côte à côte (ligne) / l'un sous l'autre (colonne). C'est l'**axe principal**                                         | `.pile` est en `column`                           |
| `flex-wrap`       | `wrap`             | Les enfants passent à la ligne suivante s'il n'y a plus de place                                                             | `.ligne`, `.filtres`                              |
| `gap`             | `12px` / `4px 8px` | Écart **entre** les enfants. Avec deux valeurs : d'abord entre les rangées, puis entre les colonnes                          | `.pile`, `.ligne`                                 |
| `justify-content` | `space-between`    | Le long de l'axe principal : le premier enfant contre un bord, le dernier contre l'autre, l'espace restant réparti entre eux | `.ligne--entre` (titre à gauche, bouton à droite) |
|                   | `center`           | Les enfants regroupés au centre                                                                                              | `.confirmation`                                   |
| `align-items`     | `center`           | Sur l'autre axe : les enfants centrés (en ligne : centrés verticalement)                                                     | `.ligne`, `.carte`                                |
|                   | `stretch`          | Les enfants **étirés** pour remplir l'autre axe (valeur par défaut)                                                          | `.carte--colonne`                                 |
|                   | `flex-start`       | Les enfants gardent leur hauteur, calés en haut                                                                              | à poser quand l'étirement gêne                    |
| `align-self`      | `flex-start`       | Même chose qu'`align-items`, mais pour **un seul** enfant                                                                    | `.btn--suppr` : la ✕ reste en haut de la carte    |
| `flex`            | `1`                | L'enfant prend toute la place restante                                                                                       | `.champ--flexible`                                |
|                   | `none`             | L'enfant garde sa taille, ne se compresse pas                                                                                | `.btn--suppr`, `.champ--court`                    |

**Position et superposition**

| Propriété  | Valeur              | Effet                                                                                                                                  | Où                                          |
| ---------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `position` | `relative`          | L'élément reste à sa place normale, mais devient le **repère** de ses enfants en `absolute`                                            | `.menu`                                     |
|            | `absolute`          | L'élément sort du flux (il ne pousse plus rien) et se place par rapport au repère le plus proche                                       | `.menu__liste`                              |
|            | `sticky` + `top: 0` | Reste collé en haut pendant le défilement                                                                                              | `.entete`                                   |
|            | `fixed`             | Collé à l'écran, même quand on fait défiler                                                                                            | `.confirmation`, `.bas-de-page` de la Boîte |
| `z-index`  | `10`, `20`, `100`   | Ordre d'empilement : la valeur haute passe devant. Ne marche que sur un élément positionné (`relative`, `absolute`, `sticky`, `fixed`) | menu 10 < en-tête 20 < panneau 100          |

**Défilement et doigt (tablette)**

| Propriété                    | Valeur         | Effet                                                                   | Où                    |
| ---------------------------- | -------------- | ----------------------------------------------------------------------- | --------------------- |
| `overflow`                   | `hidden`       | Ce qui dépasse est coupé                                                | `.jauge` 💧           |
| `overflow-y`                 | `auto`         | Barre de défilement verticale seulement si le contenu dépasse           | `.menu__liste`        |
| `overscroll-behavior`        | `contain`      | En bout de liste, le défilement ne passe pas à la page derrière         | `.menu__liste`        |
| `touch-action`               | `pan-y`        | Au doigt, seul le glissement vertical est permis                        | `.menu__liste`        |
|                              | `manipulation` | Pas de zoom par double-tap : le toucher répond tout de suite            | `.btn`, `.menu__item` |
|                              | `none`         | Aucun geste du navigateur : l'outil gère tout lui-même                  | plan du Plan          |
| `-webkit-overflow-scrolling` | `touch`        | Défilement avec inertie sur les très anciens iPad ; inutile aujourd'hui | —                     |

**Texte et apparence**

| Propriété    | Valeur                          | Effet                                                                                 | Où                             |
| ------------ | ------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------ |
| `font-size`  | `0.85rem`                       | Taille du texte (`rem` = proportion de la taille de base, 16 px)                      | `.texte`                       |
| `list-style` | `none`                          | Retire les puces d'une liste                                                          | `.liste-carte`, `.menu__liste` |
| `cursor`     | `pointer`                       | La main au survol : « on peut cliquer »                                               | `.btn`, `.carte--cliquable`    |
| `box-shadow` | `0 4px 10px rgba(0, 0, 0, .15)` | Ombre légère (décalage, flou, couleur transparente) : la liste paraît posée au-dessus | `.menu__liste`                 |

### Ranger les éléments : flex et grille

- [ ] **`display: flex`** met les enfants côte à côte (`ligne`) ; avec `flex-direction: column`, en colonne l'un sous l'autre (`groupe`, `pile`, `page`).
- [ ] **`gap`** = l'écart entre les enfants, posé sur le **parent**. C'est pourquoi mes classes de mise en page n'ont pas de marge.
- [ ] 🔁 **`gap` ne joue qu'entre les enfants directs** : un `<div>` sans classe glissé entre la `pile` et ses blocs (par exemple le `<div v-show>` d'une section repliable) arrête l'écart. D'où `class="pile"` sur ce `div` aussi.
- [ ] 🆕 **Une marge s'ajoute au `gap`** : un titre avec `margin: 4px` dans une `pile` (gap 12) est à 16 px du bloc suivant. D'où, depuis le 04/12, `margin: 0` sur `h1`, `h2`, `h3`, `p`, `.carte` et `.encart` : un seul réglage, le `gap` du parent.
- [ ] 🆕 **Le navigateur donne des marges d'office** : un `<p>` a environ une ligne de marge au-dessus et en dessous, un `<h2>` aussi. On ne les voit pas dans le code, mais à l'écran : le commun les remet à 0.
- [ ] 🆕 **Deux marges verticales voisines se fondent, sauf dans une grille ou une colonne flex** : deux cartes à `margin: 6px 0` étaient à 6 px l'une de l'autre dans une liste simple, mais à 12 px dans une `grille`. C'était l'écart irrégulier entre À gérer et Semis réalisés.
- [ ] 🆕 **`gap` est un raccourci de `row-gap` + `column-gap`** : écrit dans une règle plus bas dans le fichier, il efface le `column-gap` d'une règle plus haut. D'où `row-gap: 6px` (et pas `gap`) dans `.liste-carte`, qui vient après `.grille`.
- [ ] 🆕 **Une grille sans colonnes déclarées n'a qu'une colonne** : `.liste-carte` est une grille d'une colonne (cartes l'une sous l'autre, 6 px entre elles) ; `grille` lui donne une seconde colonne.
- [ ] 🆕 🔁 **Dans une colonne flex, chaque enfant s'étire sur toute la largeur.** C'est pourquoi la pastille « N° 12 » prenait toute la largeur dans un `groupe`. Solution : la mettre dans un simple `<div>`. C'est le `div` qui s'étire, la pastille garde sa taille. 📦 Même chose pour le bouton « Voir la fiche » dans une `carte--colonne`.
- [ ] **Dans une ligne flex, chaque enfant s'étire en hauteur** jusqu'au plus haut de la ligne (un bouton à côté d'un bloc de trois lignes devient très haut). `align-items: center` (cas de `.ligne`) ou `flex-start` l'évite.
- [ ] **`flex: none`** : l'élément ne se compresse pas (la ✕ garde sa taille). `flex: 1` : il prend la place restante (`champ--flexible`).
- [ ] **`inline-block`** : un bloc aussi large que son contenu.
- [ ] 🆕 🔁 **La grille a deux écarts** : `column-gap` (entre les colonnes) et `row-gap` (entre les lignes). `.grille` n'a que le premier ; `.grille--champs` ajoute le second (12 px). Les `groupe` à l'intérieur n'y peuvent rien : c'est la grille, leur parent, qui décide de l'écart.
- [ ] 🆕 **`pile`, `groupe`, `ligne` ou `div` simple ?** `pile` = les blocs d'une section (12 px). `groupe` = ce qui va ensemble : un libellé + son champ, ou des pastilles + le champ qui les ajoute (4 px). Des cases côte à côte → `ligne`. L'une sous l'autre, sans écart voulu → un `<div>` sans classe.
- [ ] **`position: absolute` a besoin d'un repère** : la liste d'un menu se cale sur `.menu` parce qu'il est en `position: relative`.
- [ ] **`position: sticky; top: 0`** : l'en-tête reste collé en haut pendant le défilement. Il n'a pas de parent flex qui l'espace du contenu : l'écart vient de son propre `padding` du bas (12 px).
- [ ] 🆕 📦 **`position: fixed`** : collé à l'**écran**, même quand on fait défiler (`bottom: 0` = en bas). Il passe par-dessus la page : on ajoute un `padding-bottom` au `body` pour que la dernière carte ne soit pas cachée (`.bas-de-page` de la Boîte). Le panneau `confirmation` utilise le même principe (`inset: 0` = tout l'écran).
- [ ] **`.reserve`** : une copie invisible du plus long texte, hauteur 0. Elle donne sa largeur au bouton, qui ne change plus de taille entre « Afficher » et « Masquer ». 📦 Pour le menu mois : « tous les mois », plus long que « septembre ».
- [ ] **`[hidden] { display: none !important; }`** : sinon un `display` écrit dans une règle l'emporte sur `hidden`.
- [ ] **`aller` ne peut pas défiler plus bas que la page** : vers le dernier bloc, il s'arrête au bas de la page, et le bloc reste plus bas que prévu. Normal, pas une erreur.

### Champs et boutons

- [ ] **Un emoji en tête d'un bouton ou d'une pastille** paraît décollé du bord : chaque emoji est dessiné dans un carré, et un dessin étroit (📍) laisse du vide à gauche. Le retirer si la couleur dit déjà la même chose (pastille de lieu du Plan).
- [ ] **Les éléments de formulaire suivent le thème du système** : toujours un `background` et une `color` dans `.champ` (et `color-scheme: light`).
- [ ] **Un `<select>` natif ne se stylise pas** (sa liste est dessinée par le système) : d'où mes menus « bouton + liste ».
- [ ] **`<input type="number">`** renvoie une valeur vide pour `abc` : il ne peut pas signaler l'erreur. D'où `type="text" inputmode="numeric"` + `entierOuNull`.
- [ ] **Le contour de focus** : le définir (`.champ:focus`), ne jamais le supprimer (au clavier on ne verrait plus le champ actif).
- [ ] **`font: inherit` avant `font-size`** : `font` remet tout à l'héritage, ce qui vient après le corrige. 📦 Un `<textarea>` a sa propre police (souvent à chasse fixe) tant qu'on ne lui donne pas `font: inherit`.
- [ ] **Retraits par défaut du navigateur** : une `ul` a puces et retrait, un `button` sa propre police : les neutraliser (`list-style: none`, `padding: 0`, `font: inherit`).
- [ ] **Un état désactivé doit être stylé** (`:disabled`), sinon rien ne change à l'écran.
- [ ] **Zones tactiles** : environ 44 px pour un doigt (30 px minimum). `:hover` n'existe quasiment pas sur tablette.
- [ ] **Le liseré en deux couleurs** : bordure transparente + fond en dégradé net, `linear-gradient(to bottom, A 50%, B 50%)`, limité à une bande de 5 px à gauche.
- [ ] **`opacity`** estompe tout l'élément d'un coup (texte, bouton, liseré).
- [ ] **`visibility: hidden` ≠ `display: none`** : `visibility: hidden` rend l'élément invisible mais il **garde sa place** ; `display: none` le retire et les voisins se resserrent. Calendrier : une barre absente garde sa place, pour que la barre « pleine terre » reste toujours en bas de la case.
- [ ] **`<details>` et `<summary>`** : un bloc repliable sans aucun JS. Seul le `<summary>` est visible (avec un petit triangle), un clic ouvre le reste. L'ouverture n'est pas dans `etat` : un bouton ne peut pas l'ouvrir et le JS ne sait pas si elle est ouverte. À réserver à une information secondaire (« points à revoir » du Calendrier).
- [ ] **Un `<label>` qui entoure un bouton et sa liste** : un clic dans la liste est transmis au bouton, qui rouvre la liste aussitôt. Le groupe est un `<div>` ; seul le mot est un `<label for="idDuBouton">`.

### Noms de classes

- [ ] **Le même nom partout, lettre pour lettre** (CSS, HTML, JS) : une règle pour une classe que personne n'applique ne fait rien, sans erreur.
- [ ] **Commun ou outil ?** « Deux outils s'en servent-ils à l'identique ? » Oui → commun. Une règle qui cite un id reste dans l'outil.
- [ ] **Deux classes différentes ne portent pas le même nom** dans deux outils (une `barre` en haut, une autre en bas) : on ne sait plus laquelle on règle. D'où `bas-de-page` pour la Boîte.
- [ ] **Règle morte** : avant de supprimer une classe, Ctrl+Maj+F dans **tous** les fichiers. Aucun résultat = sans risque.
- [ ] **`id` = lien avec le JS (`aller('appFiche')`), `class` = apparence.** Renommer une classe ne casse que l'aspect ; renommer un `id` casse ce qui le cherche.

## 9. Méthode et pièges

- [ ] **Une modification à la fois, un test, la console (F12, filtre vidé).** Si ça casse, on sait pourquoi.
- [ ] **Enregistrer le fichier avant de tester** (point rond sur l'onglet), et les trois (HTML, JS, CSS) quand l'étape touche les trois.
- [ ] **Le cache** : Ctrl+F5 (ou Ctrl+Maj+R) d'abord, devant un « bug fantôme ».
- [ ] **Appliquer toute la consigne** : la plupart des bugs venaient d'un point non appliqué. Cocher chaque point.
- [ ] **Remplacer ≠ ajouter** : l'ancienne version doit disparaître.
- [ ] **Quand une consigne en corrige une autre, seule la dernière compte.**
- [ ] **Toujours savoir dans quel fichier va chaque consigne** ; sinon demander.
- [ ] **Relire la ponctuation après un collage** : une virgule manquante, une accolade non fermée bloquent **tout** le fichier. La ligne rouge de la console donne le numéro.
- [ ] **En corrigeant un commentaire en fin de ligne**, ne remplacer que le texte **après** `//` : en recollant toute la ligne, on risque d'effacer le code qui est devant.
- [ ] **Un collage doit rester lisible** : une instruction par ligne, indentation cohérente.
- [ ] **Après un ménage ou un renommage, re-tester tout**, y compris les autres outils qui utilisent le commun.
- [ ] **D'abord que ça marche, ensuite on nettoie**, en un passage séparé, avec un test à la fin. Retirer les `console.log` de diagnostic.
- [ ] 💧 **Vérifier ce que l'appareil sait faire avant de coder** : Web Serial (lire un capteur branché) n'existe ni sur iPhone ni sur Firefox. Une recherche de cinq minutes évite d'écrire un outil inutilisable.
- [ ] **Valider toute la saisie avant d'écrire quoi que ce soit** : une erreur sur la troisième carte ne doit pas laisser les deux premières écrites.
- [ ] 🆕 📦 **Réécrire un outil entier par étapes** : sur la branche de dev, une fonctionnalité par étape (squelette → fiche → filtres → mois → sélection → panneau → ménage), chaque étape testée ; la version en ligne garde l'ancienne jusqu'au bout.
- [ ] 🆕 📦 **Changer un format partagé par deux fichiers** (`dons.json` lu par la page, écrit par le générateur) : d'abord le fichier qui **écrit**, régénérer, puis celui qui **lit**. Dans l'autre ordre, la page lit un champ qui n'existe pas encore (`undefined`).
- [ ] **Décrire le symptôme** : ce qu'on voit, ce qu'on attendait, la première ligne rouge, une capture.
- [ ] **Donner des valeurs réelles** (copier-coller 2 ou 3 valeurs de la colonne) plutôt qu'une notation.
- [ ] **Vérifier la configuration Grist avant le code** (Données, Sélectionner par, niveau d'accès, colonne formule ou données).
- [ ] **La version en ligne et la version de dev écrivent dans le même document Grist** : un essai en dev modifie les vraies données. Tester sur des lignes qu'on peut remettre (Ctrl+Z) et changer une colonne au moment de la mise en prod.
- [ ] **Tester les cas limites** (plante mère, sans graines, période à cheval sur deux années) et **sur la tablette** (défilement, clavier numérique, contrastes). 📦 Tester un cas limite en modifiant **temporairement** une copie de dev du fichier de données (id changé, quantité réduite), puis le remettre.
- [ ] **Tester un `catch`** (facultatif) : renommer temporairement une colonne dans Grist, recharger l'outil, vérifier que le message d'erreur s'affiche, puis remettre le nom.
- [ ] **Simuler une tablette dans Chrome** : F12, Ctrl+Maj+M, choisir un appareil précis dans la liste, puis F5 (sans rechargement, les gestes au doigt ne sont pas émulés).
- [ ] **Diagnostic en console** : taper le nom d'une fonction (`lireFiche()`) donne la vraie valeur, **à condition de choisir l'iframe du widget** dans la liste en haut de la console (sinon « is not defined »). Dans Firefox, un `console.log` provisoire dans le code est plus sûr.
- [ ] **Dans la console, `RPC_RESULT_OK`** = Grist a accepté ; les « n cachés » sont des messages filtrés.
- [ ] **Live Server lit le dossier de l'ordinateur**, pas GitHub : ce qu'il montre n'est pas encore en ligne tant que le `push` n'est pas fait.
- [ ] **GitHub Pages** : après un `push`, attendre « pages build and deployment » en vert (onglet Actions) avant de tester la version en ligne. Une 404 à la racine du site est normale (pas de page d'accueil, seulement les outils).
- [ ] **Dev puis prod**, jamais d'essai en prod. Un commit avant chaque série de changements.
- [ ] 🆕 **Mesurer dans l'aperçu écran** : les feuilles sont réduites par zoom, donc les mesures de l'inspecteur sont à cette échelle et seuls les rapports comptent.
- [ ] Une cellule Grist en cours d'édition n'est pas écrite : valider (Entrée) avant de tester un outil qui relit la table.
- [ ] La ligne vide du bas d'une table Grist devient une vraie ligne dès qu'on y saisit quelque chose. Pour tester sans polluer la table, saisir dans une ligne existante.
