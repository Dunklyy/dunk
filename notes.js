/* ---------- Le corps est l'instrument : mouvements → notes, notes → lumière ---------- */
// Une seule gamme pour tout (la mineur, 5 notes) : quoi que tu fasses, ça sonne juste.
const GAMME=[220,261.63,293.66,329.63,392,440,523.25,587.33,659.26,783.99];
// du bleu (grave) au jaune (aigu) en passant par le violet, le rose et l'orange
const TEINTE=GAMME.map((_,i)=>new T.Color().setHSL((.6+i/9*.54)%1,1,.6)),BL=new T.Color('#fff3dc'),COR=new T.Color('#ff5a28'),ROU=new T.Color('#ff1f10'),VIO=new T.Color('#7a3dff'),ROS=new T.Color('#ff5fa8'),JAU=new T.Color('#ffd23a'),BLE=new T.Color('#3f7bff');
// dix colonnes de lumière derrière lui : une par note
const colTex=toile(64,256,(g,w,h)=>{for(let x=0;x<w;x++){const u=Math.abs(x/(w-1)*2-1),a=Math.max(0,1-u)**1.7+(u<.16?.5:0);const d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'#fff0');d.addColorStop(.35,`rgba(255,255,255,${(a*.45).toFixed(3)})`);d.addColorStop(1,`rgba(255,255,255,${Math.min(1,a).toFixed(3)})`);g.fillStyle=d;g.fillRect(x,0,1,h)}});
const colonnes=GAMME.map((_,i)=>{const g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:colTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.set(0,-2.6,-3.4);m.visible=false;m.renderOrder=3;sc.add(m);const l=lueur(sc,'#fff',2,[0,-2.4,-3.2]);l.visible=false;return{m,l,v:0,att:[],c:new T.Color()}});
// deux projecteurs colorés qui suivent les mains, et la lumière des yeux
let projos=null;const allumeProjos=()=>{projos??=[-1,1].map(s=>{const l=new T.PointLight('#fff',0,11,1.5);l.position.set(s*2,0,3);sc.add(l);return l})},projV=[0,0];
P.oeil=0;P.oeilC=new T.Vector3(1,1,1);let voixL=0;
const colonne=(i,c,f=1,d=0)=>{if(i<0||i>9)return;colonnes[i].att.push([temps+d,c,f*(calme?.45:1)])};
const yeux=(c,k=1)=>{P.oeilC.set(c.r,c.g,c.b);P.oeil=max(P.oeil,k)};
const fondLed=c=>{if(onde>10){onde=0;led.material.uniforms.wc.value.set(c.r,c.g,c.b)}};

/* Les timbres : main droite = mélodie, main gauche = basse chaude, tête = clochettes */
let echo=null;function bus(){if(echo)return echo;echo=ac.createGain();const d=ac.createDelay(1),f=ac.createGain(),w=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=.27;f.gain.value=.36;w.gain.value=.4;lp.type='lowpass';lp.frequency.value=2600;echo.connect(bruits);echo.connect(d);d.connect(lp);lp.connect(f);f.connect(d);lp.connect(w);w.connect(bruits);return echo}
Object.assign(sfx,{
 melodie(i,k){if(!sonOn)return;const o=bus(),f=GAMME[i];osc('triangle',f,f,.55,.30*k,{o,a:.006});osc('sawtooth',f,f,.16,.09*k,{o});osc('sine',f*2,f*2,.7,.10*k,{o,a:.004})},
 grave(i,k){if(!sonOn)return;const o=bus(),f=GAMME[i]/2;osc('triangle',f,f,.8,.42*k,{o,a:.012});osc('sawtooth',f,f,.34,.13*k,{o,a:.01});osc('sine',f/2,f/2,.6,.30*k,{o:bruits,a:.01})},
 cloche(i,k){if(!sonOn)return;const o=bus(),f=GAMME[i]*2;osc('sine',f,f,.6,.13*k,{o,a:.003});osc('sine',f*2.01,f*2.01,.25,.045*k,{o})}});
function eclat3D(i,main,k){const c=TEINTE[i];colonne(i,c,.75+.35*k);colonne(i-1,c,.22);colonne(i+1,c,.22);yeux(c,.75*k);if(k>.8)fondLed(c);
 if(main<2){projV[main]=min(1.5,projV[main]+.9*k);if(projos)projos[main].color.copy(c);const g=libres[main];if(g.visible){const q=g.position;jette('halo',q.x,q.y-.1,q.z+.35,0,.25,0,{t:1.5*k+.4,vie:.55,w:0,c});jette('note',q.x+R(.3),q.y+.35,q.z+.4,R(.7),1.5+random(),.3,{t:.5,n:.6,vie:1.5,c})}}
 else jette('note',M.position.x+R(1.3),1.1,1.3+M.position.z,R(.5),1.1,0,{t:.36,n:.5,vie:1.4,c})}
