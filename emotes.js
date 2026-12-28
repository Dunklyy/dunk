/* ---------- Encore 30 emotes : accessoires, symboles, sons ---------- */
Object.assign(SYM,{interro:g=>mot(g,'?',108,CREME),point:g=>{g.fillStyle=CREME;g.beginPath();g.arc(0,0,13,0,7);g.fill()},flocon:g=>{for(let i=0;i<3;i++){g.rotate(PI/3);L(g,'#a9d0ff',10,[0,-44],[0,44]);L(g,'#a9d0ff',7,[-12,-38],[0,-26],[12,-38])}},
 flamme:g=>{g.fillStyle='#ff6a1f';g.beginPath();g.moveTo(0,-50);g.quadraticCurveTo(48,0,24,40);g.quadraticCurveTo(0,56,-24,40);g.quadraticCurveTo(-48,0,0,-50);g.fill();g.fillStyle='#ffd75a';g.beginPath();g.ellipse(0,24,13,22,0,0,7);g.fill()},
 plein:g=>{g.fillStyle=CREME;g.beginPath();g.roundRect(-66,-50,132,100,24);g.fill()}});
for(const k in SYM)symTex[k]??=glyphe(148,120,NOIR,SYM[k]);
Object.assign(PART,{flocon:SYM.flocon,interro:g=>mot(g,'?',112,CREME),confA:g=>{g.fillStyle='#ff6a3d';g.fillRect(-20,-34,40,68)},confB:g=>{g.fillStyle='#5c85ff';g.fillRect(-20,-34,40,68)},confC:g=>{g.fillStyle='#ffd75a';g.fillRect(-20,-34,40,68)},
 miette:g=>{g.fillStyle='#f2b134';g.beginPath();g.arc(0,0,26,0,7);g.fill()},atchoum:g=>mot(g,'ATCHA',46,CREME),non:g=>mot(g,'NON',62,'#ff6a3d')});
for(const k in PART)partTex[k]??=glyphe(k==='atchoum'?170:136,128,null,PART[k]);
Object.assign(cols,{feu:[1,.42,.1],jaune:[1,.82,.3],vert:[.5,.95,.4],bleu:[.42,.6,1],rouge:[1,.32,.28],mauve:[.75,.5,1]});
const ARC=['rouge','feu','jaune','vert','bleu','mauve'];
const mainD=libres[1],mainG=libres[0],obj={};const objet=(n,m=mainD)=>{const g=new T.Group();m.add(g);g.visible=false;obj[n]=g;return g};
{const g=objet('sing');g.rotation.z=.55;add(g,cyl(.07,.1,.62),'#2c2850',[0,-.3,.12],{t:.014});add(g,boule(.17),'#c9cddb',[0,.42,.12],{t:.016});add(g,new T.TorusGeometry(.16,.025,8,24),'#ff6a3d',[0,.33,.12],{r:[PI/2,0,0],t:0})}
{const g=objet('tasse');g.position.set(-.22,.02,.1);add(g,cyl(.2,.24,.44),'#fffbe6',[0,-.25,0]);add(g,new T.TorusGeometry(.13,.035,8,24),'#fffbe6',[.3,-.03,0],{t:.012});add(g,new T.CylinderGeometry(.2,.2,.02,24),'#4a2a18',[0,.19,0],{t:0})}
{const g=objet('pizza');g.rotation.z=.5;const s=new T.Shape();s.moveTo(-.95,0);s.lineTo(0,.36);s.quadraticCurveTo(.12,0,0,-.36);s.closePath();add(g,new T.ExtrudeGeometry(s,{depth:.06,bevelSize:.02,bevelThickness:.02}),'#ffc23a',[-.05,.05,.1],{t:.014});seg(g,[0,.4,.13],[0,-.3,.13],.08,'#c9803a',.014);for(const[x,y]of[[-.25,.14],[-.3,-.08],[-.58,.05]])add(g,new T.CylinderGeometry(.085,.085,.03,18),'#d8352a',[x,y,.19],{r:[PI/2,0,0],t:0})}
{const g=objet('tel');g.position.set(-.1,.25,.1);add(g,new T.BoxGeometry(.5,.95,.07),'#dfe6f5');add(g,new T.CircleGeometry(.07,20),new T.MeshBasicMaterial({color:'#0b0912'}),[-.13,.33,.04],{t:0});obj.flash=lueur(g,'#ffffff',1.6,[.02,.33,.12])}
{const g=objet('spray');g.position.set(-.05,-.1,.12);add(g,new T.CylinderGeometry(.15,.15,.6,24),'#ff6a3d',[0,-.1,0]);add(g,new T.CylinderGeometry(.08,.14,.1,24),'#c9cddb',[0,.25,0],{t:.012});add(g,new T.CylinderGeometry(.05,.05,.09,16),'#fffbe6',[0,.34,0],{t:.012})}
for(const[n,m,c]of[['neonD',mainD,'#ff5c33'],['neonG',mainG,'#5c85ff']]){const g=objet(n,m);seg(g,[0,-.1,.1],[0,1.05,.1],.07,new T.MeshBasicMaterial({color:'#fffbe6'}),.02);const l=lueur(g,c,1.6,[0,.55,.15]);l.scale.set(.9,2.1,1)}
const roi=new T.Group();F.add(roi);roi.visible=false;add(roi,new T.CylinderGeometry(.8,.7,.42,40,1,true),mat('#ffc53a',{side:T.DoubleSide}));for(let i=0;i<9;i++){const a=i/9*PI*2;add(roi,new T.ConeGeometry(.17,.5,4),'#ffc53a',[sin(a)*.78,.42,cos(a)*.78]);add(roi,boule(.08),i%2?'#ff5c33':'#5c85ff',[sin(a)*.8,.7,cos(a)*.8],{t:.012})}
const eclairs=[-3,2.7,.9].map((x,i)=>{const s=new T.Shape();[[0,3.2],[-.5,1.2],[-.1,1.3],[-.6,-.5],[-.15,-.4],[-.5,-2.6],[.5,.1],[.1,0],[.5,1.7],[.1,1.6],[.5,3.2]].forEach(([a,b],j)=>j?s.lineTo(a,b):s.moveTo(a,b));const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:i%2?'#8fb0ff':'#fffbe6',transparent:true}));m.position.set(x,1.4,-2.5);m.scale.setScalar(1.25);m.visible=false;sc.add(m);return m});
Object.assign(sfx,{
 chante(f){if(!sonOn)return;osc('sawtooth',f,f*1.01,.42,.16,{a:.04});osc('sine',f*2,f*2.02,.42,.14,{a:.04})},gratte(f){osc('sawtooth',f,f*.98,.3,.24);osc('sawtooth',f*1.5,f*1.47,.3,.18)},
 robot(){osc('square',[220,330,165][floor(random()*3)],200,.07,.14)},hop(){osc('sine',240,900,.22,.3)},tourne(){souffle('bandpass',300,1600,.5,.5,{a:.2,q:2})},baille(){osc('triangle',260,130,1.5,.22,{a:.5})},
 beurk(){souffle('bandpass',500,260,1.6,.8,{q:3,a:.1});osc('sawtooth',120,70,1.4,.25,{a:.1})},nan(){osc('square',210,150,.14,.16)},claque(){souffle('highpass',2600,2000,.03,.3)},atchi(){souffle('bandpass',900,2400,.5,.35,{a:.4})},atcha(){souffle('bandpass',2600,500,.4,1.3);osc('sawtooth',320,120,.25,.35)},
 slurp(){souffle('bandpass',900,2600,.5,.4,{q:5,a:.2})},croque(){souffle('highpass',1800,900,.09,.8);osc('square',150,70,.06,.2)},photo(){souffle('highpass',5000,3000,.04,.7);if(sonOn)souffle('highpass',3500,2500,.05,.6,{t:ac.currentTime+.09})},pschit(){souffle('highpass',4200,5200,.7,.4,{a:.03})},
 pouf(){souffle('lowpass',1800,200,.4,1);osc('sine',420,90,.25,.5)},grand(){osc('sawtooth',60,120,1.2,.3,{a:.4})},petit(){osc('sine',900,1700,.12,.25)},fusee(){osc('sine',400,1900,.45,.16,{a:.05})},petard(){souffle('lowpass',3000,300,.5,.8);osc('sine',110,40,.4,.6)},
 flammes(){souffle('lowpass',1400,500,2.2,1,{a:.15});souffle('bandpass',500,300,2.2,.6,{a:.1})},tonnerre(){souffle('lowpass',1600,60,1.1,1.3);osc('sine',70,28,1,.8)},sacre(){[523,659,784,1047].forEach((f,i)=>osc('square',f,f,.22,.13,{t:sonOn?ac.currentTime+i*.13:0}))},bip(){osc('sine',1200,1200,.08,.2)}});
