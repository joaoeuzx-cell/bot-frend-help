
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),R=Math.random;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(75,1,.1,500),eye=cam.clone();
const rd=new T.WebGLRenderer({antialias:true});
function drawStereoEye(camera,hideLeftUI){
 if(!hideLeftUI){rd.render(scene,camera);return}
 const saved=[];
 scene.traverse(o=>{if(o.userData&&o.userData.leftLensUI){saved.push([o,o.visible]);o.visible=false}});
 try{rd.render(scene,camera)}finally{saved.forEach(([o,v])=>{o.visible=v})}
}
rd.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(rd.domElement);
cam.position.set(0,10,0);
const night=new T.Color(0x07131f),dawn=new T.Color(0xe8906a);
scene.background=night.clone();scene.fog=new T.Fog(night.clone(),30,95);
const resize=()=>rd.setSize(innerWidth,innerHeight);addEventListener('resize',resize);resize();

const hemi=new T.HemisphereLight(0x8fb4d9,0x0a1a22,.75);scene.add(hemi);const moon=new T.DirectionalLight(0xffefc8,.4);moon.position.set(-70,55,-150);scene.add(moon);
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

/* luz do farol */
const glowC=document.createElement('canvas');glowC.width=glowC.height=128;
const gx=glowC.getContext('2d'),gr=gx.createRadialGradient(64,64,4,64,64,64);
gr.addColorStop(0,'rgba(255,230,160,.9)');gr.addColorStop(1,'rgba(255,210,122,0)');gx.fillStyle=gr;gx.fillRect(0,0,128,128);
const glow={map:new T.CanvasTexture(glowC),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false};
const spot=add(new T.PlaneGeometry(13,13),flat(0xffffff,glow),0,.6,-20);spot.rotation.x=-Math.PI/2;
const cg=new T.CylinderGeometry(4,.2,1,24,1,true);cg.translate(0,.5,0);cg.rotateX(Math.PI/2);
const beam=add(cg,flat(0xffd27a,{transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),0,8,0);

/* textos */
function label(w,h,s=128){const c=document.createElement('canvas');c.width=w*s;c.height=h*s;
 const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;
 const m=add(new T.PlaneGeometry(w,h),flat(0xffffff,{map:t,transparent:true,depthTest:false}));m.renderOrder=9;
 m.set=(lines,bg='rgba(7,19,31,.8)')=>{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
  x.fillStyle=bg[0]=='#'?'#07131f':'#f3e9d2';x.textAlign='center';x.textBaseline='middle';
  const lh=c.height/(lines.length+.5);lines.forEach((s,i)=>{x.font=`${Math.min(lh*.66,62)}px Georgia`;x.fillText(s,c.width/2,lh*(i+.75),c.width-30)});t.needsUpdate=true};
 return m}
const ui=o=>{o.userData.leftLensUI=true;return o};
const menu=ui(label(7,3)),btns=[0,1,2].map(()=>ui(label(2.2,.9))),hud=ui(label(2,.25,256));
scene.add(cam);cam.add(hud);hud.position.set(0,.95,-2.5);
const ret=ui(add(new T.RingGeometry(.022,.032,24),flat(0xffd27a,{depthTest:false}),0,0,-2,cam));ret.renderOrder=10;
const arrows=[...Array(8)].map(()=>{const a=ui(add(new T.CircleGeometry(.035,3),flat(0xffffff,{depthTest:false}),0,0,-2,cam));a.renderOrder=10;return a});

/* som sintetizado: nenhum arquivo externo */
let ac;
function tone(f,dur,type='sine',vol=.2,az=0,end=f){if(!ac)return;const n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();
 o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(end,n+dur);
 l.frequency.value=Math.cos(az)<0?700:8000;g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+dur);
 o.connect(l).connect(g);let out=g;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.sin(az);g.connect(p);out=p}
 out.connect(ac.destination);o.start(n);o.stop(n+dur)}
function ocean(){const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let v=0;
 for(let i=0;i<d.length;i++){v=(v+.02*(R()*2-1))/1.02;d[i]=v*3*(.6+.4*Math.sin(i/d.length*6.283))}
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=.18;s.connect(g).connect(ac.destination);s.start()}

