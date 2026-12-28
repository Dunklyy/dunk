/* ---------- Scènes : le squelette du boss piloté par des images clés, joué en direct (site et studio) ---------- */
// piste : [nom, min, max, valeur au repos]
const ART={
 corps:['Corps',{mx:['Gauche / droite',-3,3,0],my:['Bas / haut',-2,3,0],glisse:['Vers toi',-3,12,0],mr:['Penché sur le côté',-1.2,1.2,0],lean:['Penché en avant',-.8,.8,0],tourn:['Tourne sur lui-même',-3.14,3.14,0],esc:['Taille',.3,2,1],gonfle:['Gonflé',0,3,0]}],
 tete:['Tête',{ry:['Gauche / droite',-1.3,1.3,0],rx:['Haut / bas',-.9,.9,0],rz:['Penchée',-.9,.9,0],tete:['Taille',.6,1.7,1]}],
 mainG:['Main gauche',{gx:['Gauche / droite',-5,5,-1.78],gy:['Bas / haut',-4,4,-1.5],gz:['Vers toi',-2,18,1.9],gr:['Rotation',-3.14,3.14,.12],ouvG:['Main ouverte',0,1,0]}],
 mainD:['Main droite',{dx:['Gauche / droite',-5,5,1.78],dy:['Bas / haut',-4,4,-1.5],dz:['Vers toi',-2,18,1.9],dr:['Rotation',-3.14,3.14,-.12],ouvD:['Main ouverte',0,1,0]}],
 coudeG:['Coude gauche',{cgx:['Gauche / droite',-3,3,0],cgy:['Bas / haut',-3,3,0],cgz:['Vers toi',-3,3,0]}],
 coudeD:['Coude droit',{cdx:['Gauche / droite',-3,3,0],cdy:['Bas / haut',-3,3,0],cdz:['Vers toi',-3,3,0]}],
 bouche:['Bouche',{mh:['Ouverture',.03,.42,.05],mw:['Largeur',.06,.45,.22],croc:['Serre les dents',0,1,0],gonfleJ:['Joues gonflées',0,1,0]}],
 yeux:['Yeux',{gazx:['Regard',-1,1,0],gazy:['Regard',-1,1,0],lidG:['Œil gauche',0,1,.1],lidD:['Œil droit',0,1,.1],lid:['Paupières',0,1,.25],br:['Fâché / surpris',-.3,.25,0],sym:['Dans les verres',null,null,null]}],
 rage:['Rage',{lave:['Peau en lave',0,1,0],corne:['Cornes',0,1.2,0],poil:['Poils hérissés',0,1.2,0],fou:['Lasers',0,1,0],charge:['Yeux qui chargent',0,1,0]}],
 camera:['Caméra',{recul:['Recule et montre l’écran',0,1,0],zoom:['Zoom',-.6,.45,0],camx:['Gauche / droite',-6,6,0],camy:['Bas / haut',-2,5,0]}],
 decor:['Décor et objets',{jauge:['Barre de puissance',0,100,50],nuit:['Noir',0,1,0],pouvoir:['Énergie du fond',0,1,0],danse:['Bouge en rythme',0,1,0],roi:['Couronne',0,1,0],neon:['Bâtons néon',0,1,0],brulant:['Lumière chaude',0,1,0],froid:['Lumière froide',0,1,0],tient:['Dans la main droite',null,null,null]}]};
const CHOIX={sym:[[null,'Rien'],['coeur','Cœurs'],['etoile','Étoiles'],['flamme','Flammes'],['euro','Euros'],['croix','Croix'],['spirale','Spirales'],['bang','Choqué'],['rire','Rire'],['larme','Larmes'],['dodo','Dodo']],
 tient:[[null,'Rien'],['sing','Micro'],['tasse','Café'],['pizza','Pizza'],['tel','Téléphone'],['spray','Bombe']]};
