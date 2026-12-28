// Visual explanation of an archived move. No game state or live simulation.
(() => {
 const root=document.querySelector('.pool-lab');
 if (!root) return;
 const get = selector=>Array.from(root.querySelectorAll(selector));
 const buttons=get('[data-scheme]'), panels=get('[data-scheme-panel]');
 function showScheme(n){
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
   panels.forEach((p,i)=>p.hidden=i!==n);
 }
 function showHash(){
   const index=panels.findIndex(p=>'#'+p.id===location.hash);
   if(index<0)return;
   showScheme(index);
   root.querySelector('.pool-schemes').scrollIntoView({block:'start'});
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>showScheme(i)));
 const board=root.querySelector('#mirror-match'), cells=get('.pool-matrix i'), choice=get('[data-piece]');
 const states={
   z:[[50,51,59,60],'原 Z　/　0 个落点','试放在这个缺口，两个角会压住蓝棋。把它平移到盘上其他地方也放不下。'],
   turn:[[43,50,51,58],'旋转后　/　0 个落点','竖着放需要三行，往上挪就压到橙棋。再转 90° 又回到原来的形状，旋转无法把左右翻过来。'],
   reverse:[[51,52,58,59],'反 Z　/　唯一的落点','上面两格靠右，下面两格靠左。用完 4 点，蓝方从 17 格补到 21 格。对手已经占了 23 格。']
 };
 function select(id){
   const [slots,title,copy]=states[id];
   board.dataset.view=id;
   choice.forEach(b=>b.setAttribute('aria-pressed',String(id===b.dataset.piece)));
   cells.forEach((c,i)=>{
     c.classList.toggle('pool-attempt',id!=='reverse' && slots.includes(i));
     c.classList.toggle('pool-clash',id!=='reverse' && slots.includes(i) && !c.classList.contains('pool-hole'));
   });
   root.querySelector('.pool-caption').firstChild.nodeValue=id==='reverse'?'落子后　/　8 × 8 ':'试放　/　8 × 8 ';
   root.querySelector('.pool-caption b').textContent=id==='reverse'?'蓝 21　橙 23':'蓝 17　橙 23';
   root.querySelector('.pool-feedback strong').textContent=title;
   root.querySelector('.pool-feedback p').textContent=copy;
 }
 choice.forEach(b=>b.addEventListener('click',()=>select(b.dataset.piece)));
 showScheme(0);
 select('z');
 root.dataset.ready='';
 showHash();
 window.addEventListener('hashchange',showHash);
})();
