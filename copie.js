/* ---------- Le boss te copie : caméra → visage et mains → boss, sons, enregistrement, relecture ---------- */
const VER='0.10.32',MP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@'+VER,MOD='https://storage.googleapis.com/mediapipe-models/';
const dit=(t,ms)=>{$('dit').textContent=t;dit.occupe=ms!==undefined;clearTimeout(dit.x);if(ms)dit.x=setTimeout(()=>{dit.occupe=false;$('dit').textContent=etatTexte()},ms)};
let etat='attente',prise=null,fv=null,hv=null,cap=null,base=null,vus=0,perdu=0,tour2=0,film=null,energie=0,macro=-1,coupes=0;
let conseil=0;const etatTexte=()=>etat==='direct'?(conseil%4===3?'Appuie sur le bouton rouge pour filmer':base?(conseil%4===1?['Monte et descends les mains : tu joues des notes','Bouge vite : les notes sont plus fortes','Tourne la tête : clochettes'][floor(conseil/4)%3]:GESTES[(conseil-floor(conseil/4))%GESTES.length].slice(1).join(' : ')):conseil%2?'Touche un son, il réagit':'Glisse ton doigt sur lui : tu joues des notes'):etat==='revoit'?'Il refait ta performance':'';
setInterval(()=>{if(etat==='direct'&&!perdu){conseil++;if(!dit.occupe)$('dit').textContent=etatTexte()}},3400);
// geste → son. L'ordre est celui des pastilles.
const GESTES=[['kick','Hoche la tête','Kick'],['cri','Ouvre grand la bouche','Cri'],['charley','Cligne des yeux','Charley'],['clap','Clin d’œil','Clap'],['oh','Lève les sourcils','Montée'],['basse','Fronce les sourcils','Basse'],['cloches','Souris','Cloches'],['coeurs','Fais un bisou','Bisou'],['scratch','Secoue la tête','Scratch'],['boom','Ferme le poing','Boum'],['zap','Ouvre la main','Zap'],['sirene','Lève les deux mains','Sirène']],pastille={};
for(const[n,g,s]of GESTES){const b=document.createElement('button');b.textContent=s;b.title=g;b.setAttribute('aria-label',s+' : '+g.toLowerCase());b.onclick=()=>sonne(n,1);$('sonsG').append(b);pastille[n]=b}
const DIRECT=()=>({n:'Direct',d:1e9,k:{},e:[],v:1});
const REPOS={};for(const n in PISTE)REPOS[n]=repos(n);Object.assign(REPOS,{danse:.35,jauge:12,lidG:.08,lidD:.08});
const but={...REPOS},cur={...REPOS},dernier={};
function sonne(n,main){const t=ST.t;if(!main&&temps-(dernier[n]??-9)<({cri:.9,sirene:2.2,cloches:1.6,coeurs:1.2,basse:1,oh:1})[n]||temps-(dernier[n]??-9)<.12)return;dernier[n]=temps;ST.s.e.push([t+1e-4,n]);borne2();energie=min(100,energie+(n==='charley'?3:n==='kick'?5:9));
 const b=pastille[n];b.classList.add('joue');clearTimeout(b.x);b.x=setTimeout(()=>b.classList.remove('joue'),190);if(main&&n==='cri'){but.mh=.36;setTimeout(()=>{if(!base)but.mh=.05},650)}}
