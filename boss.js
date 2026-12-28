const T=THREE, $=i=>document.getElementById(i), PI=Math.PI, {sin,cos,min,max,abs,random,floor}=Math;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches, AMP=calme?.2:1;
const V=(x,y,z)=>new T.Vector3(x,y,z), lerp=(a,b,k)=>a+(b-a)*k;
const S=(t,a,b)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k)};      // rampe douce de a à b
const E=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d));                                    // monte a-b, redescend c-d
const R=(a=1)=>(random()*2-1)*a;

/* ---------- Rendu, lumière, matières ---------- */
const ren=new T.WebGLRenderer({antialias:true});
ren.setPixelRatio(min(devicePixelRatio,2));ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(ren.domElement);
const sc=new T.Scene();sc.background=new T.Color('#0d0b1c');
const cam=new T.PerspectiveCamera(32,1,.1,80);
const key=new T.DirectionalLight('#ffe9d6',2.6);key.position.set(-3.2,5.2,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.03;{const c=key.shadow.camera;c.left=-4.5;c.right=4.5;c.top=4;c.bottom=-5;c.near=.5;c.far=24}
const rim=new T.DirectionalLight('#ff6a3d',.9);rim.position.set(6,2,-3.4);const rimB=new T.DirectionalLight('#4f7dff',5.5);rimB.position.set(-6,2.4,-3);
const face=new T.PointLight('#ffd2b8',26,14,1.7);face.position.set(.8,-1.5,5.4);sc.add(face,key,rim,rimB,new T.HemisphereLight('#8d86c9','#3a1826',.55));
// studio lumière invisible : c'est lui qui se reflète dans les lunettes, l'or et le nylon
{const st=new T.Scene();st.background=new T.Color('#07060f');const p=(c,k,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)};
 p('#fff1e0',9,5,3,-4,6,6);p('#ff5a28',9,2,8,8,1,-1);p('#3f6bff',9,2,8,-8,1,-1);p('#ffffff',5,.5,5,3.4,2,8);p('#6a4dff',1.6,14,2,0,-7,3);p('#ff8a5a',2,9,1.2,0,8,-4);const g=new T.PMREMGenerator(ren);sc.environment=g.fromScene(st,.03).texture;g.dispose()}
const STD=(o={})=>{const{gradientMap,...q}=o;return new T.MeshStandardMaterial({roughness:.5,...q})},deg=null;
let encre=false; // vrai pendant la construction du perso : ombre d'encre + liseré corail (droite) et bleu (gauche)
const U={r:{value:0},t:{value:0},h:{value:0}}; // rage, temps, poils hérissés
const POILS=`float fp=instanceMatrix[3][0]*7.+instanceMatrix[3][1]*5.;transformed.y*=1.+uH*(.5+.4*sin(fp*3.));transformed.x+=position.y*position.y*(.06+.1*uH)*sin(uT*(2.+7.*uH)+fp);`;
const GRAIN={peau:['float dt(vec3 p){return n3(p*27.)*.4+n3(p*6.)*.75;}',.46,.018,1.],nylon:['float dt(vec3 p){return n3(p*vec3(5.,9.,5.))*1.;}',.4,.04,.45],drap:['float dt(vec3 p){return sin(p.x*80.+p.z*60.)*sin(p.y*80.)*.05;}',.9,.03,.45],poil:['',.78,0.,.0],lisse:['',.42,0.,.45]};
const FR={j:{value:0},l:{value:0},c:{value:0},g:{value:0},b:{value:0}}; // visage : mâchoire, largeur, crocs, joues, sourcils
const RIG=`uniform float fj,fl,fc,fg,fb;void rig(inout vec3 p,inout vec3 n){float X=abs(p.x),av=smoothstep(.35,.8,p.z),h=mix(.014,.44,smoothstep(.27,.66,X)),wj=smoothstep(-.583+h,-.583-h,p.y)*smoothstep(-.55,.15,p.z);
 float lh=exp(-pow(X/.36,2.)*1.1)*av,up=exp(-pow((p.y+.5)/.13,2.))*lh*step(-.583,p.y),bas=exp(-pow((p.y+.67)/.12,2.))*lh*step(p.y,-.583);float cr=.55+.45*sin(X*9.);
 p.y+=fc*(.115*up*cr-.10*bas);p.z+=fc*(.03*up-.035*bas);float ail=exp(-pow((X-.17)/.1,2.)-pow((p.y+.2)/.12,2.))*av;p.y+=fc*.045*ail;p.x+=sign(p.x)*fc*.03*ail;
 float m=exp(-pow((p.y+.58)/.26,2.))*smoothstep(.45,.85,p.z);p.x*=1.+fl*m*.42;p.z-=fl*m*.05*X;p.y+=max(fl,0.)*.09*exp(-pow((X-.36)/.13,2.)-pow((p.y+.57)/.14,2.))*av;
 vec3 q=vec3(X,p.y,p.z)-vec3(.52,-.46,.66);float k=exp(-dot(q,q)/.075);p+=n*k*fg*.2;q=vec3(X,p.y,p.z)-vec3(.45,-.22,.78);p+=n*exp(-dot(q,q)/.05)*(max(fl,0.)*.06+fc*.07);
 float br=exp(-pow((p.y-.4)/.17,2.))*av;p.y+=br*(fb<0.?fb*.16*exp(-pow((X-.12)/.24,2.))-fb*.05*smoothstep(.35,.6,X):fb*.14);p.z+=br*max(-fb,0.)*.02*exp(-pow((X-.16)/.16,2.));
 float an=fj*wj,cs=cos(an),sn=sin(an);vec3 o=vec3(0.,-.05,-.15),d=p-o;p=o+vec3(d.x,d.y*cs-d.z*sn,d.y*sn+d.z*cs);n=vec3(n.x,n.y*cs-n.z*sn,n.y*sn+n.z*cs);}`;
