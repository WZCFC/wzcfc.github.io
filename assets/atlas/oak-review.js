// Compare two recorded inventory snapshots. With scripting off, both stay visible.
(() => {
  const view = document.querySelector('#replenish');
  if (!view) return;
  const buttons = [...view.querySelectorAll('button[aria-controls]')];
  const outputs = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (buttons.length !== 2 || outputs.some(el => !el)) return;
  function select(selected) {
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(button === selected));
      outputs[index].hidden = button !== selected;
    });
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  select(buttons[0]);
  view.dataset.ready = '';
})();
