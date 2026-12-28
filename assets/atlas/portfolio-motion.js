(() => {
  'use strict';
  const html = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const plate = document.querySelector('.plate-index');
  const projects = [...document.querySelectorAll('article[data-project]')];
  const playing = () => html.classList.contains('rig-playing');
  const reader = document.querySelector('body.reading-page:not(.resume-page)');
  const bar = reader && document.createElement('div');
  if (bar) {
    bar.className='rig-reader-line';
    bar.setAttribute('aria-hidden','true');
    reader.append(bar);
  }
  const marks = {
    fangcun:'<path d="M1 1H9V9H1ZM11 1H19V9H11ZM1 11H9V19H1Z"/><path fill="none" stroke="currentColor" d="M12 12H18V18H12Z"/>',
    linquan:'<path d="M1 3L10 0L19 3V10Q18 16 10 20Q2 16 1 10Z"/><path fill="#e8fa54" d="M10 3L16 5V10Q15 14 10 17Z"/>',
    luck:'<circle cx="14" cy="6" r="5"/><path fill="none" stroke="currentColor" stroke-width="2" d="M2 13L8 7M2 19L10 11M8 19L13 14"/>'
  };
  const names={fangcun:'补线与堵路',linquan:'举盾接应',luck:'深井弹珠机'};
  for(const card of projects){
    const id=card.dataset.project;
    const image=card.querySelector('.screen-link');
    if (!marks[id] || !image) continue;
    const tag=document.createElement('span');
    tag.className='rig-art-tag';
    tag.setAttribute('aria-hidden','true');
    tag.innerHTML='<svg viewBox="0 0 20 20" fill="currentColor">'+marks[id]+'</svg>'+names[id];
    image.append(tag);
  }
  if(!location.hash && performance.getEntriesByType('navigation')[0]?.type!=='back_forward')html.classList.add('rig-land');
  const stage=document.querySelector('.cover-index');
  function addDepth(surface,target,amountX,amountY,propX,propY){
    if(!surface || !target) return;
    let pending=0;
    const reset=()=>{
      cancelAnimationFrame(pending);
      target.style.removeProperty(propX); target.style.removeProperty(propY);
      if(surface===target){target.style.removeProperty("--pitch");target.style.removeProperty("--yaw")}
    };
    surface.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||!motion.matches||!fine.matches||playing())return;
      cancelAnimationFrame(pending);
      pending=requestAnimationFrame(()=>{
        if(playing() || document.hidden)return;
        const rect=surface.getBoundingClientRect();
        if(surface===target){
          target.style.setProperty('--pitch',((.5-(e.clientY-rect.top)/rect.height)*4)+'deg');
          target.style.setProperty('--yaw',(((e.clientX-rect.left)/rect.width-.5)*5)+'deg');
        }
        target.style.setProperty(propX,((e.clientX-rect.left)/rect.width-.5)*amountX+'px');
        target.style.setProperty(propY,((e.clientY-rect.top)/rect.height-.5)*amountY+'px');
      });
    },{passive:true});
    surface.addEventListener('pointerleave',reset);
    motion.addEventListener('change',reset);
  }
  addDepth(stage,plate,21,15,'--rig-mx','--rig-my');
  projects.forEach(card=>addDepth(card,card,-12,-7,'--art-x','--art-y'));

  // Transform only a few large surfaces, and only for their first appearance.
  const candidates = document.querySelectorAll('.dir,.rig-pick,.case-card,.rig-related,.nc-pair>figure:not(.story-figure),.project-row,.research-step,.grouped>aside,.reading .fc-chapter>h2,.reading .fc-options>div,.reading .fc-test,.reading .story-figure,.section-head');
  if('IntersectionObserver' in window && motion.matches){
    const once = new IntersectionObserver(items=>{
      let i=0;
      for(const item of items){
        if(!item.isIntersecting)continue;
        once.unobserve(item.target);
        if(!motion.matches || playing() || item.target.matches(':focus-within') || item.boundingClientRect.top<30)continue;
        const el=item.target;
        el.style.setProperty('--arrival',Math.min(i++,3)*60+'ms');
        el.classList.add('rig-lift');
        el.addEventListener('animationend',function done(event){
          if(event.target!==el || event.animationName!=='atlas-lift')return;
          el.classList.remove('rig-lift');
          el.removeEventListener('animationend',done);
        });
      }
    },{threshold:.08,rootMargin:'0px 0px -3% 0px'});
    candidates.forEach(el=>once.observe(el));
  }
  let scrollFrame=0;
  const update=()=>{
    scrollFrame=0;
    if(!motion.matches || playing() || document.hidden) return;
    if(plate)plate.style.setProperty('--rig-y',Math.min(1,Math.max(0,scrollY/460))*16+'px');
    if(bar)bar.style.setProperty('--read-through',Math.min(1,Math.max(0,scrollY/Math.max(1,html.scrollHeight-innerHeight))));
  };
  function queue(){if(!scrollFrame)scrollFrame=requestAnimationFrame(update)}
  if(plate || bar){
    for(const name of ['scroll','resize','pageshow','load'])window.addEventListener(name,queue,{passive:true});
    motion.addEventListener('change',()=>{plate?.style.removeProperty('--rig-y');queue()});
    queue();
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)html.classList.remove('rig-land')});

  // Project the pointer onto a sparse, spring-loaded grid. Draw only while
  // a spring, the opening wave or a user-triggered ripple is still moving.
  function orbitField(surface) {
    const moon = surface.querySelector('.o1');
    const art = surface.querySelector('.subject');
    if(!moon || !art || !('ResizeObserver' in window))return;
    const canvas=document.createElement('canvas');
    canvas.className='rig-field';
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    surface.insertBefore(canvas,art);
    const TAU=2*Math.PI;
    let size, dots=[], cursor, pulse, frame=0, previous=0, inView=true;
    let intro=html.classList.contains('on-entry') ? performance.now() : -Infinity;
    const visible=()=>motion.matches && inView && !document.hidden && !playing();
    const request=()=>{if(!frame && visible())frame=requestAnimationFrame(drawField)};
    function measure(){
      const w=surface.clientWidth,h=surface.clientHeight;
      if(!w || !h || !motion.matches)return;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const r=moon.offsetWidth/2, x=moon.offsetLeft+r,y=moon.offsetTop+r;
      const pitch=Math.max(17,Math.min(w,h)/15.5);
      size={w,h,r,x,y,pitch};
      dots=[];
      for(let i=0;i<w/pitch;i++)for(let j=0;j<h/pitch;j++){
        const px=(i+.55)*pitch,py=(j+.5)*pitch;
        const edge=Math.min(px,w-px,py,h-py);
        if(edge<5)continue;
        const d=Math.hypot(px-x,py-y);
        const a=Math.min(1,edge/(pitch*2.7));
        dots.push({px,py,d,a,dx:0,dy:0,vx:0,vy:0});
      }
      request();
    }
    function drawField(now){
      frame=0;
      if(!size || !visible())return;
      const {w,h,r,x,y,pitch}=size;
      const elapsed=now-intro;
      const dt=Math.max(.28,Math.min(1.6,(now-previous)/16.67));previous=now;
      const start=Math.max(0,Math.min(1,elapsed/1180));
      const wave=(1-(1-start)**2)*Math.hypot(w,h)*.87;
      const age=pulse ? Math.min(1,(now-pulse.time)/720) : 1;
      if(age>=1)pulse=null;
      let moving=start<1 || !!pulse;
      ctx.clearRect(0,0,w,h);
      const reach=Math.max(90,pitch*4.7);
      for(const dot of dots){
        const {px,py,d,a}=dot;
        const ax=cursor?cursor.x-px:0, ay=cursor?cursor.y-py:0;
        const distance=cursor?Math.hypot(ax,ay):Infinity;
        const pull=Math.max(0,1-distance/reach)**2;
        const light=Math.max(0,1-Math.abs(d-wave)/(pitch*2.8));
        let gx=ax*pull*1.28,gy=ay*pull*1.28;
        let glow=0;
        if(pulse){
          const sx=px-pulse.x,sy=py-pulse.y,n=Math.hypot(sx,sy)||1;
          const radial=(n-(1-(1-age)**2)*reach*2)/pitch;
          glow=Math.max(0,1-Math.abs(radial)/1.5)*(1-age);
          gx+=sx/n*glow*14;gy+=sy/n*glow*14;
        }
        const gain=.128*dt,drag=.59**dt;
        dot.vx=(dot.vx+(gx-dot.dx)*gain)*drag;dot.vy=(dot.vy+(gy-dot.dy)*gain)*drag;
        dot.dx+=dot.vx*dt;dot.dy+=dot.vy*dt;
        if(Math.abs(gx-dot.dx)+Math.abs(gy-dot.dy)+Math.abs(dot.vx)+Math.abs(dot.vy)>.055)moving=true;
        const tx=px+dot.dx+(px-x)/(d||1)*light*8;
        const ty=py+dot.dy+(py-y)/(d||1)*light*8;
        const sun=Math.hypot(tx-x,ty-y)<r;
        const energy=Math.min(1,pull*1.6+light*.8+glow);
        ctx.fillStyle=sun?'#213493':energy>.76?'#f2ff8c':'#d7e7ff';
        ctx.globalAlpha=a*Math.min(1,(sun ? .085 : .32)+energy*(sun ? .43 : .68))*Math.min(1,Math.max(0,(wave-d)/pitch+1));
        ctx.beginPath();ctx.arc(tx,ty,(pitch>21?1.15:.9)+energy*2.3,0,TAU);ctx.fill();
      }
      // Fine calibration marks wrap the existing chartreuse disc.
      const rim=r+Math.max(10,pitch*.56);
      ctx.lineWidth=1;
      for(let n=0;n<96;n++){
        const angle=n/96*TAU-.28;
        if((n>16 && n<26)||(n>57 && n<69))continue;
        const head=Math.abs(n/96-start);
        ctx.globalAlpha=Math.min(1,Math.max(0,(start-n/96)*28))*(n%4===0 ? .79 : .34);
        ctx.strokeStyle=n%12===0?'#f0ff64':'#dbeaff';
        const length=n%12===0?10:n%4===0?6:2.5;
        const outer=rim+length+Math.max(0,1-head*13)*8;
        const c=Math.cos(angle),s=Math.sin(angle);
        ctx.beginPath();ctx.moveTo(x+c*rim,y+s*rim);ctx.lineTo(x+c*outer,y+s*outer);ctx.stroke();
      }
      ctx.globalAlpha=1;
      if(moving)request();
    }
    function point(e){
      const rect=surface.getBoundingClientRect();
      return {x:e.clientX-rect.left,y:e.clientY-rect.top};
    }
    const leave=()=>{cursor=null;request()};
    surface.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse' || !fine.matches || !visible() || performance.now()-intro<1650)return;
      surface.classList.add('rig-polished');
    });
    surface.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||!fine.matches||!visible())return;
      cursor=point(e);request();
    },{passive:true});
    surface.addEventListener('pointerleave',leave);
    surface.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !visible())return;
      pulse={...point(e),time:performance.now()};request();
    },{passive:true});
    const sync=()=>{
      if(!visible()){
        cancelAnimationFrame(frame);frame=0;cursor=pulse=null;intro=-Infinity;
        surface.classList.add('rig-sleep');
        return;
      }
      surface.classList.remove('rig-sleep');measure();
    };
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting===inView)return;
      inView=entry.isIntersecting;sync();
    }).observe(surface);
    new ResizeObserver(measure).observe(surface);
    motion.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;cursor=pulse=null});
    window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
    return sync;
  }
  const syncField=plate && orbitField(plate);
  // Reuse the two actual elliptical paths, including their mobile scaling.
  for (const path of document.querySelectorAll('.rig-orbits .rig-stroke')) {
    const trail=path.cloneNode(false);
    trail.setAttribute('class','rig-comet');
    path.after(trail);
  }
  syncField?.();

  // Track the real section selected by navigation.js, including hash jumps.
  const rail=document.querySelector('.section-rail>div');
  if(rail){
    const slider=document.createElement('i');
    slider.className='rig-slider';slider.setAttribute('aria-hidden','true');
    rail.append(slider);
    let prior,flight,lastLeft,lastWidth;
    function place(animate){
      const selected=rail.querySelector('a[aria-current]');
      if(!selected || !motion.matches){
        flight?.cancel();rail.classList.remove('rig-tracked');prior=null;return;
      }
      const rect=selected.getBoundingClientRect(),parent=rail.getBoundingClientRect();
      if(!rect.width)return;
      const left=rect.left-parent.left, width=rect.width;
      // navigation.js may write the same aria-current on every scroll frame.
      if(prior===selected && Math.abs(lastLeft-left)<.25 && Math.abs(lastWidth-width)<.25)return;
      lastLeft=left;lastWidth=width;
      const last=prior && slider.getBoundingClientRect();
      flight?.cancel();
      slider.style.width=width+'px';
      slider.style.transform='translateX('+left+'px)';
      rail.classList.add('rig-tracked');
      if(animate && last && prior!==selected && !playing() && !document.hidden && slider.animate){
        const before=last.left-parent.left;
        const span=Math.min(44,Math.abs(left-before)*.32);
        flight=slider.animate([
          {transform:'translateX('+before+'px) scaleX('+(last.width/width)+')'},
          {transform:'translateX('+((before+left)/2-span/2)+'px) scaleX('+((width+span)/width)+')',offset:.42},
          {transform:'translateX('+left+'px) scaleX(1)'}
        ],{duration:310,easing:'cubic-bezier(.22,.74,.28,1)'});
      }
      prior=selected;
    }
    new MutationObserver(()=>place(true)).observe(rail,{subtree:true,attributes:true,attributeFilter:['aria-current']});
    if('ResizeObserver' in window)new ResizeObserver(()=>place(false)).observe(rail);
    for(const event of ['resize','pageshow'])window.addEventListener(event,()=>place(false),{passive:true});
    motion.addEventListener('change',()=>place(false));
    document.fonts?.ready.then(()=>place(false));
    place(false);
  }

  // A clipped local pulse. Never capture a pointer, intercept links or move the page.
  const pressed=new Set();
  function ink(e){
    if(!motion.matches || playing() || (e.type==='pointerdown' && e.button!==0))return;
    if(e.type==='keydown' && (e.key!=='Enter'||e.repeat))return;
    const el=e.target.closest('a.act,a.rig-try,.chapter-actions a,.section-rail a,a[data-read],a.dir,.rig-related a');
    if(!el || el.closest('dialog,[data-widget],.fc-play') || !el.animate)return;
    const box=el.getBoundingClientRect();
    const x=e.type==='keydown'?box.width/2:e.clientX-box.left;
    const y=e.type==='keydown'?box.height/2:e.clientY-box.top;
    const diameter=2*Math.hypot(Math.max(x,box.width-x),Math.max(y,box.height-y));
    const layer=document.createElement('span'), ring=document.createElement('i');
    layer.className='rig-press';layer.setAttribute('aria-hidden','true');
    ring.style.cssText='left:'+x+'px;top:'+y+'px;width:'+diameter+'px;height:'+diameter+'px';
    layer.append(ring);el.append(layer);
    const wave=ring.animate([
      {transform:'translate(-50%,-50%) scale(.025)',opacity:.88},
      {opacity:.52,offset:.42},
      {transform:'translate(-50%,-50%) scale(1)',opacity:0}
    ],{duration:460,easing:'cubic-bezier(.18,.72,.29,1)'});
    pressed.add(wave);
    wave.onfinish=wave.oncancel=()=>{layer.remove();pressed.delete(wave)};
  }
  document.addEventListener('pointerdown',ink,{passive:true});
  document.addEventListener('keydown',ink);
  const clearPress=()=>{for(const effect of pressed)effect.cancel()};
  motion.addEventListener('change',clearPress);
  window.addEventListener('pagehide',clearPress);
  let wasPlaying=playing();
  function stamp(el){
    if(!motion.matches || playing() || !el || !el.hasAttribute('data-ready'))return;
    el.classList.add('rig-receipt');
    el.addEventListener('animationend',()=>el.classList.remove('rig-receipt'),{once:true});
  }
  new MutationObserver(()=>{
    if(playing()===wasPlaying)return;
    wasPlaying=playing();clearPress();syncField?.();queue();
    if(!wasPlaying)requestAnimationFrame(()=>{
      const card=document.activeElement?.closest('[data-project]');
      stamp(card?.querySelector('[data-read]') || document.querySelector('[data-takeaway]'));
    });
  }).observe(html,{attributes:true,attributeFilter:['class']});

  // Each card carries one short line of action from its game.
  const trails={
    fangcun:'<path d="M5 30H25V11H71"/><rect x="1" y="26" width="8" height="8"/><rect x="21" y="7" width="8" height="8"/><rect x="67" y="7" width="8" height="8"/>',
    linquan:'<path d="M2 31Q32 -3 67 25"/><path d="M41 9L53 13V22Q53 30 41 36Q29 30 29 22V13Z"/><circle cx="67" cy="25" r="4"/>',
    luck:'<path d="M5 7Q17 52 32 17Q43 42 55 21L70 10"/><circle cx="5" cy="7" r="3"/><circle cx="70" cy="10" r="5"/>'
  };
  for(const card of projects){
    const art=card.querySelector('.screen-link');
    if(!art||!trails[card.dataset.project])continue;
    const trail=document.createElement('span');
    trail.className='rig-trail';trail.setAttribute('aria-hidden','true');
    trail.innerHTML='<svg viewBox="0 0 80 40" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+trails[card.dataset.project]+'</svg>';
    art.append(trail);
  }
  const chapter=document.querySelector('.chapter-visual:not(.is-mark)');
  if(chapter && ['fangcun','linquan','luck'].includes(document.body.dataset.page)){
    const dial=document.createElement('i');
    dial.className='rig-dial';dial.setAttribute('aria-hidden','true');chapter.prepend(dial);
  }
})();