const conf=(n,x,y,v=2.4)=>{for(let i=0;i<n;i++)jette(['confA','confB','confC','etoile'][i%4],x,y,1.2,R(v),R(v)+1,R(.6),{t:.26,g:2.6,vie:1.8,w:R(6)})};
const repete=(d,f,a=0,b=99)=>{if(tm>a&&tm<b&&floor((tm-a)/d)!==floor((avant-a)/d))f()};
const tourM=calme?0:PI*2;
Object.assign(SUITE,{
 chante(p){const b=sin(ph*PI),v=.5+.5*sin(tm*9);p.tient='sing';p.rz=.13*b*A;p.rx=-.12;p.mx=.18*b*A;p.lid=.55;p.mw=.24+.05*v;p.mh=.1+.16*v;mains(p,[-1.75,-.1+.4*b,1.3,-.15],[.62,-1.12,2.05,.15]);repete(.45,()=>{sfx.chante([392,440,523,349,330][floor(random()*5)]);jette('note',R(1.8),.3,1.5,R(.6),.9,0,{t:.45,n:.7,vie:2})});if(tm>5)suivant()},
 guitare(p){const g=sin(tm*17);p.mx=.2*sin(ph*PI)*A;p.mr=.1;p.rx=-.2+.3*max(0,sin(ph*2*PI));p.rz=.18;p.sym='flamme';p.mw=.31;p.mh=.2;p.br=-.1;mains(p,[-1.95,-.55+.12*sin(tm*5),1.8,-.55],[.75,-1.35+.17*g,2.1,.35]);repete(.36,()=>{sfx.gratte([110,130.8,146.8,98][floor(random()*4)]);if(random()<.6)jette('note',.8,-.9,2,R(1.2),1.3,0,{t:.42,vie:1.4})});if(tm>4.8)suivant()},
 robot(p){const s=floor(tm*4),c=[0,1,0,-1][s%4],d=s%2;p.ry=.6*c;p.rz=.16*(d?1:-1);p.mx=.22*c;p.sym='point';p.mw=.2;p.mh=d?.12:.03;mains(p,[-1.7,d?.35:-1,1.4,d?0:-.5],[1.7,d?-1:.35,1.4,d?.5:0]);repete(.25,sfx.robot);if(tm>4.6)suivant()},
 vague(p){const w=tm*4.6;p.mx=.3*sin(w-1);p.rz=.24*sin(w-.5);p.mr=.1*sin(w-1.2);p.lid=.5;p.mw=.25;p.mh=.05;mains(p,[-1.8,-.3+.75*sin(w),1.2,-.3+.35*sin(w)],[1.8,-.3+.75*sin(w-2.4),1.2,.3+.35*sin(w-2.4)]);if(tm>4.8)suivant()},
 helico(p){const k=S(tm,.2,3.6);p.ry=tourM*5*k;p.my=.3*E(tm,.6,1.4,3,3.8);p.mw=.28;p.mh=.18;p.sym=tm>3.6?'spirale':null;p.symR=tm*6;p.rz=tm>3.6?.18*sin(tm*4):0;for(const t of[.4,1,1.5,2,2.5,3])quand(t,sfx.tourne);if(tm>5)suivant()},
 glow(p){const w=tm*5.4;p.neon=1;p.rz=.1*sin(ph*PI);p.my=.14*abs(sin(ph*PI));p.lid=.1;p.mw=.26;p.mh=.14;mains(p,[-1.65+.4*cos(w),.35+.6*sin(w),1.4,.6*sin(w*1.3)],[1.65-.4*cos(w),.35+.6*sin(w),1.4,-.6*sin(w*1.3)]);if(tm>5)suivant()},
 salto(p){const k=S(tm,.55,1.45),k2=S(tm,2.35,3.25);p.mr=-tourM*(k+k2)/AMP;p.my=-.28*E(tm,.15,.45,.5,.65)+.75*(sin(PI*k)+sin(PI*k2));p.mw=.26;p.mh=.16;quand(.55,sfx.hop);quand(2.35,sfx.hop);quand(3.3,()=>{sfx.caisse();conf(20,0,.8)});p.ouverte=1;if(tm>3.3)mains(p,[-1.75,1.1,.7,-.15],[1.75,1.1,.7,.15]);if(tm>4.5)suivant()},
 toupie(p){p.tourn=tourM*4*S(tm,.2,3.4);p.my=.1;p.mw=.25;p.mh=.15;for(const t of[.4,1.1,1.8,2.5])quand(t,sfx.tourne);if(tm>3.4){p.sym='spirale';p.symR=tm*5;p.rz=.2*sin(tm*3.4);p.mx=.14*sin(tm*3)}if(tm>5)suivant()},
 muscles(p){const f=.5+.5*sin(tm*5);p.br=-.08;p.lid=.35;p.mw=.27;p.mh=.07;p.gonfle=1+f;p.rz=.16*sin(tm*1.6);mains(p,[-1.35-.1*f,.15+.12*f,.9,.55],[1.35+.1*f,.15+.12*f,.9,-.55]);repete(1.25,()=>{sfx.grogne();for(const s of[-1,1])jette('etoile',s*1.6,.8,1.4,s*.8,.9,0,{t:.4,g:1,vie:1.1})});if(tm>4.6)suivant()},
 clin(p){const c=E(tm,1,1.1,1.6,1.75)+E(tm,2.6,2.7,3.2,3.35);p.sym=c>.4?['plein','dodo']:null;p.rz=-.16;p.ry=-.12;p.mw=.24;p.mh=.055;p.lid=0;for(const t of[1.05,2.65])quand(t,()=>{sfx.bisou();jette('etoile',.75,.45,1.6,.8,.7,0,{t:.5,vie:1.1})});mains(p,null,[1.5,-.5,1.8,-.1]);if(tm>4)suivant()},
 baille(p){const k=E(tm,.5,1.4,2.2,2.8);p.mw=.2;p.mh=.05+.26*k;p.rx=-.3*k+.12;p.lid=.5+.5*k;p.calme=1;quand(.6,sfx.baille);mains(p,null,k>.1?[.75,-1.05,2.05,.35]:[1.7,-3,1.5,0]);quand(3,()=>jette('z',.8,.8,1.3,.4,.6,0,{t:.5,n:.4,vie:2}));if(tm>4)suivant()},
 peur(p){const t=sin(tm*52)*AMP;p.sym='point';p.symT=1.15;p.mx=.03*t;p.rz=.03*sin(tm*47)*AMP;p.my=-.32;p.rx=.06;p.mw=.27;p.mh=.07+.02*t;p.br=.2;mains(p,[-.62,-.98,2,.35],[.62,-.98,2,-.35]);repete(.12,sfx.claque);if(random()<5*DT)jette('larme',(random()<.5?-1:1)*1.2,.8,1.2,R(.4),.5,0,{t:.24,g:3,vie:1,w:0});if(tm>4)suivant()},
 vomi(p){const k=E(tm,1.3,1.5,3.6,3.9);p.gonfleJ=E(tm,.2,1,1.25,1.4);p.sym='spirale';p.symR=tm*3;p.rx=.1+.2*k;p.mw=lerp(.12,.24,k);p.mh=lerp(.04,.22,k);p.rz=.06*sin(tm*3);quand(1.35,sfx.beurk);if(k>.4)for(let i=0;i<6;i++)if(random()<44*DT)bouffe(1,bw.clone().add(V((i-2.5)*.07,0,0)),V((i-2.5)*.09,-.35,1),{vit:4.4,e:.09,t:.2,g:.6,vie:1.2,a:.75,c:ARC[i],up:-3.4});if(tm>5)suivant()},
 perplexe(p){p.sym=['point','interro'];p.rz=.26*S(tm,.2,.6)*(tm%2.6<1.3?1:-1);p.mw=.12;p.mh=.04;p.br=.12;mains(p,null,[.95,-1.05,1.95,.2+.1*sin(tm*6)]);repete(.8,()=>{sfx.oh();jette('interro',R(1.8),1.1,1.3,0,.6,0,{t:.6,vie:1.6,w:0})});if(tm>4.2)suivant()},
 non(p){p.ry=.55*sin(tm*9)*AMP;p.br=-.12;p.lid=.4;p.mw=.18;p.mh=.045;mains(p,null,[1.45,-.35,1.9,.35*sin(tm*9)]);repete(.7,()=>{sfx.nan();jette('non',random()<.5?-1.7:1.7,.7,1.4,0,.5,0,{t:.75,vie:1.1,w:0})});if(tm>3.6)suivant()},
 gele(p){const k=S(tm,0,1.4);p.froid=k;p.sym='flocon';p.mx=.025*sin(tm*58)*AMP;p.mw=.25;p.mh=.07+.02*sin(tm*40);p.my=-.12;mains(p,[-.75,-1.25,1.95,.3],[.75,-1.25,1.95,-.3]);repete(.14,sfx.claque);if(random()<13*DT)jette('flocon',R(3.4),3,R(1.2),R(.3),-1,0,{t:.32,n:.8,vie:3.6});if(random()<1.4*DT)bouffe(3,bw,dir,{vit:1,e:.2,t:.12,g:.6,vie:1.2,a:.25,c:'bleu'});if(tm>5)suivant()},
 chaud(p){const k=S(tm,0,1);p.brulant=k;p.red=k;p.lid=.5;p.mw=.24;p.mh=.18+.02*sin(tm*14);p.rx=.08+.04*sin(tm*7);p.rz=.05*sin(tm*1.8);mains(p,null,[1.1,-.2+.3*sin(tm*13),1.9,.2]);if(random()<9*DT)jette('larme',R(1.1),.7,1.5,R(.3),.3,.2,{t:.24,g:3.4,vie:1.1,w:0});if(random()<9*DT)bouffe(1,V(R(.8),1.5,.3).applyMatrix4(F.matrixWorld),V(0,1,0),{vit:1,e:.15,t:.2,g:.9,vie:1.6,a:.22,up:.8});if(tm>4.6)suivant()},
 eternue(p){const m=S(tm,.3,1.5)*(1-S(tm,1.55,1.62)),b=E(tm,1.55,1.62,1.9,2.4);p.rx=-.42*m+.55*b;p.lid=max(.25,m);p.mw=.2;p.mh=.05+.14*m+.2*b;p.br=.15*m;quand(.6,sfx.atchi);quand(1.56,()=>{sfx.atcha();secoue=1.2;P.fl=.5;jette('atchoum',1.75,.7,2.2,.2,.5,0,{t:1.1,vie:1.3,w:0});for(let i=0;i<14;i++)jette('larme',bw.x,bw.y,bw.z,R(2.4),R(1.2),3,{t:.2,g:3,vie:.9})});quand(1.6,()=>bouffe(26,bw,dir,{vit:6,e:.9,t:.2,g:1.6,vie:1.1,a:.3}));if(tm>3.6)suivant()},
 cafe(p){const k=E(tm,.7,1.1,2.1,2.5),h=S(tm,2.7,2.9);p.tient='tasse';p.rx=-.2*k;p.lid=h?0:.6;p.mw=.15;p.mh=.07;p.sym=h>.5?'bang':null;p.symT=1+.05*sin(tm*50)*h;p.mx=.03*sin(tm*61)*h*AMP;if(h>.5){p.mw=.3;p.mh=.07}quand(.9,sfx.slurp);quand(1.6,sfx.slurp);quand(2.75,sfx.oh);mains(p,null,k>.05?[.36,-.78,2.1,.35*k]:[1.25,-1.05,2,0]);if(random()<7*DT)bouffe(1,V(1,-.55,2),V(0,1,0),{vit:.5,e:.05,t:.1,g:.4,vie:1.2,a:.25,up:.5});if(tm>4.8)suivant()},
 pizza(p){p.tient='pizza';const c=tm%1.1,m=tm>.6&&c<.25;p.mw=.2;p.mh=m?.22:.05+.05*abs(sin(tm*13));p.gonfleJ=m?0:.45;p.lid=.3;p.rz=.08*sin(tm*3);p.sym=tm>3.4?'coeur':null;repete(1.1,()=>{sfx.croque();for(let i=0;i<5;i++)jette('miette',bw.x+.2,bw.y,bw.z+.1,R(1),.6,.4,{t:.1,g:4,vie:.8})},.7);mains(p,null,m||tm<.6?[.98,-.72,2,.1]:[1.35,-.95,2,.1]);if(tm>4.8)suivant()},
 selfie(p){const f=[1.3,2.5,3.7].map(t=>E(tm,t,t+.04,t+.08,t+.3)).reduce((a,b)=>a+b,0),n=tm<1.8?0:tm<3?1:2;p.tient='tel';p.flashT=f;p.ry=-.2;p.rz=[-.2,.2,-.1][n];p.sym=[['plein','dodo'],'coeur','etoile'][n];p.mw=[.26,.1,.3][n];p.mh=[.06,.08,.17][n];for(const t of[1.3,2.5,3.7])quand(t,sfx.photo);mains(p,n===2?[-1.5,.2,1.6,0]:null,[1.75,.45,1.9,-.1]);if(tm>4.6)suivant()},
 bombe(p){const w=tm*3;p.tient='spray';p.rz=.1*sin(w);p.ry=.3;p.lid=.4;p.mw=.24;p.mh=.045;const x=1.75+.3*sin(w*2),y=.35+.5*cos(w);mains(p,null,[x,y,1.7,.1]);repete(.75,sfx.pschit,.4,4.2);if(tm>.4&&tm<4.2&&random()<46*DT)bouffe(1,V(x-.1,y+.28,1.6),V(-1,.12,-.35),{vit:3.6,e:.16,t:.12,g:.8,vie:1.7,a:.6,c:ARC[floor(tm*1.6)%6],up:0});if(tm>4.8)suivant()},
 pouf(p){const l=tm>1&&tm<2.6;p.esc=l?.001:tm>2.6?1+.12*E(tm,2.6,2.66,2.7,3):1;p.mw=.24;p.mh=tm>2.6?.17:.05;p.sym=tm>2.6?'etoile':null;for(const t of[1,2.6])quand(t,()=>{sfx.pouf();bouffe(60,V(0,-.2,.6),V(0,0,1),{vit:1.4,e:1.9,t:.5,g:2.3,vie:1.5,a:.5,c:'mauve',up:.3})});quand(2.65,()=>conf(18,0,.6));if(tm>2.7)mains(p,[-1.75,.9,.9,-.15],[1.75,.9,.9,.15]);if(tm>4.2)suivant()},
 geant(p){const k=S(tm,.2,1.6)*(1-S(tm,4,4.7));p.esc=1+.55*k;p.my=-.62*k;p.br=-.12*k;p.lid=.25;p.mw=.3;p.mh=.08+.16*E(tm,1.7,2,3.4,3.8);p.rx=.12*k;p.cape=k;p.pouvoir=k;quand(.2,sfx.grand);quand(1.8,()=>{sfx.boum();secoue=.6;P.fl=.8});quand(2.8,sfx.grogne);if(tm>5)suivant()},
 mini(p){const k=S(tm,.2,.6)*(1-S(tm,4.2,4.6)),h=abs(sin(tm*6.5));p.esc=1-.62*k;p.my=-.85*k+.4*h*k;p.mx=.9*sin(tm*1.9)*k;p.sym=k>.5?'plein':null;p.symT=1.12;p.mw=.18;p.mh=.12;repete(.48,sfx.petit,.6,4.2);quand(.2,sfx.pouf);if(tm>5)suivant()},
 artifice(p){p.rx=-.2;p.sym='etoile';p.mw=.25;p.mh=.2;p.pouvoir=.6;p.ouverte=1;repete(.62,()=>{sfx.petard();const x=R(3),y=1+random()*1.6;conf(16,x,y,3);bouffe(5,V(x,y,-.5),V(0,1,0),{vit:.6,e:.8,t:.3,g:1.2,vie:1.2,a:.25,c:ARC[floor(random()*6)]})},.2,4.4);quand(.1,sfx.fusee);mains(p,[-1.75,.9+.25*sin(tm*8),.7,-.15],[1.75,.9-.25*sin(tm*8),.7,.15]);if(tm>5)suivant()},
 crachefeu(p){const i=S(tm,.2,1.2)*(1-S(tm,1.3,1.45)),k=E(tm,1.4,1.55,3.8,4.1);p.gonfleJ=i;p.gonfle=i;p.rx=-.28*i+.05;p.ry=.6*sin((tm-1.4)*1.9)*k;p.sym='flamme';p.mw=lerp(.12,.24,k);p.mh=lerp(.04,.25,k);p.brulant=k;p.pouvoir=k*.4;quand(1.4,sfx.flammes);if(k>.3)for(const c of['feu','feu','jaune'])if(random()<50*DT)bouffe(2,bw,dir,{vit:6,e:.45,t:.25,g:c==='jaune'?1:1.9,vie:1.1,a:c==='jaune'?.6:.42,c,up:.9});if(tm>4.3&&random()<8*DT)bouffe(1,bw,dir,{vit:.9,e:.15,t:.12,g:.7,vie:1.2,a:.35});if(tm>5)suivant()},
 foudre(p){p.my=.3*S(tm,0,.8);p.rx=-.2;p.br=-.1;p.lid=0;p.mw=.29;p.mh=.18;p.cape=1;p.pouvoir=1;p.charge=.6;p.ouverte=1;const T0=[.9,1.7,2.5,3.3];T0.forEach((t,i)=>{quand(t,()=>{sfx.tonnerre();secoue=.35;P.fl=.7});const e=E(tm,t,t+.03,t+.12,t+.34);if(e>0)p.eclair=[i%3,e]});mains(p,[-1.85,.95,.9,-.1],[1.85,.95,.9,.1]);if(tm>4.6)suivant()},
 roi(p){const k=S(tm,.2,1)**2;p.roi=k;p.rx=-.1+.1*E(tm,.95,1.05,1.1,1.4);p.ry=.2*sin(tm*1.3);p.lid=.45;p.mw=.27;p.mh=.055;p.sym=tm>1.1&&tm<2.2?'etoile':null;quand(1,()=>{sfx.sacre();conf(26,0,1.4)});quand(2.6,()=>conf(18,0,1.4));mains(p,tm>1.2?[-1.7,-.2,1.3,-.2]:null,tm>1.2?[1.7,-.2,1.3,.2]:null);if(tm>5)suivant()},
 scanner(p){const k=E(tm,.5,.7,4.2,4.5);p.fins=k;p.ry=.5*sin(tm*1.6)*k;p.rx=.1*sin(tm*2.3)*k;p.charge=.35*k;p.mw=.2;p.mh=.035;p.lid=0;repete(.4,sfx.bip,.5,4.3);if(tm>4.9)suivant()}
});
Object.assign(SUITE,{trkl(p){const t=tm,T=surTempo()?60/TP.bpm:.75,cy=T*max(8,Math.round(8.5/T/4)*4),k=E(t,.1,1,cy*3+1.2,cy*3+2),u=(t-2.1)%cy,on=t>2.1&&t<cy*3+1.2?1:0,b=sin(ph*PI);
 p.jk=k;p.jd=V(.62,-.06,.8);p.brule=.12+.6*min(1,t/(cy*3));p.feu=S(t,1.7,2);p.bk=E(t,.5,.95,1.75,2.2);p.fl=E(t,1.12,1.2,1.8,1.95);quand(1.05,()=>{sfx.clic();P.et=1});quand(1.2,()=>sfx.feu());
 const taf=on*E(u,.1,.5,2.1,2.4);p.taf=taf;p.creux=.7*taf;p.mw=lerp(.2,.13,k);p.mh=lerp(.05,.085,k);p.lid=.52+.2*taf;p.rx=-.1*taf+.05*abs(b)*(1-taf);p.rz=.09*b;p.mx=.09*b;p.my=-.05+.04*abs(b);p.br=.05;p.gonfle=on*.5*S(u,.4,2.2)*(1-S(u,3,5));p.red=.3*S(t,4,14);p.nuit=.16*k;p.ry=.12*sin(t*.5);
 if(on&&u<DT&&t>2.2)sfx.taf(2);if(on)crache2(p,u,2.75,2.7);if(random()<.7*DT)jette('note',R(1.7),.7,1.4,R(.25),.5,0,{t:.3,n:.5,vie:2.6});if(t>cy*3+2)suivant()}});
