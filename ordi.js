// VERSION SCÈNE : le son de l'ordi, la régie au clavier et à la souris. Se charge après spectacle.js.
(()=>{
const RG=regie,corps=document.body,mac=window.webkit?.messageHandlers?.boss,dit=m=>mac?.postMessage(m),c01=x=>min(1,max(0,x));
const garde=(k,v)=>{try{if(v===undefined)return localStorage.getItem('boss-'+k);localStorage.setItem('boss-'+k,v)}catch(e){return null}};
dis('');

/* ---------- Les sources de son ---------- */
let noeud=null,suite=0,recu=0,sourd=0,demande=false;
const arreteAvant=arrete;arrete=function(){const o=ecoute==='ordi';arreteAvant();$('ordi').setAttribute('aria-pressed','false');if(o&&mac)dit({a:'silence'})};
function branche(f,texte){demarre('ordi');flux=f;microN=ac.createMediaStreamSource(f);microN.connect(oreille);bruits.gain.value=0;sourd=0;f.getAudioTracks()[0].onended=()=>{if(ecoute==='ordi'){arrete();dis('Le son s’est coupé. Choisis une source pour reprendre.',7000)}};dis(texte||'',5000)}
$('ordi').onclick=async()=>{if(demande)return;demande=true;try{allume();
 if(mac){dit({a:'ecoute'});return}
 if(!navigator.mediaDevices?.getDisplayMedia)throw{name:'Absent'};
 dis('Coche « Partager aussi l’audio du système », puis choisis ton écran.');
 const f=await navigator.mediaDevices.getDisplayMedia({video:{width:320,frameRate:1},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,suppressLocalAudioPlayback:false},systemAudio:'include',monitorTypeSurfaces:'include',selfBrowserSurface:'exclude'});
 if(!f.getAudioTracks().length){f.getTracks().forEach(t=>t.stop());dis('L’audio n’était pas coché. Recommence et active « Partager aussi l’audio ».',9000);return}
 branche(f)}
 catch(e){dis(e.name==='Absent'?'Ce navigateur ne sait pas écouter l’ordi. Ouvre la page dans Chrome, ou lance l’app Mac.':e.name==='NotAllowedError'?'Partage annulé. Il lui faut l’audio pour danser.':'Impossible d’écouter l’ordi : '+(e.message||e.name),9000)}
 finally{demande=false}};
// l'app Mac envoie le son par petits morceaux (mono, float32, base64)
window.sonMac={
 pret(){if(!ac)allume();demarre('ordi');bruits.gain.value=0;noeud??=ac.createGain();noeud.connect(oreille);suite=0;recu=performance.now();sourd=0;dis('')},
 erreur(m){if(ecoute==='ordi')arrete();dis(m,14000)},
 pcm(b64,hz){if(ecoute!=='ordi'||!noeud)return;recu=performance.now();const s=atob(b64),o=new Uint8Array(s.length);for(let i=0;i<s.length;i++)o[i]=s.charCodeAt(i);const d=new Float32Array(o.buffer);if(!d.length)return;
  const b=ac.createBuffer(1,d.length,hz);b.copyToChannel(d,0);const n=ac.createBufferSource();n.buffer=b;n.connect(noeud);const t=ac.currentTime;if(suite<t+.004||suite>t+.25)suite=t+.025;n.start(suite);suite+=b.duration}};
if(mac){$('liEntree').hidden=true;$('aideOrdi').textContent='Spotify, YouTube, ton logiciel de mix : tout ce qui sort du Mac'}
else if(!navigator.mediaDevices?.getDisplayMedia)$('aideOrdi').textContent='Marche dans Chrome ou avec l’app Mac';
const ouvre=async id=>{allume();const f=await navigator.mediaDevices.getUserMedia({audio:{...(id?{deviceId:{exact:id}}:{}),echoCancellation:false,noiseSuppression:false,autoGainControl:false}});return f};
$('entree').onclick=async()=>{const z=$('entrees');if(!z.hidden){z.hidden=true;return}try{const f=await ouvre();f.getTracks().forEach(t=>t.stop());const l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId!=='default');z.replaceChildren(...l.map((d,i)=>{const b=document.createElement('button');b.textContent=d.label||'Entrée '+(i+1);b.onclick=async()=>{try{branche(await ouvre(d.deviceId))}catch(e){dis('Cette entrée ne répond pas.',6000)}};return b}));z.hidden=false}catch(e){dis('Autorise l’accès à l’audio pour choisir une entrée.',7000)}};
$('source').onclick=()=>arrete();

