// ===== Messages (erreurs, succès) =====
const TEXTES = {
  erreurChargement: (detail) => `Erreur de chargement : ${detail}`,
  sauvegarde: "Sauvegardé",
  echecEnregistrement: (detail) =>
    `Échec de l'enregistrement : ${detail} — rien n'a été écrit, tu peux réessayer.`,
};

// Colonnes lues : si l'une manque (renommée, supprimée), aucune étiquette n'est affichée et la sauvegarde est bloquée
const COLONNES_SEMIS = [
  "Nom",
  "Variete",
  "Type",
  "Ou",
  "Plantes",
  "A_produire",
  "Positions",
];
const COLONNES_PLAN = ["Zone", "X", "Y", "Rotation", "Largeur", "Hauteur"];

/* =============================================
   CORRESPONDANCE Zone → valeurs Ou dans Semis
   Nouveau lieu dans Grist (alerte « rattaché à aucune zone ») :
   - il fait partie d'une zone existante → l'ajouter à sa liste ci-dessous ;
   - c'est un nouvel endroit → ajouter une zone dans ZONES_DEF ET une ligne ici
     (clé = label exact de la zone). Détails : plan_notes.md, « Ajouter un lieu ou une zone ».
   ============================================= */
const ZONE_MAP = {
  Serre: ["Serre", "SerreN", "SerreS", "SerreE", "SerreW", "Serre Tipi"],
  "Ext. Serre S": ["Ext. Serre S"],
  "Ext. Serre E": ["Ext. Serre E"],
  "Ext. Serre W": ["Ext. Serre W"],
  "Ext. Serre Clô.": ["Ext. Serre Clô."],
  "Ext. Serre Bulle": ["Ext. Serre Bulle"],
  "Ext. Serre Tipi": ["Ext. Serre Tipi"],
  "Pot.HN": ["Pot.HN"],
  "Pot.HE": ["Pot.HE"],
  "Pot.HC": ["Pot.HC"],
  "Pot.Bulle": ["Pot.Bulle"],
  "Pot.X-Y": [
    "Pot.1-1",
    "Pot.1-2",
    "Pot.1-3",
    "Pot.1-4",
    "Pot.2-1",
    "Pot.2-2",
    "Pot.2-3",
    "Pot.2-4",
    "Pot.3-1",
    "Pot.3-2",
    "Pot.3-3",
    "Pot.3-4",
    "Pot.4-1",
    "Pot.4-2",
    "Pot.4-3",
    "Pot.4-4",
  ],
  "Potager Bas": ["Pot.B", "Pot.BC"],
  "Pot.Table": ["Pot.Table"],
  "Pot.Prunier": ["Pot.Prunier"],
  "Bac C angle": ["Bac C angle"],
  "Bac R milieu": ["Bac R milieu"],
  "Bac C milieu": ["Bac C milieu"],
  "Bac R angle": ["Bac R angle"],
  "Bac terrasse": ["Bac terrasse"],
  "Grand bac": ["Grand bac"],
  "Cour 1": ["Cour 1"],
  "Cour 2": ["Cour 2"],
  "C. Triangle": ["C. Triangle"],
  "C. Fosse": ["C. Fosse"],
  "C. Terrasse": ["C. Terrasse"],
  "Regard eau": ["Regard eau"],
  "Séchoir H": ["Séchoir H", "Séchoir HB"],
  "Séchoir B": ["Séchoir B", "Séchoir HB"],
  Murette: ["Murette"],
  "Fig.J": ["Fig.J", "Figuier"],
  Murier: ["Murier", "Prairie murier"],
  "Tipi carré": ["Tipi carré"],
  Fontaine: ["Fontaine"],
  "En pot": ["En pot", "Pot"],
};

/* =============================================
   DÉFINITION DES ZONES
   shape: 'rect'|'grid'|'ellipse'|'circle'|'trapeze'|'triangle'|'semi-circle'
   w,h en pixels (échelle ~1.3px/cm)
   couleur fill/stroke
   ============================================= */
