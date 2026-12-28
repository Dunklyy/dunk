/* ---------- Studio : on attrape le squelette, on pose des clés, il joue en direct ---------- */
const NS='http://www.w3.org/2000/svg',svg=$('os'),vue=$('vue'),copieDe=s=>JSON.parse(JSON.stringify(s)),arr=(v,n=3)=>+v.toFixed(n),borne=(n,v)=>{const[,a,b]=ART[PISTE[n]][1][n];return a===null?v:min(max(v,a),b)};
let toutes=lisLS('boss-scenes',[]).map(valide).filter(Boolean),ici=0,art='mainD',passe=[],filme=false,libre=null,clesSel=null;
const EXEMPLE={n:'Coup de poing',d:6,k:{gx:[[0,-1.78,1]],gy:[[0,-1.5,1],[.8,-1.5,1],[1.3,-.4,2]],gz:[[0,1.9,1]],dx:[[0,1.78,1],[.8,1.78,1],[1.4,1.9,1],[2.1,1.95,1],[2.3,.35,1],[2.9,.6,1],[3.6,1.6,1]],dy:[[0,-1.5,1],[.8,-1.5,1],[1.4,.4,1],[2.1,.6,1],[2.3,.1,1],[3.6,-.6,1]],dz:[[0,1.9,1],[1.4,.6,1],[2.1,.2,1],[2.3,7,1],[2.9,5,1],[3.6,1.9,1]],
 ry:[[0,0,1],[1.4,-.3,1],[2.1,-.4,1],[2.3,.25,1],[3.4,0,1]],rx:[[1.9,0,1],[2.1,-.2,1],[2.3,.2,1],[3.2,-.1,1],[4,0,1]],mr:[[1.4,0,1],[2.1,-.14,1],[2.3,.12,1],[3.4,0,1]],lave:[[.6,0,1],[2.1,.9,1],[4.4,.9,1],[5.6,0,1]],br:[[.5,0,1],[1,-.22,1],[5,-.2,1],[5.8,0,1]],croc:[[.6,0,1],[1.1,1,1],[2.2,1,1],[2.35,0,1]],mh:[[2.2,.05,1],[2.4,.34,1],[3.3,.34,1],[3.7,.06,1]],jauge:[[0,20,1],[2.2,100,1],[4.4,90,1],[6,30,1]]},e:[[2.3,'secousse'],[2.4,'cri'],[2.5,'braises']]};
const sc0=()=>ST.s,dit=(t,ms=2600)=>{$('dit').textContent=t;clearTimeout(dit.x);if(ms)dit.x=setTimeout(()=>$('dit').textContent='',ms)};
let gardeX=0;const garde=()=>{clearTimeout(gardeX);gardeX=setTimeout(()=>{if(!ecrisLS('boss-scenes',toutes))dit('Ce navigateur ne garde pas les scènes. Copie le lien pour ne rien perdre.',6000);if(valide(lisLS('boss-au-max',null))&&lisLS('boss-au-max-id',-1)===ici)ecrisLS('boss-au-max',sc0())},250)};
const avantModif=()=>{passe.push(JSON.stringify(sc0()));if(passe.length>60)passe.shift();$('annule').disabled=false},change=()=>{garde();trace()};
function ouvre(i){ici=max(0,min(toutes.length-1,i));ST.s=toutes[ici];ST.t=ST.av=0;ST.vif=null;passe=[];$('annule').disabled=true;fen=[0,sc0().d];$('nom').textContent=sc0().n;stop();clesSel=null;detail();trace()}
function ajoute(s){toutes.push(copieDe(s));garde();ouvre(toutes.length-1)}

/* Clés */
function poseCle(n,t,v,e=1){const k=sc0().k[n]??=[];v=typeof v==='number'?arr(borne(n,v)):v;t=arr(t,2);if(!k.length&&t>.05&&v!==repos(n))k.push([max(0,arr(t-.5,2)),repos(n),0]);
 const i=k.findIndex(x=>abs(x[0]-t)<.035);if(i>=0)k[i][1]=v;else{k.push([t,v,e]);k.sort((a,b)=>a[0]-b[0])}}