/* barcos, monstros e novidades */
const NAMES=['Calma','Normal','Tempestade'],CORES=['#9fe3c0','#ffd27a','#9cc4ff'],white=new T.Color(0x9fb4d0);
let things=[],state='menu',time=0,lives=3,saved=0,next=0,dwell=0,first=true,menuYaw=null,
 mode=1,hover=-1,pts=0,combo=0,turbo=0,boss=0,flash=0,bolt=0,down=0,front=0,item=null,nextItem=0,na=0,rec=[0,0,0];
try{rec=JSON.parse(localStorage.farolRec)||rec}catch(e){}
const rp=[];for(let i=0;i<250;i++){const x=R()*50-25,z=R()*50-25,y=R()*8;for(let j=0;j<4;j++)rp.push(x,y+j*8,z,x,y+j*8+1,z)}
const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(rp,3));
const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0x9cc4ff,transparent:true,opacity:.45}));rain.visible=false;scene.add(rain);
function spawn(boat,a,big){const g=new T.Group();
 if(boat){add(new T.BoxGeometry(2.2,.9,4.4),mat(0x8a5a36),0,.6,0,g);add(new T.CylinderGeometry(.1,.1,3.6),mat(0xd9d2c0),0,2.6,0,g);
  add(new T.ConeGeometry(1.3,2.8,3),mat(0xf3e9d2),0,2.9,0,g).scale.z=.2;g.lamp=add(new T.SphereGeometry(.3),flat(0xffb347),0,4.6,0,g)}
 else{add(new T.SphereGeometry(1.8,10,8),mat(0x3a1f4f,{flatShading:true}),0,.6,0,g).scale.y=.8;
  for(const s of[-1,1]){add(new T.SphereGeometry(.34),flat(0xff3b3b),s*.7,1.3,1.6,g);add(new T.ConeGeometry(.4,1.6,5),mat(0x2a1538),s,2.2,0,g).rotation.z=-s*.5}}
 g.position.set(Math.sin(a)*52,0,-Math.cos(a)*52);g.lookAt(0,0,0);
 g.bar=ui(add(new T.PlaneGeometry(3.4,.35),flat(boat?0x8dffb0:0xff8a7a),0,6,0,g));
 if(big){for(let i=0;i<8;i++){const b=i*.785;add(new T.ConeGeometry(.45,3.4,6),mat(0x5a2d70),Math.cos(b)*2.6,1,Math.sin(b)*2.6,g).rotation.set(Math.sin(b)*.6,0,-Math.cos(b)*.6)}g.scale.setScalar(2)}
 Object.assign(g,{boat,big,p:0,snd:0,out:false});scene.add(g);things.push(g)}

const fwd=V(0,0,-1),dir=V(),tmp=V();
const yawOf=v=>Math.atan2(v.x,-v.z);
const place=(o,a,r,y)=>{o.position.set(Math.sin(a)*r,y,-Math.cos(a)*r);o.lookAt(cam.position)};
function drop(){if(item){scene.remove(item);item=null}}
function panel(title,lines,names){menu.set([title,...lines]);names.forEach((n,i)=>{btns[i].visible=!!n;if(n)btns[i].set([n],CORES[i])});menu.visible=true;hud.visible=false;menuYaw=null;dwell=0;hover=-1}
function showMenu(title,lines){state='menu';things.forEach(t=>scene.remove(t));things=[];drop();rain.visible=false;scene.fog.far=95;turbo=0;panel(title,lines,NAMES)}
function play(){state='play';menu.visible=false;btns.forEach(b=>b.visible=false);hud.visible=true}
function start(){time=pts=combo=turbo=boss=flash=down=saved=0;lives=3;next=2;nextItem=15;bolt=5;first=true;rain.visible=mode==2;scene.fog.far=mode==2?65:95;play();tone(523,.8,'triangle')}
function end(title){const best=pts>rec[mode];if(best){rec[mode]=pts;try{localStorage.farolRec=JSON.stringify(rec)}catch(e){}}
 showMenu(title,[`${pts} pontos, ${saved} barcos salvos`,best?`Novo recorde no modo ${NAMES[mode]}!`:`Recorde no modo ${NAMES[mode]}: ${rec[mode]}`,'Escolha um modo para jogar de novo'])}
function point(color){if(na<8&&fwd.angleTo(dir)>.55){tmp.copy(cam.position).add(dir);cam.worldToLocal(tmp);const an=Math.atan2(tmp.y,tmp.x),a=arrows[na++];
 a.visible=true;a.position.set(Math.cos(an)*.55,Math.sin(an)*.55,-2);a.rotation.z=an;a.material.color.set(color)}}

