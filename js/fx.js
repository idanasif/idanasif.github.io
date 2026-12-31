import * as THREE from '../vendor/three.module.min.js';
const MOB=matchMedia('(max-width:760px)').matches||matchMedia('(hover:none)').matches;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR=Math.min(devicePixelRatio||1,MOB?1.5:2);
const NOISE=`
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
const GOLD=`
vec3 goldEnv(vec3 n,vec3 v){vec3 r=reflect(-v,n);float t=r.y*.5+.5;
vec3 c=mix(vec3(0.010,0.025,0.050),vec3(0.040,0.289,0.720),smoothstep(.1,.55,t));c=mix(c,vec3(0.420,0.633,1.000),smoothstep(.55,.95,t));
c*=.88+.12*sin(r.y*18.+r.x*6.);
c+=vec3(0.800,0.873,1.000)*(smoothstep(.80,.93,dot(r,normalize(vec3(0.600,0.700,0.500))))*.95+smoothstep(.86,.96,dot(r,normalize(vec3(-.7,.25,.6))))*.65);
float fr=pow(1.-max(dot(n,v),0.),3.);c+=vec3(0.350,0.588,1.000)*fr*.55;return c;}`;
const orbMat=()=>new THREE.ShaderMaterial({uniforms:{uT:{value:0},uAmp:{value:.22}},
vertexShader:NOISE+`uniform float uT,uAmp;varying vec3 vN,vV;
vec3 disp(vec3 p){p=normalize(p);float n=snoise(p*1.3+uT*.3)*.6+snoise(p*2.7-uT*.45)*.28;return p*(1.+n*uAmp);}
void main(){vec3 p=normalize(position);vec3 up=abs(p.y)>.95?vec3(1.000,0.000,0.000):vec3(0.000,1.000,0.000);vec3 t=normalize(cross(p,up)),b=cross(p,t);float e=.012;
vec3 P=disp(p),P1=disp(p+t*e),P2=disp(p+b*e);vec3 n=normalize(cross(P1-P,P2-P));if(dot(n,p)<0.)n=-n;
vN=normalize(normalMatrix*n);vec4 mv=modelViewMatrix*vec4(P,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
fragmentShader:GOLD+`varying vec3 vN,vV;void main(){gl_FragColor=vec4(goldEnv(normalize(vN),normalize(vV)),1.);}`});
const solidMat=()=>new THREE.ShaderMaterial({vertexShader:`varying vec3 vN,vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
fragmentShader:GOLD+`varying vec3 vN,vV;void main(){gl_FragColor=vec4(goldEnv(normalize(vN),normalize(vV)),1.);}`});
const luxMat=()=>new THREE.ShaderMaterial({uniforms:{uT:{value:0}},vertexShader:`varying vec3 vN,vV,vP;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform float uT;varying vec3 vN,vV,vP;
void main(){vec3 n=normalize(vN),v=normalize(vV),r=reflect(-v,n);float y=r.y;
float hz=smoothstep(-.04,.07,y);
vec3 low=mix(vec3(0.008,0.031,0.070),vec3(0.040,0.209,0.500),smoothstep(-1.,0.,y));
vec3 up=mix(vec3(0.140,0.448,0.980),vec3(0.780,0.861,1.000),smoothstep(0.,.85,y));
vec3 c=mix(low,up,hz);
float a=atan(r.z,r.x)+uT*.5;float st=smoothstep(.90,.985,sin(a*3.)*.5+.5)*smoothstep(-.1,.4,y);c+=vec3(0.900,0.937,1.000)*st*.85;
c+=vec3(0.860,0.911,1.000)*smoothstep(.82,.95,dot(r,normalize(vec3(0.500,0.750,0.450))))*.9;
c+=vec3(0.700,0.810,1.000)*smoothstep(.88,.97,dot(r,normalize(vec3(-.8,.2,.5))))*.5;
float sw=1.-smoothstep(0.,.07,abs(fract(vP.x*.22-vP.y*.16-uT*.12)-.5)-.40);c+=vec3(0.920,0.949,1.000)*sw*.55;
float fr=pow(1.-max(dot(n,v),0.),2.6);c=mix(c,vec3(0.720,0.823,1.000),fr*.55);
c=pow(c,vec3(.92));gl_FragColor=vec4(c,1.);}`});
function mkRenderer(cv,alpha=true){const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha});r.setPixelRatio(DPR);r.setClearColor(0,0);return r}
function visWatch(el,cb){const io=new IntersectionObserver(e=>cb(e[0].isIntersecting),{threshold:0});io.observe(el);}

/* ===== ראש הדף: כדור זהב נוזלי ===== */
function hero(){const host=document.getElementById('top');if(!host)return;
const cv=document.createElement('canvas');cv.id='orbcv';host.insertBefore(cv,host.firstChild);
const r=mkRenderer(cv),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,50);cam.position.z=5;
const mat=luxMat(),orb=new THREE.Group();sc.add(orb);orb.visible=false;
const U=1/15,P=(x,y)=>new THREE.Vector3((x-24)*U,-(y-24)*U,0),TH=.30,DP=.34;
function rbar(L,th,r){const s=new THREE.Shape(),x=-L/2,y=-th/2,w=L,h=th;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new THREE.ExtrudeGeometry(s,{depth:DP,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:5,curveSegments:8});g.translate(0,0,-DP/2);return g}
function seg(a,b,th=TH){const A=P(...a),B=P(...b),L=A.distanceTo(B)+th*.9,m=new THREE.Mesh(rbar(L,th*.8,th*.25),mat);m.position.copy(A.clone().add(B).multiplyScalar(.5));m.rotation.z=Math.atan2(B.y-A.y,B.x-A.x);orb.add(m)}
const lam=[[3.6,35],[12.8,12.6],[22,35]],dub=[[25.5,12.6],[30,35],[35,19.5],[40,35],[44.5,12.6]];
const yMat=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float t;void main(){float g=clamp(.5+p.y*.9+p.x*.12,0.,1.);vec3 c=mix(vec3(0.040,0.392,1.000),vec3(0.300,0.557,1.000),g);float s=smoothstep(.05,0.,abs(fract(p.x*.22+p.y*.18-t*.18)-.5)-.42)*.35;gl_FragColor=vec4(c+vec3(s),1.);}'});
const bMat=new THREE.MeshBasicMaterial({color:0x050505});
let LH=2.95;{const _s=document.getElementById('logoSlot');if(_s&&innerWidth>760)_s.style.height=/logo=text/.test(location.search)?'clamp(110px,19vh,190px)':'clamp(210px,36vh,350px)'}const LOGO=new URLSearchParams(location.search).get('logo')==='text'?'text':'aw';const WW=LOGO==='aw'?3.75:3.2;
if(LOGO==='aw'){LH=3.45;{const rr=(x0,y0,x1,y1,r)=>{const q=new THREE.Path();q.moveTo(x0+r,y0);q.lineTo(x1-r,y0);q.quadraticCurveTo(x1,y0,x1,y0+r);q.lineTo(x1,y1-r);q.quadraticCurveTo(x1,y1,x1-r,y1);q.lineTo(x0+r,y1);q.quadraticCurveTo(x0,y1,x0,y1-r);q.lineTo(x0,y0+r);q.quadraticCurveTo(x0,y0,x0+r,y0);return q},a=-1.85,b=1.85,c=-1.7,d=1.7,k=.075,fs=new THREE.Shape(rr(a,c,b,d,.55).getPoints(12)),hp=rr(a+k,c+k,b-k,d-k,.5).getPoints(12).reverse();fs.holes.push(new THREE.Path(hp));const fg=new THREE.ExtrudeGeometry(fs,{depth:DP,bevelEnabled:true,bevelThickness:.045,bevelSize:.03,bevelSegments:4,curveSegments:12});fg.translate(0,0,-DP/2);orb.add(new THREE.Mesh(fg,mat))}for(let i=0;i<lam.length-1;i++)seg(lam[i],lam[i+1]);for(let i=0;i<dub.length-1;i++)seg(dub[i],dub[i+1]);
seg([3,5.3],[45,5.3],.17);seg([3,42.7],[45,42.7],.17)}else{
fetch(innerWidth>760?'js/logo1.json?v=7':'js/logo2.json?v=7').then(r=>r.json()).then(d=>{LH=d.h;const DPt=.3;
for(const m of d.s){const sh=new THREE.Shape(m.o.map(p=>new THREE.Vector2(p[0],p[1])));
for(const h of m.h)sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],p[1]))));
const g=new THREE.ExtrudeGeometry(sh,{depth:DPt,bevelEnabled:true,bevelThickness:.035,bevelSize:.028,bevelSegments:4,curveSegments:1,steps:1});g.translate(0,0,-DPt/2);
orb.add(new THREE.Mesh(g,[yMat,bMat]))}}).catch(()=>{})}
const N=MOB?160:340,pos=new Float32Array(N*3),col=new Float32Array(N*3),seed=[];
for(let i=0;i<N;i++){const a=Math.random()*6.283,rr=1.5+Math.random()*1.8,y=(Math.random()-.5)*2.6;seed.push([a,rr,y,.1+Math.random()*.35]);const k=Math.random();col[i*3]=.3+k*.6;col[i*3+1]=.55+k*.4;col[i*3+2]=1}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
const pts=new THREE.Points(g,new THREE.PointsMaterial({size:MOB?.035:.03,vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));sc.add(pts);
const silkM=new THREE.ShaderMaterial({uniforms:{t:{value:0},m:{value:new THREE.Vector2(.5,.5)},ar:{value:1}},depthWrite:false,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float t,ar;uniform vec2 m;
void main(){vec2 p=(v-.5)*vec2(ar,1.)*2.4;vec2 q=p;
for(int i=0;i<4;i++){q+=vec2(sin(q.y*1.7+t*.22+float(i)),cos(q.x*1.4-t*.18+float(i)*1.3))*.34;}
float f=sin(q.x*2.4+q.y*1.8+t*.25)*.5+.5;
float r1=pow(1.-abs(sin(q.x*3.0+q.y*2.2+sin(q.y*1.4+t*.18)*1.5)),7.);
float r2=pow(1.-abs(sin(q.x*1.7-q.y*2.6+t*.12)),12.);
vec2 mm=(m-.5)*vec2(ar,1.)*2.4;float d=length(p-mm);float L=exp(-d*d*1.4);
vec3 gold=mix(vec3(0.020,0.196,0.500),vec3(0.400,0.620,1.000),r1);
vec3 col=vec3(0.013,0.016,0.022)+gold*(r1*.2+r2*.1+f*.035)*(.45+L*1.7);
col+=vec3(0.350,0.588,1.000)*L*.07;
float vg=smoothstep(1.7,.2,length(v-.5)*1.6);col*=.4+.6*vg;
gl_FragColor=vec4(col,1.);}`});
const silk=new THREE.Mesh(new THREE.PlaneGeometry(1,1),silkM);silk.position.z=-7;silk.visible=false;silk.renderOrder=-10;sc.add(silk);
let W=1,H=1,mx=0,my=0,tx=0,ty=0,en=0,lx=0,ly=0,vis=true,run=false,sy=0;
const size=()=>{const b=host.getBoundingClientRect();W=b.width;H=b.height;r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();const sh=2*Math.tan(19*Math.PI/180)*12;silk.scale.set(sh*W/H,sh,1);silkM.uniforms.ar.value=W/H};size();addEventListener('resize',size);
const mv=(x,y)=>{const b=host.getBoundingClientRect();tx=((x-b.left)/b.width)*2-1;ty=-(((y-b.top)/b.height)*2-1)};
host.addEventListener('pointermove',e=>mv(e.clientX,e.clientY),{passive:true});host.addEventListener('touchmove',e=>mv(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
addEventListener('scroll',()=>{sy=Math.min(1,scrollY/(H*.9))},{passive:true});
function draw(t){t*=.001;mat.uniforms.uT.value=t;mx+=(tx-mx)*.06;my+=(ty-my)*.06;const sp=Math.hypot(tx-lx,ty-ly);lx=tx;ly=ty;en=Math.max(en*.95,Math.min(1,sp*9));
const dsk=W>760,sl=document.getElementById('logoSlot');let px=0,py=0,sc2=.5;
if(sl){const r=sl.getBoundingClientRect(),hb=host.getBoundingClientRect(),hh=Math.tan(19*Math.PI/180)*5,hw=hh*W/H,cx=r.left+r.width/2-hb.left,cy=r.top+r.height/2-hb.top;px=(cx/W*2-1)*hw;py=(1-cy/H*2)*hh;sc2=Math.min((r.height/H*2*hh)/LH,(r.width/W*2*hw)/WW)*(LOGO==="aw"?1:(innerWidth>760?.92:.98))}
orb.position.set(px+mx*.12,py+my*.1+sy*1.2,0);const s=sc2*(1-sy*.45);orb.scale.setScalar(s);
if(LOGO==='aw'){orb.rotation.y=Math.sin(t*.5)*.45+mx*.7;orb.rotation.x=my*.35+Math.sin(t*.37)*.1}else{orb.rotation.y=0;orb.rotation.x=0}
for(let i=0;i<N;i++){const d=seed[i],a=d[0]+t*d[3]*(dsk?1:1.2);pos[i*3]=Math.cos(a)*d[1]*(dsk?1:.7)+(dsk?orb.position.x:0);pos[i*3+1]=d[2]*.8+Math.sin(a*2)*.15+orb.position.y*.6;pos[i*3+2]=Math.sin(a)*d[1]*.6}
g.attributes.position.needsUpdate=true;pts.rotation.z=sy*.6;silkM.uniforms.t.value=t;yMat.uniforms.t.value=t;silkM.uniforms.m.value.set(mx*.5+.5,my*.5+.5);r.render(sc,cam)}
function loop(t){if(!vis){run=false;return}requestAnimationFrame(loop);draw(t)}
visWatch(host,v=>{vis=v;if(v&&!run){run=true;requestAnimationFrame(loop)}});
if(RM){draw(1500)}}

/* ===== מעבדה ===== */
function knot(){const cv=document.querySelector('#lab1 canvas');if(!cv)return;const box=cv.parentElement;
const r=mkRenderer(cv),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,50);cam.position.z=5.6;
const m=new THREE.Mesh(new THREE.TorusKnotGeometry(1,.34,MOB?160:260,MOB?24:40,2,3),solidMat());sc.add(m);
let vx=.008,vy=.004,drag=false,px=0,py=0,vis=false,run=false;
const size=()=>{const b=box.getBoundingClientRect();r.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
cv.style.touchAction='pan-y';
cv.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;py=e.clientY;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;vy=(e.clientX-px)*.012;vx=(e.clientY-py)*.012;px=e.clientX;py=e.clientY});
const up=()=>{drag=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function loop(){if(!vis){run=false;return}requestAnimationFrame(loop);m.rotation.y+=vy;m.rotation.x+=vx;if(!drag){vx+=(.004-vx)*.02;vy+=(.008-vy)*.02}r.render(sc,cam)}
visWatch(box,v=>{vis=v;if(v&&!run){run=true;loop()}});}

