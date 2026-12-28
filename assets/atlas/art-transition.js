// Register before the first pagereveal, including when the destination is still loading.
(() => {
  const motion=matchMedia('(prefers-reduced-motion:no-preference)');
  const playing=()=>document.documentElement.classList.contains('rig-playing');
  // Only the selected image moves between the catalogue and a chapter.
  // Do not intercept links, change browser history, or move off-screen artwork.
  const baseName = url => url ? (new URL(url,location.href).pathname.split('/').pop()||'index.html') : '';
  function artFor(other){
    if(!other||new URL(other,location.href).origin!==location.origin)return;
    const target=baseName(other);
    const projects=[...document.querySelectorAll("article[data-project]")];
    if(projects.length) return projects.find(el=>el.dataset.project+'.html'===target)?.querySelector('.screen-link img');
    if(!['projects.html','index.html'].includes(target))return;
    if(['fangcun.html','linquan.html','luck.html'].includes(baseName(location.href)))return document.querySelector('.chapter-visual img');
  }
  function connect(event,other){
    if(!event.viewTransition||!motion.matches||playing())return;
    const art=artFor(other);
    if(!art)return;
    const bounds=art.getBoundingClientRect();
    if(bounds.height===0 || bounds.bottom<24 || bounds.top>innerHeight-24)return;
    art.style.viewTransitionName='atlas-art';
    const clear=()=>art.style.removeProperty('view-transition-name');
    event.viewTransition.finished.then(clear,clear);
  }
  window.addEventListener('pageswap',e=>connect(e,e.activation?.entry?.url));
  window.addEventListener('pagereveal',e=>connect(e,window.navigation?.activation?.from?.url));

})();
