/* ===== janelas flutuantes (Web, Fotos, Ajustes) ===== */
const JANELAS=[];

const TAM={clip:[3.0,1.8],editor:[2.4,1.6],ajustes:[1.6,1.1],fotos:[2.4,1.6]};
const PPM=400;
const SITES={g:'https://www.google.com',yt:'https://www.youtube.com',wiki:'https://pt.wikipedia.org',webxr:'https://immersive-web.github.io/webxr-samples/'};
let DWELL_TEMPO=1.5;
function recentrar(){
  const f=V(0,0,-1).applyQuaternion(cam.quaternion);
  const agora=Math.atan2(f.x,-f.z);
  const d=agora-base;
  JANELAS.forEach(j=>{j.grupo.position.applyAxisAngle(V(0,1,0),d);j.grupo.lookAt(cam.position)});
  base=agora;layout();
  estado='Frente recalibrada';
  desenharJanelas();
}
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
  const grupo=new T.Group();grupo.userData.soloOlhoEsquerdo=true;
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


/* ===== Editor: importar vídeos ===== */
const clips=[];
const editorIn=document.createElement('input');editorIn.type='file';editorIn.multiple=true;editorIn.accept='video/*';editorIn.hidden=true;document.body.append(editorIn);
editorIn.onchange=()=>{[...editorIn.files].forEach(importarClip);editorIn.value=''};
function fmtTempo(s){const m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+String(r).padStart(2,'0')}
function importarClip(f){
  if(clips.length>=12)return;
  const url=URL.createObjectURL(f);
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
  const clip={nome:f.name.replace(/\.[^.]+$/,''),url,dur:0,thumb:null,erro:false,textos:[],ini:0,fim:0,vi:2};
  clips.push(clip);
  v.onloadedmetadata=()=>{clip.dur=v.duration||0;clip.fim=clip.dur;v.currentTime=Math.min(.5,(v.duration||1)/2)};
  v.onseeked=()=>{
    const c=document.createElement('canvas');c.width=320;c.height=180;
    const x=c.getContext('2d');
    const s=Math.max(320/v.videoWidth,180/v.videoHeight);
    const dw=v.videoWidth*s,dh=v.videoHeight*s;
    x.drawImage(v,(320-dw)/2,(180-dh)/2,dw,dh);
    clip.thumb=new Image();clip.thumb.onload=()=>desenharJanelas();
    clip.thumb.src=c.toDataURL('image/jpeg',.8);
    v.onseeked=null;
  };
  v.onerror=()=>{clip.erro=true;clip.codigo=(v.error&&v.error.code)||0;desenharJanelas()};
  v.load();
  desenharJanelas();
}


/* ===== Editor: texto e exportação ===== */
let sel=-1,estado='',exportando=false;
const FONTES=[['Padrão','system-ui'],['Serif','Georgia, serif'],['Mono','monospace'],['Forte','Impact, sans-serif']];
const TAMANHOS=[40,56,72,96];
const CORES=['#ffffff','#ffd21f','#ff4d4d','#4dd2ff'];
const NOMES_CORES=['Branca','Amarela','Vermelha','Azul'];
const VOLS=[0,.5,1,1.5,2];
let trilha=null;
const audioIn=document.createElement('input');audioIn.type='file';audioIn.accept='audio/*';audioIn.hidden=true;document.body.append(audioIn);
audioIn.onchange=()=>{const f=audioIn.files[0];if(f){trilha={nome:f.name,url:URL.createObjectURL(f)};estado='Trilha: '+f.name;desenharJanelas()}audioIn.value=''};
let previa=null;
function abrirPrevia(c){
  pararPrevia();
  if(!c)return;
  const v=document.createElement('video');
  v.src=c.url;v.playsInline=true;v.preload='auto';
  v.onended=()=>{if(previa)previa.tocando=false};
  previa={v,tocando:false,clip:c};
  v.load();
}
function pararPrevia(){
  if(!previa)return;
  previa.v.pause();previa.v.removeAttribute('src');previa.v.load();
  previa=null;
}
function togglePrevia(){
  if(!previa)return;
  if(previa.tocando){previa.v.pause();previa.tocando=false}
  else{previa.v.play().catch(()=>{});previa.tocando=true}
  desenharJanelas();
}
function pularPrevia(s){
  if(!previa)return;
  const d=previa.v.duration||0;
  previa.v.currentTime=Math.max(0,Math.min(d,(previa.v.currentTime||0)+s));
  desenharJanelas();
}
function ultimoTexto(c){return c&&c.textos.length?c.textos[c.textos.length-1]:null}
function fmtSeg(s){return fmtTempo(s)}

