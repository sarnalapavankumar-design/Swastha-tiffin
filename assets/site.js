/* Swastha Tiffins — shared site behaviour: header, mobile menu, reveal on scroll, open hours, video */
(function(){
  var d=document,root=d.documentElement;
  /* clean address bar: show /contact, not /contact.html */
  try{var pp=location.pathname,qq=pp.replace(/\/index\.html$/,'/').replace(/\.html$/,'');if(qq!==pp&&/^https?:$/.test(location.protocol))history.replaceState(null,'',qq+location.search+location.hash)}catch(e){}
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header: solid after scrolling, hides on scroll down, shows on scroll up */
  var hdr=d.querySelector('.hdr'),last=0,ticking=false;
  function onScroll(){
    var y=window.scrollY||0;
    if(hdr){
      hdr.classList.toggle('solid',y>40||hdr.hasAttribute('data-solid'));
      if(!root.classList.contains('navOpen'))hdr.classList.toggle('hide',y>last&&y>400);
    }
    var wa=d.querySelector('.wa');if(wa)wa.classList.toggle('show',y>window.innerHeight*.6||!d.querySelector('.hero'));
    last=y;ticking=false;
    parallax(y);
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});

  /* mobile menu */
  var mb=d.querySelector('.menuBtn');
  function setNav(open){root.classList.toggle('navOpen',open);if(mb)mb.setAttribute('aria-expanded',open?'true':'false');d.body.style.overflow=open?'hidden':''}
  if(mb)mb.addEventListener('click',function(){setNav(!root.classList.contains('navOpen'))});
  d.querySelectorAll('.drawer a').forEach(function(a){a.addEventListener('click',function(){setNav(false)})});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('navOpen'))setNav(false)});

  /* reveal on scroll */
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    rv.forEach(function(el){io.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});

  /* gentle parallax for marked images */
  var px=[].slice.call(d.querySelectorAll('[data-px]'));
  function parallax(){
    if(reduce||!px.length)return;
    var h=window.innerHeight;
    px.forEach(function(el){var r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>h)return;var p=(r.top+r.height/2-h/2)/h;el.style.transform='translate3d(0,'+(p*-8)+'%,0)'});
  }
  onScroll();

  /* open hours, Indian Standard Time, 5:00 AM to 12:00 PM */
  function ist(){var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});var h=+p.hour;if(h===24)h=0;return h*60+ +p.minute}
  window.SWH={o:300,c:720};
  function t12h(m){var h=Math.floor(m/60),mm=m%60;return (h%12||12)+':'+('0'+mm).slice(-2)+' '+(h>=12?'PM':'AM')}
  window.swPaintStatus=function(){
    d.querySelectorAll('[data-status]').forEach(function(el){
      try{
        var H=window.SWH,m=ist(),open=m>=H.o&&m<H.c,t=el.querySelector('span');
        el.classList.toggle('closed',!open);
        if(t)t.textContent=open?'Open now \u00b7 until '+t12h(H.c):(m<H.o?'Opens today at '+t12h(H.o):'Closed \u00b7 opens tomorrow '+t12h(H.o));
      }catch(e){}
    });
  };
  window.swPaintStatus();

  /* signature carousel: arrows loop round, dots, gentle autoplay that pauses on hover, touch or focus */
  d.querySelectorAll('[data-rail]').forEach(function(nav){
    var rail=d.getElementById(nav.getAttribute('data-rail'));if(!rail)return;
    var cards=[].slice.call(rail.children),dots=d.querySelector('[data-dots="'+rail.id+'"]'),timer=null,paused=false;
    function step(){var c=cards[0];return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(rail).columnGap||22):300}
    function max(){return Math.max(0,rail.scrollWidth-rail.clientWidth-2)}
    function idx(){return Math.round(rail.scrollLeft/step())}
    function pages(){return Math.round(max()/step())+1}
    function go(dir){
      var m=max(),x;
      if(dir>0)x=rail.scrollLeft>=m-4?0:Math.min(m,rail.scrollLeft+step());
      else x=rail.scrollLeft<=4?m:Math.max(0,rail.scrollLeft-step());
      rail.scrollTo({left:x,behavior:reduce?'auto':'smooth'});
    }
    function paintDots(){
      if(!dots)return;var n=pages(),i=Math.min(n-1,idx());
      if(dots.children.length!==n){dots.innerHTML=new Array(n+1).join('<i></i>')}
      [].forEach.call(dots.children,function(el,k){el.classList.toggle('on',k===i)});
    }
    nav.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){go(b.dataset.dir==='prev'?-1:1);restart()})});
    rail.addEventListener('scroll',function(){requestAnimationFrame(paintDots)},{passive:true});
    rail.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(e.key==='ArrowLeft'?-1:1);restart()}});
    function start(){if(reduce||timer)return;timer=setInterval(function(){if(!paused&&!d.hidden&&max()>0)go(1)},5000)}
    function restart(){clearInterval(timer);timer=null;start()}
    ['mouseenter','focusin','touchstart'].forEach(function(ev){rail.addEventListener(ev,function(){paused=true},{passive:true})});
    ['mouseleave','focusout'].forEach(function(ev){rail.addEventListener(ev,function(){paused=false})});
    rail.addEventListener('touchend',function(){setTimeout(function(){paused=false},4000)},{passive:true});
    window.addEventListener('resize',paintDots);paintDots();
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)start();else{clearInterval(timer);timer=null}})}).observe(rail)}else start();
  });

  /* hero video: phone version on narrow screens, pause control, still image when motion is reduced or data saver is on */
  var v=d.querySelector('.hero video');
  if(v){
    var save=navigator.connection&&navigator.connection.saveData;
    var small=window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
    var src=small?v.getAttribute('data-src-m'):v.getAttribute('data-src');
    if(small&&v.getAttribute('data-poster-m'))v.poster=v.getAttribute('data-poster-m');
    var btn=d.querySelector('.vidBtn');
    function icon(p){if(btn){btn.innerHTML=p?'<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>':'<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor"/></svg>';btn.setAttribute('aria-label',p?'Play background video':'Pause background video')}}
    if(reduce||save){icon(true)}
    else{v.src=src;v.muted=true;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){icon(true)});icon(false)}
    if(btn)btn.addEventListener('click',function(){if(!v.src)v.src=src;if(v.paused){v.play();icon(false)}else{v.pause();icon(true)}});
    d.addEventListener('visibilitychange',function(){if(d.hidden)v.pause();else if(v.src&&btn&&btn.getAttribute('aria-label')==='Pause background video')v.play()});
  }

  /* year */
  d.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});

  /* install button (Android Chrome) */
  var ib=d.getElementById('installBtn'),ev=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;if(ib)ib.hidden=false});
  if(ib)ib.addEventListener('click',function(){if(!ev)return;ev.prompt();ev=null;ib.hidden=true});

  if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
})();

