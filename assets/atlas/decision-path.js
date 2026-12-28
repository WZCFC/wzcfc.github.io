// Old deep links can reach notes inside more than one source panel.
(() => {
  function revealSource() {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target?.closest('.decision-body')) return;
    let changed = false;
    for (let item = target; item; item = item.parentElement) {
      if (item.tagName === 'DETAILS' && !item.open) {
        item.open = true;
        changed = true;
      }
    }
    if (changed) target.scrollIntoView({block:'start'});
  }
  revealSource();
  window.addEventListener('hashchange', revealSource);
})();