function crache2(p,u,a,d){const k=E(u,a,a+.35,a+d-.6,a+d);p.mw=lerp(p.mw,.16,k);p.mh=lerp(p.mh,.13,k);p.rx-=.16*k;p.lid=lerp(p.lid,.7,k);if(u>=a&&u-DT<a)sfx.crache(d);if(k>.15&&random()<34*DT*k)bouffe(2,bw,V(dir.x*.8,dir.y+.28,dir.z),{vit:1.7,e:.2,t:.14,g:1.7,vie:3,a:.2,up:.55})}
NOMS.trkl='Fume tranquille';JAUGE.trkl=20;
Object.assign(NOMS,{chante:'Karaoké',guitare:'Air guitare',robot:'Robot',vague:'La vague',helico:'Hélicoptère',glow:'Bâtons néon',salto:'Salto',toupie:'Toupie',muscles:'Muscles',clin:'Clin d’œil',baille:'Bâille',peur:'Peur',vomi:'Vomi arc-en-ciel',perplexe:'Perplexe',non:'Non non non',gele:'Gelé',chaud:'Trop chaud',eternue:'Atchoum',cafe:'Café',pizza:'Pizza',selfie:'Selfie',bombe:'Bombe de peinture',pouf:'Disparaît',geant:'Géant',mini:'Mini boss',artifice:'Feu d’artifice',crachefeu:'Crache du feu',foudre:'Foudre',roi:'Le roi',scanner:'Scanner'});
Object.assign(JAUGE,{chante:50,guitare:72,robot:46,vague:42,helico:75,glow:64,salto:73,toupie:68,muscles:60,clin:26,baille:8,peur:40,vomi:58,perplexe:18,non:38,gele:12,chaud:44,eternue:54,cafe:32,pizza:28,selfie:36,bombe:50,pouf:48,geant:89,mini:30,artifice:74,crachefeu:87,foudre:89,roi:71,scanner:78});
const GROUPES=[['Fume, boit et mange',['trkl','joint','puff','vodka','cafe','pizza']],['Musique et danse',['headbang','danse','mains','scratch','dab','vibe','chante','guitare','robot','vague','glow','helico','toupie','salto']],['Humeurs',['rire','pleure','rage','coeur','choc','dodo','clin','baille','peur','perplexe','non','muscles']],['Délires',['thune','cerveau','glitch','selfie','bombe','pouf','mini','artifice','vomi','gele','chaud','eternue']],['Pouvoirs de boss',['sort','fou','levite','crachefeu','foudre','geant','roi','scanner']]];
const TOUTES=GROUPES.flatMap(g=>g[1]);
FILE.push(...TOUTES.filter(m=>!FILE.includes(m)));

