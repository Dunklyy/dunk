/* ---------- Le tempo : trouve la vitesse de la musique et son humeur (chill, ça groove, énervé) ---------- */
// Une « attaque » = le son qui monte d'un coup. On cherche l'écart régulier entre les attaques.
const FE=100; // mesures par seconde
function chercheTempo(o){ // o : attaques (100 par seconde, la plus récente à la fin)
 const N=o.length;if(N<FE*4)return null;const x=new Float32Array(N),W=FE*.6|0;let s=0,m2=0;const cum=new Float64Array(N+1);for(let i=0;i<N;i++)cum[i+1]=cum[i]+o[i];
 for(let i=0;i<N;i++){const a=Math.max(0,i-W),b=Math.min(N,i+W);x[i]=Math.max(0,o[i]-(cum[b]-cum[a])/(b-a)*1.1);s+=x[i]}
 const fort=[...x].sort((a,b)=>b-a)[Math.floor(N*.02)]*.2;s/=N;let act=0,der=-99;for(let i=0;i<N;i++){if(x[i]>fort&&x[i]>=(x[i-1]||0)&&x[i]>=(x[i+1]||0)&&i-der>8){act++;der=i}}for(let i=0;i<N;i++){x[i]-=s;m2+=x[i]*x[i]}if(m2<1e-6)return null;
 const LM=Math.min(N*.62|0,FE*4.4|0),r=new Float32Array(LM+2);for(let l=20;l<=LM;l++){let q=0;for(let i=l;i<N;i++)q+=x[i]*x[i-l];r[l]=q/m2*N/(N-l)}
 const li=l=>{if(l>=LM||l<21)return 0;const a=l|0,f=l-a;return r[a]+(r[a+1]-r[a])*f},pic=(l,d)=>{let b=0;for(let q=l-d;q<=l+d;q+=.5)b=Math.max(b,li(q));return b};
 let mi=0,sc=-1;for(let b=58;b<=192;b+=.5){const L=60*FE/b,v=(li(L)+li(2*L)+.2*li(3*L)+li(4*L))/3.2*Math.exp(-.5*(Math.log2(b/116)/.95)**2);if(v>sc){sc=v;mi=b}}
 // le quadruple du temps donne une valeur bien plus précise
 let L=60*FE/mi;for(const k of[2,4]){const c=L*k;if(c+3<LM){let b=-1,bl=c;for(let q=c-2.5*k/2;q<=c+2.5*k/2;q+=.25){const v=li(q);if(v>b){b=v;bl=q}}if(b>.05)L=bl/k}}
 const conf=(pic(L,1)+pic(2*L,1.5))/2;let ph=0,pb=-1e9;for(let d=0;d<L;d+=.5){let q=0;for(let k=0;k<8&&N-1-d-k*L>=1;k++){const i=N-1-d-k*L;q+=x[i|0]+.5*(x[(i|0)-1]||0)+.5*(x[(i|0)+1]||0)}if(q>pb){pb=q;ph=d}}
 const dens=act/(N/FE);let bpm=60*FE/L;
 // moitié ou double ? le nombre d'attaques par seconde tranche
 if(bpm>=136&&dens<3.3)bpm/=2;else if(conf>.5&&(bpm<=96&&dens>=5||bpm>=80&&bpm<=92&&dens>=4.4))bpm*=2;
 return{bpm,conf,phase:ph/FE,dens}}
