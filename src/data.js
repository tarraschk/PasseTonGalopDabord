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
