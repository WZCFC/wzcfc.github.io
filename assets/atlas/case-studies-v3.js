// Inline case diagrams. No game runtime, external services or saved state.
(() => {
  'use strict';
  const handoffs = [
    ['忍宗の战','/assets/optimized-20260930/ninja-battle-runtime-20260929.webp','./ninja-war.html',
      '程序同伴做出了能瞄准、碰撞的弹射原型。','我提议把三个角色球改成一个角色带几种忍术，和团队一起定下方向。','把弹射接进战斗、奖励与成长，交出可试玩的版本。',
      '我把一次弹射往后推到下一关，和程序一起复查操作与结果。'],
    ['Riff Bounce','/assets/optimized-20260930/riff-bounce-wave-bounce-current-build.webp','./riff-bounce.html',
      '我们尝试把跑酷、物理鼓机和 MIDI 制谱接在一起。','我和程序商量后停下制谱，留下时机判定和局内成长。','团队把第二个方向做成了能打完一局的试玩版。',
      '我得说清楚哪些工作先停，让团队把剩余时间留给能交付的一局。'],
    ['恶魔台球','/assets/devil-billiards/taptap-gameplay-20260929.jpg','./devil-billiards.html',
      '文案同伴提出了这款游戏的核心创意。','我复现试玩问题、整理需求与提示词，协助排查技术阻塞。','我补充音效与素材，和团队一起交付公开试玩版。',
      '我负责把发现的问题交给队友复查。现有记录还不能确认每项反馈都已修好。']
  ];

  // Each crop is a percentage rectangle on the same source frame.
  const shots = {
    billiards: [
      [[83.5,2,16,14], '01　准备', '右上角写着「你的回合」','我会先问这杆该谁来打。',
       '我会固定球位和轮次，再挪动提示做对照。画面上写着谁的回合，还要看玩家能不能据此开始操作。'],
      [[39,28,25,32], '02　出手', '白球与折返的红线','我会请他指一指打算往哪里送球。',
       '我会先记下他依据哪段线瞄准，再看出手后追的是哪颗球。这里沿用出手前的公开图，红线只能说明瞄准提示。'],
      [[34,24,33,38], '03　停球', '记下原球位，等停稳再核对','这张图没有记录落点。',
       '下一轮验收时，我会补一张停球后的画面，再请玩家说明下一步准备做什么，区分没看懂换手和还在想球路。']
    ],
    riff: [
      [[71,67,18,16], '01　看反弹', '右轨出现弧形音波','画面上的亮光在第三条轨道。',
       '我先把这次反弹的位置圈出来。它说明右边有特效，单凭这一点还不知道刚才按的那条轨道有没有命中。'],
      [[43,91.6,14,8], '02　看判定', '中轨按空，伤害为零','EMPTY · LANE 2 · NO DAMAGE',
       '我读的是底部的判定。它指向第二条轨道，和亮起的右轨是两处信息。仅凭这帧不能断定玩家按早了。'],
      [[34,68,62,31.8], '03　并排核对', '输入在中轨，反弹在右轨','核对轨道后，再回看输入时机。',
       '下一颗来时，我会看玩家先换轨道，还是在同一条轨道上提早按。要判断他读懂了哪条反馈，还得听他解释。']
    ]
  };

  function mount(root) {
    const type = root.dataset.study;
    const query = sel => root.querySelector(sel);
    const controls = [...root.querySelectorAll('button[data-st-action]')];
    const result = query('[data-st-result]');
    const slots = Object.fromEntries([...root.querySelectorAll('[data-st-slot]')].map(el=>[el.dataset.stSlot,el]));
    const write = values => Object.entries(values).forEach(([key,value])=>{ slots[key].textContent=value });
    const state = {team:0,relic:0,word:[false,false],combined:false,record:0,moment:0,
      recipe:1,resource:1,scene:0,rule:1,counter:1,shot:1,ball:[false,false,false],cue:0};
    const make = (tag,text='') => {const el=document.createElement(tag);el.textContent=text;return el};
    function jam() {
      const [title,src,href,first,second,third,line]=handoffs[state.team];
      const img=query('[data-st-shot]'),link=query('[data-st-jump]');
      img.src=src;img.alt=title+' 作品画面';link.href=href;link.textContent='看《'+title+'》 ↗';
      write({first,second,third});return line;
    }
    function ninja() {
      const boosted=state.relic;
      write(boosted ? {speed:'↑ 更快',impact:'↓ 减弱',knock:'↓ 减弱',push:'击退变短'} :
                        {speed:'原速',impact:'原力度',knock:'原力度',push:'原有击退'});
      return boosted ? '发射更快，撞击和击退却一起减弱。要靠连撞过关，我会先重新找角度，看看还能不能把第一个敌人推到第二个身上。' :
        '我想靠击退制造第二次碰撞，先看敌人之间的间距。虚线只表示变化方向，具体落点要看实机。';
    }
    function words() {
      const [one,two]=state.word;
      write({one:one?'我':'空',two:two?'想':'空',rank:state.combined?'二级灵感':'组合结果',outcome:state.combined?'钻牛角尖':'？'});
      slots.one.classList.toggle('has-word',one);slots.two.classList.toggle('has-word',two);
      root.classList.toggle('has-result',state.combined);
      if(state.combined) return '我在实机里核到了这张结果卡。设计稿里收下「我」还会多一个回答，那条分支尚未在实机里验到。';
      if(one&&two) return '「我」和「想」都进了组合槽。确认组合，看看上一步的阅读能换来什么。';
      if(one||two) return '手上只有「'+(one?'我':'想')+'」，还缺一个「'+(one?'想':'我')+'」。如果直接读过去，这一组就先用不了。';
      return state.tried ? '两个组合槽都是空的。先选中对白里的「我」和「想」，再确认组合。':'原型里要长按收词。这里我把操作缩成点选，看看漏收一个词会少掉什么。';
    }
    function record() {
      return state.record?'按设计，提交后显示等待，下一站仍是检查室。后续医护回应还没验完，我会单独核对玩家是否知道记录送出去了。':
        '按设计，玩家可以只留给自己看，照样去下一站。没有提交也可能是主动保留隐私，不能直接算作操作失败。';
    }
    function focus() {
      const [[x,y,w,h],key,label,check,line]=shots[type][state[type==='riff'?'cue':'moment']];
      write({key,label,check});
      Object.assign(query('.st-mark').style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
      const ratio=type==='riff'?1600/872:1080/603;
      // Fit the entire marked crop in a letterboxed viewport, preserving image aspect ratio.
      const zoom=query('.st-zoom');
      zoom.style.setProperty('--crop-ratio', String(ratio*w/h));
      zoom.style.backgroundSize=(10000/w)+'% auto';
      zoom.style.backgroundPosition=(100*x/(100-w))+'% '+(100*y/(100-h))+'%';
      return line;
    }
    function oak() {
      const gate=!!state.recipe,rod=!!state.resource;
      const boards=(gate?1:4)+Number(!rod);
      const rods=(gate?4:1)+Number(rod);
      for(const [name,count,extra] of [['boards',boards,!rod],['rods',rods,rod]]) {
        const host=query('[data-st-parts="'+name+'"]');
        const parts=Array.from({length:count},(_,i)=>{
          const icon=make('i');icon.classList.toggle('st-extra-unit',extra&&i===count-1);return icon;
        });
        host.replaceChildren(...parts);
      }
      const good=boards>=2&&rods>=2;
      const product=good?(gate?'做出 1 扇门':'做出 4 段栅栏'):(gate?'还缺 1 块木板':'还缺 1 根木棍');
      write({boards:boards+' 块',rods:rods+' 根',start:gate?'起始 1 板 4 棍':'起始 4 板 1 棍',product});
      root.classList.toggle('has-result',good);
      return good ? '扣掉 2 块木板和 2 根木棍，剩下'+(gate?' 2 根木棍':' 2 块木板')+'。保留补法，切换上面的目标，结果会变。':
        '背包里共有 6 件材料，'+(gate?'木板':'木棍')+'却只有 1 件，合成失败且没有扣料。再试着只换补进来的那件。';
    }
    function shield() {
      const dual=!!state.scene;
      const moves=dual?(state.counter?['补刀','举盾','接应']:['举盾','接应','接应']):['举盾',state.rule?'接应':'未用'];
      const count=dual&&!state.counter?2:1,guard=dual||state.rule;
      const loss=count*8,share=guard?count*3:0;
      const leader=30-share,ally=Math.max(0,9-loss+share);
      root.querySelectorAll('[data-st-plan]').forEach(el=>{el.hidden=Number(el.dataset.stPlan)!==state.scene});
      query('[data-st-resource]').replaceChildren(...moves.map((label,index)=>make('span',(index+1)+' '+label)));
      for(const [key,hp,max] of [['leader',leader,30],['ally',ally,9]]) {
        const group=query('[data-st-hp="'+key+'"]');
        if(!group.firstChild) group.append(make('i'));
        group.firstChild.style.width=(100*hp/max)+'%';
      }
      write({start:dual?'两只林兽  /  3 AP，已装入条款':'一只林兽  /  2 AP，队长紧挨同伴',
        ap:dual?'每格 1 AP。上方林兽只剩 6 血，补刀能阻止它出手。':'每格 1 AP。举盾后结束回合，接应生效时再扣 1 AP。',
        leader:'30 → '+leader,ally:'9 → '+ally,hits:'来袭 '+loss+' 点，队长承担 '+share+' 点，同伴承受 '+(loss-share)+' 点。'});
      if(dual) return state.counter?'先花 1 AP 阻止一次攻击，再用举盾和接应分掉 3 点伤害。同伴剩 4 血，达成目标。':
        '留 2 AP 能接应两次，可同伴还是要挨 10 点。先处理上方那只林兽，少挨一击，再算一次。';
      return state.rule?'同伴多留了 3 血，代价是队长少 3 血，还要留 1 AP。换到两面来袭，我再看只靠接应够不够。':
        '撤掉条款，举盾后还剩 1 AP 也帮不上同伴。全队仍要承受 8 点，区别在于谁先撑不住。';
    }
    function well() {
      const mode=state.shot;
      const plan=mode===2;
      query('.st-shot-steps').hidden=plan;query('.st-material').hidden=!plan;
      const steel=state.ball.filter(Boolean).length;
      const max=60+steel*60+(3-steel)*36;
      write({exit:mode?'出井前碎裂':'安全出井',cash:mode?'＋0':'＋60',
        tip:mode?'左侧出发，同样攒到 60 点，只有这一颗的待结金额清零。':'从正中发射钢珠，基础价值 10。先攒到 20，过下一层后攒到 60。',
        status:plan?'已有 60 ＋ 三球理论上限':'已入账  /  挑战目标',sum:plan?max:60,
        meter:plan?(max<180?'还差 '+(180-max)+' 点':'最多超过目标 '+(max-180)+' 点'):'还差 120 点，剩 '+(5-mode-1)+' 颗'});
      query('.st-meter').style.setProperty('--added',plan?(max-60)/240*100+'%':'0%');
      query('.st-balls').querySelectorAll('button').forEach((btn,i)=>{
        const kind=state.ball[i]?'钢珠':'橡胶';
        btn.querySelector('span').textContent=kind+' × 6';
        btn.setAttribute('aria-label','第'+(i+3)+'颗为'+kind+'，切换球种');
      });
      if(plan) return steel ? '钢珠每颗最多赚 60，橡胶最多赚 36。这种搭配有机会达标，前提是弹珠能带着足够的倍率安全出井。':
        '橡胶更耐撞，可三颗全拿满也只能再赚 108 点。点任意一颗换成钢珠，看看上限够不够。';
      return mode?'第二颗没有带钱出来。先前的 60 点还在，这时我想看玩家会怎样选剩下三颗球。':'上层和下层都只改变待结金额。等钢珠过了井口的齿轮，60 点才算到手。';
    }
    const draw={jam,ninja,words,record,billiards:focus,oak,shield,well,riff:focus}[type];
    if(!draw)return;
    function render() {
      controls.forEach(btn=>{
        const {stAction:key,stValue:value}=btn.dataset;
        if(value==null)return;
        const on=Array.isArray(state[key])?state[key][Number(value)]:state[key]===Number(value);
        btn.setAttribute('aria-pressed',String(on));
      });
      root.dataset.view=String(({jam:state.team,ninja:state.relic,record:state.record,billiards:state.moment,riff:state.cue,well:state.shot})[type]??0);
      result.textContent=draw();
    }
    root.addEventListener('click',event=>{
      const btn=event.target.closest('button[data-st-action]');
      if(!btn||!root.contains(btn))return;
      const key=btn.dataset.stAction,index=Number(btn.dataset.stValue);
      if(key==='word'||key==='ball') {
        state[key][index]=!state[key][index];state.combined=false;state.tried=false;
      } else if(key==='reset') {
        state.word=[false,false];state.combined=false;state.tried=false;
      } else if(key==='combine') {
        state.tried=true;state.combined=state.word.every(Boolean);
      } else state[key]=index;
      render();
    });
    render();root.hidden=false;
  }
  document.querySelectorAll('[data-study]').forEach(mount);
})();
