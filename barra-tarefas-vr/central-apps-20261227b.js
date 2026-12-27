/* ===== janelas flutuantes (Web, Fotos, Ajustes) ===== */
const JANELAS=[];
const rc=new T.Raycaster();
const TAM={web:[2.0,1.2],ajustes:[1.6,1.1],fotos:[2.4,1.6]};
const PPM=400;
const SITES={g:'https://www.google.com',yt:'https://www.youtube.com',wiki:'https://pt.wikipedia.org',webxr:'https://immersive-web.github.io/webxr-samples/'};
let DWELL_TEMPO=1.6;
const fileIn=document.createElement('input');fileIn.type='file';fileIn.multiple=true;fileIn.accept='image/*';fileIn.hidden=true;document.body.append(fileIn);
fileIn.onchange=()=>{const j=JANELAS.find(q=>q.tipo==='fotos');if(!j)return;
  [...fileIn.files].forEach(f=>{if(j.imgs.length>=8)return;const im=new Image();im.onload=()=>desenharJanelas();im.src=URL.createObjectURL(f);j.imgs.push(im)});
  fileIn.value='';desenharJanelas()};

function criarJanela(tipo){
  const [w,h]=TAM[tipo];
  const c=document.createElement('canvas');c.width=w*PPM;c.height=h*PPM;
  const tex=new T.CanvasTexture(c);tex.minFilter=T.LinearFilter;
  const bc=document.createElement('canvas');bc.width=Math.round(w*.6*PPM);bc.height=Math.round(.12*PPM);
  const btex=new T.CanvasTexture(bc);
  const grupo=new T.Group();
  const corpo=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true}));
  const barra=new T.Mesh(new T.PlaneGeometry(w*.6,.12),new T.MeshBasicMaterial({map:btex,transparent:true}));
  barra.position.set(0,-h/2-.12,0);
  grupo.add(corpo,barra);
  scene.add(grupo);
  const j={tipo,w,h,c,tex,bc,btex,grupo,corpo,barra,botoes:[],imgs:[],arrastando:false};
  corpo.userData.j=j;barra.userData.j=j;
  JANELAS.push(j);
  return j;
}

function botao(j,x0,y0,w0,h0,rotulo,id,cor){
  const x=j.c.getContext('2d');
  x.beginPath();x.roundRect(x0,y0,w0,h0,28);x.fillStyle=cor||'#2f323a';x.fill();
  x.fillStyle='#eef1ff';x.font='38px system-ui';x.textAlign='center';x.textBaseline='middle';
  x.fillText(rotulo,x0+w0/2,y0+h0/2);
  j.botoes.push({x:x0,y:y0,w:w0,h:h0,id});
}

function desenharJanela(j){
  const x=j.c.getContext('2d'),W=j.c.width,H=j.c.height;
  x.clearRect(0,0,W,H);
  x.beginPath();x.roundRect(0,0,W,H,40);x.fillStyle='#1c2033';x.fill();
  x.fillStyle='#eef1ff';x.textAlign='center';x.textBaseline='middle';
  x.font='bold 40px system-ui';
  x.fillText({web:'Web',ajustes:'Ajustes',fotos:'Fotos e vídeos'}[j.tipo],W/2,50);
  j.botoes=[];
  botao(j,W-110,14,90,72,'✕','fechar','#2f323a');

  if(j.tipo==='ajustes'){
    x.fillStyle='#eef1ff';x.font='36px system-ui';
    x.fillText('Tempo do olhar: '+DWELL_TEMPO.toFixed(1).replace('.',',')+' s',W/2,140);
    botao(j,60,190,240,110,'−0,5 s','menos');
    botao(j,340,190,240,110,'+0,5 s','mais');
  }
  if(j.tipo==='web'){
    x.beginPath();x.roundRect(40,100,W-80,70,35);x.fillStyle='#0b1020';x.fill();
    x.fillStyle='#a3a7b0';x.font='32px system-ui';x.textAlign='left';
    x.fillText('🔒  Escolha um atalho abaixo',70,135);
    x.textAlign='center';
    botao(j,40,200,340,110,'Google','g');
    botao(j,420,200,340,110,'YouTube','yt');
    botao(j,40,335,340,110,'Wikipédia','wiki');
    botao(j,420,335,340,110,'WebXR','webxr');
  }
  if(j.tipo==='fotos'){
    botao(j,40,110,300,90,'Escolher fotos','escolher','#2874f0');
    if(!j.imgs.length){
      x.fillStyle='#a3a7b0';x.font='32px system-ui';
      x.fillText('Nenhuma foto escolhida ainda.',W/2,300);
    }
    j.imgs.forEach((im,i)=>{
      const col=i%4,row=Math.floor(i/4);
      const x0=40+col*225,y0=230+row*200;
      if(im.complete&&im.naturalWidth){
        x.save();x.beginPath();x.roundRect(x0,y0,200,180,24);x.clip();
        const s=Math.max(200/im.naturalWidth,180/im.naturalHeight);
        const dw=im.naturalWidth*s,dh=im.naturalHeight*s;
        x.drawImage(im,x0+(200-dw)/2,y0+(180-dh)/2,dw,dh);
        x.restore();
      }
      j.botoes.push({x:x0,y:y0,w:200,h:180,id:'foto',i});
    });
  }
  j.tex.needsUpdate=true;
}

