// Short playable continuation of the two documented responses in #endgame-demo.
(() => {
  const root = document.querySelector('[data-fc-play]');
  if (!root) return;
  if (window.self !== window.top && document.body.classList.contains('fc-play-standalone')) {
    document.body.classList.add('fp-embedded');
  }
  const start = ['BBBBB..','BBBB...','BB.....','BBBBB..','OOOOO..','.OOOOOO','..OOOOO'].join('');
  const lines = [];
  for (let i=0; i<7; i++) {
    lines.push(Array.from({length:7}, (_,j)=>7*i+j), Array.from({length:7}, (_,j)=>7*j+i));
  }
  const shapes = {
    across: {label:'横放', width:2, offsets:[0,1]},
    down: {label:'竖放', width:1, offsets:[0,7]},
    dot: {label:'单格', width:1, offsets:[0]},
    block: {label:'方块', width:2, offsets:[0,1,7,8]}
  };
  const first = {
    across: {blue:[26,27], orange:[33,34]},
    down: {blue:[26,33], orange:[27,34]}
  };
  const xy = n => 'ABCDEFG'[Math.floor(n/7)]+(n%7+1);
  const position = cells => cells.length===1 ? xy(cells[0]) : xy(cells[0])+'–'+xy(cells.at(-1));
  const neighbours = i => [i-7, i+7, i%7 > 0 ? i-1 : -1, i%7 < 6 ? i+1 : -1];
  const count = side => state.board.filter(x=>x===side).length;
  const newState = () => ({board:[...start],B:5,O:5,turn:1,events:[],over:false,report:''});
  let state = newState(), refund = true, history = [], selected = 'across', preview = first.across.blue;
  let moves = [];
  function placed(side, shape, anchor) {
    const spec = shapes[shape];
    if (spec.offsets.length > state[side] || anchor%7 + spec.width > 7) return null;
    const cells = spec.offsets.map(i=>anchor+i);
    if (!cells.every(i => state.board[i]==='.')) return null;
    return cells.some(i => neighbours(i).some(j => state.board[j]===side)) ? cells : null;
  }
  // The short game only adds tiles. An existing full line cannot contain a newly empty cell.
  function newLines(side,cells) {
    return lines.filter(line => line.some(i=>cells.includes(i)) &&
      line.every(i=>state.board[i]===side || cells.includes(i)));
  }
  const completed = (side,cells) => newLines(side,cells).length;
  function options(side) {
    const out=[];
    for (const kind of Object.keys(shapes)) {
      for (let i=0; i<49; i++) {
        const cells = placed(side,kind,i);
        if (cells) out.push({kind,cells});
      }
    }
    return out;
  }
  function play(side,cells) {
    const tracks=refund ? newLines(side,cells) : [];
    const reward=tracks.length;
    state.events.push({side,cells,tracks});
    for(const n of cells) state.board[n]=side;
    state[side] += reward - cells.length;
    return position(cells)+'，花 '+cells.length+' 点'+(reward?'，返 '+reward+' 点':'');
  }
  function opponent(){
    // Fixed tie order makes repeated trials comparable. This is not the Windows AI.
    return options('O').map(move=>({
      cells:move.cells, value:move.cells.length + (refund ? 10*completed('O',move.cells) : 0)
    })).sort((a,b)=>b.value-a.value)[0]?.cells;
  }
  function available(){
    if(state.turn===1) return Object.entries(first).map(([kind,pair])=>({kind,cells:pair.blue}));
    return options('B');
  }
  function prepare(){
    moves=state.over?[]:available();
    selected=moves[0]?.kind || '';
    preview=state.turn===1 ? first.across.blue : null;
    draw();
  }
  function commit(replaying=false){
    if(state.over || !preview) return;
    const choice=moves.find(m=>m.kind===selected && m.cells[0]===preview[0]);
    if (!choice) return;
    history.push({state:structuredClone(state),selected,preview:[...preview]});
    state.events=[];
    const blue = play('B',choice.cells);
    let orange = state.turn===1 ? first[choice.kind].orange : opponent();
    const replies=[];
    while(orange) {
      replies.push(play('O',orange));
      if(options('B').length)break;
      orange=opponent();
    }
    state.report='蓝 '+blue+'。橙'+(replies.length?' '+replies.join('。蓝方跳过，橙方继续 '):'方没有可下的图形，跳过')+'。';
    if(state.turn===1) {
      state.opening={
        kind:choice.kind, blue:state.B, orange:state.O,
        block:!!placed('B','block',5) // A6 is the top left of the four-cell piece
      };
    }
    state.turn++;
    state.over=!options('B').length;
    if(replaying) return;
    prepare();
    animateRound();
    shareRound();
  }

  const $ = selector=>root.querySelector(selector);
  const icon = kind=>'<span class="fp-icon fp-'+kind+'" aria-hidden="true">'+shapes[kind].offsets.map(()=>'<i></i>').join('')+'</span>';
  root.innerHTML = `
    <div class="fp-score" aria-label="双方占地和余额">
      <div><span class="fp-swatch fp-blue"></span>你 · 蓝 <b data-area="B"></b> 格<span class="fp-cash">剩 <b data-money="B"></b> 点<span data-return="B"></span></span></div>
      <div><span class="fp-swatch fp-orange"></span>对手 · 橙 <b data-area="O"></b> 格<span class="fp-cash">剩 <b data-money="O"></b> 点<span data-return="O"></span></span></div>
    </div>
    <div class="fp-grid" role="group" aria-label="七行七列棋盘"></div>
    <div class="fp-panel">
      <div class="fp-head"><strong class="fp-stage"></strong><button type="button" class="fp-reset">重新开始</button></div>
      <div class="fp-outcome" aria-live="polite" aria-atomic="true"></div>
      <div class="fp-pieces" role="group" aria-label="选图形">${Object.entries(shapes).map(([key,s])=>
        '<button type="button" data-kind="'+key+'">'+icon(key)+'<span>'+s.label+'</span></button>').join('')}</div>
      <div class="fp-status" role="status" aria-live="polite"></div>
      <div class="fp-actions"><button type="button" class="fp-go">确认落子</button><button type="button" class="fp-back">悔一轮</button></div>
      <div class="fp-recap"></div>
      <div class="fp-compare">
        <span>换规则重开</span>
        <div class="fp-modes" role="group" aria-label="切换规则会重新开始">
          <button type="button" data-refund="yes">连线返费</button>
          <button type="button" data-refund="no">假设不返费</button>
        </div>
      </div>
    </div>`;
  const board=$('.fp-grid'), tiles=[];
  function label(text){
    const cell=document.createElement('span');
    cell.textContent=text;
    cell.setAttribute('aria-hidden','true');
    board.append(cell);
  }
  label('');
  for(let i=1;i<=7;i++)label(String(i));
  for(let i=0;i<49;i++){
    if(i%7===0)label(xy(i)[0]);
    const cell=document.createElement('button');
    cell.type='button';
    cell.dataset.spot=i;
    board.append(cell);
    tiles.push(cell);
  }
  // Commit the whole turn synchronously. Visual cues never hold up a move or an undo.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const effects = new Set();
  function stopEffects(){
    for(const effect of effects)effect.cancel();
    effects.clear();
  }
  function cue(node,frames,duration,delay){
    const effect=node.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'});
    effects.add(effect);
    effect.onfinish=()=>effects.delete(effect);
  }
  function animateRound(){
    if(reduced.matches || !root.animate)return;
    state.events.forEach(({side,cells,tracks},index)=>{
      const delay=Math.min(index,3)*160;
      cells.forEach((i,k)=>cue(tiles[i],[
        {opacity:.24,transform:'scale(.68)'},{opacity:1,transform:'scale(1)',offset:.72},
        {transform:'scale(.965)',offset:.86},{transform:'scale(1)'}
      ],235,delay+16*k));
      for(const line of tracks)line.forEach((i,k)=>{
        cue(tiles[i],[{filter:'none'},{filter:'brightness(1.55)'},{filter:'none'}],235,delay+100+k*26);
      });
      const badge=$('[data-return="'+side+'"]');
      if(tracks.length)cue(badge,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],200,delay+180);
    });
  }
  reduced.addEventListener('change',stopEffects);
  function draw(){
    stopEffects();
    for(const side of ['B','O']){
      $('[data-area="'+side+'"]').textContent=count(side);
      $('[data-money="'+side+'"]').textContent=state[side];
      const reward=state.events.reduce((sum,e)=>sum+(e.side===side?e.tracks.length:0),0);
      const badge=$('[data-return="'+side+'"]');
      badge.textContent=reward?'返 '+reward:'';
      badge.hidden=!reward;
    }
    const opening=state.turn===1;
    root.classList.toggle('fp-opening',opening);
    root.classList.toggle('fp-ended',state.over);
    const legal=moves.filter(m=>m.kind===selected);
    const diff=count('B')-count('O');
    $('.fp-stage').textContent=state.over ? '终局 · '+(diff===0?'平局':diff>0?'蓝方胜':'橙方胜') : '第 '+state.turn+' 轮 · '+(opening?'选方向':'你落子');
    const info=$('.fp-outcome');
    info.textContent=state.over ? '蓝 '+count('B')+' 格，橙 '+count('O')+' 格。'+(diff===0?'双方占地相同。':'相差 '+Math.abs(diff)+' 格。') :
      opening ? '你先下，橙方自动回应。占格多的一方赢。' : '选图形，再点圆点。新落子要与蓝方接边。';
    for(const btn of root.querySelectorAll('[data-kind]')) {
      const key=btn.dataset.kind;
      btn.hidden=opening && !first[key];
      btn.setAttribute('aria-pressed',String(key===selected));
      btn.disabled=!moves.some(m=>m.kind===key);
      btn.setAttribute('aria-label',shapes[key].label+'，花 '+shapes[key].offsets.length+' 点');
      btn.querySelector('span:last-child').textContent=opening ? (key==='across'?'横放补线':'竖放堵路') : shapes[key].label+' '+shapes[key].offsets.length;
    }
    for(const b of root.querySelectorAll('[data-refund]')){
      b.setAttribute('aria-pressed',String((b.dataset.refund==='yes')===refund));
    }
    $('.fp-pieces').hidden=state.over;
    tiles.forEach((cell,i)=>{
      const owned=state.board[i];
      const mark=preview?.includes(i);
      const target=opening ? moves.some(m=>m.cells.includes(i)) : legal.some(m=>m.cells[0]===i);
      const tone=owned==='B'?'fp-blue':owned==='O'?'fp-orange':'';
      const fresh=state.events.some(e=>e.cells.includes(i));
      cell.className=[tone,mark?'fp-preview':'',target?'fp-legal':'',fresh?'fp-new':''].join(' ');
      cell.disabled=!target;
      cell.setAttribute('aria-label',xy(i)+' '+(mark?'预览':owned==='B'?'蓝方':owned==='O'?'橙方':target?'可落子':'空位'));
    });
    const status=$('.fp-status');
    if(state.over){
      status.textContent=refund?'可以关掉返费，用同一局面再试一次。':'可以打开返费，再试同一条路线。';
    }else if(preview){
      const reward=refund ? completed('B',preview) : 0;
      status.textContent=position(preview)+'　花 '+preview.length+' 点，返 '+reward+' 点，剩 '+(state.B-preview.length+reward)+' 点';
    }else{
      status.textContent=shapes[selected].label+' · 花 '+shapes[selected].offsets.length+' 点，圆点是图形的左上角。';
    }
    $('.fp-go').disabled=!state.over && !preview;
    $('.fp-go').textContent=state.over?'再来一局 ↻':preview?'确认落子 →':'先点一个落点';
    $('.fp-back').disabled=!history.length;
    $('.fp-recap').textContent=state.report || (refund?'同色填满一行或一列，返 1 点预算。':'假设不返费，连线只增加占地。');
  }
  // A replay contains only committed choices. Both surfaces recompute scores
  // with the same deterministic responses and rebuild the normal undo stack.
  let fromDemo=false;
  function shareRound(){
    const replay={refund,fromDemo,steps:history.map(h=>[h.selected,h.preview[0]])};
    root.dispatchEvent(new CustomEvent('rig:round',{bubbles:true,detail:{
      replay, opening:state.opening, blue:count('B'), orange:count('O'),
      budgets:[state.B,state.O], over:state.over
    }}));
  }
  function restart(){
    fromDemo=false;
    state=newState();
    history=[];
    prepare();
    shareRound();
  }
  root.addEventListener('rig:restore',event=>{
    const data=event.detail;
    if(typeof data?.refund!=='boolean' || !Array.isArray(data.steps) || data.steps.length>17)return;
    refund=data.refund;
    fromDemo=data.fromDemo===true && data.steps.length>0;
    state=newState();
    history=[];
    for(const step of data.steps){
      moves=state.over?[]:available();
      const choice=Array.isArray(step) && moves.find(m=>m.kind===step[0] && m.cells[0]===step[1]);
      if(!choice)return restart();
      selected=choice.kind;
      preview=choice.cells;
      commit(true);
    }
    prepare();
    shareRound();
  });
  // Hover and keyboard focus outline the complete piece. Touch and click still select explicitly.
  function ghost(event){
    if(state.turn===1 || state.over || event.pointerType==='touch')return;
    const i=Number(event.target.dataset.spot);
    const cells=moves.find(m=>m.kind===selected && m.cells[0]===i)?.cells;
    if(!cells)return;
    for(const n of cells)tiles[n].classList.add('fp-ghost');
  }
  function clearGhost(){
    for(const cell of board.querySelectorAll('.fp-ghost'))cell.classList.remove('fp-ghost');
  }
  board.addEventListener('pointerover',ghost);
  board.addEventListener('pointerout',clearGhost);
  board.addEventListener('focusin',ghost);
  board.addEventListener('focusout',clearGhost);
  root.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b || b.disabled)return;
    if(b.matches('.fp-go')) return state.over?restart():commit();
    if(b.matches('.fp-reset'))return restart();
    if(b.matches('.fp-back')){
      const before=history.pop();
      if(!before)return;
      ({state,selected,preview}=before);
      moves=available();
      if(!history.length)fromDemo=false;
      draw();
      return shareRound();
    }
    if(b.dataset.refund){
      const next=b.dataset.refund==='yes';
      if(next!==refund){refund=next;restart()}
      return;
    }
    if(b.dataset.kind){
      selected=b.dataset.kind;
      preview=state.turn===1 ? first[selected].blue : null;
    }else if(b.dataset.spot!==undefined){
      const i=Number(b.dataset.spot);
      if(state.turn===1){
        if(i===27) selected='across';
        if(i===33) selected='down';
        preview=first[selected].blue;
      }else{
        preview=moves.find(m=>m.kind===selected && m.cells[0]===i)?.cells || null;
      }
    }
    draw();
  });
  const handoff=document.querySelector('#fc-continue');
  if(handoff){
    handoff.hidden=false;
    handoff.addEventListener('click',()=>{
      const route=document.querySelector('.endgame-choices [data-choice][aria-pressed="true"]')?.dataset.choice;
      if(route!=='line' && route!=='junction')return;
      refund=true;
      restart();
      fromDemo=true;
      selected=route==='line'?'across':'down';
      preview=first[selected].blue;
      commit();
    });
  }
  prepare();
})();
