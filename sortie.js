/* ---------- Transitions, bras articulés, jauge en 3D, et la séquence où il sort de l'écran ---------- */
const FZ=4.2;                                   // profondeur de la « vitre »
const ressort=(k,c)=>({x:0,v:0,k,c}), ressorts={sq:ressort(260,14),rx:ressort(170,11),ry:ressort(170,11),rz:ressort(170,11),cou:ressort(200,9)};
function majRessorts(dt){for(const n in ressorts){const r=ressorts[n];for(let i=0;i<2;i++){r.v+=(-r.k*r.x-r.c*r.v)*dt/2;r.x+=r.v*dt/2}r.x=max(-.6,min(.6,r.x))}}
const rebond=t=>t<=0?0:t>=1.4?1:1-Math.exp(-6*t)*cos(13*t);

/* Fondu entre deux emotes : la pose d'avant glisse vers la nouvelle, avec un petit élan et une onde de couleur sur l'écran */
const TEINTES=[[1,.45,.2],[.3,.45,1],[1,.75,.25],[.7,.35,1],[1,.12,.05]];
let dernP=null,deP=null,tr=1,onde=99;const tour=v=>v-2*PI*Math.round(v/(2*PI));
function transition(m){if(dernP){deP={...dernP};for(const k of['mr','ry','rx','rz','tourn','symR'])deP[k]=tour(deP[k]);tr=0}
 ressorts.sq.v-=2.1;ressorts.rx.v+=1.3;onde=0;const g=GROUPES.findIndex(x=>x[1].includes(m)),c=TEINTES[max(0,g)];led.material.uniforms.wc.value.set(...c);
 if(m!=='sort'){P.muet=0;interfaceVole(false)}if(m==='scene'&&!P.studio){ST.t=ST.av=0;ST.joue=true}}
const NET=new Set(['symT','abs','ouverte','brasBas','symR','surch']);
function fondu(p,dt){tr=min(1,tr+dt/.55);if(deP&&tr<1){const k=tr*tr*(3-2*tr);for(const n in p)if(typeof p[n]==='number'&&typeof deP[n]==='number'&&!NET.has(n))p[n]=lerp(deP[n],p[n],k)}
 dernP=p;const s=JSON.stringify(p.sym);if(s!==P.symA){P.symA=s;P.syT=0}P.syT=(P.syT||0)+dt;P.sy=min(1.12,S(P.syT,0,.16)*1.12)-.12*S(P.syT,.16,.28);
 onde+=dt*17;majRessorts(dt);U.r.value=p.lave;U.h.value=p.poil+.25*max(0,ressorts.sq.v*.1)}

/* ---------- Personnage : bras avec coudes, casque, cornes, chaîne, buste ---------- */
encre=true;
const GM=sculpte('manche'),manche=(a,b)=>{const g=GM.clone();g.scale(a/.44,1,a/.44);return add(sc,g,mat(VESTE,{ao:1}))};
const bras=[-1,1].map(k=>{const o={k,haut:manche(.46,.38),bas:manche(.38,.25),epaule:add(sc,boule(.47,20,16),VESTE),coude:add(sc,boule(.37,20,16),VESTE),cuff:new T.Group()};sc.add(o.cuff);fourrure(o.cuff,13,1,1,.22,d=>[d.x*.2,d.y*.2,0]);return o});
const bA=V(0,0,0),bW=V(0,0,0),bD=V(0,0,0),bP=V(0,0,0),bE=V(0,0,0),bT=V(0,0,0),HAUTY=V(0,1,0),ZED=V(0,0,1);
const tendre=(m,a,b,e)=>{bT.copy(b).sub(a);const l=bT.length();m.position.copy(a);m.quaternion.setFromUnitVectors(HAUTY,bT.divideScalar(l||1));m.scale.set(e,l,e)};
function majBras(i,g,p){const o=bras[i],v=g.visible&&p.esc>.1;for(const n of['haut','bas','epaule','coude','cuff'])o[n].visible=v;if(!v)return;
 g.updateMatrixWorld(true);const e=M.scale.x*(1+.15*p.out);bA.set(o.k*1.42,-2.12,.05).applyMatrix4(M.matrixWorld);bW.set(o.k*.41,-.5,-.18).applyMatrix4(g.matrixWorld);
 bD.copy(bW).sub(bA);const L=max(.01,bD.length());let l1=1.5*e,l2=1.42*e;if(L>(l1+l2)*.985){const f=L/((l1+l2)*.985);l1*=f;l2*=f}
 const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(max(0,l1*l1-a*a));bD.divideScalar(L);{const q=i?'cd':'cg';bP.set(o.k*.95+(p[q+'x']||0),-.55+(p[q+'y']||0),-.15+(p[q+'z']||0))}bP.addScaledVector(bD,-bP.dot(bD)).normalize();
 bE.copy(bA).addScaledVector(bD,a).addScaledVector(bP,h);tendre(o.haut,bA,bE,e);tendre(o.bas,bE,bW,lerp(e,g.scale.x,.5));o.epaule.position.copy(bA);o.epaule.scale.setScalar(e);o.coude.position.copy(bE);o.coude.scale.setScalar(e);
 o.cuff.position.copy(bW);bT.copy(bW).sub(bE).normalize();o.cuff.quaternion.setFromUnitVectors(ZED,bT);o.cuff.scale.setScalar(g.scale.x*1.05)}
