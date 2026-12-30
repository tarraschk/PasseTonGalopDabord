// École de cavaliers. Les pictogrammes sont locaux, y compris hors connexion.
const traits={
 feu:'M13 2c1 6-5 7-5 11-2-1-2-3-2-4-4 5-2 13 6 13s10-8 5-14c.2 2-.3 3-1.5 4C17 8 15 4 13 2Z',
 xp:'m14 2-11 12h8l-1 8L21 9h-8Z',
 etoile:'m12 2 3.2 6.2L22 9.4l-5 5 .9 7-5.9-3.2-6 3.2 1-7-5-5 6.8-1.2Z',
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
function pic(n){
  const alias={livre:'accueil',allures:'piste',pistes:'piste',bride:'licol',filet:'licol',muscles:'cheval',aplombs:'pied',protections:'soins',obstacles:'drapeau',equiper:'selle',carriere:'piste',mors:'licol',enrenements:'selle'};
  return '<svg class="pic p-'+n+'" viewBox="0 0 24 24" aria-hidden="true">'+('<path stroke="currentColor" fill="'+(n==='jouer'?'currentColor':'none')+'" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="'+(traits[alias[n]||n]||traits.accueil)+'"/>')+'</svg>';
}
const ic=(n)=>el('span',{class:'dessin',html:pic(n)});
const gravure=()=>el('img',{class:'gravure',src:'img/trot.webp',width:300,height:200,alt:''});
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
       el('img',{class:'monogramme',src:'icones/embleme.svg',alt:'',width:42,height:42}),el('b',{},'Passe ton Galop',el('span',{},' d’abord'))),
    el('nav',{'aria-label':'Menu principal'},[['accueil','Apprendre'],['reviser','Réviser'],['ateliers','Ateliers 3D'],['examens','Examens']].map(([id,t])=>
       el('a',{href:'#'+id,'aria-current':h===id?'page':null},ic(id),t,
          id==='reviser'&&nb>0?el('span',{class:'alerte-revision','aria-label':nb+' notions à réviser'},nb>99?'99+':String(nb)):null))),
    el('div',{class:'stats'},el('button',{onclick:reglerObjectif,'aria-label':jours+' jours de suite, '+x+' XP, régler mon objectif'},
       el('span',{title:'Jours de suite'},ic('feu'),jours),el('span',{title:'Expérience cumulée'},ic('xp'),x+' XP')),
       el('a',{href:'#ecurie','aria-label':'Mon écurie',title:'Mon écurie',class:'profil-card'},ic('ecurie'),el('span',{},'Mon écurie')))));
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
  const d=fenetre(ic(l.icone),info('Galop '+n+' · Leçon '+(i+1)),el('h2',{},l.titre),
    el('p',{},l.conseil),el('small',{},s?s.res.length+' / 5 questions':(score!=null?'Meilleur score '+score+'/5 · ':'')+'4 bonnes réponses sur 5 pour réussir'),
    btn(s?'Reprendre':score!=null?'Refaire la leçon':'Démarrer',()=>{d.close();demarrer(n,i);},'jouer'));
}
function reglerObjectif(){
  const e=suivi();
  const options=el('div',{class:'objectifs'});
  const d=fenetre(info('Mon rythme'),el('h2',{},'Objectif du jour'),
    el('p',{},'Chaque bonne réponse rapporte 3 XP à la fin de la séance. Un sans-faute sur au moins cinq questions rapporte 5 XP de plus.'),
    options,el('small',{},'Termine une séance par jour pour prolonger ta série. Une journée manquée ne fait perdre aucun XP.'));
  for(const [x,t] of [[10,'Modéré'],[20,'Régulier'],[40,'Intensif']]) {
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
       el('div',{},el('strong',{},x+' / '+o+' XP'),el('p',{},x>=o?'Objectif atteint':(o-x)+' XP à gagner'))),
    semaine);
}
function carteRevision(files) {
  const err=files.erreurs.length,nb=err+files.rappels.length;
  return el('section',{class:'bloc rappel'},
    el('div',{class:'ligne'},el('h2',{},'À réviser'),ic('reviser')),
    el('p',{},nb?(nb===1?'Une notion à revoir.':nb+' notions à revoir, dont '+err+' erreur'+(err>1?'s':'')+'.'):
      files.avenir.length?'Tout est à jour. Reviens demain ou révise en avance.':'Après chaque séance, retrouve ici les notions à consolider.'),
    btn(nb?'Réviser maintenant':'Quiz express',()=>versRevision(),'reviser','secondaire'));
}
function monGalop(n) {
  const k=acquis(idsGalop(n)),t=idsGalop(n).length;
  return el('section',{class:'bloc niveau-side'},el('h2',{},'Galop '+n),el('p',{},k+(k>1?' notions acquises sur ':' notion acquise sur ')+t),
    el('div',{html:perche(k,t)}),el('a',{class:'texte-lien',href:'#programme'},'Voir le programme',ic('fleche')));
}
function leChemin(n) {
  const l=COURS[n],k=progression(n),idx=prochaine(n), fini=idx<0, i=fini?l.length-1:idx;
  const fich=suivi().sauvees[ficheLecon(n,i)];
  const hero=el('section',{class:'prairie'},
    el('div',{class:'intro'},info(fini?'Galop '+n+' · Bilan':'Leçon '+(i+1)+' sur '+l.length),
       el('h2',{},fini?'Examen blanc':l[i].titre),
       el('div',{class:'duree'},ic('temps'),fini?'20 questions':fich?fich.res.length+' / 5 questions':'3 min · 5 questions'),
       btn(fini?'Passer l’examen':fich?'Reprendre':scoreLecon(n,i)!=null?'Réessayer':k?'Continuer':'Commencer',
        ()=>fini?passer(n,'accueil'):demarrer(n,i),'jouer')),
    el('img',{class:'portrait',src:'img/bai.webp',alt:'',fetchPriority:'high',width:768,height:512}));
  const liste=el('ol',{class:'chemin'},l.map((c,r)=>{
    const s=scoreLecon(n,r), saved=suivi().sauvees[ficheLecon(n,r)],act=r===idx;
    const desc=saved?'En cours':s!=null?s+'/5'+(s<4?' · À revoir':''):act?'Prochaine leçon':'';
    return el('li',{class:(act?'courante ':'')+(faite(n,r)?'finie':'')},
       el('button',{onclick:()=>ouvrirLecon(n,r),'data-lecon':r},
         el('span',{class:'repere'},ic(faite(n,r)?'coche':c.icone)),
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
    el('div',{class:'bloc suggestion'},gravure(),el('div',{},el('h2',{},nb?nb+' notion'+(nb>1?'s':'')+' à revoir':'Quiz express'),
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
// Explorer et retrouver un exercice précis, sans ouvrir de corrigé à l’avance.
const rechercheQCM = { texte:'', niveau:'', format:'', limite:20 };
function questions() {
  const et = rechercheQCM;
  const normaliser = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ');
  const niveau = el('select', {'aria-label':'Filtrer par Galop'}, el('option',{value:''},'Tous les Galops'),
    nivs.map(n=>el('option',{value:n},'Galop '+n)));
  const format = el('select', {'aria-label':'Filtrer par type de réponse'},
    el('option',{value:''},'Tous les QCM'), el('option',{value:'simple'},'Réponse unique'),
    el('option',{value:'multiple'},'Choix multiples'));
  const champ = el('input',{type:'search',placeholder:'Rechercher un thème ou une question',
    'aria-label':'Rechercher un thème ou une question', value:et.texte});
  niveau.value = et.niveau;
  format.value = et.format;
  const resultat = el('p',{role:'status'}), liste = el('div',{class:'catalogue'});
  const plus = btn('Afficher la suite',()=>{et.limite+=20;afficher();},null,'clair');
  const index = QCM.map(q=>({q, texte:normaliser(q[1]+' '+q[2])})).sort((a,b)=>a.q[0]-b.q[0]);
  function afficher() {
    const mots = normaliser(et.texte).trim().split(/\s+/);
    const lignes = index.filter(({q,texte})=>(!et.niveau || q[0]===Number(et.niveau)) &&
      (!et.format || estMultiple(q.id)===(et.format==='multiple')) && mots.every(m=>texte.includes(m)));
    resultat.textContent = lignes.length ? lignes.length.toLocaleString('fr-FR')+' QCM' : 'Aucun résultat. Essaie un autre mot ou élargis les filtres.';
    liste.replaceChildren(...lignes.slice(0,et.limite).map(({q})=>
      el('a',{href:'#qcm/'+q.id,class:'bloc rang'},
        el('div',{},el('small',{},'Galop '+q[0]+' · '+q[1]+' · '+(estMultiple(q.id)?q[3].length+' réponses':'1 réponse')),
           el('strong',{},q[2])),ic('fleche'))));
    plus.hidden = lignes.length<=et.limite;
  }
  function filtrer() {
    Object.assign(et,{texte:champ.value,niveau:niveau.value,format:format.value,limite:20});
    afficher();
  }
  champ.oninput=filtrer;
  niveau.onchange=format.onchange=filtrer;
  afficher();
  return el('div',{class:'colonne banque'},el('a',{href:'#examens',class:'texte-lien'},'Mes examens'),
    titreDePage('Toutes les questions'),
    el('div',{class:'recherche'},champ,niveau,format),resultat,liste,plus);
}


function examens(){
  const n=etat.niv;
  return el('div',{class:'colonne'},el('div',{class:'ligne'},titreDePage('Mes examens'),galopChoisi()),
    el('section',{class:'bloc suggestion'},gravure(),el('div',{},info('Galop '+n),el('h2',{},'Examen blanc'),
     el('p',{},'20 questions de théorie et de pratique. Il faut 16 bonnes réponses pour réussir.'),
     el('div',{class:'etapes'},btn('Passer l’examen',()=>passer(n),'jouer'),btn('M’entraîner',()=>entrainer(n),null,'clair')))),
    el('section',{class:'bloc themes'},el('h2',{},'Réviser par thème'),
       el('p',{},ecritsDuGalop(n).length+' QCM d’entraînement au Galop '+n+'. '),
       el('a',{class:'texte-lien',href:'#questions'},'Explorer les '+QCM.length.toLocaleString('fr-FR')+' QCM',ic('fleche')),
       el('div',{class:'etapes'},btn('Théorie',()=>entrainer(n,'theorie'),'accueil','clair'),
        pile3D(n).length>2&&btn('Pratique 3D',()=>entrainer(n,'trois'),'ateliers','clair'),
        n>3&&btn('Choix multiples',()=>entrainer(n,'multiple'),'examens','clair'),
        el('a',{href:'#programme',class:'texte-lien'},'Programme',ic('fleche')))),
    el('h2',{},'Mes meilleurs résultats'),el('div',{class:'catalogue'},nivs.map(g=>el('button',{class:'bloc rang',onclick(){
      etat.niv=g;sauver();route();
    }},ic(valide(g)?'examens':'pied'),el('b',{},'Galop '+g),el('span',{},noteDe(g)==null?'À essayer':noteDe(g)+' / 20'+(valide(g)?' · Validé':'')),ic('fleche')))),
    el('small',{},'Ces examens servent à t’entraîner. Ils ne délivrent aucun diplôme officiel.'));
}
function programme(){
  const n=etat.niv;
  return el('div',{class:'colonne'},el('div',{class:'ligne'},titreDePage('Programme'),galopChoisi()),
    el('p',{},RESUME[n]),
    el('p',{},ecritsDuGalop(n).length+' QCM originaux. Les questions ne sont ni fournies ni validées par la FFE. ',
      el('a',{class:'texte-lien',href:'https://www.ffe.com/system/files/cavalier/documents/pdf/PROGRAMME_OFFICIEL_GALOPS_CAVALIER_1a7_PAR_MODULE.pdf#page='+(2*n+2)},'Programme officiel du Galop '+n)),el('div',{class:'catalogue'},PROG[n].map(([t,a])=>el(AT[a]?'a':'div',{class:'bloc rang',href:AT[a]?'#'+a:null},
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
  const badges=[['Première séance',Object.keys(e.jours).length>0,'Terminer une séance','pied'],
     ['Sans faute',Object.values(e.acquis).includes(5),'Réussir une leçon à 5/5','etoile'],
     ['Régularité',Object.keys(e.jours).some(j=>joursDeSuite(+j)>=3),'Apprendre 3 jours de suite','feu'],
     ['Premier examen',nivs.some(valide),'Valider un examen blanc','examens']];
  const contenu=el('div',{class:'colonne'},titreDePage('Mon écurie'),
    el('div',{class:'mes-stats'},stats.map(([v,t,i])=>el('div',{class:'bloc'},ic(i),el('b',{},v),el('small',{},t)))),
    el('section',{class:'bloc box-cheval'},vue,el('div',{},el('h2',{},'Mon cheval'),el('strong',{},'Robe'),robes,el('strong',{},'Tapis'),tapis,mot)),
    el('h2',{},'Mes réussites'),el('div',{class:'mes-stats'},badges.map(([titre,ok,t,i])=>el('div',{class:'bloc '+(ok?'obtenu':'verrouille')},
      ic(i),el('strong',{},titre),el('small',{},ok?'Acquis':t)))),
    el('div',{class:'etapes'},btn('Objectif du jour',reglerObjectif,'cible','clair'),btn('Réinitialiser mes progrès',effacer,null,'discret')),
    el('small',{},'Tes progrès sont enregistrés dans ce navigateur, sur ce site uniquement. ',
     el('a',{href:'https://www.ffe.com/system/files/cavalier/documents/pdf/PROGRAMME_OFFICIEL_GALOPS_CAVALIER_1a7_PAR_MODULE.pdf'},'Programme de la FFE'),
     '. Outil indépendant, sans affiliation à la fédération. Demande à ton enseignant de confirmer les points de cours.'));
  montrer(vue,'hero',{vue:'ensemble'});
  return contenu;
}
function effacer(){
  const d=fenetre(el('h2',{},'Effacer mes progrès ?'),el('p',{},'Tes réponses, tes XP et tous tes résultats seront effacés de ce navigateur. Cette action est définitive.'),
    btn('Annuler',()=>d.close()),btn('Tout effacer',()=>{
      etat.m={};etat.best={};etat.parfaits={};etat.ecole=lireEcole();etat.robe='bai';etat.tapis=TAPIS[0][1];sauver();d.close();route();
    },null,'clair'));
}
function accueil(h){
  const sections={accueil:()=>leChemin(etat.niv),ateliers:salles,reviser:listesRevisions,examens,ecurie,programme,questions};
  if(!Object.hasOwn(sections,h)) h='accueil';
  const w=$('#accueil');
  jeton++;
  $('#app').hidden=true;$('#app').replaceChildren();app=null;w.hidden=false;
  w.replaceChildren(enTete(h==='programme'?'accueil':h==='questions'?'examens':h),el('main',{class:'principal'},sections[h]()));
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
  if(h.startsWith('qcm/')) {
    const id=h.slice(4);
    if(!QC[id]) return accueil('questions');
    history.replaceState(null,'','#parcours');
    return lancer([qQcm(QC[id])],'Galop '+QC[id][0]+' · '+QC[id][1],'questions','banque',false);
  }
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