// de 0 (tout doux) à 1 (furieux) : surtout la vitesse, un peu la nervosité du son
const furie=(bpm,dens,force)=>{const v=Math.min(1,Math.max(0,(bpm-70)/80)),d=Math.min(1,Math.max(0,(dens-2)/5));return .62*v+.23*d+.15*force};
/* En direct : trois oreilles (graves, médiums, aigus) branchées sur ce que le boss entend */
const HUMEURS=[['Chill','Musique chill : il fume tranquille'],['Ça groove','Ça groove : il danse'],['Énervé','Musique énervée : il s’énerve']];
const TP={ok:false,bpm:0,hum:-1,furie:0,force:.5,debut:0,cand:0,sur:0,rate:0};
let oreilles=null,envs=null,dernE=0,reste=0,histo=[],prochT=0,tHum=0;
function raz(){TP.ok=false;TP.bpm=0;TP.hum=-1;TP.furie=0;TP.debut=0;TP.sur=TP.rate=0;histo=[];envs=[0,1,2].map(()=>({l:null,mx:1e-9}));if(ac)dernE=Math.round(ac.currentTime*ac.sampleRate);prochT=0;tHum=0}
function suisTempo(dt,bruyant,n){if(!oreilles){oreilles=[['lowpass',150,.7],['bandpass',800,.4],['highpass',5000,.7]].map(([t,f,q])=>{const b=ac.createBiquadFilter(),a=ac.createAnalyser();b.type=t;b.frequency.value=f;b.Q.value=q;a.fftSize=32768;oreille.connect(b);b.connect(a);return{a,d:new Float32Array(32768)}});raz()}
 const sr=ac.sampleRate,H=Math.round(sr/FE),ici=Math.round(ac.currentTime*sr);let neuf=ici-dernE;if(neuf<H)return;if(neuf>32768){for(let i=0;i<(neuf-32768)/H;i++)histo.push(0);neuf=32768}const nh=Math.floor(neuf/H);dernE=ici-(neuf-nh*H);const att=new Float32Array(nh);
 oreilles.forEach(({a,d},b)=>{a.getFloatTimeDomainData(d);const e=envs[b];let i=32768-neuf;for(let h=0;h<nh;h++){let q=0;for(let k=0;k<H;k++,i++)q+=d[i]*d[i];q/=H;e.mx=Math.max(q,e.mx*.9985,1e-9);const v=Math.log1p(200*q/e.mx);if(e.l!==null)att[h]+=Math.max(0,v-e.l)*[1,.8,.6][b];e.l=e.l===null?v:e.l+(v-e.l)*(v>e.l?.55:.35)}});
 for(const v of att)histo.push(bruyant?v:0);if(histo.length>FE*10)histo.splice(0,histo.length-FE*10);TP.force+=(n-TP.force)*Math.min(1,dt*.5);
 if(!bruyant){TP.silence=(TP.silence||0)+dt;if(TP.silence>2.5&&(TP.ok||TP.debut)){const f=TP.force;raz();TP.force=f}return}TP.silence=0;TP.debut||=temps;
 if(temps<prochT||histo.length<FE*4.5)return;prochT=temps+.5;const pres=(a,b)=>Math.abs(a/b-1)<.035;
 // la musique a changé ? les 5 dernières secondes ne collent plus : on oublie le morceau d'avant
 if(TP.ok&&histo.length>FE*7){const q=chercheTempo(histo.slice(-FE*5.2|0)),pareil=q&&[.5,2/3,1,1.5,2].some(k=>pres(q.bpm*k,TP.bpm));TP.chg=q&&q.conf>.36&&!pareil?(TP.chg||0)+1:0;if(TP.chg>=2){histo=histo.slice(-FE*5.2|0);TP.chg=0;TP.ok=false;TP.hum=-1;TP.cand=q.bpm;TP.sur=1}}
 const t=chercheTempo(histo);if(t&&ecoute==='techno'&&pres(t.bpm*2,BPM))t.bpm=BPM;
 if(!t||t.conf<(TP.ok?.2:.27)){if(TP.ok&&++TP.rate>9)TP.ok=false,TP.hum=-1;TP.sur=0;return}TP.rate=0;
 if(TP.ok&&pres(t.bpm,TP.bpm)){TP.bpm+=(t.bpm-TP.bpm)*.35;TP.sur=0}else{if(pres(t.bpm,TP.cand))TP.sur++;else{TP.cand=t.bpm;TP.sur=0}if(TP.sur>=(TP.ok?4:1)){TP.bpm=t.bpm;TP.ok=true;TP.sur=0;TP.hum=-1}}
 if(!TP.ok)return;TP.coup=ac.currentTime-t.phase-(ici-dernE)/sr;const f=furie(TP.bpm,t.dens,TP.force);TP.furie=TP.hum<0?f:TP.furie+(f-TP.furie)*.3;
 // un cran de marge, pour ne pas changer d'humeur à chaque mesure
 const g=TP.furie,h=g<(TP.hum===0?.42:.38)?0:g<(TP.hum===2?.54:.58)?1:2;if(h!==TP.hum&&(TP.hum<0||(tHum+=1)>4)){TP.hum=h;tHum=0;attente=9;if(ecoute)dis(HUMEURS[h][1],5000)}else if(h===TP.hum)tHum=0}
// puissance visée : le tempo donne la fourchette, le volume la fait vivre dedans
const visee=n=>TP.hum===0?14+18*n:TP.hum===1?37+18*n:Math.min(100,56+30*Math.min(1,(TP.furie-.54)/.36)+17*n);
const surTempo=()=>TP.ok&&ecoute&&ecoute!=='tape';
if(typeof module!=='undefined')module.exports={chercheTempo,furie,FE};
