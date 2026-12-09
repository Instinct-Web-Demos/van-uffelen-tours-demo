(function(){
 var d=document,h=d.documentElement,L=['fr','en','ar'];
 function setLang(l){ if(L.indexOf(l)<0)l='fr'; h.lang=l; h.dir=l==='ar'?'rtl':'ltr'; try{localStorage.setItem('bhr-lang',l)}catch(e){}
  d.querySelectorAll('.langs button').forEach(function(b){b.classList.toggle('on',b.dataset.lang===l)});
  d.querySelectorAll('#ftype option').forEach(function(o){var t=o.dataset[l];if(t)o.textContent=t;});}
 var s='en'; try{s=localStorage.getItem('bhr-lang')||'fr'}catch(e){} var q=(location.search.match(/lang=(fr|en|ar)/)||[])[1]; if(q)s=q;
 setLang(s);
 d.querySelectorAll('.langs button').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.lang)})});
 var mb=d.querySelector('.menu-btn'); if(mb){mb.addEventListener('click',function(){var o=h.classList.toggle('nav-open');mb.setAttribute('aria-expanded',o)}); d.querySelectorAll('.links a').forEach(function(a){a.addEventListener('click',function(){h.classList.remove('nav-open')})});}
 var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 var els=d.querySelectorAll('.card,.qcard,.cols3>div,.grid6 figure,.pagehead,.endcard,.callout');
 els.forEach(function(e){e.classList.add('rv')});
 if('IntersectionObserver' in window && !rm){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});els.forEach(function(e){io.observe(e)})}
 else els.forEach(function(e){e.classList.add('in')});
 setTimeout(function(){els.forEach(function(e){e.classList.add('in')})},2500);
})();
