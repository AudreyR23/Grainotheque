// État lu par le HTML : Vue redessine quand il change
const etat = Vue.reactive({
  charge: false, // devient vrai à la fin du chargement
  message: "", // erreur de chargement
  miseAJour: "", // date de génération de dons.json, déjà mise en forme
  nbTotal: 0, // nombre de variétés dans dons.json
  types: [], // [{ type, nb }] pour les pastilles, nb sur la liste complète
  recherche: "", // texte du champ Rechercher
  type: "", // type choisi ('' = tous)
  mois: 0, // mois choisi, 1 à 12 (0 = tous les mois)
  listeMoisOuverte: false,
  affichees: [], // variétés qui passent les filtres
  fichesOuvertes: [], // ids des variétés dont la fiche est dépliée
  selection: {}, // { id de variété: nombre de sachets demandés } ; une variété à 0 n'y est pas
  prenom: "", // champ « Ton prénom » du panneau (non mémorisé)
  panneauOuvert: false,
  info: "", // « La liste a été mise à jour… » (effacée au prochain clic)
  texteMessage: "", // message à copier, refait à l'ouverture du panneau et quand le prénom change
  copie: "", // « Message copié. » (disparaît seul)
  erreurCopie: "", // copie impossible (effacée au prochain clic)
});

// ===== Textes des messages =====
const TEXTES = {
  erreurChargement: (detail) => `Erreur de chargement : ${detail}`,
  fichierIntrouvable: (code) => `dons.json introuvable (${code})`,
  listeMiseAJour:
    "La liste a été mise à jour : ta sélection a été vidée. Refais-la si besoin.",
  // Message envoyé par la personne
  bonjour: (prenom) => (prenom ? `Bonjour, ici ${prenom}.` : "Bonjour,"),
  demande: "Je voudrais ces graines de ta boîte à graines :",
  ligneDemande: (id, nom, n) =>
    `- ${nom} : ${n} ${pluriel(n, "sachet")} (n°${id})`,
  merci: "Merci !",

  // Copie
  copie: "Message copié.",
  copieImpossible:
    "Copie impossible : sélectionne le texte et copie-le à la main.",
};

// ===== Données =====
let varietes = []; // toutes les variétés de dons.json, préparées par preparerVariete
let varietesParId = new Map(); // id → variété
let genereLe = ""; // date de génération du dons.json affiché (pour savoir s'il a été republié)

function preparerVariete(v) {
  // Une variété de dons.json + ce que la page calcule une seule fois (recherche, numéros de mois)
  const numeros = (liste) => liste.map(numeroMois).filter((n) => n !== null); // ['Mar', 'Jui'] → [3, 6]
  const sousAbri = numeros(v.semis_sous_abris);
  const pleineTerre = numeros(v.semis_pleine_terre);
  return {
    ...v,
    recherche: normaliser([v.nom, v.variete].join(" ")),
    moisSousAbri: sousAbri,
    moisPleineTerre: pleineTerre,
    moisRecolte: numeros(v.recolte_floraison),
    moisSemis: [...sousAbri, ...pleineTerre], // pour le filtre « À semer en »
  };
}

function compterTypes() {
  // Types présents, avec le nombre de variétés de chacun, triés par nom
  const comptes = new Map();
  for (const v of varietes) {
    if (v.type) comptes.set(v.type, (comptes.get(v.type) || 0) + 1);
  }
  return [...comptes]
    .map(([type, nb]) => ({ type, nb }))
    .sort((a, b) => a.type.localeCompare(b.type, "fr"));
}

// ===== Filtres =====
function recalculerListe() {
  const saisie = normaliser(etat.recherche);
  etat.affichees = varietes.filter(
    (v) =>
      (!etat.type || v.type === etat.type) &&
      (!etat.mois || v.moisSemis.includes(etat.mois)) &&
      correspondRecherche(v.recherche, saisie),
  );
}

function basculerMois() {
  etat.listeMoisOuverte = !etat.listeMoisOuverte;
}

function choisirMois(num) {
  etat.mois = num; // le watch sur les filtres recalcule la liste
  etat.listeMoisOuverte = false;
}

// Un toucher en dehors du menu le ferme
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menuMois")) etat.listeMoisOuverte = false;
});

// ===== Sélection =====
function changerQuantite(v, delta) {
  // + 1 ou − 1 sachet, entre 0 et le nombre de sachets disponibles
  const n = Math.min(
    v.sachets,
    Math.max(0, (etat.selection[v.id] || 0) + delta),
  );
  if (n === 0) delete etat.selection[v.id];
  else etat.selection[v.id] = n;
}

function nbVarietesChoisies() {
  return Object.keys(etat.selection).length;
}