const pistesDe=a=>a==='effets'?[]:Object.keys(ART[a][1]),tempsDe=a=>a==='effets'?[...new Set(sc0().e.map(x=>x[0]))]:[...new Set(pistesDe(a).flatMap(n=>(sc0().k[n]||[]).map(x=>x[0])))],proche=(a,t,d=.06)=>tempsDe(a).filter(x=>abs(x-t)<d).sort((x,y)=>abs(x-t)-abs(y-t))[0];
const lu=n=>ST.vif&&n in ST.vif?ST.vif[n]:valeur(sc0(),n,ST.t);
function valideVif(){if(!ST.vif)return;const v=ST.vif;ST.vif=null;avantModif();for(const n in v){const k=sc0().k[n]||[],t=ST.t,serre=k.filter(x=>abs(x[0]-t)<.6).length>=4,d=typeof v[n]==='number'?v[n]-valeur(sc0(),n,t):0;
  if(serre&&d&&!FIXES.has(n))for(const x of k){const f=1-S(abs(x[0]-t),.15,.6);if(f>0)x[1]=arr(borne(n,x[1]+d*f))}poseCle(n,t,v[n])}change();detail()}

/* Lecture */
function joue(){if(ST.t>=sc0().d-.02)ST.t=0;ST.joue=true;P.muet=0;$('lecture').textContent='Pause'}
function stop(){ST.joue=false;P.muet=1;$('lecture').textContent='Lecture';if(filme)finFilm()}
$('lecture').onclick=()=>ST.joue?stop():joue();
let film=null;
$('rec').onclick=()=>{if(filme){stop();return}if(art==='effets'||art==='camera'||art==='rage'||art==='decor')choisit2('mainD');filme=true;film=null;$('rec').setAttribute('aria-pressed','true');$('rec').textContent='Stop';if(ST.t>=sc0().d-.1)ST.t=0;stopSansFin();dit('Tire un point du squelette : le film démarre dès que tu le touches.',0)};
const stopSansFin=()=>{ST.joue=false;$('lecture').textContent='Lecture'};
function finFilm(){filme=false;$('rec').setAttribute('aria-pressed','false');$('rec').textContent='Filmer';dit('');if(film&&film.t1-film.t0>.08){avantModif();const{t0,t1}=film;
  for(const n in film.p){const tol=(TOL[n]??.05)*.8,l=simplifie(film.p[n],tol),k=(sc0().k[n]||[]).filter(x=>x[0]<t0-.02||x[0]>t1+.02);for(const x of l)k.push([arr(x[0],2),arr(borne(n,x[1])),x[2]||0]);k.sort((a,b)=>a[0]-b[0]);sc0().k[n]=k}
  dit('Geste enregistré. Appuie sur Lecture pour le revoir.',3200);change()}film=null;ST.vif=null;detail()}

/* Vue : de face comme le public, ou libre pour régler la profondeur */
const cible=V(0,-.2,1);P.vue=(p,dt)=>{if(libre){const{az,el,d}=libre;cible.set(M.position.x*.5,-.2,1+M.position.z*.6);cam.position.set(cible.x+d*sin(az)*cos(el),cible.y+d*sin(el),cible.z+d*cos(az)*cos(el));cam.up.set(0,1,0);cam.lookAt(cible)}
 cam.updateMatrixWorld();if(ST.joue){if(film){film.t1=ST.t;for(const n in ST.vif)(film.p[n]??=[]).push([ST.t,ST.vif[n]])}
  if(ST.t>=sc0().d){if(filme)stop();else{ST.t=ST.av=0}}}
 squelette();if(ST.t!==P.tt){P.tt=ST.t;$('heure').textContent=ST.t.toFixed(1).replace('.',',')+' / '+String(sc0().d).replace('.',',')+' s';if(ST.joue&&fen[1]-fen[0]<sc0().d-.01&&(ST.t>fen[1]-.2||ST.t<fen[0]))cadre2(ST.t);trace();if(!ST.vif)majRegl()}};
