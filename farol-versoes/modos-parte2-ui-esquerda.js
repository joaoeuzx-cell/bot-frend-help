function update(dt){
 fwd.set(0,0,-1).applyQuaternion(cam.quaternion);const yaw=yawOf(fwd);
 const d=fwd.y<-.08?Math.min(48,-9.4/fwd.y):48;
 spot.position.set(fwd.x*d,.6,fwd.z*d);beam.lookAt(spot.position);beam.scale.z=beam.position.distanceTo(spot.position);
 const wide=turbo>0?1.7:1;spot.scale.setScalar(wide);beam.scale.x=beam.scale.y=wide;
 arrows.forEach(a=>a.visible=false);ret.scale.setScalar(1);na=0;
 if(state!='play'){
  if(menuYaw===null||Math.abs(Math.atan2(Math.sin(yaw-menuYaw),Math.cos(yaw-menuYaw)))>1){menuYaw=yaw;place(menu,yaw,8,10.6);btns.forEach((b,i)=>place(b,yaw+(i-1)*.38,7,8))}
  const i=btns.findIndex(b=>b.visible&&fwd.angleTo(dir.copy(b.position).sub(cam.position))<.13);
  dwell=i>=0&&i==hover?dwell+dt:0;hover=i;ret.scale.setScalar(1+dwell*2);
  if(dwell>2){if(state=='pause')play();else{mode=i;start()}}
  return}
 down=fwd.y<-.92?down+dt:0;
 if(down>1.5){down=0;state='pause';panel('Pausado',['Olhe para o botão para continuar'],['','Continuar','']);return}
 time+=dt;next-=dt;turbo-=dt;flash-=dt;nextItem-=dt;
 const k=Math.min(time/180,1),sp=[.75,1,1.25][mode],angle=()=>mode?R()*6.283:front+(R()-.5)*3;
 if(first)front=yaw;
 if(next<=0&&things.length<[3,5,6][mode]){spawn(first||R()<.55,first?yaw:angle());first=false;next=(5.5-3*k)*[1.4,1,.75][mode]}
 if(boss<2&&time>[80,150][boss]){boss++;spawn(false,angle(),true);tone(55,2,'sawtooth',.4,0,30)}
 if(!item&&nextItem<=0){const life=lives<3&&R()<.6;item=add(new T.OctahedronGeometry(1),flat(life?0xff7ab8:0xffd700));place(item,angle(),22,6);Object.assign(item,{life,t:12,p:0});tone(1568,.6,'sine',.15,yawOf(item.position)-yaw)}
 if(item){item.t-=dt;item.rotation.y+=dt*2;dir.copy(item.position).sub(cam.position);
  item.p=fwd.angleTo(dir)<.14?item.p+dt:0;item.scale.setScalar(1+item.p);point(item.life?0xff7ab8:0xffd700);
  if(item.p>1){item.life?lives++:turbo=10;tone(784,.3,'triangle');tone(1175,.8,'triangle');drop();nextItem=20}
  else if(item.t<=0){drop();nextItem=12}}
 for(const g of[...things]){
  const dist=Math.hypot(g.position.x,g.position.z);
  tmp.copy(g.position);tmp.y=1.2;dir.copy(tmp).sub(cam.position).normalize();
  const lit=!g.out&&fwd.angleTo(dir)<(turbo>0||g.big?.21:.14),az=yawOf(g.position)-yaw;
  if(!g.out){const need=g.big?5:g.boat?2.2:1.4;g.p=lit?g.p+dt*(turbo>0?2:1)/need:g.boat?g.p:Math.max(0,g.p-dt*(g.big?.05:.25));
   if(g.p>=1){g.out=true;g.rotateY(Math.PI);
    if(g.boat){saved++;combo++;pts+=10*Math.min(combo,5);g.lamp.material.color.set(0x8dffb0);tone(660,.3,'triangle',.25,az);tone(990,.7,'triangle',.2,az)}
    else{pts+=g.big?100:5;tone(300,.9,'sawtooth',.15,az,50)}}}
  const v=(g.out?(g.boat?5:3):((g.big?1.2:g.boat?2:2.3)+k)*sp)*dt*(g.out?1:-1);
  g.position.x+=g.position.x/dist*v;g.position.z+=g.position.z/dist*v;
  g.position.y=g.out&&!g.boat?g.position.y-3*dt:Math.sin(time*2+g.id)*(mode==2?.6:.2)+(mode==2?.4:0);
  g.bar.scale.x=Math.max(.04,g.p);g.bar.visible=!g.out;g.bar.lookAt(cam.position);
  g.snd-=dt;if(g.snd<=0&&!g.out){g.snd=g.boat?2.6:1.8;if(g.boat){tone(880,1.2,'sine',.2,az);tone(1318,.8,'sine',.08,az)}else tone(g.big?60:95,g.big?1.5:.8,'sawtooth',g.big?.4:.25,az,g.big?35:55)}
  if(!g.out&&dist<(g.big?14:12)){lives-=g.big?2:1;combo=0;tone(160,.7,'square',.3,az,40);navigator.vibrate&&navigator.vibrate(250);scene.remove(g);things.splice(things.indexOf(g),1);continue}
  if(g.out&&(dist>60||g.position.y<-8)){scene.remove(g);things.splice(things.indexOf(g),1);continue}
  if(!g.out)point(g.boat?0xffb347:0xff3b3b)}
 scene.background.copy(night).lerp(dawn,k*k);
 if(mode==2){rain.position.y=-(time*25%8);bolt-=dt;if(bolt<=0){bolt=8+R()*8;flash=.35;tone(70,2.5,'sawtooth',.3,R()*6.28,28)}}
 if(flash>0)scene.background.lerp(white,flash);
 scene.fog.color.copy(scene.background);starM.opacity=mode==2?0:1-k;hemi.intensity=.75+k*.5+Math.max(0,flash)*3;
 if(lives<=0)end('O farol se apagou');else if(time>=180)end('Amanheceu!');
 else hud.set([`Vidas ${lives}   Pontos ${pts}   Combo ${combo}   ${Math.ceil(180-time)}s${turbo>0?'   TURBO':''}`]);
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
const hudSet=hud.set;hud.set=l=>{if(l[0]!==lastHud){lastHud=l[0];hudSet(l)}};
function frame(t){const dt=Math.min((t-last)/1000,.05)||0;last=t;look();update(dt);
 const p=sg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,(Math.sin(p.getX(i)*.25+t*.0013)+Math.cos(p.getZ(i)*.31+t*.001))*(rain.visible?.55:.25));p.needsUpdate=true;
 cam.updateMatrixWorld();
 const w=innerWidth/2,h=innerHeight;rd.setScissorTest(true);
 for(const s of[-1,1]){const x=s<0?0:w;rd.setViewport(x,0,w,h);rd.setScissor(x,0,w,h);
  eye.copy(cam,false);eye.aspect=w/h;eye.updateProjectionMatrix();eye.translateX(s*.032);eye.updateMatrixWorld();
  drawStereoEye(eye,s>0)}}

document.getElementById('entrar').onclick=async()=>{
 if(running)return;running=true;
 try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume();ocean()}catch(e){ac=null}
 try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
 try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}
 try{await navigator.wakeLock.request('screen')}catch(e){}
 document.getElementById('inicio').remove();resize();
 showMenu('O Último Farol',['Salve os barcos e espante os monstros até amanhecer','Joia dourada dá turbo, joia rosa dá vida','Olhe para os pés para pausar','Olhe para um modo para começar']);
 rd.setAnimationLoop(frame)};
