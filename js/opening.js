/* פתיחת האתר: אתר שנבנה מחלקים בתוך טלפון */
(()=>{const host=document.getElementById('opening');if(!host)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{margin:0;padding:0;box-sizing:border-box}
#track{height:100vh;height:100svh;position:relative;color:#fff;font:16px/1.4 system-ui,-apple-system,Arial,sans-serif;direction:rtl}
#stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:12px 0}
#glow{position:absolute;left:50%;top:38%;width:520px;height:520px;margin:-260px;border-radius:50%;background:radial-gradient(circle,rgba(20,101,242,.45),transparent 65%);opacity:0;transition:opacity .8s}
#box{position:relative;width:250px;height:510px;flex:none;perspective:1000px}
#ph{position:absolute;inset:0;transform-style:preserve-3d;transform-origin:50% 50%}
.p{position:absolute;will-change:transform}
/* גוף המכשיר */
#body{inset:0;border-radius:44px;background:linear-gradient(145deg,#8b93a3,#2a2f3a 18%,#5d6575 50%,#1b1f28 82%,#7d8596);box-shadow:0 30px 60px -10px rgba(20,101,242,.55),inset 0 0 1px 1px rgba(255,255,255,.35)}
#body::before{content:"";position:absolute;inset:3px;border-radius:41px;background:#000}
#body::after{content:"";position:absolute;inset:10px;border-radius:34px;background:#fff}
#body i{position:absolute;width:3px;border-radius:2px;background:#5d6575}
#scr{position:absolute;inset:10px;border-radius:34px}
.boomed #scr{overflow:hidden;background:#fff}
#isl{left:78px;top:8px;width:74px;height:22px;border-radius:20px;background:#000;z-index:6}
#stat{left:0;right:0;top:0;height:36px;z-index:5;color:#000;font:700 11px/38px system-ui;direction:ltr;display:flex;justify-content:space-between;padding:0 22px;background:#fff}
#head{left:0;right:0;top:36px;height:58px;z-index:5;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 16px;box-shadow:0 1px 0 #e8eaef}
#head svg{width:50px;height:50px}
#head u{width:22px;height:12px;border-top:2.5px solid #000;border-bottom:2.5px solid #000}
#page{position:absolute;left:0;right:0;top:94px;color:#0b1220}
#hero{left:0;top:0;width:230px;height:206px;overflow:hidden;background:#123}
#hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}
#hero img:first-child{opacity:1}
#hero::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 30%,rgba(0,0,0,.75))}
#ttl{right:14px;top:122px;color:#fff;font:900 22px/1.15 rub,Arial;z-index:2;text-shadow:0 2px 10px #000}
#cta{right:14px;top:180px;height:36px;padding:0 20px;border-radius:99px;background:#1465f2;color:#fff;font:900 13px/36px rub,Arial;z-index:3;box-shadow:0 6px 16px rgba(20,101,242,.5)}
.st{top:228px;width:66px;height:54px;border-radius:12px;background:#f0f4fc;text-align:center;font-size:9.5px;padding-top:7px;color:#5a6478}
.st b{display:block;font:400 15px/1.5 michro;color:#1465f2;direction:ltr}
.h{right:14px;font:900 15px rub,Arial}
.card{width:98px;height:118px;border-radius:14px;overflow:hidden;background:#f0f4fc;font:900 11px/28px rub,Arial;text-align:center}
.card img{display:block;width:100%;height:90px;object-fit:cover}
#big{left:12px;width:206px;height:150px;border-radius:16px;overflow:hidden}
#big img{width:100%;height:100%;object-fit:cover}
#quote{left:12px;width:206px;border-radius:16px;background:#0b1220;color:#fff;padding:14px;font-size:12px;line-height:1.6}
#quote b{display:block;color:#ffc84a;letter-spacing:3px;font-size:15px}
#end{left:12px;width:206px;height:44px;border-radius:99px;background:#22c15e;color:#fff;font:900 14px/44px rub,Arial;text-align:center}
.below{opacity:0}.boomed .below{opacity:1;transition:opacity .4s}
#bar{left:50%;bottom:7px;width:86px;height:4px;margin-left:-43px;border-radius:4px;background:#000;z-index:7}
#tap{position:absolute;left:70px;top:270px;width:34px;height:34px;border-radius:50%;background:rgba(20,101,242,.35);border:2px solid #fff;opacity:0;z-index:8}
/* האתר "רץ" אחרי שהתחבר */
.boomed #page{animation:run 13s 1.1s ease-in-out infinite}
@keyframes run{0%,12%{transform:none}26%,38%{transform:translateY(-150px)}52%,64%{transform:translateY(-290px)}76%,86%{transform:translateY(-410px)}100%{transform:none}}
.boomed #hero img{animation:sl 9s infinite}
.boomed #hero img:nth-child(2){animation-delay:3s}
.boomed #hero img:nth-child(3){animation-delay:6s}
@keyframes sl{0%{opacity:0;transform:scale(1)}6%,33%{opacity:1}40%{opacity:0;transform:scale(1.18)}100%{opacity:0}}
.boomed #cta{animation:pulse 1.6s 1s infinite}
@keyframes pulse{50%{transform:scale(1.08);box-shadow:0 6px 24px rgba(20,101,242,.9)}}
.boomed #tap{animation:tp 13s 1.1s infinite}
@keyframes tp{0%,14%{opacity:0;transform:translate(40px,60px)}20%{opacity:1;transform:none}22%{opacity:1;transform:scale(.6)}26%,100%{opacity:0;transform:scale(1.5)}}
/* שם וכיתוב */
.txt{text-align:center;position:relative;padding:0 14px}
#name{font:400 min(7.6vw,34px)/1.4 michro,Arial;direction:ltr;white-space:nowrap;letter-spacing:.12em;color:#fff;text-shadow:0 0 22px rgba(60,132,255,.55)}
#sub{font:900 17px/1.5 rub,Arial;color:#dbe6ff;max-width:340px;margin:6px auto 0}
#name,#sub{opacity:0;transform:translateY(24px);transition:opacity .4s,transform .5s cubic-bezier(.2,1.6,.4,1)}
#sub{transition-delay:.25s}
.boomed #name,.boomed #sub{opacity:1;transform:none}
.boomed #glow{opacity:1}
.go #name{animation:gl .7s steps(2)}
@keyframes gl{0%{transform:translateX(-14px) skewX(30deg);filter:drop-shadow(12px 0 0 #ff2d6b) drop-shadow(-12px 0 0 #00f0ff)}35%{transform:translateX(10px) skewX(-20deg)}65%{transform:translateX(-5px);filter:drop-shadow(-6px 0 0 #ff2d6b) drop-shadow(6px 0 0 #00f0ff)}}
.hint{position:absolute;top:16px;width:100%;text-align:center;font-size:15px;color:#9fb0d0;transition:opacity .3s;z-index:9}
#flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,#fff,#3c84ff 30%,transparent 70%);opacity:0;pointer-events:none;z-index:10}
#ring{position:absolute;left:50%;top:38%;width:130px;height:130px;margin:-65px;border-radius:50%;border:3px solid #8ab5ff;opacity:0;pointer-events:none}
.go #flash{animation:fl .6s ease-out}.go #ring{animation:rg .8s ease-out}.go #box{animation:sh .45s}
@keyframes fl{0%{opacity:.85}100%{opacity:0}}
@keyframes rg{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(7)}}
@keyframes sh{20%{transform:translate(-9px,5px)}40%{transform:translate(8px,-6px)}60%{transform:translate(-5px,-3px)}80%{transform:translate(3px,2px)}}
@media(prefers-reduced-motion:reduce){#flash,#ring,.go *,.boomed *{animation:none!important}}
#skip{position:absolute;top:calc(12px + env(safe-area-inset-top));left:14px;z-index:11;padding:8px 16px;border-radius:99px;border:1px solid #ffffff44;color:#fff;font-weight:700;font-size:14px;text-decoration:none}
#hint{top:64px}
.nope{}</style>
<div id="track"><div id="stage">
 <div id="glow"></div>
 <div id="box"><div id="ph" role="img" aria-label="אתר שנבנה מחלקים בתוך טלפון">
  <div class="p" id="body"><i style="left:-2px;top:100px;height:30px"></i><i style="left:-2px;top:148px;height:52px"></i><i style="right:-2px;top:140px;height:76px"></i></div>
  <div id="scr">
   <div class="p" id="stat"><span>9:41</span><span>●●● ▮</span></div>
   <div class="p" id="isl"></div>
   <div class="p" id="head"><svg viewBox="0 0 48 48"><g fill="#000"><rect x="3" y="5" width="42" height="2.6" rx="1.3"/><rect x="3" y="40.4" width="42" height="2.6" rx="1.3"/></g><path d="M3 35 11.5 12h2.6L22.6 35" fill="none" stroke="#000" stroke-width="4.6"/><path d="M25 12 29.5 35 35 19.5 40.5 35 45 12" fill="none" stroke="#000" stroke-width="4.2"/></svg><u></u></div>
   <div id="page">
    <div class="p" id="hero"><img src="img/nb-s1.webp" alt=""><img src="img/nb-s2.webp" alt=""><img src="img/nb-s3.webp" alt=""></div>
    <div class="p" id="ttl">העסק שלך,<br>בליגה אחרת</div>
    <div class="p" id="cta">דברו איתנו</div>
    <div class="p st" style="right:12px"><b data-n="100">0</b>% בנייד</div>
    <div class="p st" style="right:82px"><b data-n="1">0</b>אתר להכל</div>
    <div class="p st" style="right:152px"><b data-n="24">0</b>שעות באוויר</div>
    <div class="p h" style="top:298px">העבודות שלנו</div>
    <div class="p card" style="right:12px;top:326px"><img src="img/nb-s2.webp" alt="">בית פרטי</div>
    <div class="p card" style="right:120px;top:326px"><img src="img/nb-s4.webp" alt="">עיצוב פנים</div>
    <div class="p below" id="big" style="top:460px"><img src="img/nb-s3.webp" alt=""></div>
    <div class="p below" id="quote" style="top:624px"><b>●●●</b>זימון תורים, חנות ויצירת קשר, הכל במקום אחד.</div>
    <div class="p below" id="end" style="top:736px">שלחו הודעה</div>
   </div>
   <div class="p" id="bar"></div><div id="tap"></div>
  </div>
 </div></div>
 <div class="txt"><div id="name">ASIF WEB</div><div id="sub">כל חלקי הפאזל של העסק שלך<br>מתחברים לאתר אחד</div></div>
<div id="flash"></div><div id="ring"></div>
</div></div>
`;
if(RM)root.querySelector('#track').style.height='100vh';

const $=s=>root.querySelector(s),stage=$('#stage'),ph=$('#ph');
let r=7;const rnd=(a,b)=>{r=(r*9301+49297)%233280;return a+(b-a)*r/233280};
const els=[...root.querySelectorAll('.p:not(.below)')].map((d,i)=>({d,x:rnd(-220,220),y:rnd(-320,320),z:rnd(-500,380),rx:rnd(-220,220),ry:rnd(-220,220),rz:rnd(-140,140),w:i?rnd(0,.35):0}));
let p=0,boom=false,s=1,timer;
const ease=t=>1-Math.pow(1-t,3),cl=t=>Math.max(0,Math.min(1,t));
function fit(){const ck=document.getElementById('ck'),c=ck&&!ck.hidden?ck.offsetHeight+14:0;stage.style.paddingBottom=(c+12)+'px';s=Math.min(1,(stage.offsetHeight-c-176)/510);$('#box').style.zoom=s}
function draw(){
 const t=cl(p/.72);
 els.forEach(e=>{const k=1-ease(cl((t-e.w)/(1-e.w)));e.d.style.transform=k?`translate3d(${e.x*k}px,${e.y*k}px,${e.z*k}px) rotateX(${e.rx*k}deg) rotateY(${e.ry*k}deg) rotateZ(${e.rz*k}deg)`:''});
 const k=1-ease(t);ph.style.transform=k?`rotateY(${k*-35}deg) rotateX(${k*8}deg)`:'';
}
function count(on){clearInterval(timer);const n=root.querySelectorAll('[data-n]');if(!on){n.forEach(e=>e.textContent=0);return}let i=0;timer=setInterval(()=>{i++;n.forEach(e=>e.textContent=Math.round(e.dataset.n*i/30));if(i>=30)clearInterval(timer)},45)}
function tick(){
 draw();
 document.documentElement.classList.toggle('in-open',!RM&&host.getBoundingClientRect().bottom>innerHeight*.6);
  if(p>=.72&&!boom){boom=true;stage.classList.add('boomed','go');count(true);navigator.vibrate&&navigator.vibrate(40);setTimeout(()=>stage.classList.remove('go'),850)}
}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',()=>{fit();tick()});
/* מתנגן לבד, מיד אחרי מסך הטעינה */
fit();draw();
const ck=document.getElementById('ck');if(ck)new MutationObserver(fit).observe(ck,{attributes:true,attributeFilter:['hidden']});setTimeout(fit,800);
const load=document.getElementById('load'),born=performance.now();let t0=0;
const ready=()=>!load||!load.isConnected||getComputedStyle(load).display==='none'||getComputedStyle(load).visibility==='hidden'||performance.now()-born>6000;
function play(now){
 if(RM){p=1;tick();return}
 if(!t0&&ready())t0=now;
 if(t0)p=Math.min(1,(now-t0)/3400);
 tick();if(p<1)requestAnimationFrame(play);
}
requestAnimationFrame(play);
})();