$('face').onclick=()=>{libre=null;$('face').hidden=true};
$('grand').onclick=()=>{const g=document.body.classList.toggle('grand');$('grand').textContent=g?'Retour au studio':'Voir en grand';if(g){libre=null;$('face').hidden=true;ST.t=0;joue()}else stop();taille()};
new ResizeObserver(()=>{taille();trace()}).observe(vue);

/* Squelette par-dessus la 3D */
const PTS={corps:'Corps',tete:'Tête',yeux:'Yeux',bouche:'Bouche',coudeG:'Coude gauche',coudeD:'Coude droit',mainG:'Main gauche',mainD:'Main droite'},POS={},el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p?.append(e);return e};
const LIENS=[['bas','corps'],['corps','cou'],['cou','tete'],['corps','epG'],['epG','coudeG'],['coudeG','mainG'],['corps','epD'],['epD','coudeD'],['coudeD','mainD']],traitsOs=LIENS.map(()=>el('line',{},svg)),points={};
for(const a in PTS){const g=el('g',{tabindex:0,role:'button','aria-label':PTS[a],'data-a':a},svg);el('circle',{class:'zone',r:24},g);el('circle',{class:'pt',r:a==='yeux'||a==='bouche'?6:8},g);points[a]=g}
const vp=V(0,0,0),place=(n,o,x,y,z)=>{vp.set(x,y,z);if(o)vp.applyMatrix4(o.matrixWorld);const q=POS[n]??={w:V(0,0,0)};q.w.copy(vp);vp.project(cam);q.x=(vp.x*.5+.5)*vue.clientWidth;q.y=(-vp.y*.5+.5)*vue.clientHeight;q.ok=vp.z<1};
function squelette(){if(ST.joue&&!filme||document.body.classList.contains('grand')){if(!document.body.classList.contains('cache'))document.body.classList.add('cache');if(!filme)return}else document.body.classList.remove('cache');
 sc.updateMatrixWorld();place('bas',M,0,-3.2,.4);place('corps',M,0,-1.95,.9);place('cou',M,0,-1.2,.5);place('tete',F,0,1.0,.85);place('yeux',F,0,.17,1.3);place('bouche',F,0,-.6,1.25);
 bras.forEach((b,i)=>{const s=i?'D':'G';place('ep'+s,null,...b.epaule.position);place('coude'+s,null,...b.coude.position);place('main'+s,libres[i],b.k*.3,-.25,.1)});
 LIENS.forEach(([a,b],i)=>{const l=traitsOs[i],A=POS[a],B=POS[b];l.setAttribute('x1',A.x);l.setAttribute('y1',A.y);l.setAttribute('x2',B.x);l.setAttribute('y2',B.y)});
 for(const a in points){const q=POS[a];points[a].setAttribute('transform',`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`)}}