// casque de DJ par-dessus la capuche
const casque=new T.Group();casque.position.set(0,.16,-.2);F.add(casque);const anneaux=[];
{const arc=new T.TorusGeometry(1.56,.085,16,64,PI);add(casque,arc,'#2c2850',[0,0,0],{s:[1,1.24,1.5]});
 for(const s of[-1,1]){const c=new T.Group();c.position.set(s*1.53,-.02,.02);c.rotation.z=PI/2;c.rotation.y=-s*.25;casque.add(c);add(c,new T.CylinderGeometry(.44,.5,.2,32),'#17161f',[0,s*.02,0],{});add(c,new T.CylinderGeometry(.4,.4,.16,32),'#3a3560',[0,-s*.13,0]);
  const a=add(c,new T.TorusGeometry(.43,.045,10,36),new T.MeshBasicMaterial({color:s>0?'#ff6a3d':'#5c85ff'}),[0,-s*.13,0],{r:[PI/2,0,0],t:0});anneaux.push([a,new T.Color(s>0?'#ff6a3d':'#5c85ff')])}}
// cornes : un cône courbé, braise à la base
const corne=s=>{const n=16,g=new T.CylinderGeometry(.015,.25,1,14,n,false),q=g.attributes.position,col=[],a=new T.Color('#ff4a16'),b=new T.Color('#fff3d6'),d=new T.Color('#2a1420'),c=new T.Color();
 for(let i=0;i<q.count;i++){const t=q.getY(i)+.5,x=q.getX(i)*(1+.1*sin(t*42)),z=q.getZ(i)*(1+.1*sin(t*42)),an=t*1.75,r=1.02;q.setXYZ(i,s*(r-(r-x*1)*cos(an))+s*.0,(r-x)*sin(an)*1.15,z+t*.28);c.copy(a).lerp(b,S(t,.05,.35)).lerp(d,S(t,.72,1));col.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));if(s<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const k=ix[i];ix[i]=ix[i+1];ix[i+1]=k}}g.computeVertexNormals();return g};
encre=false;const cornes=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.72,1.5,.3);g.rotation.z=-s*.55;F.add(g);add(g,corne(s),STD({color:'#fff',vertexColors:true,gradientMap:deg}),[0,0,0],{t:.03});g.userData.l=lueur(g,'#ff4a16',1.5,[0,.05,.3]);g.visible=false;return g});encre=true;
// buste et chaîne : visibles seulement quand il se penche hors de l'écran
const buste=new T.Group();M.add(buste);buste.visible=false;add(buste,boule(1),VESTE,[0,-3.5,-.45],{s:[1.8,1.7,1.0]});for(const[y,k]of[[-2.95,.96],[-3.35,1],[-3.8,.97],[-4.25,.86]])add(buste,new T.TorusGeometry(1,.1,10,48),'#1d1d25',[0,y,-.42],{r:[PI/2,0,0],s:[1.84*k,1.06*k,1.6],t:.01});
const tronc=manche(1.5,1.2);tronc.visible=false;
encre=false;const chaine=new T.Group();chaine.position.set(0,-1.75,.55);M.add(chaine);chaine.visible=false;
for(let i=0;i<19;i++){const a=PI*(i/18);add(chaine,new T.TorusGeometry(.075,.03,8,14),'#ffc53a',[cos(a)*.95,-sin(a)*.85,.22+.32*sin(a)],{r:[i%2?1.1:.2,i%2?.6:0,a],t:.012})}
add(chaine,new T.CylinderGeometry(.34,.34,.09,36),'#ffc53a',[0,-1.12,.62],{r:[PI/2,0,0]});add(chaine,new T.CircleGeometry(.28,36),new T.MeshBasicMaterial({map:toile(128,128,(g,w,h)=>{g.fillStyle='#b9770f';g.fillRect(0,0,w,h);mot(g=(g.translate(64,64),g),'R*',84,'#fff3c4')})}),[0,-1.12,.67],{t:0});
// grimace : dents serrées
const grim=new T.Mesh(new T.PlaneGeometry(1.02,.51),new T.MeshBasicMaterial({transparent:true,map:toile(512,256,(g,w,h)=>{
 const forme=e=>{g.beginPath();g.moveTo(28-e,104);g.quadraticCurveTo(70,30-e,170,44-e);g.quadraticCurveTo(256,66-e,342,44-e);g.quadraticCurveTo(442,30-e,484+e,104);g.quadraticCurveTo(476,206+e,360,208+e);g.quadraticCurveTo(256,186+e,152,208+e);g.quadraticCurveTo(36,206+e,28-e,104);g.closePath()};
 forme(14);g.fillStyle='#1a0f1f';g.fill();forme(3);g.fillStyle='#5b2440';g.fill();g.save();forme(-9);g.clip();g.fillStyle='#2a0613';g.fillRect(0,0,w,h);
 g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#1a0f1f';for(let i=0;i<9;i++){const x=22+i*52,or=i===2||i===6;g.fillStyle=or?'#ffc53a':'#fffbe6';g.beginPath();g.moveTo(x,20);g.lineTo(x+52,20);g.lineTo(x+48,or?138:112);g.lineTo(x+26,or?172:134);g.lineTo(x+4,or?138:112);g.closePath();g.fill();g.stroke()}
 for(let i=0;i<10;i++){const x=-4+i*52;g.fillStyle='#efe6cf';g.beginPath();g.moveTo(x,240);g.lineTo(x+52,240);g.lineTo(x+47,150);g.lineTo(x+26,128);g.lineTo(x+5,150);g.closePath();g.fill();g.stroke()}g.restore()})}));