/* v4.6 animated unlimited showcase (two-row marquee) */
(function(){
function swPop(el,items){
  if(!el||!items.length)return;
  function card(it){return '<div class="cd"><img src="'+it[1]+'" alt="'+it[0]+'" loading="lazy" decoding="async"><span>'+it[0]+'</span></div>'}
  var h=Math.ceil(items.length/2),a=items.slice(0,h),b=items.slice(h).concat(items.slice(0,0));
  function row(list,cls){var s=list.map(card).join('');return '<div class="rw '+cls+'"><div>'+s+s+'</div></div>'}
  el.innerHTML=row(a,'r1')+row(b,'r2');
}
var g=document.getElementById('popGrid');if(g)swPop(g,[["Idly", "assets/img/dish/idli.jpg"], ["Sambar Idly", "assets/img/dish/sid.jpg"], ["Ghee Karam Idly", "assets/img/dish/gki.jpg"], ["Special Idly", "assets/img/dish/spi.jpg"], ["Vada", "assets/img/dish/vada.jpg"], ["Sambar Vada", "assets/img/dish/sv.jpg"], ["Poori", "assets/img/dish/poori.jpg"], ["Punugulu", "assets/img/dish/pun.jpg"], ["Bajji", "assets/img/dish/bajji.jpg"], ["Upma", "assets/img/dish/upma.jpg"], ["Plain Dosa", "assets/img/dish/pd.jpg"], ["Onion Dosa", "assets/img/dish/od.jpg"], ["Masala Dosa", "assets/img/dish/md.jpg"], ["Rava Dosa", "assets/img/dish/rd.jpg"], ["Ghee Karam Dosa", "assets/img/dish/gkdo.jpg"], ["Upma Dosa", "assets/img/dish/upd.jpg"], ["Uttapam", "assets/img/dish/utt.jpg"], ["Egg Dosa", "assets/img/dish/gkd.jpg"], ["Pesarattu", "assets/img/dish/pes.jpg"], ["Onion Pesarattu", "assets/img/dish/opes.jpg"], ["Upma Pesarattu", "assets/img/dish/upes.jpg"], ["Ragi Dosa", "assets/img/dish/ragd.jpg"], ["Onion Ragi Dosa", "assets/img/dish/ragd.jpg"], ["Upma Ragi Dosa", "assets/img/dish/ragd.jpg"]])})();

