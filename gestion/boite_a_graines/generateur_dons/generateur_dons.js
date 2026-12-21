// État lu par le HTML : Vue redessine quand il change
const etat = Vue.reactive({
  enregistrement: false, // lecture ou écriture Grist en cours
  genereA: "", // heure de la dernière génération ('' = pas encore généré)
  message: "", // erreur de chargement ou colonnes manquantes
  erreur: "", // échec du retrait (effacé au prochain clic)
  succes: "", // retrait réussi (disparaît seul)
  json: "", // contenu de dons.json, pour l'aperçu
  lien: "", // adresse du fichier à télécharger
  nbVarietes: 0,
  nbSachets: 0,
  texteDemande: "", // message reçu, collé dans le champ
  lignesDemande: [], // lignes lues : { cle, texte, id, demandes, nom, dispo, cas, retraits }
  demandeLue: false, // « Lire la demande » a été cliqué sur le texte actuel
});

// ===== Textes des messages =====
const TEXTES = {
  erreurChargement: (detail) => `Erreur de chargement : ${detail}`,
  colonnesManquantes: (noms) =>
    `⚠ Colonnes introuvables : ${noms}. Vérifie les noms dans Grist.`,
  stockMisAJour: (n) =>
    `✓ ${n} ${pluriel(n, "sachet retiré", "sachets retirés")} du stock. Le JSON est régénéré : télécharge-le et publie-le.`,
  echecEnregistrement: (detail) =>
    `Échec de l'enregistrement : ${detail} — rien n'a été écrit, tu peux réessayer.`,
};

// Colonnes lues (une colonne renommée ne donne pas d'erreur, juste une valeur vide : on vérifie)
const COLONNES_VARIETES = [
  "Nom",
  "Variete",
  "Type",
  "Exposition",
  "Arrosage",
  "Semis_sous_abris",
  "Semis_pleine_terre",
  "Recolte_floraison",
  "Croisement",
];
const COLONNES_MILLESIMES = [
  "NomVariete",
  "Don",
  "Millesime",
  "Nb_saisons_manuel",
];

// ===== Nettoyage des valeurs publiées =====
function texteNet(valeur) {
  // Texte sans espaces au début ni à la fin ('' si vide)
  return String(valeur ?? "").trim();
}

function listeNette(valeur) {
  // ChoiceList Grist → liste sans doublons ni espaces en trop
  return [...new Set(listeChoix(valeur).map(texteNet))];
}

// ===== Lecture de Grist (commune à la demande et à la génération) =====
async function chargerTables() {
  // Varietes et Millesimes en lignes ; null (avec un message) si une colonne manque
  const [tabVarietes, tabMillesimes] = await Promise.all([
    grist.docApi.fetchTable("Varietes"),
    grist.docApi.fetchTable("Millesimes"),
  ]);
  const manquantes = [
    ...colonnesAbsentes(tabVarietes, COLONNES_VARIETES).map(
      (c) => "Varietes." + c,
    ),
    ...colonnesAbsentes(tabMillesimes, COLONNES_MILLESIMES).map(
      (c) => "Millesimes." + c,
    ),
  ];
  if (manquantes.length) {
    etat.message = TEXTES.colonnesManquantes(manquantes.join(", "));
    return null;
  }
  return {
    varietes: tableEnLignes(tabVarietes),
    millesimes: tableEnLignes(tabMillesimes),
  };
}

function sachetsEnDon(millesimes) {
  // id de variété → total des sachets en don (tous millésimes confondus)
  const total = new Map();
  for (const m of millesimes) {
    if (m.Don > 0)
      total.set(m.NomVariete, (total.get(m.NomVariete) || 0) + m.Don);
  }
  return total;
}

function varietesReproduitesEnDon(millesimes) {
  // ids des variétés dont au moins un sachet en don vient de mes graines (millésime qui n'est pas « or. »)
  return new Set(
    millesimes
      .filter((m) => m.Don > 0 && m.Nb_saisons_manuel !== "or.")
      .map((m) => m.NomVariete),
  );
}

// ===== Demande reçue =====
function lignesDuMessage(texte) {
  // Lignes « - Nom - Variété : 2 sachets (n°104) » → [{ cle, texte, id, demandes }]
  // Les autres lignes (Bonjour, Merci…) sont ignorées. id = null si la ligne est illisible.
  return texte
    .split("\n")
    .map((t) => t.trim())
    .filter((t) => t.startsWith("-"))
    .map((t, i) => {
      const numero = t.match(/\(n°(\d+)\)\s*$/); // « (n°104) » en fin de ligne
      const quantite = t.match(/:\s*(\d+)\s*sachet/); // « : 2 sachets »
      return {
        cle: i,
        texte: t,
        id: numero && quantite ? Number(numero[1]) : null,
        demandes: quantite ? Number(quantite[1]) : 0,
      };
    });
}

function rangAnciennete(m) {
  // Plus petit = plus ancien : « or. » et millésimes sans date d'abord, puis par date
  return m.Nb_saisons_manuel === "or." || !m.Millesime ? 0 : m.Millesime;
}

function retraitsPour(millesimes, varieteId, nombre) {
  // Sachets à retirer, du plus ancien millésime d'abord → [{ id, don }] (don = nouvelle valeur de Don)
  const enDon = millesimes
    .filter((m) => m.NomVariete === varieteId && m.Don > 0)
    .sort((a, b) => rangAnciennete(a) - rangAnciennete(b) || a.id - b.id);
  const retraits = [];
  let reste = nombre;
  for (const m of enDon) {
    if (reste === 0) break;
    const pris = Math.min(reste, m.Don);
    retraits.push({ id: m.id, don: m.Don - pris });
    reste -= pris;
  }
  return retraits;
}

