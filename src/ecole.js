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
