// Only an explicit click from a played card carries a result to its chapter.
// The handoff lives in the current tab, is consumed once, and never enters a URL.
(() => {
  'use strict';
  const page = document.body.dataset.page;
  const note = document.querySelector('[data-takeaway]');
  const inline = document.querySelector('[data-fc-play]');
  const jump = document.querySelector('[data-recap-jump]');
  const copy = jump && {text:jump.textContent, href:jump.getAttribute('href')};
  const key = 'rig:case-handoff';
  let currentChess;
  const trials = new Map();
  const cards = new Map();
  for (const card of document.querySelectorAll('article[data-project]')) {
    const link = card.querySelector('[data-read]');
    if (!link) continue;
    const id = card.dataset.project;
    const original = {title:link.textContent, url:link.getAttribute('href')};
    cards.set(id, {link,original});
    card.addEventListener('click', e => {
      const a = e.target.closest('a');
      const result = trials.get(id);
      if (!result || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
          !a || a.target || a.origin!==location.origin || a.pathname!==new URL(original.url, location.href).pathname) return;
      try {
        sessionStorage.setItem(key, JSON.stringify({id,result,time:Date.now()}));
      } catch { /* Storage is optional. Reading and playing still work without it. */ }
    });
  }
  function publish(id, result) {
    if (result) trials.set(id, result);
    else trials.delete(id);
    const card = cards.get(id);
    if (card) {
      const {link,original} = card;
      link.href = original.url + (result ? '#h5' : '');
      link.textContent = result ? '带结果读案例 ↗' : original.title;
      link.toggleAttribute('data-ready', !!result);
    }
    if (id!==page || !note) return;
    const returnLink=document.querySelector('[data-reflection]');
    if(returnLink) returnLink.hidden=!result;
    if (jump) {
      jump.href = result ? '#h5' : copy.href;
      jump.textContent = result ? '回看刚才的结果 ↓' : copy.text;
    }
    if (result?.message) {
      note.textContent = result.message;
      note.dataset.ready = '';
    }
  }
  function restore(board, replay) {
    board.dispatchEvent(new CustomEvent('rig:restore',{detail:replay}));
  }
  function showChess({replay,opening,blue,orange,budgets,over}) {
    currentChess = replay;
    publish('fangcun', opening ? {replay} : null);
    if (!inline) return;
    const title = note.querySelector('[data-opening]');
    const reason = note.querySelector('[data-impact]');
    const score = note.querySelector('[data-score]');
    score.hidden = !opening || replay.steps.length===1;
    if (!opening) {
      delete note.dataset.ready;
      title.textContent = '等你确认第一手';
      reason.textContent = '看看双方各剩几点，下一手还能不能在 A6 放下四格方块。';
      score.textContent = '';
      return;
    }
    note.dataset.ready = '';
    const horizontal = opening.kind==='across';
    const rule = replay.refund ? '连线返费' : '假设不返费';
    const route = horizontal ? '横放补线' : '竖放堵路';
    title.textContent = (replay.fromDemo?'演示接续':'你的首轮') + ' · ' + route + ' / ' + rule;
    const balance = opening.blue===opening.orange ? '双方各剩 '+opening.blue+' 点' :
      '蓝方剩 '+opening.blue+' 点，橙方剩 '+opening.orange+' 点';
    const why = horizontal ?
      (replay.refund ? '你补齐 D 行，橙方补齐 E 行，各返 1 点。' : '两行都补齐了，但这次连线不返费。') :
      (replay.refund ? '你抢到 E6，橙方堵住 D7，双方都没拿到返费。' : '双方占住交界，即使开启返费，这种回应也没能连线。');
    reason.textContent = why + '按这次回应，' + balance + '。第二手，' +
      (opening.block ? '你能在 A6 放四格方块。' : 'A6 有空间，但你还差 1 点才够买四格方块。');
    if (!score.hidden) {
      const outcome = blue===orange ? '平局' : blue>orange ? '蓝方胜' : '橙方胜';
      score.textContent = (over?'终局 · '+outcome:'续局 · 第 '+replay.steps.length+' 轮后') +
        '　蓝 '+blue+' 格，橙 '+orange+' 格。' +
        (over?'胜负按最终占地计算。':'蓝剩 '+budgets[0]+' 点，橙剩 '+budgets[1]+' 点。');
    }
  }
  if (inline) inline.addEventListener('rig:round', e=>showChess(e.detail));
  function watch(doc) {
    const board = doc.querySelector('[data-fc-play]');
    if (board) {
      const previous = currentChess || trials.get('fangcun')?.replay;
      if (previous) restore(board, previous);
      board.addEventListener('rig:round', e=>{
        if (inline) restore(inline, e.detail.replay);
        else showChess(e.detail);
      });
      return;
    }
    const read = id => doc.getElementById(id)?.textContent.trim();
    const report = doc.getElementById('report');
    const well = doc.getElementById('well');
    if (report) {
      const settled = () => {
        if (!['won','over'].includes(report.dataset.tone)) return;
        const name = read('title').split(' · ').pop();
        const rule = doc.getElementById('rule').checked ? '已装入' : '已撤下';
        const message = '你的「' + name + '」 · 条款' + rule + '，队长剩 ' + read('captain')
          + ' 血，同伴剩 ' + read('ally') + ' 血。' + read('hint');
        publish('linquan',{message});
      };
      new MutationObserver(settled).observe(report, {attributes:true, attributeFilter:['data-tone']});
    }
    if (well) {
      let inFlight = false;
      const settled = () => {
        if (well.dataset.state === 'flight') { inFlight = true; return; }
        if (!inFlight) return;
        inFlight = false;
        const shot = 5 - Number(read('balls'));
        const result = read('status').split('。')[0];
        publish('luck',{message:'你的第 ' + shot + ' 颗球 · ' + result + '。余额 ' + read('money') + ' / 180 点。'});
      };
      new MutationObserver(settled).observe(well, {attributes:true, attributeFilter:['data-state']});
    }
  }
  document.addEventListener('load', event => {
    const frame = event.target;
    if (frame.matches?.('.rig-theater iframe') && frame.contentDocument) watch(frame.contentDocument);
  }, true);
  if (!note) return;
  try {
    const data = sessionStorage.getItem(key);
    if (!data) return;
    sessionStorage.removeItem(key);
    const {id,result,time} = JSON.parse(data);
    if (id!==page || !Number.isFinite(time) || Math.abs(Date.now()-time)>60000) return;
    if (inline && result?.replay) restore(inline,result.replay);
    else if (!inline && typeof result?.message==='string') publish(page,result);
  } catch { /* A direct case visit needs no stored state. */ }
})();