/* Doigts et souris */
const doigts=new Map();let prise=null,pince=0;const axeX=V(0,0,0),axeY=V(0,0,0),axeZ=V(0,0,0),dep=V(0,0,0);
function monde(a,dx,dy){cam.matrixWorld.extractBasis(axeX,axeY,axeZ);dep.copy(POS[a].w).sub(cam.position);const pr=-dep.dot(axeZ),k=2*Math.tan(cam.fov*PI/360)*pr/vue.clientHeight;return dep.copy(axeX).multiplyScalar(dx*k).addScaledVector(axeY,-dy*k)}
function bouge(a,dx,dy){const v=ST.vif??={},m=(n,d)=>v[n]=borne(n,lu(n)+d),am=1/AMP;
 if(a==='tete'){m('ry',dx*.011);m('rx',dy*.011)}else if(a==='bouche'){m('mh',dy*.004);m('mw',dx*.003)}else if(a==='yeux'){m('lid',dy*.012);m('br',dx*.004)}
 else{const d=monde(a,dx,dy);if(a==='corps'){const x0=lu('mx'),y0=lu('my'),z0=lu('glisse');m('mx',d.x*am);m('my',d.y*am);m('glisse',d.z);const ex=(v.mx-x0)*AMP,ey=(v.my-y0)*AMP,ez=v.glisse-z0;for(const s of['g','d']){m(s+'x',ex);m(s+'y',ey);m(s+'z',ez)}}
  else if(a[0]==='m'){const s=a==='mainG'?'g':'d';m(s+'x',d.x);m(s+'y',d.y);m(s+'z',d.z)}else{const s=a==='coudeG'?'cg':'cd';m(s+'x',d.x*1.2);m(s+'y',d.y*1.2);m(s+'z',d.z*1.2)}}}
vue.addEventListener('pointerdown',e=>{if(e.target.closest('button,#aide'))return;doigts.set(e.pointerId,[e.clientX,e.clientY]);vue.setPointerCapture(e.pointerId);if(document.body.classList.contains('grand'))return;
 let a=null;if(doigts.size===1&&(!ST.joue||filme)){const b=vue.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let m=30;for(const n in PTS){const q=POS[n],d=Math.hypot(q.x-x,q.y-y)-(n===art?6:0);if(q.ok&&d<m){m=d;a=n}}}
 if(a){prise=a;choisit2(a);if(filme&&!film){film={t0:ST.t,t1:ST.t,p:{}};ST.vif={};bouge(a,0,0);dit('Ça tourne… relâche pour arrêter.',0);ST.joue=true;$('lecture').textContent='Pause'}}
 else if(doigts.size===2){if(prise){prise=null;ST.vif=null}pince=ecart()}});
const ecart=()=>{const[a,b]=[...doigts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])},ouvreVue=()=>{if(!libre){const p=cam.position.clone().sub(cible.set(M.position.x*.5,-.2,1+M.position.z*.6)),d=p.length();libre={d,az:Math.atan2(p.x,p.z),el:Math.asin(p.y/d)};$('face').hidden=false}return libre};
vue.addEventListener('pointermove',e=>{const o=doigts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];o[0]=e.clientX;o[1]=e.clientY;if(document.body.classList.contains('grand'))return;
 if(prise){bouge(prise,dx,dy);majRegl()}else if(doigts.size===2){const n=ecart(),l=ouvreVue();l.d=min(34,max(5,l.d*pince/(n||1)));pince=n;l.az-=dx*.003;l.el+=dy*.003}else if(abs(dx)+abs(dy)>0&&!filme){const l=ouvreVue();l.az=min(1.75,max(-1.75,l.az-dx*.008));l.el=min(1.2,max(-.35,l.el+dy*.006))}});
const lache=e=>{if(!doigts.delete(e.pointerId))return;if(prise){prise=null;if(film)stop();else if(ST.vif)valideVif()}};
vue.addEventListener('pointerup',lache);vue.addEventListener('pointercancel',lache);
vue.addEventListener('wheel',e=>{e.preventDefault();const l=ouvreVue();l.d=min(34,max(5,l.d*(1+e.deltaY*.001)))},{passive:false});
svg.addEventListener('keydown',e=>{const a=e.target.dataset?.a,d={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];if(!a)return;if(e.key==='Enter')choisit2(a);if(d){e.preventDefault();e.stopPropagation();choisit2(a);bouge(a,...d);valideVif()}});