const genre=(c,o)=>o.genre||(o.poil?'poil':c===PEAU?'peau':[VESTE,'#14141a','#1d1d25'].includes(c)?'nylon':[GRIS,'#25232e','#17161f','#23212c'].includes(c)?'drap':'lisse');
const GRIS='#24232d';
const mat=(c,o={})=>{if(!encre){const{ao:_x,...z}=o;return STD({color:c,...z})}const{poil,genre:_g,rig,ao:_a,...q}=o,ge=genre(c,o),[f,ru,am,lv0]=GRAIN[ge],lv=lv0.toFixed(2),m=STD({color:c,roughness:ru,...q});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uR:U.r,uT:U.t,uH:U.h,fj:FR.j,fl:FR.l,fc:FR.c,fg:FR.g,fb:FR.b});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPo;varying float vHt;uniform float uT,uH;attribute float ao;varying float vAo;'+(rig?RIG:'')).replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal);'+(rig?'vec3 pR=position;rig(pR,objectNormal);':'')).replace('#include <begin_vertex>','vec3 transformed=vec3(position);vPo=position;vHt=position.y;vAo=ao;'+(rig?'transformed=pR;':'')+(poil?POILS:''));
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vPo;varying float vHt,vAo;uniform float uR,uT;uniform mat3 normalMatrix;
 float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 ${f}`).replace('#include <color_fragment>','#include <color_fragment>\n float occ='+(o.ao?'vAo':'1.')+';diffuseColor.rgb*=mix(.35,1.,occ);'+(poil?'diffuseColor.rgb*=mix(.22,1.25,smoothstep(0.,.9,vHt));':'')).replace('#include <normal_fragment_maps>',f?`float d0=dt(vPo),ep=.012;vec3 gr=vec3(dt(vPo+vec3(ep,0.,0.)),dt(vPo+vec3(0.,ep,0.)),dt(vPo+vec3(0.,0.,ep)))-d0;normal=normalize(normal-normalMatrix*gr/ep*${am.toFixed(3)}*faceDirection);`:'').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=occ;reflectedLight.indirectSpecular*=occ*occ;').replace('#include <opaque_fragment>',`
 if(uR>.01&&${lv}>0.){vec3 lp=vPo*3.4+vec3(7.,3.,11.);float a1=n3(lp+n3(lp*2.1)*.7)+.05*n3(vPo*16.),fis=1.-smoothstep(.0,.045,abs(a1-.52)),zone=smoothstep(1.05-uR*1.1,1.2-uR*1.1,n3(vPo*1.7+5.));
  float puls=.75+.25*sin(uT*9.+vPo.y*5.);outgoingLight*=1.-.6*(1.-smoothstep(.03,.12,abs(a1-.52)))*zone*uR;outgoingLight+=${lv}*uR*(fis*zone*puls*vec3(5.,.9,.08)+(1.-smoothstep(.0,.16,abs(a1-.52)))*zone*vec3(.7,.06,.0));}
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>ge+(poil?'p':'')+(rig?'r':'')+(o.ao?'a':'');return m};
const trait=(e,poil)=>{const m=new T.MeshBasicMaterial({color:'#1a0f1f',side:T.BackSide});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uH=U.h;s.vertexShader=(poil?'uniform float uT,uH;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${e.toFixed(4)};`+(poil?POILS:''))};m.customProgramCacheKey=()=>'t'+e.toFixed(4)+(poil?'p':'');return m};
const traits={};
// ajoute une forme avec son contour noir (o.t = épaisseur, 0 = sans)
function add(p,geo,m,pos=[0,0,0],o={}){
  const me=new T.Mesh(geo,typeof m==='string'?mat(m):m);me.position.set(...pos);
  if(o.r)me.rotation.set(...o.r);if(o.s)me.scale.set(...o.s);
  me.castShadow=me.receiveShadow=encre&&!me.material.isMeshBasicMaterial;
  p.add(me);return me}
const lisB=(s,K)=>new K(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
function sculpte(n,miroir){const d=SCULPT[n],q=lisB(d.p,Uint16Array),m=lisB(d.n,Int8Array),a=lisB(d.a,Uint8Array),t=lisB(d.t,Uint16Array).slice(),N=a.length,P3=new Float32Array(N*3),N3=new Float32Array(N*3),A=new Float32Array(N);
 for(let i=0;i<N;i++){for(let k=0;k<3;k++){P3[i*3+k]=d.lo[k]+q[i*3+k]/65535*(d.hi[k]-d.lo[k]);N3[i*3+k]=m[i*3+k]/127}if(miroir){P3[i*3]*=-1;N3[i*3]*=-1}A[i]=a[i]/255}
 if(miroir)for(let i=0;i<t.length;i+=3){const x=t[i];t[i]=t[i+1];t[i+1]=x}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P3,3));g.setAttribute('normal',new T.BufferAttribute(N3,3));g.setAttribute('ao',new T.BufferAttribute(A,1));g.setIndex(new T.BufferAttribute(t,1));return g}
const boule=(r,a=32,b=24)=>new T.SphereGeometry(r,a,b);
function seg(p,a,b,r,m,t){const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CapsuleGeometry(r,d.length(),6,14);
  const me=add(p,g,m,A.clone().add(B).multiplyScalar(.5).toArray(),{t});me.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return me}
function toile(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const lueurTex=toile(128,128,g=>{const d=g.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,'#fff');d.addColorStop(.18,'#ffffffb0');d.addColorStop(.5,'#ffffff30');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,128,128)});
const lueur=(p,c,s,pos)=>{const q=new T.Sprite(new T.SpriteMaterial({map:lueurTex,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));q.scale.setScalar(s);q.position.set(...pos);p.add(q);return q};

/* ---------- Scène : écran LED, cabine, foule ---------- */
const led=new T.Mesh(new T.PlaneGeometry(46,30),new T.ShaderMaterial({uniforms:{t:{value:0},b:{value:0},f:{value:0},w:{value:99},wc:{value:new T.Vector3(1,.4,.2)},r:{value:0},n:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float t,b,f,w,r,n;uniform vec3 wc;void main(){
  vec2 c=(floor(u*7.)+.5)/7.;float R=length(c),a=atan(c.y,c.x);
  float ray=smoothstep(-.15,.15,sin(a*9.+t*(.35+f*1.3)+R*(.16*f+.5*r)));
  float ring=smoothstep(.75,1.,sin(R*1.5-t*(1.5+f*3.+r*2.)));
  vec3 plum=vec3(.035,.025,.10),rose=vec3(.40,.07,.05),lime=vec3(.10,.22,.95);
  vec3 col=mix(plum,mix(rose,rose*.8+lime*.12,f),ray*(.55+.25*b));
  col+=mix(rose,lime,f)*ring*(.16+.3*f);
  float ond=smoothstep(2.6,.0,abs(R-w))*smoothstep(26.,8.,w);col+=wc*ond*.85;col=mix(col,col.bgr*vec3(.9,.5,.8)+wc*.06,smoothstep(w,w-1.5,R)*.0);
  col=mix(col,vec3(.05,.0,.01)+vec3(.95,.10,.02)*(ray*.75+ring*.5)*(1.15-smoothstep(1.,13.,R)*.6),r);
  col*=1.1-smoothstep(3.,15.,R)*.75;col*=1.-.88*n;
  float d=length(fract(u*7.)-.5);col*=.45+.75*smoothstep(.5,.28,d);
  gl_FragColor=vec4(pow(col,vec3(.72)),1.);}`}));
led.position.set(0,1,-9);sc.add(led);
const faisceaux=[-7,-4.4,4.4,7].map((x,i)=>{const g=new T.ConeGeometry(1.1,16,20,1,true);g.translate(0,-8,0);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:i%2?'#5c85ff':'#ff5c33',transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.position.set(x,8,-5);sc.add(m);return m});
const cabine=new T.Group();cabine.position.set(0,-2.35,1.2);sc.add(cabine);
add(cabine,new T.BoxGeometry(5.6,1.5,1),'#1d1a35',[0,-.45,0]);
add(cabine,new T.PlaneGeometry(2.7,.54),new T.MeshBasicMaterial({map:toile(1024,204,(g,w,h)=>{g.fillStyle='#150F1A';g.fillRect(0,0,w,h);g.fillStyle='#ff6a3d';g.font='700 170px "Space Grotesk",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ROSSI*',w/2,h/2+10);g.fillStyle='#150F1A';for(let y=0;y<h;y+=7)g.fillRect(0,y,w,2)})}),[0,-.03,.53],{t:0});
const platines=[-1.75,1.75].map(x=>{add(cabine,new T.CylinderGeometry(.62,.62,.12,36),'#2c2850',[x,.36,0]);return add(cabine,new T.CylinderGeometry(.5,.5,.06,36),STD({gradientMap:deg,map:toile(128,128,g=>{g.fillStyle='#0c0810';g.fillRect(0,0,128,128);g.fillStyle='#ff6a3d';g.beginPath();g.arc(64,64,22,0,7);g.fill();g.fillStyle='#F5F3F7';g.fillRect(62,4,5,34)})}),[x,.46,0],{t:0})});
function foule(y,z,c,n,larg){const m=new T.Mesh(new T.PlaneGeometry(larg,3.4),new T.MeshBasicMaterial({transparent:true,map:toile(2048,400,(g,w,h)=>{g.fillStyle=g.strokeStyle=c;g.lineCap='round';
 for(let i=0;i<n;i++){const x=(i+.5+R(.25))*w/n,s=34+random()*10,y=h*.5+R(26);g.beginPath();g.arc(x,y,s*.72,0,7);g.fill();g.beginPath();g.ellipse(x,y+s*2.5,s*1.35,s*1.9,0,0,7);g.fill();
  if(random()<.62){const k=random()<.5?-1:1;g.lineWidth=s*.52;g.beginPath();g.moveTo(x+k*s,y+s*1.4);g.lineTo(x+k*s*1.5,y-s*.3);g.lineTo(x+k*s*(1+random()*.6),y-s*2.3);g.stroke();g.lineWidth=s*.24;for(const d of[-.34,0,.34]){g.beginPath();g.moveTo(x+k*s*1.3,y-s*2.3);g.lineTo(x+k*s*1.3+d*s,y-s*3);g.stroke()}}}
 g.fillRect(0,h*.82,w,h)})}));m.position.set(0,y,z);m.userData.y=y;sc.add(m);m.renderOrder=20;return m}
const foules=[foule(-3.3,2.3,'#17142e',17,14),foule(-3.1,3.0,'#080712',11,11)];

/* ---------- La mascotte ---------- */
const M=new T.Group();sc.add(M);
encre=true;
const PEAU='#211f3d',POIL='#7a5f38',VESTE='#15151b',F1='#46424f',F2='#26242f';
// fourrure : couronne de petits cônes le long d'un cercle
const MECHE=new T.ConeGeometry(.026,1,4,3);MECHE.translate(0,.5,0);{const p=MECHE.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+p.getY(i)**2*.16)}
const poils=(p,l,cols,ep=1,ombre=false)=>{const a=new T.InstancedMesh(MECHE,mat('#fff',{poil:1}),l.length),o=new T.Object3D(),k=new T.Color();l.forEach(([q,d,L],i)=>{o.position.set(...q);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.rotateY(random()*6.3);const w=ep*(.7+random()*.7);o.scale.set(w,L,w);o.updateMatrix();a.setMatrixAt(i,o.matrix);a.setColorAt(i,k.set(cols[floor(random()*cols.length)]).multiplyScalar(.75+random()*.5))});a.castShadow=ombre;a.receiveShadow=true;p.add(a);return a};
function fourrure(p,n,rx,ry,L,pt,dens=20){const l=[];for(let i=0;i<n*dens;i++){const an=(i+random())/(n*dens)*PI*2,d=V(cos(an),sin(an),0),q=pt(d,an),t=random(),r=1.03-.12*t;l.push([[q[0]*r+R(.02),q[1]*r+R(.02),q[2]-.08+.2*t+R(.03)],V(d.x*rx+R(.3),d.y*ry+R(.3),.1+1.15*t+R(.25)),L*(.6+random()*.75)*(1-.25*t)])}return poils(p,l,[F1,F2,'#6b6377','#33303c','#1c1a24'],1.15)}
// manteau effiloché qui flotte derrière
const lambeaux=[];for(let i=0;i<11;i++){const k=i/10*2-1,g=new T.ConeGeometry(.34,2.6+random()*.9,5);g.translate(0,1.3,0);const o=new T.Group();o.position.set(k*1.35,-2.5,-.9);add(o,g,'#14141a',[0,0,0],{s:[1,1,.3]});o.userData={z:-k*1.25,k:random()*6};M.add(o);lambeaux.push(o)}
add(M,sculpte('buste'),mat(VESTE,{ao:1}));seg(M,[0,-2.1,0],[0,-1.42,-.2],.5,PEAU);
{const c=new T.Group();c.position.set(0,-1.62,.1);c.rotation.x=-PI/2+.35;M.add(c);fourrure(c,30,1,1,.5,d=>[d.x*.92,d.y*.72,0])}
const H=new T.Group();H.position.y=-1.05;M.add(H);const F=new T.Group();F.position.y=1.05;H.add(F);
{ // visage sculpté, déformé par la carte graphique (mâchoire, lèvres, joues, sourcils)
 const g=sculpte('tete'),p=g.attributes.position,col=new Float32Array(p.count*3),a=new T.Color(PEAU),b=new T.Color('#0e0c1c'),l=new T.Color('#4a2337'),n=new T.Color('#352747'),i0=new T.Color('#2a0713'),c=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=abs(x),bo=Math.hypot(x/.4,(y+.585)/.17);c.copy(a);
  const jo=-.36-.42*(1-min(1,X/.75))*.4+.34*S(X,.68,.95);c.lerp(b,.8*S(jo-y,-.04,.12)*S(z,-.4,0)*S(bo,.95,1.25));c.lerp(n,.7*Math.exp(-((x/.2)**2)-(((y+.14)/.17)**2))*S(z,.9,1.1));c.lerp(l,.85*S(1.02-Math.hypot(x/.37,(y+.58)/.112),0,.22)*S(z,.85,1));c.lerp(i0,S(.99-z-X*X*.9,.03,.12)*S(.12-abs(y+.585),0,.06)*S(.36-X,0,.05));c.toArray(col,i*3)}
 g.setAttribute('color',new T.BufferAttribute(col,3));add(F,g,mat('#fff',{vertexColors:true,ao:1,rig:1,genre:'peau'}))}
const joues=[];
// dents, gencives, langue ; le bas suit la mâchoire
const mach=new T.Group();mach.position.set(0,-.05,-.15);F.add(mach);{const D=STD({color:'#f3ead2',roughness:.22}),OR=STD({color:'#ffb52e',roughness:.2,metalness:1}),GE=STD({color:'#5a1428',roughness:.35}),arc=(a,rx,rz)=>[sin(a)*rx,cos(a)*rz];
 for(const h of[1,-1]){const g=h>0?F:mach,oy=h>0?0:.05,oz=h>0?0:.15,n=h>0?10:10,rx=h>0?.285:.265,z0=h>0?.7:.69;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.27,[x,z]=arc(a,rx,.275),ca=i===2||i===n-3,l=h>0?(ca?.15:.115):(ca?.12:.095),w=(abs(i-(n-1)/2)<1?.04:.034);
   const q=add(g,new T.CapsuleGeometry(w,l,5,10),ca?OR:D,[x,(h>0?-.505-(ca?.022:0):-.655+(ca?.015:0))+oy,z0+z+oz],{r:[0,a,0],s:[1,1,.62]});if(ca)q.scale.x=.9}
  const gu=add(g,new T.TorusGeometry(h>0?.27:.225,.05,10,30,PI*.95),GE,[0,(h>0?-.435:-.715)+oy,z0+oz],{r:[PI/2,0,PI*.025]});gu.scale.set(1.03,.96,1)}
 const la=add(mach,boule(.2,24,18),STD({color:'#a8364f',roughness:.32}),[0,-.67+.05,.6+.15],{s:[.95,.3,1.2]});la.rotation.x=-.12}
// moustache et barbe, poil par poil
{const l=[],m=[];for(let i=0;i<520;i++){const s=i%2?1:-1,t=random(),x=.02+t*.33;l.push([[s*x,-.385-.05*t*t+R(.022),1.105-.42*x*x-.25*t*t*.2+R(.012)],V(s*(.5+.9*t),-.55-.1*t+R(.2),.35+R(.2)),.12+.07*random()])}poils(F,l,[POIL,'#a3814d','#5c4526','#c79b58'],.62,true);
 const g=SCULPT.tete,q=lisB(g.p,Uint16Array),n=lisB(g.n,Int8Array),N=q.length/3;for(let k=0;k<9000&&m.length<1500;k++){const i=floor(random()*N),v=[0,1,2].map(a=>g.lo[a]+q[i*3+a]/65535*(g.hi[a]-g.lo[a])),[x,y,z]=v,X=abs(x);if(z<-.1||y>-.42+.3*S(X,.6,.95)-.0||Math.hypot(x/.42,(y+.585)/.19)<1.05||y>-.72&&X<.42||y<-1.16)continue;
  m.push([[x,y+.05,z+.15],V(n[i*3]/127*.7+R(.25),n[i*3+1]/127*.6-.75,n[i*3+2]/127*.8+R(.25)),.07+.08*random()])}poils(mach,m,['#0d0b16','#1a1626','#2b2436','#3a2f33'],.55)}
// yeux
const blanc=[],pupilles=[],paupieres=[],regards=[];
for(const s of[-1,1]){const o=new T.Group();o.visible=false;o.position.set(s*.38,.16,.74);F.add(o);
 blanc.push(add(o,boule(.27),STD({color:'#fff',gradientMap:deg}),[0,0,0],{t:.015}));
 const re=new T.Group();o.add(re);regards.push(re);pupilles.push(add(re,boule(.12),new T.MeshBasicMaterial({color:'#2a1710'}),[0,0,.19],{t:0}));
 add(re,boule(.035,12,8),new T.MeshBasicMaterial({color:'#fff'}),[.04,.05,.262],{t:0});
 paupieres.push(add(o,new T.SphereGeometry(.318,28,14,0,PI*2,0,PI/2),mat('#dd9c7c',{side:T.DoubleSide}),[0,0,0],{t:0}))}
const sourcils=[-1,1].map(s=>{const g=new T.Group(),l=[];F.add(g);for(let i=0;i<150;i++){const t=random();l.push([[s*(.16+t*.42),-.03+.05*sin(t*2.6)+R(.028),.62-.3*t*t+R(.02)-.5],V(s*(.9+R(.3)),.35-.5*t+R(.2),.35),.09+.05*random()])}poils(g,l,[POIL,'#5c4526','#a3814d'],.6);g.position.z=.98;return g});
// lunettes fines, verres allumés
const verres=[],REGARD=new T.Vector2();
{const rr=(q,w,h,r)=>{q.moveTo(-w+r,-h);q.lineTo(w-r,-h);q.quadraticCurveTo(w,-h,w,-h+r);q.lineTo(w,h-r);q.quadraticCurveTo(w,h,w-r,h);q.lineTo(-w+r,h);q.quadraticCurveTo(-w,h,-w,h-r);q.lineTo(-w,-h+r);q.quadraticCurveTo(-w,-h,-w+r,-h);return q};
 for(const s of[-1,1]){const f=rr(new T.Shape(),.37,.31,.13);f.holes.push(rr(new T.Path(),.335,.275,.115));
  add(F,new T.ExtrudeGeometry(f,{depth:.06,bevelSize:.018,bevelThickness:.02,bevelSegments:4}),STD({color:'#f4f1ea',roughness:.16}),[s*.42,.15,1.08],{t:.014});
  add(F,new T.ShapeGeometry(rr(new T.Shape(),.34,.28,.12)),new T.MeshBasicMaterial({color:'#0b0912'}),[s*.42,.15,1.095],{t:0});
  {const v=add(F,new T.ShapeGeometry(rr(new T.Shape(),.31,.25,.1)),new T.ShaderMaterial({uniforms:{a:{value:0},o:{value:1},s:{value:s},g:{value:REGARD},c:{value:new T.Vector3(1,1,.9)},t:U.t},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 u;uniform float a,o,s,t;uniform vec2 g;uniform vec3 c;void main(){float x=u.x*s/.31,top=mix(-.25,.25,o)+a*(.2*x-.12),bot=-.25+a*.07*(1.-x*x)+(1.-o)*.05;
    vec2 q0=(floor(u*62.)+.5)/62.,cell=fract(u*62.)-.5;float led=smoothstep(.5,.3,max(abs(cell.x),abs(cell.y)));
    float m=smoothstep(0.,.02,top-q0.y)*smoothstep(0.,.02,q0.y-bot);vec2 p=q0-g*vec2(.13,.1);float r=length(p),ir=smoothstep(.155,.14,r)*(1.-smoothstep(.062,.05,r)),pu=smoothstep(.062,.05,r),re=smoothstep(.028,.018,length(p-vec2(-.045,.05)));
    vec3 fond=c*(.34+.2*smoothstep(.34,.1,r)),iris=mix(c*1.15,vec3(1.,.98,.9),.35+.3*sin(atan(p.y,p.x)*14.)),q=mix(fond,iris*1.25,ir);q=mix(q,vec3(.02,.01,.03)+a*c*.9*smoothstep(.05,.0,r),pu);q=mix(q,vec3(1.),re);
    gl_FragColor=vec4(q*m*mix(.42,1.,led),1.);}`}),[s*.42,.15,1.115],{t:0});v.userData={s,l:lueur(F,'#ffdca0',1.1,[s*.42,.15,1.16])};verres.push(v);const gl=add(F,new T.ShapeGeometry(rr(new T.Shape(),.335,.275,.12)),new T.MeshPhysicalMaterial({color:'#000',roughness:.04,transparent:true,opacity:.07,envMapIntensity:4,clearcoat:1,depthWrite:false}),[s*.42,.15,1.15]);gl.renderOrder=3;gl.castShadow=false}
  seg(F,[s*.8,.24,1.08],[s*1.02,.16,.1],.03,'#aab2c6',.01)}
 seg(F,[-.09,.24,1.13],[.09,.24,1.13],.026,'#dfe6f5',.01)}