/* ---------- Il écoute : puissance de 0 à 100 et réactions ---------- */
const PALIERS=[[12,['dodo','baille'],'Dort'],[34,['vibe','coeur','cafe','clin','perplexe','pizza'],'Tranquille'],[56,['danse','scratch','dab','thune','robot','vague','chante','selfie','bombe','pouf'],'Il chauffe'],[76,['headbang','mains','rire','guitare','glow','salto','toupie','helico','muscles','artifice','roi'],'En feu'],[90,['rage','cerveau','levite','glitch','crachefeu','foudre','geant','scanner'],'Enragé'],[101,['fou'],'Boss de fin']];
const palier=v=>PALIERS.findIndex(p=>v<p[0]);
let humE=-1,pw=20,ecoute=null,pulse=0,ph=0,A=1,dernCoup=0,ref=-30,basL=0,agit=0,dbT=-90,fond=-50,dbL=-60,attente=0,niveau=-1,force=null;
const ondes=new Float32Array(2048),spectre=new Uint8Array(1024);
function mesure(dt){let but=0;if(force!==null)but=force;else if(ecoute==='tape')but=calmeToi(dt);else if(sonOn&&oreille&&ac.state==='running'){oreille.getFloatTimeDomainData(ondes);oreille.getByteFrequencyData(spectre);
  let e=0;for(const v of ondes)e+=v*v;const db=10*Math.log10(e/ondes.length+1e-9),plancher=ecoute==='micro'?-26:-34;dbT=max(db,dbT-16*dt);ref=max(plancher,db,ref-.5*dt);
  let b=0;for(let i=1;i<9;i++)b+=spectre[i]/2040;const saut=max(0,b-basL);basL+=(b-basL)*min(1,dt*(b>basL?14:7));
  if(saut>.07&&temps-dernCoup>.34){dernCoup=temps;if(!TP.ok)pulse=1;agit=min(1.1,agit+.42)}
  if(ecoute==='micro'){ // le micro se règle seul : « fond » suit le bruit de la pièce, « ref » le son le plus fort récent
   fond=min(-42,db<fond?lerp(fond,db,min(1,dt*3)):fond+.9*dt);if(db-dbL>5&&db>fond+9&&temps-dernCoup>.34){dernCoup=temps;if(!TP.ok)pulse=1;agit=min(1.1,agit+.42)}dbL+=(db-dbL)*min(1,dt*6)}
  agit*=Math.exp(-.8*dt);const bas=ecoute==='micro'?fond+7:ref-24,haut=ecoute==='micro'?max(ref,bas+20):ref,n=min(1,max(0,(dbT-bas)/(haut-bas)));but=dbT<(ecoute==='micro'?-75:-58)?0:min(100,n**1.8*66+min(1,agit)*n*46);const fort=ecoute==='micro'?dbT>fond+6&&dbT>-68:dbT>-52;suisTempo(dt,fort,n);if(TP.ok&&fort)but=visee(n);else if(TP.debut&&temps-TP.debut<8)but=min(but,48)}
 pw+=(but-pw)*min(1,dt*(ecoute==='tape'?9:but>pw?1.9:1.05));pulse*=Math.exp(-6*dt)}
