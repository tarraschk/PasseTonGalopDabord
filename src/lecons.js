// Les leçons et les révisions utilisent les mêmes identifiants que les ateliers.
// On peut changer de mode de réponse sans perdre l'historique de la notion.

// Les deux premières leçons de robes doivent tenir aussi sur les appareils
// qui ne peuvent pas rendre le pelage. Leur contenu reprend les fiches de ROBES.
for (const q of [
  [1, 'Robes', 'Que désigne la robe d’un cheval ?', 'La couleur de ses poils et de ses crins',
    ['Son tapis de selle', 'La forme de ses oreilles', 'La longueur de sa queue'],
    'Les crins de la crinière et de la queue sont des indices, tout comme les poils du corps.'],
  [1, 'Robes', 'Corps, crins et bas des membres sont entièrement noirs. Quelle est cette robe ?', 'Noir',
    ['Bai', 'Alezan', 'Gris'], 'Chez le bai, les crins et le bas des membres sont noirs, mais le corps est brun.'],
  [1, 'Robes', 'Où regardes-tu pour comparer la couleur des crins à celle des poils ?', 'Sur la crinière et la queue',
    ['Sur les sabots', 'Sur le ventre et les flancs', 'Sur les naseaux'], 'Le corps et les crins peuvent être de couleurs différentes.'],
  [2, 'Robes', 'Quelle robe s’éclaircit souvent au fil des années ?', 'Le gris',
    ['Le pie', 'Le bai', 'L’alezan'], 'Le poulain gris naît foncé. Des poils blancs se mêlent peu à peu aux poils colorés.'],
  [2, 'Robes', 'De grandes plages blanches se détachent sur une robe baie. Comment la nommer ?', 'Pie bai',
    ['Gris', 'Crème', 'Chocolat'], 'Une robe pie associe de grandes plages blanches à une couleur de base.'],
  [2, 'Robes', 'Quelle robe porte de petites taches colorées et rondes sur fond clair ?', 'Tacheté',
    ['Pie', 'Blanc', 'Bai'], 'Regarde la taille des taches. Le pie présente de grandes plages de couleur.'],
  [2, 'Robes', 'Peau rose, yeux très clairs et crins blancs. À quelle robe cela fait-il penser ?', 'Crème',
    ['Gris', 'Chocolat', 'Noir'], 'Chez un cheval crème, les yeux sont souvent bleus et les poils sont crème.'],
  [2, 'Robes', 'Les poils paraissent blancs. Quel indice oriente vers un gris âgé ?', 'Une peau foncée sous les poils',
    ['Des sabots ferrés', 'Une crinière longue', 'Une queue courte'], 'Regarde notamment la peau autour des naseaux. Le gris conserve une peau foncée.']
]) {
  q.id = 'q:' + hach(q[2]);
  QCM.push(q);
  QC[q.id] = q;
}

// Un geste à revoir isolément ne doit pas obliger à refaire toute la séquence
// « Équiper le cheval ». Ses explications viennent du geste d'origine.
for (const [id, question, reponse, autres] of [
  ['licol', 'Quel équipement sert à attacher le cheval pour le pansage ?', 'Le licol',
    ['Le filet', 'La selle', 'Le tapis']],
  ['tapis', 'Que poses-tu sur le dos juste avant la selle ?', 'Le tapis',
    ['La sangle', 'La longe', 'Les rênes']],
  ['selle', 'Où la selle se place-t-elle par rapport au garrot ?', 'Juste derrière',
    ['Directement dessus', 'Sur l’encolure, en avant', 'Sur la croupe']],
  ['sangle', 'Que vérifies-tu à nouveau avant de te mettre en selle ?', 'Le serrage de la sangle',
    ['La couleur de la selle', 'La longueur de la queue', 'Le sens du toupet']],
  ['filet', 'Quand mets-tu le filet dans la séquence d’équipement de l’atelier ?', 'À la fin, une fois le licol retiré de la tête',
    ['Par-dessus le licol avant le pansage', 'Avant de poser le tapis', 'Entre le tapis et la selle']],
  ['guetres', 'Quelle protection recouvre les tendons des canons antérieurs ?', 'Les guêtres',
    ['Les cloches', 'Les protège-boulets postérieurs', 'Le collier de chasse']],
  ['protege-boulets', 'Que poses-tu sur la face interne des boulets postérieurs ?', 'Les protège-boulets',
    ['Les cloches', 'Les étriers', 'La muserolle']],
  ['cloches', 'Quelles protections entourent les pieds antérieurs et couvrent les talons ?', 'Les cloches',
    ['Les guêtres', 'Les bandes de repos', 'Les protège-boulets']]
]) {
  const geste = EQUIPER.find(x => x.id === id);
  const q = [geste.g, 'Équipement', question, reponse, autres, geste.def];
  q.id = 'equiper:' + id;
  QC[q.id] = q;
}

