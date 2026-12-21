(function(){
var K='asifA11y',st={};try{st=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
var H=document.documentElement;
var css=document.createElement('style');css.textContent=
'.a11y-skip{position:fixed;top:-60px;right:12px;z-index:2147483600;background:#ffc93c;color:#000;padding:12px 18px;border-radius:12px;font:700 16px Heebo,Arial,sans-serif;text-decoration:none}.a11y-skip:focus{top:12px}'+
'*:focus-visible{outline:3px solid #ffc93c!important;outline-offset:3px!important}'+
'#a11yB{position:fixed;left:16px;bottom:16px;z-index:2147483500;width:54px;height:54px;border-radius:50%;border:2px solid #0a0a0a;background:#ffc93c;color:#0a0a0a;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 22px rgba(0,0,0,.45)}'+
'#a11yP{position:fixed;left:16px;bottom:84px;z-index:2147483500;width:min(320px,calc(100vw - 32px));max-height:calc(100vh - 110px);overflow:auto;background:#101014;color:#fff;border:1px solid rgba(255,201,60,.5);border-radius:20px;padding:16px;font:500 16px Heebo,Arial,sans-serif;direction:rtl;box-shadow:0 18px 60px rgba(0,0,0,.6)}'+
'#a11yP[hidden]{display:none}#a11yP h2{margin:0 0 12px;font:800 19px Heebo,Arial,sans-serif;color:#ffc93c}'+
'#a11yP .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}#a11yP button{font:600 15px Heebo,Arial,sans-serif;color:#fff;background:#1c1c22;border:1px solid #3a3a44;border-radius:12px;padding:12px 8px;cursor:pointer;min-height:48px}'+
'#a11yP button[aria-pressed=true]{background:#ffc93c;color:#000;border-color:#ffc93c}#a11yP .w{grid-column:1/-1}#a11yP a,#a11yP .l{color:#ffc93c;background:none;border:0;text-decoration:underline;cursor:pointer;font:600 15px Heebo,Arial,sans-serif;padding:10px 0 0;min-height:0}'+
'html.a11y-ul a{text-decoration:underline!important;text-underline-offset:3px}html.a11y-hl a,html.a11y-hl button{outline:2px dashed #ffc93c!important;outline-offset:2px}'+
'html.a11y-font body *:not(svg):not(path){font-family:Arial,Helvetica,sans-serif!important;letter-spacing:normal!important}'+
'html.a11y-calm *,html.a11y-calm *::before,html.a11y-calm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}html.a11y-calm #silk,html.a11y-calm #orbcv,html.a11y-calm canvas{display:none!important}'+
'html.a11y-cur,html.a11y-cur *{cursor:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'48\' height=\'48\'%3E%3Cpath d=\'M6 2l32 20-14 3 8 17-7 3-8-17-11 10z\' fill=\'%23ffc93c\' stroke=\'%23000\' stroke-width=\'3\'/%3E%3C/svg%3E") 6 2,auto!important}'+
'html.a11y-hc body{background:#000!important}html.a11y-hc body *:not(#a11yP):not(#a11yP *):not(#a11yB){color:#fff!important;text-shadow:none!important}html.a11y-hc a:not(#a11yP a){color:#ffe14d!important}';
document.head.appendChild(css);
var sk=document.createElement('a');sk.className='a11y-skip';sk.href='#services';sk.textContent='דלגו לתוכן הראשי';document.body.insertBefore(sk,document.body.firstChild);
var b=document.createElement('button');b.id='a11yB';b.type='button';b.setAttribute('aria-label','תפריט נגישות');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','a11yP');
b.innerHTML='<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2"/><path d="M4 8.2c0-.6.5-1 1-1h14c.6 0 1 .5 1 1s-.5 1-1 1h-4.8v3.1l2.3 7.1c.2.6-.1 1.2-.7 1.4-.6.2-1.200-.1-1.400-.7L12 14.600l-1.900 5.600c-.2.600-.8.900-1.400.7-.6-.2-.9-.8-.7-1.400l2.300-7.100V9.200H5c-.5 0-1-.4-1-1z"/></svg>';
var p=document.createElement('div');p.id='a11yP';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','תפריט נגישות');
var items=[['big','הגדלת טקסט'],['bigger','הגדלה נוספת'],['hc','ניגודיות גבוהה'],['gray','גווני אפור'],['ul','קו תחתון לקישורים'],['hl','הדגשת קישורים וכפתורים'],['font','גופן קריא'],['calm','עצירת אנימציות'],['cur','סמן גדול']];
p.innerHTML='<h2>תפריט נגישות</h2><div class="g">'+items.map(function(i){return '<button type="button" data-k="'+i[0]+'" aria-pressed="false">'+i[1]+'</button>'}).join('')+'<button type="button" class="w" data-k="reset">איפוס הגדרות</button></div><button type="button" class="l" id="a11yS">הצהרת נגישות</button>';
document.body.append(b,p);
function apply(){
 H.classList.toggle('a11y-hc',!!st.hc);H.classList.toggle('a11y-ul',!!st.ul);H.classList.toggle('a11y-hl',!!st.hl);H.classList.toggle('a11y-font',!!st.font);H.classList.toggle('a11y-calm',!!st.calm);H.classList.toggle('a11y-cur',!!st.cur);
 H.style.filter=st.gray?'grayscale(1)'+(st.hc?' contrast(1.2)':''):(st.hc?'contrast(1.2)':'');
 document.body.style.zoom=st.bigger?1.3:(st.big?1.15:'');
 p.querySelectorAll('[data-k]').forEach(function(x){var k=x.dataset.k;if(k!=='reset')x.setAttribute('aria-pressed',st[k]?'true':'false')});
 try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}}
p.addEventListener('click',function(e){var x=e.target.closest('[data-k]');if(!x)return;var k=x.dataset.k;
 if(k==='reset')st={};else{st[k]=!st[k];if(k==='big'&&st.big)st.bigger=false;if(k==='bigger'&&st.bigger)st.big=false}apply()});
b.addEventListener('click',function(){var o=p.hidden;p.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false');if(o)p.querySelector('button').focus()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){p.hidden=true;b.setAttribute('aria-expanded','false');b.focus()}});
p.querySelector('#a11yS').addEventListener('click',function(){var a=document.getElementById('acc');if(a){p.hidden=true;a.click()}});
apply();
})();
