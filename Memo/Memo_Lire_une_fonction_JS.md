# Lire une fonction JavaScript (mémo)

> Notes du 28/11/2026, à partir de trois morceaux d'« À gérer » : `casFinSaison`, `enPleineTerre` et la boucle qui écrit `Plantes` pour un semis en pleine terre.
> À relire avec le code sous les yeux. Les cases servent à cocher ce qui est compris.

## 1. Composition d'une fonction

```js
function casFinSaison(s) {
  // 'etiquettes' : à finir d'abord dans Achat-repro ; 'jardin' : à décider ; 'sans-plant' : groupe « Tout clôturer »
  if (s.etiquettes > 0) return "etiquettes";
  return s.plantes > 0 ? "jardin" : "sans-plant";
}
```

- [ ] **`function`** : mot du langage, « voici une fonction ». Ne se renomme jamais.
- [ ] **Le nom** (`casFinSaison`) : choisi par toi. Il sert à appeler la fonction ailleurs.
- [ ] **Le paramètre** (`(s)`) : ce qu'on donne à la fonction quand on l'appelle. C'est un nom provisoire, qui n'existe qu'à l'intérieur de la fonction. On l'appelle avec `casFinSaison(ligne)`, et `s` vaut alors `ligne`.
- [ ] **`{ … }`** : le début et la fin de la fonction. « Remplacer la fonction », c'est remplacer de `function` jusqu'à l'accolade fermante qui lui correspond.
- [ ] **`//`** : commentaire. Le navigateur ignore la fin de la ligne. Un commentaire doit rester vrai après une modification.
- [ ] **`return`** : « réponds ceci et arrête-toi ». Ce qui suit dans la fonction n'est pas lu.
- [ ] **`;`** : fin d'une instruction, comme un point à la fin d'une phrase.

**Ce que fait cette fonction :** elle reçoit une ligne et répond par un **code** (`"etiquettes"`, `"jardin"` ou `"sans-plant"`). Le HTML transforme ce code en phrase ou en groupe. C'est la règle « le JS calcule, le HTML met en forme ».

**L'ordre des questions compte :** une ligne qui a des étiquettes **et** des plantés répond `"etiquettes"`, parce que la première question gagne.

## 2. Les signes

### Comparer

| Écrit | Se lit | Exemple |
|---|---|---|
| `>` | plus grand que | `s.plantes > 0` : il y a des plantés |
| `===` | est **égal** à | `s.datePlantation === s.date` |
| `!==` | est **différent** de | `s.date !== null` : il y a une date |
| `=` (un seul) | **range** une valeur, ne compare pas | `etat.tri = "nom"` |

- [ ] 🔁 **`=` et `===` ne sont pas la même chose.** Écrire `if (a = b)` au lieu de `if (a === b)` ne compare rien : ça remplace `a` par `b`, sans aucune erreur. C'est l'erreur la plus fréquente après un copier-coller. Relire chaque comparaison.

### Combiner des conditions

| Écrit | Se lit | Exemple |
|---|---|---|
| `!` | **pas** (inverse) | `!s.planteMere` : ce n'est pas une plante mère |
| `&&` | **et** : toutes doivent être vraies | `!s.planteMere && s.date !== null` |
| `\|\|` | **ou** ; aussi « ou bien, si c'est vide » | `(s.germes \|\| 0)` : les germés, ou 0 si c'est vide |
| `??` | « ou bien, **seulement** si c'est `null` ou `undefined` » | `s.datePlantation ?? s.date` |

- [ ] **`&&` s'arrête au premier faux** : dès qu'une condition est fausse, le reste n'est pas regardé et la réponse est faux.
- [ ] **`||` et `??`** : `||` remplace aussi un 0 ou un texte vide ; `??` ne remplace que l'absence de valeur. Pour un nombre où 0 a un sens, préférer `??`.

### Choisir en une ligne : le ternaire

- [ ] **`condition ? A : B`** = « si la condition est vraie, A, sinon B ». `s.plantes > 0 ? "jardin" : "sans-plant"` se lit « jardin s'il y a des plantés, sinon sans-plant ».

### Valeurs particulières

- [ ] **`null`** : « vide, rien », écrit volontairement (une date absente, un champ Grist vide).
- [ ] **`undefined`** : « n'existe pas ». C'est ce qu'on obtient en lisant une propriété mal nommée ou une colonne Grist qui a disparu. **Aucune erreur ne s'affiche** : la valeur est simplement vide.
- [ ] **`NaN`** : « pas un nombre ». `parseInt("or.")` donne `NaN` ; `isNaN(n)` le teste.
- [ ] **`parseInt("3")`** transforme un texte en nombre entier (3). Pour une saisie, on utilise plutôt `entierOuNull` du commun, plus strict.

## 3. Réponse directe : vrai ou faux

```js
function enPleineTerre(s) {
  // Semé en pleine terre : Semis réalisés écrit une date de plantation égale à la date de semis
  return !s.planteMere && s.date !== null && s.datePlantation === s.date;
}
```

- [ ] **`return` suivi d'une condition** : la réponse est directement le résultat (vrai ou faux). Pas besoin de `if`.
- [ ] **Pourquoi `s.date !== null` ?** Sans cette condition, une ligne sans date de semis ni de plantation aurait `null === null`, qui est vrai : elle serait prise pour un semis en pleine terre. Chaque condition a une raison d'être : la lire avant de la supprimer.