// bouche : anneau, fond, dents, langue ; la forme change avec l'échelle
const bouche=new T.Group();bouche.position.set(0,-.57,.97);bouche.rotation.x=.12;F.add(bouche);
const plat=c=>new T.MeshBasicMaterial({color:c}),part=(a,b)=>{const s=new T.Shape();s.absarc(0,0,.98,a,b,false);return new T.ShapeGeometry(s,24)};
add(bouche,new T.CircleGeometry(1.0,40),plat('#1a0f1f'),[0,0,-.012],{t:0,s:[1.2,1.3,1]});add(bouche,new T.CircleGeometry(1,40),plat('#4b4480'),[0,0,-.006],{t:0,s:[1.12,1.2,1]});add(bouche,new T.CircleGeometry(1,40),plat('#3a0d1c'),[0,0,0],{t:0});
const dents=add(bouche,part(.5,PI-.5),plat('#fff'),[0,0,.004],{t:0}),langue=add(bouche,part(PI+.55,2*PI-.55),plat('#ff6f8f'),[0,0,.004],{t:0});
const crocs=[-1,1].map(s=>{const q=new T.Shape();q.moveTo(-.15,.0);q.lineTo(.15,.0);q.lineTo(0,-.52);return add(bouche,new T.ShapeGeometry(q),plat('#ffc53a'),[s*.5,.66,.008],{t:0})});
// casquette plate
const cq=new T.Group();cq.position.set(0,.52,-.03);F.add(cq);
add(cq,new T.SphereGeometry(1.09,48,20,0,PI*2,0,PI/2),mat(GRIS,{side:T.DoubleSide}),[0,0,0],{s:[1,.92,1.04]});
add(cq,new T.CylinderGeometry(1.095,1.095,.14,48,1,true),'#25232e',[0,.04,0],{s:[1,1,1.04],t:.018});
{const v=new T.Shape();v.moveTo(-1.08,0);v.bezierCurveTo(-1.2,1.0,-.75,1.42,0,1.45);v.bezierCurveTo(.75,1.42,1.2,1.0,1.08,0);v.quadraticCurveTo(0,.85,-1.08,0);
 const g=new T.ExtrudeGeometry(v,{depth:.05,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:70});g.rotateX(PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.1*p.getX(i)**2);g.computeVertexNormals();
 encre=false;add(cq,g,'#17161f',[0,.06,.42],{r:[-.1,0,0]});encre=true}
