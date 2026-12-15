// ===== Messages construits par le JS =====
const TEXTES = {
  erreurChargement: (detail) => `Erreur de chargement : ${detail}`,
  echecEnregistrement: (detail) =>
    `Échec de l'enregistrement : ${detail} — rien n'a été écrit, tu peux réessayer.`,
  succes: (n) => `Enregistré : ${n} ${pluriel(n, "relevé")}.`,
  hauteurInvalide: (noms) =>
    `Hauteur à corriger (nombre entier de cm) : ${noms.join(", ")}. Rien n'a été écrit.`,
  noteCoupure: "Coupure secteur signalée par la sonde", // écrit dans Releves_eau.Note
};

// ===== Configuration =====
const TABLE_RESERVES = "Reserves";
const TABLE_RELEVES = "Releves_eau";
const FORMAT_FOSSE = "Fosse"; // valeur du choix Reserves.Format
// Colonnes lues (Reserves) ou lues et écrites (Releves_eau ; Volume : formule, seulement lue).
// Si l'une manque, rien n'est affiché.
const COLONNES_RESERVES = ["Nom", "Format", "Capacite_L", "Hauteur_max_cm"];
const COLONNES_RELEVES = [
  "Date",
  "Reserve",
  "Hauteur_cm",
  "Pourcent",
  "Litres",
  "Etat",
  "Note",
  "Volume",
];
// Lignes de la sonde : « Niveau: 80% (114cm) » et « Volume: 6 225 L » (g : toutes les occurrences)
const MOTIF_NIVEAU = /Niveau:\s*(\d+)\s*%\s*\((\d+(?:[.,]\d+)?)\s*cm\)/g;
const MOTIF_VOLUME = /Volume:\s*(\d[\d\s]*)L/g;

// ===== État lu par le HTML : Vue redessine quand il change =====
const etat = Vue.reactive({
  charge: false, // true quand les deux tables sont lues
  message: "", // erreur de chargement (jusqu'au prochain chargement réussi)
  colonnesManquantes: [], // ex. 'Releves_eau.Litres'
  erreur: "", // erreur d'enregistrement (jusqu'au prochain clic)
  succes: "", // disparaît après 4 s
  enregistrement: false, // true pendant l'écriture dans Grist
  reserves: [], // [{ id, nom, format, fosse, capacite, hauteurMax, dernier }] : la fosse d'abord, puis par nom
  texteSonde: "", // texte collé dans la zone de la fosse
  lecture: null, // { hauteur, pourcent, litres, coupure } trouvés dans ce texte, ou null
  noteFosse: "", // note du relevé de la fosse
  etatsCuve: [], // choix de la colonne Releves_eau.Etat (Pleine, Pas pleine, Vide…)
  choixCuves: {}, // { id de la cuve: état choisi } à enregistrer
  hauteursCuves: {}, // { id de la cuve: texte tapé dans « Hauteur au tuteur » }
});

const afficherSucces = creerMessageTemporaire((texte) => {
  etat.succes = texte;
});