const borne2=()=>{if(etat!=='filme'&&ST.s.e.length>300)ST.s.e.splice(0,100)};
/* Notes : la hauteur de la main choisit la note, la vitesse du geste choisit la force. Main immobile = silence. */
const etN={g:{i:-1,t:-9,x:0,y:0,s:0},d:{i:-1,t:-9,x:0,y:0,s:0},t:{i:-1,t:-9,x:0,y:0,s:0}};let doigt=null;
function noteDe(q,x,y,h,dt,vivant,seuilV,pause){const n=etN[q];if(!vivant){n.i=-1;n.s=0;n.x=x;n.y=y;return}if(n.i<0){n.i=max(0,min(9,Math.round(h)));n.x=x;n.y=y;return}
 const v=Math.hypot(x-n.x,y-n.y)/max(.004,dt);n.x=x;n.y=y;n.s+=(v-n.s)*min(1,dt*14);const j=max(0,min(9,abs(h-n.i)>.62?Math.round(h):n.i)),neuf=j!==n.i,dep=temps-n.t;
 if(neuf?dep>.085&&n.s>seuilV*.5:dep>pause&&n.s>seuilV*2.2){n.i=j;n.t=temps;ST.s.e.push([ST.t+1e-4,(n.s>seuilV*3?q.toUpperCase():q)+j]);borne2();energie=min(100,energie+1.1)}}
function joueCorps(dt){for(const[q,i]of[['g',0],['d',1]]){const y=cur[q+'y']-cur.my*AMP;noteDe(q,cur[q+'x'],y,(y+1.9)/4.5*9,dt,doigt&&doigt.i===i||!!base&&temps-mv[i].vu<.3,1.1,.24)}
 const mains2=temps-min(9e9,max(mv[0].vu,mv[1].vu))<.3;noteDe('t',cur.ry*1.6,cur.rx*1.6,4.5+cur.ry*7.5-cur.rx*5,dt,!!base&&perdu<6&&!mains2,.75,.4)}
// sans caméra : le doigt sur l'écran fait bouger la main et joue
$('vue').addEventListener('pointerdown',e=>{if(etat==='revoit'||base)return;doigt={id:e.pointerId,i:e.clientX>innerWidth/2?1:0};$('vue').setPointerCapture(e.pointerId);suisDoigt(e)});
$('vue').addEventListener('pointermove',e=>{if(doigt?.id===e.pointerId)suisDoigt(e)});for(const n of['pointerup','pointercancel'])$('vue').addEventListener(n,()=>{if(!doigt)return;const s=doigt.i?'d':'g';for(const a of['x','y','z','r'])but[s+a]=REPOS[s+a];but[doigt.i?'ouvD':'ouvG']=0;doigt=null});
function suisDoigt(e){const s=doigt.i?'d':'g',h=Math.tan(cam.fov*PI/360)*(cam.position.z-2.6);but[s+'x']=(e.clientX/innerWidth*2-1)*h*cam.aspect-(doigt.i?.28:-.28);but[s+'y']=(1-e.clientY/innerHeight*2)*h+.1;but[s+'z']=2.6;but[s+'r']=0;but[doigt.i?'ouvD':'ouvG']=1}
// un geste ne compte qu'une fois : il faut revenir sous le seuil bas pour le refaire
const arme={};const seuil=(n,v,h,b)=>{if(!arme[n]&&v>h){arme[n]=1;sonne(n)}else if(arme[n]&&v<b)arme[n]=0};