add(cq,boule(.08),'#23212c',[0,1.01,0]);
add(cq,new T.SphereGeometry(1.1,24,16,PI/2-.42,.84,.72,.62),new T.MeshBasicMaterial({transparent:true,map:toile(256,200,(g,w,h)=>{g.font='700 190px "Space Grotesk",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=18;g.strokeStyle='#1a0f1f';g.strokeText('R*',w/2,h/2+10);g.fillStyle='#fffbe6';g.fillText('R*',w/2,h/2+10)})}),[0,0,0],{s:[1,.92,1.04],t:0});

// capuche ouverte, bordée de fourrure
{const cap=new T.Group();cap.position.set(0,.2,-.12);cap.scale.set(1,1.19,1);F.add(cap);const o=.98,q=1.42;
 const g=new T.SphereGeometry(q,56,32,0,PI*2,o,PI-o);g.rotateX(PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);if(y>0&&z<.3)p.setY(i,y*(1+.13*S(y,.4,1.4)*S(-z,-.3,1)))}g.computeVertexNormals();
 add(cap,g,mat('#15151b',{side:T.DoubleSide}),[0,0,0],{t:.026});
 const b=new T.Group();b.position.z=q*cos(o);cap.add(b);fourrure(b,64,1,1,.4,d=>[d.x*q*sin(o),d.y*q*sin(o),0])}

/* ---------- Mains et accessoires. Origine = bout en bouche, +Y = vers l'autre bout ---------- */
const GEO={poing1:sculpte('poing'),'poing-1':sculpte('poing',1),ouverte1:sculpte('ouverte'),'ouverte-1':sculpte('ouverte',1)};
function main(p,cote,court){const g=new T.Group();p.add(g);const k=cote;
 add(g,GEO['poing'+k],mat(PEAU,{ao:1}));
 if(court)return g;seg(g,[k*.4,-.55,-.2],[k*.8,-1.6,-.5],.17,PEAU);seg(g,[k*.62,-1.15,-.36],[k*1.4,-3.4,-.9],.3,VESTE);return g}
function mainOuverte(p,k){const g=new T.Group();p.add(g);add(g,GEO['ouverte'+k],mat(PEAU,{ao:1}));
 [[-.0,.0,-.3,.44],[.18,.07,-.1,.6],[.37,.07,.12,.57],[.53,-.03,.34,.43]].forEach(([x,y,a,l])=>{const q=add(g,new T.ConeGeometry(.045,.17,10),STD({color:'#e9dfc8',roughness:.25}),[k*(x+a*.735),y+l*.95+.02,.37]);q.quaternion.setFromUnitVectors(V(0,1,0),V(k*a*.2,.75,.65).normalize());q.translateY(.03)});return g}
const oriente=(o,d)=>{const y=d.clone().normalize(),z=V(0,0,1);z.addScaledVector(y,-z.dot(y)).normalize();o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))};
const cyl=(a,b,h)=>{const g=new T.CylinderGeometry(b,a,h,24);g.translate(0,h/2,0);return g};
encre=false;
// joint
const joint=new T.Group();sc.add(joint);
add(joint,cyl(.058,.066,.26),'#d9b98a',[0,0,0],{t:.013});for(const y of[.08,.15,.22])add(joint,new T.TorusGeometry(.063,.006,6,20),'#a77b45',[0,y,0],{r:[PI/2,0,0],t:0});
const papier=add(joint,cyl(.066,.115,1),'#fbf5e6',[0,.26,0],{t:.013});const bout=new T.Group();joint.add(bout);
add(bout,boule(.112),'#6d6470',[0,0,0],{s:[1,.7,1],t:.012});const braise=add(bout,boule(.1),new T.MeshBasicMaterial({color:'#ff6a1a'}),[0,.035,0],{s:[1,.75,1],t:0}),braiseL=lueur(bout,'#ff7a2a',1,[0,.06,0]);
// briquet
const briquet=new T.Group();sc.add(briquet);
{const c=add(briquet,new T.CapsuleGeometry(.17,.52,8,24),'#ff5c33',[0,-.62,0],{s:[1,1,.65]});c.renderOrder=0;
 add(briquet,new T.CylinderGeometry(.165,.165,.2,24),'#d8dbe3',[0,-.24,0],{s:[1,1,.68]});add(briquet,new T.BoxGeometry(.13,.07,.16),'#3f66ff',[.09,-.1,0],{t:.014})}
const molette=add(briquet,new T.CylinderGeometry(.075,.075,.12,10),'#55505e',[-.02,-.1,0],{r:[PI/2,0,0],t:.014});
const flamme=new T.Group();flamme.position.set(-.08,-.06,0);briquet.add(flamme);
for(const[c,s]of[['#ff7a1f',1],['#ffd23f',.68],['#fff',.36]]){const g=new T.LatheGeometry([[0,0],[.075,.06],[.1,.15],[.075,.28],[.03,.42],[0,.52]].map(p=>new T.Vector2(...p)),20);add(flamme,g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.95}),[0,.01,0],{s:[s,s,s],t:0}).renderOrder=5+(1-s)*5}
const flammeL=lueur(flamme,'#ff8a2a',2.2,[0,.2,0]);
const etincelle=lueur(briquet,'#ffe9a0',1.1,[-.06,-.02,.05]);
{encre=true;const g=main(briquet,1);encre=false;g.position.set(-.12,-.5,.12)}
// puff
const puff=new T.Group();sc.add(puff);
{const bo=(w,h,d,r)=>{const s=new T.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,PI/2);s.absarc(-x,y,r,PI/2,PI);s.absarc(-x,-y,r,PI,PI*1.5);s.absarc(x,-y,r,PI*1.5,PI*2);const g=new T.ExtrudeGeometry(s,{depth:d,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2);return g};
 add(puff,bo(.22,.3,.1,.08),'#1d141f',[0,.13,0],{t:.014});add(puff,bo(.62,1.2,.2,.14),'#8e1230',[0,.86,0]);
 add(puff,new T.PlaneGeometry(.6,1.16),new T.MeshBasicMaterial({transparent:true,map:toile(320,620,(g,w,h)=>{g.translate(w,h);g.rotate(PI);
  g.beginPath();g.roundRect(4,4,w-8,h-8,70);g.clip();const d=g.createLinearGradient(0,0,w,h);d.addColorStop(0,'#3a140f');d.addColorStop(.45,'#8e1230');d.addColorStop(1,'#ff3d6e');g.fillStyle=d;g.fillRect(0,0,w,h);
  g.fillStyle='#ffffff30';for(let i=0;i<26;i++){g.beginPath();g.arc(random()*w,random()*h,4+random()*11,0,7);g.fill()}
  g.fillStyle='#120a14';g.beginPath();g.roundRect(46,48,w-92,92,24);g.fill();g.fillStyle='#C6FF4D';g.font='700 58px "Space Grotesk",Arial,sans-serif';g.textAlign='center';g.fillText('93 %',w/2,115);
  g.strokeStyle='#C6FF4D';g.lineWidth=9;g.beginPath();g.moveTo(116,268);g.quadraticCurveTo(130,195,192,180);g.quadraticCurveTo(200,220,208,262);g.stroke();
  for(const[x,y]of[[112,302],[208,298]]){g.fillStyle='#ff2450';g.beginPath();g.arc(x,y,42,0,7);g.fill();g.fillStyle='#ffffffb0';g.beginPath();g.ellipse(x-14,y-15,9,13,.6,0,7);g.fill()}
  g.fillStyle='#fff';g.font='700 82px "Space Grotesk",Arial,sans-serif';g.fillText('COLA',w/2,440);g.font='700 64px "Space Grotesk",Arial,sans-serif';g.fillText('CERISE',w/2,512)})}),[0,.86,.136],{t:0})}
