import * as THREE from 'three';
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const hasTour=!!document.getElementById('gl'),host=document.getElementById('gl')||document.createElement('div'),tour=document.getElementById('tour'),xsec=document.getElementById('explore'),xgl=document.getElementById('xgl');let xon=false;
const PV=/[?&]preview/.test(location.search),mobile=matchMedia('(max-width:900px)').matches;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:!mobile,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('nogl');throw e}
let PR=Math.min(devicePixelRatio||1,mobile?1.25:1.5);renderer.setPixelRatio(PR);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
host.appendChild(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(66,1,.05,220);
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t),rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- שמיים וסביבה ---------- */
function canv(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}return t}
scene.background=canv(4,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5f93c6');gr.addColorStop(.5,'#bcd8ea');gr.addColorStop(.78,'#f4e8d2');gr.addColorStop(1,'#f4e8d2');g.fillStyle=gr;g.fillRect(0,0,w,h)});
scene.fog=new THREE.Fog(0xcdd9e0,70,520);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.42;
const hemi=new THREE.HemisphereLight(0xdbeaff,0x8a7c63,.5);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,4.4);sun.position.set(-22,26,-28);sun.target.position.set(10,0,6);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);const sc=sun.shadow.camera;sc.left=-27;sc.right=27;sc.top=27;sc.bottom=-27;sc.near=1;sc.far=110;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=3;

/* ---------- חומרים וטקסטורות ---------- */
const TL=new THREE.TextureLoader();
function ld(u,rx=1,ry=1,srgb=true){const t=TL.load(u);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const noiseBump=canv(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=rnd(90,170)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}},1);noiseBump.colorSpace=THREE.NoColorSpace;
noiseBump.repeat.set(1,1);
const woodTex=canv(512,512,(g,w,h)=>{const n=12,ph=h/n;for(let i=0;i<n;i++){const L=46+rnd(-5,5);g.fillStyle=`hsl(${rnd(24,31)},${rnd(34,44)}%,${L}%)`;g.fillRect(0,i*ph,w,ph);for(let k=0;k<60;k++){g.strokeStyle=`rgba(${Math.random()<.5?'60,35,15':'255,230,190'},${rnd(.03,.09)})`;g.lineWidth=rnd(.5,1.6);const y=i*ph+rnd(0,ph);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd(-3,3),w*.7,y+rnd(-3,3),w,y+rnd(-2,2));g.stroke()}g.fillStyle='rgba(30,15,5,.45)';g.fillRect(0,i*ph,w,1.5);const jx=rnd(40,w-40);g.fillRect(jx,i*ph,1.5,ph)}},1);
const darkWoodTex=canv(256,256,(g,w,h)=>{g.fillStyle='#4a3023';g.fillRect(0,0,w,h);for(let k=0;k<160;k++){g.strokeStyle=`rgba(${Math.random()<.5?'20,10,5':'140,95,60'},${rnd(.04,.12)})`;g.lineWidth=rnd(.4,1.4);const x=rnd(0,w);g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd(-6,6),h*.3,x+rnd(-6,6),h*.7,x+rnd(-4,4),h);g.stroke()}},1);
const stoneTex=canv(512,512,(g,w,h)=>{g.fillStyle='#b9b5ac';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'70,65,55'},${rnd(.02,.07)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}g.strokeStyle='rgba(60,55,48,.55)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke()}},1);
const marbleTex=canv(512,512,(g,w,h)=>{g.fillStyle='#f3f1ec';g.fillRect(0,0,w,h);for(let k=0;k<14;k++){g.strokeStyle=`rgba(${110+rnd(0,40)|0},${110+rnd(0,40)|0},${120+rnd(0,40)|0},${rnd(.12,.4)})`;g.lineWidth=rnd(.6,2.4);let x=rnd(0,w),y=0;g.beginPath();g.moveTo(x,y);while(y<h){x+=rnd(-26,26);y+=rnd(14,40);g.lineTo(x,y)}g.stroke()}},1);
const grassTex=canv(512,512,(g,w,h)=>{g.fillStyle='#6f8f4e';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){g.fillStyle=`hsla(${rnd(80,105)},${rnd(30,45)}%,${rnd(28,46)}%,${rnd(.15,.5)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(2,6))}},1);
const concTex=canv(512,512,(g,w,h)=>{g.fillStyle='#bdbab2';g.fillRect(0,0,w,h);for(let i=0;i<8000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'60,58,52'},${rnd(.02,.06)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,4))}},1);
const rugTex=canv(256,256,(g,w,h)=>{g.fillStyle='#cdbfa9';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,250,240':'90,75,55'},${rnd(.04,.12)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}},1);
function artTex(pal,seed){return canv(256,256,(g,w,h)=>{g.fillStyle=pal[0];g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle=pal[1+i%(pal.length-1)];g.globalAlpha=rnd(.5,.95);g.beginPath();g.ellipse(rnd(20,w-20),rnd(20,h-20),rnd(20,90),rnd(14,70),rnd(0,3),0,7);g.fill()}g.globalAlpha=1})}
function dual(w,h,fn){const c=document.createElement('canvas'),b=document.createElement('canvas');c.width=b.width=w;c.height=b.height=h;fn(c.getContext('2d'),b.getContext('2d'),w,h);const mk=(cv,srgb)=>{const t=new THREE.CanvasTexture(cv);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};return[mk(c,1),mk(b,0)]}
const [limeTex,limeBump]=dual(512,512,(g,k,w,h)=>{g.fillStyle='#d6c7aa';g.fillRect(0,0,w,h);k.fillStyle='#909090';k.fillRect(0,0,w,h);const cols=4,rows=8,bw=w/cols,bh=h/rows;for(let r=0;r<rows;r++){const off=(r%2)*bw/2;for(let c=-1;c<cols;c++){const x=c*bw+off,L=rnd(60,76),hue=rnd(36,44);g.fillStyle=`hsl(${hue},${rnd(22,34)}%,${L}%)`;g.fillRect(x+2,r*bh+2,bw-4,bh-4);k.fillStyle=`rgb(${rnd(130,175)|0},0,0)`;k.fillStyle='rgb(150,150,150)';k.fillRect(x+3,r*bh+3,bw-6,bh-6)}}for(let i=0;i<9000;i++){const v=rnd(0,1)<.5;g.fillStyle=`rgba(${v?'255,250,235':'90,75,50'},${rnd(.03,.1)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,3));k.fillStyle=`rgba(${v?'255,255,255':'0,0,0'},.12)`;k.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}g.strokeStyle='rgba(95,80,55,.55)';g.lineWidth=3;k.strokeStyle='#000';k.lineWidth=5;for(let r=0;r<=rows;r++){g.beginPath();g.moveTo(0,r*bh);g.lineTo(w,r*bh);g.stroke();k.beginPath();k.moveTo(0,r*bh);k.lineTo(w,r*bh);k.stroke()}});
const [slatTex,slatBump]=dual(512,512,(g,k,w,h)=>{const n=16,sw=w/n;for(let i=0;i<n;i++){g.fillStyle=`hsl(${rnd(24,30)},${rnd(35,45)}%,${rnd(30,40)}%)`;g.fillRect(i*sw+3,0,sw-6,h);for(let j=0;j<30;j++){g.strokeStyle=`rgba(${Math.random()<.5?'30,15,5':'200,150,100'},${rnd(.04,.12)})`;g.lineWidth=rnd(.5,1.4);const x=i*sw+rnd(5,sw-5);g.beginPath();g.moveTo(x,0);g.lineTo(x+rnd(-2,2),h);g.stroke()}}g.fillStyle='#120b06';for(let i=0;i<=n;i++)g.fillRect(i*sw-3,0,6,h);k.fillStyle='#000';k.fillRect(0,0,w,h);k.fillStyle='#c0c0c0';for(let i=0;i<n;i++)k.fillRect(i*sw+3,0,sw-6,h)});
const [tileTex,tileBump]=dual(512,512,(g,k,w,h)=>{g.fillStyle='#a9a396';g.fillRect(0,0,w,h);k.fillStyle='#000';k.fillRect(0,0,w,h);const tw=w/5,th=h/16;for(let r=0;r<16;r++){const off=(r%2)*tw/2;for(let c=-1;c<5;c++){g.fillStyle=`hsl(${rnd(35,45)},${rnd(8,16)}%,${rnd(82,90)}%)`;g.fillRect(c*tw+off+2,r*th+2,tw-4,th-4);k.fillStyle='#d0d0d0';k.fillRect(c*tw+off+2,r*th+2,tw-4,th-4)}}});
const [charTex,charBump]=dual(256,256,(g,k,w,h)=>{g.fillStyle='#3b3a36';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`rgba(${Math.random()<.5?'90,88,80':'10,10,10'},${rnd(.04,.12)})`;g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),rnd(20,90),rnd(15,60),rnd(0,3),0,7);g.fill()}k.fillStyle='#808080';k.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rnd(100,160)|0;k.fillStyle=`rgb(${v},${v},${v})`;k.fillRect(rnd(0,w),rnd(0,h),2,2)}});
const tx=(t,rx,ry)=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(rx,ry);return c};
const M=(c,r=.8,m=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const mat={wall:M(0xe6e1d7,.95,0,{bumpMap:noiseBump,bumpScale:.6}),wallW:M(0xebe7de,.9,0,{bumpMap:noiseBump,bumpScale:.6}),ceil:M(0xfaf8f3,.95,0,{transparent:true}),roof:M(0x2c2e2b,.7,0,{transparent:true}),black:M(0x1a1a19,.45,.6),brass:M(0xc4a46a,.3,.9),
 wood:M(0xffffff,.5,0,{map:darkWoodTex,bumpMap:darkWoodTex,bumpScale:.4}),oak:M(0xd9a870,.6),fabric:M(0xb9b2a6,1),fabric2:M(0x8d8b80,1),cream:M(0xe9e3d6,1),white:M(0xf6f5f2,.35),green:M(0x4f7a45,.8),green2:M(0x6f9a58,.8),pot:M(0x2c2b29,.6),
 marble:new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.14,map:marbleTex,clearcoat:.7,clearcoatRoughness:.1}),glass:new THREE.MeshPhysicalMaterial({color:0xd5e7ee,transparent:true,opacity:.16,roughness:.04,metalness:0,depthWrite:false}),
 water:new THREE.MeshPhysicalMaterial({color:0x2aa0b4,transparent:true,opacity:.78,roughness:.04,metalness:0,clearcoat:1,normalMap:ld('assets/Water_1_M_Normal.jpg',3,2,false),normalScale:new THREE.Vector2(.35,.35),envMapIntensity:1.4}),ptile:M(0x7fc9d1,.4),lamp:new THREE.MeshStandardMaterial({color:0xfff1d6,emissive:0xffd9a0,emissiveIntensity:2.2}),
 emit:new THREE.MeshBasicMaterial({color:0xfff4e0}),concr:M(0xffffff,.9,0,{map:tx(concTex,1,1)}),leafD:M(0x3d6a3a,.85,0,{side:THREE.DoubleSide}),leafL:M(0x5d8f48,.85,0,{side:THREE.DoubleSide}),trunk:M(0x5b4636,.9)};