const ZONES_DEF = [
  // Serre & Ext
  {
    id: "serre",
    label: "Serre",
    shape: "rect",
    w: 234,
    h: 312,
    fill: "#a5d6a780",
    stroke: "#00796b",
    x: 300,
    y: 100,
  },
  {
    id: "ext-serre-s",
    label: "Ext. Serre S",
    shape: "rect",
    w: 234,
    h: 31,
    fill: "#a5d6a780",
    stroke: "#00796b",
    x: 300,
    y: 420,
  },
  {
    id: "ext-serre-e",
    label: "Ext. Serre E",
    shape: "rect",
    w: 31,
    h: 312,
    fill: "#a5d6a780",
    stroke: "#00796b",
    x: 534,
    y: 100,
  },
  {
    id: "ext-serre-w",
    label: "Ext. Serre W",
    shape: "rect",
    w: 31,
    h: 312,
    fill: "#a5d6a780",
    stroke: "#00796b",
    x: 269,
    y: 100,
  },
  {
    id: "ext-serre-clo",
    label: "Ext. Serre Clô.",
    shape: "rect",
    w: 234,
    h: 39,
    fill: "#a5d6a780",
    stroke: "#00796b",
    x: 300,
    y: 55,
  },
  {
    id: "ext-serre-bulle",
    label: "Ext. Serre Bulle",
    shape: "ellipse",
    w: 160,
    h: 80,
    fill: "#a5d6a780",
    stroke: "#00796b",
    x: 600,
    y: 200,
  },
  {
    id: "ext-serre-tipi",
    label: "Ext. Serre Tipi",
    shape: "circle",
    w: 80,
    h: 80,
    fill: "#a5d6a780",
    stroke: "#00796b",
    x: 600,
    y: 100,
  },
  // Potager
  {
    id: "pot-hn",
    label: "Pot.HN",
    shape: "rect",
    w: 507,
    h: 78,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 600,
    y: 30,
  },
  {
    id: "pot-bulle",
    label: "Pot.Bulle",
    shape: "ellipse",
    w: 150,
    h: 100,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 660,
    y: 250,
  },
  {
    id: "pot-he",
    label: "Pot.HE",
    shape: "rect",
    w: 218,
    h: 273,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 873,
    y: 108,
  },
  {
    id: "pot-hc",
    label: "Pot.HC",
    shape: "rect",
    w: 296,
    h: 31,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 600,
    y: 459,
  },
  {
    id: "potager-grille",
    label: "Pot.X-Y",
    shape: "grid",
    w: 350,
    h: 273,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 600,
    y: 500,
  },
  {
    id: "potager-bas",
    label: "Potager Bas",
    shape: "rect",
    w: 195,
    h: 195,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 900,
    y: 400,
  },
  {
    id: "pot-table",
    label: "Pot.Table",
    shape: "rect",
    w: 78,
    h: 117,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 900,
    y: 600,
  },
  {
    id: "pot-prunier",
    label: "Pot.Prunier",
    shape: "ellipse",
    w: 200,
    h: 120,
    fill: "#fdf8be80",
    stroke: "#fd9c00",
    x: 1000,
    y: 600,
  },
  // Bacs
  {
    id: "bac-c-angle",
    label: "Bac C angle",
    shape: "rect",
    w: 125,
    h: 125,
    fill: "#81d4fa80",
    stroke: "#029ef8",
    x: 1150,
    y: 100,
  },
  {
    id: "bac-r-milieu",
    label: "Bac R milieu",
    shape: "trapeze",
    w: 50,
    h: 140,
    fill: "#81d4fa80",
    stroke: "#029ef8",
    x: 1150,
    y: 230,
  },
  {
    id: "bac-c-milieu",
    label: "Bac C milieu",
    shape: "trapeze",
    w: 160,
    h: 150,
    fill: "#81d4fa80",
    stroke: "#029ef8",
    x: 1210,
    y: 230,
  },
  {
    id: "bac-r-angle",
    label: "Bac R angle",
    shape: "rect",
    w: 117,
    h: 78,
    fill: "#81d4fa80",
    stroke: "#029ef8",
    x: 1150,
    y: 385,
  },
  {
    id: "grand-bac",
    label: "Grand bac",
    shape: "trapeze",
    w: 318,
    h: 150,
    fill: "#81d4fa80",
    stroke: "#029ef8",
    x: 1150,
    y: 600,
  },
  // Cour & alentours
  {
    id: "cour1",
    label: "Cour 1",
    shape: "rect",
    w: 160,
    h: 47,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 50,
    y: 500,
  },
  {
    id: "cour2",
    label: "Cour 2",
    shape: "rect",
    w: 160,
    h: 47,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 50,
    y: 550,
  },
  {
    id: "cour-tri",
    label: "C. Triangle",
    shape: "triangle",
    w: 120,
    h: 93,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 50,
    y: 547,
  },
  {
    id: "c-fosse",
    label: "C. Fosse",
    shape: "rect",
    w: 160,
    h: 234,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 50,
    y: 650,
  },
  {
    id: "c-terrasse",
    label: "C. Terrasse",
    shape: "rect",
    w: 155,
    h: 234,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 215,
    y: 650,
  },
  {
    id: "regard-eau",
    label: "Regard eau",
    shape: "rect",
    w: 320,
    h: 78,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 50,
    y: 547,
  },
  {
    id: "bac-terrasse",
    label: "Bac terrasse",
    shape: "rect",
    w: 234,
    h: 117,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 1150,
    y: 470,
  },
  {
    id: "murette",
    label: "Murette",
    shape: "rect",
    w: 273,
    h: 30,
    fill: "rgba(188, 170, 164, 0.5)",
    stroke: "#795548",
    x: 600,
    y: 490,
  },

  // Séchoir
  {
    id: "sechoir-h",
    label: "Séchoir H",
    shape: "circle",
    w: 120,
    h: 120,
    fill: "rgba(248, 167, 241, 0.5)",
    stroke: "#f517e3",
    x: 100,
    y: 400,
  },
  {
    id: "sechoir-b",
    label: "Séchoir B",
    shape: "semi-circle",
    w: 100,
    h: 70,
    fill: "rgba(248, 167, 241, 0.5)",
    stroke: "#f517e3",
    x: 60,
    y: 465,
  },
  // Divers
  {
    id: "tipi-carre",
    label: "Tipi carré",
    shape: "rect",
    w: 31,
    h: 31,
    fill: "rgba(206, 147, 216, 0.5)",
    stroke: "#6a1b9a",
    x: 873,
    y: 459,
  },
  {
    id: "fontaine",
    label: "Fontaine",
    shape: "rect",
    w: 156,
    h: 47,
    fill: "rgba(128, 222, 234, 0.5)",
    stroke: "#00838f",
    x: 600,
    y: 800,
  },
  {
    id: "figuier",
    label: "Fig.J",
    shape: "circle",
    w: 60,
    h: 60,
    fill: "rgba(206, 147, 216, 0.5)",
    stroke: "#6a1b9a",
    x: 1400,
    y: 200,
  },
  {
    id: "murier",
    label: "Murier",
    shape: "ellipse",
    w: 230,
    h: 80,
    fill: "rgba(206, 147, 216, 0.5)",
    stroke: "#6a1b9a",
    x: 1380,
    y: 300,
  },
  {
    id: "en-pot",
    label: "En pot",
    shape: "rect",
    w: 120,
    h: 80,
    fill: "#f5f5f5",
    stroke: "var(--gris-moyen)",
    x: 1400,
    y: 500,
  },
];
// Tous les lieux (choix de Semis.Ou) rattachés à une zone du plan
const LIEUX_CONNUS = new Set(
  ZONES_DEF.flatMap((z) => ZONE_MAP[z.label] || [z.label]),
);
/* =============================================
   COULEURS DES ÉTIQUETTES SELON LE TYPE DE CULTURE
   Le type est reconnu grâce à son emoji, ce qui évite les
   problèmes d'espaces ou d'accents dans le texte du type.
   fond = pastel, bord = même teinte plus foncée
   ============================================= */
const COULEURS_TYPE = [
  {
    emoji: "🌼",
    nom: "Fleurs",
    fond: "rgba(255, 245, 157, 0.5)",
    bord: "#f9a825",
  }, // jaune
  {
    emoji: "🥬",
    nom: "Lég-feu.",
    fond: "rgba(200, 230, 201, 0.5)",
    bord: "#388e3c",
  }, // vert
  {
    emoji: "🌿",
    nom: "Arom.Méd",
    fond: "rgba(187, 222, 251, 0.5)",
    bord: "#1976d2",
  }, // bleu
  {
    emoji: "🍅",
    nom: "Lég-fru.",
    fond: "rgba(255, 205, 210, 0.5)",
    bord: "#d32f2f",
  }, // rouge
  {
    emoji: "🌾",
    nom: "Lég-gra.",
    fond: "rgba(255, 224, 178, 0.5)",
    bord: "#f57c00",
  }, // orange
  {
    emoji: "🥕",
    nom: "Lég-rac.",
    fond: "rgba(225, 190, 231, 0.5)",
    bord: "#8e24aa",
  }, // violet
  {
    emoji: "🫐",
    nom: "Petits Fruits",
    fond: "rgba(253, 203, 221, 0.5)",
    bord: "#f80f64",
  }, // rose
  {
    emoji: "🧅",
    nom: "Tub.bul.",
    fond: "rgba(215, 204, 200, 0.5)",
    bord: "#6d4c41",
  }, // marron
];

// Pas de type, ou type inconnu : gris
const COULEUR_DEFAUT = { fond: "var(--blanc)", bord: "var(--gris-clair)" };

/* =============================================
   SURFACE DE TRAVAIL ET FEUILLES A3 (impression, lignes de coupe)
   Déclarées avant les zones Vue : elles sont lues dès leur montage.
   Échelle 100 % = taille de l'écran (96 px par pouce).
   Zone utile d'une feuille : 400 x 276 mm (A3 moins 10 mm de marge,
   1 mm de sécurité en hauteur pour éviter une page blanche).
   Plan de 2000 x 1600 px  ->  2 colonnes x 2 lignes = 4 feuilles.
   ============================================= */
const A3_LARGEUR_MM = 420;
const A3_HAUTEUR_MM = 297;
const MARGE_MM = 10; // même valeur que la marge de @page dans plan.css
const MM_EN_PX = 96 / 25.4;

const PAGE_W_MM = A3_LARGEUR_MM - 2 * MARGE_MM; // 400
const PAGE_H_MM = A3_HAUTEUR_MM - 2 * MARGE_MM - 1; // 276
const PAGE_W = PAGE_W_MM * MM_EN_PX; // ~1511,8 px
const PAGE_H = PAGE_H_MM * MM_EN_PX; // ~1043,1 px

const NB_COL = 2; // 2 feuilles de large
const NB_LIG = 2; // 2 feuilles de haut