const COURS = (() => {
  // Par défaut, on ne prend que les notions du niveau. Les repères explicites
  // permettent de réutiliser un geste antérieur ou de cibler une région précise.
  function niveauDeCours(n) {
    return (titre, icone, conseil, themes, ateliers = {}, rappels = []) => {
      const questions = (g, sujets) => [...QCM, ...ORAL]
        .filter(q => q[0] === g && sujets.includes(q[1])).map(q => q.id);
      const ids = questions(n, themes);
      for (const [a, noms] of Object.entries(ateliers)) {
        ids.push(...(noms === true ? idsAtelier(a, n, true) : noms.split(' ').map(p => a + ':' + p)));
      }
      const secours = rappels.flatMap(([g, ...sujets]) => questions(g, sujets));
      return { titre, icone, conseil, ids: [...new Set(ids)], secours };
    };
  }
  const [g1, g2, g3, g4, g5, g6, g7] = [1, 2, 3, 4, 5, 6, 7].map(niveauDeCours);
  return {
    1: [
      g1('Faire connaissance', 'cheval',
        'Regarde ses oreilles. Elles bougent pour suivre les sons et indiquent où se porte son attention.',
        ['Comportement'], { cheval: 'tete oreille oeil naseau bouche' }),
      g1('Approcher et mener', 'licol',
        'Parle au cheval pour le prévenir de ta présence. Quand tu le mènes, marche près de son épaule.',
        ['Sécurité'], { licol: true, equiper: 'licol' }),
      g1('Du garrot à la croupe', 'cheval',
        'Suis la ligne du dos. Le garrot est à la base de l’encolure, la croupe juste avant la queue.',
        [], { cheval: 'encolure criniere garrot dos croupe ventre epaule poitrail anterieur posterieur sabot queue' }),
      g1('La boîte de pansage', 'pansage',
        'L’étrille décolle les saletés, le bouchon les enlève et la brosse douce retire la poussière fine.',
        [], { pansage: true, cheval: 'sabot' }),
      g1('Bai, alezan ou noir ?', 'robes',
        'Compare le corps, les crins et le bas des membres. Le bai a le corps brun et les crins noirs.',
        ['Robes'], { robes: true }),
      g1('Préparer la selle', 'selle',
        'Le pommeau est à l’avant du siège et le troussequin à l’arrière. Cherche ensuite les étriers.',
        [], { selle: true, equiper: 'tapis selle sangle' }),
      g1('Le filet et les rênes', 'filet',
        'Pars des mains du cavalier. Les rênes rejoignent le mors, qui repose dans la bouche du cheval.',
        ['Matériel'], { filet: true }),
      g1('En selle au club', 'ecurie',
        'Au pas, au trot ou au galop, le cavalier communique avec son cheval par ses aides.',
        ['Allures', 'Aides', 'Le club'])
    ],
    2: [
      g2('Les sens du cheval', 'cheval',
        'Ses yeux sont sur les côtés de la tête. Repère aussi le front, le toupet et le chanfrein.',
        ['Les sens', 'Comportement'], { cheval: 'front toupet chanfrein' }),
      g2('La vie à l’écurie', 'ecurie',
        'Le foin sert à nourrir le cheval. La paille peut servir de litière.',
        ['Logement', 'Alimentation']),
      g2('Les membres', 'cheval',
        'Sous le canon, retrouve le boulet, puis le paturon et la couronne juste au-dessus du sabot.',
        ['Membres'], { cheval: 'genou jarret canon boulet paturon couronne' }),
      g2('Prendre soin du poil', 'pansage',
        'Pour démêler les crins, commence par les pointes puis remonte peu à peu vers la racine.',
        ['Pansage'], { pansage: 'eponge peigne', cheval: 'rein flanc cotes criniere queue' }),
      g2('Du gris au tacheté', 'robes',
        'Observe les taches de près, puis la peau autour des naseaux. Un gris âgé peut sembler blanc.',
        ['Robes'], { robes: true }),
      g2('Seller et brider', 'equiper',
        'Repère le passage de sangle derrière le coude. Sur la selle, le petit quartier recouvre le couteau d’étrivière.',
        [], { selle: 'petit-quartier quartier sangle', cheval: 'passage-sangle', equiper: 'filet' }),
      g2('Partager la piste', 'carriere',
        'Observe l’allure des autres cavaliers et leur sens de circulation avant de changer de direction.',
        ['Circulation', 'Aides', 'Figures']),
      g2('Tracer une figure', 'carriere',
        'Une diagonale traverse la carrière et permet de changer de main. Une volte est un petit cercle.',
        ['Figures'], { carriere: true }, [[2, 'Circulation']])
    ],
    3: [
      g3('De la nuque à la gorge', 'cheval',
        'Les ganaches sont les bords de la mâchoire inférieure. L’auge est le creux entre les deux.',
        [], { cheval: 'nuque joue ganache auge menton gorge jugulaire' }),
      g3('Les quatre membres', 'cheval',
        'Le coude est sur l’antérieur. Sur le postérieur, cherche le grasset entre la cuisse et la jambe.',
        [], { cheval: 'pointe-epaule bras coude avant-bras tendon fanon chataigne hanche cuisse fesse grasset jambe pointe-jarret' }),
      g3('Sous le sabot', 'pied',
        'La fourchette dessine un V sous le pied. Sa pointe est tournée vers l’avant du sabot.',
        ['Pied'], { pied: true }),
      g3('Entretenir et équiper', 'selle',
        'Retourne la selle. Entre ses deux panneaux rembourrés, la gouttière laisse de la place à la colonne.',
        [], { selle: true, filet: true, pansage: true }),
      g3('Marques et nuances', 'robes',
        'Une liste descend le long du chanfrein. Une balzane se trouve au bas d’un membre.',
        ['Marques', 'Robes'], { robes: true }, [[2, 'Robes']]),
      g3('Le pas et le trot', 'allures',
        'Compte les posers. Au pas, les pieds se posent un par un. Au trot, ils vont par paires diagonales.',
        ['Allures', 'Trot enlevé', 'Posture'], { allures: true }),
      g3('Conduire sa reprise', 'carriere',
        'La demi-volte commence par un demi-cercle. Dans la demi-volte renversée, le demi-cercle vient à la fin.',
        ['Aides', 'Posture', 'Obstacle', 'Disciplines'], { carriere: true }),
      g3('Races et vie au pré', 'ecurie',
        'Au pré, le cheval consacre une grande partie de sa journée à brouter près de ses compagnons.',
        ['Races', 'Mode de vie', 'Litière'])
    ],
    4: [
      g4('Les trois temps du galop', 'allures',
        'Au galop à droite, l’antérieur droit se pose en dernier avant la phase de projection.',
        ['Galop'], { allures: true }, [[3, 'Allures']]),
      g4('Incurver sur un cercle', 'carriere',
        'Le pli concerne la tête et l’encolure. L’incurvation suit la courbe avec tout le corps.',
        ['Incurvation', 'Accord des aides'], { carriere: true }, [[3, 'Aides']]),
      g4('Les mors simples', 'mors',
        'Regarde la forme des anneaux. Ils coulissent sur le filet à anneaux et restent fixes sur le mors à olives.',
        ['Embouchures'], { mors: true, filet: 'mors' }),
      g4('Protéger les membres', 'protections',
        'Les cloches couvrent la couronne et les talons. Les guêtres remontent sur le canon.',
        ['Protections'], { protections: true, equiper: true }),
      g4('Surveiller sa santé', 'soins',
        'Apprends à connaître ton cheval au repos. Observe son attitude et le mouvement de ses flancs.',
        ['Santé']),
      g4('Le fourrage et le bien-être', 'ecurie',
        'Pense à ce que le cheval fait naturellement au pré. Il mange souvent et vit au contact du groupe.',
        ['Alimentation', 'Mode de vie']),
      g4('Lire le signalement', 'livre',
        'Les épis sont des changements de direction du poil. Leur emplacement aide à identifier le cheval.',
        ['Identification'], {}, [[3, 'Marques']]),
      g4('Du manège à l’extérieur', 'cheval',
        'En main comme en selle, anticipe la trajectoire et laisse au cheval la liberté de bouger son encolure.',
        ['Travail à pied', 'Extérieur', 'Obstacle'])
    ],
    5: [
      g5('Les os du cheval', 'squelette',
        'Pars de l’omoplate, aussi appelée scapula. Descends vers le coude, puis vers le genou et le sabot.',
        ['Squelette'], { squelette: true }),
      g5('Les muscles en action', 'muscles',
        'Le long dorsal étend le dos. Les abdominaux aident à l’arrondir. Retrouve ces deux zones sur le cheval.',
        ['Muscles'], { muscles: true }),
      g5('Le trajet des aliments', 'soins',
        'Après l’estomac et l’intestin grêle viennent le cæcum et le côlon, où les microbes dégradent les fibres.',
        ['Digestion']),
      g5('Comment le cheval apprend', 'livre',
        'Observe ce qui se passe juste après la réponse du cheval. La disparition d’une pression peut être une récompense.',
        ['Apprentissage']),
      g5('Choisir le matériel', 'mors',
        'Sur un mors, observe les anneaux, puis compte les articulations entre les deux extrémités du canon.',
        ['Embouchures', 'Longe', 'Soins'], { mors: true, protections: true }),
      g5('Reconnaître un cheval', 'robes',
        'Les marques blanches et les épis aident à vérifier le signalement. La puce se lit avec un lecteur.',
        ['Robes', 'Identification', 'Compétition'], { robes: true }),
      g5('Se repérer en dressage', 'carriere',
        'Sur le petit côté, A indique l’entrée. C est juste en face. E et B sont au milieu des grands côtés.',
        ['Carrière', 'Cession à la jambe', 'Transitions'], { carriere: true, pistes: true }),
      g5('Distinguer les obstacles', 'obstacles',
        'Regarde l’obstacle de profil. Un vertical a un seul plan, un oxer en a deux.',
        ['Obstacles'], { obstacles: true })
    ],
    6: [
      g6('Le pied et la ferrure', 'pied',
        'Sous le sabot, la ligne blanche marque la jonction entre la paroi et la sole.',
        ['Maréchalerie'], { pied: true, squelette: true }),
      g6('Analyser les allures', 'allures',
        'Compare le trot et l’amble. Au trot, les membres se déplacent par diagonales. À l’amble, ils vont par côtés.',
        ['Allures', 'Galop à faux'], { allures: true }),
      g6('La reprise de dressage', 'carriere',
        'Dans une reprise, regarde d’abord la régularité des allures. L’impulsion peut rester présente à faible vitesse.',
        ['Reprise', 'Mise sur la main', 'Impulsion']),
      g6('Les enrênements', 'enrenements',
        'Suis les courroies du regard. Une martingale fixe va à la muserolle, celle à anneaux agit sur les rênes.',
        ['Enrênements', 'Longe'], { enrenements: true, mors: true }),
      g6('Reconnaître le cross', 'obstacles',
        'Un fossé peut être isolé ou surmonté d’un tronc. Dans ce dernier cas, on parle de trakehner.',
        ['Cross'], { obstacles: true }),
      g6('Repérer une anomalie', 'soins',
        'Décris d’abord ce qui a changé dans l’attitude, les appuis ou la respiration du cheval.',
        ['Maladies', 'Soins']),
      g6('Évaluer les besoins', 'cheval',
        'L’état corporel s’apprécie à l’œil et au toucher. Les côtes et la base de la queue servent de repères.',
        ['État corporel', 'Besoins']),
      g6('De la gestation au sevrage', 'ecurie',
        'La gestation dure environ onze mois. Le premier lait de la jument s’appelle le colostrum.',
        ['Reproduction'])
    ],
    7: [
      g7('Ajuster la bride', 'bride',
        'Suis chaque paire de rênes. L’une rejoint le filet, l’autre les branches du mors de bride.',
        ['Bride'], { bride: true, mors: true }),
      g7('Observer les aplombs', 'aplombs',
        'De face, regarde la direction des pieds. De profil, compare la position du genou à la verticale du membre.',
        ['Aplombs'], { aplombs: true }),
      g7('Les tares des membres', 'protections',
        'Le nom d’une tare dépend notamment de sa position. Repère d’abord le canon, le jarret et le boulet.',
        ['Tares'], { protections: true, cheval: 'canon jarret boulet' }),
      g7('Travailler en longe', 'enrenements',
        'Le caveçon permet de fixer la longe sans agir sur la bouche. Le surfaix entoure le tronc.',
        ['Travail en longe'], { enrenements: true }),
      g7('Rechercher la rectitude', 'pistes',
        'Observe les traces au sol. Sur une ligne droite comme sur un cercle, les postérieurs suivent les antérieurs.',
        ['Rectitude'], { pistes: 'droit' }, [[6, 'Impulsion']]),
      g7('L’épaule en dedans', 'pistes',
        'Les hanches restent sur la piste. Les épaules viennent à l’intérieur et le cheval se déplace sur trois pistes.',
        ['Épaule en dedans'], { pistes: 'epaule-dedans' }),
      g7('Construire une ration', 'soins',
        'Commence par les besoins du cheval. Évalue ensuite ce qu’apporte le fourrage avant de choisir un complément.',
        ['Rationnement', 'Aliments']),
      g7('Préparer le transport', 'ecurie',
        'Avant le départ, compare le signalement du livret au cheval. À l’arrivée, prévois un temps de récupération.',
        ['Transport', 'Identification'])
    ]
  };
})();