Object.assign(mat,{stone:M(0xffffff,.92,0,{map:limeTex,bumpMap:limeBump,bumpScale:3}),slat:M(0xffffff,.55,0,{map:slatTex,bumpMap:slatBump,bumpScale:2}),tile:M(0xffffff,.28,0,{map:tileTex,bumpMap:tileBump,bumpScale:1.6}),charcoal:M(0xffffff,.8,0,{map:charTex,bumpMap:charBump,bumpScale:1.2}),deck:M(0xe9dcc5,.85,0,{map:tx(concTex,1,1),bumpMap:tx(concTex,1,1),bumpScale:.6})});
const grp=new THREE.Group();scene.add(grp);
const H=2.9,T=.18;
let cur=grp;
function add(geo,m,x,y,z,o={}){const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);if(o.ry)k.rotation.y=o.ry;if(o.rx)k.rotation.x=o.rx;if(o.rz)k.rotation.z=o.rz;if(o.s)k.scale.set(...o.s);k.castShadow=o.cs!==false;k.receiveShadow=o.rs!==false;(o.p||cur).add(k);return k}
const B=(w,h,d,m,x,y,z,o)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,o);
const RB=(w,h,d,r,m,x,y,z,o)=>add(new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z,o);
const CY=(rt,rb,h,m,x,y,z,o,sg=28)=>add(new THREE.CylinderGeometry(rt,rb,h,sg),m,x,y,z,o);
const SP=(r,m,x,y,z,o)=>add(new THREE.SphereGeometry(r,24,16),m,x,y,z,o);
const PL=(w,h,m,x,y,z,o={})=>add(new THREE.PlaneGeometry(w,h),m,x,y,z,{cs:false,...o});

/* ---------- קירות עם פתחים ---------- */
function pane(ax,fx,s,e,bot,top){const L=e-s,mid=(s+e)/2,hh=top-bot,cy=(bot+top)/2,f=.045;
 const g=new THREE.Mesh(new THREE.BoxGeometry(ax==='x'?L:.02,hh,ax==='x'?.02:L),mat.glass);g.position.set(ax==='x'?mid:fx,cy,ax==='x'?fx:mid);grp.add(g);
 const fr=(l,hgt,cx,cyy)=>ax==='x'?B(l,hgt,.07,mat.black,cx,cyy,fx,{cs:false}):B(.07,hgt,l,mat.black,fx,cyy,cx,{cs:false});
 fr(L,f,mid,bot);fr(L,f,mid,top);fr(f,hh,s,cy);fr(f,hh,e,cy);const n=Math.floor(L/1.6);for(let i=1;i<=n;i++)fr(f,hh,s+L*i/(n+1),cy)}
const WS=1.6;
function wuv(g,ox,oy,oz){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));if(ax>.5)uv.setXY(i,z/WS,y/WS);else if(ay>.5)uv.setXY(i,x/WS,z/WS);else uv.setXY(i,x/WS,y/WS)}uv.needsUpdate=true}
function wall(ax,fx,a,b,ops,mA,mB,h=H){mB=mB||mA;ops=ops.slice().sort((p,q)=>p[0]-q[0]);let cur=a;
 const ms=ax==='x'?[mB,mB,mB,mB,mB,mA]:[mB,mA,mB,mB,mB,mB];
 const seg=(s,e,y0,y1)=>{if(e-s<.002||y1-y0<.002)return;const L=e-s,mid=(s+e)/2,hh=y1-y0,cy=(y0+y1)/2;const g=ax==='x'?new THREE.BoxGeometry(L,hh,T):new THREE.BoxGeometry(T,hh,L);const px=ax==='x'?mid:fx,pz=ax==='x'?fx:mid;wuv(g,px,cy,pz);const k=new THREE.Mesh(g,ms);k.position.set(px,cy,pz);k.castShadow=k.receiveShadow=true;grp.add(k)};
 const trim=(s,e,top)=>{const f=.07;const w=mat.white;if(ax==='x'){B(f,top,T+.05,w,s,top/2,fx);B(f,top,T+.05,w,e,top/2,fx);B(e-s+f,f,T+.05,w,(s+e)/2,top,fx)}else{B(T+.05,top,f,w,fx,top/2,s);B(T+.05,top,f,w,fx,top/2,e);B(T+.05,f,e-s+f,w,fx,top,(s+e)/2)}};
 for(const [s,e,bot,top,gl] of ops){seg(cur,s,0,h);seg(s,e,0,bot);seg(s,e,top,h);if(gl)pane(ax,fx,s,e,bot,top);else if(bot===0)trim(s,e,top);cur=e}seg(cur,b,0,h)}
const P=mat.wallW,ST=mat.stone;
wall('x',0,0,20,[[1,12,0,2.6,1],[14.5,19,.95,2.4,1]],ST,P);
wall('x',12,0,17.5,[[1.5,5.5,.6,2.4,1],[9,11,0,2.4,0],[15.5,17.1,.6,2.4,1]],P,ST);wall('x',12,17.5,20,[],mat.tile,ST);
wall('z',0,0,12,[[2,6.5,0,2.6,1]],ST,ST);
wall('z',20,0,8,[[1.5,5.5,.9,2.4,1]],P,ST);wall('z',20,8,12,[[9.3,10.9,1,2.4,1]],mat.tile,ST);
wall('x',8,0,13,[[8.4,11.6,0,2.5,0],[2.5,3.6,0,2.3,0]],mat.slat,P);
wall('x',8,13,17.5,[[15,16.2,0,2.3,0]],P,P);wall('x',8,17.5,20,[],P,mat.tile);
wall('z',7,8,12,[],P,P);wall('z',13,8,12,[],P,mat.charcoal);wall('z',13,0,8,[[2.4,5.6,0,2.5,0]],P,P);wall('z',17.5,8,12,[[10,11.2,0,2.3,0]],P,mat.tile);
// תקרה וגג
const ceil=B(20.4,.25,12.4,mat.ceil,10,H+.125,6),roof=B(22.4,.34,14.4,mat.roof,10,H+.42,6);
// רצפות
function floor(x0,x1,z0,z1,m,rx,ry){const w=x1-x0,d=z1-z0;const f=PL(w,d,m,(x0+x1)/2,.005,(z0+z1)/2,{rx:-Math.PI/2,rs:true});return f}
const hw=(rx,ry)=>M(0xffffff,1,0,{map:ld('assets/hardwood2_diffuse.jpg',rx,ry),roughnessMap:ld('assets/hardwood2_roughness.jpg',rx,ry,false),bumpMap:ld('assets/hardwood2_bump.jpg',rx,ry,false),bumpScale:1.2,color:0xa88866}),
 mWood=hw(13/4.5,12/4.5),mWood2=hw(4.5/4.5,4/4.5),mKit=M(0xffffff,.5,0,{map:tx(concTex,7/2.4,8/2.4),bumpMap:tx(concTex,7/2.4,8/2.4),bumpScale:.8}),mBath=M(0xffffff,.22,0,{map:tx(stoneTex,2.5/1.6,4/1.6),bumpMap:tx(stoneTex,2.5/1.6,4/1.6),bumpScale:.6});
