// ====================================================================== ATELIERS DES GALOPS 4 À 7
const MORS = [
  G('mo-anneaux', 'le filet à anneaux', 4, "Les anneaux coulissent dans les canons. C'est le mors le plus courant, très mobile dans la bouche."),
  G('mo-olives', 'le mors à olives', 4, "Ses anneaux ne coulissent pas : l'olive évite de pincer la commissure des lèvres."),
  G('mo-aiguilles', 'le mors à aiguilles', 4, "Ses longues tiges encadrent les joues. Il ne traverse pas la bouche et aide pour la direction."),
  G('mo-double', 'le filet à double brisure', 5, "Une petite pièce relie les deux canons. Il épouse la langue et limite l'effet casse-noix."),
  G('mo-verdun', 'le mors Verdun', 5, "Ses anneaux en forme de D ne coulissent pas. Il encadre bien le cheval, surtout pour tourner."),
  G('mo-baucher', 'le mors Baucher', 5, "Il pend au montant par un petit anneau, placé au-dessus du grand. Il reste très stable dans la bouche."),
  G('mo-pelham', 'le Pelham', 6, "Un seul mors pour deux paires de rênes. Celle du haut agit comme un filet, celle du bas fait levier avec la gourmette."),
  G('mo-releveur', 'le releveur', 6, "Les montants coulissent dans les anneaux : le mors remonte dans la bouche et la nuque est sollicitée."),
  G('mo-bride', 'le mors de bride', 7, "Des branches, une gourmette et souvent un passage de langue. On l'associe à un filet de bride.")
];
const SQUELETTE = [
  G('crane', 'le crâne', 5, "Il protège le cerveau et porte les dents du haut."),
  G('mandibule', 'la mandibule', 5, "La mâchoire inférieure. Son angle arrondi forme la ganache."),
  G('cervicales', 'les vertèbres cervicales', 5, "Sept vertèbres, de la nuque à la base de l'encolure. Elles passent bas, loin de la crinière."),
  G('thoraciques', 'les vertèbres thoraciques', 5, "Dix-huit vertèbres, qui portent les côtes. Leurs longues épines forment le garrot."),
  G('lombaires', 'les vertèbres lombaires', 5, "Six vertèbres sans côtes, sous le rein. C'est une zone peu soutenue."),
  G('sacrum', 'le sacrum', 5, "Cinq vertèbres soudées, reliées au bassin. Il transmet la poussée des postérieurs au dos."),
  G('caudales', 'les vertèbres caudales', 5, "Quinze à vingt petites vertèbres, dans la queue."),
  G('cotes-os', 'les côtes', 5, "Dix-huit paires. Huit rejoignent le sternum, les dix autres non."),
  G('sternum', 'le sternum', 5, "L'os du dessous de la poitrine, entre les antérieurs."),
  G('scapula', 'la scapula', 5, "On dit aussi omoplate. Os plat et incliné de l'épaule, tenu au tronc par des muscles seulement."),
  G('humerus', "l'humérus", 5, "L'os du bras, entre la pointe de l'épaule et le coude."),
  G('radius', 'le radius', 5, "L'os de l'avant-bras, entre le coude et le genou."),
  G('ulna', "l'ulna", 5, "Petit os soudé au radius. Son sommet forme la pointe du coude."),
  G('carpe', 'le carpe', 5, "Deux rangées de petits os, dans le genou. Il correspond à notre poignet."),
  G('metacarpe', 'le métacarpe', 5, "L'os du canon antérieur. Deux os très fins, les métacarpiens rudimentaires, y sont accolés."),
  G('bassin', 'le bassin', 5, "Ses reliefs sont la pointe de la hanche, devant, et la pointe de la fesse, derrière."),
  G('femur', 'le fémur', 5, "L'os de la cuisse, de la hanche au grasset. C'est le plus massif du squelette."),
  G('rotule', 'la rotule', 5, "Petit os à l'avant du grasset. Elle guide le tendon du quadriceps."),
  G('tibia', 'le tibia', 5, "L'os de la jambe, du grasset au jarret."),
  G('tarse', 'le tarse', 5, "Les os du jarret. Le plus saillant, le calcanéus, forme la pointe du jarret."),
  G('metatarse', 'le métatarse', 5, "L'os du canon postérieur, plus long que le métacarpe."),
  G('phalange1', 'la première phalange', 5, "L'os du paturon, sous le boulet."),
  G('phalange2', 'la deuxième phalange', 5, "L'os de la couronne, à moitié caché dans le sabot."),
  G('phalange3', 'la troisième phalange', 5, "L'os du pied, enfermé dans le sabot et suspendu à la paroi."),
  G('sesamoides', 'les grands sésamoïdes', 6, "Deux petits os à l'arrière du boulet. Ils servent de poulie aux tendons fléchisseurs."),
  G('naviculaire', "l'os naviculaire", 6, "Petit os derrière la troisième phalange. Un tendon fléchisseur glisse dessus.")
];
const TEINTE_OS = { crane: '#eee2c6', mandibule: '#d9c597', cervicales: '#eee2c6', thoraciques: '#dcc79a', lombaires: '#f1e7d0', sacrum: '#d6bf8e', caudales: '#eee2c6', 'cotes-os': '#efe5cd', sternum: '#d6bf8e', scapula: '#e6d5ab', humerus: '#f3ead6', radius: '#dcc79a', ulna: '#c9ae78', carpe: '#f3ead6', metacarpe: '#dcc79a', bassin: '#e6d5ab', femur: '#f3ead6', rotule: '#c9ae78', tibia: '#dcc79a', tarse: '#f3ead6', metatarse: '#dcc79a', phalange1: '#f3ead6', phalange2: '#d0b785', phalange3: '#f3ead6', sesamoides: '#c9ae78', naviculaire: '#c9ae78' };
// ---------- Muscles : même système de zones que le cheval. « m-0 » borde ce qui n'est pas un muscle de la liste.
Object.assign(Zn, {
  'm-masseter': [['h', .185, -.085, .07, .105, .085, .05]],
  'm-encolure-haut': [[.885, 1.945, .06, .085, .048, .2, 58], [.715, 1.800, .10, .165, .082, .2, 60], [.575, 1.645, .10, .120, .085, .2, 50]],
  'm-brachio': [[.965, 1.800, .08, .095, .050, .16, 64], [.865, 1.585, .12, .175, .058, .16, 66], [.765, 1.335, .15, .150, .062, .16, 76]],
  'm-trapeze': [[.430, 1.525, .10, .125, .080, .2, -14]],
  'm-triceps': [[.525, 1.165, .20, .135, .115, .12, -46]],
  'm-pectoraux': [[.805, 1.110, .0, .070, .140, .11], [.620, .975, .06, .180, .055, .16, 16]],
  'm-grand-dorsal': [[.225, 1.340, .22, .160, .115, .2, 22]],
  'm-long-dorsal': [[.070, 1.515, .10, .300, .048, .22], [-.225, 1.560, .10, .140, .055, .22]],
  'm-intercostaux': [[.060, 1.145, .28, .235, .105, .15]],
  'm-abdominaux': [[-.030, .955, .18, .330, .100, .22], [-.030, .870, .0, .340, .060, .30], [-.275, 1.150, .26, .062, .190, .15]],
  'm-fessiers': [[-.515, 1.475, .14, .205, .115, .22, -8]],
  'm-ischio': [[-.745, 1.190, .12, .085, .235, .2, 4]],
  'm-quadriceps': [[-.475, 1.185, .20, .095, .165, .2, -16]],
  'm-gastro': [[-.665, .905, .15, .070, .105, .2, 26]],
  'm-extenseurs': [[.552, .800, .14, .042, .150, .2]], 'm-flechisseurs': [[.452, .800, .14, .042, .150, .2]],
  'm-0': [['h', .42, .01, 0, .21, .085, .15], ['h', .02, .05, 0, .10, .070, .12], ['h', .43, -.10, 0, .15, .05, .1], [.505, .30, .13, .10, .250, .2], [-.735, .34, .14, .11, .340, .2], [-.520, .845, .2, .050, .095, .2, 26]]
});
const m_ = (id, nom, def, v) => ({ id, nom, g: 5, def, z: ['m-' + id.slice(3)], v });
const MUSCLES = [
  m_('mu-encolure-haut', "les muscles du dessus de l'encolure", "Splénius, rhomboïde et leurs voisins. Ils portent et relèvent l'encolure."),
  m_('mu-brachio', 'le brachio-céphalique', "De la tête à l'humérus. Il abaisse l'encolure et avance l'antérieur."),
  m_('mu-trapeze', 'le trapèze', "Entre le garrot et l'omoplate. Il aide à lever l'épaule. Une selle trop étroite le comprime."),
  m_('mu-triceps', 'le triceps brachial', "Entre l'épaule et le coude. Il étend le coude et soutient l'avant-main."),
  m_('mu-pectoraux', 'les pectoraux', "Entre les antérieurs et sous la poitrine. Ils ramènent les antérieurs vers le corps.", 'poitrail'),
  m_('mu-grand-dorsal', 'le grand dorsal', "Large et plat, derrière l'épaule. Il tire l'antérieur vers l'arrière."),
  m_('mu-long-dorsal', 'le long dorsal', "De chaque côté de la colonne, sous la selle. Il étend le dos et transmet la poussée vers l'avant.", 'dessus'),
  m_('mu-intercostaux', 'les intercostaux', "Entre les côtes. Ils participent à la respiration."),
  m_('mu-abdominaux', 'les abdominaux', "Ils portent le ventre, arrondissent le dos et aident à engager les postérieurs.", 'sous'),
  m_('mu-fessiers', 'les fessiers', "Ils étendent la hanche. C'est le moteur de la propulsion.", 'dessus'),
  m_('mu-ischio', 'les ischio-jambiers', "À l'arrière de la cuisse. Ils poussent la masse vers l'avant.", 'arriere'),
  m_('mu-quadriceps', 'le quadriceps', "À l'avant de la cuisse. Il étend le grasset et stabilise le postérieur."),
  m_('mu-gastro', 'le gastrocnémien', "À l'arrière de la jambe. Il se prolonge par la corde du jarret et étend le jarret.", 'post'),
  m_('mu-extenseurs', "les extenseurs de l'avant-bras", "À l'avant de l'avant-bras. Ils portent le genou et le pied vers l'avant.", 'ant'),
  m_('mu-flechisseurs', "les fléchisseurs de l'avant-bras", "À l'arrière de l'avant-bras. Leurs longs tendons descendent derrière le canon.", 'ant'),
  m_('mu-masseter', 'le masséter', "Le muscle de la joue. Il ferme la mâchoire et sert à mâcher.", 'tete')
];
// ---------- Protections et enrênements : un seul montré à la fois
const PROTECTIONS = [
  G('guetre', 'les guêtres', 4, "Elles protègent les tendons et les canons des antérieurs contre les coups.", ['guetre', 'guetre-sangles']),
  G('protege-boulet', 'les protège-boulets', 4, "Ils protègent la face interne des boulets postérieurs.", ['protege-boulet', 'protege-boulet-sangle']),
  G('cloche', 'les cloches', 4, "Elles protègent les talons et la couronne contre les coups des postérieurs."),
  G('transport', 'les protections de transport', 4, "Hautes et épaisses, du sabot jusqu'au-dessus du genou ou du jarret.", ['transport', 'transport-sangles']),
  G('bande-repos', 'les bandes de repos', 5, "Posées sur un coton, au box, après l'effort ou pour soutenir un membre.", ['bande-repos', 'bande-coton']),
  G('bande-travail', 'les bandes de travail', 7, "On dit aussi bandes de polo. Douces et épaisses, elles se posent sans coton et descendent sous le boulet.")
];
const ENREN = [
  G('e-martingale-anneaux', 'la martingale à anneaux', 6, "Elle part de la sangle et coulisse sur les rênes. Elle agit seulement quand le cheval lève trop la tête."),
  G('e-martingale-fixe', 'la martingale fixe', 6, "De la sangle à la muserolle. Elle limite la tête vers le haut, sans agir sur la bouche."),
  G('e-renes-allemandes', 'les rênes allemandes', 6, "De la sangle, elles coulissent dans les anneaux du mors et reviennent dans les mains. Mal utilisées, elles enferment le cheval."),
  G('e-collier-chasse', 'le collier de chasse', 6, "Du poitrail aux anneaux de la selle. Il empêche la selle de reculer."),
  G('e-chambon', 'le chambon', 7, "De la sangle à la nuque, puis au mors. Il agit quand le cheval lève la tête et l'invite à étendre l'encolure. En longe seulement."),
  G('e-gogue', 'le gogue fixe', 7, "Un triangle entre le poitrail, la nuque et le mors. Il guide la tête vers le bas."),
  G('e-renes-fixes', 'les rênes fixes', 7, "Du mors au surfaix. Elles donnent un cadre stable, réglé un peu long."),
  G('e-surfaix', 'le surfaix', 7, "Sangle rembourrée, posée à la place de la selle. Ses anneaux servent à fixer les enrênements."),
  G('e-cavecon', 'le caveçon', 7, "Muserolle rembourrée, avec des anneaux. On longe sans agir sur la bouche.")
];
const AVEC = { 'e-martingale-anneaux': ['selle', 'filet'], 'e-martingale-fixe': ['selle', 'filet'], 'e-renes-allemandes': ['selle', 'filet'], 'e-collier-chasse': ['selle', 'filet'], 'e-chambon': ['e-surfaix', 'filet-court'], 'e-gogue': ['e-surfaix', 'filet-court'], 'e-renes-fixes': ['e-surfaix', 'filet-court'], 'e-surfaix': [], 'e-cavecon': [] };
const BRIDE = [
  G('b-mors', 'le mors de bride', 7, "Il agit par levier sur les barres, la barbe et la nuque. Il demande de céder dans la nuque.", ['b-canon', 'b-branche-sup', 'b-branche-inf', 'b-anneau']),
  G('b-filet', 'le filet de bride', 7, "Mors fin à petits anneaux, placé au-dessus du mors de bride. Il relève et place l'encolure."),
  G('b-montant-bride', 'le montant de bride', 7, "La courroie la plus large. Elle porte le mors de bride."),
  G('b-montant-filet', 'le montant de filet', 7, "Courroie fine, en arrière de l'autre. Elle porte le filet de bride."),
  G('b-gourmette', 'la gourmette', 7, "Chaînette posée à plat sous la mâchoire, dans le creux de la barbe. Elle limite la bascule du mors."),
  G('b-renes-filet', 'les rênes de filet', 7, "Les plus larges, fixées aux anneaux du filet. Elles portent le contact courant."),
  G('b-renes-bride', 'les rênes de bride', 7, "Les plus fines, fixées en bas des branches. On les garde un peu plus lâches."),
  G('b-branche-sup', 'la branche supérieure', 7, "Du canon à l'œil où s'attache le montant."),
  G('b-branche-inf', 'la branche inférieure', 7, "Du canon à l'anneau des rênes. Plus elle est longue, plus le levier est fort."),
  G('b-passage', 'le passage de langue', 7, "Arche au milieu du canon. Elle laisse de la place à la langue et reporte l'appui sur les barres.", ['b-canon'], p => .021 - Math.abs(p.z)),
  G('b-anneau', "l'anneau porte-rêne", 7, "En bas de la branche. La rêne de bride s'y attache.")
];
const DETAIL_BRIDE = ['b-branche-sup', 'b-branche-inf', 'b-passage', 'b-anneau'];
// ---------- Aplombs : d = déformation. ci cisaillement, g déplacement du genou ou du jarret, p tour du pied, j paturon, b canon
const AP = (id, nom, v, def, d) => ({ id, nom, g: 7, v, def, d });
const APLOMBS = [
  AP('sous-lui-devant', 'sous lui du devant', 'ap-ant', "Les antérieurs sont posés en arrière de l'aplomb. L'avant-main est surchargée, le cheval bute plus facilement.", { a: 1, ci: -.17 }),
  AP('campe-devant', 'campé du devant', 'ap-ant', "Les antérieurs sont posés en avant de l'aplomb. On le voit aussi quand le cheval soulage ses pieds.", { a: 1, ci: .16 }),
  AP('brassicourt', 'arqué ou brassicourt', 'ap-ant', "Le genou passe en avant de l'aplomb. Arqué quand c'est l'usure, brassicourt quand c'est de naissance.", { a: 1, gx: .062 }),
  AP('genou-creux', 'genou creux', 'ap-ant', "Le genou passe en arrière de l'aplomb. On dit aussi effacé. Les tendons et les ligaments fatiguent.", { a: 1, gx: -.050 }),
  AP('bas-jointe', 'bas-jointé', 'ap-ant', "Le paturon est trop incliné, le boulet proche du sol. L'allure est souple, mais les tendons fatiguent.", { a: 1, j: .72 }),
  AP('droit-jointe', 'droit-jointé', 'ap-ant', "Le paturon est trop vertical. Il amortit mal, l'allure est sèche.", { a: 1, j: -.62 }),
  AP('panard-devant', 'panard du devant', 'ap-face', "Les pinces regardent vers l'extérieur. En marchant, le pied passe vers l'intérieur et peut toucher l'autre membre.", { a: 1, p: 36 }),
  AP('cagneux-devant', 'cagneux du devant', 'ap-face', "Les pinces regardent vers l'intérieur. En marchant, le pied fait un détour vers l'extérieur.", { a: 1, p: -33 }),
  AP('serre-devant', 'serré du devant', 'ap-face', "Les pieds sont plus rapprochés que les épaules.", { a: 1, cz: -.085 }),
  AP('ouvert-devant', 'ouvert du devant', 'ap-face', "Les pieds sont plus écartés que les épaules.", { a: 1, cz: .095 }),
  AP('genoux-boeuf', 'genoux de bœuf', 'ap-face', "Les genoux se rapprochent, en dedans de l'aplomb.", { a: 1, gz: -.046, p: 8 }),
  AP('genoux-cambres', 'genoux cambrés', 'ap-face', "Les genoux s'écartent, en dehors de l'aplomb.", { a: 1, gz: .046, p: -8 }),
  AP('sous-lui-derriere', 'sous lui du derrière', 'ap-post', "Les postérieurs sont posés en avant de l'aplomb, sous le ventre.", { a: 0, ci: .18 }),
  AP('campe-derriere', 'campé du derrière', 'ap-post', "Les postérieurs sont posés en arrière de l'aplomb. Le cheval a du mal à s'engager.", { a: 0, ci: -.17 }),
  AP('jarrets-coudes', 'jarrets coudés', 'ap-post', "L'angle du jarret est trop fermé. Le canon part vers l'avant.", { a: 0, b: .36 }),
  AP('jarrets-droits', 'jarrets droits', 'ap-post', "L'angle du jarret est trop ouvert. Il amortit moins.", { a: 0, gx: .085 }),
  AP('jarrets-clos', 'jarrets clos', 'ap-dos', "Les pointes des jarrets se rapprochent. Le cheval est souvent panard en même temps.", { a: 0, gz: -.055, p: 16 }),
  AP('jarrets-cambres', 'jarrets cambrés', 'ap-dos', "Les pointes des jarrets s'écartent. Le cheval est souvent cagneux en même temps.", { a: 0, gz: .058, p: -14 }),
  AP('serre-derriere', 'serré du derrière', 'ap-dos', "Les pieds sont plus rapprochés que les hanches.", { a: 0, cz: -.085 }),
  AP('ouvert-derriere', 'ouvert du derrière', 'ap-dos', "Les pieds sont plus écartés que les hanches.", { a: 0, cz: .095 })
];
const VUE_AP = { 'ap-ant': 'Antérieurs, de profil', 'ap-face': 'Antérieurs, de face', 'ap-post': 'Postérieurs, de profil', 'ap-dos': 'Postérieurs, vus de derrière' };
// ---------- Travail sur la piste et sur deux pistes : k courbure du tronc, n de l'encolure, y orientation, r direction (degrés, + vers la gauche)
const PISTES = [
  { id: 'cession', nom: 'la cession à la jambe', g: 5, def: "Presque droit, il avance et se déplace vers la droite, loin de la jambe gauche. Le léger pli est à gauche, à l'opposé du déplacement.", k: 0, n: .34, y: 0, r: -19 },
  { id: 'droit', nom: 'le cheval droit', g: 7, def: "La rectitude : les postérieurs passent dans la trace des antérieurs. Deux lignes au sol, pas trois.", k: 0, n: 0, y: 0, r: 0 },
  { id: 'epaule-dedans', nom: "l'épaule en dedans", g: 7, def: "Les hanches restent sur la piste, les épaules viennent à l'intérieur. Incurvé autour de la jambe intérieure, il regarde à l'opposé de son déplacement. Trois lignes au sol.", k: .40, n: .42, y: 15.5, r: 0 },
  { id: 'hanches-dedans', nom: 'les hanches en dedans', g: 8, def: "Les épaules restent sur la piste, les hanches viennent à l'intérieur. Il regarde là où il va. On l'aborde après le Galop 7.", k: .40, n: .20, y: -15.5, r: 0 },
  { id: 'appuyer', nom: "l'appuyer", g: 8, def: "Il se déplace en oblique vers la droite, incurvé et tourné vers la droite : il regarde là où il va. On l'aborde après le Galop 7.", k: -.26, n: -.40, y: -5, r: -26 }
];
// ---------- Obstacles : az = angle de vue
const OB = (id, nom, g, def, az = 28, w = 4.6) => ({ id, nom, g, def, m: [id], az, w, v: id.slice(0, 2) });
const OBSTACLES = [
  OB('ob-croisillon', 'le croisillon', 5, "Deux barres croisées. Le point le plus bas, au milieu, aide à rester droit."),
  OB('ob-vertical', 'le vertical', 5, "Un seul plan. On dit aussi un droit. Il demande de la précision dans l'abord."),
  OB('ob-oxer-carre', "l'oxer carré", 5, "Deux plans à la même hauteur : un obstacle à la fois haut et large.", 52),
  OB('ob-oxer-montant', "l'oxer montant", 5, "Deux plans, le second plus haut que le premier. Il se saute plus facilement que l'oxer carré.", 52),
  OB('ob-spa', 'le spa', 5, "Trois plans de plus en plus hauts. On dit aussi triple barre.", 52),
  OB('ob-mur', 'le mur', 5, "Un vertical fait de caissons légers, qui tombent quand on les touche."),
  OB('ob-palanque', 'la palanque', 5, "Un vertical fait de planches, posées sur des taquets plats."),
  OB('ob-bidet', 'le bidet', 5, "Un petit bac d'eau, placé sous un vertical ou un oxer.", 40),
  OB('ob-riviere', 'la rivière', 5, "Un large bassin d'eau, avec une petite haie devant. On saute en longueur.", 50, 5.6),
  OB('ob-double', 'le double', 5, "Deux obstacles séparés d'une ou deux foulées. Ils portent le même numéro.", 60, 9),
  OB('cx-tronc', 'le tronc', 6, "Un obstacle naturel et massif. Il ne tombe pas."),
  OB('cx-table', 'la table', 6, "Un obstacle plein et large, avec un dessus plat.", 48),
  OB('cx-haie', 'la haie', 6, "Le dessus est en branchages souples : le cheval peut le brosser.", 40),
  OB('cx-fosse', 'le fossé', 6, "Un creux dans le terrain, à franchir en longueur.", 58, 6),
  OB('cx-trakehner', 'le trakehner', 6, "Un tronc suspendu au-dessus d'un fossé.", 58, 6),
  OB('cx-contre-haut', 'le contre-haut', 6, "Une marche à monter.", 70, 6.4),
  OB('cx-contre-bas', 'le contre-bas', 6, "Une marche à descendre.", 70, 6.4),
  OB('cx-escalier', "l'escalier", 6, "Plusieurs marches à la suite. On dit aussi un piano.", 68, 7.6),
  OB('cx-gue', 'le gué', 6, "Un passage dans l'eau, avec une entrée et une sortie en pente douce.", 40, 7),
  OB('cx-coffin', 'le coffin', 6, "Un tronc, un fossé en contrebas, puis un autre tronc.", 66, 9.4),
  OB('cx-pointe', 'la pointe', 6, "Un triangle, à sauter près de sa pointe. Trop loin, il est trop large.", 24, 5),
  OB('cx-directionnel', 'le directionnel', 6, "Un front très étroit, à prendre bien droit et bien au milieu.", 24, 3.6)
];
// allures du Galop 6
ALLURES.push(
  { id: 'amble', nom: "l'amble", g: 6, temps: [['PG', 'AG'], ['PD', 'AD']], cyc: .92, duty: .46, amp: .36, def: "Les deux pieds du même côté se posent ensemble, à 2 temps. Naturel chez certaines races, c'est un défaut chez un cheval qui devrait trotter.", dep: null },
  { id: 'galop-desuni', nom: 'le galop désuni', g: 6, temps: [['PD'], ['PG', 'AG'], ['AD']], cyc: .80, duty: .34, amp: .46, def: "À droite devant, à gauche derrière. Au deuxième temps, deux pieds du même côté se posent ensemble au lieu d'un diagonal.", dep: 'PD' });
