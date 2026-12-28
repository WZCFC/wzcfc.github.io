(() => {
  const notice = document.querySelector('.rig-pending');
  if (!notice) return;
  let pending;
  function clear() {
    window.clearTimeout(pending);
    notice.hidden = true;
    notice.textContent = '';
  }
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', clear);
  // Some embedded browsers expose pagereveal but skip the snapshot for this navigation.
  const timing = performance.getEntriesByType('navigation')[0];
  const root = document.documentElement;
  const local = url => url && new URL(url,location.href).origin === location.origin;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finish = () => root.classList.remove('rig-entering');
  function sweep() {
    if (reduce.matches || root.classList.contains('rig-playing') || document.hidden) return;
    root.classList.add('rig-entering');
  }
  for (const name of ['animationend','animationcancel']) {
    root.addEventListener(name, event => {
      if (event.target === root && event.animationName === 'rig-sweep') finish();
    });
  }
  window.addEventListener('pagehide', finish);
  function enter(event) {
    const from = window.navigation?.activation?.from?.url;
    if (timing?.type === 'reload' || !local(from || document.referrer)) return;
    if (!event?.viewTransition) sweep();
    else event.viewTransition.ready.catch(sweep);
  }
  if ('onpagereveal' in window) window.addEventListener('pagereveal', enter, {once:true});
  else if (timing?.type === 'navigate') enter();

  // On a chapter jump keep the browser's anchor and sticky header in charge.
  // Mark the destination itself. A link to a particular section still has a first visit.
  const arrivals = new WeakMap();
  function accent(el,frames,delay=0) {
    if (!el?.animate || reduce.matches || root.classList.contains('rig-playing')) return;
    arrivals.get(el)?.cancel();
    const animation=el.animate(frames,{duration:440,delay,easing:'cubic-bezier(.22,.78,.23,1)',fill:'backwards'});
    arrivals.set(el, animation);
  }
  function arrive(el) {
    const header=el.matches('h2,h3') ? el : el.querySelector('h2,h3');
    const tag=el.querySelector('.d-tag span,.jr-intro b,.section-head>a');
    if (header && !header.closest('details:not([open])')) {
      accent(header,[{translate:'-10px 0',opacity:.58},{translate:'0 0',opacity:1}],45);
    }
    if(tag) accent(tag,[{scale:'.76',rotate:'-9deg'},{scale:'1.09',rotate:'2deg',offset:.6},{scale:'1',rotate:'0deg'}]);
    const art=el.querySelector('.lab-illustration img,.guide-lecture img,.rs-stop svg');
    if(art) accent(art,[{clipPath:'polygon(0 0,32% 0,16% 100%,0 100%)',scale:'1.045'},
      {clipPath:'polygon(0 0,118% 0,100% 100%,0 100%)',scale:'1'}]);
  }
  if('IntersectionObserver' in window && !reduce.matches) {
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        observer.unobserve(target);
        arrive(target);
      }
    },{rootMargin:'0px 0px -9% 0px'});
    document.querySelectorAll('.d-side,.jr-intro,.lab-feature,.skill-text>h2,.rs-active>h2,.rs-page main article>h2,.recipe-audit').forEach(el=>observer.observe(el));
    window.addEventListener('hashchange',()=>{
      const section=document.querySelector('main :target');
      if(section?.matches('.shelf,.jr-part,.d-scene,.lab-feature,section.wrap,.guide-research')) {
        const landing=section.querySelector('.jr-intro,.d-side,.lab-feature') || section;
        observer.unobserve(landing);
        arrive(landing);
      }
    });
  }
  const navigation = window.navigation;
  if (navigation) {
    navigation.addEventListener('navigate', event => {
      clear();
      const target = new URL(event.destination.url);
      if (event.destination.sameDocument || event.hashChange || event.downloadRequest != null ||
          event.navigationType !== 'push' || target.origin !== location.origin ||
          !(/\.html$/.test(target.pathname) || target.pathname.endsWith('/'))) return;
      pending = window.setTimeout(() => {
        notice.hidden = false;
        notice.textContent = '正在打开下一页…';
      }, 220);
      event.signal.addEventListener('abort', clear, { once: true });
    });
    navigation.addEventListener('navigateerror', clear);
    navigation.addEventListener('navigatesuccess', clear);
  }
})();
