// SPECTACLE : le rendu « grande scène ». Se charge APRÈS emotes.js et ne modifie aucun autre fichier.
// Halo, noir profond, mur d'images à 5 décors, projecteurs, lasers, brume, foule 3D, régie automatique.
(()=>{
const c01=x=>min(1,max(0,x)),coul=(h,k=1)=>new T.Color(h).multiplyScalar(k),va=(a,b,v,dt)=>a+(b-a)*(1-Math.exp(-v*dt));
const PALETTES=[['Braise','#ff4a1c','#2f5bff'],['Acide','#c4ff00','#ff2e7e'],['Glace','#cfeaff','#1f5cff'],['Sang','#ff1a20','#ff7a2e'],['Or','#ffb02e','#f04a12']];
const DECORS=['Éclipse','Tunnel','Nom géant','Lignes','Relief'];

/* ---------- La régie : tout ce que les pages peuvent commander ---------- */
const RG=window.regie={PALETTES,DECORS,auto:true,decor:0,palette:0,bandes:null,nom:'ROSSI*',laser:null,echo:false,kaleido:false,noir:false,montee:0,vide:0,cible:null,energie:0,coup:0,
 vers(i,garde){i=(i+DECORS.length)%DECORS.length;if(garde)RG.auto=false;if(i===RG.decor)return;if(mx>0){W.d0.value=W.d1.value}W.d1.value=i;mx=.001;RG.decor=i;RG.surDecor?.()},
 teinte(i){RG.palette=(i+PALETTES.length)%PALETTES.length;RG.surDecor?.()},
 renomme(s){RG.nom=(s||'').trim().slice(0,18)||'ROSSI*';ecritNom()},
 drop(){coup=1;tenue=temps;laserFin=ph+16;if(onde>10){onde=0;led.material.uniforms.wc.value.set(C1.value.r,C1.value.g,C1.value.b)}if(!calme){secoue=max(secoue,.5);zoom=1}if(RG.auto){RG.vers(RG.decor+1);dernier=ph}}};
let coup=0,mx=0,zoom=0,tenue=-9,laserFin=-1,dernier=0,kick=0,en=.35,frac=0,surLaser=0;

/* ---------- Le son en 64 bandes ---------- */
const NB=64,HL=48,bandes=new Float32Array(NB),spD=new Uint8Array(NB),hiD=new Uint8Array(NB*HL);
const tx1=(d,w,h)=>{const t=new T.DataTexture(d,w,h,T.RedFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t},spT=tx1(spD,NB,1),hiT=tx1(hiD,NB,HL);
RG.bandes=bandes;let top=.5,pousse=0,court=0,long=0,creux=0,phA=0;
function ecouteBandes(dt){
 const vrai=ecoute&&ecoute!=='test'&&ecoute!=='tape'&&sonOn&&oreille&&ac?.state==='running';let pic=0;const f0=38,k=13000/f0;
 for(let i=0;i<NB;i++){let v;
  if(vrai){const a=f0*k**(i/NB),b=f0*k**((i+1)/NB),h=ac.sampleRate/2/spectre.length,i0=floor(a/h),i1=max(i0+1,Math.ceil(b/h));v=0;for(let j=i0;j<i1&&j<spectre.length;j++)v=max(v,spectre[j]);v=max(0,v/255-.28)/.72*(1+.7*i/NB)}
  else{const g=pw/100,x=i/NB;v=g*(.75*Math.exp(-x*7)*(.35+.65*kick)+.42*Math.exp(-(((x-.42-.1*sin(temps*.7))/.16)**2))*(.6+.4*sin(temps*3.1+i))+.3*x*(.5+.5*sin(temps*9+i*2.4))*(frac>.45&&frac<.7?1:.35))+.05+.04*sin(temps*1.3+i*.35)}
  pic=max(pic,v);const c=vrai?c01((v/max(.3,top))**1.5):c01(v);bandes[i]=c>bandes[i]?va(bandes[i],c,34,dt):va(bandes[i],c,8,dt);spD[i]=bandes[i]*255}
 top=pic>top?va(top,pic,6,dt):va(top,pic,.12,dt);spT.needsUpdate=true;
 pousse+=dt*30;while(pousse>=1){pousse-=1;hiD.copyWithin(NB,0,NB*(HL-1));hiD.set(spD,0);hiT.needsUpdate=true}
 let bas=0,tot=0;for(let i=0;i<NB;i++){tot+=bandes[i];if(i<12)bas+=bandes[i]/12}tot/=NB;
 const but=vrai?c01(pw/100*.75+tot*.6):.18+.8*pw/100;en=va(en,but,3,dt);RG.energie=en;
 // montée puis drop : la basse disparaît un moment, puis revient d'un coup
 court=va(court,bas,14,dt);long=va(long,bas,.35,dt);
 RG.vide=0;if(vrai){if(court<long*.45&&long>.12){creux+=dt;RG.vide=creux}else if(court>max(.34,long*1.15)){if(creux>1.6&&temps-tenue>8)RG.drop();creux=0}}
}

/* ---------- Couleurs et réglages partagés par tous les shaders ---------- */
const C1={value:coul(PALETTES[0][1])},C2={value:coul(PALETTES[0][2])},G={t:{value:0},e:{value:.3},k:{value:0},ph:{value:0},hi:{value:0}};
const bruit=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/* ---------- Le nom du DJ, en texture ---------- */
const nomC=document.createElement('canvas');nomC.width=2048;nomC.height=256;const nomT=new T.CanvasTexture(nomC);nomT.wrapS=T.RepeatWrapping;nomT.anisotropy=8;
const facC=document.createElement('canvas');facC.width=1024;facC.height=160;const facT=new T.CanvasTexture(facC);facT.anisotropy=8;
// un logo se range en masque : rouge = plein, vert = contour. Fond transparent ou uni, les deux marchent.
RG.logo=null;RG.metsLogo=im=>{if(!im){RG.logo=null;ecritNom();return true}const L=im.naturalWidth||im.width,H=im.naturalHeight||im.height,k=Math.min(1200/L,196/H),w=max(1,L*k|0),h=max(1,H*k|0),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);const D=g.getImageData(0,0,w,h),d=D.data;let vide=0,plein=0;for(let i=3;i<d.length;i+=4)vide+=d[i]<128;
 const coins=[0,w-1,(h-1)*w,h*w-1].map(i=>[d[i*4],d[i*4+1],d[i*4+2]]),f=[0,1,2].map(j=>coins.reduce((a,q)=>a+q[j],0)/4),troue=vide>w*h*.03;
 for(let i=0;i<d.length;i+=4){const v=troue?d[i+3]:min(255,max(0,(Math.hypot(d[i]-f[0],d[i+1]-f[1],d[i+2]-f[2])-24)*2.6));d[i]=d[i+1]=d[i+2]=255;d[i+3]=v;plein+=v>128}
 if(plein<w*h*.002)return false;g.putImageData(D,0,0);RG.logo=c;ecritNom();return true};
const teinteC=(src,c,trace)=>{const m=6,t=document.createElement('canvas');t.width=src.width+m*2;t.height=src.height+m*2;const g=t.getContext('2d');if(trace){for(let a=0;a<12;a++)g.drawImage(src,m+3*Math.cos(a*PI/6),m+3*Math.sin(a*PI/6));g.globalCompositeOperation='destination-out'}g.drawImage(src,m,m);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,t.width,t.height);return t};
function ecritLogo(){const L=RG.logo,g=nomC.getContext('2d'),w=L.width+90,n=max(1,Math.round(2048/w)),e=2048/n,y=(256-L.height)/2-6;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,2048,256);g.globalCompositeOperation='lighter';const r=teinteC(L,'#f00'),v=teinteC(L,'#0f0',true);for(let i=0;i<n;i++){const x=i*e+(e-r.width)/2;g.drawImage(r,x,y);g.drawImage(v,x,y)}nomT.needsUpdate=true;
 const f=facC.getContext('2d'),k=Math.min(980/L.width,146/L.height);f.fillStyle='#000';f.fillRect(0,0,1024,160);f.drawImage(L,512-L.width*k/2,80-L.height*k/2,L.width*k,L.height*k);facT.needsUpdate=true}
