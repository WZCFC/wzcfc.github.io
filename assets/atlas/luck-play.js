(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('well'), ctx = canvas.getContext('2d');
  const rail = $('angle'), fire = $('fire'), status = $('status');
  const choices = [...document.querySelectorAll('[data-kind]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const W = 420, H = 560, R = 10, PI = Math.PI, TAU = PI * 2;
  const shotCount = 5, target = 180, gravity = 520, dt = 1 / 200;
  const stocks = {
    steel: { value: 10, hp: 2, bounce: .66, color: '#b7deec' },
    rubber: { value: 6, hp: 4, bounce: .81, color: '#ff855a' }
  };
  // The five launch positions and two gates are unique to this short challenge.
  const launchers = [210, 120, 300, 155, 265];
  const pins = [], gates = [222, 431];
  function row(y, xs, r = 7, hazard = false) {
    xs.forEach(x => pins.push({x, y, r, hazard}));
  }
  row(107, [61, 145, 275, 359], 8);
  row(143, [102, 177, 243, 318], 9);
  row(172, [65, 355], 14, true);
  row(186, [136, 284]);
  row(267, [78, 157, 263, 342], 8);
  row(303, [120, 300], 15);
  row(311, [60, 179, 241, 360], 9);
  row(354, [99, 150, 270, 321]);
  row(386, [64, 356], 14, true);
  row(395, [111, 177, 243, 309], 8);
  row(474, [73, 347], 13);
  row(474, [143, 277], 13, true);
  row(493, [185, 235]);
  const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
  const money = () => active.value * rate;
  const gearHit = new Set();
  let kind = 'steel', active = stocks.steel, angle = 0, cash = 0, left = shotCount;
  let rate = 0, hp = active.hp, state = 'aim', ball, launchX, age = 0;
  let sparks = [], trail = [], pops = [], raf = 0, previous = 0, elapsed = 0;
  let dragging = null, contacts = new Map();
  const tint = ['#fff8de','#77eadb','#ffc05a'];

  function speak(message, tone = '') {
    status.textContent = message;
    status.dataset.tone = tone;
  }
  function hud() {
    $('money').textContent = cash;
    $('pending').textContent = money();
    $('progress').value = cash;
    $('balls').textContent = left;
    canvas.dataset.state = state;
    canvas.dataset.hp = hp;
    canvas.dataset.multiplier = rate;
    const busy = state !== 'aim';
    rail.disabled = busy;
    fire.disabled = state === 'flight';
    fire.textContent = state === 'over' ? '再来一局' : busy ? '弹珠下落中' : '挥锤发射';
    choices.forEach(el => {
      el.disabled = busy;
      el.setAttribute('aria-pressed', el.dataset.kind === kind);
    });
  }
  function aim(value) {
    if (state !== 'aim') return;
    angle = clamp(Math.round(value), -48, 48);
    rail.value = angle;
    $('degrees').textContent = (angle > 0 ? '+' : '') + angle + '°';
    redraw();
  }
  function load() {
    launchX = launchers[shotCount - left];
    state = 'aim';
    active = stocks[kind];
    hp = active.hp;
    gearHit.clear();
    contacts.clear();
    ball = null;
    trail = [];
    hud();
    aim(angle);
  }
  function reset() {
    kind = 'steel'; angle = 0; cash = 0; left = shotCount; rate = 0;
    sparks = []; pops = []; dragging = null;
    load();
    speak('拖动瞄准，避开红齿轮。5 球挑战 180 点。');
  }
  function projection() {
    const a = angle * PI / 180, vx = Math.sin(a), vy = Math.cos(a);
    return {x: launchX + 28 * vx, y: 33 + 28 * vy, vx: 220 * vx, vy: 220 * vy};
  }
  function launch() {
    if (state === 'over') {reset(); return;}
    if (state !== 'aim') return;
    dragging = null;
    ball = projection();
    state = 'flight'; left--; age = 0; elapsed = 0; previous = 0;
    spread(ball.x,ball.y,'#ffdf81',10);
    speak('穿过倍率槽累加收益，安全出井才入账。');
    hud(); animate();
  }
  function reward(index) {
    const mid = ball.x >= 144 && ball.x < 276;
    const gain = (mid ? 2 : 1) * (index + 1);
    if (index === 0) ball.firstGain = gain;
    rate += gain;
    spread(ball.x, ball.y, tint[index + 1], 14);
    pop(ball.x,ball.y-22,'+' + gain, tint[index + 1]);
    speak('倍率累加 ×' + rate + '，待结算 ' + money() + ' 点。耐久还剩 ' + hp + '。');
    hud();
  }
  function finish(broken) {
    const amount = money();
    if (!broken) cash += amount;
    const event = broken ? '损毁，丢失待结算 ' + amount + ' 点。' :
      active.value + ' × (' + ball.firstGain + '＋' + (rate-ball.firstGain) + ')，入账 ' + amount + ' 点。';
    spread(ball.x, ball.y, broken ? '#ff654f' : '#ffcb61', 26);
    pop(ball.x,ball.y-15,broken ? '损毁' : '+' + amount,broken ? '#ff8a76' : '#ffde7a');
    rate = 0; ball = null; trail = [];
    if (left === 0) {
      state = 'over';
      hud();
      speak(event + '共 ' + cash + ' 点，' + (cash >= target ? '挑战成功！' : '还差 ' + (target - cash) + ' 点。'),cash >= target ? 'good' : '');
    } else {
      load();
      speak(event + (cash >= target ? '目标已达成！' : '发射位已换，重新瞄准。'),broken ? 'bad' : 'good');
    }
  }
  // At 200 Hz, a capped shot travels under 4 px per step, much less than a pin radius.
  function step() {
    age += dt;
    const b = ball;
    b.vy = Math.min(705,b.vy + gravity*dt);
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < 47) { b.y = 47; b.vy = Math.abs(b.vy) * .65; }
    if (b.x < 35 || b.x > 385) {
      b.x = clamp(b.x,35,385);
      b.vx *= -.82;
      spread(b.x,b.y,'#dfba75',3);
    }
    for (const pin of pins) {
      const dx=b.x-pin.x, dy=b.y-pin.y, reach=R+pin.r;
      if (dx*dx+dy*dy >= reach*reach) continue;
      const d=Math.hypot(dx,dy)||1, nx=dx/d, ny=dy/d;
      b.x=pin.x+nx*(reach+.05); b.y=pin.y+ny*(reach+.05);
      const speed = b.vx*nx+b.vy*ny;
      if (speed >= 0) continue;
      b.vx -= (1+active.bounce)*speed*nx;
      b.vy -= (1+active.bounce)*speed*ny;
      if (Math.abs(nx)<.025 && ny<0) b.vx += pin.x>210 ? -21 : 21;
      if (speed < -38) {
        contacts.set(pin,.18);
        spread(b.x-R*nx,b.y-R*ny,pin.hazard?'#ff513a':'#bdebdc',5);
      }
      if (pin.hazard && !gearHit.has(pin)) {
        gearHit.add(pin); hp--;
        pop(b.x,b.y-15,'耐久 −1','#ff917a');
        if (hp === 0) {finish(true);return;}
        speak('碰到红齿轮，耐久还剩 ' + hp + '。待结算 ' + money() + ' 点。','bad'); hud();
      }
    }
    if (b.y >= gates[0] && !b.upper) {b.upper=true;reward(0);}
    if (b.y >= gates[1] && !b.lower) {b.lower=true;reward(1);}
    if (b.y >= 529) {finish(false);return;}
    // Nudge an exactly balanced shot away from the top of a pin.
    if (age > 5 && Math.abs(b.vy)<18 && Math.abs(b.vx)<25) b.vx = b.x>210 ? -68 : 68;
  }
  function spread(x,y,color,n) {
    if(calm.matches)return;
    for(let i=0;i<n;i++) {
      const direction=Math.random()*TAU, v=25+Math.random()*126;
      sparks.push({x,y,vx:Math.cos(direction)*v,vy:Math.sin(direction)*v,
        time:.15+Math.random()*.28,color});
    }
  }
  function pop(x,y,label,color) {
    if (!calm.matches) pops.push({x:clamp(x,74,346),y,label,color,time:.76});
  }
  function animate() { if(!raf) raf=requestAnimationFrame(frame); }
  function frame(now) {
    raf=0;
    const delta=previous?clamp((now-previous)/1000,0,.05):1/60;
    previous=now;
    // Keep the opening shot legible. Long rebounds can speed up without changing the physics step.
    elapsed+=delta * (1 + clamp((age-2)*.25,0,.85));
    while (state==='flight' && elapsed>=dt) {step();elapsed-=dt;}
    if (ball && !calm.matches) {
      trail.push({x:ball.x,y:ball.y});
      if (trail.length>12)trail.shift();
    }
    for(const [k,v] of contacts) { if(v>delta)contacts.set(k,v-delta); else contacts.delete(k); }
    sparks=sparks.filter(p=>(p.time-=delta)>0);
    pops=pops.filter(p=>(p.time-=delta)>0);
    sparks.forEach(p=>{p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=250*delta;});
    redraw();
    if (ball || pops.length || sparks.length || contacts.size) animate();
    else previous=0;
  }
  // Brass cabinet artwork is painted once at double resolution.
  const plate = document.createElement('canvas');
  plate.width=canvas.width;plate.height=canvas.height;
  let g=plate.getContext('2d');
  g.scale(2,2);
  function rect(x,y,w,h,c) {
    g.fillStyle=c;g.fillRect(x,y,w,h);
  }
  function round(x,y,r,c) {
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill();
  }
  function band(x,y,w,h,colors,across=false) {
    const paint = g.createLinearGradient(x,y,across?x+w:x,across?y:y+h);
    colors.forEach((c,i)=>paint.addColorStop(i/(colors.length-1),c));
    rect(x,y,w,h,paint);
  }
  function stroke(x,y,a,b,c,width=1) {
    g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=width;g.strokeStyle=c;g.stroke();
  }
  function print(x,y,str,size,color,outline=false) {
    g.font='bold '+size+'px "Bahnschrift","Microsoft YaHei",sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    if(outline){g.lineWidth=4;g.strokeStyle='#0b171d';g.strokeText(str,x,y);}
    g.fillStyle=color;g.fillText(str,x,y);
  }
  function glow(x,y,r,color) {
    const c=g.createRadialGradient(x,y,0,x,y,r);
    c.addColorStop(0,color);c.addColorStop(1,'transparent');
    rect(x-r,y-r,2*r,2*r,c);
  }
  function screw(x,y) {
    round(x,y,5,'#140e0a');round(x,y-1,3.9,'#dba962');round(x,y,3,'#9d693b');
    stroke(x-2,y+2,x+2,y-2,'#372b24',1.5);
  }
  const brass=['#55331e','#c38946','#ffda87','#b57a3f','#603916'];
  function paintBoard() {
    band(0,0,W,H,['#18292c','#0a1620','#092027','#10252a']);
    glow(210,258,265,'#2e605979');
    for(let i=-560;i<430;i+=18){
      stroke(i,0,i+560,560,'#7bb6a311');stroke(420-i,0,-140-i,560,'#7bb6a311');
    }
    for(let i=0;i<3;i++) {
      const y=[145,328,477][i];
      for(let x=0;x<=1;x++){
        const flip=x?-1:1;
        const a=x?395:25;
        for(let j=0;j<3;j++){
          stroke(a,y-63-j*9,a+flip*(46+j*6),y,'#deb16036',1.2);
          stroke(a,y+63+j*9,a+flip*(46+j*6),y,'#deb16036',1.2);
        }
      }
    }
    for (const [i,y] of gates.entries()) {
      const hue=i?'#ffca61':'#70e6d8', base=i?'#493520':'#163c3c';
      [[25,144],[144,276],[276,395]].forEach(([x,end],j)=>{
        const mid=j===1,w=end-x;
        rect(x,y-17,w,36,'#0008');rect(x,y-15,w,30,base);
        if(mid)rect(x,y-14,w,28,hue+'28');
        rect(x,y-15,w,1.5,hue);rect(x,y+14,w,1,hue);
        for (const side of [1,-1]) {
          const cx=x+w/2+side*(w/2-22);
          for(let k=-1;k<=1;k++) {
            const t=k*7+y-3;
            stroke(cx-4,t,cx,t+4,hue+'9a',1.7);stroke(cx,t+4,cx+4,t,hue+'9a',1.7);
          }
        }
        print(x+w/2,y+1,'+'+((i+1)*(mid?2:1)),mid?26:20,mid?'#fff5cf':hue);
        if(j)band(x-2,y-16,5,32,brass,true);
      });
    }
    for (const x of [0,395]) {
      rect(x,0,25,H,'#251f1e');band(x+2,0,21,H,brass,true);
      band(x+6,0,13,H,['#130e0c','#5d4030','#251c19'],true);
      for(let i=0;i<24;i++) {
        const y=i*21+28;
        rect(x+9,y-1,7,13,'#16181a');
        rect(x+10,y,5,9,i%5===0?'#ffce7c':'#af7643');
        if(i%5===0)glow(x+12,y+4,17,'#ffba5048');
      }
      for(let i=0;i<6;i++){
        const y=64+i*88;
        band(x,y,25,18,['#cc8c4b','#613d28','#34251b']);
        screw(x+12,y+9);
      }
    }
    band(0,0,420,19,brass);rect(26,5,368,9,'#332219');
    for(let i=0;i<35;i++)rect(33+i*10,6,3,7,'#ba8344');
    band(0,529,420,31,brass);
    rect(25,532,370,24,'#102a2a');
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const x=29+j*250+i*17;stroke(x,551,x+9,536,'#d8a65c',6);
    }
    print(210,545,'▼  入账  ▼',17,'#ffdc8d');
    for (const x of [12,408])for(const y of [10,544])screw(x,y);
    for(const pin of pins)if(!pin.hazard)peg(pin);
  }
  function peg({x,y,r}) {
    round(x,y+3,r+2,'#06151a');
    round(x,y,r+1,'#090d12');
    round(x,y,r,'#aa733a');
    round(x,y-1,r-1,'#ffd792');
    round(x,y,r-2,'#88633c');
    round(x,y-1,r-3,'#f3b962');
    round(x-1.5,y-2.5,2,'#fff7c6');
  }
  function wheel(pin) {
    const {x,y,r}=pin, spent=gearHit.has(pin);
    glow(x,y,2*r,spent?'#73624c40':'#e3351e66');
    g.save();g.translate(x,y);
    if(!calm.matches)g.rotate(age*.8);
    g.beginPath();
    for(let i=0;i<36;i++) {
      const a=i*TAU/36, z=i%4<=1?r+2:r-2;
      g.lineTo(Math.cos(a)*z,Math.sin(a)*z);
    }
    g.closePath();g.fillStyle=spent?'#806668':'#ff6140';g.fill();g.lineWidth=1;
    g.strokeStyle=spent?'#988479':'#ffbc8b';g.stroke();g.restore();
    round(x,y,r-4,spent?'#2e292d':'#7b241b');
    print(x,y+1,spent?'–':'!',16,'#fff1c8');
  }
  function marble(x,y) {
    const paint=g.createRadialGradient(x-3,y-4,1,x,y,R);
    const colors=kind==='steel'?['#fff','#e6fbff','#80b1cc','#3f5b74','#b5eaff']:['#fff8ca','#ffce99','#ff8852','#a4281b','#ff9464'];
    colors.forEach((c,i)=>paint.addColorStop(i/4,c));
    round(x,y+2,R+1,'#050c13b0');round(x,y,R,paint);round(x-3,y-4,2,'#fff');
  }
  function launcher() {
    const x=launchX,y=33;
    g.save();g.translate(x,y);g.rotate(-angle*PI/180);
    band(-13,0,26,30,brass,true);band(-17,22,34,8,brass);
    round(0,0,19,'#091718');round(0,0,17,'#ddaa64');round(0,0,14,'#29434a');
    stroke(-5,0,0,6,'#f8d886',2);stroke(0,6,5,0,'#f8d886',2);g.restore();
    const side=x<210?309:98;
    print(side,41,'耐久',15,'#ead9af');
    for(let i=0;i<active.hp;i++){
      const l=side-12*(active.hp-1)+24*i;
      rect(l-9,55,18,8,i<hp?'#6fe6c9':'#4e3c35');
    }
    if(state!=='aim')return;
    const b=projection();
    for(let j=1;j<25;j++) {
      const t=.033*j,X=b.x+t*b.vx,Y=b.y+t*b.vy+.5*gravity*t*t;
      if(X<35||X>385||Y>204||pins.some(pin=>Math.hypot(X-pin.x,Y-pin.y)<pin.r+R))break;
      round(X,Y,Math.max(1,3-j*.08),'#faf7cece');
    }
    marble(b.x,b.y);
  }
  function redraw() {
    g.drawImage(plate,0,0,W,H);
    for(const pin of pins)if(pin.hazard)wheel(pin);
    if(!calm.matches)for(const [p,l] of contacts)glow(p.x,p.y,p.r*3,'rgba(255,222,151,'+l*4+')');
    launcher();
    if(ball) {
      trail.forEach((p,i)=>{g.globalAlpha=.055*i;round(p.x,p.y,2+i*.5,active.color);});
      g.globalAlpha=1;glow(ball.x,ball.y,26,active.color+'a0');marble(ball.x,ball.y);
    }
    for(const p of sparks){
      g.globalAlpha=Math.min(1,p.time*5);stroke(p.x,p.y,p.x-.05*p.vx,p.y-.05*p.vy,p.color,2.5);
    }
    for(const p of pops) {
      g.globalAlpha=Math.min(1,p.time*4);
      print(p.x,p.y-(.76-p.time)*56,p.label,22,p.color,true);
    }
    g.globalAlpha=1;
    if(state==='over') {
      rect(25,19,370,510,'#00111ab3');
      rect(56,186,308,184,'#dcb373');rect(58,188,304,180,'#13292e');
      print(210,223,cash>=target?'挑战成功':'本局结束',26,'#fff1cd');
      print(210,278,cash+' / '+target,40,'#ffd175');
      print(210,333,cash>=target?'五球已结算，试试更高分':'还差 '+(target-cash)+' 点，再试一局',18,'#9debd5');
    }
  }
  function point(event) {
    const box=canvas.getBoundingClientRect();
    const x=(event.clientX-box.left)/box.width*W;
    const y=(event.clientY-box.top)/box.height*H;
    aim(Math.atan2(x-launchX,Math.max(42,y-33))*180/PI);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(state!=='aim'||e.button!==0||!e.isPrimary)return;
    dragging=e.pointerId;point(e);
  });
  canvas.addEventListener('pointermove',e=>{ if(e.pointerId===dragging)point(e); });
  for (const k of ['pointerup','pointercancel','pointerleave'])canvas.addEventListener(k,()=>{dragging=null;});
  rail.addEventListener('input',()=>aim(Number(rail.value)));
  choices.forEach(el=>el.addEventListener('click',()=>{
    if(state!=='aim')return;
    kind=el.dataset.kind;load();
    speak(kind==='steel'?'钢珠单价高，撞到第二个红齿轮会损毁。':'橡胶更耐撞，弹得更高，单价较低。');
  }));
  $('restart').addEventListener('click',reset);
  fire.addEventListener('click',launch);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,input'))return;
    if(e.code==='Space'&&!e.repeat) { e.preventDefault();launch(); }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();aim(angle+(e.key==='ArrowLeft'?-1:1));
    }
  });
  paintBoard();
  g=ctx;g.scale(2,2);reset();
})();