const PISTE={};for(const a in ART)for(const n in ART[a][1])PISTE[n]=a;
const FIXES=new Set(['ouvG','ouvD','sym','tient']),repos=n=>ART[PISTE[n]][1][n][3];
const EFFETS={
 barre:['La barre explose',()=>{if(!P.studio)interfaceVole(true);sfx.boum();secoue=1.1;P.fl=1.2;flash(.6);const q=jauge.position;boumOnde(q.x,q.y,.9,9);ressorts.cou.v+=9;bouffe(46,q,ZED,{vit:3,e:2.4,t:.3,g:1.9,vie:1.5,a:.5,c:'feu',up:.4})}],
 coupG:['Fissure à gauche',()=>impact(VU.I.value[1])],coupD:['Fissure à droite',()=>impact(VU.I.value[0])],
 vitre:['La vitre casse',()=>{if(!P.studio)interfaceVole(true);photo();sfx.verre();sfx.boum();secoue=1.3;P.fl=1.6;flash(.75);boumOnde(0,.3,FZ+.2,13);ressorts.cou.v-=11;bouffe(50,V(0,.2,FZ),ZED,{vit:5,e:2.6,t:.3,g:2.2,vie:1.6,a:.42})}],
 recolle:['Tout se répare',()=>{setTimeout(()=>{if(mode==='scene')interfaceVole(false)},700);sfx.reforme();sfx.vole()}],
 cri:['Il hurle',()=>{sfx.rugit(1.3);secoue=.9;ressorts.cou.v+=8;bouffe(24,bw,dir,{vit:6,e:1.2,t:.15,g:1.4,vie:.9,a:.18})}],
 secousse:['Grosse secousse',()=>tape3D()],flash:['Flash',()=>flash(.7)],
 feu:['Crache du feu',()=>sfx.flammes(),1.4,()=>{for(const c of['feu','feu','jaune'])if(random()<50*DT)bouffe(2,bw,dir,{vit:6,e:.45,t:.25,g:c==='jaune'?1:1.9,vie:1.1,a:c==='jaune'?.6:.42,c,up:.9})}],
 fumee:['Crache de la fumée',()=>sfx.crache(1.6),1.6,()=>{if(random()<60*DT)bouffe(5,bw,dir,{vit:4.8,e:.42,t:.22,g:1.9,vie:2.4,a:.2})}],
 braises:['Braises',()=>{},2,()=>{if(random()<26*DT)jette('braise',M.position.x+R(2.4),-1.4+R(.6),M.position.z+R(1),R(.8),1.8+random()*1.6,R(.5),{t:.16,g:-.5,vie:1.8,n:1.2})}],
 eclair:['Éclair',()=>{sfx.tonnerre();secoue=.35;P.fl=.7}],etoiles:['Étoiles',()=>{sfx.caisse();for(let i=0;i<16;i++)jette('etoile',M.position.x+R(1.5),.8,1.4+M.position.z,R(3.4),1+random()*2,R(1),{t:.4,g:3,vie:1.6})}],
 confettis:['Confettis',()=>{sfx.petard();conf(30,0,.8,3)}],coeurs:['Cœurs',()=>{sfx.bisou();coeurs()}],billets:['Billets',()=>sfx.caisse(),1.6,()=>{if(random()<22*DT)jette('billet',R(3.4),3,1.2+R(.9),R(.3),-1.1,0,{t:.55,n:1.3,vie:3.6,w:R(3)})}],
 notes:['Notes de musique',()=>{},1.4,()=>{if(random()<9*DT)jette('note',R(2),.5,1.6,R(.5),.9,0,{t:.4,n:.6,vie:2})}],rire:['Rire',()=>{sfx.ha();for(let i=0;i<4;i++)jette('ha',R(1)+(i%2?1.8:-1.8),.7,1.6,i%2?.5:-.5,.8,0,{t:.55,w:0,vie:1.2})}],grogne:['Grogne',()=>sfx.grogne()],
 // la batterie du boss : chaque geste a son bruit et sa petite réaction
 kick:['Kick',()=>{sfx.kick();ressorts.sq.v-=2.6;secoue=max(secoue,.3);boumOnde(M.position.x,-.3,M.position.z-.6,5)}],charley:['Charley',()=>sfx.charley()],clap:['Clap',()=>{sfx.clap();flash(.12);jette('etoile',M.position.x+R(1.6),.9,1.4+M.position.z,R(1),1.4,.4,{t:.5,vie:.9})}],
 scratch:['Scratch',()=>sfx.scratch()],oh:['Oh',()=>{sfx.oh();sfx.riser();jette('bang',M.position.x+1.7,1,1.4+M.position.z,.3,.6,0,{t:.7,vie:.9,w:0})}],basse:['Basse',()=>{sfx.wub();for(const s of[-1,1])bouffe(5,V(s*.12,-.25,1.15).applyMatrix4(F.matrixWorld),V(s*.7,-.6,.7),{vit:2.6,e:.25,t:.1,g:.8,vie:.9,a:.32})}],
 cloches:['Cloches',()=>{sfx.cloches();for(let i=0;i<5;i++)jette('etoile',M.position.x+R(1.8),.4+R(.6),1.4+M.position.z,R(1.2),1+random(),R(.4),{t:.36,g:1.4,vie:1.2})}],boom:['Boum',()=>{sfx.boum();secoue=.8;P.fl=.7;flash(.15);boumOnde(M.position.x,0,M.position.z+1.4,6)}],
 zap:['Zap',()=>{sfx.zap();sfx.zap2();P.fl=.4;jette('bang',M.position.x+R(2),1,1.4+M.position.z,R(1),.8,0,{t:.5,vie:.6,w:0})}],sirene:['Sirène',()=>sfx.sirene()],bulle:['Bulle',()=>sfx.glou()]};

