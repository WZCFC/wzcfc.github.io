// A grouping of recorded inputs, not a simulation of crafting.
(() => {
  const box = document.querySelector('#old-inputs');
  if (!box) return;
  const choices = [...box.querySelectorAll('[data-filter]')];
  const cells = [...box.querySelectorAll('[data-bin]')];
  function show(filter) {
    for (const el of choices) {
      const active = el.dataset.filter === filter;
      el.setAttribute('aria-pressed', String(active));
      document.getElementById(el.getAttribute('aria-controls')).hidden = !active;
    }
    for (const cell of cells) cell.classList.toggle('lab-dim', cell.dataset.bin !== filter);
  }
  for (const el of choices) el.addEventListener('click', () => show(el.dataset.filter));
  show('enough');
})();
