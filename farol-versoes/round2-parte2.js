function update(dt){
 fwd.set(0,0,-1).applyQuaternion(cam.quaternion);const yaw=yawOf(fwd);
 const d=fwd.y<-.08?Math.min(48,-9.4/fwd.y):48;
 spot.position.set(fwd.x*d,.6,fwd.z*d);beam.lookAt(spot.position);beam.scale.z=beam.position.distanceTo(spot.position);
 arrows.forEach(a=>a.visible=false);ret.scale.setScalar(1);

 if(state=='menu'){
  pulseRing.material.opacity=0;
  if(menuYaw===null||Math.abs(Math.atan2(Math.sin(yaw-menuYaw),Math.cos(yaw-menuYaw)))>1){menuYaw=yaw;
   const x=Math.sin(yaw),z=-Math.cos(yaw);menu.position.set(x*8,10.6,z*8);btn.position.set(x*7,8,z*7);menu.lookAt(cam.position);btn.lookAt(cam.position)}
  dir.copy(btn.position).sub(cam.position).normalize();
  dwell=fwd.angleTo(dir)<.13?dwell+dt:0;ret.scale.setScalar(1+dwell*2);if(dwell>2)start();return}

 time+=dt;next-=dt;const k=Math.min(time/180,1);
 if(comboTimer>0){comboTimer-=dt;if(comboTimer<=0)combo=1}

 /* tempestade e raios */
 stormTimer-=dt;
 if(stormTimer<=0){stormTimer=16+R()*14;flashAnim=1;thunder()}
 if(flashAnim>0){flashAnim=Math.max(0,flashAnim-dt*2.4);flashLight.intensity=flashAnim*flashAnim*3.2}

 /* pulso visual */
 if(pulseAnim>0){pulseAnim=Math.max(0,pulseAnim-dt*1.3);const s=1+(1-pulseAnim)*3.2;
  pulseRing.scale.setScalar(s);pulseRing.material.opacity=pulseAnim*.55}
 pulseArc.scale.setScalar(.8+pulseCharge*.55);
 pulseArc.material.color.set(pulseCharge>=1?0x8dffb0:0xffd27a);

 if(next<=0&&things.length<6){spawn(first||R()<.55,first?yaw:R()*6.283);first=false;next=5.2-2.9*k}
 let litAny=false,n=0;

 for(const g of[...things]){
  const dist=Math.hypot(g.position.x,g.position.z);
  tmp.copy(g.position);tmp.y=1.2;dir.copy(tmp).sub(cam.position).normalize();
  const lit=!overheated&&!g.out&&fwd.angleTo(dir)<.14,az=yawOf(g.position)-yaw;
  if(lit)litAny=true;

  if(!g.out){
   const need=g.boat?2.1:1.35;
   g.p=lit?g.p+dt/need:g.boat?g.p:Math.max(0,g.p-dt*.25);
   if(g.p>=1){
    g.out=true;
    combo=Math.min(5,combo+1);comboTimer=9;
    pulseCharge=Math.min(1,pulseCharge+.22);
    const riskBonus=dist<22?150:50;
    if(g.boat){
     saved++;score+=riskBonus*combo;g.lamp.material.color.set(0x8dffb0);
     tone(660*(1+(combo-1)*.12),.3,'triangle',.25,az);tone(990*(1+(combo-1)*.12),.7,'triangle',.2,az)
    }else{
     score+=(riskBonus+50)*combo;tone(300,.9,'sawtooth',.15,az,50)
    }
    g.rotateY(Math.PI)
   }
  }

  const v=(g.out?(g.boat?5.2:2.2):(g.boat?2.1:2.4)+k*1.1)*dt*(g.out?1:-1);
  g.position.x+=g.position.x/dist*v;g.position.z+=g.position.z/dist*v;
  g.position.y=g.out&&!g.boat?g.position.y-3*dt:Math.sin(time*2+g.id)*.22;
  g.bar.scale.x=Math.max(.04,g.p);g.bar.visible=!g.out;g.bar.lookAt(cam.position);
  g.snd-=dt;if(g.snd<=0&&!g.out){g.snd=g.boat?2.6:1.8;if(g.boat){tone(880,1.2,'sine',.2,az);tone(1318,.8,'sine',.08,az)}else tone(95,.8,'sawtooth',.25,az,55)}

  if(!g.out&&dist<12){lives--;combo=1;tone(160,.7,'square',.3,az,40);navigator.vibrate&&navigator.vibrate(250);scene.remove(g);things.splice(things.indexOf(g),1);continue}
  if(g.out&&(dist>60||g.position.y<-4)){scene.remove(g);things.splice(things.indexOf(g),1);continue}

  if(!g.out&&fwd.angleTo(dir)>.55&&n<8){tmp.copy(cam.position).add(dir);cam.worldToLocal(tmp);const an=Math.atan2(tmp.y,tmp.x),a=arrows[n++];
   a.visible=true;a.position.set(Math.cos(an)*.55,Math.sin(an)*.55,-2);a.rotation.z=an;a.material.color.set(g.boat?0xffb347:0xff3b3b)}
 }

 /* calor do feixe + disparo automático do pulso quando cheio e olhando pra baixo */
 if(!overheated){
  heat=litAny?Math.min(1,heat+dt*.24):Math.max(0,heat-dt*.32);
  if(heat>=1){overheated=true;tone(190,.5,'sawtooth',.22,0,90)}
 }else{
  heat=Math.max(0,heat-dt*.42);
  if(heat<=0)overheated=false;
 }
 beamMat.color.set(overheated?0xff5555:0xffd27a);
 beamMat.opacity=overheated?.02:.09+heat*.08;
 ret.material.color.set(overheated?0xff5555:0xffd27a);

 if(pulseCharge>=1&&fwd.y<-.68)triggerPulse();

 const stormMix=Math.max(0,Math.sin(time*.16))*.35;
 scene.background.copy(night).lerp(dawn,k*k).lerp(stormFog,stormMix*(1-k));
 scene.fog.color.copy(scene.background);
 scene.fog.far=95-stormMix*28;
 starM.opacity=Math.max(0,(1-k)*(1-stormMix));
 hemi.intensity=.75+k*.5+flashAnim*.8;

 if(lives<=0)showMenu('O farol se apagou',[`Pontos ${score}   Salvos ${saved}`,'Tente chegar ao amanhecer']);
 else if(time>=180)showMenu('Amanheceu!',[`Pontos ${score}   Salvos ${saved}`,`Vidas restantes: ${lives}`]);
 else hudText();
}