/* Visage */
const vm=V(0,0,0);let hist=[];
function visage(r){const L=r.faceLandmarks?.[0],m=r.facialTransformationMatrixes?.[0]?.data,B={};if(!L||!m){perdu++;return false}perdu=0;for(const c of r.faceBlendshapes[0].categories)B[c.categoryName]=c.score;
 // vue en miroir : tu penches à droite, il penche du même côté de l'écran
 const f=[m[8],m[9],m[10]],u=[m[4],m[5]];const ry=Math.atan2(-f[0],f[2]),rx=-Math.asin(max(-1,min(1,f[1]))),rz=Math.atan2(u[0],u[1]),t=[-m[12],m[13],m[14]];
 if(!base){hist.push([rx,ry,...t,B.browInnerUp,(B.browDownLeft+B.browDownRight)/2,(B.mouthSmileLeft+B.mouthSmileRight)/2,(B.eyeBlinkLeft+B.eyeBlinkRight)/2]);if(hist.length<14)return true;const md=i=>hist.map(x=>x[i]).sort((a,b)=>a-b)[7];base={rx:md(0),ry:md(1),x:md(2),y:md(3),z:md(4),up:min(.5,md(5)),dn:min(.5,md(6)),so:min(.4,md(7)),bl:min(.45,md(8))}}
 const av=(a,b=0)=>max(0,(a-b)/(1-b)),up=av(B.browInnerUp*.6+(B.browOuterUpLeft+B.browOuterUpRight)*.2,base.up),dn=av((B.browDownLeft+B.browDownRight)/2,base.dn),so=av((B.mouthSmileLeft+B.mouthSmileRight)/2,base.so),pu=B.mouthPucker,jaw=B.jawOpen,bl=av(B.eyeBlinkLeft,base.bl),br=av(B.eyeBlinkRight,base.bl),mt=(B.mouthUpperUpLeft+B.mouthUpperUpRight)/2+(B.noseSneerLeft+B.noseSneerRight)/2+(B.mouthLowerDownLeft+B.mouthLowerDownRight)*.35;
 but.ry=(ry-base.ry)*1.05;but.rx=(rx-base.rx)*1.05;but.rz=rz*1.05;but.mx=max(-1.6,min(1.6,(t[0]-base.x)*.11));but.my=max(-.9,min(.7,(t[1]-base.y)*.1));but.glisse=max(-1.2,min(2.2,(t[2]-base.z)*.11));
 but.mh=.05+min(1,jaw*1.25)*.33;but.mw=max(.07,min(.42,.22+so*.17-pu*.12-(B.mouthFunnel||0)*.1));but.croc=max(0,min(1,(mt-.45)*1.7))*(1-S(jaw,.35,.6));but.gonfleJ=max(B.cheekPuff||0,0);
 but.lidG=bl>.42?1:bl*.7;but.lidD=br>.42?1:br*.7;but.br=up*.24-dn*.3;but.gazx=max(-1,min(1,((B.eyeLookInLeft-B.eyeLookOutLeft)+(B.eyeLookOutRight-B.eyeLookInRight))*.9));but.gazy=max(-1,min(1,((B.eyeLookUpLeft+B.eyeLookUpRight)-(B.eyeLookDownLeft+B.eyeLookDownRight))*.7+.15));
 // sons
 const T0=performance.now()/1000;H2.push([T0,rx,ry]);while(H2.length>2&&T0-H2[0][0]>.22)H2.shift();const h=H2[0],dt=max(.03,T0-h[0]),vx2=(rx-h[1])/dt,vy2=(ry-h[2])/dt;
 seuil('kick',vx2,.95,.25);if(abs(vy2)>2.1&&Math.sign(vy2)!==sens){sens=Math.sign(vy2);if(T0-tsec<.6)sonne('scratch');tsec=T0}
 seuil('cri',jaw,.42,.22);const deux=min(bl,br),un=max(bl,br)-min(bl,br);seuil('charley',deux,.5,.25);if(deux<.35)seuil('clap',un,.42,.2);seuil('oh',up,.42,.2);seuil('basse',dn,.42,.2);seuil('cloches',so*(1-S(jaw,.3,.5)),.5,.25);seuil('coeurs',pu*(1-S(jaw,.2,.4)),.62,.35);
 cap={x:1-(L[234].x+L[454].x)/2,y:(L[10].y+L[152].y)/2,w:Math.hypot((L[234].x-L[454].x),(L[234].y-L[454].y)*ASP,(L[234].z-L[454].z))||.2};return true}
const H2=[];let sens=0,tsec=-9,ASP=1;