grim.position.set(0,-.63,1.13);grim.rotation.x=.14;grim.visible=false;grim.renderOrder=2;F.add(grim);
function visageRage(p){const c=p.croc;grim.visible=false;grim.scale.set(.82+.18*c+.02*sin(temps*44)*c,c,1);bouche.visible=false;FR.j.value=max(0,p.mh-.05)*1.3+c*.03;mach.rotation.x=FR.j.value;FR.l.value=max(-.9,min(1.1,(p.mw-.22)/.13));FR.c.value=c+.25*S(p.mh,.2,.4);FR.g.value=p.gonfleJ-.5*p.creux;FR.b.value=p.br<0?max(-1.2,p.br*5):p.br*4;
 cornes.forEach((g,i)=>{const k=p.corne;g.visible=k>.02;g.scale.setScalar(max(.01,k*1.12));g.userData.l.material.opacity=p.lave});
 casque.visible=p.roi<=0;const pu=ecoute&&ecoute!=='tape'?pulse:(1-(temps/BT)%1)**2;for(const[a,c]of anneaux){a.material.color.copy(c).lerp(ROUGE,p.lave).multiplyScalar(.75+.5*pu);a.scale.setScalar(1+.05*pu)}
 buste.visible=chaine.visible=p.glisse>2.4;chaine.rotation.x=-.1*sin(temps*5)*p.out;chaine.rotation.z=.12*sin(temps*4.1)*p.out}
const ROUGE=new T.Color('#ff2a10');

/* ---------- La jauge : 25 barreaux et un boîtier en morceaux, tous en 3D pour pouvoir exploser ---------- */
const jauge=new T.Group();sc.add(jauge);const JL=3.4,debris=[];
const arrondi=(w,h,r)=>{const s=new T.Shape();s.absarc(w/2-r,h/2-r,r,0,PI/2);s.absarc(-w/2+r,h/2-r,r,PI/2,PI);s.absarc(-w/2+r,-h/2+r,r,PI,PI*1.5);s.absarc(w/2-r,-h/2+r,r,PI*1.5,PI*2);return s};
const debri=(m,x,y,z,d)=>{m.position.set(x,y,z);jauge.add(m);const dx=x/JL*2;debris.push({m,x,y,z,o:d,v:V(dx*(2.6+random()*2)+R(1.2),1+random()*3.2,2.5+random()*9),w:V(R(7),R(7),R(9))});return m};
{const tx=toile(1024,176,(g,w,h)=>{g.fillStyle='#0d0b1c';g.beginPath();g.roundRect(6,6,w-12,h-12,46);g.fill();g.strokeStyle='#fffbe6';g.lineWidth=13;g.stroke();g.strokeStyle='#ffffff1c';g.lineWidth=10;g.beginPath();g.moveTo(60,34);g.lineTo(w-60,34);g.stroke()});
 const n=7,H2=JL*176/1024,cou=[];for(let i=0;i<=n;i++){const x=-JL/2+JL*i/n;cou.push(i&&i<n?[[x+R(.09),H2/2],[x+R(.14),.08],[x+R(.14),-.08],[x+R(.09),-H2/2]]:[[x,H2/2],[x,-H2/2]])}
 for(let i=0;i<n;i++){const pts=[...cou[i],...[...cou[i+1]].reverse()],cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,s=new T.Shape(pts.map(p=>new T.Vector2(p[0]-cx,p[1]))),g=new T.ShapeGeometry(s),q=g.attributes.position,uv=g.attributes.uv;
  for(let j=0;j<q.count;j++)uv.setXY(j,(q.getX(j)+cx)/JL+.5,q.getY(j)/H2+.5);debri(new T.Mesh(g,new T.MeshBasicMaterial({map:tx,transparent:true,side:T.DoubleSide})),cx,0,0,i/n).renderOrder=25}}