/* Agrandissement des zones et des étiquettes par rapport aux coordonnées enregistrées
   (1 = aucun). La surface de travail reste celle des 4 feuilles A3 : plus le facteur
   est grand, plus les zones sont grandes, et plus ce qui est loin à droite ou en bas
   risque de sortir de la surface. Les données (Plan, Semis) ne changent jamais. */
const FACTEUR_PLAN = 1.6;

const LARGEUR_PX = NB_COL * PAGE_W; // surface de travail affichée, en px écran
const HAUTEUR_PX = NB_LIG * PAGE_H;
const PLAN_W = LARGEUR_PX / FACTEUR_PLAN; // même surface, en unités du plan
const PLAN_H = HAUTEUR_PX / FACTEUR_PLAN;
const TUILE_W = PAGE_W / FACTEUR_PLAN; // une feuille, en unités du plan
const TUILE_H = PAGE_H / FACTEUR_PLAN;

// Les feuilles A3 à imprimer, de gauche à droite puis de haut en bas : numéro et coin haut-gauche (unités du plan)
const FEUILLES = [];
for (let l = 0; l < NB_LIG; l++) {
  for (let c = 0; c < NB_COL; c++) {
    FEUILLES.push({
      numero: FEUILLES.length + 1,
      x: c * TUILE_W,
      y: l * TUILE_H,
    });
  }
}

// Noms des zones : taille (en unités du plan, ≈ 14 px à l'écran à zoom 100 %) et alignement sur la boîte de la zone
const TAILLE_NOM = 9;
const ALIGNEMENT_NOM = "gauche"; // 'gauche' | 'centre'

function couleurType(type) {
  if (!type) return COULEUR_DEFAUT;
  const t = String(type);
  return COULEURS_TYPE.find((c) => t.includes(c.emoji)) || COULEUR_DEFAUT;
}
/* =============================================
   ÉTAT
   ============================================= */
// État lu par le HTML : Vue redessine quand il change (partagé par toutes les zones)
const etat = Vue.reactive({
  charge: false, // true quand les données sont chargées
  mode: "view", // 'view' | 'edit' | 'plant' | 'select'
  modifie: false, // vrai tant que des changements ne sont pas sauvegardés
  enregistrement: false, // sauvegarde en cours
  nbPlantes: 0, // lignes Semis gardées (zone et recherche du panneau non comptées)
  tailleEtiquettes: 1, // facteur de taille commun à toutes les étiquettes (option du widget)
  modeTablette: "auto", // 'auto' | 'oui' | 'non' (option du widget)
  coupuresVisibles: false, // lignes de coupe A3 affichées
  voirClotures: false, // case « Voir les lignes clôturées » (rangée ⋯ Plus)
  outilsOuverts: false, // rangée « ⋯ Plus » de la barre ouverte
  colonnesManquantes: [], // colonnes nécessaires absentes (ex. 'Semis.Positions')
  lieuxInconnus: [], // lieux des plantes affichées rattachés à aucune zone (à ajouter dans ZONE_MAP)
  quotaDepasse: [], // plantes affichées avec plus de pieds posés que leur quota (« Nom - Variété »)
  zoneActive: null, // label de la zone cliquée (filtre du panneau), null = toutes
  recherche: "", // texte tapé dans le champ du panneau
  etiquetteChoisie: null, // id de la ligne Semis choisie dans le panneau (pose en 2 touches)
  panneau: [], // plantes affichées dans le panneau (voir recalculerPanneau)
  zonePos: {}, // id zone → { x, y, rot, w, h } (table Plan, puis déplacements) ; sans entrée = ZONES_DEF
  zonesSelectionnees: [], // ids des zones prises dans la sélection (mode Sélection)
  placements: [], // étiquettes posées : [{ uid, pid, x, y, n }]  pid = id de la ligne Semis, n = pieds
  fiches: {}, // id de la ligne Semis → ce qu'affiche son étiquette (voir recalculerFiches)
  etiquettesSelectionnees: [], // uid des étiquettes prises dans la sélection (mode Sélection)
  rectangle: null, // rectangle de sélection en cours de tracé : { x0, y0, x1, y1 } (x1, y1 suivent le pointeur)
  fenetre: null, // fenêtre ouverte (#appFenetre) : { type: 'reinit' | 'suppr' | 'pose' | 'pieds', nom, saisie, max }, null = fermée
  succes: "", // message de succès (disparaît seul)
  erreur: "", // erreur de sauvegarde (jusqu'au prochain clic)
  message: "", // erreur de chargement, jusqu'au prochain chargement réussi
});
const afficherSucces = creerMessageTemporaire((texte) => {
  etat.succes = texte;
});
effacerAuClic(() => {
  etat.erreur = "";
});

// Données qui ne sont pas lues par le HTML (le panneau en reçoit une copie dans etat.panneau)
let records = [];
let lignesRecues = []; // dernières lignes reçues de Grist : refiltrées quand la case « clôturées » change
let recordsParId = new Map(); // id de la ligne Semis → enregistrement
let prochainUid = 1;
let signaturePositions = "";
let finGlissement = 0;
let actionFenetre = null; // ce que fait « Valider » dans la fenêtre (une fonction : Vue n'a pas à la suivre)
// Zones à dessiner : ZONES_DEF (forme, couleurs) + position du moment. Recalculée seule quand etat.zonePos change.
const zonesAffichees = Vue.computed(() =>
  ZONES_DEF.map((z) => ({ ...z, ...positionZone(z) })),
);

// Noms des zones : au-dessus de la boîte englobante de chaque zone (tournée comprise), jamais hors du plan.
// Recalculés seuls quand une zone bouge ou tourne (boiteZone lit etat.zonePos).
const nomsAffiches = Vue.computed(() =>
  ZONES_DEF.map((z) => {
    const b = boiteZone(z.id);
    return {
      id: z.id,
      label: z.label,
      couleur: z.stroke,
      x: ALIGNEMENT_NOM === "centre" ? (b.x0 + b.x1) / 2 : b.x0,
      y: Math.max(TAILLE_NOM, b.y0 - 3),
    };
  }),
);

// Cadre orange du mode Sélection : le rectangle en cours de tracé, sinon la boîte autour du groupe choisi
// (elle suit seule le groupe pendant son déplacement). null = rien à dessiner.
const cadreSelection = Vue.computed(() => {
  const r = etat.rectangle;
  if (r) {
    return {
      x: Math.min(r.x0, r.x1),
      y: Math.min(r.y0, r.y1),
      largeur: Math.abs(r.x1 - r.x0),
      hauteur: Math.abs(r.y1 - r.y0),
      trace: true,
    };
  }
  const b = boiteSelection();
  if (!b) return null;
  return {
    x: b.x0 - 4,
    y: b.y0 - 4,
    largeur: b.x1 - b.x0 + 8,
    hauteur: b.y1 - b.y0 + 8,
    trace: false,
  };
});

// Étiquettes à dessiner : position et pieds de chaque étiquette + sa fiche (nom, taille, couleurs).
// Une étiquette dont la ligne Semis n'est plus affichée n'est pas dessinée (elle reste dans la sauvegarde).
const etiquettesAffichees = Vue.computed(() =>
  etat.placements
    .filter((p) => etat.fiches[p.pid])
    .map((p) => ({
      ...etat.fiches[p.pid],
      uid: p.uid,
      x: p.x,
      y: p.y,
      pieds: pieds(p),
    })),
);

/* =============================================
   ZONES VUE
   ============================================= */