function ecritNom(){if(RG.logo)return ecritLogo();const g=nomC.getContext('2d'),m=RG.nom.toUpperCase()+' ';g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,2048,256);g.font='700 236px "Space Grotesk",Arial,sans-serif';g.textBaseline='alphabetic';
 const w=g.measureText(m).width+24,n=max(1,Math.round(2048/w)),e=2048/(n*w);g.globalCompositeOperation='lighter';g.scale(e,1);g.lineWidth=5;g.lineJoin='round';
 for(let i=0;i<n;i++){g.fillStyle='#f00';g.fillText(m,i*w+12,212);g.strokeStyle='#0f0';g.strokeText(m,i*w+12,212)}nomT.needsUpdate=true;
 const f=facC.getContext('2d');f.fillStyle='#000';f.fillRect(0,0,1024,160);f.fillStyle='#fff';f.font='700 150px "Space Grotesk",Arial,sans-serif';f.textAlign='center';f.fillText(RG.nom.toUpperCase(),512,134,1000);facT.needsUpdate=true}
ecritNom();document.fonts?.load('700 100px "Space Grotesk"').then(ecritNom,()=>{});

/* ---------- Le mur d'images : 5 décors ---------- */
const W=Object.assign(led.material.uniforms,{sp:{value:spT},his:{value:hiT},tx:{value:nomT},c1:C1,c2:C2,e:G.e,k:G.k,ph:G.ph,tv:{value:0},mx:{value:0},d0:{value:0},d1:{value:0},pt:{value:0}});
led.material=new T.ShaderMaterial({uniforms:W,vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec2 u;uniform float t,b,f,w,r,n,e,k,ph,tv,mx,pt;uniform vec3 wc,c1,c2;uniform int d0,d1;uniform sampler2D sp,his,tx;${bruit}
float s1(float x){return texture2D(sp,vec2(clamp(x,.01,.99),.5)).r;}
float H(float x,float a){return texture2D(his,vec2(clamp(x,.01,.99),(clamp(a,0.,46.)+.5)/48.)).r;}
vec3 eclipse(vec2 p){float R=length(p),a=atan(p.x,-p.y)/3.14159,A=abs(a),N=52.,id=(floor(A*N)+.5)/N,ce=abs(fract(A*N)-.5),v=s1(id*.94),d=R-(3.75+.2*k);
 float L=.12+v*(2.7+1.6*f),bar=smoothstep(.34,.24,ce)*smoothstep(.2,.24,d)*smoothstep(L+.24,L+.18,d);
 vec3 o=mix(c1,c2,smoothstep(.2,3.4,d))*bar*(.3+1.5*v);
 o+=c1*(1.7*exp(-abs(d)*34.)+.16*(.35+k)*exp(-max(d,0.)*1.1)*step(0.,d));
 float g=smoothstep(.035,.0,abs(R-7.6))*step(.42,fract(a*14.+t*.06))+smoothstep(.025,.0,abs(R-8.3))*step(.8,fract(a*40.-t*.1));return o+c2*g*(.35+.6*k);}
vec3 tunnel(vec2 p){vec2 q=abs(p)*vec2(.6,1.);float d=pow(pow(q.x,7.)+pow(q.y,7.),1./7.),l=log2(max(d,.02)/1.6)*4.6,z=l-tv,id=floor(z),fr=abs(fract(z)-.5);
 float v=H(.05,max(l,0.)*3.6),m=H(.45,max(l,0.)*3.6),ac=step(mod(id,4.),.5),aa=fwidth(l);
 float li=1.-smoothstep(.035,.035+aa*1.5,fr);vec3 c=mix(c2*(.16+1.3*m),c1*(.45+2.2*v),ac);
 float ray=1.-smoothstep(.0,.03,abs(q.x-q.y)/max(d,.1));return c*li+c2*ray*.12+c1*.10*v*smoothstep(.5,.1,fr);}
vec3 typo(vec2 p){float h=2.5,ro=floor(p.y/h+.5),s=mod(ro,2.)*2.-1.,x=(p.x+s*tv*.9)/(h*8.),y=fract(p.y/h+.5);vec4 m=texture2D(tx,vec2(x,y));
 float a=step(mod(ro+floor(ph)+40.,3.),.5),v=s1(.08+abs(ro)*.16);
 return c1*m.r*a*(.55+1.1*k+.4*v)+mix(c2,c1,.12)*m.g*(1.-a)*(.35+.9*v);}
vec3 lignes(vec2 p){float x=abs(p.x),g=smoothstep(1.2,4.6,x)*smoothstep(13.,8.,x);for(int i=0;i<30;i++){float i1=float(i),v=H(.03+max(0.,x-2.2)*.082,i1*1.4),y=-5.3+i1*.37+v*g*2.1,d=p.y-y,L=smoothstep(.05,.0,abs(d));
  if(d<0.||L>.02)return mix(c1,c2,i1/29.)*L*(.28+2.3*v*g)*(1.-.012*i1);}return vec3(0.);}
vec3 relief(vec2 p){vec2 q=p*.17;float h=fbm(q+vec2(t*.035,-t*.02)+.55*fbm(q*1.7-t*.03))+.10*s1(.05)*exp(-length(p)*.12),v=h*17.,g=max(fwidth(v),1e-4),l=(.5-abs(fract(v)-.5))/g,id=floor(v+.5);
 float li=1.-smoothstep(.6,1.7,l),mj=step(mod(id,4.),.5),on=smoothstep(.16,.0,abs(fract(h*2.2-pt)-.5));
 return mix(c2,c1,smoothstep(.35,.7,h))*(li*(.22+.5*mj+1.7*on)+on*.10*(.4+k));}
vec3 D(int i,vec2 p){return i==0?eclipse(p):i==1?tunnel(p):i==2?typo(p):i==3?lignes(p):relief(p);}
void main(){vec2 p=u-vec2(0.,-.9);vec3 o=D(d0,p);if(mx>.001)o=mix(o,D(d1,p),mx);
 o*=mix(.06,1.,smoothstep(2.3,4.2,length(p*vec2(.95,1.))));o*=.34+.95*e+.3*k;
 float R=length(u);o+=wc*wc*(exp(-abs(R-w)*5.)+.18*smoothstep(2.4,.0,max(w-R,0.))*step(R,w))*smoothstep(22.,6.,w)*1.1;
 float lu=max(o.r,max(o.g,o.b));o=mix(o,lu*vec3(1.5,.10,.02)+vec3(.035,.0,.0)*(1.-smoothstep(3.,12.,R)),r);o*=1.-.88*n;o*=1.-.65*smoothstep(8.,15.,length(u*vec2(.85,1.)));
 vec2 q=abs(fract(u*15.)-.5);float fw=fwidth(u.x)*15.,tr=mix(.62,1.25*smoothstep(.5,.3,max(q.x,q.y)),smoothstep(.55,.2,fw));
 gl_FragColor=vec4(o*tr,1.);}`});

/* ---------- Pont de lumière : 12 projecteurs ---------- */
const tole=new T.MeshStandardMaterial({color:'#08080a',roughness:.75,metalness:.4}),pont=new T.Group();sc.add(pont);
for(const[y,z]of[[4.95,-4.1],[5.25,-4.1],[4.95,-4.5]]){const m=new T.Mesh(new T.CylinderGeometry(.035,.035,26,8),tole);m.rotation.z=PI/2;m.position.set(0,y,z);pont.add(m)}
{const g=new T.CylinderGeometry(.018,.018,.42,6),n=64,m=new T.InstancedMesh(g,tole,n),o=new T.Object3D();for(let i=0;i<n;i++){o.position.set(-13+i*26/n,5.1,-4.1);o.rotation.z=i%2?.75:-.75;o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.frustumCulled=false;pont.add(m)}
const NP=12,lampes=Array.from({length:NP},(_,i)=>({p:V((i-(NP-1)/2)*1.72,4.72,-4.1),d:V(0,-1,0),v:0})),O=new T.Object3D(),BASV=V(0,-1,0),cT=new T.Color();
const tetes=new T.InstancedMesh(new T.CylinderGeometry(.13,.19,.42,16).translate(0,.1,0),tole,NP),lent=new T.InstancedMesh(new T.CircleGeometry(.15,24).rotateX(PI/2).translate(0,-.125,0),new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide}),NP);
const cone=new T.CylinderGeometry(.13,1.5,15,48,1,true).translate(0,-7.6,0);
const rayMat=new T.ShaderMaterial({uniforms:{t:G.t},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:'varying vec3 N,P,Q,K;varying float L;void main(){L=-position.y;vec4 w=instanceMatrix*vec4(position,1.);Q=w.xyz;vec4 m=modelViewMatrix*w;P=-m.xyz;N=normalMatrix*mat3(instanceMatrix)*normal;K=instanceColor;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec3 N,P,Q,K;varying float L;uniform float t;${bruit}void main(){float f=abs(dot(normalize(N),normalize(P)));float a=pow(f,3.4)*(1.9/(1.+.22*L*L)+.13)*smoothstep(14.,4.,L);a*=.25+1.35*fbm(Q.xy*.55+vec2(t*.10+Q.z*.4,-t*.07));gl_FragColor=vec4(K*a,1.);}`});
const rais=new T.InstancedMesh(cone,rayMat,NP);for(const m of[tetes,lent,rais]){m.frustumCulled=false;for(let i=0;i<NP;i++)m.setColorAt(i,cT.set('#000'));sc.add(m)}tetes.instanceColor=null;rais.renderOrder=5;
const FIG=[(i,x,t)=>[-x*.62,.12],(i,x,t)=>[x*(.35+.45*sin(t*.5)),.25],(i,x,t)=>[.55*sin(t*.8+i*.52),.35+.25*cos(t*.8+i*.52)],(i,x,t)=>[x*.12,.05],(i,x,t)=>[.75*sin(t*.55)*(i%2?1:-1),.15],(i,x,t)=>[x*.9,.55+.2*sin(t*.7)]];
const dV=V(0,0,0);
function eclaire(dt){const fig=floor(ph/16)%FIG.length,tb=ph*1.4,n8=floor(ph),fort=c01(en*1.25);
 lampes.forEach((l,i)=>{const x=(i-(NP-1)/2)/((NP-1)/2);
  if(RG.cible)dV.copy(RG.cible).sub(l.p).normalize();else{const[a,b]=FIG[fig](i,x,calme?tb*.4:tb);dV.set(sin(a),-cos(a)*cos(b),sin(b)).normalize()}
  l.d.lerp(dV,1-Math.exp(-(RG.cible?9:3.2)*dt)).normalize();
  const suite=fig===3?(i%3===n8%3?1:.05):fig===4?(i%2===n8%2?1:.18):fig===2?.35+.65*max(0,sin(ph*PI/2-i*.6)):.55+.45*kick;
  const but=(RG.cible?1:suite*(.16+1.05*fort))*(1-P0.nuit*.7)*(RG.montee?.25+.75*(floor(temps*(2+4*RG.montee))%2===i%2)*(calme?.5:1):1);l.v=va(l.v,but,but>l.v?22:7,dt);
  O.position.copy(l.p);O.quaternion.setFromUnitVectors(BASV,l.d);O.scale.setScalar(1);O.updateMatrix();for(const m of[tetes,lent,rais])m.setMatrixAt(i,O.matrix);
  const c=RG.cible?cT.set('#fff1dc'):cT.copy(i%3===1?C2.value:C1.value).lerp(P0.lave>.05?ROUGE:C1.value,P0.lave>.05?P0.lave:0);rais.setColorAt(i,O.c=c.clone().multiplyScalar(l.v*.62));lent.setColorAt(i,c.lerp(cT.clone().set('#fff'),.35).multiplyScalar(.15+5*l.v))});
 for(const m of[tetes,lent,rais])m.instanceMatrix.needsUpdate=true;rais.instanceColor.needsUpdate=lent.instanceColor.needsUpdate=true}