/* Panneau des réglages */
const ONGLETS=[...Object.keys(ART).map(a=>[a,ART[a][0]]),['effets','Effets']];ONGLETS.splice(1,0,ONGLETS.pop());
for(const[a,t]of ONGLETS){const b=document.createElement('button');b.textContent=t;b.dataset.a=a;b.onclick=()=>choisit2(a);$('parties').append(b)}
function choisit2(a){if(art!==a){art=a;clesSel=null;detail();trace()}else majRegl()}
const puce=(t,f,p,on)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(on!==undefined)b.setAttribute('aria-pressed',on);p.append(b);return b},rang=(t)=>{const d=document.createElement('div');d.className='puces';if(t){const s=document.createElement('span');s.textContent=t;d.append(s)}$('detail').append(d);return d};
let regls=[];
function detail(){const D=$('detail');D.replaceChildren();regls=[];for(const b of $('parties').children){const o=b.dataset.a===art;b.setAttribute('aria-pressed',o);if(o){const p=$('parties');p.scrollTo({left:b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2})}}for(const a in points)points[a].classList.toggle('choisi',a===art);
 if(!sc0())return;const t=ST.t;
 if(art==='effets'){const l=sc0().e.filter(x=>abs(x[0]-t)<.12);if(l.length){const r=rang('Ici :');for(const x of l)puce('Enlever « '+EFFETS[x[1]][0]+' »',()=>{avantModif();sc0().e=sc0().e.filter(y=>y!==x);change();detail()},r)}
  const r=rang('Ajouter à '+t.toFixed(1).replace('.',',')+' s :');for(const n in EFFETS)puce(EFFETS[n][0],()=>{avantModif();sc0().e.push([arr(ST.t,2),n]);sc0().e.sort((a,b)=>a[0]-b[0]);change();detail();if(!ST.joue)EFFETS[n][1]()},r);return}
 for(const n of pistesDe(art)){const[nom,a,b]=ART[art][1][n];if(a===null){const r=rang(nom+' :');const bs=CHOIX[n].map(([v,x])=>[puce(x,()=>{avantModif();poseCle(n,ST.t,v);change();majRegl()},r,false),v]);regls.push({n,bs});continue}
  const d=document.createElement('div'),lb=document.createElement('label'),i=document.createElement('input'),o=document.createElement('output');d.className='regl';lb.textContent=nom;i.type='range';i.min=a;i.max=b;i.step=(b-a)/200;i.id='r_'+n;lb.htmlFor=i.id;d.append(lb,i,o);D.append(d);
  i.oninput=()=>{(ST.vif??={})[n]=+i.value;if(ST.joue)stopSansFin();o.textContent=fmt(+i.value)};i.onchange=valideVif;regls.push({n,i,o,d})}
 const r=rang();r.id='cleRang';majRegl()}
const fmt=v=>(abs(v)>=10?v.toFixed(0):v.toFixed(2)).replace('.',',');
function majRegl(){if(art==='effets'){if(!ST.joue&&P.te!==ST.t){P.te=ST.t;detail()}return}const t=ST.t,pr=proche(art,t);for(const q of regls){const v=lu(q.n);if(q.bs){for(const[b,x]of q.bs)b.setAttribute('aria-pressed',x===v);continue}if(document.activeElement!==q.i||!ST.vif)q.i.value=v;q.o.textContent=fmt(v);q.d.classList.toggle('cle',(sc0().k[q.n]||[]).some(x=>abs(x[0]-t)<.06))}
 const r=$('cleRang'),et=pr===undefined?'':pr+'|'+arrivee(pr);if(r&&r.dataset.e!==et){r.dataset.e=et;r.replaceChildren();if(pr!==undefined&&!ST.joue){const s=document.createElement('span');s.textContent='Arrivée :';r.append(s);const ac=arrivee(pr);['Régulière','Douce','Élastique','Sèche'].forEach((x,i)=>puce(x,()=>{avantModif();chaque(pr,k=>k[2]=i);change();r.dataset.e='x';majRegl()},r,ac===i));puce('Supprimer la clé',()=>effaceCle(art,pr),r)}}}