## 4. Listes, objets et boucles

```js
for (const b of lignesGermes) {
  const s = recordsParId.semis.get(b.idSemis);
  if (enPleineTerre(s))
    actions.push(["UpdateRecord", "Semis", b.idSemis, { Plantes: (s.germes || 0) + b.germes }]);
}
```

- [ ] **`for (const b of liste) { … }`** : une **boucle**. « Pour chaque élément de la liste, appelle-le `b` et fais ce qui est entre `{ }`. »
- [ ] **`const`** : « retiens ceci sous ce nom ». La valeur ne change plus jusqu'à la fin du bloc. (`let` : la valeur peut changer.)
- [ ] **`[ … ]`** : une **liste**, des valeurs dans un ordre précis.
- [ ] **`{ Nom: valeur }`** : un **objet**, des paires « nom : valeur ». Ici, « colonne `Plantes` = tel nombre ».
- [ ] **`liste.push(x)`** : ajoute `x` à la fin de la liste.
- [ ] **`actions.push(...autreListe)`** : les trois points ajoutent les éléments **un par un**. Sans eux, la liste entière deviendrait un seul élément.
- [ ] **`Map` et `.get(id)`** : une `Map` est un fichier rangé par numéro. `recordsParId.semis.get(12)` va chercher la fiche n° 12. Vue ne suit pas les `Map` : les listes affichées sont recopiées dans `etat`.
- [ ] **`if (…)` sans accolades** : permis quand il n'y a qu'**une** instruction ; elle s'arrête au `;`. Dès qu'il y en a deux, mettre des `{ }`.

### Deux objets qui portent les mêmes noms

- [ ] 🔁 **`b` (une saisie) et `s` (une ligne de Grist)** ont tous deux un `germes`, mais ce n'est pas la même chose : `b.germes` est ce que tu viens de taper, `s.germes` ce qui est déjà dans Grist. `(s.germes || 0) + b.germes` donne le nouveau total. Toujours se demander **d'où vient** l'objet (`saisiesGermes()` ou `chargerSemis()`).

## 5. Écrire dans Grist

- [ ] **Une action Grist** est une petite liste : `["UpdateRecord", "Semis", 12, { Plantes: 5 }]` = « dans la table Semis, ligne 12, mets `Plantes` à 5 ». Autres actions : `"BulkUpdateRecord"` (plusieurs lignes), `"AddRecord"` (créer), `"RemoveRecord"` (supprimer).
- [ ] **Rien n'est écrit pendant la boucle** : on remplit la liste `actions`, puis tout part en un seul `applyUserActions(actions)`. Un seul envoi = un seul Ctrl+Z dans Grist.
- [ ] **Deux envois quand il faut un numéro** : pour créer la ligne Semis d'une nouvelle plante mère, il faut le numéro du millésime tout juste créé. Le premier envoi le crée ; Grist renvoie les numéros dans `resultat.retValues`, dans l'ordre des actions ; le second envoi les utilise. Deux Ctrl+Z défont tout.

## 6. Ce qu'on peut renommer, ou pas

| Sorte de nom | Exemples | Renommer ? |
|---|---|---|
| Mots du langage | `function`, `return`, `if`, `for`, `of`, `const`, `let`, `null` | **Jamais** |
| Noms du navigateur | `.push`, `.get`, `.filter`, `parseInt`, `isNaN` | **Jamais** |
| Noms fixés par Grist | `"UpdateRecord"`, `"AddRecord"` | **Jamais** |
| Tables et colonnes Grist | `"Semis"`, `Plantes`, `s.Nb_etiquettes` | Seulement si Grist change, et **partout** dans le code |
| Paramètres et variables locales | `s`, `b`, `annee` | Oui, à chaque endroit du bloc ; rien d'autre n'est touché |
| Noms de fonctions | `casFinSaison`, `enPleineTerre` | Oui, **partout** : JS, HTML, `return` de la zone |
| Propriétés préparées par l'outil | `s.plantes`, `s.etiquettes`, `b.germes` | Oui, **partout** : là où elles sont créées (`chargerSemis`, `saisiesGermes`) et là où elles sont lues |
| Codes renvoyés | `"etiquettes"`, `"sans-plant"` | Oui, **partout** : le JS et le HTML les comparent |

- [ ] **Les noms de colonnes Grist ne sont écrits qu'à un endroit** (`chargerSemis`, `chargerMillesimes`) : c'est là qu'ils sont traduits en noms de l'outil (`s.Plantes` → `plantes`). Une colonne renommée dans Grist se corrige à cet endroit.
- [ ] 🔁 **Un nom oublié ne donne souvent aucune erreur** : la valeur vaut `undefined`, la condition devient fausse, et l'outil se trompe en silence (une carte rangée dans le mauvais groupe, une variété qui disparaît du titre). Cas vécu le 28/11 : la formule `Millesimes.Variete` avait sauté dans la base de test, et les cartes des plantes mères n'affichaient plus que le nom.
- [ ] **Avant un renommage** : Ctrl+Maj+F sur l'ancien nom et noter le nombre de résultats. Après : 0 pour l'ancien, le même nombre pour le nouveau.