Object.assign(sfx,{kick(){osc('sine',190,38,.34,1.3);osc('triangle',320,60,.07,.5);souffle('lowpass',2500,200,.05,.5)},charley(){souffle('highpass',9000,7500,.07,.55)},clap(){for(const d of[0,.012,.026])souffle('bandpass',1700,1200,.16,.6,{q:1.4,t:sonOn?ac.currentTime+d:0})},
 riser(){osc('sawtooth',220,1400,.4,.13,{a:.2})},wub(){if(!sonOn)return;for(let i=0;i<4;i++)osc('sawtooth',i%2?82:55,i%2?55:41,.16,.5,{t:ac.currentTime+i*.11})},cloches(){if(sonOn)[784,988,1175,1568].forEach((f,i)=>{osc('sine',f,f,.5,.16,{t:ac.currentTime+i*.06});osc('sine',f*2.76,f*2.76,.22,.05,{t:ac.currentTime+i*.06})})},
 zap2(){osc('square',1800,90,.22,.16)},sirene(){if(sonOn)for(let i=0;i<3;i++){osc('sawtooth',480,980,.24,.15,{t:ac.currentTime+i*.48,a:.02});osc('sawtooth',980,480,.24,.15,{t:ac.currentTime+i*.48+.24,a:.02})}}});
// sa voix : la bouche est l'instrument (ouverture = volume et voyelle, tête = hauteur)
let vx=null;function voix(p){if(!p||!sonOn){if(vx)vx.g.gain.setTargetAtTime(0,ac.currentTime,.04);return}
 if(!vx){const g=ac.createGain(),d=ac.createWaveShaper(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),m=ac.createGain(),a=ac.createOscillator(),b=ac.createOscillator(),c=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain();const k=new Float32Array(257);for(let i=0;i<257;i++)k[i]=Math.tanh((i/128-1)*2.6);d.curve=k;g.gain.value=0;
  a.type='sawtooth';b.type='sawtooth';c.type='square';f1.type=f2.type='bandpass';f1.Q.value=4;f2.Q.value=6;m.gain.value=.5;for(const o of[a,b,c])o.connect(m);m.connect(d);d.connect(f1);d.connect(f2);f1.connect(g);f2.connect(g);g.connect(bruits);l.frequency.value=23;lg.gain.value=7;l.connect(lg);lg.connect(a.frequency);for(const o of[a,b,c,l])o.start();vx={g,f1,f2,a,b,c}}
 const t=ac.currentTime,j=S(p.mh,.09,.36),h=juste(110*2**(-(p.rx||0)*1.7+(p.rz||0)*.4));vx.a.frequency.setTargetAtTime(h,t,.03);vx.b.frequency.setTargetAtTime(h*1.012,t,.03);vx.c.frequency.setTargetAtTime(h/2,t,.03);
 vx.f1.frequency.setTargetAtTime(280+j*620,t,.02);vx.f2.frequency.setTargetAtTime(800+max(-.4,(p.mw-.22)*6)*1100+j*350,t,.02);vx.g.gain.setTargetAtTime(j*1.15,t,.025)}