faisceaux.forEach(m=>m.visible=false);

/* ---------- Éventails de lasers ---------- */
const NL=44,fils=new T.InstancedMesh(new T.CylinderGeometry(.009,.013,30,5,1,true).translate(0,-15,0),new T.MeshBasicMaterial({color:'#fff',transparent:true,blending:T.AdditiveBlending,depthWrite:false}),NL);
fils.frustumCulled=false;fils.renderOrder=6;for(let i=0;i<NL;i++)fils.setColorAt(i,cT.set('#000'));sc.add(fils);
const SRC=[[-8.6,3.9,-5],[8.6,3.9,-5],[-6.4,-3.4,-4.2],[6.4,-3.4,-4.2]];
function lasersScene(dt){const veut=RG.laser===null?(ph<laserFin||en>.72&&floor(ph/8)%2===1?1:0):RG.laser?1:0;surLaser=va(surLaser,veut*(1-P0.nuit),veut?10:5,dt);fils.visible=surLaser>.01;if(!fils.visible)return;
 for(let i=0;i<NL;i++){const s=floor(i/11),j=i%11-5,c=SRC[s],g=c[0]<0?1:-1,haut=c[1]>0,ou=.055+.05*sin(ph*PI/8+s),a=g*(haut?.95:2.35)+.32*sin(ph*PI/8+s*1.6)+j*ou*(1+.4*sin(ph*PI/4));
  O.position.set(...c);O.scale.setScalar(1);O.quaternion.setFromUnitVectors(BASV,dV.set(sin(a),-cos(a),.16+.12*sin(ph*PI/8+s)).normalize());O.updateMatrix();fils.setMatrixAt(i,O.matrix);
  fils.setColorAt(i,cT.copy(s<2?C2.value:C1.value).multiplyScalar(surLaser*(2.2+3.2*kick)*(floor(ph*2)%2===(i%2)?1:.55)))}
 fils.instanceMatrix.needsUpdate=fils.instanceColor.needsUpdate=true}