const diode=add(puff,new T.CapsuleGeometry(.03,.3,4,10),new T.MeshBasicMaterial({color:'#fff'}),[0,1.38,.14],{r:[0,0,PI/2],t:0}),diodeL=lueur(puff,'#ff3d6e',1.2,[0,1.4,.16]);
encre=true;const mainP=main(sc,1),mainJ=main(sc,1),mainV=main(sc,1);encre=false;
// vodka
const vodka=new T.Group();sc.add(vodka);
const profil=k=>new T.LatheGeometry([[.001,0],[.1,0],[.1,.42],[.16,.56],[.31,.74],[.33,.86],[.33,1.95],[.29,2.02],[.001,2.02]].map(([x,y])=>new T.Vector2(x*k,y*(.98+.02*k))),32);
const liquide=new T.Mesh(profil(.88),new T.MeshBasicMaterial({color:'#cfeaff',transparent:true,opacity:.45,depthWrite:false}));vodka.add(liquide);
add(vodka,profil(1),STD({color:'#dff3ff',gradientMap:deg,transparent:true,opacity:.38,depthWrite:false}));
add(vodka,new T.CylinderGeometry(.115,.115,.07,24),'#e02a3c',[0,.06,0],{t:.012});
{const g=new T.CylinderGeometry(.34,.34,.86,32,1,true,-1.35,2.7);add(vodka,g,new T.MeshBasicMaterial({map:toile(560,360,(g,w,h)=>{g.translate(w,h);g.rotate(PI);g.fillStyle='#fdfbff';g.fillRect(0,0,w,h);g.fillStyle='#e02a3c';g.fillRect(0,0,w,64);g.fillRect(0,h-50,w,50);g.fillStyle='#16306e';g.font='700 128px "Space Grotesk",Arial,sans-serif';g.textAlign='center';g.fillText('VODKA',w/2,212);g.font='700 52px "Space Grotesk",Arial,sans-serif';g.fillText('40 % vol',w/2,284)})}),[0,1.38,0],{t:0})}

/* ---------- Lasers, attachés aux yeux ---------- */
const lasers=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.42,.15,1.16);F.add(g);
 const ray=(r0,r1,c,o)=>{const q=new T.CylinderGeometry(r1,r0,26,16,1,true);q.translate(0,13,0);q.rotateX(PI/2);const m=new T.Mesh(q,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.renderOrder=30;return m};
 const C=s>0?['#c22a08','#ff5c33']:['#1f3fd8','#5c85ff'];const gros=new T.Group();gros.add(ray(.25,.7,C[0],.42),ray(.14,.4,C[1],.8),ray(.05,.14,'#fffbe6',1));g.add(gros);
 const fins=[];for(let i=0;i<5;i++){const f=ray(.018,.05,i%2?'#fffbe6':C[1],.8);g.add(f);fins.push(f)}
 const l=lueur(g,C[1],2.4,[0,0,.1]),l2=lueur(g,'#ffffff',1,[0,0,.12]);l.renderOrder=l2.renderOrder=31;return{g,gros,fins,l,l2,s}});

/* ---------- Fumée ---------- */
const N=1100,fu=Array.from({length:N},()=>({v:0,d:1,p:V(0,0,0),q:V(0,0,0)}));let fi=0;
const fg=new T.BufferGeometry(),aP=new Float32Array(N*3),aD=new Float32Array(N*4),aC=new Float32Array(N*3);
fg.setAttribute('position',new T.BufferAttribute(aP,3));fg.setAttribute('d',new T.BufferAttribute(aD,4));fg.setAttribute('c',new T.BufferAttribute(aC,3));
const fumeeTex=toile(256,256,g=>{for(let i=0;i<46;i++){const a=random()*7,r=random()*62,x=128+cos(a)*r,y=128+sin(a)*r,s=24+random()*40,d=g.createRadialGradient(x-s*.2,y-s*.25,0,x,y,s);d.addColorStop(0,'#ffffff48');d.addColorStop(.6,'#ffffff24');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,256,256)}});
const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:fumeeTex},h:{value:800}},
 vertexShader:'attribute vec4 d;attribute vec3 c;varying vec4 D;varying vec3 C;uniform float h;void main(){D=d;C=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(900.,d.x*h/max(.4,-p.z));gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec4 D;varying vec3 C;uniform sampler2D m;void main(){vec2 u=gl_PointCoord-.5;float a=D.z,s=sin(a),k=cos(a);u=mat2(k,-s,s,k)*u;if(max(abs(u.x),abs(u.y))>.5)discard;float t=texture2D(m,u+.5).a;gl_FragColor=vec4(C*(.55+.62*t-.18*gl_PointCoord.y),t*D.y);}'});
const fumee=new T.Points(fg,fm);fumee.frustumCulled=false;fumee.renderOrder=15;sc.add(fumee);
const cols={gris:[.93,.89,.96],rose:[1,.8,.88],lime:[1,.72,.58]};
function bouffe(n,p,dir,o){if(P.cuisson)return;for(let i=0;i<n;i++){const f=fu[fi=(fi+1)%N];f.v=f.d=o.vie*(.7+random()*.6);f.p.copy(p).add(V(R(o.e*.3),R(o.e*.3),R(o.e*.3)));f.q.copy(dir).multiplyScalar(o.vit*(.55+random()*.7)).add(V(R(o.e),R(o.e),R(o.e)));f.s0=o.t;f.s1=o.g*(.7+random()*.6);f.a=o.a;f.r=random()*7;f.w=R(.7);f.c=cols[o.c||'gris'];f.up=o.up??.35}}
function majFumee(dt){for(let i=0;i<N;i++){const f=fu[i];if(f.v>0){f.v-=dt;const k=1-max(0,f.v)/f.d;f.q.multiplyScalar(Math.exp(-1.7*dt));f.q.y+=f.up*dt;f.q.x+=sin(temps*1.3+i)*.12*dt;f.p.addScaledVector(f.q,dt);f.r+=f.w*dt;f.p.toArray(aP,i*3);aD[i*4]=f.s0+(f.s1-f.s0)*Math.sqrt(k);aD[i*4+1]=f.a*min(1,k*9)*(1-k)**1.1;aD[i*4+2]=f.r;aC.set(f.c,i*3)}else aD[i*4]=aD[i*4+1]=0}
 fg.attributes.position.needsUpdate=fg.attributes.d.needsUpdate=fg.attributes.c.needsUpdate=true}

/* ---------- Son : tout est synthétisé ---------- */
let ac,sortie,bruits,oreille,debut=0,zik,filtre,bruit,sonOn=false,prochain=0,pas=0;
const BPM=138,BT=60/BPM;
function initSon(){ac=new(window.AudioContext||window.webkitAudioContext)();const co=ac.createDynamicsCompressor();sortie=ac.createGain();sortie.gain.value=.8;sortie.connect(co).connect(ac.destination);bruits=ac.createGain();bruits.connect(sortie);oreille=ac.createAnalyser();oreille.fftSize=2048;oreille.smoothingTimeConstant=.3;oreille.minDecibels=-80;oreille.maxDecibels=-14;
 filtre=ac.createBiquadFilter();filtre.type='lowpass';filtre.frequency.value=700;zik=ac.createGain();zik.gain.value=.5;zik.connect(filtre).connect(sortie);
 bruit=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()}
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function osc(ty,f0,f1,d,v,o={}){if(!sonOn)return;const t=o.t??ac.currentTime,q=ac.createOscillator(),g=ac.createGain();q.type=ty;q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,o.a??.004,v,d);q.connect(g).connect(o.o||bruits);q.start(t);q.stop(t+d+.02)}
function souffle(ty,f0,f1,d,v,o={}){if(!sonOn)return;const t=o.t??ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bruit;s.loop=true;b.type=ty;b.Q.value=o.q??1;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,o.a??.004,v,d);s.connect(b).connect(g).connect(o.o||bruits);s.start(t,random());s.stop(t+d+.02)}
const sfx={
 clic(){souffle('highpass',5200,2600,.05,.9);osc('square',2300,700,.03,.25);souffle('bandpass',3600,2200,.12,.35,{t:sonOn?ac.currentTime+.03:0,q:3})},
 feu(){souffle('lowpass',900,300,1.5,.45,{a:.08})},
 taf(d){souffle('bandpass',1300,3300,d,.5,{a:d*.35,q:.8});if(sonOn)for(let i=0;i<d*13;i++)souffle('highpass',4500,3000,.02,.3*random(),{t:ac.currentTime+random()*d})},
 vape(d){souffle('bandpass',700,1500,d,.45,{a:.25,q:1.2});if(sonOn)for(let i=0;i<d*24;i++)osc('sine',260+random()*300,150,.035,.13,{t:ac.currentTime+random()*d})},
 crache(d){souffle('bandpass',1500,450,d,.8,{a:.12,q:.6})},
 tousse(k=1){souffle('bandpass',1150,520,.24,1.3*k,{q:1.6});souffle('bandpass',2600,1500,.12,.5*k,{q:1});osc('sawtooth',210,95,.2,.35*k)},
 glou(){osc('sine',190,430,.11,.6);osc('sine',420,150,.12,.4,{t:sonOn?ac.currentTime+.1:0})},
 aah(){souffle('bandpass',900,600,.8,.7,{q:2,a:.05});osc('sawtooth',170,110,.6,.14,{a:.05})},
 charge(){osc('sawtooth',90,1500,1.25,.22,{a:.9});souffle('bandpass',400,6000,1.25,.4,{a:1.0})},
 laser(){for(const f of[1700,1130,2300])osc('sawtooth',f,70,.55,.2);osc('sine',160,32,.8,1)},
 zap(){osc('sawtooth',900+random()*1200,120,.18,.13)}};
// techno maison : [mesures, volume, filtre, grosse caisse, basse, charley, caisse claire, mélodie]
const MORCEAU=[[3,.12,900,0,0,1,0,0],[4,.32,1200,1,0,1,0,0],[6,.6,3200,1,1,1,1,0],[3,.09,1400,0,0,1,0,1],[2,.55,5000,0,0,1,2,0],[9,1.15,15000,1,1,1,1,1],[1,.1,500,0,0,1,0,0]],MES=MORCEAU.reduce((a,m)=>a+m[0],0);
const ACC=[[196,246.9,293.7,370],[174.6,220,261.6,329.6],[146.8,185,220,277.2],[164.8,207.7,246.9,293.7]];
function lofi(){const t0=ac.currentTime,Q=60/76/4;if(prochain<t0-.3)prochain=t0+.05;zik.gain.setTargetAtTime(.75,t0,.1);filtre.frequency.setTargetAtTime(3800,t0,.2);const o=zik;while(prochain<t0+.14){const k=pas%16,m=floor(pas/16)%4,t=prochain+(k%2?Q*.22:0);
 if(k===0||k===10||k===7&&m%2)osc('sine',110,42,.3,1.05,{t,o});if(k===4||k===12){souffle('bandpass',1500,900,.16,.75,{t,o,q:.8});osc('triangle',210,150,.1,.35,{t,o})}if(k%2===0)souffle('highpass',7000,6000,.045,k%4?.2:.12,{t,o});
 if(k===0||k===10)ACC[m].forEach((f,i)=>{osc('sine',f,f,k?.9:1.9,.17,{t:t+i*.012,o,a:.012});osc('triangle',f*2,f*2,k?.4:.8,.03,{t:t+i*.012,o,a:.012})});if(k===0||k===6||k===10)osc('sine',ACC[m][0]/2,ACC[m][0]/2,.5,.42,{t,o,a:.01});if([3,6,11,14].includes(k)&&(pas*7+m)%5<2)osc('sine',ACC[m][(pas*3)%4]*2,ACC[m][(pas*3)%4]*2,.5,.09,{t,o,a:.01});
 if(random()<.5)souffle('highpass',5000,4000,.012,.12*random(),{t:t+random()*Q,o});prochain+=Q;pas++}}