/* Lecture des clés. Une clé = [temps, valeur, arrivée] ; arrivée : 0 régulière, 1 douce, 2 élastique, 3 sèche */
const ARR=[k=>k,k=>k*k*(3-2*k),k=>1-Math.exp(-6*k)*cos(k*11)*(1-k),k=>k<1?0:1];
function lit(cles,t,def){if(!cles||!cles.length)return def;if(t<=cles[0][0])return cles[0][1];const n=cles.length;if(t>=cles[n-1][0])return cles[n-1][1];
 let a=0,b=n-1;while(b-a>1){const m=(a+b)>>1;cles[m][0]<=t?a=m:b=m}const A=cles[a],B=cles[b];if(typeof A[1]!=='number'||typeof B[1]!=='number'||FIXES.has(B[3]))return A[1];
 return A[1]+(B[1]-A[1])*ARR[B[2]||0]((t-A[0])/(B[0]-A[0]))}
const valeur=(s,n,t)=>FIXES.has(n)?fixe(s.k[n],t,repos(n)):lit(s.k[n],t,repos(n));
function fixe(c,t,def){if(!c||!c.length)return def;let v=c[0][0]<=t+.001?c[0][1]:def;for(const k of c)if(k[0]<=t+.001)v=k[1];return v}
const ST={s:null,t:0,av:0,joue:false,vif:null};
const depuis=(s,type,t)=>{let q=-1;for(const e of s.e)if(e[1]===type&&e[0]<=t&&e[0]>q)q=e[0];return q};
function poseScene(p,s,t){for(const n in PISTE){let v=ST.vif&&n in ST.vif?ST.vif[n]:valeur(s,n,t);
  if((n==='lidG'||n==='lidD')&&!s.v)continue;if(n==='jauge')pw=v;else if(n==='danse')p.calme=1-v;else p[n]=v}
 p.abs=p.direct=1;p.hg=[p.gx,p.gy,p.gz,p.gr];p.hd=[p.dx,p.dy,p.dz,p.dr];p.cape=max(p.pouvoir,p.lave);p.red=p.lave;p.out=S(p.glisse,1.6,3.6);
 // la vitre et la barre se déduisent du temps : on peut donc avancer et reculer librement
 const rc=depuis(s,'recolle',t),actif=q=>q>=0&&!(rc>q&&t>rc+1.8),rep=q=>rc>q?t-rc:-1,I=VU.I.value;
 const g=depuis(s,'coupG',t),d=depuis(s,'coupD',t),v=depuis(s,'vitre',t),b=depuis(s,'barre',t),gue=1-S(rep(max(g,d)),.9,1.7);
 I[1].z=actif(g)?min(demiL,1.8)*rebond((t-g)*3)*gue:0;I[0].z=actif(d)?min(demiL,1.7)*rebond((t-d)*3)*gue:0;I[2].z=0;
 p.verre=0;if(actif(v)){const k=t-v,u=k<=0?.001:k<.22?k*1.5:k<1.25?.33+(k-.22)*.2:.536+(k-1.25)*1.25,q=rep(v);p.verre=max(.001,lerp(min(u,3),0,S(q,0,1)));p.vA=1-S(q,.8,1.2);if(q>1.2)p.verre=0;if(p.verre&&!photoT)photo()}
 if(actif(b)){p.bris=max(.001,t-b);p.refait=S(rep(b),.6,1.7);if(p.refait>=1)p.bris=p.refait=0}
 const ec=depuis(s,'eclair',t);if(ec>=0){const e=E(t,ec,ec+.03,ec+.12,ec+.34);if(e>0)p.eclair=[floor(ec*7)%3,e]}
 p.flashT=p.tient==='tel'?p.flashT:0}
