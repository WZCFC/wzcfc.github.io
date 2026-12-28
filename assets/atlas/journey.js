// The two examples share a reading order and only change the diagrams on demand.
(() => {
 const main=document.querySelector('.journey');
 if(!main) return;
 const all=(s,p=main)=>Array.from(p.querySelectorAll(s));
 const find=(s,p=main)=>p.querySelector(s);
 const put=(s,t,p=main)=>{find(s,p).textContent=t};
 const mark=(list,active)=>list.forEach((a,i)=>{
   if(active===i)a.setAttribute('aria-current','step');
   else a.removeAttribute('aria-current');
 });
 const press=(list,active)=>list.forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
 // Always paint the final value first. Motion only points out what changed.
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const active=new Map();
 function play(el,frames,duration=330,delay=0){
   if(!el?.animate||calm.matches||document.hidden||el.closest('[hidden]'))return;
   active.get(el)?.cancel();
   const anim=el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.75,.23,1)'});
   active.set(el,anim);
   const done=()=>{if(active.get(el)===anim)active.delete(el)};
   anim.onfinish=anim.oncancel=done;
 }
 const stop=()=>{for(const anim of active.values())anim.cancel();active.clear()};
 calm.addEventListener('change',stop);
 window.addEventListener('pagehide',stop);
 const pulse=(el,delay=0)=>play(el,[{translate:'0 6px',opacity:.56},{translate:'0 0',opacity:1}],300,delay);
 function deal(el,i=0){
   play(el,[{translate:'0 9px',rotate:'y -64deg',scale:'.91'},
     {translate:'0 -3px',rotate:'y 7deg',scale:'1.04',offset:.64},
     {translate:'0 0',rotate:'y 0deg',scale:'1'}],395,i*55);
 }
 function land(){
   const block=pricing.classList.contains('pay-blocked');
   const earns=policy==='line'&&!block;
   const sides=all('.pay-side',pricing);
   sides.forEach((side,i)=>{
     const pieces=all('.pay-new',side);
     pieces.forEach(piece=>play(piece,block?
       [{translate:'0 0'},{translate:'-3px 0'},{translate:'3px 0'},{translate:'0 0'}]:
       [{translate:'0 -81%',opacity:.5},{translate:'0 6%',opacity:1,offset:.7},{translate:'0 0'}],
       block?230:340,65*i));
     pulse(find('[data-rest]',side),i&&earns?325:120);
   });
   const row=all('.pay-d i',sides[1]);
   row.forEach((piece,i)=>{
     if(!piece.classList.contains('pay-new'))active.get(piece)?.cancel();
     if(earns&&!piece.classList.contains('pay-new'))
       play(piece,[{backgroundColor:'#66c5ff'},{backgroundColor:'#fcffad',offset:.37},{backgroundColor:'#66c5ff'}],265,165+i*35);
   });
   const coin=find('.pay-coin',pricing);
   active.get(coin)?.cancel();
   if(earns&&!calm.matches){
     const cost=coin.getBoundingClientRect();
     const last=row.at(-1).parentElement.getBoundingClientRect();
     const y=last.top+last.height/2-(cost.top+cost.height/2);
     play(coin,[{opacity:0,translate:'0 '+y+'px',scale:'.68'},
       {opacity:1,translate:'0 '+(y-6)+'px',scale:'1.03',offset:.31},
       {opacity:1,translate:'0 '+y+'px',offset:.55},{opacity:0,translate:'0 0',scale:'.8'}],580,310);
   }
 }
 function trace(nodes,index){
    nodes.forEach((node,i)=>{
      node.classList.toggle('jr-done',i<index);
      if(i===index)play(find('svg',node),[{scale:'.55',rotate:'-18deg'},{scale:'1.18',rotate:'3deg',offset:.58},{scale:'1',rotate:'0deg'}],380);
    });
 }
 function introduce(el){
   if(el===desk)all('.jr-mini',desk).forEach(deal);
   else if(el===pricing)land();
   else if(el.matches('.jr-loop'))nodes.forEach((node,i)=>pulse(find('span',node),i*69));
   else if(el===fight)all('.jr-track i:not([hidden])',fight).forEach((cell,i)=>play(cell,[{scale:'1 .1'},{scale:'1 1'}],250,i*18));
 }
const desk=find('.jr-workshop');
 const edits=all('[data-edit]'),loadouts=all('[data-loadout]');
 const rules={
   original:{
     cost:6,draw:3,
     ask:'花 6 点血，能少挨多少打？',
     effect:'有防御时，能算出少掉多少血。没有防御，就得赌新抽的三张牌能不能救命。',
     pair:'两张防御各花 1 能量，合计挡 10 点。光靠手里的牌就能少掉 3 血。',
     empty:'如果新抽的三张都帮不上忙，先付 6 血再挨 9 点。抽牌给了机会，也可能让这轮损失更大。'
   },
   free:{
     cost:0,draw:3,
     ask:'不扣血，我还会舍不得打吗？',
     effect:'只剩 1 点血也敢打了。不过用掉这张牌，这场战斗里可就少了一次救急的机会。',
     pair:'这轮省了 9 血。依然要消耗这张牌，下一次洗牌不能靠它再续一回合。',
     empty:'三张都没帮上忙，挨的还是原来的 9 点。试错不用赔血，不过这张牌已经消耗。'
   },
   energy:{
     cost:6,draw:0,
     ask:'多给我 2 点能量，手里有牌能用吗？',
     effect:'手里有防御，打出去能挡多少一眼就能算清。手里没防御，我也没法靠「祭品」再抽了。',
     pair:'这手牌的结果和原版相同。把两张防御拿掉，才能看出少抽三张的代价。',
     empty:'假设手里也没有其他解法，多出来的能量无处可用。真打出去只会多掉 6 血，收手更划算。'
   },
   borrow:{
     cost:0,draw:3,
     ask:'这一轮就能赢，还怕下轮少能量吗？',
     effect:'我把代价推迟了一轮。低血量也有机会反击，但若没能结束战斗，下一轮即使有好牌也可能打不出去。',
     pair:'这回合跟不扣血一样。要是还没打赢，下回合少了 2 点能量，我可能得少打两张 1 费牌。',
     empty:'抽不到解法仍要挨 9 点，战斗继续还得少拿 2 能量。眼下没救成，下一轮反而更难补救。'
   }
 };
 let design='original',empty=false;
 function designView(){
   const r=rules[design];
   desk.dataset.rule=design;
   press(edits,edits.find(b=>b.dataset.edit===design));
   press(loadouts,loadouts[empty?1:0]);
   put('[data-edition]',design==='original'?'原牌':'我的假设');
   put('[data-cost-label]',design==='borrow'?'下回合':'立即付出');
   put('[data-cost]',design==='borrow'?'−2 能量':r.cost+' 点生命');
   put('[data-draw]',r.draw?'抽 3 张':'不抽牌');
   put('[data-ask]',r.ask);
   put('[data-effect]',r.effect);
   const total=r.cost+(empty?9:0);
   put('[data-result]',empty?(r.draw?'若没抽到解法，合计掉 ':'硬打这张牌，合计掉 ')+total+' 血':'收手掉 9 血　→　出牌掉 '+total+' 血');
   put('[data-impact]',empty?r.empty:r.pair);
   pulse(find('.jr-sum'));
 }
 edits.forEach(b=>b.addEventListener('click',()=>{
   if(design===b.dataset.edit)return;
   const last=rules[design];design=b.dataset.edit;designView();
   if(last.cost!==rules[design].cost||design==='borrow'||last===rules.borrow)deal(find('[data-icon=heart]',desk));
   if(last.draw!==rules[design].draw)deal(find('[data-icon=shield]',desk));
   pulse(find('.jr-reason',desk));
 }));
 loadouts.forEach(b=>b.addEventListener('click',()=>{
   empty=b.dataset.loadout==='empty';designView();
 }));
 const fight=find('.jr-fight');
 const hands=all('[data-act]');
 let incoming=17;
 function chooseFight(action){
   const pay=action==='pay',next=incoming!==17,hurt=pay?0:incoming-8;
   fight.dataset.action=action;
   press(hands,find('[data-act="'+action+'"]'));
   put('[data-guard]',pay?'18':'8');
   put('[data-hit]',String(hurt));
   put('[data-force-label]',String(incoming));
   all('.jr-track i',fight).forEach((p,i)=>p.hidden=i>=incoming);
   put('[data-fight-title]',next?'如果敌人打轻一点':'第 17 层　/　第 3 回合');
   put('[data-label]',next?'假设 · 推算':pay?'另一种走法 · 推算':'公开回放 · 实录');
   put('[data-loss]',pay?'本回合掉 6 血':'本回合掉 '+hurt+' 血');
   put('[data-calc]',pay?'付 6 血换出两张防御，挡完攻击，还多 '+(18-incoming)+' 点格挡。':'没花生命出牌，承受余下的 '+hurt+' 点伤害。');
   put('[data-later]',next?'这张牌的去向':'第 5 回合');
   put('[data-follow]',pay?'祭品已消耗，后续牌序未知':next?'进弃牌堆，以后仍可能抽到':'同一张祭品再次入手');
   if(!fight.hidden)introduce(fight);
   pulse(find('[data-loss]'));
 }
 hands.forEach(b=>b.addEventListener('click',()=>chooseFight(b.dataset.act)));

 const tests=all('[data-force]');
 const trial={
   17:'原局打 17 点，收手掉 9 血，打祭品再防御掉 6 血。用掉祭品能省 3 血。',
   14:'如果只打 14 点，两条路都掉 6 血。只看当轮血量已经分不出高下，还要考虑抽牌和消耗。',
   13:'如果只打 13 点，收手掉 5 血，打祭品再防御掉 6 血。收手反而省 1 血，还能留牌。'
 };
 tests.forEach(b=>b.addEventListener('click',()=>{
   press(tests,b);
   incoming=Number(b.dataset.force);
   chooseFight(fight.dataset.action);
   put('[data-trial]',trial[b.dataset.force]);
   pulse(find('[data-trial]'));
 }));
 const grid=find('.jr-cells'),routes=all('[data-route]'),frames=all('[data-frame]'),refund=find('#refund');
 const moves={row:[['D6','D7'],['E6','E7']],col:[['D6','E6'],['D7','E7']]};
 let route='row',frame=0;
 function draw(){
   const [mine,theirs]=moves[route];
   const bonus=route==='row'&&refund.checked;
   const remain=bonus?4:3,blue=frame>0?remain:5,orange=frame>1?remain:5;
   const caption=['蓝方先走','蓝方落子','橙方回应'][frame];
   all('[data-coord]',grid).filter(s=>/^[DE][67]$/.test(s.dataset.coord)).forEach(s=>{
     const own=mine.includes(s.dataset.coord);
     const full=own?frame>=1:frame>=2;
     s.className='sq-'+(full?(own?'B selected':'O answered'):'free');
     if(!frame&&own)s.classList.add('suggest');
   });
   put('[data-position]',caption+' · '+(route==='row'?'横放':'竖放'));
   for(const [color,value] of [['blue',blue],['orange',orange]]){
    const badge=find('[data-color="'+color+'"] b');
    if(badge.textContent!==String(value)){badge.textContent=value;pulse(badge)}
   }
   grid.setAttribute('aria-label',caption+'。蓝方'+(!frame?'预览':'占住')+mine.join('、')+'。'+(frame===2?'橙方回应'+theirs.join('、'):'橙方尚未回应')+'。');
   press(routes,find('[data-route="'+route+'"]'));press(frames,frames[frame]);
   put('[data-balance]',frame===1?'蓝方剩 '+blue+' 点':(frame===2?'双方各剩 ':'双方各有 ')+blue+' 点');
   const notes=['亮框是蓝方预选的两格。两人各占 16 格。',bonus?'5 − 2 ＋ 1。蓝方补齐一行，拿回 1 点。':route==='row'?'5 − 2。已连线，返费关闭。':'5 − 2。占住 E6，截断橙方的线。',
    !refund.checked?'关掉返费，两条路都是 5 − 2。双方各占 18 格。':bonus?'双方各占 18 格。5 − 2 ＋ 1，都买得起四格。':'双方各占 18 格。5 − 2，都差 1 点。'];
   put('[data-math]',notes[frame]);
   pulse(find('.jr-chess .jr-ledger'));
 }
 routes.forEach(b=>b.addEventListener('click',()=>{route=b.dataset.route;frame=Math.max(1,frame);draw()}));
 frames.forEach(b=>b.addEventListener('click',()=>{frame=Number(b.dataset.frame);draw()}));
 refund.addEventListener('change',()=>{frame=2;draw()});
// Two translations of the same five-cell shape. These are illustrations, not game replays.
 const pricing=find('.pay-rules'),domino=find('.jr-chess');
 const coin=document.createElement('span');
 coin.className='pay-coin';coin.setAttribute('aria-hidden','true');coin.textContent='+1';
 find('.pay-side:last-child .pay-score',pricing).append(coin);
 const policies=all('[data-pricing-pick]',pricing),wallets=all('[data-funds]',pricing);
 const stages={
   base:{
     source:'早期版本',title:'抢到这块棋子，就省了 1 点',
     text:'这块棋子占 5 格，只卖 4 点。只要摆得下，放在哪儿都一样便宜。',
     takeaway:'补不补线都能省 1 点。对手封住一处缺口，我换个位置放，优惠还在。'
   },
   pool:{
     source:'v0.5 调整',title:'最早第 5 手就有机会拿到它',
     text:'我把 T 形从 5 点降到 4 点。这块五格还是 4 点，但不用等到第 8 手才有机会见到它。',
     takeaway:'棋子可能来得更早，摆在哪儿还是一个价。即使对手挡住了这行，我还是能在上面省下 1 点。'
   },
   line:{
     source:'v0.6 起采用',title:'先付 5 点，连上线才返 1 点',
     text:'五格先付 5 点。蓝方第一次填满 D 行，才拿回 1 点。对手抢先占一格就能打断。',
     takeaway:'同样占五格，只有补线才省 1 点。对手若先占住缺口，我就得另找一条线。'
   }
 };
 let policy='base',funds=5;
 function showRule(key,animated=true){
   policy=key;
   const spec=stages[key],bonus=key==='line',price=bonus?5:4,blocked=funds<price;
   pricing.dataset.pricing=key;
   pricing.classList.toggle('pay-blocked',blocked);
   press(policies,policies.find(b=>b.dataset.pricingPick===key));
   press(wallets,wallets.find(b=>Number(b.dataset.funds)===funds));
   put('[data-origin]',spec.source);
   put('[data-why]',spec.title);
   put('[data-how]',spec.text);
   put('.pay-key>span',blocked?'虚线为预想位置':'黄色是蓝方新放的五格');
   all('.pay-side',pricing).forEach((panel,i)=>{
     const earns=i===1&&bonus;
     put('[data-bill]',blocked?'要先付 5 点':funds+' − '+price+(earns?' ＋ 1':''),panel);
     put('[data-rest]',blocked?'差 1 点':'剩 '+(funds-price+Number(earns))+' 点',panel);
     put(':scope > b',i===0?(blocked?'上方 · 未落子':'上方 · 未成线'):blocked?'下移一行 · 未落子':'下移一行 · 补齐 D 行',panel);
   });
   put('[data-outcome]',blocked?'两个位置都买不起':bonus?'补满 D 行，下一手多 1 点':'两个位置都剩 '+(funds-price)+' 点');
   put('[data-take]',blocked?'缺口就在眼前，我也得先付满 5 点。只剩 4 点只能换别的棋子，返费不能提前花。':spec.takeaway);
   if(animated){land();pulse(find('.pay-out'),115);pulse(find('.pay-history'))}
 }
 // Keep the board, reasoning, step controls and return link on the same revision.
 policies.forEach((b,i)=>b.addEventListener('click',()=>{
   if(b.dataset.pricingPick===policy)return;
   const hash='#square-'+(i+1);
   if(location.hash!==hash)history.pushState(null,'',hash);
   chapters.square.select(i,true);
 }));
 wallets.forEach(b=>b.addEventListener('click',()=>{funds=Number(b.dataset.funds);showRule(policy)}));

 const chapters={};
 for(const root of all('[data-chapter]')){
   const id=root.id,stepLinks=all('.jr-step',root),copies=all('.jr-step-copy',root);
   const prev=find('[data-back]',root),next=find('[data-forward]',root);
   let current=0;
   const select=(i,change=true)=>{
    const last=current;
    current=i;
    copies.forEach((s,k)=>s.hidden=i!==k);
    mark(stepLinks,i);prev.disabled=!i;
    if(change){
      trace(stepLinks,i);
      play(copies[i],[{opacity:.63,translate:(i<last?'-12px':'12px')+' 0'},{opacity:1,translate:'0 0'}]);
    }
    if(i<4){
      next.href=stepLinks[i+1].getAttribute('href');
      next.textContent='下一步 · '+stepLinks[i+1].lastChild.textContent.trim()+' →';
    }else{
      next.href=id==='warrior'?'#square':'#path-map';
      next.textContent=id==='warrior'?'看我的项目 ↓':'看流程图 ↓';
    }
    if(id==='square'){
      pricing.hidden=i>2;
      domino.hidden=i<3;
      if(i<3)showRule(policies[i].dataset.pricingPick,change);
      else{
        frame=2;
        refund.checked=i!==4;
        draw();
      }
    }
    if(id==='warrior'){
      desk.hidden=i>=3;
      fight.hidden=i<3;
      if(last>=3&&i<3)introduce(desk);
      if(i>=3){
        incoming=i===4?Number(tests.find(b=>b.getAttribute('aria-pressed')==='true').dataset.force):17;
        chooseFight('hold');
      }
    }
   };
   prev.addEventListener('click',()=>{if(current)navigate(stepLinks[current-1].getAttribute('href'),true)});
   chapters[id]={root,stepLinks,select,copies};
   select(0,false);
 }
 const nodes=all('[data-node]'),proofs=all('.jr-proof');
 function showNode(i){
    mark(nodes,i);
    nodes.forEach((n,k)=>n.setAttribute('aria-expanded',String(i===k)));
    proofs.forEach((s,k)=>s.hidden=i!==k);
    if(main.classList.contains('jr-enhanced')){
      trace(nodes,i);
      all('.jr-parallel>div',proofs[i]).forEach((block,k)=>pulse(block,k*75));
    }
 }
 const scrollTo=(target,focusTarget)=>{
   if(focusTarget){
     if(!focusTarget.hasAttribute('tabindex')&&!focusTarget.matches('a,button'))focusTarget.tabIndex=-1;
     focusTarget.focus({preventScroll:true});
   }
   target.scrollIntoView({block:'start',behavior:'instant'});
 };
 function locate(hash,focus=false,from=null){
   const id=hash.slice(1);
   const m=/^(warrior|square)-([1-5])$/.exec(id);
   const node=/^(node|proof)-([1-5])$/.exec(id);
   if(m){
      const ch=chapters[m[1]],i=Number(m[2])-1;
      ch.select(i);
      const rail=find('.jr-steps',ch.root);
      const tight=matchMedia('(max-width:780px)').matches;
      const look=from?.hasAttribute('data-look');
      const content=ch.copies[i];
      // On narrow screens a reader returning from the map needs the exact paragraph in view.
      const anchor=tight&&look?content:rail;
      if(!from||!from.matches('.jr-step')||rail.getBoundingClientRect().top<47||rail.getBoundingClientRect().top>150)
        scrollTo(anchor,focus?(look?content:ch.stepLinks[i]):null);
      return true;
   }
   if(node){
     const n=Number(node[2])-1;
     showNode(n);
     const loop=find('.jr-loop');
     if(!from?.matches('.jr-node')||loop.getBoundingClientRect().top<47||loop.getBoundingClientRect().top>240)
       scrollTo(loop,focus?nodes[n]:null);
     return true;
   }
   if(id==='square'){
     funds=5;
     chapters.square.select(0);
     scrollTo(chapters.square.root,focus?find('#square-title'):null);
     return true;
   }
   if(['question','q-title','compare','c-title','move-compare','refund'].includes(id)){
     chapters.square.select(id==='question'||id==='q-title'?0:3);
     scrollTo(id==='question'||id==='q-title'?chapters.square.root:find('#square .jr-steps'));
     return true;
   }
   return false;
 }
 function navigate(hash,focus,from){
   if(location.hash!==hash)history.pushState(null,'',hash);
   locate(hash,focus,from);
 }
 main.addEventListener('click',event=>{
   const a=event.target.closest('a[href^="#"]');
   if(!a||event.defaultPrevented||event.button||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
   const h=a.getAttribute('href');
   if(h!=='#square'&&!/^#(warrior|square|node|proof)-[1-5]$/.test(h))return;
   event.preventDefault();
   navigate(h,true,a);
 });
 showNode(0);designView();draw();main.classList.add('jr-enhanced');
 if('IntersectionObserver' in window && !calm.matches){
   const once=new IntersectionObserver(entries=>{
     for(const e of entries)if(e.isIntersecting){
       once.unobserve(e.target);introduce(e.target);
     }
   },{rootMargin:'0px 0px -13% 0px'});
   [desk,pricing,find('.jr-loop')].forEach(el=>once.observe(el));
 }
 window.addEventListener('hashchange',()=>locate(location.hash));
 if(location.hash){
   const start=location.hash;
   locate(start);
   window.addEventListener('load',()=>{if(location.hash===start)locate(start)},{once:true});
 }
})();