function nbSachetsChoisis() {
  return Object.values(etat.selection).reduce((somme, n) => somme + n, 0);
}

// ===== Panneau « Ma sélection » =====
function lignesSelection() {
  // [{ id, nom, nombre }] triées par nom, pour la liste du panneau et le message
  return Object.entries(etat.selection)
    .map(([id, nombre]) => ({
      id: Number(id),
      nom: libelle(varietesParId.get(Number(id))),
      nombre,
    }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

function construireMessage() {
  return [
    TEXTES.bonjour(etat.prenom.trim()),
    TEXTES.demande,
    ...lignesSelection().map((l) => TEXTES.ligneDemande(l.id, l.nom, l.nombre)),
    TEXTES.merci,
  ].join("\n");
}

function ouvrirPanneau() {
  etat.texteMessage = construireMessage();
  afficherCopie("");
  etat.erreurCopie = "";
  etat.panneauOuvert = true;
}

const afficherCopie = creerMessageTemporaire((texte) => {
  etat.copie = texte;
});
effacerAuClic(() => {
  etat.erreurCopie = "";
  etat.info = "";
});

async function copierMessage() {
  try {
    await navigator.clipboard.writeText(etat.texteMessage);
    afficherCopie(TEXTES.copie);
  } catch (e) {
    etat.erreurCopie = TEXTES.copieImpossible;
  }
}

const peutPartager = !!navigator.share; // menu « Partager » du téléphone (absent sur la plupart des PC)

async function partagerMessage() {
  try {
    await navigator.share({ text: etat.texteMessage });
  } catch (e) {
    // partage annulé : rien à faire
  }
}

// ===== Chargement =====
async function lireFichier() {
  // ?v=… : le navigateur ne ressert jamais un ancien dons.json gardé en mémoire
  const reponse = await fetch("./dons.json?v=" + Date.now());
  if (!reponse.ok) throw new Error(TEXTES.fichierIntrouvable(reponse.status));
  return reponse.json();
}

function appliquer(donnees) {
  // Remplace la liste affichée par celle du fichier lu
  varietes = donnees.varietes.map(preparerVariete);
  varietesParId = new Map(varietes.map((v) => [v.id, v]));
  genereLe = donnees.genere_le;
  etat.miseAJour = dateAffichee(Date.parse(genereLe) / 1000);
  etat.nbTotal = varietes.length;
  etat.types = compterTypes();
  recalculerListe();
}

async function charger() {
  try {
    appliquer(await lireFichier());
    etat.message = "";
    etat.charge = true;
  } catch (err) {
    console.error(err);
    etat.message = TEXTES.erreurChargement(err.message);
  }
}

async function rechargerSiChange() {
  // Retour sur la page : relit dons.json ; s'il a été republié, la liste est remplacée et la sélection vidée
  try {
    const donnees = await lireFichier();
    if (donnees.genere_le === genereLe) return; // rien de nouveau
    appliquer(donnees);
    if (nbVarietesChoisies() > 0) {
      etat.selection = {};
      etat.panneauOuvert = false;
      etat.info = TEXTES.listeMiseAJour;
    }
  } catch (err) {
    console.error(err); // la page reste telle quelle ; nouvel essai au prochain retour
  }
}

// Retour sur l'onglet (téléphone rallumé, autre application, autre onglet) ou retour par « précédent »
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (etat.charge) rechargerSiChange();
  else charger(); // le premier chargement avait échoué : on réessaie
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted && etat.charge) rechargerSiChange(); // page resservie depuis la mémoire du navigateur
});

// ===== Zones Vue =====
Vue.createApp({
  setup() {
    return { etat, pluriel, LISTE_MOIS, basculerMois, choisirMois };
  },
}).mount("#appEntete");
Vue.createApp({
  setup() {
    return { etat, pluriel, LISTE_MOIS, basculerDans, changerQuantite };
  },
}).mount("#appListe");
Vue.createApp({
  setup() {
    return {
      etat,
      pluriel,
      nbVarietesChoisies,
      nbSachetsChoisis,
      ouvrirPanneau,
    };
  },
}).mount("#appBasDePage");
Vue.createApp({
  setup() {
    return {
      etat,
      pluriel,
      lignesSelection,
      copierMessage,
      peutPartager,
      partagerMessage,
    };
  },
}).mount("#appPanneau");

// Quand un filtre change : la liste se recalcule, puis la page remonte au début de la liste
Vue.watch(
  () => [etat.recherche, etat.type, etat.mois],
  () => {
    recalculerListe();
    Vue.nextTick(() => aller("appListe"));
  },
);

// Quand le prénom change : le message se refait (comme avant, une modification à la main du message est alors perdue)
Vue.watch(
  () => etat.prenom,
  () => {
    etat.texteMessage = construireMessage();
  },
);

charger();