/* ---------- Nom sur scène ---------- */
const nom=$('nom');nom.value=garde('nom')||nom.value;RG.renomme(nom.value);nom.oninput=()=>{RG.renomme(nom.value);garde('nom',nom.value)};nom.onkeydown=e=>{if(e.key==='Enter')nom.blur()};

/* ---------- Régie ---------- */
const bouton=(z,h,f)=>{const b=document.createElement('button');b.innerHTML=h;b.onclick=f;z.append(b);return b};
const bD=RG.DECORS.map((d,i)=>bouton($('decors'),d+`<kbd>${i+1}</kbd>`,()=>RG.vers(i,true))),bA=bouton($('decors'),'Auto<kbd>0</kbd>',()=>{RG.auto=true;majRegie()});
const bC=RG.PALETTES.map(([n,a,b],i)=>{const x=bouton($('couleurs'),`<i style="--a:${a};--b:${b}"></i>`,()=>teinte(i));x.setAttribute('aria-label','Couleurs '+n);x.title=n;return x});
const teinte=i=>{RG.teinte(i);garde('palette',RG.palette)};
let montreJauge=false;
const bascule={laser(){RG.laser=RG.laser===null?true:RG.laser?false:null;dis(RG.laser===null?'Lasers automatiques':RG.laser?'Lasers allumés':'Lasers éteints',1200)},echo(){RG.echo=!RG.echo},kaleido(){RG.kaleido=!RG.kaleido},noir(){RG.noir=!RG.noir},jauge(){montreJauge=!montreJauge}};
const fait=e=>{bascule[e]();majRegie()};
const bE=[...document.querySelectorAll('[data-e]')];for(const b of bE)b.onclick=()=>fait(b.dataset.e);
function majRegie(){bD.forEach((b,i)=>b.setAttribute('aria-pressed',i===RG.decor));bA.setAttribute('aria-pressed',RG.auto);bC.forEach((b,i)=>b.setAttribute('aria-pressed',i===RG.palette));for(const b of bE)b.setAttribute('aria-pressed',b.dataset.e==='jauge'?montreJauge:!!RG[b.dataset.e]);
 const p=RG.PALETTES[RG.palette];corps.style.setProperty('--c1',p[1]);corps.style.setProperty('--c2',p[2])}
RG.surDecor=majRegie;RG.teinte(+(garde('palette')||0));majRegie();
const plein=()=>mac?dit({a:'plein'}):$('plein').onclick0();$('plein').onclick0=$('plein').onclick;$('plein').onclick=plein;if(mac)$('plein').hidden=false;
const T2=$('touches'),aide=()=>T2.open?T2.close():T2.showModal();$('aide').onclick=aide;$('fermeT').onclick=()=>T2.close();T2.onclick=e=>{if(e.target===T2)T2.close()};

/* ---------- Montée et drop ---------- */
let tient=false,cran=0;
const monte=()=>{if(tient||!ecoute)return;tient=true},lache=()=>{if(!tient)return;tient=false;const fort=RG.montee>.25;RG.montee=0;if(fort){RG.drop();lance(cran++%3===2?'mains':'fou')}};
$('monte').addEventListener('pointerdown',monte);addEventListener('pointerup',lache);addEventListener('pointercancel',lache);addEventListener('blur',lache);

/* ---------- Clavier (celui de la scène, et celui de la régie à part) ---------- */
const autres=()=>[...$('jeu').children].filter(b=>!['toutes','hasard','studio','sort'].includes(b.id));
const emote=s=>{const l=autres(),i=l.findIndex(b=>b.id===mode);l[(i+s+l.length)%l.length]?.click()};
function touche(k){if(k==='arrowright'||k==='arrowleft')emote(k==='arrowright'?1:-1);else if(k>='1'&&k<='5'&&k.length===1){RG.vers(+k-1,true);majRegie()}else if(k==='0'){RG.auto=true;majRegie()}
 else if(k==='c')teinte(RG.palette+1);else if(k==='f')plein();else if(k==='h')aide();else if(k==='x')$('sort').click();else if(k==='t')tapeTempo();else if(k==='r')recale();else if(k==='a')tempoAuto();else if(k==='m')$('midi').click();else if(k==='p')$('apart').click();
 else{const m={l:'laser',e:'echo',k:'kaleido',n:'noir',j:'jauge'}[k];if(!m)return false;fait(m)}return true}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('input'))return;const k=e.key.toLowerCase();if(k.length===1&&(k>='0'&&k<='9'||'tramp'.includes(k)))e.stopPropagation();if($('menu').open||T2.open&&k!=='h')return;
 if(k===' '){if(!ecoute)return;e.preventDefault();if(document.activeElement!==corps)document.activeElement.blur();if(!e.repeat)monte();return}
 if(k==='escape'&&apprend){$('midi').click();return}
 if(k==='arrowright'||k==='arrowleft'){e.preventDefault();emote(k==='arrowright'?1:-1);return}if(!e.repeat)touche(k)},true);