function joueEffets(s,a,t){for(const[q,n]of s.e){const f=EFFETS[n];if(!f)continue;if(q>a&&q<=t||a===0&&q===0&&t>0&&t<=DT*1.5)f[1]();if(f[2]&&t>=q&&t<q+f[2])f[3]()}}
Object.assign(SUITE,{scene(p){const s=ST.s;souris.x=souris.y=souris.sx=souris.sy=0;if(!s)return P.studio?0:suivant();
 if(ST.joue){ST.av=ST.t;ST.t=min(s.d,ST.t+DT)}else ST.av=ST.t;
 poseScene(p,s,ST.t);if(ST.joue)joueEffets(s,ST.av,ST.t);
 if(ST.joue&&ST.t>=s.d&&!P.studio){P.repos=temps+30;if(ecoute==='tape'){ecoute=null;colere=0}suivant()}}});
NOMS.scene='Ma scène';JAUGE.scene=50;

/* Transformer une emote existante en clés modifiables */
// garde le moins de clés possible : chaque bout de courbe devient une arrivée régulière ou douce, sinon on le coupe à son sommet
function simplifie(pts,tol){const out=[[pts[0][0],pts[0][1],0]],pile=[[0,pts.length-1]];if(pts.length<2)return out;
 while(pile.length){const[a,b]=pile.pop(),A=pts[a],B=pts[b];let l=0,d=0,q=-1;for(let i=a+1;i<b;i++){const k=(pts[i][0]-A[0])/(B[0]-A[0]),e=abs(pts[i][1]-A[1]-(B[1]-A[1])*k),f=abs(pts[i][1]-A[1]-(B[1]-A[1])*k*k*(3-2*k));if(e>l){l=e;q=i}d=max(d,f)}
  if(l<=tol||d<=tol*1.25||q<0)out.push([B[0],B[1],l<=tol&&l<=d?0:1]);else pile.push([q,b],[a,q])}
 return out}
const TOL={mx:.06,my:.06,gx:.09,gy:.09,dx:.09,dy:.09,gr:.09,dr:.09,mh:.035,mw:.03,lid:.06,br:.03,jauge:2.5,glisse:.12,gz:.12,dz:.12,recul:.02,esc:.02,croc:.08,lave:.05,poil:.06};
const FX_SORT=[[2.05,'barre'],[2.08,'cri'],[3.12,'coupD'],[3.5,'coupG'],[3.95,'vitre'],[4,'cri'],[4.6,'braises'],[6.6,'secousse'],[7.1,'secousse'],[7.75,'cri'],[7.9,'braises'],[9.95,'recolle']];
const FX_EMOTE={mains:'confettis',coeur:'coeurs',thune:'billets',rire:'rire',danse:'notes',vibe:'notes',chante:'notes',crachefeu:'feu',salto:'etoiles',rage:'braises',levite:'braises',dab:'etoiles',choc:'flash',cerveau:'secousse',geant:'secousse',roi:'confettis',artifice:'confettis',muscles:'etoiles'};
function cuit(m){const av=[tm,avant,DT,pw,ph,P.muet,P.repos,temps,ecoute],so=sonOn,br={};for(const n in PISTE)br[n]=[];P.cuisson=1;sonOn=false;DT=0;ecoute=null;let t=0;const pas=1/30;
 try{for(;t<20&&P.cuisson===1;t+=pas){tm=avant=t;temps=t;ph=t/BT;pw=JAUGE[m]??50;
  const p=paramsVides();SUITE[m](p);const mx=p.abs?0:p.mx*AMP,my=p.abs?0:(.12+p.my*AMP+p.oy)*.7,g=p.hg||[-1.78,-1.5,1.9,.12],d=p.hd||[1.78,-1.5,1.9,-.12],kg=p.hg?1:0,kd=p.hd?1:0;
  Object.assign(p,{my:p.my+p.oy/AMP,gx:g[0]+mx*kg,gy:g[1]+my*kg,gz:g[2],gr:g[3],dx:d[0]+mx*kd,dy:d[1]+my*kd,dz:d[2],dr:d[3],ouvG:p.ouverte>.5?1:0,ouvD:p.ouverte>.5?1:0,jauge:pw,danse:p.calme?0:p.abs?0:1,camx:0,camy:0,cgx:0,cgy:0,cgz:0,cdx:0,cdy:0,cdz:0,sym:Array.isArray(p.sym)?p.sym[0]:p.sym,tient:p.tient});
  for(const n in PISTE)br[n].push([t,p[n]??repos(n)])}}
 finally{[tm,avant,DT,pw,ph,P.muet,P.repos,temps,ecoute]=av;P.cuisson=0;sonOn=so;for(const q of VU.I.value)q.z=0}
 const s={n:NOMS[m]||m,d:+min(20,t).toFixed(2),k:{},e:m==='sort'?FX_SORT.map(x=>[...x]):FX_EMOTE[m]?[[.6,FX_EMOTE[m]]]:[]};
 for(const n in br){const l=br[n];let q;if(FIXES.has(n)){q=l.filter((x,i)=>!i||x[1]!==l[i-1][1])}else q=simplifie(l,TOL[n]??.045);
  const plat=q.every(x=>x[1]===q[0][1]||typeof x[1]==='number'&&abs(x[1]-q[0][1])<(TOL[n]??.045));if(plat){if(q[0][1]===repos(n)||typeof q[0][1]==='number'&&abs(q[0][1]-repos(n))<.01)continue;q=[q[0]]}
  s.k[n]=q.map(x=>[+x[0].toFixed(2),typeof x[1]==='number'?+x[1].toFixed(3):x[1],x[2]||0])}
 return s}

