// Filter the original articles in place so local anchors, H5 notes and asset links stay intact.
(() => {
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  for (const guide of document.querySelectorAll('[data-guide]')) {
    const rail = guide.querySelector('.guide-rail');
    const buttons = [...guide.querySelectorAll('[data-guide-pick]')];
    const panels = [...guide.querySelectorAll('[data-guide-panel]')];
    const status = rail?.querySelector('.guide-count');
    if (!buttons.length || !panels.length || !status) continue;
    const fallback = guide.querySelector('.rig-jumps,.section-rail');
    const activePanel = () => {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const item = id && document.getElementById(id);
      if (item) return panels.find(p => p.contains(item));
    };
    const isField = guide.dataset.guide === 'career';
    const transition = new Set();
    function show(key, animate = false) {
      if (guide.dataset.guideActive === key || !buttons.some(b => b.dataset.guidePick === key)) return;
      for (const anim of transition) anim.cancel();
      transition.clear();
      const from = buttons.findIndex(button => button.ariaPressed === 'true');
      const to = buttons.findIndex(button => button.dataset.guidePick === key);
      const all = key === 'all';
      const draw = animate && motion.matches && !document.documentElement.classList.contains('rig-playing');
      guide.dataset.guideActive = key;
      buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i === to)));
      const chosen = panels.find(item => item.dataset.guidePanel === key);
      const current = panels.indexOf(chosen) + 1;
      const step = n => String(n).padStart(2,'0');
      const currentTitle = chosen?.querySelector('h2, h3')?.textContent || '';
      status.textContent = all ? '共 ' + panels.length + (isField ? ' 段经历' : ' 个案例') : step(current) + ' / ' + step(panels.length);
      status.setAttribute('aria-label', all ? status.textContent : currentTitle + '，第 ' + current + ' 项，共 ' + panels.length + ' 项');
      panels.forEach((panel,i) => {
        panel.hidden = !all && panel !== chosen;
        if (!draw || panel.hidden || !panel.animate) return;
        const signal = panel.querySelector('.screen-link,.lab-illustration,.guide-lecture,.recipe-strip,.guide-team,.guide-gcores,.guide-event');
        const offset = (to < from ? -1 : 1) * 12;
        const anim = panel.animate([
          { opacity:.55, translate:all ? '0 8px' : offset + 'px 0' },
          { opacity:1, translate:'0 0' }
        ], {duration:235, delay:all ? 40*i : 0, easing:'cubic-bezier(.2,.78,.26,1)', fill:'backwards'});
        transition.add(anim);
        if (signal) transition.add(signal.animate([
          { clipPath:to < from ? 'inset(0 0 0 17%)' : 'inset(0 17% 0 0)' },
          { clipPath:'inset(0)' }
        ], {duration:275,easing:'cubic-bezier(.19,.8,.29,1)'}));
      });
    }
    function revealHash() {
      const panel = activePanel();
      if (panel && (panel.hidden || isField)) {
        show(panel.dataset.guidePanel);
        const requested = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        requested?.scrollIntoView({block:'start'});
      } else if (location.hash === '#original-design' && guide.dataset.guide === 'research') {
        show(guide.dataset.guideStart);
      }
    }
    function select(btn) {
      const key = btn.dataset.guidePick;
      if (key === guide.dataset.guideActive) return;
      const hashPanel = activePanel();
      show(key, true);
      // A stale link to a hidden panel must never interfere with the next same-page visit.
      if (hashPanel?.hidden) {
        const url = new URL(location.href);
        url.hash = isField ? key : guide.id;
        history.replaceState(history.state,'',url);
      }
      if (isField && rail.getBoundingClientRect().top <= 1) guide.scrollIntoView({block:'start'});
    }
    buttons.forEach((b,i) => {
      b.addEventListener('click',() => select(b));
      b.addEventListener('keydown',event => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        const next = {ArrowRight:(i+1)%buttons.length, ArrowLeft:(i+buttons.length-1)%buttons.length,
          Home:0, End:buttons.length-1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        buttons[next].focus({preventScroll:true});
        select(buttons[next]);
      });
    });
    window.addEventListener('hashchange',revealHash);
    guide.addEventListener('beforematch',e => {
      const panel = panels.find(p=>p.contains(e.target));
      if (panel) show(panel.dataset.guidePanel);
    });
    const initial = activePanel();
    if (fallback) fallback.hidden = true;
    rail.hidden = false;
    show(initial?.dataset.guidePanel || guide.dataset.guideStart);
  }
})();
