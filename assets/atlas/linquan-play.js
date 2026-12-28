(() => {
'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas');
const g=canvas.getContext('2d');
g.scale(2,2);
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function at(x,y,fn){
  g.save();g.translate(Math.round(x),Math.round(y));fn();g.restore();
}
const col=n=>n%5, row=n=>Math.floor(n/5);
const dx=n=>46+col(n)*40,dy=n=>26+row(n)*32;
const near=(a,b)=>Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b))===1;
function ground(){
  // Seeded terrain keeps replays at the same forest crossing.
  let seed=709;
  function roll(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  rect(0,0,252,180,'#6d9957');
  for(let i=0;i<370;i++)rect(roll(252),roll(180),2+roll(7),1+roll(4),['#628648','#abc870','#8bb467','#669959'][roll(4)]);
  for(let y=0;y<180;y+=5){
    const start=225+Math.round(Math.sin(y/23)*5);
    rect(start,y,40,5,'#a2b373');
    rect(start+3,y,35,5,'#507866');
    rect(start+5,y,32,5,'#95d7c2');
    rect(start+7,y,30,5,'#50a5a0');
    rect(start+8+roll(15),y+roll(5),roll(6)+2,1,roll(3)?'#62bbb2':'#c1ecd1');
  }
  for(let y=47;y<72;y+=6){
    rect(219,y,33,6,'#6a563e');rect(220,y,32,5,'#b08d5b');rect(220,y,32,1,'#ebc98a');
    rect(223,y+1,2,3,'#654e32');rect(246,y+1,2,3,'#654e32')
  }
  function fir(x,y,color){
    at(x,y,()=>{
      rect(-7,-2,18,4,'#416445');
      rect(-2,-11,4,12,'#5f4938');rect(-2,-10,2,9,'#916a45');
      const colors=color?['#244c38','#35714c','#53894c','#9bb85f']:['#215248','#30735c','#469569','#87b967'];
      for(let i=0;i<3;i++) {
        const w=11-i*2,yy=-4-i*7;
        rect(-w,yy-6,2*w,7,colors[0]);rect(-w+1,yy-7,2*w-2,5,colors[1]);
        rect(-w+2,yy-10,w*2-5,5,colors[2]);rect(-w+2,yy-10,w-1,2,colors[3]);
        rect(-w+2,yy-8,3,4,colors[2]);
      }
      rect(-3,-31,6,6,colors[2]);rect(-3,-31,4,2,colors[3]);
    })
  }
  for(let x=3;x<224;x+=13)if(x<89||x>138)fir(x,12+roll(12),roll(2));
  for(let y=24;y<181;y+=17)fir(6+roll(6),y,roll(2));
  for(let x=26;x<222;x+=20){
    rect(x,12,18,6,'#644936');rect(x,12,18,3,'#a57a49');
    rect(x,8,4,14,'#79583a');rect(x,8,4,3,'#d3b477');
  }
  for(let i=0;i<10;i++)fir(8+i*28,194+roll(8),roll(2));
  for(let i=0;i<5;i++)fir(241+roll(8),[20,42,122,154,176][i],roll(2));
  rect(24,24,204,134,'#53713c');rect(24,25,204,131,'#675436');
  for(let n=0;n<20;n++){
    const dirt=[1,2,6,7,10,11,12,13,14,18].includes(n);
    at(dx(n)-20,dy(n),()=>{
      rect(0,0,39,31,dirt?'#b0a066':'#789555');rect(0,0,39,29,dirt?'#e2cd95':'#aacb76');
      rect(0,0,39,1,dirt?'#eedca7':'#c3dd8c');
      for(let i=0;i<12;i++)rect(roll(33)+1,roll(26)+1,2+roll(4),1+roll(2),
        dirt?(i%2?'#d4bc82':'#eedaa6'):(i%2?'#9abc66':'#b9d47d'));
      if(!dirt)for(const x of [3,31]){
        const y=5+roll(20);
        rect(x,y,3,2,'#78a94f');rect(x+3,y-2,1,3,'#62944d');
        if(roll(2))rect(x+3,y-3,2,2,roll(2)?'#fff3c9':'#f1ad63');
      }
    })
  }
}
ground();
const backdrop=document.createElement('canvas');
backdrop.width=504;backdrop.height=360;
backdrop.getContext('2d').drawImage(canvas,0,0);
const shadow=()=>{rect(-10,19,21,3,'#504d365e');rect(-7,18,15,5,'#4e463343')};
function scout(leader,shield){
  shadow();
  const ink='#283734', coat=leader?'#216449':'#276083', light=leader?'#44a765':'#4bb3ba';
  for(const x of [-6,1]){rect(x,15,5,6,ink);rect(x,18,4,2,'#6a4b37')}
  rect(-8,8,16,9,ink);rect(-7,9,14,7,coat);rect(-7,9,14,2,light);
  rect(-7,14,14,2,'#805739');rect(-1,14,3,2,'#f8d573');
  rect(-9,10,3,6,ink);rect(-9,11,3,4,'#dc9d64');
  rect(6,10,4,6,ink);rect(7,11,3,4,'#e2af71');
  rect(-7,-1,14,11,ink);rect(-6,0,12,8,'#b76f4a');rect(-5,2,10,6,'#f9c990');
  rect(-3,4,2,2,ink);rect(2,4,2,2,ink);
  if(leader){
    rect(-6,-1,12,4,'#553c2d');rect(-5,-2,10,2,'#775638');
    rect(-6,2,3,3,'#62422f');rect(3,2,3,1,'#5b402c');rect(-5,-1,5,1,'#a27946');
    rect(-6,8,12,2,'#edb449');
    // Blocky mallet and the copper edge of the wooden shield.
    rect(8,4,2,12,'#654731');rect(5,1,10,6,ink);rect(6,1,8,4,'#94a2a0');rect(6,1,8,1,'#ebeedc');
    rect(6,2,2,3,'#cad5c8');
    at(-9,shield?5:10,()=>{
      rect(-4,0,10,9,ink);rect(-3,1,8,9,shield?'#fff3a3':'#dbb36a');
      rect(-2,2,6,7,shield?'#218674':'#855339');rect(0,3,2,4,'#ffdb71');rect(-1,4,4,2,'#ffec9c')
    });
  }else{
    rect(-7,-1,14,5,'#255267');rect(-5,-2,10,2,'#447383');
    rect(-7,1,14,2,'#4a94a8');rect(-8,2,16,1,'#183d52');rect(2,1,2,2,'#f1bf58');
    rect(-6,8,12,2,'#90e4c6');rect(1,10,3,4,'#71cfae');rect(8,4,2,16,'#714e32');
    rect(7,3,4,4,'#6ca0a2');rect(8,3,3,2,'#d7ffea');
  }
}
function forestBeast(){
  shadow();
  const ink='#492d27';
  for(const x of [-8,3]){rect(x,15,5,6,ink);rect(x,17,4,2,'#8d4934')}
  rect(-10,4,20,14,ink);rect(-9,5,18,11,'#ad5832');rect(-8,4,16,6,'#df8144');
  for(const x of [-10,5]){rect(x,1,5,6,ink);rect(x+1,2,3,4,'#b55839')}
  rect(-5,1,10,5,'#c15d39');rect(-4,0,6,3,'#f19753');
  rect(-7,8,5,3,ink);rect(2,8,5,3,ink);rect(-5,9,2,2,'#fedf78');rect(3,9,2,2,'#fedf78');
  rect(-5,12,10,4,'#eea070');rect(-3,13,2,2,ink);rect(1,13,2,2,ink);
  for(const x of [-7,5]){rect(x,12,2,4,'#fff5bb')}
}

// A single round per puzzle. The shield and base AP costs follow proposal pp. 3, 6.
const chapters=[
  {name:'余盾',ap:2,friend:12,enemies:[[13,18]],goal:'让同伴至少剩 4 点生命',tip:'同伴就在右边。先举盾，留 1 AP 结束回合。'},
  {name:'抢先一步',ap:3,friend:13,enemies:[[8,6]],goal:'两人都不受伤',tip:'锤击只够得着上下左右。点箭头靠近 6 血林兽，再打出 6 点伤害。'},
  {name:'两面来袭',ap:3,friend:12,enemies:[[6,6],[13,18]],goal:'挡住夹击，让同伴至少剩 4 点生命',tip:'每只林兽都要出手。先看哪只能一锤击退，再想剩下 2 AP 怎么用。'}
];
let level=0, scene, history=[], finished=new Set(), animation=0;
const cells=[];
const enemyAt=n=>scene.enemies.find(e=>e.n===n&&e.hp>0);
const live=()=>scene.enemies.filter(e=>e.hp>0);
const target=()=>live().find(e=>near(e.n,scene.hero));
const canGuard=()=>scene.rule&&scene.shield&&near(scene.hero,scene.friend)&&scene.ap>0;
const moving=n=>near(n,scene.hero)&&n!==scene.friend&&!enemyAt(n);
const playMotion=matchMedia('(prefers-reduced-motion: reduce)');
function paint(fx,p){
  g.drawImage(backdrop,0,0,252,180);
  const s=scene;
  const glow=Math.sin(Math.PI*p);
  const tile=(n,c)=>rect(dx(n)-20,dy(n),39,31,c);
  tile(s.hero,'#ffe38283');tile(s.friend,'#51d8cf70');
  for(const e of live()){
    tile(e.n,'#d96b3a50');
    if(!s.over){
      const x=dx(e.n),y=dy(e.n)+18,x2=dx(s.friend),y2=dy(s.friend)+18;
      const a=Math.atan2(y2-y,x2-x);
      g.save();g.strokeStyle='#a63821';g.lineWidth=1.5;g.setLineDash([3,2]);g.beginPath();
      g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();g.restore();
      at(x2-Math.cos(a)*15,y2-Math.sin(a)*15,()=>{
        g.rotate(a);g.beginPath();g.moveTo(3,0);g.lineTo(-2,3);g.lineTo(-2,-3);g.closePath();
        g.fillStyle='#9f341d';g.fill()
      });
    }
  }
  if(canGuard()&&!s.over){
    const x=Math.min(dx(s.hero),dx(s.friend)),y=Math.min(dy(s.hero),dy(s.friend));
    rect(x,y+18,Math.abs(dx(s.hero)-dx(s.friend))+2,Math.abs(dy(s.hero)-dy(s.friend))+2,'#fffbbc');
  }
  for(const e of live()){
    const lunging=fx?.type==='resolve'?glow*.3:0;
    at(dx(e.n)+lunging*(dx(s.friend)-dx(e.n)),dy(e.n)+7+lunging*(dy(s.friend)-dy(e.n)),forestBeast);
  }
  at(dx(s.friend)+(fx?.type==='resolve'?Math.sin(p*19)*glow*2:0),dy(s.friend)+7,()=>scout(false));
  let x=dx(s.hero),y=dy(s.hero)+7;
  if(fx?.type==='walk'){x+=(dx(fx.from)-x)*(1-p)**2;y+=(dy(fx.from)+7-y)*(1-p)**2}
  if(fx?.type==='hit'){x+=(dx(fx.n)-x)*glow*.42;y+=(dy(fx.n)+7-y)*glow*.42}
  at(x,y-(fx?.type==='resolve'?0:glow*3),()=>scout(true,s.shield));
  if((fx?.type==='guard'||fx?.type==='hit')&&p<1){
    g.save();g.globalAlpha=1-p;
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      rect(dx(fx.n)+Math.cos(a)*(6+17*p),dy(fx.n)+17+Math.sin(a)*(6+11*p),3,3,'#fffa90')
    }
    g.restore()
  }
}
function animate(fx){
  cancelAnimationFrame(animation);
  if(!fx||playMotion.matches){paint(null,1);return}
  const now=performance.now();
  function step(t){
    const p=Math.max(0,Math.min(1,(t-now)/(fx.type==='resolve'?400:245)));
    paint(fx,p);
    if(p<1)animation=requestAnimationFrame(step);
  }
  step(now)
}
function message(head,body,tone=''){
  $('status').textContent=head;$('hint').textContent=body;$('report').dataset.tone=tone;
}
function guide(){
  const s=scene, count=live().length;
  if(count===0){message('林兽已退','点「结束回合」，确认队伍安全。');return}
  if(s.ap===0){message('没有行动点了','结束回合看结果，或者撤销上一步。没留 AP 就不能接应。','warn');return}
  if(s.shield){
    if(!s.rule)message('接应条款已撤下','只有队长能挡伤。同伴将独自承受攻击。','warn');
    else if(!near(s.hero,s.friend))message('离同伴太远','走到蓝衣同伴的上下左右，再留 1 AP。','warn');
    else if(count>s.ap)message('只能接应一次','还剩两只林兽。每次接应都要消耗 1 AP。','warn');
    else message('接应就绪',count===1&&s.ap===1?'现在结束回合，队长就能替同伴承担 3 点伤害。':'每次接应要留 1 AP，可以先锤击身边的林兽。');
    return
  }
  if(target()&&target().hp<=6){message('林兽已进入锤击范围','花 1 AP 锤击，就能阻止它出手。');return}
  if(s.ap===1){message('还剩 1 AP','只有举盾后还留 1 AP，才能接应。可撤销调整路线。','warn');return}
  message(count===2?'两只林兽瞄准同伴 · 各 8 伤害':'林兽瞄准同伴 · 8 伤害',s.rule?chapters[level].tip:'未装入接应条款。这一回合，即使举盾留点也不会分摊伤害。',s.rule?'':'warn');
}
function stamp(n,amount){
  const tag=document.createElement('span');tag.className='pop';tag.setAttribute('aria-hidden','true');tag.textContent='−'+amount;cells[n].append(tag);
  setTimeout(()=>tag.remove(),780);
}
function render(fx){
  const s=scene;
  $('title').textContent='林地接应 · '+chapters[level].name;
  $('objective').textContent='目标　'+chapters[level].goal;
  $('captain').textContent=$('hp1').value=s.hp;
  $('ally').textContent=$('hp2').value=s.ally;
  $('ap').textContent=s.ap;
  $('pips').innerHTML=[1,2,3].map(n=>'<i class="'+(n<=s.ap?'on':'')+'"></i>').join('');
  $('rule').checked=s.rule;$('rule').disabled=history.length>0||s.over;
  $('guard').disabled=s.shield||s.ap<1||s.over;
  $('guard').innerHTML=s.shield?'已举盾 ✓':'举盾 <small>1 AP</small>';
  $('strike').disabled=!target()||s.ap<1||s.over;
  $('end').disabled=s.over;
  $('actions').hidden=s.over;
  $('undo').hidden=s.over;$('undo').disabled=!history.length;
  $('next').hidden=!s.over||!s.win;
  $('next').textContent=level===2?'从头再玩 ↻':'下一关 →';
  document.querySelectorAll('[data-level]').forEach((el,i)=>{
    el.setAttribute('aria-current',String(i===level));el.classList.toggle('done',finished.has(i))
  });
  cells.forEach((el,n)=>{
    const other=enemyAt(n),move=moving(n)&&s.ap>0&&!s.over;
    const reach=other&&near(n,s.hero)&&s.ap>0&&!s.over;
    const hero=n===s.hero,friend=n===s.friend;
    const direction={1:'→','-1':'←',5:'↓','-5':'↑'}[n-s.hero];
    const stats=hero?(s.shield?'盾 ':'队长 ')+s.hp:friend?'同伴 '+s.ally:other?'林兽 '+other.hp:'';
    const pos='第 '+(row(n)+1)+' 行第 '+(col(n)+1)+' 格';
    el.className=move?'walk':reach?'hit':'';
    el.disabled=!(move||reach||(!s.over&&other));
    el.setAttribute('aria-label',pos+(move?' 移动 1 AP':stats?' '+stats:' 空地')+(reach?' 锤击 6 伤':''));
    el.innerHTML=stats?'<span class="unit '+(friend?'friend':other?'beast':s.shield?'guarded':'')+'">'+stats+'</span>':move?'<span>'+direction+'</span>':'';
  });
  animate(fx);
  if(!s.over)guide()
}
function remember(){history.push(JSON.stringify(scene))}
function stepTo(n){
  if(scene.over||scene.ap<1)return;
  if(enemyAt(n)){
    if(near(n,scene.hero))hit(enemyAt(n));
    else message('林兽离得太远','队长走到林兽的上下左右才能锤击。每走一格花 1 AP。','warn');
  }else if(moving(n)){
    remember();const from=scene.hero;scene.hero=n;scene.ap--;render({type:'walk',from})
  }
}
function hit(enemy){
  if(!enemy||scene.ap<1||scene.over)return;
  remember();enemy.hp=Math.max(0,enemy.hp-6);scene.ap--;render({type:'hit',n:enemy.n});stamp(enemy.n,6);
  if(level===2&&live().length===1&&scene.ap===2&&!scene.shield)message('还剩一只林兽 · 8 伤害','一锤打不倒它。你还有 2 AP，可以举盾再留 1 点。');
}
function finish(){
  if(scene.over)return;
  const s=scene;
  let cost=0,share=0;
  for(const e of live()){
    if(s.ally<=0)break;
    const take=canGuard()?Math.min(3,s.hp-1):0;
    if(take){s.ap--;s.hp-=take;share+=take}
    s.ally=Math.max(0,s.ally-8+take);cost+=8;
  }
  s.over=true;
  s.win=level===1?cost===0:s.ally>=4;
  if(s.win)finished.add(level);
  render({type:'resolve'});
  if(share)stamp(s.hero,share);if(cost)stamp(s.friend,cost-share);
  const summary=cost?'来袭 '+cost+' 点，队长分担 '+share+' 点，同伴承受 '+(cost-share)+' 点。':'林兽被击退，没有机会出手。';
  let note='';
  if(s.win)note=[ '同伴保住了 4 点生命。重来时撤下条款，可以比较同一击。','两次移动后补一锤，全队毫发无伤。','先消掉一次攻击，再用余盾接住另一次。'][level];
  else if(level===1)note='试着先往上走一格，再往右走一格，用最后 1 AP 锤击。';
  else if(level===2&&live().length===2)note='先锤击上方 6 血林兽，再举盾留 1 AP。';
  else if(!s.rule)note='本次没装入条款。重来后勾选接应条款再试一次。';
  else note='站在同伴身边，举盾后留 1 AP 再结束回合。';
  const cleared=finished.size===3;
  message(s.win?(cleared?'三关达成 · 平安回营':'达成目标 · '+finished.size+' / 3'):'未达目标 · 再试一次',summary+note,s.win?'won':'over');
}
function start(n){
  level=n;history=[];
  const c=chapters[n];
  scene={hero:11,friend:c.friend,hp:30,ally:9,ap:c.ap,shield:false,over:false,rule:true,enemies:c.enemies.map(([n,hp])=>({n,hp}))};
  render()
}
for(let i=0;i<20;i++){
  const button=document.createElement('button');button.dataset.cell=i;
  button.addEventListener('click',()=>stepTo(i));cells.push(button);$('tiles').append(button)
}
document.querySelectorAll('[data-level]').forEach((el,i)=>el.addEventListener('click',()=>start(i)));
$('rule').addEventListener('change',()=>{scene.rule=$('rule').checked;render()});
$('guard').addEventListener('click',()=>{
  if(scene.shield||scene.ap<1||scene.over)return;
  remember();scene.shield=true;scene.ap--;render({type:'guard',n:scene.hero})
});
$('strike').addEventListener('click',()=>hit(target()));
$('undo').addEventListener('click',()=>{if(history.length&&!scene.over){scene=JSON.parse(history.pop());render()}});
$('restart').addEventListener('click',()=>start(level));
$('end').addEventListener('click',finish);
$('next').addEventListener('click',()=>{if(level===2)finished.clear();start((level+1)%3)});
start(0)
})();