// musique chill : il fume. Sinon, les emotes du palier.
let fume=0;const CHILL=['trkl','puff','trkl','vibe'];
function choisit(n){niveau=n;attente=0;if(surTempo()&&TP.hum===0&&n<3){lance(CHILL[fume++%CHILL.length]);humE=0;return}humE=surTempo()?TP.hum:-1;const L0=ecoute==='tape'?TAPE[n]:n===5?[temps<(P.repos||0)?'fou':'sort']:PALIERS[n][1],l=L0.filter(m=>m!==mode||L0.length===1);lance(l[floor(random()*l.length)])}
function suivant(){if(P.cuisson){P.cuisson=2;return}if(ecoute)choisit(niv());else if(calme)lance('vibe');else{fil=(fil+1)%FILE.length;if(FILE[fil]==='sort'&&temps<(P.repos||0))fil=(fil+1)%FILE.length;lance(FILE[fil])}}
const niv=()=>{const n=palier(pw);return!surTempo()?n:TP.hum===1?2:TP.hum===2?max(3,n):min(n,1)};
function reagit(dt){if(mode==='sort'||mode==='scene')return;const n=niv();
 if(surTempo()&&TP.hum===0&&humE===0){attente=0;return}if(surTempo()&&TP.hum!==humE&&tm>.6&&mode!=='fou')return choisit(n);attente=n!==niveau?attente+dt:0;
 if(mode==='fou'){if(ecoute&&pw>93&&tm>3&&temps>(P.repos||0))return choisit(5);if(pw>84){if(tm>8)tm=avant=2.6}else if(tm>1.4&&tm<8.9&&pw<76)tm=avant=8.9;return}
 if(attente>.45&&(tm>1.1||n===5))choisit(n)}