function ripple(){const cv=document.querySelector('#lab2 canvas');if(!cv)return;const box=cv.parentElement;
const r=mkRenderer(cv,false),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const tex=new THREE.TextureLoader().load('img/w-zaatar.webp',()=>{u.uImg.value=tex.image.width/tex.image.height});tex.colorSpace=THREE.SRGBColorSpace;
const R=[];for(let i=0;i<8;i++)R.push(new THREE.Vector3(0,0,-99));
const u={uTex:{value:tex},uR:{value:R},uT:{value:0},uA:{value:1},uImg:{value:1.6},uM:{value:new THREE.Vector2(.5,.5)}};
const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D uTex;uniform vec3 uR[8];uniform float uT,uA,uImg;uniform vec2 uM;varying vec2 vUv;
void main(){vec2 uv=vUv;vec2 c=uv;float k=uA/uImg;if(k>1.){c.x=(uv.x-.5)/k+.5;}else{c.y=(uv.y-.5)*k+.5;}
vec2 off=vec2(0.);for(int i=0;i<8;i++){vec2 p=uR[i].xy;float age=uT-uR[i].z;if(age<0.||age>3.5)continue;vec2 d=(uv-p)*vec2(uA,1.);float l=length(d);
float w=sin(l*55.-age*9.)*exp(-l*3.2)*exp(-age*1.3);off+=normalize(d+1e-4)*w*.022;}
vec2 dm=(uv-uM)*vec2(uA,1.);float lm=length(dm);off+=normalize(dm+1e-4)*sin(lm*40.-uT*5.)*exp(-lm*6.)*.006;
float s=length(off)*9.;vec3 col=vec3(texture2D(uTex,c+off*(1.+.0)).r,texture2D(uTex,c+off*(1.0+s)).g,texture2D(uTex,c+off*(1.0+s*2.)).b);
col+=vec3(0.300,0.557,1.000)*s*.25;gl_FragColor=vec4(col,1.);}`}));sc.add(m);
let vis=false,run=false,n=0,t0=performance.now(),lastDrop=0;
const size=()=>{const b=box.getBoundingClientRect();r.setSize(b.width,b.height,false);u.uA.value=b.width/b.height};size();addEventListener('resize',size);
const drop=(e,big)=>{const b=box.getBoundingClientRect();const x=(e.clientX-b.left)/b.width,y=1-(e.clientY-b.top)/b.height;u.uM.value.set(x,y);const now=(performance.now()-t0)/1000;if(big||now-lastDrop>.16){lastDrop=now;R[n++%8].set(x,y,now)}};
cv.style.touchAction='pan-y';cv.addEventListener('pointermove',e=>drop(e,false));cv.addEventListener('pointerdown',e=>drop(e,true));
function loop(){if(!vis){run=false;return}requestAnimationFrame(loop);u.uT.value=(performance.now()-t0)/1000;r.render(sc,cam)}
visWatch(box,v=>{vis=v;if(v&&!run){run=true;loop()}});
setTimeout(()=>{const b=box.getBoundingClientRect();R[0].set(.5,.5,(performance.now()-t0)/1000)},1200);}

function words(){const cv=document.querySelector('#lab3 canvas');if(!cv)return;const box=cv.parentElement,cx=cv.getContext('2d');let W,H,P=[],mx=-999,my=-999,vis=false,run=false,dpr=Math.min(devicePixelRatio||1,2);
const COL=['#3c84ff','#1465f2','#b8d2ff','#5e99ff','#ffffff'];
function build(){const b=box.getBoundingClientRect();W=b.width;H=b.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
const o=document.createElement('canvas');o.width=W;o.height=H;const oc=o.getContext('2d');oc.fillStyle='#fff';oc.textAlign='center';oc.textBaseline='middle';oc.direction='rtl';const fs=Math.min(W*.2,H*.3);oc.font='900 '+fs+'px Heebo,Arial,sans-serif';oc.fillText('העסק שלך',W/2,H*.5);
const d=oc.getImageData(0,0,W,H).data,st=MOB?4:3;P=[];for(let y=0;y<H;y+=st)for(let x=0;x<W;x+=st)if(d[(y*W+x)*4+3]>128)P.push({hx:x,hy:y,x:Math.random()*W,y:Math.random()*H,vx:0,vy:0,c:COL[Math.random()*5|0],s:Math.random()*1.2+1.1})}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(build);build();addEventListener('resize',build);
const mv=e=>{const b=box.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top};cv.addEventListener('pointermove',mv);cv.addEventListener('pointerdown',mv);cv.addEventListener('pointerleave',()=>{mx=my=-999});cv.addEventListener('pointerup',()=>{mx=my=-999});cv.style.touchAction='pan-y';
function loop(){if(!vis){run=false;return}requestAnimationFrame(loop);cx.clearRect(0,0,W,H);for(const p of P){const dx=p.x-mx,dy=p.y-my,dd=dx*dx+dy*dy;if(dd<19600){const f=(1-Math.sqrt(dd)/140)*9,a=Math.atan2(dy,dx);p.vx+=Math.cos(a)*f;p.vy+=Math.sin(a)*f}
p.vx+=(p.hx-p.x)*.05;p.vy+=(p.hy-p.y)*.05;p.vx*=.85;p.vy*=.85;p.x+=p.vx;p.y+=p.vy;cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s,p.s)}}
visWatch(box,v=>{vis=v;if(v&&!run){run=true;loop()}});}

const go=()=>{try{hero()}catch(e){console.warn(e)}};
go();