const chaque=(t,f)=>{for(const n of pistesDe(art))for(const k of sc0().k[n]||[])if(abs(k[0]-t)<.01)f(k)},arrivee=t=>{let a=0;chaque(t,k=>a=k[2]||0);return a};
function effaceCle(a,t){avantModif();if(a==='effets')sc0().e=sc0().e.filter(x=>abs(x[0]-t)>.01);else for(const n of pistesDe(a))if(sc0().k[n]){sc0().k[n]=sc0().k[n].filter(k=>abs(k[0]-t)>.01);if(!sc0().k[n].length)delete sc0().k[n]}clesSel=null;change();detail()}

/* Ligne de temps */
const lig=$('ligne'),lg=lig.getContext('2d'),RH=28,REG=30,MG=114;let fen=[0,8];
const xT=t=>MG+(t-fen[0])/(fen[1]-fen[0])*(lig.clientWidth-MG-14),tX=x=>fen[0]+(x-MG)/(lig.clientWidth-MG-14)*(fen[1]-fen[0]);
function cadre2(t){const l=fen[1]-fen[0],a=max(0,min(sc0().d-l,t-l*.1));fen=[a,a+l]}
let traceX=0;const trace=()=>{if(!traceX)traceX=requestAnimationFrame(dessine)};
function dessine(){traceX=0;const s=sc0();if(!s)return;const B=$('temps'),w=B.clientWidth,h=B.clientHeight,r=min(2,devicePixelRatio);if(lig.width!==w*r||lig.height!==h*r){lig.width=w*r;lig.height=h*r;lig.style.height=h+'px';}
 $('hauteur').style.height=max(0,REG+RH*ONGLETS.length-h)+'px';const g=lg,dy=B.scrollTop;g.setTransform(r,0,0,r,0,0);g.fillStyle='#14112a';g.fillRect(0,0,w,h);g.textBaseline='middle';
 ONGLETS.forEach(([a,t],i)=>{const y=REG+i*RH-dy;if(y>h||y<0-RH)return;if(a===art){g.fillStyle='#2a2550';g.fillRect(0,y,w,RH)}else if(i%2){g.fillStyle='#191532';g.fillRect(0,y,w,RH)}
  g.save();g.beginPath();g.rect(MG-8,y,w,RH);g.clip();const ts=tempsDe(a);if(ts.length>1&&a!=='effets'){g.strokeStyle='#4a4380';g.lineWidth=3;g.beginPath();g.moveTo(xT(min(...ts)),y+RH/2);g.lineTo(xT(max(...ts)),y+RH/2);g.stroke()}
  for(const q of ts){const x=xT(q),se=clesSel&&clesSel.a===a&&abs(clesSel.t-q)<.01;g.fillStyle=se?'#fffbe6':a==='effets'?'#ffb03a':a===art?'#ff6a3d':'#8f86c9';g.beginPath();if(a==='effets')g.roundRect(x-5,y+6,10,RH-12,3);else{const k=ts.length>40?4.5:7;g.moveTo(x,y+RH/2-k);g.lineTo(x+k,y+RH/2);g.lineTo(x,y+RH/2+k);g.lineTo(x-k,y+RH/2)}g.fill()}g.restore();
  g.fillStyle=a===art?'#fffbe6':'#aaa3cf';g.font='700 13px "Space Grotesk",system-ui,sans-serif';g.textAlign='left';g.fillText(t==='Décor et objets'?'Décor':t,12,y+RH/2+1)});
 g.fillStyle='#211d40';g.fillRect(0,0,w,REG);const l=fen[1]-fen[0],pas=[.5,1,2,5].find(p=>p/l*(w-MG)>38)||5;g.font='500 13px "Space Grotesk",system-ui,sans-serif';g.textAlign='center';for(let t=Math.ceil(fen[0]/pas)*pas;t<=fen[1]+.001;t+=pas){const x=xT(t);g.fillStyle='#aaa3cf';g.fillText(String(arr(t,1)).replace('.',','),x,REG/2+1);g.strokeStyle='#ffffff14';g.lineWidth=1;g.beginPath();g.moveTo(x,REG);g.lineTo(x,h);g.stroke()}
 g.fillStyle='#fffbe6';g.textAlign='left';g.fillText(l<s.d-.01?'Zoom −':'Zoom +',12,REG/2+1);
 const x=xT(ST.t);if(x>=MG-10){g.strokeStyle=filme?'#ff4030':'#ff6a3d';g.fillStyle=g.strokeStyle;g.lineWidth=2.5;g.beginPath();g.moveTo(x,8);g.lineTo(x,h);g.stroke();g.beginPath();g.roundRect(x-8,3,16,20,6);g.fill()}}
