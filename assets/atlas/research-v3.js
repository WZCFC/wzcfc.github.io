// Keep the comparisons usable without scripting. A change replaces one view; it never queues playback.
(() => {
  document.querySelectorAll('[data-study]').forEach(root => {
    const picks = [...root.querySelectorAll('[data-pick]')];
    const frames = [...root.querySelectorAll('[data-frame]')];
    if (!picks.length || picks.length !== frames.length) return;
    const adjacent = root.nextElementSibling;
    const recipes = adjacent?.matches('.policy-cards, .outcomes') ? [...adjacent.children] : [];
    const select = index => {
      picks.forEach((pick, i) => {
        pick.setAttribute('aria-pressed', String(i === index));
        frames[i].hidden = i !== index;
        recipes[i]?.classList.toggle('rs-current', i === index);
      });
      root.dataset.choice = index;
    };
    select(Math.max(0, picks.findIndex(pick => pick.getAttribute('aria-pressed') === 'true')));
    root.classList.add('rs-active');
    picks.forEach((pick, index) => {
      pick.addEventListener('click', () => select(index));
      pick.addEventListener('keydown', event => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: picks.length - 1 }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        const next = (to + picks.length) % picks.length;
        select(next);
        picks[next].focus({preventScroll:true});
      });
    });
  });

  const links = [...document.querySelectorAll('.rs-guide a')];
  if (!links.length) return;
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  let current = -1, pending = false;
  function update() {
    pending = false;
    let active = 0;
    targets.forEach((node, i) => {
      if (node && node.getBoundingClientRect().top <= Math.min(145, innerHeight * .26)) active = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = links.length - 1;
    if (active !== current) {
      links[current]?.removeAttribute('aria-current');
      current = active;
      links[current].setAttribute('aria-current', 'location');
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  update();
})();