let DT=1/60;
const paramsVides=()=>({jk:0,bk:0,pk:0,vk:0,fl:0,feu:0,taf:0,brule:0,boit:0,mw:.22,mh:.05,lid:.25,rx:0,ry:0,rz:0,lx:0,ly:0,red:0,br:0,creux:0,gonfle:0,gonfleJ:0,charge:0,fou:0,saut:0,mx:0,my:0,mr:0,sym:null,symT:1,symR:0,tete:1,bulle:0,scr:0,cape:0,pouvoir:0,calme:0,foule:0,hg:null,hd:null,esc:1,tourn:0,tient:null,neon:0,flashT:0,froid:0,brulant:0,fins:0,roi:0,eclair:null,lave:0,corne:0,poil:0,croc:0,recul:0,out:0,nez:0,oy:0,lean:0,verre:0,bris:0,refait:0,zoom:0,hrx:0,hs:1,ouverte:0,abs:0,nuit:0,surch:0,glisse:0,camx:0,camy:0,direct:0});
function pasDe(dt){DT=dt;temps+=dt;avant=tm;tm+=dt;
 const p=paramsVides();const ec=ecoute&&ecoute!=='tape';U.t.value=temps;
 if(ecoute){mesure(dt);reagit(dt)}else if(mode!=='sort'&&mode!=='scene'){pw+=(JAUGE[mode]*(mode==='fou'?min(1,.55+tm*.36):1)-pw)*min(1,dt*2.2);pulse=0}
 A=ec?.55+pw/110:1;if(surTempo()&&sonOn){const T=60/TP.bpm,q=(ac.currentTime-TP.coup)/T,er=q-ph-Math.round(q-ph),a0=floor(ph);ph+=dt/T+er*min(1,dt*4);if(floor(ph)>a0)pulse=1}else ph+=dt/BT*(ec?.45+pw/160:1);
 const bat=1-(temps/BT)%1,beat=ec?pulse:bat*bat,rythme=ph*PI;
 SUITE[mode](p);fondu(p,dt);P.fou=p.fou;P.et=(P.et||0)*Math.exp(-14*dt);secoue*=Math.exp(-7*dt);P.fl=(P.fl||0)*Math.exp(-3*dt);
 const occupe=max(p.jk,p.pk,p.vk);souris.sx+=(souris.x-souris.sx)*min(1,dt*5);souris.sy+=(souris.y-souris.sy)*min(1,dt*5);
 // corps et tête
 const vif=1-p.calme;M.position.set(p.mx*AMP,.12+beat*(ec?.05+.0016*pw:.07)*AMP*vif*(1-.7*occupe)+abs(sin(rythme))*.28*p.saut+p.my*AMP+p.oy,p.glisse);M.rotation.z=p.mr*AMP;M.rotation.x=p.lean;F.scale.setScalar(p.tete);{const g=(1+.035*p.gonfle)*p.esc,q=ressorts.sq.x*AMP;M.scale.set(g*(1-q*.6),g*(1+q),g*(1-q*.6))}M.rotation.y=p.tourn;
 H.rotation.set(p.rx+souris.sy*.14*(1-p.fou)+secoue*.42*AMP+beat*.05*AMP*vif*(1-occupe)+ressorts.rx.x,ressorts.ry.x+p.ry+souris.sx*.3*(1-p.fou)+(1-occupe)*(1-p.fou)*.06*sin(temps*.9),ressorts.rz.x+p.rz+(1-occupe)*(1-p.fou)*.05*AMP*vif*sin(rythme));
 // visage
 bouche.scale.set(p.mw,p.mh,1);bouche.position.y=-.57-.45*max(0,p.mh-.1);dents.visible=langue.visible=p.mh>.12;crocs.forEach(c=>c.visible=p.mh>.12);visageRage(p);
 blanc.forEach(b=>b.material.color.setRGB(1,1-.42*p.red,1-.4*p.red));
 const cl=(temps%3.7<.12&&!p.fou)?1:p.lid;paupieres.forEach(l=>l.rotation.x=lerp(-.75,1.35,cl>.88?1:min(cl,.44)));
 regards.forEach((r,i)=>{r.rotation.y=p.lx-(i?1:-1)*.12*p.jk*(1-abs(p.lx))+souris.sx*.35;r.rotation.x=-p.ly*.8+souris.sy*.25});
 pupilles.forEach(o=>{const k=lerp(1,1.3,p.red);o.scale.set(k,k,.75)});
 {const ouv=cl>.88?.06:lerp(1,.3,min(cl,.6)/.6),pan=(temps%5.3)<.13&&!p.fou&&p.charge<.05?.15:1,col=[1,lerp(.965,.42,p.red),lerp(.79,.3,p.red)];
  verres.forEach(v=>{const u=v.userData,o=p.fou?1:ouv,w=v.material.uniforms,a=min(1,max(max(0,-p.br)*3.6,p.lave*.95)*(cl>.88?0:1));w.a.value=a;const li=u.s<0?p.lidG:p.lidD;w.o.value=li===undefined?max(o,a*.95):p.fou?1:max(.05,1-1.05*li);w.c.value.set(col[0]*pan,lerp(col[1],.24,p.lave)*pan,lerp(col[2],.08,p.lave)*pan);if(P.oeil>.02){w.c.value.lerp(P.oeilC,min(1,P.oeil*1.2)*(1-.5*p.lave))}v.visible=w.o.value>.03;
   u.l.material.color.setRGB(col[0]*.8*pan,lerp(col[1]*.6,.12,p.lave)*pan,lerp(col[2]*.5,.02,p.lave)*pan);u.l.scale.set(1.25+.7*p.lave,.35+.8*o+.5*p.lave,1)})}
 REGARD.set(p.lx+souris.sx*.9+(p.gazx||0),-p.ly*.8-souris.sy*.7+(p.gazy||0)).clampScalar(-1,1);
 symM.forEach((m,i)=>{const y=Array.isArray(p.sym)?p.sym[i]:p.sym;m.visible=!!y&&!p.fou;if(m.visible){m.material.map=symTex[y];m.scale.set(p.symT*(1.25-.25*P.sy),p.symT*P.sy,1);m.rotation.z=(i?-1:1)*p.symR}});bulle.visible=p.bulle>.02;bulle.scale.setScalar(max(.01,p.bulle*2));
 lambeaux.forEach(o=>o.rotation.z=o.userData.z*(1-.35*p.cape)+(.1+.16*max(p.fou,p.cape))*sin(temps*(1.6+3*p.fou)+o.userData.k));
 sourcils.forEach((b,i)=>{const s=i?1:-1;b.position.y=.5+max(0,p.br)*.5+min(0,p.br)*.25;b.rotation.z=s*(p.br<0?-p.br*1.5:-p.br*.3)});
 sc.updateMatrixWorld(true);bouche.getWorldPosition(bw);F.getWorldQuaternion(qH);dir.set(0,-.16,1).applyQuaternion(qH);bw.addScaledVector(dir,.03);
 // mains libres : posées sur les platines, elles glissent vers leur cible, et les bras suivent
 const loin=abs(p.tourn)>.05||abs(p.mr)>.5||p.esc<.97||p.roi>0&&p.roi<.3||p.brasBas;
 libres.forEach((g,i)=>{const u=g.userData;let c=i?p.hd:p.hg,pose=false;if(!c&&!loin&&!p.abs&&!(i&&occupe>.02)&&!p.calme){c=[u.k*(1.78+.05*sin(temps*2.1+i*2)),-1.5+.1*max(0,sin(rythme+i*PI))*A,1.9,-u.k*.12];pose=true}
  const v=p.abs?20:13,k=p.direct?1:min(1,dt*v);u.x+=((c?c[0]:u.k*2.4)-u.x)*k;u.y+=((c?c[1]:-4.9)-u.y)*k*(c?1:.5);u.z+=((c?c[2]:1.2)-u.z)*k;u.r+=((c?c[3]:0)-u.r)*k;u.rx+=(p.hrx-u.rx)*k;u.s+=(p.hs-u.s)*k;g.visible=u.y>-4.3;
  u.f=(u.f??0)+((pose||p.abs?0:1)-(u.f??0))*k;g.position.set(u.x+M.position.x*u.f,u.y+(c&&!p.scr?M.position.y*.7*u.f:0),u.z);g.rotation.set(u.rx,0,u.r);g.scale.setScalar(u.s);const o=((i?p.ouvD:p.ouvG)??p.ouverte)>.5&&!(i&&p.tient);u.griffe.visible=o;u.poing.visible=!o;majBras(i,g,p)});
 for(const n in obj)if(n!=='flash')obj[n].visible=p.tient===n||(p.neon>0&&n.startsWith('neon'));obj.flash.visible=p.flashT>.02;obj.flash.scale.setScalar(.01+2.4*p.flashT*(calme?.4:1));
 roi.visible=p.roi>0;roi.position.set(0,lerp(4.4,1.86,p.roi),.12);eclairs.forEach((m,i)=>{m.visible=!!p.eclair&&p.eclair[0]===i;if(m.visible)m.material.opacity=p.eclair[1]*(calme?.35:.95)});majBouts(dt);
 // joint et briquet
 P.jd=p.jd||P.jd;P.pd=p.pd||P.pd;P.vd=p.vd||P.vd;pose(joint,[2.6,-3.2,2.4],p.jk,P.jd||dir);const L=lerp(1.02,.42,p.brule);papier.scale.y=L;bout.position.y=.26+L;bout.visible=true;braise.visible=p.feu>.2;braiseL.visible=p.feu>.2;braise.material.color.setRGB(1,.13+.12*p.taf,.02);braiseL.scale.setScalar(.5+1.1*p.taf*(.9+.1*sin(temps*40)));joint.updateMatrixWorld(true);surAxe(joint,mainJ,.42,.02,-.02,.0);
 const jb=bout.getWorldPosition(V(0,0,0));if(joint.visible&&p.feu>.5&&random()<34*dt)bouffe(1,jb,V(0,1,0),{vit:.7,e:.08,t:.07,g:.5,vie:1.6,a:.32,up:.5});
 briquet.visible=p.bk>.002;briquet.position.set(1.9,-4,2.6).lerp(jb.clone().add(V(.06,-.34,.04)),p.bk);briquet.position.y-=P.et*.05;molette.rotation.y=P.et*3;
 flamme.visible=p.fl>.03;flamme.scale.set(1+.06*sin(temps*37),p.fl*(1+.14*sin(temps*29)+.07*sin(temps*53)),1);etincelle.visible=P.et>.06;etincelle.scale.setScalar(.4+P.et*1.6);
 // puff
 pose(puff,[1.4,-4,2.6],p.pk,P.pd||dir);diode.material.color.set(p.taf>.1?'#ffffff':'#5c1024');diodeL.visible=p.taf>.05;diodeL.scale.setScalar(.7+p.taf*(1+.2*sin(temps*30)));puff.updateMatrixWorld(true);surAxe(puff,mainP,1.12,.3,.02,-.1);
 // vodka
 pose(vodka,[2.6,-4.4,2],p.vk,P.vd||dir);liquide.scale.y=1;liquide.scale.set(1,lerp(.98,.45,p.boit),1);vodka.updateMatrixWorld(true);surAxe(vodka,mainV,.52,.02,-.12,.1);
 // lasers
 for(const l of lasers){const f=p.fou,on=f>.02;l.gros.visible=on;l.fins.forEach((r,i)=>{r.visible=on||p.fins>.02;r.scale.set(on?1:p.fins*1.8+.01,on?1:p.fins*1.8+.01,1);r.rotation.set(.5*sin(temps*2.3+i*1.3),l.s*(.25+i*.2)+.35*sin(temps*1.9+i),0)});
  l.gros.rotation.set(.2+.24*sin(temps*3.1),l.s*(.42+.2*sin(temps*2.2)),0);const e=f*(1+.12*sin(temps*47));l.gros.scale.set(e,e,1);
  const c=max(p.charge*.8,f);l.l.visible=l.l2.visible=c>.02;l.l.scale.setScalar(.01+2.7*c*(1+.1*sin(temps*41)));l.l2.scale.setScalar(.01+1.2*c)}
 majFumee(dt);
 // décor (les flashs suivent le temps fort : moins de 3 par seconde)
 const u=led.material.uniforms;u.t.value+=dt*AMP;u.b.value=beat*AMP;u.f.value+=(max(p.fou,ec?max(0,pw-70)/45:0,p.pouvoir*.7)-u.f.value)*min(1,dt*6);
 faisceaux.forEach((m,i)=>{m.rotation.z=(.35+.25*p.fou)*sin(temps*(.8+p.fou)*AMP+i*1.7);m.material.opacity=.1+.09*beat*AMP+.08*p.fou});
 platines.forEach((o,i)=>o.rotation.y-=p.scr&&!i?-dt*p.scr*14:dt*(3.5+8*p.fou));foules.forEach((m,i)=>m.position.y=m.userData.y+abs(sin(rythme+i*.6))*(.04+.0026*pw+.1*p.foule)*AMP);
 key.color.set('#fff4ea').lerp(vert,p.fou*.35).lerp(glace,p.froid*.85).lerp(braiseC,p.brulant*.7);rim.intensity=.9+1.6*p.fou;
 const sh=(p.fou*.05+P.fl*.12+secoue*.02)*AMP;camera(p,dt,sh);majJauge(dt,p);majSortie(dt,p);musique();P.vue?.(p,dt)}
