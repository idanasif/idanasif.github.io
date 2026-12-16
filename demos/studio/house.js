import * as THREE from 'three';
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const host=document.getElementById('gl'),tour=document.getElementById('tour');
const PV=/[?&]preview/.test(location.search),mobile=matchMedia('(max-width:900px)').matches;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:!mobile,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('nogl');throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.5:2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(66,1,.05,220);
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t),rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- שמיים וסביבה ---------- */
function canv(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}return t}
scene.background=canv(4,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5f93c6');gr.addColorStop(.5,'#bcd8ea');gr.addColorStop(.78,'#f4e8d2');gr.addColorStop(1,'#f4e8d2');g.fillStyle=gr;g.fillRect(0,0,w,h)});
scene.fog=new THREE.Fog(0xe7cfae,38,150);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.42;
scene.add(new THREE.HemisphereLight(0xdbeaff,0x8a7c63,.5));
const sun=new THREE.DirectionalLight(0xffcf96,3.8);sun.position.set(-30,19,-26);sun.target.position.set(10,0,6);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);const sc=sun.shadow.camera;sc.left=-27;sc.right=27;sc.top=27;sc.bottom=-27;sc.near=1;sc.far=110;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=3;

/* ---------- חומרים וטקסטורות ---------- */
const TL=new THREE.TextureLoader();
function ld(u,rx=1,ry=1,srgb=true){const t=TL.load(u);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const noiseBump=canv(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=rnd(90,170)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}},1);noiseBump.colorSpace=THREE.NoColorSpace;
noiseBump.repeat.set(3,3);
const woodTex=canv(512,512,(g,w,h)=>{const n=12,ph=h/n;for(let i=0;i<n;i++){const L=46+rnd(-5,5);g.fillStyle=`hsl(${rnd(24,31)},${rnd(34,44)}%,${L}%)`;g.fillRect(0,i*ph,w,ph);for(let k=0;k<60;k++){g.strokeStyle=`rgba(${Math.random()<.5?'60,35,15':'255,230,190'},${rnd(.03,.09)})`;g.lineWidth=rnd(.5,1.6);const y=i*ph+rnd(0,ph);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd(-3,3),w*.7,y+rnd(-3,3),w,y+rnd(-2,2));g.stroke()}g.fillStyle='rgba(30,15,5,.45)';g.fillRect(0,i*ph,w,1.5);const jx=rnd(40,w-40);g.fillRect(jx,i*ph,1.5,ph)}},1);
const darkWoodTex=canv(256,256,(g,w,h)=>{g.fillStyle='#4a3023';g.fillRect(0,0,w,h);for(let k=0;k<160;k++){g.strokeStyle=`rgba(${Math.random()<.5?'20,10,5':'140,95,60'},${rnd(.04,.12)})`;g.lineWidth=rnd(.4,1.4);const x=rnd(0,w);g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd(-6,6),h*.3,x+rnd(-6,6),h*.7,x+rnd(-4,4),h);g.stroke()}},1);
const stoneTex=canv(512,512,(g,w,h)=>{g.fillStyle='#b9b5ac';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'70,65,55'},${rnd(.02,.07)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}g.strokeStyle='rgba(60,55,48,.55)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke()}},1);
const marbleTex=canv(512,512,(g,w,h)=>{g.fillStyle='#f3f1ec';g.fillRect(0,0,w,h);for(let k=0;k<14;k++){g.strokeStyle=`rgba(${110+rnd(0,40)|0},${110+rnd(0,40)|0},${120+rnd(0,40)|0},${rnd(.12,.4)})`;g.lineWidth=rnd(.6,2.4);let x=rnd(0,w),y=0;g.beginPath();g.moveTo(x,y);while(y<h){x+=rnd(-26,26);y+=rnd(14,40);g.lineTo(x,y)}g.stroke()}},1);
const grassTex=canv(512,512,(g,w,h)=>{g.fillStyle='#6f8f4e';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){g.fillStyle=`hsla(${rnd(80,105)},${rnd(30,45)}%,${rnd(28,46)}%,${rnd(.15,.5)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(2,6))}},1);
const concTex=canv(512,512,(g,w,h)=>{g.fillStyle='#bdbab2';g.fillRect(0,0,w,h);for(let i=0;i<8000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'60,58,52'},${rnd(.02,.06)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,4))}},1);
const rugTex=canv(256,256,(g,w,h)=>{g.fillStyle='#cdbfa9';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,250,240':'90,75,55'},${rnd(.04,.12)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}},1);
function artTex(pal,seed){return canv(256,256,(g,w,h)=>{g.fillStyle=pal[0];g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle=pal[1+i%(pal.length-1)];g.globalAlpha=rnd(.5,.95);g.beginPath();g.ellipse(rnd(20,w-20),rnd(20,h-20),rnd(20,90),rnd(14,70),rnd(0,3),0,7);g.fill()}g.globalAlpha=1})}
const tx=(t,rx,ry)=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(rx,ry);return c};
const M=(c,r=.8,m=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const mat={wall:M(0xe6e1d7,.95,0,{bumpMap:noiseBump,bumpScale:.6}),wallW:M(0xebe7de,.9,0,{bumpMap:noiseBump,bumpScale:.6}),ceil:M(0xfaf8f3,.95,0,{transparent:true}),roof:M(0x2c2e2b,.7,0,{transparent:true}),black:M(0x1a1a19,.45,.6),brass:M(0xc4a46a,.3,.9),
 wood:M(0xffffff,.5,0,{map:darkWoodTex,bumpMap:darkWoodTex,bumpScale:.4}),oak:M(0xd9a870,.6),fabric:M(0xb9b2a6,1),fabric2:M(0x8d8b80,1),cream:M(0xe9e3d6,1),white:M(0xf6f5f2,.35),green:M(0x4f7a45,.8),green2:M(0x6f9a58,.8),pot:M(0x2c2b29,.6),
 marble:new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.14,map:marbleTex,clearcoat:.7,clearcoatRoughness:.1}),glass:new THREE.MeshPhysicalMaterial({color:0xd5e7ee,transparent:true,opacity:.16,roughness:.04,metalness:0,depthWrite:false}),
 water:new THREE.MeshPhysicalMaterial({color:0x2aa0b4,transparent:true,opacity:.78,roughness:.04,metalness:0,clearcoat:1,normalMap:ld('assets/Water_1_M_Normal.jpg',3,2,false),normalScale:new THREE.Vector2(.35,.35),envMapIntensity:1.4}),tile:M(0x7fc9d1,.4),lamp:new THREE.MeshStandardMaterial({color:0xfff1d6,emissive:0xffd9a0,emissiveIntensity:2.2}),
 emit:new THREE.MeshBasicMaterial({color:0xfff4e0}),concr:M(0xffffff,.9,0,{map:tx(concTex,1,1)}),leafD:M(0x3d6a3a,.85,0,{side:THREE.DoubleSide}),leafL:M(0x5d8f48,.85,0,{side:THREE.DoubleSide}),trunk:M(0x5b4636,.9)};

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
function wall(ax,fx,a,b,ops,m=mat.wall,h=H){ops=ops.slice().sort((p,q)=>p[0]-q[0]);let cur=a;
 const seg=(s,e,y0,y1)=>{if(e-s<.002||y1-y0<.002)return;const L=e-s,mid=(s+e)/2,hh=y1-y0,cy=(y0+y1)/2;ax==='x'?B(L,hh,T,m,mid,cy,fx):B(T,hh,L,m,fx,cy,mid)};
 for(const [s,e,bot,top,gl] of ops){seg(cur,s,0,h);seg(s,e,0,bot);seg(s,e,top,h);if(gl)pane(ax,fx,s,e,bot,top);cur=e}seg(cur,b,0,h)}
wall('x',0,0,20,[[1,12,0,2.6,1],[14.5,19,.95,2.4,1]],mat.wallW);                    // צפון
wall('x',12,0,20,[[1.5,5.5,.6,2.4,1],[9,11,0,2.4,0],[15.5,17.1,.6,2.4,1]],mat.wallW); // דרום
wall('z',0,0,12,[[2,6.5,0,2.6,1]],mat.wallW);                                      // מערב
wall('z',20,0,12,[[1.5,5.5,.9,2.4,1],[9.3,10.9,1,2.4,1]],mat.wallW);                // מזרח
wall('x',8,0,13,[[8.4,11.6,0,2.5,0],[2.5,3.6,0,2.3,0]]);                            // סלון|מבואה
wall('x',8,13,20,[[15,16.2,0,2.3,0]]);                                              // מטבח|שינה
wall('z',7,8,12,[]);wall('z',13,8,12,[]);wall('z',13,0,8,[[2.4,5.6,0,2.5,0]]);wall('z',17.5,8,12,[[10,11.2,0,2.3,0]]);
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
const lights=[];function light(x,y,z,i,c=0xffd9a8,d=9){const l=new THREE.PointLight(c,i,d,2);l.position.set(x,y,z);scene.add(l);lights.push(l);return l}
function pendant(x,y,z,r=.16){CY(.004,.004,H-y,mat.black,x,(H+y)/2,z,{cs:false});add(new THREE.SphereGeometry(r,24,16),mat.lamp,x,y,z,{cs:false})}
function chair(x,z,ry,col=mat.fabric2){RB(.5,.08,.5,.03,col,x,.46,z,{ry});RB(.5,.5,.07,.03,col,x+Math.sin(ry)*.22*-1+0,.74,z+Math.cos(ry)*-.22,{ry});[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(([a,b])=>{const c=Math.cos(ry),s=Math.sin(ry);CY(.015,.012,.44,mat.black,x+a*c+b*s,.22,z-a*s+b*c,{cs:false},8)})}

/* ---------- מבואה ---------- */
B(.06,2.3,.98,M(0x7a5233,.55),9.03,1.15,12.5);                       // דלת פתוחה
for(let i=0;i<12;i++){B(.07,2.55,.07,mat.wood,7.35+i*.12,1.28,12.12);B(.07,2.55,.07,mat.wood,11.15+i*.12,1.28,12.12)} // שלביות עץ
B(5.6,.14,3,mat.wood,10,2.62,13.4);CY(.05,.05,2.6,mat.black,7.4,1.3,14.8,{cs:true});CY(.05,.05,2.6,mat.black,12.6,1.3,14.8);
B(.35,.04,1.5,mat.wood,12.7,.78,10.1);B(.35,.78,.04,mat.black,12.7,.39,9.4);B(.35,.78,.04,mat.black,12.7,.39,10.8);                 // קונסולה
PL(1.2,1.5,M(0xffffff,.5,0,{map:artTex(['#e8dfcf','#3b4a3f','#c1743e','#1f2a2e'])}),12.88,1.55,10.1,{ry:-Math.PI/2});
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
 PL(1.9,1.15,M(0xffffff,.6,0,{map:artTex(['#f0e8da','#c9672f','#223a3c','#b89d6a','#e3b9a0'])}),4,1.65,7.9,{ry:Math.PI});
 RB(.1,.3,.1,.02,mat.white,3.4,.8,7.7);SP(.16,mat.green2,3.4,1.05,7.7);
 // מנורת רצפה
 CY(.015,.015,1.55,mat.black,7.6,.78,2.0);CY(.2,.28,.3,mat.lamp,7.6,1.62,2.0,{cs:false});CY(.17,.17,.02,mat.black,7.6,.01,2.0);
 // פינת אוכל
 B(2.5,.05,1.05,mat.wood,10.5,.76,2.7);[[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]].forEach(([a,b])=>B(.06,.74,.06,mat.black,10.5+a,.37,2.7+b,{cs:false}));
 [[9.8,1.7,0],[10.8,1.7,0],[9.8,3.7,Math.PI],[10.8,3.7,Math.PI],[11.9,2.7,-Math.PI/2],[9.1,2.7,Math.PI/2]].forEach(([x,z,ry])=>chair(x,z,ry));
 add(new THREE.TorusGeometry(.6,.025,12,48),mat.lamp,10.5,2.05,2.7,{rx:Math.PI/2,cs:false});CY(.004,.004,.85,mat.black,10.5,2.5,2.7,{cs:false});
 [0,2.1,4.2].forEach(a=>0);
 pendant(4.5,1.95,4.1,.2);pendant(5.5,1.95,4.1,.2);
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
 PL(1.0,.9,M(0xffffff,.6,0,{map:artTex(['#e9e2d3','#80866c','#c58a62','#3c3a36'])}),13.3,1.8,10.2,{ry:Math.PI/2});
 plant(17.05,8.7,1.1);light(14.8,2.3,10,3.5,0xffd29a,6)}

/* ---------- חדר רחצה ---------- */
{RB(.85,.62,1.9,.3,mat.white,19.35,.33,10.1);RB(.66,.5,1.7,.25,M(0xdfe7ea,.15),19.35,.45,10.1,{cs:false});
 B(1.5,.85,.52,mat.wood,18.7,.43,8.3);B(1.55,.05,.56,mat.marble,18.7,.87,8.3);CY(.2,.17,.1,mat.white,18.5,.94,8.3);B(.03,.22,.03,mat.brass,18.5,1.06,8.15);
 PL(1.1,1.0,M(0xffffff,.1,0,{emissive:0xfff2dc,emissiveIntensity:1.4,color:0xfff2dc}),18.7,1.6,8.11,{});
 B(.03,2.1,1.0,mat.glass,18.6,1.05,11.45,{cs:false});B(1.05,2.1,.03,mat.glass,18.05,1.05,10.95,{cs:false});CY(.12,.12,.02,mat.brass,18.1,2.2,11.5,{cs:false});
 B(.5,.03,.3,mat.oak,19.1,.95,8.6,{cs:false});plant(18.1,11.55,.9);
 light(18.8,2.4,10,2.2,0xffe4c8,4.5)}

/* ---------- חדר עבודה (נראה מבחוץ) ---------- */
B(1.7,.05,.75,mat.wood,3.2,.75,11.2);B(.05,.72,.7,mat.black,2.4,.36,11.2);B(.05,.72,.7,mat.black,4.0,.36,11.2);chair(3.2,10.5,0,mat.black);B(.5,.3,.03,mat.black,3.2,1.05,11.5);light(3.2,2.4,10.4,4,0xffe0b0,6);

/* ---------- חוץ: קרקע, שביל, בריכה, צמחים ---------- */
add(new THREE.PlaneGeometry(300,300),M(0xe6e6d8,1,0,{map:ld('assets/grass.jpg',90,90),bumpMap:ld('assets/grass.jpg',90,90,false),bumpScale:2}),10,-.02,6,{rx:-Math.PI/2,cs:false});
for(let i=0;i<11;i++)B(1.7,.07,1.05,mat.concr,10,.0,13.4+i*1.5,{cs:false});
B(7,.06,3.2,mat.concr,10,-.01,13.7);
const hedge=M(0x3f6a36,.95,0,{bumpMap:noiseBump,bumpScale:3});for(const s of[-1,1])for(let i=0;i<6;i++)RB(.9,.8,2.2,.22,hedge,10+s*1.7,.4,14.6+i*2.6);
// מרפסת/סיפון בריכה ובריכה
const dk=(x0,x1,z0,z1)=>B(x1-x0,.12,z1-z0,mat.wood,(x0+x1)/2,-.04,(z0+z1)/2);
dk(-3,15,-11,-7.6);dk(-3,15,-2.4,-.1);dk(-3,1.9,-7.6,-2.4);dk(11.1,15,-7.6,-2.4);
B(9.2,.2,5.2,mat.tile,6.5,-1.35,-5);[[-5,'z'],[-5,'z']].length;
B(9.2,1.3,.1,mat.tile,6.5,-.7,-7.55,{cs:false});B(9.2,1.3,.1,mat.tile,6.5,-.7,-2.45,{cs:false});B(.1,1.3,5.2,mat.tile,1.95,-.7,-5,{cs:false});B(.1,1.3,5.2,mat.tile,11.05,-.7,-5,{cs:false});
const water=PL(9.2,5.2,mat.water,6.5,-.14,-5,{rx:-Math.PI/2,rs:true});
[[3.2,-9.4],[5.2,-9.4]].forEach(([x,z])=>{B(.8,.1,1.9,mat.cream,x,.12,z-.2);B(.8,.35,.5,mat.cream,x,.3,z+.65,{rx:.5});CY(.03,.03,.5,mat.black,x+.5,.3,z-.7)});
const leafTex=canv(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#ffffff';g.beginPath();g.moveTo(64,6);g.bezierCurveTo(112,34,112,92,64,124);g.bezierCurveTo(16,92,16,34,64,6);g.fill();g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;g.beginPath();g.moveTo(64,10);g.lineTo(64,122);g.stroke();for(let i=0;i<5;i++){g.beginPath();g.moveTo(64,30+i*18);g.lineTo(34,16+i*18+14);g.moveTo(64,30+i*18);g.lineTo(94,16+i*18+14);g.stroke()}});
const TREES=[],LEAVES=[];
function tree(x,z,s=1,t=0){CY(.12*s,.2*s,3.4*s,mat.trunk,x,1.7*s,z);for(let i=0;i<4;i++){const a=i*1.6+rnd(0,.6);const br=CY(.03*s,.07*s,1.6*s,mat.trunk,x+Math.cos(a)*.5*s,3.5*s,z+Math.sin(a)*.5*s,{rz:Math.cos(a)*.7,rx:-Math.sin(a)*.7})}TREES.push([x,z,s,t])}
function leaves(){const n=TREES.length*1500,g=new THREE.PlaneGeometry(.34,.34),m=new THREE.MeshStandardMaterial({map:leafTex,alphaTest:.5,side:THREE.DoubleSide,roughness:.75});const im=new THREE.InstancedMesh(g,m,n),d=new THREE.Object3D(),c=new THREE.Color();let k=0;
 for(const [x,z,s,t] of TREES)for(let i=0;i<1500;i++){const u=Math.random()*6.283,v=Math.acos(2*Math.random()-1),r=Math.cbrt(Math.random())*2.1*s;d.position.set(x+Math.sin(v)*Math.cos(u)*r*1.1,(4.6+Math.cos(v)*r*.8)*s,z+Math.sin(v)*Math.sin(u)*r*1.1);d.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));const sc=rnd(.7,1.4)*s;d.scale.set(sc,sc,sc);d.updateMatrix();im.setMatrixAt(k,d.matrix);c.setHSL(rnd(.2,.3),rnd(.35,.55),rnd(.13,.27)+(t?.04:0));im.setColorAt(k++,c)}
 im.castShadow=false;im.receiveShadow=true;grp.add(im)}
[[-5,-4,1.5],[16,-5,1.4],[-6,14,1.3],[17,19,1.6],[3,24,1.2],[-9,3,1.7],[26,6,1.5],[24,16,1.2],[-12,20,1.5],[30,-8,1.8]].forEach((t,i)=>tree(t[0],t[1],t[2],i%2));
leaves();

/* ---------- סביבה אמיתית, דגמים, אפקטים ---------- */
new RGBELoader().load('assets/venice_sunset_1k.hdr',t=>{t.mapping=THREE.EquirectangularReflectionMapping;scene.background=t;scene.backgroundBlurriness=.16;scene.backgroundIntensity=.85;const e=pm.fromEquirectangular(t).texture;mat.water.envMap=e;mat.glass.envMap=e;mat.glass.envMapIntensity=1.2});
const gl=new GLTFLoader();
function fit(o,h,w){const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),sc=w?w/sz.x:h/sz.y;o.scale.setScalar(sc);const b2=new THREE.Box3().setFromObject(o);o.position.y-=b2.min.y;o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});return o}
gl.load('assets/DiffuseTransmissionPlant.glb',g=>{for(const sl of slots){const o=g.scene.clone(true),w=new THREE.Group();w.add(o);fit(o,1.25*Math.min(sl.s,1.6));w.position.set(sl.x,sl.y,sl.z);w.rotation.y=rnd(0,6);sl.pg.parent.remove(sl.pg);grp.add(w)}},undefined,()=>{});
gl.load('assets/GlamVelvetSofa.glb',g=>{const o=g.scene,w=new THREE.Group();w.add(o);fit(o,0,2.7);w.position.set(5,0,2.5);w.rotation.y=0;sofaG.parent.remove(sofaG);grp.add(w);window.__sofa=w},undefined,()=>{});
let comp=null,gtao=null,usePost=false;
if(!mobile&&(!PV||/post/.test(location.search))){try{usePost=true;const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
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

/* ---------- לולאת ציור ---------- */
let slow=0,fc=0,ps=0,tgt=0,last=performance.now(),vis=true,stage=-1;
function size(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;renderer.setSize(w,h,false);if(comp)comp.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.8?74:60;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(tour);
function progress(){if(window.__fixP!=null)return window.__fixP;if(PV)return(performance.now()/1000*.022)%1;const r=tour.getBoundingClientRect(),tot=tour.offsetHeight-innerHeight;return cl(-r.top/tot)}
const v3=new THREE.Vector3(),v4=new THREE.Vector3();
function frame(now){requestAnimationFrame(frame);if(!vis)return;const dt=cl((now-last)/1000,0,.05);last=now;
 tgt=progress();const k=RM?1:1-Math.pow(.0009,dt);const d=tgt-ps;ps=cl(ps+d*k,0,1);
 const x=ps*(N-1),i=Math.min(N-2,Math.floor(x)),f=x-i,u=Math.min(.99999,(i+sm(f))/(N-1));
 cP.getPoint(u,v3);cT.getPoint(u,v4);
 const mv=cl(Math.abs(d)*60),t=now/1000;v3.y+=Math.sin(t*7.5)*.012*mv;v4.y+=Math.sin(t*3.2)*.01*mv;
 cam.position.copy(v3);cam.lookAt(v4);
 const fade=cl((ps-.865)/.06);ceil.material.opacity=roof.material.opacity=1-fade;ceil.visible=roof.visible=fade<.99;
 water.position.y=-.14+Math.sin(t*1.4)*.008;
 const st=K[Math.round(x)>=N?N-1:Math.round(x)][2];
 if(window.__tourHud)window.__tourHud(st,v3.x,v3.z,ps);
 if(comp&&usePost){const t0=performance.now();comp.render();slow=slow*.9+(performance.now()-t0)*.1+0;if(++fc>40&&slow>70){usePost=false}}else renderer.render(scene,cam)}
requestAnimationFrame(frame);
window.__house={renderer,scene,cam,setP:p=>{ps=tgt=p}};
document.documentElement.classList.add('glok');