/* ---------- Brume ---------- */
const brumes=[[-6.2,34,20,.55,1,1],[-2.4,26,15,.34,3.7,0],[2.35,18,9,.16,8.1,0]].map(([z,w,h,q,g,haut])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms:{t:G.t,e:G.e,k:G.k,c1:C1,c2:C2,q:{value:q},g:{value:g},hh:{value:haut}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'varying vec2 u,p;void main(){u=uv;p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u,p;uniform float t,e,k,q,g,hh;uniform vec3 c1,c2;${bruit}void main(){float n=fbm(p*.22+vec2(t*.05+g,g-t*.02)+fbm(p*.4-t*.04+g));n=smoothstep(.36,.95,n);float b=smoothstep(.0,.16,u.x)*smoothstep(1.,.84,u.x)*smoothstep(1.,.75,u.y);b*=mix(smoothstep(.62,.12,u.y),smoothstep(.0,.3,u.y),hh);
  gl_FragColor=vec4(mix(c1,c2,smoothstep(-.7,.7,p.x/8.+.5*sin(t*.12+g)))*n*b*q*(.12+.6*e*e+.22*k*e),1.);}`}));m.position.set(0,.4,z);m.renderOrder=z>0?18:4;sc.add(m);return m});

/* ---------- Foule en volume ---------- */
foules.forEach(m=>m.visible=false);
function corps(genre){const ps=[],ns=[],br=[],pose=(g,b)=>{g=g.index?g.toNonIndexed():g;ps.push(...g.attributes.position.array);ns.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)br.push(b)};
 const os=(a,b,r0,r1,m)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,10,1),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());g.applyQuaternion(q);g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);pose(g,m);pose(new T.SphereGeometry(r1,10,8).translate(B.x,B.y,B.z),m)};
 pose(new T.SphereGeometry(.13,18,14).scale(.94,1.2,1.05),0);os([0,-.3,0],[0,-.08,0],.075,.06,0);
 pose(new T.SphereGeometry(.2,16,10).scale(1.5,.62,.85).translate(0,-.38,0),0);pose(new T.CylinderGeometry(.27,.24,2.2,16).scale(1,1,.66).translate(0,-1.5,0),0);
 if(genre===0){pose(new T.SphereGeometry(.142,16,8,0,7,0,1.5).scale(1,1.15,1.05).translate(0,.02,0),0);pose(new T.CylinderGeometry(.15,.16,.02,16).scale(1,1,1.25).translate(0,.035,.05),0)}
 if(genre===1)pose(new T.SphereGeometry(.075,12,10).translate(0,.2,-.02),0);
 if(genre===2)pose(new T.SphereGeometry(.17,16,12).scale(1.02,1.12,1).translate(0,.03,.02),0);
 const bras=(s,k,tel)=>{const e=[s*(.38+.06*k),-.2+.1*k,.04],m=[s*(.27+.16*k),.34+.12*k,-.02];os([s*.24,-.36,0],e,.075,.058,1);os(e,m,.056,.036,1);const M0=V(...m);pose(new T.SphereGeometry(.052,10,8).scale(.95,1.25,.5).translate(m[0],m[1]+.05,m[2]),1);
  if(tel)pose(new T.BoxGeometry(.1,.19,.014).toNonIndexed().rotateZ(s*.06).translate(m[0],m[1]+.17,m[2]-.02),1);else for(let i=0;i<4;i++){const x=(i-1.5)*.026;os([m[0]+x,m[1]+.08,m[2]],[m[0]+x*2.1,m[1]+.175-.012*abs(i-1.5),m[2]],.0145,.011,1)}os([m[0]-s*.035,m[1]+.03,m[2]],[m[0]-s*.092,m[1]+.09,m[2]],.015,.012,1)};
 if(genre===1)bras(1,.6);if(genre===2){bras(1,1);bras(-1,.3)}if(genre===3)bras(-1,.1,true);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3));g.setAttribute('br',new T.Float32BufferAttribute(br,1));return g}
const fouleMat=new T.ShaderMaterial({uniforms:{ph:G.ph,e:G.e,k:G.k,c1:C1,c2:C2,am:{value:AMP}},
 vertexShader:'attribute float br;uniform float ph,e,am;varying vec3 N,P;varying float X,Z;void main(){vec3 o=instanceMatrix[3].xyz;float h=fract(sin(dot(o.xz,vec2(12.9,78.2)))*43758.5);vec3 q=position;float le=smoothstep(.25+.4*h,.55+.4*h,e);q.y-=br*(1.-le)*1.1;q.x+=br*.07*sin(3.1416*ph+h*6.);vec4 w=instanceMatrix*vec4(q,1.);w.y+=(abs(sin(3.1416*(ph+h*.14)))*(.02+.17*e)+.05*br*le*sin(ph*6.283+h*3.))*am;w.x+=.05*sin(1.5708*ph+h*6.)*am;X=w.x;Z=w.z;vec4 m=modelViewMatrix*w;P=-m.xyz;N=normalMatrix*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec3 N,P;varying float X,Z;uniform vec3 c1,c2;uniform float e,k;void main(){vec3 n=normalize(N);float f=pow(1.-max(0.,dot(n,normalize(P))),3.2),h=smoothstep(-.1,.95,n.y);vec3 c=mix(c2,c1,smoothstep(-.6,.6,n.x+X*.05));gl_FragColor=vec4(vec3(.0025,.002,.004)+c*f*(.10+1.5*h)*(.12+.65*e+.55*k*e)*smoothstep(4.6,2.,Z),1.);}'});
{const rg=[];for(const[z,n,y]of[[2.2,24,-1.98],[2.85,21,-2.02],[3.5,18,-2.02]])for(let i=0;i<n;i++){const x=(i-(n-1)/2+R(.28))*(13.2-z)*.0975*(24/n)*1.02,c=Math.exp(-((x/3.1)**4));rg.push([x,y+R(.09)-.8*c,z+R(.16),.92+random()*.2,random()])}
 [0,1,2,3].forEach(g=>{const l=rg.filter(q=>(q[4]<.36?0:q[4]<.6?1:q[4]<.85?2:3)===g),m=new T.InstancedMesh(corps(g),fouleMat,l.length);l.forEach((q,i)=>{O.position.set(q[0],q[1],q[2]);O.rotation.set(0,R(.45),R(.06));O.scale.setScalar(q[3]*1.12);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.frustumCulled=false;m.renderOrder=12;sc.add(m)});O.rotation.set(0,0,0)}

/* ---------- Cabine : la façade joue le son ---------- */
cabine.children[0].material=new T.MeshStandardMaterial({color:'#0a0a0d',roughness:.6,metalness:.3});cabine.children[1].visible=false;
{const m=new T.Mesh(new T.PlaneGeometry(5.5,1.2),new T.ShaderMaterial({uniforms:{sp:{value:spT},tx:{value:facT},c1:C1,c2:C2,k:G.k,e:G.e,r:W.r},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D sp,tx;uniform vec3 c1,c2;uniform float k,e,r;void main(){float x=abs(u.x-.5)*2.,N=40.,id=(floor(x*N)+.5)/N,v=texture2D(sp,vec2(id*.95,.5)).r,y=(u.y-.42)/.55;float ce=smoothstep(.5,.4,abs(fract(x*N)-.5)*1.25),se=smoothstep(.5,.38,abs(fract(y*11.)-.5));
  vec3 o=mix(c1,c2,smoothstep(.1,.95,x))*ce*se*step(y,.06+v)*step(0.,y)*(.35+1.3*v);vec2 q=vec2((u.x-.5)*5.5/3.1+.5,(y-.12)/.78);float m=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.?texture2D(tx,q).r:0.;float z=smoothstep(.62,.5,x);o*=1.-z*.88;o+=vec3(1.,.96,.9)*m*(.7+.7*k);
  o=mix(o,max(o.r,max(o.g,o.b))*vec3(1.4,.1,.02),r);float b=step(.965,u.y);gl_FragColor=vec4(o+vec3(.004)+c1*b*(.3+1.2*k),1.);}`}));m.position.set(0,-.28,.515);cabine.add(m)}