function musique(){if(sonOn&&ecoute==='lofi')return lofi();if(!sonOn||(ecoute&&ecoute!=='techno'&&ecoute!=='tape'))return;const t0=ac.currentTime;if(prochain<t0-.3)prochain=t0+.05;
 while(prochain<t0+.12){const t=prochain,k=pas%4;let m=[0,.5,P.fou>.5?14000:mode==='fou'?1500:650,1,1,1,1,P.fou>.5?1:0];
  if(ecoute==='techno'){let x=(pas/16)%MES;for(m of MORCEAU){if(x<m[0])break;x-=m[0]}}
  if(P.muet){m=[0,.0001,200,0,0,0,0,0]}zik.gain.setTargetAtTime(m[1],t,.04);filtre.frequency.setTargetAtTime(m[2],t,.1);const o=zik;
  if(m[3]&&k===0)osc('sine',150,42,.28,1,{t,o});if(m[4]&&k)osc('sawtooth',[0,55,55,65.4][k],[0,52,52,60][k],.13,.3,{t,o});
  if(m[5]&&k===2)souffle('highpass',8000,7000,.07,.35,{t,o});if(m[6]===1&&pas%8===4||m[6]===2)souffle('bandpass',1900,1300,.12,.5,{t,o});
  if(m[7])osc('square',[440,440,523,440,659,440,523,392][pas%8],430,.09,.1,{t,o});prochain+=BT/4;pas++}}

/* ---------- Mise en scène ---------- */
let temps=0,mode='joint',tm=0,avant=0,secoue=0;const P={fou:0};
const q3=V(0,0,0),bw=V(0,0,0),dir=V(0,0,1),qH=new T.Quaternion(),souris={x:0,y:0,sx:0,sy:0};
const quand=(t,f)=>{if(avant<t&&tm>=t)f()};
const pose=(o,de,k,d)=>{o.visible=k>.002;if(!o.visible)return;o.position.copy(q3.set(...de)).lerp(bw,k);oriente(o,d)};
const surAxe=(o,m,y,dx=0,dy=0,dz=0)=>{m.visible=o.visible;m.position.set(0,y,0).applyMatrix4(o.matrixWorld).add(V(dx,dy,dz))};
function tousse(k){sfx.tousse(k);secoue=k;bouffe(9,bw,dir,{vit:2.8,e:.5,t:.15,g:1.2,vie:1.3,a:.4})}
const SUITE={
 joint(p){const t=tm,k=E(t,0,.75,8.1,8.7);
  p.jk=k;p.jd=V(.62,-.06,.8);
  p.bk=E(t,.55,1.15,3.3,3.9);
  quand(1.35,()=>{sfx.clic();p.et=1;P.et=1});quand(2.0,()=>{sfx.clic();sfx.feu();P.et=1});
  p.fl=E(t,2.02,2.12,3.2,3.35);p.feu=S(t,2.35,3);p.lx=.55*E(t,.9,1.4,3.2,3.9);p.ly=-.5*E(t,.9,1.4,3.2,3.9);
  const taf=E(t,3.5,4.1,7.7,8.05);quand(3.5,()=>sfx.taf(4.4));p.taf=taf;p.brule=S(t,2.3,7.9);
  p.mw=lerp(.2,.12,S(t,.2,.7));p.mh=lerp(.06,.1,S(t,.2,.7));p.creux=taf;p.lid=max(.3,.72*taf);p.rx=-.16*taf;p.gonfle=S(t,3.6,7.9)*(1-S(t,9.4,12));p.br=.12*taf;
  apnee(p,t,8.05,9.3);crache(p,t,9.3,2.9,'gris',5);toux(p,t,[12.3,12.75,13.15,14.0,14.4]);p.red=S(t,8,13);
  if(t>15.6)suivant()},
 puff(p){const t=tm,k=E(t,0,.7,5.2,5.8);p.pk=k;p.pd=V(.3,-.62,.72);
  const taf=E(t,1,1.4,4.7,5);quand(1,()=>sfx.vape(3.9));p.taf=taf;p.mw=lerp(.2,.13,S(t,.2,.6));p.mh=.09;p.creux=taf;p.lid=max(.25,.6*taf);p.rx=-.1*taf;p.gonfle=S(t,1,5)*(1-S(t,6.3,9));p.br=.1*taf;
  apnee(p,t,5,6.1);crache(p,t,6.1,3,'rose',7);toux(p,t,[9.2,9.6,10.4,10.75]);p.red=.6*S(t,5,10);
  if(t>11.8)suivant()},
 vodka(p){const t=tm,k=E(t,0,.8,5.4,6.1),b=E(t,.8,1.5,4.9,5.5);p.vk=k;p.vd=V(lerp(.3,.82,b),lerp(-.85,.34,b),lerp(.45,.48,b));p.boit=S(t,1.5,5);
  p.mw=.15;p.mh=.13;p.rx=-.3*b;p.lid=.25+.6*b;p.rz=-.1*b;
  for(let i=0;i<8;i++){const g=1.6+i*.42;quand(g,sfx.glou);p.gonfleJ=max(p.gonfleJ,E(t,g-.1,g,g+.05,g+.25))}
  const gr=E(t,5.6,5.9,7.3,7.6);quand(5.9,sfx.aah);p.mw=lerp(p.mw,.38,gr);p.mh=lerp(p.mh,.17,gr);p.lid=max(p.lid,.92*gr);p.br-=.16*gr;p.ry+=.35*gr*sin(t*17)*AMP;p.red=.8*S(t,5,8);
  if(t>5.9&&t<6.9)bouffe(1,bw,dir,{vit:1.6,e:.35,t:.15,g:.9,vie:1.1,a:.16});
  const o=E(t,7.4,7.7,8.4,8.6);p.mw=lerp(p.mw,.13,o);p.mh=lerp(p.mh,.17,o);p.lid=lerp(p.lid,0,o);p.rz+=.14*sin(t*2.6)*S(t,6.5,8);
  if(t>8.7)suivant()},
 fou(p){const t=tm,c=E(t,0,1.1,1.2,1.3),f=E(t,1.25,1.35,9,9.5);quand(.05,sfx.charge);quand(1.25,()=>{sfx.laser();secoue=1.6;P.fl=1});
  if(f>.5&&random()<.09)sfx.zap();
  p.charge=c;p.fou=f;p.lid=lerp(.35,0,S(t,.2,1.1));p.br=-.12*c-.14*f;p.red=1;
  p.mw=.2+.12*c+.13*f+.04*f*sin(t*23);p.mh=.07+.05*c+.24*f+.05*f*sin(t*31);
  p.ry=(.6*sin(t*2.9)+.22*sin(t*7.1))*f*AMP+.05*c*sin(t*60)*AMP;p.rx=(.16*sin(t*4.3)-.06)*f*AMP;p.rz=(.26*sin(t*3.7+1))*f*AMP+.04*c*sin(t*71)*AMP;p.saut=f*AMP;
  if(f>.3||c>.6){for(const s of[-1,1]){const o=V(s*1.12,.02,0).applyMatrix4(F.matrixWorld),d=V(s,.25,0).applyQuaternion(qH);if(random()<.6)bouffe(1,o,d,{vit:3.2,e:.35,t:.15,g:1.5,vie:1.5,a:.34,c:'lime'});
   if(random()<.3)bouffe(1,V(s*.12,-.25,1.15).applyMatrix4(F.matrixWorld),V(s*.4,-1,.6),{vit:2,e:.2,t:.1,g:.7,vie:.9,a:.3})}}
  if(t>9.9)suivant()},
 repos(p){p.mw=.24;p.mh=.045;p.lid=.28}};
function apnee(p,t,a,b){const k=E(t,a,a+.15,b-.1,b+.1);p.gonfleJ=max(p.gonfleJ,k);p.mw=lerp(p.mw,.13,k);p.mh=lerp(p.mh,.035,k);p.lid=lerp(p.lid,.02,k);p.br+=.05*k;p.rz+=.02*k*sin(t*55)*AMP}
function crache(p,t,a,d,c,n){quand(a,()=>sfx.crache(d));const k=E(t,a,a+.18,a+d-.3,a+d);p.mw=lerp(p.mw,.19,k);p.mh=lerp(p.mh,.2,k);p.lid=lerp(p.lid,.66,k);p.rx+=.08*k;p.ry+=.32*sin((t-a)*1.7)*k;
 if(k>.2&&random()<60*DT)bouffe(n,bw,dir,{vit:4.6*k+.8,e:.42,t:.22,g:1.9,vie:2.6,a:.2,c})}
