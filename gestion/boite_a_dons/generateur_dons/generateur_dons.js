// État lu par le HTML : Vue redessine quand il change
const etat = Vue.reactive({
  enCours: false,     // lecture de Grist en cours
  genereA: '',        // heure de la dernière génération ('' = pas encore généré)
  message: '',        // erreur de chargement ou colonnes manquantes
  json: '',           // contenu de dons.json, pour l'aperçu
  lien: '',           // adresse du fichier à télécharger
  nbVarietes: 0,
  nbSachets: 0
});

// ===== Textes des messages =====
const TEXTES = {
  erreurChargement: (detail) => `Erreur de chargement : ${detail}`,
  colonnesManquantes: (noms) => `Colonnes introuvables : ${noms}. Rien n'a été généré.`
};

// Colonnes lues (une colonne renommée ne donne pas d'erreur, juste une valeur vide : on vérifie)
const COLONNES_VARIETES = ['Nom', 'Variete', 'Description', 'Type', 'Famille', 'Exposition', 'Arrosage',
  'Nature_du_sol', 'Qualite_du_sol', 'Ou_cultiver', 'Infos', 'Semis_sous_abris', 'Semis_pleine_terre',
  'Recolte_floraison', 'Semis_profondeur', 'Duree_germ', 'Temp_germ'];
const COLONNES_MILLESIMES = ['NomVariete', 'Don'];

// ===== Nettoyage des valeurs publiées =====
function texteNet(valeur) {
  // Texte sans espaces au début ni à la fin ('' si vide)
  return String(valeur ?? '').trim();
}

function listeNette(valeur) {
  // ChoiceList Grist → liste sans doublons ni espaces en trop
  return [...new Set(listeChoix(valeur).map(texteNet))];
}

// ===== Génération =====
async function generer() {
  etat.enCours = true;
  etat.message = '';
  try {
    const [tabVarietes, tabMillesimes] = await Promise.all([
      grist.docApi.fetchTable('Varietes'),
      grist.docApi.fetchTable('Millesimes')
    ]);

    const manquantes = [
      ...colonnesAbsentes(tabVarietes, COLONNES_VARIETES).map(c => 'Varietes.' + c),
      ...colonnesAbsentes(tabMillesimes, COLONNES_MILLESIMES).map(c => 'Millesimes.' + c)
    ];
    if (manquantes.length) {
      etat.message = TEXTES.colonnesManquantes(manquantes.join(', '));
      return;
    }

    // Sachets donnés, additionnés par variété (tous millésimes confondus)
    const sachetsParVariete = new Map();
    for (const m of tableEnLignes(tabMillesimes)) {
      if (m.Don > 0) sachetsParVariete.set(m.NomVariete, (sachetsParVariete.get(m.NomVariete) || 0) + m.Don);
    }

    // Les noms de colonnes Grist ne sont écrits qu'ici
    const liste = tableEnLignes(tabVarietes)
      .filter(v => sachetsParVariete.has(v.id))
      .map(v => ({
        id: v.id,
        nom: texteNet(v.Nom),
        variete: texteNet(v.Variete),
        description: texteNet(v.Description),
        type: texteNet(v.Type),
        famille: listeNette(v.Famille),
        exposition: texteNet(v.Exposition),
        arrosage: texteNet(v.Arrosage),
        nature_du_sol: listeNette(v.Nature_du_sol),
        qualite_du_sol: listeNette(v.Qualite_du_sol),
        ou_cultiver: listeNette(v.Ou_cultiver),
        infos: listeNette(v.Infos),
        semis_sous_abris: listeNette(v.Semis_sous_abris),
        semis_pleine_terre: listeNette(v.Semis_pleine_terre),
        recolte_floraison: listeNette(v.Recolte_floraison),
        semis_profondeur: texteNet(v.Semis_profondeur),
        duree_germ: v.Duree_germ || null,
        temp_germ: texteNet(v.Temp_germ),
        sachets: sachetsParVariete.get(v.id)
      }))
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

    etat.json = JSON.stringify({ genere_le: new Date().toISOString(), varietes: liste }, null, 2);
    if (etat.lien) URL.revokeObjectURL(etat.lien);   // libère le fichier de la génération précédente
    etat.lien = URL.createObjectURL(new Blob([etat.json], { type: 'application/json' }));
    etat.nbVarietes = liste.length;
    etat.nbSachets = liste.reduce((somme, v) => somme + v.sachets, 0);
    etat.genereA = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  } catch (err) {
    console.error(err);
    etat.message = TEXTES.erreurChargement(err.message);
  } finally {
    etat.enCours = false;
  }
}

// ===== Zones Vue =====
Vue.createApp({ setup() { return { etat }; } }).mount('#appEntete');
Vue.createApp({ setup() { return { etat, pluriel, generer }; } }).mount('#appGenerateur');

grist.ready({ requiredAccess: 'full' });