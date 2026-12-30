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
  const precedentes = copier(s?.precedentes,(k,v)=>
    /^(?:(?:theorie|multiple|mixte|trois|express|examen)[1-7]|lecon[1-7]-[0-7])$/.test(k) &&
    Array.isArray(v) && v.length<=20 && v.every(id=>niveauxNotions.has(id)));
  return {acquis,arrivees,sauvees,jours,objectif,xp,precedentes};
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
      suivi().precedentes['lecon'+cle]=s.ids;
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
  if (!l.length) return lancer(quizExpress(etat.niv),'Quiz express','reviser','express');
  lancer(l.slice(0,5).map(x=>x.q),'Révision','reviser','revision');
}
function passer(n,r='examens') {
  etat.niv=n; sauver(); lancer(examen(n),'Examen du Galop '+n,r,'examen'+n,true);
}
function entrainer(n,type='mixte',r='examens') {
  const qs=type==='multiple'?choixMultiples(n):type==='theorie'?theorie(n,10):type==='trois'?trois(n,10):parcoursMixte(n);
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
  const titre=r.exam?(admis?'Examen blanc réussi':'Examen à reprendre'):
    r.lecon?(b===5?'Leçon sans faute':success?'Leçon validée':'Leçon à reprendre'):
    f===0?'Séance sans faute':'Séance terminée';
  const conseil=r.exam?(admis?(deja?'Tu as confirmé ton niveau sur cet examen blanc.':'Nouvelle robe disponible dans ton écurie · '+ROBES.find(x=>x.id===RECOMPENSE[n]).nom):
    (deja?'Ton meilleur résultat est conservé. ':'')+'Il faut 16 bonnes réponses sur 20.') :
    r.lecon&&!success?'Il te faut 4 bonnes réponses pour valider cette leçon.':
    atteint?'Objectif du jour atteint.':f?'Retrouve tes erreurs dans Réviser.':'Tu peux continuer à ton rythme.';
  m.append(success ? gravure() : ic('reviser'),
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
    action('Refaire la leçon',()=>demarrer(n,i));
  } else if (/^examen[1-7]$/.test(cle)) {
    if (admis) action('Voir mon écurie',()=>aller('ecurie'));
    if (admis && n<7) action('Découvrir le Galop '+(n+1),()=>aller('galop-'+(n+1)));
    action('Repasser l’examen',()=>passer(n,r.retour));
  } else if (cle==='revision'||cle==='express') {
    const rev=revisions();
    action(rev.erreurs.length+rev.rappels.length?'Continuer à réviser':'Nouveau quiz express',()=>versRevision());
  } else {
    const [a,mode]=cle.split(':');
    if(AT[a]) action('Nouvel exercice',()=>lancer(serie(a,mode||'equiper'),AT[a].t,r.retour,cle));
    else if(/^(theorie|multiple|mixte|trois)/.test(cle)) action('Nouvelle séance',()=>entrainer(n,cle.slice(0,-1),r.retour));
  }
  action(r.retour==='accueil'?'Mon parcours':r.retour==='examens'?'Mes examens':r.retour==='reviser'?'Mes révisions':r.retour==='questions'?'Toutes les questions':'Retour à l’atelier',
    ()=>aller(r.retour==='equiper'?'ateliers':r.retour));
  m.append(act);
  if(r.err.length) m.append(el('section',{class:'correction'},el('h2',{},'À retenir'),
    r.err.map(e=>el('div',{},el('b',{},e.titre),el('p',{},e.rep)))));
  $('h1',m).focus({preventScroll:true});
}