const vert=new T.Color('#ffb08a'),glace=new T.Color('#3f86ff'),braiseC=new T.Color('#ff5a1a');let dist=9;const HAUT=.36;
function taille(){const[w,h]=P.zone?P.zone():[innerWidth,innerHeight];ren.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(cam.fov*PI/360);dist=max(13.2,4.3/(2*t*cam.aspect)+1);if(P.studio){const k=w<h?.055:.03;cam.setViewOffset(w,h,0,h*k,w,h)}cam.updateProjectionMatrix();cadrage(t);fm.uniforms.h.value=ren.domElement.height/(2*t)}
addEventListener('resize',taille);taille();
addEventListener('pointermove',e=>{souris.x=e.clientX/innerWidth*2-1;souris.y=e.clientY/innerHeight*2-1});
const joueE=i=>{arrete();fil=max(0,FILE.indexOf(i));lance(i)},bouton=(t,f,p,id)=>{const b=document.createElement('button');if(id)b.id=id;b.textContent=t;b.onclick=f;p.append(b);return b};
bouton('Toutes ('+TOUTES.length+')',()=>$('menu').showModal(),$('jeu'),'toutes');bouton('Au hasard',()=>joueE(TOUTES[floor(random()*TOUTES.length)]),$('jeu'),'hasard');bouton(NOMS.sort,()=>joueE('sort'),$('jeu'),'sort');boutonsScene();
for(const i of TOUTES)if(i!=='sort')bouton(NOMS[i],()=>joueE(i),$('jeu'),i);
for(const[t,l]of GROUPES){const h=document.createElement('h3'),d=document.createElement('div');h.textContent=t;d.className='lot';$('liste').append(h,d);for(const i of l)bouton(NOMS[i],()=>{$('menu').close();joueE(i)},d)}
$('ferme').onclick=()=>$('menu').close();$('menu').onclick=e=>{if(e.target===$('menu'))$('menu').close()};
// sources de son
const lect=new Audio();lect.loop=true;let lectN=null,flux=null,microN=null;
let finDis=0;const dis=(t,ms)=>{clearTimeout(finDis);$('etat').textContent=t;if(ms)finDis=setTimeout(()=>dis(''),ms)};
function arrete(){if(!ecoute)return;if(ecoute==='tape'){ecoute=null;colere=0;return}ecoute=null;lect.pause();if(flux){flux.getTracks().forEach(t=>t.stop());microN.disconnect();flux=null}bruits.gain.value=1;prochain=0;dis('');$('micro').textContent='Mon micro';for(const i of['techno','lofi','morceau','micro'])$(i).setAttribute('aria-pressed','false')}
function allume(){if(!ac)initSon();sonOn=true;ac.resume();$('son').textContent='Couper le son';$('son').setAttribute('aria-pressed','true')}
function demarre(s){arrete();ecoute=s;$(s).setAttribute('aria-pressed','true');ref=s==='micro'?-20:-30;fond=-50;dbL=-60;dbT=-90;agit=basL=0;humE=-1;if(ac)raz();pw=min(pw,10);filtre.disconnect();filtre.connect(sortie);if(s==='techno'||s==='lofi'){filtre.connect(oreille);pas=0;prochain=0}choisit(0)}
$('techno').onclick=()=>{if(ecoute==='techno'){arrete();return suivant()}allume();demarre('techno')};
$('lofi').onclick=()=>{if(ecoute==='lofi'){arrete();return suivant()}allume();demarre('lofi')};
$('morceau').onclick=()=>{if(ecoute==='morceau'){arrete();return suivant()}$('fichier').click()};
async function joue(f){if(!f)return;allume();try{if(lect.src)URL.revokeObjectURL(lect.src);lect.src=URL.createObjectURL(f);if(!lectN){lectN=ac.createMediaElementSource(lect);lectN.connect(oreille);lectN.connect(sortie)}await lect.play();demarre('morceau');await lect.play();dis('Il écoute '+f.name,5000)}catch(e){arrete();dis('Ce fichier ne se lit pas ici. Essaie un MP3.')}}
$('fichier').onchange=e=>{joue(e.target.files[0]);e.target.value=''};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();joue(e.dataTransfer.files[0])});
// micro : la 1re autorisation recharge la page, on garde donc une note pour guider la personne au retour
const note=v=>{try{if(v===undefined)return sessionStorage.getItem('micro');v?sessionStorage.setItem('micro',v):sessionStorage.removeItem('micro')}catch(e){}};
$('micro').onclick=async()=>{if(ecoute==='micro'){arrete();return suivant()}allume();dis('Autorise le micro pour qu’il t’écoute.');const deja=note();note('1');
 try{if(!navigator.mediaDevices?.getUserMedia)throw{name:'Absent'};const f=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  note('');demarre('micro');flux=f;microN=ac.createMediaStreamSource(f);microN.connect(oreille);bruits.gain.value=0;$('micro').textContent='Stop micro';f.getAudioTracks()[0].onended=()=>{if(ecoute==='micro'){arrete();suivant();dis('Le micro s’est coupé.')}};dis('Mets de la musique : il cherche le tempo. Rien n’est enregistré.',6000)}
 catch(e){console.warn('micro',e.name,e.message);if(e.name!=='NotAllowedError')note('');dis(e.name==='NotFoundError'?'Aucun micro trouvé sur cet appareil.':e.name==='NotReadableError'?'Le micro est déjà pris par une autre appli. Ferme-la et réessaie.':'Micro bloqué. Autorise-le pour ce site dans les réglages de ton navigateur, puis réessaie.')}};