/* ---------- Le boss : moins « plastique », éclairé par l'arrière ---------- */
sc.background=new T.Color(0);if('environmentIntensity'in sc)sc.environmentIntensity=.55;
const hemi=sc.children.find(o=>o.isHemisphereLight);if(hemi)hemi.intensity=.16;face.intensity=11;
M.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.isMeshStandardMaterial&&m.color.getHexString()===VESTE.slice(1)&&!m.userData.mat){m.userData.mat=1;m.roughness=max(m.roughness,.62);m.envMapIntensity=.55}});
murMat.fragmentShader='varying vec2 u;uniform vec2 d;uniform float r,t;void main(){float q=length(max(abs(u)-d,0.));vec3 g=mix(vec3(.03,.10,1.),vec3(1.,.12,.03),smoothstep(-1.,1.,u.x/d.x));g=mix(g,vec3(.8,.03,.01),r);gl_FragColor=vec4(g*(exp(-q*2.6)*.16+exp(-q*14.)*.5),1.);}';murMat.needsUpdate=true;
// fumée : un nuage qui s'éteint avant le bord, donc plus de carrés, et qui prend la couleur des lumières
Object.assign(fm.uniforms,{c1:C1,c2:C2,k:G.k});fm.vertexShader=fm.vertexShader.replace('varying vec4 D;','varying vec4 D;varying float X;').replace('D=d;','D=d;X=position.x;');
fm.fragmentShader='varying vec4 D;varying vec3 C;varying float X;uniform sampler2D m;uniform vec3 c1,c2;uniform float k;void main(){vec2 v=gl_PointCoord-.5,u=v;float a=D.z,s=sin(a),q=cos(a);u=mat2(q,-s,s,q)*u;float r=length(v);if(r>.5)discard;float t=texture2D(m,clamp(u*.92+.5,.04,.96)).a;t*=mix(t,1.,.35)*pow(smoothstep(.5,.0,r),1.5);vec3 l=mix(c2,c1,smoothstep(-2.2,2.2,X-v.x*3.));vec3 c=pow(C,vec3(2.2));gl_FragColor=vec4(c*(.20+.34*t-.22*v.y)+c*l*(.28+.45*max(0.,-v.y)+.25*k),t*D.y*1.15);}';fm.needsUpdate=true;
// les autres petits shaders écrivaient des couleurs d'écran : on les ramène en lumière
sc.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.isShaderMaterial&&!m.userData.l&&![led.material,rayMat,fouleMat,fm,murMat,vMat].includes(m)&&!m.uniforms.c1){m.userData.l=1;const i=m.fragmentShader.lastIndexOf('}');m.fragmentShader=m.fragmentShader.slice(0,i)+'gl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.),vec3(2.2));}';m.needsUpdate=true}
 if(o.isMesh||o.isSprite)for(const m of[].concat(o.material||[]))if(m.isMeshBasicMaterial||m.isSpriteMaterial)m.toneMapped=false});