async function lireDemande() {
  etat.enregistrement = true;
  etat.message = "";
  try {
    const tables = await chargerTables();
    if (!tables) return;
    const dispoParVariete = sachetsEnDon(tables.millesimes);
    const varietesParId = new Map(tables.varietes.map((v) => [v.id, v]));
    const vues = new Set(); // variétés déjà rencontrées dans le message
    etat.lignesDemande = lignesDuMessage(etat.texteDemande).map((l) => {
      const v = varietesParId.get(l.id);
      const dispo = dispoParVariete.get(l.id) || 0;
      // 'illisible' | 'doublon' | 'sansDon' | 'trop' | 'ok' : le HTML écrit la phrase
      const cas =
        l.id === null || l.demandes === 0
          ? "illisible"
          : vues.has(l.id)
            ? "doublon"
            : dispo === 0
              ? "sansDon"
              : l.demandes > dispo
                ? "trop"
                : "ok";
      if (l.id !== null) vues.add(l.id);
      return {
        ...l,
        nom: v
          ? libelle({ nom: texteNet(v.Nom), variete: texteNet(v.Variete) })
          : "",
        dispo,
        cas,
        retraits:
          cas === "ok" ? retraitsPour(tables.millesimes, l.id, l.demandes) : [],
      };
    });
    etat.demandeLue = true;
  } catch (err) {
    console.error(err);
    etat.message = TEXTES.erreurChargement(err.message);
  } finally {
    etat.enregistrement = false;
  }
}

function nbSachetsARetirer() {
  // Total des lignes reconnues (cartes orange)
  return etat.lignesDemande
    .filter((l) => l.cas === "ok")
    .reduce((somme, l) => somme + l.demandes, 0);
}

function lignesEnRouge() {
  return etat.lignesDemande.some((l) => l.cas !== "ok");
}

const afficherSucces = creerMessageTemporaire((texte) => {
  etat.succes = texte;
});
effacerAuClic(() => {
  etat.erreur = "";
});

async function retirerDuStock() {
  const retraits = etat.lignesDemande
    .filter((l) => l.cas === "ok")
    .flatMap((l) => l.retraits);
  if (retraits.length === 0 || etat.enregistrement) return;
  const n = nbSachetsARetirer();
  etat.enregistrement = true;
  try {
    await grist.docApi.applyUserActions([
      [
        "BulkUpdateRecord",
        "Millesimes",
        retraits.map((r) => r.id),
        { Don: retraits.map((r) => (r.don > 0 ? r.don : null)) },
      ],
    ]);
  } catch (err) {
    console.error(err);
    etat.erreur = TEXTES.echecEnregistrement(err.message);
    return;
  } finally {
    etat.enregistrement = false;
  }
  etat.texteDemande = ""; // le watch vide aussi les cartes
  afficherSucces(TEXTES.stockMisAJour(n));
  await generer();
}

// ===== Génération =====
async function generer() {
  etat.enregistrement = true;
  etat.message = "";
  try {
    const tables = await chargerTables();
    if (!tables) return;
    const sachetsParVariete = sachetsEnDon(tables.millesimes);
    const reproduites = varietesReproduitesEnDon(tables.millesimes);

    // Les noms de colonnes Grist ne sont écrits qu'ici
    const liste = tables.varietes
      .filter((v) => sachetsParVariete.has(v.id))
      .map((v) => ({
        id: v.id,
        nom: texteNet(v.Nom),
        variete: texteNet(v.Variete),
        type: texteNet(v.Type),
        exposition: texteNet(v.Exposition),
        arrosage: texteNet(v.Arrosage),
        semis_sous_abris: listeNette(v.Semis_sous_abris),
        semis_pleine_terre: listeNette(v.Semis_pleine_terre),
        recolte_floraison: listeNette(v.Recolte_floraison),
        croisement: reproduites.has(v.id) ? texteNet(v.Croisement) : "", // vide : sachets d'origine seulement, ou pas de risque
        sachets: sachetsParVariete.get(v.id),
      }))
      .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

    etat.json = JSON.stringify(
      { genere_le: new Date().toISOString(), varietes: liste },
      null,
      2,
    );
    if (etat.lien) URL.revokeObjectURL(etat.lien); // libère le fichier de la génération précédente
    etat.lien = URL.createObjectURL(
      new Blob([etat.json], { type: "application/json" }),
    );
    etat.nbVarietes = liste.length;
    etat.nbSachets = liste.reduce((somme, v) => somme + v.sachets, 0);
    etat.genereA = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (err) {
    console.error(err);
    etat.message = TEXTES.erreurChargement(err.message);
  } finally {
    etat.enregistrement = false;
  }
}

// ===== Zones Vue =====
Vue.createApp({
  setup() {
    return { etat };
  },
}).mount("#appEntete");
Vue.createApp({
  setup() {
    return {
      etat,
      pluriel,
      lireDemande,
      nbSachetsARetirer,
      lignesEnRouge,
      retirerDuStock,
    };
  },
}).mount("#appDemande");
Vue.createApp({
  setup() {
    return { etat, pluriel, generer };
  },
}).mount("#appGenerateur");

// Quand le message collé change, l'ancienne lecture ne vaut plus : il faut relire
Vue.watch(
  () => etat.texteDemande,
  () => {
    etat.lignesDemande = [];
    etat.demandeLue = false;
  },
);

grist.ready({ requiredAccess: "full" });