PART.halo=g=>{const d=g.createRadialGradient(0,0,0,0,0,62);d.addColorStop(0,'#fff');d.addColorStop(.25,'#ffffffa0');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(-64,-64,128,128)};
// d3 = main droite, note 3, doux ; D3 = la même, jouée fort
for(const[l,nom,main,s]of[['g','Basse',0,'grave'],['d','Mélodie',1,'melodie'],['t','Clochette',2,'cloche']])for(let i=0;i<10;i++)for(const[n,k]of[[l+i,.65],[l.toUpperCase()+i,1]])EFFETS[n]=[nom+' '+(i+1),()=>{sfx[s](i,k);eclat3D(i,main,k)}];

/* Chaque bruit a aussi sa lumière */
const TOUS=[0,1,2,3,4,5,6,7,8,9],centre=i=>abs(i-4.5);
const JEUX={kick:()=>TOUS.forEach(i=>colonne(i,COR,.62,centre(i)*.018)),clap:()=>[0,1,8,9].forEach(i=>colonne(i,BL,.9)),charley:()=>[2,7].forEach(i=>colonne(i,JAU,.4)),
 cri:()=>TOUS.forEach(i=>colonne(i,ROU,1.1,centre(i)*.05)),oh:()=>TOUS.forEach(i=>colonne(i,TEINTE[i],.95,i*.04)),basse:()=>[0,1,2,3].forEach(i=>[0,.11,.22,.33].forEach((d,j)=>colonne((i+j)%4,VIO,.9,d))),
 cloches:()=>[3,5,7,9].forEach((i,j)=>colonne(i,JAU,.9,j*.06)),coeurs:()=>[3,4,5,6].forEach(i=>colonne(i,ROS,.95,centre(i)*.08)),scratch:()=>TOUS.forEach(i=>colonne(9-i,BLE,.8,i*.022)),
 boom:()=>TOUS.forEach(i=>colonne(i,i%2?COR:JAU,1.15,centre(i)*.03)),zap:()=>[1,4,8].forEach((i,j)=>colonne(i,BLE,1.1,j*.05)),sirene:()=>{for(let k=0;k<6;k++)TOUS.forEach(i=>(i<5)===(k%2===0)&&colonne(i,k%2?BLE:ROU,.9,k*.24))}};
const OEIL={kick:COR,cri:ROU,oh:JAU,basse:VIO,cloches:JAU,coeurs:ROS,scratch:BLE,boom:COR,zap:BLE,clap:BL};
for(const n in JEUX){const f=EFFETS[n][1];EFFETS[n][1]=()=>{f();if(mode==='scene'){JEUX[n]();if(OEIL[n])yeux(OEIL[n],.8)}}}

function majNotes(dt,p){const act=mode==='scene',lim=min(6.4,Math.tan(cam.fov*PI/360)*cam.aspect*(cam.position.z+3.4)*.9);
 colonnes.forEach((k,i)=>{k.att=k.att.filter(a=>{if(a[0]>temps)return true;if(a[2]>k.v*.6){k.c.copy(a[1])}k.v=max(k.v,a[2]);return false});k.v*=Math.exp(-3.4*dt);if(k.v<.012||!act)k.v=0;const on=k.v>0;k.m.visible=k.l.visible=on;if(!on)return;
  const x=(i-4.5)/4.5*lim,h=2.5+7*min(1,k.v);k.m.position.x=k.l.position.x=x;k.m.scale.set(lim/4.5*(1.5+.6*k.v),h,1);k.m.material.color.copy(k.c);k.m.material.opacity=min(1,k.v*1.35);k.l.material.color.copy(k.c);k.l.material.opacity=min(1,k.v);k.l.scale.setScalar(1.4+2.4*k.v)});
 if(projos)projos.forEach((l,i)=>{projV[i]*=Math.exp(-3*dt);const g=libres[i].position;l.position.set(g.x*.95,g.y+.2,g.z+1.5);l.intensity=act?projV[i]*52:0});
 // sa voix éclaire son visage : couleur selon la hauteur
 const j=act&&ST.s?.v?S(p.mh,.12,.36):0;voixL+=(j-voixL)*min(1,dt*12);face.intensity=26+34*voixL;face.color.set('#ffd2b8');if(voixL>.02){const c=TEINTE[max(0,min(9,Math.round(4-p.rx*11)))];face.color.lerp(c,.75*voixL);if(P.oeil<.4*voixL)yeux(c,.4*voixL)}
 P.oeil*=Math.exp(-2.6*dt);if(!act)P.oeil=0;if(act&&ST.s?.v)led.material.uniforms.n.value=max(p.nuit,.42)}
// la voix se cale sur la gamme
const juste=f=>{let b=GAMME[0],d=9;for(const g of GAMME)for(const o of[.25,.5,1]){const q=abs(Math.log2(g*o/f));if(q<d){d=q;b=g*o}}return b};