function desenharBarra(j){
  const x=j.bc.getContext('2d'),W=j.bc.width,H=j.bc.height;
  x.clearRect(0,0,W,H);
  x.beginPath();x.roundRect(0,0,W,H,H/2);
  x.fillStyle=j.arrastando?'#ffd27a':'rgba(255,255,255,.45)';x.fill();
  j.btex.needsUpdate=true;
}

function desenharJanelas(){JANELAS.forEach(j=>{desenharJanela(j);desenharBarra(j)})}

function abrirJanela(tipo){
  if(JANELAS.some(q=>q.tipo===tipo))return;
  const j=criarJanela(tipo);
  const f=V(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();
  j.grupo.position.copy(cam.position).addScaledVector(f,2.6);
  j.grupo.position.y=1.0;
  j.grupo.lookAt(cam.position);
  desenharJanela(j);desenharBarra(j);
}

function fecharJanela(j){
  scene.remove(j.grupo);
  const i=JANELAS.indexOf(j);if(i>=0)JANELAS.splice(i,1);
}

function acaoJanela(j,id,i){
  if(id==='fechar')fecharJanela(j);
  else if(id==='menos'){DWELL_TEMPO=Math.max(.5,DWELL_TEMPO-.5);desenharJanelas()}
  else if(id==='mais'){DWELL_TEMPO=Math.min(4,DWELL_TEMPO+.5);desenharJanelas()}
  else if(id==='escolher')fileIn.click();
  else if(id==='foto')window.open(j.imgs[i].src,'_blank');
  else if(SITES[id])window.open(SITES[id],'_blank');
}

/* Olhar sobre janela: botão aciona após DWELL_TEMPO; sobre a barra, 0,5 s pega a janela */
let jKey=null,jDwell=0,parada=0;
const ultimoOlhar=V(0,0,-1);
function olharJanelas(dt){
  fwd.set(0,0,-1).applyQuaternion(cam.quaternion);
  const arr=JANELAS.find(q=>q.arrastando);
  if(arr){
    /* arrastando: a janela segue o olhar; solta quando a cabeça fica parada 0,6 s */
    arr.grupo.position.copy(cam.position).addScaledVector(fwd,2.6);
    arr.grupo.lookAt(cam.position);
    if(fwd.angleTo(ultimoOlhar)<.01)parada+=dt;else parada=0;
    ultimoOlhar.copy(fwd);
    if(parada>.6){arr.arrastando=false;parada=0;desenharBarra(arr)}
    return;
  }
  rc.ray.origin.copy(cam.position);rc.ray.direction.copy(fwd);
  const alvos=[];JANELAS.forEach(j=>alvos.push(j.corpo,j.barra));
  const hit=rc.intersectObjects(alvos,false)[0];
  let key=null,alvo=null;
  if(hit){
    const j=hit.object.userData.j;
    if(hit.object===j.barra){key='barra'+JANELAS.indexOf(j);alvo={tipo:'barra',j}}
    else{
      const px=hit.uv.x*j.c.width,py=(1-hit.uv.y)*j.c.height;
      const b=j.botoes.find(q=>px>=q.x&&px<=q.x+q.w&&py>=q.y&&py<=q.y+q.h);
      if(b){key='b'+JANELAS.indexOf(j)+b.id+(b.i===undefined?'':b.i);alvo={tipo:'botao',j,b}}
    }
  }
  if(key!==jKey){jKey=key;jDwell=0}
  if(alvo){
    jDwell+=dt;
    const lim=alvo.tipo==='barra'?.5:DWELL_TEMPO;
    if(jDwell>=lim){
      jDwell=-1e9; /* só repete depois que o olhar sair e voltar */
      if(alvo.tipo==='barra'){alvo.j.arrastando=true;parada=0;ultimoOlhar.copy(fwd);beep(900,.1);desenharBarra(alvo.j)}
      else{beep(1046,.3);acaoJanela(alvo.j,alvo.b.id,alvo.b.i)}
    }
  }
}

document.getElementById('entrar').onclick=async()=>{
 try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
 try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}
 try{await navigator.wakeLock.request('screen')}catch(e){}
 if(navigator.getBattery)navigator.getBattery().then(b=>bat=b);
 document.getElementById('inicio').remove();resize();mostrar(APPS);rd.setAnimationLoop(frame)};