Vue.createApp({
  setup() {
    return {
      etat,
      pluriel,
      tabletteActive,
      choisirMode,
      sauvegarder,
      reinitialiserPlantes,
      agrandir,
      reduire,
      ajusterZoom,
      changerTaille,
      sauverTaille,
      changerModeTablette,
      basculerCoupures,
      imprimer,
    };
  },
}).mount("#appBarre");

Vue.createApp({
  setup() {
    return {
      etat,
      tabletteActive,
      choisirZone,
      choisirEtiquette,
      peutGlisser,
      commencerGlissement,
    };
  },
}).mount("#appPanneau");

Vue.createApp({
  setup() {
    return {
      etat,
      zonesAffichees,
      tabletteActive,
      transformZone,
      pointsZone,
      cheminDemiCercle,
      appuyerZone,
      pivoterZone,
    };
  },
}).mount("#appZones");

Vue.createApp({
  setup() {
    return {
      etat,
      etiquettesAffichees,
      tabletteActive,
      transformEtiquette,
      appuyerEtiquette,
      doubleClicEtiquette,
      supprimerEtiquette,
    };
  },
}).mount("#appPlantes");

Vue.createApp({
  setup() {
    return { nomsAffiches, TAILLE_NOM, ALIGNEMENT_NOM };
  },
}).mount("#appNoms");

Vue.createApp({
  setup() {
    return { etat, NB_COL, NB_LIG, TUILE_W, TUILE_H, PLAN_W, PLAN_H };
  },
}).mount("#appCoupures");

Vue.createApp({
  setup() {
    return { cadreSelection };
  },
}).mount("#appSelection");

Vue.createApp({
  setup() {
    return { FEUILLES, PAGE_W_MM, PAGE_H_MM, TUILE_W, TUILE_H };
  },
}).mount("#appImpression");

Vue.createApp({
  setup() {
    return {
      etat,
      fenetreValide,
      changerNombre,
      validerFenetre,
      fermerFenetre,
    };
  },
}).mount("#appFenetre");

// Le filtre du panneau change (texte tapé, zone cliquée) : la liste est recalculée
Vue.watch(() => [etat.recherche, etat.zoneActive], recalculerPanneau);

// Case « Voir les lignes clôturées » : on refiltre les lignes déjà reçues (désactivée s'il y a des changements non sauvegardés)
Vue.watch(
  () => etat.voirClotures,
  () => afficherSemis(lignesRecues),
);
/* =============================================
   MODE TABLETTE
   ============================================= */
function tabletteActive() {
  if (etat.modeTablette === "oui") return true;
  if (etat.modeTablette === "non") return false;
  return matchMedia("(pointer: coarse)").matches;
}

function changerModeTablette() {
  etat.modeTablette = { auto: "oui", oui: "non", non: "auto" }[
    etat.modeTablette
  ];
  grist.setOption("modeTablette", etat.modeTablette); // toutes les zones lisent tabletteActive()
}

const LIMITE_PAR_PLANTES = true; // false = autant d'étiquettes qu'on veut par ligne

function placementsDe(pid) {
  return etat.placements.filter((p) => p.pid === pid);
}
function pieds(p) {
  return Math.max(1, parseInt(p.n) || 1);
}

function piedsPlaces(pid) {
  return placementsDe(pid).reduce((s, p) => s + pieds(p), 0);
}
// Total de pieds posés par plante, calculé en un seul passage
function totauxPieds() {
  const t = new Map();
  etat.placements.forEach((p) => t.set(p.pid, (t.get(p.pid) || 0) + pieds(p)));
  return t;
}

function resteAPlacer(r) {
  return maxPlacements(r) - piedsPlaces(r.id);
}

// Double-clic ou appui long sur une étiquette : change son nombre de pieds
function modifierNombre(uid) {
  const p = etat.placements.find((x) => x.uid === uid);
  const r = p && recordsParId.get(p.pid);
  if (!r) return;
  const max = maxPlacements(r) - (piedsPlaces(p.pid) - pieds(p)); // quota dispo pour cette étiquette
  ouvrirFenetre(
    {
      type: "pieds",
      nom: libelle({ nom: r.Nom || "", variete: r.Variete || "" }),
      saisie: String(pieds(p)),
      max: Math.max(1, max),
    },
    (n) => {
      p.n = n;
      etat.modifie = true;
      recalculerPanneau();
    },
  );
}

function maxPlacements(r) {
  if (!LIMITE_PAR_PLANTES) return Infinity;
  return Math.max(1, parseInt(r.Plantes) || 0);
}

// Positions enregistrées pour une ligne Semis : [{x, y}, ...]
function lirePositions(r) {
  let liste = [];
  if (r.Positions) {
    try {
      const j = JSON.parse(r.Positions);
      if (Array.isArray(j)) {
        liste = j.filter((p) => p && isFinite(p.x) && isFinite(p.y));
      }
    } catch (e) {
      console.warn("Positions illisibles, ligne", r.id, e);
    }
  }
  return liste;
}

let planRecords = []; // lignes de la table Plan

// Glissement en cours
let drag = null;

// Déplacement de la vue
let pan = { active: false, startX: 0, startY: 0, ox: 0, oy: 0, x: 0, y: 0 };
let scale = 1; // zoom du plan (à ne pas confondre avec etat.tailleEtiquettes)

const NB_CAR_MAX = 12; // longueur maximale du nom et de la variété

/* =============================================
   GRIST
   ============================================= */
// Placements reconstruits depuis la colonne Positions, seulement si elle a changé
function lirePlacements() {
  const signature = records
    .map((r) => r.id + ":" + (r.Positions || ""))
    .join("|");
  if (signature === signaturePositions) return;
  signaturePositions = signature;
  etat.placements = [];
  records.forEach((r) => {
    lirePositions(r).forEach((p) => {
      etat.placements.push({
        uid: prochainUid++,
        pid: r.id,
        x: p.x,
        y: p.y,
        n: p.n,
      });
    });
  });
}

// Positions des zones enregistrées dans la table Plan (résultat de fetchTable)
// ?? : un 0 enregistré est une vraie valeur (zone contre le bord gauche ou haut) ; seule une case vide prend la valeur de ZONES_DEF.
// Largeur et hauteur gardent || : une zone de taille 0 n'a pas de sens.
function lirePlan(tablePlan) {
  planRecords = tableEnLignes(tablePlan);
  planRecords.forEach((pr) => {
    const z = ZONES_DEF.find((z) => z.label === pr.Zone);
    if (!z) return;
    etat.zonePos[z.id] = {
      x: pr.X ?? z.x,
      y: pr.Y ?? z.y,
      rot: pr.Rotation || 0,
      w: pr.Largeur || z.w,
      h: pr.Hauteur || z.h,
    };
  });
}

// Lieux des plantes affichées qu'aucune zone ne regroupe : leurs plantes ne sortent jamais au clic sur une zone
function lieuxHorsZones() {
  const inconnus = new Set();
  records.forEach((r) =>
    listeChoix(r.Ou).forEach((l) => {
      if (!LIEUX_CONNUS.has(l)) inconnus.add(l);
    }),
  );
  return [...inconnus].sort((a, b) => a.localeCompare(b, "fr"));
}