function selecionarClip(i){sel=i;estado='Selecionado: '+clips[i].nome;desenharJanelas()}
function abrirFormTexto(){
  if(sel<0){estado='Toque em um clipe antes de adicionar texto';desenharJanelas();return}
  document.getElementById('form-texto').style.display='flex';
  document.getElementById('ft-texto').focus();
}
function desenharTextoNoQuadro(cx,textos){
  cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=8;cx.strokeStyle='#000';
  textos.forEach((tx,k)=>{
    const tam=TAMANHOS[tx.s??1],fonte=FONTES[tx.f??0][1],cor=CORES[tx.c??0];
    cx.font='bold '+tam+'px '+fonte;cx.fillStyle=cor;
    const y=660-k*(tam+14);cx.strokeText(tx.t,640,y);cx.fillText(tx.t,640,y);
  });
}
async function exportar(){
  if(exportando)return;
  if(!clips.some(c=>!c.erro)){estado='Importe vídeos antes de exportar';desenharJanelas();return}
  if(typeof MediaRecorder==='undefined'){estado='Exportar não é suportado neste navegador';desenharJanelas();return}
  exportando=true;
  const cv=document.createElement('canvas');cv.width=1280;cv.height=720;
  const cx=cv.getContext('2d');
  const ac=new(window.AudioContext||window.webkitAudioContext)();
  const dest=ac.createMediaStreamDestination();
  const mix=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dest.stream.getAudioTracks()]);
  const tipo=MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')?'video/webm;codecs=vp8,opus':'video/webm';
  const rec=new MediaRecorder(mix,{mimeType:tipo});
  const partes=[];
  rec.ondataavailable=e=>{if(e.data.size)partes.push(e.data)};
  rec.start(500);
  try{
    if(trilha){
      try{
        const ab=await (await fetch(trilha.url)).arrayBuffer();
        const buf=await ac.decodeAudioData(ab);
        const bs=ac.createBufferSource();bs.buffer=buf;
        bs.connect(dest);bs.connect(ac.destination);bs.start();
      }catch(e){}
    }
    for(let i=0;i<clips.length;i++){
      const c=clips[i];
      if(c.erro)continue;
      estado='Exportando '+(i+1)+' de '+clips.length+'…';desenharJanelas();
      const v=document.createElement('video');
      v.src=c.url;v.playsInline=true;
      await new Promise(r=>{v.onloadedmetadata=r;v.onerror=r;v.load()});
      const inicio=Math.min(c.ini||0,Math.max(0,(v.duration||0)-.5));
      const fimTrecho=Math.min(c.fim||v.duration,v.duration||c.fim);
      await new Promise(r=>{v.onseeked=()=>{v.onseeked=null;r()};v.currentTime=inicio;setTimeout(r,800)});
      try{
        const fonte=ac.createMediaElementSource(v);
        const g=ac.createGain();g.gain.value=VOLS[c.vi??2];
        fonte.connect(g);g.connect(dest);g.connect(ac.destination);
      }catch(e){}
      await ac.resume();
      await v.play().catch(()=>{});
      await new Promise(resolve=>{
        const quadro=()=>{
          if(v.ended||v.error||v.currentTime>=fimTrecho-.03){resolve();return}
          const s=Math.max(1280/v.videoWidth,720/v.videoHeight);
          const dw=v.videoWidth*s,dh=v.videoHeight*s;
          cx.fillStyle='#000';cx.fillRect(0,0,1280,720);
          cx.drawImage(v,(1280-dw)/2,(720-dh)/2,dw,dh);
          desenharTextoNoQuadro(cx,c.textos);
          requestAnimationFrame(quadro);
        };
        quadro();
      });
      v.pause();v.removeAttribute('src');v.load();
    }
  }catch(e){estado='Erro ao exportar'}
  const parado=new Promise(r=>rec.onstop=r);
  rec.stop();
  await parado;
  exportando=false;
  const blob=new Blob(partes,{type:tipo.split(';')[0]});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='video-editado.webm';
  document.body.append(a);a.click();a.remove();
  estado='Exportado: video-editado.webm';
  desenharJanelas();
}

let acaoToque=null;
function pedirToque(f){acaoToque=f;document.getElementById('toque').style.display='flex'}
document.getElementById('toque').addEventListener('click',()=>{
  const f=acaoToque;acaoToque=null;
  document.getElementById('toque').style.display='none';
  if(f)f();
});
function pbtn(j,x0,y0,w0,h0,rotulo,id){
  const x=j.c.getContext('2d');
  x.beginPath();x.roundRect(x0,y0,w0,h0,h0/2);x.fillStyle='#ffffff';x.fill();
  x.fillStyle='#000';x.font='bold 30px system-ui';x.textAlign='center';x.textBaseline='middle';
  x.fillText(rotulo,x0+w0/2,y0+h0/2);
  j.botoes.push({x:x0,y:y0,w:w0,h:h0,id});
}
function sbtn(j,x0,y0,w0,h0,rotulo,id,ativo,cor){
  const x=j.c.getContext('2d');
  x.beginPath();x.roundRect(x0,y0,w0,h0,22);x.fillStyle=ativo?'#2874f0':(cor||'#2b2e38');x.fill();
  x.fillStyle='#eef1ff';x.font='26px system-ui';x.textAlign='center';x.textBaseline='middle';
  x.fillText(rotulo,x0+w0/2,y0+h0/2);
  j.botoes.push({x:x0,y:y0,w:w0,h:h0,id});
}
function botao(j,x0,y0,w0,h0,rotulo,id,cor){
  const x=j.c.getContext('2d');
  x.beginPath();x.roundRect(x0,y0,w0,h0,28);x.fillStyle=cor||'#2f323a';x.fill();
  x.fillStyle='#eef1ff';x.font='38px system-ui';x.textAlign='center';x.textBaseline='middle';
  x.fillText(rotulo,x0+w0/2,y0+h0/2);
  j.botoes.push({x:x0,y:y0,w:w0,h:h0,id});
}