function toux(p,t,l){if(t<l[0]-.3||t>l.at(-1)+1.2)return;p.lid=max(p.lid,.8);p.mw=.2;p.mh=.09;for(const x of l)quand(x,()=>tousse(1));p.mw+=.1*min(1,secoue);p.mh+=.16*min(1,secoue);p.br=-.1}
function lance(m){m=aiguille(m);transition(m);mode=m;tm=avant=0;for(const b of $('jeu').children){if(b.id==='toutes'||b.id==='hasard'||b.id==='studio')continue;const o=b.id===m;b.setAttribute('aria-pressed',o);if(o&&!$('jeu').matches(':hover,:focus-within'))$('jeu').scrollTo({left:b.offsetLeft-($('jeu').clientWidth-b.offsetWidth)/2,behavior:calme?'auto':'smooth'})}}

/* ---------- Emotes : mains libres, symboles dans les verres, particules ---------- */
encre=true;const libres=[-1,1].map(k=>{const g=new T.Group();sc.add(g);const poing=main(g,k,1),griffe=mainOuverte(g,k);griffe.visible=false;g.visible=false;g.userData={k,poing,griffe,x:k*2.4,y:-4,z:1.2,r:0,rx:0,s:1};return g});encre=false;
const glyphe=(w,h,fond,f)=>toile(w,h,(g,W,H)=>{if(fond){g.fillStyle=fond;g.fillRect(0,0,W,H)}g.translate(W/2,H/2);g.lineCap=g.lineJoin='round';f(g)});
const coeurP=(g,s)=>{g.beginPath();g.moveTo(0,s*.85);g.bezierCurveTo(-s*1.5,-s*.1,-s*.75,-s*1.15,0,-s*.4);g.bezierCurveTo(s*.75,-s*1.15,s*1.5,-s*.1,0,s*.85);g.fill()};
const etoileP=(g,s)=>{g.beginPath();for(let i=0;i<10;i++){const r=i%2?s*.45:s,a=i*PI/5-PI/2;g.lineTo(cos(a)*r,sin(a)*r)}g.closePath();g.fill()};
const L=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
const mot=(g,t,s,c)=>{g.fillStyle=c;g.font=`700 ${s}px "Space Grotesk",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,s*.06)};
const NOIR='#0b0912',CREME='#fffbe6',SYM={
 coeur:g=>{g.fillStyle='#ff4a5e';coeurP(g,44)},euro:g=>mot(g,'€',104,'#ffd75a'),
 croix:g=>{L(g,CREME,17,[-30,-30],[30,30]);L(g,CREME,17,[30,-30],[-30,30])},
 spirale:g=>{g.strokeStyle=CREME;g.lineWidth=9;g.beginPath();for(let a=0;a<17;a+=.2)g.lineTo(cos(a)*a*2.6,sin(a)*a*2.6);g.stroke()},
 etoile:g=>{g.fillStyle='#ffd75a';etoileP(g,46)},rire:g=>L(g,CREME,16,[-38,20],[0,-22],[38,20]),
 dodo:g=>L(g,CREME,14,[-36,10],[0,20],[36,10]),
 larme:g=>{g.fillStyle=CREME;g.beginPath();g.ellipse(0,14,42,28,0,0,PI);g.fill();L(g,'#5c85ff',9,[-42,-6],[42,-6])},
 bang:g=>{g.fillStyle=CREME;g.beginPath();g.arc(0,0,47,0,7);g.fill();g.fillStyle=NOIR;g.beginPath();g.arc(0,0,11,0,7);g.fill()}};
const symTex={};for(const k in SYM)symTex[k]=glyphe(148,120,NOIR,SYM[k]);
const symM=[-1,1].map(s=>{const m=new T.Mesh(new T.PlaneGeometry(.64,.52),new T.MeshBasicMaterial({map:symTex.coeur}));m.position.set(s*.42,.15,1.122);m.visible=false;F.add(m);return m});
const PART={note:g=>{g.fillStyle=CREME;g.beginPath();g.ellipse(-14,30,20,15,-.4,0,7);g.fill();L(g,CREME,9,[4,28],[4,-40],[30,-26])},coeur:g=>{g.fillStyle='#ff4a5e';coeurP(g,44)},z:g=>mot(g,'Z',104,CREME),
 billet:g=>{g.fillStyle='#3fae74';g.fillRect(-58,-32,116,64);g.strokeStyle='#d8ffe6';g.lineWidth=5;g.strokeRect(-50,-24,100,48);mot(g,'€',44,'#d8ffe6')},
 larme:g=>{g.fillStyle='#7fb2ff';g.beginPath();g.moveTo(0,-48);g.quadraticCurveTo(38,8,24,28);g.arc(0,24,25,.2,PI-.2);g.quadraticCurveTo(-38,8,0,-48);g.fill()},
 etoile:g=>{g.fillStyle='#ffd75a';etoileP(g,48)},bang:g=>mot(g,'!',112,'#ff6a3d'),
 colere:g=>{for(let i=0;i<4;i++){g.rotate(PI/2);L(g,'#ff4030',12,[12,-46],[14,-14],[46,-12])}},
 ha:g=>mot(g,'HA',72,CREME)};
const partTex={};for(const k in PART)partTex[k]=glyphe(136,128,null,PART[k]);
const bouts=Array.from({length:150},()=>{const s=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=17;sc.add(s);return{s,v:0,q:V(0,0,0)}});let bi=0;
function jette(k,x,y,z,vx,vy,vz,o={}){if(P.cuisson)return;const b=bouts[bi=(bi+1)%bouts.length];b.v=b.d=o.vie||1.8;b.t=(o.t||.4)*(.8+random()*.4);b.g=o.g||0;b.w=o.w??R(1.5);b.n=o.n||0;b.s.material.map=partTex[k];b.s.material.color.set(o.c||'#fff');b.s.material.needsUpdate=true;b.s.material.rotation=o.w===0?0:R(.4);b.s.position.set(x,y,z);b.q.set(vx,vy,vz);b.s.visible=true}
function majBouts(dt){for(const b of bouts)if(b.v>0){b.v-=dt;const k=1-b.v/b.d;b.q.y-=b.g*dt;b.s.position.addScaledVector(b.q,dt);b.s.position.x+=sin(temps*3+b.t*40)*b.n*dt;b.s.material.rotation+=b.w*dt;const t=b.t*min(1,k*8);b.s.scale.set(t*1.06,t,1);b.s.material.opacity=min(1,(1-k)*3);if(b.v<=0)b.s.visible=false}}
const bulle=add(F,boule(.2),new T.MeshBasicMaterial({color:'#9fc0ff',transparent:true,opacity:.5,depthWrite:false}),[.2,-.24,1.3],{t:0});
Object.assign(sfx,{
 scratch(){souffle('bandpass',700,3200,.11,.7,{q:4});if(sonOn)souffle('bandpass',3000,600,.13,.7,{q:4,t:ac.currentTime+.13})},
 ha(){osc('sawtooth',230,150,.13,.22);souffle('bandpass',1000,700,.13,.4,{q:2})},
 sanglot(){osc('triangle',520,300,.5,.25,{a:.08})},grogne(){osc('sawtooth',74,48,.9,.4,{a:.1});souffle('lowpass',500,200,.9,.4,{a:.1})},
 ronfle(){souffle('lowpass',240,460,1.0,.6,{a:.5});osc('sawtooth',58,72,.9,.12,{a:.4})},caisse(){osc('sine',1320,1310,.35,.3);if(sonOn)osc('sine',1760,1750,.5,.3,{t:ac.currentTime+.08})},
 bisou(){osc('sine',900,1900,.08,.35);souffle('highpass',4000,6000,.05,.3)},boum(){osc('sine',130,26,1.1,1);souffle('lowpass',2600,120,1.1,1)},
 bug(){osc('square',180+random()*900,90,.07,.12)},oh(){osc('triangle',330,760,.28,.3,{a:.03})},vole(){osc('sine',90,240,2.2,.3,{a:.8})}});
const mains=(p,g,d)=>{p.hg=g;p.hd=d};
Object.assign(SUITE,{
 vibe(p){const b=sin(ph*PI);p.rx=.13*abs(b)*A;p.rz=.09*b*A;p.lid=.42;p.mw=.24;p.mh=.045;if(random()<1.1*DT*A)jette('note',R(1.6),.8,1.4,R(.3),.7,0,{t:.34,n:.6,vie:2.2});if(tm>5)suivant()},
 danse(p){const b=sin(ph*PI);p.mx=.42*b*A;p.mr=-.09*b*A;p.rz=.2*b*A;p.my=.18*abs(cos(ph*PI))*A;p.lid=.15;p.mw=.27;p.mh=.15;mains(p,[-1.5,-.35+.75*b*A,1.5,-.25],[1.5,-.35-.75*b*A,1.5,.25]);if(random()<1.6*DT)jette('note',R(2),.6,1.5,R(.5),.9,0,{t:.36,n:.6});if(tm>5.2)suivant()},
 mains(p){p.ouverte=1;const b=abs(sin(ph*PI));p.my=.3*b*A;p.rx=-.14;p.mw=.27;p.mh=.2+.06*b;p.lid=.05;mains(p,[-1.75,1.1+.45*b*A,.7,-.15],[1.75,1.1+.45*b*A,.7,.15]);p.foule=1;if(tm>4.6)suivant()},
 headbang(p){const b=max(0,sin(ph*2*PI));p.rx=(-.22+.85*b)*min(1.15,A)*AMP;p.rz=.12*sin(ph*PI);p.mw=.3;p.mh=.2;p.lid=.3;p.br=-.1;p.my=-.1*b;mains(p,[-1.65,-.5+.3*b,1.4,-.1],[1.65,-.5+.3*b,1.4,.1]);if(tm>4.6)suivant()},
 scratch(p){const c=sin(tm*13)*(sin(tm*2.1)>-.3?1:0);p.scr=c;p.rx=.22;p.ry=.34*sin(tm*1.4);p.lid=.35;p.mw=.24;p.mh=.05;p.rz=.05*sin(ph*PI);mains(p,[-1.72+.16*c,-1.42,2,.1],[1.72,-1.05+.5*max(0,sin(ph*PI)),1.9,.3]);for(let i=0;i<9;i++)quand(.35+i*.52,sfx.scratch);if(tm>5)suivant()},
 dab(p){const c=E(tm,.5,.72,2.9,3.2);p.rx=.42*c;p.rz=.42*c;p.mr=.1*c;p.mx=-.15*c;p.my=-.1*c;p.lid=.9*c;p.mw=.24;p.mh=.05;quand(.55,sfx.zap);mains(p,c>.05?[-.75,-.05,1.95,-1.2]:[-1.7,-1.6,1.5,0],c>.05?[2.35,1.45,.5,-.75]:[1.7,-1.6,1.5,0]);if(tm>3.5)suivant()},
 coeur(p){p.sym='coeur';p.symT=1+.14*abs(sin(ph*PI));p.rz=.16*sin(tm*2);const b=E(tm,1.5,1.65,1.85,2.1)+E(tm,3.1,3.25,3.45,3.7);p.mw=lerp(.2,.09,b);p.mh=lerp(.06,.09,b);p.gonfleJ=.3;p.rx=-.08-.1*b;quand(1.65,()=>{sfx.bisou();coeurs()});quand(3.25,()=>{sfx.bisou();coeurs()});mains(p,[-1.05,-1.05,1.9,.25],[1.05,-1.05,1.9,-.25]);if(random()<3*DT)jette('coeur',R(1.8),-.4,1.4,0,.9,0,{t:.36,n:.7,vie:2.2,w:0});if(tm>4.8)suivant()},
 thune(p){p.sym='euro';p.mw=.29;p.mh=.15;p.rz=.1*sin(ph*PI);p.rx=-.08;quand(.15,sfx.caisse);quand(2.2,sfx.caisse);const f=sin(tm*15);mains(p,[-1.35,-.6+.12*f,1.9,-.2],[1.35,-.6-.12*f,1.9,.2]);if(random()<13*DT)jette('billet',R(3.4),3,1.2+R(.9),R(.3),-1.1,0,{t:.55,n:1.3,vie:3.6,w:R(3)});if(tm>4.8)suivant()},
 rire(p){const h=abs(sin(tm*11));p.sym='rire';p.mw=.32;p.mh=.15+.13*h;p.rx=-.24+.12*h;p.my=.09*h;p.gonfleJ=.2;for(let i=0;i<13;i++)quand(.2+i*.29,()=>{sfx.ha();if(i%3===0)jette('ha',R(1)+(i%2?1.8:-1.8),.7,1.6,i%2?.5:-.5,.8,0,{t:.55,w:0,vie:1.2})});if(tm>4.2)suivant()},
 pleure(p){p.sym='larme';p.mw=.2;p.mh=.055+.02*sin(tm*16);p.rx=.2+.05*sin(tm*8);p.rz=.06*sin(tm*1.6);p.my=-.1;p.br=.16;for(let i=0;i<5;i++)quand(.3+i*.85,sfx.sanglot);if(random()<20*DT){const s=random()<.5?-1:1,o=V(s*.5,-.1,1.3).applyMatrix4(F.matrixWorld);jette('larme',o.x,o.y,o.z,s*(.5+random()*.7),.8,.3,{t:.24,g:5,vie:1.1,w:0})}if(tm>4.8)suivant()},
 rage(p){const k=S(tm,0,.8);p.lave=.75*k*(1-S(tm,4,4.4));p.poil=.6*k;p.croc=S(tm,.2,.5)*(1-E(tm,2.05,2.2,3,3.2));p.red=k;p.br=-.2*k;p.lid=.4;p.mw=.3;p.mh=.13+.05*sin(tm*24);p.rx=.12;p.ry=.035*k*sin(tm*47)*AMP;p.rz=.035*k*sin(tm*41)*AMP;p.gonfle=k;quand(.3,sfx.grogne);quand(2.1,sfx.grogne);const t=.06*sin(tm*33);mains(p,[-1.55,-.75+t,1.7,-.2],[1.55,-.75-t,1.7,.2]);if(random()<5*DT)jette('colere',(random()<.5?-1:1)*(1.3+random()*.5),1+random()*.7,1.2,0,.5,0,{t:.5,vie:.8,w:0});if(k>.6&&random()<26*DT)for(const s of[-1,1])bouffe(1,V(s*1.25,.35,0).applyMatrix4(F.matrixWorld),V(s,.7,0),{vit:3,e:.3,t:.15,g:1.1,vie:1.1,a:.35});if(tm>4.4)suivant()},
 choc(p){const c=S(tm,.45,.6);p.sym=c>.1?'bang':null;p.symT=lerp(1,1.34,c)+.04*c*sin(tm*30);p.mw=lerp(.2,.2,c);p.mh=lerp(.05,.3,c);p.br=.25*c;p.my=.55*E(tm,.45,.6,.65,.95);p.rx=-.18*c;quand(.45,()=>{sfx.oh();for(const x of[-1.7,1.7])jette('bang',x,1.1,1.4,x*.2,.4,0,{t:.95,vie:1.6,w:0})});p.ouverte=1;mains(p,c>.1?[-1.15,-.55,1.85,.3]:[-1.7,-2,1.5,0],c>.1?[1.15,-.55,1.85,-.3]:[1.7,-2,1.5,0]);if(tm>3.2)suivant()},
 dodo(p){const r=sin(tm*1.8);p.sym='dodo';p.rx=.3+.06*r;p.rz=.2;p.my=-.16+.05*r;p.mw=.13;p.mh=.06+.03*max(0,r);p.bulle=.35+.65*max(0,r);p.calme=1;if(tm%3.5<DT)sfx.ronfle();if(random()<1.1*DT)jette('z',.7,.7,1.3,.45,.6,0,{t:.55,n:.4,vie:2.6,w:.3});if(tm>6)suivant()},
 cerveau(p){const k=S(tm,.2,1.7),b=tm>1.75;p.tete=b?1-.12*E(tm,1.75,1.8,1.9,2.3):1+.26*k+.02*k*sin(tm*60)*AMP;p.sym=b?'spirale':null;p.symR=tm*5;p.lid=0;p.mw=b?.22:.16;p.mh=b?.16:.06;p.gonfleJ=b?0:k;p.rz=b?.16*sin(tm*3):0;quand(.2,sfx.charge);quand(1.75,()=>{sfx.boum();P.fl=1;secoue=.8;const h=V(0,1.6,.2).applyMatrix4(F.matrixWorld);bouffe(50,h,V(0,1,0),{vit:4.5,e:1.5,t:.35,g:2.3,vie:2,a:.4,c:'lime',up:.6});for(let i=0;i<14;i++)jette('etoile',h.x,h.y,h.z,R(3.2),2+random()*2.4,R(1),{t:.42,g:3.4,vie:1.9})});if(b&&random()<9*DT)bouffe(1,V(0,1.7,0).applyMatrix4(F.matrixWorld),V(0,1,0),{vit:1.2,e:.3,t:.3,g:1.3,vie:1.8,a:.3});if(tm>5)suivant()},
 glitch(p){const s=floor(tm*7),n=x=>{const v=sin(s*12.9898+x*78.233)*43758.5453;return v-floor(v)},c=n(1)>.35?1:0;p.mx=c*(n(2)-.5)*1.5*AMP;p.my=c*(n(3)-.5)*.5*AMP;p.ry=c*(n(4)-.5)*1.5*AMP;p.rz=c*(n(5)-.5)*.9*AMP;p.sym=n(6)>.5?'croix':null;p.tete=1+c*(n(7)-.5)*.3*AMP;p.mw=.12+.2*n(8);p.mh=.04+.2*n(9);if(s!==P.gs){P.gs=s;if(c)sfx.bug()}if(tm>4)suivant()},
 levite(p){p.ouverte=1;const k=S(tm,0,1.6)*(1-S(tm,5,5.8));p.my=.42*k+.08*sin(tm*2)*k;p.rx=-.16*k;p.charge=.75*k;p.lid=0;p.mw=.2;p.mh=.05;p.cape=k;p.pouvoir=k;quand(.1,sfx.vole);mains(p,[-2,-.1+.4*k,1.1,.5*k],[2,-.1+.4*k,1.1,-.5*k]);if(random()<20*DT*k)bouffe(1,V(R(2.6),-2.1,.4),V(0,1,0),{vit:1.6,e:.2,t:.3,g:1.2,vie:1.8,a:.22,c:'lime',up:1});if(tm>5.9)suivant()}
});
function coeurs(){for(let i=0;i<7;i++)jette('coeur',bw.x,bw.y,bw.z,R(1.6),.5+random()*1.4,1.2,{t:.4,vie:1.6,w:0})}
const NOMS={joint:'Joint',puff:'Puff cola cerise',vodka:'Vodka',fou:'Lasers',headbang:'Headbang',danse:'Danse',mains:'Mains en l’air',scratch:'Scratch',dab:'Dab',rire:'Rire',pleure:'Pleure',rage:'Rage',sort:'Casse l’écran',coeur:'Amoureux',thune:'Pluie de billets',choc:'Choqué',cerveau:'Cerveau explosé',glitch:'Bug',levite:'Lévitation',vibe:'Tranquille',dodo:'Dodo'};
const JAUGE={joint:30,puff:35,vodka:55,fou:100,headbang:74,danse:52,mains:70,scratch:58,dab:48,rire:45,pleure:14,rage:88,sort:100,coeur:34,thune:60,choc:66,cerveau:88,glitch:82,levite:86,vibe:24,dodo:4};
const FILE=['joint','rage','sort','danse','scratch','puff','fou','headbang','coeur','vodka','fou','mains','thune','rire','cerveau','dab','choc','pleure','rage','glitch','levite','vibe','dodo'];let fil=0;