async function afficherSemis(recs) {
  // Appelée par Grist au chargement, puis à chaque modification de Semis (et quand la case « clôturées » change)
  lignesRecues = recs;
  try {
    const tablePlan = await grist.docApi.fetchTable("Plan");
    etat.colonnesManquantes = [
      ...colonnesAbsentes(recs[0], COLONNES_SEMIS).map((c) => "Semis." + c),
      ...colonnesAbsentes(tablePlan, COLONNES_PLAN).map((c) => "Plan." + c),
    ];
    if (etat.colonnesManquantes.length) {
      // Pas de plan faux : aucune étiquette (la sauvegarde est bloquée dans la barre)
      records = [];
      recordsParId = new Map();
      etat.placements = [];
      signaturePositions = "";
      etat.fiches = {};
    } else {
      // Ligne clôturée (fin de saison, « Devenir plante mère ») : masquée, sauf si la case est cochée.
      // Sans colonne Cloture, rien n'est masqué.
      records = recs.filter(
        (r) =>
          (etat.voirClotures || !r.Cloture) && (r.Plantes > 0 || r.A_produire),
      );
      recordsParId = new Map(records.map((r) => [r.id, r]));
      recalculerFiches();
      // Changements en cours : on ne relit ni les étiquettes ni les zones avant la sauvegarde
      if (!etat.modifie) {
        lirePlacements();
        lirePlan(tablePlan);
      }
    }
    etat.nbPlantes = records.length;
    etat.lieuxInconnus = lieuxHorsZones();
    etat.message = "";
    etat.charge = true;
  } catch (err) {
    console.error("❌ Erreur lors du chargement des données Grist :", err);
    etat.message = TEXTES.erreurChargement(err.message);
  }
  recalculerPanneau();
}

grist.ready({ requiredAccess: "full" });
// includeColumns : reçoit aussi les colonnes masquées dans la vue (Positions comprise)
grist.onRecords(afficherSemis, { includeColumns: "normal" });

/* =============================================
   MODE
   ============================================= */
function choisirMode(m) {
  etat.mode = m;
  vp.classList.toggle("edit-mode", m === "edit" || m === "select");
  if (m !== "select") {
    etat.zonesSelectionnees = [];
    etat.etiquettesSelectionnees = [];
  }
  if (m !== "plant") etat.etiquetteChoisie = null;
}

/* =============================================
   RENDU ZONES
   ============================================= */
function positionZone(z) {
  return etat.zonePos[z.id] || { x: z.x, y: z.y, rot: 0, w: z.w, h: z.h };
}

// Position d'une zone (st : x, y, rot, w, h) → attribut transform du SVG
function transformZone(st) {
  return `translate(${st.x},${st.y}) rotate(${st.rot},${st.w / 2},${st.h / 2})`;
}

// Sommets d'un trapèze (angles droits en haut, incliné en bas) ou d'un triangle (angle droit en haut à gauche)
function pointsZone(z) {
  if (z.shape === "trapeze")
    return `0,0 ${z.w},0 ${z.w},${z.h} 0,${z.h * 0.85}`;
  return `0,0 ${z.w},0 0,${z.h}`;
}

// Tracé d'un demi-cercle (côté plat en haut)
function cheminDemiCercle(z) {
  return `M0,0 A${z.w / 2},${z.h} 0 0,1 ${z.w},0 Z`;
}

function pivoterZone(zid, deg) {
  if (etat.mode !== "edit") return;
  const z = ZONES_DEF.find((x) => x.id === zid);
  const st = positionZone(z);
  etat.zonePos[zid] = { ...st, rot: (st.rot + deg) % 360 };
  etat.modifie = true; // Vue redessine la zone et son nom
}

function transformEtiquette(p) {
  return `translate(${p.x},${p.y}) scale(${etat.tailleEtiquettes / FACTEUR_PLAN})`;
}

/* =============================================
   ÉTIQUETTES POSÉES (#appPlantes)
   ============================================= */
// Ce qu'affiche l'étiquette de chaque ligne Semis (copié dans etat : Vue ne suit pas recordsParId)
function recalculerFiches() {
  const fiches = {};
  records.forEach((r) => {
    const { nom, var_, w, h } = dimensionsEtiquette(r);
    const c = couleurType(r.Type);
    fiches[r.id] = {
      nom,
      variete: var_,
      titre: libelle({ nom: r.Nom || "", variete: r.Variete || "" }),
      cloture: !!r.Cloture,
      w,
      h,
      fond: c.fond,
      bord: c.bord,
    };
  });
  etat.fiches = fiches;
}

// Appui sur une étiquette : déplacement du groupe (Sélection) ou de l'étiquette (Placer plantes)
function appuyerEtiquette(e, uid) {
  if (etat.mode === "select") {
    demarrerDeplacementSelection(e, "plant", uid);
    return;
  }
  if (etat.mode !== "plant") return;
  commencerGlissementEtiquette(e, uid);
  if (e.pointerType === "touch") attendreAppuiLong(e, uid);
}

// Double-clic (souris) : nombre de pieds
function doubleClicEtiquette(uid) {
  if (etat.mode === "plant") modifierNombre(uid);
}

// Appui long au doigt (500 ms sans bouger) : nombre de pieds
function attendreAppuiLong(e, uid) {
  const x0 = e.clientX,
    y0 = e.clientY;
  const minuteur = setTimeout(() => {
    drag = null; // annule le glissement en cours
    modifierNombre(uid);
  }, 500);
  const annuler = (ev) => {
    if (
      ev.type === "pointermove" &&
      Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8
    )
      return;
    clearTimeout(minuteur);
    window.removeEventListener("pointermove", annuler);
    window.removeEventListener("pointerup", annuler);
  };
  window.addEventListener("pointermove", annuler);
  window.addEventListener("pointerup", annuler);
}

function retirerEtiquette(uid) {
  etat.placements = etat.placements.filter((p) => p.uid !== uid);
  etat.modifie = true;
  recalculerPanneau();
}

// Croix × : au doigt, on confirme (un appui accidentel est vite arrivé) ; à la souris, l'étiquette part tout de suite
function supprimerEtiquette(e, uid) {
  if (e.pointerType !== "touch") {
    retirerEtiquette(uid);
    return;
  }
  const p = etat.placements.find((x) => x.uid === uid);
  const f = p && etat.fiches[p.pid];
  ouvrirFenetre({ type: "suppr", nom: f ? f.titre : "" }, () =>
    retirerEtiquette(uid),
  );
}

/* =============================================
   FENÊTRE (#appFenetre) : confirmation ou nombre de pieds
   ============================================= */
function ouvrirFenetre(fenetre, action) {
  etat.fenetre = fenetre;
  actionFenetre = action;
  if (avecNombre() && !tabletteActive()) donnerLeFocus("fenetreNombre"); // au doigt : pas de clavier, les boutons − et + suffisent
}

function fermerFenetre() {
  etat.fenetre = null;
  actionFenetre = null;
}

// La fenêtre demande-t-elle un nombre de pieds ?
function avecNombre() {
  return etat.fenetre.type === "pose" || etat.fenetre.type === "pieds";
}

// Nombre tapé, ramené au maximum ; null si ce n'est pas un entier d'au moins 1
function nombreFenetre() {
  const n = entierOuNull(etat.fenetre.saisie);
  if (n === null || n < 1) return null;
  return Math.min(n, etat.fenetre.max);
}

function fenetreValide() {
  return !avecNombre() || nombreFenetre() !== null;
}

// Boutons − et + : entre 1 et le maximum
function changerNombre(ecart) {
  const n = (entierOuNull(etat.fenetre.saisie) || 1) + ecart;
  etat.fenetre.saisie = String(Math.min(Math.max(1, n), etat.fenetre.max));
}