$('temps').addEventListener('scroll',trace,{passive:true});
let tl=null;const pos=e=>{const b=lig.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},aimant=t=>arr(min(sc0().d,max(0,t)),2);
lig.addEventListener('pointerdown',e=>{const[x,y]=pos(e);if(filme)return;const i=floor((y-REG+$('temps').scrollTop)/RH),a=ONGLETS[i]?.[0];
 if(y<REG&&x<MG-6){const s=sc0();fen=fen[1]-fen[0]<s.d-.01?[0,s.d]:[0,s.d/3];cadre2(ST.t);trace();return}
 if(y>=REG&&a){if(a!==art)choisit2(a);if(x<MG-6)return;const t=proche(a,tX(x),(fen[1]-fen[0])/(lig.clientWidth-MG)*13);if(t!==undefined){clesSel={a,t};tl={cle:true,a,t,x,av:JSON.stringify(sc0())};stopSansFin();ST.t=t;trace();majRegl();lig.setPointerCapture(e.pointerId);return}}
 clesSel=null;stopSansFin();tl={x,y0:y};ST.t=aimant(tX(x));lig.setPointerCapture(e.pointerId);trace()});
lig.addEventListener('pointermove',e=>{if(!tl)return;const[x]=pos(e);if(!tl.cle){ST.t=aimant(tX(x));return}if(!tl.go&&abs(x-tl.x)<6)return;
 if(!tl.go){tl.go=true;passe.push(tl.av);$('annule').disabled=false;tl.l=tl.a==='effets'?sc0().e.filter(k=>abs(k[0]-tl.t)<.01):pistesDe(tl.a).flatMap(n=>(sc0().k[n]||[]).filter(k=>abs(k[0]-tl.t)<.01))}
 const t=aimant(tX(x));for(const k of tl.l)k[0]=t;for(const n in sc0().k)sc0().k[n].sort((a,b)=>a[0]-b[0]);sc0().e.sort((a,b)=>a[0]-b[0]);clesSel.t=t;ST.t=t;trace()});
const finTl=()=>{if(tl?.go){for(const n of pistesDe(tl.a)){const k=sc0().k[n];if(k)sc0().k[n]=k.filter((x,i)=>tl.l.includes(x)||!tl.l.some(y=>k.includes(y)&&abs(x[0]-y[0])<.02))}garde()}if(tl){tl=null;detail()}};lig.addEventListener('pointerup',finTl);lig.addEventListener('pointercancel',finTl);

