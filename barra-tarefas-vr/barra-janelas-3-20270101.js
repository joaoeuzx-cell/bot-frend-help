function desenharBarra(j){
  const x=j.bc.getContext('2d'),W=j.bc.width,H=j.bc.height;
  x.clearRect(0,0,W,H);
  x.beginPath();x.roundRect(0,0,W,H,H/2);
  x.fillStyle=j.arrastando?'#ffd27a':'rgba(255,255,255,.45)';x.fill();
  j.btex.needsUpdate=true;
}

function desenharJanelas(){JANELAS.forEach(j=>{desenharJanela(j);desenharBarra(j)})}

function abrirJanela(tipo,idx){
  if(tipo==='clip'){JANELAS.filter(q=>q.tipo==='clip').forEach(fecharJanela)}else if(JANELAS.some(q=>q.tipo===tipo))return;
  const j=criarJanela(tipo);j.clipIdx=idx;if(tipo==='clip')abrirPrevia(clips[idx]);
  const f=V(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();
  j.grupo.position.copy(cam.position).addScaledVector(f,2.6);
  j.grupo.position.y=.35;
  j.grupo.lookAt(cam.position);
  desenharJanela(j);desenharBarra(j);
}

function fecharJanela(j){
  if(j.tipo==='clip')pararPrevia();
  scene.remove(j.grupo);
  const i=JANELAS.indexOf(j);if(i>=0)JANELAS.splice(i,1);
}

function acaoJanela(j,id,i){
  if(id==='fechar')fecharJanela(j);
  else if(id==='menos'){DWELL_TEMPO=Math.max(.5,DWELL_TEMPO-.5);desenharJanelas()}
  else if(id==='mais'){DWELL_TEMPO=Math.min(4,DWELL_TEMPO+.5);desenharJanelas()}
  else if(id==='escolher')pedirToque(()=>fileIn.click());
  else if(id==='recalibrar')pedirToque(recentrar);
  else if(id==='importar')pedirToque(()=>editorIn.click());
  else if(id==='texto')abrirFormTexto();
  else if(id==='texto-sel'){if(sel<0){estado='Toque em um clipe primeiro';desenharJanelas()}else abrirFormTexto()}
  else if(id==='cortar'){estado=sel<0?'Toque em um clipe primeiro':'Cortar: em breve';desenharJanelas()}
  else if(id==='audio'){estado=sel<0?'Toque em um clipe primeiro':'Áudio: em breve';desenharJanelas()}
  else if(id==='exportar')pedirToque(exportar);
  else if(id==='clip'){subMenu=null;selecionarClip(i);abrirJanela('clip',i)}
  else if(id==='side-clipe'||id==='side-texto'||id==='side-audio'){const m=id.slice(5);subMenu=subMenu===m?null:m;desenharJanelas()}
  else if(id==='side-exportar')pedirToque(exportar)
  else if(id==='tl-clip'){j.clipIdx=i;sel=i;abrirPrevia(clips[i]);desenharJanelas()}
  else if(id==='add-clip')pedirToque(()=>editorIn.click());
  else if(id==='prev-play')togglePrevia();
  else if(id==='prev-back')pularPrevia(-10);
  else if(id==='prev-fwd')pularPrevia(10);
  else if(id==='side-mais'){estado='Em breve';desenharJanelas()}
  else if(id==='sub-texto-novo'){sel=j.clipIdx;abrirFormTexto()}
  else if(id==='sub-clipe-remover'){clips.splice(j.clipIdx,1);sel=-1;subMenu=null;fecharJanela(j);desenharJanelas()}
  else if(id==='sub-ini-menos'||id==='sub-ini-mais'||id==='sub-fim-menos'||id==='sub-fim-mais'){
    const c=clips[j.clipIdx];if(!c||!c.dur){desenharJanelas();return}
    if(id==='sub-ini-menos')c.ini=Math.max(0,(c.ini||0)-1);
    if(id==='sub-ini-mais')c.ini=Math.min((c.fim||c.dur)-1,(c.ini||0)+1);
    if(id==='sub-fim-menos')c.fim=Math.max((c.ini||0)+1,(c.fim||c.dur)-1);
    if(id==='sub-fim-mais')c.fim=Math.min(c.dur,(c.fim||c.dur)+1);
    desenharJanelas();
  }
  else if(id==='sub-texto-fonte'||id==='sub-texto-tamanho'||id==='sub-texto-cor'){
    const tx=ultimoTexto(clips[j.clipIdx]);
    if(!tx){estado='Adicione um texto primeiro';desenharJanelas();return}
    if(id==='sub-texto-fonte')tx.f=((tx.f??0)+1)%FONTES.length;
    if(id==='sub-texto-tamanho')tx.s=((tx.s??1)+1)%TAMANHOS.length;
    if(id==='sub-texto-cor')tx.c=((tx.c??0)+1)%CORES.length;
    desenharJanelas();
  }
  else if(id==='sub-audio-volume'){const c=clips[j.clipIdx];if(c){c.vi=((c.vi??2)+1)%VOLS.length}desenharJanelas()}
  else if(id==='sub-audio-add')pedirToque(()=>audioIn.click());
  else if(id==='sub-audio-remover'){trilha=null;estado='Trilha removida';desenharJanelas()}
  else if(id==='texto-clip'){sel=j.clipIdx;abrirFormTexto()}
  else if(id==='cortar-clip'){estado='Cortar: em breve';desenharJanelas()}
  else if(id==='audio-clip'){estado='Áudio: em breve';desenharJanelas()}
  else if(id==='remover-clip'){clips.splice(j.clipIdx,1);sel=-1;fecharJanela(j);desenharJanelas()}
  else if(id==='foto')window.open(j.imgs[i].src,'_blank');
  else if(SITES[id])window.open(SITES[id],'_blank');
}

/* Detecta em qual janela o olhar (centro da tela) está, calculando o plano de cada janela */
function hitJanelas(){
  const origem=cam.position;
  let melhor=null,melhorT=Infinity;
  JANELAS.forEach(j=>{
    j.grupo.updateMatrixWorld(true);
    const n=V(0,0,1).applyQuaternion(j.grupo.quaternion);
    const den=fwd.dot(n);
    if(Math.abs(den)<1e-6)return;
    const t=j.grupo.position.clone().sub(origem).dot(n)/den;
    if(t<=0||t>=melhorT)return;
    const p=origem.clone().addScaledVector(fwd,t);
    const loc=j.grupo.worldToLocal(p);
    let alvo=null;
    if(Math.abs(loc.x)<=j.w/2&&Math.abs(loc.y)<=j.h/2)alvo={tipo:'corpo',j,x:loc.x,y:loc.y};
    else if(Math.abs(loc.x)<=j.w*.3&&Math.abs(loc.y+j.h/2+.12)<=.06)alvo={tipo:'barra',j};
    if(alvo){melhor=alvo;melhorT=t}
  });
  return melhor;
}

addEventListener('pointerdown',()=>{const a=JANELAS.find(q=>q.arrastando);if(a){a.arrastando=false;parada=0;desenharBarra(a)}});
/* Olhar sobre janela: botão aciona após DWELL_TEMPO; sobre a barra, 0,5 s pega a janela */
let jKey=null,jDwell=0,parada=0;
const ultimoOlhar=V(0,0,-1);
function olharJanelas(dt){
  fwd.set(0,0,-1).applyQuaternion(cam.quaternion);
  const arr=JANELAS.find(q=>q.arrastando);
  if(arr){
    /* arrastando: a janela segue o olhar; solta quando a cabeça fica parada 0,6 s */
    arr.grupo.position.lerp(cam.position.clone().addScaledVector(fwd,2.6),.15);
    arr.grupo.lookAt(cam.position);
    if(fwd.angleTo(ultimoOlhar)<.01)parada+=dt;else parada=0;
    ultimoOlhar.copy(fwd);
    if(parada>1){arr.arrastando=false;parada=0;desenharBarra(arr)}
    return;
  }
  const hit=hitJanelas();
  let key=null,alvo=null;
  if(hit){
    if(hit.tipo==='barra'){key='barra'+JANELAS.indexOf(hit.j);alvo={tipo:'barra',j:hit.j}}
    else{
      const j=hit.j;
      const px=(hit.x/j.w+.5)*j.c.width,py=(.5-hit.y/j.h)*j.c.height;
      const b=[...j.botoes].reverse().find(q=>px>=q.x&&px<=q.x+q.w&&py>=q.y&&py<=q.y+q.h);
      if(b){key='b'+JANELAS.indexOf(j)+b.id+(b.i===undefined?'':b.i);alvo={tipo:'botao',j,b}}
    }
  }
  if(key!==jKey){jKey=key;jDwell=0}
  if(alvo){
    jDwell+=dt;
    const lim=alvo.tipo==='barra'?1:DWELL_TEMPO;
    if(jDwell>=lim){
      jDwell=-1e9; /* só repete depois que o olhar sair e voltar */
      if(alvo.tipo==='barra'){alvo.j.arrastando=true;parada=0;ultimoOlhar.copy(fwd);beep(900,.1);desenharBarra(alvo.j)}
      else{beep(1046,.3);acaoJanela(alvo.j,alvo.b.id,alvo.b.i)}
    }
  }
}

document.getElementById('ft-cancelar').onclick=()=>{document.getElementById('form-texto').style.display='none'};
document.getElementById('ft-salvar').onclick=()=>{
  const t=document.getElementById('ft-texto').value.trim();
  if(t&&sel>=0){clips[sel].textos.push({t,f:0,s:1,c:0});estado='Texto adicionado em '+clips[sel].nome}
  document.getElementById('ft-texto').value='';
  document.getElementById('form-texto').style.display='none';
  desenharJanelas();
};
document.getElementById('entrar').onclick=async()=>{
 let tela;try{if(!document.fullscreenElement)tela=document.documentElement.requestFullscreen()}catch(e){}
 try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 try{if(tela)await tela}catch(e){}
 try{if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}
 try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
 try{resize()}catch(e){}
 try{await navigator.wakeLock.request('screen')}catch(e){}
 if(navigator.getBattery)navigator.getBattery().then(b=>bat=b);

 document.getElementById('inicio').remove();resize();mostrar(APPS);rd.setAnimationLoop(frame)};