// lasers des yeux : un cœur fin et brillant, une gaine douce
for(const l of lasers){const[a,b,c]=l.gros.children;if(a&&b&&c){a.scale.x=a.scale.z=1;for(const[m,k,s]of[[a,.03,.34],[b,.075,.2],[c,2,.12]]){m.scale.x*=s;m.scale.z*=s;m.material=m.material.clone();m.material.color.multiplyScalar(k);m.material.userData.base=m.material.color.clone()}}
 l.fins.forEach(f=>f.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.color.multiplyScalar(2.2)}}))}

/* ---------- Image finale : halo, écho, étalonnage ---------- */
const rendu=ren.render.bind(ren),scP=new T.Scene(),caP=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));tri.frustumCulled=false;scP.add(tri);
const vP='varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',passe=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:vP,fragmentShader:'varying vec2 q;'+f,depthTest:false,depthWrite:false});
const cib=(w,h,o={})=>new T.WebGLRenderTarget(max(1,floor(w)),max(1,floor(h)),{type:T.HalfFloatType,depthBuffer:false,...o});
const pD=passe({s:{value:null},x:{value:new T.Vector2()},th:{value:0}},`uniform sampler2D s;uniform vec2 x;uniform float th;vec3 g(vec2 o){vec3 c=min(texture2D(s,q+o*x).rgb,vec3(14.));if(th>0.){float b=max(c.r,max(c.g,c.b)),k=clamp(b-th*.6,0.,th*.8);k=k*k/(1.6*th);c*=max(k,b-th)/max(b,1e-4);c/=1.+.18*max(c.r,max(c.g,c.b));}return c;}
 void main(){vec3 a=g(vec2(0.))*.125;a+=(g(vec2(-2,-2))+g(vec2(2,-2))+g(vec2(-2,2))+g(vec2(2,2)))*.03125;a+=(g(vec2(0,-2))+g(vec2(0,2))+g(vec2(-2,0))+g(vec2(2,0)))*.0625;a+=(g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.125;gl_FragColor=vec4(a,1.);}`);