/* Mains */
const mv=[{vu:-9,ferme:0},{vu:-9,ferme:0}];
function mainsVues(r){const l=(r.landmarks||[]).map((p,i)=>({p,x:1-p[9].x,lab:(r.handedness||r.handednesses)?.[i]?.[0]?.categoryName}));if(!cap)return;const t=temps;
 if(l.length===2){l.sort((a,b)=>a.x-b.x);l[0].i=0;l[1].i=1}else if(l.length===1){const q=l[0],d=(q.x-cap.x)/cap.w;q.i=abs(d)>1?(d>0?1:0):t-mv[0].vu<.4&&t-mv[1].vu>.4?0:t-mv[1].vu<.4&&t-mv[0].vu>.4?1:q.lab==='Right'?0:1}
 for(const{p,i,x}of l){const m=mv[i],s=i?'d':'g',k=i?1:-1,D=(a,b)=>Math.hypot(p[a].x-p[b].x,(p[a].y-p[b].y)*ASP),K=1.9;m.vu=t;const ta=D(0,9)||.01,pr=max(-.6,min(3.4,(ta/cap.w/.58-1)*3.2)),an=Math.atan2(-((1-p[9].x)-(1-p[0].x)),(p[0].y-p[9].y)*ASP);
  const X=(x-cap.x)/cap.w*K+but.mx*AMP,Y=-(p[9].y-cap.y)*ASP/cap.w*K+but.my*AMP-.1;let c=0;for(const[a,b]of[[8,6],[12,10],[16,14],[20,18]])c+=D(a,0)/(D(b,0)||.01);c/=4;const fe=c<1.02?1:c>1.2?0:m.ferme;
  but[s+'r']=max(-1.6,min(1.6,an));but[s+'x']=max(-4.4,min(4.4,X-k*.28));but[s+'y']=max(-2.6,min(3.4,Y+.25));but[s+'z']=1.9+pr+but.glisse*.6;but[i?'ouvD':'ouvG']=fe?0:1;
  if(m.ferme!==fe){if(t-(m.chg??-9)>.12)sonne(fe?'boom':'zap');m.ferme=fe;m.chg=t}m.haut=p[9].y<cap.y+cap.w*.1/ASP}
 seuil('sirene',l.length===2&&mv[0].haut&&mv[1].haut?1:0,.5,.4)}
function repos2(){for(const i of[0,1])if(temps-mv[i].vu>.35){const s=i?'d':'g';for(const a of['x','y','z','r'])but[s+a]=REPOS[s+a];but[i?'ouvD':'ouvG']=0;mv[i].ferme=0}
 if(perdu>12&&base)for(const n of['mh','lidG','lidD','br','croc'])but[n]=REPOS[n]}

/* Du corps au boss, à chaque image */
const VIT={ry:16,rx:16,rz:16,mh:26,lidG:34,lidD:34,ouvG:99,ouvD:99,gazx:14,gazy:14};
P.vue=(p,dt)=>{if(etat!=='direct'&&etat!=='filme')return finRevoir();if(base||energie)detecteFin(dt);
 energie=max(0,energie-dt*4.5);but.jauge=macro>=0?100:max(8,energie);but.lave=max(.95*S(energie,55,95),macro>=0?1:0);but.poil=but.lave*.7;but.fou=max(0,cur.fou-dt*2);if(ST.t-(dernier.sireneT??-9)<1.4)but.fou=1;
 if(!base){but.ry=.16*sin(temps*.9);but.rx=.05*sin(temps*1.7);but.rz=.06*sin(temps*1.3)}
 for(const n in but){const v=VIT[n]||12;cur[n]+=(but[n]-cur[n])*(1-Math.exp(-v*dt))}
 joueCorps(dt);
 // à 100, la barre explose et il casse l'écran, tout en continuant à te copier
 if(energie>=99&&macro<0){macro=0;const t=ST.t;for(const[d,n]of[[.02,'barre'],[.9,'coupD'],[1.3,'coupG'],[1.8,'vitre'],[1.85,'cri'],[8,'recolle']])ST.s.e.push([t+d,n]);dernier.cri=temps}
 const v={...cur};delete v.sym;delete v.tient;if(macro>=0){macro+=dt;const o=E(macro,1.85,2.5,7.4,8.3),rc=E(macro,.2,.9,8,9.1),Z=DR-dOut-.4;v.recul=rc;v.corne=rebond(macro*1.4)*(1-S(macro,7.6,8.3));v.glisse=lerp(cur.glisse,Z+cur.glisse*.8,o);for(const s of['g','d']){v[s+'z']+=o*Z}v.mx*=1-.4*o;if(macro>10){macro=-1;energie=0}}
 v.zoom=cam.aspect<.8?-.16:-.04;for(const s of['g','d']){const l=Math.tan(cam.fov*PI/360)*cam.aspect*max(3,cam.position.z-v[s+'z'])*.84-.25;v[s+'x']=max(-l,min(l,v[s+'x']))}
 for(const n in v)if(n in PISTE){const[,a,b]=ART[PISTE[n]][1][n];if(typeof v[n]==='number'&&a!==null)v[n]=max(a,min(b,v[n]))}
 ST.vif=v;if(etat==='filme'){const t=ST.t-film.t0;for(const n in v)if(n in PISTE)(film.p[n]??=[]).push([t,FIXES.has(n)?+(v[n]>.5):v[n]]);$('dit').textContent=(20-t).toFixed(1).replace('.',',')+' s';if(t>=20)finFilm()}};