function validerFenetre() {
  if (!fenetreValide()) return;
  const action = actionFenetre;
  const n = avecNombre() ? nombreFenetre() : null;
  fermerFenetre();
  action(n);
}

/* =============================================
   PANNEAU (#appPanneau)
   ============================================= */
// Copie dans etat.panneau des plantes à afficher, filtrées par le texte tapé et la zone cliquée.
// Calcule aussi les plantes dont le quota est dépassé (toutes les plantes affichées, sans les filtres du panneau).
// À appeler après chaque changement des étiquettes posées (le watch s'occupe des filtres).
function recalculerPanneau() {
  const saisie = normaliser(etat.recherche);
  const lieuxZone = etat.zoneActive
    ? ZONE_MAP[etat.zoneActive] || [etat.zoneActive]
    : null;
  const totaux = totauxPieds();
  etat.quotaDepasse = records
    .filter((r) => (totaux.get(r.id) || 0) > maxPlacements(r))
    .map((r) => libelle({ nom: r.Nom || "", variete: r.Variete || "" }));
  etat.panneau = records
    .filter((r) =>
      correspondRecherche(
        normaliser((r.Nom || "") + " " + (r.Variete || "")),
        saisie,
      ),
    )
    .filter(
      (r) => !lieuxZone || listeChoix(r.Ou).some((l) => lieuxZone.includes(l)),
    )
    .map((r) => {
      const places = totaux.get(r.id) || 0;
      const max = maxPlacements(r);
      const c = couleurType(r.Type);
      return {
        id: r.id,
        nom: r.Nom || "",
        variete: r.Variete || "",
        lieux: listeChoix(r.Ou).join(", "),
        places,
        max,
        complet: max - places <= 0,
        depasse: places > max,
        cloture: !!r.Cloture,
        fond: c.fond,
        bord: c.bord,
      };
    });
}

// Clic sur une zone du plan (ou ✕ du panneau avec null) : filtre du panneau
function choisirZone(label) {
  etat.zoneActive = label;
}

// Pose en deux touches : toucher la plante, puis le plan ; re-toucher = désélectionner
function choisirEtiquette(p) {
  if (Date.now() - finGlissement < 400) return; // fin d'un glissement, pas un vrai clic
  if (etat.mode !== "plant" || p.complet) return;
  etat.etiquetteChoisie = etat.etiquetteChoisie === p.id ? null : p.id;
}

// Glisser-déposer depuis le panneau : à la souris seulement
function peutGlisser(p) {
  return (
    etat.mode === "plant" &&
    !p.complet &&
    !matchMedia("(pointer: coarse)").matches
  );
}
function commencerGlissement(e, p) {
  e.dataTransfer.setData("plantId", p.id);
}

/* =============================================
   DÉPLACER UNE ZONE (mode Éditer)
   ============================================= */
function appuyerZone(e, z) {
  if (etat.mode === "plant" && etat.etiquetteChoisie) return;
  if (etat.mode === "select") {
    demarrerDeplacementSelection(e, "zone", z.id);
    return;
  }
  if (etat.mode !== "edit") {
    // Mode view/plant → sélection de zone
    choisirZone(z.label);
    return;
  }
  e.preventDefault();
  e.stopPropagation();
  // Clic sur poignée rotation ?
  if (e.target.classList.contains("zone__poignee")) {
    pivoterZone(z.id, 15);
    return;
  }
  const st = positionZone(z);
  const pt = pointDuPlan(e, svg);
  drag = {
    type: "zone",
    zid: z.id,
    startX: pt.x,
    startY: pt.y,
    origX: st.x,
    origY: st.y,
  };
}

function commencerGlissementEtiquette(e, uid) {
  if (etat.mode !== "plant") return;
  e.preventDefault();
  capturer(e);
  const p = etat.placements.find((x) => x.uid === uid);
  if (!p) return;
  const pt = pointDuPlan(e, svg);
  drag = {
    type: "plant",
    uid,
    p,
    startX: pt.x,
    startY: pt.y,
    origX: p.x,
    origY: p.y,
  };
}

/* =============================================
   DÉPLACER LA VUE ET GLISSER
   ============================================= */
const svg = document.getElementById("plan");
const vp = document.getElementById("viewport");

// Dépôt depuis le panneau
svg.addEventListener("dragover", (e) => {
  if (etat.mode === "plant") e.preventDefault();
});
function poserEtiquette(id, pt) {
  const r = recordsParId.get(id);
  if (!r) return;
  const reste = resteAPlacer(r);
  if (reste <= 0) return;

  const np = {
    uid: prochainUid++,
    pid: id,
    x: Math.round(pt.x),
    y: Math.round(pt.y),
    n: 1,
  };
  limiterAuPlan(np);

  if (reste === 1) {
    ajouterEtiquette(np);
    return;
  }
  // Plusieurs pieds à placer : on demande combien ; Annuler ne pose rien
  ouvrirFenetre(
    {
      type: "pose",
      nom: libelle({ nom: r.Nom || "", variete: r.Variete || "" }),
      saisie: "1",
      max: reste,
    },
    (n) => {
      np.n = n;
      ajouterEtiquette(np);
    },
  );
}

// Étiquette prête : Vue la dessine. Quota atteint → la plante choisie est désélectionnée.
function ajouterEtiquette(np) {
  etat.placements.push(np);
  etat.modifie = true;
  recalculerPanneau();
  const r = recordsParId.get(np.pid);
  if (etat.etiquetteChoisie === np.pid && (!r || resteAPlacer(r) <= 0))
    etat.etiquetteChoisie = null;
}
svg.addEventListener("drop", (e) => {
  if (etat.mode !== "plant") return;
  e.preventDefault();
  const id = parseInt(e.dataTransfer.getData("plantId"));
  if (!id) return;
  poserEtiquette(id, pointDuPlan(e, svg));
});
svg.addEventListener("click", (e) => {
  if (etat.mode !== "plant" || !etat.etiquetteChoisie || etat.fenetre) return;
  if (e.target.closest(".etiquette")) return; // un clic sur une étiquette ne pose rien
  poserEtiquette(etat.etiquetteChoisie, pointDuPlan(e, svg));
});

// Déplacer la vue : bouton du milieu dans tous les modes, n'importe quel bouton en mode Vue
vp.addEventListener("pointerdown", (e) => {
  if (drag || pointeurs.size >= 2) return;
  if (e.button !== 1 && etat.mode !== "view") return;
  pan.active = true;
  pan.startX = e.clientX;
  pan.startY = e.clientY;
  pan.ox = pan.x;
  pan.oy = pan.y;
  vp.classList.add("grabbing");
});
window.addEventListener("pointermove", (e) => {
  if (!pan.active || pincement) return;
  pan.x = pan.ox + e.clientX - pan.startX;
  pan.y = pan.oy + e.clientY - pan.startY;
  appliquerZoom();
});
window.addEventListener("pointerup", () => {
  pan.active = false;
  vp.classList.remove("grabbing");
});

// Zoom molette
vp.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    scale = Math.min(3, Math.max(0.2, scale * delta));
    appliquerZoom();
  },
  { passive: false },
);

const pointeurs = new Map(); // doigts posés : id → {x, y}
let pincement = null; // état du geste à deux doigts

function mesurerDoigts() {
  const [a, b] = [...pointeurs.values()];
  return {
    cx: (a.x + b.x) / 2,
    cy: (a.y + b.y) / 2,
    d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
  };
}