addEventListener('keyup',e=>{if(e.key===' '){if(tient)e.preventDefault();lache()}},true);

/* ---------- Tempo : tout seul, tapé à la main, ou donné par l'horloge MIDI ---------- */
let main=null,tapes=[];const suisAvant=suisTempo,heure=()=>ac?ac.currentTime:0;
suisTempo=function(dt,bruyant,n){if(!main)return suisAvant(dt,bruyant,n);
 TP.ok=true;TP.bpm=main.bpm;TP.coup=main.coup;TP.force+=(n-TP.force)*min(1,dt*.5);TP.furie=furie(main.bpm,3.2,TP.force);const g=TP.furie,h=g<(TP.hum===0?.42:.38)?0:g<(TP.hum===2?.54:.58)?1:2;if(h!==TP.hum)TP.hum=h};
const calque=(bpm,coup)=>{main={bpm,coup};TP.ok=true;TP.bpm=bpm;TP.coup=coup};
function tapeTempo(){if(!ac)return;const t=heure();if(tapes.length&&t-tapes.at(-1)>2)tapes=[];tapes.push(t);if(tapes.length>8)tapes.shift();const n=tapes.length;if(n<4){dis('Tape encore '+(4-n)+' fois',1500);return}
 let b=60*(n-1)/(tapes[n-1]-tapes[0]);while(b<60)b*=2;while(b>200)b/=2;calque(b,t);dis(Math.round(b)+' BPM, calé à la main',1800)}
function recale(){if(!ac||!TP.ok&&!main){dis('Pas encore de tempo à recaler. Tape-le avec T.',2500);return}calque(main?.bpm||TP.bpm,heure());ph=Math.round(ph/4)*4;dis('Recalé sur le premier temps',1500)}
function tempoAuto(){if(main){main=null;raz()}tapes=[];dis('Il cherche le tempo tout seul',1500)}
$('tempo').onclick=tapeTempo;$('recale').onclick=recale;$('tempoAuto').onclick=tempoAuto;
let tops=[],nTop=0;function horloge(o){if(!ac)return;if(o===0xFA){tops=[];nTop=0;return}if(o!==0xF8)return;const t=heure();if(tops.length&&t-tops.at(-1)>.5){tops=[];nTop=0}tops.push(t);if(tops.length>97)tops.shift();if(nTop++%24===0&&tops.length>=49)calque(60/((t-tops[0])/(tops.length-1)*24),t)}

/* ---------- Le logo à la place du nom ---------- */
function prendsLogo(u,range){const i=new Image();i.onload=()=>{if(!RG.metsLogo(i)){dis('Je ne distingue pas le logo du fond. Essaie un PNG transparent.',6000);return}$('sansLogo').hidden=false;if(range){const c=document.createElement('canvas');c.width=RG.logo.width;c.height=RG.logo.height;c.getContext('2d').drawImage(RG.logo,0,0);garde('logo',c.toDataURL());RG.vers(2,true);majRegie();dis('Ton logo est sur scène',2500)}};i.onerror=()=>range&&dis('Cette image ne s’ouvre pas.',5000);i.src=u}
const fichierImage=f=>{const r=new FileReader();r.onload=()=>prendsLogo(r.result,true);r.readAsDataURL(f)};
$('logo').onclick=()=>$('fichierLogo').click();$('fichierLogo').onchange=e=>{const f=e.target.files[0];if(f)fichierImage(f);e.target.value=''};
$('sansLogo').onclick=()=>{RG.metsLogo(null);garde('logo','');$('sansLogo').hidden=true};if(garde('logo'))prendsLogo(garde('logo'));
addEventListener('drop',e=>{const f=e.dataTransfer?.files[0];if(f?.type.startsWith('image/')){e.preventDefault();e.stopImmediatePropagation();fichierImage(f)}},true);