/* Garder et partager */
const lisLS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},ecrisLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const valide=s=>{if(!s||typeof s!=='object'||typeof s.d!=='number'||!s.k||!Array.isArray(s.e))return null;const o={n:String(s.n||'Scène').slice(0,40),d:min(30,max(1,s.d)),k:{},e:[]};
 for(const n in PISTE)if(Array.isArray(s.k[n])){const c=CHOIX[n]?.map(x=>x[0]);o.k[n]=s.k[n].filter(x=>Array.isArray(x)&&isFinite(x[0])&&(c?c.includes(x[1]):typeof x[1]==='number'&&isFinite(x[1]))).map(x=>[+x[0],x[1],[0,1,2,3].includes(x[2])?x[2]:0]).sort((a,b)=>a[0]-b[0]).slice(0,900)}
 o.v=s.v?1:0;o.e=s.e.filter(x=>Array.isArray(x)&&isFinite(x[0])&&Object.hasOwn(EFFETS,x[1])).map(x=>[+x[0],x[1]]).slice(0,900);return o};
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},db64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const flot=async(u,F)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(F)).arrayBuffer());
async function enLien(s){const u=new TextEncoder().encode(JSON.stringify(s));return window.CompressionStream?'z'+b64(await flot(u,new CompressionStream('deflate-raw'))):'j'+b64(u)}
async function duLien(h){const m=/[#&]scene=([zj])([\w-]+)/.exec(h);if(!m||m[2].length>60000)return null;try{let u=db64(m[2]);if(m[1]==='z')u=await flot(u,new DecompressionStream('deflate-raw'));return valide(JSON.parse(new TextDecoder().decode(u)))}catch{return null}}
let maScene=P.studio?null:valide(lisLS('boss-au-max',null));
const aiguille=m=>m==='sort'&&maScene&&!P.studio?(ST.s=maScene,'scene'):m;
function boutonsScene(){if(P.studio)return;if(maScene)$('sort').textContent='Ma scène';const b=bouton('Il te copie',()=>{location.href='studio.html'},$('jeu'),'studio');b.title='Le boss copie tes mouvements avec la caméra'}
async function demarreScene(){if(P.studio)return;const s=await duLien(location.hash);if(!s)return;if(s.v)allumeProjos();ST.s=maScene=s;$('sort').textContent='Ma scène';arrete();lance('scene')}