const barreaux=[];{const g=new T.ExtrudeGeometry(arrondi(.088,.29,.03),{depth:.05,bevelSize:.008,bevelThickness:.012,bevelSegments:2,curveSegments:5});
 for(let i=0;i<25;i++){const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#2a2648'}));debri(m,-JL/2+.155+i*(JL-.31)/24,0,.02,i/25);m.renderOrder=26;barreaux.push(m)}}
const nc=document.createElement('canvas');nc.width=768;nc.height=72;const ng=nc.getContext('2d'),nt=new T.CanvasTexture(nc);nt.colorSpace=T.SRGBColorSpace;
const titreJ=new T.Mesh(new T.PlaneGeometry(JL,JL*72/768),new T.MeshBasicMaterial({map:nt,transparent:true,depthWrite:false}));titreJ.position.set(0,.46,0);titreJ.renderOrder=26;jauge.add(titreJ);
const chauffe=lueur(jauge,'#ff5a1a',1,[0,0,.12]);chauffe.renderOrder=27;
const ETEINT=new T.Color('#2a2648'),BLANC=new T.Color('#fffbe6'),TJ=[[.36,'#5c85ff'],[.6,'#fffbe6'],[.84,'#ffb03a'],[2,'#ff4a26']].map(([k,c])=>[k,new T.Color(c)]);
let pic=0,vuT='';
function majJauge(dt,p){pic=max(pw,pic-14*dt);const v=pw,su=p.surch,t=su>.3?(su>.95?'MAX !':'Surchauffe'):surTempo()?HUMEURS[max(0,TP.hum)][0]+' · '+Math.round(TP.bpm)+' BPM':ecoute&&ecoute!=='tape'&&TP.debut&&temps-TP.debut<14?'J’écoute le tempo…':PALIERS[min(5,palier(min(100,v)))][2],n=su>.95?'!!!':String(Math.round(v)),cle=t+n+(su>.3);
 if(cle!==vuT){vuT=cle;ng.clearRect(0,0,768,72);ng.font='700 54px "Space Grotesk",Arial,sans-serif';ng.textBaseline='alphabetic';ng.lineJoin='round';ng.lineWidth=13;ng.strokeStyle='#0d0b1c';for(const[s,x,al]of[[t,12,'left'],[n,756,'right']]){ng.textAlign=al;ng.strokeText(s,x,54);ng.fillStyle=su>.3?'#ff6a3d':al==='left'&&surTempo()?['#8fb0ff','#ffd75a','#ff6a3d'][max(0,TP.hum)]:'#fffbe6';ng.fillText(s,x,54)}nt.needsUpdate=true}
 const tremble=max(0,(v-86)/14)*(1+2.2*su)*AMP,q=Math.round(pic/4)-1;
 barreaux.forEach((m,i)=>{const on=min(1,max(0,v/4-i)),k=i/24,c=TJ.find(x=>k<x[0])[1];m.material.color.copy(ETEINT).lerp(c,on);if(i===q&&on<.5)m.material.color.copy(BLANC);if(su>0)m.material.color.lerp(BLANC,su*(.35+.35*sin(temps*21+i*.9)))});
 const b=p.bris,rf=p.refait;debris.forEach((d,i)=>{const e=1-S(rf,d.o*.55,d.o*.55+.42),k=b*e*(e+.25)/1.25,s=k<=0?1:0;
  d.m.position.set(d.x+d.v.x*k+R(.012)*tremble*s,d.y+d.v.y*k-3.4*k*k+(R(.02)*tremble+.05*max(0,on25(i,v))*sin(temps*24-i*.7)*tremble*.5)*s,d.z+d.v.z*k);d.m.rotation.set(d.w.x*k,d.w.y*k,d.w.z*k+R(.05)*tremble*su*s);d.m.visible=!(b>2.6&&rf<=0);d.m.scale.y=s&&i>6?1+.16*su*abs(sin(temps*17+i)):1});
 titreJ.visible=b<=0||rf>.9;titreJ.position.x=R(.02)*tremble*su;chauffe.visible=b<=0&&v>4;chauffe.position.x=-JL/2+.155+min(24,v/4-.5)*(JL-.31)/24;chauffe.scale.set(.5+.012*v+2.6*su,.6+.012*v+1.4*su,1);chauffe.material.opacity=.35+.4*su+.15*(v/100);
 if(b<=0){jauge.position.set(M.position.x*.6,2.6+max(0,M.position.y-.1)*.55,.6+3.4*max(0,p.esc-1));const s=1+.05*(ecoute?pulse:0)*AMP+.06*su;jauge.scale.set(s,s,1);jauge.rotation.set(-.05,.05*sin(temps*.8)*AMP,.012*tremble*sin(temps*50))}
 if(b<=0&&v>88&&random()<(8+22*su)*dt)bouffe(1,V(jauge.position.x+R(1.7),jauge.position.y+.15,.8),V(0,1,0),{vit:1.3,e:.2,t:.1,g:.7,vie:1,a:.35,up:.6})}
const on25=(i,v)=>i>6&&(i-7)*4<v?1:0;

/* ---------- La vitre : elle se fend, puis part en éclats qui gardent l'image ---------- */
let demiH=1,demiL=1,DR=20,dOut=10,dNez=8,vitre=null,fentes=null,cadre=null,photoT=null;
const VU={K:{value:0},A:{value:1},ph:{value:null},VP:{value:new T.Matrix4()},I:{value:[V(0,0,0),V(0,0,0),V(0,0,0)]},t:U.t};
const vMat=new T.ShaderMaterial({uniforms:VU,side:T.DoubleSide,transparent:true,
 vertexShader:`attribute vec3 c,v;attribute vec4 a;attribute float e;uniform float K;uniform mat4 VP;varying vec4 s;varying float E,L,F;
 void main(){float k=max(0.,K-length(c.xy-vec2(0.,.3))*.025),an=a.w*k;vec3 q=position-c,x=a.xyz;q=q*cos(an)+cross(x,q)*sin(an)+x*dot(x,q)*(1.-cos(an));vec3 n=vec3(0,0,1);n=n*cos(an)+cross(x,n)*sin(an)+x*x.z*(1.-cos(an));
 F=a.w==0.?1.:0.;L=n.z*.75+n.y*.35;E=e;s=VP*vec4(position,1.);vec3 p=c+q+v*k-vec3(0.,1.3*k*k,0.)*(1.-F);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D ph;uniform float A,K;varying vec4 s;varying float E,L,F;void main(){vec3 c=texture2D(ph,s.xy/s.w*.5+.5).rgb;float b=1.-smoothstep(.012,.034,E);
 c=c*(.5+.7*abs(L))+vec3(.10,.13,.24)*abs(L)+pow(abs(L),14.)*vec3(.22);c=mix(c,vec3(.88,.95,1.),b*.85);float al=A;if(F>.5){float z=smoothstep(.0,.25,K);c=mix(c,vec3(.35,.42,.7)+b*.6,z*.8);al*=mix(1.,.28+.6*b,z);}
 gl_FragColor=vec4(c,al);}`});
const fMat=new T.ShaderMaterial({uniforms:VU,transparent:true,depthWrite:false,vertexShader:'attribute float e;varying float E;varying vec2 w;void main(){E=e;w=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 I[3];varying float E;varying vec2 w;void main(){float m=0.;for(int i=0;i<3;i++)m=max(m,smoothstep(I[i].z,I[i].z*.55,distance(w,I[i].xy))*step(.01,I[i].z));float l=1.-smoothstep(.006,.02,E),o=smoothstep(.006,.02,E)*(1.-smoothstep(.02,.045,E));
 if(m*max(l,o)<.02)discard;gl_FragColor=vec4(mix(vec3(.05,.04,.1),vec3(.95,.98,1.),l),m*max(l,o*.5));}`});
const CU={r:{value:0},t:U.t,d:{value:new T.Vector2(1,1)}};
const murMat=new T.ShaderMaterial({uniforms:CU,vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform vec2 d;uniform float r,t;void main(){float q=length(max(abs(u)-d,0.));vec2 b=fract(u*vec2(.9,1.8)+vec2(floor(u.y*1.8)*.5,0.))-.5;float j=smoothstep(.5,.455,abs(b.x))*smoothstep(.5,.42,abs(b.y));
 vec3 g=mix(vec3(.25,.38,1.),vec3(1.,.42,.22),smoothstep(-1.,1.,u.x/d.x));g=mix(g,vec3(.8,.07,.03),r);float l=exp(-q*(1.05-.15*r))*(.55+.05*r+.06*sin(t*7.));vec3 c=vec3(.045,.038,.085)*(.6+.5*j)+g*l*(.45+.55*j);gl_FragColor=vec4(pow(c,vec3(.85)),1.);}`});
const rectR=(s,w,h,r)=>{s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return s};
function cadrage(t){const h=t*(dist-FZ)*1.1,w=h*cam.aspect;DR=FZ+(dist-FZ)*1.5;dOut=max(1.75/(t*.62),1.62/(t*cam.aspect*.74));dNez=dOut*.74;if(abs(h-demiH)<.01&&abs(w-demiL)<.01)return;demiH=h;demiL=w;
 for(const o of[vitre,fentes,cadre])if(o){sc.remove(o);o.traverse(x=>x.geometry?.dispose())}
 cadre=new T.Group();cadre.position.set(0,HAUT-.12,FZ);sc.add(cadre);CU.d.value.set(w,h);
 const mur=rectR(new T.Shape(),40,40,1);mur.holes.push(rectR(new T.Path(),w,h,.3));cadre.add(new T.Mesh(new T.ShapeGeometry(mur,10),murMat));
 const bz=rectR(new T.Shape(),w+.2,h+.2,.42);bz.holes.push(rectR(new T.Path(),w,h,.3));add(cadre,new T.ExtrudeGeometry(bz,{depth:.55,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:8}),'#2c2850',[0,0,-.4],{t:.03});
 const fil=rectR(new T.Shape(),w+.125,h+.125,.37);fil.holes.push(rectR(new T.Path(),w+.075,h+.075,.34));add(cadre,new T.ShapeGeometry(fil,8),new T.MeshBasicMaterial({color:'#fffbe6'}),[0,0,.19],{t:0});cadre.visible=false;
 // éclats : cellules de Voronoï, plus fines autour des impacts
 const cy=HAUT-.12,imp=[[w*.42,cy+h*.1],[-w*.45,cy-h*.05],[0,cy+h*.02]],gr=[];VU.I.value.forEach((q,i)=>q.set(...imp[i],0));
 for(const[x,y]of imp)for(let i=0;i<30;i++){const a=random()*7,r=min(w,h)*(.05+random()**1.6*.85);gr.push([x+cos(a)*r,y+sin(a)*r])}for(let i=0;i<60;i++)gr.push([R(w),cy+R(h)]);
 const pos=[],ce=[],ve=[],ax=[],ed=[];for(const s of gr){if(abs(s[0])>w||abs(s[1]-cy)>h)continue;let po=[[-w,cy-h],[w,cy-h],[w,cy+h],[-w,cy+h]];
  for(const o of gr){if(o===s)continue;const nx=o[0]-s[0],ny=o[1]-s[1],k=(o[0]**2+o[1]**2-s[0]**2-s[1]**2)/2,q=[];for(let i=0;i<po.length;i++){const A=po[i],B=po[(i+1)%po.length],da=A[0]*nx+A[1]*ny-k,db=B[0]*nx+B[1]*ny-k;if(da<=0)q.push(A);if(da*db<0){const f=da/(da-db);q.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f])}}po=q;if(po.length<3)break}
  if(po.length<3)continue;const c=[po.reduce((a,p)=>a+p[0],0)/po.length,po.reduce((a,p)=>a+p[1],0)/po.length];let ri=9,bord=false;po.forEach((A,i)=>{const B=po[(i+1)%po.length],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;ri=min(ri,abs((B[0]-A[0])*(A[1]-c[1])-(B[1]-A[1])*(A[0]-c[0]))/l);if(abs(abs(A[0])-w)<.001&&A[0]===B[0]||abs(abs(A[1]-cy)-h)<.001&&A[1]===B[1])bord=true});
  const fixe=bord&&random()<.6,dx=c[0],dy=c[1]-.3,l=Math.hypot(dx,dy)||1,f=1.2+random()*2.6,v=fixe?[0,0,0]:[dx/l*f+R(.6),dy/l*f+.8+R(.8),3+random()*10],x=V(R(),R(),R(.6)).normalize(),sp=fixe?0:R(6)||1;
  for(let i=0;i<po.length;i++)for(const[q,e]of[[c,ri],[po[i],0],[po[(i+1)%po.length],0]]){pos.push(q[0],q[1],FZ);ce.push(c[0],c[1],FZ);ve.push(...v);ax.push(x.x,x.y,x.z,sp);ed.push(e)}}
 const g=new T.BufferGeometry(),at=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));at('position',pos,3);at('c',ce,3);at('v',ve,3);at('a',ax,4);at('e',ed,1);
 vitre=new T.Mesh(g,vMat);fentes=new T.Mesh(g,fMat);for(const o of[vitre,fentes]){o.frustumCulled=false;o.visible=false;sc.add(o)}vitre.renderOrder=22;fentes.renderOrder=24}