// true : cet écouteur passe AVANT les autres (certains font stopPropagation)
vp.addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType !== "touch") return;
    pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointeurs.size === 2) {
      const m = mesurerDoigts();
      pincement = { d: m.d, cx: m.cx, cy: m.cy, scale, px: pan.x, py: pan.y };
      drag = null; // le 2e doigt annule un glissement en cours
      pan.active = false;
      vp.classList.remove("grabbing");
    }
  },
  true,
);

window.addEventListener("pointermove", (e) => {
  if (!pointeurs.has(e.pointerId)) return;
  pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!pincement || pointeurs.size < 2) return;

  const m = mesurerDoigts();
  const r = vp.getBoundingClientRect();
  const s = Math.min(3, Math.max(0.2, (pincement.scale * m.d) / pincement.d));
  const k = s / pincement.scale;
  // le point du plan qui était sous les doigts y reste
  pan.x = m.cx - r.left - (pincement.cx - r.left - pincement.px) * k;
  pan.y = m.cy - r.top - (pincement.cy - r.top - pincement.py) * k;
  scale = s;
  appliquerZoom();
});

function finDoigt(e) {
  pointeurs.delete(e.pointerId);
  if (pointeurs.size < 2) pincement = null;
}
window.addEventListener("pointerup", finDoigt);
window.addEventListener("pointercancel", finDoigt);

function appliquerZoom() {
  svg.style.transform = `translate(${pan.x}px,${pan.y}px) scale(${scale})`;
}

function agrandir() {
  scale = Math.min(3, scale * 1.2);
  appliquerZoom();
}
function reduire() {
  scale = Math.max(0.2, scale * 0.8);
  appliquerZoom();
}

// Pendant le glissement du curseur : redessine seulement
function changerTaille(valeur) {
  etat.tailleEtiquettes = valeur / 100; // Vue redessine les étiquettes
}

// Quand on relâche le curseur : mémorise la taille dans les options du widget Grist
function sauverTaille(valeur) {
  grist.setOption("tailleEtiquettes", valeur / 100);
}

// Au chargement : relit la taille et le mode tablette mémorisés
grist.onOptions(function (options) {
  if (options && options.tailleEtiquettes)
    etat.tailleEtiquettes = options.tailleEtiquettes;
  if (options && options.modeTablette) etat.modeTablette = options.modeTablette;
});

function pointDuPlan(e, svgEl) {
  const rect = svgEl.getBoundingClientRect();
  const vb = svgEl.viewBox.baseVal;
  return {
    x: ((e.clientX - rect.left) * vb.width) / rect.width,
    y: ((e.clientY - rect.top) * vb.height) / rect.height,
  };
}
function capturer(e) {
  if (e.pointerType !== "touch") return;
  try {
    svg.setPointerCapture(e.pointerId);
  } catch (err) {}
}

/* =============================================
   SAUVEGARDE
   ============================================= */
async function sauvegarder() {
  etat.enregistrement = true;
  try {
    const actions = [];

    // Positions zones → table Plan
    ZONES_DEF.forEach((z) => {
      const st = positionZone(z);
      const pr = planRecords.find((p) => p.Zone === z.label);
      if (pr) {
        actions.push([
          "UpdateRecord",
          "Plan",
          pr.id,
          {
            X: Math.round(st.x),
            Y: Math.round(st.y),
            Rotation: st.rot,
            Largeur: st.w,
            Hauteur: st.h,
          },
        ]);
      } else {
        actions.push([
          "AddRecord",
          "Plan",
          null,
          {
            Zone: z.label,
            X: Math.round(st.x),
            Y: Math.round(st.y),
            Rotation: st.rot,
            Largeur: st.w,
            Hauteur: st.h,
          },
        ]);
      }
    });

    // Étiquettes des plantes → table Semis (colonne Positions)
    const parPlante = {};
    etat.placements.forEach((p) => {
      (parPlante[p.pid] = parPlante[p.pid] || []).push({
        x: Math.round(p.x),
        y: Math.round(p.y),
        n: pieds(p),
      });
    });

    Object.entries(parPlante).forEach(([id, liste]) => {
      actions.push([
        "UpdateRecord",
        "Semis",
        parseInt(id),
        {
          Positions: JSON.stringify(liste),
        },
      ]);
    });

    records.forEach((r) => {
      if (!parPlante[r.id] && r.Positions) {
        actions.push(["UpdateRecord", "Semis", r.id, { Positions: null }]);
      }
    });

    await grist.docApi.applyUserActions(actions);
    etat.modifie = false;
    signaturePositions = "";
    // Relire Plan : les zones ajoutées ont maintenant un id
    planRecords = tableEnLignes(await grist.docApi.fetchTable("Plan"));
    afficherSucces(TEXTES.sauvegarde);
  } catch (err) {
    console.error("❌ Erreur lors de la sauvegarde :", err);
    etat.erreur = TEXTES.echecEnregistrement(err.message);
  } finally {
    etat.enregistrement = false;
  }
}
function reinitialiserPlantes() {
  ouvrirFenetre({ type: "reinit" }, () => {
    etat.placements = [];
    etat.modifie = true;
    recalculerPanneau();
  });
}
/* ---------------------------------------------
   Taille de la surface de travail (appelée au chargement)
   --------------------------------------------- */
function initTailleDuPlan() {
  svg.setAttribute("width", LARGEUR_PX);
  svg.setAttribute("height", HAUTEUR_PX);
  svg.setAttribute("viewBox", `0 0 ${PLAN_W} ${PLAN_H}`);
  ajusterZoom();
}

/* Zoom qui fait tenir toute la surface de travail dans la fenêtre */
function ajusterZoom() {
  scale = Math.min(
    vp.clientWidth / LARGEUR_PX,
    vp.clientHeight / HAUTEUR_PX,
    1,
  );
  pan.x = 0;
  pan.y = 0;
  appliquerZoom();
}

// Lignes de coupe A3 à l'écran (zone #appCoupures)
function basculerCoupures() {
  etat.coupuresVisibles = !etat.coupuresVisibles;
}

// Mise en place de la surface de travail au chargement
initTailleDuPlan();
/* ---------------------------------------------
   Dimensions d'une étiquette, en unités du plan
   --------------------------------------------- */
function dimensionsEtiquette(r) {
  const nom = (r.Nom || "").substring(0, NB_CAR_MAX);
  const var_ = (r.Variete || "").substring(0, NB_CAR_MAX);
  const w = Math.max(nom.length, var_.length) * 5.2 + 10;
  const h = var_ ? 26 : 16;
  return { nom, var_, w, h };
}

function tailleEtiquette(p) {
  const r = recordsParId.get(p.pid);
  const d = r ? dimensionsEtiquette(r) : { w: 60, h: 26 };
  const k = etat.tailleEtiquettes / FACTEUR_PLAN;
  return { w: d.w * k, h: d.h * k };
}

// Empêche une étiquette de sortir de la surface de travail
function limiterAuPlan(p) {
  const t = tailleEtiquette(p);
  p.x = Math.min(Math.max(p.x, 0), Math.max(0, PLAN_W - t.w));
  p.y = Math.min(Math.max(p.y, 0), Math.max(0, PLAN_H - t.h));
}

/* ---------------------------------------------
   Boîtes englobantes (zone tournée comprise)
   --------------------------------------------- */