/* v4.7 live shop settings: opening hours and Terms text come from the owner's Shop tab */
(function(){
  var U='https://firestore.googleapis.com/v1/projects/swastha-tiffins/databases/(default)/documents/config/shop';
  function t12(s){var a=String(s||'').split(':'),h=+a[0],m=+a[1];if(isNaN(h)||isNaN(m))return '';return (h%12||12)+':'+('0'+m).slice(-2)+' '+(h>=12?'PM':'AM')}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function link(s){return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g,'<a href="$1" rel="noopener">$1</a>').replace(/([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,'<a href="mailto:$1">$1</a>')}
  function lite(t){var out=[],ul=false;String(t).split(/\r?\n/).forEach(function(l){l=l.trim();
    if(/^-\s+/.test(l)){if(!ul){out.push('<ul>');ul=true}out.push('<li>'+link(l.replace(/^-\s+/,''))+'</li>');return}
    if(ul){out.push('</ul>');ul=false}
    if(/^#\s+/.test(l))out.push('<h2>'+esc(l.replace(/^#\s+/,''))+'</h2>');else if(l)out.push('<p>'+link(l)+'</p>')});
    if(ul)out.push('</ul>');return out.join('')}
  function go(){
    fetch(U).then(function(r){return r.ok?r.json():null}).then(function(j){
      if(!j||!j.fields)return;var d={};for(var k in j.fields){var v=j.fields[k];d[k]=v.stringValue!=null?v.stringValue:v.booleanValue}
      if(d.open&&d.close&&t12(d.open)&&t12(d.close)){var h=t12(d.open)+' to '+t12(d.close);document.querySelectorAll('[data-hrs]').forEach(function(e){e.textContent=h});var ho=d.open.split(':'),hc=d.close.split(':');window.SWH={o:+ho[0]*60+ +ho[1],c:+hc[0]*60+ +hc[1]};if(window.swPaintStatus)window.swPaintStatus()}
      var pr=document.querySelector('.prose');
      if(d.terms&&pr&&/terms/i.test(location.pathname)){pr.innerHTML=lite(d.terms);if(d.termsDate){var ld=document.querySelector('.pageHead .lead');if(ld)ld.textContent='Last updated '+d.termsDate}}
    }).catch(function(){})
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* v5.3 depth and motion: hero settle and scroll zoom, pointer tilt, photo zoom on scroll, tap-to-zoom photo viewer */
(function(){
  var d=document,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  var raf=window.requestAnimationFrame||function(f){return setTimeout(f,16)};
  function clamp(v,a,b){return Math.min(b,Math.max(a,v))}

  /* ---------- photo viewer (works even with reduced motion, just without the animation) ---------- */
  var lb=null,st=null,im=null,pct=null,cap=null,bg=null,src=null,lastFocus=null;
  var S=1,TX=0,TY=0,MIN=1,MAX=4,ptr={},pinch=null,drag=null;
  function build(){
    if(lb)return;
    lb=d.createElement('div');lb.className='lb';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Photo viewer');
    lb.innerHTML='<div class="lbBg"></div><figure class="lbFig"><div class="lbStage"><img alt=""></div><figcaption class="lbCap"></figcaption></figure>'+
      '<div class="lbBar"><button type="button" data-z="-1" aria-label="Zoom out">−</button><span class="lbPct" aria-live="polite">100%</span><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" class="lbX" data-x aria-label="Close photo">×</button></div>';
    d.body.appendChild(lb);
    st=lb.querySelector('.lbStage');im=st.querySelector('img');pct=lb.querySelector('.lbPct');cap=lb.querySelector('.lbCap');bg=lb.querySelector('.lbBg');
    bg.addEventListener('click',close);
    lb.querySelector('.lbFig').addEventListener('click',function(e){if(e.target===this)close()});
    lb.querySelector('.lbBar').addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-x'))return close();
      zoomBy(+b.getAttribute('data-z')*.6,true);
    });
    st.addEventListener('wheel',function(e){e.preventDefault();zoomBy(e.deltaY<0?.35:-.35,false)},{passive:false});
    st.addEventListener('dblclick',function(e){e.preventDefault();setZ(S>1.05?1:2.4,true)});
    st.addEventListener('pointerdown',pDown);st.addEventListener('pointermove',pMove);
    ['pointerup','pointercancel','pointerleave'].forEach(function(n){st.addEventListener(n,pUp)});
    d.addEventListener('keydown',function(e){
      if(lb.hidden)return;
      if(e.key==='Escape'){e.preventDefault();close()}
      else if(e.key==='+'||e.key==='='){zoomBy(.6,true)}
      else if(e.key==='-'||e.key==='_'){zoomBy(-.6,true)}
      else if(e.key==='0'){setZ(1,true)}
      else if(e.key==='Tab'){var f=[].slice.call(lb.querySelectorAll('button:not([disabled])'));if(!f.length)return;var i=f.indexOf(d.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
    });
  }
  function paint(anim){
    var w=st.offsetWidth,h=st.offsetHeight,mx=Math.max(0,(S-1)*w/2),my=Math.max(0,(S-1)*h/2);
    TX=clamp(TX,-mx,mx);TY=clamp(TY,-my,my);
    st.classList.toggle('anim',!!anim&&!reduce);
    st.style.transform='translate3d('+TX.toFixed(1)+'px,'+TY.toFixed(1)+'px,0) scale('+S.toFixed(3)+')';
    pct.textContent=Math.round(S*100)+'%';
    var bs=lb.querySelectorAll('[data-z]');bs[0].disabled=S<=MIN+.01;bs[1].disabled=S>=MAX-.01;
  }
  function setZ(v,anim){S=clamp(v,MIN,MAX);if(S<=1.001){S=1;TX=0;TY=0}paint(anim)}
  function zoomBy(dv,anim){setZ(S+dv,anim)}
  function dist(){var k=Object.keys(ptr);if(k.length<2)return 0;var a=ptr[k[0]],b=ptr[k[1]];return Math.hypot(a.x-b.x,a.y-b.y)}
  function pDown(e){
    st.setPointerCapture&&st.setPointerCapture(e.pointerId);
    ptr[e.pointerId]={x:e.clientX,y:e.clientY};
    var n=Object.keys(ptr).length;
    if(n===2){pinch={d:dist(),s:S};drag=null}
    else if(n===1){drag={x:e.clientX,y:e.clientY,tx:TX,ty:TY};if(S>1)st.classList.add('pan')}
    st.classList.remove('anim');
  }
  function pMove(e){
    if(!ptr[e.pointerId])return;
    ptr[e.pointerId]={x:e.clientX,y:e.clientY};
    if(pinch&&Object.keys(ptr).length>=2){var dd=dist();if(pinch.d>0){S=clamp(pinch.s*dd/pinch.d,MIN,MAX);if(S<1.001){S=1;TX=0;TY=0}paint(false)}}
    else if(drag&&S>1){TX=drag.tx+(e.clientX-drag.x);TY=drag.ty+(e.clientY-drag.y);paint(false)}
  }
  function pUp(e){
    delete ptr[e.pointerId];
    if(Object.keys(ptr).length<2)pinch=null;
    if(!Object.keys(ptr).length){drag=null;st.classList.remove('pan')}
  }
  function open(el){
    var img=el.querySelector('img');if(!img)return;
    build();
    var label=(el.querySelector('span')&&el.querySelector('span').textContent)||img.getAttribute('alt')||'';
    src=el;lastFocus=d.activeElement;
    S=1;TX=0;TY=0;ptr={};pinch=null;drag=null;
    cap.textContent=label;im.alt=img.getAttribute('alt')||label;
    lb.hidden=false;d.body.style.overflow='hidden';
    function go(){
      var nw=im.naturalWidth||img.naturalWidth||600;
      im.style.maxWidth=Math.min(window.innerWidth*.92,Math.max(320,nw*2))+'px';
      paint(false);
      if(!reduce&&st.animate){
        var r=el.getBoundingClientRect(),t=st.getBoundingClientRect();
        if(t.width&&r.width){
          var sc=r.width/t.width,dx=r.left+r.width/2-(t.left+t.width/2),dy=r.top+r.height/2-(t.top+t.height/2);
          st.animate([{transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+sc+')',opacity:.2},{transform:'translate3d(0,0,0) scale(1)',opacity:1}],{duration:560,easing:'cubic-bezier(.16,1,.3,1)'});
        }
        bg.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});
        lb.querySelector('.lbBar').animate([{opacity:0,transform:'translate(-50%,16px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:480,delay:140,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
      }
      var cb=lb.querySelector('.lbX');cb&&cb.focus({preventScroll:true});
    }
    im.onload=null;
    im.src=img.currentSrc||img.src;
    if(im.complete&&im.naturalWidth)go();else im.onload=go;
  }
  function close(){
    if(!lb||lb.hidden)return;
    var done=function(){lb.hidden=true;d.body.style.overflow=d.documentElement.classList.contains('navOpen')?'hidden':'';if(lastFocus&&lastFocus.focus){try{lastFocus.focus({preventScroll:true})}catch(e){}}};
    if(!reduce&&st.animate){
      var r=src&&src.isConnected?src.getBoundingClientRect():null,t=st.getBoundingClientRect(),vis=r&&r.width&&t.width&&r.bottom>0&&r.top<window.innerHeight&&r.right>0&&r.left<window.innerWidth;
      var from='translate3d('+TX+'px,'+TY+'px,0) scale('+S+')';
      var to=vis?'translate3d('+(TX+r.left+r.width/2-(t.left+t.width/2))+'px,'+(TY+r.top+r.height/2-(t.top+t.height/2))+'px,0) scale('+(S*r.width/t.width)+')':'translate3d('+TX+'px,'+(TY+24)+'px,0) scale('+(S*.92)+')';
      var a=st.animate([{transform:from,opacity:1},{transform:to,opacity:vis?.3:0}],{duration:380,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
      lb.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'});
      var fin=false,f=function(){if(fin)return;fin=true;try{a.cancel()}catch(e){}lb.getAnimations&&lb.getAnimations().forEach(function(x){try{x.cancel()}catch(e){}});done()};
      a.onfinish=f;setTimeout(f,520);
    }else done();
  }
  /* the stage's own transform is the zoom; the animation above temporarily replaces it, so reset first */
  function bindViewer(){
    d.addEventListener('click',function(e){
      var t=e.target.closest&&e.target.closest('.popgrid .cd,.gal figure');
      if(t&&!(lb&&!lb.hidden))open(t);
    });
  }
  bindViewer();
  window.swViewer={open:open,close:close};

  if(reduce)return;

  /* ---------- hero: scroll zoom and fade, pointer follow ---------- */
  var hero=d.querySelector('.hero');
  if(hero){
    var media=[].slice.call(hero.querySelectorAll('video,.poster')),wrap=hero.querySelector('.wrap'),lastP=-1,tk=false;
    var hs=function(){
      tk=false;var y=window.scrollY||0,h=hero.offsetHeight||700,p=clamp(y/(h*.9),0,1);
      if(Math.abs(p-lastP)<.002)return;lastP=p;
      media.forEach(function(m){m.style.transform=p>0?'scale('+(1+p*.1).toFixed(4)+')':''});
      if(wrap){wrap.style.transform=p>0?'translate3d(0,'+(-p*52).toFixed(1)+'px,0)':'';wrap.style.opacity=p>0?(1-p*.88).toFixed(3):''}
    };
    window.addEventListener('scroll',function(){if(!tk){tk=true;raf(hs)}},{passive:true});hs();
    if(fine){
      var pk=false,px=0,py=0;
      hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;if(!pk){pk=true;raf(function(){pk=false;hero.style.setProperty('--mx',(px*2).toFixed(3));hero.style.setProperty('--my',(py*2).toFixed(3))})}});
      hero.addEventListener('pointerleave',function(){hero.style.setProperty('--mx',0);hero.style.setProperty('--my',0)});
    }
  }

  /* ---------- pointer tilt for cards (mouse only) ---------- */
  var TILT='.dish,.step,.card,.gal figure';
  var tl=[].slice.call(d.querySelectorAll(TILT));
  if(fine){
    tl.forEach(function(el){
      var pend=false,rx=0,ry=0;
      el.addEventListener('pointerenter',function(e){if(e.pointerType==='touch')return;el.classList.add('tilt');el.classList.add('on')});
      el.addEventListener('pointermove',function(e){
        if(e.pointerType==='touch')return;
        var r=el.getBoundingClientRect();rx=-((e.clientY-r.top)/r.height-.5)*8;ry=((e.clientX-r.left)/r.width-.5)*10;
        if(!pend){pend=true;raf(function(){pend=false;el.style.setProperty('--rx',rx.toFixed(2)+'deg');el.style.setProperty('--ry',ry.toFixed(2)+'deg')})}
      });
      el.addEventListener('pointerleave',function(){el.classList.remove('on');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
    });
    /* once a revealed card has finished popping up, hand its transform over to the tilt */
    if('IntersectionObserver' in window){
      var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target;io2.unobserve(el);setTimeout(function(){el.classList.remove('rv','in','d1','d2','d3')},1800)}})},{threshold:.08});
      tl.forEach(function(el){if(el.classList.contains('rv'))io2.observe(el)});
    }
  }

  /* ---------- photos breathe: zoom in towards the middle of the screen, out again as they leave ---------- */
  var zs=[].slice.call(d.querySelectorAll('.gal figure img,.band figure img')),zt=false;
  if(zs.length){
    var zp=function(){
      zt=false;var vh=window.innerHeight;
      zs.forEach(function(img){
        var r=img.parentNode.getBoundingClientRect();if(r.bottom<-40||r.top>vh+40)return;
        var p=clamp(((r.top+r.height/2)-vh/2)/(vh/2+r.height/2),-1,1);
        img.style.setProperty('--zs',(1.02+(1-Math.abs(p))*.11).toFixed(3));
      });
    };
    window.addEventListener('scroll',function(){if(!zt){zt=true;raf(zp)}},{passive:true});window.addEventListener('resize',zp);zp();
  }
})();