/* sensor de movimento (arrastar com o mouse serve para testar no PC) */
let ori=null,mx=0,my=-.25;
const eu=new T.Euler(),q1=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),q0=new T.Quaternion();
addEventListener('deviceorientation',e=>{if(e.alpha!==null)ori=e});
addEventListener('pointermove',e=>{if(e.buttons){mx-=e.movementX*.005;my=Math.max(-1.4,Math.min(1.4,my-e.movementY*.005))}});
function look(){if(!ori){cam.rotation.set(my,mx,0,'YXZ');return}
 const r=Math.PI/180,o=((screen.orientation&&screen.orientation.angle)??window.orientation??0)*r;
 eu.set(ori.beta*r,ori.alpha*r,-ori.gamma*r,'YXZ');
 cam.quaternion.setFromEuler(eu).multiply(q1).multiply(q0.setFromAxisAngle(V(0,0,1),-o))}

let last=0,running=false,lastHud='';
const hudSet=hud.set;hud.set=l=>{const key=l.join('|');if(key!==lastHud){lastHud=key;hudSet(l)}};
function frame(t){const dt=Math.min((t-last)/1000,.05)||0;last=t;look();update(dt);
 const p=sg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*.25+t*.0013)*.25+Math.cos(p.getZ(i)*.31+t*.001)*.25);p.needsUpdate=true;
 cam.updateMatrixWorld();
 const w=innerWidth/2,h=innerHeight;rd.setScissorTest(true);
 for(const s of[-1,1]){const x=s<0?0:w;rd.setViewport(x,0,w,h);rd.setScissor(x,0,w,h);
  eye.copy(cam,false);eye.aspect=w/h;eye.updateProjectionMatrix();eye.translateX(s*.032);eye.updateProjectionMatrix();
  rd.render(scene,eye)}}

document.getElementById('entrar').onclick=async()=>{
 if(running)return;running=true;
 try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume();ocean()}catch(e){ac=null}
 try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
 try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}
 try{await navigator.wakeLock.request('screen')}catch(e){}
 document.getElementById('inicio').remove();resize();
 showMenu('O Último Farol — R2',['Combos + bônus perto das rochas','Olhe p/ baixo c/ pulso 100% p/ disparar','Cuidado p/ não superaquecer o feixe']);
 rd.setAnimationLoop(frame)};
