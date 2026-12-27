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
  x.fillText({editor:'Editor',ajustes:'Ajustes',fotos:'Fotos e vídeos'}[j.tipo],W/2,50);
  j.botoes=[];
  botao(j,W-110,14,90,72,'✕','fechar','#2f323a');

  if(j.tipo==='ajustes'){
    x.fillStyle='#eef1ff';x.font='36px system-ui';
    x.fillText('Tempo do olhar: '+DWELL_TEMPO.toFixed(1).replace('.',',')+' s',W/2,140);
    botao(j,60,190,240,110,'−0,5 s','menos');
    botao(j,340,190,240,110,'+0,5 s','mais');
  }
  if(j.tipo==='editor'){
    botao(j,40,110,260,90,'Importar','importar','#2874f0');
    botao(j,320,110,220,90,'Texto','texto','#2f323a');
    botao(j,560,110,300,90,'Exportar','exportar','#2874f0');
    x.fillStyle='#a3a7b0';x.font='26px system-ui';x.textAlign='center';x.textBaseline='middle';
    x.fillText(estado||'Importe vídeos e toque em um clipe',W/2,225);
    if(!clips.length){
      x.fillStyle='#a3a7b0';x.font='32px system-ui';
      x.fillText('Nenhum vídeo importado ainda.',W/2,380);
    }
    clips.slice(0,8).forEach((c,i)=>{
      const col=i%4,row=Math.floor(i/4);
      const x0=40+col*225,y0=260+row*190;
      x.beginPath();x.roundRect(x0,y0,200,120,20);x.fillStyle='#2f323a';x.fill();
      if(c.thumb&&c.thumb.complete&&c.thumb.naturalWidth){
        x.save();x.beginPath();x.roundRect(x0,y0,200,120,20);x.clip();
        x.drawImage(c.thumb,x0,y0,200,120);x.restore();
      }
      if(i===sel){x.beginPath();x.roundRect(x0-4,y0-4,208,128,22);x.strokeStyle='#2874f0';x.lineWidth=6;x.stroke()}
      x.fillStyle='#eef1ff';x.font='24px system-ui';x.textAlign='center';x.textBaseline='middle';
      x.fillText(c.nome.slice(0,18),x0+100,y0+140);
      x.fillStyle='#a3a7b0';x.font='22px system-ui';
      x.fillText((c.erro?'erro '+c.codigo:fmtTempo(c.dur))+(c.textos.length?'  · '+c.textos.length+' texto(s)':''),x0+100,y0+170);
      j.botoes.push({x:x0,y:y0,w:200,h:120,id:'clip',i});
    });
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
  else if(id==='importar')editorIn.click();
  else if(id==='texto')abrirFormTexto();
  else if(id==='exportar')exportar();
  else if(id==='clip')selecionarClip(i);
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
    const lim=alvo.tipo==='barra'?.5:DWELL_TEMPO;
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
  if(t&&sel>=0){clips[sel].textos.push({t});estado='Texto adicionado em '+clips[sel].nome}
  document.getElementById('ft-texto').value='';
  document.getElementById('form-texto').style.display='none';
  desenharJanelas();
};
document.getElementById('entrar').onclick=async()=>{
 try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
 try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}
 try{await navigator.wakeLock.request('screen')}catch(e){}
 if(navigator.getBattery)navigator.getBattery().then(b=>bat=b);
 document.getElementById('inicio').remove();resize();mostrar(APPS);rd.setAnimationLoop(frame)};