addEventListener('keydown',e=>{const m={1:'joint',2:'puff',3:'vodka',4:'fou',5:'sort'}[e.key];if(m)$(m).click()});
$('son').onclick=()=>{if(!ac)initSon();sonOn=!sonOn;sonOn?ac.resume():ac.suspend();$('son').textContent=sonOn?'Couper le son':'Mettre le son';$('son').setAttribute('aria-pressed',sonOn)};
$('plein').onclick=()=>{const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.())?.catch?.(()=>{})};
if(!document.fullscreenEnabled)$('plein').hidden=true;
// boucle, avec baisse de définition si l'appareil rame
let der=0,lent=0,arret=false;
function boucle(n){if(arret)return;requestAnimationFrame(boucle);const dt=min(.05,(n-der)/1000||.016);der=n;lent=lerp(lent,dt,.04);if(lent>.03&&ren.getPixelRatio()>.8){ren.setPixelRatio(ren.getPixelRatio()*.8);taille();lent=.016}pasDe(dt);ren.render(sc,cam)}
lance('joint');demarreScene();dis('Fais-lui écouter de la musique : il suit le tempo',9000);note('');requestAnimationFrame(boucle);
sc.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.isMeshBasicMaterial||m.isSpriteMaterial)m.toneMapped=false});
window.mascotte={get pw(){return pw},get mode(){return mode},forcer(v,t){arret=true;for(const f of fu)f.v=0;ecoute='test';force=v;pw=v;choisit(palier(v));for(let i=0;i<t*60;i++)pasDe(1/60);ren.render(sc,cam)},aller(m,t){arret=true;ecoute=null;for(const f of fu)f.v=0;for(const b of bouts){b.v=0;b.s.visible=false}pw=JAUGE[m];lance(m);while(mode===m&&tm<t)pasDe(1/60);ren.render(sc,cam)}};