function photo(){vitre.visible=fentes.visible=false;ren.render(sc,cam);const d=ren.getDrawingBufferSize(new T.Vector2());photoT?.dispose();photoT=new T.FramebufferTexture(d.x,d.y);ren.copyFramebufferToTexture(new T.Vector2(0,0),photoT);VU.ph.value=photoT;VU.VP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)}
// onde de choc
const choc=new T.Mesh(new T.RingGeometry(.86,1,72),new T.MeshBasicMaterial({color:'#fff1d0',transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));choc.visible=false;choc.renderOrder=28;sc.add(choc);let chT=9,chV=1;
const boumOnde=(x,y,z,v)=>{choc.position.set(x,y,z);chT=0;chV=v};
// les boutons sont soufflés par l'explosion, puis reviennent
let envol=false;function interfaceVole(v){if(v===envol)return;envol=v;const l=[...document.querySelectorAll('header h1,header button,#sons>*:not(input),#jeu,#etat')];
 for(const b of l){b.classList.toggle('vole',v);if(!calme)b.style.transform=v?`translate(${R(46)}vw,${(b.closest('header')?-1:1)*(8+random()*34)-10}vh) rotate(${R(220)}deg) scale(${1.3+random()*1.9})`:'';if(!v){b.classList.add('revient');setTimeout(()=>b.classList.remove('revient'),900)}}}
let eclat=0;const flash=v=>{eclat=max(eclat,v*(calme?.15:1))};

/* ---------- Caméra ---------- */
const PRES={joint:[.95,.25,.08],puff:[.95,-.25,.06],vodka:[.95,.3,.05],cafe:[.96,.2,0],pizza:[.96,.2,0],dodo:[.96,-.3,0],rage:[.96,0,.02],pleure:[.96,.2,0],muscles:[.95,-.5,-.1],guitare:[.97,.7,-.1],levite:[1.02,0,-.35],geant:[1.05,0,-.5],selfie:[.95,.5,.1],coeur:[.96,0,0],non:[.96,0,0]};
let cx=0,cy=0,cz=1;function camera(p,dt,sh){if(mode==='scene'){cx=p.camx*AMP;cy=p.camy*AMP;cz=1}const c=mode==='scene'?[1,p.camx,p.camy]:mode==='sort'?[1,0,0]:PRES[mode]||[1,.35*sin(temps*.31),0],k=1-Math.exp(-2.6*dt);cx+=(c[1]*AMP-cx)*k;cy+=(c[2]*AMP-cy)*k;cz+=(c[0]-cz)*k;
 cam.position.set(cx+R(sh),.05+cy+R(sh),lerp(dist*(cz-p.zoom)-.7*p.taf*AMP,DR,p.recul));cam.lookAt(cx*.15,HAUT+p.zoom*2.6,0);cam.rotateZ(ressorts.cou.x*.12*AMP)}

/* ---------- La séquence ---------- */
Object.assign(sfx,{
 rugit(d=1.4){for(const f of[62,93,71])osc('sawtooth',f*2.1,f*.7,d,.42,{a:.05});souffle('bandpass',780,260,d,1.5,{a:.04,q:1.4});souffle('bandpass',2100,900,d*.8,.6,{a:.06,q:2})},
 verre(){souffle('highpass',5200,2400,.9,1.1);if(sonOn)for(let i=0;i<34;i++)osc('sine',1900+random()*5200,1500+random()*3000,.09+random()*.25,.10,{t:ac.currentTime+random()**2*1.5})},
 fissure(){souffle('highpass',3800,2200,.16,1);osc('square',1700,300,.05,.3);osc('sine',95,34,.4,1)},
 alarme(){osc('square',880,870,.09,.13)},reforme(){if(sonOn)for(let i=0;i<22;i++)osc('sine',900+i*110,980+i*115,.07,.09,{t:ac.currentTime+i*.042})}});
let pw0=0;
Object.assign(SUITE,{sort(p){const t=tm,hx=demiL,cyc=HAUT-.12;
 if(avant===0)pw0=min(pw,96);p.jauge=1;const m=S(t,0,1.55),fin=1-S(t,9.55,10.35);
 // 1. la barre monte jusqu'à la surchauffe
 pw=t<2.05?lerp(pw0,100,S(t,0,1.35)):t<10.4?100:lerp(6,38,S(t,11.3,12.1));if(t>=9.8&&t<11.3)pw=6;
 p.surch=S(t,.9,1.5)*(t<2.05?1:0);for(let i=0;i<6;i++)quand(.55+i*.22,sfx.alarme);quand(.25,sfx.grogne);quand(.8,sfx.charge);
 const sil=E(t,1.6,1.68,1.98,2.03);p.nuit=sil*.95;p.zoom=.13*m*(1-S(t,2.03,2.3))*AMP+.03*sil;P.muet=t>1.55&&t<11?1:0;
 p.lave=max(m*.85,S(t,2,2.1))*fin;p.red=p.lave;p.poil=(m*.5+S(t,2,2.15)*.6)*fin;p.br=-.2*fin;p.lid=.35*(1-S(t,1.9,2.05));
 const r1=E(t,2.03,2.13,2.75,2.95),r2=E(t,3.98,4.08,5.35,5.7),r3=E(t,7.75,7.9,9.0,9.4),ru=max(r1,r2,r3);
 const j=sin(t*49)*AMP,j2=sin(t*57+1)*AMP;p.mw=.27+.13*ru+.015*ru*j;p.mh=.07+.33*ru+.03*ru*sin(t*37);p.croc=S(t,.25,.55)*(1-S(ru,.05,.4))*(1-S(t,9.6,10));
 p.gonfle=m+1.5*ru;p.rx=.16*m*(1-S(t,2,2.1))-.2*r1-.06*r2;p.rz=.03*m*j*(1-sil)*fin+.04*ru*j2;p.ry=.03*m*j2*(1-sil)*fin;p.tete=1+.07*ru+.03*m;
 p.corne=rebond((t-2.05)*1.5)*(1-S(t,9.6,10.2));p.cape=S(t,2,2.3)*fin;
 quand(2.05,()=>{interfaceVole(true);sfx.boum();sfx.rugit(.9);secoue=1.1;P.fl=1.2;flash(.75);const q=jauge.position;boumOnde(q.x,q.y,.9,9);ressorts.cou.v+=9;bouffe(46,q,ZED,{vit:3,e:2.4,t:.3,g:1.9,vie:1.5,a:.5,c:'feu',up:.4});for(let i=0;i<22;i++)jette(i%3?'etoile':'colere',q.x+R(1.5),q.y,1.4,R(4),1+random()*3,2+random()*3,{t:.4,g:5,vie:1.5});conf(0,0,0)});
 // 2. la caméra recule : tout se passait dans un écran. Il cogne sur la vitre
 p.recul=S(t,2.2,3)*(1-S(t,10.15,11.3));
 const c1=E(t,2.98,3.12,3.16,3.36),c2=E(t,3.36,3.5,3.54,3.7),el1=E(t,2.7,2.95,3,3.1),el2=E(t,3.16,3.34,3.38,3.48),tb=E(t,3.6,3.86,3.88,3.97);
 const I=VU.I.value;quand(3.12,()=>impact(I[0]));quand(3.5,()=>impact(I[1]));
 I[0].z=t>3.12?min(hx,1.7)*rebond((t-3.12)*3):0;I[1].z=t>3.5?min(hx,1.8)*rebond((t-3.5)*3):0;I[2].z=0;if(t>10.9){const g=1-S(t,10.95,11.75);for(const q of I)q.z=2.2*g;}
 p.rx+=-.42*tb+.5*E(t,3.9,3.97,4.0,4.3);p.ry+=.3*c1-.3*c2;p.mr=.1*c2-.1*c1;p.glisse=.9*max(c1,c2)-.6*tb;p.croc=max(p.croc,tb);
 // 3. coup de tête, la vitre explose, il sort
 quand(3.95,()=>{I[2].z=9;photo();sfx.verre();sfx.boum();sfx.rugit(1.6);secoue=1.3;P.fl=1.6;flash(.85);boumOnde(0,.3,FZ+.2,13);ressorts.cou.v-=11;bouffe(50,V(0,.2,FZ),ZED,{vit:5,e:2.6,t:.3,g:2.2,vie:1.6,a:.42})});
 const k=t-3.95;p.verre=k<=0?0:k<.22?k*1.5:k<1.25?.33+(k-.22)*.2:.536+(k-1.25)*1.25;const rv=S(t,9.95,10.95);p.verre=lerp(min(p.verre,3),0,rv);p.vA=1-S(t,10.75,11.15);
 const so=S(t,4.0,4.65),nez=so*(1-S(t,5.6,6.25))+.55*E(t,7.7,7.95,8.9,9.4),ren2=S(t,9.45,10.35);p.out=so*(1-ren2);p.nez=nez*(1-ren2);
 const loin=DR-lerp(dOut,dNez,p.nez);p.glisse=lerp(p.glisse,loin,p.out);p.oy=1.0*E(t,3.95,4.15,4.25,4.6)+.9*E(t,9.45,9.8,9.95,10.35)-.08*p.out;p.lean=.2*so*(1-S(t,5.6,6.2))*(1-ren2);
 const vue=E(t,5.9,6.3,6.5,6.8);p.mx+=(.42*sin((t-5.7)*2.1)*S(t,5.7,6.2)*(1-S(t,9.2,9.5)))*min(1,hx/2);p.ry+=.42*sin((t-5.7)*2.1+.5)*S(t,5.7,6.1)*(1-S(t,7.5,7.8))*AMP;p.rz+=.1*sin((t-5.7)*1.6)*p.out;p.hrz=vue;
 quand(5.75,sfx.grogne);quand(7.75,()=>{sfx.rugit(1.4);sfx.laser();secoue=1;flash(.45);ressorts.cou.v+=8});
 // souffle vers la caméra, étincelles
 if(ru>.4&&random()<70*DT)bouffe(2,bT.copy(bw).addScaledVector(dir,.7),V(dir.x+R(.5),dir.y-.25+R(.3),dir.z),{vit:6,e:1.2,t:.12,g:1.2,vie:.7,a:.13,c:t>7?'feu':'gris',up:.2});
 if(p.lave>.6&&ru<.3&&random()<20*DT)for(const s of[-1,1])bouffe(1,V(s*.12,-.25,1.15).applyMatrix4(F.matrixWorld),V(s*.6,-.8,.7),{vit:2.4,e:.2,t:.1,g:.8,vie:.9,a:.34});
 if(p.lave>.5&&random()<9*DT*(1+p.out))jette('braise',M.position.x+R(2.2),-1.4+R(.6),M.position.z+R(1),R(.8),1.8+random()*1.6,R(.5)+1.5*p.out,{t:.16,g:-.5,vie:1.8,n:1.2});
 // lasers de fin, à travers le cadre
 const la=E(t,7.8,7.92,8.95,9.3);p.fou=la;p.charge=E(t,7.2,7.75,7.8,7.9);if(la>.4&&random()<.09)sfx.zap();
 // mains : poings levés, coups, puis il s'agrippe au cadre et frappe vers toi
 p.abs=1;const by=-.45+.08*j;let g=[-1.5,by,2,-.2],d=[1.5,by,2,.2],PX=.9,fx=min(.45,Math.tan(cam.fov*PI/360)*cam.aspect*dOut*.1);
 const mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
 if(t<3.9){d=mix(mix(d,[1.7,.2,.6,.3],el1),[I[0].x-.25,I[0].y+.2,FZ-.45,.1],c1);g=mix(mix(g,[-1.7,.2,.6,-.3],el2),[I[1].x+.25,I[1].y+.2,FZ-.45,-.1],c2)}
 else if(t<10){const Z=DR-dOut*.95,bx=min(hx+.12,2.6),py=cyc+min(demiH*.5,1.9),f1=E(t,6.45,6.62,6.68,6.95),f2=E(t,6.95,7.12,7.18,7.45),u=S(t,4.75,5.2);p.ouverte=1;
  const ga=[-bx,py,FZ+.45,.35],da=[bx,py,FZ+.45,-.35],up=[-1.75*PX,1.05,loin+.5,-.25];g=mix(up,ga,u*(1-r3));d=mix([-up[0],up[1],up[2],.25],da,u*(1-r3));
  if(f1>.03||f2>.03)p.ouverte=0;d=mix(d,[fx,-.1,Z+dOut*.6,.1],f1);g=mix(g,[-fx,-.1,Z+dOut*.6,-.1],f2);p.hs=lerp(1,1.25,so);p.ry+=.25*f1-.25*f2;quand(6.6,()=>tape3D());quand(7.1,()=>tape3D())}
 mains(p,g,d);if(t>10.2){p.abs=0;p.hg=p.hd=null}
 // 4. il rentre, la vitre se recolle, la jauge se remonte
 p.bris=t>2.05?t-2.05:0;p.refait=S(t,10.6,11.7);quand(9.6,sfx.grogne);quand(9.95,()=>{sfx.reforme();sfx.vole()});quand(10.65,sfx.reforme);quand(10.5,()=>interfaceVole(false));if(t>=11.75){p.bris=0;p.refait=0}
 if(t>12.1){P.repos=temps+30;if(ecoute==='tape'){ecoute=null;colere=0}P.muet=0;suivant()}}});
function impact(q){sfx.fissure();secoue=.9;P.fl=.7;boumOnde(q.x,q.y,FZ+.05,5);ressorts.cou.v+=q.x>0?5:-5;bouffe(12,V(q.x,q.y,FZ),ZED,{vit:.6,e:1.3,t:.15,g:.9,vie:.8,a:.35})}
function tape3D(){sfx.boum();secoue=.8;P.fl=1;flash(.18);ressorts.cou.v+=R(12);}
PART.braise=g=>{const d=g.createRadialGradient(0,0,0,0,0,40);d.addColorStop(0,'#fff3c4');d.addColorStop(.3,'#ff8a2a');d.addColorStop(1,'#ff2a0000');g.fillStyle=d;g.fillRect(-44,-44,88,88)};
function majSortie(dt,p){const o=max(p.out,p.recul);cadre.visible=p.recul>.001||p.out>.001;CU.r.value=p.lave*o;
 const cass=p.verre>0;vitre.visible=cass&&!!photoT;VU.K.value=p.verre;VU.A.value=p.vA??1;fentes.visible=!cass&&VU.I.value.some(i=>i.z>.02)&&(mode==='sort'||mode==='scene');
 tronc.visible=p.out>.05;if(tronc.visible){bA.set(0,-1.35,min(1.2,M.position.z-.6));bW.set(0,-2.5,-.5).applyMatrix4(M.matrixWorld);tendre(tronc,bW,bA,1)}
 chT+=dt;const e=chT/.7;choc.visible=e<1;if(e<1){choc.scale.setScalar(.2+chV*(1-(1-e)**3));choc.material.opacity=(1-e)**2*.8}
 eclat*=Math.exp(-7*dt);if(eclat<.004)eclat=0;$('flash').style.opacity=eclat.toFixed(3);$('voile').style.opacity=(min(1,max(p.lave*.75,ec100()))*(.85+.15*sin(temps*6))).toFixed(3);
 const u=led.material.uniforms;u.w.value=onde;u.r.value=max(p.lave*.9,0);u.n.value=p.nuit;rim.color.set('#ff6a3d').lerp(ROUGE,p.lave);rim.intensity=3.2+3*p.lave+2*p.fou;rimB.intensity=5.5*(1-.7*p.nuit)*(1-.5*p.lave);voix(mode==='scene'&&ST.s?.v&&ST.joue?p:null);majNotes(dt,p);key.intensity=2.6*(1-.75*p.nuit)}
const ec100=()=>mode==='sort'?0:max(0,(pw-88)/12)*.35;

/* ---------- Tape-le : chaque coup l'énerve ---------- */
const TAPE=[['perplexe'],['perplexe','non'],['non','choc'],['muscles','rage'],['rage'],['sort']];let colere=0,dernTap=-9;
function calmeToi(dt){colere=max(0,colere-dt*(temps-dernTap>1.4?13:3));if(colere<=0&&temps-dernTap>2.6){ecoute=null;queueMicrotask(()=>{if(!ecoute&&mode!=='sort')suivant()})}return min(100,colere)}
ren.domElement.addEventListener('pointerdown',e=>{if(mode==='sort'||mode==='scene')return;const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2;dernTap=temps;pulse=1;
 ressorts.ry.v-=x*5+Math.sign(x||1)*1.5;ressorts.rz.v+=x*3+R(2);ressorts.rx.v-=2.5;ressorts.sq.v-=2.4;secoue=max(secoue,.35);sfx.claque();if(sonOn)osc('sine',170,60,.14,.6);
 if(!ecoute){ecoute='tape';colere=max(18,min(40,pw*.5));niveau=-1}colere=min(106,colere+9);if(ecoute!=='tape')pw=min(100,pw+7);
 const h=Math.tan(cam.fov*PI/360)*(cam.position.z-2);jette(random()<.5?'colere':'bang',x*h*cam.aspect,HAUT+y*h,2,R(1),1.2,.5,{t:.5,vie:.7,g:1,w:0})});
