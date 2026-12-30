// ====================================================================== CONTENU
// Zones du cheval : ellipsoïdes repères [x, y, z, rx, ry, rz, angle] ; type "h" = repère de la tête (u le long du chanfrein, v vers l'avant)
const Zn = {
  oreille: [['h', -.022, .098, .052, .046, .085, .05]], nuque: [['h', -.030, .040, 0, .050, .045, .055]],
  front: [['h', .110, .062, 0, .070, .045, .065]], oeil: [['h', .180, .002, .088, .036, .027, .05]],
  chanfrein: [['h', .335, .030, 0, .165, .048, .045]], naseau: [['h', .560, -.014, .045, .036, .026, .03]],
  'bout-du-nez': [['h', .600, -.028, 0, .038, .034, .03]], levres: [['h', .585, -.080, .015, .062, .026, .07]],
  menton: [['h', .530, -.122, 0, .038, .026, .05]], joue: [['h', .275, -.045, .07, .115, .045, .06], ['h', .420, -.062, .05, .070, .040, .05], ['h', .110, -.045, .07, .070, .050, .06]],
  ganache: [['h', .165, -.150, .05, .095, .080, .05], ['h', .300, -.128, .035, .080, .035, .035]], auge: [['h', .270, -.170, 0, .120, .040, .020]],
  encolure: [[.80, 1.76, .08, .27, .125, .2, 54], [.70, 1.58, .1, .14, .17, .2, 54]], jugulaire: [[.885, 1.55, .08, .20, .024, .12, 66]],
  gorge: [[.985, 1.775, .02, .055, .055, .09]], garrot: [[.395, 1.60, 0, .105, .095, .115]],
  dos: [[.10, 1.55, 0, .235, .110, .22]], rein: [[-.235, 1.575, 0, .115, .100, .22]], croupe: [[-.545, 1.55, .08, .19, .150, .26]],
  hanche: [[-.330, 1.425, .245, .055, .050, .08]], cotes: [[.08, 1.22, .28, .27, .235, .2]], ventre: [[.00, .87, .05, .33, .085, .26]],
  flanc: [[-.262, 1.20, .26, .070, .180, .14]], 'passage-sangle': [[.345, .905, .1, .070, .120, .26]],
  epaule: [[.575, 1.375, .18, .185, .110, .16, -50]], 'pointe-epaule': [[.765, 1.165, .15, .050, .055, .07]],
  poitrail: [[.800, 1.120, 0, .080, .160, .085]], bras: [[.625, 1.100, .20, .120, .070, .10, 22]], coude: [[.440, 1.000, .19, .050, .062, .08]],
  'avant-bras': [[.500, .755, .14, .110, .150, .1]], genou: [[.508, .500, .13, .075, .072, .08]],
  canonA: [[.516, .362, .13, .034, .100, .07]], tendonA: [[.463, .362, .13, .026, .100, .06]], bouletA: [[.500, .238, .13, .050, .040, .06]],
  paturonA: [[.540, .168, .13, .050, .036, .07]], couronneA: [[.557, .104, .13, .070, .022, .08]], fanonA: [[.448, .212, .13, .018, .026, .05]],
  cuisse: [[-.560, 1.200, .24, .150, .200, .14]], fesse: [[-.780, 1.220, .12, .065, .210, .16]], grasset: [[-.392, 1.030, .20, .070, .080, .12]],
  jambe: [[-.600, .865, .18, .130, .135, .14, 30]], jarret: [[-.738, .590, .145, .062, .088, .08]], 'pointe-jarret': [[-.808, .668, .14, .022, .034, .06]],
  canonP: [[-.722, .400, .14, .034, .120, .07]], tendonP: [[-.776, .400, .14, .026, .120, .06]], bouletP: [[-.728, .240, .138, .050, .040, .06]],
  paturonP: [[-.688, .168, .138, .050, .036, .07]], couronneP: [[-.671, .104, .138, .070, .022, .08]], fanonP: [[-.780, .214, .138, .018, .026, .05]]
};
const TETE = ['oreille', 'nuque', 'front', 'oeil', 'chanfrein', 'naseau', 'bout-du-nez', 'levres', 'menton', 'joue', 'ganache', 'auge', 'toupet'];
const ANT = ['avant-bras', 'genou', 'canonA', 'tendonA', 'bouletA', 'paturonA', 'couronneA', 'fanonA', 'sabotA'], POST = ['jambe', 'jarret', 'pointe-jarret', 'canonP', 'tendonP', 'bouletP', 'paturonP', 'couronneP', 'fanonP', 'sabotP'];
// [id, nom, Galop, définition, zones, vue conseillée]
const P = (id, nom, g, def, z, v) => ({ id, nom, g, def, z: z || [id], v });
const CHEVAL = [
  P('tete', 'la tête', 1, "Portée par l'encolure. Oreilles, œil et naseaux renseignent sur l'humeur du cheval.", TETE),
  P('oreille', "l'oreille", 1, "Très mobile, elle indique où se porte l'attention. Plaquée en arrière, elle signale un cheval mécontent.", null, 'tete'),
  P('oeil', "l'œil", 1, "Placé sur le côté de la tête : le champ de vision est très large, sauf juste devant le front et juste derrière la croupe.", null, 'tete'),
  P('naseau', 'le naseau', 1, "C'est par là que le cheval respire : il ne respire pas par la bouche.", null, 'tete'),
  P('bouche', 'la bouche', 1, "Les lèvres trient les aliments. À l'intérieur, le mors repose sur les barres, un espace sans dents.", ['levres'], 'tete'),
  P('encolure', "l'encolure", 1, "Relie la tête au tronc. Le cheval s'en sert comme d'un balancier.", ['encolure', 'jugulaire', 'gorge', 'criniere']),
  P('criniere', 'la crinière', 1, "Crins qui poussent sur le bord supérieur de l'encolure."),
  P('garrot', 'le garrot', 1, "Saillie entre l'encolure et le dos. C'est là qu'on mesure la taille du cheval."),
  P('dos', 'le dos', 1, "Entre le garrot et le rein. C'est là que se pose la selle.", null, 'dessus'),
  P('croupe', 'la croupe', 1, "Entre le rein et la queue. Ses muscles puissants poussent le cheval en avant.", null, 'dessus'),
  P('ventre', 'le ventre', 1, "Le dessous du tronc, entre le passage de sangle et les membres postérieurs.", null, 'sous'),
  P('epaule', "l'épaule", 1, "Large région inclinée, sous le garrot et devant les côtes."),
  P('poitrail', 'le poitrail', 1, "L'avant du corps, sous l'encolure, entre les deux épaules.", null, 'poitrail'),
  P('anterieur', 'le membre antérieur', 1, "Un des deux membres de devant. Ils portent plus de la moitié du poids du cheval à l'arrêt.", ANT),
  P('posterieur', 'le membre postérieur', 1, "Un des deux membres de derrière. Ils donnent la propulsion.", POST),
  P('sabot', 'le sabot', 1, "Boîte de corne qui enveloppe le bout du membre. Le cheval marche sur un seul doigt.", ['sabotA', 'sabotP'], 'membres'),
  P('queue', 'la queue', 1, "Ses crins chassent les insectes. Fouaillée, elle signale l'agacement."),
  P('front', 'le front', 2, "Entre les yeux et sous les oreilles, caché en partie par le toupet.", null, 'face'),
  P('toupet', 'le toupet', 2, "Mèche de crins qui retombe entre les oreilles, sur le front.", null, 'tete'),
  P('chanfrein', 'le chanfrein', 2, "Le devant de la tête, du front aux naseaux. La muserolle l'entoure.", null, 'face'),
  P('rein', 'le rein', 2, "Entre le dos et la croupe. Aucune côte ne le soutient : la selle ne doit pas appuyer dessus.", null, 'dessus'),
  P('flanc', 'le flanc', 2, "Creux souple entre les côtes et la cuisse. On y observe la respiration."),
  P('cotes', 'les côtes', 2, "Elles protègent le cœur et les poumons. Les jambes du cavalier sont à leur contact."),
  P('passage-sangle', 'le passage de sangle', 2, "Juste derrière le coude, sous la poitrine : c'est là que se place la sangle.", null, 'sous'),
  P('genou', 'le genou', 2, "Articulation du membre antérieur, entre l'avant-bras et le canon. Il correspond à notre poignet.", null, 'ant'),
  P('jarret', 'le jarret', 2, "Articulation du membre postérieur, entre la jambe et le canon. Il correspond à notre cheville.", ['jarret', 'pointe-jarret'], 'post'),
  P('canon', 'le canon', 2, "Partie droite du membre, sous le genou devant et sous le jarret derrière, jusqu'au boulet.", ['canonA', 'canonP'], 'membres'),
  P('boulet', 'le boulet', 2, "Articulation arrondie entre le canon et le paturon. Elle amortit les foulées.", ['bouletA', 'bouletP'], 'membres'),
  P('paturon', 'le paturon', 2, "Entre le boulet et la couronne. Son inclinaison aide à amortir.", ['paturonA', 'paturonP'], 'membres'),
  P('couronne', 'la couronne', 2, "Limite entre la peau et le sabot. C'est de là que la corne pousse.", ['couronneA', 'couronneP'], 'membres'),
  P('nuque', 'la nuque', 3, "Le sommet de la tête, juste derrière les oreilles. La têtière repose dessus.", null, 'nuque'),
  P('joue', 'la joue', 3, "Le côté de la tête, au-dessus de la mâchoire inférieure. Le montant du filet la longe.", null, 'tete'),
  P('ganache', 'la ganache', 3, "L'arrière de la mâchoire inférieure, large et arrondi.", null, 'tete'),
  P('auge', "l'auge", 3, "Creux sous la tête, entre les deux ganaches. On y palpe les ganglions.", null, 'dessous'),
  P('menton', 'le menton', 3, "Petite bosse sous la lèvre inférieure.", null, 'menton'),
  P('gorge', 'la gorge', 3, "Le dessous de la jonction entre la tête et l'encolure. La sous-gorge passe là, sans serrer.", null, 'tete'),
  P('jugulaire', 'la gouttière jugulaire', 3, "Sillon en bas de l'encolure. La veine jugulaire y passe : le vétérinaire y fait les prises de sang.", null, 'avant'),
  P('pointe-epaule', "la pointe de l'épaule", 3, "Saillie osseuse à l'avant de l'épaule, au-dessus du bras."),
  P('bras', 'le bras', 3, "Entre la pointe de l'épaule et le coude, plaqué contre le tronc."),
  P('coude', 'le coude', 3, "Articulation entre le bras et l'avant-bras, juste devant le passage de sangle.", null, 'ant'),
  P('avant-bras', "l'avant-bras", 3, "Entre le coude et le genou. C'est la partie musclée du membre antérieur.", null, 'ant'),
  P('tendon', 'le tendon', 3, "À l'arrière du canon. Zone fragile, à surveiller et à protéger.", ['tendonA', 'tendonP'], 'membres'),
  P('fanon', 'le fanon', 3, "Touffe de poils à l'arrière du boulet. Elle cache une petite corne, l'ergot.", ['fanonA', 'fanonP'], 'fanon'),
  P('chataigne', 'la châtaigne', 3, "Petite plaque de corne sur la face interne des membres, au-dessus du genou et sous le jarret.", ['chataigne'], 'interne'),
  P('hanche', 'la pointe de la hanche', 3, "Saillie osseuse en haut du flanc, à l'avant de la croupe."),
  P('cuisse', 'la cuisse', 3, "Région très musclée sous la croupe, au-dessus de la jambe."),
  P('fesse', 'la fesse', 3, "L'arrière de la cuisse, sous la queue.", null, 'arriere'),
  P('grasset', 'le grasset', 3, "Articulation en haut du membre postérieur, près du ventre. Il correspond à notre genou.", null, 'post'),
  P('jambe', 'la jambe', 3, "Entre le grasset et le jarret.", null, 'post'),
  P('pointe-jarret', 'la pointe du jarret', 3, "Saillie à l'arrière du jarret. Elle correspond à notre talon.", null, 'post')
];
const NOMZ = { levres: 'la bouche', 'bout-du-nez': 'le bout du nez', criniere: 'la crinière', toupet: 'le toupet', queue: 'la queue', sabotA: 'le sabot', sabotP: 'le sabot', chataigne: 'la châtaigne' };
// m = maillages ; f = zone signée à l'intérieur du maillage (>0 dedans)
const G = (id, nom, g, def, m, f) => ({ id, nom, g, def, m: m || [id], f });
const SELLE = [
  G('siege', 'le siège', 1, "Le creux où s'assoit le cavalier, entre le pommeau et le troussequin.", ['siege'], p => Math.min(.232 - p.x, p.x + .092)),
  G('pommeau', 'le pommeau', 1, "L'avant relevé du siège, au-dessus du garrot.", ['siege'], p => p.x - .232),
  G('troussequin', 'le troussequin', 1, "L'arrière relevé du siège.", ['siege'], p => -.092 - p.x),
  G('quartier', 'le quartier', 1, "Grand rabat de cuir sous la jambe du cavalier. Il la sépare des sanglons et des boucles."),
  G('etriviere', "l'étrivière", 1, "Courroie réglable qui porte l'étrier."),
  G('etrier', "l'étrier", 1, "Il porte le pied du cavalier.", ['etrier', 'plancher']),
  G('sangle', 'la sangle', 1, "Elle passe sous la poitrine, au passage de sangle, et tient la selle.", ['sangle', 'boucles']),
  G('tapis', 'le tapis de selle', 1, "Entre le dos et la selle. On le remonte sous l'arcade pour dégager le garrot."),
  G('petit-quartier', 'le petit quartier', 2, "Petit rabat qui couvre le couteau d'étrivière et protège la cuisse."),
  G('sanglons', 'les sanglons', 3, "Courroies percées de trous où se boucle la sangle. On dit aussi contre-sanglons."),
  G('panneau', 'les panneaux', 3, "Coussins rembourrés au contact du dos. Ils répartissent le poids de chaque côté de la colonne.", ['panneau'], p => Math.abs(p.z) - .058),
  G('gouttiere', 'la gouttière', 3, "Espace libre entre les deux panneaux : rien ne doit appuyer sur la colonne vertébrale.", ['panneau'], p => .058 - Math.abs(p.z)),
  G('faux-quartier', 'le faux quartier', 3, "Rabat sous le quartier, côté cheval. Il l'isole des sanglons et des boucles."),
  G('taquet', 'le taquet', 3, "Bourrelet qui cale la jambe du cavalier."),
  G('couteau', "le couteau d'étrivière", 3, "Pièce de métal qui retient l'étrivière. Elle doit pouvoir s'ouvrir et la libérer en cas de chute."),
  G('plancher', "le plancher de l'étrier", 3, "La partie basse de l'étrier, où le pied s'appuie.")
];
// éclatement : décalage vers l'extérieur, vers le haut, vers l'avant
const ECLATE = { tapis: [0, -.02, 0], panneau: [.05, .04, .02], 'faux-quartier': [.20, 0, .03], taquet: [.28, 0, .05], sanglons: [.40, -.02, 0], boucles: [0, -.20, 0], sangle: [0, -.20, 0], quartier: [.64, 0, -.08], couteau: [.72, .07, -.06], etriviere: [.88, -.02, -.14], etrier: [.88, -.02, -.14], plancher: [.88, -.02, -.14], 'petit-quartier': [.80, .17, -.08], siege: [0, .26, 0] };
const FILET = [
  G('tetiere', 'la têtière', 1, "Elle passe sur la nuque, derrière les oreilles, et porte tout le filet."),
  G('frontal', 'le frontal', 1, "Il passe sur le front, sous les oreilles, et empêche la têtière de glisser vers l'arrière."),
  G('montant', 'le montant', 1, "Il relie la têtière au mors. C'est lui qui règle la hauteur du mors."),
  G('sous-gorge', 'la sous-gorge', 1, "Elle empêche le filet de passer par-dessus les oreilles. On doit pouvoir y glisser le poing."),
  G('muserolle', 'la muserolle', 1, "Elle entoure le chanfrein. Bien réglée, elle laisse passer deux doigts."),
  G('mors', 'le mors', 1, "Pièce de métal placée dans la bouche, sur les barres. Bien réglé, il fait un à deux plis à la commissure des lèvres."),
  G('renes', 'les rênes', 1, "Elles relient le mors aux mains du cavalier."),
  G('montant-muserolle', 'le montant de muserolle', 3, "Courroie fine qui porte la muserolle, indépendante du mors.")
];
const LICOL = [
  G('l-tetiere', 'la têtière', 1, "Elle passe sur la nuque, derrière les oreilles."), G('l-montant', 'le montant', 1, "Il longe la joue et relie la têtière à la muserolle."),
  G('l-muserolle', 'la muserolle', 1, "Elle entoure le chanfrein. Trop basse, elle gêne la respiration."), G('l-sous-gorge', 'la sous-gorge', 1, "Elle passe sous la gorge, sans serrer."),
  G('l-anneau-longe', "l'anneau d'attache", 1, "Sous la tête du cheval : c'est là qu'on accroche la longe."), G('l-mousqueton', 'le mousqueton', 1, "Fermoir au bout de la longe, à accrocher à l'anneau."),
  G('l-longe', 'la longe', 1, "Corde qui sert à mener et à attacher le cheval. On ne l'enroule jamais autour de sa main.")
];
const D_ = (x, z) => { const t = 1 - ((x - .005) / .058) ** 2 - (z / .05) ** 2; return t; };
const ang = p => Math.abs(Math.atan2(p.z, p.x - .004)) * 180 / Math.PI, bord = p => p.y < .09;
const PIED = [
  G('paroi', 'la paroi', 3, "La corne dure et visible du sabot, aussi appelée muraille. Elle porte le poids et pousse d'environ un centimètre par mois."),
  G('sole', 'la sole', 3, "Le dessous du pied, en forme de voûte. Elle protège l'intérieur et n'est pas faite pour porter."),
  G('fourchette', 'la fourchette', 3, "Coin de corne souple en forme de V. Elle amortit et aide la circulation du sang."),
  G('pied-couronne', 'la couronne', 3, "Bourrelet à la limite de la peau et du sabot. La corne pousse à partir de là.", ['couronne']),
  G('glomes', 'les glomes', 3, "Les deux renflements souples à l'arrière du pied, au-dessus des talons."),
  G('pince', 'la pince', 3, "L'avant de la paroi.", ['paroi'], p => 24 - ang(p)),
  G('talons', 'les talons', 3, "L'arrière de la paroi, de chaque côté de la fourchette.", ['paroi'], p => ang(p) - 128),
  G('mamelles', 'les mamelles', 6, "De chaque côté de la pince.", ['paroi'], p => Math.min(ang(p) - 24, 62 - ang(p))),
  G('quartiers', 'les quartiers', 6, "Les côtés de la paroi, entre les mamelles et les talons.", ['paroi'], p => Math.min(ang(p) - 62, 128 - ang(p))),
  G('ligne-blanche', 'la ligne blanche', 6, "Jonction entre la paroi et la sole. Elle guide le maréchal : les clous se plantent à l'extérieur."),
  G('barres-pied', 'les barres', 6, "Replis de la paroi vers l'intérieur, à partir des talons.", ['barres']),
  G('lacunes', 'les lacunes latérales', 6, "Sillons de chaque côté de la fourchette. Il faut bien les curer.", ['sole'], p => { const s = Math.abs(p.z), t = (.030 - p.x) / .09; return t > -.05 ? .0062 + .003 * t - Math.abs(s - (.0045 + .029 * t)) * .96 : -1; }),
  G('lacune-mediane', 'la lacune médiane', 6, "Sillon au milieu de la fourchette.", ['fourchette'], p => p.x < -.008 ? .0052 + (-.008 - p.x) * .11 - Math.abs(p.z) : -.01),
  G('fer', 'le fer', 6, "Il protège la corne de l'usure. Le maréchal-ferrant l'ajuste à chaud ou à froid, puis le cloue.", ['fer']),
  G('clous', 'les clous', 6, "Ils traversent la paroi, en dehors de la ligne blanche. Leur pointe repliée s'appelle le rivet.")
];
const OUTILS = [
  G('etrille', "l'étrille", 1, "Elle décolle la boue et les poils morts, en ronds, sur les parties charnues. Jamais sur la tête ni sur le bas des membres."),
  G('bouchon', 'le bouchon', 1, "Brosse à poils longs et durs. Il chasse la saleté décollée par l'étrille, dans le sens du poil."),
  G('brosse-douce', 'la brosse douce', 1, "Elle enlève la poussière fine et lustre le poil. On peut la passer sur la tête."),
  G('cure-pied', 'le cure-pied', 1, "Il nettoie le dessous du pied, des talons vers la pince, sans blesser la fourchette."),
  G('eponge', "l'éponge", 2, "Humide, elle nettoie les yeux et les naseaux. On en garde une autre pour le dessous de la queue."),
  G('peigne', 'le peigne à crins', 2, "Il démêle la crinière et la queue, en commençant par les pointes."),
  G('epoussette', "l'époussette", 3, "Linge qui enlève la dernière poussière et fait briller le poil."),
  G('graisse', 'la graisse à pieds', 3, "Elle s'applique au pinceau sur un pied propre, pour entretenir la corne."),
  G('couteau-chaleur', 'le couteau de chaleur', 3, "Lame souple qui racle l'eau ou la sueur sur le corps.")
];
// ---------- Robes : couleurs = corps, extrémités, crins
const R = (id, nom, g, def, o) => ({ id, nom, g, def, ...o });
const ROBES = [
  R('bai', 'bai', 1, "Corps fauve à brun, crins et bas des membres noirs.", { b: '#5b301b', p: '#120e0c', c: '#17110f' }),
  R('alezan', 'alezan', 1, "Corps et crins fauves, sans aucun poil noir.", { b: '#86431c', p: '#7a3b18', c: '#94501f' }),
  R('noir', 'noir', 1, "Corps, crins et extrémités entièrement noirs.", { b: '#191615', p: '#0f0d0d', c: '#0f0d0d' }),
  R('gris', 'gris', 2, "Poils blancs et colorés mélangés, peau noire. Il naît foncé et s'éclaircit avec l'âge.", { b: '#77797c', p: '#3f4144', c: '#8d9093', a: '#c9ccce', mode: 1 }),
  R('blanc', 'blanc', 2, "Poils et crins blancs, peau rose, yeux foncés. Très rare, à ne pas confondre avec un gris âgé.", { b: '#eeeae2', p: '#eeeae2', c: '#f2efe8', k: 0, rose: 1 }),
  R('creme', 'crème', 2, "Poils crème, crins blancs, peau rose et yeux clairs, souvent bleus.", { b: '#e3d2ac', p: '#e3d2ac', c: '#efe7d3', k: 0, rose: 1, oeil: '#7fb1d8' }),
  R('chocolat', 'chocolat', 2, "Corps et crins couleur chocolat noir.", { b: '#38211a', p: '#2f1b15', c: '#3a241c' }),
  R('pie', 'pie', 2, "Grandes taches blanches sur une robe de base : pie noir, pie bai ou pie alezan.", { b: '#5b301b', p: '#120e0c', c: '#17110f', a: '#f0ede6', mode: 3 }),
  R('tachete', 'tacheté', 2, "Petites taches rondes et colorées sur fond clair.", { b: '#46281a', p: '#46281a', c: '#d9d2c4', a: '#e9e4da', mode: 4 }),
  R('isabelle', 'isabelle', 3, "Poils jaunâtres, crins et extrémités noirs, souvent une raie de mulet sur le dos.", { b: '#b98a4a', p: '#17120f', c: '#17120f', raie: 1 }),
  R('souris', 'souris', 3, "Poils gris cendré, crins et extrémités noirs, souvent une raie de mulet.", { b: '#77716b', p: '#161413', c: '#1b1918', raie: 1 }),
  R('palomino', 'palomino', 3, "Poils dorés, crins blancs argentés.", { b: '#c08b45', p: '#b8823e', c: '#ebe1cb' }),
  R('cafe-au-lait', 'café au lait', 3, "Poils et crins de la même couleur café au lait.", { b: '#a5835f', p: '#9c7a57', c: '#a98a68' }),
  R('alezan-brule', 'alezan brûlé', 3, "Poils et crins couleur café torréfié.", { b: '#4a2516', p: '#432113', c: '#4c2818' })
];
const MARQUES = [
  { id: 'en-tete', nom: 'en-tête', g: 3, def: "Tache blanche sur le front.", face: [.040, 0, 0, 0] },
  { id: 'liste', nom: 'liste', g: 3, def: "Bande blanche qui descend le long du chanfrein.", face: [.034, .022, .50, 0] },
  { id: 'belle-face', nom: 'belle-face', g: 5, def: "Très large liste, qui déborde de chaque côté du chanfrein.", face: [.075, .062, .56, 0] },
  { id: 'ladre', nom: 'ladre', g: 5, def: "Zone de peau rose sans pigment, ici entre les naseaux.", face: [0, 0, 0, .040] },
  { id: 'balzane', nom: 'balzane', g: 3, def: "Marque blanche au bas d'un membre.", sock: [.30, 0, 0, 0] }
];
// ---------- Carrière 20 x 40 : A en bas, C en haut
const LETTRES = { A: [0, 20], K: [-10, 14], E: [-10, 0], H: [-10, -14], C: [0, -20], M: [10, -14], B: [10, 0], F: [10, 14] };
const T = 9.1, TZ = 19.1;
const arc = (cx, cz, r, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
const FIGURES = [
  { id: 'cercle', nom: 'le cercle', g: 2, def: "Rond de plus de 10 mètres de diamètre. Ici, 18 mètres environ.", pts: arc(0, 0, T, 180, 540, 64), ferme: 1 },
  { id: 'volte', nom: 'la volte', g: 2, def: "Petit cercle de 6 à 10 mètres : on quitte la piste et on y revient au même endroit.", pts: [[-T, 13], [-T, 4], ...arc(-T + 4, 0, 4, 180, 540, 44), [-T, -4], [-T, -13]] },
  { id: 'diagonale', nom: 'la diagonale', g: 2, def: "On traverse en oblique, d'un angle à l'autre, en passant par le centre. On change de main.", pts: [[0, TZ], ...arc(-T + 3, TZ - 3, 3, 90, 180, 10), [-T, 13.4], [-T + .7, 12], [T - .7, -12], [T, -13.4], ...arc(T - 3, -TZ + 3, 3, 0, -90, 10), [0, -TZ]] },
  { id: 'doubler', nom: 'le doubler', g: 2, def: "On traverse tout droit, d'un côté à l'autre, sans changer de main.", pts: [[-T, 13], ...arc(-T + 3, 3, 3, 180, 270, 12), ...arc(T - 3, 3, 3, 270, 360, 12), [T, 13]] },
  { id: 'demi-volte', nom: 'la demi-volte', g: 3, def: "Un demi-cercle, puis une oblique pour revenir à la piste. On change de main.", pts: [[-T, 13], [-T, -6], ...arc(-T + 4, -6, 4, 180, 360, 26), [-T + 7.6, -4.6], [-T + .5, 6.5], [-T, 8.5], [-T, 15]] },
  { id: 'demi-volte-renversee', nom: 'la demi-volte renversée', g: 3, def: "On quitte la piste en oblique, puis un demi-cercle ramène à la piste. On change de main.", pts: [[-T, 15], [-T, 8.5], [-T + .5, 6.5], [-T + 7.6, -4.6], ...arc(-T + 4, -6, 4, 0, -180, 26), [-T, 4]] },
  { id: 'serpentine', nom: 'la serpentine', g: 4, def: "Suite de boucles égales, de part et d'autre de la ligne du milieu.", pts: [[0, TZ], ...arc(-T + 6.3, 12.8, 6.3, 90, 270, 26), ...arc(T - 6.3, 0, 6.5, 90, -90, 26), ...arc(-T + 6.3, -12.8, 6.3, 90, 270, 26), [0, -TZ]] }
];
// ---------- Allures : poser des pieds (AG, AD, PG, PD)
const PIEDS = { AG: 'antérieur gauche', AD: 'antérieur droit', PG: 'postérieur gauche', PD: 'postérieur droit' };
const ALLURES = [
  { id: 'pas', nom: 'le pas', g: 3, temps: [['PG'], ['AG'], ['PD'], ['AD']], cyc: 1.25, duty: .62, amp: .34, def: "Allure marchée à 4 temps. Les pieds se posent un par un. Environ 6 à 7 km/h.", dep: 'PG' },
  { id: 'trot', nom: 'le trot', g: 3, temps: [['PG', 'AD'], ['PD', 'AG']], cyc: .80, duty: .44, amp: .36, def: "Allure sautée à 2 temps. Les pieds se posent par paires en diagonale, avec une suspension entre les deux.", dep: null },
  { id: 'galop-droite', nom: 'le galop à droite', g: 4, temps: [['PG'], ['PD', 'AG'], ['AD']], cyc: .80, duty: .34, amp: .50, def: "Allure à 3 temps suivis d'une projection. Postérieur gauche, diagonal gauche, puis antérieur droit.", dep: 'PG' },
  { id: 'galop-gauche', nom: 'le galop à gauche', g: 4, temps: [['PD'], ['PG', 'AD'], ['AG']], cyc: .80, duty: .34, amp: .50, def: "Allure à 3 temps suivis d'une projection. Postérieur droit, diagonal droit, puis antérieur gauche.", dep: 'PD' },
  { id: 'reculer', nom: 'le reculer', g: 6, temps: [['PG', 'AD'], ['PD', 'AG']], cyc: 1.45, duty: .60, amp: -.22, def: "Le cheval marche en arrière, à 2 temps, par paires en diagonale, sans suspension.", dep: null }
];
// ---------- Équiper le cheval
const EQUIPER = [
  { id: 'licol', nom: 'le licol', g: 1, z: TETE, ou: 'sur la tête', def: "Pour l'attacher et le panser avant de seller.", show: ['licol'], cam: 'tete' },
  { id: 'tapis', nom: 'le tapis de selle', g: 1, z: ['dos', 'garrot'], ou: 'sur le dos', def: "Posé un peu en avant puis reculé, pour garder le poil bien couché.", show: ['tapis'] },
  { id: 'selle', nom: 'la selle', g: 1, z: ['dos'], ou: 'sur le dos', apres: 'tapis', def: "Derrière le garrot, étriers remontés pendant qu'on la pose.", show: ['selle'] },
  { id: 'sangle', nom: 'la sangle', g: 1, z: ['passage-sangle'], ou: 'au passage de sangle', apres: 'selle', def: "On sangle peu à peu, et on revérifie avant de monter.", show: ['sangle', 'boucles'] },
  { id: 'guetres', nom: 'les guêtres', g: 4, z: ['canonA', 'tendonA'], ou: 'sur les canons antérieurs', def: "Elles protègent les tendons des antérieurs contre les coups.", show: ['guetre', 'guetre-sangles'], cam: 'membres' },
  { id: 'protege-boulets', nom: 'les protège-boulets', g: 4, z: ['bouletP'], ou: 'sur les boulets postérieurs', def: "Ils protègent la face interne des boulets postérieurs.", show: ['protege-boulet', 'protege-boulet-sangle'], cam: 'membres' },
  { id: 'cloches', nom: 'les cloches', g: 4, z: ['sabotA', 'couronneA', 'paturonA'], ou: 'autour des pieds antérieurs', def: "Elles protègent les talons et la couronne contre les coups des postérieurs.", show: ['cloche'], cam: 'membres' },
  { id: 'filet', nom: 'le filet', g: 2, z: TETE, ou: 'sur la tête', apres: 'licol', def: "On le met en dernier, après avoir retiré le licol de la tête.", show: ['filet'], hide: ['licol'], cam: 'tete' }
];

// ====================================================================== QUESTIONS DE THÉORIE
// [Galop, thème, question, bonne réponse, [mauvaises réponses], explication]
const QCM = [
  // ---------------------------------------------------------------- Galop 1
  [1, "Sécurité", "Comment t'approches-tu d'un cheval au box ?", "Je lui parle, puis je viens vers son épaule", ["J'arrive par-derrière sans faire de bruit", "Je cours vers lui pour aller vite", "Je lui touche d'abord la croupe"], "Il voit mal juste derrière lui et juste devant son front. La voix le prévient, l'épaule est l'endroit le plus sûr."],
  [1, "Sécurité", "Que ne fait-on jamais avec la longe ?", "L'enrouler autour de sa main", ["La tenir à deux mains", "La garder loin du sol", "La plier en boucles dans la main"], "Si le cheval part d'un coup, la main reste prise."],
  [1, "Sécurité", "Où te places-tu pour mener un cheval en main ?", "À sa gauche, entre la tête et l'épaule", ["Juste devant lui, en tirant sur la longe", "Derrière lui, à un mètre de la croupe", "À sa droite, contre la croupe"], "On le voit, il nous voit, et on n'est pas sur sa trajectoire s'il accélère."],
  [1, "Sécurité", "Avec quel nœud attaches-tu un cheval ?", "Un nœud d'attache, qui se défait d'un seul geste", ["Un double nœud très serré, pour être sûr", "Un nœud de lacet, comme aux chaussures", "Aucun : on enroule la longe autour de l'anneau"], "En cas de panique, il faut pouvoir le libérer d'un seul geste."],
  [1, "Sécurité", "En reprise, quelle distance gardes-tu avec le cheval de devant ?", "Au moins une longueur de cheval", ["Une largeur de main", "La plus petite possible", "Toujours une longueur de carrière"], "Trop près, on risque un coup de pied."],
  [1, "Sécurité", "Que fais-tu du casque pour monter ?", "Je le mets, bien ajusté et attaché", ["Je le garde ouvert quand il fait chaud", "Je le mets seulement pour sauter", "Je le mets seulement au galop"], "Un casque qui n'est pas attaché s'envole avant de protéger."],
  [1, "Comportement", "Ses oreilles sont plaquées en arrière. Que te dit-il ?", "Il est mécontent ou il menace", ["Il est curieux et détendu", "Il est en train de s'endormir", "Il écoute ce qui se passe devant lui"], "C'est un avertissement. On lui laisse de la place et on cherche ce qui le gêne."],
  [1, "Comportement", "Ses oreilles pointent vers l'avant. Que se passe-t-il ?", "Quelque chose devant lui l'intéresse", ["Il s'apprête à te mordre", "Il écoute un bruit derrière lui", "Il est en train de s'endormir"], "Les oreilles s'orientent vers ce qu'il écoute."],
  [1, "Comportement", "Face à un danger, quel est le premier réflexe du cheval ?", "Fuir", ["Attaquer", "Se cacher", "Se coucher"], "Dans la nature, c'est une proie. Il se défend surtout s'il ne peut pas s'échapper."],
  [1, "Allures", "Quelles sont les trois allures naturelles ?", "Le pas, le trot et le galop", ["Le pas, l'amble et le saut", "Le trot, le galop et le reculer", "Le pas, la volte et le galop"], "De la plus lente à la plus rapide : pas, trot, galop."],
  [1, "Robes", "Corps brun, crins et bas des membres noirs : quelle est sa robe ?", "Bai", ["Alezan", "Noir", "Gris"], "Ce sont les crins et les extrémités noirs qui font le bai."],
  [1, "Robes", "Comment reconnais-tu un alezan ?", "Corps et crins fauves, sans poil noir", ["Corps fauve, crins et bas des membres noirs", "Poils blancs et noirs mélangés sur tout le corps", "Grandes taches blanches sur fond brun"], "Dès que les crins et les extrémités sont noirs, c'est un bai."],
  [1, "Aides", "Lesquelles sont des aides naturelles ?", "Les jambes, les mains, l'assiette et la voix", ["La cravache, les éperons et la chambrière", "Le mors, les rênes et la muserolle", "Le casque, le gilet et les bottes"], "Les aides naturelles viennent du corps du cavalier."],
  [1, "Aides", "La cravache fait partie des aides…", "artificielles", ["naturelles", "interdites", "de sécurité"], "Comme les éperons, elle complète les aides naturelles, elle ne les remplace pas."],
  [1, "Matériel", "À quoi sert le licol ?", "À attacher et à mener le cheval", ["À diriger le cheval quand on le monte", "À empêcher la selle de reculer", "À protéger les membres au travail"], "Il n'a pas de mors : on ne monte pas avec un licol ordinaire."],
  [1, "Matériel", "Que fais-tu du mors après la séance ?", "Je le rince à l'eau", ["Je le graisse", "Je le laisse sécher tel quel", "Je le frotte avec l'étrille"], "La salive et les restes d'herbe sèchent dessus et peuvent blesser la bouche."],
  [1, "Le club", "Que permet la licence fédérale ?", "D'être assuré et de valider ses Galops", ["De monter sans casque", "D'acheter un cheval", "D'entrer gratuitement dans tous les clubs"], "Elle est délivrée par la Fédération française d'équitation, pour une saison."],
  [1, "Le club", "Où range-t-on les selles et les filets ?", "Dans la sellerie", ["Dans la carrière", "Dans le manège", "Dans la stabulation"], "Le manège est couvert, la carrière est à l'extérieur : on y monte à cheval."],
  // ---------------------------------------------------------------- Galop 2
  [2, "Les sens", "Où le cheval voit-il le moins bien ?", "Juste derrière lui et juste devant son front", ["Sur les côtés, à hauteur de ses flancs", "Loin devant lui, à l'horizon", "Vers le sol, à une dizaine de mètres"], "Ses yeux sont sur les côtés : il voit presque tout autour de lui, sauf dans ces deux zones."],
  [2, "Les sens", "Deux chevaux se rencontrent. Quel sens utilisent-ils d'abord de près ?", "L'odorat", ["Le goût", "L'ouïe", "Le toucher des sabots"], "Ils se sentent les naseaux. C'est aussi pour cela qu'on lui laisse sentir un objet nouveau."],
  [2, "Alimentation", "Quelle est la base de l'alimentation du cheval ?", "Le fourrage : herbe et foin", ["Les granulés", "Les carottes et les pommes", "Le pain dur"], "Son système digestif est fait pour manger des fibres, en petites quantités, presque toute la journée."],
  [2, "Alimentation", "Quelle est la différence entre le foin et la paille ?", "Le foin est de l'herbe séchée, la paille des tiges de céréales", ["C'est la même plante, la paille est coupée plus tard en saison", "Le foin vient du blé, la paille vient de l'herbe des prés", "Il n'y en a pas : seul le nom change selon la région"], "La paille sert surtout de litière, même si les chevaux en mangent un peu."],
  [2, "Alimentation", "Combien d'eau boit un cheval adulte par jour ?", "De 20 à 60 litres", ["De 2 à 5 litres", "Environ 10 litres", "Plus de 200 litres"], "Cela dépend de la chaleur, du travail et de ce qu'il mange. L'eau doit rester propre et disponible."],
  [2, "Alimentation", "Où repose le mors dans la bouche ?", "Sur les barres, un espace sans dents", ["Sur les molaires, au fond de la bouche", "Entre les incisives, tout devant", "Sous la langue, contre la mâchoire"], "Les barres se trouvent entre les incisives et les molaires."],
  [2, "Logement", "Qu'est-ce qu'une stabulation ?", "Un abri où plusieurs chevaux vivent ensemble, en liberté", ["Un logement individuel fermé, avec une porte", "Une place étroite où le cheval est attaché", "Un enclos où l'on sort un cheval une heure par jour"], "Le logement individuel est le box. La place attachée est la stalle."],
  [2, "Logement", "Dans quel logement le cheval est-il attaché, entre deux séparations ?", "La stalle", ["Le box", "Le paddock", "La stabulation"], "C'est le logement qui limite le plus ses mouvements."],
  [2, "Logement", "À quoi sert un paddock ?", "À se détendre dehors, dans un petit enclos", ["À passer la nuit attaché, à l'abri", "À stocker le foin et la paille", "À travailler les reprises de dressage"], "Il est plus petit qu'un pré et il y a souvent peu ou pas d'herbe."],
  [2, "Circulation", "Deux cavaliers se croisent sur la piste. Qui la garde ?", "Celui qui est à main gauche", ["Celui qui est à main droite", "Le plus âgé", "Celui qui va le plus lentement"], "Le cavalier à main droite passe à l'intérieur."],
  [2, "Circulation", "Tu veux passer au pas pendant que les autres trottent. Que fais-tu ?", "Je laisse la piste et je marche à l'intérieur", ["Je m'arrête sur la piste et j'attends", "Je fais demi-tour sur la piste", "Je reste sur la piste, bien collé au mur"], "La piste est laissée aux allures les plus rapides."],
  [2, "Circulation", "Avant d'entrer dans le manège, que fais-tu ?", "Je m'annonce et j'attends la réponse", ["J'ouvre vite pour ne gêner personne", "J'entre au trot", "J'envoie mon cheval devant moi"], "Un cavalier peut passer juste derrière la porte."],
  [2, "Figures", "Marcher à main droite, cela veut dire…", "que ma main droite est du côté intérieur du manège", ["que je tiens les deux rênes dans la main droite", "que ma main droite frôle le mur du manège", "que je tourne à gauche dans tous les coins"], "À main droite, on tourne toujours à droite dans les coins."],
  [2, "Figures", "Quelle figure te fait changer de main ?", "La diagonale", ["La volte", "Le cercle", "Le doubler dans la largeur"], "Avec les trois autres, tu repars dans le même sens."],
  [2, "Aides", "Pour avancer, dans quel ordre agis-tu ?", "Les jambes d'abord, légèrement, puis plus fort", ["La cravache d'abord, puis les jambes s'il résiste", "Les mains d'abord, puis le poids du corps", "Les talons d'abord, le plus fort possible"], "On commence toujours par la demande la plus légère, et on cède dès qu'il répond."],
  [2, "Pansage", "Où ne passes-tu pas l'étrille ?", "Sur la tête et le bas des membres", ["Sur l'encolure et sur l'épaule", "Sur la croupe et sur les cuisses", "Sur les côtes, derrière l'épaule"], "Là, l'os est juste sous la peau : on prend une brosse plus douce."],
  [2, "Membres", "Du haut vers le bas, quel est le bon ordre ?", "Canon, boulet, paturon, couronne, sabot", ["Canon, paturon, boulet, sabot, couronne", "Boulet, canon, couronne, paturon, sabot", "Paturon, boulet, canon, couronne, sabot"], "Le boulet est l'articulation, le paturon le petit segment incliné juste en dessous."],
  [2, "Comportement", "Pourquoi un cheval isolé est-il souvent inquiet ?", "C'est un animal de troupeau", ["Il voit mal quand il est seul", "Il a peur de l'herbe haute", "Il ne sait pas manger seul"], "La présence d'autres chevaux le rassure."],
  // ---------------------------------------------------------------- Galop 3
  [3, "Trot enlevé", "Au trot enlevé, quand te lèves-tu ?", "Quand l'épaule extérieure avance", ["Quand l'épaule intérieure avance", "Une foulée sur trois", "Quand la tête se baisse"], "On s'assoit donc quand l'antérieur extérieur est au sol."],
  [3, "Trot enlevé", "Pourquoi changes-tu de diagonal quand tu changes de main ?", "Pour répartir l'effort et garder l'équilibre", ["Pour aller plus vite dans les tournants", "Pour reposer les mains et les épaules", "Pour préparer le passage au galop"], "Toujours s'asseoir sur le même diagonal fatigue le cheval d'un seul côté."],
  [3, "Allures", "Au trot, quels pieds se posent ensemble ?", "Un antérieur et le postérieur opposé", ["Les deux du même côté, antérieur et postérieur", "Les deux antérieurs, puis les deux postérieurs", "Les quatre en même temps"], "On parle de bipède diagonal. C'est ce qui donne les deux temps."],
  [3, "Allures", "Combien de temps compte le pas ?", "Quatre", ["Deux", "Trois", "Un"], "Les quatre pieds se posent l'un après l'autre."],
  [3, "Aides", "Que fait la jambe extérieure pour demander le galop ?", "Elle recule un peu et agit", ["Elle s'écarte du cheval", "Elle avance vers l'épaule", "Elle ne fait rien"], "Elle demande au postérieur extérieur de commencer la foulée de galop."],
  [3, "Aides", "Agir, résister, céder. Que veut dire céder ?", "Relâcher dès que le cheval répond", ["Tirer un peu plus fort à chaque fois", "Lâcher les rênes sur l'encolure", "Arrêter l'exercice et descendre"], "C'est ce relâchement qui lui dit qu'il a bien fait."],
  [3, "Posture", "Qu'est-ce que l'assiette ?", "Rester assis en équilibre et suivre le mouvement", ["La partie creuse de la selle, entre les panneaux", "La position des pieds sur le plancher de l'étrier", "La longueur des étrivières, réglée au bras"], "Sans se tenir aux rênes. Une bonne assiette demande un bassin souple."],
  [3, "Obstacle", "Qu'est-ce qu'un bon abord d'obstacle ?", "Un tracé droit, une vitesse régulière, de l'équilibre", ["Un tracé en biais, avec le plus de vitesse possible", "Un ralentissement net juste avant de sauter", "Un virage serré à la toute dernière foulée"], "Tracé, vitesse et équilibre : les trois se préparent dès la sortie du tournant."],
  [3, "Pied", "À quoi sert surtout la ferrure ?", "À protéger la corne de l'usure", ["À faire grandir le cheval", "À le rendre plus rapide", "À empêcher la corne de pousser"], "La corne continue de pousser sous le fer, d'où les visites régulières du maréchal-ferrant."],
  [3, "Pied", "Tous les combien faut-il parer ou ferrer les pieds ?", "Environ toutes les six à huit semaines", ["Toutes les semaines, après la douche", "Une seule fois par an, au printemps", "Tous les deux ans, s'il n'est pas ferré"], "La corne pousse d'environ un centimètre par mois."],
  [3, "Litière", "Lequel n'est pas une litière ?", "Le foin", ["La paille", "Les copeaux", "Le lin"], "Le foin se mange. La litière sert à absorber l'urine et à se coucher."],
  [3, "Marques", "Comment s'appelle la bande blanche qui descend le long du chanfrein ?", "Une liste", ["Une balzane", "Un épi", "Une raie de mulet"], "La balzane est au bas d'un membre."],
  [3, "Marques", "Qu'est-ce qu'un épi ?", "Un endroit où les poils changent de sens", ["Une petite tache blanche sur le front", "Une cicatrice où le poil ne repousse pas", "Une mèche plus claire dans la queue"], "Ils forment souvent un petit tourbillon. Les épis ne changent pas avec l'âge : on s'en sert pour identifier un cheval."],
  [3, "Robes", "Poils jaunâtres, crins et extrémités noirs. Quelle est la robe ?", "Isabelle", ["Palomino", "Café au lait", "Crème"], "Le palomino a des crins blancs, l'isabelle des crins noirs."],
  [3, "Races", "Laquelle est une race de poney ?", "Le connemara", ["Le selle français", "Le percheron", "Le lusitanien"], "Le connemara vient d'Irlande. Un poney adulte mesure 1,48 m au garrot au plus, sans fers."],
  [3, "Races", "Laquelle est une race de trait française ?", "Le percheron", ["Le shetland", "Le pur-sang arabe", "Le haflinger"], "Comme le breton, le boulonnais ou l'ardennais."],
  [3, "Mode de vie", "Au pré, à quoi le cheval passe-t-il le plus de temps ?", "À manger", ["À dormir couché", "À galoper", "À boire"], "Entre douze et seize heures par jour. Il dort peu, par petites périodes."],
  [3, "Mode de vie", "Qu'appelle-t-on l'instinct grégaire ?", "Le besoin de rester avec le groupe", ["L'envie de dominer les autres chevaux", "La peur de l'eau et des flaques", "Le réflexe de mordre quand il a faim"], "C'est lui qui pousse un cheval à suivre les autres, ou à vouloir rentrer à l'écurie."],
  [3, "Disciplines", "Quelle discipline réunit dressage, cross et saut d'obstacles ?", "Le concours complet", ["Le hunter", "L'équitation de travail", "L'endurance"], "On l'écrit souvent CCE. Le saut d'obstacles s'écrit CSO."],
];

// ====================================================================== GALOPS 4 À 7
// Même format que plus haut. Quand la 4e case est une liste, il faut cocher toutes les bonnes réponses.
QCM.push(
  // ---------------------------------------------------------------- Galop 4
  [4, "Santé", "Au repos, quelles valeurs sont normales chez un cheval adulte ?", "37,6 °C et 36 battements par minute", ["39,2 °C et 36 battements par minute", "37,6 °C et 72 battements par minute", "36,1 °C et 18 battements par minute"], "Repères : 37 à 38,5 °C, 28 à 44 battements et 8 à 16 respirations par minute."],
  [4, "Santé", "Quels signes font penser à des coliques ?", ["Il gratte le sol", "Il regarde son ventre", "Il se couche et se relève sans cesse"], ["Il repose un postérieur au soleil", "Il s'ébroue après le travail"], "C'est une urgence : on retire la nourriture et on appelle le vétérinaire."],
  [4, "Santé", "Où prends-tu le pouls d'un cheval ?", "Sous la ganache", ["Sur le chanfrein", "Au bord du garrot", "Dans le creux du flanc"], "Une artère y passe sous la peau. Le creux du flanc sert à compter la respiration."],
  [4, "Santé", "Pourquoi analyser les crottins avant de vermifuger ?", "Pour traiter seulement ceux qui en ont besoin", ["Pour choisir la quantité de grain à donner", "Pour savoir si le vaccin a bien fonctionné", "Pour vérifier que l'eau du pré est propre"], "Traiter moins souvent évite que les parasites deviennent résistants."],
  [4, "Santé", "Quelle vaccination est obligatoire pour toutes les compétitions de la FFE ?", "La grippe équine", ["Le tétanos", "La rhinopneumonie", "La rage"], "Depuis 2026, la rhinopneumonie est aussi obligatoire en divisions Amateur et Pro. Le tétanos est vivement recommandé."],
  [4, "Santé", "Tous les combien fait-on contrôler les dents d'un cheval adulte ?", "Environ une fois par an", ["Environ toutes les six semaines", "Environ tous les cinq ans", "Seulement quand il ne mange plus"], "Ses dents poussent presque toute sa vie et s'usent de travers. Les pointes blessent les joues."],
  [4, "Santé", "Après le travail, un tendon est chaud et gonflé. Que fais-tu ?", "Je douche à l'eau froide et je le fais examiner", ["Je le trotte un peu pour voir s'il boite", "Je le masse avec un produit chauffant", "Je serre des guêtres jusqu'au lendemain"], "On arrête le travail. Chaleur, gonflement et douleur sont les signes d'une inflammation."],
  [4, "Identification", "Quel document prouve à qui appartient le cheval ?", "La carte d'immatriculation", ["Le document d'identification", "Le carnet de vaccination", "La licence du cavalier"], "Le document d'identification suit le cheval partout. La carte reste chez le propriétaire."],
  [4, "Identification", "Que trouve-t-on dans le document d'identification ?", ["Le signalement du cheval", "Ses vaccinations", "Son numéro SIRE"], ["Le nom de son cavalier habituel", "Son prix d'achat"], "Il accompagne le cheval dans tous ses déplacements."],
  [4, "Identification", "Un poulain gris foncé est devenu presque blanc. À quoi le reconnais-tu sur le papier ?", "À ses épis et à sa puce", ["À la couleur de ses crins", "À sa taille et à son poids", "À la forme de ses sabots"], "Le gris s'éclaircit avec l'âge. Les épis et la puce ne changent pas."],
  [4, "Galop", "Au galop à gauche, quel pied se pose juste avant la projection ?", "L'antérieur gauche", ["L'antérieur droit", "Le postérieur gauche", "Le postérieur droit"], "Ordre : postérieur droit, diagonal droit, antérieur gauche, puis projection."],
  [4, "Galop", "Au galop à droite, quel est le deuxième temps ?", "Antérieur gauche et postérieur droit", ["Antérieur droit et postérieur gauche", "Antérieur gauche et antérieur droit", "Postérieur gauche, tout seul"], "C'est le diagonal gauche : on nomme un diagonal par son antérieur."],
  [4, "Galop", "Tu es à main gauche et il part au galop à droite sans que tu l'aies voulu. Il galope…", "à faux", ["juste", "désuni", "à quatre temps"], "On reprend le trot, on rééquilibre dans un coin, puis on redemande le départ."],
  [4, "Alimentation", "Dans quelle famille classes-tu la luzerne séchée ?", "Les fourrages", ["Les concentrés", "Les minéraux", "Les céréales"], "C'est une légumineuse, plus riche en protéines et en calcium que le foin de prairie."],
  [4, "Alimentation", "Combien de foin donne-t-on par jour à un cheval de 500 kg qui vit au box ?", "Environ 9 à 12 kg", ["Environ 2 à 3 kg", "Environ 20 à 25 kg", "Environ 1 kg, matin et soir"], "Repère de l'IFCE : au moins 1,5 à 2 % du poids en matière sèche de fourrage."],
  [4, "Alimentation", "Laquelle de ces haies est mortelle pour un cheval ?", "L'if", ["Le noisetier", "L'aubépine", "Le charme"], "Une petite quantité suffit. On en trouve dans les haies taillées et les cimetières."],
  [4, "Alimentation", "Lesquels de ces végétaux sont toxiques pour lui ?", ["Le laurier-rose", "Le séneçon de Jacob", "Les graines d'érable sycomore"], ["Le plantain", "Le pissenlit"], "Le séneçon reste toxique une fois séché dans le foin."],
  [4, "Alimentation", "Pourquoi laisse-t-on une pierre à sel ?", "Pour remplacer le sel perdu en transpirant", ["Pour lui user les dents régulièrement", "Pour lui couper la faim entre deux repas", "Pour lui nettoyer la langue et les barres"], "L'herbe et le foin contiennent peu de sodium."],
  [4, "Mode de vie", "Que peut provoquer une vie au box, seul et avec peu de foin ?", ["Un tic", "Des ulcères à l'estomac", "Des coliques"], ["Une mue plus rapide", "Des sabots plus durs"], "Des sorties, de la compagnie et du foin presque en continu réduisent ces risques."],
  [4, "Mode de vie", "Qu'est-ce que le tic à l'appui ?", "Il pose ses incisives sur un bord et avale de l'air", ["Il se balance sans arrêt d'un antérieur sur l'autre", "Il marche en rond dans son box toute la journée", "Il mord la cloison dès que quelqu'un passe"], "Se balancer d'un antérieur sur l'autre, c'est le tic de l'ours."],
  [4, "Incurvation", "Quelle est la différence entre le pli et l'incurvation ?", "Le pli concerne l'encolure, l'incurvation tout le corps", ["Le pli se demande au pas, l'incurvation au galop", "Le pli concerne les hanches, l'incurvation la tête", "Le pli se fait vers le mur, l'incurvation vers le centre"], "L'incurvation suit la courbe du tracé, de la nuque à la queue."],
  [4, "Accord des aides", "Sur un cercle à main droite, que fait ta jambe gauche ?", "Un peu reculée, elle retient les hanches", ["À la sangle, elle donne l'incurvation", "Écartée, elle laisse le cheval libre", "Avancée, elle pousse l'épaule dehors"], "La jambe intérieure, à la sangle, entretient le mouvement et l'incurvation."],
  [4, "Accord des aides", "Sur un cercle à main droite, à quoi sert ta rêne gauche ?", "À limiter le pli et à régler l'allure", ["À tirer la tête vers le mur", "À rien : elle reste détendue", "À s'ouvrir pour faire tourner"], "La rêne intérieure donne le pli, la rêne extérieure le contrôle."],
  [4, "Obstacle", "Au planer, que font tes mains ?", "Elles avancent pour suivre la bouche", ["Elles se posent sur le pommeau", "Elles se lèvent pour alléger l'avant-main", "Elles se ferment pour garder la vitesse"], "Il allonge l'encolure pour s'équilibrer. Une main fixe le gêne et lui fait mal."],
  [4, "Obstacle", "Tu es en retard sur le saut. Comment évites-tu de lui tirer la bouche ?", "Je laisse filer les rênes entre mes doigts", ["Je serre les coudes et je garde mes rênes", "Je lâche les étriers pour me rasseoir", "Je garde une seule rêne, celle du dedans"], "On reprend la bonne longueur de rênes après la réception."],
  [4, "Protections", "Il se touche les talons des antérieurs avec ses postérieurs. Que lui mets-tu ?", "Des cloches", ["Des guêtres", "Des protège-boulets", "Des bandes de repos"], "Les guêtres protègent les tendons, les protège-boulets la face interne des boulets postérieurs."],
  [4, "Protections", "Pour un trajet en van, que protèges-tu en priorité ?", "Les membres et la base de la queue", ["Le garrot, le dos et le rein", "Les naseaux et le tour des yeux", "Le poitrail et le bas de l'encolure"], "Des protections de transport montantes, et un protège-queue s'il s'appuie sur la barre."],
  [4, "Embouchures", "Sur quel mors les anneaux coulissent-ils dans les canons ?", "Le filet à anneaux", ["Le mors à olives", "Le mors à aiguilles", "Le mors de bride"], "Sur le mors à olives, les anneaux ne coulissent pas et pincent moins les lèvres."],
  [4, "Extérieur", "Sur une route, où un groupe de cavaliers se place-t-il ?", "Sur le côté droit de la chaussée", ["Sur le côté gauche, face aux voitures", "Au milieu, pour être bien vu", "Sur le trottoir, s'il est assez large"], "Les cavaliers suivent le code de la route : feux, stops et priorités comprises."],
  [4, "Extérieur", "Devant toi, un cheval s'emballe. Que fais-tu ?", "J'arrête le mien et je garde le groupe calme", ["Je pars au galop pour le rattraper au plus vite", "Je crie fort pour lui dire de s'arrêter", "Je descends et je lâche mes rênes"], "Poursuivi, il accélère. Laissé seul, il cherche souvent à revenir vers les autres."],
  [4, "Extérieur", "À plusieurs, comment traverses-tu une route ?", "Tous en même temps, côte à côte", ["Un par un, chacun à son rythme", "Au trot, les uns derrière les autres", "Le premier passe et attend en face"], "Aucun cheval ne se retrouve séparé du groupe par les voitures."],
  [4, "Travail à pied", "Tu fais franchir une bâche en main. Où te places-tu ?", "À côté de son épaule", ["Devant lui, pour le tirer", "Derrière lui, pour le pousser", "Sur la bâche, face à lui"], "S'il saute au lieu de marcher, il ne te percute pas."],
  [4, "Travail à pied", "Qu'attends-tu d'une flexion d'encolure à l'arrêt ?", "Il tourne la tête sans bouger les pieds", ["Il recule de deux pas en cédant", "Il croise les antérieurs vers toi", "Il baisse la tête jusqu'au sol"], "On la demande des deux côtés, et on cède dès qu'il se relâche."],

  // ---------------------------------------------------------------- Galop 5
  [5, "Cession à la jambe", "En cession à la jambe, comment le cheval est-il placé ?", "Presque droit, léger pli à l'opposé du déplacement", ["Incurvé de la tête à la queue autour de la jambe", "Très plié du côté où il se déplace", "Tête et encolure tournées dans le sens de la marche"], "On aperçoit à peine son arcade et son naseau, du côté de la jambe qui agit."],
  [5, "Cession à la jambe", "En Club, que veut voir le juge dans une cession à la jambe ?", ["Le corps reste parallèle à la piste", "Le mouvement en avant est conservé", "Un léger pli à l'opposé du déplacement"], ["Il croise le plus possible, quitte à ralentir", "Les hanches arrivent nettement avant les épaules"], "Il doit avancer davantage qu'il ne croise : c'est la consigne donnée aux juges Club."],
  [5, "Cession à la jambe", "L'épaule s'échappe et les hanches traînent. Que fais-tu ?", "Je diminue le pli et je contiens l'épaule", ["J'augmente le pli avec la rêne intérieure", "J'avance ma jambe isolée vers l'épaule", "J'allonge mes rênes et j'accélère"], "Trop de pli dans l'encolure ouvre la porte à l'épaule. La rêne extérieure la contient."],
  [5, "Transitions", "Qu'est-ce qu'une bonne transition montante ?", "Franche et fluide, dans le même équilibre", ["Précédée de quelques foulées plus rapides", "Immédiate, avec la tête qui se relève", "Lente, avec les rênes longues"], "Défauts courants : se précipiter, s'ouvrir, perdre le contact ou l'activité."],
  [5, "Transitions", "Allonger le trot, puis revenir au trot de travail. De quoi s'agit-il ?", "De transitions dans l'allure", ["De changements d'allure", "De cessions à la jambe", "De changements de main"], "Une transition change l'allure ou, dans la même allure, l'amplitude des foulées."],
  [5, "Transitions", "Du galop au pas, il fait quatre foulées de trot. Qu'en dis-tu ?", "La transition n'est pas directe", ["La transition est parfaite", "C'est un changement de pied", "C'est une transition montante"], "Il a manqué d'équilibre ou de préparation. On demande sur une foulée plus courte et plus engagée."],
  [5, "Carrière", "Sur un rectangle de 60 mètres, quelles lettres s'ajoutent sur les longs côtés ?", "V, S, R et P", ["D, L, I et G", "N, O, Q et T", "J, U, W et Y"], "K, V, E, S, H d'un côté ; M, R, B, P, F de l'autre."],
  [5, "Carrière", "Où se trouve la lettre G ?", "Sur la ligne du milieu, entre H et M", ["Sur la ligne du milieu, entre K et F", "Au centre exact de la carrière", "Au milieu d'un long côté"], "D est son équivalent entre K et F. Le centre est X."],
  [5, "Carrière", "Tu quittes la piste en H et tu prends la diagonale. Où arrives-tu ?", "En F", ["En K", "En M", "En B"], "Les diagonales relient H à F et K à M, en passant par X."],
  [5, "Obstacles", "Qu'est-ce qu'un oxer carré ?", "Deux plans à la même hauteur", ["Deux plans, le second plus haut", "Trois plans de plus en plus hauts", "Un seul plan avec un soubassement"], "Si le second plan est plus haut, l'oxer est montant. Trois plans qui montent, c'est un spa."],
  [5, "Obstacles", "Qu'est-ce qu'un double ?", "Deux obstacles séparés d'une ou deux foulées", ["Un obstacle large, construit sur deux plans", "Un obstacle à franchir deux fois dans le parcours", "Deux barres posées au sol, avant un saut"], "C'est une combinaison. Avec trois éléments, on parle de triple."],
  [5, "Obstacles", "Pourquoi pose-t-on une barre de pied devant un vertical ?", "Pour aider le cheval à juger son appel", ["Pour l'obliger à sauter plus large", "Pour le faire ralentir d'une foulée", "Pour marquer l'entrée du parcours"], "Sans pied, un vertical est plus difficile à évaluer."],
  [5, "Obstacles", "Quelle distance couvre à peu près une foulée de galop en parcours ?", "3,50 mètres", ["1,80 mètre", "5,50 mètres", "7 mètres"], "C'est la base du calcul des distances entre deux obstacles."],
  [5, "Identification", "Que donne la lecture d'une puce électronique ?", "Un numéro à quinze chiffres", ["Le nom et l'adresse du propriétaire", "La position du cheval sur une carte", "La liste de ses vaccins"], "On compare ce numéro à celui du document d'identification."],
  [5, "Identification", "Où cherches-tu la puce avec le lecteur ?", "En haut de l'encolure, à gauche", ["Au sommet du garrot, à droite", "Au milieu de l'épaule, à gauche", "Sur la croupe, à droite"], "Elle est posée dans le tiers supérieur, et a la taille d'un grain de riz."],
  [5, "Identification", "Cheval né en France : que disent les deux premiers chiffres de son numéro SIRE ?", "Son année de naissance", ["Son département de naissance", "Le code de sa race", "Le nombre de ses propriétaires"], "Le numéro comporte huit chiffres et une lettre de contrôle."],
  [5, "Compétition", "Ton club engage un poney en épreuve Club. Où doit-il être inscrit ?", "Sur la liste club", ["Sur la liste des chevaux de sport", "Au livre généalogique de sa race", "Sur le registre de l'élevage"], "La liste des chevaux de sport sert à partir des épreuves Amateur."],
  [5, "Apprentissage", "Quand tu agis avec la jambe, qu'est-ce qui apprend la bonne réponse au cheval ?", "Le moment où la jambe cesse d'agir", ["La force de la pression", "Le nombre de répétitions à la suite", "La voix qui accompagne la jambe"], "C'est le renforcement négatif : on retire la pression dès la bonne réponse."],
  [5, "Apprentissage", "Dans « renforcement négatif », que veut dire négatif ?", "Qu'on retire quelque chose", ["Qu'on punit une erreur", "Qu'on ajoute une contrainte", "Que le résultat est mauvais"], "Positif : on ajoute. Négatif : on retire. Dans les deux cas, le comportement devient plus fréquent."],
  [5, "Apprentissage", "Un coup de cravache juste après un refus, c'est…", "une punition positive", ["un renforcement négatif", "un renforcement positif", "une sensibilisation"], "On ajoute quelque chose de désagréable pour faire diminuer un comportement. Il peut associer l'obstacle à la douleur."],
  [5, "Apprentissage", "Quelles sont les limites de la punition ?", ["Elle n'apprend pas quoi faire à la place", "Elle peut créer de la peur ou des défenses", "Donnée trop tard, elle n'est pas comprise"], ["Elle ne fonctionne que sur les poulains", "Elle est plus claire en fin de séance"], "On cherche d'abord à rendre la bonne réponse facile."],
  [5, "Apprentissage", "À chaque passage du tracteur, il réagit un peu plus fort. C'est…", "une sensibilisation", ["une habituation", "un renforcement positif", "une désensibilisation"], "Dans l'habituation, la réaction diminue au fil des répétitions."],
  [5, "Apprentissage", "Quand la récompense doit-elle arriver ?", "Dans la seconde qui suit la bonne réponse", ["À la fin de l'exercice, une fois arrêté", "Au retour au box, avec sa ration", "Juste avant de demander l'exercice"], "Trop tard, il l'associe à autre chose."],
  [5, "Squelette", "Quelle est la bonne formule de sa colonne, sans la queue ?", "7 cervicales, 18 thoraciques, 6 lombaires, 5 sacrées", ["7 cervicales, 12 thoraciques, 5 lombaires, 5 sacrées", "5 cervicales, 18 thoraciques, 8 lombaires, 3 sacrées", "9 cervicales, 15 thoraciques, 6 lombaires, 5 sacrées"], "Celle avec 12 thoraciques est la nôtre. Les vertèbres sacrées sont soudées entre elles."],
  [5, "Squelette", "Comment le membre antérieur est-il relié au tronc ?", "Par des muscles, sans clavicule", ["Par une clavicule fixée au sternum", "Par une articulation avec les vertèbres", "Par un os soudé aux premières côtes"], "Le tronc est suspendu entre les deux épaules."],
  [5, "Squelette", "Quel os se trouve dans l'avant-bras ?", "Le radius", ["L'humérus", "Le métacarpe", "Le tibia"], "L'humérus est dans le bras, le métacarpe dans le canon, le tibia dans la jambe."],
  [5, "Squelette", "Quelle articulation relie le fémur au tibia ?", "Le grasset", ["La hanche", "Le jarret", "Le coude"], "C'est l'équivalent de notre genou, avec une rotule à l'avant."],
  [5, "Squelette", "Quel os est enfermé dans le sabot ?", "La troisième phalange", ["La première phalange", "Le métacarpe", "Le calcanéus"], "Le petit os naviculaire est juste derrière elle."],
  [5, "Squelette", "Combien de paires de côtes a le cheval ?", "18", ["12", "15", "24"], "Huit paires rejoignent le sternum, les dix autres non. Nous en avons douze."],
  [5, "Squelette", "Où se trouvent les grands sésamoïdes ?", "À l'arrière du boulet", ["À l'avant du genou", "Dans la pointe du jarret", "Au sommet du garrot"], "Ils servent de poulie aux tendons fléchisseurs."],
  [5, "Muscles", "Quel grand muscle longe la colonne et étend le dos ?", "Le long dorsal", ["Le grand fessier", "Le brachio-céphalique", "Le triceps brachial"], "La selle se pose dessus. Il transmet la poussée des postérieurs vers l'avant."],
  [5, "Muscles", "Quels muscles aident le cheval à arrondir son dos ?", "Les abdominaux", ["Les pectoraux", "Les masséters", "Les extenseurs du genou"], "Ils travaillent à l'opposé du long dorsal et aident à engager les postérieurs."],
  [5, "Muscles", "Quel est le rôle principal des muscles de la croupe et de la cuisse ?", "La propulsion", ["Le port de la tête", "L'amortissement", "La respiration"], "Ils étendent la hanche et poussent la masse vers l'avant."],
  [5, "Muscles", "Que relie un tendon ?", "Un muscle à un os", ["Un os à un autre os", "Un muscle à la peau", "Deux muscles entre eux"], "Entre deux os, c'est un ligament."],
  [5, "Muscles", "Qu'y a-t-il sous le genou et sous le jarret ?", "Des tendons et des ligaments, presque pas de muscle", ["De longs muscles fins, très riches en sang", "Une épaisse couche de graisse qui amortit les chocs", "Un seul gros muscle, à l'avant du canon"], "D'où la fragilité de cette zone, qui cicatrise lentement."],
  [5, "Digestion", "Dans quel ordre la nourriture avance-t-elle ?", "Estomac, intestin grêle, cæcum, côlon", ["Estomac, cæcum, intestin grêle, côlon", "Intestin grêle, estomac, côlon, cæcum", "Estomac, côlon, cæcum, intestin grêle"], "Sucres et protéines sont absorbés surtout dans l'intestin grêle. Les fibres fermentent ensuite."],
  [5, "Digestion", "Quelle est la capacité de son estomac ?", "15 à 18 litres", ["3 à 5 litres", "40 à 50 litres", "100 à 120 litres"], "C'est peu pour sa taille : d'où plusieurs petits repas."],
  [5, "Digestion", "Où les fibres sont-elles digérées ?", "Dans le cæcum et le côlon, par fermentation", ["Dans l'estomac, grâce à l'acide gastrique", "Dans l'intestin grêle, grâce à la bile", "Dans la bouche, grâce à la salive"], "Des milliards de microbes s'en chargent. Un changement brutal de ration les perturbe."],
  [5, "Digestion", "Comment changes-tu d'aliment ?", "Petit à petit, sur une à deux semaines", ["D'un coup, après un jour de jeûne", "En doublant la ration le premier jour", "En deux repas, un matin et un soir"], "La flore du gros intestin a besoin de temps pour s'adapter."],
  [5, "Digestion", "Pourquoi une colique est-elle si grave chez le cheval ?", ["Il ne peut presque jamais vomir", "Son intestin est long et peut se tordre", "Son estomac peut se rompre"], ["Il n'a pas de gros intestin", "Il ne ressent pas la douleur"], "On appelle le vétérinaire dès les premiers signes."],
  [5, "Robes", "Sur un pie tobiano…", "le blanc traverse la ligne du dos", ["le blanc reste sous le ventre", "le blanc couvre seulement la tête", "le blanc forme de petites taches rondes"], "Sur un pie overo, il ne traverse généralement pas le dos et gagne souvent la tête."],
  [5, "Robes", "Un cheval aubère mélange…", "des poils blancs et alezans", ["des poils blancs et noirs", "des poils blancs, fauves et noirs", "des poils crème et dorés"], "Avec des poils ou des crins noirs en plus, il est rouan."],
  [5, "Robes", "Qu'est-ce que le ladre ?", "Une zone de peau rose, sans pigment", ["Une marque faite au fer rouge", "Une croûte au creux du paturon", "Un mélange de poils blancs sur le corps"], "On le trouve surtout autour des naseaux et des lèvres. Il craint les coups de soleil."],
  [5, "Soins", "Comment poses-tu une bande de repos ?", "Sur un coton, sans pli, avec une tension régulière", ["Directement sur le poil, la plus serrée possible", "Mouillée, pour qu'elle se resserre en séchant", "Du genou au boulet, sans que les tours se recouvrent"], "Trop serrée ou plissée, elle blesse les tendons."],
  [5, "Longe", "En longe, où te places-tu ?", "À la pointe d'un triangle avec la longe et la chambrière", ["Devant son épaule, pour le retenir dans le cercle", "Derrière sa croupe, pour le pousser vers l'avant", "Tout contre lui, la main posée sur le caveçon"], "La longe et la chambrière forment les deux côtés, le cheval le troisième."],
  [5, "Embouchures", "Quel est l'intérêt d'un mors à double brisure ?", "Il épouse la langue et limite l'effet casse-noix", ["Il agit par effet de levier sur la nuque", "Il empêche le cheval d'ouvrir la bouche", "Il se passe de muserolle et de sous-gorge"], "La petite pièce centrale suit mieux la forme de la bouche."],
  [5, "Embouchures", "À quoi servent les aiguilles d'un mors ?", "À l'empêcher de traverser la bouche", ["À piquer la joue pour faire tourner", "À accrocher une deuxième paire de rênes", "À régler la hauteur du mors"], "Elles encadrent les joues et aident pour la direction."],
  [5, "Embouchures", "Quel mors pend au montant par un petit anneau, placé au-dessus du grand ?", "Le Baucher", ["Le mors à olives", "Le Verdun", "Le mors à aiguilles"], "Il reste très stable dans la bouche."],
  [5, "Embouchures", "Plus le canon d'un mors est fin…", "plus son action est sévère", ["plus son action est douce", "plus il est lourd", "moins il touche les barres"], "La pression se concentre sur une plus petite surface."],

  // ---------------------------------------------------------------- Galop 6
  [6, "Reprise", "En Club, quelle est la première priorité du juge ?", "La correction des allures", ["La hauteur de l'encolure", "La position du cavalier", "La précision du tracé"], "Viennent ensuite la décontraction, puis le contact : c'est le début de l'échelle de progression."],
  [6, "Reprise", "Quelle note reçoit un mouvement qui n'est pas exécuté ?", "0", ["1", "3", "5"], "L'échelle va de 0 à 10. En Club, un contrat rempli commence à 6."],
  [6, "Reprise", "Que juge la note d'ensemble sur l'impulsion ?", "L'envie d'avancer et l'engagement des postérieurs", ["La vitesse atteinte dans les diagonales allongées", "L'exactitude des figures par rapport aux lettres", "L'assiette du cavalier et la discrétion des aides"], "On y regarde aussi l'élasticité des foulées et la souplesse du dos."],
  [6, "Reprise", "Dans une serpentine, à quoi le juge est-il attentif quand tu changes d'incurvation ?", "Le cheval est un instant parallèle au petit côté", ["Le cheval marque un arrêt sur la ligne du milieu", "Le cheval change d'allure au milieu de la boucle", "Le cheval garde le même pli d'une boucle à l'autre"], "Ce passage droit prépare la boucle suivante."],
  [6, "Mise sur la main", "À quoi reconnais-tu un cheval sur la main ?", ["La nuque est le point le plus haut", "Le chanfrein est un peu en avant de la verticale", "Le contact est léger et constant"], ["Le nez touche presque le poitrail", "Les rênes flottent, sans tension"], "Le contact vient des postérieurs vers la main, jamais de la main qui recule."],
  [6, "Mise sur la main", "Un cheval encapuchonné…", "a le chanfrein en arrière de la verticale", ["lève la tête et creuse le dos", "étend l'encolure vers le sol", "s'appuie de tout son poids sur la main"], "Il échappe au contact. Lever la tête en creusant le dos, c'est être au-dessus de la main."],
  [6, "Impulsion", "Quelle est la différence entre impulsion et vitesse ?", "L'impulsion est une poussée, même à petite vitesse", ["L'impulsion est une vitesse qui reste constante", "L'impulsion n'existe qu'au galop et au saut", "L'impulsion est la vitesse maximale d'une allure"], "Un cheval peut se précipiter sans aucune impulsion."],
  [6, "Impulsion", "Que veut dire engager les postérieurs ?", "Les amener davantage sous la masse", ["Les écarter pour élargir l'appui", "Les lever très haut à chaque foulée", "Les croiser l'un devant l'autre"], "Un postérieur engagé porte plus de poids et pousse plus longtemps."],
  [6, "Galop à faux", "À main droite, demander un galop à faux, c'est demander…", "un galop à gauche", ["un galop à droite", "un galop désuni", "un changement de pied"], "Le cheval galope alors sur le pied extérieur à la courbe."],
  [6, "Galop à faux", "Pourquoi travaille-t-on le galop à faux ?", ["Pour l'équilibre", "Pour la rectitude", "Pour l'obéissance aux aides"], ["Pour gagner en vitesse", "Pour allonger l'encolure"], "On commence par des courbes larges, sans perdre les trois temps."],
  [6, "Galop à faux", "Au galop à faux, de quel côté gardes-tu un léger pli ?", "Du côté du pied sur lequel il galope", ["Du côté intérieur à la courbe", "Du côté opposé au pied de galop", "D'aucun côté, l'encolure reste raide"], "Le plier vers l'intérieur de la courbe l'invite à changer de pied ou à se désunir."],
  [6, "Allures", "Un pas qui tend vers l'amble est un défaut parce que…", "les quatre temps ne sont plus égaux", ["les foulées deviennent trop longues", "le cheval lève trop les genoux", "le temps de suspension disparaît"], "Au pas, il n'y a jamais de suspension. À l'amble, les deux pieds d'un même côté avancent ensemble."],
  [6, "Allures", "Qu'est-ce qu'un galop désuni ?", "L'avant et l'arrière galopent sur deux pieds différents", ["Le cheval galope sur le pied extérieur à la courbe", "Le cheval galope devant et trotte derrière", "Le cheval pose les quatre pieds l'un après l'autre"], "Galoper devant et trotter derrière, c'est l'aubin : une allure défectueuse."],
  [6, "Allures", "Le passage et le piaffer sont des allures…", "artificielles, dérivées du trot", ["naturelles, propres à certaines races", "défectueuses, à corriger en longe", "artificielles, dérivées du galop"], "On les obtient par le dressage, avec beaucoup de rassembler."],
  [6, "Allures", "En dressage, un galop qui passe à quatre temps manque surtout…", "d'impulsion", ["de pli", "de poids dans la main", "de longueur d'encolure"], "Le diagonal se dissocie. On redonne de l'activité avant de ralentir à nouveau."],
  [6, "Allures", "Au reculer, comment les pieds se déplacent-ils ?", "Par diagonaux, à deux temps", ["Un par un, à quatre temps", "Par paires du même côté, à deux temps", "Les deux postérieurs, puis les deux antérieurs"], "Sans suspension : c'est une allure marchée."],
  [6, "Allures", "Quels défauts vois-tu dans un mauvais reculer ?", ["Il traîne les pieds", "Il recule de travers", "Il ouvre la bouche ou s'appuie"], ["Il pose les pieds par diagonaux", "Il garde la nuque au plus haut"], "Un bon reculer est droit et actif, et se termine par un départ franc en avant."],
  [6, "Enrênements", "Que relie une martingale fixe ?", "La sangle et la muserolle", ["La sangle et les rênes", "La selle et la têtière", "Le mors et les étrivières"], "La martingale à anneaux, elle, coulisse sur les rênes."],
  [6, "Enrênements", "Que fait une martingale à anneaux bien réglée tant que la tête reste à sa place ?", "Rien", ["Elle abaisse l'encolure", "Elle place le chanfrein à la verticale", "Elle retient la selle"], "Elle agit seulement quand il lève trop la tête. Trop courte, elle gêne la bouche en permanence."],
  [6, "Enrênements", "Quel trajet suivent les rênes allemandes ?", "Sangle, anneaux du mors, mains du cavalier", ["Pommeau, nuque, anneaux du mors", "Muserolle, passage de sangle, pommeau", "Anneaux du mors, garrot, croupière"], "Mal utilisées, elles enferment le cheval en arrière de la main."],
  [6, "Enrênements", "Quel enrênement passe par la nuque, la bouche et le poitrail, en triangle ?", "Le gogue", ["La martingale à anneaux", "Les rênes fixes", "Le collier de chasse"], "Fixe en longe, ou commandé par une deuxième paire de rênes quand on monte."],
  [6, "Enrênements", "À quoi sert un collier de chasse ?", "À empêcher la selle de reculer", ["À limiter les mouvements de tête", "À étendre l'encolure vers le bas", "À tenir le filet en place"], "On y attache souvent une martingale."],
  [6, "Cross", "Qu'est-ce qu'un trakehner ?", "Un tronc suspendu au-dessus d'un fossé", ["Un tronc posé au milieu d'un gué", "Deux haies de chaque côté d'un chemin", "Une marche suivie d'un tronc étroit"], "Le cheval regarde le fossé. Toi, regarde loin devant."],
  [6, "Cross", "Qu'est-ce qu'un coffin ?", "Un obstacle, un fossé en contrebas, un obstacle", ["Trois haies à la suite, de plus en plus hautes", "Un tronc, un passage dans l'eau, puis un tronc", "Une suite de marches à descendre au trot"], "On descend vers le fossé, puis on remonte. Il demande un galop rond et court."],
  [6, "Cross", "Comment passes-tu entre les drapeaux d'un obstacle ?", "Rouge à droite, blanc à gauche", ["Blanc à droite, rouge à gauche", "Les deux du même côté", "Peu importe en cross"], "C'est la même règle en saut d'obstacles."],
  [6, "Cross", "Comment abordes-tu un gué ?", "Dans une allure ralentie, mais active", ["Au grand galop, pour ne pas s'arrêter", "Au pas, les rênes sur l'encolure", "Très en avant, debout sur les étriers"], "L'eau freine ses membres : trop vite, il peut trébucher."],
  [6, "Cross", "Quelle position prends-tu dans un contre-bas ?", "Buste droit, jambes devant, rênes qui filent", ["Buste couché sur l'encolure, mains hautes", "Assis au fond, rênes le plus court possible", "Debout, talons remontés, genoux serrés"], "On ne se laisse pas basculer en avant à la réception."],
  [6, "Cross", "Qu'est-ce qu'un directionnel ?", "Un obstacle étroit, à prendre bien droit", ["Une flèche qui indique le parcours", "Un obstacle à sauter en biais", "Un fossé large, sans barre"], "La moindre déviation mène à une dérobade."],
  [6, "Maladies", "Quelle attitude fait penser à une fourbure ?", "Il reporte son poids sur les talons et refuse d'avancer", ["Il regarde son flanc, gratte le sol et se roule", "Il garde la tête basse et tousse dès qu'il trotte", "Il se frotte la queue et la crinière contre les murs"], "L'intérieur du pied est enflammé. C'est une urgence, souvent liée à trop d'herbe riche ou de grain."],
  [6, "Maladies", "Quelle maladie est transmise par les tiques ?", "La piroplasmose", ["La gourme", "Le tétanos", "La teigne"], "Fièvre, abattement, parfois urine foncée : une prise de sang la confirme."],
  [6, "Maladies", "Comment un cheval attrape-t-il le tétanos ?", "Par une plaie souillée de terre", ["Par la toux d'un voisin de box", "Par une piqûre de moustique", "Par un foin récolté trop vert"], "Un clou dans le pied suffit. Le vaccin protège bien."],
  [6, "Maladies", "Fièvre, jetage et ganglions gonflés sous la ganache. À quoi penses-tu ?", "À la gourme", ["À une fourbure", "À une gale de boue", "À un coup de sang"], "Très contagieuse : on isole le cheval et son matériel, puis on appelle le vétérinaire."],
  [6, "Maladies", "Au début du travail, il se raidit, transpire et urine foncé. À quoi penses-tu ?", "À un coup de sang", ["À une bleime", "À une dermite estivale", "À une gourme"], "On s'arrête sur place et on appelle le vétérinaire. Il survient souvent après un repos avec trop de grain."],
  [6, "Maladies", "Qu'est-ce qu'une bleime ?", "Un hématome sous la sole, vers les talons", ["Une fente verticale de la paroi", "Une infection de la fourchette", "Une boule d'os près de la couronne"], "La fente verticale est une seime, la boule d'os près de la couronne une forme."],
  [6, "Maladies", "À la belle saison, il se gratte la crinière et la queue jusqu'au sang. C'est sans doute…", "une dermite estivale", ["une gale de boue", "une gourme", "une mue difficile"], "C'est une allergie aux piqûres de petits moucherons. On le protège surtout le soir et la nuit."],
  [6, "Maladies", "Il tousse dès qu'on remue la paille. Que changes-tu d'abord ?", "La poussière : plus de sorties, foin mouillé", ["Le sanglage : une sangle moins serrée", "La ration : deux fois plus de granulés", "Le travail : plus de galop pour l'ouvrir"], "L'asthme équin s'aggrave avec les poussières et les moisissures. Le vétérinaire pose le diagnostic."],
  [6, "Maréchalerie", "Dans quel ordre travaille le maréchal-ferrant ?", "Déferrer, parer, ajuster, brocher, river", ["Parer, déferrer, river, brocher, ajuster", "Déferrer, ajuster, parer, river, brocher", "Brocher, parer, ajuster, déferrer, river"], "Brocher, c'est planter les clous. River, c'est replier leur pointe."],
  [6, "Maréchalerie", "Où plante-t-on les clous ?", "Dans la paroi, en dehors de la ligne blanche", ["Dans la paroi, en dedans de la ligne blanche", "Dans la sole, au ras de la fourchette", "Dans les barres, tout près des talons"], "En dedans, le clou touche ou comprime les tissus vivants."],
  [6, "Maréchalerie", "Combien de temps faut-il pour renouveler toute la corne en pince ?", "Environ un an", ["Environ deux mois", "Environ trois ans", "Elle ne se renouvelle pas"], "Elle pousse d'un peu moins d'un centimètre par mois."],
  [6, "État corporel", "Quelles zones palpes-tu pour noter l'état corporel ?", ["Les côtes", "La base de la queue", "L'encolure et le garrot"], ["Les canons", "Les joues"], "On note de 0 à 5. On vise en général 3."],
  [6, "État corporel", "On voit nettement ses côtes et la base de sa queue est creuse. Sa note est plutôt…", "1", ["3", "4", "5"], "Sur l'échelle de 0 à 5, un 3 correspond à un bon état : on sent les côtes sans les voir."],
  [6, "Besoins", "Qu'est-ce qui augmente ses besoins en énergie ?", ["Le travail", "La lactation", "Le grand froid"], ["Un jour de repos", "Une robe foncée"], "La taille, l'âge, la race et le mode de vie comptent aussi."],
  [6, "Besoins", "Quand une poulinière a-t-elle les besoins les plus élevés ?", "Au début de la lactation", ["Au début de la gestation", "Pendant ses chaleurs", "Juste après le sevrage"], "Ils approchent le double de ceux d'une jument au repos."],
  [6, "Reproduction", "Quand une jument est-elle en chaleur ?", "Au printemps et en été, tous les 21 jours environ", ["Toute l'année, environ une fois par semaine", "Une seule fois par an, au début de l'automne", "Tous les six mois, été comme hiver"], "Ses chaleurs durent environ cinq à sept jours."],
  [6, "Reproduction", "Combien de temps dure la gestation ?", "Environ onze mois", ["Environ neuf mois", "Environ treize mois", "Environ sept mois"], "Autour de 340 jours, avec de grandes variations."],
  [6, "Reproduction", "Pourquoi le poulain doit-il téter dans les premières heures ?", "Le colostrum lui apporte ses anticorps", ["La jument n'a du lait que le premier jour", "Il perd très vite le réflexe de téter", "Son estomac se ferme après douze heures"], "Son intestin ne laisse passer ces anticorps que pendant les premières heures."],
  [6, "Reproduction", "À la naissance, comment un poulain se présente-t-il normalement ?", "Les antérieurs, puis la tête posée dessus", ["Les postérieurs, puis la croupe", "La tête seule, antérieurs repliés", "Le dos d'abord, membres en arrière"], "Toute autre position est une urgence vétérinaire."],
  [6, "Reproduction", "Vers quel âge sèvre-t-on souvent un poulain ?", "Vers six mois", ["Vers un mois", "Vers dix-huit mois", "Vers trois ans"], "On le fait progressivement, et en lui gardant de la compagnie."],
  [6, "Soins", "Après un gros effort par temps chaud, comment l'aides-tu à récupérer ?", "Je le fais marcher, je le douche, je le fais boire", ["Je le rentre au box sous une couverture polaire", "Je le laisse immobile et sans eau pendant une heure", "Je l'attache au soleil pour qu'il sèche plus vite"], "L'eau fraîche sur tout le corps fait baisser sa température plus vite."],
  [6, "Longe", "Que vérifies-tu avant de faire sauter un cheval en longe ?", ["La longe ne peut rien accrocher", "L'abord et la réception sont dégagés"], ["Les rênes fixes sont bien courtes", "L'obstacle est collé dans un coin"], "On enlève les enrênements fixes : il a besoin de son encolure pour sauter."],

  // ---------------------------------------------------------------- Galop 7
  [7, "Épaule en dedans", "Dans l'épaule en dedans, où sont les hanches ?", "Sur la piste", ["À l'intérieur de la piste", "Chassées contre le mur", "Sur la ligne du milieu"], "Ce sont les épaules qui viennent à l'intérieur."],
  [7, "Épaule en dedans", "Combien de pistes, et quel angle ?", "Trois pistes, environ 30 degrés", ["Deux pistes, environ 10 degrés", "Quatre pistes, environ 45 degrés", "Trois pistes, environ 60 degrés"], "L'antérieur extérieur et le postérieur intérieur avancent sur la même ligne."],
  [7, "Épaule en dedans", "Quel postérieur cherche-t-on à engager ?", "Celui du dedans", ["Celui du dehors", "Les deux, en les croisant", "Aucun : seul l'avant travaille"], "Il avance sous la masse et porte davantage de poids."],
  [7, "Épaule en dedans", "Vers où le cheval regarde-t-il ?", "À l'opposé de son déplacement", ["Dans le sens de son déplacement", "Droit devant, le long du mur", "Vers le sol, l'encolure étendue"], "Dans l'appuyer, au contraire, il regarde là où il va."],
  [7, "Épaule en dedans", "Au départ du mouvement, que déplaces-tu ?", "Les épaules, vers l'intérieur", ["Les hanches, vers le mur", "Les hanches, vers l'intérieur", "La tête seule, vers l'intérieur"], "Chasser les hanches vers le mur donne une cession, pas une épaule en dedans."],
  [7, "Épaule en dedans", "Quels défauts le juge relève-t-il ?", ["Trop de pli dans l'encolure", "Des hanches chassées vers le mur", "Une allure qui perd son rythme"], ["Un angle qui reste constant", "Un postérieur intérieur engagé"], "L'incurvation doit être régulière dans tout le corps."],
  [7, "Épaule en dedans", "Qu'est-ce qui la distingue de la cession à la jambe ?", "Le cheval est incurvé dans tout son corps", ["Le cheval regarde là où il va", "Les postérieurs se croisent davantage", "Elle se demande seulement au pas"], "Dans la cession, il est presque droit, avec un léger pli."],
  [7, "Épaule en dedans", "Que développe cet exercice ?", ["La souplesse latérale", "L'engagement du postérieur intérieur", "Le contrôle des épaules"], ["La vitesse au galop", "La longueur des foulées"], "Au dix-huitième siècle, La Guérinière en a fait la base de son dressage."],
  [7, "Rectitude", "Sur un cercle, un cheval droit…", "a les postérieurs dans la trace des antérieurs", ["garde la colonne parfaitement rectiligne", "porte ses hanches vers l'intérieur", "regarde vers l'extérieur du cercle"], "La rectitude existe sur une ligne droite comme sur une courbe."],
  [7, "Rectitude", "Dans l'échelle de progression, que prépare directement la rectitude ?", "Le rassembler", ["La décontraction", "Le contact", "La correction des allures"], "Ordre : allure, décontraction, contact, propulsion, rectitude, rassembler."],
  [7, "Rectitude", "Au galop, il porte ses hanches vers l'intérieur. Comment le redresses-tu ?", "Je place les épaules devant les hanches", ["Je recule davantage ma jambe extérieure", "Je raccourcis franchement les deux rênes", "Je tire la rêne extérieure vers le mur"], "On déplace les épaules plutôt que de repousser les hanches."],
  [7, "Bride", "Sur quelles zones le mors de bride agit-il ?", ["Les barres", "La barbe, par la gourmette", "La nuque"], ["La commissure des lèvres", "Le chanfrein"], "La commissure des lèvres, c'est surtout le rôle du filet."],
  [7, "Bride", "Dans une bride, quel est l'effet du filet ?", "Il relève et place l'encolure", ["Il abaisse la tête par levier", "Il resserre la gourmette", "Il bloque le mors de bride"], "Le mors de bride, lui, demande de céder dans la nuque."],
  [7, "Bride", "Quand la gourmette doit-elle entrer en action ?", "Quand les branches font environ 45 degrés", ["Dès que les branches commencent à bouger", "Quand les branches sont à l'horizontale", "Jamais : elle sert seulement de décoration"], "Elle se pose à plat, dans le creux de la barbe."],
  [7, "Bride", "Où se place le mors de bride par rapport au filet ?", "Dessous, un peu plus bas dans la bouche", ["Dessus, contre la commissure des lèvres", "À la même hauteur, l'un contre l'autre", "Devant, au contact des incisives"], "Chacun a son montant, pour les régler séparément."],
  [7, "Bride", "Que se passe-t-il quand les branches inférieures sont plus longues ?", "Le levier est plus fort", ["L'action est plus douce", "Le mors agit plus vite", "La gourmette ne sert plus"], "D'où la main d'autant plus fixe et discrète."],
  [7, "Bride", "Quand un cheval est-il prêt pour la bride ?", "Quand il est stable et léger en filet simple", ["Quand il tire trop fort en filet simple", "Dès qu'il connaît les trois allures montées", "Quand il refuse la mise sur la main"], "La bride affine un travail déjà acquis. Elle ne corrige pas un cheval qui tire."],
  [7, "Aplombs", "De profil, où passe la verticale d'un antérieur bien d'aplomb ?", "Au milieu du genou et du boulet, puis derrière les talons", ["Devant le genou et devant le boulet, puis en pince", "Derrière le genou et le boulet, puis loin des talons", "Au milieu du genou, puis au milieu du sabot"], "Elle partage le membre en deux jusqu'au boulet."],
  [7, "Aplombs", "Quel défaut expose le plus à se toucher le membre voisin ?", "Panard", ["Cagneux", "Droit-jointé", "Campé du devant"], "Son pied passe vers l'intérieur. Chez le cagneux, il fait un détour vers l'extérieur."],
  [7, "Aplombs", "Vues de derrière, les pointes des jarrets se rapprochent. On parle de jarrets…", "clos", ["cambrés", "coudés", "droits"], "Cambrés, ils s'écartent. Coudés ou droits, cela se voit de profil."],
  [7, "Aplombs", "De profil, son genou est en avant de l'aplomb. Il est…", "arqué ou brassicourt", ["creux ou effacé", "bas-jointé", "campé du devant"], "Brassicourt quand c'est de naissance, arqué quand c'est l'usure."],
  [7, "Aplombs", "Des paturons longs et très inclinés : comment le dit-on ?", "Bas-jointé", ["Droit-jointé", "Sous lui", "Panard"], "Il est souple, mais fatigue ses tendons. Droit-jointé, il amortit mal."],
  [7, "Aplombs", "À l'arrêt, ses antérieurs sont posés en arrière de l'aplomb. Il est…", "sous lui du devant", ["campé du devant", "sous lui du derrière", "brassicourt"], "Il surcharge son avant-main et bute plus facilement."],
  [7, "Tares", "Où se forment les vessigons ?", "Au jarret ou au genou", ["Au boulet", "À la couronne", "Au coude"], "Au boulet, on parle de molettes."],
  [7, "Tares", "Qu'est-ce qu'un suros ?", "Une excroissance d'os sur le canon", ["Un gonflement mou du boulet", "Une corne fendue en pince", "Un épaississement de la peau au coude"], "Il fait souvent suite à un choc ou à trop de travail."],
  [7, "Tares", "Quelle lésion touche surtout l'arrière du canon antérieur ?", "La tendinite", ["L'éparvin", "La maladie naviculaire", "La fourbure"], "L'éparvin touche le jarret, les deux autres le pied."],
  [7, "Rationnement", "Dans quel ordre calcules-tu une ration ?", "Les besoins, le fourrage, puis le complément", ["Le complément, les besoins, puis le fourrage", "Le fourrage, le complément, puis les besoins", "Le complément, le fourrage, puis les besoins"], "On ne complète que ce que le fourrage ne couvre pas."],
  [7, "Rationnement", "Que mesurent l'UFC et la MADC ?", "L'énergie et les protéines digestibles", ["Les fibres et les minéraux de la ration", "La matière sèche et l'eau du fourrage", "Les sucres et les graisses"], "Une UFC correspond à l'énergie d'environ un kilo d'orge."],
  [7, "Rationnement", "Quel minimum de fourrage vise-t-on chaque jour ?", "1,5 % du poids, en matière sèche", ["0,3 % du poids, en matière sèche", "5 % du poids, en matière sèche", "Le même poids que les concentrés"], "Soit environ 9 kg de foin pour 500 kg. On évite aussi plus de quatre heures à jeun."],
  [7, "Rationnement", "Cheval de 500 kg : quelle quantité d'orge ne dépasses-tu pas par repas ?", "Environ 2 kg", ["Environ 300 g", "Environ 5 kg", "Environ 8 kg"], "Trop d'amidon d'un coup déborde dans le gros intestin : risque de coliques et de fourbure."],
  [7, "Rationnement", "Quel équilibre vise-t-on entre calcium et phosphore ?", "Plus de calcium que de phosphore", ["Plus de phosphore que de calcium", "Autant de l'un que de l'autre", "Du calcium seul, sans phosphore"], "Un rapport de 1,5 à 2 environ. Les céréales, riches en phosphore, le déséquilibrent."],
  [7, "Aliments", "Sur un sac, que veut dire « aliment complémentaire » ?", "Il ne couvre pas tous les besoins à lui seul", ["Il remplace le foin quand il en manque", "Il contient uniquement des vitamines", "Il convient aux chevaux au repos complet"], "Un aliment complet est formulé pour suffire seul. Le cheval garde pourtant besoin de fibres."],
  [7, "Aliments", "À quoi sert un CMV ?", "À apporter minéraux et vitamines", ["À remplacer l'avoine avant un concours", "À vermifuger au fil des repas", "À remplacer le fourrage en hiver"], "Complément minéral et vitaminé : utile avec une ration de foin et de céréales."],
  [7, "Transport", "Quels effets un long trajet peut-il avoir ?", ["De la déshydratation", "Des troubles respiratoires", "De la fatigue musculaire"], ["Une prise de poids", "Une pousse plus rapide de la corne"], "Il se contracte sans cesse pour garder l'équilibre."],
  [7, "Transport", "Pourquoi doit-il pouvoir baisser la tête pendant un long trajet ?", "Pour dégager ses voies respiratoires", ["Pour mieux voir la route", "Pour soulager ses postérieurs", "Pour moins transpirer"], "Attaché tête haute pendant des heures, il risque une infection des poumons."],
  [7, "Transport", "Que fais-tu à l'arrivée ?", ["Je le fais marcher", "Je lui propose à boire", "Je lui donne du foin au sol"], ["Je le mets tout de suite au travail", "Je lui donne une grosse ration de grain"], "Après un long trajet, on lui laisse du temps avant un effort."],
  [7, "Travail en longe", "Quand le chambon agit-il ?", "Quand le cheval lève la tête", ["Quand le cheval baisse la tête", "À chaque foulée, en continu", "Quand le cheval sort du cercle"], "Il agit sur la nuque et invite à étendre l'encolure. On ne monte pas avec."],
  [7, "Travail en longe", "Comment règles-tu des rênes fixes ?", "Chanfrein un peu en avant de la verticale", ["Nez le plus près possible du poitrail", "Assez longues pour toucher le sol", "Celle du dehors beaucoup plus courte"], "On commence long, et on ajuste après l'échauffement."],
  [7, "Travail en longe", "Quel est l'intérêt du caveçon ?", "Longer sans agir sur la bouche", ["Relever l'encolure par levier", "Empêcher le cheval de galoper", "Tenir la selle en place"], "C'est une muserolle rembourrée, avec des anneaux sur le chanfrein."],
  [7, "Travail en longe", "À quoi sert le surfaix ?", "À fixer les enrênements sans selle", ["À protéger le garrot au transport", "À empêcher le cheval de se coucher", "À tenir les bandes de travail"], "Il se place comme une sangle, avec des anneaux à plusieurs hauteurs."],
  [7, "Identification", "Comment vérifies-tu que ce cheval est bien celui du livret ?", ["Je lis sa puce", "Je compare ses marques et ses épis", "Je compare sa robe et son sexe"], ["Je compare son poids", "Je regarde la taille de sa selle"], "Le numéro de puce doit être le même sur le lecteur et sur le livret."],
  [7, "Identification", "Que doit comporter une vaccination inscrite au livret ?", ["La date", "Le nom et le lot du vaccin", "La signature et le cachet du vétérinaire"], ["Le prix de la visite", "Le nom du cavalier"], "Sans cela, elle peut être refusée à l'entrée d'un concours."]
);

// Questions d'oral : [Galop, thème, question, points attendus]
const ORAL = [
  [4, "Galop", "Décris le mécanisme du galop à droite.", ["Allure sautée, à trois temps suivis d'une projection", "1er temps : postérieur gauche", "2e temps : diagonal gauche, soit postérieur droit et antérieur gauche", "3e temps : antérieur droit"]],
  [4, "Santé", "Ton cheval ne va pas bien. Que regardes-tu et que mesures-tu ?", ["L'attitude : abattu, agité, isolé", "L'appétit, l'eau bue et les crottins", "La température : 37 à 38,5 °C", "Le pouls : 28 à 44 battements par minute", "La respiration : 8 à 16 mouvements par minute", "Une toux, un écoulement, une boiterie, un membre chaud"]],
  [4, "Santé", "Quels soins sont obligatoires ou recommandés au cours de l'année ?", ["Les vaccins : grippe pour la compétition, tétanos recommandé", "Une vermifugation raisonnée", "Un contrôle des dents, environ une fois par an", "Le maréchal-ferrant, toutes les six à huit semaines"]],
  [4, "Alimentation", "Cite les familles d'aliments, avec un exemple et un rôle pour chacune.", ["Fourrages, comme l'herbe ou le foin : des fibres, la base de la ration", "Concentrés, comme l'orge ou les granulés : de l'énergie pour le travail", "Minéraux et vitamines, comme la pierre à sel", "De l'eau propre, toujours disponible"]],
  [4, "Mode de vie", "Quelles conséquences la vie domestique a-t-elle sur le cheval ?", ["Il bouge beaucoup moins", "Il mange en peu de repas, au lieu d'une quinzaine d'heures par jour", "Il a moins de contacts avec d'autres chevaux", "Risques : tics, ulcères, coliques, agressivité", "Solutions : sorties, compagnie, foin presque en continu"]],
  [4, "Incurvation", "Explique le pli et l'incurvation, puis les aides pour incurver.", ["Le pli concerne l'encolure seule", "L'incurvation concerne tout le corps, ajusté à la courbe", "Rêne intérieure : elle donne le pli", "Rêne extérieure : elle limite le pli et règle l'allure", "Jambe intérieure à la sangle", "Jambe extérieure reculée, qui retient les hanches"]],
  [4, "Obstacle", "Décris ta position aux différentes phases du saut.", ["Abord : en équilibre, regard loin, contact stable", "Appel et planer : buste qui s'incline, bassin qui recule, mains qui avancent", "Réception : chevilles souples, buste qui se redresse", "Jambe fixe, talon bas, pendant tout le saut"]],
  [4, "Identification", "Qu'est-ce qui permet d'identifier un cheval ?", ["Son sexe et sa robe", "Ses marques blanches, sur la tête et les membres", "Ses épis", "Sa puce électronique", "Son document d'identification, avec le numéro SIRE"]],

  [5, "Cession à la jambe", "Définis la cession à la jambe et donne ses critères de jugement.", ["Le cheval avance et se déplace de côté, loin de la jambe qui agit", "Il est presque droit, avec un léger pli à l'opposé du déplacement", "Son corps reste parallèle à la piste", "Ses membres se croisent", "Le rythme et le mouvement en avant sont conservés"]],
  [5, "Transitions", "Définis une transition. Quelles sont ses qualités et ses défauts ?", ["Un changement d'allure, ou d'amplitude dans l'allure", "Qualités : franche, fluide, à l'endroit demandé", "L'équilibre et le contact sont conservés", "Défauts : précipitation, tête qui monte, résistance", "Défauts : perte d'activité ou foulées de trop dans une autre allure"]],
  [5, "Apprentissage", "Explique l'habituation et la sensibilisation, avec un exemple pour chacune.", ["Habituation : la réaction diminue quand la situation se répète", "Exemple : la bâche ou le bruit de la route, qu'il finit par ignorer", "Sensibilisation : la réaction augmente quand la situation se répète", "Exemple : la seringue ou la tondeuse, s'il a eu mal"]],
  [5, "Apprentissage", "Renforcement et punition : explique les différences et les limites.", ["Un renforcement rend un comportement plus fréquent, une punition moins fréquent", "Renforcement positif : on ajoute quelque chose d'agréable", "Renforcement négatif : on retire une pression", "La réponse du cavalier doit être immédiate", "Limites de la punition : peur, défenses, et rien n'est appris à la place"]],
  [5, "Squelette", "Cite les os du membre antérieur, de haut en bas.", ["La scapula, ou omoplate", "L'humérus", "Le radius, avec l'ulna", "Le carpe, dans le genou", "Le métacarpe, ou os du canon", "Les trois phalanges"]],
  [5, "Squelette", "Cite les os du membre postérieur, de haut en bas.", ["Le bassin", "Le fémur", "La rotule, au grasset", "Le tibia", "Le tarse, dans le jarret", "Le métatarse, puis les trois phalanges"]],
  [5, "Muscles", "Quels sont les principaux groupes musculaires, et à quoi servent-ils ?", ["L'encolure : le balancier, et l'avancée de l'épaule", "Le dos : il s'étend et transmet la poussée", "Les abdominaux : ils soutiennent et arrondissent le dos", "La croupe et la cuisse : la propulsion", "L'épaule et le bras : le soutien et le mouvement de l'antérieur"]],
  [5, "Digestion", "Raconte le trajet des aliments et ce qu'on en déduit pour les repas.", ["La bouche : mastication longue et beaucoup de salive", "L'estomac : petit, 15 à 18 litres", "L'intestin grêle : il absorbe sucres, protéines et graisses", "Le cæcum et le côlon : les fibres y fermentent", "Donc : petits repas, fourrage presque en continu, transitions lentes"]],
  [5, "Identification", "La puce électronique : où est-elle, à quoi sert-elle, comment la lit-on ?", ["Dans l'encolure, à gauche, dans le tiers supérieur", "Elle porte un numéro unique à quinze chiffres", "On la lit avec un lecteur passé contre l'encolure", "On compare le numéro à celui du document d'identification"]],
  [5, "Obstacles", "Cite les principaux obstacles de CSO et décris-les.", ["Le vertical, ou droit : un seul plan", "L'oxer : deux plans, carré ou montant", "Le spa : trois plans de plus en plus hauts", "Le mur ou la palanque : un vertical plein", "La rivière ou le bidet : de l'eau", "Les combinaisons : double et triple"]],

  [6, "Mise sur la main", "Définis la mise sur la main et l'impulsion.", ["Un contact léger, constant et accepté", "La nuque souple, au point le plus haut", "Le chanfrein un peu en avant de la verticale", "L'impulsion : une énergie qui vient des postérieurs engagés", "Elle ne se confond pas avec la vitesse"]],
  [6, "Reprise", "Quelles sont les notes d'ensemble d'une reprise, et que jugent-elles ?", ["Les allures : franchise et régularité", "L'impulsion : envie d'avancer, dos souple, engagement", "La soumission : attention, confiance, légèreté, acceptation du contact", "Le cavalier : position, assiette, emploi des aides"]],
  [6, "Allures", "Pour chaque allure, donne une qualité recherchée et un défaut.", ["Le pas : quatre temps égaux ; défaut, tendre vers l'amble", "Le trot : deux temps réguliers et une suspension ; défaut, irrégulier ou traînant", "Le galop : trois temps nets et une projection ; défaut, quatre temps ou désuni", "Partout : un rythme constant, un dos souple, de l'engagement"]],
  [6, "Allures", "Allures artificielles, allures défectueuses : explique et donne des exemples.", ["Artificielles : obtenues par le dressage", "Exemples : passage, piaffer, pas espagnol", "Défectueuses : le mécanisme naturel est perturbé", "Exemples : galop désuni, aubin, amble chez un cheval qui devrait trotter"]],
  [6, "Galop à faux", "Définis le galop à faux et ses qualités.", ["Galoper sur le pied extérieur à la courbe", "À la demande du cavalier, sinon c'est une faute", "Un léger pli conservé du côté du pied de galop", "Qualités : équilibre, trois temps nets, rectitude", "Fautes : changer de pied, se désunir, retomber au trot"]],
  [6, "Enrênements", "Choisis deux enrênements utilisés quand on monte. Explique leur but et leur effet.", ["Martingale à anneaux : elle limite le cheval qui lève trop la tête", "Martingale fixe : de la sangle à la muserolle, même but", "Rênes allemandes : elles coulissent dans le mors et abaissent la tête", "Gogue commandé : il agit sur la nuque et la bouche", "Risque commun : enfermer le cheval ou cacher un problème"]],
  [6, "Maréchalerie", "Décris le travail du maréchal-ferrant, étape par étape.", ["Regarder les aplombs et la façon de marcher", "Déferrer : ouvrir les rivets et retirer le fer", "Parer : couper et râper la corne en trop", "Choisir et ajuster le fer, à chaud ou à froid", "Brocher : clouer en dehors de la ligne blanche", "Couper les pointes, river et râper"]],
  [6, "Reproduction", "Décris les étapes de la reproduction, de la saillie au sevrage.", ["Des chaleurs au printemps et en été, tous les 21 jours environ", "La saillie ou l'insémination", "Le contrôle de gestation par échographie", "Une gestation d'environ onze mois", "Le poulinage, souvent la nuit, puis le colostrum dans les premières heures", "Le sevrage, vers six mois"]],
  [6, "État corporel", "Comment évalues-tu l'état corporel, et que fais-tu du résultat ?", ["Regarder de profil et de derrière", "Palper les côtes, le garrot, l'encolure, la base de la queue", "Donner une note de 0 à 5", "Viser environ 3", "Adapter la ration ou le travail, puis recontrôler"]],
  [6, "Maladies", "Cite trois maladies, avec leurs signes et ta première réaction.", ["Coliques : il gratte, regarde son flanc, se roule", "Fourbure : appui sur les talons, pieds chauds, refus d'avancer", "Asthme équin : toux, souffle court, dans la poussière", "Gourme, piroplasmose ou coup de sang, avec leurs signes", "Dans le doute : au calme, et appel au vétérinaire"]],
  [6, "Besoins", "De quoi dépendent les besoins alimentaires d'un cheval ?", ["De son poids et de sa race", "De son travail", "De son âge : croissance ou vieillesse", "De la gestation et de la lactation", "De la saison et de son mode de vie"]],

  [7, "Épaule en dedans", "Définis l'épaule en dedans, ses qualités et ses défauts.", ["Les épaules viennent à l'intérieur, les hanches restent sur la piste", "Le cheval est incurvé autour de la jambe intérieure", "Trois pistes, un angle d'environ 30 degrés", "Il regarde à l'opposé de son déplacement", "Qualités : rythme, angle et équilibre constants, postérieur intérieur engagé", "Défauts : trop de pli d'encolure, hanches chassées, perte de rythme"]],
  [7, "Rectitude", "Définis la rectitude et dis comment tu la travailles.", ["Les postérieurs suivent la trace des antérieurs, sur le droit comme en courbe", "La même souplesse et le même contact des deux côtés", "Une poussée égale des deux postérieurs", "Elle prépare le rassembler", "On la travaille par les courbes, l'épaule en dedans et le galop à faux"]],
  [7, "Bride", "Explique le rôle et les effets de la bride.", ["Deux mors, un filet et un mors de bride, donc quatre rênes", "Le filet relève et place l'encolure", "Le mors de bride agit par levier sur les barres, la barbe et la nuque", "La bride affine un travail acquis, elle ne le remplace pas", "Elle demande un cheval confirmé et une main fixe"]],
  [7, "Bride", "Tu remontes une bride. Quels réglages vérifies-tu ?", ["Le filet au-dessus, le mors de bride en dessous", "La gourmette à plat, dans le creux de la barbe", "Les branches à environ 45 degrés quand la gourmette agit", "Une muserolle qui laisse passer deux doigts", "Une sous-gorge qui laisse passer le poing"]],
  [7, "Aplombs", "Cite les principaux défauts d'aplomb des antérieurs.", ["De face : panard ou cagneux", "De face : serré ou ouvert du devant", "De face : genoux de bœuf ou genoux cambrés", "De profil : sous lui ou campé du devant", "De profil : arqué ou brassicourt, genou creux", "De profil : bas-jointé ou droit-jointé"]],
  [7, "Aplombs", "Cite les principaux défauts d'aplomb des postérieurs.", ["De derrière : jarrets clos ou cambrés", "De derrière : panard ou cagneux", "De derrière : serré ou ouvert", "De profil : sous lui ou campé du derrière", "De profil : jarrets coudés ou droits"]],
  [7, "Rationnement", "Explique les grands principes du rationnement.", ["Partir des besoins : poids, état, travail", "Le fourrage d'abord, au moins 1,5 % du poids en matière sèche", "L'énergie se compte en UFC, les protéines en MADC", "Compléter seulement ce qui manque : concentrés, minéraux, vitamines", "Des petits repas réguliers et des transitions lentes", "De l'eau à volonté"]],
  [7, "Transport", "Quels effets le transport a-t-il sur le cheval, et comment les limiter ?", ["Du stress et de la fatigue musculaire", "De la déshydratation et un risque de coliques", "Un risque respiratoire s'il garde la tête haute", "Avant : habituer à l'embarquement, vérifier le véhicule et l'aération", "Pendant : conduite souple, foin, eau et pauses", "Après : marcher, boire, récupérer avant l'effort"]],
  [7, "Travail en longe", "Quel matériel utilises-tu en longe, et pour quel effet ?", ["Le caveçon : longer sans agir sur la bouche", "Le surfaix : fixer les enrênements sans selle", "Les rênes fixes : un cadre stable, réglé un peu long", "Le chambon : une encolure qui s'étend vers le bas", "La chambrière : entretenir le mouvement sans toucher"]],
  [7, "Identification", "Tu dois vérifier l'identité d'un cheval. Comment procèdes-tu ?", ["Lire la puce et comparer le numéro au livret", "Comparer le sexe et la robe", "Comparer les marques de la tête et des membres", "Comparer les épis sur le signalement graphique", "Vérifier les vaccinations : dates, lots, cachets"]]
];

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

// ====================================================================== OBSTACLES : un maillage coloré par obstacle, saut dans le sens +z
function obstaclesGeo(THREE, opt = {}) {
  const HT = opt.h || 1; // hauteur des barres
  const K = { blanc: '#f4f6f8', rouge: '#d8342c', bleu: '#2150b8', jaune: '#f0b31e', vert: '#2c8757', bois: '#80502c', bois2: '#a87643', coupe: '#d9b27c', terre: '#7d5636', herbe: '#79ad52', eau: '#3c9ad6', pierre: '#c3bcae', brique: '#b8583d', feuil: '#35703a', feuil2: '#5a9a48', noir: '#3a2a1c' };
  const kol = {}; for (const k in K) kol[k] = new THREE.Color(K[k]);
  let sac = null, lot = 0, nl = 0; const pose = (g, c) => { sac.push([g, kol[c], lot]); return g; }, mobile = f => { lot = ++nl; f(); lot = 0; };
  const bo = (c, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); return pose(g, c); };
  const cy = (c, r, l, x, y, z, axe = 'x', r2 = r, n = 18, rot = 0) => { const g = new THREE.CylinderGeometry(r2, r, l, n); if (axe === 'x') g.rotateZ(Math.PI / 2); if (axe === 'z') g.rotateX(Math.PI / 2); if (rot) g.rotateZ(rot); g.translate(x, y, z); return pose(g, c); };
  // barre à bandes, montants, drapeaux
  const barre = (c, y, z, l = 3.0, rot = 0) => mobile(() => { const n = 7; for (let i = 0; i < n; i++) { const u = (i + .5) / n * l - l / 2; cy(i % 2 ? 'blanc' : c, .052, l / n + .002, u * Math.cos(rot), y * HT + u * Math.sin(rot), z, 'x', .052, 14, rot); } });
  const mont = (z, h = 1.45, l = 3.0) => { for (const s of [-1, 1]) { const x = s * (l / 2 + .07); bo('blanc', .11, h, .11, x, h / 2, z); bo('blanc', .16, .08, .66, x, .04, z); for (const y of [.35, .72, 1.09]) if (y < h - .12) bo('blanc', .44, .09, .035, x + s * .26, y, z); bo('blanc', .07, h * .86, .06, x + s * .47, h * .43, z); } };
  const drap = (w, z = 0, y = 0) => { for (const [s, c] of [[-1, 'rouge'], [1, 'blanc']]) { cy('bois2', .025, 1.7, s * w / 2, y + .85, z, 'y'); bo(c, .42, .28, .02, s * (w / 2 + .22), y + 1.52, z); } };
  const tronc = (y, z, l = 3.2, r = .30, x = 0) => { cy('bois', r, l, x, y, z, 'x', r * .93, 22); for (const s of [-1, 1]) cy('coupe', r * .86, .03, x + s * l / 2, y, z, 'x', r * .86, 22); cy('bois', .06, .26, x + l * .22, y + r, z, 'y', .045, 10); cy('bois', .05, .2, x - l * .3, y + r * .9, z - .08, 'y', .04, 10); };
  // terrain : profil [z, y] extrudé sur la largeur, dessus en herbe, flancs en terre
  const relief = (pts, w = 4.2) => { const P = [], I = [], Q = [], J = []; const q = (a, b, c, d, V, T) => { const k = V.length / 3; V.push(...a, ...b, ...c, ...d); T.push(k, k + 1, k + 2, k, k + 2, k + 3); }; const h = w / 2;
    for (let i = 0; i < pts.length - 1; i++) { const [z0, y0] = pts[i], [z1, y1] = pts[i + 1], raide = Math.abs(z1 - z0) < .08; q([-h, y0, z0], [-h, y1, z1], [h, y1, z1], [h, y0, z0], raide ? Q : P, raide ? J : I); for (const s of [-1, 1]) { const A = [s * h, 0, z0], B = [s * h, 0, z1], C = [s * h, y1, z1], D = [s * h, y0, z0]; s > 0 ? q(A, D, C, B, Q, J) : q(A, B, C, D, Q, J); } }
    const [za, ya] = pts[0], [zb, yb] = pts[pts.length - 1]; if (ya > .02) q([-h, 0, za], [-h, ya, za], [h, ya, za], [h, 0, za], Q, J); if (yb > .02) q([h, 0, zb], [h, yb, zb], [-h, yb, zb], [-h, 0, zb], Q, J);
    for (const [V, T, c] of [[P, I, 'herbe'], [Q, J, 'terre']]) { if (!V.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(T); g.computeVertexNormals(); pose(g, c); } };
  const bord = (z, y, w = 4.2) => cy('bois2', .085, w, 0, y - .075, z, 'x', .085, 12);
  const fleche = (z, y) => { for (const s of [-1, 1]) bo('blanc', .62, .02, .13, s * .20, y + .012, z, s * .72); };
  const buisson = (w, d, y, h, x = 0, z = 0) => { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const n = Math.round(w * 26); for (let i = 0; i < n; i++) { const g = new THREE.ConeGeometry(.075 + r() * .05, h * (.75 + r() * .4), 6); g.rotateZ((r() - .5) * .35); g.rotateX((r() - .5) * .35); g.translate(x + (r() - .5) * w * .97, y + h * .40, z + (r() - .5) * d); pose(g, r() > .5 ? 'feuil' : 'feuil2'); } };
  const L = {
    'ob-croisillon': () => { mont(0, 1.3); const a = Math.atan(.62 / 3); barre('rouge', .42, -.055, 3.05, a); barre('rouge', .42, .055, 3.05, -a); },
    'ob-vertical': () => { mont(0); for (const y of [.34, .68, 1.02]) barre('bleu', y, 0); },
    'ob-oxer-carre': () => { mont(-.55); mont(.55); for (const y of [.34, .68, 1.02]) barre('rouge', y, -.55); barre('rouge', 1.02, .55); },
    'ob-oxer-montant': () => { mont(-.55, 1.2); mont(.55, 1.5); for (const y of [.30, .72]) barre('vert', y, -.55); barre('vert', 1.10, .55); },
    'ob-spa': () => { mont(-.95, .8); mont(0, 1.1); mont(.95, 1.5); barre('jaune', .36, -.95); barre('jaune', .72, 0); barre('jaune', 1.10, .95); },
    'ob-mur': () => { for (const s of [-1, 1]) { bo('blanc', .46, 1.35, .46, s * 1.74, .675, 0); bo('pierre', .56, .1, .56, s * 1.74, 1.40, 0); } for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const w = .5, x = (i - 2.5) * w + (r % 2 ? .25 : 0) - (r % 2 && i === 5 ? .125 : 0); bo((i + r) % 3 ? 'brique' : 'rouge', (r % 2 && i === 5 ? .24 : .488), .208, .34, x - .0, .11 + r * .215, 0); if (r % 2 && i === 0) bo('brique', .24, .208, .34, -1.375, .11 + r * .215, 0); } for (let i = 0; i < 6; i++) mobile(() => { const g = new THREE.CylinderGeometry(.19, .19, .488, 18, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.translate((i - 2.5) * .5, .87, 0); pose(g, 'blanc'); }); },
    'ob-palanque': () => { mont(0); ['bleu', 'blanc', 'bleu', 'blanc'].slice(HT < .9 ? 1 : 0).forEach((c, i) => mobile(() => { const y = .22 + i * .235; bo(c, 3.0, .215, .04, 0, y, 0); for (const x of [-1.05, 1.05]) bo(c === 'bleu' ? 'blanc' : 'bleu', .3, .06, .044, x, y, 0); })); },
    'ob-bidet': () => { mont(0); barre('rouge', .72, 0); barre('rouge', 1.04, 0); bo('bleu', 2.8, .07, 1.0, 0, .035, 0); bo('eau', 2.64, .03, .84, 0, .065, 0); },
    'ob-riviere': () => { bo('eau', 3.4, .04, 2.7, 0, .02, .55); for (const s of [-1, 1]) bo('blanc', .12, .07, 2.9, s * 1.76, .035, .55); bo('blanc', 3.64, .08, .14, 0, .04, 1.97); bo('blanc', 3.3, .28, .30, 0, .14, -1.0); buisson(3.2, .24, .26, .42, 0, -1.0); drap(3.9, -1.0); },
    'ob-double': () => { mont(-3.5); for (const y of [.34, .68, 1.0]) barre('jaune', y, -3.5); mont(3.0); mont(4.0); for (const y of [.34, .68, 1.0]) barre('jaune', y, 3.0); barre('jaune', 1.0, 4.0); },
    'cx-tronc': () => { tronc(.44, 0, 3.3, .44); for (const s of [-1, 1]) for (const z of [-1, 1]) bo('bois2', .16, .2, .3, s * 1.1, .1, z * .42); drap(3.9); },
    'cx-table': () => { const g = new THREE.BufferGeometry(), h = 1.5, P = [], T = [], f = (...v) => { const k = P.length / 3; v.forEach(p => P.push(...p)); T.push(k, k + 1, k + 2, k, k + 2, k + 3); }; f([-h, 0, -.75], [-h, .92, -.42], [h, .92, -.42], [h, 0, -.75]); f([h, 0, .75], [h, .98, .62], [-h, .98, .62], [-h, 0, .75]); f([-h, 0, .75], [-h, .98, .62], [-h, .92, -.42], [-h, 0, -.75]); f([h, 0, -.75], [h, .92, -.42], [h, .98, .62], [h, 0, .75]); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(T); g.computeVertexNormals(); pose(g, 'bois'); for (let i = 0; i < 6; i++) bo(i % 2 ? 'bois2' : 'coupe', 3.2, .07, .188, 0, .955 + i * .011, -.37 + i * .196, 0, -.057); drap(3.8); },
    'cx-haie': () => { bo('bois', 3.2, .55, .7, 0, .275, 0); for (let i = 0; i < 9; i++) bo(i % 2 ? 'bois2' : 'bois', .33, .56, .05, -1.42 + i * .355, .28, -.36); buisson(3.1, .62, .5, .66); drap(3.8); },
    'cx-fosse': () => { relief([[-3.0, 0], [-2.2, .62], [-.72, .62], [-.70, .06], [.70, .06], [.72, .62], [2.2, .62], [3.0, 0]]); bord(-.74, .66); bord(.74, .66); drap(3.6, -.95, .62); },
    'cx-trakehner': () => { relief([[-3.0, 0], [-2.2, .62], [-.72, .62], [-.70, .06], [.70, .06], [.72, .62], [2.2, .62], [3.0, 0]]); bord(-.74, .66); bord(.74, .66); tronc(1.22, 0, 3.7, .24); for (const s of [-1, 1]) for (const z of [-1, 1]) cy('bois2', .085, 1.45, s * 1.72, .70, z * .30, 'y'); drap(4.0, -.1, .2); },
    'cx-contre-haut': () => { relief([[-3.1, .02], [-.02, .02], [0, .84], [2.6, .84], [3.1, .84]]); for (let i = 0; i < 4; i++) cy('bois2', .105, 4.2, 0, .11 + i * .205, -.09, 'x', .105, 12); fleche(-1.6, .02); fleche(1.5, .84); drap(3.7, .25, .84); },
    'cx-contre-bas': () => { relief([[-3.1, .84], [0, .84], [.02, .02], [3.1, .02]]); for (let i = 0; i < 4; i++) cy('bois2', .105, 4.2, 0, .11 + i * .205, .09, 'x', .105, 12); fleche(-1.5, .84); fleche(1.7, .02); drap(3.7, -.25, .84); },
    'cx-escalier': () => { relief([[-3.6, .02], [-2.0, .02], [-1.98, .52], [-.2, .52], [-.18, 1.02], [1.6, 1.02], [1.62, 1.52], [3.6, 1.52]]); for (const [z, y] of [[-2.07, .02], [-.27, .52], [1.53, 1.02]]) for (let i = 0; i < 3; i++) cy('bois2', .085, 4.2, 0, y + .085 + i * .165, z, 'x', .085, 12); fleche(-2.9, .02); fleche(2.7, 1.52); drap(3.7, -2.0, .4); },
    'cx-gue': () => { relief([[-3.4, .5], [-2.3, .5], [-1.2, .14], [1.2, .14], [2.3, .5], [3.4, .5]], 5.0); bo('eau', 5.02, .04, 3.3, 0, .30, 0); for (let i = 0; i < 7; i++) { const g = new THREE.TorusGeometry(.18 + (i % 3) * .09, .012, 5, 24); g.rotateX(Math.PI / 2); g.translate(-1.9 + i * .63, .325, ((i * 37) % 17) / 17 * 1.7 - .85); pose(g, 'blanc'); } drap(4.2, -2.0, .4); },
    'cx-coffin': () => { relief([[-4.6, 1.0], [-2.7, 1.0], [-1.0, .52], [-.62, .52], [-.60, .06], [.60, .06], [.62, .52], [1.0, .52], [2.7, 1.0], [4.6, 1.0]]); bord(-.64, .56); bord(.64, .56); tronc(1.27, -3.3, 3.2, .27); tronc(1.27, 3.3, 3.2, .27); drap(3.8, -3.3, .95); drap(3.8, 3.3, .95); },
    'cx-pointe': () => { const s = new THREE.Shape(); s.moveTo(-1.6, -.1); s.lineTo(1.6, -.75); s.lineTo(1.6, 1.75); s.closePath(); for (const [h, y, c, k] of [[.86, 0, 'bois', 1], [.09, .86, 'coupe', 1.05]]) { const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, h, 0); g.scale(k, 1, k); g.translate(0, y, 0); pose(g.index ? g : (() => { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); return g; })(), c); } cy('bois2', .025, 1.8, -1.85, .9, -.2, 'y'); bo('rouge', .42, .28, .02, -2.07, 1.62, -.2); cy('bois2', .025, 1.9, .25, .95, -.55, 'y'); bo('blanc', .42, .28, .02, .47, 1.72, -.55); },
    'cx-directionnel': () => { bo('bois', 1.05, .78, .75, 0, .39, 0); for (let i = 0; i < 4; i++) bo(i % 2 ? 'bois2' : 'coupe', .262, .80, .04, -.394 + i * .262, .40, -.39); buisson(1.0, .6, .74, .46); drap(1.35); }
  };
  const reunir = sac => { let nv = 0, ni = 0; for (const [g] of sac) { nv += g.attributes.position.count; ni += g.index.count; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, k = 0; for (const [g, c] of sac) { const n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); for (let i = 0; i < n; i++) C.set([c.r, c.g, c.b], (v + i) * 3); const ix = g.index.array; for (let i = 0; i < ix.length; i++) I[k++] = ix[i] + v; v += n; g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g; };
  const O = {}; for (const id of opt.ids || Object.keys(L)) { sac = []; nl = 0; L[id](); if (!opt.pieces) { O[id] = reunir(sac); continue; }
    O[id] = { fixe: reunir(sac.filter(x => !x[2])), mobiles: Array.from({ length: nl }, (_, i) => { const g = reunir(sac.filter(x => x[2] === i + 1)); g.computeBoundingBox(); const m = new THREE.Vector3(); g.boundingBox.getCenter(m); g.translate(-m.x, -m.y, -m.z); return { g, m }; }) }; } return O;
}

// ---------- Décodage des maillages (cheval.json, tete.json, selle.json, pied.json)
const B64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
function geo(rec, stance) {
  const q = new Uint16Array(B64(rec.p)), nn = new Int8Array(B64(rec.n)), aa = new Uint8Array(B64(rec.a));
  const ix = rec.nv < 65536 ? new Uint16Array(B64(rec.i)) : new Uint32Array(B64(rec.i));
  const nv = rec.nv, M = rec.mir ? 2 : 1, P = new Float32Array(nv * 3 * M), N = new Float32Array(nv * 3 * M), A = new Float32Array(nv * M);
  for (let i = 0; i < nv; i++) {
    for (let k = 0; k < 3; k++) { P[i * 3 + k] = rec.lo[k] + q[i * 3 + k] / 65535 * (rec.hi[k] - rec.lo[k]); N[i * 3 + k] = nn[i * 3 + k] / 127; }
    A[i] = aa[i] / 255;
    if (M > 1) { const j = i + nv; for (let k = 0; k < 3; k++) { P[j * 3 + k] = P[i * 3 + k] * (k == 2 ? -1 : 1); N[j * 3 + k] = N[i * 3 + k] * (k == 2 ? -1 : 1); } A[j] = A[i]; }
  }
  const I = new (nv * M < 65536 ? Uint16Array : Uint32Array)(ix.length * M); I.set(ix);
  if (M > 1) for (let i = 0, n = ix.length; i < n; i += 3) { I[n + i] = ix[i] + nv; I[n + i + 1] = ix[i + 2] + nv; I[n + i + 2] = ix[i + 1] + nv; }
  const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(I, 1));
  g.setAttribute('rest', new THREE.BufferAttribute(P.slice(), 3));
  if (stance) for (let i = 0; i < P.length; i += 3) { const d = pose(P[i], P[i + 1], P[i + 2]); P[i] += d; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1));
  g.setAttribute('hl', new THREE.BufferAttribute(new Float32Array(nv * M).fill(-1), 1)); g.setAttribute('hb', new THREE.BufferAttribute(new Float32Array(nv * M).fill(-1), 1));
  g.computeBoundingSphere(); return g;
}
// Aplomb naturel : les membres du côté droit sont décalés pour qu'on voie les quatre
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function pose(x, y, z) { const r = sm(.02, .10, z), k = r * (1 - sm(.12, 1.02, y)); return x > 0 ? -.13 * k : .15 * k; }

// ---------- Robes : tout est peint par le shader à partir de la position au repos
const HX = [1.035, 2.07], HAng = -44 * Math.PI / 180;
const COAT_VERT = `attribute vec3 rest; attribute float ao, hl, hb, bd, mt; varying vec3 vRest; varying float vAo, vHl, vHb, vBd, vMt;`;
const COAT_FRAG = `
varying vec3 vRest; varying float vAo, vHl, vHb, vBd, vMt; uniform float uFant, uEcor;
uniform vec3 uBody, uPts, uAlt, uHl, uHb; uniform vec4 uSock, uFace; uniform float uMode, uPtsK, uRaie, uHlOn, uSheen, uCrin;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cell(vec3 p,out float id){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),o=vec3(h13(i+g),h13(i+g+7.7),h13(i+g+3.3));vec3 r=g+o-f;float e=dot(r,r);if(e<d){d=e;id=h13(i+g+1.9);}}return sqrt(d);}
vec3 coat(){
  vec3 p=vRest; float fine=vn(p*vec3(420.,160.,420.)), soft=vn(p*5.); vec3 c=uBody*(.85+.17*soft+.13*fine);
  // Mèches et reflet satiné, en coordonnées de repos pour suivre le galop.
  if(uCrin>.5){
    float strand=vn(vec3(122.*p.x+28.*p.y,8.*p.y,198.*p.z));
    c*=.64+.96*strand;
  } else {
    float hair=vn(p*vec3(44.,225.,180.));
    c*=.91+.18*hair;
  }
  float legs=1.-smoothstep(.50,.80,p.y+(p.x<0.?-.09:0.)+.05*vn(p*22.));
  vec2 q=p.xy-vec2(${HX[0]},${HX[1]}); vec2 hu=vec2(${Math.cos(HAng).toFixed(5)},${Math.sin(HAng).toFixed(5)}); float u=dot(q,hu), v=dot(q,vec2(-hu.y,hu.x)); float head=step(.93,p.x)*step(1.45,p.y);
  float muz=head*smoothstep(.44,.60,u+.03*soft), ear=head*smoothstep(.09,.20,v)*step(u,.2);
  if(uCrin<.5){
    float m=max(legs,max(muz*.75,ear*.8)); c=mix(c,uPts,m*uPtsK);
    c*=1.-.15*(1.-smoothstep(.88,1.15,p.y))*smoothstep(.70,.82,p.y);
    c=mix(c,uPts,uRaie*(1.-smoothstep(.006,.022,abs(p.z)))*step(p.x,.52)*step(1.40,p.y));
  }
  if(uMode>.5){ float id; 
    if(uMode<1.5){ float d=cell(p*vec3(13.,13.,13.),id); float k=(1.-legs)*(1.-head*.7)*smoothstep(.75,1.1,p.y); c=mix(c,uAlt,(1.-smoothstep(.22,.55,d))*.75*k); c=mix(c,uAlt,.25*fine);} 
    else if(uMode<2.5){ float keep=max(legs,max(head,0.)); c=mix(c,uAlt,smoothstep(.40,.62,vn(p*vec3(300.,110.,300.)))*(1.-.85*keep*(1.-uCrin))*(uCrin>.5?.25:.72)); }
    else if(uMode<3.5){ float n=vn(p*vec3(2.6,2.3,2.0)+vec3(3.1,1.7,5.2))+.32*vn(p*7.+4.)-.16; float s=smoothstep(.500,.515,n+.22*smoothstep(1.25,.75,p.y)-.30*head+.05*sin(p.x*4.)); c=mix(c,uAlt,s);} 
    else if(uMode<4.5){ float d=cell(p*vec3(11.,11.,11.)+2.,id); float s=1.-smoothstep(.20+.16*id,.24+.16*id,d); c=mix(uAlt*(.95+.08*soft),c,s*step(.22,id)); if(uCrin<.5)c=mix(c,uBody*.8,muz*.5);} 
    else { float d=cell(p*vec3(60.),id); c=mix(c,uAlt,(1.-smoothstep(.16,.24,d))*step(.55,id)); }
  }
  if(uCrin<.5){
    float jag=.018*vn(p*60.); float s=p.x>0.?(p.z<0.?uSock.x:uSock.y):(p.z<0.?uSock.z:uSock.w); if(p.y<.9) c=mix(c,vec3(.95,.94,.92),1.-smoothstep(s-.006,s+.006,p.y+jag));
    float w=abs(p.z)+.010*vn(p*45.); float top=head*smoothstep(-.02,.0,v+.03+.05*step(.5,u));
    if(uFace.x>0.) c=mix(c,vec3(.95,.94,.92),top*(1.-smoothstep(uFace.x-.003,uFace.x+.003,length(vec2((u-.165)*.8,w)))));
    if(uFace.y>0.) c=mix(c,vec3(.95,.94,.92),top*(1.-smoothstep(uFace.y-.003,uFace.y+.003,w+.010*sin(u*19.)))*smoothstep(.10,.13,u)*(1.-smoothstep(uFace.z-.02,uFace.z,u)));
    if(uFace.w>0.) c=mix(c,vec3(.93,.70,.66),head*smoothstep(.525,.545,u+.02*soft)*(1.-smoothstep(uFace.w-.004,uFace.w+.004,w)));
    // écorché : muscles rouges, bords et bas des membres clairs
    if(uEcor>.5){ float a=vMt*2.6, q=(p.x*cos(a)+p.y*sin(a)), t=(p.y*cos(a)-p.x*sin(a)); float fi=vn(vec3(q*9.,t*95.,p.z*60.)); vec3 mu=mix(vec3(.34,.060,.055),vec3(.62,.165,.135),.18+.42*vMt+.40*fi), te=vec3(.78,.67,.56)*(.92+.10*soft), ne=vec3(.47,.33,.27)*(.92+.12*soft); float w=fwidth(vBd)*1.2; c=vBd<-.5?ne:mix(mu,te,1.-smoothstep(.035,.075+w,vBd)); c=mix(c,te,.92*(1.-smoothstep(.56,.68,p.y))); }
  }
  return c;
}`;
function coatMaterial(crin) {
  const m = new THREE.MeshStandardMaterial({ roughness: crin ? .51 : .48, metalness: 0 });
  const U = m.userData.u = { uBody: { value: new THREE.Color('#8a4a22') }, uPts: { value: new THREE.Color('#1b1512') }, uAlt: { value: new THREE.Color('#fff') }, uHl: { value: new THREE.Color('#ffd23c') }, uHb: { value: new THREE.Color('#e0362f') },
    uSock: { value: new THREE.Vector4(0, 0, 0, 0) }, uFace: { value: new THREE.Vector4(0, 0, 0, 0) }, uMode: { value: 0 }, uPtsK: { value: 1 }, uRaie: { value: 0 }, uHlOn: { value: 1 }, uSheen: { value: .38 }, uCrin: { value: crin ? 1 : 0 }, uFant: { value: 0 }, uEcor: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + COAT_VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=rest;vAo=ao;vHl=hl;vHb=hb;vBd=bd;vMt=mt;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COAT_FRAG)
      .replace('#include <color_fragment>', `vec3 co=coat(); co*=mix(vec3(.42,.36,.34),vec3(1.),vAo);
        float fh=fwidth(vHl)*.8+1e-4, mh=smoothstep(-fh,fh,vHl)*uHlOn, eh=(1.-smoothstep(0.,fh*2.6,abs(vHl)))*uHlOn; co=mix(co,uHl*(.72+.28*vAo),mh*.86); co=mix(co,uHl*.45,eh*.9);
        float fb=fwidth(vHb)*.8+1e-4, mb=smoothstep(-fb,fb,vHb); co=mix(co,uHb*(.72+.28*vAo),mb*.86); diffuseColor.rgb=co;`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.); outgoingLight+=uSheen*fr*(.10+.25*diffuseColor.rgb)*vAo; if(uFant>.5){ float r2=1.-abs(dot(normalize(vViewPosition),normal)); diffuseColor.a=.05+.34*r2*r2*(uCrin>.5?.6:1.); outgoingLight=mix(outgoingLight,vec3(.10,.16,.34),.65); }\n#include <opaque_fragment>`); };
  return m;
}

// Les ateliers statiques gardent leurs maillages, leur caméra et leur sélection
// lorsque WebGL 2 est indisponible. Le canvas 2D remplace seulement le rendu.
function renduOs(cv, THREE) {
  const ctx = cv.getContext('2d');
  if (!ctx) throw new Error('WebGL et Canvas indisponibles');
  const projection = new THREE.Matrix4(), normale = new THREE.Matrix3(), v = new THREE.Vector3();
  let image, fond, profondeur, arriere, sommets = new Float32Array(0);
  const {smoothstep} = THREE.MathUtils;
  cv.style.background = 'var(--studio)';

  function setSize(w, h) {
    // Limiter le nombre de pixels sur les téléphones à très haute densité.
    const e = Math.min(2, 1000 / Math.sqrt(w * h));
    const largeur = Math.max(1, Math.round(w * e)), hauteur = Math.max(1, Math.round(h * e));
    if (image && cv.width === largeur && cv.height === hauteur) return;
    cv.width = largeur; cv.height = hauteur;
    image = ctx.createImageData(largeur, hauteur);
    arriere = null;
    fond = new Uint32Array(image.data.buffer);
    profondeur = new Float32Array(fond.length);
  }

  // Les extrémités plus foncées de la robe de base suivent la pose au repos.
  function extremites(x, y) {
    if (x < .93 || y < 1.45) return 1 - smoothstep(y + (x < 0 ? -.09 : 0), .50, .80);
    const u = (x - HX[0]) * HU[0] + (y - HX[1]) * HU[1];
    const v = (y - HX[1]) * HU[0] - (x - HX[0]) * HU[1];
    return u < .2 ? .8 * smoothstep(v, .09, .20) : .75 * smoothstep(u, .44, .60);
  }

  // Les obstacles sont des assemblages dont la couleur est stockée par sommet.
  const teintes = new WeakMap();
  function palette(attr) {
    if (!teintes.has(attr)) {
      const couleurs=new Uint32Array(attr.count), c=new THREE.Color();
      for (let i=0;i<attr.count;i++) couleurs[i]=c.fromBufferAttribute(attr,i).getHex();
      teintes.set(attr,couleurs);
    }
    return teintes.get(attr);
  }
  function dessiner(me, cam, fantome, squelette, transparent = false) {
    const {position, normal, ao, hl, hb, rest, bd, mt} = me.geometry.attributes;
    const teintesObjet=me.material.vertexColors && me.geometry.attributes.color ? palette(me.geometry.attributes.color) : null;
    const indices = me.geometry.index.array, w = cv.width, h = cv.height;
    const mat = me.material, robe = mat.userData.u;
    const corps = !fantome && me.name === 'corps', muscles = corps && robe.uEcor.value;
    const teinte = fantome ? 0x37536e : (robe ? robe.uBody.value : mat.color).getHex();
    const points = corps ? robe.uPts.value.getHex() : 0;
    const jaune = !fantome && hl?.array, rouge = !fantome && hb?.array;
    const deuxFaces = !squelette && mat.side === THREE.DoubleSide;
    const r = teinte >> 16, g = (teinte >> 8) & 255, b = teinte & 255;
    // Garder les montants du filet lisibles sur une robe baie ou noire.
    const exposition = corps && !muscles ? 1 + .48 * (1 - smoothstep(r, 85, 200)) : 1;
    const oeil = !squelette && me.name === 'oeil3d';
    projection.multiplyMatrices(cam.matrixWorldInverse, me.matrixWorld);
    normale.getNormalMatrix(projection);
    projection.premultiply(cam.projectionMatrix);
    if (sommets.length < 5 * position.count) sommets = new Float32Array(5 * position.count);
    const s = sommets;
    for (let i = 0, j = 0; i < position.count; i++, j += 5) {
      v.fromBufferAttribute(position, i).applyMatrix4(projection);
      s[j] = (.5 + .5 * v.x) * w - .5;
      s[j + 1] = (.5 - .5 * v.y) * h - .5;
      s[j + 2] = v.z;
      v.fromBufferAttribute(normal, i).applyMatrix3(normale);
      if (!squelette) v.normalize();
      const lumiere = Math.max(0, -.38 * v.x + .68 * v.y + .62 * v.z);
      s[j + 3] = mat.isMeshBasicMaterial ? 1 :
        (.56 + .57 * lumiere) * (.56 + .44 * (ao ? ao.array[i] : 1));
      if (oeil) s[j + 4] = Math.max(0, -.23*v.x + .39*v.y + .89*v.z) ** 75;
      if (corps) s[j + 4] = muscles ? rest.getY(i) :
        extremites(rest.getX(i), rest.getY(i)) * robe.uPtsK.value;
    }

    // Coordonnées barycentriques par pixel, profondeur et éclairage interpolés.
    const pixels = image.data;
    for (let i = 0; i < indices.length; i += 3) {
      const ia = indices[i], ic = indices[i+1], id = indices[i+2];
      const a = 5 * ia, c = 5 * ic, d = 5 * id;
      const x = s[a], y = s[a+1], dx = s[c]-x, dy = s[c+1]-y, ex = s[d]-x, ey = s[d+1]-y;
      const det = dx * ey - dy * ex;
      if (deuxFaces ? Math.abs(det) < 1e-6 : det >= -1e-6) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(x, s[c], s[d])));
      const x1 = Math.min(w-1, Math.floor(Math.max(x, s[c], s[d])));
      const y0 = Math.max(0, Math.ceil(Math.min(y, s[c+1], s[d+1])));
      const y1 = Math.min(h-1, Math.floor(Math.max(y, s[c+1], s[d+1])));
      if (x1 < x0 || y1 < y0) continue;
      // Une zone peut couper le triangle. Interpoler les distances signées
      // avant de décider de la couleur, comme dans le shader des ateliers.
      const bon = jaune && (jaune[ia] > 0 || jaune[ic] > 0 || jaune[id] > 0);
      const faux = rouge && (rouge[ia] > 0 || rouge[ic] > 0 || rouge[id] > 0);
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const u = ((px-x) * ey - (py-y) * ex) / det;
          const t = ((py-y) * dx - (px-x) * dy) / det;
          if (u < 0 || t < 0 || u+t > 1) continue;
          const f = 1-u-t, p = py * w + px;
          const z = f*s[a+2] + u*s[c+2] + t*s[d+2];
          if (z < -1 || z >= profondeur[p]) continue;
          profondeur[p] = z;
          const l = f*s[a+3] + u*s[c+3] + t*s[d+3];
          let R = r, G = g, B = b;
          if (teintesObjet) {
            const c=teintesObjet[ia]; R=c>>16; G=(c>>8)&255; B=c&255;
          }
          if (faux && f*rouge[ia] + u*rouge[ic] + t*rouge[id] > 0) {
            R = 240; G = 55; B = 42;
          } else if (bon && f*jaune[ia] + u*jaune[ic] + t*jaune[id] > 0) {
            R = 255; G = 192; B = 0;
          } else if (muscles) {
            const bord = f*bd.array[ia] + u*bd.array[ic] + t*bd.array[id];
            const nuance = f*mt.array[ia] + u*mt.array[ic] + t*mt.array[id];
            const y = f*s[a+4] + u*s[c+4] + t*s[d+4];
            const muscle = bord < -.5 ? 1 : smoothstep(bord, .035, .075);
            const k = muscle * smoothstep(y, .56, .68);
            R = 228 + k * (bord < -.5 ? -50 : -69 + 48*nuance);
            G = 212 + k * (bord < -.5 ? -61 : -150 + 44*nuance);
            B = 190 + k * (bord < -.5 ? -60 : -135 + 39*nuance);
          } else if (corps) {
            const k = f*s[a+4] + u*s[c+4] + t*s[d+4];
            R = (1-k)*r*exposition + k*(points >> 16);
            G = (1-k)*g*exposition + k*((points >> 8) & 255);
            B = (1-k)*b*exposition + k*(points & 255);
          } else if (oeil) {
            const reflet = 200 * (f*s[a+4] + u*s[c+4] + t*s[d+4]);
            R += reflet; G += reflet; B += reflet;
          }
          const j = p * 4;
          if (transparent && arriere[j+3]) {
            const k = mat.opacity;
            pixels[j] = k*l*R + (1-k)*arriere[j];
            pixels[j+1] = k*l*G + (1-k)*arriere[j+1];
            pixels[j+2] = k*l*B + (1-k)*arriere[j+2];
            pixels[j+3] = 255;
          } else {
            pixels[j] = l*R; pixels[j+1] = l*G; pixels[j+2] = l*B;
            pixels[j+3] = fantome ? 65 : transparent ? mat.opacity * 255 : 255;
          }
        }
      }
    }
  }

  function render(gr, cam, scn = 'squelette', fils) {
    if (!image) return;
    const squelette = scn === 'squelette';
    const groupes = squelette ? [gr.cheval, gr.squelette] : Object.values(gr);
    if (scn === 'aplombs' && fils) groupes.push(fils);
    fond.fill(0);
    profondeur.fill(1);
    let queue;
    for (const groupe of groupes) {
      if (!groupe?.visible) continue;
      // Seuls les os passent toujours devant la silhouette. Les équipements
      // et les fils à plomb partagent le tampon de profondeur du cheval.
      if (groupe === gr.squelette) profondeur.fill(1);
      groupe.updateMatrixWorld();
      for (const me of groupe.children) {
        if (!me.visible || !me.isMesh) continue;
        if (scn === 'aplombs' && me.name === 'queue' && me.material.opacity < 1) queue = me;
        else dessiner(me, cam, squelette && groupe === gr.cheval, squelette);
      }
    }
    // Vue arrière des aplombs. Une seule couche par pixel, même lorsque
    // plusieurs mèches se superposent devant les postérieurs.
    if (queue) {
      arriere ??= new Uint8ClampedArray(image.data.length);
      arriere.set(image.data);
      dessiner(queue, cam, false, false, true);
    }
    ctx.putImageData(image, 0, 0);
  }
  return { setSize, render };
}

// Le décor lointain est un panorama Cycles. La piste, les barrières et le cheval
// restent des objets 3D. Aucune géométrie des bâtiments à charger sur le téléphone.
function decorHaras(THREE, col, maj) {
  const globe = new THREE.SphereGeometry(108, 48, 24);
  const u = {jour: {value:1}, pret:{value:0}, haras:{value:null},
    a:{value:col('--ciel')}, b:{value:col('--horizon')}, fond:{value:col('--studio')}};
  const vertexShader = `
    varying vec3 direction;
    void main() {
      direction = position;
      vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
      gl_Position = clip.xyww;
    }`;
  const ciel = new THREE.Mesh(globe, new THREE.ShaderMaterial({
    uniforms:u, vertexShader, depthWrite:false, side:THREE.BackSide,
    fragmentShader:`
    varying vec3 direction;
    uniform sampler2D haras;
    uniform float jour, pret;
    uniform vec3 a,b;
    void main(){
      vec3 d=normalize(direction);
      float lon=atan(d.x,-d.z)*.15915494+.546;
      float lat=asin(clamp(d.y,-1.,1.));
      vec3 base=mix(b,a,smoothstep(-.02,.37,lat));
      float v=((lat+.035)*2.1+.055)/.835;
      // Corriger la dérivée de la longitude au passage de -pi à +pi.
      vec2 uv=vec2(lon,clamp(v,.001,.999));
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5);
      vec3 parc=textureGrad(haras,uv,dx,dy).rgb;
      parc=mix(parc,vec3(.69,.78,.88),.12);
      parc=mix(parc*vec3(.11,.18,.36),parc,jour);
      float f=pret*smoothstep(-.06,.04,v)*(1.-smoothstep(.75,1.,v));
      gl_FragColor=vec4(mix(base,parc,f),1.);
      #include <colorspace_fragment>
    }`
  }));
  ciel.frustumCulled = false;
  const studio = new THREE.Mesh(globe, new THREE.ShaderMaterial({
    uniforms:u, depthWrite:false, side:THREE.BackSide,
    vertexShader:`
      varying vec2 uvCadre;
      void main(){
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=clip.xyww;
        uvCadre=clip.xy;
      }`,
    fragmentShader:`
      varying vec2 uvCadre;
      uniform vec3 fond;
      void main(){
        vec2 p=uvCadre*gl_FragCoord.w-vec2(-.12,.24);
        float l=exp(-dot(p,p)*.93);
        gl_FragColor=vec4(fond*(.84+.37*l)+vec3(.045,.042,.032)*l,1.);
        #include <colorspace_fragment>
      }`
  }));
  studio.frustumCulled = false;
  let demande = false;
  function charger(){
    if (demande) return;
    demande = true;
    new THREE.TextureLoader().load('img/haras.webp', t=>{
      t.colorSpace=THREE.SRGBColorSpace;
      t.wrapS=THREE.RepeatWrapping;
      u.haras.value=t; u.pret.value=1; maj();
    },undefined,()=>{ demande=false; });
  }
  function teindre(nuit){
    u.jour.value=nuit?0:1;
    u.fond.value.copy(col('--studio'));
    u.a.value.copy(col('--ciel')); u.b.value.copy(col('--horizon'));
  }
  return {ciel,studio,charger,teindre};
}

// ====================================================================== MOTEUR 3D
// Transformation du cheval en mouvement : cisaillement du membre, puis flexion du genou ou du jarret, puis du boulet
const DYN = `attribute vec3 rest; uniform float uTime, uIdle, uDyn, uQueue; uniform vec3 uL[4]; uniform vec3 uBob; uniform vec2 uPli, uLat;
vec2 r2(vec2 p, vec2 c, float a){ float s=sin(a),k=cos(a); p-=c; return vec2(k*p.x-s*p.y,s*p.x+k*p.y)+c; }
// ligne du dessus pliée dans le plan horizontal : courbure du tronc puis de l'encolure ; renvoie x, z et le cap
vec3 courbe(float x){ float k=abs(uPli.x)<1e-3?1e-3:uPli.x, n=abs(uPli.y)<1e-3?1e-3:uPli.y, a=clamp(x,-.62,.62), b=clamp(x-.62,0.,.42), t=k*a, u=t+n*b;
  vec2 c=vec2(sin(t)/k,-(1.-cos(t))/k)+min(x+.62,0.)*vec2(cos(t),-sin(t))+vec2((sin(u)-sin(t))/n,(cos(u)-cos(t))/n)+max(x-1.04,0.)*vec2(cos(u),-sin(u)); return vec3(c,u); }
void dynP(inout vec3 p){ vec3 r=rest;
  if(uDyn>.5){ p=r; bool F=r.x>0.; int i=(F?0:2)+(r.z>0.?1:0); vec3 L=uL[i]; vec2 J2=F?vec2(.505,.50):vec2(-.738,.60), J3=F?vec2(.500,.238):vec2(-.726,.240);
    float y0=F?1.02:1.24, m=F?smoothstep(.24,.40,r.x)*(1.-smoothstep(.72,.90,r.x)):1.-smoothstep(-.44,-.20,r.x); m*=step(-.80,r.x)+(r.y<.8?1.:0.); m=min(m,1.); if(uQueue>.5)m=0.;
    float w1=m*(1.-smoothstep(y0-.20,y0+.10,r.y)), w2=m*(1.-smoothstep(J2.y-.05,J2.y+.06,r.y)), w3=m*(1.-smoothstep(J3.y-.025,J3.y+.035,r.y));
    p.xy=r2(p.xy,J3,L.z*w3); p.xy=r2(p.xy,J2,L.y*w2); float av=L.x*max(y0-r.y,0.)*w1; p.x+=av; p.z+=av*(F?uLat.x:uLat.y);
    float b=smoothstep(0.,1.05,r.y); p.y+=uBob.x*b; p.xy=mix(p.xy,r2(p.xy,vec2(0.,1.1),uBob.y),b); float h=smoothstep(.55,1.0,r.x)*smoothstep(1.15,1.5,r.y); p.xy=r2(p.xy,vec2(.60,1.45),uBob.z*h);
    if(abs(uPli.x)+abs(uPli.y)>1e-3){ vec3 c=courbe(r.x); float s=sin(c.z),k=cos(c.z); p.xz=c.xy+(p.x-r.x)*vec2(k,-s)+p.z*vec2(s,k); } }
  if(uIdle>.5){ if(uQueue>.5&&uQueue<1.5){ float k=(1.-smoothstep(.55,1.38,r.y)); p.z+=k*k*(.075*sin(uTime*1.25+r.y*1.6)+.03*sin(uTime*2.3+r.y*3.)); p.x+=k*.018*sin(uTime*.9); }
    float br=(1.-smoothstep(.0,.45,abs(r.x-.02)))*smoothstep(.8,1.0,r.y)*(1.-smoothstep(1.35,1.5,r.y)); p.z+=sign(r.z)*br*.0045*sin(uTime*1.5); }
}
void dynN(inout vec3 n){ if(uDyn>.5){ vec3 r=rest; if(uQueue<.5&&r.y<1.34){ bool F=r.x>0.; int i=(F?0:2)+(r.z>0.?1:0); vec3 L=uL[i]; float a=L.y*(1.-smoothstep(F?.45:.55,F?.56:.66,r.y))+L.z*(1.-smoothstep(.213,.273,r.y)); float s=sin(a),k=cos(a); n.xy=vec2(k*n.x-s*n.y,s*n.x+k*n.y); }
  if(abs(uPli.x)+abs(uPli.y)>1e-3){ float t=courbe(r.x).z,s=sin(t),k=cos(t); n.xz=n.x*vec2(k,-s)+n.z*vec2(s,k); } } }`;
const HU = [Math.cos(HAng), Math.sin(HAng)], HSc = 1.06;
const tete2 = (u, v, w) => [HX[0] + HSc * (HU[0] * u - HU[1] * v), HX[1] + HSc * (HU[1] * u + HU[0] * v), w * HSc];
const FICHIERS = { cheval: 671, selle: 307, filet: 80, licol: 67, protections: 146, pied: 640, outils: 620, squelette: 1004, mors: 663, bride: 141, enren: 317, bandes: 774 };

function creerScene(THREE, OrbitControls, surProgres) {
  window.THREE = THREE;
  const cv = document.createElement('canvas'); cv.className = 'vue3d'; cv.tabIndex = -1;
  let R3 = null, secours = null, cran = 0;
  try {
    R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    if (!/webgl/i.test(e.message)) throw e;
    secours = renduOs(cv, THREE);
    cran = 2;
  }
  if (R3) {
    R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
    R3.shadowMap.autoUpdate = false; R3.toneMapping = THREE.NeutralToneMapping;
    const g = R3.getContext(), x = g.getExtension('WEBGL_debug_renderer_info');
    if (/swiftshader|llvmpipe|software|basic render/i.test(String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)))) {
      cran = 2; R3.setPixelRatio(1);
    }
  }
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 220), ctl = new OrbitControls(cam, cv);
  Object.assign(ctl, { enableDamping: true, dampingFactor: .09, enablePan: false, rotateSpeed: .75, minPolarAngle: .12, maxPolarAngle: Math.PI * .62 });
  const hemi = new THREE.HemisphereLight('#fff', '#b99c74', 1.7), sol = new THREE.DirectionalLight('#fff1d8', 2.7), rim = new THREE.DirectionalLight('#cfe4ff', .8);
  sol.position.set(2.4, 4.4, -3.6); sol.castShadow = true; sol.shadow.mapSize.set(cran === 2 ? 512 : 1024, cran === 2 ? 512 : 1024); Object.assign(sol.shadow.camera, { left: -2.1, right: 2.1, top: 2.5, bottom: -1.8, near: .5, far: 13 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .014; rim.position.set(-3, 2.4, 3.2); rim.intensity=1.28; S.add(hemi, sol, rim);
  // --- reflets pour le métal et le cuir
  if (R3) { const es = new THREE.Scene(); es.background = new THREE.Color('#9fb4c4'); const b = (c, i, s, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(...p); es.add(m); };
    b('#ffffff', 5, [6, .2, 6], [0, 6, 0]); b('#fff0d8', 7, [.2, 3, 4], [5, 2, -3]); b('#d9bf93', .7, [14, .2, 14], [0, -4, 0]); b('#cfe4ff', 3, [4, 3, .2], [-3, 2, 6]); const pg = new THREE.PMREMGenerator(R3); S.environment = pg.fromScene(es, .03).texture; S.environmentIntensity = .32; pg.dispose(); }
  const sonde = document.createElement('i'); sonde.hidden = true; document.body.append(sonde); const css = n => { sonde.style.color = `var(${n})`; return getComputedStyle(sonde).color || '#888'; }, col = n => new THREE.Color(css(n));
  const uni = { uTime: { value: 0 }, uIdle: { value: 0 }, uDyn: { value: 0 }, uL: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uBob: { value: new THREE.Vector3() }, uPli: { value: new THREE.Vector2() }, uLat: { value: new THREE.Vector2() } };
  const HL = { value: new THREE.Color('#ffd02e') }, HB = { value: new THREE.Color('#e23a30') };
  let sale = true, ombre = true; const maj = () => { sale = true; }, majOmbre = () => { ombre = sale = true; };

  // ---------- matériaux
  function brancher(m, queue) { const f = m.onBeforeCompile; const q = { value: +queue || 0 };
    m.onBeforeCompile = s => { f && f(s); Object.assign(s.uniforms, uni, { uQueue: q }); s.vertexShader = s.vertexShader.replace('attribute vec3 rest;', '').replace('#include <common>', '#include <common>\n' + DYN).replace('#include <begin_vertex>', '#include <begin_vertex>\ndynP(transformed);').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\ndynN(objectNormal);'); };
    m.customProgramCacheKey = () => 'dyn' + m.type + (m.userData.k || ''); return m; }
  const profondeur = queue => brancher(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), queue);
  function robeMat(crin, queue) { const m = coatMaterial(crin); m.userData.u.uHl = HL; m.userData.u.uHb = HB; m.userData.k = 'robe'; return brancher(m, queue); }
  // cuir, tissu, métal, corne : même système de surbrillance que la robe
  function mat(c, r = .6, metal = 0, env = 1, tissu = false) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal, envMapIntensity: env, side: THREE.DoubleSide }); m.userData.k = 'mat';
    m.onBeforeCompile = s => { s.uniforms.uHl = HL; s.uniforms.uHb = HB; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao, hl, hb; varying float vAo, vHl, vHb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;vHl=hl;vHb=hb;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo,vHl,vHb; uniform vec3 uHl,uHb; float gH,gB;').replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb*=mix(vec3(.38),vec3(1.),vAo); float fh=fwidth(vHl)*.8+1e-5, fb=fwidth(vHb)*.8+1e-5; gH=smoothstep(-fh,fh,vHl); gB=smoothstep(-fb,fb,vHb); diffuseColor.rgb=mix(diffuseColor.rgb,uHl*(.62+.38*vAo),gH*.92); diffuseColor.rgb=mix(diffuseColor.rgb,uHb*(.62+.38*vAo),gB*.92);`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(gH,gB);'); };
    if (tissu) {
      // Matelassage en losanges. Les points suivent la surface au repos.
      const appliquer=m.onBeforeCompile;
      m.onBeforeCompile=s=>{
        appliquer(s);
        s.vertexShader='varying vec3 vTissu;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTissu=position;');
        s.fragmentShader='varying vec3 vTissu;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>', `
          vec2 uvT=vec2(vTissu.x,vTissu.y-.4*abs(vTissu.z))*16.;
          vec2 trame=vec2(uvT.x+uvT.y,uvT.x-uvT.y);
          vec2 d=abs(fract(trame)-.5);
          float maille=min(d.x,d.y);
          float largeur=.025+length(fwidth(trame))*.4;
          float couture=1.-smoothstep(.0,largeur,maille);
          diffuseColor.rgb*=1.-.24*couture+.08*maille;
          #include <roughnessmap_fragment>
        `);
      };
      m.userData.k='matelasse';
    }
    m.customProgramCacheKey = () => m.userData.k; return m; }
  const CUIR = { tapis: ['#d9a21b', .95], panneau: ['#3a2417', .75], 'faux-quartier': ['#54301b', .6], taquet: ['#4a2a18', .6], sanglons: ['#3b2214', .6], quartier: ['#6b3c20', .5], 'petit-quartier': ['#74431f', .48], siege: ['#7a4722', .45], etriviere: ['#4d2c18', .6], plancher: ['#2a2a2c', .9], sangle: ['#46291a', .7],
    guetre: ['#1f2a44', .7], 'guetre-sangles': ['#35425f', .8], 'protege-boulet': ['#1f2a44', .7], 'protege-boulet-sangle': ['#35425f', .8], cloche: ['#1c2438', .75], transport: ['#22428f', .85], 'transport-sangles': ['#e9edf6', .8], 'bande-repos': ['#2450c4', .9], 'bande-travail': ['#c3203c', .92], 'b-tetiere': ['#33201a', .5], 'b-frontal': ['#33201a', .5], 'b-muserolle': ['#33201a', .5], 'b-sous-gorge': ['#33201a', .55], 'b-montant-bride': ['#4a2a1c', .5], 'b-montant-filet': ['#7a4a2c', .5], 'b-renes-filet': ['#7a4a2c', .6], 'b-renes-bride': ['#33201a', .5], 'l-longe': ['#d8342c', .9],
    paroi: ['#6f5f4e', .5], 'ligne-blanche': ['#f0e4c6', .7], sole: ['#bfae92', .8], fourchette: ['#80705f', .85], barres: ['#9a8870', .7], glomes: ['#5a463a', .8], couronne: ['#9b7558', .8], paturon: ['#5b301b', .8] };
  const METAL = new Set(['couteau', 'etrier', 'boucles', 'mors', 'boucles-filet', 'l-anneaux', 'l-anneau-longe', 'l-mousqueton', 'clous']);
  const matPour = r => r.nom === 'tapis' ? mat('#d9a21b', .89, 0, 1, true) : TEINTE_OS[r.nom] ? mat(TEINTE_OS[r.nom], .72) : METAL.has(r.nom) || r.mat === 'metal' ? mat('#d8dce0', .24, 1, 3) : r.nom === 'fer' ? mat('#8d9298', .4, .9, 2.4) : r.nom.startsWith('l-') ? mat('#d8342c', .9) : r.col ? mat(r.col, .7) : CUIR[r.nom] ? mat(...CUIR[r.nom]) : mat('#5a3320', .55);

  // ---------- chargement
  const cache = {}, recu = {};
  async function lire(nom) {
    const rep = await fetch('modeles/' + nom + '.json'); if (!rep.ok) throw new Error(nom); const rd = rep.body && rep.body.getReader ? rep.body.getReader() : null; if (!rd) return rep.json();
    const mor = []; let n = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; mor.push(value); n += value.length; recu[nom] = n / 1024; surProgres(prog()); }
    recu[nom] = FICHIERS[nom]; const t = new Uint8Array(n); let o = 0; for (const m of mor) { t.set(m, o); o += m.length; } return JSON.parse(new TextDecoder().decode(t));
  }
  const attendus = new Set(), prog = () => { let a = 0, b = 0; for (const k of attendus) { a += Math.min(recu[k] || 0, FICHIERS[k]); b += FICHIERS[k]; } return b ? a / b : 1; };
  const M = {};                        // maillages par nom
  const gr = {};                       // groupes
  const add = (g, nom, geom, m, o = {}) => { const me = new THREE.Mesh(geom, m); me.name = nom; me.castShadow = o.ombre !== false; me.receiveShadow = true; me.userData = { nom, ...o }; g.add(me); (M[nom] = M[nom] || []).push(me); return me; };
  const attrs = (g, v = 1) => { const n = g.attributes.position.count; if (!g.attributes.rest) g.setAttribute('rest', g.attributes.position.clone()); if (!g.attributes.ao) g.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(n).fill(v), 1)); for (const k of ['hl', 'hb']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n).fill(-1), 1)); return g; };

  // ---------- cheval : zones, sabots, yeux
  const ZN = Object.keys(Zn), FAM = { m: ZN.map((z, i) => i).filter(i => ZN[i].startsWith('m-')), c: ZN.map((z, i) => i).filter(i => !ZN[i].startsWith('m-')) }, fam = () => scn === 'muscles' ? FAM.m : FAM.c; let DZ = null, corps = null, matCorps = [], matCrins = [], matSabot = [], matOeil;
  function dist(z, x, y, w) { return dSem(Zn[z], x, y, w); }
  function dSem(sem, x, y, w) { let best = 1e9; w = Math.abs(w); for (const s of sem) { let u, v, d, r; if (s[0] === 'h') { const qx = (x - HX[0]) / HSc, qy = (y - HX[1]) / HSc; u = qx * HU[0] + qy * HU[1] - s[1]; v = -qx * HU[1] + qy * HU[0] - s[2]; d = w / HSc - s[3]; r = [s[4], s[5], s[6]]; }
    else { const a = (s[6] || 0) * Math.PI / 180, c = Math.cos(a), k = Math.sin(a), dx = x - s[0], dy = y - s[1]; u = dx * c + dy * k; v = -dx * k + dy * c; d = w - s[2]; r = [s[3], s[4], s[5]]; }
    const q = Math.sqrt((u / r[0]) ** 2 + (v / r[1]) ** 2 + (d / r[2]) ** 2); if (q < best) best = q; } return best; }
  const zoneDe = (x, y, z) => { let b = null, d = 1e9; for (const j of fam()) { const k = ZN[j], q = dist(k, x, y, z); if (q < d) { d = q; b = k; } } return [b, d]; };
  function sabotGeo(cx, z) { const NR = 10, NS = 48, P = [], I = []; for (let r = 0; r <= NR; r++) { const t = r / NR; for (let s = 0; s <= NS; s++) { const a = s / NS * Math.PI * 2, c = Math.cos(a), si = Math.sin(a), heel = cx - .030 - .030 * t, toe = cx + .110 - .062 * t, xc = cx + .030 - .036 * t, w = .0635 - .0115 * t; P.push(c > 0 ? xc + (toe - xc) * c : xc - (xc - heel) * Math.pow(-c, .62), t * (.060 + .050 * (c + 1) / 2) + .0015, z + w * si * (c < 0 ? 1 - .18 * c * c : 1)); } }
    for (let r = 0; r < NR; r++)for (let s = 0; s < NS; s++) { const a = r * (NS + 1) + s, b = a + NS + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  function poser(g) { attrs(g); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + pose(p.getX(i), p.getY(i), p.getZ(i))); p.needsUpdate = true; return g; }
  async function chargerCheval() { const recs = await lire('cheval'), g = gr.cheval = new THREE.Group();
    for (const r of recs) { const q = r.nom === 'queue', crin = r.nom !== 'corps', m = robeMat(crin, q); (crin ? matCrins : matCorps).push(m); const b = geo(r, true); for (const k of ['bd', 'mt']) b.setAttribute(k, new THREE.BufferAttribute(new Float32Array(b.attributes.position.count).fill(1), 1)); const me = add(g, r.nom, b, m); me.customDepthMaterial = profondeur(q); if (!crin) corps = me; }
    const rs = corps.geometry.attributes.rest.array, n = corps.geometry.attributes.rest.count, h = n / 2; DZ = new Float32Array(h * ZN.length); for (let i = 0; i < h; i++)for (let k = 0; k < ZN.length; k++)DZ[i * ZN.length + k] = dist(ZN[k], rs[i * 3], rs[i * 3 + 1], rs[i * 3 + 2]);
    { const bd = corps.geometry.attributes.bd.array, mt = corps.geometry.attributes.mt.array, z0 = ZN.indexOf('m-0'); for (let i = 0; i < h; i++) { let u = 1e9, v = 1e9, z = -1; for (const j of FAM.m) { const d = DZ[i * ZN.length + j]; if (d < u) { v = u; u = d; z = j; } else if (d < v) v = d; } bd[i] = bd[i + h] = z === z0 ? -1 : (v - u) / Math.max(.6, u + v); mt[i] = mt[i + h] = (z * 7 % 11) / 10; } }
    [[.556, -1, 'sabotA'], [.556, 1, 'sabotA'], [-.672, -1, 'sabotP'], [-.672, 1, 'sabotP']].forEach(([x, s, nm], i) => { const m = brancher(mat('#4b4037', .45)); m.customProgramCacheKey = () => 'sabot'; matSabot.push(m); add(g, nm, poser(sabotGeo(x, s * (x > 0 ? .133 : .138))), m, { i }).customDepthMaterial = profondeur(); });
    matOeil = brancher(new THREE.MeshPhysicalMaterial({ color: '#160c08', roughness: .1, clearcoat: 1 })); for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.0245, 24, 16), p = tete2(.180, .0005, .0775 * s); e.translate(...p); const c = new Float32Array(e.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3)c.set(p, i); e.setAttribute('rest', new THREE.BufferAttribute(e.attributes.position.array.slice(), 3)); add(g, 'oeil3d', e, matOeil, { ombre: false }); }
    const petit = (nm, x, y, z, r, c) => { const e = new THREE.SphereGeometry(1, 16, 12); e.scale(...r); e.translate(x, y, z); const m = brancher(mat(c, .9)); m.customProgramCacheKey = () => 'sabot'; add(g, nm, poser(e), m, { ombre: false }); return m; };
    for (const s of [-1, 1]) { petit('chataigne', .492, .605, s * .0915, [.013, .027, .008], '#6b5d52'); petit('chataigne', -.757, .515, s * .1155, [.011, .023, .008], '#6b5d52'); matFanon.push(petit('fanonA', .449, .212, s * .133, [.014, .030, .020], '#120e0c'), petit('fanonP', -.779, .212, s * .138, [.014, .030, .020], '#120e0c')); }
    S.add(g); return g; }
  const matFanon = [];
  async function chargerPieces(nom) { const recs = await lire(nom), g = gr[nom] = new THREE.Group(); for (const r of recs) { const b = geo(r, ['selle', 'protections', 'filet', 'licol', 'squelette', 'bride', 'enren', 'bandes'].includes(nom)); b.setAttribute('base', b.attributes.position.clone()); const h = nom === 'selle' || nom === 'filet', me = add(g, r.nom, b, h ? brancher(matPour(r), 2) : matPour(r)); if (h) me.customDepthMaterial = profondeur(2); } S.add(g); return g; }
  async function chargerOutils() { const recs = await lire('outils'), g = gr.outils = new THREE.Group(), pos = { etrille: [-1, -1], bouchon: [0, -1], 'brosse-douce': [1, -1], 'cure-pied': [-1, 0], eponge: [0, 0], peigne: [1, 0], epoussette: [-1, 1], graisse: [0, 1], 'couteau-chaleur': [1, 1] };
    for (const r of recs) { const k = r.nom.split('/')[0], b = geo(r); const me = add(g, k, b, matPour(r)); me.position.set(pos[k][0] * .235, 0, pos[k][1] * .215); } g.scale.setScalar(4); S.add(g); return g; }
  async function chargerMors() { const recs = await lire('mors'), g = gr.mors = new THREE.Group(), pos = { 'mo-anneaux': [-1, 1], 'mo-olives': [0, 1], 'mo-double': [1, 1], 'mo-verdun': [-1, .16], 'mo-baucher': [0, .16], 'mo-aiguilles': [1, .16], 'mo-pelham': [-1, -.86], 'mo-bride': [0, -.86], 'mo-releveur': [1, -.86] };
    for (const r of recs) { const b = geo(r); const me = add(g, r.nom, b, matPour(r)); me.position.set(pos[r.nom][0] * -.300, 0, pos[r.nom][1] * .205); } g.scale.setScalar(4); S.add(g); return g; }
  async function chargerObstacles() { const g = gr.obstacles = new THREE.Group(), O = obstaclesGeo(THREE); for (const id in O) { const m = mat('#fff', .78); m.vertexColors = true; add(g, id, attrs(O[id]), m); } S.add(g); return g; }
  async function chargerPied() { const g = await chargerPieces('pied'); g.scale.setScalar(8.5); return g; }
  const CH = { cheval: chargerCheval, pied: chargerPied, outils: chargerOutils, mors: chargerMors, obstacles: chargerObstacles }; const besoin = nom => cache[nom] || (attendus.add(nom), cache[nom] = (CH[nom] ? CH[nom]() : chargerPieces(nom)).then(g => { g.visible = false; return g; }, e => { delete cache[nom]; attendus.delete(nom); throw e; }));

  // ---------- décors
  const teintes = []; const teinte = (c, m) => { teintes.push([c, m]); m.color.copy(col(c)); return m; };
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const police = "800 150px 'Sofia Sans Condensed', 'Arial Narrow', sans-serif";
  const panneau = l => tex(192, 192, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.fill(); g.lineWidth = 8; g.strokeStyle = '#16244d'; g.stroke(); g.fillStyle = '#16244d'; g.font = police; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, w / 2, h / 2 + 10); });
  const paysage = decorHaras(THREE, col, maj), ciel = paysage.ciel;
  // Grain de sable et petites irrégularités, partagés entre les différentes carrières.
  let grain;
  function solSable(l, p) {
    if (!grain) {
      grain = tex(384,384,(g,w,h)=>{
        let s=43;
        const rnd=()=> (s = s * 16807 % 2147483647) / 2147483647;
        const a=g.createImageData(w,h);
        for(let i=0;i<a.data.length;i+=4) {
          const k=233+22*rnd()-32*Math.pow(rnd(),6);
          a.data[i]=k; a.data[i+1]=k; a.data[i+2]=k; a.data[i+3]=255;
        }
        g.putImageData(a,0,0);
        for(let i=0;i<2000;i++){
          g.fillStyle=i%2?'#a2815d24':'#ffffff41';g.beginPath();
          g.ellipse(w*rnd(),h*rnd(),1.1+3*rnd(),.5+rnd(),rnd()*3,0,Math.PI*2);g.fill();
        }
      });
      grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
    }
    const geo=new THREE.PlaneGeometry(l,p), uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*l/2.5,uv.getY(i)*p/2.5);
    const m=new THREE.Mesh(geo,teinte('--sable',new THREE.MeshStandardMaterial({map:grain,roughness:.96})));
    m.rotation.x=-Math.PI/2; m.receiveShadow=true; return m;
  }
  function dehors() { const g = new THREE.Group(); g.add(ciel);
    const herbe = new THREE.Mesh(new THREE.CircleGeometry(108, 64), teinte('--herbe', new THREE.MeshLambertMaterial())); herbe.rotation.x = -Math.PI / 2; herbe.position.y = -.03; g.add(herbe);
    const sable=solSable(30,30); sable.position.z=-4; g.add(sable);
    const blanc = teinte('--lice', new THREE.MeshStandardMaterial({ roughness: .7 })), Lx = 15, z0 = -19, z1 = 11, po = []; for (let x = -Lx; x <= Lx + .1; x += 2.5)po.push([x, z0], [x, z1]); for (let z = z0 + 2.4; z < z1; z += 2.4)po.push([-Lx, z], [Lx, z]);
    const pt = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, 1.35, .13), blanc, po.length), m4 = new THREE.Matrix4(); po.forEach((p, i) => { m4.setPosition(p[0], .67, p[1]); pt.setMatrixAt(i, m4); }); g.add(pt);
    for (const y of [.62, 1.18]) for (const [w, d, x, z] of [[Lx * 2, .07, 0, z0], [Lx * 2, .07, 0, z1], [.07, z1 - z0, -Lx, (z0 + z1) / 2], [.07, z1 - z0, Lx, (z0 + z1) / 2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, .13, d), blanc); b.position.set(x, y, z); g.add(b); }
    // Ombre de contact sous le ventre et les sabots.
    const ombre = new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,
      map:tex(96,96,(ctx,w)=>{
        const grad=ctx.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
        grad.addColorStop(0,'rgba(49,25,11,.58)'); grad.addColorStop(1,'rgba(49,25,11,0)');
        ctx.fillStyle=grad;ctx.fillRect(0,0,w,w);
      })});
    const ombres=new THREE.Group();
    for(const [x,z,l,p] of [[-.08,0,2.4,.95],[.58,-.13,.37,.31],[.45,.13,.37,.31],[-.65,-.14,.37,.31],[-.5,.14,.37,.31]]){
      const o=new THREE.Mesh(new THREE.PlaneGeometry(l,p),ombre);
      o.rotation.x=-Math.PI/2; o.position.set(x,.004,z); ombres.add(o);
    }
    g.add(ombres); g.userData.ombres=ombres;
    S.add(g); return g; }
  const deco = {};
  function studio() { const g = new THREE.Group(), o = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.ShadowMaterial({ opacity: .20 })); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; g.add(o, paysage.studio); S.add(g); return g; }
  function chevalet() { const g = new THREE.Group(), b = teinte('--bois', new THREE.MeshStandardMaterial({ roughness: .8 })), c = (r, l, p, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 24), b); m.position.set(...p); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; g.add(m); }; c(.155, .52, [.08, 1.335, 0], 0, Math.PI / 2); for (const x of [-.10, .26]) for (const s of [-1, 1]) c(.022, 1.34, [x, .64, s * .20], s * -.27, 0); c(.016, .40, [.08, .42, .255], 0, Math.PI / 2); c(.016, .40, [.08, .42, -.255], 0, Math.PI / 2); S.add(g); return g; }
  function table() { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(3.86, .06, 3.02), teinte('--feutre', new THREE.MeshStandardMaterial({ roughness: .95 }))), b = new THREE.Mesh(new THREE.BoxGeometry(4.06, .05, 3.22), teinte('--bois', new THREE.MeshStandardMaterial({ roughness: .7 }))); m.position.set(0, -.03, .02); b.position.set(0, -.045, .02); m.receiveShadow = b.receiveShadow = true; g.add(m, b); S.add(g); return g; }
  // ---------- piste pour le travail de côté : pare-bottes à droite, traces des pieds au sol
  let trace = null; function piste() { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), teinte('--sable', new THREE.MeshStandardMaterial({ roughness: 1 }))); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; g.add(s); const lb = teinte('--lice', new THREE.MeshStandardMaterial({ roughness: .7 })), pb = new THREE.Mesh(new THREE.BoxGeometry(30, .62, .06), lb); pb.position.set(0, .31, .98); pb.castShadow = true; g.add(pb);
    const po = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .8, .12), teinte('--bois', new THREE.MeshStandardMaterial({ roughness: .8 })), 14); po.position.z = 1.06; po.frustumCulled = false; g.add(po);
    const f = new THREE.RingGeometry(.042, .070, 20, 1, -.95, Math.PI + 1.9); f.rotateX(-Math.PI / 2); f.rotateY(-Math.PI / 2); const pr = new THREE.InstancedMesh(f, new THREE.MeshBasicMaterial({ color: '#fff' }), 32); pr.position.y = .012; pr.frustumCulled = false; g.add(pr); const li = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, .05), teinte('--trait', new THREE.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = .004; const h = new THREE.Group(); h.add(m); m.position.x = -3.4; g.add(h); return h; });
    trace = { po, pr, li, cA: new THREE.Color('#ffd02e'), cP: new THREE.Color('#2450c4') }; S.add(g); return g; }
  // ---------- carrière
  const boards = {}; let ruban = null, ligne = null;
  function carriere() { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), teinte('--herbe', new THREE.MeshLambertMaterial())); h.rotation.x = -Math.PI / 2; h.position.y = -.05; g.add(h);
    const s = solSable(20.6,40.6); g.add(s); const b = teinte('--lice', new THREE.MeshStandardMaterial({ roughness: .7 }));
    for (const [w, d, x, z] of [[20.6, .18, 0, -20.3], [8.6, .18, -6, 20.3], [8.6, .18, 6, 20.3], [.18, 40.6, -10.3, 0], [.18, 40.6, 10.3, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .5, d), b); m.position.set(x, .25, z); g.add(m); }
    const mi = new THREE.Mesh(new THREE.PlaneGeometry(.07, 39), teinte('--trait', new THREE.MeshBasicMaterial({ transparent: true, opacity: .35 }))); mi.rotation.x = -Math.PI / 2; mi.position.y = .01; g.add(mi);
    for (const l in LETTRES) { const [x, z] = LETTRES[l], sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: panneau(l), depthTest: false })); sp.scale.setScalar(2.7); sp.position.set(x * 1.21, 1.1, z * 1.09 + (z === 20 ? .4 : 0)); sp.userData = { l, plein: sp.material.map, vide: panneau('?') }; g.add(sp); boards[l] = sp; }
    S.add(g); return g; }
  function tracer(pts) { if (ruban) { gr.arene.remove(ruban); ruban.geometry.dispose(); ruban.material.dispose(); ruban = null; } ligne = null; if (!pts) return maj(); // rééchantillonne puis fabrique un ruban plat
    const L = [0]; for (let i = 1; i < pts.length; i++)L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1], n = Math.ceil(tot / .3), q = []; let j = 1; for (let i = 0; i <= n; i++) { const d = tot * i / n; while (j < L.length - 1 && L[j] < d) j++; const k = (d - L[j - 1]) / (L[j] - L[j - 1] || 1); q.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k]); }
    const lis = q.map((p, i) => { let x = 0, z = 0, c = 0; for (let k = -3; k <= 3; k++) { const r = q[Math.min(Math.max(i + k, 0), q.length - 1)]; x += r[0]; z += r[1]; c++; } return [x / c, z / c]; }); lis[0] = q[0]; lis[lis.length - 1] = q[q.length - 1];
    const P = [], I = []; lis.forEach((p, i) => { const a = lis[Math.max(i - 1, 0)], b = lis[Math.min(i + 1, lis.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, w = .20; P.push(p[0] - dz / l * w, .03, p[1] + dx / l * w, p[0] + dz / l * w, .03, p[1] - dx / l * w); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); ruban = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col('--rouge'), side: THREE.DoubleSide })); gr.arene.add(ruban); ligne = { p: lis, L: tot, t: 0 }; maj(); }
  // ---------- pastilles des pieds (allures)
  const past = {}, blancSol = new THREE.Color('#fff'); function pastilles() { const g = new THREE.Group(); for (const [k, x, z] of [['AG', .596, -.133], ['AD', .596, .133], ['PG', -.632, -.138], ['PD', -.632, .138]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(.135, 40), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .008, z * 2.14); m.name = k; g.add(m); const r = new THREE.Mesh(new THREE.RingGeometry(.135, .150, 48), new THREE.MeshBasicMaterial({ color: col('--cobalt') })); r.rotation.x = -Math.PI / 2; r.position.copy(m.position); r.position.y = .009; g.add(r); past[k] = m; } S.add(g); return g; }

  // ---------- vues et caméra
  const VUES = { cheval: { ensemble: [[.24, 1.145, 0], 2.88, 2.80, 0, 6], dessus: [[-.05, 1.30, 0], 2.2, 1.7, -12, 30], sous: [[.05, .98, 0], 1.9, 1.6, 8, -13], poitrail: [[.70, 1.15, 0], 1.3, 1.7, 62, 4], nuque: [[1.05, 2.02, 0], .95, .9, -14, 34], menton: [[1.34, 1.74, 0], .74, .72, 34, -18], fanon: [[-.1, .34, 0], 1.95, .95, -44, 4], tete: [[1.17, 1.92, 0], 1.06, 1.0, 16, 3], dessous: [[1.10, 1.82, 0], .95, .90, 30, -37], ant: [[.52, .62, 0], .95, 1.28, 12, 3], post: [[-.62, .68, 0], 1.0, 1.42, -10, 3], membres: [[-.06, .42, 0], 1.95, 1.0, 0, 5], interne: [[.42, .52, 0], 1.0, 1.15, 50, 2], avant: [[.62, 1.15, 0], 1.5, 2.2, 40, 5], arriere: [[-.45, 1.0, 0], 1.6, 2.1, -40, 6], hero: [[.30, 1.10, 0], 2.95, 2.62, 20, 4], mobile: [[.24, 1.10, 0], 2.92, 2.40, 16, 4], face: [[1.20, 1.92, 0], .92, .98, 64, 8] },
    filet: { ensemble: [[1.08, 1.86, 0], 1.18, 1.02, 14, 3] }, licol: { ensemble: [[1.10, 1.78, 0], 1.18, 1.14, 14, 3] }, selle: { ensemble: [[.08, 1.16, 0], 1.22, 1.26, 22, 14], eclate: [[.02, 1.26, -.12], 1.95, 1.50, 40, 15] },
    pied: { dessous: [[0, 1.25, 0], 1.75, 1.75, 0, 0], cote: [[-.12, .86, 0], 1.75, 1.85, 24, 10], avant: [[-.05, .84, 0], 1.75, 1.85, 58, 10] }, outils: { ensemble: [[0, .1, .02], 2.86, 2.30, 0, 56] }, carriere: { ensemble: [[0, 0, 1.2], 27, 47, 180, 62] }, allures: { ensemble: [[.2, 1.00, 0], 2.7, 2.90, 40, 17] },
    mors: { ensemble: [[0, 0, .02], 4.3, 3.3, 0, 68] }, squelette: { ensemble: [[.24, 1.09, 0], 2.80, 2.30, 0, 6], tete: [[1.12, 1.90, 0], 1.25, 1.05, 12, 3], avant: [[.60, 1.05, 0], 1.6, 2.1, 38, 4], ant: [[.54, .69, 0], .97, 1.50, -12, 4], post: [[-.58, .77, 0], 1.06, 1.68, 12, 4], pied: [[.49, .172, 0], .50, .46, -17, 5], colonne: [[-.055, 1.38, 0], 1.94, 1.26, -9, 15] },
    bride: { ensemble: [[1.12, 1.78, 0], 1.30, 1.10, 16, 3], mors: [[1.31, 1.60, 0], .52, .46, 24, 0], detail: [[1.372, 1.605, 0], .34, .30, 62, 12], bouche: [[1.25, 1.66, 0], .74, .62, 18, 0] },
    enren: { ensemble: [[.62, 1.40, 0], 2.05, 1.95, 24, 4], tete: [[1.14, 1.88, 0], 1.10, 1.02, 22, 4], surfaix: [[.25, 1.25, 0], 1.7, 1.55, 14, 8] }, protec: { ensemble: [[-.08, .52, 0], 2.05, 1.30, 14, 8] },
    aplombs: { 'ap-ant': [[.50, .60, 0], 1.25, 1.42, 0, 1], 'ap-face': [[.60, .62, 0], 1.10, 1.48, 90, 1], 'ap-post': [[-.66, .66, 0], 1.30, 1.55, 0, 1], 'ap-dos': [[-.70, .68, 0], 1.12, 1.62, -90, 1], ensemble: [[.24, 1.09, 0], 2.80, 2.30, 0, 6] },
    pistes: { ensemble: [[.1, .55, -.15], 3.3, 2.7, 56, 46], dessus: [[.28, .55, -.10], 3.7, 2.7, 0, 89], face: [[.3, .95, 0], 2.5, 2.5, 90, 12] }, obstacles: { champ: [[0, .2, 2.8], 16.4, 8.8, 0, 31] } };
  let scn = null, vue = null, elt = null, W = 1, H = 1, vol = null, dec = [0, 0], calme = matchMedia('(prefers-reduced-motion: reduce)');
  const rad = Math.PI / 180;
  function distance(w, h) { const t = Math.tan(cam.fov * rad / 2); return Math.max(h / 2 / t, w / 2 / (t * W / H)); }
  function poserCam([t, w, h, az, el], ms = 0) { const d = distance(w, h), a = az * rad, e = el * rad, T0 = new THREE.Vector3(...t), p = new THREE.Vector3(t[0] + d * Math.sin(a) * Math.cos(e), t[1] + d * Math.sin(e), t[2] - d * Math.cos(a) * Math.cos(e)); ctl.minDistance = d * (scn === 'carriere' ? .5 : .28); ctl.maxDistance = d * 1.35;
    if (!ms || calme.matches) { vol = null; ctl.target.copy(T0); cam.position.copy(p); ctl.update(); return maj(); }
    const s0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), s1 = new THREE.Spherical().setFromVector3(p.clone().sub(T0)); let dt = s1.theta - s0.theta; if (dt > Math.PI) dt -= 2 * Math.PI; if (dt < -Math.PI) dt += 2 * Math.PI; vol = { t0: performance.now(), ms, a: ctl.target.clone(), b: T0, s0, r: s1.radius, ph: s1.phi, dt }; maj(); }
  function voir(v, ms = 650) { vue = v; const o = (VUES[scn] || VUES.cheval)[v] || VUES.cheval[v] || (VUES[scn] || VUES.cheval).ensemble; if (scn === 'pied') tournerPied(v === 'dessous' ? 1 : 0, ms); poserCam(o, ms); }
  // Un geste de rotation ou de zoom reprend immédiatement la main.
  ctl.addEventListener('start', () => { vol = null; });
  let piedT = 0, piedA = null; const qa = new THREE.Quaternion(), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(97 * rad, 0, 0)));
  function orPied() { const g = gr.pied; g.quaternion.slerpQuaternions(qa, qb, piedT); g.position.set(0, 1.25 * piedT, 0); g.position.y += .09 * (1 - piedT); majOmbre(); }
  function tournerPied(b, ms) { if (!gr.pied) return; if (!ms || calme.matches) { piedT = b; piedA = null; orPied(); } else piedA = { t0: performance.now(), ms, a: piedT, b }; maj(); }

  // ---------- mise en place d'une scène
  const COMP = { cheval: ['cheval'], filet: ['cheval', 'filet'], licol: ['cheval', 'licol'], selle: ['selle'], pied: ['pied'], outils: ['outils'], carriere: ['cheval'], allures: ['cheval'], equiper: ['cheval', 'selle', 'filet', 'licol', 'protections'], mors: ['mors'], squelette: ['cheval', 'squelette'], muscles: ['cheval'], bride: ['cheval', 'bride'], enren: ['cheval', 'selle', 'filet', 'enren'], protec: ['cheval', 'protections', 'bandes'], aplombs: ['cheval'], pistes: ['cheval'], obstacles: ['obstacles'], hero: ['cheval', 'selle', 'filet'] };
  let demande = 0;
  async function scene(nom, o = {}) { const besoins = COMP[nom], n0 = ++demande; await Promise.all(besoins.map(besoin)); if (n0 !== demande) return; const change = scn !== nom; vol = piedA = null; scn = nom; const dh = ['selle', 'pied', 'outils', 'mors', 'squelette', 'bride'].includes(nom);
    if (nom === 'carriere') { gr.arene = gr.arene || carriere(); } else if (nom === 'pistes') deco.piste = deco.piste || piste(); else if (dh) { deco.studio = deco.studio || studio(); if (nom === 'selle') deco.chevalet = deco.chevalet || chevalet(); if (nom === 'mors') deco.table = deco.table || table(); } else deco.dehors = deco.dehors || dehors();
    if (nom === 'allures') gr.pastilles = gr.pastilles || pastilles();
    for (const k in gr) gr[k].visible = besoins.includes(k); if (gr.arene) gr.arene.visible = nom === 'carriere'; if (gr.pastilles) gr.pastilles.visible = nom === 'allures';
    if (deco.studio) deco.studio.visible = dh; if (deco.chevalet) deco.chevalet.visible = nom === 'selle'; if (deco.table) deco.table.visible = nom === 'mors'; if (deco.piste) deco.piste.visible = nom === 'pistes'; if (deco.dehors) { deco.dehors.visible = !dh && nom !== 'carriere' && nom !== 'pistes'; }
    if (deco.dehors) deco.dehors.userData.ombres.visible = !['obstacles','allures','aplombs'].includes(nom);
    if (R3 && !dh && !['carriere','pistes'].includes(nom)) paysage.charger();
    const c = gr.cheval;
    if (c) {
      c.scale.setScalar(nom === 'carriere' ? 2.3 : 1);
      c.position.set(0, 0, 0);
      c.rotation.set(0, 0, 0);
      // Restaurer la pose et la queue avant de choisir la transparence du nouvel atelier.
      aplomb(null, true);
      fantome(nom === 'squelette');
      matCorps.forEach(m => m.userData.u.uEcor.value = nom === 'muscles' ? 1 : 0);
      (M.criniere || []).forEach(m => m.visible = nom !== 'muscles');
    }
    uni.uPli.value.set(0, 0);
    uni.uLat.value.set(0, 0);
    sol.castShadow = nom !== 'carriere';
    cadrerOmbre(nom === 'obstacles' ? 9 : nom === 'mors' ? 2.6 : 2.1);
    allure(null); uni.uIdle.value = nom === 'hero' && !calme.matches && cran < 2 ? 1 : 0; if (nom === 'carriere') { uni.uDyn.value = 1; tracer(null); c.visible = false; } if (nom === 'selle') eclater(0); if (gr.selle && nom !== 'selle') eclater(0);
    if (nom === 'equiper') for (const k of ['selle', 'filet', 'licol', 'protections']) gr[k].children.forEach(m => m.visible = false); else for (const k of ['selle', 'filet', 'licol', 'protections', 'bride', 'squelette', 'obstacles']) if (gr[k]) gr[k].children.forEach(m => m.visible = true);
    if (nom === 'pied') ferrer(false); eteindre(); theme(); ctl.maxPolarAngle = nom === 'carriere' ? 1.25 : dh ? Math.PI * .6 : Math.PI * .75; decaler(...(o.dec || [0, 0])); if (o.vue !== false) voir(o.vue || (nom === 'pied' ? 'dessous' : 'ensemble'), change ? 0 : 500); majOmbre(); }
  // ---------- réglages propres aux ateliers des Galops 4 à 7
  let demi = 0; function cadrerOmbre(d) { if (d === demi) return; demi = d; Object.assign(sol.shadow.camera, d > 5 ? { left: -d, right: d, top: d * .9, bottom: -d * .7, far: 40 } : { left: -d, right: d, top: 2.5, bottom: -Math.max(1.8, d * .8), far: 13 }); sol.position.set(2.4, 4.4, -3.6).multiplyScalar(d > 5 ? 3 : 1); sol.shadow.camera.updateProjectionMatrix(); majOmbre(); }
  let fant = false;
  function fantome(b) {
    if (b === fant) return;
    fant = b;
    // Sabots, fanons, châtaignes et yeux suivent aussi la silhouette.
    for (const me of gr.cheval.children) {
      const m = me.material;
      m.transparent = b;
      m.depthWrite = !b;
      if (m.userData.u?.uFant) m.userData.u.uFant.value = b ? 1 : 0;
      else m.opacity = b ? .13 : 1;
      m.needsUpdate = true;
      me.castShadow = !b && me.userData.ombre !== false;
      me.renderOrder = b ? 2 : 0;
    }
  }
  function silhouette(visible) {
    if (scn !== 'squelette') return;
    gr.cheval.visible = visible;
    maj();
  }
  // montre une seule pièce, avec le matériel qui l'accompagne
  function isoler(p) { if (scn === 'enren') { const a = AVEC[p.id]; gr.enren.children.forEach(m => m.visible = p.m.includes(m.name) || a.includes(m.name)); gr.selle.children.forEach(m => m.visible = a.includes('selle')); gr.filet.children.forEach(m => m.visible = a.includes('filet') || a.includes('filet-court') && m.name !== 'renes'); } if (scn === 'protec') for (const g of [gr.protections, gr.bandes]) g.children.forEach(m => m.visible = p.m.includes(m.name)); majOmbre(); }
  function detailler(b) { gr.cheval.visible = !b; const l = ['b-canon', 'b-branche-sup', 'b-branche-inf', 'b-anneau', 'b-crochet', 'b-gourmette']; gr.bride.children.forEach(m => m.visible = !b || l.includes(m.name)); majOmbre(); }
  // un obstacle seul au centre, ou six dans le champ
  function disposer(ids) { const haut = W / H < 1.12; VUES.obstacles.champ = haut ? [[0, .1, 1.4], 11.0, 11.6, 0, 42] : [[0, .2, 2.8], 16.4, 8.8, 0, 31]; gr.obstacles.children.forEach(m => { const i = ids.indexOf(m.name), o = OBSTACLES.find(x => x.id === m.name); m.visible = i >= 0; if (i < 0) return; if (ids.length === 1) { m.scale.setScalar(1); m.position.set(0, .002, 0); m.rotation.y = 0; } else { const k = Math.min(1, 4.7 / o.w); m.scale.setScalar(k); haut ? m.position.set(i % 2 ? -2.75 : 2.75, .002, [-3.6, 2.0, 7.8][i >> 1]) : m.position.set([5.5, 0, -5.5][i % 3], .002, i < 3 ? 0 : 6.8); m.rotation.y = -Math.min(o.az, 50) * rad; } m.updateMatrixWorld(); });
    if (ids.length === 1) { const o = OBSTACLES.find(x => x.id === ids[0]); VUES.obstacles.seul = [[0, o.w > 6 ? .6 : .7, 0], o.w, o.w * .62, o.az, o.w > 6 ? 24 : 15]; } for (const k in anc) if (k.startsWith('obstacles:')) delete anc[k]; majOmbre(); }
  // aplombs : on part du membre au repos, d'aplomb, et on le déforme
  let apl = null; const fils = new THREE.Group(); S.add(fils);
  function deformer(d, x, y, z) { const F = x > 0, s = Math.sign(z) || 1; if (!d || (F ? 1 : 0) !== d.a) return [0, 0, 0]; const yA = F ? 1.02 : 1.16, m = F ? sm(.22, .40, x) * (1 - sm(.74, .92, x)) : 1 - sm(-.44, -.22, x); if (y > yA + .02 || !m) return [0, 0, 0]; const h = Math.max(0, yA - y), hh = h * h / (h + .10); let X = 0, Y = 0, Z = 0; const yj = F ? .50 : .60, yb = .238;
    const tente = y > yj ? sm(yA, yj, y) : sm(yb - .02, yj, y); if (d.ci) X += d.ci * hh; if (d.cz) Z += s * d.cz * hh; if (d.gx) X += d.gx * tente; if (d.gz) Z += s * d.gz * tente; if (d.b) { const q = Math.max(0, yj + .02 - y); X += d.b * q * q / (q + .06); }
    if (d.j) { const u = 1 - sm(.105, .235, y); X += d.j * .078 * u; Y -= d.j * .036 * (1 - u) * (1 - sm(.24, .62, y)); }
    if (d.p) { const w = 1 - sm(.225, .52, y) * .72 - sm(.52, .95, y) * .28, a = d.p * rad * w * s, cx = F ? .500 : -.726, cz = s * (F ? .133 : .138), c = Math.cos(a), k = Math.sin(a), dx = x - cx, dz = z - cz; X += dx * c - dz * k - dx; Z += dx * k + dz * c - dz; }
    return [X * m, Y * m, Z * m]; }
  function aplomb(d, sortie) { if (!gr.cheval || (sortie && !apl)) return; apl = sortie ? null : d || {}; for (const me of gr.cheval.children) { const g = me.geometry, p = g.attributes.position, n = g.attributes.normal; if (me.name === 'queue') { me.material.transparent = !sortie && vue === 'ap-dos'; if (sortie) me.material.opacity = 1; continue; } if (!g.attributes.rest || ['criniere', 'toupet', 'oeil3d'].includes(me.name)) continue; const r = g.attributes.rest.array; if (!g.userData.p0) { g.userData.p0 = p.array.slice(); g.userData.n0 = n.array.slice(); } if (sortie) { p.array.set(g.userData.p0); n.array.set(g.userData.n0); } else { for (let i = 0; i < p.count; i++) { const x = r[i * 3], y = r[i * 3 + 1], z = r[i * 3 + 2]; if (y > 1.2) continue; const q = deformer(d, x, y, z); p.array[i * 3] = x + q[0]; p.array[i * 3 + 1] = y + q[1]; p.array[i * 3 + 2] = z + q[2]; } g.computeVertexNormals(); const N = n.array, N0 = g.userData.n0; for (let i = 0; i < p.count; i++) if (r[i * 3 + 1] > .95) N.set(N0.subarray(i * 3, i * 3 + 3), i * 3); } p.needsUpdate = n.needsUpdate = true; g.computeBoundingSphere(); }
    if (sortie) fils.visible = false; majOmbre(); }
  // fils à plomb : la verticale de référence selon la vue
  function plomb(v) {
    for (const f of fils.children) f.geometry.dispose();
    fils.children[0]?.material.dispose();
    fils.clear(); fils.visible = true; const L = { 'ap-ant': [[.505, 1.32, -.32]], 'ap-post': [[-.812, 1.27, -.30]], 'ap-face': [[.86, 1.16, -.148], [.86, 1.16, .148]], 'ap-dos': [[-.93, 1.24, -.142], [-.93, 1.24, .142]] }[v] || []; const m = new THREE.MeshBasicMaterial({ color: col('--rouge') }); for (const [x, y, z] of L) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.0034, .0034, y - .03, 6), m); c.position.set(x, (y + .03) / 2, z); const b = new THREE.Mesh(new THREE.ConeGeometry(.013, .045, 12), m); b.rotation.x = Math.PI; b.position.set(x, .026, z); const h = new THREE.Mesh(new THREE.SphereGeometry(.010, 12, 10), m); h.position.set(x, y, z); fils.add(c, b, h); } const q = (M.queue || [])[0]; if (q) { q.material.transparent = v === 'ap-dos'; q.material.opacity = v === 'ap-dos' ? .28 : 1; q.material.needsUpdate = true; } maj(); }
  // travail de côté : courbure, orientation et direction ; on calcule la trace de chaque pied
  const COINS = [[.556, -.133], [.556, .133], [-.672, -.138], [-.672, .138]]; let pis = null;
  const ligneDos = (x, k, n) => { k = Math.abs(k) < 1e-3 ? 1e-3 : k; n = Math.abs(n) < 1e-3 ? 1e-3 : n; const a = Math.min(.62, Math.max(-.62, x)), b = Math.min(.42, Math.max(0, x - .62)), t = k * a, u = t + n * b; return [Math.sin(t) / k + Math.min(x + .62, 0) * Math.cos(t) + (Math.sin(u) - Math.sin(t)) / n, -(1 - Math.cos(t)) / k - Math.min(x + .62, 0) * Math.sin(t) + (Math.cos(u) - Math.cos(t)) / n, u]; };
  const solPied = (o, i, y = o.y) => { const [x, z] = COINS[i], c = ligneDos(x, o.k, o.n), X = c[0] + z * Math.sin(c[2]), Z = c[1] + z * Math.cos(c[2]), a = y * rad; return [X * Math.cos(a) + Z * Math.sin(a), -X * Math.sin(a) + Z * Math.cos(a), c[2]]; };
  function marcheDeCote(o, v = .42) { if (o.id === 'epaule-dedans') { let a = 4, b = 34; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; solPied(o, 1, m)[1] > solPied(o, 2, m)[1] ? a = m : b = m; } o = { ...o, y: (a + b) / 2 }; }
    const c = gr.cheval, r = o.r * rad, G = COINS.map((_, i) => solPied(o, i)), D = [Math.cos(r), -Math.sin(r)], nd = [Math.sin(r), Math.cos(r)], cap = i => o.y * rad + G[i][2]; uni.uPli.value.set(o.k, o.n); uni.uLat.value.set(-Math.tan(r - cap(0)), -Math.tan(r - cap(2))); c.rotation.y = o.y * rad; const dec = -.13 - G.reduce((s, g) => s + g[1], 0) / 4; c.position.set(0, 0, dec); G.forEach(g => g[1] += dec); pis = { o, G, D }; if (!al || al.v !== v || al.a !== ALLURES[1]) allure(ALLURES[1], v);
    const W_ = G.map(g => g[0] * nd[0] + g[1] * nd[1]), u = []; W_.forEach(w => { if (!u.some(q => Math.abs(q - w) < .035)) u.push(w); }); u.sort((a, b) => b - a); trace.li.forEach((l, i) => { l.visible = i < u.length; if (l.visible) { l.position.set(nd[0] * u[i], 0, nd[1] * u[i]); l.rotation.y = r; } }); majOmbre(); return u.length; }
  function traces() { const { a, c } = al, { G, D, o } = pis, n = a.temps.length, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s1 = new THREE.Vector3(1, 1, 1), s0 = new THREE.Vector3(0, 0, 0), p = new THREE.Vector3(), dep = a.amp * 1.02, vit = 2 * dep / a.duty; let k = 0;
    ORD.forEach((nm, i) => { const ph = a.temps.findIndex(t => t.includes(nm)) / n, tau = (c - ph + 1) % 1; e.set(0, o.y * rad + G[i][2], 0); q.setFromEuler(e); for (let j = 0; j < 8; j++) { const d = dep - vit * (tau + j), on = d > -7; p.set(G[i][0] + D[0] * d, 0, G[i][1] + D[1] * d); m4.compose(p, q, on ? s1 : s0); trace.pr.setMatrixAt(k, m4); trace.pr.setColorAt(k, i < 2 ? trace.cA : trace.cP); k++; } }); trace.pr.instanceMatrix.needsUpdate = true; trace.pr.instanceColor.needsUpdate = true;
    al.av = ((al.av || 0) + al.dt * vit / a.cyc * D[0]) % 2.2; for (let i = 0; i < 14; i++) { m4.makeTranslation(-14 + i * 2.2 - al.av, .4, 0); trace.po.setMatrixAt(i, m4); } trace.po.instanceMatrix.needsUpdate = true; }
  function ferrer(b) { for (const k of ['fer', 'clous']) (M[k] || []).forEach(m => m.visible = b); majOmbre(); }
  let ecl = 0; function eclater(t) { ecl = t; if (!gr.selle) return; for (const m of gr.selle.children) { const e = ECLATE[m.name] || [0, 0, 0], g = m.geometry, b = g.attributes.base.array, p = g.attributes.position.array, r = g.attributes.rest.array; for (let i = 0; i < p.length; i += 3) { p[i] = b[i] + e[2] * t; p[i + 1] = b[i + 1] + e[1] * t; p[i + 2] = b[i + 2] + e[0] * t * Math.sign(r[i + 2]) * (Math.abs(r[i + 2]) < .001 ? 0 : 1); } g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); } majOmbre(); }
  function robe(id, face, sock) { const r = ROBES.find(x => x.id === id) || ROBES[0]; for (const m of matCorps) { const u = m.userData.u; u.uBody.value.set(r.b); u.uPts.value.set(r.p); u.uAlt.value.set(r.a || '#fff'); u.uMode.value = r.mode || 0; u.uPtsK.value = r.k ?? 1; u.uRaie.value = r.raie ? .85 : 0; u.uFace.value.set(...(r.rose ? [0, 0, 0, .06] : face || [0, 0, 0, 0])); u.uSock.value.set(...(sock || [0, 0, 0, 0])); }
    matCrins.forEach(m => { const u = m.userData.u; u.uBody.value.set(r.c); u.uAlt.value.set(r.a || '#fff'); u.uMode.value = r.mode === 3 ? 0 : r.mode === 1 ? 2 : 0; }); matSabot.forEach((m, i) => m.color.set((sock || [])[i] > 0 || r.k === 0 ? '#b59f84' : '#4b4037')); matFanon.forEach((m, i) => m.color.set((sock || [0, 0, 0, 0])[[0, 2, 1, 3][i]] > .2 ? '#e9e6e0' : r.p)); if (matOeil) matOeil.color.set(r.oeil || '#160c08'); maj(); }
  function tapis(c) { (M.tapis || []).forEach(m => m.material.color.set(c)); maj(); }

  // ---------- surbrillance
  function remplir(nom, k, v) { for (const m of M[nom] || []) { const a = m.geometry.attributes[k]; if (!a) continue; if (typeof v === 'function') { const r = m.geometry.attributes.rest.array; for (let i = 0; i < a.count; i++)a.array[i] = v({ x: r[i * 3], y: r[i * 3 + 1], z: r[i * 3 + 2] }); } else a.array.fill(v); a.needsUpdate = true; } }
  function eteindre() { for (const n in M) for (const k of ['hl', 'hb']) remplir(n, k, -1); for (const k in past) { past[k].material.color.set('#fff'); past[k].material.opacity = .55; } maj(); }
  // zones du cheval : iso-ligne nette entre la zone et ses voisines
  function allumerZones(zs, k = 'hl') { const set = new Set(zs), nz = ZN.length, fm = fam(), a = corps.geometry.attributes[k], h = a.count / 2; const on = ZN.map(z => set.has(z)), any = on.some(Boolean); for (let i = 0; i < h; i++) { let u = 1e9, v = 1e9; if (any) for (const j of fm) { const d = DZ[i * nz + j]; if (on[j]) { if (d < u) u = d; } else if (d < v) v = d; } a.array[i] = a.array[i + h] = any ? v - u : -1; } a.needsUpdate = true; for (const n of ['criniere', 'toupet', 'queue', 'sabotA', 'sabotP', 'chataigne', 'fanonA', 'fanonP']) if (set.has(n)) remplir(n, k, 1); maj(); }
  function allumer(p, k = 'hl') { if (!p) return; if (p.z) return allumerZones(p.z, k); for (const m of p.m) remplir(m, k, p.f || 1); if (p.id === 'fer' || p.id === 'clous') ferrer(true); maj(); }

  // ---------- pointage
  const rc = new THREE.Raycaster(), nd = new THREE.Vector2();
  function rayon(cx, cy) { const b = cv.getBoundingClientRect(); nd.set((cx - b.left) / b.width * 2 - 1, -((cy - b.top) / b.height) * 2 + 1); rc.setFromCamera(nd, cam); }
  const visibles = g => g ? g.children.filter(m => m.visible && m.isMesh) : [];
  function reposDe(h) { const g = h.object.geometry, r = g.attributes.rest, p = g.attributes.position, f = h.face, l = h.object.worldToLocal(h.point.clone()), A = new THREE.Vector3().fromBufferAttribute(p, f.a), B = new THREE.Vector3().fromBufferAttribute(p, f.b), C = new THREE.Vector3().fromBufferAttribute(p, f.c), bc = new THREE.Vector3(); THREE.Triangle.getBarycoord(l, A, B, C, bc); const o = new THREE.Vector3(); [[f.a, bc.x], [f.b, bc.y], [f.c, bc.z]].forEach(([i, w]) => o.addScaledVector(new THREE.Vector3().fromBufferAttribute(r, i), w)); return o; }
  // pièce fine manquée de peu : le sommet le plus proche à l'écran
  function voisin(g, cx, cy, px) { const b = cv.getBoundingClientRect(), X = cx - b.left, Y = cy - b.top; let bd = px, r = null; for (const m of visibles(g)) { const P = m.geometry.attributes.position, R = m.geometry.attributes.rest; for (let i = 0; i < P.count; i += 3) { tmp.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); tmp.project(cam); if (Math.abs(tmp.z) > 1) continue; const d = Math.hypot((tmp.x + 1) / 2 * b.width - X, (1 - tmp.y) / 2 * b.height - Y); if (d < bd) { bd = d; r = { piece: m.name, repos: new THREE.Vector3().fromBufferAttribute(R, i), point: new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld) }; } } } return r; }
  // renvoie { zone, repos } sur le cheval, ou { piece, repos } sur le matériel
  function toucher(cx, cy, exact = false) { rayon(cx, cy); if (scn === 'carriere') { const h = rc.intersectObjects(Object.values(boards), false)[0]; return h ? { lettre: h.object.userData.l } : null; } if (scn === 'allures') {
      // La légende et la pastille correspondent au même pied. Sur téléphone,
      // garder une marge sous le doigt, sans attribuer un pied au hasard.
      for (const p of pins) if (p.pied && !p.el.hidden && p.el.firstElementChild) {
        const r = p.el.firstElementChild.getBoundingClientRect();
        if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) return { pied: p.pied };
      }
      const h = rc.intersectObjects(Object.values(past), false)[0];
      if (h) return { pied: h.object.name };
      if (exact) return null;
      const r = cv.getBoundingClientRect();
      let d = 20, pied = null;
      for (const p of pins) if (p.pied && !p.el.hidden) {
        const dp = Math.hypot(cx - r.left - p.x, cy - r.top - p.y);
        if (dp < d) { d = dp; pied = p.pied; }
      }
      return pied ? { pied } : null;
    }
    const g = ['selle', 'pied', 'outils', 'filet', 'licol', 'mors', 'squelette', 'bride', 'obstacles'].includes(scn) ? gr[scn] : null;
    if (g) { const hs = rc.intersectObjects(visibles(g), false); if (hs.length) return { piece: hs[0].object.name, repos: reposDe(hs[0]), point: hs[0].point }; if (exact) return null; if (scn === 'mors' || scn === 'squelette' || scn === 'bride') { const p = voisin(g, cx, cy, scn === 'mors' ? 26 : scn === 'squelette' ? 10 : 15); if (p) return p; if (scn === 'bride' && gr.cheval.visible) { const h = rc.intersectObjects(visibles(gr.cheval), false)[0]; return h ? { hors: true, point: h.point } : null; } return null; } if (scn === 'filet' || scn === 'licol') { const h = rc.intersectObjects(visibles(gr.cheval), false)[0]; if (!h) return null; const l = h.point; let bd = .03, bn = null; for (const m of g.children) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { const d = Math.hypot(p.getX(i) - l.x, p.getY(i) - l.y, p.getZ(i) - l.z); if (d < bd) { bd = d; bn = m.name; } } } return bn ? { piece: bn, repos: l, point: l } : { hors: true, point: l }; } return null; }
    const h = rc.intersectObjects(visibles(gr.cheval), false)[0]; if (!h) return null; const n = h.object.name; if (n === 'corps') { const r = reposDe(h), [z, d] = zoneDe(r.x, r.y, r.z); return { zone: z, d, repos: r, point: h.point }; } return { zone: n === 'oeil3d' ? 'oeil' : n, repos: reposDe(h), point: h.point }; }

  // ---------- ancres et étiquettes
  const anc = {}; const tmp = new THREE.Vector3(), tn = new THREE.Vector3();
  function ancres(p) { const AF = { sternum: q => .006 - Math.abs(q.x - .19), lombaires: q => .006 - Math.abs(q.x + .227), tapis: q => -.15 - q.x, sangle: q => 1.06 - q.y, 'l-longe': q => 1.35 - q.y, 'b-renes-filet': q => Math.min(q.x - 1.12, 1.30 - q.x), 'b-renes-bride': q => Math.min(q.x - 1.12, 1.30 - q.x), 'b-montant-bride': q => q.x - 1.17, 'b-montant-filet': q => q.x - 1.17, 'b-filet': q => q.x - 1.367, 'e-martingale-anneaux': q => .01 - Math.abs(q.z), 'e-gogue': q => 1.40 - q.y, 'e-chambon': q => 1.80 - q.y }, dehors = ['pince', 'mamelles', 'paroi', 'pied-couronne'].includes(p.id); const cle = scn + ':' + (p.id || p) + ':' + (scn === 'selle' ? ecl : 0); if (anc[cle]) return anc[cle]; const out = [];
    const deMesh = (m, f) => { const P = m.geometry.attributes.position, N = m.geometry.attributes.normal, r = m.geometry.attributes.rest; for (const s of [-1, 1]) { let c = [0, 0, 0], n = 0; for (let i = 0; i < P.count; i++) { if (r.getZ(i) * s < -.0005) continue; if (f && f({ x: r.getX(i), y: r.getY(i), z: r.getZ(i) }) < 0) continue; c[0] += P.getX(i); c[1] += P.getY(i); c[2] += P.getZ(i); n++; } if (!n) continue; c = c.map(v => v / n); let b = -1, bd = 1e9; for (let i = 0; i < P.count; i++) { if (r.getZ(i) * s < -.0005) continue; if (f && f({ x: r.getX(i), y: r.getY(i), z: r.getZ(i) }) < 0) continue; const nz = N.getZ(i) * s * (p.id === 'chataigne' ? -2 : 1), d = Math.hypot(P.getX(i) - c[0], P.getY(i) - c[1], (P.getZ(i) - c[2]) * .4) - (scn === 'pied' || scn === 'outils' ? 0 : nz * .03) - (scn !== 'pied' ? 0 : dehors ? (N.getX(i) * (P.getX(i) - .004) + N.getZ(i) * P.getZ(i)) / (Math.hypot(P.getX(i) - .004, P.getZ(i)) + 1e-4) * .05 : -N.getY(i) * .04) - (scn === 'outils' ? N.getY(i) * .03 : scn === 'obstacles' ? N.getY(i) * .8 : 0); if (d < bd) { bd = d; b = i; } } out.push({ m, p: new THREE.Vector3().fromBufferAttribute(P, b), n: new THREE.Vector3().fromBufferAttribute(N, b) }); } };
    // plusieurs ancres par zone, orientées dans des directions différentes : on garde ensuite celle qui fait face
    const zone = sem => { const P = corps.geometry.attributes.position, N = corps.geometry.attributes.normal, R = corps.geometry.attributes.rest, h = P.count / 2, ds = new Float32Array(h); for (let i = 0; i < h; i++) ds[i] = dSem(sem, R.getX(i), R.getY(i), R.getZ(i)); for (const [a, c, e] of [[0, 0, 1], [.6, 0, .8], [-.6, 0, .8], [0, .7, .7], [0, -.7, .7], [.95, 0, .3], [-.95, 0, .3], [0, 1, 0], [0, -1, 0]]) { let b = 0, bd = 1e9; for (let i = 0; i < h; i++) { if (ds[i] > 1.1) continue; const d = ds[i] - .75 * (N.getX(i) * a + N.getY(i) * c + N.getZ(i) * e); if (d < bd) { bd = d; b = i; } } for (const i of [b, b + h]) out.push({ m: corps, d: ds[b], p: new THREE.Vector3().fromBufferAttribute(P, i), n: new THREE.Vector3().fromBufferAttribute(N, i) }); } };
    if (p.z) { const z = p.z[0]; if (Zn[z] && p.id !== 'tete') { zone(p.id === 'gorge' ? [[1.0,1.79,.059,.022,.030,.024]] : p.id === 'mu-flechisseurs' ? [[.448,.795,.195,.026,.13,.06]] : p.id === 'front' ? [['h', .158, .060, 0, .045, .045, .05]] : Zn[z]); if (['canon', 'boulet', 'paturon', 'couronne', 'tendon', 'fanon'].includes(p.id)) zone(Zn[p.z[1]]); } else if (p.id === 'tete') { return ancres({ id: 'tete*', z: ['joue'] }); } else for (const m of M[z] || []) deMesh(m); } else for (const m of (M[p.m[0]] || [])) deMesh(m, p.id === 'quartiers' ? q => Math.min(p.f(q), .006 - q.y, .01 - Math.abs(q.x)) : p.f || AF[p.id]);
    return anc[cle] = out; }
  // meilleure ancre visible : position écran + orientation
  function ecran(p, impact) {
    let best = null;
    for (const a of ancres(p)) {
      tmp.copy(a.p).applyMatrix4(a.m.matrixWorld);
      tn.copy(a.n).transformDirection(a.m.matrixWorld);
      const f = tn.dot(rcv.copy(cam.position).sub(tmp).normalize());
      let q = f - .45 * (a.d || 0) + (a === p._a ? .08 : 0);
      if (scn === 'squelette') {
        // Les phalanges portent le même nom aux quatre pieds. Privilégier
        // le membre touché, mais jamais un pied en dehors de la vue.
        if (impact) q -= Math.min(1.6, tmp.distanceTo(impact) * 2);
        rcv.copy(tmp).project(cam);
        if (Math.abs(rcv.x) > .99 || Math.abs(rcv.y) > .99 || Math.abs(rcv.z) > 1) q -= 6;
      }
      if (!best || q > best.q) best = { q, f, a, x: tmp.x, y: tmp.y, z: tmp.z };
    }
    if (!best) return null;
    p._a = best.a;
    tmp.set(best.x, best.y, best.z).project(cam);
    return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, f: best.f, w: [best.x, best.y, best.z] };
  }
  const rcv = new THREE.Vector3(), couche = document.createElement('div'); couche.className = 'pins'; let pins = [];
  function epingler(l) { couche.replaceChildren(...l.map(p => p.el)); pins = l; maj(); }
  function placerPins() { for (const p of pins) { let e; if (p.lettre) { tmp.copy(boards[p.lettre].position).project(cam); e = { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, f: 1 }; } else if (p.pied) { tmp.copy(past[p.pied].position).project(cam); e = { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, f: 1 }; } else e = ecran(p.part, p.impact);
      if (!e) { p.el.hidden = true; continue; }
      p.el.hidden = false;
      if (p.el.classList.contains('nom')) {
        const half = p.el.firstElementChild.offsetWidth / 2 + 5;
        const x = Math.max(half, Math.min(W - half, e.x));
        p.el.style.setProperty('--decalage', (x - e.x).toFixed(1) + 'px');
        p.el.classList.toggle('dessous', e.y < 68);
        p.el.hidden = e.x < 0 || e.y < 0 || e.x > W || e.y > H;
      }
      p.x = e.x; p.y = e.y; p.f = e.f; p.el.style.transform = `translate(${e.x.toFixed(1)}px,${e.y.toFixed(1)}px)`; p.el.classList.toggle('dos', e.f < .02 && !p.libre); } }

  // ---------- allures
  let al = null; const battre = []; const lisse = x => x * x * (3 - 2 * x);
  const ORD = ['AG', 'AD', 'PG', 'PD'];
  function allure(a, v = 1) {
    uni.uDyn.value = a || scn === 'carriere' ? 1 : 0;
    if (!a) {
      al = null;
      uni.uL.value.forEach(l => l.set(0, 0, 0));
      uni.uBob.value.set(0, 0, 0);
      majOmbre();
      return;
    }
    // Une seule horloge pour la lecture, les contacts au sol et le pas à pas.
    // Au galop, la dernière partie du cycle est réservée à la suspension.
    const intervalle = (a.id.startsWith('galop') ? .66 : 1) / a.temps.length;
    const phases = {};
    a.temps.forEach((g, i) => g.forEach(p => phases[p] = i * intervalle));
    al = { a, v, t: 0, dt: 0, c: 0, pause: false, temps: 0, intervalle, phases };
    placerAllure(0, 0, true);
    majOmbre();
  }
  function vitesseAllure(v) {
    if (al && Number.isFinite(v) && v > 0) al.v = v;
  }
  function pauseAllure(pause = true) {
    if (al) al.pause = !!pause;
  }
  function tempsAllure(i) {
    if (!al || !Number.isInteger(i)) return;
    const n = al.a.temps.length, temps = ((i % n) + n) % n;
    al.pause = true;
    al.dt = 0;
    const c = temps * al.intervalle;
    al.t = c * al.a.cyc;
    placerAllure(c, temps, true);
    majOmbre();
  }
  function pasAllure(dt) {
    al.dt = dt * al.v;
    al.t += al.dt;
    const c = (al.t / al.a.cyc) % 1;
    const temps = Math.min(al.a.temps.length - 1, Math.floor(c / al.intervalle));
    placerAllure(c, temps, temps !== al.temps);
  }
  function placerAllure(c, temps, annoncer) {
    const { a, phases } = al;
    al.c = c;
    al.temps = temps;
    const groupe = a.temps[temps];
    ORD.forEach((p, i) => {
      const s = (c - phases[p] + 1) % 1, L = uni.uL.value[i], F = i < 2;
      const am = a.amp * (F ? 1 : .92);
      if (s < a.duty) {
        L.set(am * (1 - 2 * s / a.duty), 0, 0);
      } else {
        const u = (s - a.duty) / (1 - a.duty);
        const f = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), 1.3);
        const K = a.id === 'pas' ? .72 : a.id === 'reculer' ? .5 : a.id === 'amble' ? .80 : .98;
        L.set(-am * Math.cos(Math.PI * lisse(u)), F ? -K * f : K * .62 * f, -.75 * f);
      }
      if (scn === 'allures' && past[p]) {
        const on = s < a.duty, m = past[p].material;
        m.color.copy(on ? HL.value : blancSol);
        m.opacity = on ? 1 - .45 * s / a.duty : .35;
      }
    });
    if (annoncer && scn === 'allures') {
      for (const p of pins) if (p.pied) p.el.classList.toggle('juste', groupe.includes(p.pied));
      battre.forEach(f => f(temps, groupe));
    }
    const B = uni.uBob.value, w = 2 * Math.PI; if (a.id === 'pas') B.set(-.008 + .006 * Math.cos(w * 2 * c), 0, .05 * Math.sin(w * 2 * c + .6)); else if (a.id === 'amble') B.set(.012 * Math.cos(w * 2 * (c - .47)), 0, .02 * Math.sin(w * 2 * c)); else if (a.id === 'trot') B.set(.026 * Math.cos(w * 2 * (c - .47)), 0, .012 * Math.sin(w * 2 * c)); else if (a.id === 'reculer') B.set(0, 0, -.03); else B.set(.035 * Math.cos(w * (c - .88)), .055 * Math.sin(w * (c - .10)), -.07 * Math.sin(w * (c - .02))); ombre = true; }
  function marcher(dt) { const l = ligne; if (!l || !l.on) return; l.t += dt * 6.2; const d = Math.min(l.t, l.L), i = Math.min(Math.floor(d / l.L * (l.p.length - 1)), l.p.length - 2), k = d / l.L * (l.p.length - 1) - i, a = l.p[i], b = l.p[i + 1], g = gr.cheval; g.visible = true; g.position.set(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k); const q = l.p[Math.min(i + 3, l.p.length - 1)], dx = q[0] - g.position.x, dz = q[1] - g.position.z; if (Math.hypot(dx, dz) > .05) g.rotation.y = Math.atan2(-dz, dx); ruban.geometry.setDrawRange(0, Math.max(0, i) * 6); if (l.t >= l.L) { if (l.t > l.L + 7) { if (l.boucle) l.t = 0; else { l.on = false; allure(null); uni.uDyn.value = 1; ruban.geometry.setDrawRange(0, Infinity); } } } }
  function figure(f, boucle = true) { tracer(f ? f.pts : null); gr.cheval.visible = !!f; if (f) { ligne.on = !calme.matches; ligne.boucle = boucle; if (calme.matches) { gr.cheval.visible = false; } else allure(ALLURES[1], .8); } }
  function lettres(m) { for (const l in boards) { const b = boards[l]; b.material.map = m && m[l] === false ? b.userData.vide : b.userData.plein; b.material.color.set(m && typeof m[l] === 'string' ? m[l] : '#fff'); b.material.needsUpdate = true; } maj(); }

  // ---------- thème, taille, boucle
  function theme() { const n = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark'; for (const [c, m] of teintes) m.color.copy(col(c)); paysage.teindre(n); S.background = col('--studio'); hemi.intensity = n ? 1.16 : 1.53; hemi.color.set(n ? '#a9bfe8' : '#f4f9ff'); sol.intensity = n ? 2.1 : 2.58; sol.color.set(n ? '#cfdcff' : '#ffebcf'); S.environmentIntensity = n ? .22 : .32;
    majOmbre(); }
  function decaler(x, y) { dec = [x, y]; if (x || y) cam.setViewOffset(W, H, -x * W, y * H, W, H); else cam.clearViewOffset(); maj(); }
  function taille() { if (!elt) return; const r = elt.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const W0 = W, H0 = H; W = Math.round(r.width); H = Math.round(r.height); (R3 || secours).setSize(W, H, false); cam.aspect = W / H; decaler(...dec); cam.updateProjectionMatrix();
    if (scn && Math.abs(W0 / H0 - W / H) > .02) voir(vue, 0); maj(); }
  const obsTaille = new ResizeObserver(taille); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); ctl.addEventListener('change', maj);
  function monter(el, o = {}) { if (elt !== el || cv.parentNode !== el) { if (elt) { obsTaille.unobserve(elt); guet?.unobserve(elt); } elt = el; vu = true; el.append(cv, couche); obsTaille.observe(el); guet?.observe(el); } cv.style.touchAction = o.defile ? 'pan-y' : 'none'; ctl.enableZoom = !o.defile; ctl.enableRotate = true; epingler([]); taille(); }
  // appareil lent : moins de pixels d'abord, puis plus d'animation au repos
  let lent = -4; function mesurer(ms) { if (ms > 3000) return; lent = lent < 0 ? lent + 1 : Math.max(0, lent + (ms > 250 ? 3 : ms > 48 ? 1 : -1)); if (lent >= 9 && cran < 2) { cran++; lent = 0; if (cran === 1) { R3.setPixelRatio(1); sol.shadow.mapSize.set(512, 512); sol.shadow.map?.dispose(); sol.shadow.map = null; taille(); majOmbre(); } else uni.uIdle.value = 0; } }
  let av = 0, fige = false, vu = true; const guet = 'IntersectionObserver' in window ? new IntersectionObserver(l => { const v = l[l.length - 1].isIntersecting; if (v && !vu) maj(); vu = v; }) : null;
  function avancer(dt) {
    if (!al) return;
    pasAllure(dt);
    if (scn === 'carriere') marcher(dt);
    if (scn === 'pistes' && pis) traces();
    maj();
  }
  function boucle(t) {
    requestAnimationFrame(boucle);
    const ms = t - av;
    av = t;
    if (!elt || !elt.isConnected || document.hidden || !scn || !vu) return;
    const anime = !fige && (!!uni.uIdle.value || (al && !al.pause));
    if (anime && ms > 0) mesurer(ms);
    const dt = Math.min(.05, ms / 1000 || 0);
    let anim = false;
    if (vol) { const k = Math.min(1, (t - vol.t0) / vol.ms), e = lisse(Math.max(0, k)); ctl.target.lerpVectors(vol.a, vol.b, e); const s = new THREE.Spherical(vol.s0.radius + (vol.r - vol.s0.radius) * e, vol.s0.phi + (vol.ph - vol.s0.phi) * e, vol.s0.theta + vol.dt * e); cam.position.setFromSpherical(s).add(ctl.target); if (k >= 1) vol = null; anim = true; }
    if (piedA) { const k = Math.min(1, (t - piedA.t0) / piedA.ms); piedT = piedA.a + (piedA.b - piedA.a) * lisse(Math.max(0, k)); orPied(); if (k >= 1) piedA = null; anim = true; }
    if (anime) {
      if (uni.uIdle.value) uni.uTime.value += dt;
      if (al && !al.pause) avancer(dt);
      anim = true;
    }
    ctl.update(); if (!sale && !anim) return; if (ombre && R3) { R3.shadowMap.needsUpdate = true; ombre = false; } cam.updateMatrixWorld(); if (pins.length) placerPins(); if (R3) R3.render(S, cam); else secours.render(gr, cam, scn, fils); sale = false; }
  requestAnimationFrame(boucle);
  return { uni, avancer, figer(b) { fige = b; }, cv, monter, scene, voir, silhouette, robe, tapis, eclater, ferrer, allumer, allumerZones, eteindre, toucher, ecran, epingler, pins: () => pins, allure, vitesseAllure, pauseAllure, tempsAllure, battre, figure, lettres, isoler, detailler, disposer, aplomb, plomb, marcheDeCote, past, boards, maj, theme, besoin, zoneDe, dist, M, gr, cam, ctl, S, R3, get etatAllure() { return al; }, get nom() { return scn; }, get vue() { return vue; }, get taille() { return [W, H]; } };
}

// Neuf situations indépendantes. La réussite porte sur l'outil choisi.
// Un geste à côté de la zone indique comment réessayer et ne coûte aucun point.
const GESTES_PANSAGE = [
  ['etrille', 'croupe', 'De la boue sèche colle à sa croupe. Avec quoi la décoller ?',
    'Fais de petits cercles sur les parties charnues. Évite la tête et le bas des membres.',
    ['bouchon', 'brosse-douce', 'cure-pied']],
  ['bouchon', 'epaule', 'Après l’étrille, chasse la terre décollée sur l’épaule.',
    'Passe les poils durs du bouchon dans le sens du poil.',
    ['etrille', 'brosse-douce', 'cure-pied']],
  ['brosse-douce', 'encolure', 'Quelle brosse enlève la poussière fine de l’encolure ?',
    'Après le bouchon, les poils souples de la brosse douce lustrent la robe.',
    ['bouchon', 'etrille', 'cure-pied']],
  ['cure-pied', 'sabot', 'Il reste de la terre sous le sabot. Quel outil choisir ?',
    'Le cure-pied dégage la terre des talons vers la pince. Préserve la fourchette.',
    ['bouchon', 'brosse-douce', 'etrille']],
  ['eponge', 'naseau', 'Avec quoi essuyer doucement le bord du naseau ?',
    'Utilise une éponge propre et humide réservée à la tête.',
    ['peigne', 'bouchon', 'etrille']],
  ['peigne', 'criniere', 'Des mèches de la crinière sont emmêlées.',
    'Démêle une petite mèche à la fois. Commence par les pointes et remonte doucement.',
    ['eponge', 'brosse-douce', 'bouchon']],
  ['epoussette', 'cotes', 'Quel linge passer sur les côtes pour la touche finale ?',
    'L’époussette retire les dernières poussières et fait briller le poil.',
    ['couteau-chaleur', 'peigne', 'bouchon']],
  ['graisse', 'sabot', 'Ton moniteur te demande de graisser la corne du sabot.',
    'La graisse à pieds s’applique au pinceau sur un pied propre.',
    ['cure-pied', 'etrille', 'eponge']],
  ['couteau-chaleur', 'epaule', 'Après la douche, retire le surplus d’eau sur l’épaule.',
    'La lame souple du couteau de chaleur chasse l’eau de la robe.',
    ['epoussette', 'bouchon', 'peigne']]
];

function soins() {
  return GESTES_PANSAGE.map(([p, zone, titre, geste, autres]) => {
    const outil = OUTILS.find(o => o.id === p);
    return {
      k: 'soin', a: 'pansage', id: 'pansage:' + p, p, zone, titre, geste,
      reponse: maj1(outil.nom) + '. ' + geste, c: melange([p, ...autres])
    };
  });
}

// Petites silhouettes pour distinguer les outils même sur une tablette étroite.
const FORMES_PANSAGE = {
  etrille: '<ellipse cx="16" cy="16" rx="13" ry="10" fill="#ffb355"/><ellipse cx="16" cy="16" rx="9" ry="6"/><ellipse cx="16" cy="16" rx="5" ry="2.5"/>',
  bouchon: '<rect x="3" y="6" width="26" height="8" rx="4" fill="#de9768"/><path fill="#f3bf85" d="M6 14h20l3 11H3Z"/><path d="M9 19l-1 6m5-7v7m5-6v6m4-7 1 7"/>',
  'brosse-douce': '<path d="M8 13c0-11 16-11 16 0" stroke-width="4"/><path fill="#fff3d4" d="M5 15h22l2 9q-13 6-26 0Z"/><rect x="3" y="10" width="26" height="7" rx="3" fill="#7cd4bc"/><path d="M10 22v4m6-4v5m6-5v4"/>',
  'cure-pied': '<path d="M20 14l-9 10 4 5-9-3-1-3L16 11" fill="#c6d3e2"/><rect x="17" y="1" width="8" height="19" rx="4" fill="#86cbe4" transform="rotate(42 21 10)"/>',
  eponge: '<path fill="#ffd662" d="M7 6q8-2 17 0 7 2 4 9t-1 8Q18 29 7 26q-7-2-3-10T7 6Z"/><path d="M10 11h1m8 3h1m-8 6h1m9 1h1" stroke-width="3"/>',
  peigne: '<path fill="#bcb1ea" d="M3 9h26v6H3Z"/><path d="M4 15v9m4-9v9m4-9v9m4-9v9m4-9v9m4-9v9m4-9v9"/>',
  epoussette: '<path d="M4 9l21-4 4 19-21 4Z" fill="#b0d1ee"/><path d="M4 9l18 13 3-17M10 25l12-3"/>',
  graisse: '<path fill="#98d4a0" d="M5 13h20l-2 15H7Z"/><rect x="4" y="11" width="22" height="5" rx="2" fill="#5bb795"/><path d="M19 11l5-8 4 2-4 6M12 22h6"/>',
  'couteau-chaleur': '<path fill="#88b8da" d="M3 8q13-7 26 0l-2 5q-11-5-22 0Z"/><path d="M6 13l9 8h2l9-8"/><rect x="13" y="18" width="6" height="11" rx="2" fill="#e69f78"/>'
};
function iconePansage(p) {
  return el('span', {style:'flex:none;display:inline-flex', html:
    `<svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="#203a49" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${FORMES_PANSAGE[p]}</svg>`});
}

async function soin(q, vue, pan) {
  const cible = CHEVAL.find(p => p.id === q.zone);
  const boite = el('div', {class:'choix', role:'radiogroup', 'aria-label':'Outils de pansage'});
  const titre = titreQ(q.titre, 'Glisse un outil sur le + ou choisis-le.');
  const consigne = $('small', titre);
  consigne.setAttribute('role','status');
  const valider = el('button', {class:'btn', type:'button', disabled:true, onclick:appliquer}, 'Utiliser cet outil');
  pan.append(titre, boite, valider);
  let outil = null, fini = false, glisse = null;

  function choisir(p) {
    if (fini || pan.inert) return;
    outil = p;
    for (const b of boite.children) {
      const actif = b.dataset.outil === p.id;
      b.setAttribute('aria-checked', actif);
      b.tabIndex = actif ? 0 : -1;
      b.style.boxShadow = actif ? 'inset 0 0 0 3px var(--cobalt)' : '';
    }
    consigne.textContent = 'Touche le + ou valide ton choix.';
    valider.disabled = false;
    valider.textContent = 'Utiliser ' + p.nom;
  }

  function appliquer() {
    if (!outil || fini || pan.inert || !pan.isConnected || run?.qs[run.i] !== q) return;
    fini = true;
    surTape = null;
    st.epingler([]);
    for (const b of boite.children) {
      b.style.boxShadow = '';
      b.disabled = true;
      if (b.dataset.outil === q.p) b.classList.add('juste');
      else if (b.dataset.outil === outil.id) b.classList.add('faux');
    }
    const ok = outil.id === q.p;
    valider.remove();
    consigne.remove();
    repondre(q, ok, ok ? 'Le bon geste !' : 'Il fallait choisir ' + OUTILS.find(p => p.id === q.p).nom, q.geste, pan);
  }

  function toucherZone(x, y) {
    if (fini || pan.inert) return;
    if (!outil) {
      consigne.textContent = 'Choisis d’abord un outil dans la boîte.';
      return;
    }
    if (juste(cible, st.toucher(x, y), x, y)) appliquer();
    else consigne.textContent = 'Vise le repère sur ' + cible.nom + ' ou utilise le bouton.';
  }

  for (const id of q.c) {
    const p = OUTILS.find(o => o.id === id);
    const b = el('button', {type:'button', class:'rep', 'data-outil':id,
      role:'radio', 'aria-checked':false, tabIndex:boite.childElementCount ? -1 : 0,
      style:'display:flex;align-items:center;gap:7px;line-height:1.13;padding:7px;touch-action:none;user-select:none;overflow-wrap:anywhere;font-size:clamp(14px,4vw,16px)',
      onclick:() => choisir(p)
    }, iconePansage(id), el('span', {}, maj1(p.nom)));
    b.onkeydown = e => {
      const pas = {ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1}[e.key];
      if (!pas || fini) return;
      e.preventDefault();
      const suivant = boite.children[(q.c.indexOf(id) + pas + q.c.length) % q.c.length];
      suivant.focus();
      suivant.click();
    };
    // Le glisser-déposer est facultatif. Le clavier et deux pressions suffisent.
    b.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || fini || pan.inert) return;
      b.setPointerCapture(e.pointerId);
      glisse = {id:e.pointerId, x:e.clientX, y:e.clientY};
    };
    b.onpointermove = e => {
      if (!glisse || glisse.id !== e.pointerId || fini) return;
      if (!glisse.icone) {
        if (Math.hypot(e.clientX-glisse.x,e.clientY-glisse.y) < 10) return;
        choisir(p);
        glisse.icone = iconePansage(id);
        glisse.icone.style.cssText = 'display:flex;position:fixed;z-index:20;pointer-events:none;background:#fff;border-radius:12px;padding:7px;box-shadow:0 3px 12px #112c4933';
        pan.append(glisse.icone);
      }
      glisse.icone.style.left = (e.clientX-22) + 'px';
      glisse.icone.style.top = (e.clientY-46) + 'px';
    };
    b.onlostpointercapture = b.onpointercancel = b.onpointerup = e => {
      if (!glisse || glisse.id !== e.pointerId) return;
      const icone = glisse.icone;
      glisse = null;
      icone?.remove();
      if (!icone || e.type !== 'pointerup') return;
      const r = vue.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) return;
      const point = cibleBtn.getBoundingClientRect();
      if (Math.hypot(e.clientX-point.x-point.width/2,e.clientY-point.y-point.height/2) < 24) appliquer();
      else toucherZone(e.clientX,e.clientY);
    };
    boite.append(b);
  }

  if (!await montrer(vue, 'cheval', {vue:false}) || !pan.isConnected) return;
  st.voir(cible.id === 'croupe' ? 'ensemble' : cible.v || 'ensemble', 0);
  st.allumer(cible);
  const cibleBtn = el('button', {class:'rond', type:'button', 'aria-label':'Appliquer sur ' + cible.nom,
    onclick:() => outil ? appliquer() : consigne.textContent = 'Choisis d’abord un outil dans la boîte.'
  }, el('i', {}, '+'));
  st.epingler([{part:cible, libre:true, el:el('div', {class:'pin'}, cibleBtn)}]);
  surTape = toucherZone;
}

// ====================================================================== SITE
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// espace insécable devant la ponctuation double
const typo = s => typeof s === 'string' ? s.replace(/ (?=[?!:;»])/g, '\u00a0') : s;
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const i in a) { const v = a[i]; if (v == null || (v === false && !i.startsWith('aria-'))) continue; if (i.startsWith('on')) e.addEventListener(i.slice(2), v); else if (i === 'html') e.innerHTML = v; else if (i in e && !['style', 'list'].includes(i)) e[i] = v; else e.setAttribute(i, v); } e.append(...k.flat().filter(x => x != null && x !== false).map(typo)); return e; };
const IC = { retour: '<path d="M15 5l-7 7 7 7"/>', fermer: '<path d="M6 6l12 12M18 6L6 18"/>', cadenas: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', muet: '<path d="M4 9v6h4l5 4V5L8 9zM16 9.500l5 5M21 9.500l-5 5"/>', avant: '<path d="M9 5l7 7-7 7"/>', ok: '<path d="M4 13l5 5L20 6"/>', son: '<path d="M4 9v6h4l5 4V5L8 9zM16 9c1.500 1.600 1.500 4.400 0 6M18.500 6.500c3 3 3 8 0 11"/>' };
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const maj1 = s => s[0].toUpperCase() + s.slice(1), hach = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
QCM.forEach(q => q.id = 'q:' + hach(q[2])); ORAL.forEach(q => q.id = 'o:' + hach(q[2]));
const QC = Object.fromEntries([...QCM, ...ORAL].map(q => [q.id, q]));

// ---------- état et progrès
const CLE = 'passe-ton-galop-dabord', TAPIS = [['moutarde', '#dba019'], ['cerise', '#c3203c'], ['bleu roi', '#2450c4'], ['prune', '#6b2f6a'], ['sapin', '#1f6148']];
let memoireSeule = false;
let etat = { v: 1, niv: 1, robe: 'bai', tapis: '#dba019', m: {}, best: {}, parfaits: {}, son: true, t: 0 };
// Récupérer les entrées valides même si une sauvegarde est incomplète.
function stockageIndisponible() {
  memoireSeule = true;
  const aide = $('#ou-progres');
  if (aide) aide.textContent = 'Le navigateur bloque la sauvegarde. Tes progrès restent disponibles sur cette page uniquement.';
}
try {
  const s = JSON.parse(localStorage.getItem(CLE));
  if (s?.v === 1) {
    const entier = x => Number.isSafeInteger(x) && x >= 0;
    const gardes = (table, ok) => Object.fromEntries(Object.entries(table || {}).filter(([k, v]) => ok(v, k)));
    etat.niv = entier(s.niv) && s.niv >= 1 && s.niv <= 7 ? s.niv : 2;
    etat.ecole = s.ecole;
    if (ROBES.some(r => r.id === s.robe)) etat.robe = s.robe;
    if (TAPIS.some(([, couleur]) => couleur === s.tapis)) etat.tapis = s.tapis;
    if (typeof s.son === 'boolean') etat.son = s.son;
    if (entier(s.t)) etat.t = s.t;
    etat.m = gardes(s.m, x => Array.isArray(x) && entier(x[0]) && x[0] <= 5 && entier(x[1]));
    etat.best = gardes(s.best, (x, k) => entier(x) && (!/^examen[1-7]$/.test(k) || x <= 20));
    etat.parfaits = gardes(s.parfaits, entier);
  }
} catch (e) {
  if (!(e instanceof SyntaxError)) stockageIndisponible();
}
function sauver() {
  etat.t = Date.now();
  try { localStorage.setItem(CLE, JSON.stringify(etat)); }
  catch { stockageIndisponible(); }
}
// boîtes de révision : 0 = à apprendre … 5 = bien su. « Acquis » à partir de 2.
function noter(id, ok) { const x = etat.m[id] || [0, 0, 0]; x[0] = ok ? Math.min(5, x[0] + 1) : Math.max(0, x[0] - 2); x[1]++; x[2] = Date.now(); programmer(id,ok,x[0]); etat.m[id] = x; sauver(); }
const boite = id => (etat.m[id] || [0])[0], acquis = ids => ids.filter(i => boite(i) >= 2).length;
// un Galop est validé avec 16 bonnes réponses sur 20 à l'examen ; il donne une robe
const ADMIS = 16, RECOMPENSE = { 1: 'chocolat', 2: 'cafe-au-lait', 3: 'souris', 4: 'isabelle', 5: 'creme', 6: 'tachete', 7: 'blanc' };
const noteDe = n => etat.best['examen' + n] == null ? null : 20 - etat.best['examen' + n], valide = n => (noteDe(n) ?? 0) >= ADMIS;
const tirer = (ids, n) => melange(ids).map(i => [i, boite(i) + Math.random() * 1.6 - (etat.m[i] ? 0 : .4)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);

// ---------- ateliers
const AT = {
  cheval: { t: 'Le cheval', s: 'cheval', l: CHEVAL, d: 'De la nuque au boulet, toutes les parties du corps.' }, selle: { t: 'La selle', s: 'selle', l: SELLE, d: 'En vue éclatée, jusqu\'aux sanglons.' }, filet: { t: 'Le filet', s: 'filet', l: FILET, d: 'Chaque courroie, à sa place sur la tête.' }, licol: { t: 'Le licol', s: 'licol', l: LICOL, d: 'Pour attacher et mener le cheval.' },
  equiper: { t: 'Équiper le cheval', s: 'equiper', d: 'Choisis le matériel et pose-le au bon endroit.' }, pied: { t: 'Le pied', s: 'pied', l: PIED, d: 'Sole, fourchette, paroi et fer, vus de dessous.' }, pansage: { t: 'Le pansage', s: 'outils', l: OUTILS, d: 'Neuf outils et leur usage.' }, robes: { t: 'Les robes', s: 'cheval', d: 'Quatorze robes, les listes et les balzanes.' }, carriere: { t: 'La carrière', s: 'carriere', d: 'Les lettres et les figures de manège.' }, allures: { t: 'Les allures', s: 'allures', d: 'Le poser des pieds, au ralenti.' },
  mors: { t: 'Les mors', s: 'mors', l: MORS, d: 'Neuf embouchures, du simple filet au mors de bride.' }, protections: { t: 'Les protections', s: 'protec', l: PROTECTIONS, d: 'Guêtres, cloches, bandes et transport.', seul: 1 },
  squelette: { t: 'Le squelette', s: 'squelette', l: SQUELETTE, d: 'Du crâne à la troisième phalange, vu à travers le cheval.' }, muscles: { t: 'Les muscles', s: 'muscles', l: MUSCLES, d: 'Seize groupes, et ce qu\'ils font bouger.' },
  obstacles: { t: 'Les obstacles', s: 'obstacles', l: OBSTACLES, d: 'Du vertical au coffin, en CSO et en cross.' }, enrenements: { t: 'Les enrênements', s: 'enren', l: ENREN, d: 'Martingales, chambon, gogue et matériel de longe.', seul: 1 },
  pistes: { t: 'Le travail sur deux pistes', s: 'pistes', l: PISTES, d: 'Cession, épaule en dedans et rectitude, traces au sol.' }, bride: { t: 'La bride', s: 'bride', l: BRIDE, d: 'Deux mors, quatre rênes et une gourmette.' }, aplombs: { t: 'Les aplombs', s: 'aplombs', l: APLOMBS, d: 'Vingt défauts, de face, de profil et de dos.' } };
const HAUTS = ['mors', 'protections', 'squelette', 'muscles', 'obstacles', 'enrenements', 'pistes', 'bride', 'aplombs'];
const plancher = a => a === 'robes' ? 1 : a === 'carriere' ? 2 : a === 'allures' ? 3 : AT[a].l ? Math.min(...AT[a].l.map(p => p.g)) : 1;
const filtreAtelier = {};
const niveau = a => Math.max(filtreAtelier[a] || etat.niv, plancher(a)), parts = (a, n = niveau(a)) => AT[a].l.filter(p => p.g <= n);
const robesDe = n => ROBES.filter(r => r.g <= n), marquesDe = n => MARQUES.filter(m => m.g <= n), figsDe = n => FIGURES.filter(f => f.g <= n), alluresDe = n => ALLURES.filter(f => f.g <= n), equipDe = n => EQUIPER.filter(e => e.g <= Math.max(2, n));
function idsAtelier(a, n = niveau(a), pile = false) { const f = x => pile ? x.g === n : x.g <= n; if (AT[a].l) return AT[a].l.filter(f).map(p => a + ':' + p.id); if (a === 'robes') return [...ROBES, ...MARQUES].filter(f).map(r => 'robes:' + r.id); if (a === 'carriere') return [...(pile ? n === 5 : n >= 2) ? Object.keys(LETTRES).map(l => 'carriere:' + l) : [], ...FIGURES.filter(f).map(x => 'carriere:' + x.id)]; if (a === 'allures') return ALLURES.filter(f).map(x => 'allures:' + x.id); return EQUIPER.filter(e => pile ? e.g === n : e.g <= Math.max(2, n)).map(e => 'equiper:' + e.id); }
const idsGalop = n => [...Object.keys(AT).flatMap(a => idsAtelier(a, n, true)), ...[...QCM, ...ORAL].filter(q => q[0] === n).map(q => q.id)];
const perche = (a, b, l) => `<div class="perche" role="img" aria-label="${l || a + ' acquis sur ' + b}"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div>`;

// ---------- 3D
let st = null, prog = 0; const charge = f => { prog = f; $$('.attente:not(.alerte)').forEach(e => { $('i', e).style.width = Math.round(f * 100) + '%'; }); };
const pret3D = (async () => { const [T, O] = await Promise.all([import('three'), import('three/addons/controls/OrbitControls.js')]); await document.fonts?.load("800 40px 'Sofia Sans Condensed'").catch(() => { }); st = creerScene(T, O.OrbitControls, charge); return st; })(); pret3D.catch(() => { });
let jeton = 0; const attente = () => el('div', { class: 'attente' }, el('span', {}, 'Le cheval arrive…'), el('div', { class: 'perche', html: `<i style="width:${Math.round(prog * 100)}%"></i>` }));
// Le rendu logiciel couvre les ateliers sans animation ni shader de robe.
const ateliersGL = new Set(['allures', 'carriere', 'pistes', 'robes']);
const sansGL = () => st && !st.R3;
async function montrer(vue, nom, o = {}) {
  const j = ++jeton, w = attente();
  surTape = null;
  if (!st || o.lent !== false) vue.append(w);
  try {
    await pret3D;
    if (j !== jeton) { w.remove(); return false; }
    if (!st.R3 && (o.robeSpeciale || ateliersGL.has(nom) ||
        ['robe','marque','composer'].includes(run?.qs?.[run.i]?.k))) {
      throw new Error('WebGL indisponible');
    }
    st.monter(vue, o);
    await st.scene(nom, o);
    if (j !== jeton) { w.remove(); return false; }
    st.robe(etat.robe); st.tapis(etat.tapis);
    w.remove();
    return true;
  } catch (e) {
    if (j !== jeton) { w.remove(); return false; }
    if (!w.isConnected) vue.append(w);
    const webgl = /webgl/i.test(e?.message);
    if (!webgl) console.error(e);
    w.classList.add('alerte');
    w.replaceChildren(el('span', {}, webgl ?
      'Cet atelier nécessite WebGL. Essaie avec une version récente de Safari, Chrome ou Firefox.' :
      'La 3D n’a pas pu se charger. Vérifie ta connexion, puis recharge la page.'));
    if (webgl && st) w.append(el('a', {href: '#ateliers'}, 'Voir les ateliers disponibles'));
    else w.append(el('button', {class:'btn', onclick:()=>route()}, 'Réessayer'));
    return false;
  }
}
let surTape = null, app = null;
{
  // Un seul doigt immobile. Ni la fin d'un pincement, ni un aller-retour
  // pour faire pivoter le cheval ne doivent compter comme une réponse.
  let debut = null;
  addEventListener('pointerdown', e => {
    debut = e.isPrimary && e.button === 0 && e.target === st?.cv && surTape
      ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, action: surTape } : null;
  });
  const aBouge = e => Math.hypot(e.clientX - debut.x, e.clientY - debut.y) >= 9;
  addEventListener('pointermove', e => {
    if (debut?.id === e.pointerId && aBouge(e)) debut = null;
  });
  addEventListener('pointercancel', () => { debut = null; });
  addEventListener('pointerup', e => {
    const ok = debut?.id === e.pointerId && e.target === st?.cv && debut.action === surTape &&
      !aBouge(e) && e.timeStamp - debut.t < 700;
    debut = null;
    if (ok) surTape(e.clientX, e.clientY);
  });
}

// ---------- reconnaissance d'une réponse sur le modèle
const ALIAS = { 'boucles-filet': ['montant', 'sous-gorge'], 'l-anneaux': ['l-montant', 'l-muserolle', 'l-tetiere'] };
const contient = (p, h) => { if (!h) return false; if (p.z) return p.z.includes(h.zone); if (!h.piece) return false; if (ALIAS[h.piece]) return ALIAS[h.piece].includes(p.id); return p.m.includes(h.piece) && (!p.f || p.f(h.repos) > -(AT.pied.l.includes(p) ? (p.id.startsWith('lacune') ? .003 : 5) : .008)); };
function juste(p, h, x, y) { if (contient(p, h)) return true;
  // Une zone déjà identifiée a priorité sur la tolérance en pixels.
  if (st.nom === 'squelette' || h?.piece || h?.zone) return false;
  const e = st.ecran(p), b = st.cv.getBoundingClientRect(); return !!(e && e.f > 0 && Math.hypot(e.x - (x - b.left), e.y - (y - b.top)) < 20); }
function nommer(a, h, n) { if (!h) return null; const l = AT[a].l; const c = l.filter(p => contient(p, h) && p.g <= n).sort((p, q) => p.z ? p.z.length - q.z.length : (q.f ? 1 : 0) - (p.f ? 1 : 0) || p.m.length - q.m.length); if (c[0]) return c[0]; const d = l.filter(p => contient(p, h)).sort((p, q) => p.z ? p.z.length - q.z.length : 0)[0]; return d || (NOMZ[h.zone] ? { nom: NOMZ[h.zone], z: [h.zone], id: h.zone } : null); }
const VUE_OS = {
  crane: 'tete', mandibule: 'tete',
  thoraciques: 'colonne', lombaires: 'colonne', sacrum: 'colonne', 'cotes-os': 'colonne',
  radius: 'ant', ulna: 'ant', carpe: 'ant', metacarpe: 'ant',
  femur: 'post', rotule: 'post', tibia: 'post', tarse: 'post', metatarse: 'post',
  phalange1: 'pied', phalange2: 'pied', phalange3: 'pied', sesamoides: 'pied', naviculaire: 'pied'
};
const CADRES_OS = [['ensemble', 'Entier'], ['tete', 'Tête'], ['colonne', 'Dos'], ['ant', 'Avant'], ['post', 'Arrière'], ['pied', 'Pied']];
const vueDe = (a, p) => a === 'squelette' ? VUE_OS[p.id] || 'ensemble' : a === 'obstacles' ? 'seul' : a === 'bride' ? DETAIL_BRIDE.includes(p.id) ? 'detail' : ['b-mors', 'b-filet', 'b-gourmette'].includes(p.id) ? 'mors' : 'ensemble' : a === 'enrenements' ? { 'e-cavecon': 'tete', 'e-surfaix': 'surfaix' }[p.id] || 'ensemble' : a === 'cheval' || a === 'muscles' ? p.v || 'ensemble' : a === 'pied' ? ['paroi', 'pied-couronne'].includes(p.id) ? 'cote' : ['pince', 'mamelles'].includes(p.id) ? 'avant' : 'dessous' : 'ensemble';
const cache3 = p => ['sanglons', 'panneau', 'gouttiere', 'faux-quartier', 'taquet', 'couteau'].includes(p.id);
function preparer(a, p, ms = 500) { if (a === 'selle') { const e = cache3(p) ? 1 : 0; st.eclater(e); st.voir(e ? 'eclate' : 'ensemble', ms); } else { if (a === 'pied') st.ferrer(p.id === 'fer' || p.id === 'clous'); if (AT[a].seul) st.isoler(p); if (a === 'bride') st.detailler(DETAIL_BRIDE.includes(p.id)); if (a === 'obstacles') st.disposer([p.id]); st.voir(vueDe(a, p), ms); } }

// ====================================================================== ACCUEIL
const nivs = [1, 2, 3, 4, 5, 6, 7];
// ====================================================================== ATELIERS : DÉCOUVRIR
const MODES = { pansage:['voir','soin','trouver','nommer','placer'], cheval: ['voir', 'trouver', 'nommer', 'placer'], robes: ['voir', 'nommer', 'composer'], carriere: ['voir', 'trouver', 'nommer', 'placer'], allures: ['voir', 'nommer', 'ordre'], equiper: ['equiper'], protections: ['voir', 'nommer'], enrenements: ['voir', 'nommer'], aplombs: ['voir', 'nommer'], pistes: ['voir', 'nommer', 'regler'] }, NOMM = { soin:'Soigner', regler: 'Régler', voir: 'Découvrir', trouver: 'Trouver', nommer: 'Nommer', placer: 'Placer', composer: 'Composer', ordre: 'Dans l\'ordre' };
const modesDe = a => MODES[a] || MODES.cheval;
function barre(titre, retour, ...fin) { return el('div', { class: 'barre' }, el('button', { class: 'ico', 'aria-label': 'Retour', onclick: retour, html: ico('retour') }), el('h1', { tabIndex: -1 }, titre), ...fin); }
const onglets = (a, actif) => el('div', { class: 'modes', role: 'tablist' }, modesDe(a).map(m => el('button', { role: 'tab', 'aria-selected': m === actif, onclick: () => m === 'voir' ? atelier(a) : lancer(serie(a, m), AT[a].t, a, a + ':' + m) }, NOMM[m])));
const choixNiveau = a => { const n = plancher(a); return el('select', { id: 'filtre', 'aria-label': 'Jusqu\'à quel Galop', onchange(e) { filtreAtelier[a] = +e.target.value; atelier(a); } }, nivs.filter(x => x >= n).map(x => el('option', { value: x, selected: x === niveau(a) }, 'Galop ' + x))); };
function page(cls = 'app') { jeton++; surTape = null; $('#accueil').hidden = true; app = $('#app'); app.hidden = false; app.className = ''; app.replaceChildren(); const m = el('main', { class: cls }); app.append(m); scrollTo(0, 0); return m; }
async function atelier(a) {
  if (a === 'equiper') return lancer(serie(a, 'equiper'), AT[a].t, a, 'equiper'); const m = page(), vue = el('div', { class: 'vue' }), pan = el('div', { class: 'panneau' }); m.append(barre(AT[a].t, () => aller('ateliers'), choixNiveau(a)), vue, pan); $('h1', m).focus({ preventScroll: true });
  pan.append(onglets(a, 'voir')); const corps = el('div', { style: 'display:contents' }); pan.append(corps); if (a === 'robes') return voirRobes(vue, corps); if (a === 'carriere') return voirCarriere(vue, corps); if (a === 'allures') return voirAllures(vue, corps); if (a === 'aplombs') return voirAplombs(vue, corps); if (a === 'pistes') return voirPistes(vue, corps);
  const os = a === 'squelette';
  let cadrages;
  if (os) {
    // Réserver la place des commandes hors du canevas pour les petits écrans.
    m.classList.add('atelier-os');
    cadrages = el('div', { class: 'cadres-os', role: 'group', 'aria-label': 'Cadrage du squelette' });
    const scene = el('div', { class: 'scene-os' });
    vue.replaceWith(scene);
    scene.append(cadrages, vue);
    const corpsVisible = el('button', {
      class: 'silhouette', 'aria-pressed': 'true', disabled: true, title: 'Afficher ou masquer la silhouette du cheval',
      onclick() {
        const visible = this.getAttribute('aria-pressed') !== 'true';
        this.setAttribute('aria-pressed', visible);
        st.silhouette(visible);
      },
      html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="barre-oeil" d="M3 3L21 21"/></svg><span>Silhouette</span>',
      'aria-label': 'Silhouette du cheval'
    });
    $('.barre', m).insertBefore(corpsVisible, $('#filtre', m));
  }
  const l = parts(a), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), puces = el('div', { class: 'puces' }, l.map(p => el('button', { class: 'puce', 'aria-pressed': false, 'data-p': p.id, onclick: () => choisir(p) }, maj1(p.nom)))); let cur = null, ecl = null;
  puces.inert = true;
  function consigne() { fiche.replaceChildren(el('h2', {}, { pansage: 'Touche un outil', mors: 'Touche un mors', squelette: 'Touche un os', muscles: 'Touche un muscle' }[a] || 'Touche une partie'), el('p', {}, os ? 'Choisis un nom ou touche le squelette. Fais glisser pour tourner, pince pour zoomer.' : 'Ou choisis un nom dans la liste. Tu peux faire tourner le modèle et zoomer.')); }
  consigne(); corps.append(fiche, puces);
  if (!await montrer(vue, AT[a].s)) return;
  puces.inert = false;
  const o = el('div', { class: 'outils' }); vue.append(o); if (a === 'cheval') o.append(...[['ensemble', 'Entier'], ['tete', 'Tête'], ['avant', 'Avant'], ['arriere', 'Arrière'], ['membres', 'Membres']].map(([v, n]) => el('button', { onclick: () => st.voir(v) }, n)));
  if (a === 'selle') { ecl = el('input', { type: 'range', id: 'eclate', min: 0, max: 100, value: 0, oninput(e) { st.eclater(e.target.value / 100); }, onchange(e) { st.voir(e.target.value > 40 ? 'eclate' : 'ensemble'); } }); o.append(el('label', {}, 'Vue éclatée', ecl)); }
  if (a === 'pied') { const f = el('button', { 'aria-pressed': false, onclick() { const b = f.getAttribute('aria-pressed') !== 'true'; f.setAttribute('aria-pressed', b); st.ferrer(b);
    if (!b && ['fer', 'clous'].includes(cur?.id)) {
      st.eteindre(); st.epingler([]); cur = null; consigne();
      $$('.puce', puces).forEach(b => b.setAttribute('aria-pressed', 'false'));
    }
  } }, 'Avec le fer'); o.append(el('button', { onclick: () => st.voir('dessous') }, 'De dessous'), el('button', { onclick: () => st.voir('cote') }, 'De côté'), f); }
  function cadreActif(v) {
    for (const b of cadrages.children) b.setAttribute('aria-pressed', b.dataset.vue === v);
  }
  if (os) {
    $('.silhouette', m).disabled = false;
    cadrages.append(...CADRES_OS.map(([v, libelle]) => el('button', {
      'data-vue': v, onclick() {
        st.voir(v);
        cadreActif(v);
        if (!cur) return;
        st.eteindre(); st.epingler([]); cur = null; consigne();
        $$('.puce', puces).forEach(b => b.setAttribute('aria-pressed', 'false'));
      }
    }, libelle)));
    cadreActif('ensemble');
  }
  if (a === 'muscles') o.append(...[['ensemble', 'Entier'], ['avant', 'Avant'], ['arriere', 'Arrière'], ['dessus', 'Dessus'], ['sous', 'Dessous']].map(([v, n]) => el('button', { onclick: () => st.voir(v) }, n)));
  if (a === 'bride') o.append(...[['ensemble', 'Entière'], ['mors', 'La bouche'], ['detail', 'Le mors seul']].map(([v, n]) => el('button', { onclick: () => { st.detailler(v === 'detail'); st.voir(v); } }, n)));
  if (a === 'enrenements') o.append(...[['ensemble', 'Entier'], ['tete', 'Tête']].map(([v, n]) => el('button', { onclick: () => st.voir(v) }, n)));
  function choisir(p, tape) { cur = p; st.eteindre(); const seul = AT[a].seul, ob = a === 'obstacles'; if (!ob && a !== 'protections') st.allumer(p); if (seul) st.isoler(p); if (ob) st.disposer([p.id]); if (a === 'bride') st.detailler(DETAIL_BRIDE.includes(p.id) || tape && st.vue === 'detail'); if (a === 'selle' && cache3(p) && ecl.value < 40) { ecl.value = 100; st.eclater(1); st.voir('eclate'); } else if (!tape) a === 'selle' ? st.voir(ecl.value > 40 ? 'eclate' : 'ensemble') : st.voir(vueDe(a, p)); if (a === 'pied' && ['fer', 'clous'].includes(p.id)) $('[aria-pressed]', o).setAttribute('aria-pressed', true);
    if (os) cadreActif(st.vue);
    st.epingler([{ part: p, impact: os && tape?.point, libre: 1, el: el('div', { class: 'pin nom' }, el('span', { class: 'plaque' }, maj1(p.nom))) }]); $$('.puce', puces).forEach(b => { const x = b.dataset.p === p.id; b.setAttribute('aria-pressed', x); if (x) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
    const i = l.indexOf(p), va = d => choisir(l[(i + d + l.length) % l.length]); fiche.replaceChildren(el('div', { class: 'nav' }, el('h2', { style: 'margin:0 auto 0 0' }, maj1(p.nom)), i >= 0 && el('button', { class: 'ico', 'aria-label': 'Précédent', onclick: () => va(-1), html: ico('retour') }), i >= 0 && el('button', { class: 'ico', 'aria-label': 'Suivant', onclick: () => va(1), html: ico('avant') })), el('p', {}, p.def || ''), p.g ? el('small', {}, `Au programme du Galop ${p.g}`) : ''); }
  if (AT[a].seul || a === 'obstacles') return choisir(l[0]); surTape = (x, y) => { const h = st.toucher(x, y), p = nommer(a, h, niveau(a)); if (p) choisir(p, h); }; }

async function voirRobes(vue, corps) { const n = niveau('robes'), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), rs = robesDe(n), ms = marquesDe(n); let r = rs.find(x => x.id === etat.robe) || rs[0], mk = null; const pr = el('div', { class: 'puces' }), pm = el('div', { class: 'puces' });
  const peindre = () => { const m = MARQUES.find(x => x.id === mk);
    const contraste = m && (r.rose || ['gris','pie','tachete','blanc','creme'].includes(r.id));
    const exemple = contraste ? rs.find(x => x.id === 'bai') || r : r;
    st.robe(exemple.id, m?.face, m?.sock); const o = m || r; fiche.replaceChildren(el('h2', {}, maj1(o.nom)), el('p', {}, o.def), el('small', {}, contraste ? 'Marque montrée sur un bai pour mieux la distinguer.' : `Au programme du Galop ${o.g}`)); pr.replaceChildren(...rs.map(x => el('button', { class: 'puce', 'aria-pressed': x === exemple, onclick() { r = x; mk = null; peindre(); st.voir('ensemble'); } }, el('i', { style: `background:${x.mode === 3 ? 'linear-gradient(120deg,#5b301b 50%,#f0ede6 50%)' : `linear-gradient(120deg,${x.b} 60%,${x.c} 60%)`}` }), maj1(x.nom)))); pm.replaceChildren(...ms.map(x => el('button', { class: 'puce', 'aria-pressed': x.id === mk, onclick() { mk = mk === x.id ? null : x.id; peindre(); st.voir(!mk ? 'ensemble' : mk === 'balzane' ? 'ant' : 'tete'); } }, maj1(x.nom)))); };
  corps.append(fiche, pr, pm); if (await montrer(vue, 'cheval', {robeSpeciale: true})) { vue.append(el('div', { class: 'outils' }, [['ensemble', 'Entier'], ['tete', 'Tête'], ['membres', 'Membres']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)))); peindre(); } }
async function voirCarriere(vue, corps) { const n = niveau('carriere'), fs = figsDe(n), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), pu = el('div', { class: 'puces' }); fiche.append(el('h2', {}, 'Les lettres'), el('p', {}, 'En partant de A et en tournant à main droite : A, K, E, H, C, M, B, F. A est du côté de l\'entrée. Choisis une figure pour la voir tracée.'));
  pu.append(...fs.map(f => el('button', { class: 'puce', 'aria-pressed': false, onclick(e) { $$('.puce', pu).forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); st.figure(f); fiche.replaceChildren(el('h2', {}, maj1(f.nom)), el('p', {}, f.def), el('small', {}, `Au programme du Galop ${f.g}`)); } }, maj1(f.nom)))); pu.inert = true; corps.append(fiche, pu); if (await montrer(vue, 'carriere')) { pu.inert = false; st.lettres(); } }
// ---------- aplombs : un cheval d'aplomb qu'on déforme, avec son fil à plomb
const NORMAL = { id: 'normal', nom: "d'aplomb", v: 'ap-ant', def: "De profil, le fil partage l'antérieur en deux jusqu'au boulet, puis tombe derrière les talons. De face, il suit le milieu du membre.", d: null };
async function voirAplombs(vue, corps) { const l = [NORMAL, ...APLOMBS], fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), pu = el('div', { class: 'puces' }); let cur = NORMAL; corps.append(fiche, pu);
  const montre = v => { st.plomb(v); st.voir(v); }, choisir = p => { cur = p; st.aplomb(p.d); montre(p.v); const i = l.indexOf(p), va = d => choisir(l[(i + d + l.length) % l.length]); fiche.replaceChildren(el('div', { class: 'nav' }, el('h2', { style: 'margin:0 auto 0 0' }, maj1(p.nom)), el('button', { class: 'ico', 'aria-label': 'Précédent', onclick: () => va(-1), html: ico('retour') }), el('button', { class: 'ico', 'aria-label': 'Suivant', onclick: () => va(1), html: ico('avant') })), el('p', {}, p.def), el('small', {}, VUE_AP[p.v])); $$('.puce', pu).forEach(b => { const x = b.dataset.p === p.id; b.setAttribute('aria-pressed', x); if (x) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }); };
  pu.append(...l.map(p => el('button', { class: 'puce', 'data-p': p.id, 'aria-pressed': false, onclick: () => choisir(p) }, maj1(p.nom)))); pu.inert = true; if (!await montrer(vue, 'aplombs', { vue: 'ap-ant' })) return; pu.inert = false; st.robe('alezan'); vue.append(el('div', { class: 'outils' }, [['ap-ant', 'Devant, profil'], ['ap-face', 'De face'], ['ap-post', 'Derrière, profil'], ['ap-dos', 'De dos']].map(([v, t]) => el('button', { onclick: () => montre(v) }, t)))); choisir(NORMAL); }
// ---------- travail de côté
const vuesPiste = () => el('div', { class: 'outils' }, [['ensemble', 'De trois quarts'], ['dessus', 'Du ciel'], ['face', 'De face']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)));
async function voirPistes(vue, corps) { const n = niveau('pistes'), l = PISTES.filter(p => p.g <= (n > 6 ? 8 : n)), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), pu = el('div', { class: 'puces' }); corps.append(fiche, pu); const choisir = p => { const t = st.marcheDeCote(p); fiche.replaceChildren(el('h2', {}, maj1(p.nom)), el('p', {}, p.def), el('small', {}, `Traces jaunes : antérieurs. Bleues : postérieurs. ${p.g > 7 ? 'Au-delà du Galop 7' : 'Au programme du Galop ' + p.g}`)); $$('.puce', pu).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p.id)); };
  pu.append(...l.map(p => el('button', { class: 'puce', 'data-p': p.id, 'aria-pressed': false, onclick: () => choisir(p) }, maj1(p.nom)))); pu.inert = true; if (!await montrer(vue, 'pistes')) return; pu.inert = false; vue.append(vuesPiste()); choisir(l[l.length > 2 ? 2 : 0]); }
let audio = null; const clop = (i) => { if (!audio) return; const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(i ? 190 : 260, t); o.frequency.exponentialRampToValueAtTime(70, t + .07); g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .11); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .12); };
const etiqPieds = () => ['AG', 'AD', 'PG', 'PD'].map(p => ({ pied: p, el: el('div', { class: 'pin nom' }, el('span', { class: 'plaque', style: 'font-size:14px;padding:4px 7px 3px' }, p)) }));

async function voirAllures(vue, corps) {
  const l = alluresDe(niveau('allures')), fiche = el('div', {class:'fiche'}),
    pu = el('div', {class:'puces'}), pas = el('div', {class:'foulees'});
  let v = .4;
  const pause = el('button', {class:'commande', onclick(){
    st.pauseAllure(!st.etatAllure.pause); actualiser();
  }}, 'Pause');
  const suivant = el('button', {class:'commande', onclick(){
    st.tempsAllure(st.etatAllure.temps+1); actualiser();
  }}, 'Temps suivant');
  function actualiser(){
    pause.textContent = st.etatAllure.pause ? 'Reprendre' : 'Pause';
    $$('.appui',pas).forEach((b,i)=>b.setAttribute('aria-pressed',i===st.etatAllure.temps));
  }
  function jouer(x){
    fiche.replaceChildren(el('h2',{},maj1(x.nom)),el('p',{},x.def));
    pas.replaceChildren(...x.temps.map((t,i)=>el('button',{class:'appui',onclick(){
      st.tempsAllure(i); actualiser();
    }},el('b',{},i+1),t.map(p=>PIEDS[p]).join(' et '))));
    pu.replaceChildren(...l.map(q=>el('button',{class:'puce','aria-pressed':q===x,onclick:()=>jouer(q)},maj1(q.nom))));
    st.allure(x,v); actualiser();
  }
  if (!await montrer(vue, 'allures')) return;
  st.battre.length = 0;
  st.battre.push(clop,actualiser);
  st.epingler(etiqPieds());
  const son = el('button', {'aria-pressed':!!audio, onclick(){
    if (audio) {audio.close();audio=null;} else try{audio=new AudioContext();}catch{}
    this.setAttribute('aria-pressed',!!audio);
  }}, 'Son des pas');
  corps.append(fiche,el('div',{class:'etapes'},pause,suivant,son),pas,pu);
  corps.append(el('div',{class:'vitesse'}, el('label',{}, 'Vitesse',
    el('input',{type:'range',id:'vitesse',min:12,max:100,value:v*100,oninput(e){
      v=+e.target.value/100; st.vitesseAllure(v);
    }}))));
  jouer(l[0]);
}
// ====================================================================== PARCOURS : fabrication des questions
const cles = (a, n = niveau(a)) => parts(a, n).map(p => p.id), P_ = (a, id) => AT[a].l.find(p => p.id === id);
const melangeur = (a, p, n) => { const chev = q => p.z ? q.z.some(z => p.z.includes(z)) : q.m.some(m => p.m.includes(m)) && !(p.f && q.f); let c = AT[a].l.filter(q => q !== p && q.nom !== p.nom && q.g <= Math.max(n, plancher(a)) && !chev(q)); if (c.length < 3) c = AT[a].l.filter(q => q !== p && q.nom !== p.nom && !chev(q)); const pr = melange(c.filter(q => q.v === p.v)); c = [...pr.slice(0, 3), ...melange(c.filter(q => !pr.includes(q)))]; return melange([p, ...c.slice(0, 3)]).map(q => q.id); };
const qTrouver = (a, id) => ({ k: 'trouver', a, p: id, id: a + ':' + id }), qNommer = (a, id, n) => ({ k: 'nommer', a, p: id, c: melangeur(a, P_(a, id), n), id: a + ':' + id });
const quatre = (l, x) => melange([x, ...melange(l.filter(y => y !== x)).slice(0, 3)]).map(y => y.id);
const qQcm = q => Array.isArray(q[3]) ? { k: 'multi', q: q.id, o: melange([...q[3], ...q[4]].map((_, i) => i)), id: q.id } : { k: 'qcm', q: q.id, o: melange([0, 1, 2, 3]), id: q.id };
const qRobe = (r, n) => ({ k: 'robe', r: r.id, c: quatre(ROBES.filter(x => x.g <= Math.max(n, 2)), r), id: 'robes:' + r.id }), qMarque = m => ({ k: 'marque', m: m.id, r: melange(['bai', 'alezan', 'noir'])[0], c: quatre(MARQUES, m), id: 'robes:' + m.id });
const qFigure = f => ({ k: 'figure', f: f.id, c: quatre(FIGURES, f), id: 'carriere:' + f.id }), qLettre = l => ({ k: 'lettre', l, id: 'carriere:' + l }), qAllure = (x, n) => ({ k: 'allure', al: x.id, c: quatre(ALLURES.filter(y => y.g <= Math.max(4, n)), x), id: 'allures:' + x.id }), qOrdre = x => ({ k: 'ordre', al: x.id, id: 'allures:' + x.id });
const proches = (a, id, n) => { const p = P_(a, id), l = AT[a].l.filter(q => q !== p), pr = melange(l.filter(q => a !== 'aplombs' || q.v === p.v)); return melange([p, ...pr.slice(0, 3)]).map(q => q.id); }, qAplomb = id => ({ k: 'aplomb', a: 'aplombs', p: id, c: proches('aplombs', id), id: 'aplombs:' + id }), qPiste = id => ({ k: 'piste', a: 'pistes', p: id, c: proches('pistes', id), id: 'pistes:' + id }), qRegler = id => ({ k: 'regler', a: 'pistes', p: id, id: 'pistes:' + id });
function serie(a, m) { const n = niveau(a);
  if (m === 'soin') return soins().filter(q=>P_('pansage',q.p).g<=n);
  if (a === 'robes') { const ids = idsAtelier('robes', n), pick = tirer(ids, 10); if (m === 'nommer') return pick.map(i => { const x = i.slice(6), r = ROBES.find(q => q.id === x); return r ? qRobe(r, n) : qMarque(MARQUES.find(q => q.id === x)); }); return Array.from({ length: 5 }, () => { const r = melange(robesDe(n).filter(x => !x.rose && x.mode !== 3 && x.mode !== 4))[0], f = n >= 3 ? melange(['', 'en-tete', 'liste'])[0] : '', s = [0, 1, 2, 3].map(() => n >= 3 && Math.random() < .35 ? 1 : 0); return { k: 'composer', id: 'robes:' + r.id, r: r.id, f, s }; }); }
  if (a === 'carriere') {
    if (m === 'placer') return [{ k: 'lettres', n: 8 }];
    if (m === 'trouver') return melange(Object.keys(LETTRES).filter(l => l !== 'A')).map(qLettre);
    const ids = figsDe(n).map(f => 'carriere:' + f.id);
    return tirer(ids, 7).map(id => qFigure(FIGURES.find(f => 'carriere:' + f.id === id)));
  }
  if (a === 'allures') { const l = alluresDe(n); return melange([...l, ...l, ...l]).slice(0, m === 'ordre' ? Math.min(5, l.length * 2) : 6).map(x => m === 'ordre' ? qOrdre(x) : qAllure(x, n)); }
  if (a === 'aplombs') return tirer(cles(a, n).map(i => a + ':' + i), 10).map(i => qAplomb(i.slice(8))); if (a === 'pistes') { const l = cles(a, n); return m === 'regler' ? melange(l).map(qRegler) : melange([...l, ...l]).slice(0, 5).map(qPiste); }
  if (a === 'equiper') { const e = equipDe(n); return [{ k: 'equiper', l: e.map(x => x.id), n: e.length }]; }
  const l = tirer(cles(a, n).map(i => a + ':' + i), 10).map(i => i.slice(a.length + 1)); if (m === 'placer') return [{ k: 'placer', a, n: 5 }, { k: 'placer', a, n: 5, bis: 1 }]; return melange(l).map(i => m === 'trouver' ? qTrouver(a, i) : qNommer(a, i, n)); }
// une notion devient une question ; b alterne « trouver » et « nommer »
function faire(i, n, b) { const a = i.slice(0, i.indexOf(':')), x = i.slice(i.indexOf(':') + 1);
  if (a === 'robes') { const r = ROBES.find(q => q.id === x); return r ? qRobe(r, n) : qMarque(MARQUES.find(q => q.id === x)); }
  if (a === 'carriere') return LETTRES[x] ? x === 'A' ? null : qLettre(x) : qFigure(FIGURES.find(f => f.id === x));
  if (a === 'allures') { const l = ALLURES.find(q => q.id === x); return b ? qOrdre(l) : qAllure(l, n); }
  if (a === 'aplombs') return qAplomb(x); if (a === 'pistes') return b ? qRegler(x) : qPiste(x); return a === 'equiper' ? null : b && !AT[a].seul ? qTrouver(a, x) : qNommer(a, x, n); }
// tire nb notions en variant les ateliers, puis complète s'il en manque
function piocher(pool, n, nb) { const l = tirer([...new Set(pool)], pool.length), out = [], reste = [], vus = {}; for (const i of l) { const a = i.slice(0, i.indexOf(':')); if ((vus[a] = (vus[a] || 0) + 1) > Math.ceil(nb / 3)) { reste.push(i); continue; } if (out.length < nb) { const q = faire(i, n, out.length % 2); if (q) out.push(q); } }
  for (const i of reste) if (out.length < nb) { const q = faire(i, n, out.length % 2); if (q) out.push(q); } return out.sort((p, q) => (p.a || p.k).localeCompare(q.a || q.k)); }
const vues3D = Object.keys(AT).filter(a => a !== 'equiper'), pile3D = n => vues3D.filter(a => !sansGL() || !ateliersGL.has(a)).flatMap(a => idsAtelier(a, n, true));
// le niveau demandé, et rien d'autre
const trois = (n, nb) => piocher(pile3D(n), n, nb);
const theorie = (n, nb) => { const l = QCM.filter(q => q[0] === n); return tirer(l.map(q => q.id), nb).map(i => qQcm(QC[i])); };
const oraux = (n, nb) => tirer(ORAL.filter(q => q[0] === n).map(q => q.id), nb).map(i => ({ k: 'oral', q: i, id: i }));
// quelques rappels des deux Galops précédents, signalés comme tels
const rappels = (n, nb) => n < 2 ? [] : piocher([...pile3D(n - 1), ...(n > 2 ? pile3D(n - 2) : [])], n, nb);
function parcoursMixte(n) { const t = trois(n, n < 4 ? 5 : 4), o = oraux(n, 1), r = rappels(n, n < 4 ? 2 : 1); return [...t, ...theorie(n, 10 - t.length - o.length - r.length), ...o, ...r]; }
function examen(n) { const t = trois(n, n < 4 ? 10 : 8), o = oraux(n, 3); return [...theorie(n, 20 - t.length - o.length), ...t, ...o]; }
// Galop et thème d'une question
function origine(q) { if (QC[q.q]) return [QC[q.q][0], QC[q.q][1]]; if (q.k === 'lettre' || q.k === 'lettres') return [5, AT.carriere.t]; if (q.p) return [P_(q.a, q.p).g, AT[q.a].t]; const l = { robe: [ROBES, q.r, 'robes'], composer: [ROBES, q.r, 'robes'], marque: [MARQUES, q.m, 'robes'], figure: [FIGURES, q.f, 'carriere'], allure: [ALLURES, q.al, 'allures'], ordre: [ALLURES, q.al, 'allures'] }[q.k]; return l ? [l[0].find(x => x.id === l[1]).g, AT[l[2]].t] : null; }

// ====================================================================== PARCOURS : déroulement
let run = null; const total = r => r.qs.reduce((s, q) => s + (q.n || 1), 0);
function lancer(qs, titre, retour, cle, exam, options={}) { if (!qs?.length) return; const m = /^(mixte|examen|trois|theorie|oral)(\d)/.exec(cle || ''); run = { qs, titre, retour, cle, exam: !!exam, niv: m ? +m[2] : 0, i: 0, res: [], err: [], ...options }; aller('parcours'); }

function progressionQuiz() {
  const t=total(run);
  return el('div',{class:'avancement',role:'progressbar','aria-label':'Réponses',
    'aria-valuemin':0,'aria-valuemax':t,'aria-valuenow':run.res.length},
    Array.from({length:t},(_,i)=>el('i',{class:run.res[i]===1?'bon':run.res[i]===0?'erreur':i===run.res.length?'ici':''})));
}
let touches = null; addEventListener('keydown', e => { if (!touches || e.repeat || e.target.matches('input,select') || $('.panneau[inert]')) return; if (e.key === 'Enter' && $('.suite .btn') && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); $('.suite .btn').click(); } else if (/^[1-4]$/.test(e.key)) $$('.choix button')[e.key - 1]?.click(); });
function parcours() { if (!run) return aller('accueil', true); if (run.i >= run.qs.length) return bilan(); const q = run.qs[run.i], txt = ['qcm', 'multi', 'oral'].includes(q.k), m = page('app' + (txt ? ' texte' : '')), vue = el('div', { class: 'vue' }), pan = el('div', { class: 'panneau' }); touches = true;
  m.append(el('div', { class: 'barre' }, el('button', { class: 'ico', 'aria-label': 'Quitter la séance', onclick: () => { const r = run.retour; run = null; aller(r === 'equiper' ? 'ateliers' : r); }, html: ico('fermer') }), progressionQuiz(), el('span', { style: 'font-weight:700;min-width:44px;text-align:right' }, compte())), vue, pan); if (txt) vue.append(el('img',{src:'img/'+(q.k==='oral'?'pomelo':'revoir')+'.svg',alt:''}));
  const o = origine(q); if (o) pan.append(el('p', { class: 'niveau' }, el('b', {}, run.niv && o[0] < run.niv ? `Rappel du Galop ${o[0]}` : `Galop ${o[0]}`), `, ${o[1][0].toLowerCase() + o[1].slice(1)}`)); // Les consignes restent visibles pendant le chargement, mais une question
  // visuelle ne peut pas être validée avant l'apparition de son modèle.
  if (!txt) pan.inert = true;
  jeu[q.k](q, vue, pan).then(() => {
    if (!txt && pan.isConnected && !$('.attente', vue)) pan.inert = false;
  });
}
const compte = () => `${Math.min(run.res.length + 1, total(run))}/${total(run)}`, actualiserQuiz = () => { const h = $('.avancement'); if (h) { h.nextSibling.textContent = compte(); h.replaceWith(progressionQuiz()); } };
// une réponse : ok, explication, suite
function repondre(q, ok, titre, texte, pan, auto) {
  if (!pan.isConnected || run?.qs[run.i] !== q || $('.suite', pan)) return;
  run.res.push(ok ? 1 : 0); if (q.id) noter(q.id, ok); if (!ok) run.err.push({ q, titre: enonce(q), rep: solution(q) }); actualiserQuiz(); surTape = null; suite(ok, titre, texte, pan, auto); }

function suite(ok, titre, texte, pan) {
  const r=run, i=r.i;
  const b=el('button',{class:'btn', onclick(){
    if (run!==r || i!==r.i || !pan.isConnected) return;
    r.i++; parcours();
  }}, i+1===r.qs.length?'Voir mon résultat':'Continuer');
  const carte=el('div',{class:'suite '+(ok?'ok':'ko'),role:'status'},
    el('b',{},titre||(ok?'Bien joué !':'À retenir')),texte&&el('p',{},texte),b);
  pan.append(carte);
  carte.scrollIntoView({block:'nearest'});
  memoriserLecon(r);
}
const enonce = q => ({ soin:()=>q.titre, trouver: () => 'Trouver ' + P_(q.a, q.p).nom, nommer: () => 'Nommer ' + P_(q.a, q.p).nom, qcm: () => QC[q.q][2], multi: () => QC[q.q][2], oral: () => QC[q.q][2], aplomb: () => 'Reconnaître un défaut d\'aplomb', piste: () => 'Reconnaître un mouvement', regler: () => 'Régler ' + P_(q.a, q.p).nom, robe: () => 'Reconnaître une robe', marque: () => 'Nommer une marque blanche', composer: () => 'Composer une robe', figure: () => 'Reconnaître une figure', lettre: () => 'Placer la lettre ' + q.l, allure: () => 'Reconnaître une allure', ordre: () => 'Le poser des pieds : ' + ALLURES.find(x => x.id === q.al).nom, placer: () => 'Placer ' + (q.e ? P_(q.a, q.e).nom : 'les plaques'), equiper: () => 'Équiper le cheval' })[q.k]?.() || '';
const nomDef = q => { const p = P_(q.a, q.p); return maj1(p.nom) + '. ' + p.def; };
const solution = q => ({ soin:()=>q.reponse, aplomb: () => nomDef(q), piste: () => nomDef(q), regler: () => P_(q.a, q.p).def, trouver: () => P_(q.a, q.p).def, nommer: () => P_(q.a, q.p).def, qcm: () => QC[q.q][3], multi: () => QC[q.q][3].join('. ') + '.', oral: () => QC[q.q][3].join('. ') + '.', robe: () => { const r = ROBES.find(x => x.id === q.r); return maj1(r.nom) + '. ' + r.def; }, marque: () => { const r = MARQUES.find(x => x.id === q.m); return maj1(r.nom) + '. ' + r.def; }, figure: () => { const r = FIGURES.find(x => x.id === q.f); return maj1(r.nom) + '. ' + r.def; }, lettre: () => 'Dans l\'ordre à main droite : A, K, E, H, C, M, B, F.', allure: () => ALLURES.find(x => x.id === q.al).def, ordre: () => ALLURES.find(x => x.id === q.al).temps.map((t, i) => `${i + 1}. ${t.map(p => PIEDS[p]).join(' et ')}`).join(', '), composer: () => ROBES.find(x => x.id === q.r).def, placer: () => q.e ? P_(q.a, q.e).def : '', equiper: () => q.t || '' })[q.k]?.() || '';
// quatre plaques à choisir
function choix(q, pan, opts, bon, fini) { const box = el('div', { class: 'choix' }, opts.map(o => el('button', { class: 'plaque', 'data-o': o.id, onclick() { $$('button', box).forEach(b => { b.disabled = true; if (b.dataset.o === bon) b.classList.add('juste'); }); const ok = o.id === bon; if (!ok) this.classList.add('faux'); fini(ok, o); } }, maj1(o.nom)))); pan.append(box); return box; }
const titreQ = (t, s) => el('div', { class: 'enonce' }, el('h2', {}, t), s && el('small', {}, s));

const QUOI = { mors: 'le mors en jaune', squelette: 'l\'os en jaune', muscles: 'le muscle en jaune', protections: 'cette protection', enrenements: 'le matériel en jaune', obstacles: 'cet obstacle' };
// six obstacles dans le champ, dont le bon
const champ = p => { const l = melange(OBSTACLES.filter(o => o !== p && o.v === p.v)).slice(0, 5); st.disposer(melange([p, ...l]).map(o => o.id)); st.voir('champ', 0); };
const jeu = {
  soin,
  async trouver(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ('Touche ' + p.nom, q.a === 'squelette' ? 'Tu peux tourner le squelette et zoomer.' : 'Tourne le modèle si besoin.')); if (!await montrer(vue, AT[q.a].s, { vue: false })) return; preparer(q.a, p, 0); if (q.a === 'obstacles') champ(p);
    surTape = (x, y) => { const h = st.toucher(x, y), ok = juste(p, h, x, y); if (!ok && (!h || (h.hors && q.a !== 'cheval'))) return; const o = ok ? null : nommer(q.a, h, niveau(q.a)); st.allumer(p); if (!ok) { if (o) st.allumer(o, 'hb'); if (q.a === 'cheval' || q.a === 'squelette') st.voir(vueDe(q.a, p)); } st.epingler([{ part: p, libre: 1, el: el('div', { class: 'pin nom juste' }, el('span', { class: 'plaque' }, maj1(p.nom))) }, ...(o && o.z !== p.z ? [{ part: o, libre: 1, el: el('div', { class: 'pin nom faux' }, el('span', { class: 'plaque' }, maj1(o.nom))) }] : [])]); repondre(q, ok, ok ? null : o ? `Là, c'est ${o.nom}` : null, `${maj1(p.nom)} : ${p.def[0].toLowerCase() + p.def.slice(1)}`, pan, ok ? 3000 : 0); }; },
  async nommer(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ(`Comment s'appelle ${QUOI[q.a] || 'la partie en jaune'} ?`)); const reponses = choix(q, pan, q.c.map(i => P_(q.a, i)), q.p, ok => { st?.epingler([{ part: p, libre: 1, el: el('div', { class: 'pin nom juste' }, el('span', { class: 'plaque' }, maj1(p.nom))) }]); repondre(q, ok, ok ? null : `C'est ${p.nom}`, p.def, pan, ok ? 2600 : 0); }); const boutons = $$('button', reponses);
    boutons.forEach(b => b.disabled = true);
    if (!await montrer(vue, AT[q.a].s, { vue: false })) return;
    preparer(q.a, p, 0);
    if (!['protections', 'obstacles'].includes(q.a)) st.allumer(p);
    requestAnimationFrame(() => { if (pan.isConnected) boutons.forEach(b => b.disabled = false); }); },
  async qcm(q, vue, pan) { const x = QC[q.q], r = [x[3], ...x[4]]; const box = el('div', { class: 'choix long' }, q.o.map(i => el('button', { class: 'rep', onclick() { $$('button', box).forEach((b, k) => { b.disabled = true; if (q.o[k] === 0) b.classList.add('juste'); }); if (i) this.classList.add('faux'); repondre(q, !i, null, x[5], pan); } }, maj1(r[i])))); pan.append(titreQ(x[2]), box);  },
  async multi(q, vue, pan) { const x = QC[q.q], r = [...x[3], ...x[4]], nb = x[3].length, mis = new Set(); const val = el('button', { class: 'btn', disabled: true, onclick() { let ok = true; $$('button', box).forEach((b, k) => { const i = q.o[k], bon = i < nb, pris = mis.has(i); b.disabled = true; if (bon) b.classList.add('juste'); else if (pris) b.classList.add('faux'); if (bon !== pris) ok = false; }); val.remove(); const oubli = x[3].filter((_, i) => !mis.has(i)).length; repondre(q, ok, null, (oubli && !ok ? `${oubli > 1 ? oubli + ' réponses oubliées' : 'Une réponse oubliée'}. ` : '') + x[5], pan); } }, 'Valider');
    const box = el('div', { class: 'choix long' }, q.o.map(i => el('button', { class: 'rep', 'aria-pressed': 'false', onclick() { mis.has(i) ? mis.delete(i) : mis.add(i); this.setAttribute('aria-pressed', mis.has(i)); val.disabled = !mis.size; } }, el('span', {}, r[i])))); pan.append(titreQ(x[2], 'Coche toutes les bonnes réponses.'), box, val);  },
  // comme devant l'enseignant : on répond à voix haute, puis on se corrige avec les points attendus
  async oral(q, vue, pan) { const x = QC[q.q], pts = x[3], dit = new Set(), seuil = Math.ceil(pts.length * .7); const voir = el('button', { class: 'btn', onclick() { voir.remove(); aide.textContent = 'Coche ce que tu as dit.'; const box = el('div', { class: 'choix long' }, pts.map((p, i) => el('button', { class: 'rep', 'aria-pressed': 'false', onclick() { dit.has(i) ? dit.delete(i) : dit.add(i); this.setAttribute('aria-pressed', dit.has(i)); } }, el('span', {}, p)))), val = el('button', { class: 'btn', onclick() { $$('button', box).forEach((b, i) => { b.disabled = true; if (dit.has(i)) b.classList.add('juste'); }); val.remove(); const ok = dit.size >= seuil; repondre(q, ok, null, `${dit.size} point${dit.size > 1 ? 's' : ''} sur ${pts.length}. ${dit.size === pts.length ? 'Tu as cité tous les points.' : ok ? 'Relis ceux qui manquent.' : `Il en faut au moins ${seuil}.`}`, pan); } }, 'Valider'); pan.append(box, val); } }, 'Voir les points attendus'), aide = el('small', {}, 'À l\'oral : réponds à voix haute, comme devant ton moniteur.');
    const t = titreQ(x[2]); t.append(aide); pan.append(t, voir);  },
  async aplomb(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ('Quel est ce défaut d\'aplomb ?', VUE_AP[p.v] + '.')); choix(q, pan, q.c.map(i => P_(q.a, i)), q.p, ok => repondre(q, ok, ok ? null : `C’est ${p.nom}`, p.def, pan, ok ? 3000 : 0)); if (await montrer(vue, 'aplombs', { vue: p.v })) { st.robe('alezan'); st.aplomb(p.d); st.plomb(p.v); st.voir(p.v, 0); } },
  async piste(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ('Quel est ce mouvement ?', 'Traces jaunes : antérieurs. Bleues : postérieurs.')); choix(q, pan, q.c.map(i => P_(q.a, i)), q.p, ok => repondre(q, ok, ok ? null : `C'est ${p.nom}`, p.def, pan, ok ? 4200 : 0)); if (await montrer(vue, 'pistes')) { vue.append(vuesPiste()); st.marcheDeCote(p); } },
  // on règle soi-même l'orientation et l'incurvation, puis on compare
  async regler(q, vue, pan) { const p = P_(q.a, q.p), but = { 'epaule-dedans': [[9, 25], [.24, .55]], cession: [[-6, 6], [-.09, .09]], droit: [[-4, 4], [-.07, .07]] }[p.id], v = { y: melange([-22, -16])[0], k: -.34 }; const maj = () => st?.marcheDeCote({ id: 'libre', k: v.k, n: p.id === 'cession' && Math.abs(v.k) < .1 ? .30 : v.k * 1.05, y: v.y, r: p.r });
    const cur = (t, a, b, min, max, k, f) => el('label', { class: 'reglage' }, el('b', {}, t), el('span', {}, a), el('input', { type: 'range', min, max, value: v[k] * f, 'aria-label': t, oninput(e) { v[k] = e.target.value / f; maj(); } }), el('span', {}, b)); const box = el('div', { class: 'reglages' }, cur('Épaules', 'vers le mur', 'en dedans', -30, 30, 'y', 1), cur('Incurvation', 'à droite', 'à gauche', -55, 55, 'k', 100)), dans = (x, [a, b]) => x >= a && x <= b;
    const val = el('button', { class: 'btn', onclick() { const a = dans(v.y, but[0]), b = dans(v.k, but[1]); box.remove(); val.remove(); st.marcheDeCote(p); repondre(q, a && b, null, (a && b ? '' : !a && !b ? 'Ni l\'orientation ni l\'incurvation. ' : a ? 'L\'orientation est bonne, pas l\'incurvation. ' : 'L\'incurvation est bonne, pas l\'orientation. ') + p.def, pan); } }, 'Valider');
    pan.append(titreQ({ 'epaule-dedans': 'Place-le en épaule en dedans', cession: 'Place-le pour une cession à la jambe gauche', droit: 'Redresse-le' }[p.id], 'Le mur est à sa droite.'), box, val); if (await montrer(vue, 'pistes', { vue: 'dessus' })) { vue.append(vuesPiste()); maj(); } },
  async robe(q, vue, pan) { const r = ROBES.find(x => x.id === q.r); pan.append(titreQ('Quelle est sa robe ?')); choix(q, pan, q.c.map(i => ROBES.find(x => x.id === i)), q.r, ok => repondre(q, ok, ok ? null : `Il est ${r.nom}`, r.def, pan, ok ? 2600 : 0)); if (await montrer(vue, 'cheval')) st.robe(q.r); },
  async marque(q, vue, pan) { const m = MARQUES.find(x => x.id === q.m); pan.append(titreQ(q.m === 'balzane' ? 'Comment s\'appelle cette marque blanche sur le membre ?' : q.m === 'ladre' ? 'Comment s\'appelle cette zone rose ?' : 'Comment s\'appelle cette marque blanche ?')); choix(q, pan, q.c.map(i => MARQUES.find(x => x.id === i)), q.m, ok => repondre(q, ok, ok ? null : `C’est ${m.nom}`, m.def, pan, ok ? 2600 : 0)); if (await montrer(vue, 'cheval', { vue: q.m === 'balzane' ? 'ant' : 'tete' })) { st.robe(q.r, m.face, m.sock); if (q.m !== 'balzane') st.voir('face', 0); } },
  async composer(q, vue, pan) { const r = ROBES.find(x => x.id === q.r), SN = ['antérieure gauche', 'antérieure droite', 'postérieure gauche', 'postérieure droite']; const bz = q.s.map((v, i) => v && SN[i]).filter(Boolean), txt = maj1(r.nom) + (q.f ? `, ${q.f === 'liste' ? 'une liste' : 'une marque en tête'}` : '') + (bz.length === 4 ? ', quatre balzanes' : bz.length ? `, ${bz.length > 1 ? 'balzanes' : 'balzane'} ${bz.join(' et ')}` : ''); const n = niveau('robes'); let c = { r: null, f: '', s: [0, 0, 0, 0] };
    pan.append(titreQ(txt, 'Compose ce cheval, puis valide.')); const lr = el('div', { class: 'puces' }), lm = el('div', { class: 'puces' }), va = el('button', { class: 'btn', onclick() { const ok = c.r === q.r && c.f === q.f && c.s.every((v, i) => v === q.s[i]); [lr, lm, va].forEach(x => x.remove()); appliquer(q); repondre(q, ok, null, ok ? r.def : `Voici le bon cheval : ${txt.toLowerCase()}.`, pan); } }, 'Valider');
    const appliquer = x => { const f = MARQUES.find(m => m.id === x.f); st?.robe(x.r || 'cafe-au-lait', f?.face, x.s.map(v => v * .30)); }; const p = () => { lr.replaceChildren(...robesDe(n).map(x => el('button', { class: 'puce', 'aria-pressed': c.r === x.id, onclick() { c.r = x.id; p(); } }, maj1(x.nom)))); lm.replaceChildren(...(n < 3 ? [] : [...[['en-tete', 'En-tête'], ['liste', 'Liste']].map(([i, t]) => el('button', { class: 'puce', 'aria-pressed': c.f === i, onclick() { c.f = c.f === i ? '' : i; p(); } }, t)), ...['AG', 'AD', 'PG', 'PD'].map((t, i) => el('button', { class: 'puce', 'aria-pressed': !!c.s[i], title: 'Balzane ' + SN[i], onclick() { c.s[i] ^= 1; p(); } }, 'Balzane ' + t))])); va.disabled = !c.r; va.style.opacity = c.r ? 1 : .5; appliquer(c); }; pan.append(lr, lm, va); p(); if (await montrer(vue, 'cheval', { vue: 'hero' })) { vue.append(el('div', { class: 'outils' }, [['hero', 'Entier'], ['tete', 'Tête'], ['membres', 'Membres']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)))); appliquer(c); } },
  async lettre(q, vue, pan) {
    // Une reprise après « Placer » peut demander A, normalement donné comme repère.
    const entree = q.l === 'A';
    pan.append(titreQ('Touche la place de la lettre ' + q.l,
      entree ? 'L’entrée est en bas de la carrière.' : 'A est du côté de l’entrée.'));
    if (!await montrer(vue, 'carriere')) return;
    const masque = {};
    for (const l in LETTRES) if (entree || l !== 'A') masque[l] = false;
    st.lettres(masque);
    surTape = (x, y) => {
      const h = st.toucher(x, y);
      if (!h?.lettre || (!entree && h.lettre === 'A')) return;
      const ok = h.lettre === q.l;
      st.lettres({ [q.l]: '#ffd02e', ...(ok ? {} : { [h.lettre]: '#ff8d84' }) });
      repondre(q, ok, ok ? null : "Ici, c'est " + h.lettre, solution(q), pan, ok ? 2000 : 0);
    };
  },
  async figure(q, vue, pan) { const f = FIGURES.find(x => x.id === q.f); pan.append(titreQ('Quelle figure trace ce cavalier ?')); choix(q, pan, q.c.map(i => FIGURES.find(x => x.id === i)), q.f, ok => repondre(q, ok, ok ? null : `C'est ${f.nom}`, f.def, pan, ok ? 2600 : 0)); if (await montrer(vue, 'carriere')) { st.lettres(); st.figure(f); } },
  async allure(q, vue, pan) { const a = ALLURES.find(x => x.id === q.al); pan.append(titreQ('Quelle est cette allure ?', 'Regarde dans quel ordre les pieds se posent.')); choix(q, pan, q.c.map(i => ALLURES.find(x => x.id === i)), q.al, ok => repondre(q, ok, ok ? null : `C'est ${a.nom}`, a.def, pan, ok ? 3200 : 0)); if (await montrer(vue, 'allures')) { st.battre.length = 0; st.epingler(etiqPieds()); st.allure(a, .42); } },
  async ordre(q, vue, pan) { const a = ALLURES.find(x => x.id === q.al), dep = a.dep; let temps = a.temps, i = 0, reste = null; const suiv = el('p', {}, dep ? `Premier temps : ${PIEDS[dep]}. Touche ensuite les pieds dans l'ordre.` : 'Touche les pieds, temps par temps. Si deux pieds se posent ensemble, commence par la paire de ton choix.'); pan.append(titreQ(maj1(a.nom), `${temps.length} temps`), suiv); if (!await montrer(vue, 'allures')) return; st.epingler(etiqPieds()); const colore = (p, c) => { const m = st.past[p].material; m.color.set(c); m.opacity = 1; st.maj(); };
    const poses = [], num = p => { const e = st.pins().find(x => x.pied === p); $('.plaque', e.el).textContent = `${p} ${i + 1}`; e.el.classList.add('juste'); }; if (dep) { colore(dep, '#ffd02e'); num(dep); poses.push(dep); i = 1; reste = [...temps[1]]; }
    // Ne jamais lancer l'animation ou créditer un autre parcours après « Quitter ».
    const apresPose = (ms, suitePose) => {
      surTape = null;
      setTimeout(() => {
        if (pan.isConnected && run?.qs[run.i] === q) suitePose();
      }, ms);
    };
    surTape = (x, y) => { const h = st.toucher(x, y); if (!h?.pied || poses.includes(h.pied)) return; if (!reste) { if (temps[1].includes(h.pied)) temps = [temps[1], temps[0]]; reste = [...temps[0]]; } if (reste.includes(h.pied)) { colore(h.pied, '#ffd02e'); num(h.pied); poses.push(h.pied); reste = reste.filter(p => p !== h.pied); if (!reste.length) { i++; if (i >= temps.length) { apresPose(350, () => { st.allure(a, .42); repondre(q, true, null, a.def, pan, 4200); }); return; } reste = [...temps[i]]; } } else { colore(h.pied, '#f0574c'); apresPose(500, () => { st.eteindre(); st.allure(a, .32); repondre(q, false, `${h.pied[0] === 'A' ? 'L\'' : 'Le '}${PIEDS[h.pied]} ne vient pas là`, solution(q) + '.', pan); }); } }; },
  async placer(q, vue, pan) { const a = q.a, os = a === 'squelette';
    pan.append(titreQ('Replace les plaques', os ? 'Choisis un os, puis touche son numéro. Retouche-le pour corriger.' : 'Choisis une plaque, puis touche son numéro. Tu peux aussi la faire glisser.'));
    const pl = el('div', { class: os ? 'plateau planche-os' : 'plateau' });
    // Mesurer avec le plateau à sa taille finale avant de répartir les repères.
    if (os) {
      pan.classList.add('quiz-os');
      pl.append(...Array.from({ length: 6 }, () => el('span')));
      pan.append(pl);
    }
    if (!await montrer(vue, AT[a].s, { vue: false })) return;
    const n = niveau(a), l = parts(a, n).filter(p => !['anterieur', 'posterieur', 'fer', 'clous', 'gouttiere', ...DETAIL_BRIDE].includes(p.id));
    const vs = a === 'cheval' ? (n < 2 ? ['ensemble', 'ensemble', 'tete'] : n < 3 ? ['ensemble', 'tete', 'membres'] : ['ensemble', 'tete', 'ant', 'post', 'membres']) : a === 'pied' ? ['dessous'] : a === 'selle' && n >= 3 ? ['eclate', 'ensemble'] : a === 'squelette' ? ['ensemble', 'ant', 'post', 'pied'] : a === 'bride' ? ['bouche'] : ['ensemble']; let v = q.bis && vs.length > 1 ? melange(vs.slice(1))[0] : vs[0];
    if (a === 'selle') st.eclater(v === 'eclate' ? 1 : 0);
    if (a === 'obstacles') champ(l[Math.floor(Math.random() * l.length)]);
    else st.voir(v, 0);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (!vue.isConnected || run?.qs[run.i] !== q) return;
    const bons = tirer(l.map(p => a + ':' + p.id), l.length).map(i => P_(a, i.slice(a.length + 1)));
    function repartir() {
      const [W, H] = st.taille, rect = st.cv.getBoundingClientRect(), candidats = [], sel = [];
      for (const p of bons) {
        if (a === 'obstacles' && !st.M[p.id][0].visible) continue;
        if (a === 'cheval' && v !== 'ensemble' && ['tete', 'encolure'].includes(p.id)) continue;
        const e = st.ecran(p);
        if (!e || e.f < .12 || e.x < 23 || e.y < 23 || e.x > W - 23 || e.y > H - 23) continue;
        // Si un autre os cache ce point, le numéro serait trompeur.
        if (os && st.toucher(rect.left + e.x, rect.top + e.y, true)?.piece !== p.id) continue;
        candidats.push({ p, x: e.x, y: e.y });
      }
      for (const min of os ? [64, 51, 42] : [58, 44, 34]) for (const c of candidats) {
        if (sel.length >= q.n) break;
        if (sel.every(s => Math.hypot(s.x - c.x, s.y - c.y) > min &&
          !(s.p.z && c.p.z && s.p.z.some(z => c.p.z.includes(z))))) sel.push(c);
      }
      return sel.sort((s, t) => s.x - t.x);
    }
    let sel = repartir();
    if (os && sel.length < q.n && v !== 'ensemble') {
      v = 'ensemble'; st.voir(v, 0); st.cam.updateMatrixWorld();
      sel = repartir();
    }
    // Aucune bonne réponse fictive si l'écran ne peut contenir cinq repères.
    if (!sel.length) {
      pl.replaceChildren(bouton('Réessayer', parcours));
      pan.append(pl); return;
    }
    if (q.n !== sel.length) { q.n = sel.length; actualiserQuiz(); }
    let act = null;
    const mis = {}, pins = sel.map((s, i) => {
      const r = el('button', { class: 'rond', 'aria-label': 'Repère ' + (i + 1), onclick: () => viser(i) }, el('i', {}, i + 1));
      return { part: s.p, el: el('div', { class: 'pin' }, r), r };
    });
    st.epingler(pins);
    if (os) {
      vue.classList.add('reperes-os');
      const reset = el('button', { class: 'recentrer', hidden: true, onclick() {
        st.voir(v, 0); reset.hidden = true;
      } }, 'Recentrer');
      vue.append(reset);
      const montrerReset = () => { reset.hidden = false; };
      // La vue est détruite à chaque changement de question.
      vue.addEventListener('pointermove', e => { if (e.buttons && e.target === st.cv) montrerReset(); });
      vue.addEventListener('wheel', montrerReset, { passive: true });
    }
    const val = el('button', { class: 'btn', hidden: !os, onclick: verifier }, 'Vérifier');
    const plaques = melange(sel).map(s => {
      const b = el('button', { class: 'plaque', 'aria-pressed': 'false', 'data-p': s.p.id }, maj1(s.p.nom));
      glisser(b, s.p.id); return b;
    });
    pl.replaceChildren(...plaques, val); pan.append(pl);
    function dessine() {
      pins.forEach((k, i) => {
        const id = mis[i];
        if (os) {
          // Un chiffre reste lisible là où deux noms longs se chevaucheraient.
          k.el.classList.toggle('attribue', !!id);
          k.r.setAttribute('aria-label', 'Repère ' + (i + 1) + (id ? ', ' + P_(a, id).nom : ''));
        } else {
          k.el.replaceChildren(id ? el('button', { class: 'plaque', onclick: () => { delete mis[i]; dessine(); } }, maj1(P_(a, id).nom)) : k.r);
        }
        k.el.classList.toggle('vise', !!act && !id);
      });
      plaques.forEach(b => {
        const place = Object.keys(mis).find(i => mis[i] === b.dataset.p);
        if (os) {
          if (place != null) b.dataset.numero = +place + 1;
          else delete b.dataset.numero;
          b.setAttribute('aria-label', b.textContent + (place != null ? ', repère ' + (+place + 1) + ', retirer' : ''));
        } else b.style.visibility = place != null ? 'hidden' : '';
        b.setAttribute('aria-pressed', b.dataset.p === act);
      });
      val.disabled = Object.keys(mis).length < sel.length;
      val.hidden = !os && val.disabled;
      st.maj();
    }
    function viser(i) {
      if (act) { mis[i] = act; act = null; }
      else if (os) delete mis[i];
      dessine();
    }
    function glisser(b, id) {
      let g = null, x0, y0;
      function choisirPlaque() {
        const place = Object.keys(mis).find(i => mis[i] === id);
        if (place != null) { delete mis[place]; act = null; }
        else act = act === id ? null : id;
        dessine();
      }
      b.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0) return;
        x0 = e.clientX; y0 = e.clientY;
        b.setPointerCapture(e.pointerId);
        choisirPlaque();
      };
      b.onpointermove = e => {
        if (!b.hasPointerCapture(e.pointerId)) return;
        if (!g && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) {
          g = b.cloneNode(true); g.classList.add('fantome'); g.removeAttribute('aria-pressed');
          document.body.append(g); act = id; dessine();
        }
        if (g) { g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; }
      };
      b.onpointercancel = () => { g?.remove(); g = null; act = null; dessine(); };
      b.onpointerup = e => {
        if (!g || !e.isPrimary) return;
        g.remove(); g = null;
        const r = st.cv.getBoundingClientRect();
        let bi = -1, bd = 44;
        pins.forEach((k, i) => {
          const d = Math.hypot(k.x - (e.clientX - r.left), k.y - (e.clientY - r.top));
          if (d < bd && !mis[i]) { bd = d; bi = i; }
        });
        if (bi >= 0) { act = id; viser(bi); }
        else { act = null; dessine(); }
      };
      b.onclick = e => { if (!e.detail) choisirPlaque(); };
    }
    function verifier() {
      let f = 0;
      pins.forEach((k, i) => {
        const p = sel[i].p, ok = mis[i] === p.id;
        if (!ok) { f++; run.err.push({ q: qTrouver(a, p.id), titre: enonce({ ...q, e: p.id }), rep: p.def }); }
        run.res.push(ok ? 1 : 0);
        noter(a + ':' + p.id, ok);
        if (os) {
          k.r.disabled = true;
          k.r.setAttribute('aria-label', 'Repère ' + (i + 1) + ', ' + p.nom);
          k.el.classList.remove('attribue');
        } else k.el.replaceChildren(el('span', { class: 'plaque' }, maj1(p.nom)));
        k.el.classList.add(ok ? 'juste' : 'faux');
      });
      pl.remove(); actualiserQuiz(); st.maj();
      if (os) {
        st.voir(v, 0);
        pan.replaceChildren(el('ol', { class: 'solution-os' }, sel.map(({ p }, i) =>
          el('li', { class: mis[i] === p.id ? 'juste' : 'faux' }, maj1(p.nom)))));
      }
      suite(!f, f ? (f > 1 ? f + ' erreurs' : 'À revoir') : 'Bravo !',
        f ? os ? 'Les bonnes réponses sont indiquées. En rouge, les os à revoir.' : 'En rouge, les plaques que tu avais mal placées. Elles sont maintenant à leur place.' : 'Toutes les plaques sont au bon endroit.', pan);
    }
    dessine();
  },
  async lettres(q, vue, pan) { pan.append(titreQ('Replace les huit lettres', 'Choisis une lettre, puis touche son panneau. L\'entrée est en bas.')); if (!await montrer(vue, 'carriere')) return; const vide = {}; for (const l in LETTRES) vide[l] = false; st.lettres(vide); let act = null; const mis = {}, pl = el('div', { class: 'plateau' }), val = el('button', { class: 'btn', hidden: true, onclick() { let f = 0; const c = {}; for (const l in LETTRES) { const ok = mis[l] === l; if (!ok) { f++; run.err.push({ q: qLettre(l), titre: 'Placer la lettre ' + l, rep: solution({ k: 'lettre' }) }); } c[l] = ok ? '#ffd02e' : '#ff8d84'; run.res.push(ok ? 1 : 0); noter('carriere:' + l, ok); } st.epingler([]); st.lettres(c); pl.remove(); actualiserQuiz(); surTape = null; suite(!f, f ? (f > 1 ? `${f} erreurs` : 'À revoir') : 'Bravo !', 'Dans l\'ordre à main droite : A, K, E, H, C, M, B, F.', pan); } }, 'Vérifier');
    const bs = melange(Object.keys(LETTRES)).map(l => el('button', { class: 'plaque', style: 'min-width:48px', 'aria-pressed': false, 'data-l': l, onclick() { act = act === l ? null : l; d(); } }, l)); const d = () => { bs.forEach(b => { b.style.visibility = Object.values(mis).includes(b.dataset.l) ? 'hidden' : ''; b.setAttribute('aria-pressed', b.dataset.l === act); }); st.epingler(Object.keys(mis).map(k => ({ lettre: k, el: el('div', { class: 'pin' }, el('button', { class: 'plaque', style: 'min-width:38px;font-size:19px', onclick() { delete mis[k]; d(); } }, mis[k])) }))); val.hidden = Object.keys(mis).length < 8; }; pl.append(...bs, val); pan.append(pl); surTape = (x, y) => { const h = st.toucher(x, y); if (h?.lettre && act) { mis[h.lettre] = act; act = null; d(); } }; },
  async equiper(q, vue, pan) { const l = q.l.map(i => EQUIPER.find(e => e.id === i)), mis = new Set(), rates = new Set(); let act = null; const info = el('p', { 'aria-live': 'polite' }, 'Choisis un équipement, puis touche l\'endroit où il va. L\'ordre compte.'), pl = el('div', { class: 'plateau' }); pan.append(titreQ('Équipe le cheval'), info, pl); if (!await montrer(vue, 'equiper')) return; vue.append(el('div', { class: 'outils' }, [['ensemble', 'Entier'], ['tete', 'Tête'], ['membres', 'Membres']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)))); const bs = melange(l).map(e => el('button', { class: 'plaque', 'aria-pressed': false, 'data-e': e.id, onclick() { act = act === e.id ? null : e.id; d(); } }, maj1(e.nom))), d = () => bs.forEach(b => { b.style.visibility = mis.has(b.dataset.e) ? 'hidden' : ''; b.setAttribute('aria-pressed', b.dataset.e === act); }); pl.append(...bs);
    const grp = { licol: 'licol', filet: 'filet', selle: ['panneau', 'faux-quartier', 'taquet', 'sanglons', 'quartier', 'couteau', 'petit-quartier', 'siege', 'etriviere', 'etrier', 'plancher'] }, vis = (n, b) => { const g = grp[n]; if (typeof g === 'string') st.gr[g].children.forEach(m => m.visible = b); else (g || [n]).forEach(x => (st.M[x] || []).forEach(m => m.visible = b)); }, rate = (e, t) => { if (!rates.has(e.id)) rates.add(e.id); info.replaceChildren(el('b', { style: 'color:var(--rouge)' }, 'À revoir. '), t); };
    surTape = (x, y) => { if (!act) { info.textContent = 'Choisis d\'abord un équipement dans la liste.'; return; } const e = l.find(q => q.id === act), h = st.toucher(x, y); if (!h) return; const b = st.cv.getBoundingClientRect(), ok = e.z.includes(h.zone) || e.z.some(z => { const s = st.ecran({ id: 'z-' + z, z: [z] }); return s && s.f > 0 && Math.hypot(s.x - x + b.left, s.y - y + b.top) < 24; }); if (!ok) { const o = nommer('cheval', h, 7); st.eteindre(); if (o) st.allumer(o, 'hb'); return rate(e, `${maj1(e.nom)} ne se met pas là${o ? ` : c'est ${o.nom}` : ''}. Essaie encore.`); } // Le filet se pose en dernier. Cela évite de remettre un licol sur le filet.
      const avant = e.id === 'filet'
        ? l.find(z => z !== e && !mis.has(z.id))
        : l.find(z => z.id === e.apres && !mis.has(z.id));
      if (avant) return rate(e, 'Avant, il faut ' + avant.nom + '.');
      st.eteindre(); mis.add(e.id); act = null; e.show.forEach(n => vis(n, true)); if (e.hide) e.hide.forEach(n => vis(n, false)); st.maj(); if (st.R3) st.R3.shadowMap.needsUpdate = true; const bon = !rates.has(e.id); run.res.push(bon ? 1 : 0); noter('equiper:' + e.id, bon); if (!bon) run.err.push({ q, titre: maj1(e.nom), rep: `Se place ${e.ou}. ${e.def}` }); actualiserQuiz(); info.replaceChildren(el('b', {}, `${maj1(e.nom)}, ${e.ou}. `), e.def); d(); if (mis.size === l.length) { surTape = null; pl.remove(); info.remove(); suite(!rates.size, rates.size ? null : 'Prêt à monter !', 'Dernier contrôle : la sangle, puis les étriers à ta longueur.', pan); } }; }
};
const bouton = (t, f, clair) => el('button', { class: 'btn' + (clair ? ' clair' : ''), onclick: f }, t);

// ====================================================================== PAGE D'UN GALOP
const RESUME = { 1: 'Le cheval, la selle, le filet, le licol, les robes de base et la sécurité.', 2: 'Les membres, le pansage, les figures, les logements et l\'alimentation.', 3: 'Le détail du corps, le sabot, les marques, le pas et le trot.', 4: 'Le galop, la santé, l\'identification et les protections.', 5: 'Le squelette, l\'apprentissage, la digestion et la cession à la jambe.', 6: 'Le pied et la ferrure, les maladies, les allures et le cross.', 7: 'L\'épaule en dedans, la bride, les aplombs et le rationnement.' };
const PROG = { 1: [['Principales parties du cheval', 'cheval'], ['Parties de la selle', 'selle'], ['Parties du filet', 'filet'], ['Parties du licol', 'licol'], ['Robes de base : noir, alezan, bai', 'robes'], ['Les trois allures', 'q'], ['Expressions et postures du cheval', 'q'], ['Règles de sécurité, à pied et à cheval', 'q'], ['Aides naturelles et artificielles', 'q'], ['Le club, la licence, la fédération', 'q']],
  2: [['Parties des membres : genou, jarret, canon, boulet, paturon, couronne', 'cheval'], ['Autres robes : blanc, gris, crème, chocolat, pie, tacheté', 'robes'], ['Figures : cercle, volte, diagonale, doubler', 'carriere'], ['Étrille, bouchon, brosse douce, cure-pied', 'pansage'], ['Seller et mettre un filet', 'equiper'], ['Circulation en manège et en carrière', 'q'], ['Les cinq sens et la vie en groupe', 'q'], ['Alimentation, bouche et besoins en eau', 'q'], ['Logements : pré, paddock, stabulation, box, stalle', 'q'], ['Aides pour avancer', 'q'], ['Trois races et les activités de ton club', '']],
  3: [['Parties extérieures du cheval', 'cheval'], ['Parties du sabot', 'pied'], ['Isabelle, souris, alezan brûlé, café au lait, palomino, et marques blanches', 'robes'], ['Demi-volte et demi-volte renversée', 'carriere'], ['Mécanisme du pas et du trot', 'allures'], ['Réglage du harnachement', 'selle'], ['Trot enlevé, assiette, aides pour tourner et pour le galop', 'q'], ['Abord d\'un obstacle', 'q'], ['Ferrure et entretien des pieds', 'q'], ['Litières, troupeau, activités naturelles', 'q'], ['Races de poneys et de chevaux, disciplines', 'q']],
  4: [['Mécanisme du galop, à droite et à gauche', 'allures'], ['Protections de travail et de transport', 'protections'], ['Température, rythme cardiaque, signes de maladie', 'q'], ['Vaccins, vermifuges', 'q'], ['Identification et livret', 'q'], ['Familles d\'aliments, plantes toxiques', 'q'], ['Conséquences de la vie domestique', 'q'], ['Pli et incurvation, posture à l\'obstacle', 'q'], ['Sécurité en extérieur', 'q'], ['Mors de filet usuels', 'mors']],
  5: [['Cession à la jambe', 'pistes'], ['Principales parties du squelette', 'squelette'], ['Principaux groupes musculaires', 'muscles'], ['Obstacles de CSO', 'obstacles'], ['Principaux mors de filet', 'mors'], ['Lettres de la carrière', 'carriere'], ['Belle-face, ladre, types de pie', 'robes'], ['Bandes de repos', 'protections'], ['Transitions : qualités et défauts', 'q'], ['Habituation, renforcements, punition', 'q'], ['Digestion', 'q'], ['Numéro SIRE, puce, listes de concours', 'q']],
  6: [['Le pied et la ferrure en détail', 'pied'], ['Obstacles de cross', 'obstacles'], ['Matériel du travail monté : martingales, rênes allemandes', 'enrenements'], ['Mécanisme du reculer, allures défectueuses', 'allures'], ['Mise sur la main, impulsion, galop à faux', 'q'], ['Critères de jugement et notes d\'ensemble', 'q'], ['Principales maladies', 'q'], ['Travail du maréchal-ferrant', 'q'], ['Reproduction, de la saillie au sevrage', 'q'], ['Besoins alimentaires et état corporel', 'q']],
  7: [['Épaule en dedans et rectitude', 'pistes'], ['Principaux défauts d\'aplomb', 'aplombs'], ['Rôle, effets et réglage de la bride', 'bride'], ['Matériel de longe et enrênements', 'enrenements'], ['Bandes de travail', 'protections'], ['Rationnement et aliments du commerce', 'q'], ['Effets du transport', 'q'], ['Lecture d\'un livret', 'q']] };
function aller(h, rem) { if (location.hash.slice(1) === h) return route(); if (rem) { history.replaceState(null, '', '#' + h); route(); } else location.hash = h; }
// ---------- hors connexion : l'essentiel tout de suite, le reste des modèles une fois la page tranquille
if ('serviceWorker' in navigator && isSecureContext && self === top) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { const c = navigator.connection; if (!c?.saveData && c?.type !== 'cellular') setTimeout(() => r.active?.postMessage('tout'), 9000); }).catch(() => { });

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

// Calendrier local en jours civils. Une nuit de changement d'heure compte pour une nuit.
function dateLocale(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
}
const attenteJours = [1,1,3,7,14,30];
const nombre = x => Number.isSafeInteger(x) && x>=0 && x<1e9;
function lireEcole(s={}) {
  const copier=(o,test)=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>test(k,v)));
  const lecon=k=>/^[1-7]-[0-7]$/.test(k);
  const acquis = copier(s?.acquis,(k,v)=>lecon(k)&&nombre(v)&&v<=5);
  const arrivees = copier(s?.arrivees,(k,v)=>/^[a-z]+:[\w-]+$/i.test(k)&&nombre(v));
  const sauvees = copier(s?.sauvees,(k,v)=>lecon(k)&&Array.isArray(v?.ids)&&v.ids.length===5&&
    v.ids.every(id=>typeof id==='string'&&id.length<80)&&Array.isArray(v.res)&&v.res.length>0&&
    v.res.length<=5&&v.res.every(x=>x===1||x===0));
  const jours = copier(s?.jours,(k,v)=>/^\d{1,6}$/.test(k)&&nombre(v));
  const objectif = [10,20,40].includes(s?.objectif) ? s.objectif : 20;
  const xp=Object.values(jours).reduce((a,b)=>a+b,0);
  return {acquis,arrivees,sauvees,jours,objectif,xp};
}
etat.ecole=lireEcole(etat.ecole);
const suivi=()=>etat.ecole;
function programmer(id,ok,note) {
  suivi().arrivees[id]=ok?dateLocale()+attenteJours[note]:0;
}
function joursDeSuite(j=dateLocale()) {
  const js=suivi().jours;
  if (!Object.hasOwn(js,j)) j--;
  let n=0;
  while(Object.hasOwn(js,j--)) n++;
  return n;
}
function revisions() {
  const j=dateLocale(), files={erreurs:[],rappels:[],avenir:[],indisponibles:[]};
  for (const [id,[note,,t]] of Object.entries(etat.m)) {
    const d=suivi().arrivees[id] ?? (note&&Number.isFinite(t)&&t>0 ? dateLocale(new Date(t))+attenteJours[note] : 0);
    const q=questionRevision(id,etat.niv);
    const type=!q?'indisponibles':!d?'erreurs':d<=j?'rappels':'avenir';
    files[type].push({id,q,d});
  }
  for(const f of Object.values(files)) f.sort((a,b)=>a.d-b.d||boite(a.id)-boite(b.id));
  return files;
}
function memoriserLecon(r) {
  if(!r.lecon || !r.res.length) return;
  suivi().sauvees[r.lecon]={ids:r.qs.map(q=>q.id),res:[...r.res]};
  sauver();
}
const ficheLecon=(n,i)=>n+'-'+i;
const scoreLecon=(n,i)=>suivi().acquis[ficheLecon(n,i)];
const faite=(n,i)=>(scoreLecon(n,i)??0)>=4;
const progression=n=>COURS[n].filter((_,i)=>faite(n,i)).length;
function prochaine(n) {
  const l=COURS[n];
  const reprise=l.findIndex((_,i)=>suivi().sauvees[ficheLecon(n,i)]);
  return reprise>=0?reprise:l.findIndex((_,i)=>!faite(n,i));
}
function demarrer(n,i) {
  const cle=ficheLecon(n,i), lecon=COURS[n][i], s=suivi().sauvees[cle];
  const options={lecon:cle,niv:n,index:i};
  let qs;
  if (s) {
    // Conserver uniquement les identifiants. Recréer les questions depuis le programme actuel.
    const regen=s.ids.map(id=>questionRevision(id,n));
    if(regen.every(Boolean)) {
      qs=regen;
      options.res=[...s.res];
      options.i=s.res.length;
      options.err=qs.slice(0,options.i).filter((_,k)=>!s.res[k]).map(q=>({q,titre:enonce(q),rep:solution(q)}));
    } else delete suivi().sauvees[cle];
  }
  etat.niv=n; sauver();
  lancer(qs||questionsLecon(n,i),lecon.titre,'accueil','lecon'+cle,false,options);
}
function versRevision(type='tout') {
  const {erreurs,rappels,avenir}=revisions();
  let l=type==='erreurs'?erreurs:type==='rappels'?rappels:type==='avenir'?avenir:[...erreurs,...rappels];
  if (!l.length) return lancer(parcoursMixte(etat.niv).slice(0,5),'Quiz express','reviser','express');
  lancer(l.slice(0,5).map(x=>x.q),'Révision','reviser','revision');
}
function passer(n,r='examens') {
  etat.niv=n; sauver(); lancer(examen(n),'Examen du Galop '+n,r,'examen'+n,true);
}
function entrainer(n,type='mixte',r='examens') {
  const qs=type==='oral'?oraux(n,5):type==='theorie'?theorie(n,10):type==='trois'?trois(n,10):parcoursMixte(n);
  lancer(qs,'Galop '+n,r,type+n);
}
function enregistrer(r) {
  if (r.resultat) return r.resultat;
  const t=r.res.length,b=r.res.reduce((a,x)=>a+x,0), f=t-b, e=suivi(),j=dateLocale();
  const xp=b*3+(b===t&&t>=5?5:0), admis=r.exam&&t===20&&b>=ADMIS, deja=valide(r.niv);
  const atteint=(e.jours[j]||0)<e.objectif&&(e.jours[j]||0)+xp>=e.objectif;
  e.jours[j]=(e.jours[j]||0)+xp; e.xp+=xp;
  if (r.lecon) {
    e.acquis[r.lecon]=Math.max(e.acquis[r.lecon]||0,b);
    delete e.sauvees[r.lecon];
  }
  if (r.cle && (!/^examen/.test(r.cle) || (r.exam&&t===20)) && (etat.best[r.cle]==null||f<etat.best[r.cle])) etat.best[r.cle]=f;
  sauver();
  return r.resultat={t,b,f,xp,admis,deja,atteint};
}

function bilan() {
  touches = null;
  const r=run, {t,b,f,xp,admis,deja,atteint}=enregistrer(r), n=r.niv;
  const m=page('fin'), success=r.exam?admis:r.lecon?b>=4:b>=.8*t;
  const titre=r.exam?(admis?'Galop '+n+' validé !':'Encore un effort !'):
    r.lecon?(b===5?'Leçon parfaite !':success?'Leçon réussie !':'On réessaie ?'):
    f===0?'Tout juste !':'Séance terminée';
  const conseil=r.exam?(admis?(deja?'Galop validé à nouveau.':'Nouvelle robe gagnée pour ton cheval · '+ROBES.find(x=>x.id===RECOMPENSE[n]).nom):
    (deja?'Ton Galop reste validé. ':'')+'Il faut 16 bonnes réponses sur 20.') :
    r.lecon&&!success?'Il te faut 4 bonnes réponses pour valider cette leçon.':
    atteint?'Objectif du jour atteint !':f?'Retrouve tes erreurs dans Réviser.':'Tu peux continuer à ton rythme.';
  m.append(el('img',{src:'img/'+(success?'bravo':'revoir')+'.svg',alt:''}),
    el('p',{class:'rubrique'},r.titre),el('h1',{tabIndex:-1},titre),
    el('div',{class:'gains'},el('span',{html:pic('cible')+b+' / '+t}),
       el('span',{html:pic('xp')+'+'+xp+' XP'}), el('span',{html:pic('feu')+joursDeSuite()+' j'})),
    el('p',{},conseil));
  const act=el('div',{class:'actions'}), cle=r.cle.split(':reprise')[0];
  const refaire=r.err.map(e=>e.q).filter(q=>!['equiper','placer'].includes(q.k));
  const action=(titre,f)=>act.append(bouton(titre,f,act.children.length>0));
  if (refaire.length) action('Revoir '+(refaire.length===1?'mon erreur':'mes '+refaire.length+' erreurs'),
    ()=>lancer(refaire, 'Mes erreurs', r.retour, cle+':reprise',false,{niv:n}));
  if (cle.startsWith('lecon')) {
    const i=+cle.split('-')[1];
    if(faite(n,i)) {
      const suite=prochaine(n);
      if (suite>=0) action('Leçon suivante',()=>ouvrirLecon(n,suite));
      else if (!valide(n)) action('Passer l’examen',()=>passer(n,'accueil'));
      else if(n<7) action('Découvrir le Galop '+(n+1),()=>aller('galop-'+(n+1)));
    }
    action('Rejouer la leçon',()=>demarrer(n,i));
  } else if (/^examen[1-7]$/.test(cle)) {
    if (admis) action('Voir mon écurie',()=>aller('ecurie'));
    if (admis && n<7) action('Découvrir le Galop '+(n+1),()=>aller('galop-'+(n+1)));
    action('Repasser l’examen',()=>passer(n,r.retour));
  } else if (cle==='revision'||cle==='express') {
    const rev=revisions();
    if(rev.erreurs.length+rev.rappels.length) action('Continuer à réviser',()=>versRevision());
  } else {
    const [a,mode]=cle.split(':');
    if(AT[a]) action('Nouvel exercice',()=>lancer(serie(a,mode||'equiper'),AT[a].t,r.retour,cle));
    else if(/^(theorie|oral|mixte|trois)/.test(cle)) action('Nouvelle séance',()=>entrainer(n,cle.slice(0,-1),r.retour));
  }
  action(r.retour==='accueil'?'Mon parcours':r.retour==='examens'?'Mes examens':r.retour==='reviser'?'Mes révisions':'Retour à l’atelier',
    ()=>aller(r.retour==='equiper'?'ateliers':r.retour));
  m.append(act);
  if(r.err.length) m.append(el('section',{class:'correction'},el('h2',{},'À retenir'),
    r.err.map(e=>el('div',{},el('b',{},e.titre),el('p',{},e.rep)))));
  $('h1',m).focus({preventScroll:true});
}

// École de cavaliers. Les pictogrammes sont locaux, y compris hors connexion.
const traits={
 accueil:'M4 20a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1c4-1 7 0 9 2 2-2 5-3 9-2a1 1 0 0 1 1 1v13a2 2 0 0 1-2 2c-4-1-6-1-8 1-2-2-4-2-8-1ZM12 6v15',
 reviser:'M20 9a8.6 8.6 0 0 0-15-3L3 9m0-5v5h5m-4 6a8.6 8.6 0 0 0 15 3l2-3m0 5v-5h-5',
 ateliers:'m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5',
 examens:'M8 16l-2 6 6-2 6 2-2-6M12 2a7.5 7.5 0 1 1-.01 0M9 10l2 2 4-5',
 cheval:'M5 21c-1-5 1-9 4-11M2 14c0-6 4-9 9-10l4-2v5l6 8c0 3-2 4-4 3l-5-3-1 1 2 5M14 10h.2M6 6l-3 2',
 licol:'M6 4h12c2 2 2 5 0 7l-4 5h-4l-4-5C4 9 4 6 6 4Zm1 8h10m-5 4v2m0 0a2 2 0 1 0 .1 0',
 pansage:'m6 11 8-8c3-2 8 3 6 6l-9 9c-3 2-8-4-5-7Zm1 5-4 4m7-2-3 3m-2-8-3 3m7-8 6 6m-3-9 6 6',
 soins:'M8 6V3h8v3M4 6h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Zm8 4v6m-3-3h6',
 robes:'M12 3C6 3 2 7 2 12a10 10 0 0 0 10 10c6 0-2-6 4-6s6-3 6-5c0-4-5-8-10-8ZM7 10h.2M12 7h.2M17 10h.2M7 15h.2',
 squelette:'M6 4c-4-2-5 4-2 5l11 10c0 4 6 4 6 0 3-2 0-7-3-5L9 6c1-3-3-5-3-2Z',
 ecurie:'m2 10 3-5 7-3 7 3 3 5M4 9v12h16V9M8 21V11h8v10m-8-9 8 8m-8 0 8-8m-5-1V7h2v1',
 selle:'M17 4V3m-8 3q5 3 10-1v6l-5 2-1 4a3 3 0 1 1-6 0l-1-4-4-2V4l7 2Zm2 5v5',
 piste:'M3 19h12a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 1 1 0-7h12m-4-3 4 3-4 3',
 pied:'M5 21C0 10 4 3 12 3s12 7 7 18h-4C18 12 17 7 12 7s-6 5-3 14ZM6 13h.1M18 13h.1',
 fleche:'m9 6 6 6-6 6', bas:'m6 9 6 6 6-6', temps:'M12 2a10 10 0 1 1-.1 0M12 6v6l4 2',
 jouer:'M7 4v16l13-8Z', coche:'m4 12 5 5L20 6', stylo:'m15 5 4 4m-2-6 4 4L8 20l-5 1 1-5Z',
 drapeau:'M5 22V4c6-6 9 5 16 0v10c-7 5-10-6-16 0',
 cible:'M20 11a9 9 0 1 1-7-7m2 9a4 4 0 1 1-5-5m1 5 9-9m-4 4 1-5 2 2 2 2-5 1Z',
 fermer: 'M6 6l12 12M18 6 6 18', plus:'M5 12h14M12 5v14', calendrier:'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16m-12 5h1m4 0h1',
 carte:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16'
};
const couv={
 feu:'<path fill="#ff812b" d="M12 1C13 6 5 6 7 13Q4 12 4 9C-2 21 12 27 19 20 24 15 19 8 18 7q0 4-2 4C18 6 15 2 12 1"/><path fill="#ffd75c" d="M12 11c0 3-5 5-4 9 2 4 9 3 8-2 0-3-3-4-4-7"/>',
 xp:'<path d="M14 1 3 14h7L8 23 21 9h-8Z" fill="#ffbf29" stroke="#e79d17" stroke-linejoin="round" stroke-width="1.5"/><path d="M13 3 5 13h4Z" fill="#ffe991"/>',
 etoile:'<path fill="#ffc442" stroke="#e5981d" stroke-linejoin="round" stroke-width="1.4" d="m12 2 3.2 6.2L22 9.4l-5 5 .9 7-5.9-3.2-6 3.2 1-7-5-5 6.8-1.2Z"/>',
};
function pic(n){
  const alias={livre:'accueil',allures:'piste',pistes:'piste',bride:'licol',filet:'licol',muscles:'cheval',aplombs:'pied',protections:'soins',obstacles:'drapeau',equiper:'selle',carriere:'piste',mors:'licol',enrenements:'selle'};
  return '<svg class="pic p-'+n+'" viewBox="0 0 24 24" aria-hidden="true">'+(couv[n]||'<path stroke="currentColor" fill="'+(n==='jouer'?'currentColor':'none')+'" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="'+(traits[alias[n]||n]||traits.accueil)+'"/>')+'</svg>';
}
const ic=(n)=>el('span',{class:'dessin',html:pic(n)});
const imagePoney=(nom='pomelo')=>el('img',{class:'poney',src:'img/'+nom+'.svg',alt:''});
const info=(t)=>el('p',{class:'rubrique'},t);
const titreDePage=t=>el('h1',{tabIndex:-1},t);
const btn=(t,f,n,cl='')=>el('button',{class:'btn '+cl,onclick:f},n&&ic(n),t);
function galopChoisi(){
  return el('label',{class:'niveau-g'},ic('pied'),
    el('select',{'aria-label':'Choisir mon Galop',id:'niv',onchange(e){
      etat.niv=+e.target.value;sauver();
      const h=location.hash.slice(1);
      if(h.startsWith('galop-')) aller('galop-'+etat.niv,true); else route();
    }},nivs.map(n=>el('option',{value:n,selected:n===etat.niv},'Galop '+n))),ic('bas'));
}
function enTete(h){
  const jours=joursDeSuite(), x=suivi().xp;
  const rev=revisions(), nb=rev.erreurs.length+rev.rappels.length;
  return el('header',{class:'entete'}, el('div',{class:'interieur'},
    el('a',{href:'#accueil',class:'identite','aria-label':'Passe ton Galop d’abord · Accueil'},
       el('span',{class:'monogramme',html:pic('cheval')}),el('b',{},'Passe ton Galop',el('span',{},' d’abord'))),
    el('nav',{'aria-label':'Menu principal'},[['accueil','Apprendre'],['reviser','Réviser'],['ateliers','Ateliers 3D'],['examens','Examens']].map(([id,t])=>
       el('a',{href:'#'+id,'aria-current':h===id?'page':null},ic(id),t,
          id==='reviser'&&nb>0?el('span',{class:'alerte-revision','aria-label':nb+' notions à réviser'},nb>99?'99+':String(nb)):null))),
    el('div',{class:'stats'},el('button',{onclick:reglerObjectif,'aria-label':jours+' jours de suite, '+x+' XP, régler mon objectif'},
       el('span',{title:'Jours de suite'},ic('feu'),jours),el('span',{title:'Expérience cumulée'},ic('xp'),x+' XP')),
       el('a',{href:'#ecurie','aria-label':'Mon écurie',title:'Mon écurie',class:'profil-card'},imagePoney()))));
}
function fenetre(...contenu){
  const d=el('dialog',{class:'pop','aria-labelledby':'intitule'},
    el('button',{class:'ferme-pop','aria-label':'Fermer',onclick:()=>d.close()},ic('fermer')),...contenu);
  $('h2',d).id='intitule';
  d.addEventListener('close',()=>d.remove(),{once:true});
  d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>d.getBoundingClientRect().left&&e.clientX<d.getBoundingClientRect().right&&e.clientY>d.getBoundingClientRect().top&&e.clientY<d.getBoundingClientRect().bottom)) d.close();});
  document.body.append(d);
  d.showModal();
  return d;
}
function ouvrirLecon(n,i){
  const l=COURS[n][i],s=suivi().sauvees[ficheLecon(n,i)], score=scoreLecon(n,i);
  const d=fenetre(imagePoney('revoir'),info('Galop '+n+' · Leçon '+(i+1)),el('h2',{},l.titre),
    el('p',{},l.conseil),el('small',{},s?'Déjà '+s.res.length+' réponses sur 5':(score!=null?'Meilleur score '+score+'/5 · ':'')+'4 bonnes réponses sur 5 pour réussir'),
    btn(s?'Reprendre':score!=null?'Rejouer':'Démarrer',()=>{d.close();demarrer(n,i);},'jouer'));
}
function reglerObjectif(){
  const e=suivi();
  const options=el('div',{class:'objectifs'});
  const d=fenetre(info('Mon rythme'),el('h2',{},'Objectif du jour'),
    el('p',{},'Chaque bonne réponse rapporte 3 XP à la fin de la séance. Un sans-faute sur au moins cinq questions rapporte 5 XP de plus.'),
    options,el('small',{},'Termine une séance par jour pour prolonger ta série. Une journée manquée ne fait perdre aucun XP.'));
  for(const [x,t] of [[10,'Tranquille'],[20,'Régulier'],[40,'Intensif']]) {
    options.append(el('button',{'aria-pressed':x===e.objectif,onclick(){
      e.objectif=x; sauver();d.close();route();
    }},t,el('b',{},x+' XP'),x===e.objectif?ic('coche'):null));
  }
}
function objectif(){
  const j=dateLocale(),e=suivi(),x=e.jours[j]||0,o=e.objectif, lundi=j-((j+3)%7);
  const semaine=el('div',{class:'semaine'});
  [...'LMMJVSD'].forEach((a,i)=>{
    const date=lundi+i,jour=new Date(date*86400000).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
    const fini=Object.hasOwn(e.jours,date);
    semaine.append(el('div', {class:(date===j?'actuel ':'')+(fini?'valide':''),title:jour+' · '+(e.jours[date]||0)+' XP'},
      a,el('i',{},fini?ic('coche'):null)));
  });
  return el('section',{class:'bloc but'},
    el('div',{class:'ligne'},el('h2',{},'Objectif du jour'),
       el('button',{class:'mini','aria-label':'Modifier mon objectif',onclick:reglerObjectif},ic('stylo'))),
    el('div',{class:'ligne quotidien'},
       el('div',{class:'anneau',style:'--taux:'+Math.min(100,x/o*100)+'%'},ic(x>=o?'etoile':'xp')),
       el('div',{},el('strong',{},x+' / '+o+' XP'),el('p',{},x>=o?'Objectif atteint !':(o-x)+' XP à gagner'))),
    semaine);
}
function carteRevision(files) {
  const err=files.erreurs.length,nb=err+files.rappels.length;
  return el('section',{class:'bloc rappel'},
    el('div',{class:'ligne'},el('h2',{},'À réviser'),imagePoney('revoir')),
    el('p',{},nb?(nb===1?'Une notion à revoir.':nb+' notions à revoir, dont '+err+' erreur'+(err>1?'s':'')+'.'):
      files.avenir.length?'Tout est à jour. Reviens demain ou révise en avance.':'Tes erreurs et tes rappels apparaîtront ici.'),
    btn(nb?'Réviser maintenant':'Quiz express',()=>versRevision(),'reviser','secondaire'));
}
function monGalop(n) {
  const k=acquis(idsGalop(n)),t=idsGalop(n).length;
  return el('section',{class:'bloc niveau-side'},el('h2',{},'Galop '+n),el('p',{},k+' notions acquises sur '+t),
    el('div',{html:perche(k,t)}),el('a',{class:'texte-lien',href:'#programme'},'Voir le programme',ic('fleche')));
}
function leChemin(n) {
  const l=COURS[n],k=progression(n),idx=prochaine(n), fini=idx<0, i=fini?l.length-1:idx;
  const fich=suivi().sauvees[ficheLecon(n,i)];
  const hero=el('section',{class:'prairie'},
    el('div',{class:'intro'},info(fini?'Galop '+n+' · Bilan':'Leçon '+(i+1)+' sur '+l.length),
       el('h2',{},fini?'Prêt pour l’examen ?':l[i].titre),
       el('div',{class:'duree'},ic('temps'),fini?'20 questions':fich?fich.res.length+' réponses sur 5':'3 min · 5 questions'),
       btn(fini?'Passer l’examen':fich?'Reprendre':scoreLecon(n,i)!=null?'Réessayer':k?'Continuer':'Commencer',
        ()=>fini?passer(n,'accueil'):demarrer(n,i),'jouer')),
    imagePoney(fini?'bravo':'pomelo'));
  const liste=el('ol',{class:'chemin'},l.map((c,r)=>{
    const s=scoreLecon(n,r), saved=suivi().sauvees[ficheLecon(n,r)],act=r===idx;
    const desc=saved?'En cours':s!=null?s+'/5'+(s<4?' · À revoir':''):act?'À toi de jouer':'';
    return el('li',{class:(act?'courante ':'')+(faite(n,r)?'finie':'')},
       el('button',{onclick:()=>ouvrirLecon(n,r),'data-lecon':r},
         el('span',{class:'jeton j'+(r%5)},ic(faite(n,r)?'coche':c.icone)),
         el('span',{class:'intitule'},el('small',{},'Leçon '+(r+1)),el('strong',{},c.titre)),
         desc&&el('span',{class:'etat-cours'},desc),ic('fleche')));
  }));
  const files=revisions();
  return el('div',{class:'acc-grille'},
   el('div',{class:'ligne entitre'},titreDePage('Mon parcours'),galopChoisi()),hero,
   el('section',{class:'liste-cours'},el('div',{class:'ligne'},el('h2',{},'Mes leçons'),
      el('div',{class:'decompte'},k+' / '+l.length,el('span',{html:perche(k,l.length,k+' leçons sur '+l.length)}))),
     liste,el('a',{href:'#programme',class:'texte-lien mobile-prog'},'Programme du Galop '+n,ic('fleche'))),
   objectif(),el('aside',{class:'a-cote'},carteRevision(files),monGalop(n)));
}

function listesRevisions(){
  const files=revisions(),nb=files.erreurs.length+files.rappels.length;
  const liste=el('section',{class:'catalogue'});
  for(const [type,nom,desc,icone] of [
    ['erreurs','Mes erreurs','Les questions à reprendre dès maintenant.','reviser'],
    ['rappels','Rappels du jour','Les notions qui reviennent après 1, 3, 7, 14 et 30 jours.','calendrier'],
    ['avenir','Prendre de l’avance','Des notions déjà réussies à consolider.','accueil']]){
    const f=files[type];
    liste.append(el('div',{class:'bloc rang'},ic(icone),el('div',{},el('h2',{},nom),el('p',{},desc)),
      f.length?btn('Réviser ('+f.length+')',()=>versRevision(type),null,'secondaire'):el('b',{},'À jour')));
  }
  if(files.indisponibles.length) liste.append(el('p',{},'Certains rappels nécessitent un navigateur avec WebGL.'));
  return el('div',{class:'colonne'},titreDePage('Mes révisions'),
    el('div',{class:'bloc suggestion'},imagePoney('revoir'),el('div',{},el('h2',{},nb?nb+' notion'+(nb>1?'s':'')+' à revoir':'Un quiz express ?'),
    el('p',{},nb?'Commence par tes erreurs, puis retrouve les rappels du jour.':'Cinq questions pour garder le rythme. Tes erreurs seront ajoutées ici.'),
    btn(nb?'Réviser maintenant':'Commencer le quiz',()=>versRevision(),'jouer'))),liste);
}
function salles(){
  const filtres=el('div',{class:'filtres'}), cartes=el('div',{class:'catalogue ateliers'});
  const familles={'Tous':Object.keys(AT),'Anatomie':['cheval','squelette','muscles','aplombs','pied','robes'],
    'Soins et matériel':['pansage','equiper','selle','filet','licol','bride','protections','mors','enrenements'],
    'À cheval':['carriere','allures','pistes','obstacles']};
  function filtrer(f){
    $$('.puce',filtres).forEach(b=>b.setAttribute('aria-pressed',b.textContent===f));
    cartes.replaceChildren(...familles[f].map(a=>{
      const l=idsAtelier(a),v=AT[a], pour=acquis(l), indisponible=sansGL()&&ateliersGL.has(a);
      return el('a',{href:'#'+a,class:'bloc salle'},el('img',{src:'img/'+a+'.jpg',alt:'',loading:'lazy'}),
        el('div',{},el('h2',{},v.t),el('p',{},a==='pansage'?'Choisis les outils et réalise neuf gestes de soin.':v.d),
          el('small',{},indisponible?'WebGL nécessaire':pour+' / '+l.length+' acquis'),el('div',{html:perche(pour,l.length)})));
    }));
  }
  filtres.append(...Object.keys(familles).map(f=>el('button',{class:'puce',onclick:()=>filtrer(f)},f)));
  filtrer('Tous');
  return el('div',{class:'colonne'},el('div',{class:'ligne'},titreDePage('Ateliers 3D'),galopChoisi()),
    sansGL()&&el('p',{},'Mode simplifié · 15 ateliers disponibles. Les animations et les robes nécessitent WebGL.'),
    filtres,cartes);
}
function examens(){
  const n=etat.niv;
  return el('div',{class:'colonne'},el('div',{class:'ligne'},titreDePage('Mes examens'),galopChoisi()),
    el('section',{class:'bloc suggestion'},imagePoney('bravo'),el('div',{},info('Galop '+n),el('h2',{},'Examen blanc'),
     el('p',{},'20 questions, dont des exercices en 3D. Obtiens 16 bonnes réponses pour gagner une nouvelle robe.'),
     el('div',{class:'etapes'},btn('Passer l’examen',()=>passer(n),'jouer'),btn('M’entraîner',()=>entrainer(n),null,'clair')))),
    el('section',{class:'bloc themes'},el('h2',{},'Réviser par thème'),
       el('div',{class:'etapes'},btn('Théorie',()=>entrainer(n,'theorie'),'accueil','clair'),
        pile3D(n).length>2&&btn('Pratique 3D',()=>entrainer(n,'trois'),'ateliers','clair'),
        n>3&&btn('Oral',()=>entrainer(n,'oral'),'examens','clair'),
        el('a',{href:'#programme',class:'texte-lien'},'Programme',ic('fleche')))),
    el('h2',{},'Mes meilleurs résultats'),el('div',{class:'catalogue'},nivs.map(g=>el('button',{class:'bloc rang',onclick(){
      etat.niv=g;sauver();route();
    }},ic(valide(g)?'examens':'pied'),el('b',{},'Galop '+g),el('span',{},noteDe(g)==null?'À essayer':noteDe(g)+' / 20'+(valide(g)?' · Validé':'')),ic('fleche')))),
    el('small',{},'Ces examens servent à t’entraîner. Ils ne délivrent aucun diplôme officiel.'));
}
function programme(){
  const n=etat.niv;
  return el('div',{class:'colonne'},el('div',{class:'ligne'},titreDePage('Programme'),galopChoisi()),
    el('p',{},RESUME[n]),el('div',{class:'catalogue'},PROG[n].map(([t,a])=>el(AT[a]?'a':'div',{class:'bloc rang',href:AT[a]?'#'+a:null},
      ic(AT[a]?a:'accueil'),el('b',{},t),el('span',{},AT[a]?'Atelier 3D':a==='q'?'Quiz':'En pratique'),AT[a]&&ic('fleche')))),
    el('div',{class:'etapes'},btn('Mes leçons',()=>aller('accueil')),btn('Examen blanc',()=>aller('examens'),null,'clair')));
}
function ecurie(){
  const vue=el('div',{class:'vue'}),mot=el('p',{id:'mot',role:'status'});
  const robes=el('div',{class:'pastilles'}),tapis=el('div',{class:'pastilles'});
  function maj(){
    $$('button',robes).forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===etat.robe));
    $$('button',tapis).forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===etat.tapis));
    sauver();
    if(st?.nom==='hero') {st.robe(etat.robe);st.tapis(etat.tapis);}
  }
  for(const [i,r] of ['bai','alezan','noir','gris','palomino','pie',...Object.values(RECOMPENSE)].entries()){
    const o=ROBES.find(x=>x.id===r),g=i-5,ferme=g>0&&!valide(g);
    const couleur=o.mode===3?'linear-gradient(120deg,#5b301b 50%,#f0ede6 50%)':'linear-gradient(120deg,'+o.b+' 62%,'+o.c+' 62%)';
    robes.append(el('button',{class:'past'+(ferme?' ferme':''),'data-r':r,title:maj1(o.nom),
      'aria-label':'Robe '+o.nom+(ferme?', Galop '+g+' requis':''),onclick(){
        if(ferme){mot.textContent='Valide le Galop '+g+' pour gagner cette robe.';return;}
        etat.robe=r;mot.textContent='Robe '+o.nom;maj();
      }},el('i',{style:'background:'+couleur}),el('span',{html:ico('cadenas')})));
  }
  for(const [t,c] of TAPIS) tapis.append(el('button',{class:'past','data-c':c,title:t,'aria-label':'Tapis '+t,onclick(){
    etat.tapis=c;mot.textContent='Tapis '+t;maj();
  }},el('i',{style:'background:'+c})));
  $$('button',robes).forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===etat.robe));
  $$('button',tapis).forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===etat.tapis));
  const e=suivi();
  const stats=[[joursDeSuite()+' j','Série','feu'],[e.xp+' XP','Expérience','xp'],
    [nivs.reduce((s,n)=>s+progression(n),0)+' / 56','Leçons','accueil'],[nivs.filter(valide).length+' / 7','Examens','examens']];
  const badges=[['Premiers pas',Object.keys(e.jours).length>0,'Terminer une séance','pied'],
     ['Sans faute',Object.values(e.acquis).includes(5),'Réussir une leçon à 5/5','etoile'],
     ['Fidèle au poste',Object.keys(e.jours).some(j=>joursDeSuite(+j)>=3),'Apprendre 3 jours de suite','feu'],
     ['En selle',nivs.some(valide),'Valider un examen blanc','examens']];
  const contenu=el('div',{class:'colonne'},titreDePage('Mon écurie'),
    el('div',{class:'mes-stats'},stats.map(([v,t,i])=>el('div',{class:'bloc'},ic(i),el('b',{},v),el('small',{},t)))),
    el('section',{class:'bloc box-cheval'},vue,el('div',{},el('h2',{},'Mon cheval'),el('strong',{},'Robe'),robes,el('strong',{},'Tapis'),tapis,mot)),
    el('h2',{},'Mes badges'),el('div',{class:'mes-stats'},badges.map(([titre,ok,t,i])=>el('div',{class:'bloc '+(ok?'obtenu':'verrouille')},
      ic(i),el('strong',{},titre),el('small',{},ok?'Obtenu':t)))),
    el('div',{class:'etapes'},btn('Objectif du jour',reglerObjectif,'cible','clair'),btn('Réinitialiser mes progrès',effacer,null,'discret')),
    el('small',{},'Tes progrès sont enregistrés dans ce navigateur, sur ce site uniquement. ',
     el('a',{href:'https://www.ffe.com/system/files/cavalier/documents/pdf/PROGRAMME_OFFICIEL_GALOPS_CAVALIER_1a7_PAR_MODULE.pdf'},'Programme de la FFE'),
     '. Outil indépendant, sans affiliation à la fédération. Demande à ton enseignant de confirmer les points de cours.'));
  montrer(vue,'hero',{vue:'ensemble'});
  return contenu;
}
function effacer(){
  const d=fenetre(el('h2',{},'Effacer mes progrès ?'),el('p',{},'Tes réponses, XP, badges et résultats seront effacés de ce navigateur. Cette action est définitive.'),
    btn('Annuler',()=>d.close()),btn('Tout effacer',()=>{
      etat.m={};etat.best={};etat.parfaits={};etat.ecole=lireEcole();etat.robe='bai';etat.tapis=TAPIS[0][1];sauver();d.close();route();
    },null,'clair'));
}
function accueil(h){
  const sections={accueil:()=>leChemin(etat.niv),ateliers:salles,reviser:listesRevisions,examens,ecurie,programme};
  if(!Object.hasOwn(sections,h)) h='accueil';
  const w=$('#accueil');
  jeton++;
  $('#app').hidden=true;$('#app').replaceChildren();app=null;w.hidden=false;
  w.replaceChildren(enTete(h==='programme'?'accueil':h),el('main',{class:'principal'},sections[h]()));
  scrollTo(0,0);
  if(memoireSeule) $('.principal').prepend(el('p',{class:'alerte-memoire'},'Sauvegarde bloquée. Tes progrès restent disponibles sur cette page uniquement.'));
}
function route(){
  const h=location.hash.slice(1);
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  if(h!=='parcours') { run=null; touches=null; }
  surTape=null;
  if(st) st.battre.length=0;
  $$('.fantome').forEach(x=>x.remove());
  if(Object.hasOwn(AT,h)) return atelier(h);
  if(h==='parcours') return parcours();
  if(/^galop-[1-7]$/.test(h)) {
    etat.niv=Number(h.at(-1));sauver();return accueil('accueil');
  }
  accueil(({galops:'examens',examen:'examens'})[h]||h);
}
addEventListener('hashchange',route);
let jourInitial=dateLocale();
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&dateLocale()!==jourInitial){
    jourInitial=dateLocale();
    if(!$('#accueil').hidden&&!$('dialog[open]')) route();
  }
});
route();
pret3D.then(()=>{if(!$('#accueil').hidden&&sansGL()&&!$('dialog[open]')) route();}).catch(()=>{});

