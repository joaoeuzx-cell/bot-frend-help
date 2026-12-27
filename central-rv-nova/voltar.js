(()=>{
 const b=document.createElement('button');b.type='button';b.textContent='Voltar';b.setAttribute('aria-label','Voltar para a Central RV');
 b.style.cssText='position:fixed;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));z-index:2147483647;margin:0;padding:9px 16px;background:#182440;color:#fff;border:2px solid #fff;border-radius:24px;font:600 16px system-ui,sans-serif;line-height:1.2;box-shadow:0 2px 8px #0008;touch-action:manipulation;cursor:pointer';
 b.onclick=()=>{const url=new URL('/bot-frend-help/central-rv-nova/',location.origin);try{if(window.parent!==window&&window.parent.location.origin===location.origin&&window.parent.location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')===url.pathname){window.parent.postMessage({tipo:'central-rv-voltar'},location.origin);return}}catch(e){} location.href=url.href};
 document.body.appendChild(b);
 function tres(){
  if(typeof THREE==='undefined'||typeof scene==='undefined'||typeof cam==='undefined'||typeof rd==='undefined')return false;
  const T=THREE,c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d'),tex=new T.CanvasTexture(c);
  const m=new T.Mesh(new T.PlaneGeometry(1.25,.47),new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));m.renderOrder=9999;m.visible=false;scene.add(m);
  const paint=p=>{x.clearRect(0,0,512,192);x.fillStyle='#182440';x.fillRect(0,0,512,192);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(4,4,504,184);x.textAlign='center';x.fillStyle='#fff';x.font='bold 64px sans-serif';x.fillText('VOLTAR',256,80);x.font='29px sans-serif';x.fillText('Olhe por 2 segundos',256,125);x.fillStyle='#45d783';x.fillRect(8,158,496*Math.min(p,1),25);tex.needsUpdate=true};paint(0);
  const ray=new T.Raycaster(),pos=new T.Vector3(),dir=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();let start=0,last=0,hold=0,placed=false,done=false,painted=-1;
  const original=rd.render;rd.render=function(sc,camera){
   if(sc===scene&&!done){const now=performance.now();if(!start)start=now;const dt=last?Math.min((now-last)/1000,.1):0;last=now;cam.updateMatrixWorld(true);cam.getWorldPosition(pos);cam.getWorldDirection(dir).normalize();
    if(!placed&&now-start>1500){right.set(1,0,0).applyQuaternion(cam.quaternion);up.set(0,1,0).applyQuaternion(cam.quaternion);m.position.copy(pos).addScaledVector(dir,3).addScaledVector(right,1.35).addScaledVector(up,1.1);m.lookAt(pos);m.updateMatrixWorld(true);m.visible=true;placed=true}
    if(placed){ray.set(pos,dir);const hit=ray.intersectObject(m,false).length>0;hold=hit?hold+dt:0;const level=Math.floor(hold*8);if(level!==painted){painted=level;paint(hold/2)}if(hold>=2){done=true;setTimeout(()=>b.click(),0)}}
   }
   return original.apply(this,arguments)
  };return true;
 }
 function vrbox(){
  const tela=document.getElementById('vr');if(!tela)return;let atual=null,target=null,hold=0,last=0,ready=0,done=false;
  const wrap=document.createElement('div');wrap.style.cssText='position:fixed;inset:0;z-index:2147483646;pointer-events:none;display:none;overflow:hidden';
  const labels=[0,1].map(()=>{const e=document.createElement('div');e.style.cssText='position:absolute;top:47%;transform:translate(-50%,-50%);padding:7px 10px;border:2px solid white;border-radius:14px;color:white;background:#182440e8;font:600 13px system-ui;text-align:center;white-space:nowrap';wrap.appendChild(e);return e});document.body.appendChild(wrap);
  addEventListener('deviceorientation',e=>{if(e.alpha==null||e.beta==null||e.gamma==null)return;const r=Math.PI/180,a=e.alpha*r,b=e.beta*r,g=e.gamma*r;const xx=Math.sin(a)*Math.sin(b)*Math.cos(g)+Math.cos(a)*Math.sin(g),yy=-Math.cos(a)*Math.sin(b)*Math.cos(g)+Math.sin(a)*Math.sin(g);if(Math.hypot(xx,yy)>.2)atual=Math.atan2(xx,-yy)});
  const norm=v=>Math.atan2(Math.sin(v),Math.cos(v));
  function frame(t){if(done)return;const visible=getComputedStyle(tela).display!=='none'&&atual!==null;if(!visible){wrap.style.display='none';target=null;hold=0;ready=0;last=t;requestAnimationFrame(frame);return}
   if(!ready)ready=t;if(target===null&&t-ready>1500)target=norm(atual+.45);if(target!==null){const delta=norm(target-atual),dt=last?Math.min((t-last)/1000,.1):0;hold=Math.abs(delta)<.09?hold+dt:0;wrap.style.display='block';labels.forEach((el,i)=>{const frac=.5+Math.tan(delta)/(2*Math.tan(.66));el.style.display=Math.abs(delta)<.65?'block':'none';el.style.left=(i*50+frac*50)+'%';el.textContent='VOLTAR '+Math.floor(hold/2*100)+'%'});if(hold>=2){done=true;b.click();return}}last=t;requestAnimationFrame(frame)}requestAnimationFrame(frame);
 }
 try{if(!tres())vrbox()}catch(e){console.warn('Voltar por olhar indisponível; use o botão por toque.',e)}
})();