floor(0,13,0,12,mWood);floor(13,17.5,8,12,mWood2);floor(13,20,0,8,mKit);floor(17.5,20,8,12,mBath);
// פנסי תקרה שקועים
{const g=new THREE.CircleGeometry(.09,16),pts=[];for(let x=1.5;x<13;x+=2.4)for(let z=1.4;z<8;z+=2.2)pts.push([x,z]);for(let x=14.5;x<20;x+=2.2)for(let z=1.6;z<8;z+=2.4)pts.push([x,z]);pts.push([10,9.6],[10,11],[15,10],[16.5,10.5],[18.7,9.6],[18.7,11],[3,10],[5,10]);
 const im=new THREE.InstancedMesh(g,mat.emit,pts.length);const d=new THREE.Object3D();pts.forEach((p,i)=>{d.position.set(p[0],H-.005,p[1]);d.rotation.set(Math.PI/2,0,0);d.updateMatrix();im.setMatrixAt(i,d.matrix)});grp.add(im)}

/* ---------- עזרים: צמחים, תאורה ---------- */
const slots=[];
function plant(x,z,s=1,y=0){const pg=new THREE.Group();grp.add(pg);slots.push({x,z,s,y,pg});const pc=cur;cur=pg;CY(.2*s,.15*s,.42*s,mat.pot,x,y+.21*s,z);for(let i=0;i<11;i++){const a=i/11*6.283+rnd(0,.4),t=rnd(.2,.8),lf=add(new THREE.SphereGeometry(.12*s,10,8),i%2?mat.leafD:mat.leafL,x+Math.cos(a)*.1*s*t,y+(.7+rnd(0,.55))*s,z+Math.sin(a)*.1*s*t,{s:[1,3.6,.3],cs:true});lf.rotation.set(rnd(-.5,.5),-a,Math.cos(a)*.55+rnd(-.2,.2))}cur=pc}
TL.setCrossOrigin('anonymous');
const UA=id=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=72`;
function frameArt(id,w,h,x,y,z,ry=0,dark=true){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;grp.add(g);
 const fb=new THREE.Mesh(new THREE.BoxGeometry(w+.12,h+.12,.05),dark?mat.black:mat.oak);fb.castShadow=true;g.add(fb);
 const pp=new THREE.Mesh(new THREE.PlaneGeometry(w+.02,h+.02),M(0xf3efe6,.9));pp.position.z=.026;g.add(pp);
 const mt=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.55,map:artTex(['#e8dfcf','#8c6a43','#2b3a3d','#c58a62'])});
 const im=new THREE.Mesh(new THREE.PlaneGeometry(w*.84,h*.84),mt);im.position.z=.03;g.add(im);
 TL.load(UA(id),t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;mt.map=t;mt.needsUpdate=true},undefined,()=>{});return g}
function curtain(x,z,w,h,ry,col=0xeee8dc,op=1){const g=new THREE.PlaneGeometry(w,h,34,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w;p.setZ(i,Math.sin(u*Math.PI*2*6)*.05)}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:1,side:THREE.DoubleSide,transparent:op<1,opacity:op}));m.position.set(x,h/2+.01,z);m.rotation.y=ry;grp.add(m)}
const sk=(ax,fx,a,b)=>ax==='x'?B(b-a,.1,.03,mat.white,(a+b)/2,.05,fx,{cs:false}):B(.03,.1,b-a,mat.white,fx,.05,(a+b)/2,{cs:false});
const lights=[];function light(x,y,z,i,c=0xffd9a8,d=9){const l=new THREE.PointLight(c,i,d,2);l.position.set(x,y,z);scene.add(l);lights.push(l);return l}
function pendant(x,y,z,r=.16){CY(.004,.004,H-y,mat.black,x,(H+y)/2,z,{cs:false});add(new THREE.SphereGeometry(r,24,16),mat.lamp,x,y,z,{cs:false})}
function chair(x,z,ry,col=mat.fabric2){RB(.5,.08,.5,.03,col,x,.46,z,{ry});RB(.5,.5,.07,.03,col,x+Math.sin(ry)*.22*-1+0,.74,z+Math.cos(ry)*-.22,{ry});[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(([a,b])=>{const c=Math.cos(ry),s=Math.sin(ry);CY(.015,.012,.44,mat.black,x+a*c+b*s,.22,z-a*s+b*c,{cs:false},8)})}

/* ---------- מבואה ---------- */
B(.06,2.3,.98,M(0x7a5233,.55),9.03,1.15,12.5);                       // דלת פתוחה
for(let i=0;i<12;i++){B(.07,2.55,.07,mat.wood,7.35+i*.12,1.28,12.12);B(.07,2.55,.07,mat.wood,11.15+i*.12,1.28,12.12)} // שלביות עץ
B(5.6,.14,3,mat.wood,10,2.62,13.4);CY(.05,.05,2.6,mat.black,7.4,1.3,14.8,{cs:true});CY(.05,.05,2.6,mat.black,12.6,1.3,14.8);
B(.35,.04,1.5,mat.wood,12.7,.78,10.1);B(.35,.78,.04,mat.black,12.7,.39,9.4);B(.35,.78,.04,mat.black,12.7,.39,10.8);                 // קונסולה
frameArt('1687276078095-7b8f870e5c94',1.3,1.6,12.88,1.55,10.1,-Math.PI/2);
RB(.42,.44,1.6,.04,mat.fabric,7.4,.22,10);plant(7.7,11.4,1.35);
PL(.9,1.7,M(0xffffff,.05,.9,{color:0xcfd8dc}),7.1,1.4,9.05,{ry:Math.PI/2});
light(10,2.5,10,7,0xffe0b8,9);

/* ---------- סלון ---------- */
const sofaG=new THREE.Group();grp.add(sofaG);
{const rug=PL(5.4,3.8,M(0xffffff,1,0,{map:tx(rugTex,3,2)}),5,.012,3.7,{rx:-Math.PI/2,rs:true});
 cur=sofaG;RB(3.1,.42,1.0,.08,mat.fabric,5,.3,2.5);RB(3.1,.55,.28,.1,mat.fabric,5,.62,1.95);RB(.28,.5,1.0,.09,mat.fabric,3.62,.5,2.5);RB(.28,.5,1.0,.09,mat.fabric,6.38,.5,2.5);
 [[4.1,2.62],[5,2.62],[5.9,2.62]].forEach(p=>RB(.85,.16,.78,.06,mat.cream,p[0],.58,p[1]-.05));
 cur=grp;RB(.5,.42,.14,.06,M(0x4f6b57,1),3.98,.77,2.3,{rz:.1});RB(.45,.4,.14,.06,M(0xc08a52,1),6.1,.77,2.3,{rz:-.1});
 // שולחן קפה
 CY(.7,.7,.05,mat.wood,5,.4,4.1);[0,2.1,4.2].forEach(a=>CY(.015,.015,.38,mat.black,5+Math.cos(a)*.45,.2,4.1+Math.sin(a)*.45,{cs:false}));
 RB(.3,.06,.22,.01,mat.cream,5.1,.45,4.1);
 // כורסאות
 [[2.2,4.4,-1.1],[7.9,4.5,1.2]].forEach(([x,z,ry])=>{RB(.85,.4,.85,.1,mat.fabric2,x,.28,z,{ry});RB(.85,.5,.18,.08,mat.fabric2,x+Math.sin(ry)*-.33,.62,z+Math.cos(ry)*-.33,{ry,rx:.1})});
 // מזנון וציור
 RB(2.6,.5,.42,.02,mat.wood,4,.5,7.7);[ -1,1].forEach(s=>CY(.02,.02,.25,mat.black,4+s*1.15,.12,7.7,{cs:false}));
 frameArt('1618331833071-ce81bd50d300',2.0,1.25,4,1.68,7.86,Math.PI);frameArt('1541512416146-3cf58d6b27cc',.7,.9,1.7,1.6,7.86,Math.PI);frameArt('1533157950006-c38844053d55',.7,.9,6.3,1.6,7.86,Math.PI);
 RB(.1,.3,.1,.02,mat.white,3.4,.8,7.7);SP(.16,mat.green2,3.4,1.05,7.7);
 // מנורת רצפה
 CY(.015,.015,1.55,mat.black,7.6,.78,2.0);CY(.2,.28,.3,mat.lamp,7.6,1.62,2.0,{cs:false});CY(.17,.17,.02,mat.black,7.6,.01,2.0);
 // פינת אוכל
 B(2.5,.05,1.05,mat.wood,10.5,.76,2.7);[[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]].forEach(([a,b])=>B(.06,.74,.06,mat.black,10.5+a,.37,2.7+b,{cs:false}));
 [[9.8,1.7,0],[10.8,1.7,0],[9.8,3.7,Math.PI],[10.8,3.7,Math.PI],[11.9,2.7,-Math.PI/2],[9.1,2.7,Math.PI/2]].forEach(([x,z,ry])=>chair(x,z,ry));
 [0,2.1,4.2].forEach(a=>0);
 plant(11.9,.7,1.7);plant(.7,7.2,1.3);
 // ספרייה בקיר המערבי
 B(.35,2.3,1.5,mat.wood,.2,1.15,.9);for(let i=0;i<5;i++){B(.33,.025,1.46,mat.oak,.2,.35+i*.45,.9);for(let k=0;k<5;k++)B(.2,rnd(.22,.34),.06,M(new THREE.Color().setHSL(rnd(0,1),.3,.5),.9),.2,.48+i*.45,.35+k*.2)}
 light(5,2.45,3.6,6,0xffe2bd,9);light(10,2.45,3,4,0xffe2bd,8)}

/* ---------- מטבח ---------- */
{B(6.8,.9,.62,mat.wood,16.6,.45,.31);B(.62,.9,6.2,mat.wood,19.69,.45,3.9);B(6.9,.05,.66,mat.marble,16.6,.93,.33);B(.66,.05,6.3,mat.marble,19.67,.93,3.9);
 B(.9,.01,.55,mat.black,17.2,.96,.34,{cs:false});[.2,.45].forEach(a=>CY(.07,.07,.01,M(0x333,.5,.5),16.9+a*1.2,.965,.3,{cs:false},16));
 B(.04,.28,.04,mat.black,15.6,1.1,.2);B(.18,.04,.04,mat.black,15.6,1.24,.3);
 B(.62,2.3,2,mat.oak,13.4,1.15,7);B(.64,1.25,.9,mat.white,13.41,.65,6.45,{rs:true,cs:false});
 RB(3.2,.92,1.05,.03,mat.wood,16.4,.46,4.35);B(3.4,.05,1.25,mat.marble,16.4,.95,4.35);B(.05,.95,1.25,mat.marble,18.12,.47,4.35);
 [15.4,16.4,17.4].forEach(x=>{CY(.2,.2,.05,M(0x2b2b2a,.6),x,.7,5.35);CY(.02,.02,.68,mat.black,x,.35,5.35,{cs:false},8);CY(.17,.17,.02,mat.black,x,.02,5.35,{cs:false});pendant(x,1.85,4.35,.15)});
 for(let i=0;i<3;i++)RB(.22,.1,.22,.03,mat.cream,15.4+i*.7,1.0,4.4);CY(.09,.07,.18,mat.white,16.9,1.05,4.2);SP(.1,mat.green2,16.9,1.22,4.2);
 B(.6,.06,.2,mat.oak,16,2.0,.1);plant(19.4,7.3,1.4);light(16.4,2.4,4.3,4.5,0xffe6c4,8)}

/* ---------- חדר שינה ---------- */
{PL(3.2,2.4,M(0xffffff,1,0,{map:tx(rugTex,2,1.6)}),14.8,.012,10.2,{rx:-Math.PI/2,rs:true});
 B(.1,2.4,3.1,mat.wood,13.14,1.2,10.2);RB(2.2,.36,1.85,.04,mat.wood,14.28,.3,10.2);RB(2.12,.24,1.76,.1,mat.white,14.3,.6,10.2);
 RB(1.55,.17,1.8,.07,M(0xcfc6b6,1),14.9,.72,10.2);RB(.5,.15,.9,.07,M(0x8b9486,1),15.3,.8,10.2);
 [9.6,10.8].forEach(z=>RB(.35,.14,.75,.06,mat.white,13.5,.74,z,{rz:.12}));
 [9,11.45].forEach(z=>{RB(.4,.5,.5,.03,mat.wood,13.4,.28,z);SP(.1,mat.lamp,13.4,.74,z,{cs:false})});
 B(.04,.32,.04,mat.black,13.4,.65,9,{cs:false});
 B(.12,2.5,2,M(0xece6d8,1),16.3,1.25,11.86);RB(.7,.46,.7,.06,mat.fabric2,16.9,.25,9.1);
 frameArt('1727525895930-763407362a4e',1.1,.9,13.22,1.9,10.2,Math.PI/2,false);
 plant(17.05,8.7,1.1);light(14.8,2.3,10,3.5,0xffd29a,6)}

/* ---------- חדר רחצה ---------- */
{RB(.85,.62,1.9,.3,mat.white,19.35,.33,10.1);RB(.66,.5,1.7,.25,M(0xdfe7ea,.15),19.35,.45,10.1,{cs:false});
 B(1.5,.85,.52,mat.wood,18.7,.43,8.3);B(1.55,.05,.56,mat.marble,18.7,.87,8.3);CY(.2,.17,.1,mat.white,18.5,.94,8.3);B(.03,.22,.03,mat.brass,18.5,1.06,8.15);
 PL(1.1,1.0,M(0xffffff,.1,0,{emissive:0xfff2dc,emissiveIntensity:1.4,color:0xfff2dc}),18.7,1.6,8.11,{});
 B(.03,2.1,1.0,mat.glass,18.6,1.05,11.45,{cs:false});B(1.05,2.1,.03,mat.glass,18.05,1.05,10.95,{cs:false});CY(.12,.12,.02,mat.brass,18.1,2.2,11.5,{cs:false});
 B(.5,.03,.3,mat.oak,19.1,.95,8.6,{cs:false});plant(18.1,11.55,.9);
}

/* ---------- עיצוב נוסף ---------- */
frameArt('1669313468313-dc30a17dfc8c',1.0,1.5,.15,1.5,7.2,Math.PI/2);frameArt('1531489956451-20957fab52f2',.9,1.2,19.88,1.55,6.9,-Math.PI/2);frameArt('1651650545907-4c3c595ce774',1.2,.8,7.14,1.5,10.9,Math.PI/2);
curtain(1.0,.35,1.4,2.85,0);curtain(11.8,.35,1.4,2.85,0);curtain(.4,2.1,.5,2.85,Math.PI/2,0xeee8dc);curtain(.4,6.4,.5,2.85,Math.PI/2);
[[0,2.5],[3.6,8.4],[11.6,13]].forEach(([a,b])=>sk('x',7.9,a,b));sk('x',8.1,7.1,8.4);sk('x',8.1,11.6,12.9);sk('z',13.1,8.1,11.9);sk('x',8.1,13.1,15);sk('x',8.1,16.2,17.4);sk('z',12.9,.1,2.4);sk('z',12.9,5.6,7.9);
B(12.7,.03,.05,mat.lamp,6.5,H-.05,7.82,{cs:false});B(.05,.03,7.7,mat.lamp,12.82,H-.05,4,{cs:false});
for(let i=0;i<6;i++)B(.26,.016,.02,mat.brass,13.95+i*.92,.8,.64,{cs:false});for(let i=0;i<3;i++)B(.4,.016,.02,mat.brass,15.2+i*1.15,.82,4.9,{cs:false});
B(1.0,.01,.5,M(0x2a2a29,.2,.4),14.9,.955,.34,{cs:false});
B(2.1,2.35,.58,mat.oak,14.2,1.175,11.68);for(let i=1;i<5;i++)B(.01,2.3,.01,mat.black,13.15+i*.42,1.2,11.38,{cs:false});RB(.42,.42,1.45,.05,mat.fabric,15.8,.21,10.2);
RB(.8,.04,.01,.0,mat.white,18.3,.75,8.3);B(.28,.45,.05,mat.white,17.62,1.1,11.2,{cs:false});B(.28,.45,.05,M(0xb8b0a2,1),17.62,1.1,10.55,{cs:false});
const cm=new THREE.Mesh(new THREE.CircleGeometry(.4,40),M(0xffffff,.05,.9,{color:0xe8e8e8}));cm.position.set(18.2,1.55,8.1);cm.rotation.y=Math.PI;grp.add(cm);


/* ---------- יוקרה: שנדלירים, קירות מעוצבים, ריהוט נוסף ---------- */
const gold=M(0xd9b46c,.22,1);
const crysM=new THREE.MeshPhysicalMaterial({color:0xfff7ec,roughness:.03,metalness:.1,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.6,emissive:0xffcf8a,emissiveIntensity:.35});
const crysG=new THREE.OctahedronGeometry(.03,0);
function chandelier(x,z,R=.7,drop=.8,tiers=2,n=12){
 CY(.11,.11,.035,gold,x,H-.018,z,{cs:false});const ch=drop*.5;CY(.005,.005,ch,gold,x,H-ch/2,z,{cs:false});
 CY(.024,.024,drop*.62,gold,x,H-drop*.42,z,{cs:false});
 const cr=[];
 for(let t=0;t<tiers;t++){const y=H-drop*(.58+.42*t/Math.max(1,tiers-1)*(tiers>1?1:0)),r=R*(1-.42*t);
  add(new THREE.TorusGeometry(r,.013,8,56),gold,x,y,z,{rx:Math.PI/2,cs:false});
  B(r*2,.009,.009,gold,x,y,z,{cs:false});B(.009,.009,r*2,gold,x,y,z,{cs:false});
  for(let k=0;k<n;k++){const a=k/n*6.2832,cx=x+Math.cos(a)*r,cz=z+Math.sin(a)*r;CY(.011,.011,.1,mat.white,cx,y+.07,cz,{cs:false},8);SP(.017,mat.lamp,cx,y+.14,cz,{cs:false})}
  for(let k=0;k<n*2;k++){const a=k/(n*2)*6.2832+rnd(0,.1),rr=r*rnd(.9,1.02),len=rnd(.08,.26);cr.push([x+Math.cos(a)*rr,y-len/2-.01,z+Math.sin(a)*rr,len])}
  for(let k=0;k<n;k++){const a=k/n*6.2832,rr=r*.55,len=rnd(.1,.2);cr.push([x+Math.cos(a)*rr,y-len/2-.01,z+Math.sin(a)*rr,len])}}
 const yb=H-drop;SP(.045,gold,x,yb-.02,z,{cs:false});cr.push([x,yb-.17,z,.26]);
 const im=new THREE.InstancedMesh(crysG,crysM,cr.length),d=new THREE.Object3D();cr.forEach((c,i)=>{d.position.set(c[0],c[1],c[2]);d.scale.set(1,c[3]/.06,1);d.updateMatrix();im.setMatrixAt(i,d.matrix)});grp.add(im)}
function lampT(x,y,z,s=1){CY(.045*s,.06*s,.3*s,gold,x,y+.15*s,z,{cs:false});CY(.11*s,.16*s,.22*s,mat.lamp,x,y+.4*s,z,{cs:false})}
function sconce(x,y,z,ry){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;grp.add(g);const pc=cur;cur=g;B(.07,.2,.02,gold,0,0,0,{cs:false});CY(.012,.012,.12,gold,0,.05,.06,{rx:Math.PI/2,cs:false},8);CY(.055,.075,.17,mat.lamp,0,.13,.12,{cs:false});cur=pc}
function vase(x,y,z,h=.32,col=0xf2efe8,flow=true){CY(.05*h/.3,.075*h/.3,h,M(col,.25),x,y+h/2,z,{cs:false});if(flow)for(let i=0;i<9;i++){const a=rnd(0,6.28),lean=rnd(.05,.2),L=rnd(.3,.5);const st=CY(.004,.004,L,mat.leafD,x+Math.cos(a)*lean*.5,y+h+L/2*.9,z+Math.sin(a)*lean*.5,{cs:false},5);st.rotation.set(Math.sin(a)*lean*1.4,0,-Math.cos(a)*lean*1.4);SP(.035,M(new THREE.Color().setHSL(rnd(.0,.1),.35,rnd(.75,.9)),.8),x+Math.cos(a)*lean*1.2,y+h+L*.95,z+Math.sin(a)*lean*1.2,{cs:false})}}
// פאנלים מעוצבים: מסגרות פרופיל על הקיר
function mold(ax,fx,s,e,y0,y1,face,ins=.16){const t=.03,off=face*(T/2+.012),m=mat.white;const L=e-s-ins*2,Hh=y1-y0-ins*2,cy=(y0+y1)/2,mid=(s+e)/2;
 if(ax==='x'){B(L,t,.025,m,mid,y0+ins,fx+off,{cs:false});B(L,t,.025,m,mid,y1-ins,fx+off,{cs:false});B(t,Hh,.025,m,s+ins,cy,fx+off,{cs:false});B(t,Hh,.025,m,e-ins,cy,fx+off,{cs:false})}
 else{B(.025,t,L,m,fx+off,y0+ins,mid,{cs:false});B(.025,t,L,m,fx+off,y1-ins,mid,{cs:false});B(.025,Hh,t,m,fx+off,cy,s+ins,{cs:false});B(.025,Hh,t,m,fx+off,cy,e-ins,{cs:false})}}
function dado(ax,fx,s,e,h,face,m){const off=face*(T/2+.006),L=e-s;if(ax==='x'){B(L,h,.012,m,(s+e)/2,h/2,fx+off,{cs:false});B(L,.028,.03,gold,(s+e)/2,h,fx+off+face*.012,{cs:false});B(L,.08,.022,mat.white,(s+e)/2,.04,fx+off+face*.006,{cs:false})}
 else{B(.012,h,L,m,fx+off,h/2,(s+e)/2,{cs:false});B(.03,.028,L,gold,fx+off+face*.012,h,(s+e)/2,{cs:false});B(.022,.08,L,mat.white,fx+off+face*.006,.04,(s+e)/2,{cs:false})}}
const mGreen=M(0x274537,.55,0,{map:tx(charTex,2,2)}),mNavy=M(0x23303f,.6);
// פינת כניסה
dado('z',7,8.1,11.9,1.1,1,mGreen);dado('z',13,8.1,11.9,1.1,-1,mGreen);
mold('z',7,8.1,11.9,1.3,2.75,1,.14);mold('z',13,8.1,11.9,1.3,2.75,-1,.14);
{const m2=new THREE.Mesh(new THREE.CircleGeometry(.55,48),M(0xffffff,.04,1,{color:0xe9e9e9}));m2.position.set(12.885,1.75,10.1);m2.rotation.y=-Math.PI/2;grp.add(m2);add(new THREE.TorusGeometry(.55,.03,10,48),gold,12.88,1.75,10.1,{ry:Math.PI/2,cs:false})}
// קיר שיש עם אח בסלון (צד ימין) ופאנלים משני צידי הפתח
{const mm=mat.marble;PL(2.2,H,mm,12.9,H/2,6.8,{ry:-Math.PI/2});PL(2.2,H,mm,12.9,H/2,1.2,{ry:-Math.PI/2});
 [5.7,7.9,.1,2.3].forEach(z=>B(.02,H,.028,gold,12.895,H/2,z,{cs:false}));
 B(.08,.52,1.7,mat.black,12.86,.78,6.8);PL(1.5,.07,new THREE.MeshBasicMaterial({color:0xffa04a}),12.8,.62,6.8,{ry:-Math.PI/2});
 for(let i=0;i<7;i++)B(.04,.02,.5,M(0x2a2523,.9),12.72,.55,6.3+i*.15,{rx:0,cs:false});
 B(.35,.05,2.1,mat.black,12.72,1.1,6.8);vase(12.72,1.13,6.2,.35,0xe9e2d4,false);vase(12.72,1.13,7.3,.5,0x3a4a40,true);
}
// כורסאות עיצוב וספות צד, שולחנות, מנורות
[[3.0,2.55],[7.0,2.55]].forEach(([x,z])=>{CY(.24,.22,.5,mat.marble,x,.25,z);lampT(x,.5,z,1.1)});
[[3.6,4.3],[6.4,4.3]].forEach(([x,z])=>{CY(.28,.3,.36,mat.fabric2,x,.2,z);CY(.27,.27,.03,gold,x,.385,z,{cs:false})});
vase(5,.43,4.1,.3,0xf2efe8,true);B(.32,.05,.22,M(0x6b3d2e,.7),4.7,.45,4.2,{cs:false});B(.28,.04,.2,M(0x274537,.7),4.7,.5,4.2,{cs:false});
// ספרים וקישוטים על המזנון
vase(3.1,.76,7.7,.4,0xe6ddcc,true);CY(.07,.07,.3,gold,4.8,.65,7.7);SP(.12,M(0x2a2a29,.2,.8),4.8,.9,7.7);
// פינת אוכל: מרכז שולחן ומזנון
vase(10.5,.78,2.7,.35,0xf2efe8,true);[-.35,.35].forEach(d=>CY(.03,.03,.22,gold,10.5+d,.88,2.7,{cs:false}));
B(1.8,.8,.42,mat.wood,10.5,.4,.3);frameArt('1618331833071-ce81bd50d300',1.5,.95,10.5,1.65,.1,0);[-.7,.7].forEach(d=>lampT(10.5+d,.8,.3,1));
// חדר שינה: פמוטים, ספסל, פינות
sconce(13.15,1.55,9.35,Math.PI/2);sconce(13.15,1.55,11.05,Math.PI/2);vase(13.4,.5,9,.28,0xe9e2d4,false);
dado('z',13.1,8.1,11.9,1.0,1,mGreen);
// שנדלירים
chandelier(5,3.7,.8,.95,2,10);
// פינת אוכל: מוט פליז עם שלושה גלובים, פשוט ונקי
{const y=1.95;B(1.7,.02,.02,gold,10.5,H-.55,2.7,{cs:false});[-.6,0,.6].forEach(d=>{CY(.004,.004,.5,gold,10.5+d,H-.28,2.7,{cs:false},6);SP(.13,mat.lamp,10.5+d,H-.62,2.7,{cs:false})});CY(.004,.004,.1,gold,10.5-.8,H-.05,2.7,{cs:false},6);CY(.004,.004,.1,gold,10.5+.8,H-.05,2.7,{cs:false},6)}
// תקרה מעוצבת בסלון + גבס בפרופיל ותאורה נסתרת
B(11.6,.12,.4,mat.ceil,6.5,H-.06,1.0,{cs:false});B(11.6,.12,.4,mat.ceil,6.5,H-.06,7.0,{cs:false});
B(11.4,.02,.03,mat.lamp,6.5,H-.13,1.22,{cs:false});B(11.4,.02,.03,mat.lamp,6.5,H-.13,6.78,{cs:false});
// פרופילי גבס בתקרה
B(13,.1,.1,mat.white,6.5,H-.05,.14,{cs:false});B(13,.1,.1,mat.white,6.5,H-.05,7.86,{cs:false});B(.1,.1,8,mat.white,.14,H-.05,4,{cs:false});B(.1,.1,8,mat.white,12.86,H-.05,4,{cs:false});
B(4.4,.1,.1,mat.white,15.3,H-.05,8.14,{cs:false});B(4.4,.1,.1,mat.white,15.3,H-.05,11.86,{cs:false});B(.1,.1,3.8,mat.white,17.4,H-.05,10,{cs:false});

/* ---------- חדר עבודה (נראה מבחוץ) ---------- */
B(1.7,.05,.75,mat.wood,3.2,.75,11.2);B(.05,.72,.7,mat.black,2.4,.36,11.2);B(.05,.72,.7,mat.black,4.0,.36,11.2);chair(3.2,10.5,0,mat.black);B(.5,.3,.03,mat.black,3.2,1.05,11.5);

function grassGeo(){const s=new THREE.Shape();s.moveTo(-200,-115);s.lineTo(200,-115);s.lineTo(200,115);s.lineTo(-200,115);s.closePath();const h=new THREE.Path();h.moveTo(-8.1,77.4);h.lineTo(-8.1,82.4);h.lineTo(1.1,82.4);h.lineTo(1.1,77.4);h.closePath();s.holes.push(h);const g=new THREE.ShapeGeometry(s),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+200)/400,(p.getY(i)+115)/230);return g}
/* ---------- חוץ: קרקע, שביל, בריכה, צמחים ---------- */
add(grassGeo(),M(0xe6e6d8,1,0,{map:ld('assets/grass.jpg',110,64),bumpMap:ld('assets/grass.jpg',110,64,false),bumpScale:2}),10,-.02,75,{rx:-Math.PI/2,cs:false});
add(new THREE.PlaneGeometry(500,34),M(0xe8d9ba,1,0,{map:tx(concTex,60,3),bumpMap:tx(concTex,60,3),bumpScale:.5}),10,-.03,-57,{rx:-Math.PI/2,cs:false});
const sea=add(new THREE.PlaneGeometry(900,500),new THREE.MeshPhysicalMaterial({color:0x1d7f98,roughness:.08,metalness:0,clearcoat:1,normalMap:ld('assets/Water_1_M_Normal.jpg',260,140,false),normalScale:new THREE.Vector2(.5,.5),envMapIntensity:1.6}),10,-.35,-324,{rx:-Math.PI/2,cs:false});
mat.sea=sea.material;
for(let i=0;i<11;i++)B(1.7,.07,1.05,mat.concr,10,.0,13.4+i*1.5,{cs:false});
B(7,.06,3.2,mat.concr,10,-.01,13.7);
const hedge=M(0x3f6a36,.95,0,{bumpMap:noiseBump,bumpScale:3});for(const s of[-1,1])for(let i=0;i<6;i++)RB(.9,.8,2.2,.22,hedge,10+s*1.7,.4,14.6+i*2.6);
// מרפסת/סיפון בריכה ובריכה
const dk=(x0,x1,z0,z1)=>B(x1-x0,.12,z1-z0,mat.deck,(x0+x1)/2,-.04,(z0+z1)/2);
dk(-4,16,-12,-7.6);dk(-4,16,-2.4,-.1);dk(-4,1.9,-7.6,-2.4);dk(11.1,16,-7.6,-2.4);
B(9.2,.2,5.2,mat.ptile,6.5,-1.35,-5);[[-5,'z'],[-5,'z']].length;
B(9.2,1.3,.1,mat.ptile,6.5,-.7,-7.55,{cs:false});B(9.2,1.3,.1,mat.ptile,6.5,-.7,-2.45,{cs:false});B(.1,1.3,5.2,mat.ptile,1.95,-.7,-5,{cs:false});B(.1,1.3,5.2,mat.ptile,11.05,-.7,-5,{cs:false});
const water=PL(9.2,5.2,mat.water,6.5,-.14,-5,{rx:-Math.PI/2,rs:true});
[[3.2,-9.4],[5.2,-9.4]].forEach(([x,z])=>{B(.8,.1,1.9,mat.cream,x,.12,z-.2);B(.8,.35,.5,mat.cream,x,.3,z+.65,{rx:.5});CY(.03,.03,.5,mat.black,x+.5,.3,z-.7)});
const leafTex=canv(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#ffffff';g.beginPath();g.moveTo(64,6);g.bezierCurveTo(112,34,112,92,64,124);g.bezierCurveTo(16,92,16,34,64,6);g.fill();g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;g.beginPath();g.moveTo(64,10);g.lineTo(64,122);g.stroke();for(let i=0;i<5;i++){g.beginPath();g.moveTo(64,30+i*18);g.lineTo(34,16+i*18+14);g.moveTo(64,30+i*18);g.lineTo(94,16+i*18+14);g.stroke()}});
const TREES=[],LEAVES=[];
const frTex=canv(128,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#3f6a2c';g.lineWidth=5;g.beginPath();g.moveTo(64,512);g.lineTo(64,10);g.stroke();for(let i=0;i<46;i++){const y=500-i*10.5,L=58*(1-Math.pow(i/46,1.6))+4;g.lineWidth=5;g.strokeStyle=i%2?'#4f8a38':'#3d7430';g.beginPath();g.moveTo(64,y);g.lineTo(64-L,y-L*.55);g.moveTo(64,y);g.lineTo(64+L,y-L*.55);g.stroke()}});
const palmTrunk=canv(64,256,(g,w,h)=>{g.fillStyle='#8a735a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=12){g.fillStyle='rgba(50,38,26,.55)';g.fillRect(0,y,w,3)}for(let i=0;i<300;i++){g.fillStyle=`rgba(${Math.random()<.5?'40,30,20':'190,170,140'},.12)`;g.fillRect(rnd(0,w),rnd(0,h),2,rnd(4,10))}},1);
function palm(x,z,s=1){const H2=6.2*s,tm=M(0xffffff,.9,0,{map:palmTrunk});const lean=rnd(-.15,.15);for(let i=0;i<8;i++){const t=i/8;CY(.17*s*(1-t*.3),.2*s*(1-t*.3),H2/8+.05,tm,x+lean*H2*t*t,H2/16+t*H2,z,{rz:-lean*t*.6},12)}
 const top=new THREE.Group();top.position.set(x+lean*H2,H2,z);grp.add(top);const fm=new THREE.MeshStandardMaterial({map:frTex,alphaTest:.45,side:THREE.DoubleSide,roughness:.8});
 for(let i=0;i<15;i++){const g=new THREE.PlaneGeometry(2.3*s,3.8*s);g.translate(0,1.8*s,0);const f=new THREE.Mesh(g,fm);f.rotation.order='YXZ';f.rotation.y=i*2.4+rnd(-.2,.2);f.rotation.x=1.0+rnd(-.2,.35);f.castShadow=false;top.add(f)}}
function umbrella(x,z){CY(.025,.025,2.3,mat.black,x,1.15,z);add(new THREE.ConeGeometry(1.3,.45,20),M(0xf1ead9,.9,0,{side:THREE.DoubleSide}),x,2.35,z)}
function tree(x,z,s=1,t=0){CY(.12*s,.2*s,3.4*s,mat.trunk,x,1.7*s,z);for(let i=0;i<4;i++){const a=i*1.6+rnd(0,.6);const br=CY(.03*s,.07*s,1.6*s,mat.trunk,x+Math.cos(a)*.5*s,3.5*s,z+Math.sin(a)*.5*s,{rz:Math.cos(a)*.7,rx:-Math.sin(a)*.7})}TREES.push([x,z,s,t])}
function leaves(){const n=TREES.length*1500,g=new THREE.PlaneGeometry(.34,.34),m=new THREE.MeshStandardMaterial({map:leafTex,alphaTest:.5,side:THREE.DoubleSide,roughness:.75});const im=new THREE.InstancedMesh(g,m,n),d=new THREE.Object3D(),c=new THREE.Color();let k=0;
 for(const [x,z,s,t] of TREES)for(let i=0;i<1500;i++){const u=Math.random()*6.283,v=Math.acos(2*Math.random()-1),r=Math.cbrt(Math.random())*2.1*s;d.position.set(x+Math.sin(v)*Math.cos(u)*r*1.1,(4.6+Math.cos(v)*r*.8)*s,z+Math.sin(v)*Math.sin(u)*r*1.1);d.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));const sc=rnd(.7,1.4)*s;d.scale.set(sc,sc,sc);d.updateMatrix();im.setMatrixAt(k,d.matrix);t===2?c.setHSL(rnd(.2,.26),rnd(.2,.32),rnd(.2,.3)):c.setHSL(rnd(.2,.3),rnd(.35,.55),rnd(.13,.27));im.setColorAt(k++,c)}
 im.castShadow=false;im.receiveShadow=true;grp.add(im)}
[[-9,-4,1.3],[20,-6,1.2],[-7,15,1.1],[17,20,1.3],[3,25,1.0],[-12,4,1.4],[27,6,1.2],[25,17,1.0],[-13,21,1.2],[31,-8,1.4]].forEach((t,i)=>tree(t[0],t[1],t[2],i%2?2:0));
[[-4,-2.5],[14,-3],[17,-9],[-5,-9],[-3,17],[23,14],[24,-2],[-8,8]].forEach(p=>palm(p[0],p[1],rnd(.9,1.2)));umbrella(4.4,-.9);umbrella(8,-.9);leaves();

/* ---------- סביבה אמיתית, דגמים, אפקטים ---------- */
new RGBELoader().load('assets/quarry_01_1k.hdr',t=>{t.mapping=THREE.EquirectangularReflectionMapping;scene.background=t;scene.backgroundBlurriness=.25;scene.backgroundIntensity=1.0;mat.sea.envMap=pm.fromEquirectangular(t).texture;const e=pm.fromEquirectangular(t).texture;mat.water.envMap=e;mat.glass.envMap=e;mat.glass.envMapIntensity=1.2});
const gl=new GLTFLoader();
function fit(o,h,w){const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),sc=w?w/sz.x:h/sz.y;o.scale.setScalar(sc);const b2=new THREE.Box3().setFromObject(o);o.position.y-=b2.min.y;o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});return o}
gl.load('assets/DiffuseTransmissionPlant.glb',g=>{for(const sl of slots){const o=g.scene.clone(true),w=new THREE.Group();w.add(o);fit(o,1.25*Math.min(sl.s,1.6));w.position.set(sl.x,sl.y,sl.z);w.rotation.y=rnd(0,6);sl.pg.parent.remove(sl.pg);grp.add(w)}shadows()},undefined,()=>{});
gl.load('assets/GlamVelvetSofa.glb',g=>{const o=g.scene,w=new THREE.Group();w.add(o);fit(o,0,2.7);w.position.set(5,0,2.5);w.rotation.y=0;sofaG.parent.remove(sofaG);grp.add(w);window.__sofa=w;shadows()},undefined,()=>{});
let comp=null,gtao=null,usePost=false;
if(false){try{usePost=true;const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
 const rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4});comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,cam));
 gtao=new GTAOPass(scene,cam,w,h);gtao.output=GTAOPass.OUTPUT.Default;gtao.updateGtaoMaterial({radius:.6,distanceExponent:1.2,thickness:1.2,scale:1.1,samples:16,distanceFallOff:1,screenSpaceRadius:false});gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,radiusExponent:1,rings:2,samples:16});gtao.blendIntensity=1;comp.addPass(gtao);
 comp.addPass(new UnrealBloomPass(new THREE.Vector2(w,h),.22,.5,2.2));comp.addPass(new OutputPass())}catch(e){usePost=false;comp=null}}

/* ---------- מצלמה: מסלול ---------- */
const K=[
 [[10,2.0,36],[10,2.4,12],0],[[10,1.8,23],[10,1.9,11],0],[[10,1.68,14.4],[10,1.6,8],0],[[10,1.65,10.6],[9.6,1.4,3.2],0],
 [[9.7,1.62,7.3],[6.5,1.1,2.6],1],[[8.3,1.6,5.6],[4.8,.9,2.4],1],[[6.6,1.6,5.8],[5.5,1.4,-3],1],[[9.4,1.6,4.7],[13.8,1.3,4.1],1],
 [[12.0,1.6,4.2],[17.4,1.1,4.2],2],[[14.0,1.6,3.6],[17.8,.9,3.4],2],[[14.3,1.6,6.3],[16.8,1.0,2.4],2],[[15.4,1.6,7.2],[15.6,1.3,10.6],2],
 [[15.6,1.62,9.1],[13.7,.9,10.2],3],[[16.2,1.6,9.7],[13.5,.9,10.4],3],[[16.8,1.6,10.6],[19.6,1.0,10.2],3],
 [[18.0,1.6,10.6],[19.6,.7,10.1],4],[[18.5,1.62,9.9],[19.6,.5,10.2],4],[[18.7,2.1,10.2],[19.3,.3,9.9],4],
 [[15,9.5,9],[11,0,5.5],5],[[10,33,25],[10,0,5.2],5]];
const N=K.length,mk=i=>new THREE.CatmullRomCurve3(K.map(k=>new THREE.Vector3(...k[i])),false,'centripetal');
const cP=mk(0),cT=mk(1);


/* ---------- איחוד גופים סטטיים: פחות קריאות ציור ---------- */
slots.forEach(sl=>sl.pg&&sl.pg.traverse(n=>n.userData.keep=1));sofaG.traverse(n=>n.userData.keep=1);[ceil,roof,water,sea].forEach(o=>o&&(o.userData.keep=1));
{grp.updateMatrixWorld(true);const buckets=new Map(),rm=[];
 grp.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.keep)return;let p=o,k=false;while(p){if(p.userData&&p.userData.keep){k=true;break}p=p.parent}if(k)return;
  const m=o.material;if(Array.isArray(m)||m.transparent||m.map&&m.map.isCanvasTexture&&false)return;if(!o.geometry.attributes.uv)return;
  const c=new THREE.Vector3();o.getWorldPosition(c);const key=m.uuid+'|'+(+o.castShadow)+(+o.receiveShadow)+'|'+Math.floor(c.x/6)+'_'+Math.floor(c.z/6)+'_'+(c.y>2.6?1:0);
  let b=buckets.get(key);if(!b){b={m,cs:o.castShadow,rs:o.receiveShadow,g:[]};buckets.set(key,b)}
  let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);g.clearGroups();g.applyMatrix4(o.matrixWorld);b.g.push(g);rm.push(o)});
 rm.forEach(o=>o.parent&&o.parent.remove(o));
 buckets.forEach(b=>{if(!b.g.length)return;const mg=mergeGeometries(b.g,false);if(!mg)return;const me=new THREE.Mesh(mg,b.m);me.castShadow=b.cs;me.receiveShadow=b.rs;me.matrixAutoUpdate=false;scene.add(me);b.g.forEach(g=>g.dispose())})}

/* ---------- לולאת ציור ---------- */
let slow=0,fc=0,ps=0,tgt=0,last=performance.now(),vis=hasTour,stage=-1;
function size(){const el=xon?xgl:host,w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;renderer.setSize(w,h,false);if(comp)comp.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.8?74:60;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
if(hasTour)new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(tour);
function progress(){if(window.__fixP!=null)return window.__fixP;if(PV)return(performance.now()/1000*.022)%1;const r=tour.getBoundingClientRect(),tot=tour.offsetHeight-innerHeight;return cl(-r.top/tot)}
const v3=new THREE.Vector3(),v4=new THREE.Vector3();
let sh0=0,ft=16,aq=0;function shadows(){renderer.shadowMap.needsUpdate=true}[300,1500,4000,8000].forEach(t=>setTimeout(shadows,t));
function frame(now){requestAnimationFrame(frame);if(xon){xframe(now);return}if(!vis)return;const dt=cl((now-last)/1000,0,.05);last=now;
 ft=ft*.94+dt*1000*.06;if(++aq>90&&!window.__fixP&&document.hasFocus()){aq=0;if(ft>24&&PR>.8){PR=Math.max(.75,PR-.25);renderer.setPixelRatio(PR);size()}else if(ft<12&&PR<Math.min(devicePixelRatio||1,mobile?1.25:1.5)){PR+=.25;renderer.setPixelRatio(PR);size()}}
 tgt=progress();const k=RM?1:1-Math.pow(.00003,dt);const d=tgt-ps;ps=cl(ps+d*k,0,1);
 const x=ps*(N-1),i=Math.min(N-2,Math.floor(x)),f=x-i,u=Math.min(.99999,(i+sm(f))/(N-1));
 cP.getPoint(u,v3);cT.getPoint(u,v4);
 const mv=cl(Math.abs(d)*60),t=now/1000;v3.y+=Math.sin(t*7.5)*.012*mv;v4.y+=Math.sin(t*3.2)*.01*mv;
 cam.position.copy(v3);cam.lookAt(v4);
 const fade=cl((ps-.865)/.06);ceil.material.opacity=roof.material.opacity=1-fade;ceil.visible=roof.visible=fade<.99;
 water.position.y=-.14+Math.sin(t*1.4)*.008;mat.sea.normalMap.offset.set(t*.004,t*.002);mat.water.normalMap.offset.set(t*.01,t*.006);
 const st=K[Math.round(x)>=N?N-1:Math.round(x)][2];
 if(window.__tourHud)window.__tourHud(st,v3.x,v3.z,ps);
 if(comp&&usePost){const t0=performance.now();comp.render();slow=slow*.9+(performance.now()-t0)*.1+0;if(++fc>40&&slow>70){usePost=false}}else renderer.render(scene,cam)}
requestAnimationFrame(frame);

/* ---------- גלו את הבית: תוכנית אינטראקטיבית ---------- */
const XR=[
 {t:'המבואה',d:'כניסה בגובה מלא. הדלת נפתחת אל הסלון, והעין מגיעה עד הבריכה והים.',s:[['שטח','18 מ״ר'],['אור','דרום־מזרח'],['חומר','אבן וזכוכית']],h:[10,.6,10.2],p:[10,1.65,10.9],l:[9.6,1.4,3.2]},
 {t:'הסלון',d:'חלל פתוח עם קיר זכוכית אל הבריכה. השמש נכנסת עמוק פנימה, והחדר נשאר רגוע.',s:[['שטח','62 מ״ר'],['אור','מערב, אל הים'],['חומר','אלון וזכוכית']],h:[6,.6,5.2],p:[8.3,1.6,5.6],l:[4.8,.9,2.4]},
 {t:'המטבח',d:'אי ארוך, שיש לבן וחלון אל הגינה. כאן מתחיל הבוקר של הבית.',s:[['שטח','34 מ״ר'],['אור','בוקר מזרחי'],['חומר','שיש ועץ']],h:[16.5,.6,3.4],p:[12,1.6,4.2],l:[17.4,1.1,4.2]},
 {t:'חדר השינה',d:'עץ חם, וילונות רכים ושקט. חדר שמאט את הקצב.',s:[['שטח','28 מ״ר'],['אור','רך, מסונן'],['חומר','עץ ובד']],h:[15.2,.6,10.2],p:[16.2,1.6,9.7],l:[13.5,.9,10.4]},
 {t:'חדר הרחצה',d:'אמבט עצמאי מתחת לחלון, אבן ואור יום.',s:[['שטח','14 מ״ר'],['אור','יום, מלמעלה'],['חומר','אבן טבעית']],h:[18.8,.6,10],p:[18,1.6,10.6],l:[19.6,.7,10.1]},
 {t:'הבריכה והים',d:'הסלון נפתח אל הדק, ומשם אל הבריכה. בערב השמש שוקעת ישר אל הים.',s:[['שטח','46 מ״ר'],['אור','שקיעה'],['חומר','דק ואבן']],h:[6.5,.4,-5],p:[13,2.2,-.5],l:[6.5,-.1,-5.5]}];
const UPv=new THREE.Vector3(0,1,0),xpos=new THREE.Vector3(14,4.3,29),xlk=new THREE.Vector3(10,1.8,8),tp=new THREE.Vector3(),tl=new THREE.Vector3();
let xmode='out',xi=0,xfov=46,xcf={c:1,r:1},xlast=performance.now(),xuser=false,xhinted=false,tcur=.86,ttar=.86,tapplied=-1;
const mp={x:0,y:0};addEventListener('pointermove',e=>{mp.x=e.clientX/innerWidth*2-1;mp.y=e.clientY/innerHeight*2-1});
const $x=id=>document.getElementById(id),xdots=$x('xdots'),xch=$x('xch'),xc=$x('xc');
XR.forEach((r,i)=>{const b=document.createElement('button');b.className='xd hid';b.innerHTML=`${i+1}<span>${r.t}</span>`;b.setAttribute('aria-label',r.t);b.onclick=()=>{xuser=true;xroom(i)};xdots.appendChild(b);r.el=b;r.v=new THREE.Vector3(...r.h);
 const c=document.createElement('button');c.textContent=r.t;c.onclick=()=>{xuser=true;xroom(i)};xch.appendChild(c);r.chip=c});
const xtabs=[...document.querySelectorAll('.xt button')];xtabs.forEach(b=>b.onclick=()=>{xuser=true;xset(b.dataset.m)});
function xset(m){xmode=m;xsec.dataset.m=m;xc.classList.remove('on');xtabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));XR.forEach(r=>r.chip.classList.remove('on'));XR.forEach(r=>r.el.classList.remove('on'));if(m!=='out'&&!xhinted){xhinted=true;setTimeout(()=>$x('xhint').classList.add('off'),3500)}if(m==='out')$x('xhint').classList.add('off')}
function xroom(i){xi=(i+XR.length)%XR.length;xmode='room';xsec.dataset.m='room';xtabs.forEach(b=>b.setAttribute('aria-pressed','false'));const r=XR[xi];
 $x('xrn').textContent='חדר 0'+(xi+1)+' / 0'+XR.length;$x('xh3').textContent=r.t;$x('xp').textContent=r.d;$x('xdl').innerHTML=r.s.map(s=>`<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('');
 xc.classList.add('on');XR.forEach((q,k)=>{q.chip.classList.toggle('on',k===xi);q.el.classList.toggle('on',k===xi)});$x('xhint').classList.add('off')}
