
/* SEUS PROJETOS: uma linha para cada um, com o arquivo na mesma pasta */
const FAROL=[
 {nome:'Farol',info:'jogo normal',arquivo:'../farol-novo/?ui=esquerda',cor:'#ffd21f'},
 {nome:'Farol legacy',info:'versão antiga preservada',arquivo:'../jogos-vr/ultimo-farol/?ui=esquerda',cor:'#ffd21f'},
 {nome:'Farol modos',info:'versão anterior à normal',arquivo:'../farol-versoes/modos.html?ui=esquerda',cor:'#ffd21f'},
 {nome:'‹ Voltar',info:'menu principal',cor:'#aab2d0'},
];
const APPS=[
 {nome:'🎬 Editor',info:'importar vídeos',cor:'#2874f0',letra:'#fff',acao:()=>abrirJanela('editor')},
 {nome:'🖼️ Fotos',info:'vídeos e imagens',cor:'#2874f0',letra:'#fff',acao:()=>abrirJanela('fotos')},
 {nome:'⚙️ Ajustes',info:'em breve',cor:'#2874f0',letra:'#fff',acao:()=>abrirJanela('ajustes')},
 {nome:'🥽 Central RV',info:'hub de jogos e apps',cor:'#2874f0',letra:'#fff',acao:()=>abrir({arquivo:'../central-rv-nova/?ui=esquerda',entradaManual:true})},
];
FAROL[3].menu=APPS;

const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),R=Math.random;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(75,1,.1,200),eye=cam.clone();
const rd=new T.WebGLRenderer({antialias:true});
rd.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(rd.domElement);
const resize=()=>{
 const pt=innerHeight>innerWidth;
 const W=pt?innerHeight:innerWidth,H=pt?innerWidth:innerHeight;
 rd.setSize(W,H);
 const c=rd.domElement;
 if(pt){
   c.style.position='fixed';c.style.width=W+'px';c.style.height=H+'px';
   c.style.left=((innerWidth-W)/2)+'px';c.style.top=((innerHeight-H)/2)+'px';
   c.style.transform='rotate(90deg)';
 }else{
   c.style.position='';c.style.width=W+'px';c.style.height=H+'px';
   c.style.left='';c.style.top='';c.style.transform='';
 }
};
addEventListener('resize',resize);resize();
scene.background=new T.Color(0x0b1020);scene.add(cam);cam.position.set(0,1.6,0);
const grade=new T.GridHelper(80,80,0x3a4a8a,0x1c2550);scene.add(grade);
const pts=[];for(let i=0;i<600;i++){const a=R()*6.283,h=.05+R()*1.4;pts.push(Math.cos(a)*Math.cos(h)*90,Math.sin(h)*90,Math.sin(a)*Math.cos(h)*90)}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(pts,3));
scene.add(new T.Points(sg,new T.PointsMaterial({color:0xcfd8ff,size:1.5,sizeAttenuation:false})));

function panel(w,h,k=220){const c=document.createElement('canvas');c.width=w*k;c.height=h*k;
 const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true}));m.userData.soloOlhoEsquerdo=true;scene.add(m);
 m.draw=(a,b,bg,fg='#0b1020')=>{const x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);
  x.beginPath();x.roundRect(0,0,W,H,W*.2);x.fillStyle=bg;x.fill();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  x.font=`bold ${(b?42:32)*k/220}px system-ui`;x.fillText(a,W/2,b?H*.4:H/2,W-20);
  if(b){x.font=`${26*k/220}px system-ui`;x.fillText(b,W/2,H*.68,W-20)}t.needsUpdate=true};
 return m}
let cards=[];
const status=panel(2.2,.35),dica=panel(3,.3);
dica.draw('Olhe para um cartão para abrir',null,'#1c2550','#eef1ff');
const ret=new T.Mesh(new T.RingGeometry(.022,.032,24),new T.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true}));ret.userData.soloOlhoEsquerdo=true;
ret.position.z=-2;ret.renderOrder=999;cam.add(ret);

let base=0;let subMenu=null;
function place(o,ang,r,y){o.position.set(Math.sin(ang)*r,y,-Math.cos(ang)*r);o.lookAt(cam.position)}
function layout(){const n=cards.length,gap=Math.min(.85,2.6/Math.max(n-1,1)),fx=Math.sin(base),fz=-Math.cos(base),rx=Math.cos(base),rz=Math.sin(base);cards.forEach((c,i)=>{const d=(i-(n-1)/2)*gap;c.position.set(fx*3.2+rx*d,1.6,fz*3.2+rz*d);c.lookAt(cam.position)});place(status,base,3.2,2.95);place(dica,base,3.2,2.45);}
layout();
/* troca o conjunto de cartões e marca em cinza o que falta na pasta */
function mostrar(lista){cards.forEach(c=>scene.remove(c));
 cards=lista.map(a=>{const m=panel(.66,.66,400);m.app=a;m.pintar=on=>m.draw(a.nome,a.falta?'falta '+a.arquivo:a.info,on?a.cor:'#2a3360',on?a.letra||'#0b1020':'#eef1ff');m.pintar(false);
  if(a.arquivo)fetch(a.arquivo,{method:'HEAD'}).then(r=>{a.falta=!r.ok;m.pintar(m===hover)}).catch(()=>{});
  return m});
 layout();hover=null;dwell=0;lock=true}