/* ---------- Une seule liste de commandes, pour la souris, le MIDI et la régie à part ---------- */
const nomme=(l,p)=>l.forEach((b,i)=>b.dataset.m=p+i);nomme(bD,'decor');bA.dataset.m='decorAuto';nomme(bC,'couleur');for(const b of bE)b.dataset.m=b.dataset.e;for(const i of['monte','tempo','recale','tempoAuto'])$(i).dataset.m=i;
const marqueJeu=()=>{for(const b of $('jeu').children)b.dataset.m='emote-'+b.id};marqueJeu();
const cible=m=>document.querySelector(`#regie [data-m="${CSS.escape(m)}"]`);
let molette=0;function commande(m,v,continu){ // v de 0 à 1
 if(m==='monte'){if(continu){if(!ecoute)return;if(v<.04&&molette>.25){molette=0;RG.montee=0;RG.drop();lance('fou')}else molette=v}else v>0?monte():lache();return}
 if(v>0)cible(m)?.click()}

/* ---------- MIDI : on clique une commande, on touche un pad, c'est relié ---------- */
let apprend=false,visee_=null,liens={},etatCC={};try{liens=JSON.parse(garde('midi')||'{}')}catch(e){}
const vise1=b=>{document.querySelector('.vise')?.classList.remove('vise');visee_=b;b?.classList.add('vise')};
async function ouvreMidi(){if(mac){dit({a:'midi'});return true}try{const a=await navigator.requestMIDIAccess();const b=()=>{for(const i of a.inputs.values())i.onmidimessage=e=>bossMidi(...e.data)};b();a.onstatechange=b;if(!a.inputs.size)dis('Aucun contrôleur branché pour l’instant.',5000);return true}catch(e){dis('MIDI indisponible ici. Ouvre la page dans Chrome, ou lance l’app Mac.',7000);return false}}
$('midi').onclick=async()=>{if(!apprend&&!await ouvreMidi())return;apprend=!apprend;corps.classList.toggle('apprend',apprend);$('midi').setAttribute('aria-pressed',apprend);vise1(null);dis(apprend?'Clique une commande, puis touche un pad ou un bouton de ton contrôleur':'',apprend?1e6:0)};
$('regie').addEventListener('click',e=>{if(!apprend)return;const b=e.target.closest('[data-m]');if(!b)return;e.stopPropagation();e.preventDefault();vise1(b);dis('Touche un pad pour '+(b.getAttribute('aria-label')||'« '+etiquette(b).t+' »'),1e6)},true);
window.bossMidiEtat=n=>{if(apprend&&!n)dis('Aucun contrôleur branché. Branche-le, il sera reconnu tout seul.',6000)};
window.bossMidi=(o,a=0,b=0)=>{if(o>=0xF8){horloge(o);return}const t=o&0xF0,note=t===0x90||t===0x80,cc=t===0xB0;if(!note&&!cc)return;const c=(cc?'c':'n')+(o&15)+'.'+a,v=t===0x80?0:b/127;
 if(apprend){if(visee_&&v>0){liens[c]=visee_.dataset.m;garde('midi',JSON.stringify(liens));dis('Relié. Une autre commande, ou M pour finir.',1e6);vise1(null)}return}
 const m=liens[c];if(!m)return;if(cc&&m!=='monte'){const h=v>=.5,av=etatCC[c];etatCC[c]=h;if(h&&!av)commande(m,1)}else commande(m,v,cc)};
if(Object.keys(liens).length&&mac)dit({a:'midi'});

/* ---------- Régie à part : le public ne voit que le spectacle ---------- */
let fenetre=null,vuA=-1e9,envoiA=0,vignetteA=0;const mini=document.createElement('canvas');mini.width=384;mini.height=216;const mg=mini.getContext('2d');
const envoie=o=>mac?dit({a:'relais',vers:'regie',m:JSON.stringify(o)}):fenetre?.postMessage(o,'*');
$('apart').onclick=()=>{if(mac)dit({a:'regie'});else if(!(fenetre=open('telecommande.html','regieBoss','width=1040,height=760')))dis('Le navigateur a bloqué la fenêtre. Autorise-la, puis recommence.',6000)};
const etiquette=b=>({m:b.dataset.m,t:[...b.childNodes].filter(n=>n.nodeType===3||n.tagName==='B').map(n=>n.textContent).join('').trim(),k:b.querySelector('kbd')?.textContent||'',on:b.getAttribute('aria-pressed')==='true',a:b.querySelector('i')?.style.getPropertyValue('--a')||'',b:b.querySelector('i')?.style.getPropertyValue('--b')||'',l:b.getAttribute('aria-label')||''});
const lot=id=>[...$(id).querySelectorAll('[data-m]')].map(etiquette);
window.bossRecoit=o=>{if(typeof o==='string')o=JSON.parse(o);if(o.de!=='regie')return;vuA=performance.now();
 if(o.la)envoie({de:'scene',lots:{decors:lot('decors'),couleurs:lot('couleurs'),effets:lot('effets'),jeu:lot('jeu').filter(b=>!/toutes|studio/.test(b.m))},mac:!!mac,nom:nom.value});
 if(o.midi)$('midi').click();if(o.m)cible(o.m)?.click();if(o.touche==='espace')apprend?o.v&&$('monte').click():o.v?monte():lache();else if(o.touche)touche(o.touche);
 if(o.nom!==undefined){nom.value=o.nom;nom.oninput()}if(o.source&&mac)o.source==='stop'?arrete():$(o.source)?.click()};