function detecteFin(){if((dernier.sirene??-9)===temps)dernier.sireneT=ST.t}
function finRevoir(){if(etat==='revoit'&&ST.t>=ST.s.d){ST.t=ST.av=0}}
const TOL2={rx:.035,ry:.035,rz:.035,mx:.06,my:.05,glisse:.1,gx:.12,gy:.12,gz:.16,gr:.14,dx:.12,dy:.12,dz:.16,dr:.14,mh:.03,mw:.03,croc:.12,lidG:.15,lidD:.15,br:.035,gazx:.18,gazy:.18,lave:.07,poil:.1,jauge:4,fou:.1,recul:.02,corne:.06,gonfleJ:.15};
function direct(){etat='direct';ST.s=DIRECT();ST.t=ST.av=0;ST.joue=true;ST.vif={...cur};macro=-1;energie=0;P.muet=0;boutons();$('dit').textContent=etatTexte()}
function boutons(){const d=etat==='direct'||etat==='filme';$('film').hidden=!d;$('film').classList.toggle('on',etat==='filme');$('film').setAttribute('aria-label',etat==='filme'?'Arrêter':'Filmer');for(const i of['refaire','envoie'])$(i).hidden=etat!=='revoit';$('revoir').hidden=!(etat==='direct'&&prise);$('retour').hidden=!base&&!fv||etat==='revoit'}
async function compte(){for(const n of[3,2,1]){$('compte').textContent=n;sfx.bip();await new Promise(r=>setTimeout(r,650))}$('compte').textContent=''}
$('film').onclick=async()=>{if(etat==='filme')return finFilm();if(compte.x)return;compte.x=1;await compte();compte.x=0;ST.s=DIRECT();ST.t=ST.av=0;macro=-1;energie=0;film={t0:0,p:{}};etat='filme';boutons()};
function finFilm(){const d=+max(.6,ST.t).toFixed(2),s={n:'Ma performance',d,k:{},e:ST.s.e.filter(x=>x[0]<=d&&x[0]>=0).map(x=>[+x[0].toFixed(2),x[1]]),v:1};
 for(const n in film.p){const l=film.p[n];let q=FIXES.has(n)?l.filter((x,i)=>!i||x[1]!==l[i-1][1]):simplifie(l,TOL2[n]??.05);if(q.every(x=>x[1]===q[0][1]||abs(x[1]-q[0][1])<(TOL2[n]??.05))){if(abs(q[0][1]-repos(n))<.02)continue;q=[q[0]]}s.k[n]=q.map(x=>[+x[0].toFixed(2),+x[1].toFixed(2),x[2]||0])}
 prise=valide(s);ecrisLS('boss-perf',prise);film=null;revoit();vibre()}