let ac,bat;
function beep(f,d=.15){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.frequency.value=f;
 g.gain.setValueAtTime(.15,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}

let ori=null,mx=0,my=0;
const eu=new T.Euler(),q1=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),q0=new T.Quaternion();
addEventListener('deviceorientation',e=>{if(e.alpha!==null)ori=e});
addEventListener('pointermove',e=>{if(e.buttons){mx-=e.movementX*.005;my=Math.max(-1.4,Math.min(1.4,my-e.movementY*.005))}});
function look(){if(!ori){cam.rotation.set(my,mx,0,'YXZ');return}
 const r=Math.PI/180,o=((screen.orientation&&screen.orientation.angle)??window.orientation??0)*r;
 eu.set(ori.beta*r,ori.alpha*r,-ori.gamma*r,'YXZ');
 cam.quaternion.setFromEuler(eu).multiply(q1).multiply(q0.setFromAxisAngle(V(0,0,1),-o))}

/* abrir e fechar projetos sem sair da tela cheia */
let app=null,tilt=0,dwell=0,hover=null,lock=true,lost=0,ready=false,last=0,texto='';
const avisos=document.querySelectorAll('.aviso');
const avisar=s=>avisos.forEach(a=>{a.style.display=s?'block':'none';a.textContent=s});
function abrir(a){app=document.createElement('iframe');
 app.allow='accelerometer; gyroscope; magnetometer; autoplay; fullscreen; screen-wake-lock; camera; microphone';
 app.setAttribute('allowfullscreen','');
 if(!a.entradaManual)app.onload=()=>setTimeout(()=>{try{app.contentDocument.querySelector('[data-vr-entrar],#entrar').click()}catch(e){}},400);
 app.src=a.arquivo;document.body.append(app);tilt=0}
function fechar(){app.remove();app=null;avisar('');tilt=0;lock=true;ready=false;beep(440,.3)}

const fwd=V(0,0,-1),lado=V(1,0,0),dir=V();
function frame(t){const dt=Math.min((t-last)/1000,.05)||0;last=t;look();olharJanelas(dt);if(previa&&previa.tocando)desenharJanelas();
 if(app){lado.set(1,0,0).applyQuaternion(cam.quaternion);
  let grav=false;try{grav=!!app.contentWindow.gravando||!!app.contentDocument.querySelector('#btn.gravando')||!!app.contentDocument.querySelector('iframe')?.contentDocument?.querySelector('#btn.gravando')}catch(e){}
  tilt=!grav&&ori&&Math.abs(lado.y)>.6?tilt+dt:0;
  avisar(tilt>.4?'Voltando à central… '+Math.ceil(2.4-tilt):'');
  if(tilt>2.4)fechar();return}
 fwd.set(0,0,-1).applyQuaternion(cam.quaternion);const yaw=Math.atan2(fwd.x,-fwd.z);
 /* os cartões vêm até você se ficarem para trás */
 lost=Math.abs(Math.atan2(Math.sin(yaw-base),Math.cos(yaw-base)))>1.4?lost+dt:0;
 if(!ready&&ori){ready=true;base=yaw;layout();lost=0}
 const alvo=(hitJanelas()?null:cards.find(c=>fwd.angleTo(dir.copy(c.position).sub(cam.position))<.19))||null;
 if(!alvo)lock=false;
 if(alvo!==hover){if(hover)hover.pintar(false);if(alvo)alvo.pintar(true);hover=alvo;dwell=0;if(alvo)beep(700,.07)}
 cards.forEach(c=>c.scale.setScalar(c===hover?1.1:1));
 if(hover&&!lock&&!hover.app.falta)dwell+=dt;
 ret.scale.setScalar(1+dwell*2);
 if(dwell>DWELL_TEMPO){dwell=0;beep(1046,.4);if(hover.app.acao){hover.app.acao();return}if(hover.app.menu)mostrar(hover.app.menu);else abrir(hover.app);return}
 const agora=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+(bat?`  ·  Bateria ${Math.round(bat.level*100)}%`:'');
 if(agora!==texto){texto=agora;status.draw(agora,null,'#1c2550','#eef1ff')}
 cam.updateMatrixWorld();
 const sz=rd.getSize(new T.Vector2());const w=sz.x/2,h=sz.y;rd.setScissorTest(true);
 for(const s of[-1,1]){
  const x=s<0?0:w,ocultos=[];
  if(s>0)scene.traverse(o=>{if(o.userData.soloOlhoEsquerdo&&o.visible){ocultos.push(o);o.visible=false}});
  try{
   rd.setViewport(x,0,w,h);rd.setScissor(x,0,w,h);
   eye.copy(cam,false);eye.aspect=w/h;eye.updateProjectionMatrix();eye.translateX(s*.032);eye.updateMatrixWorld();rd.render(scene,eye);
  }finally{ocultos.forEach(o=>o.visible=true)}
 }
}