addEventListener('message',e=>{if(fenetre&&e.source===fenetre)bossRecoit(e.data)});
(function relais(){requestAnimationFrame(relais);const t=performance.now(),la=t-vuA<3000;if(corps.classList.contains('deporte')!==la)corps.classList.toggle('deporte',la);if(!la||t-envoiA<100)return;envoiA=t;
 const o={de:'scene',on:[...document.querySelectorAll('#regie [data-m][aria-pressed=true]')].map(b=>b.dataset.m),mode,bpm:TP.ok?Math.round(TP.bpm):0,manuel:!!main,apprend,bat:pulse,bandes:Array.from(RG.bandes,(v,i)=>i%2?0:Math.round(v*100)).filter((v,i)=>i%2===0),ecoute,montee:RG.montee,etat:$('etat').textContent,c:[RG.PALETTES[RG.palette][1],RG.PALETTES[RG.palette][2]]};
 if(t-vignetteA>330){vignetteA=t;mg.drawImage(ren.domElement,0,0,384,216);o.vue=mini.toDataURL('image/jpeg',.6)}envoie(o)})();

/* ---------- Souris : sur lui c'est une tape, ailleurs on prend les projecteurs ---------- */
const plan=new T.Plane(V(0,0,1),-.4),ray=new T.Raycaster(),pt=new T.Vector2(),but=V(0,0,0);
const vise=e=>{pt.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pt,cam);return ray.ray.intersectPlane(plan,but)};
addEventListener('pointerdown',e=>{if(e.target!==ren.domElement||!vise(e))return;if(Math.hypot(but.x,(but.y-.2)*.85)>2.5){e.stopPropagation();RG.cible=but}},true);
addEventListener('pointermove',e=>{if(RG.cible)vise(e)});for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>{RG.cible=null});

/* ---------- À chaque image ---------- */
const nv=$('niveau').getContext('2d'),vueAvant=P.vue;let lanceAvant=null,muet=false;
P.vue=(p,dt)=>{RG.montee=tient?min(1,RG.montee+dt/2.4):molette>.04?molette:max(0,min(.7,(RG.vide-2)/7));vueAvant(p,dt);
 const on=!!ecoute&&ecoute!=='tape';if(on!==lanceAvant){lanceAvant=on;corps.classList.toggle('lance',on);if(on){document.activeElement?.blur();veille()}else corps.classList.remove('calme')}
 jauge.visible=montreJauge;if(on){const x=$('tempo');x.style.setProperty('--bat',pulse.toFixed(2));const t=TP.ok?Math.round(TP.bpm)+(main?'':' auto'):'auto';if(x.children[1].textContent!==t)x.children[1].textContent=t}
 // rien n'arrive : on le dit, au lieu de laisser croire que ça marche
 if(ecoute==='ordi'){let m=0;for(let i=0;i<spectre.length;i+=8)m=max(m,spectre[i]);sourd=m>25?0:sourd+dt;if(sourd>5&&!muet){muet=true;dis(mac&&performance.now()-recu>3000?'Le Mac ne m’envoie pas de son. Vérifie l’autorisation « Enregistrement audio du système » dans les Réglages.':'Je n’entends rien. Lance un morceau sur l’ordi.')}else if(sourd===0&&muet){muet=false;dis('')}}
 if(on&&!corps.classList.contains('calme')){nv.clearRect(0,0,264,52);nv.fillStyle=getComputedStyle(corps).getPropertyValue('--c1');const b=RG.bandes;for(let i=0;i<32;i++){const h=max(2,b[i*2]*50);nv.fillRect(i*8.25,52-h,5,h)}}};
let verrou=null;const veille=async()=>{try{verrou=await navigator.wakeLock?.request('screen')}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ecoute)veille()});
})();
