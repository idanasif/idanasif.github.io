(function(){
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var cv=document.createElement('canvas');cv.id='silk';cv.setAttribute('aria-hidden','true');
var gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
var MOB=matchMedia('(max-width:760px)').matches||matchMedia('(hover:none)').matches;
document.body.insertBefore(cv,document.body.firstChild);
var vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var fs='precision mediump float;uniform vec2 res,m;uniform float t,sy;'+
'void main(){vec2 uv=gl_FragCoord.xy/res;float ar=res.x/res.y;vec2 p=(uv-.5)*vec2(ar,1.)*2.4;p.y+=sy*.9;vec2 q=p;'+
'for(int i=0;i<4;i++){q+=vec2(sin(q.y*1.7+t*.22+float(i)),cos(q.x*1.4-t*.18+float(i)*1.3))*.34;}'+
'float f=sin(q.x*2.4+q.y*1.8+t*.25)*.5+.5;'+
'float r1=pow(1.-abs(sin(q.x*3.0+q.y*2.2+sin(q.y*1.4+t*.18)*1.5)),7.);'+
'float r2=pow(1.-abs(sin(q.x*1.7-q.y*2.6+t*.12)),12.);'+
'vec2 mm=(m-.5)*vec2(ar,1.)*2.4;float d=length((uv-.5)*vec2(ar,1.)*2.4-mm);float L=exp(-d*d*1.4);'+
'vec3 gold=mix(vec3(0.020,0.196,0.500),vec3(0.400,0.620,1.000),r1);'+
'vec3 col=vec3(0.035,0.035,0.043)+gold*(r1*.17+r2*.08+f*.03)*(.5+L*1.5);col+=vec3(0.350,0.588,1.000)*L*.05;'+
'float vg=smoothstep(1.8,.2,length(uv-.5)*1.7);col*=.45+.55*vg;gl_FragColor=vec4(col,1.);}';
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
var loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
var U={res:gl.getUniformLocation(pr,'res'),m:gl.getUniformLocation(pr,'m'),t:gl.getUniformLocation(pr,'t'),sy:gl.getUniformLocation(pr,'sy')};
var S=MOB?.4:.5,mx=.5,my=.5,tx=.5,ty=.5,run=true,sy=0;
function size(){var w=Math.max(2,Math.round(innerWidth*S)),h=Math.max(2,Math.round(innerHeight*S));cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform2f(U.res,w,h)}
size();addEventListener('resize',size);
addEventListener('pointermove',function(e){tx=e.clientX/innerWidth;ty=1-e.clientY/innerHeight},{passive:true});
addEventListener('scroll',function(){sy=scrollY/Math.max(1,innerHeight)},{passive:true});
document.addEventListener('visibilitychange',function(){run=!document.hidden;if(run)requestAnimationFrame(f)});
function f(ms){if(!run)return;requestAnimationFrame(f);var t=ms*.001;
if(MOB&&!matchMedia('(hover:hover)').matches){tx=.5+Math.sin(t*.3)*.3;ty=.55+Math.cos(t*.23)*.25}
mx+=(tx-mx)*.06;my+=(ty-my)*.06;gl.uniform2f(U.m,mx,my);gl.uniform1f(U.t,t);gl.uniform1f(U.sy,sy);gl.drawArrays(gl.TRIANGLES,0,3)}
requestAnimationFrame(f);
})();