const pU=passe({s:{value:null},f:{value:null},x:{value:new T.Vector2()},p:{value:.7}},'uniform sampler2D s,f;uniform vec2 x;uniform float p;void main(){vec3 a=texture2D(s,q).rgb*4.;for(int i=0;i<4;i++){vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);a+=texture2D(s,q+d*x).rgb*2.;}a+=texture2D(s,q+x).rgb+texture2D(s,q-x).rgb+texture2D(s,q+vec2(x.x,-x.y)).rgb+texture2D(s,q+vec2(-x.x,x.y)).rgb;gl_FragColor=vec4(texture2D(f,q).rgb+a/16.*p,1.);}');
const pE=passe({s:{value:null},a:{value:null},g:{value:.9},z:{value:.98},ro:{value:0}},'uniform sampler2D s,a;uniform float g,z,ro;void main(){vec2 p=q-.5;p=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*p*z;vec3 n=min(texture2D(s,q).rgb,vec3(3.));float l=max(n.r,max(n.g,n.b));n*=smoothstep(.12,.8,l);gl_FragColor=vec4(max(n,texture2D(a,p+.5).rgb*g-.0015),1.);}');
const F0=passe({s:{value:null},bl:{value:null},ec:{value:null},ab:{value:0},qe:{value:0},ka:{value:0},kr:{value:0},as:{value:1.7},no:{value:0},t:G.t,zo:{value:0},ha:{value:1}},`uniform sampler2D s,bl,ec;uniform float ab,qe,ka,kr,as,no,t,zo,ha;
 vec2 kal(vec2 p){vec2 c=(p-.5)*vec2(as,1.);float r=length(c),a=atan(c.y,c.x)+kr,n=1.0471976;a=abs(mod(a,n)-n*.5);c=vec2(sin(a),cos(a))*r+vec2(.0,-.12);p=c/vec2(as,1.)+.5;return 1.-abs(mod(p,2.)-1.);}
 vec3 ton(vec3 c){float x=max(c.r,max(c.g,c.b));if(x<1e-5)return c;float s=.68,y=x<s?x:1.-(1.-s)*(1.-s)/(x+1.-2.*s);c*=y/x;return mix(c,vec3(y),1.-1./(.13*(x-y)+1.));}
 float hz(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){vec2 p=(q-.5)*(1.-.05*zo)+.5;if(ka>.5)p=kal(p);vec2 d=(p-.5)*ab*.022;vec3 c;c.r=texture2D(s,p+d).r;c.g=texture2D(s,p).g;c.b=texture2D(s,p-d).b;
  c+=texture2D(bl,p).rgb*ha;if(qe>.001)c+=texture2D(ec,p).rgb*qe;vec2 v=(q-.5)*vec2(1.05,1.);c*=1.-.62*smoothstep(.36,.86,length(v));
  c=ton(c*1.08);c=mix(c,c*c*(3.-2.*c),.22);c=max(c-.0028,0.)*1.003;c*=1.-no;c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));c+=(hz(gl_FragCoord.xy+fract(t)*61.)-.5)/255.*step(.0001,c.r+c.g+c.b);gl_FragColor=vec4(c,1.);}`);
let rS,rP,mips=[],hauts=[],ec=[],tw=0,th=0;const tampon=new T.Vector2();
function dimensionne(){ren.getDrawingBufferSize(tampon);const k=min(1,Math.sqrt(3.2e6/(tampon.x*tampon.y))),w=max(2,floor(tampon.x*k)),h=max(2,floor(tampon.y*k));if(w===tw&&h===th)return;tw=w;th=h;for(const r of[rS,...mips,...hauts,...ec])r?.dispose();
 rS=cib(w,h,{depthBuffer:true,samples:4});mips=[];hauts=[];let a=w/2,b=h/2;for(let i=0;i<7&&b>6;i++){mips.push(cib(a,b));hauts.push(cib(a,b));a/=2;b/=2}ec=[cib(w/2,h/2),cib(w/2,h/2)];F0.uniforms.as.value=w/h}