// Index des identifiants réellement présents dans les données. Une ancienne
// sauvegarde peut faire référence à des exercices supprimés depuis sa création.
const niveauxNotions = new Map();
for (let n = 1; n <= 7; n++) {
  for (const id of idsGalop(n)) niveauxNotions.set(id, n);
}
function notionDisponible(id) {
  return niveauxNotions.has(id) && (!sansGL() || !ateliersGL.has(id.split(':')[0]));
}

// Une seule réponse comptabilisée par notion. Une réussite donne accès à
// la restitution active (pointer, ordonner ou régler) au passage suivant.
function questionRevision(id, n = etat.niv, actif = boite(id) > 0) {
  if (!notionDisponible(id)) return null;
  if (Object.hasOwn(QC, id)) {
    if (id.startsWith('o:')) return { k: 'oral', q: id, id };
    return qQcm(QC[id]);
  }
  if (id === 'carriere:A') return qLettre('A');
  if (actif && id.startsWith('pansage:')) return soins().find(q => q.id === id) || null;
  const g = Math.max(niveauxNotions.get(id), Math.min(7, Number(n) || 1));
  return faire(id, g, actif);
}

function questionsLecon(n, index) {
  const cours = COURS[n]?.[index];
  if (!cours) return [];
  const ids = cours.ids.filter(notionDisponible);
  const oral = tirer(ids.filter(id => id.startsWith('o:')), 1);
  const texte = ids.filter(id => Object.hasOwn(QC, id) && !id.startsWith('o:'));
  const reperes = ids.filter(id => !Object.hasOwn(QC, id));

  // Les rappels ciblés sont utilisés uniquement si le thème est trop court
  // ou si le navigateur ne sait pas montrer un atelier animé.
  const places = 5 - oral.length;
  const nbRappels = Math.max(0, places - reperes.length - texte.length);
  if (nbRappels) {
    const secours = cours.secours.filter(id => !id.startsWith('o:') && !ids.includes(id));
    texte.push(...tirer(secours, nbRappels));
  }
  const nbReperes = Math.min(reperes.length, Math.max(places - texte.length, Math.ceil(places / 2)));
  const visuels = tirer(reperes, nbReperes);
  const ecrits = tirer(texte, places - visuels.length);
  const questions = [];
  let i = 0;
  while (ecrits.length || visuels.length) {
    if (ecrits.length) questions.push(questionRevision(ecrits.shift(), n));
    if (visuels.length) {
      const id = visuels.shift();
      questions.push(questionRevision(id, n, (i++ + (boite(id) > 0 ? 1 : 0)) % 2 === 1));
    }
  }
  if (oral.length) questions.push(questionRevision(oral[0], n));
  return questions;
}