const vibre=()=>{try{navigator.vibrate?.(40)}catch{}};
function revoit(){if(!prise)return;etat='revoit';ST.s=prise;ST.vif=null;ST.t=ST.av=0;ST.joue=true;boutons();$('dit').textContent=etatTexte()}
$('revoir').onclick=revoit;$('refaire').onclick=direct;
$('envoie').onclick=async()=>{const u=location.href.replace(/studio(\.html)?([?#].*)?$/,'')+'#scene='+await enLien(prise);try{if(navigator.share)await navigator.share({title:'Le boss me copie',url:u});else{await navigator.clipboard.writeText(u);dit('Lien copié',2500)}}catch(e){if(e.name!=='AbortError'){try{await navigator.clipboard.writeText(u);dit('Lien copié',2500)}catch{dit('Impossible de copier le lien ici',3000)}}}};

/* Allumage */
allumeProjos();
function lanceSon(){if(!ac)initSon();sonOn=true;ac.resume();sortie.gain.value=.8}
function ouvre(){$('debut').hidden=true;$('bas').hidden=false;prise=valide(lisLS('boss-perf',null));direct()}
$('sansCam').onclick=()=>{lanceSon();ouvre();$('cam2').hidden=false};$('cam2').onclick=()=>{$('cam2').hidden=true;$('bas').hidden=true;$('debut').hidden=false};
$('go').onclick=async()=>{lanceSon();const g=$('go'),n=$('note');g.disabled=true;g.textContent='J’ouvre ta caméra…';let st;
 try{st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:480},height:{ideal:640},frameRate:{ideal:30}}})}
 catch(e){g.disabled=false;g.textContent='Réessayer';n.textContent=e.name==='NotFoundError'?'Aucune caméra trouvée sur cet appareil.':e.name==='NotReadableError'?'Ta caméra est déjà prise par une autre appli. Ferme-la et réessaie.':'Caméra bloquée. Autorise-la pour ce site dans Safari ou Chrome, puis réessaie.';return}
 try{const v=$('cam');v.srcObject=st;await v.play();g.textContent='Je prépare la copie…';n.textContent='La première fois, ça peut prendre quelques secondes.';
  const M=await import(MP+'/vision_bundle.mjs'),fs=await M.FilesetResolver.forVisionTasks(MP+'/wasm'),mk=async(K,p,o)=>{for(const delegate of['GPU','CPU'])try{return await K.createFromOptions(fs,{baseOptions:{modelAssetPath:MOD+p,delegate},runningMode:'VIDEO',...o})}catch(e){if(delegate==='CPU')throw e}};
  fv=await mk(M.FaceLandmarker,'face_landmarker/face_landmarker/float16/1/face_landmarker.task',{numFaces:1,outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true});
  ouvre();$('retour').hidden=false;dit('Regarde-le bien en face…',0);suit();
  hv=await mk(M.HandLandmarker,'hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',{numHands:2}).catch(e=>{console.warn('mains',e.message);return null})}
 catch(e){console.warn('copie',e.message);st.getTracks().forEach(t=>t.stop());fv=null;$('debut').hidden=false;$('bas').hidden=true;$('retour').hidden=true;g.disabled=false;g.textContent='Réessayer';n.textContent='La détection ne s’est pas chargée. Vérifie ta connexion et réessaie.'}};
let derV=-1;function suit(){requestAnimationFrame(suit);const v=$('cam');if(etat==='revoit'||document.hidden||v.readyState<2||v.currentTime===derV)return;derV=v.currentTime;ASP=v.videoHeight/v.videoWidth;const t=performance.now();tour2++;
 try{const avant=!!base;if(tour2%2||!hv)visage(fv.detectForVideo(v,t));else mainsVues(hv.detectForVideo(v,t));if(!avant&&base)dit('C’est bon, il te copie !',2200)}catch(e){if(coupes++<3)console.warn('suivi',e.message)}
 repos2();$('retour').classList.toggle('perdu',perdu>12);if(perdu===13)dit('Je ne te vois plus : reviens dans le cadre',0);else if(perdu===0&&vus>12)dit(etatTexte());vus=perdu}
P.zone=null;lance('scene');deP=null;ST.s=DIRECT();ST.joue=true;etat='direct';boutons();taille();
