
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),R=Math.random;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(75,1,.1,500),eye=cam.clone();
const rd=new T.WebGLRenderer({antialias:true});
rd.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(rd.domElement);
cam.position.set(0,10,0);
const night=new T.Color(0x07131f),dawn=new T.Color(0xe8906a),stormFog=new T.Color(0x102233);
scene.background=night.clone();scene.fog=new T.Fog(night.clone(),30,95);
const resize=()=>rd.setSize(innerWidth,innerHeight);addEventListener('resize',resize);resize();

const hemi=new T.HemisphereLight(0x8fb4d9,0x0a1a22,.75);scene.add(hemi);
const moon=new T.DirectionalLight(0xffefc8,.4);moon.position.set(-70,55,-150);scene.add(moon);
const flashLight=new T.DirectionalLight(0xdff3ff,0);flashLight.position.set(40,80,-60);scene.add(flashLight);
const mat=(c,o={})=>new T.MeshPhongMaterial({color:c,shininess:12,...o});
const flat=(c,o={})=>new T.MeshBasicMaterial({color:c,fog:false,...o});
function add(geo,m,x=0,y=0,z=0,p=scene){const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}

/* cenário */
const sg=new T.PlaneGeometry(240,240,60,60);sg.rotateX(-Math.PI/2);
const sea=add(sg,mat(0x14405a,{flatShading:true}));
for(let i=0;i<28;i++){const a=i/28*6.283,r=7+R()*4;add(new T.DodecahedronGeometry(1+R()*1.4),mat(0x3b4450,{flatShading:true}),Math.cos(a)*r,0,Math.sin(a)*r)}
add(new T.CylinderGeometry(2.4,3.6,8,16),mat(0xd9d2c0),0,4,0);
add(new T.CylinderGeometry(3.05,3.3,2,16),mat(0xa93f35),0,3,0);
const rail=add(new T.TorusGeometry(3.2,.07,6,48),mat(0xffd27a),0,8.9,0);rail.rotation.x=Math.PI/2;
for(let i=0;i<20;i++){const a=i/20*6.283;add(new T.CylinderGeometry(.05,.05,.9),mat(0xffd27a),Math.cos(a)*3.2,8.45,Math.sin(a)*3.2)}
const stars=[];for(let i=0;i<500;i++){const a=R()*6.283,h=.08+R()*1.4;stars.push(Math.cos(a)*Math.cos(h)*200,Math.sin(h)*200,Math.sin(a)*Math.cos(h)*200)}
const stg=new T.BufferGeometry();stg.setAttribute('position',new T.Float32BufferAttribute(stars,3));
const starM=new T.PointsMaterial({color:0xfff4dd,size:1.5,sizeAttenuation:false,fog:false,transparent:true});
scene.add(new T.Points(stg,starM));
add(new T.SphereGeometry(6,20,20),flat(0xfdf0c4),-70,55,-150);

/* luz do farol + anel de pulso de emergência */
const glowC=document.createElement('canvas');glowC.width=glowC.height=128;
const gx=glowC.getContext('2d'),gr=gx.createRadialGradient(64,64,4,64,64,64);
gr.addColorStop(0,'rgba(255,230,160,.9)');gr.addColorStop(1,'rgba(255,210,122,0)');gx.fillStyle=gr;gx.fillRect(0,0,128,128);
const glow={map:new T.CanvasTexture(glowC),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false};
const spot=add(new T.PlaneGeometry(13,13),flat(0xffffff,glow),0,.6,-20);spot.rotation.x=-Math.PI/2;
const cg=new T.CylinderGeometry(4,.2,1,24,1,true);cg.translate(0,.5,0);cg.rotateX(Math.PI/2);
const beamMat=flat(0xffd27a,{transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
const beam=add(cg,beamMat,0,8,0);

const pulseRing=add(new T.RingGeometry(11.5,12.4,48),flat(0x8dffb0,{transparent:true,opacity:0,side:T.DoubleSide,blending:T.AdditiveBlending}),0,1.2,0);
pulseRing.rotation.x=-Math.PI/2;

/* textos */
function label(w,h,s=128){const c=document.createElement('canvas');c.width=w*s;c.height=h*s;
 const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;
 const m=add(new T.PlaneGeometry(w,h),flat(0xffffff,{map:t,transparent:true,depthTest:false}));m.renderOrder=9;
 m.set=(lines,bg='rgba(7,19,31,.82)')=>{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
  x.fillStyle=bg[0]=='#'?'#07131f':'#f3e9d2';x.textAlign='center';x.textBaseline='middle';
  const lh=c.height/(lines.length+.5);lines.forEach((s,i)=>{x.font=`${Math.min(lh*.66,62)}px Georgia`;x.fillText(s,c.width/2,lh*(i+.75),c.width-30)});t.needsUpdate=true};
 return m}
const menu=label(7.4,3.2),btn=label(3.8,.95),hud=label(2.6,.34,256);
scene.add(cam);cam.add(hud);hud.position.set(0,.92,-2.5);
const ret=add(new T.RingGeometry(.022,.034,24),flat(0xffd27a,{depthTest:false}),0,0,-2,cam);ret.renderOrder=10;
const pulseArc=add(new T.RingGeometry(.045,.055,24),flat(0x8dffb0,{depthTest:false,transparent:true,opacity:.65}),0,0,-2,cam);pulseArc.renderOrder=10;
const arrows=[...Array(8)].map(()=>{const a=add(new T.CircleGeometry(.035,3),flat(0xffffff,{depthTest:false}),0,0,-2,cam);a.renderOrder=10;return a});

/* som sintetizado: nenhum arquivo externo */
let ac;
function tone(f,dur,type='sine',vol=.2,az=0,end=f){if(!ac)return;const n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();
 o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),n+dur);
 l.frequency.value=Math.cos(az)<0?700:8000;g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+dur);
 o.connect(l).connect(g);let out=g;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.sin(az);g.connect(p);out=p}
 out.connect(ac.destination);o.start(n);o.stop(n+dur)}
