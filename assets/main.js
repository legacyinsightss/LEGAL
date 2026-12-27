(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header=document.querySelector('.site-header'), callbar=document.querySelector('.callbar'), totop=document.querySelector('.totop');

  // Header solidifies on scroll; call bar + back-to-top appear after the hero
  function onScroll(){
    var y=window.scrollY;
    if(header) header.classList.toggle('scrolled', y>40 || document.body.classList.contains('nav-lock'));
    if(callbar) callbar.classList.toggle('show', y>window.innerHeight*0.5);
    if(totop) totop.classList.toggle('show', y>window.innerHeight*1.2);
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  if(totop) totop.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});});

  // Mobile navigation (full-screen, circular reveal)
  var btn=document.querySelector('.menu-btn'), nav=document.getElementById('site-nav');
  function setNav(open){
    btn.setAttribute('aria-expanded',String(open)); nav.classList.toggle('open',open);
    document.body.classList.toggle('nav-lock',open); onScroll();
  }
  if(btn&&nav){
    btn.addEventListener('click',function(){setNav(btn.getAttribute('aria-expanded')!=='true');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setNav(false);btn.focus();}});
    nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){if(nav.classList.contains('open'))setNav(false);});});
    window.addEventListener('resize',function(){if(window.innerWidth>980&&nav.classList.contains('open'))setNav(false);});
  }

  // Reveal on scroll + count-up
  function countUp(el){
    var end=parseFloat(el.dataset.count), dec=(el.dataset.count.split('.')[1]||'').length, pre=el.dataset.pre||'', suf=el.dataset.suf||'';
    if(reduce){el.textContent=pre+end.toFixed(dec)+suf;return;}
    var t0=null,d=1800;
    function step(t){ if(!t0)t0=t; var p=Math.min((t-t0)/d,1), e=1-Math.pow(1-p,3);
      el.textContent=pre+(end*e).toFixed(dec)+suf; if(p<1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var targets=document.querySelectorAll('.reveal,[data-count]');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(!en.isIntersecting) return;
        var el=en.target; if(el.dataset.count) countUp(el); else el.classList.add('in'); io.unobserve(el); });
    },{threshold:.15,rootMargin:'0px 0px -40px 0px'});
    targets.forEach(function(el){io.observe(el);});
  } else targets.forEach(function(el){ if(el.dataset.count) countUp(el); else el.classList.add('in'); });

  // Testimonial slider
  document.querySelectorAll('.slider').forEach(function(s){
    var slides=s.querySelectorAll('.slide'), dots=s.querySelectorAll('.dot'), i=0, timer;
    function go(n){ i=(n+slides.length)%slides.length;
      slides.forEach(function(el,k){el.classList.toggle('on',k===i);el.setAttribute('aria-hidden',k!==i);});
      dots.forEach(function(d,k){d.classList.remove('on');void d.offsetWidth;d.classList.toggle('on',k===i);d.setAttribute('aria-current',k===i);});
      restart(); }
    function restart(){clearInterval(timer); if(!reduce) timer=setInterval(function(){if(!s.classList.contains('paused'))go(i+1);},7000);}
    dots.forEach(function(d,k){d.addEventListener('click',function(){go(k);});});
    var prev=s.querySelector('.prev'), next=s.querySelector('.next');
    if(prev) prev.addEventListener('click',function(){go(i-1);});
    if(next) next.addEventListener('click',function(){go(i+1);});
    s.addEventListener('mouseenter',function(){s.classList.add('paused');});
    s.addEventListener('mouseleave',function(){s.classList.remove('paused');});
    s.addEventListener('focusin',function(){s.classList.add('paused');});
    s.addEventListener('focusout',function(){s.classList.remove('paused');});
    var x0=null; s.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
    s.addEventListener('touchend',function(e){ if(x0===null)return; var dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>40) go(i+(dx<0?1:-1)); x0=null; });
    go(0);
  });

  // Practice page: highlight current section in side menu
  var toc=document.querySelectorAll('.pa-toc a');
  if(toc.length&&'IntersectionObserver' in window){
    var so=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){
      toc.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id);}); }});},{rootMargin:'-40% 0px -55% 0px'});
    document.querySelectorAll('.pa').forEach(function(p){so.observe(p);});
  }

  // Consultation forms
  document.querySelectorAll('form[data-intake]').forEach(function(form){
    form.addEventListener('submit',function(e){
      e.preventDefault(); var ok=true, first=null;
      form.querySelectorAll('[required]').forEach(function(el){
        var f=el.closest('.field'), v=el.value.trim();
        var bad=!v||(el.type==='email'&&!/^\S+@\S+\.\S+$/.test(v))||(el.type==='tel'&&v.replace(/\D/g,'').length<10);
        if(f){f.classList.remove('invalid');void f.offsetWidth;f.classList.toggle('invalid',bad);}
        el.setAttribute('aria-invalid',bad?'true':'false'); if(bad){ok=false;if(!first)first=el;}
      });
      if(!ok){first.focus();return;}
      var msg=form.querySelector('.form-ok'), name=(form.querySelector('[name=name]')||{}).value||'';
      msg.textContent='Request received'+(name?', '+name.split(' ')[0]:'')+'. An attorney will call you within one business day. For an urgent matter, call (800) 555-0142.';
      msg.classList.add('show'); form.reset(); msg.focus();
    });
    form.querySelectorAll('input,select,textarea').forEach(function(el){
      el.addEventListener('input',function(){var f=el.closest('.field');if(f)f.classList.remove('invalid');});
    });
  });

  var yr=document.getElementById('year'); if(yr) yr.textContent=new Date().getFullYear();
})();