// ===== Outils =====
function dateHeure(secondes) {
  // Colonne Date et heure (secondes) → « 06/12/2026 07:42 », à l'heure du téléphone
  if (typeof secondes !== "number") return "?";
  return new Date(secondes * 1000).toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function derniersReleves(lignes) {
  // id de la réserve → son relevé le plus récent
  const parReserve = new Map();
  for (const l of lignes) {
    const actuel = parReserve.get(l.Reserve);
    if (!actuel || (l.Date ?? 0) > (actuel.Date ?? 0))
      parReserve.set(l.Reserve, l);
  }
  return parReserve;
}

function remplissageDe(r, dernier) {
  // Part remplie de la réserve, en % (0 à 100), ou null si on ne la connaît pas
  if (r.Format === FORMAT_FOSSE) return dernier.Pourcent ?? null;
  const volume = dernier.Volume ?? null;
  if (volume === null || !r.Capacite_L) return null;
  return Math.min(100, Math.round((volume / r.Capacite_L) * 100));
}

function preparerReserve(r, dernier) {
  return {
    id: r.id,
    nom: r.Nom || "",
    format: r.Format || "",
    fosse: r.Format === FORMAT_FOSSE,
    capacite: r.Capacite_L || 0,
    hauteurMax: r.Hauteur_max_cm || 0, // 0 : pas de mesure au tuteur pour cette cuve
    dernier: dernier
      ? {
          date: dateHeure(dernier.Date),
          litres: dernier.Litres ?? null,
          pourcent: dernier.Pourcent ?? null,
          hauteur: dernier.Hauteur_cm || null, // 0 (formulaire Grist) compte pour « pas de mesure »
          volume: dernier.Volume ?? null, // calculé par la formule Volume de Grist
          etatCuve: dernier.Etat || "",
          remplissage: remplissageDe(r, dernier),
        }
      : null,
  };
}

function parFormatPuisNom(a, b) {
  // La fosse d'abord, puis les cuves par nom
  return (
    Number(!a.fosse) - Number(!b.fosse) || a.nom.localeCompare(b.nom, "fr")
  );
}

function fosse() {
  // La réserve de type Fosse (la première s'il y en avait plusieurs), ou undefined
  return etat.reserves.find((r) => r.fosse);
}

function cuves() {
  // Toutes les réserves qui ne sont pas la fosse, par nom
  return etat.reserves.filter((r) => !r.fosse);
}

function lireSonde(texte) {
  // Texte copié dans Serial Bluetooth Terminal → { hauteur, pourcent, litres, coupure }
  // null s'il manque la ligne Niveau ou la ligne Volume. Plusieurs relevés collés : le dernier compte.
  const niveaux = [...texte.matchAll(MOTIF_NIVEAU)];
  const volumes = [...texte.matchAll(MOTIF_VOLUME)];
  if (!niveaux.length || !volumes.length) return null;
  const n = niveaux[niveaux.length - 1];
  const v = volumes[volumes.length - 1];
  return {
    pourcent: Number(n[1]),
    hauteur: Number(n[2].replace(",", ".")),
    litres: Number(v[1].replace(/\s/g, "")), // « 6 225 » → 6225
    coupure: /coupure secteur/i.test(texte),
  };
}

function texteHauteur(id) {
  // Ce qui est tapé dans « Hauteur au tuteur » de la cuve, sans espaces autour ('' si rien)
  return String(etat.hauteursCuves[id] ?? "").trim();
}

function hauteurInvalide(id) {
  // Quelque chose est tapé, mais ce n'est pas un nombre entier
  const t = texteHauteur(id);
  return t !== "" && entierOuNull(t) === null;
}

function cartesCuves() {
  // Cartes « À enregistrer » des cuves : [{ id, nom, etatCuve, hauteur }], dans l'ordre des cuves.
  // Une cuve a une carte si un état est choisi ou une hauteur valide tapée (ou les deux).
  return cuves()
    .map((c) => ({
      id: c.id,
      nom: c.nom,
      etatCuve: etat.choixCuves[c.id] || "",
      hauteur: entierOuNull(texteHauteur(c.id)),
    }))
    .filter((c) => c.etatCuve || c.hauteur !== null);
}

function nombreAttentes() {
  // Relevés prêts à enregistrer : la fosse (0 ou 1) + les cuves
  return (etat.lecture && fosse() ? 1 : 0) + cartesCuves().length;
}

function noteDuReleve() {
  // Note tapée + mention de la coupure secteur si la sonde la signale
  return [etat.noteFosse.trim(), etat.lecture.coupure ? TEXTES.noteCoupure : ""]
    .filter(Boolean)
    .join(" · ");
}

// Pastille d'une cuve : choisit l'état ; un second clic sur la même l'annule
function choisirEtat(id, e) {
  if (etat.choixCuves[id] === e) delete etat.choixCuves[id];
  else etat.choixCuves[id] = e;
}

// ✕ d'une carte de cuve : l'état choisi et la hauteur tapée sont retirés
function retirerCuve(id) {
  delete etat.choixCuves[id];
  delete etat.hauteursCuves[id];
}

// ✕ de la carte de la fosse, et après un enregistrement réussi : la saisie de la fosse est vidée
function retirerFosse() {
  etat.texteSonde = "";
  etat.noteFosse = "";
}

// ===== Enregistrer (un seul envoi : un seul Ctrl+Z dans Grist) =====
async function enregistrer() {
  if (etat.enregistrement || nombreAttentes() === 0) return;
  const invalides = cuves()
    .filter((c) => hauteurInvalide(c.id))
    .map((c) => c.nom);
  if (invalides.length) {
    etat.erreur = TEXTES.hauteurInvalide(invalides);
    return;
  }
  etat.enregistrement = true;
  try {
    const maintenant = Date.now() / 1000; // Date et heure : secondes depuis 1970
    const actions = [];
    const f = fosse();
    if (etat.lecture && f) {
      actions.push([
        "AddRecord",
        TABLE_RELEVES,
        null,
        {
          Date: maintenant,
          Reserve: f.id,
          Hauteur_cm: etat.lecture.hauteur,
          Pourcent: etat.lecture.pourcent,
          Litres: etat.lecture.litres,
          Etat: null,
          Note: noteDuReleve(),
        },
      ]);
    }
    for (const c of cartesCuves()) {
      actions.push([
        "AddRecord",
        TABLE_RELEVES,
        null,
        {
          Date: maintenant,
          Reserve: c.id,
          Hauteur_cm: c.hauteur, // null si seulement un état
          Pourcent: null,
          Litres: null,
          Etat: c.etatCuve || null, // null si seulement une hauteur
          Note: "",
        },
      ]);
    }
    await grist.docApi.applyUserActions(actions);
    retirerFosse();
    etat.choixCuves = {};
    etat.hauteursCuves = {};
    afficherSucces(TEXTES.succes(actions.length));
  } catch (err) {
    console.error("❌ Erreur lors de l'enregistrement :", err);
    etat.erreur = TEXTES.echecEnregistrement(err.message);
  } finally {
    etat.enregistrement = false;
  }
}

// ===== Zones Vue =====
effacerAuClic(() => {
  etat.erreur = "";
});

Vue.createApp({
  setup() {
    return { etat, pluriel, nombreAttentes, aller, fosse, cuves };
  },
}).mount("#appEntete");
Vue.createApp({
  setup() {
    return {
      etat,
      nombreAttentes,
      fosse,
      cartesCuves,
      retirerFosse,
      retirerCuve,
      enregistrer,
    };
  },
}).mount("#appEnCours");
Vue.createApp({
  setup() {
    return { etat, fosse };
  },
}).mount("#appFosse");
Vue.createApp({
  setup() {
    return { etat, cuves, choisirEtat, hauteurInvalide };
  },
}).mount("#appCuves");
Vue.createApp({
  setup() {
    return { etat };
  },
}).mount("#appReserves");

// Quand le texte collé change : on relit ce qu'il contient
Vue.watch(
  () => etat.texteSonde,
  () => {
    etat.lecture = lireSonde(etat.texteSonde);
  },
);

// ===== Chargement (les deux tables entières + les choix de Releves_eau.Etat) =====
async function charger() {
  // Appelée par Grist au chargement, puis à chaque changement de Reserves
  // (un nouveau relevé change la formule Dernier_niveau : Reserves prévient aussi dans ce cas)
  try {
    const [reserves, releves, choix] = await Promise.all([
      grist.docApi.fetchTable(TABLE_RESERVES),
      grist.docApi.fetchTable(TABLE_RELEVES),
      lireChoixColonnes(TABLE_RELEVES, ["Etat"]),
    ]);
    etat.colonnesManquantes = [
      ...colonnesAbsentes(reserves, COLONNES_RESERVES).map(
        (c) => TABLE_RESERVES + "." + c,
      ),
      ...colonnesAbsentes(releves, COLONNES_RELEVES).map(
        (c) => TABLE_RELEVES + "." + c,
      ),
    ];
    if (etat.colonnesManquantes.length) {
      etat.reserves = []; // rien de faux à l'écran
    } else {
      const derniers = derniersReleves(tableEnLignes(releves));
      etat.reserves = tableEnLignes(reserves)
        .map((r) => preparerReserve(r, derniers.get(r.id)))
        .sort(parFormatPuisNom);
    }
    etat.etatsCuve = choix.Etat || [];
    // Saisie en attente pour une cuve qui n'existe plus (supprimée dans Grist) : retirée
    for (const id of Object.keys({
      ...etat.choixCuves,
      ...etat.hauteursCuves,
    })) {
      if (!cuves().some((c) => c.id === Number(id))) retirerCuve(id);
    }
    etat.message = "";
    etat.charge = true;
  } catch (err) {
    console.error("❌ Erreur lors du chargement :", err);
    etat.message = TEXTES.erreurChargement(err.message);
  }
}

grist.ready({ requiredAccess: "full" });
// onRecords ne sert que de signal ; includeColumns : réagit aussi aux colonnes masquées
grist.onRecords(charger, { includeColumns: "normal" });
