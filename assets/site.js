/* Swastha Tiffins — shared site behaviour: header, mobile menu, reveal on scroll, open hours, video */
(function(){
  var d=document,root=d.documentElement;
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
  d.querySelectorAll('[data-status]').forEach(function(el){
    try{
      var m=ist(),open=m>=300&&m<720,t=el.querySelector('span');
      el.classList.toggle('closed',!open);
      if(t)t.textContent=open?'Open now · until 12:00 PM':(m<300?'Opens today at 5:00 AM':'Closed · opens tomorrow 5:00 AM');
    }catch(e){}
  });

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

/* v4.5 animated unlimited showcase (3D carousel) */
(function(){
function swPop(el,items){
  if(!el||!items.length)return;
  var L=items.length,k=0,cards=[];
  el.innerHTML='';
  items.forEach(function(it,i){var c=document.createElement('div');c.className='cf';var im=new Image();im.alt=it[0];im.decoding='async';if(i<4)im.src=it[1];else im.setAttribute('data-s',it[1]);c.appendChild(im);c.addEventListener('click',function(){k=i;lay()});el.appendChild(c);cards.push(c)});
  var nm=document.createElement('div');nm.className='nm';el.appendChild(nm);
  var dt=document.createElement('div');dt.className='dots';el.appendChild(dt);
  function lay(){
    var w=el.clientWidth,step=Math.min(w*.26,170);
    cards.forEach(function(c,i){
      var d=((i-k+L/2)%L+L)%L-L/2,a=Math.abs(d);
      var im=c.firstChild;if(a<=3&&im.getAttribute('data-s')){im.src=im.getAttribute('data-s');im.removeAttribute('data-s')}
      c.classList.toggle('act',d===0);
      c.style.opacity=a>2.6?0:1;c.style.pointerEvents=a>2.6?'none':'auto';
      c.style.zIndex=10-Math.round(a);
      c.style.filter=d===0?'none':'brightness('+(0.62-0.08*a)+') saturate(.9)';
      c.style.transform='translate(-50%,-50%) translateX('+(d*step)+'px) translateZ('+(-a*90)+'px) rotateY('+(-d*30)+'deg) scale('+(1-a*.1)+')';
    });
    var cur=items[k%L];nm.innerHTML='<span>'+cur[0]+'</span>';dt.textContent=(k+1)+' / '+L;
  }
  lay();window.addEventListener('resize',lay);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var t=setInterval(function(){if(!document.hidden){k=(k+1)%L;lay()}},2600);
}
var g=document.getElementById('popGrid');if(g)swPop(g,[["Idly", "assets/img/dish/idli.jpg"], ["Sambar Idly", "assets/img/dish/sid.jpg"], ["Ghee Karam Idly", "assets/img/dish/gki.jpg"], ["Special Idly", "assets/img/dish/spi.jpg"], ["Vada", "assets/img/dish/vada.jpg"], ["Sambar Vada", "assets/img/dish/sv.jpg"], ["Poori", "assets/img/dish/poori.jpg"], ["Punugulu", "assets/img/dish/pun.jpg"], ["Bajji", "assets/img/dish/bajji.jpg"], ["Upma", "assets/img/dish/upma.jpg"], ["Plain Dosa", "assets/img/dish/pd.jpg"], ["Onion Dosa", "assets/img/dish/od.jpg"], ["Masala Dosa", "assets/img/dish/md.jpg"], ["Rava Dosa", "assets/img/dish/rd.jpg"], ["Ghee Karam Dosa", "assets/img/dish/gkdo.jpg"], ["Upma Dosa", "assets/img/dish/upd.jpg"], ["Uttapam", "assets/img/dish/utt.jpg"], ["Egg Dosa", "assets/img/dish/gkd.jpg"], ["Pesarattu", "assets/img/dish/pes.jpg"], ["Onion Pesarattu", "assets/img/dish/opes.jpg"], ["Upma Pesarattu", "assets/img/dish/upes.jpg"], ["Ragi Dosa", "assets/img/dish/ragd.jpg"], ["Onion Ragi Dosa", "assets/img/dish/ragd.jpg"], ["Upma Ragi Dosa", "assets/img/dish/ragd.jpg"]])})();