function boiteZone(zid) {
  const z = ZONES_DEF.find((x) => x.id === zid);
  const st = positionZone(z);
  const cx = st.x + st.w / 2;
  const cy = st.y + st.h / 2;
  const a = ((st.rot || 0) * Math.PI) / 180;

  const coins = [
    [0, 0],
    [st.w, 0],
    [st.w, st.h],
    [0, st.h],
  ].map(([px, py]) => {
    const dx = px - st.w / 2;
    const dy = py - st.h / 2;
    return [
      cx + dx * Math.cos(a) - dy * Math.sin(a),
      cy + dx * Math.sin(a) + dy * Math.cos(a),
    ];
  });

  return {
    x0: Math.min(...coins.map((c) => c[0])),
    x1: Math.max(...coins.map((c) => c[0])),
    y0: Math.min(...coins.map((c) => c[1])),
    y1: Math.max(...coins.map((c) => c[1])),
  };
}

function boiteSelection() {
  const boites = [];
  etat.zonesSelectionnees.forEach((zid) => boites.push(boiteZone(zid)));
  etat.etiquettesSelectionnees.forEach((uid) => {
    const p = etat.placements.find((x) => x.uid === uid);
    if (p) {
      const t = tailleEtiquette(p);
      boites.push({ x0: p.x, y0: p.y, x1: p.x + t.w, y1: p.y + t.h });
    }
  });
  if (!boites.length) return null;
  return {
    x0: Math.min(...boites.map((b) => b.x0)),
    y0: Math.min(...boites.map((b) => b.y0)),
    x1: Math.max(...boites.map((b) => b.x1)),
    y1: Math.max(...boites.map((b) => b.y1)),
  };
}

/* ---------------------------------------------
   Tracé du rectangle (clic sur le fond en mode Sélection)
   --------------------------------------------- */
function demarrerRectangle(e) {
  e.preventDefault();
  const pt = pointDuPlan(e, svg);
  etat.rectangle = { x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y };
  drag = { type: "rectangle", startX: pt.x, startY: pt.y };
}

// Sont sélectionnés les éléments ENTIÈREMENT dans le rectangle
function terminerRectangle() {
  const t = etat.rectangle;
  const r = {
    x0: Math.min(t.x0, t.x1),
    x1: Math.max(t.x0, t.x1),
    y0: Math.min(t.y0, t.y1),
    y1: Math.max(t.y0, t.y1),
  };
  etat.rectangle = null;

  const zones = [];
  const etiquettes = [];

  // Un simple clic (rectangle minuscule) vide la sélection
  if (r.x1 - r.x0 > 3 || r.y1 - r.y0 > 3) {
    ZONES_DEF.forEach((z) => {
      const b = boiteZone(z.id);
      if (b.x0 >= r.x0 && b.x1 <= r.x1 && b.y0 >= r.y0 && b.y1 <= r.y1) {
        zones.push(z.id);
      }
    });
    etat.placements.forEach((p) => {
      const t = tailleEtiquette(p);
      if (
        p.x >= r.x0 &&
        p.x + t.w <= r.x1 &&
        p.y >= r.y0 &&
        p.y + t.h <= r.y1
      ) {
        etiquettes.push(p.uid);
      }
    });
  }
  etat.zonesSelectionnees = zones;
  etat.etiquettesSelectionnees = etiquettes;
}

/* ---------------------------------------------
   Déplacement de la sélection
   (un élément non sélectionné est d'abord sélectionné seul)
   --------------------------------------------- */
function demarrerDeplacementSelection(e, type, id) {
  const dejaDedans =
    type === "zone"
      ? etat.zonesSelectionnees.includes(id)
      : etat.etiquettesSelectionnees.includes(id);
  if (!dejaDedans) {
    etat.zonesSelectionnees = type === "zone" ? [id] : [];
    etat.etiquettesSelectionnees = type === "plant" ? [id] : [];
  }

  e.preventDefault();
  e.stopPropagation();
  const pt = pointDuPlan(e, svg);
  drag = {
    type: "groupe",
    startX: pt.x,
    startY: pt.y,
    boite: boiteSelection(),
    zones: etat.zonesSelectionnees.map((zid) => ({
      zid,
      st: { ...positionZone(ZONES_DEF.find((z) => z.id === zid)) },
    })),
    plants: etat.etiquettesSelectionnees.map((uid) => {
      const p = etat.placements.find((x) => x.uid === uid);
      return { uid, p, x: p ? p.x : 0, y: p ? p.y : 0 };
    }),
  };
}

function deplacerGroupe(dx, dy) {
  const b = drag.boite;
  // Tout le groupe reste dans la surface de travail
  dx = Math.min(Math.max(dx, -b.x0), PLAN_W - b.x1);
  dy = Math.min(Math.max(dy, -b.y0), PLAN_H - b.y1);

  drag.zones.forEach((z) => {
    etat.zonePos[z.zid] = { ...z.st, x: z.st.x + dx, y: z.st.y + dy }; // Vue redessine la zone
  });
  drag.plants.forEach((q) => {
    if (!q.p) return;
    q.p.x = q.x + dx;
    q.p.y = q.y + dy;
  });

  if (drag.plants.length || drag.zones.length) etat.modifie = true; // Vue redessine, cadre compris
}

function finDeplacement() {
  if (drag && drag.type === "plant") finGlissement = Date.now();
  if (drag && drag.type === "rectangle" && etat.rectangle) terminerRectangle();
  drag = null;
}

/* ---------------------------------------------
   Écouteurs (sur la fenêtre : le glissement continue même
   quand la souris sort de la surface, plus de "lâcher" au bord)
   --------------------------------------------- */
// Clic sur le fond en mode Sélection : début du rectangle
svg.addEventListener("pointerdown", (e) => {
  if (etat.mode !== "select") return;
  if (e.target.closest(".zone, .etiquette")) return; // géré par la zone / l'étiquette
  demarrerRectangle(e);
});

window.addEventListener("pointermove", (e) => {
  if (!drag || pincement) return;
  if (e.pointerType !== "touch" && e.buttons === 0) {
    finDeplacement();
    return;
  }

  const pt = pointDuPlan(e, svg);
  const dx = pt.x - drag.startX;
  const dy = pt.y - drag.startY;

  if (drag.type === "zone") {
    const z = ZONES_DEF.find((x) => x.id === drag.zid);
    const st = { ...positionZone(z), x: drag.origX + dx, y: drag.origY + dy };
    etat.zonePos[drag.zid] = st;

    // Garde la zone (tournée comprise) dans la surface de travail
    const b = boiteZone(drag.zid);
    let cx = 0,
      cy = 0;
    if (b.x0 < 0) cx = -b.x0;
    if (b.x1 > PLAN_W) cx = PLAN_W - b.x1;
    if (b.y0 < 0) cy = -b.y0;
    if (b.y1 > PLAN_H) cy = PLAN_H - b.y1;
    if (cx || cy)
      etat.zonePos[drag.zid] = { ...st, x: st.x + cx, y: st.y + cy };
    etat.modifie = true; // Vue redessine la zone et son nom
  } else if (drag.type === "plant") {
    const p = drag.p;
    p.x = drag.origX + dx;
    p.y = drag.origY + dy;
    limiterAuPlan(p);
    etat.modifie = true;
  } else if (drag.type === "groupe") {
    deplacerGroupe(dx, dy);
  } else if (drag.type === "rectangle") {
    etat.rectangle.x1 = Math.min(Math.max(pt.x, 0), PLAN_W); // Vue redessine le rectangle
    etat.rectangle.y1 = Math.min(Math.max(pt.y, 0), PLAN_H);
  }
});

window.addEventListener("pointerup", finDeplacement);
window.addEventListener("pointercancel", finDeplacement);
