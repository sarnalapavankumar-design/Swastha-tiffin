/* Swastha install helper (v5.5)
   Android Chrome: one tap opens the real install prompt.
   iPhone: there is no install prompt on iOS, so we show the 3 steps (Share, Add to Home Screen, Add).
   Any button with the data-install attribute is shown on phones and opens this help.
   A small "Get the app" card appears on the home page (script tag has data-banner="1"). */
(function(){
  'use strict';
  var d=document,w=window,nav=navigator,cs=d.currentScript;
  var wantBanner=!!(cs&&cs.getAttribute('data-banner')==='1');

  function standalone(){try{return w.matchMedia('(display-mode: standalone)').matches||nav.standalone===true}catch(e){return false}}
  if(standalone())return;

  function get(k){try{return w.localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{w.localStorage.setItem(k,v)}catch(e){}}
  var DAY=864e5,now=Date.now();
  var doneAt=+get('sw_inst_done')||0;
  if(doneAt&&now-doneAt<60*DAY)return;

  var ua=nav.userAgent||'';
  var iOS=/iPad|iPhone|iPod/.test(ua)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1);
  var android=/Android/i.test(ua);
  var phone=iOS||android;
  var inApp=/FBAN|FBAV|FB_IAB|Instagram|Snapchat|Line\/|MicroMessenger|Twitter|LinkedInApp|; wv\)/i.test(ua);
  var iosChrome=/CriOS/.test(ua);
  var dp=null,banner=null,sheet=null,lastFocus=null;

  /* ---------- styles ---------- */
  var css='.swiBan{position:fixed;left:12px;right:12px;bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:18px;background:rgba(10,24,17,.96);border:1px solid rgba(232,201,122,.45);box-shadow:0 18px 40px -14px rgba(0,0,0,.8);color:#F5EEE3;font-family:inherit;font-size:14px;font-weight:500;line-height:1.3;max-width:520px;margin:0 auto;transform:translateY(24px);opacity:0;transition:transform .35s ease,opacity .35s ease}'
   +'.swiBan.on{transform:none;opacity:1}'
   +'.swiBan[hidden]{display:none}'
   +'.swiBan img{width:44px;height:44px;border-radius:11px;flex:none}'
   +'.swiTx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.swiTx b{display:block;font-size:15px;line-height:1.25;font-weight:700;color:#F5EEE3}.swiTx span{display:block;font-size:12.5px;line-height:1.35;color:rgba(245,238,227,.78)}'
   +'.swiGo,.swiOk{appearance:none;-webkit-appearance:none;border:0;cursor:pointer;min-height:44px;padding:0 18px;border-radius:999px;font-family:inherit;font-size:14px;font-weight:700;line-height:1;color:#14100D;background:linear-gradient(135deg,#F2D98A,#D9A93E)}'
   +'.swiX{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:rgba(245,238,227,.8);font-size:26px;line-height:1;width:44px;height:44px;border-radius:50%;cursor:pointer;flex:none}'
   +'.swiSh{position:fixed;inset:0;z-index:300;display:flex;align-items:flex-end;justify-content:center}.swiSh[hidden]{display:none}'
   +'.swiBg{position:absolute;inset:0;background:rgba(0,0,0,.66)}'
   +'.swiCard{position:relative;width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#0C1A13;color:#F5EEE3;border:1px solid rgba(232,201,122,.4);border-bottom:0;border-radius:24px 24px 0 0;padding:26px 22px calc(22px + env(safe-area-inset-bottom,0px));font-family:inherit;font-size:16px;line-height:1.4}'
   +'.swiCard img.swiIc{width:56px;height:56px;border-radius:14px;display:block;margin:0 0 12px}'
   +'.swiCard h2{margin:0 0 6px;font-family:inherit;font-size:22px;font-weight:700;line-height:1.2;color:#F5EEE3;letter-spacing:0;padding-right:44px}'
   +'.swiCard p.swiLead{margin:0 0 16px;color:rgba(245,238,227,.8);font-size:15px;line-height:1.45}'
   +'.swiCard ol{list-style:none;margin:0 0 20px;padding:0;counter-reset:s}'
   +'.swiCard li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;margin:0 0 12px;padding:0;font-size:16px;line-height:1.45}.swiCard li span{min-width:0}'
   +'.swiCard li::before{content:counter(s);flex:none;width:28px;height:28px;border-radius:50%;background:#E8C97A;color:#14100D;font-weight:700;font-size:14px;display:grid;place-items:center;margin-top:1px}'
   +'.swiCard li svg{display:inline-block;vertical-align:-5px;margin:0 2px}'
   +'.swiCard b{color:#E8C97A}'
   +'.swiOk{display:block;width:100%;min-height:50px;font-size:16px}'
   +'.swiShare{margin:0 0 10px}.swiOk.swiSec{background:transparent;color:#F5EEE3;border:1px solid rgba(245,238,227,.28)}'
   +'.swiClose{position:absolute;top:10px;right:10px;appearance:none;-webkit-appearance:none;border:0;background:rgba(255,255,255,.08);color:#F5EEE3;width:44px;height:44px;border-radius:50%;font-size:26px;line-height:1;cursor:pointer}'
   +'@media (prefers-reduced-motion:reduce){.swiBan{transition:none}}';
  var st=d.createElement('style');st.textContent=css;(d.head||d.documentElement).appendChild(st);

  /* ---------- helpers ---------- */
  var SHARE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E8C97A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var DOTS='<svg width="20" height="20" viewBox="0 0 24 24" fill="#E8C97A" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  function content(){
    if(inApp){
      return {t:'Open in your browser first',l:'This page is open inside another app (like Instagram), which cannot install apps. It takes 5 seconds to switch.',
        s:['Tap the <b>&bull;&bull;&bull;</b> or Share '+SHARE+' button in the corner of this screen.','Choose <b>Open in Safari</b> or <b>Open in Chrome</b> (or Open in browser).','Come back to swasthatiffins.com and tap <b>Install</b> again.']};
    }
    if(iOS){
      var where=iosChrome?'next to the address bar at the top':'at the bottom of the screen';
      var canShare=!!(w.navigator&&typeof w.navigator.share==='function');
      return {t:'Install Swastha on your iPhone',l:'Apple does not allow a one-tap install from a website. This takes 10 seconds and no App Store.',share:canShare,
        s:canShare?['Tap the gold <b>Open the Share menu</b> button below.','In the list, scroll and tap <b>Add to Home Screen</b>.','Tap <b>Add</b>. The Swastha icon appears on your home screen.']
        :['Tap the <b>Share</b> button '+SHARE+' '+where+'.','Scroll the list and tap <b>Add to Home Screen</b>.','Tap <b>Add</b>. The Swastha icon appears on your home screen.']};
    }
    if(android){
      return {t:'Install Swastha on your phone',l:'It takes 10 seconds. No Play Store needed.',
        s:['Tap the menu '+DOTS+' at the top right of Chrome.','Tap <b>Install app</b> (or <b>Add to Home screen</b>).','Tap <b>Install</b>. The Swastha icon appears on your home screen.']};
    }
    return {t:'Install Swastha',l:'You can add Swastha to your computer too.',
      s:['In Chrome or Edge, click the install icon at the right end of the address bar, or open the menu '+DOTS+'.','Choose <b>Install Swastha Tiffins</b>.','Click <b>Install</b>.']};
  }

  function build(){
    if(sheet)return;
    var c=content();
    sheet=d.createElement('div');sheet.className='swiSh';sheet.hidden=true;
    sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-labelledby','swiT');
    sheet.innerHTML='<div class="swiBg" data-swi-x></div><div class="swiCard"><button class="swiClose" type="button" aria-label="Close" data-swi-x>&times;</button>'
      +'<img class="swiIc" src="/icon-192.png" alt="" width="56" height="56"><h2 id="swiT">'+c.t+'</h2><p class="swiLead">'+c.l+'</p><ol>'
      +c.s.map(function(x){return '<li><span>'+x+'</span></li>'}).join('')+'</ol>'
      +(c.share?'<button class="swiOk swiShare" type="button" data-swi-share>Open the Share menu</button><button class="swiOk swiSec" type="button" data-swi-x>Close</button>':'<button class="swiOk" type="button" data-swi-x>Got it</button>')+'</div>';
    d.body.appendChild(sheet);
  }
  function openSheet(){build();lastFocus=d.activeElement;sheet.hidden=false;var b=sheet.querySelector('.swiShare')||sheet.querySelector('.swiOk');if(b)try{b.focus()}catch(e){}}
  function closeSheet(){if(sheet)sheet.hidden=true;if(lastFocus)try{lastFocus.focus()}catch(e){}}

  function triggers(){return d.querySelectorAll('[data-install]')}
  function showTriggers(){var t=triggers();for(var i=0;i<t.length;i++)t[i].hidden=false}
  function hideAll(){var t=triggers();for(var i=0;i<t.length;i++)t[i].hidden=true;if(banner)banner.hidden=true;closeSheet()}

  function go(){
    if(dp){
      var p=dp;dp=null;
      try{p.prompt();if(p.userChoice)p.userChoice.then(function(r){if(r&&r.outcome==='accepted'){set('sw_inst_done',String(Date.now()));hideAll()}}).catch(function(){})}catch(e){openSheet()}
      return;
    }
    openSheet();
  }

  function dismissed(){var t=+get('sw_inst_x')||0;return t&&Date.now()-t<7*DAY}
  function showBanner(){
    if(!wantBanner||!phone||banner||dismissed())return;
    banner=d.createElement('div');banner.className='swiBan';
    banner.setAttribute('role','region');banner.setAttribute('aria-label','Install the Swastha app');
    banner.innerHTML='<img src="/icon-192.png" alt="" width="44" height="44"><div class="swiTx"><b>Get our app</b><span>Add Swastha to your home screen. Order faster.</span></div>'
      +'<button class="swiGo" type="button" data-swi-go>Install</button><button class="swiX" type="button" aria-label="Not now" data-swi-dismiss>&times;</button>';
    d.body.appendChild(banner);
    w.requestAnimationFrame(function(){w.requestAnimationFrame(function(){banner.className='swiBan on'})});
  }

  /* ---------- events ---------- */
  d.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    if(t.closest('[data-swi-share]')){e.preventDefault();try{var pr=w.navigator.share({title:'Swastha Tiffins',text:'Swastha Tiffins, Machavaram Down, Vijayawada',url:w.location.origin+'/'});if(pr&&pr.catch)pr.catch(function(){})}catch(err){}return}
    if(t.closest('[data-swi-x]')){e.preventDefault();closeSheet();return}
    if(t.closest('[data-swi-dismiss]')){e.preventDefault();set('sw_inst_x',String(Date.now()));if(banner)banner.hidden=true;return}
    if(t.closest('[data-swi-go]')){e.preventDefault();go();return}
    var b=t.closest('[data-install]');if(b){e.preventDefault();go()}
  });
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet&&!sheet.hidden)closeSheet()});
  w.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;showTriggers()});
  w.addEventListener('appinstalled',function(){dp=null;set('sw_inst_done',String(Date.now()));hideAll()});

  function init(){
    if(phone)showTriggers();
    if(wantBanner&&phone){
      var shown=false;function once(){if(shown)return;shown=true;w.removeEventListener('scroll',onS);showBanner()}
      function onS(){if((w.scrollY||0)>Math.min(420,w.innerHeight*.5))once()}
      w.addEventListener('scroll',onS,{passive:true});setTimeout(once,12000);
    }
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