/* Boutons, scènes, partage */
$('annule').onclick=()=>{const s=passe.pop();if(!s)return;toutes[ici]=ST.s=JSON.parse(s);ST.vif=null;$('annule').disabled=!passe.length;$('nom').textContent=sc0().n;fen=[0,sc0().d];ST.t=min(ST.t,sc0().d);change();detail()};
$('sonB').onclick=()=>{$('son').click();$('sonB').setAttribute('aria-pressed',sonOn)};
for(const b of document.querySelectorAll('[data-ferme]'))b.onclick=()=>b.closest('dialog').close();for(const d of[$('scenes'),$('envoi')])d.addEventListener('click',e=>{if(e.target===d)d.close()});
function listeScenes(){const l=$('mes');l.replaceChildren();toutes.forEach((s,i)=>{const d=document.createElement('div');puce(s.n,()=>{ouvre(i);$('scenes').close()},d,i===ici);puce('Copier',()=>{const c=copieDe(s);c.n=(s.n+' copie').slice(0,40);ajoute(c);listeScenes()},d);let sur=false;const x=puce('Supprimer',()=>{if(!sur){sur=true;x.textContent='Sûr ?';setTimeout(()=>{sur=false;x.textContent='Supprimer'},2500);return}toutes.splice(i,1);const am=lisLS('boss-au-max-id',-1);if(am===i){try{localStorage.removeItem('boss-au-max');localStorage.removeItem('boss-au-max-id')}catch{}}else if(am>i)ecrisLS('boss-au-max-id',am-1);if(!toutes.length)toutes.push(copieDe(EXEMPLE));garde();ouvre(min(ici>i?ici-1:ici,toutes.length-1));listeScenes()},d);l.append(d)})}
$('nom').onclick=()=>{stop();$('cnom').value=sc0().n;$('cduree').value=sc0().d;listeScenes();$('scenes').showModal();document.activeElement?.blur()};
$('cnom').oninput=()=>{sc0().n=$('cnom').value.trim()||'Scène';$('nom').textContent=sc0().n;garde();listeScenes()};$('cduree').onchange=()=>{const v=min(30,max(1,parseFloat(String($('cduree').value).replace(',','.'))||sc0().d));avantModif();sc0().d=v;$('cduree').value=v;fen=[0,v];ST.t=min(ST.t,v);change()};
$('vide').onclick=()=>{ajoute({n:'Ma scène',d:6,k:{},e:[]});$('scenes').close()};$('exemple').onclick=()=>{ajoute(EXEMPLE);$('scenes').close()};
for(const m of TOUTES)if(!['joint','puff','vodka'].includes(m))puce(NOMS[m],()=>{ajoute(cuit(m));$('scenes').close();dit('« '+NOMS[m]+' » est prête à être modifiée.')},$('modeles'));
let lien='';$('partage').onclick=async()=>{stop();$('aumax').setAttribute('aria-pressed',lisLS('boss-au-max-id',-1)===ici);lien='';$('envoi').showModal();document.activeElement?.blur();lien=location.href.replace(/studio(\.html)?([?#].*)?$/,'')+'#scene='+await enLien(sc0())};
$('copie').onclick=async()=>{try{await navigator.clipboard.writeText(lien);$('copie').textContent='Lien copié'}catch{prompt('Copie ce lien :',lien)}setTimeout(()=>$('copie').textContent='Copier le lien',2500)};$('ouvre').onclick=()=>{if(lien)location.href=lien};
$('aumax').onclick=()=>{const on=$('aumax').getAttribute('aria-pressed')!=='true';if(on){if(!ecrisLS('boss-au-max',sc0()))return dit('Ce navigateur ne permet pas de garder ce choix.');ecrisLS('boss-au-max-id',ici)}else try{localStorage.removeItem('boss-au-max');localStorage.removeItem('boss-au-max-id')}catch{}$('aumax').setAttribute('aria-pressed',on)};
addEventListener('keydown',e=>{if(e.target.matches('input,button')||document.querySelector('dialog[open]'))return;if(e.key===' '){e.preventDefault();$('lecture').click()}if((e.ctrlKey||e.metaKey)&&e.key==='z')$('annule').click();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){stopSansFin();ST.t=aimant(ST.t+(e.key==='ArrowLeft'?-.1:.1))}if((e.key==='Delete'||e.key==='Backspace')&&clesSel)effaceCle(clesSel.a,clesSel.t)});
$('compris').onclick=()=>{$('aide').hidden=true;ecrisLS('boss-aide',1)};$('aide').hidden=!!lisLS('boss-aide',0);
if(!toutes.length)toutes.push(copieDe(EXEMPLE));lance('scene');deP=null;ouvre(0);
