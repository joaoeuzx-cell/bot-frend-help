/* Tela cheia por toque e tela ligada durante o uso do jogo. */
let batidaIniciada=false, batidaWake=null, batidaWakePedindo=false, batidaAvisoTimer;
const batidaTelaBtn=document.createElement('button');
batidaTelaBtn.type='button';batidaTelaBtn.textContent='⛶ Tela cheia';
batidaTelaBtn.setAttribute('aria-label','Toque para voltar à tela cheia');
batidaTelaBtn.style.cssText='position:fixed;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));z-index:2147483646;padding:10px 16px;font:600 15px system-ui,sans-serif;background:#ff3d81;color:#fff;border:2px solid white;border-radius:24px;box-shadow:0 2px 12px #000b;touch-action:manipulation';
batidaTelaBtn.hidden=true;document.body.appendChild(batidaTelaBtn);
const batidaAviso=document.createElement('div');batidaAviso.setAttribute('role','status');
batidaAviso.style.cssText='position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#25143d;color:white;padding:10px 16px;border-radius:14px;font:14px system-ui,sans-serif;text-align:center;max-width:85vw;pointer-events:none';
batidaAviso.hidden=true;document.body.appendChild(batidaAviso);
function batidaNotificar(texto){batidaAviso.textContent=texto;batidaAviso.hidden=false;clearTimeout(batidaAvisoTimer);batidaAvisoTimer=setTimeout(()=>{batidaAviso.hidden=true},6500)}
function batidaDocumentoSuperior(){try{return window.top.document}catch(e){return document}}
function batidaTelaAtiva(){try{return !!(document.fullscreenElement||batidaDocumentoSuperior().fullscreenElement)}catch(e){return !!document.fullscreenElement}}
function batidaAtualizarTela(){batidaTelaBtn.hidden=!batidaIniciada||!!document.getElementById('inicio')||batidaTelaAtiva()}
document.addEventListener('fullscreenchange',batidaAtualizarTela);
const batidaDocTopo=batidaDocumentoSuperior();if(batidaDocTopo!==document)batidaDocTopo.addEventListener('fullscreenchange',batidaAtualizarTela);
batidaTelaBtn.addEventListener('click',async()=>{
 try{await batidaDocTopo.documentElement.requestFullscreen();batidaAtualizarTela();try{if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}}
 catch(e){batidaNotificar('Não foi possível abrir a tela cheia. Toque novamente ou verifique as permissões do navegador.');batidaAtualizarTela()}
});
async function batidaManterTela(){
 if(!batidaIniciada||document.visibilityState!=='visible'||batidaWakePedindo)return;
 if(batidaWake&&!batidaWake.released)return;
 if(!navigator.wakeLock||!navigator.wakeLock.request){batidaNotificar('Este navegador não consegue manter a tela ligada. Confira o tempo de tela nas configurações.');return}
 batidaWakePedindo=true;
 try{const sentinela=await navigator.wakeLock.request('screen');batidaWake=sentinela;sentinela.addEventListener('release',()=>{if(batidaWake===sentinela)batidaWake=null})}
 catch(e){batidaNotificar('Não foi possível manter a tela ligada. Confira a economia de bateria e o tempo de tela.')}
 finally{batidaWakePedindo=false}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){batidaAtualizarTela();batidaManterTela()}});
window.addEventListener('pageshow',()=>{if(batidaIniciada){batidaAtualizarTela();batidaManterTela()}});
window.addEventListener('pagehide',()=>{if(batidaWake){const s=batidaWake;batidaWake=null;s.release().catch(()=>{})}});
