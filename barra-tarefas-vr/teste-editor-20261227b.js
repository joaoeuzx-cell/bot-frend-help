/* ===== janelas flutuantes (Web, Fotos, Ajustes) ===== */
const JANELAS=[];

const TAM={editor:[2.4,1.6],ajustes:[1.6,1.1],fotos:[2.4,1.6]};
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

/* ===== Editor: importar vídeos ===== */
const clips=[];
const editorIn=document.createElement('input');editorIn.type='file';editorIn.multiple=true;editorIn.accept='video/*';editorIn.hidden=true;document.body.append(editorIn);
editorIn.onchange=()=>{[...editorIn.files].forEach(importarClip);editorIn.value=''};
function fmtTempo(s){const m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+String(r).padStart(2,'0')}
function importarClip(f){
  if(clips.length>=12)return;
  const url=URL.createObjectURL(f);
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
  const clip={nome:f.name.replace(/\.[^.]+$/,''),url,dur:0,thumb:null,erro:false,textos:[]};
  clips.push(clip);
  v.onloadedmetadata=()=>{clip.dur=v.duration||0;v.currentTime=Math.min(.5,(v.duration||1)/2)};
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
function selecionarClip(i){sel=i;estado='Selecionado: '+clips[i].nome;desenharJanelas()}
function abrirFormTexto(){
  if(sel<0){estado='Toque em um clipe antes de adicionar texto';desenharJanelas();return}
  document.getElementById('form-texto').style.display='flex';
  document.getElementById('ft-texto').focus();
}
function desenharTextoNoQuadro(cx,textos){
  cx.textAlign='center';cx.font='bold 56px system-ui';cx.lineWidth=8;cx.strokeStyle='#000';cx.fillStyle='#fff';
  textos.forEach((tx,k)=>{const y=660-k*70;cx.strokeText(tx.t,640,y);cx.fillText(tx.t,640,y)});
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
    for(let i=0;i<clips.length;i++){
      const c=clips[i];
      if(c.erro)continue;
      estado='Exportando '+(i+1)+' de '+clips.length+'…';desenharJanelas();
      const v=document.createElement('video');
      v.src=c.url;v.playsInline=true;
      await new Promise(r=>{v.onloadedmetadata=r;v.onerror=r;v.load()});
      try{const fonte=ac.createMediaElementSource(v);fonte.connect(dest);fonte.connect(ac.destination)}catch(e){}
      await ac.resume();
      await v.play().catch(()=>{});
      await new Promise(resolve=>{
        const quadro=()=>{
          if(v.ended||v.error){resolve();return}
          const s=Math.max(1280/v.videoWidth,720/v.videoHeight);
          const dw=v.videoWidth*s,dh=v.videoHeight*s;
          cx.fillStyle='#000';cx.fillRect(0,0,1280,720);
          cx.drawImage(v,(1280-dw)/2,(720-dh)/2,dw,dh);
          desenharTextoNoQuadro(cx,c.textos);
          requestAnimationFrame(quadro);
        };
        v.onended=resolve;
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


