// New artwork stays inside the three existing plates. Native links and scrolling own all input.
(() => {
  'use strict';
  const root=document.documentElement;
  const plate=document.querySelector('.plate-projects, .plate-research, .plate-field');
  if(!plate)return;
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const mouse=matchMedia('(hover: hover) and (pointer: fine)');
  const svgNS='http://www.w3.org/2000/svg';
  const painting=(target,cls,box,content)=>{
    const svg=document.createElementNS(svgNS,'svg');
    svg.setAttribute('viewBox',box);
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','section-art '+cls);
    svg.innerHTML=content;
    target.prepend(svg);
    return svg;
  };
  const sky=plate.querySelector('.project-sky');
  const moon=plate.querySelector('.research-moon');
  const smile=plate.querySelector('.smile-moon');
  let active=true, frame=0;
  function enabled(){return active && !document.hidden && motion.matches && !root.classList.contains('rig-playing')}
  function pause(){
    cancelAnimationFrame(frame);frame=0;
    plate.style.removeProperty('--lean');
    plate.style.removeProperty('--rise');
    plate.classList.remove('art-hit');
  }
  function sync(){
    plate.classList.toggle('art-paused',!enabled());
    if(!enabled())pause();
  }
  function gesture(){
    if(!enabled() || plate.classList.contains('art-hit'))return;
    plate.classList.add('art-hit');
  }
  plate.addEventListener('animationend',event=>{
    if(['sketch-hit','lens-hit','piece-hit'].includes(event.animationName))plate.classList.remove('art-hit');
  });
  plate.addEventListener('pointerdown',e=>{
    if(e.button===0 && !e.target.closest('a'))gesture();
  },{passive:true});
  plate.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse' && performance.now()>1050)gesture();
  });
  plate.addEventListener('pointermove',e=>{
    if(!enabled() || !mouse.matches || e.pointerType!=='mouse' || frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const b=plate.getBoundingClientRect();
      if(!b.width||!b.height||!enabled())return;
      plate.style.setProperty('--lean',String(2*(e.clientX-b.left)/b.width-1));
      plate.style.setProperty('--rise',String(2*(e.clientY-b.top)/b.height-1));
    });
  },{passive:true});
  plate.addEventListener('pointerleave',()=>{
    cancelAnimationFrame(frame);frame=0;
    plate.style.removeProperty('--lean');
    plate.style.removeProperty('--rise');
  });
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;
    sync();
  }).observe(plate);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',sync);
  sync();

  if(sky){
    // project-meteors.js shuffles destinations on every pageshow. Read the live href.
    const titles={'fangcun':'方寸棋间','linquan':'林泉冒险手记','luck':'撞大运了','dream-erosion':'梦蚀',
      'devil-billiards':'恶魔台球','riff-bounce':'Riff Bounce','contral':'Contral','ninja-war':'忍宗の战'};
    const links=[...sky.querySelectorAll('.meteor')];
    const points=links.map((a,i)=>{
      a.style.setProperty('--beat',i*55+'ms');
      return ['--x','--y'].map(k=>parseFloat(a.style.getPropertyValue(k))*4);
    });
    const stars=points.map(([x,y])=>x+','+y).join(' ');
    const map=painting(sky,'route-map','0 0 400 400',
      '<polygon points="'+stars+'" pathLength="1" class="join-line"/>'+
      '<path d="M26 195A174 174 0 0 1 223 28M372 187A172 172 0 0 1 151 366" stroke-dasharray="2 7"/>'+
      '<path class="target-ray" pathLength="1"/><circle class="target-arc" r="17" stroke-dasharray="24 4 5 4"/>');
    const ray=map.querySelector('.target-ray'),arc=map.querySelector('.target-arc');
    const title=document.createElement('span');
    title.className='meteor-name';title.setAttribute('aria-hidden','true');sky.append(title);
    const name=link=>titles[new URL(link.href).pathname.split('/').pop().replace('.html','')]||'查看作品';
    let hover=null, focus=null;
    function show(){
      const link=hover||focus;
      sky.classList.toggle('targeted',!!link);
      if(!link)return;
      const [x,y]=points[links.indexOf(link)];
      arc.setAttribute('cx',x);arc.setAttribute('cy',y);
      ray.setAttribute('d','M'+x+' '+y+'L200 200');
      title.textContent=name(link)+' ↗';
    }
    function label(){
      for(const link of links){
        link.removeAttribute('title');
        link.setAttribute('aria-label','探索作品 · '+name(link));
      }
      show();
    }
    for(const link of links){
      link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=link;show()}});
      link.addEventListener('pointerleave',()=>{hover=null;show()});
      link.addEventListener('focus',()=>{if(link.matches(':focus-visible')){focus=link;show()}});
      link.addEventListener('blur',()=>{focus=null;show()});
    }
    label();window.addEventListener('pageshow',label);
  }
  if(moon){
    // A narrow flight path passes behind the planet, then in front of its near edge.
    painting(moon,'survey-back','0 0 400 400',
      '<path class="trace" pathLength="1" d="M-85 200A285 89 0 0 1 485 200"/>'+
      '<path stroke-dasharray="3 8" d="M-100 200A300 102 0 0 1 500 200"/>');
    painting(moon,'survey-front','0 0 400 400',
      '<path class="trace" pathLength="1" d="M485 200A285 89 0 0 1 -85 200"/>'+
      '<path stroke-dasharray="3 8" d="M500 200A300 102 0 0 1 -100 200"/>'+
      '<path class="scan-tail" d="M485 200A285 89 0 0 1 -85 200" pathLength="1"/>'+
      '<path class="pilot" d="M-40 239l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"/>');
  }
  if(smile){
    painting(smile,'sticker','0 0 400 400',
      '<g class="scribble"><path pathLength="1" d="M-7 206C-7 93 85 -11 203 -6C333 -2 410 81 410 193C411 295 337 394 221 406C90 419 -11 312 -11 193C-11 156 3 99 55 53"/>'+
      '<path pathLength="1" d="M300 20Q373 54 397 140M37 314Q71 381 171 408"/></g>'+
      '<path class="ink-flash" d="M27 42L-7 18L18 25L12 -8L36 22L60 0L44 42ZM378 325L413 312L399 340L430 353L390 359L392 397L368 365Z"/>'+
      '<path class="ink-star" d="M363 22l8 17 20 3-16 12 2 20-15-12-18 10 5-18-14-14 19-1Z M7 255l4 12 12 3-12 6-4 13-5-13-12-5 12-4Z"/>');
  }
  // Preserve accessible content and final values even if scripts or motion are disabled.
  const audit=document.querySelector('.recipe-audit');
  if(audit && 'IntersectionObserver' in window && motion.matches){
    const reveal=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      reveal.disconnect();
      if(motion.matches)audit.classList.add('audit-drawn');
    },{threshold:.33});
    reveal.observe(audit);
  }
})();