function thunder(){tone(75,1.4,'sawtooth',.16,R()*6.28-3.14,28);tone(42,1.9,'sine',.22,0,22)}
function ocean(){const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let v=0;
 for(let i=0;i<d.length;i++){v=(v+.02*(R()*2-1))/1.02;d[i]=v*3*(.6+.4*Math.sin(i/d.length*6.283))}
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=.18;s.connect(g).connect(ac.destination);s.start()}

/* barcos, monstros e estado expandido */
let things=[],uid=1,state='menu',time=0,lives=3,saved=0,score=0,combo=1,comboTimer=0;
let next=0,dwell=0,first=true,menuYaw=null;
let heat=0,overheated=false,pulseCharge=0,pulseAnim=0,stormTimer=14,flashAnim=0;

function spawn(boat,a){const g=new T.Group();
 if(boat){add(new T.BoxGeometry(2.2,.9,4.4),mat(0x8a5a36),0,.6,0,g);add(new T.CylinderGeometry(.1,.1,3.6),mat(0xd9d2c0),0,2.6,0,g);
  add(new T.ConeGeometry(1.3,2.8,3),mat(0xf3e9d2),0,2.9,0,g).scale.z=.2;g.lamp=add(new T.SphereGeometry(.3),flat(0xffb347),0,4.6,0,g)}
 else{add(new T.SphereGeometry(1.8,10,8),mat(0x3a1f4f,{flatShading:true}),0,.6,0,g).scale.y=.8;
  for(const s of[-1,1]){add(new T.SphereGeometry(.34),flat(0xff3b3b),s*.7,1.3,1.6,g);add(new T.ConeGeometry(.4,1.6,5),mat(0x2a1538),s,2.2,0,g).rotation.z=-s*.5}}
 g.position.set(Math.sin(a)*52,0,-Math.cos(a)*52);g.lookAt(0,0,0);
 g.bar=add(new T.PlaneGeometry(3.4,.35),flat(boat?0x8dffb0:0xff8a7a),0,6,0,g);
 Object.assign(g,{id:uid++,boat,p:0,snd:0,out:false});scene.add(g);things.push(g)}

const fwd=V(0,0,-1),dir=V(),tmp=V();
const yawOf=v=>Math.atan2(v.x,-v.z);
function showMenu(title,lines){state='menu';things.forEach(t=>scene.remove(t));things=[];
 menu.set([title,...lines]);btn.set(['Olhe aqui para jogar'],'#ffd27a');menu.visible=btn.visible=true;hud.visible=false;menuYaw=null;dwell=0}
function start(){time=0;lives=3;saved=0;score=0;combo=1;comboTimer=0;heat=0;overheated=false;pulseCharge=0;pulseAnim=0;stormTimer=12;
 next=2;first=true;state='play';menu.visible=btn.visible=false;hud.visible=true;tone(523,.8,'triangle')}
const hudText=()=>hud.set([
  `Vidas ${lives}  Salvos ${saved}  Pts ${score}  x${combo}`,
  overheated?'FEIXE SUPERAQUECIDO!':`Amanhece ${Math.max(0,Math.ceil(180-time))}s  Pulso ${Math.floor(pulseCharge*100)}%`
]);

function triggerPulse(){
 pulseCharge=0;pulseAnim=1;tone(220,.4,'sine',.35,0,880);tone(440,.9,'triangle',.22,0,1760);
 for(const g of things){
  if(g.out)continue;
  const dist=Math.hypot(g.position.x,g.position.z);
  if(dist<28){
   if(g.boat){g.p=1}
   else{g.p=Math.max(g.p,.85);g.position.x*=1.18;g.position.z*=1.18}
  }
 }
}

