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

/* v4.2 animated unlimited showcase */
(function(){
function swPop(el,items,n,gap){
  if(!el||!items.length)return;
  items.forEach(function(i){var p=new Image();p.src=i[1]});
  el.innerHTML='<div class="sl"><img alt=""></div><div class="sl"><img alt=""></div><span class="tag"></span><div class="mq"><div>'+items.concat(items).map(function(i){return '<img src="'+i[1]+'" alt="" loading="lazy">'}).join('')+'</div></div>';
  var sl=el.querySelectorAll('.sl'),tag=el.querySelector('.tag'),k=0,cur=0;
  function show(){var it=items[k%items.length],s=sl[cur],o=sl[1-cur],im=s.firstChild;
    im.src=it[1];im.alt=it[0];s.style.setProperty('--kb','swKB'+(k%3));
    s.classList.remove('on');void s.offsetWidth;s.classList.add('on');o.classList.remove('on');
    tag.textContent=it[0].replace(/ \(\d\)/,'');tag.classList.remove('in');void tag.offsetWidth;tag.classList.add('in');
    cur=1-cur;k++}
  show();
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  setInterval(function(){if(!document.hidden)show()},3200);
}
var g=document.getElementById('popGrid');if(g)swPop(g,[["Idly", "assets/img/dish/idli.jpg"], ["Sambar Idly", "assets/img/dish/sid.jpg"], ["Ghee Karam Idly", "assets/img/dish/gki.jpg"], ["Special Idly", "assets/img/dish/spi.jpg"], ["Vada", "assets/img/dish/vada.jpg"], ["Sambar Vada", "assets/img/dish/sv.jpg"], ["Poori", "assets/img/dish/poori.jpg"], ["Punugulu", "assets/img/dish/pun.jpg"], ["Bajji", "assets/img/dish/bajji.jpg"], ["Upma", "assets/img/dish/upma.jpg"], ["Plain Dosa", "assets/img/dish/pd.jpg"], ["Onion Dosa", "assets/img/dish/od.jpg"], ["Masala Dosa", "assets/img/dish/md.jpg"], ["Rava Dosa", "assets/img/dish/rd.jpg"], ["Ghee Karam Dosa", "assets/img/dish/gkdo.jpg"], ["Upma Dosa", "assets/img/dish/upd.jpg"], ["Uttapam", "assets/img/dish/utt.jpg"], ["Egg Dosa", "assets/img/dish/gkd.jpg"], ["Pesarattu", "assets/img/dish/pes.jpg"], ["Onion Pesarattu", "assets/img/dish/opes.jpg"], ["Upma Pesarattu", "assets/img/dish/upes.jpg"], ["Ragi Dosa", "assets/img/dish/ragd.jpg"], ["Onion Ragi Dosa", "assets/img/dish/ragd.jpg"], ["Upma Ragi Dosa", "assets/img/dish/ragd.jpg"]],6,1000)})();
