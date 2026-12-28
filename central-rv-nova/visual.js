/* Efeitos compartilhados. Uso, depois do three.js: <script src="visual.js" data-chao="mar|grama|noite"></script>
   Todas as texturas são geradas aqui: nenhum arquivo externo. */
(()=>{const T=THREE,chao=document.currentScript.dataset.chao||'noite';

/* texturas procedurais: cor, relevo (normal) e rugosidade */
function ruido(n){const g=[...Array(n*n)].map(Math.random),v=(a,b)=>g[(b%n+n)%n*n+(a%n+n)%n],s=t=>t*t*(3-2*t);
 return(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=s(x-a),w=s(y-b);return(v(a,b)*(1-u)+v(a+1,b)*u)*(1-w)+(v(a,b+1)*(1-u)+v(a+1,b+1)*u)*w}}
function textura(S,pintar){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),d=x.createImageData(S,S);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const p=pintar(i,j),k=(j*S+i)*4;d.data.set([p[0],p[1],p[2],255],k)}
 x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const altura=()=>{const a=ruido(8),b=ruido(16),c=ruido(64);return(i,j)=>.6*a(i/16,j/16)+.3*b(i/8,j/8)+.1*c(i/2,j/2)};
const H=altura(),H2=altura(),cinza=h=>[h,h,h];
const A=textura(128,(i,j)=>cinza(180+75*H(i,j))),A2=textura(128,(i,j)=>cinza(180+75*H2(i,j)));
const N=textura(128,(i,j)=>{const dx=(H(i+1,j)-H(i-1,j))*3,dy=(H(i,j+1)-H(i,j-1))*3,l=Math.hypot(dx,dy,1);return[128-dx/l*127,128+dy/l*127,128+127/l]});
const Ru=textura(128,(i,j)=>cinza(150+105*H(i,j)));

/* PBR: troca os materiais simples por MeshStandardMaterial */
const Std=T.MeshStandardMaterial;
T.MeshLambertMaterial=T.MeshPhongMaterial=function(o){const p={map:A,normalMap:N,roughnessMap:Ru,roughness:.85,metalness:.08,...o};delete p.shininess;return new Std(p)};

/* brilho emissivo: halo nos objetos que emitem luz */
const gc=document.createElement('canvas');gc.width=gc.height=64;const gx=gc.getContext('2d'),gr=gx.createRadialGradient(32,32,2,32,32,32);
gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.35,'rgba(255,255,255,.3)');gr.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=gr;gx.fillRect(0,0,64,64);
const halo=new T.CanvasTexture(gc);
function brilhar(o){const m=o.material,luz=m.isMeshBasicMaterial&&!m.map&&!m.transparent&&m.depthTest,acesa=m.emissive&&m.emissive.getHex()>0x400000;
 if(!luz&&!acesa)return;o.geometry.computeBoundingBox();const d=o.geometry.boundingBox.getSize(new T.Vector3()),max=Math.max(d.x,d.y,d.z),min=Math.min(d.x,d.y,d.z);
 if(!min||max>min*4||max>14)return;
 const s=new T.SpriteMaterial({map:halo,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,fog:m.fog});
 s.color=acesa?m.emissive:m.color;const sp=new T.Sprite(s);sp.scale.setScalar(max*2.2);sp.userData.v=1;o.add(sp)}

/* clipmaps de geometria: anéis com metade do detalhe a cada nível, e mistura de duas texturas */
const TIPOS={mar:[0x14405a,0x1f6f80,.28,0],grama:[0x6fbf5a,0xa9854f,.95,0],noite:[0x1a2148,0x35215a,.6,-.03]};
function terreno(){const[c1,c2,rug,base]=TIPOS[chao],n=24,vs=[],uv=[],idx=[];
 for(let l=0;l<5;l++){const c=.5*2**l,meio=n/2*c;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(l&&i>=n/4&&i<n*3/4&&j>=n/4&&j<n*3/4)continue;const k=vs.length;
   for(const[a,b]of[[0,0],[0,1],[1,0],[1,1]]){const x=(i+a-n/2)*c,z=(j+b-n/2)*c;let bx=0,bz=0;
    /* costura entre níveis para não abrir frestas */
    if(Math.abs(x)===meio&&Math.round(z/c)%2)bz=c;else if(Math.abs(z)===meio&&Math.round(x/c)%2)bx=c;
    vs.push([x,z,bx,bz]);uv.push(x/4,z/4)}
   idx.push(k,k+1,k+2,k+2,k+1,k+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs.flatMap(v=>[v[0],base,v[1]]),3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new Std({map:A,normalMap:N,roughness:rug,metalness:.1,flatShading:true});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{map2:{value:A2},cor1:{value:new T.Color(c1)},cor2:{value:new T.Color(c2)}});
  sh.fragmentShader='uniform sampler2D map2;uniform vec3 cor1,cor2;\n'+sh.fragmentShader.replace('#include <map_fragment>',
  'vec3 ta=texture2D(map,vUv).rgb*cor1,tb=texture2D(map2,vUv*.7).rgb*cor2;diffuseColor.rgb*=mix(ta,tb,smoothstep(.75,.95,texture2D(map2,vUv*.09).r));')};
 const malha=new T.Mesh(g,m);malha.frustumCulled=false;malha.userData.v=1;
 malha.animar=(t,amp)=>{if(chao==='noite')return;const p=g.attributes.position;
  const alt=(x,z)=>chao==='mar'?(Math.sin(x*.25+t*1.3)+Math.cos(z*.31+t))*amp:Math.max(0,Math.hypot(x,z)-16)*.05*(1+Math.sin(x*.2)*Math.cos(z*.17));
  vs.forEach(([x,z,bx,bz],i)=>p.setY(i,base+(bx||bz?(alt(x-bx,z-bz)+alt(x+bx,z+bz))/2:alt(x,z))));p.needsUpdate=true};
 malha.animar(0,.25);return malha}

function preparar(s){const t=terreno();s.add(t);let luz=false;s.traverse(o=>{if(o.isLight)luz=true});
 if(!luz)s.add(new T.HemisphereLight(0xffffff,0x334466,1));
 if(chao==='noite')for(let i=0;i<16;i++){const a=i*.393,r=9+i%3*2,o=new T.Mesh(new T.SphereGeometry(.1,8,8),new T.MeshBasicMaterial({color:[0xff3d81,0x2ec5ff,0xffd21f,0x7dffb0][i%4]}));
  o.position.set(Math.sin(a)*r,.6+i*7%5,Math.cos(a)*r);s.add(o)}
 return{t,ultimo:0,varredura:0}}
function atualizar(s){const e=s.userData.visual||(s.userData.visual=preparar(s)),agora=performance.now();
 if(agora-e.ultimo<8)return;e.ultimo=agora;
 if(chao==='mar'||!e.varredura)e.t.animar(agora/1000,s.fog&&s.fog.far<70?.55:.25);
 if(agora-e.varredura<200)return;e.varredura=agora;
 s.traverse(o=>{if(!o.isMesh||o.userData.v)return;o.userData.v=1;const p=o.geometry.parameters;
  if(p&&(p.width>=100||p.radius>=40))o.visible=false;else brilhar(o)})}

/* correção de cor e atualização a cada quadro */
const R0=T.WebGLRenderer;
T.WebGLRenderer=function(o){const r=new R0(o),desenhar=r.render;
 r.render=(s,c)=>{try{atualizar(s)}catch(e){console.warn(e)}desenhar.call(r,s,c)};
 r.domElement.style.filter='saturate(1.18) contrast(1.07) brightness(1.04)';return r}})();
