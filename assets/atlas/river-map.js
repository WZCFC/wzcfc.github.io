// A comparison of proposed rules. No save, network requests or player tracking.
(() => {
  const lab = document.getElementById('river-lab');
  if (!lab) return;
  const tabs = [...lab.querySelectorAll('[data-policy]')];
  const mine = lab.querySelector('#mine-page');
  const save = lab.querySelector('#save-pass');
  const routes = lab.querySelectorAll('.river-line');
  const result = lab.querySelector('.river-result');
  function show(active) {
    tabs.forEach(button => button.setAttribute('aria-pressed', String(button === active)));
    const policy = active.dataset.policy;
    const recorded = mine.checked;
    const walk = policy === 'walk';
    save.disabled = walk;
    save.parentElement.hidden = walk;
    const home = !walk && !save.checked;
    const back = policy === 'back' && home;
    const outbound = back || (!walk && !home && recorded && policy !== 'bound');
    const tonight = home ? '传回家' : '划船回家';
    const tomorrow = back ? '免费折返' : outbound ? '传去矿口' : '划船去';
    let why;
    if (walk) {
      why = recorded ? '图上有了两个地点，还能记下明早要带的火把。两趟都得自己走，渡口和桥依然有用。' :
        '导航只能指向已经标记的家。明早还得凭记忆找矿口。即使补画一张，也只能帮你认路。';
    } else if (back) {
      why = recorded ? '用路引回家时，系统已经替你记下了出发点。把矿口那张图拿掉，你会发现明早照样能回来。' :
        '矿口没画过，却能回来！回家时附送了一次返回出发点的机会。这次补给很方便，画第二张图的理由却少了一个。';
    } else if (policy === 'bound') {
      why = home ? '制作时已经选了家，今晚用掉正合适。但如果明早想直达矿口，既得有矿口图，还得另做一张去那里的路引。' :
        recorded ? '图有了，路引也留着，但制作时它就绑在家了。临时改去矿口，还得另做一张定向路引。' :
          '这张路引只能回家。即使你把矿口也画下来，明早仍旧得划船。试着换成通用路引。';
    } else if (home) {
      why = recorded ? '矿口有图，可今晚已经花掉唯一的路引。如果想明早直达，就得把今晚这一程留给船。' :
        '路引能去任一画过的地点。今晚用完了，明早就得划船。哪怕留着它，没画矿口也无法直接传去。';
    } else if (!recorded) {
      why = '还剩一张路引，可地图夹里只有家。今晚坐船也没留下免费折返的机会。试着把矿口画下来。';
      if (policy === 'any') why = '路引还在，可图上只有家。明早能直接去哪里，取决于今晚离开前有没有把矿口画下来。';
    } else {
      why = '今晚划船回家，明早用留下的路引去矿口。两张图都还在。' +
        (policy === 'back' ? '这次又能从矿口免费回家。' : '要是临时改变主意，这张路引还可以去别的已记录地点。');
    }
    [home, outbound].forEach((fast, i) => {
      routes[i].dataset.fast = fast ? 'yes' : 'no';
      routes[i].querySelector('b').textContent = i ? '明早 · ' + tomorrow : '今晚 · ' + tonight;
    });
    result.querySelector('small').textContent = active.textContent + '　/　' + (recorded ? '家和矿口都有图' : '只画了家');
    result.querySelector('h4').textContent = '今晚' + tonight + '，明早' + tomorrow;
    result.querySelector('p').textContent = why;
    if (window.matchMedia('(prefers-reduced-motion:no-preference)').matches) {
      routes.forEach(route => {
        route.getAnimations().forEach(a => a.cancel());
        route.animate?.([{opacity:.5,transform:'translateX('+(route === routes[0] ? 7 : -7)+'px)'},{opacity:1,transform:'none'}], {duration:230,easing:'ease-out'});
      });
    }
  }
  const update = () => show(tabs.find(button => button.getAttribute('aria-pressed') === 'true'));
  tabs.forEach(tab => tab.addEventListener('click', () => show(tab)));
  [mine, save].forEach(input => input.addEventListener('change', update));
  window.addEventListener('pageshow', update);
  update();
  lab.querySelector('.river-knobs').hidden = false;
  lab.querySelector('details').open = false;
  // Use the same verified samples for the table and interactive view.
  document.querySelectorAll('.river-calc').forEach((calc, index) => {
    const samples = [...calc.querySelectorAll('tbody tr')].map(row => [...row.cells].map(cell => parseInt(cell.textContent,10)));
    const options = [...calc.querySelectorAll('button')];
    const scale = Math.max(...samples.flatMap(row => row.slice(1)));
    const names = index ? ['补做再传', '直接走'] : ['第一段传', '第二段传'];
    const select = option => {
      options.forEach(b => b.setAttribute('aria-pressed',String(b === option)));
      const [,a,b] = samples.find(row => row[0] === Number(option.dataset.seconds));
      [a,b].forEach((seconds,i) => {
        const row = calc.querySelectorAll('.river-bars div')[i];
        row.querySelector('i').style.width = (seconds/scale*100) + '%';
        row.querySelector('span').textContent = seconds + ' 秒';
        row.classList.toggle('quicker', seconds === Math.min(a,b));
      });
      const verdict = a === b ? '用时相同。' : names[a < b ? 0 : 1] + '能省 ' + Math.abs(a-b) + ' 秒。';
      calc.querySelector('output').textContent = (index ? '到达用时' : '全程用时') + '分别为 ' + a + ' 秒和 ' + b + ' 秒。' + verdict;
    };
    options.forEach(option => option.addEventListener('click', () => select(option)));
    select(options.find(b => b.getAttribute('aria-pressed') === 'true'));
    calc.querySelector('.river-choices').hidden = false;
    calc.querySelector('details').open = false;
  });
})();