$x('xcl').onclick=()=>{xuser=true;xset('plan')};$x('xpv').onclick=()=>xroom(xi-1);$x('xnx').onclick=()=>xroom(xi+1);
addEventListener('keydown',e=>{if(!xon)return;if(e.key==='Escape'&&xmode==='room')xset('plan');else if(xmode==='room'&&e.key==='ArrowLeft')xroom(xi+1);else if(xmode==='room'&&e.key==='ArrowRight')xroom(xi-1)});
const hm=(a,b,t)=>a+(b-a)*t,sst=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
const cDay=new THREE.Color(0xcdd9e0),cNight=new THREE.Color(0x0b1322),cGold=new THREE.Color(0xf0b080),cSunW=new THREE.Color(0xfff0d8),cSunO=new THREE.Color(0xff8a40),cHD=new THREE.Color(0xdbeaff),cHN=new THREE.Color(0x4a6a9a);
lights.forEach(l=>l.userData.b=l.intensity);
function applyTime(t){
 if(t==null){sun.position.set(-22,26,-28);sun.color.set(0xfff0d8);sun.intensity=4.4;hemi.intensity=.5;hemi.color.set(0xdbeaff);scene.environmentIntensity=.42;renderer.toneMappingExposure=.86;scene.backgroundIntensity=1;scene.fog.color.set(0xcdd9e0);lights.forEach(l=>l.intensity=l.userData.b);tapplied=-1;shadows();return}
 const el=-6+70*Math.sin(Math.PI*t),az=(55+120*t)*Math.PI/180,e=Math.max(el,2)*Math.PI/180,R=60,d=sst(-4,14,el);
 sun.position.set(10+R*Math.cos(e)*Math.sin(az),R*Math.sin(e),6+R*Math.cos(e)*Math.cos(az));
 sun.color.copy(cSunW).lerp(cSunO,Math.pow(cl(1-el/32),1.6));sun.intensity=4.4*d;
 hemi.intensity=.14+.36*d;hemi.color.copy(cHN).lerp(cHD,d);scene.environmentIntensity=.1+.32*d;renderer.toneMappingExposure=.86+(1-d)*.3;scene.backgroundIntensity=.035+.965*d;
 scene.fog.color.copy(cNight).lerp(cDay,d).lerp(cGold,cl(1-Math.abs(el-4)/9)*.45);
 lights.forEach(l=>l.intensity=l.userData.b*(1+(1-d)*1.5));
 const hh=6+15*t,H2=Math.floor(hh),M2=Math.floor((hh-H2)*60);$x('xtv').textContent=String(H2).padStart(2,'0')+':'+String(M2).padStart(2,'0');tapplied=t;shadows()}