const dessine=(m,c)=>{tri.material=m;ren.setRenderTarget(c);rendu(scP,caP)};
function scene(c){fm.uniforms.h.value=c.height/(2*Math.tan(cam.fov*PI/360));ren.setRenderTarget(c);rendu(sc,cam)}
let qe=0,noir=0;
ren.render=(s,c)=>{if(s!==sc||ren.getRenderTarget())return rendu(s,c);dimensionne();scene(rS);
 let a=rS.texture;pD.uniforms.th.value=.95;mips.forEach((m,i)=>{pD.uniforms.s.value=a;pD.uniforms.x.value.set(.5/m.width,.5/m.height);dessine(pD,m);pD.uniforms.th.value=0;a=m.texture});
 for(let i=mips.length-2;i>=0;i--){pU.uniforms.s.value=a;pU.uniforms.f.value=mips[i].texture;pU.uniforms.x.value.set(1/mips[i+1].width,1/mips[i+1].height);pU.uniforms.p.value=.82;dessine(pU,hauts[i]);a=hauts[i].texture}
 if(qe>.001){pE.uniforms.s.value=rS.texture;pE.uniforms.a.value=ec[0].texture;dessine(pE,ec[1]);ec.reverse()}
 Object.assign(F0.uniforms.s,{value:rS.texture});F0.uniforms.bl.value=a;F0.uniforms.ec.value=ec[0].texture;ren.setRenderTarget(null);dessine(F0,null)};
// la vitre qui casse : la photo de la scène est prise dans la même lumière
photo=function(){vitre.visible=fentes.visible=false;dimensionne();if(rP)rP.dispose();rP=cib(tw,th,{depthBuffer:true,samples:4});scene(rP);ren.setRenderTarget(null);photoT=rP.texture;VU.ph.value=photoT;VU.VP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)};

/* ---------- À chaque image ---------- */
let P0={nuit:0,lave:0};const avantVue=P.vue,BLANC=new T.Color('#fff'),cA=new T.Color(),cB=new T.Color();
P.vue=(p,dt)=>{avantVue?.(p,dt);P0={nuit:p.nuit||0,lave:p.lave||0};frac=ph-floor(ph);const bat=(TP.ok||ecoute==='tape'||!ecoute||ecoute==='test'||ecoute==='techno'||ecoute==='lofi')?Math.exp(-5.2*frac):0;kick=va(kick,max(pulse,bat*c01(.35+en))*AMP,40,dt);
 ecouteBandes(dt);const pa=PALETTES[RG.palette],v=1-Math.exp(-3*dt);C1.value.lerp(cA.set(pa[1]),v);C2.value.lerp(cB.set(pa[2]),v);
 // la régie automatique change de décor tous les 32 temps
 if(ph<dernier)dernier=ph;if(RG.auto&&ph-dernier>=32){dernier=ph;RG.vers(RG.decor+1)}
 if(mx>0){mx+=dt/1.1;if(mx>=1){mx=0;W.d0.value=W.d1.value}}W.mx.value=mx*mx*(3-2*mx);
 coup*=Math.exp(-2.6*dt);zoom*=Math.exp(-3.4*dt);RG.coup=coup;G.t.value+=dt*AMP;G.e.value=en;G.k.value=kick;G.ph.value=ph;W.tv.value+=dt*AMP*(.25+1.5*en+1.2*kick*en+3*RG.montee);W.pt.value+=dt*(.12+.35*en);
 eclaire(dt);lasersScene(dt);
 // contre-jours forts, face retenue
 key.intensity=1.15+.35*kick*en;face.intensity=9+4*kick*en;rim.color.copy(C1.value).lerp(ROUGE,P0.lave);rimB.color.copy(C2.value).lerp(ROUGE,P0.lave*.5);rim.intensity=rim.intensity*1.5*(.55+.5*en+.55*kick)*(1-.6*P0.nuit);rimB.intensity=rimB.intensity*1.35*(.55+.5*en+.45*kick);
 if(mode!=='sort'&&mode!=='scene'){cam.position.z-=(.16*kick*en+.55*coup)*AMP+.9*RG.montee*AMP}
 const u=F0.uniforms;u.ab.value=(coup*1.1+RG.montee*.7+.10*kick*en*en)*AMP;u.zo.value=zoom*AMP;qe=va(qe,RG.echo?.55:coup>.25&&!calme?.3:0,5,dt);u.qe.value=qe;pE.uniforms.g.value=Math.exp(-dt*3.4);pE.uniforms.z.value=1-dt*.55;pE.uniforms.ro.value=dt*.05*sin(temps*.3);
 u.ka.value=RG.kaleido?1:0;u.kr.value+=dt*.12*AMP;noir=va(noir,RG.noir?1:0,RG.noir?9:14,dt);u.no.value=noir;u.ha.value=.95+.25*kick*en};

/* ---------- Les boutons s'effacent quand la souris ne bouge plus ---------- */
let der=performance.now(),cache=false;const bouge=()=>{der=performance.now();if(cache){cache=false;document.body.classList.remove('calme')}};for(const e of['pointermove','pointerdown','keydown','focusin'])addEventListener(e,bouge,{passive:true});
setInterval(()=>{if(!cache&&ecoute&&performance.now()-der>3500&&!document.querySelector('dialog[open]')){cache=true;document.body.classList.add('calme')}},500);
})();
