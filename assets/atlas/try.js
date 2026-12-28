(() => {
  'use strict';
  const links = Array.from(document.querySelectorAll('a.rig-try[data-game]'));
  if (!links.length || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const root = document.documentElement;
  const panel = document.createElement('dialog');
  panel.className = 'rig-theater';
  panel.setAttribute('aria-labelledby','try-title');
  panel.innerHTML = '<header class="try-bar"><strong id="try-title"></strong><button autofocus type="button">返回作品集 <span aria-hidden="true">×</span></button></header>';
  document.body.append(panel);
  const close = panel.querySelector('button');
  const title = panel.querySelector('strong');
  let active, frame, position, lastFocus, padding, closing = false;
  // A cover and its in-article launcher can both open the same trial.
  const matchesHash = link => location.hash === '#play-' + link.dataset.game;
  const fromHash = () => active && matchesHash(active) ? active : links.find(matchesHash);
  function launch(link, direct) {
    if (panel.open || !link) return;
    active = link;
    lastFocus = direct ? null : link;
    position = {top:window.scrollY,left:window.scrollX,behavior:'instant'};
    if (direct) {
      const card=link.closest('[data-project]') || link;
      position.top=Math.max(0,card.getBoundingClientRect().top + scrollY - 68);
    }
    title.textContent = link.dataset.caption;
    const gap = innerWidth - root.clientWidth;
    padding = root.style.paddingRight;
    if (gap > 0) root.style.paddingRight = gap+'px';
    root.classList.add('rig-playing');
    frame = document.createElement('iframe');
    frame.title = link.dataset.caption + '简化试玩';
    frame.allow='fullscreen \'none\'; autoplay \'none\'';
    frame.addEventListener('load', () => {
      if (!frame || !frame.contentDocument) return;
      const doc=frame.contentDocument;
      doc.documentElement.style.overscrollBehavior='contain';
      doc.addEventListener('keydown', e => {
        if (e.key==='Escape' && !e.defaultPrevented) { e.preventDefault(); exit(); }
      });
    });
    frame.src = link.href;
    panel.append(frame);
    panel.showModal();
    close.focus({preventScroll:true});
  }
  function teardown() {
    if (!active) return;
    const target=lastFocus;
    active=null; closing=false;
    if (panel.open) panel.close();
    frame.remove();
    frame=null;
    root.classList.remove('rig-playing');
    root.style.paddingRight=padding;
    const destination=position;
    scrollTo(destination);
    // A history traversal may restore focus to the old hash after popstate.
    requestAnimationFrame(()=>{
      if(active || !target?.isConnected)return;
      target.focus({preventScroll:true});
      scrollTo(destination);
    });
  }
  function exit() {
    if (!active || closing) return;
    if (history.state?.rigTrial && fromHash()===active) {
      closing=true;
      history.back();
    } else {
      if(fromHash()) history.replaceState(history.state,'',location.pathname+location.search);
      teardown();
    }
  }
  function sync() {
    const link=fromHash();
    if (active && link!==active) teardown();
    if (link && !active) launch(link,!history.state?.rigTrial);
  }
  panel.addEventListener('cancel',event=>{event.preventDefault();exit()});
  panel.addEventListener('close',()=>{if(!panel.open) teardown()});
  close.addEventListener('click',exit);
  links.forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if(active)return;
      history.pushState({rigTrial:true},'','#play-'+link.dataset.game);
      launch(link,false);
    });
  });
  window.addEventListener('popstate',sync);
  window.addEventListener('hashchange',sync);
  window.addEventListener('pagehide',teardown);
  window.addEventListener('pageshow',sync);
  sync();
})();