$x('xtm').addEventListener('input',e=>{xuser=true;ttar=e.target.value/1000});
function xpose(){
 if(xmode==='plan'){const tv=Math.tan(17*Math.PI/180),D=Math.max(13.6/tv,14.2/(tv*cam.aspect));tp.set(10,D,5.1);tl.set(10,0,4.7);xfov=34}
 else if(xmode==='room'){const r=XR[xi];tp.set(...r.p);tl.set(...r.l);const dir=v4.copy(tl).sub(tp).normalize(),rt=new THREE.Vector3().crossVectors(dir,UPv).normalize();tl.addScaledVector(rt,mp.x*.9).y+=-mp.y*.3;xfov=cam.aspect<.8?80:64}
 else{tp.set(14+mp.x*1.8,4.3-mp.y*.6,29);tl.set(10,1.8,8);xfov=cam.aspect<.8?62:46}}
function xframe(now){const dt=cl((now-xlast)/1000,0,.05);xlast=now;xpose();
 const k=RM?1:1-Math.pow(.015,dt);xpos.lerp(tp,k);xlk.lerp(tl,k);cam.position.copy(xpos);cam.lookAt(xlk);
 if(Math.abs(cam.fov-xfov)>.05){cam.fov=hm(cam.fov,xfov,k);cam.updateProjectionMatrix()}
 const tc=xmode==='plan'?0:1,tr=xmode==='out'?1:0;xcf.c=hm(xcf.c,tc,1-Math.pow(.03,dt));xcf.r=hm(xcf.r,tr,1-Math.pow(.03,dt));
 ceil.material.opacity=xcf.c;roof.material.opacity=xcf.r;ceil.visible=xcf.c>.01;roof.visible=xcf.r>.01;
 if(Math.abs(tcur-ttar)>.0004){tcur+=(ttar-tcur)*(RM?1:1-Math.pow(.001,dt))}else tcur=ttar;if(tapplied!==tcur)applyTime(tcur);
 const W=xgl.clientWidth,Hh=xgl.clientHeight;
 for(const r of XR){v3.copy(r.v).project(cam);r.el.classList.toggle('hid',!(xmode==='plan'&&xcf.c<.35));r.el.style.transform=`translate(${((v3.x*.5+.5)*W).toFixed(1)}px,${((-v3.y*.5+.5)*Hh).toFixed(1)}px)`}
 water.position.y=-.14+Math.sin(now/1000*1.4)*.008;mat.sea.normalMap.offset.set(now/1000*.004,now/1000*.002);mat.water.normalMap.offset.set(now/1000*.01,now/1000*.006);
 renderer.render(scene,cam)}
xsec.classList.add('rdy');
new IntersectionObserver(es=>{const on=es[0].isIntersecting;if(on===xon)return;xon=on;
 if(on){xgl.appendChild(renderer.domElement);xlast=performance.now();ceil.visible=roof.visible=true;xcf.c=xcf.r=1;xpos.set(14,4.3,29);xlk.set(10,1.8,8);cam.fov=46;applyTime(tcur);size();
  if(!xuser&&!RM)setTimeout(()=>{if(xon&&xmode==='out'&&!xuser)xset('plan')},2600);$x('xhint').classList.remove('off')}
 else{host.appendChild(renderer.domElement);applyTime(null);cam.fov=60;size();xuser=false}},{threshold:.55}).observe(xsec);

window.__house={applyTime,xset,xroom,ttarSet:v=>{ttar=v},renderer,scene,cam,setP:p=>{ps=tgt=p;shadows()}};
document.documentElement.classList.add('glok');
